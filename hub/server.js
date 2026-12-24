#!/usr/bin/env node
// GameHub - the front door of the games site. It serves the page that lists the games and passes every request under
// /<game id>/ to that game's own server (web pages and WebSockets), so one address and one tunnel carry everything.
// The games live in hub/games.json: { id, name, blurb, players, needs, upstream }. A game is served under /<id>, so it
// must be started with BASE_PATH=/<id>. An entry with "games": [...] in place of "upstream" is a shelf: one card that
// opens its own page of games at /<id>/. "hidden": true leaves a game off the page; its address still works. No dependencies.
//   PORT (8080)  HUB_NAME (GameHub)  TRUST_PROXY=1 (a Cloudflare Tunnel / reverse proxy is the only way in: keep its
//   visitor-address headers; otherwise they are replaced with the address the hub itself sees)
//   UPSTREAM_<ID> (e.g. UPSTREAM_RIVAL_PARK=http://127.0.0.1:4600) overrides a game's address, for running without Docker
'use strict';
const http = require('http'), net = require('net'), fs = require('fs'), path = require('path');
const PORT = parseInt(process.env.PORT, 10) || 8080, NAME = String(process.env.HUB_NAME || 'GameHub').slice(0, 40), TRUST_PROXY = process.env.TRUST_PROXY === '1';
const PUB = path.join(__dirname, 'public');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const okId = (g) => /^[a-z0-9][a-z0-9-]{0,40}$/.test(g.id);
const game = (g) => {
  if (g.games) return { ...g, games: g.games.filter(okId).map(game) };
  const u = new URL(process.env['UPSTREAM_' + g.id.toUpperCase().replace(/-/g, '_')] || g.upstream);
  return { ...g, host: u.hostname, port: +u.port || 80, up: null };
};
const SHELF = JSON.parse(fs.readFileSync(path.join(__dirname, 'games.json'), 'utf8')).filter(okId).map(game);
const GAMES = SHELF.flatMap((g) => g.games || g);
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
  'Content-Security-Policy': "default-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" };
const icons = {
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2.25c-1 .8-2 1.1-2 2.5M12 17h.01"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  leave: '<path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  back: '<path d="M19 12H5m7 7-7-7 7-7"/>',
  group: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v1M16 5a3.5 3.5 0 0 1 0 6.5M18 14a5 5 0 0 1 4 5v1"/>',
  screen: '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  play: '<path d="M5 3v18l15-9z" fill="currentColor" stroke="none"/>',
};
const icon = id => `<svg aria-hidden="true" class="${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
function page(shelf) {
  const cards = (shelf ? shelf.games : SHELF).filter(g => !g.hidden).map(g => {
    const offline = g.games ? g.games.every(x => x.up === false) : g.up === false;
    const cover = fs.existsSync(path.join(PUB, g.id + '.webp')) ? 'webp' : 'jpg';
    return `<a class="game ${g.id}${offline ? ' off' : ''}" href="/${g.id}/" aria-label="${offline ? 'Offline' : g.games ? 'Open' : 'Play'} ${esc(g.name)}, ${esc(g.players || '')}">
      <div class="art"><img src="/${g.id}.${cover}" alt="" width="960" height="540"></div>
      <div class="details"><h2>${esc(g.name)}</h2><p>${esc(g.blurb)}</p>
        <div class="actions">
          ${g.players ? `<span class="players">${icon('group')}${esc(g.players.replace('-', '–'))}</span>` : ''}
          <span class="play-button">${offline ? 'Offline right now' : g.games ? 'Open' : icon('play') + 'Play'}</span>
        </div>
      </div>
    </a>`;
  }).join('\n');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#120c3a"><title>${shelf ? esc(shelf.name) + ' · ' : ''}${esc(NAME)}</title>
<link rel="icon" href="/controller.svg"><link rel="preload" as="font" href="/jersey.woff2" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/hub.css"><script src="/hub.js" defer></script></head>
<body>
<header><a class="brand" href="/"><img src="/controller.svg" width="48" height="32" alt="">${esc(NAME)}</a>
<nav aria-label="GameHub controls" hidden>
  <button id="help" aria-haspopup="dialog">${icon('help')}How to play</button>
  <button id="fullscreen" aria-label="Enter fullscreen" title="Enter fullscreen" hidden>${icon('expand')}${icon('leave')}</button>
</nav></header>
<main>
  ${shelf ? `<a class="back" href="/">${icon('back')}All games</a>` : ''}
  <h1><i></i>${shelf ? esc(shelf.name) : 'Choose your game'}<i></i></h1>
  <div class="games">${cards}</div>
</main>
<footer>${icon('screen')}<span>+</span>${icon('phone')}<p>Play on the big screen. Join with your phone.</p></footer>
<dialog aria-labelledby="instructions">
  <button id="close" aria-label="Close instructions" autofocus>${icon('close')}</button>
  <h2 id="instructions">How to play</h2>
  <ol><li><b>Pick a game</b>Open it on a TV or laptop everyone can see.</li>
  <li><b>Start a party</b>Follow the prompts to get your room code.</li>
  <li><b>Join on your phones</b>Scan the QR code or open the same game and enter the code. Once everyone’s in, start the round.</li></ol>
</dialog>
</body></html>`;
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
    const up = http.request({ host: g.host, port: g.port, method: req.method, path: req.url, headers: visitorHeaders(req) }, (r) => { r.on('error', () => res.destroy()); res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    res.on('close', () => up.destroy());                       // the visitor left: let the game know, and stop sending
    up.on('error', () => { if (res.destroyed) return; g.up = false; if (!res.headersSent) { res.writeHead(502, Object.assign({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }, HEAD)); res.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><body style="background:#121316;color:#e9e6df;font-family:system-ui;text-align:center;padding:15vh 20px"><h1>' + esc(g.name) + ' is offline right now</h1><p><a style="color:#d8a94a" href="/">Back to ' + esc(NAME) + '</a></p>'); } else res.end(); });
    req.pipe(up); return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, HEAD); res.end(); return; }
  const shelf = SHELF.find((x) => x.games && (p === '/' + x.id || p === '/' + x.id + '/'));
  if (shelf && p === '/' + shelf.id) { res.writeHead(301, { ...HEAD, Location: p + '/' }); res.end(); return; }
  if (p === '/' || shelf) { const html = page(shelf); res.writeHead(200, Object.assign({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }, HEAD)); res.end(req.method === 'HEAD' ? undefined : html); return; }
  // Only flat files in the public directory are homepage assets.
  const m = /^\/([a-z0-9-]{1,41}\.(jpg|png|webp|svg|woff2|css|js))$/.exec(p);
  if (m && fs.existsSync(path.join(PUB, m[1]))) {
    const mime = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml',
      woff2: 'font/woff2', css: 'text/css', js: 'text/javascript' };
    const cache = ['css', 'js'].includes(m[2]) ? 'no-cache' : 'public, max-age=3600';
    res.writeHead(200, { ...HEAD, 'Content-Type': mime[m[2]], 'Cache-Control': cache });
    if (req.method === 'HEAD') res.end();
    else fs.createReadStream(path.join(PUB, m[1])).pipe(res);
    return;
  }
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
