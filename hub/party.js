// The party: who is playing together tonight, whichever game they are in. One big screen, up to 12 phones.
//
// A party is made by the hub page ("Start a party") or, without anybody asking, by the first game that opens a room: its page
// tells the hub "this big screen is in room ABCDE of The Vesper", its phones say the same, and so the hub knows them all.
// When the big screen goes back to the hub page or opens another game, the phones are told where to go and follow it there.
// Player one, the first phone in the party that is still here, may do that too: it asks, and the big screen goes.
// The hub never talks to the games about this. It only remembers where the big screen is; public/party.js does the moving.
//
// Messages down are Server-Sent Events, messages up are small POSTs. Everything is in memory: when the hub restarts, the pages
// that are still open find each other again through the room they are in. A page's token is its seat, and is never shown to others.
'use strict';
const { randomBytes, randomInt } = require('crypto'), os = require('os');
const CAP = 12, MOST = 300, EMPTY = 30 * 60000, IDLE = 12 * 3600000, BLINK = 8000, BEAT = 100000, WINDOW = 600000;
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', ROOM = /^[A-Z0-9]{4,10}$/;
const clean = (s, n) => String(s == null ? '' : s).normalize('NFC').replace(/[\p{C}\p{Z}<>]+/gu, ' ').trim().slice(0, n).trim();
const lan = Object.values(os.networkInterfaces()).flat().find((a) => a && a.family === 'IPv4' && !a.internal)?.address;

module.exports = function parties({ game, page = () => '/', publicUrl = '', now = Date.now }) {
  const all = new Map(), seats = new Map(), tries = new Map();            // code -> party, token -> { p, me }
  const over = (what, ip, max) => { const k = what + ip, t = tries.get(k); if (!t || now() - t.at > WINDOW) { tries.set(k, { at: now(), n: 1 }); return false; } return ++t.n > max; };
  const send = (link, m) => { if (link && !link.destroyed) link.write('data: ' + JSON.stringify(m) + '\n\n'); };
  const here = (x, ms) => !!x.link || now() - x.seen < ms;                // a page that is moving to another is gone for a moment
  const first = (p) => p.people.find((x) => here(x, BLINK));               // player one: whoever joined first, and the next one while they are away
  const view = (p, me) => ({ token: me.token, code: p.code, url: p.url, tv: me === p.tv, me: me.id, name: me.name, n: p.n,
    at: p.at && { game: p.at.game, name: game(p.at.game).name, room: p.at.room, path: '/' + p.at.game + '/' + (game(p.at.game).join || '?room=*').replace('*', p.at.room) },
    first: first(p)?.id || 0, rooms: me === p.tv ? p.rooms : undefined, up: here(p.tv, BEAT), people: p.people.map((x) => ({ id: x.id, name: x.name, online: here(x, BLINK) })) });
  const tell = (p) => { for (const x of [p.tv, ...p.people]) if (x.link) send(x.link, view(p, x)); };
  const sit = (p, me) => { me.token = randomBytes(18).toString('base64url'); me.seen = now(); seats.set(me.token, { p, me }); return me; };
  const rise = (me) => { seats.delete(me.token); send(me.link, { gone: true }); me.link?.end(); me.link = null; };
  const end = (p) => { for (const x of [p.tv, ...p.people]) rise(x); all.delete(p.code); };
  const drop = (p, me) => { p.people = p.people.filter((x) => x !== me); rise(me); tell(p); };
  const move = (p, at) => { if (p.at?.game === at?.game && p.at?.room === at?.room) return; p.at = at; p.n++; if (at) p.rooms[at.game] = at.room; tell(p); };
  const partyIn = (g, room) => [...all.values()].find((p) => p.at && p.at.game === g && p.at.room === room);
  const taken = (p, name) => p.people.find((x) => x.name.toLowerCase() === name.toLowerCase());

  function open(req) {
    let code; do code = Array.from({ length: 5 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (all.has(code));
    const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https' ? 'https' : 'http';
    const host = String(req.headers.host || 'localhost').replace(/[^\w.\-:[\]]/g, '').replace(/^(localhost|127\.0\.0\.1)(?=:|$)/, lan || '$1');
    const p = { code, url: (publicUrl || proto + '://' + host).replace(/\/+$/, '') + '/join', tv: { id: 0, name: '' }, people: [], ids: 0, at: null, n: 1, rooms: {}, used: now() };
    sit(p, p.tv); all.set(code, p); return p;
  }
  function add(p, name) {
    const me = { id: ++p.ids, name }; p.people.push(me); return sit(p, me);
  }

  const DO = {
    // the big screen wants a party before there is a game
    start(m, seat, req, ip) {
      if (seat && seat.me === seat.p.tv) return [200, view(seat.p, seat.me)];
      if (over('start', ip, 20) || all.size >= MOST) return [429, { error: 'Too many parties just now. Wait a few minutes.' }];
      if (seat) drop(seat.p, seat.me);
      const p = open(req); return [200, view(p, p.tv)];
    },
    // a page of a game says which room it is in
    here(m, seat, req, ip) {
      const g = game(m.game), room = String(m.room || '').toUpperCase(); if (!g || !ROOM.test(room)) return [400, {}];
      let p = partyIn(m.game, room);
      if (m.host) {
        if (seat && seat.me === seat.p.tv) { if (p && p !== seat.p) return [200, { none: true }]; move(seat.p, { game: m.game, room }); return [200, view(seat.p, seat.me)]; }
        if (p) return [200, { none: true }];                              // a second big screen: the first one leads
        if (over('start', ip, 20) || all.size >= MOST) return [200, { none: true }];
        if (seat) drop(seat.p, seat.me);
        p = open(req); move(p, { game: m.game, room }); return [200, view(p, p.tv)];
      }
      if (!p) { if (over('look', ip, 600)) return [429, {}]; return [200, { none: true }]; }
      if (seat && seat.p === p && seat.me !== p.tv) return [200, view(p, seat.me)];
      let name = clean(m.name, 14) || 'Player'; const same = taken(p, name);
      if (same && !here(same, BLINK)) { seats.delete(same.token); sit(p, same); tell(p); return [200, view(p, same)]; }
      if (p.people.length >= CAP) return [200, { none: true }];
      if (seat && seat.me !== seat.p.tv) drop(seat.p, seat.me);
      for (let i = 2; taken(p, name); i++) name = clean(m.name, 11) + ' ' + i;
      const me = add(p, name); tell(p); return [200, view(p, me)];
    },
    // a phone on the hub's own join page
    join(m, seat, req, ip) {
      const name = clean(m.name, 12), p = all.get(clean(m.code, 5).toUpperCase());
      if (over('join', ip, 60)) return [429, { error: 'Too many tries. Wait a few minutes.' }];
      if (!p) return [404, { error: 'There is no party with that code.' }];
      if (!name) return [400, { error: 'Type your name.' }];
      if (seat && seat.p === p && seat.me !== p.tv) return [200, view(p, seat.me)];
      const same = taken(p, name);
      if (same && here(same, BLINK)) return [409, { error: 'Somebody has that name. Choose another.' }];
      if (!same && p.people.length >= CAP) return [409, { error: `This party is full (${CAP} phones).` }];
      if (seat && seat.me !== seat.p.tv) drop(seat.p, seat.me);
      let me = same; if (same) { seats.delete(same.token); sit(p, same); } else me = add(p, name);
      tell(p); return [200, view(p, me)];
    },
    // back to the hub page, everybody
    home(m, seat) { if (!seat || seat.me !== seat.p.tv) return [403, {}]; move(seat.p, null); return [200, view(seat.p, seat.me)]; },
    // player one picks a game (or 'home', the hub page) on the phone
    ask(m, seat) {
      const p = seat?.p; if (!p || first(p) !== seat.me) return [403, { error: 'Player one picks the game.' }];
      if (m.go !== 'home' && !game(m.go)) return [400, {}];
      if (!p.tv.link) return [409, { error: 'The big screen isn’t answering. Is its page still open?' }];
      send(p.tv.link, { go: m.go, page: m.go === 'home' ? '/' : page(m.go) }); return [200, {}];
    },
    remove(m, seat) { const x = seat && (seat.me === seat.p.tv || (first(seat.p) === seat.me && m.id !== seat.me.id)) && seat.p.people.find((y) => y.id === m.id); if (!x) return [403, {}]; drop(seat.p, x); return [200, {}]; },
    leave(m, seat) { if (seat) { if (seat.me === seat.p.tv) end(seat.p); else drop(seat.p, seat.me); } return [200, {}]; },
  };
  function post(what, m, req, ip) {
    if (!Object.hasOwn(DO, what) || !m || typeof m !== 'object') return [404, {}];
    const seat = seats.get(String(m.token || '')); if (seat) { seat.me.seen = now(); seat.p.used = now(); }
    return DO[what](m, seat, req, ip);
  }
  function listen(res, token) {
    const seat = seats.get(String(token || ''));
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    if (!seat) { send(res, { gone: true }); return res.end(); }
    const { p, me } = seat, was = me.link; me.link = res; me.seen = p.used = now(); if (was) { send(was, { moved: true }); was.end(); }                   // the same seat in two tabs: the newest one has it
    res.on('close', () => { if (me.link !== res) return; me.link = null; me.seen = now(); setTimeout(() => { if (!me.link && all.get(p.code) === p) tell(p); }, BLINK + 200).unref(); });
    tell(p);
  }
  setInterval(() => {
    for (const p of all.values()) {
      const x = [p.tv, ...p.people]; for (const y of x) if (y.link) { y.link.write(':\n\n'); y.seen = now(); }      // keeps the line open through proxies
      if (x.every((y) => now() - y.seen > EMPTY) || now() - p.used > IDLE) end(p);
    }
    for (const [k, t] of tries) if (now() - t.at > WINDOW) tries.delete(k);
  }, 20000).unref();
  return { post, listen, all };
};
