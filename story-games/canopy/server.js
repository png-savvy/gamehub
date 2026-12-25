'use strict';
// Canopy: rooms in memory, one TV (the host) and up to 12 phones per room. The story runs here; screens only draw it.
const http = require('node:http'),
  fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const { execFile } = require('node:child_process');
const { randomBytes, randomInt } = require('node:crypto');
const { WebSocketServer } = require('ws');
const qr = require('qrcode');
const { Party, CAP, TIMERS, PACES, MOST } = require('./engine');
const STORY = require('./story');
const { shots } = require('./story/shots');

const port = Number(process.env.PORT || 4900);
const base = process.env.BASE_PATH || '';
const key = process.env.CREATE_KEY || '';
const rooms = new Map();
const lan = Object.values(os.networkInterfaces())
  .flat()
  .find((a) => a && a.family === 'IPv4' && !a.internal)?.address;
const PUB = path.join(__dirname, 'public');
const files = new Map();
for (const folder of ['', 'art/', 'voice/', 'refs/', 'sprites/']) {
  if (!fs.existsSync(path.join(PUB, folder))) continue;
  for (const f of fs.readdirSync(path.join(PUB, folder), { withFileTypes: true })) {
    if (f.isFile()) files.set('/' + folder + f.name, path.join(PUB, folder, f.name));
  }
}
// ART_OVERLAY=<folder in public/>: pictures there are shown instead of public/art/ ones (e.g. the Blender opening).
const OVERLAY = /^[a-z0-9-]+$/.test(process.env.ART_OVERLAY || '') ? path.join(PUB, process.env.ART_OVERLAY) : null;
const overlayArt = () => (OVERLAY && fs.existsSync(OVERLAY) ? fs.readdirSync(OVERLAY).filter((f) => f.endsWith('.webp')) : []);
for (const f of overlayArt()) files.set('/art/' + f, path.join(OVERLAY, f));
// What each shot shows, and which have a finished picture. Pictures and voices can be added while the server runs.
const shotInfo = Object.fromEntries(Object.entries(shots).map(([id, s]) => [id, { place: s.place, desc: s.desc, move: s.move, cast: s.cast.map((c) => STORY.cast[c]?.name || c) }]));
const generated = {
  '/art.json': () =>
    JSON.stringify({
      shots: shotInfo,
      have: [
        ...new Set([...(fs.existsSync(path.join(PUB, 'art')) ? fs.readdirSync(path.join(PUB, 'art')).filter((f) => f.endsWith('.webp')) : []), ...overlayArt()]),
      ].map((f) => f.slice(0, -5)),
    }),
  '/endings.json': () => JSON.stringify(STORY.endings.map((e) => ({ id: e.id, title: e.title, outcome: e.outcome, tier: e.tier }))),
};
// A picture or voice clip made after start: plain names only, so nothing outside those folders can be reached.
function lateFile(file) {
  const m = /^\/(art|voice|refs|sprites)\/([A-Za-z0-9_]+\.(webp|mp3|json|png))$/.exec(file);
  if (!m) return null;
  const over = m[1] === 'art' && OVERLAY ? path.join(OVERLAY, m[2]) : null;
  const full = over && fs.existsSync(over) ? over : path.join(PUB, m[1], m[2]);
  if (!fs.existsSync(full)) return null;
  files.set(file, full);
  return full;
}
const types = {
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

const FEEDBACK_FILE = path.join(__dirname, 'feedback.jsonl');
const T3_NODE = process.env.T3_ACP_MCP_NODE || '';
const T3_ENTRY = process.env.T3_ACP_MCP_ENTRYPOINT || '';
let t3ThreadId = process.env.T3_THREAD_ID || '';
const t3Available = () => !!T3_NODE;

function callT3(toolName, args) {
  return new Promise((resolve, reject) => {
    const argv = [...(T3_ENTRY ? [T3_ENTRY] : []), 'acp-mcp-call', toolName, JSON.stringify(args || {})];
    execFile(
      T3_NODE,
      argv,
      { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, timeout: 20000, maxBuffer: 2 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) return reject(new Error((stderr || err.message || 'T3 call failed').trim()));
        try {
          const parsed = JSON.parse(String(stdout || '').trim());
          if (parsed.isError) return reject(new Error(parsed.content?.[0]?.text || 'T3 error'));
          resolve(parsed.structuredContent || parsed);
        } catch {
          reject(new Error('Invalid T3 response: ' + String(stdout || '').slice(0, 140)));
        }
      },
    );
  });
}

async function resolveT3Thread() {
  if (t3ThreadId) return t3ThreadId;
  const r = await callT3('t3_thread_list', { limit: 1 });
  t3ThreadId = (r && (r.currentThreadId || r.threads?.[0]?.threadId)) || '';
  return t3ThreadId;
}

function readJsonBody(req, limit = 32768) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > limit) {
        reject(new Error('Body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(data || '{}'));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function handleFeedback(req, res) {
  const sendJson = (code, obj) => {
    res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(obj));
  };
  const addr = req.socket?.remoteAddress || '';
  const isLocal =
    addr === '127.0.0.1' ||
    addr === '::1' ||
    addr === '::ffff:127.0.0.1' ||
    addr.startsWith('192.168.') ||
    addr.startsWith('::ffff:192.168.') ||
    addr.startsWith('10.') ||
    addr.startsWith('::ffff:10.');
  if (!isLocal) return sendJson(403, { error: 'Local dev only' });

  if (req.method === 'GET') {
    const items = fs.existsSync(FEEDBACK_FILE)
      ? fs
          .readFileSync(FEEDBACK_FILE, 'utf8')
          .trim()
          .split('\n')
          .filter(Boolean)
          .slice(-40)
          .map((l) => {
            try {
              return JSON.parse(l);
            } catch {
              return null;
            }
          })
          .filter(Boolean)
      : [];
    return sendJson(200, { ok: true, t3Available: t3Available(), items });
  }
  if (req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const text = String(body.message || '').trim();
      if (!text) return sendJson(400, { error: 'Empty feedback' });
      const ctx = body.context && typeof body.context === 'object' ? body.context : {};
      const tag = String(body.tag || 'General').slice(0, 24);
      const sendToT3 = body.sendToT3 !== false && t3Available();
      const entry = {
        id: randomBytes(6).toString('hex'),
        at: new Date().toISOString(),
        tag,
        message: text,
        context: ctx,
        sentToT3: false,
      };
      if (sendToT3) {
        try {
          const threadId = await resolveT3Thread();
          if (threadId) {
            const ctxLines = [
              `[CANOPY IN-GAME FEEDBACK — ${tag}]`,
              `Node: ${ctx.node || '-'} | Stage: ${ctx.stage || '-'}${ctx.lineIndex ? ` | Line: ${ctx.lineIndex}` : ''}${ctx.who ? ` | Speaker: ${ctx.who}${ctx.emotion ? ` (${ctx.emotion})` : ''}` : ''}`,
              `Shot: ${ctx.shot || '-'}${ctx.renderedImg ? ` (rendered: ${ctx.renderedImg}${ctx.renderMode ? `, ${ctx.renderMode}` : ''})` : ''}${ctx.clip ? ` | Clip: ${ctx.clip}` : ''}`,
              ctx.lineText ? `On-screen line: "${ctx.lineText}"` : ctx.ask ? `On-screen choice: "${ctx.ask}"` : '',
              ctx.hud ? `HUD: ${ctx.hud}` : '',
              '',
              `Feedback: ${text}`,
            ]
              .filter(Boolean)
              .join('\n');
            await callT3('t3_thread_send', { threadId, message: ctxLines, mode: 'auto' });
            entry.sentToT3 = true;
          }
        } catch (e) {
          entry.t3Error = e.message || 'T3 send failed';
        }
      }
      fs.appendFileSync(FEEDBACK_FILE, JSON.stringify(entry) + '\n');
      return sendJson(200, { ok: true, entry });
    } catch (e) {
      return sendJson(500, { error: e.message || 'Feedback error' });
    }
  }
  return sendJson(405, { error: 'Method not allowed' });
}

const server = http.createServer((req, res) => {
  const p = req.url.split('?')[0];
  if (p === '/api/feedback' || p === base + '/api/feedback') return handleFeedback(req, res);
  if (p === '/healthz' || p === base + '/healthz') return res.end('ok');
  if (base && p === base) {
    res.writeHead(301, { Location: base + '/' });
    return res.end();
  }
  const file = p === base + '/' ? '/index.html' : p.slice(base.length);
  if (p.startsWith(base + '/') && generated[file]) {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(generated[file]());
  }
  if (!p.startsWith(base + '/') || (!files.has(file) && !lateFile(file))) {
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
    'Cache-Control': file.startsWith('/voice/') || file.startsWith('/art/') ? 'public, max-age=3600' : 'no-store',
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
    if (++count > 40) return ws.close(); // mashing in action scenes is counted on the phone, not here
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
        qr.toDataURL(url + '?room=' + room.code, { margin: 1, width: 320, color: { dark: '#0b140d', light: '#efe6cf' } })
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
    if (['vote', 'force', 'fine', 'skip', 'act'].includes(a) && m.seq !== p.seq) return;
    if (a === 'vote') ok = p.vote(seat, m.o);
    else if (a === 'force') ok = p.force(seat, m.o);
    else if (a === 'fine') ok = p.fine(seat);
    else if (a === 'act') ok = p.act(seat, Number(m.score));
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
      else if (a === 'start' && (p.stage === 'lobby' || p.stage === 'ending')) (p.start(), (ok = true));
      else if (a === 'lobby' && (p.stage === 'ending' || p.paused)) (p.setStage('lobby', {}, 0), (ok = true));
      else if (a === 'settings' && p.stage === 'lobby' && m.settings && typeof m.settings === 'object') {
        const s = m.settings;
        if (Number.isInteger(s.timer) && TIMERS[s.timer] !== undefined) p.settings.timer = s.timer;
        if (Number.isInteger(s.pace) && PACES[s.pace] !== undefined) p.settings.pace = s.pace;
        if (Number.isInteger(s.overrides) && s.overrides >= 0 && s.overrides <= MOST) p.settings.overrides = s.overrides;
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

server.listen(port, () => console.log('Canopy at http://localhost:' + port + base + '/'));
