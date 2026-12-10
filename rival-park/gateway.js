#!/usr/bin/env node
// Rival Park - session gateway, for hosting the games where strangers can reach them (see README "Hosting").
// One address, many separate parties: a visitor starts a party and gets a 5-letter code; anyone with the code joins that
// party and nobody else's. Each party is its own copy of server.js (a child process on 127.0.0.1), so one party can
// never see, slow down or crash another. The party is remembered in a cookie, which lets every page and script of the
// games stay exactly as it is. Nothing is saved: an empty party is stopped and its code stops existing.
//   PORT (4600)  PUBLIC_URL (https://park.example.com; else taken from the request)
//   BASE_PATH (/rival-park: serve under that folder of a shared site)  CODE_LEN (5, 4 to 10)  CREATE_PER_10MIN (15)
//   MAX_ROOMS (8)  MAX_PLAYERS (8 per party)  ROOM_IDLE_MIN (15: an empty party is stopped)  CREATE_KEY (if set, needed
//   to START a party; joining only ever needs the code)  TRUST_PROXY=1 (behind a reverse proxy / tunnel: read X-Forwarded-*)
'use strict';
const http = require('http'), net = require('net'), path = require('path'), crypto = require('crypto');
const { fork } = require('child_process');
const int = (v, d) => { const n = parseInt(v, 10); return n > 0 ? n : d; };
const PORT = int(process.env.PORT, 4600);
const MAX_ROOMS = int(process.env.MAX_ROOMS, 8), MAX_PLAYERS = int(process.env.MAX_PLAYERS, 8), IDLE_MS = int(process.env.ROOM_IDLE_MIN, 15) * 60000;
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const PUBLIC_URL = (process.env.PUBLIC_URL || '').replace(/\/+$/, ''), CREATE_KEY = process.env.CREATE_KEY || '';
const CODE_LEN = Math.min(10, Math.max(4, int(process.env.CODE_LEN, 5)));           // owner's choice: short codes, easy to read out
const MAX_SOCKS = 28, MAX_SOCKS_IP = 16, ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', CODE_RE = new RegExp('^[A-HJ-NP-Z2-9]{' + CODE_LEN + '}$');
const CREATE_MAX = int(process.env.CREATE_PER_10MIN, 15);         // sessions one address may start in ten minutes (MAX_ROOMS still caps how many run)
const PAGES = new Set(['', 'screen', 'pad', 'play', 'tv']);
// BASE_PATH=/rival-park serves the whole thing under that folder of a shared site (games.example.com/rival-park/):
// the prefix is taken off on the way in and put back on every link, redirect, cookie and page on the way out.
const BASE = /^\/[a-z0-9][a-z0-9-]{0,40}$/.test(process.env.BASE_PATH || '') ? process.env.BASE_PATH : '';
const rooms = new Map();               // code -> { code, child, port, ready, socks, idleAt }
let nextPort = 4700;

const newCode = () => { for (;;) { let c = ''; for (let i = 0; i < CODE_LEN; i++) c += ALPHA[crypto.randomInt(ALPHA.length)]; if (!rooms.has(c)) return c; } };
const ipOf = (req) => { const f = TRUST_PROXY && (req.headers['cf-connecting-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()); return String(f || req.socket.remoteAddress || '?'); };
const httpsOf = (req) => (TRUST_PROXY && String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https') || /^https:/.test(PUBLIC_URL);
const baseOf = (req) => PUBLIC_URL || ((httpsOf(req) ? 'https' : 'http') + '://' + String(req.headers.host || 'localhost:' + PORT).replace(/[^\w.\-:\[\]]/g, ''));
const cookieRoom = (req) => { const m = /(?:^|;\s*)rp_room=([A-Z2-9]{4,10})(?:;|$)/.exec(String(req.headers.cookie || '')); return m && CODE_RE.test(m[1]) ? m[1] : ''; };
const setCookie = (req, code) => 'rp_room=' + code + '; Path=' + (BASE || '/') + '; HttpOnly; SameSite=Lax; Max-Age=' + (code ? 2592000 : 0) + (httpsOf(req) ? '; Secure' : '');
// simple per-address budgets: what an address may do in a window
const budgets = { create: new Map(), guess: new Map() };
const over = (kind, ip, max, windowMs) => { const b = budgets[kind].get(ip); return !!b && Date.now() - b.t <= windowMs && b.n >= max; };
// Guessing codes: 30 wrong ones in 10 minutes and that address is refused ANY code (right or wrong) until the window
// ends, whichever way it tries them (the join link, or a hand-made cookie on any request or socket).
const GUESS_MAX = 30, GUESS_MS = 600000;
const guessLocked = (ip) => over('guess', ip, GUESS_MAX, GUESS_MS), guessMiss = (ip) => { spend('guess', ip, GUESS_MAX, GUESS_MS); };
let warnedProxy = false;
function spend(kind, ip, max, windowMs) {
  const now = Date.now(), b = budgets[kind].get(ip);
  if (!b || now - b.t > windowMs) { budgets[kind].set(ip, { t: now, n: 1 }); return true; }
  return ++b.n <= max;
}
setInterval(() => { const now = Date.now(); for (const k of Object.keys(budgets)) for (const [ip, b] of budgets[k]) if (now - b.t > 3600000) budgets[k].delete(ip); }, 600000).unref();

function openRoom(code, base, attempt) {
  if (rooms.has(code)) return rooms.get(code).ready;
  const port = nextPort++; if (nextPort > 4990) nextPort = 4700;
  const child = fork(path.join(__dirname, 'server.js'), [], { stdio: ['ignore', 'ignore', 'inherit', 'ipc'],
    env: Object.assign({}, process.env, { PORT: String(port), HOST: '127.0.0.1', RP_ROOM: code, PUBLIC_URL: base + BASE + '/j/' + code,
      MAX_PLAYERS: String(MAX_PLAYERS), MAX_CONNS: String(MAX_SOCKS), CREATE_KEY: '', AUTOPLAY: '' }) });
  const room = { code, child, port, socks: new Set(), idleAt: Date.now(), startedAt: Date.now(), used: false, up: false };
  room.ready = new Promise((resolve, reject) => {
    const timer = setTimeout(() => { reject(new Error('timeout')); try { child.kill('SIGKILL'); } catch (e) { /* gone */ } }, 10000);
    child.on('message', (m) => { if (m && m.t === 'listening') { clearTimeout(timer); room.up = true; resolve(room); } });
    child.on('exit', () => {
      clearTimeout(timer);
      for (const s of room.socks) try { s.destroy(); } catch (e) { /* ignore */ }
      if (rooms.get(code) === room) rooms.delete(code);
      if (!room.up) { if ((attempt || 0) < 4) openRoom(code, base, (attempt || 0) + 1).then(resolve, reject); else reject(new Error('could not start')); }   // port taken: try the next
    });
  });
  room.ready.catch(() => {});
  rooms.set(code, room);
  console.log(new Date().toISOString(), 'party', code, 'started (' + rooms.size + '/' + MAX_ROOMS + ')');
  return room.ready;
}
// a code is good only while its party runs
const known = (code) => rooms.has(code);
async function roomFor(code) {
  if (!code || !CODE_RE.test(code) || !rooms.has(code)) return null;
  return rooms.get(code).ready.catch(() => null);
}
setInterval(() => {                    // an empty party is stopped
  const now = Date.now();
  for (const r of rooms.values()) if (r.up && !r.socks.size && now - r.idleAt > (r.used ? IDLE_MS : Math.min(IDLE_MS, 180000))) {     // started and never opened: 3 minutes
    console.log(new Date().toISOString(), 'party', r.code, 'idle: stopped'); try { r.child.kill('SIGTERM'); } catch (e) { /* gone */ } }
}, 30000).unref();

const HEAD = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin',   /* not no-referrer: browsers then send "Origin: null" with the form and /new refuses it */ 'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" };
function landing(req, res, status, msg) {
  const cur = cookieRoom(req), here = cur && known(cur);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#121316"><title>Rival Park</title><style>
html,body{margin:0;min-height:100%;background:#121316;color:#e9e6df;font-family:"Baloo 2",ui-rounded,"Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif;font-weight:700}
body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;box-sizing:border-box;text-align:center;background:radial-gradient(110% 80% at 50% -10%,#2c2e35 0%,#121316 62%)}
h1{margin:0;font-size:52px;font-weight:800;letter-spacing:.02em;color:#d8a94a;text-shadow:0 .06em 0 #5c3d12}h1 span{color:#fff;margin-left:.18em;text-shadow:0 .06em 0 #3d4048}
p{margin:0;color:#a3a6ae;max-width:440px;line-height:1.45}
form{display:flex;flex-direction:column;gap:10px;width:min(380px,88vw);padding:18px;border-radius:18px;background:#24262b;border:2px solid #3d4048}
h2{margin:0 0 2px;font-size:15px;letter-spacing:.12em;color:#e9e6df}
input{padding:13px;border-radius:12px;border:2px solid #3d4048;background:#121316;color:#fff;font:inherit;font-size:20px;text-align:center}
input[name=code]{font:800 28px ui-monospace,Consolas,monospace;letter-spacing:.22em;text-transform:uppercase}
button,a.b{padding:14px;border-radius:999px;border:0;font:inherit;font-weight:800;font-size:17px;cursor:pointer;background:#d8a94a;color:#17120a;text-decoration:none;display:block;box-shadow:0 .18em 0 #7d5c1c}
button.s,a.s{background:#3a3c43;color:#e9e6df;box-shadow:0 .18em 0 #1a1c20}.err{color:#e0766e}small{color:#8b8e96;font-weight:600}
</style></head><body><h1>RIVAL<span>PARK</span></h1><p>Eight party games of one phone against the couch. One big screen, phones as controllers.</p>
${msg ? '<p class="err">' + msg + '</p>' : ''}
${here ? '<form method="get" action="/"><h2>YOUR PARTY: ' + cur + '</h2><button>Back to the party</button><a class="b s" href="/leave">Leave this party</a></form>' : ''}
<form method="get" action="/join"><h2>JOIN A PARTY</h2><input name="code" maxlength="${CODE_LEN}" minlength="${CODE_LEN}" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE"><button>Join with this phone</button></form>
<form method="post" action="/new"><h2>START A NEW PARTY</h2>${CREATE_KEY ? '<input name="key" type="password" required placeholder="Host password" style="font-size:16px">' : ''}
<button name="mode" value="screen">This is the big screen (TV, laptop)</button>
<small>You get a ${CODE_LEN}-letter code and a QR code. Anyone you show it to can join; nobody else can.</small></form></body></html>`;
  res.writeHead(status || 200, Object.assign({ 'Content-Type': 'text/html; charset=utf-8' }, HEAD)); res.end(html.replace(/\b(action|href)="\//g, '$1="' + BASE + '/'));
}
const redirect = (res, to, cookie) => { const h = Object.assign({ Location: BASE + to }, HEAD); if (cookie !== undefined) h['Set-Cookie'] = cookie; res.writeHead(303, h); res.end(); };
const sameSite = (req) => { const o = req.headers.origin; if (!o) return true; try { return new URL(o).host === req.headers.host || (!!PUBLIC_URL && new URL(o).host === new URL(PUBLIC_URL).host); } catch (e) { return false; } };
const keyOk = (k) => { if (!CREATE_KEY) return true; const a = crypto.createHash('sha256').update(String(k || '')).digest(), b = crypto.createHash('sha256').update(CREATE_KEY).digest(); return crypto.timingSafeEqual(a, b); };

async function handle(req, res) {
  let url; try { url = new URL(req.url, 'http://x'); } catch (e) { res.writeHead(400); res.end(); return; }
  let p = url.pathname; const ip = ipOf(req);
  if (p === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('ok ' + rooms.size); return; }
  // Published on https but reached over plain http: send the visitor to https. (On http the browser refuses the
  // session cookie, which is marked Secure, so "start a session" would just come back to this page.)
  if (TRUST_PROXY && /^https:/.test(PUBLIC_URL) && (req.method === 'GET' || req.method === 'HEAD')) {
    const cf = /"scheme":"(https?)"/.exec(String(req.headers['cf-visitor'] || '')), scheme = cf ? cf[1] : String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    if (scheme === 'http' && (cf || !req.headers['cf-connecting-ip'])) { res.writeHead(308, Object.assign({ Location: PUBLIC_URL + req.url }, HEAD)); res.end(); return; }
  }
  if (BASE) { if (p === BASE) return redirect(res, '/'); if (!p.startsWith(BASE + '/')) { res.writeHead(404, HEAD); res.end('Not found'); return; } p = p.slice(BASE.length); }
  const inner = req.url.slice(BASE.length);
  if (!TRUST_PROXY && !warnedProxy && (req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'])) { warnedProxy = true; console.warn('WARNING: requests are arriving through a proxy but TRUST_PROXY is not 1: every visitor looks like one address, so limits will hit everyone at once.'); }
  if (p === '/lobby') return landing(req, res);
  if (p === '/leave') return redirect(res, '/lobby', setCookie(req, ''));
  if (p === '/join') { const c = String(url.searchParams.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return CODE_RE.test(c) ? redirect(res, '/j/' + c) : landing(req, res, 400, 'A party code is ' + CODE_LEN + ' letters or digits.'); }
  const jm = /^\/j\/([A-Za-z0-9]{4,10})(?:\/([a-z]*))?\/?$/.exec(p);
  if (jm) {
    const code = jm[1].toUpperCase(), page = PAGES.has(jm[2] || '') ? (jm[2] || '') : '';
    if (guessLocked(ip)) { res.writeHead(429, HEAD); res.end('Too many wrong codes. Wait ten minutes.'); return; }
    if (!CODE_RE.test(code) || !known(code)) { guessMiss(ip); return landing(req, res, 404, 'No party has that code.'); }
    if (!(await roomFor(code))) return landing(req, res, 503, 'That party could not be reached. Try again.');
    return redirect(res, '/' + (page || 'pad'), setCookie(req, code));
  }
  if (p === '/new') {
    if (req.method !== 'POST' || !sameSite(req)) { res.writeHead(405, HEAD); res.end(); return; }
    let body = ''; for await (const ch of req) { body += ch; if (body.length > 2048) { res.writeHead(413, HEAD); res.end(); return; } }
    const f = new URLSearchParams(body);
    if (!spend('create', ip, CREATE_MAX, 600000)) return landing(req, res, 429, 'You have started several parties already. Wait a few minutes.');
    if (!keyOk(f.get('key'))) return landing(req, res, 403, 'Wrong host password.');
    if (rooms.size >= MAX_ROOMS) return landing(req, res, 503, 'Every party slot is in use (' + MAX_ROOMS + '). Try again later.');
    const code = newCode();
    try { await openRoom(code, baseOf(req)); } catch (e) { return landing(req, res, 500, 'The party could not be started.'); }
    return redirect(res, '/screen', setCookie(req, code));
  }
  // everything else is the game itself, served by the visitor's own session
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, HEAD); res.end(); return; }
  const want = cookieRoom(req);
  if (want && guessLocked(ip)) { res.writeHead(429, HEAD); res.end('Too many wrong codes. Wait ten minutes.'); return; }
  if (want && !known(want)) guessMiss(ip);                    // a cookie is a guess too
  const room = await roomFor(want);
  if (!room) {
    const gone = want && !known(want) ? { 'Set-Cookie': setCookie(req, '') } : null;       // forget a session that no longer exists
    if (PAGES.has(p.replace(/^\/|\/$/g, '')) ) { if (gone) res.setHeader('Set-Cookie', gone['Set-Cookie']); return landing(req, res); }
    res.writeHead(404, Object.assign({}, HEAD, gone || {})); res.end('Not found'); return;
  }
  const up = http.request({ host: '127.0.0.1', port: room.port, method: req.method, path: inner, headers: Object.assign({}, req.headers, { connection: 'close' }) }, (r) => {
    const h = Object.assign({}, r.headers);
    if (/text\/html/.test(String(h['content-type'] || ''))) {       // the game's pages may only talk to this address, and cannot be framed
      const host = String(req.headers.host || '').replace(/[^\w.\-:\[\]]/g, '');
      h['content-security-policy'] = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; " +
        "connect-src 'self' ws://" + host + " wss://" + host + "; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
      h['x-frame-options'] = 'DENY';
    }
    if (BASE && /text\/html/.test(String(h['content-type'] || ''))) {     // under a folder: point the page's own links back into it
      const parts = []; r.on('data', (d) => parts.push(d)); r.on('end', () => {
        const html = Buffer.concat(parts).toString('utf8').replace(/\b(src|href|action)="\/(?!\/)/g, '$1="' + BASE + '/').replace(/<head>/i, '<head><script>window.RP_BASE=' + JSON.stringify(BASE) + '</script>');
        delete h['content-length']; delete h['transfer-encoding']; h['content-length'] = Buffer.byteLength(html);
        res.writeHead(r.statusCode, h); res.end(req.method === 'HEAD' ? undefined : html);
      });
      return;
    }
    res.writeHead(r.statusCode, h); r.pipe(res);
  });
  up.on('error', () => { if (!res.headersSent) res.writeHead(502, HEAD); res.end(); });
  up.end();
}
const server = http.createServer((req, res) => { handle(req, res).catch((e) => { console.error('request error', e && e.message); try { if (!res.headersSent) res.writeHead(500); res.end(); } catch (x) { /* closed */ } }); });
server.headersTimeout = 15000; server.requestTimeout = 30000; server.maxConnections = 1500;
const socksByIp = new Map();
server.on('upgrade', (req, sock, head) => {
  const deny = () => { try { sock.destroy(); } catch (e) { /* ignore */ } };
  sock.on('error', () => {});
  let pathOnly = ''; try { pathOnly = new URL(req.url, 'http://x').pathname; } catch (e) { return deny(); }
  if (pathOnly !== BASE + '/ws' || !sameSite(req)) return deny();           // only the game's own pages may open its socket
  const ip = ipOf(req), code = cookieRoom(req);
  if (!code || guessLocked(ip)) return deny();
  if (!known(code)) { guessMiss(ip); return deny(); }
  roomFor(code).then((room) => {
    if (!room || sock.destroyed || room.socks.size >= MAX_SOCKS || (socksByIp.get(ip) || 0) >= MAX_SOCKS_IP) return deny();
    const up = net.connect(room.port, '127.0.0.1');
    const done = () => { if (!room.socks.delete(sock)) return; socksByIp.set(ip, Math.max(0, (socksByIp.get(ip) || 1) - 1)); if (!socksByIp.get(ip)) socksByIp.delete(ip); room.idleAt = Date.now(); try { up.destroy(); } catch (e) { /* ignore */ } try { sock.destroy(); } catch (e) { /* ignore */ } };
    room.socks.add(sock); room.used = true; socksByIp.set(ip, (socksByIp.get(ip) || 0) + 1);
    up.on('connect', () => {
      up.setNoDelay(true); sock.setNoDelay(true);         // snapshots and stick moves are small and urgent: never hold one back to batch it
      let h = req.method + ' ' + req.url.slice(BASE.length) + ' HTTP/1.1\r\n';
      for (let i = 0; i < req.rawHeaders.length; i += 2) h += req.rawHeaders[i] + ': ' + req.rawHeaders[i + 1] + '\r\n';
      up.write(h + '\r\n'); if (head && head.length) up.write(head);
      up.pipe(sock); sock.pipe(up);
    });
    up.on('error', done); up.on('close', done); sock.on('close', done); sock.on('error', done);
  }, deny);
});
process.on('uncaughtException', (e) => console.error('gateway error (kept running):', e && e.stack || e));
process.on('unhandledRejection', (e) => console.error('gateway rejection (kept running):', e && e.message || e));
let stopping = false;
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => {
  if (stopping) return; stopping = true;
  for (const r of rooms.values()) try { r.child.kill('SIGTERM'); } catch (e) { /* gone */ }      
  server.close(); setTimeout(() => process.exit(0), rooms.size ? 2500 : 50);
});
server.listen(PORT, '0.0.0.0', () => console.log(`Rival Park gateway on :${PORT}${BASE ? ' under ' + BASE : ''} · up to ${MAX_ROOMS} parties of ${MAX_PLAYERS}${CREATE_KEY ? ' · host password set' : ''}${TRUST_PROXY ? ' · trusting proxy headers' : ''}`));
