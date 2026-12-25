'use strict';
const http = require('node:http'),
  fs = require('node:fs'),
  os = require('node:os');
const { randomBytes, randomInt } = require('node:crypto');
const { WebSocketServer } = require('ws');
const qr = require('qrcode');
const { Party, menu, clean, capacity } = require('./games');
const port = Number(process.env.PORT || 4700);
const base = process.env.BASE_PATH || '';
const rooms = new Map(),
  key = process.env.CREATE_KEY || '';
const lan = Object.values(os.networkInterfaces())
  .flat()
  .find((a) => a.family === 'IPv4' && !a.internal)?.address;
const files = new Map(
  fs
    .readdirSync(__dirname + '/public')
    .map((name) => ['/' + name, fs.readFileSync(__dirname + '/public/' + name)]),
);
const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  css: 'text/css',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
  txt: 'text/plain',
};
const server = http.createServer((req, res) => {
  const path = req.url.split('?')[0];
  if (path === '/healthz' || path === base + '/healthz') return res.end('ok');
  const file = path === base + '/' ? '/index.html' : path.slice(base.length);
  if (!path.startsWith(base + '/') || !files.has(file)) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, {
    'Content-Type': types[file.split('.').pop()],
    'Cache-Control': 'no-cache',
    'Content-Security-Policy':
      "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
  });
  res.end(files.get(file));
});
const wss = new WebSocketServer({ server, path: base + '/ws', maxPayload: 32768 });
function send(ws, data) {
  if (ws.readyState === 1 && ws.bufferedAmount < 256000) ws.send(JSON.stringify(data));
}
function update(room) {
  const p = room.party;
  if (!room.links.size) room.empty = Date.now();
  for (const [id, ws] of room.links) {
    const i = room.ids.indexOf(id);
    send(ws, { state: p.view(i), code: room.code });
  }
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
  if (i >= 0) room.party.people[i].online = false;
  update(room);
}
wss.on('connection', (ws, req) => {
  if (!req.headers.host || (req.headers.origin && req.headers.origin.split('/')[2] !== req.headers.host))
    return ws.close();
  ws.alive = true;
  ws.on('pong', () => (ws.alive = true));
  let room,
    id,
    attempts = 0,
    windowEnd = 0,
    count = 0;
  const error = (message) => send(ws, { error: message });
  send(ws, { menu, locked: !!key });
  ws.on('close', () => disconnect(room, id, ws));
  ws.on('message', (raw) => {
    if (Date.now() > windowEnd) {
      windowEnd = Date.now() + 1000;
      count = 0;
    }
    if (++count > 24) return ws.close();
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
        if (rooms.size >= Number(process.env.MAX_ROOMS || 24)) return error('All rooms are busy.');
        let name = code();
        while (rooms.has(name)) name = code();
        id = token();
        room = { code: name, host: id, ids: [], party: new Party(), links: new Map() };
        rooms.set(name, room);
      } else {
        const target = rooms.get(clean(m.code, 5).toUpperCase());
        if (!target) return send(ws, { error: 'Room not found. Check the code.', reset: true });
        const p = target.party;
        if (m.action === 'resume') {
          if (m.token !== target.host && !target.ids.includes(m.token))
            return send(ws, { reset: true, error: 'Please rejoin the room.' });
          id = m.token;
          const prior = target.links.get(id);
          if (prior) {
            send(prior, { reset: true, error: 'Seat opened in another tab.' });
            prior.close();
          }
        } else if (m.action === 'join') {
          const name = clean(m.name, 14);
          if (!name || p.people.some((a) => a.name.toLowerCase() === name.toLowerCase()))
            return error('Choose a unique name.');
          if (p.people.length >= capacity) return error('This room is full.');
          id = token();
          target.ids.push(id);
          p.join(name);
        } else return;
        room = target;
      }
      room.links.set(id, ws);
      if (id !== room.host) room.party.people[room.ids.indexOf(id)].online = true;
      send(ws, { token: id, code: room.code });
      if (id === room.host) {
        let host = req.headers.host;
        if (lan) host = host.replace(/^(localhost|127\.0\.0\.1)(?=:|$)/, lan);
        const proto =
          process.env.TRUST_PROXY === '1' && req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
        const url = (process.env.PUBLIC_URL || proto + '://' + host).replace(/\/$/, '') + base + '/';
        qr.toDataURL(url + '?room=' + room.code, { margin: 2, width: 320 })
          .then((image) => send(ws, { image, url }))
          .catch(() => send(ws, { url }));
      }
    } else {
      const p = room.party;
      if (room.links.get(id) !== ws || m.seq !== p.seq) return;
      if (m.action === 'pause') p.pause(m.value === 1);
      else if (p.paused && m.action === 'submit') return error('Paused. Press Keep going first.');
      else if (m.action === 'leave' && p.stage === 'lobby') {
        if (id === room.host) {
          rooms.delete(room.code);
          for (const client of room.links.values()) {
            send(client, { reset: true, error: 'Party closed.' });
            client.close();
          }
          room.links.clear();
          return;
        }
        const pos = room.ids.indexOf(id);
        room.ids.splice(pos, 1);
        p.people.splice(pos, 1);
        room.links.delete(id);
        send(ws, { reset: true, out: true });
        ws.close();
      } else if (id === room.host) {
        if (m.action === 'lobby') p.phase('lobby');
        else if (m.action === 'next') p.advance();
        else if (m.action === 'start' && ['lobby', 'final'].includes(p.stage)) p.start();
        else if (p.stage === 'lobby' && m.action === 'select' && Number.isInteger(m.value) && menu[m.value])
          p.selected = m.value;
        else if (
          p.stage === 'lobby' &&
          m.action === 'remove' &&
          Number.isInteger(m.value) &&
          room.ids[m.value]
        ) {
          const [removed] = room.ids.splice(m.value, 1);
          p.people.splice(m.value, 1);
          const client = room.links.get(removed);
          room.links.delete(removed);
          if (client) {
            send(client, { reset: true, out: true, error: 'You left the room.' });
            client.close();
          }
        }
      } else if (m.action === 'submit' && ['write', 'caption', 'vote'].includes(p.stage)) {
        const i = room.ids.indexOf(id);
        p.submit(i, m.value);
        if (
          m.seq === p.seq &&
          !(p.stage === 'write' ? p.answers : p.stage === 'caption' ? p.captions : p.votes).has(i)
        )
          return error('Try another response. Keep secret words out of your clue.');
      }
    }
    update(room);
  });
});
setInterval(() => {
  for (const [name, r] of rooms) {
    if (!r.links.size && Date.now() - r.empty > 20 * 60000) rooms.delete(name);
    else if (r.party.deadline && Date.now() >= r.party.deadline) {
      r.party.advance();
      update(r);
    }
  }
}, 250).unref();
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) ws.terminate();
    else {
      ws.alive = false;
      ws.ping();
    }
  }
}, 30000).unref();
server.listen(port, '0.0.0.0', () => console.log('Zackbox Games at http://localhost:' + port + base + '/'));
