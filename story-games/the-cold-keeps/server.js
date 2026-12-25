'use strict';
// The Cold Keeps: rooms in memory, one TV (the host) and up to 12 phones each. The story runs here; screens only draw it.
const http = require('node:http'),
  fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const { randomBytes, randomInt } = require('node:crypto');
const { WebSocketServer } = require('ws');
const qr = require('qrcode');
const { Party, CAP, TIMERS, PACES, MOST } = require('./engine');

const port = Number(process.env.PORT || 4950);
const base = process.env.BASE_PATH || '';
const key = process.env.CREATE_KEY || '';
const rooms = new Map();
const lan = Object.values(os.networkInterfaces())
  .flat()
  .find((a) => a && a.family === 'IPv4' && !a.internal)?.address;
const PUB = path.join(__dirname, 'public');
const files = new Map();
(function scan(dir, at) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.isDirectory()) scan(path.join(dir, f.name), at + f.name + '/');
    else files.set(at + f.name, path.join(dir, f.name));
  }
})(PUB, '/');
const types = {
  json: 'application/json',
  mp3: 'audio/mpeg',
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  css: 'text/css',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
  txt: 'text/plain',
  jpg: 'image/jpeg',
  webp: 'image/webp',
};
const clean = (s, n) =>
  String(s ?? '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .trim()
    .slice(0, n);

const server = http.createServer((req, res) => {
  const p = req.url.split('?')[0];
  if (p === '/healthz' || p === base + '/healthz') return res.end('ok');
  if (base && p === base) {
    res.writeHead(301, { Location: base + '/' });
    return res.end();
  }
  const file = p === base + '/' ? '/index.html' : p.slice(base.length);
  if (!p.startsWith(base + '/') || !files.has(file)) {
    res.writeHead(404);
    return res.end();
  }
  const src = files.get(file);
  const size = fs.statSync(src).size;
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
  const start = range ? Number(range[1]) : 0;
  const end = range?.[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
  if (start > end) {
    res.writeHead(416, { 'Content-Range': 'bytes */' + size });
    return res.end();
  }
  res.writeHead(range ? 206 : 200, {
    'Accept-Ranges': 'bytes',
    'Content-Length': end - start + 1,
    ...(range ? { 'Content-Range': 'bytes ' + start + '-' + end + '/' + size } : {}),
    'Content-Type': types[file.split('.').pop()] || 'application/octet-stream',
    'Cache-Control': /^\/(voice\/.*mp3|audio\/.*mp3|shots\/.*webp|fonts)/.test(file) ? 'public, max-age=3600' : 'no-store',
    'Content-Security-Policy':
      "default-src 'self'; connect-src 'self' ws: wss:; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
  });
  if (req.method === 'HEAD') return res.end();
  const stream = fs.createReadStream(src, { start, end });
  stream.on('error', () => res.destroy()).pipe(res);
  res.on('close', () => stream.destroy());
});

const wss = new WebSocketServer({ server, path: base + '/ws', maxPayload: 16384 });
function send(ws, data) {
  if (ws.readyState === 1 && ws.bufferedAmount < 256000) ws.send(JSON.stringify(data));
}
// Player one: the first phone that is still here, unless the hub in front says it is somebody else. That phone can do everything
// the big screen can, except close the room.
function lead(room) {
  const p = room.party.people,
    i = p.findIndex((a) => a.online && a.name.toLowerCase() === room.first);
  return i >= 0 ? i : p.findIndex((a) => a.online);
}
function update(room) {
  if (!room.links.size) room.empty ||= Date.now();
  else room.empty = 0;
  for (const [id, ws] of room.links)
    send(ws, { state: { ...room.party.view(id === room.host ? -1 : room.ids.indexOf(id)), lead: lead(room), muted: !!room.muted }, code: room.code });
}
const token = () => randomBytes(20).toString('hex');
function code() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 5 }, () => letters[randomInt(letters.length)]).join('');
}
function disconnect(room, id, ws) {
  if (!room || room.links.get(id) !== ws) return;
  room.links.delete(id);
  const i = room.ids.indexOf(id);
  if (i >= 0) {
    room.party.people[i].online = false;
    room.party.presence();
  }
  update(room);
}

wss.on('connection', (ws, req) => {
  if (!req.headers.host || (req.headers.origin && req.headers.origin.split('/')[2] !== req.headers.host)) {
    console.warn('WS rejected origin/host:', req.headers.origin, req.headers.host);
    return ws.close();
  }
  ws.alive = true;
  ws.on('pong', () => (ws.alive = true));
  let room,
    id,
    attempts = 0,
    windowEnd = 0,
    count = 0;
  const error = (message) => send(ws, { error: message });
  send(ws, { hello: 1, locked: !!key, cap: CAP });
  ws.on('close', () => disconnect(room, id, ws));
  ws.on('message', (raw) => {
    if (Date.now() > windowEnd) ((windowEnd = Date.now() + 1000), (count = 0));
    if (++count > 40) return count > 400 ? ws.close() : undefined; // an excited thumb is ignored, a flood is cut off; taps are counted on the phone, which reports a few times a second
    let m;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    if (!m || typeof m !== 'object') return;
    if (!room) {
      if (++attempts > 12) return error('Refresh to try again.');
      if (m.action === 'create') {
        if (key && m.key !== key) return error('Check the host password.');
        if (rooms.size >= Number(process.env.MAX_ROOMS || 16)) return error('All rooms are busy. Try again later.');
        let name = code();
        while (rooms.has(name)) name = code();
        id = token();
        room = { code: name, host: id, ids: [], party: new Party(), links: new Map(), empty: 0 };
        rooms.set(name, room);
      } else {
        const target = rooms.get(clean(m.code, 5).toUpperCase());
        if (!target) return send(ws, { error: 'Room not found. Check the code.', reset: true });
        const p = target.party;
        if (m.action === 'resume') {
          if (m.token !== target.host && !target.ids.includes(m.token))
            return send(ws, { reset: true, error: 'Please join again.' });
          id = m.token;
          const prior = target.links.get(id);
          if (prior) {
            send(prior, { reset: true, error: 'Opened in another tab.' });
            prior.close();
          }
        } else if (m.action === 'join') {
          const name = clean(m.name, 12);
          if (!name || p.people.some((a) => a.name.toLowerCase() === name.toLowerCase()))
            return error('Choose a different name.');
          if (p.people.length >= CAP) return error('This story is full (12 players).');
          id = token();
          target.ids.push(id);
          p.join(name);
        } else return;
        room = target;
      }
      room.links.set(id, ws);
      if (id !== room.host) room.party.people[room.ids.indexOf(id)].online = true;
      send(ws, { token: id, code: room.code, host: id === room.host });
      if (id === room.host) {
        let host = req.headers.host;
        if (lan) host = host.replace(/^(localhost|127\.0\.0\.1)(?=:|$)/, lan);
        const proto = process.env.TRUST_PROXY === '1' && req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
        const url = (process.env.PUBLIC_URL || proto + '://' + host).replace(/\/$/, '') + base + '/';
        qr.toDataURL(url + '?room=' + room.code, { margin: 1, width: 320, color: { dark: '#0a0f13', light: '#dfe8ea' } })
          .then((image) => send(ws, { image, url }))
          .catch(() => send(ws, { url }));
      }
      return update(room);
    }
    const p = room.party,
      host = id === room.host,
      seat = host ? -1 : room.ids.indexOf(id);
    if (room.links.get(id) !== ws) return;
    let ok = false;
    const a = m.action;
    if (['vote', 'force', 'fine', 'skip', 'act', 'progress', 'look', 'ready'].includes(a) && m.seq !== p.seq) return;
    if (a === 'vote') ok = p.vote(seat, m.o);
    else if (a === 'force') ok = p.force(seat, m.o);
    else if (a === 'fine') ok = p.fine(seat);
    else if (a === 'act') ok = p.act(seat, Number(m.score));
    else if (a === 'progress') ok = p.progress(seat, Number(m.score));
    else if (a === 'look') ok = p.look(seat, m.i);
    else if (a === 'ready') ok = p.ready(seat);
    else if (a === 'skip' && !host) ok = p.skip(seat);
    else if (a === 'pause') ok = (typeof m.on !== 'boolean' || m.on === !p.paused) && p.pause(); // anybody's phone
    else if (a === 'leave' && !host && p.stage === 'lobby') {
      room.ids.splice(seat, 1);
      p.remove(seat);
      room.links.delete(id);
      send(ws, { reset: true, out: true });
      ws.close();
      ok = true;
    } else if (host || seat === lead(room)) {
      if (a === 'next' && m.seq === p.seq) ok = p.advance();
      else if (a === 'turn' && m.seq === p.seq) ok = p.turn(m.d);
      else if (a === 'mute') ((room.muted = !room.muted), (ok = true));
      else if (a === 'first' && host) ((room.first = clean(m.name, 14).toLowerCase()), (ok = true));
      else if (a === 'start' && (p.stage === 'lobby' || p.stage === 'end')) (p.start(), (ok = true));
      else if (a === 'retry' && Number.isInteger(m.ch)) ok = p.retry(m.ch);
      else if (a === 'lobby' && (p.stage === 'end' || p.paused)) (p.setStage('lobby', {}, 0), (ok = true));
      else if (a === 'settings' && p.stage === 'lobby' && m.settings && typeof m.settings === 'object') {
        const s = m.settings;
        if (Number.isInteger(s.timer) && TIMERS[s.timer] !== undefined) p.settings.timer = s.timer;
        if (Number.isInteger(s.pace) && PACES[s.pace] !== undefined) p.settings.pace = s.pace;
        if (Number.isInteger(s.overrides) && s.overrides >= 0 && s.overrides <= MOST) p.settings.overrides = s.overrides;
        if (s.gore === 0 || s.gore === 1) p.settings.gore = s.gore;
        p.seq++;
        ok = true;
      } else if (
        a === 'remove' &&
        Number.isInteger(m.seat) &&
        room.ids[m.seat] &&
        m.seat !== seat &&
        (p.stage === 'lobby' || !p.people[m.seat].online)
      ) {
        const [gone] = room.ids.splice(m.seat, 1);
        p.remove(m.seat);
        const client = room.links.get(gone);
        room.links.delete(gone);
        if (client) {
          send(client, { reset: true, out: true, error: 'You were removed from the story.' });
          client.close();
        }
        ok = true;
      } else if (a === 'close' && host) {
        rooms.delete(room.code);
        for (const client of room.links.values()) {
          send(client, { reset: true, error: 'The story has ended.' });
          client.close();
        }
        room.links.clear();
        return;
      }
    }
    if (ok) update(room);
  });
});

setInterval(() => {
  for (const [name, r] of rooms) {
    if (!r.links.size && r.empty && Date.now() - r.empty > 30 * 60000) rooms.delete(name);
    else
      try {
        if (r.party.tick()) update(r);
      } catch (e) {
        console.error('room ' + name + ':', e);
        r.party.setStage('lobby', {}, 0);
        update(r);
      }
  }
}, 150).unref();
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) ws.terminate();
    else ((ws.alive = false), ws.ping());
  }
}, 30000).unref();

server.listen(port, () => console.log('The Cold Keeps at http://localhost:' + port + base + '/'));
