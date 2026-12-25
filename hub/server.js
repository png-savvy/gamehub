#!/usr/bin/env node
// GameHub - the front door of the games site. It serves the page that lists the games and passes every request under
// /<game id>/ to that game's own server (web pages and WebSockets), so one address and one tunnel carry everything.
// The games live in hub/games.json: { id, name, blurb, players, needs, upstream }. A game is served under /<id>, so it
// must be started with BASE_PATH=/<id>. An entry with "games": [...] in place of "upstream" is a shelf: one card that
// opens its own page of games at /<id>/. "hidden": true leaves a game off the page; its address still works. No dependencies.
//   PORT (8080)  HUB_NAME (GameHub)  TRUST_PROXY=1 (a Cloudflare Tunnel / reverse proxy is the only way in: keep its
//   visitor-address headers; otherwise they are replaced with the address the hub itself sees)
// It also remembers the party (party.js): everybody who is playing together moves from game to game without joining again.
// For that, every game page gets public/party.js as its first script. "join" says how a game's address names a room (the *;
// "?room=*" unless given), and "open": "new" that a room is started by posting to /<id>/new, as the session gateways do.
//   PUBLIC_URL (https://games.example.com: the address in the party's QR code; else taken from the request)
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
const shelfOf = (id) => SHELF.find((s) => s.games?.some((g) => g.id === id && !g.hidden));
const PARTY = require('./party')({ game: (id) => GAMES.find((g) => g.id === id), page: (id) => (shelfOf(id) ? `/${shelfOf(id).id}/` : '/'), publicUrl: process.env.PUBLIC_URL || '' });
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
  'Content-Security-Policy': "default-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" };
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
const cover = (g) => `/${g.id}.${fs.existsSync(path.join(PUB, g.id + '.webp')) ? 'webp' : 'jpg'}`, most = (g) => +(/(\d+) players/.exec(g.players || '')?.[1] || 0);
// what player one's phone can pick from
const list = () => SHELF.flatMap((s) => (s.games || [s]).filter((g) => !g.hidden).map((g) => ({ id: g.id, name: g.name, img: cover(g), most: most(g), up: g.up !== false, shelf: s.games && s.name })));
function page(shelf) {
  const cards = (shelf ? shelf.games : SHELF).filter(g => !g.hidden).map(g => {
    const offline = g.games ? g.games.every(x => x.up === false) : g.up === false;
    return `<a class="game ${g.id}${offline ? ' off' : ''}" href="/${g.id}/"${g.games ? '' : ` data-game="${g.id}" data-most="${most(g)}"${g.open ? ` data-open="${esc(g.open)}"` : ''}`} aria-label="${offline ? 'Offline' : g.games ? 'Open' : 'Play'} ${esc(g.name)}, ${esc(g.players || '')}">
      <div class="art"><img src="${cover(g)}" alt="" width="960" height="540"></div>
      <div class="details"><h2>${esc(g.name)}</h2><p>${esc(g.blurb)}</p>
        <div class="actions">
          ${g.players ? `<span class="players">${icon('group')}${esc(g.players.replace('-', '–'))}</span>` : ''}
          <span class="play-button">${offline ? 'Offline right now' : g.games ? 'Open' : icon('play') + 'Play'}</span>
        </div>
      </div>
    </a>`;
  }).join('\n');
  return shell(shelf ? shelf.name : '', 'tv', `<main>
  ${shelf ? `<a class="back" href="/">${icon('back')}All games</a>` : ''}
  <h1><i></i>${shelf ? esc(shelf.name) : 'Choose your game'}<i></i></h1>
  <section id="here" aria-live="polite" hidden></section>
  <div class="games">${cards}</div>
</main>
<footer>${icon('screen')}<span>+</span>${icon('phone')}<p>Play on the big screen. Join with your phone.</p></footer>
<dialog id="how" aria-labelledby="instructions">
  <button class="close" aria-label="Close instructions" autofocus>${icon('close')}</button>
  <h2 id="instructions">How to play</h2>
  <ol><li><b>Start a party</b>On a TV or laptop everyone can see. Your friends scan the code with their phones.</li>
  <li><b>Pick a game</b>Here, or on the first phone that joined. Every phone goes there.</li>
  <li><b>Switch any time</b>Press “All games” at the top of the screen, or on that phone. Nobody has to join again.</li></ol>
</dialog>
<dialog id="invite" aria-labelledby="scan">
  <button class="close" aria-label="Close" autofocus>${icon('close')}</button>
  <h2 id="scan">Scan to join</h2>
  <svg id="qr" role="img" aria-label="QR code to join the party"><path/></svg>
  <p>or open <b id="where"></b> and type <b id="code"></b></p>
  <ul class="people"></ul>
  <button id="end">End the party</button>
</dialog>
<dialog id="pass" aria-labelledby="ask">
  <button class="close" aria-label="Close">${icon('close')}</button>
  <h2 id="ask">Host password</h2>
  <form><p>This site needs it to start a game. You only type it once.</p><input type="password" required autocomplete="off" aria-label="Host password"><button>Start the game</button></form>
</dialog>`, `<button id="party" hidden>${icon('group')}<span>Start a party</span></button>
  <button id="help" aria-haspopup="dialog">${icon('help')}How to play</button>
  `);
}
// the phone's page: join, and wait while the big screen shows the games
const joinPage = () => shell('Join', 'phone', '<main class="phone"><noscript>This page needs JavaScript.</noscript></main>');
function shell(title, on, body, nav = '') {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#120c3a"><title>${title ? esc(title) + ' · ' : ''}${esc(NAME)}</title>
<link rel="icon" href="/controller.svg"><link rel="preload" as="font" href="/jersey.woff2" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/hub.css"><script src="/party.js" data-on="${on}"></script><script src="/${on === 'tv' ? 'hub' : 'join'}.js" defer></script></head>
<body class="${on}">
<header><a class="brand" href="/"><img src="/controller.svg" width="48" height="32" alt="">${esc(NAME)}</a>
<nav aria-label="GameHub controls" hidden>
  ${nav}<button id="fullscreen" aria-label="Enter fullscreen" title="Enter fullscreen" hidden>${icon('expand')}${icon('leave')}</button>
</nav></header>
${body}
</body></html>`;
}

function visitorHeaders(req) {
  const h = Object.assign({}, req.headers), ip = String(req.socket.remoteAddress || '').replace(/^::ffff:/, '');
  if (!TRUST_PROXY) { delete h['cf-connecting-ip']; delete h['cf-visitor']; h['x-forwarded-for'] = ip; h['x-forwarded-proto'] = 'http'; }
  else if (!h['x-forwarded-for']) h['x-forwarded-for'] = ip;
  return h;
}
// A game's own pages get the party script, as the first script they run. (Not the gateways' doors, which allow no scripts at all.)
const takesParty = (req, r) => req.method === 'GET' && r.statusCode === 200 && /^text\/html/.test(r.headers['content-type'] || '') && !r.headers['content-encoding'] && !/default-src 'none'/.test(r.headers['content-security-policy'] || '');
function withParty(r, res) {
  const parts = []; r.on('data', (d) => parts.push(d)); r.on('end', () => {
    const html = Buffer.from(Buffer.concat(parts).toString('utf8').replace(/<meta charset[^>]*>/i, '$&<script src="/party.js"></script>')), h = { ...r.headers, 'content-length': html.length };
    delete h['transfer-encoding']; delete h['accept-ranges']; delete h.etag; delete h['last-modified']; res.writeHead(200, h); res.end(html);
  });
}
const ipOf = (req) => { const f = TRUST_PROXY && (req.headers['cf-connecting-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()); return String(f || req.socket.remoteAddress || '?'); };
function party(req, res, what) {
  const json = (status, m) => { res.writeHead(status, { ...HEAD, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(m)); };
  if (req.method === 'GET' && what === 'live') return PARTY.listen(res, new URL(req.url, 'http://x').searchParams.get('token'));
  if (req.method === 'GET' && what === 'games') return json(200, list());
  if (req.method !== 'POST') return json(405, {});
  let b = ''; req.setEncoding('utf8'); req.on('data', (d) => { b += d; if (b.length > 2000) req.destroy(); });
  req.on('end', () => { let m; try { m = JSON.parse(b); } catch (e) { return json(400, {}); } json(...PARTY.post(what, m, req, ipOf(req))); });
}
const server = http.createServer((req, res) => {
  let p; try { p = new URL(req.url, 'http://x').pathname; } catch (e) { res.writeHead(400); res.end(); return; }
  if (p === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('ok'); return; }
  const g = gameFor(p);
  if (g) {
    const up = http.request({ host: g.host, port: g.port, method: req.method, path: req.url, headers: visitorHeaders(req) }, (r) => { r.on('error', () => res.destroy()); if (takesParty(req, r)) return withParty(r, res); res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    res.on('close', () => up.destroy());                       // the visitor left: let the game know, and stop sending
    up.on('error', () => { if (res.destroyed) return; g.up = false; if (!res.headersSent) { res.writeHead(502, Object.assign({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }, HEAD)); res.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><body style="background:#121316;color:#e9e6df;font-family:system-ui;text-align:center;padding:15vh 20px"><h1>' + esc(g.name) + ' is offline right now</h1><p><a style="color:#d8a94a" href="/">Back to ' + esc(NAME) + '</a></p>'); } else res.end(); });
    req.pipe(up); return;
  }
  if (p.startsWith('/party/')) return party(req, res, p.slice(7));
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, HEAD); res.end(); return; }
  const shelf = SHELF.find((x) => x.games && (p === '/' + x.id || p === '/' + x.id + '/'));
  if (shelf && p === '/' + shelf.id) { res.writeHead(301, { ...HEAD, Location: p + '/' }); res.end(); return; }
  if (p === '/' || p === '/join' || shelf) { const html = p === '/join' ? joinPage() : page(shelf); res.writeHead(200, Object.assign({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }, HEAD)); res.end(req.method === 'HEAD' ? undefined : html); return; }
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
