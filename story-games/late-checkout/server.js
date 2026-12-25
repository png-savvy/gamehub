// Late Checkout: hands out the page and the film, and keeps count of what everybody chose.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { parties } from './party.js';
const here = path.dirname(fileURLToPath(import.meta.url)), base = (process.env.BASE_PATH || '').replace(/\/$/, ''), port = Number(process.env.PORT || 4880), DATA = process.env.DATA_DIR || path.join(here, 'data'), TALLY = path.join(DATA, 'picks.json');
if (base && !/^(\/[a-z0-9-]+)+$/.test(base)) throw new Error('BASE_PATH must look like /late-checkout');
const story = JSON.parse(fs.readFileSync(path.join(here, 'story/story.json')));
const files = new Map(); (function scan(dir, at) { for (const f of fs.readdirSync(dir, { withFileTypes: true })) f.isDirectory() ? scan(path.join(dir, f.name), at + f.name + '/') : files.set(at + f.name, path.join(dir, f.name)); })(path.join(here, 'public'), '/');
files.set('/story.json', path.join(here, 'story/story.json')); for (const f of ['engine.js', 'profile.mjs', 'override.mjs', 'character.js']) files.set('/' + f, path.join(here, 'story', f));
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', txt: 'text/plain; charset=utf-8', json: 'application/json', mp4: 'video/mp4', m4a: 'audio/mp4', jpg: 'image/jpeg', ttf: 'font/ttf' };
// only counts are kept: no names, no addresses, nothing about who
const known = new Set([...Object.entries(story.nodes).flatMap(([n, d]) => (d.ask?.a || []).map((a) => `${n}>${a.to}`)), ...Object.keys(story.ends).map((e) => `end>${e}`)]);
const tally = Object.fromEntries([...known].map((k) => [k, 0])); try { const old = JSON.parse(fs.readFileSync(TALLY)); for (const k of known) if (Number.isSafeInteger(old[k])) tally[k] = old[k]; } catch { /* the first night */ }
const room = parties({ base });
let dirty = false; const save = () => { if (!dirty) return; dirty = false; fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(TALLY + '.new', JSON.stringify(tally)); fs.renameSync(TALLY + '.new', TALLY); }; setInterval(save, 5000).unref();
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { save(); process.exit(0); });
// a visitor can only push the numbers so fast
const hits = new Map(); setInterval(() => hits.clear(), 60000).unref(); const who = (q) => (process.env.TRUST_PROXY === '1' && String(q.headers['x-forwarded-for'] || '').split(',').pop().trim()) || q.socket.remoteAddress;
const json = (res, code, o) => { const b = JSON.stringify(o); res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(b) }); res.end(b); };
export const server = http.createServer((req, res) => {
  const [p, query] = req.url.split('?'); res.setHeader('X-Content-Type-Options', 'nosniff');
  if (p === '/healthz' || p === base + '/healthz') return res.end('ok');
  if (base && p === base) { res.writeHead(301, { Location: base + '/' }); return res.end(); }
  if (!p.startsWith(base + '/')) { res.writeHead(404); return res.end(); }
  const file = p === base + '/' ? '/index.html' : p.slice(base.length);
  if (file === '/api/pick' && req.method === 'POST') {
    let b = ''; req.on('data', (c) => { b += c; if (b.length > 200) req.destroy(); });
    return void req.on('end', () => { let k; try { k = JSON.parse(b).k; } catch { return json(res, 400, {}); } if (!known.has(k)) return json(res, 400, {}); const w = who(req), n = (hits.get(w) || 0) + 1; hits.set(w, n); if (n <= 120) { tally[k]++; dirty = true; } const at = k.split('>')[0] + '>'; json(res, 200, Object.fromEntries(Object.entries(tally).filter(([q]) => q.startsWith(at)).map(([q, v]) => [q.slice(at.length), v]))); });
  }
  // playing with friends (party.js)
  if (file === '/api/party' && req.method === 'GET') return room.listen(res, new URLSearchParams(query));
  if (file.startsWith('/api/party/') && req.method === 'POST') {
    let b = ''; req.setEncoding('utf8'); req.on('data', (c) => { b += c; if (b.length > 60000) req.destroy(); });
    return void req.on('end', () => { let m; try { m = JSON.parse(b); } catch { return json(res, 400, {}); } json(res, ...room.post(file.slice(11), m, req, who(req))); });
  }
  if (!files.has(file) || !['GET', 'HEAD'].includes(req.method)) { res.writeHead(404); return res.end(); }
  const src = files.get(file); let size; try { size = fs.statSync(src).size; } catch { res.writeHead(404); return res.end(); }
  const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''), part = r && (r[1] || r[2]), start = part ? (r[1] ? +r[1] : Math.max(0, size - +r[2])) : 0, end = part && r[1] && r[2] ? Math.min(size - 1, +r[2]) : size - 1;
  if (start > end) { res.writeHead(416, { 'Content-Range': 'bytes */' + size }); return res.end(); }
  // film and sound are asked for by version, so a browser (or a CDN in front) may keep them for good
  res.writeHead(part ? 206 : 200, { 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, ...(part ? { 'Content-Range': `bytes ${start}-${end}/${size}` } : {}), 'Content-Type': types[file.split('.').pop()] || 'application/octet-stream', 'Cache-Control': query?.startsWith('v=') ? 'public, max-age=31536000, immutable' : /\.(ttf|m4a|jpg)$/.test(file) ? 'public, max-age=86400' : 'no-cache', 'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'" });
  if (req.method === 'HEAD') return res.end(); const s = fs.createReadStream(src, { start, end }); s.on('error', () => res.destroy()).pipe(res); res.on('close', () => s.destroy());
});
server.on('close', () => room.stop());
if (process.argv[1] === fileURLToPath(import.meta.url)) server.listen(port, process.env.HOST || '0.0.0.0', () => console.log(`Late Checkout: http://localhost:${port}${base}/`));
