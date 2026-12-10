#!/usr/bin/env node
// GameHub - the front door of the games site. It serves the page that lists the games and passes every request under
// /<game id>/ to that game's own server (web pages and WebSockets), so one address and one tunnel carry everything.
// The games live in hub/games.json: { id, name, blurb, players, needs, upstream }. A game is served under /<id>, so it
// must be started with BASE_PATH=/<id>. No dependencies.
//   PORT (8080)  HUB_NAME (GameHub)  TRUST_PROXY=1 (a Cloudflare Tunnel / reverse proxy is the only way in: keep its
//   visitor-address headers; otherwise they are replaced with the address the hub itself sees)
//   UPSTREAM_<ID> (e.g. UPSTREAM_RIVAL_PARK=http://127.0.0.1:4600) overrides a game's address, for running without Docker
'use strict';
const http = require('http'), net = require('net'), fs = require('fs'), path = require('path');
const PORT = parseInt(process.env.PORT, 10) || 8080, NAME = String(process.env.HUB_NAME || 'GameHub').slice(0, 40), TRUST_PROXY = process.env.TRUST_PROXY === '1';
const PUB = path.join(__dirname, 'public');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const GAMES = JSON.parse(fs.readFileSync(path.join(__dirname, 'games.json'), 'utf8')).filter((g) => /^[a-z0-9][a-z0-9-]{0,40}$/.test(g.id)).map((g) => {
  const u = new URL(process.env['UPSTREAM_' + g.id.toUpperCase().replace(/-/g, '_')] || g.upstream);
  return Object.assign({}, g, { host: u.hostname, port: +u.port || 80, up: null });
});
const gameFor = (p) => GAMES.find((g) => p === '/' + g.id || p.startsWith('/' + g.id + '/'));

// is each game answering? (the page marks the ones that are not)
function probe() {
  for (const g of GAMES) {
    const r = http.get({ host: g.host, port: g.port, path: '/healthz', timeout: 2500 }, (q) => { q.resume(); g.up = q.statusCode === 200; });
    r.on('timeout', () => r.destroy()); r.on('error', () => { g.up = false; });
  }
}
probe(); setInterval(probe, 15000).unref();
setInterval(() => { if (GAMES.some((g) => !g.up)) probe(); }, 2500).unref();      // a game that is down (or still starting) is looked at more often

const HEAD = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" };
function page() {
  const cards = GAMES.map((g) => `<a class="game${g.up === false ? ' off' : ''}" href="/${g.id}/">
<img src="/${g.id}.jpg" alt="" width="800" height="450">
<div class="t"><h2>${esc(g.name)}</h2><p>${esc(g.blurb)}</p><div class="tags"><span>${esc(g.players || '')}</span><span>${esc(g.needs || '')}</span>${g.up === false ? '<span class="down">Offline right now</span>' : ''}</div></div>
<div class="go">Play</div></a>`).join('\n');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#121316">
<title>${esc(NAME)}</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Crect width=%2732%27 height=%2732%27 rx=%278%27 fill=%27%23121316%27/%3E%3Ccircle cx=%2716%27 cy=%2716%27 r=%279%27 fill=%27%23d8a94a%27/%3E%3C/svg%3E">
<style>
*{box-sizing:border-box}html,body{margin:0;min-height:100%}
body{background:radial-gradient(110% 70% at 50% -10%,#2c2e35 0%,#121316 60%) fixed,#121316;color:#e9e6df;font-family:"Baloo 2",ui-rounded,"Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif;font-weight:700;padding:clamp(20px,5vh,56px) clamp(16px,4vw,56px)}
header{max-width:1180px;margin:0 auto clamp(18px,4vh,40px)}
h1{margin:0;font-size:clamp(38px,7vw,76px);font-weight:800;line-height:1;letter-spacing:.02em;color:#d8a94a;text-shadow:0 .06em 0 #5c3d12,0 .12em 0 rgba(0,0,0,.25)}
header p{margin:.5em 0 0;color:#a3a6ae;font-size:clamp(14px,2vw,20px);font-weight:600}
main{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:clamp(14px,2.4vw,28px)}
.game{display:flex;flex-direction:column;background:#24262b;border:3px solid #3d4048;border-radius:22px;overflow:hidden;color:inherit;text-decoration:none;box-shadow:0 10px 0 rgba(0,0,0,.25);transition:transform .12s,border-color .12s}
.game:hover,.game:focus-visible{transform:translateY(-4px);border-color:#d8a94a;outline:none}
.game img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;background:#1a1c20;filter:saturate(.92)}
.t{padding:16px 18px 6px;flex:1}h2{margin:0;font-size:clamp(22px,2.6vw,30px);font-weight:800}
.t p{margin:.35em 0 .8em;color:#a3a6ae;font-size:15px;font-weight:600;line-height:1.4}
.tags{display:flex;flex-wrap:wrap;gap:6px}.tags span{background:#121316;border-radius:999px;padding:3px 11px;font-size:12px;color:#cfcbd8}.tags span:empty{display:none}.tags .down{background:#c9483f;color:#fff}
.go{margin:12px 18px 18px;text-align:center;background:#d8a94a;color:#17120a;border-radius:999px;padding:10px;font-size:18px;font-weight:800;box-shadow:0 .18em 0 #7d5c1c}
.off img{filter:grayscale(1) brightness(.6)}.off .go{background:#3a3c43;color:#8b8e96;box-shadow:none}
footer{max-width:1180px;margin:clamp(24px,5vh,48px) auto 0;color:#6f727a;font-size:13px;font-weight:600}
@media (prefers-reduced-motion:reduce){.game{transition:none}}
</style></head><body><header><h1>${esc(NAME)}</h1><p>Pick a game. Each one opens at its own address, so you can share that link directly.</p></header>
<main>
${cards}
</main><footer>Open a game on the TV or a laptop, then join from phones with its code.</footer></body></html>`;
}

function visitorHeaders(req) {
  const h = Object.assign({}, req.headers), ip = String(req.socket.remoteAddress || '').replace(/^::ffff:/, '');
  if (!TRUST_PROXY) { delete h['cf-connecting-ip']; delete h['cf-visitor']; h['x-forwarded-for'] = ip; h['x-forwarded-proto'] = 'http'; }
  else if (!h['x-forwarded-for']) h['x-forwarded-for'] = ip;
  return h;
}
const server = http.createServer((req, res) => {
  let p; try { p = new URL(req.url, 'http://x').pathname; } catch (e) { res.writeHead(400); res.end(); return; }
  if (p === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('ok'); return; }
  const g = gameFor(p);
  if (g) {
    const up = http.request({ host: g.host, port: g.port, method: req.method, path: req.url, headers: visitorHeaders(req) }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    up.on('error', () => { g.up = false; if (!res.headersSent) { res.writeHead(502, Object.assign({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }, HEAD)); res.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><body style="background:#121316;color:#e9e6df;font-family:system-ui;text-align:center;padding:15vh 20px"><h1>' + esc(g.name) + ' is offline right now</h1><p><a style="color:#d8a94a" href="/">Back to ' + esc(NAME) + '</a></p>'); } else res.end(); });
    req.pipe(up); return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, HEAD); res.end(); return; }
  if (p === '/') { const html = page(); res.writeHead(200, Object.assign({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }, HEAD)); res.end(req.method === 'HEAD' ? undefined : html); return; }
  const m = /^\/([a-z0-9-]{1,41}\.(jpg|png|webp|svg))$/.exec(p);                 // card pictures: flat files in hub/public
  if (m) { const f = path.join(PUB, m[1]); if (fs.existsSync(f)) { res.writeHead(200, Object.assign({ 'Content-Type': { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml' }[m[2]], 'Cache-Control': 'public, max-age=3600' }, HEAD)); fs.createReadStream(f).pipe(res); return; } }
  res.writeHead(404, Object.assign({ 'Content-Type': 'text/plain' }, HEAD)); res.end('Not found');
});
server.headersTimeout = 15000; server.maxConnections = 3000;
server.on('upgrade', (req, sock, head) => {                  // a game's WebSocket: hand the raw connection to that game
  sock.on('error', () => {});
  let p = ''; try { p = new URL(req.url, 'http://x').pathname; } catch (e) { sock.destroy(); return; }
  const g = gameFor(p); if (!g) { sock.destroy(); return; }
  const h = visitorHeaders(req), up = net.connect(g.port, g.host);
  const done = () => { try { up.destroy(); } catch (e) { /* gone */ } try { sock.destroy(); } catch (e) { /* gone */ } };
  up.on('connect', () => {
    up.setNoDelay(true); sock.setNoDelay(true);
    let out = req.method + ' ' + req.url + ' HTTP/1.1\r\n';
    for (const k of Object.keys(h)) for (const v of [].concat(h[k])) out += k + ': ' + v + '\r\n';
    up.write(out + '\r\n'); if (head && head.length) up.write(head);
    up.pipe(sock); sock.pipe(up);
  });
  up.on('error', done); up.on('close', done); sock.on('close', done);
});
process.on('uncaughtException', (e) => console.error('hub error (kept running):', e && e.stack || e));
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => process.exit(0));
server.listen(PORT, '0.0.0.0', () => console.log(`${NAME} on :${PORT} · ${GAMES.map((g) => '/' + g.id + ' -> ' + g.host + ':' + g.port).join(' · ')}${TRUST_PROXY ? ' · trusting proxy headers' : ''}`));
