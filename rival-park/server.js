// Rival Park - game server. The games run HERE; every device is a window into them.
//   /screen  the shared big screen (TV / laptop): the team's view, keyboard and gamepad players
//   /pad     a phone: either the Rival's private screen or a team controller with its own view
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const QRCode = require('qrcode');
const RP = require('./public/js/core.js');
require('./public/js/chase.js');
require('./public/js/manor.js');
require('./public/js/orchard.js');
require('./public/js/parade.js');
require('./public/js/maze.js');
require('./public/js/comet.js');
require('./public/js/dig.js');
require('./public/js/titan.js');

let PORT = parseInt(process.env.PORT, 10) || 4600;
const PORT_FIXED = !!process.env.PORT;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC = path.join(__dirname, 'public');
const MAX_PLAYERS = parseInt(process.env.MAX_PLAYERS, 10) || 8;
const MAX_CONNS = parseInt(process.env.MAX_CONNS, 10) || 40;         // sockets one party accepts (screens, phones, spectators)
const INTRO = parseFloat(process.env.INTRO) || 3;
const MIME = { '.woff2': 'font/woff2', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon' };

const BUILD = (() => {
  const h = crypto.createHash('sha1');
  const walk = (dir) => { for (const f of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const fp = path.join(dir, f.name); if (f.isDirectory()) walk(fp); else { h.update(f.name); h.update(fs.readFileSync(fp)); } } };
  try { walk(PUBLIC); } catch (e) { h.update(String(Math.random())); }
  return h.digest('hex').slice(0, 10);
})();

function lanAddresses() {
  const out = [];
  const ifs = os.networkInterfaces();
  for (const name of Object.keys(ifs)) for (const a of ifs[name] || []) if (a.family === 'IPv4' && !a.internal) out.push(a.address);
  const score = (ip) => (ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ? 2 : ip.startsWith('169.254.') ? 9 : 5);
  return out.sort((a, b) => score(a) - score(b));
}
const baseUrl = () => (process.env.PUBLIC_URL ? process.env.PUBLIC_URL.replace(/\/+$/, '') : `http://${lanAddresses()[0] || 'localhost'}:${PORT}`);
const joinUrl = () => baseUrl() + (process.env.RP_ROOM ? '' : '/pad');      // behind gateway.js the address already ends in /j/<code>

// ---------------------------------------------------------------- files
const ROUTES = { '/': '/index.html', '/pad': '/pad.html', '/play': '/pad.html', '/screen': '/screen.html', '/tv': '/screen.html' };
const server = http.createServer(async (req, res) => {
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); res.end('Bad request'); return; }
  if (urlPath.indexOf('\0') >= 0) { res.writeHead(400); res.end('Bad request'); return; }
  if (urlPath.length > 1) urlPath = urlPath.replace(/\/+$/, '');
  if (urlPath === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('ok'); return; }
  if (urlPath === '/info') { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify({ joinUrl: joinUrl(), port: PORT })); return; }
  if (urlPath === '/qr.svg') {
    try {
      const svg = await QRCode.toString(joinUrl(), { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1b1440', light: '#ffffff' } });
      res.writeHead(200, { 'Content-Type': MIME['.svg'], 'Cache-Control': 'no-store' }); res.end(svg);
    } catch (e) { res.writeHead(500); res.end('QR error'); }
    return;
  }
  if (ROUTES[urlPath]) urlPath = ROUTES[urlPath];
  const file = path.normalize(path.join(PUBLIC, urlPath));
  if (file !== PUBLIC && !file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(data);
  });
});

// ---------------------------------------------------------------- party state
// (the wall clock steps backwards under WSL: everything is paced from hrtime)
const T0 = process.hrtime.bigint();
const steady = () => Number(process.hrtime.bigint() - T0) / 1e6;
const conns = new Set();
const players = new Map();              // id -> { id, name, slot, dev, conn, wins, away }
let soloId = null, practiceTeam = null;                      // A lone player can take either side, even on the TV.
let gameId = 'chase';
const opts = { bots: 'auto', rotate: false, len: 1, duo: false, phantoms: 'auto', keepers: 'auto', map: 'manor' };     // bots: 'auto' (fill the team to three) or how many robots to add, 0-7
let phase = 'lobby';                    // lobby | intro | play | result
let lastMap = null;                      // the house Phantom Manor was last played in: Random never repeats it
let sim = null, cast = null, result = null, introLeft = 0, resultAt = 0, round = 0, dirty = true, seq = 0, paused = false;

const send = (c, obj) => { if (c.ws.readyState === 1) c.ws.send(typeof obj === 'string' ? obj : JSON.stringify(obj)); };
const note = (c, msg) => send(c, { t: 'note', msg });
const cleanName = (s, d) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 12) || d || 'Player';
const phones = () => [...players.values()].filter((p) => p.dev === 'phone' && !p.away);
function fixSolo() {
  const active = [...players.values()].filter(p => !p.away);
  if (active.length === 1) {
    if (practiceTeam === active[0].id) { soloId = null; return; }
    if (soloId === active[0].id) return;
  } else practiceTeam = null;
  const ph = phones();
  if (!soloId || !ph.some((p) => p.id === soloId)) soloId = ph.length ? ph[0].id : null;
}
function addPlayer(c, id, name, dev) {
  let p = players.get(id);
  if (!p) {
    if (players.size >= MAX_PLAYERS) { note(c, 'The park is full (' + MAX_PLAYERS + ' players)'); send(c, { t: 'full' }); return null; }
    const used = new Set([...players.values()].map((q) => q.slot));
    let slot = 0; while (used.has(slot)) slot++;
    p = { id, name, slot, dev, conn: c, wins: 0, away: false };
    players.set(id, p);
  }
  p.conn = c; p.away = false; p.name = name; c.pids.add(id);
  fixSolo(); seat(p); dirty = true;
  return p;
}
// Coming in the middle of a round: take over a robot on the team, or the character of somebody who left. With neither, watch
// until the next round. The Rival is never handed over: that is a secret screen, and a round's worth of plans.
function seat(p) {
  if (!sim || !cast || (phase !== 'intro' && phase !== 'play') || process.env.AUTOPLAY === '1') return;
  if ([cast.solo, cast.solo2, ...cast.team].some((m) => m && m.id === p.id)) return;
  const G = RP.GAMES[cast.game], phone = p.dev === 'phone', gone = (m) => !m.bot && players.get(m.id)?.away !== false;
  // a phone belongs with the crew inside the Titan, and nobody becomes the enemy while there is a friend's place left
  const open = G.phonesOnly && !phone ? [] : cast.team.filter((m) => (m.bot || gone(m)) && (phone || !m.crew));
  const rank = (m) => (gone(m) ? 4 : 0) + (m.foe ? 2 : 0) + (G.crew && phone && !m.crew ? 1 : 0);
  const m = open.sort((a, b) => rank(a) - rank(b))[0];
  if (!m || !sim.swap(m.id, p)) return void (p.conn && note(p.conn, 'This round is full. You play in the next one'));
  // the character keeps its colour, and the player takes that colour along when nobody else has it
  if (m.slot < 8 && ![...players.values()].some((q) => q !== p && q.slot === m.slot)) p.slot = m.slot;
  cast.team[cast.team.indexOf(m)] = { ...m, id: p.id, name: p.name, bot: false, dev: p.dev };
  for (const c of conns) if (c.screen || c === p.conn) note(c, c === p.conn && !c.screen ? 'You take over from ' + m.name : p.name + ' takes over from ' + m.name);
}
function dropPlayer(id) {
  const p = players.get(id);
  if (!p) return;
  if (p.conn) p.conn.pids.delete(id);
  if (phase === 'lobby') players.delete(id);
  else { p.away = true; p.conn = null; if (sim) sim.setInput(id, {}); }
  fixSolo(); dirty = true;
}

// Preview the same partner in the lobby that the round will assign.
function secondPhone() {
  const pair = gameId === 'manor' && (opts.phantoms === 'auto' ? phones().length >= 6 : opts.phantoms === 2);
  if (!soloId || !(pair || (RP.GAMES[gameId].duo && opts.duo))) return null;
  const others = phones().filter(p => p.id !== soloId);
  if (!others.length) return pair ? { id: 'bot-phantom', name: 'Robo Phantom', slot: 1, bot: true } : null;
  const { id, name, slot } = others[round % others.length];
  return { id, name, slot, bot: false };
}

function startRound() {
  if (phase !== 'lobby' && phase !== 'result') return;
  for (const p of [...players.values()]) if (p.away) players.delete(p.id);
  fixSolo();
  const G = RP.GAMES[gameId];
  const humans = [...players.values()];
  if (!humans.length) return;
  const soloP = players.get(soloId);
  const solo = soloP ? { id: soloP.id, name: soloP.name, slot: soloP.slot, bot: false } : { id: 'bot-solo', name: 'Robo ' + G.solo.replace(/^The /, ''), slot: 5, bot: true };
  if (G.phonesOnly && humans.length > 1 && !phones().length) { for (const c of conns) note(c, G.name + ' is played on phones: join with a phone first'); return; }
  const solo2 = secondPhone();
  const team = humans.filter((p) => p.id !== solo.id && (!solo2 || p.id !== solo2.id) && (!G.phonesOnly || humans.length === 1 || p.dev === 'phone')).map((p) => ({ id: p.id, name: p.name, slot: p.slot, bot: false, dev: p.dev }));
  const usedSlots = new Set(humans.map((p) => p.slot));
  const freeSlot = () => { let slot = 0; while (usedSlots.has(slot)) slot++; usedSlots.add(slot); return slot; };
  // "guide" games turn the usual sides round: the phone helps the team, and one or two of the others are the enemy
  if (G.guide) {
    const nFoe = team.length >= 6 ? 2 : 1;
    if (team.length >= 3) for (let k = 0; k < nFoe; k++) team[(round + k * Math.ceil(team.length / 2)) % team.length].foe = true;
  }
  // "crew" games: every phone is on the phone side together; the players at the big screen are the other side
  if (G.crew) {
    for (const p of team) if (p.dev === 'phone' && p.id !== practiceTeam) p.crew = true;
    const crewN = () => 1 + team.filter((p) => p.crew).length;
    if (!team.some((p) => !p.crew)) {                     // nobody at the big screen: with enough phones, one or two of them play the Heroes there instead
      const ph = team.filter((p) => p.crew), n = ph.length >= 6 ? 2 : ph.length >= 2 ? 1 : 0;
      for (let k = 0; k < n; k++) ph[(round + k * Math.ceil(ph.length / 2)) % ph.length].crew = false;
    }
    const wantCrew = opts.bots === 'auto' ? Math.max(3, crewN()) : Math.min(8, crewN() + opts.bots);
    for (let i = 0; crewN() < wantCrew; i++) team.push({ id: 'bot-' + i, name: RP.BOT_NAMES[i], slot: freeSlot(), bot: true, crew: true });
    if (!team.some((p) => !p.crew)) { const n = crewN() >= 5 ? 2 : 1; for (let i = 0; i < n; i++) team.push({ id: 'bot-hero-' + i, name: 'Robo Hero' + (n > 1 ? ' ' + (i + 1) : ''), slot: freeSlot(), bot: true }); }
  }
  const mates = () => (G.crew ? 99 : team.filter((p) => !p.foe).length);
  const want = opts.bots === 'auto' ? Math.max(3, mates()) : Math.max(1, Math.min(8, mates() + opts.bots));      // never an empty team, never more than eight
  for (let i = 0; mates() < want; i++) team.push({ id: 'bot-' + i, name: RP.BOT_NAMES[i], slot: freeSlot(), bot: true });
  if (G.guide && !team.some((p) => p.foe)) { const n = team.length >= 5 ? 2 : 1; for (let i = 0; i < n; i++) team.push({ id: 'bot-foe-' + i, name: 'Robo ' + G.foe1 + (n > 1 ? ' ' + (i + 1) : ''), slot: freeSlot(), bot: true, foe: true }); }
  // Count everyone running in the park, including the Rival and auto-filled Rangers.
  const size = gameId === 'chase' ? Math.min(8, team.length + 1)
    : Math.min(8, Math.max(2, humans.length, opts.bots === 'auto' ? 0 : team.length + (soloP ? 1 : 0)));
  cast = { game: gameId, solo, team, size };
  if (gameId === 'orchard') cast.keepers = opts.keepers === 'auto' ? (size >= 6 ? 3 : 2) : opts.keepers;
  if (solo2) cast.solo2 = solo2;
  if (gameId === 'manor') {
    const others = G.FLOORS.map((f) => f.id).filter((id) => id !== lastMap);
    cast.map = lastMap = opts.map === 'random' ? others[Math.floor(Math.random() * others.length)] : opts.map;
  }
  const auto = process.env.AUTOPLAY === '1';             // test aid: robots drive every character, people only watch
  const sc = (p) => (auto ? Object.assign({}, p, { bot: true }) : p);
  sim = G.create({ players: size, keepers: cast.keepers, map: cast.map, seed: (Math.random() * 1e9) | 0, solo: sc(solo), solo2: solo2 ? sc(solo2) : null, team: team.map(sc), opts: { len: opts.len } });
  result = null; paused = false; phase = 'intro'; introLeft = INTRO; round++; dirty = true;
}
function toLobby() {
  if (opts.rotate && result) {                         // pass the pad: the next phone becomes the Rival
    const ph = phones();
    if (ph.length > 1) { const i = ph.findIndex((p) => p.id === soloId); soloId = ph[(i + 1) % ph.length].id; }
  }
  for (const p of [...players.values()]) if (p.away) players.delete(p.id);
  fixSolo();
  paused = false; phase = 'lobby'; sim = null; cast = null; result = null; dirty = true;
}
function finish() {
  const o = sim.over;
  const name = (id) => { const m = cast.team.concat([cast.solo], cast.solo2 ? [cast.solo2] : []).find((p) => p.id === id); return m ? m.name : ''; };
  result = { winner: o.winner, reason: o.reason, stats: o.stats || {}, by: o.by ? name(o.by) : '', game: cast.game };
  for (const p of players.values()) {
    const m = cast.team.find((q) => q.id === p.id);
    if (!m && p.id !== cast.solo.id && p.id !== cast.solo2?.id) continue;
    const isSolo = p.id === cast.solo.id || p.id === cast.solo2?.id || !!(m && m.crew);
    if (o.winner === 'foes' || RP.GAMES[cast.game].guide) { if ((o.winner === 'foes') === !!(m && m.foe)) p.wins++; }       // the phone is on the team's side
    else if ((o.winner === 'solo') === isSolo) p.wins++;
  }
  phase = 'result'; resultAt = steady(); dirty = true;
}

function lobbyMsg() {
  return JSON.stringify({
    t: 'L', phase, paused, game: gameId, games: Object.keys(RP.GAMES), opts, build: BUILD, url: joinUrl().replace(/^https?:\/\//, ''), max: MAX_PLAYERS, solo: soloId, partner: phase === 'lobby' ? secondPhone() : cast?.solo2, round,
    players: [...players.values()].map((p) => ({ id: p.id, name: p.name, slot: p.slot, dev: p.dev, wins: p.wins, away: p.away })),
    hasScreen: [...conns].some(c => c.screen), cast, result, intro: Math.ceil(introLeft),
  });
}

function act(c, a, v) {
  switch (a) {
    case 'game': if (phase === 'lobby' && RP.GAMES[v]) { gameId = v; dirty = true; } break;
    case 'opt':
      if (phase !== 'lobby' || !v) break;
      if (v.k === 'rotate' || v.k === 'duo') opts[v.k] = !!v.v;
      if (v.k === 'bots') opts.bots = v.v === true || v.v === 'auto' ? 'auto' : v.v === false ? 0 : Number.isInteger(v.v) && v.v >= 0 && v.v <= 7 ? v.v : opts.bots;
      if (v.k === 'phantoms' && ['auto', 1, 2].includes(v.v)) opts.phantoms = v.v;
      if (v.k === 'map' && (v.v === 'random' || RP.GAMES.manor.FLOORS.some((f) => f.id === v.v))) opts.map = v.v;
      if (v.k === 'keepers' && ['auto', 2, 3].includes(v.v)) opts.keepers = v.v;
      if (v.k === 'len' && [0.75, 1, 1.5].includes(v.v)) opts.len = v.v;
      dirty = true; break;
    case 'solo':
      if (phase !== 'lobby') break;
      if (players.size === 1 && v === null) {
        practiceTeam = players.keys().next().value;
        soloId = null; dirty = true;
      } else if (players.has(v) && (players.size === 1 || players.get(v).dev === 'phone')) {
        practiceTeam = null; soloId = v; dirty = true;
      }
      break;
    case 'start': if (phase === 'lobby') startRound(); break;
    case 'pause': if (phase === 'intro' || phase === 'play') { paused = v !== false; dirty = true; } break;       // anybody may
    case 'again': if (phase === 'result' && steady() - resultAt > 1500) { toLobby(); startRound(); } break;
    case 'menu': if (phase !== 'lobby' && (phase !== 'result' || steady() - resultAt > 1500)) toLobby(); break;
    case 'kick': if (phase === 'lobby' && players.has(v)) { const p = players.get(v); if (p.conn) send(p.conn, { t: 'kicked', p: v }); dropPlayer(v); } break;
  }
}
function onMessage(c, m) {
  if (!m || typeof m.t !== 'string') return;
  switch (m.t) {
    case 'hello': addPlayer(c, c.id, cleanName(m.name), 'phone'); send(c, { t: 'you', id: c.id }); break;
    case 'bye': dropPlayer(c.id); break;
    case 'screen': c.screen = true; c.spy = !!m.spy; dirty = true; break;
    case 'local': {
      const slot = String(m.slot || '');
      if (!c.screen || !/^(kb[12]|gp\d)$/.test(slot)) break;
      const pid = c.id + ':' + slot;
      if (m.on) addPlayer(c, pid, cleanName(m.name, slot.startsWith('kb') ? 'Keys ' + slot[2] : 'Pad ' + (+slot[2] + 1)), slot.startsWith('kb') ? 'kb' : 'gp');
      else dropPlayer(pid);
      break;
    }
    case 'in': {
      const pid = typeof m.p === 'string' ? m.p : c.id;
      if (phase === 'play' && sim && c.pids.has(pid)) sim.setInput(pid, m);
      break;
    }
    case 'act': act(c, String(m.a || ''), m.v); break;
  }
}

// ---------------------------------------------------------------- main loop
const STEP = 1 / 60;
let last = process.hrtime.bigint(), acc = 0, snapAt = 0, lobbyAt = 0;
setInterval(() => {
  const t = process.hrtime.bigint();
  let dt = Number(t - last) / 1e9;
  last = t;
  if (dt > 0.25) dt = 0.25;
  if (paused) acc = 0;
  else if (phase === 'intro') { const b = Math.ceil(introLeft); introLeft -= dt; if (Math.ceil(introLeft) !== b) dirty = true; if (introLeft <= 0) { phase = 'play'; dirty = true; acc = 0; } }
  else if (phase === 'play') {
    acc += dt;
    let n = 0;
    while (acc >= STEP && n++ < 6) { try { sim.step(STEP); } catch (e) { console.error('game error', e); } acc -= STEP; if (sim.over) break; }
    if (acc >= STEP) acc = 0;
  } else if (phase === 'result' && steady() - resultAt > 90000) toLobby();
  const now = steady();
  if (sim && now - snapAt >= 33) {
    snapAt = now;
    const ev = sim.ev.splice(0);
    const cache = {};
    const frame = (role) => cache[role] || (cache[role] = JSON.stringify({ t: 's', n: seq, ts: Math.round(now), ev, s: sim.snap(role) }));
    seq++;
    for (const c of conns) {
      if (c.ws.bufferedAmount > 64 * 1024) continue;            // slow link: skip a frame rather than queue it
      const role = c.screen ? (c.spy || c.pids.has(cast.solo.id) ? 'solo' : 'team') : (cast && (c.id === cast.solo.id || cast.team.some((p) => p.crew && p.id === c.id)) ? 'solo' : cast && cast.solo2 && c.id === cast.solo2.id ? 'solo2' : 'team');
      send(c, frame(role));
    }
    if (phase === 'play' && sim.over) finish();
  }
  if (dirty || now - lobbyAt > 1000) { dirty = false; lobbyAt = now; const msg = lobbyMsg(); for (const c of conns) send(c, msg); }
}, 8);

// ---------------------------------------------------------------- connections
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024 });
wss.on('connection', (ws, req) => {
  const id = String(new URL(req.url, 'http://x').searchParams.get('id') || '').slice(0, 40);
  if (!/^[a-zA-Z0-9_-]{6,40}$/.test(id)) { ws.close(); return; }
  if (conns.size >= MAX_CONNS && ![...conns].some((o) => o.id === id)) { ws.close(); return; }
  for (const o of conns) if (o.id === id) { o.replaced = true; try { o.ws.close(); } catch (e) { /* gone */ } }   // the same device reloaded
  const c = { ws, id, pids: new Set(), screen: false, spy: false, alive: true };
  conns.add(c);
  ws.on('pong', () => { c.alive = true; });
  ws.on('error', () => {});
  ws.on('message', (raw) => { let m; try { m = JSON.parse(raw); } catch (e) { return; } try { onMessage(c, m); } catch (e) { console.error('message error', e); } });
  ws.on('close', () => {
    conns.delete(c);
    if (c.replaced) { for (const pid of c.pids) { const p = players.get(pid); if (p && p.conn === c) { p.conn = null; p.away = true; } } dirty = true; return; }
    for (const pid of [...c.pids]) dropPlayer(pid);
  });
  dirty = true;
});
setInterval(() => {
  for (const c of conns) { if (!c.alive) { try { c.ws.terminate(); } catch (e) { /* gone */ } continue; } c.alive = false; try { c.ws.ping(); } catch (e) { /* gone */ } }
}, 8000);

let tries = 0;
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE' && !PORT_FIXED && tries++ < 20) { PORT++; setTimeout(() => server.listen(PORT, HOST), 50); return; }
  console.error(e.code === 'EADDRINUSE' ? `\nPort ${PORT} is already in use. Try:  PORT=4700 npm start\n` : e);
  process.exit(1);
});
server.on('listening', () => {
  if (process.send) { process.send({ t: 'listening' }); return; }        // a party started by gateway.js
  const line = '='.repeat(62);
  console.log(`\n${line}\n  RIVAL PARK\n${line}`);
  console.log(`  Big screen (TV / laptop):   http://localhost:${PORT}/screen`);
  console.log(`  Phones join at:             ${joinUrl()}`);
  console.log(`${line}\n  Ctrl+C to stop.\n`);
});
server.listen(PORT, HOST);
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => process.exit(0));
