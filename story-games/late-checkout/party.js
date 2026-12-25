// Playing with friends. The big screen runs the story by itself, as it does for one player; this only carries messages between
// it and the phones: what is being asked goes out, answers come back. Rooms live in memory and are forgotten when they empty.
// Messages down are Server-Sent Events and messages up are small POSTs, so the game still needs no packages.
import { randomBytes, randomInt } from 'node:crypto'; import os from 'node:os';
const CAP = 12, LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', EMPTY = 10 * 60000, IDLE = 6 * 3600000;
const lan = Object.values(os.networkInterfaces()).flat().find((i) => i && i.family === 'IPv4' && !i.internal)?.address;
const clean = (s, n) => String(s ?? '').normalize('NFC').replace(/[\p{C}\p{Z}]+/gu, ' ').trim().slice(0, n);
const token = () => randomBytes(18).toString('base64url');

export function parties({ base = '', maxRooms = Number(process.env.MAX_ROOMS || 40), createKey = process.env.CREATE_KEY || '', now = Date.now } = {}) {
  const rooms = new Map(), hits = new Map();
  const send = (res, m) => { if (res && !res.destroyed) res.write(`data: ${JSON.stringify(m)}\n\n`); };
  const people = (r) => r.people.map((p) => ({ id: p.id, name: p.name, online: !!p.link }));
  const tellHost = (r, m) => send(r.link, m);
  const tellPhone = (r, p) => send(p.link, { state: r.state, me: p.id, name: p.name, card: r.cards[p.id] || null, host: !!r.link });
  const tellAll = (r) => { tellHost(r, { people: people(r) }); for (const p of r.people) tellPhone(r, p); };
  const close = (r) => { for (const p of r.people) { send(p.link, { gone: true }); p.link?.end(); } r.link?.end(); rooms.delete(r.code); };
  const beat = setInterval(() => {
    for (const r of rooms.values()) {
      for (const l of [r.link, ...r.people.map((p) => p.link)]) if (l && !l.destroyed) l.write(':\n\n'); // keeps the line open through proxies
      if (r.link) r.seen = now();
      if (now() - r.seen > EMPTY || now() - r.used > IDLE) close(r);
    }
  }, 15000); beat.unref();
  const wipe = setInterval(() => hits.clear(), 60000); wipe.unref();
  const often = (k, max) => { const n = (hits.get(k) || 0) + 1; hits.set(k, n); return n > max; };

  // the line down to a page: the big screen's with its key, a phone's with its token
  function listen(res, q) {
    const r = rooms.get(String(q.get('room') || '').toUpperCase()), t = q.get('token'), p = r && r.people.find((x) => x.token === t), host = r && t === r.token;
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    if (!p && !host) { send(res, { gone: true }); return res.end(); }
    const at = host ? r : p, was = at.link; at.link = res; r.seen = r.used = now();
    if (was) { send(was, { moved: true }); was.end(); }
    res.on('close', () => { if (at.link !== res) return; at.link = null; r.seen = now(); if (rooms.get(r.code) === r) tellAll(r); });
    if (host) send(res, { room: r.code, url: r.url });
    tellAll(r);
  }
  const DO = {
    open(m, req, who) {
      if (createKey && m.key !== createKey) return [403, { error: m.key ? 'That is not the password.' : 'This site needs a password to start a room.', locked: true }];
      if (often('open ' + who, 12)) return [429, { error: 'Too many rooms. Wait a minute.' }];
      if (rooms.size >= maxRooms) return [503, { error: 'Every room is taken tonight. Try again later.' }];
      let code; do code = Array.from({ length: 5 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (rooms.has(code));
      const proto = process.env.TRUST_PROXY === '1' && req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http', at = String(req.headers.host || 'localhost').replace(/^(localhost|127\.0\.0\.1)(?=:|$)/, lan || '$1');
      const r = { code, token: token(), url: (process.env.PUBLIC_URL || `${proto}://${at}`).replace(/\/$/, '') + base + '/phone.html', people: [], ids: 0, state: { stage: 'lobby' }, cards: {}, link: null, seen: now(), used: now() };
      rooms.set(code, r); return [200, { room: code, token: r.token, url: r.url }];
    },
    join(m, req, who) {
      if (often('join ' + who, 60)) return [429, { error: 'Too many tries. Wait a minute.' }];
      const r = rooms.get(clean(m.room, 5).toUpperCase()), name = clean(m.name, 12); if (!r) return [404, { error: 'There is no such room. Check the code.' }];
      if (!name) return [400, { error: 'Type your name.' }];
      const same = r.people.find((p) => p.name.toLowerCase() === name.toLowerCase());
      if (same?.link) return [409, { error: 'Somebody has that name. Choose another.' }];
      if (same) { same.token = token(); return [200, { room: r.code, token: same.token }]; } // back again on another phone, or after clearing this one
      if (r.people.length >= CAP) return [409, { error: `This room is full (${CAP} players).` }];
      const p = { id: ++r.ids, token: token(), name, link: null, n: 0, from: 0 }; r.people.push(p); return [200, { room: r.code, token: p.token }];
    },
  };
  const HOST = {
    // what the phones should show; cards are for one person each
    show(r, m) { if (!m.state || typeof m.state !== 'object') return false; r.state = m.state; if (m.cards && typeof m.cards === 'object') r.cards = m.cards; for (const p of r.people) tellPhone(r, p); return true; },
    remove(r, m) { const i = r.people.findIndex((p) => p.id === m.id); if (i < 0) return false; const [p] = r.people.splice(i, 1); send(p.link, { gone: true, out: true }); p.link?.end(); tellAll(r); return true; },
    shut(r) { close(r); return true; },
  };
  const flood = (p) => { if (now() - p.from > 1000) (p.from = now(), p.n = 0); return ++p.n > 8; };
  const PHONE = {
    vote(r, m, p) { if (!Number.isInteger(m.o) || m.o < 0 || m.o > 9 || !Number.isInteger(m.n) || flood(p)) return false; tellHost(r, { vote: { id: p.id, n: m.n, o: m.o } }); return true; },
    // forcing an answer on everybody, or letting somebody else's stand
    force(r, m, p) { if (!Number.isInteger(m.o) || m.o < 0 || m.o > 9 || !Number.isInteger(m.n) || flood(p)) return false; tellHost(r, { force: { id: p.id, n: m.n, o: m.o } }); return true; },
    fine(r, m, p) { if (!Number.isInteger(m.n) || flood(p)) return false; tellHost(r, { fine: { id: p.id, n: m.n } }); return true; },
    // player one's phone presses a button of the big screen, which knows who player one is and what can be pressed
    press(r, m, p) { if (typeof m.b !== 'string' || !/^[a-z]{1,12}$/.test(m.b) || (m.v !== undefined && !Number.isInteger(m.v)) || flood(p)) return false; tellHost(r, { press: { id: p.id, b: m.b, v: m.v } }); return true; },
    leave(r, m, p) { return HOST.remove(r, { id: p.id }); },
  };
  function post(what, m, req, who) {
    if (!m || typeof m !== 'object') return [400, {}];
    if (Object.hasOwn(DO, what)) return DO[what](m, req, who);
    const r = rooms.get(String(m.room || '')); if (!r) return [404, { gone: true }]; r.used = now();
    if (Object.hasOwn(HOST, what)) return m.token === r.token ? (HOST[what](r, m) ? [200, {}] : [400, {}]) : [403, {}];
    if (Object.hasOwn(PHONE, what)) { const p = r.people.find((x) => x.token === m.token); return p ? (PHONE[what](r, m, p) ? [200, {}] : [400, {}]) : [403, {}]; }
    return [404, {}];
  }
  return { post, listen, rooms, stop() { clearInterval(beat); clearInterval(wipe); for (const r of [...rooms.values()]) close(r); } };
}
