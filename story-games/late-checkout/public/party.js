// Playing with friends: this page is the big screen. It opens a room, shows the way in, hands every question to the phones and
// lets the room decide. The story itself is still told by app.js, and without a room nothing here does anything.
import { LAMPS } from './look.js';
import { Overrides, MOST, COUNTER } from './override.mjs';
const $ = (i) => document.getElementById(i), LIMIT = 45000, SOON = 1300, LATE = 5000, KEEP = 'late-checkout:room', RULE = 'late-checkout:overrides';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
let seat = null, line = null, app = null, now = null, n = 0, turnOf = -1, paused = 0, album = null, flip = 0, asked = null, each = 1;
export const party = { on: false, people: [], get busy() { return !!(party.on && now && !now.over && (now.won || online().length)); }, get album() { return album; } };
const online = () => party.people.filter((p) => p.online), lamp = (id) => LAMPS[Math.max(0, party.people.findIndex((p) => p.id === id)) % LAMPS.length], named = (id) => party.people.find((p) => p.id === id)?.name || '';
const post = (what, m) => fetch('api/party/' + what, { method: 'POST', body: JSON.stringify({ ...seat, ...m }) });

// ---------- telling the phones: only the newest word matters, and it never overtakes itself
let word = null, sending = false;
async function show(state, cards) {
  if (!party.on) return;
  word = { state, cards: cards || word?.cards };
  if (sending) return;
  sending = true;
  while (word && party.on) { const m = word; word = null; try { await post('show', m); } catch { word ||= m; await new Promise((r) => setTimeout(r, 1500)); } }
  sending = false;
}
let last = { stage: 'lobby', overrides: each };
const say = (state, cards) => { last = state; show(state, cards); };

// ---------- the room
async function open(key) {
  $('friends').disabled = true;
  let r, m = {};
  try { r = await fetch('api/party/open', { method: 'POST', body: JSON.stringify({ key }) }); m = await r.json(); } catch { m = { error: 'The hotel isn’t answering. Try again in a moment.' }; }
  $('friends').disabled = false;
  if (!r?.ok) { $('note').textContent = m.error || 'That didn’t work. Try again.'; if (m.locked) { $('word').hidden = false; $('word').querySelector('input').focus(); } return; }
  seat = { room: m.room, token: m.token }; try { sessionStorage.setItem(KEEP, JSON.stringify(seat)); } catch { /* private window */ }
  $('word').hidden = true; listen();
}
function listen() {
  line?.close(); line = new EventSource(`api/party?room=${seat.room}&token=${seat.token}`);
  line.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.gone || m.moved) return leave(m.moved ? 'The room moved to another tab.' : 'The room has closed.');
    if (m.room) { party.on = true; door(m.room, m.url); say(last); }
    if (m.people) { party.people = m.people; guests(); if (now) look(); }
    if (m.vote) vote(m.vote);
    if (m.force) force(m.force);
    if (m.fine) fine(m.fine);
  };
  const mine = line; line.onerror = () => { if (mine === line && line.readyState === 2) setTimeout(() => mine === line && seat && listen(), 2000); };
}
function leave(why) {
  line?.close(); line = null; seat = null; party.on = false; party.people = []; try { sessionStorage.removeItem(KEEP); } catch { /* private window */ }
  $('lobby').hidden = true; $('friends').hidden = false; $('code').hidden = false; if (why) $('note').textContent = why; if (now) look();
}
async function door(code, url) {
  $('lobby').hidden = false; $('friends').hidden = true; $('code').hidden = true; $('note').textContent = 'Everybody answers on their own phone, and most votes win. An override beats them all, until somebody overrides that.';
  $('lobby').querySelector('b').textContent = code; $('lobby').querySelector('small').textContent = url.replace(/^https?:\/\//, '');
  const { create } = await import('./qr.js'), { modules: { size, data } } = create(url + '?room=' + code, { errorCorrectionLevel: 'M' }); let d = '';
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (data[y * size + x]) d += `M${x} ${y}h1v1h-1z`;
  $('lobby').querySelector('svg').setAttribute('viewBox', `-2 -2 ${size + 4} ${size + 4}`); $('lobby').querySelector('path').setAttribute('d', d);
}
function guests() {
  $('guests').replaceChildren(...party.people.map((p) => { const l = el('li', p.online ? '' : 'off'), x = el('button', '', '×'); l.style.setProperty('--c', lamp(p.id)); x.setAttribute('aria-label', 'Remove ' + p.name); x.onclick = () => post('remove', { id: p.id }).catch(() => {}); l.append(el('span', '', p.name), x); return l; }));
  if (!party.people.length) $('guests').append(el('li', 'none', 'Up to 12 phones can join.'));
}

// how often everybody may override the vote tonight
function rule(n) {
  each = n; try { localStorage.setItem(RULE, n); } catch { /* private window */ }
  $('overrides').replaceChildren(el('span', '', 'Overrides each'), ...Array.from({ length: MOST + 1 }, (_, i) => { const b = el('button', i === each ? 'on' : '', i || 'None'); b.setAttribute('aria-pressed', i === each); b.onclick = () => rule(i); return b; }));
  if (last.stage === 'lobby') say({ stage: 'lobby', overrides: each });
}

// ---------- a question
const left = () => now.end - (paused || performance.now()), ids = () => online().map((p) => p.id);
const until = (ms) => { now.limit = ms; now.end = performance.now() + ms; };
party.ask = ({ q, list, pick, trail }) => {
  if (!party.on) return;
  // what has been spent is read from tonight's answers, so taking one back gives the override back too
  const overrides = new Overrides(each); for (const m of trail) for (const id of m.forced || []) overrides.spend(id);
  asked = null; const here = online(); turnOf++;
  now = { n: ++n, q, list, pick, t: performance.now(), votes: new Map(), key: here.length ? here[turnOf % here.length].id : 0, over: false, overrides, forced: [], told: '', won: null }; until(LIMIT);
  look(); tell(); clearInterval(now.tick); const mine = now; mine.tick = setInterval(() => { if (now !== mine || mine.over) return clearInterval(mine.tick); step(); }, 200);
};
const tell = () => {
  if (!now) return; const here = ids(), left = Object.fromEntries(here.map((id) => [id, now.overrides.left(id)])), a = now.list.map((x) => x.t);
  if (now.won) say({ stage: 'override', n: now.n, t: a[now.won.o], a, o: now.won.o, told: now.told, by: now.overrides.by, can: now.overrides.able(here), left });
  else say({ stage: 'ask', n: now.n, q: now.q, a, key: now.key, can: here.filter((id) => now.overrides.can(id, here)), left, votes: Object.fromEntries([...now.votes].map(([id, v]) => [id, v.o])) });
};
const cast = (id, o) => { const was = now.votes.get(id); if (was?.o === o) return false; now.votes.set(id, { o, ms: Math.max(0, Math.round((paused || performance.now()) - now.t)), turns: was ? was.turns + 1 : 0 }); return true; };
function vote({ id, n: q, o }) {
  if (!now || now.over || now.won || q !== now.n || !now.list[o] || !party.people.some((p) => p.id === id) || !cast(id, o)) return;
  if (left() <= 0) now.end = (paused || performance.now()) + LATE; // the first answer after the time ran out leaves the others a moment
  look(); tell(); step();
}
function step() {
  if (paused || !now || now.over) return;
  $('fuse').style.width = `${Math.max(0, Math.min(100, left() / now.limit * 100))}%`;
  if (now.won) { if (left() <= 0 || !now.overrides.able(ids()).length) done(now.won); return; }
  const here = online(); if (!here.length) return look();
  if (!here.some((p) => p.id === now.key)) { now.key = here[turnOf % here.length].id; look(); tell(); }
  const all = here.every((p) => now.votes.has(p.id));
  if (all && !now.soon) { now.soon = performance.now() + SOON; look(); } else if (!all) now.soon = 0;
  if (now.votes.size && (now.soon ? performance.now() >= now.soon : left() <= 0)) settle();
}
function settle() {
  const count = now.list.map((_, o) => [...now.votes.values()].filter((v) => v.o === o).length), top = Math.max(...count), tied = count.map((c, o) => (c === top ? o : -1)).filter((o) => o >= 0), held = now.votes.get(now.key)?.o;
  const tie = tied.length > 1, o = tie ? (tied.includes(held) ? held : tied[Math.floor(Math.random() * tied.length)]) : tied[0]; done({ o, tie, key: tie && o === held ? now.key : null });
}

// ---------- overrides: one person forces an answer, and somebody else may override that
function force({ id, n: q, o }) {
  if (paused || !now || now.over || q !== now.n || !now.list[o] || o === now.won?.o) return;
  const said = now.overrides.force(id, ids(), named); if (!said) return;
  if (!now.won) cast(id, o); now.forced.push(id); Object.assign(now, { told: said, won: { o, tie: false, key: null }, n: ++n }); // a tap that was meant for the vote no longer counts
  if (!now.overrides.able(ids()).length) return done(now.won);
  until(COUNTER); app.hit('pick'); look(); tell();
}
function fine({ id, n: q }) { if (paused || !now?.won || now.over || q !== now.n || !now.overrides.fine(id, ids())) return; if (now.overrides.able(ids()).length) (look(), tell()); else done(now.won); }
function done({ o, tie, key }) {
  Object.assign(now, { over: true, won: { o } }); clearInterval(now.tick); asked = { by: [...now.votes].map(([id, v]) => [id, now.list[v.o].to, v.ms, v.turns]), key, forced: now.forced };
  look(); $('count').textContent = now.told || (tie ? (key ? `A tie. ${named(key)} has the master key.` : 'A tie, and nobody had the key. The hotel chose.') : ''); $('fuse').style.width = '0';
  say({ stage: 'done', q: now.q, t: now.list[o].t, tie: key ? named(key) : '', told: now.told }); now.pick(o);
}
// what goes in the trail beside the answer
party.result = () => asked || {};
function status(here) {
  if (now.won) return `${now.told} Does anybody override that? ${now.overrides.able(ids()).map(named).join(', ')}`;
  return `${here.filter((p) => now.votes.has(p.id)).length} of ${here.length} ${here.length === 1 ? 'has' : 'have'} answered.${here.length > 1 ? ` ${named(now.key)} has the master key, and breaks a tie.` : ''}`;
}
function look() {
  const up = party.busy || !!(party.on && now?.over); $('tally').hidden = !up; const hands = $('hands'); if (!up) return hands.replaceChildren();
  $('tags').classList.toggle('done', !!now.won); [...$('tags').children].forEach((b, o) => b.classList.toggle('on', now.won?.o === o));
  if (!now.over) $('count').textContent = status(online());
  hands.replaceChildren(...[...$('tags').children].map((b, o) => { const d = el('div'); d.style.top = b.offsetTop + b.offsetHeight / 2 + 'px'; for (const [id, v] of now.votes) if (v.o === o) { const i = el('i', '', named(id)); i.style.setProperty('--c', lamp(id)); d.append(i); } return d; }));
}
party.film = () => { if (now) clearInterval(now.tick); now = null; clearTimeout(flip); album = null; $('hands').replaceChildren(); $('tally').hidden = true; if (party.on) say({ stage: 'film' }, {}); };
party.pause = (on) => { if (on && !paused) paused = performance.now(); else if (!on && paused) { const d = performance.now() - paused; if (now) (now.t += d, now.end += d); paused = 0; } if (party.on && last.stage !== 'pause' && on) show({ stage: 'pause' }); else if (party.on && !on) show(last); };

// ---------- the ending, and what the hotel thinks of everybody
party.finish = async (story, trail, { t, s }) => {
  album = null; if (!party.on) return false;
  const people = party.people.filter((p) => p.online || trail.some((m) => m.by?.some(([id]) => id === p.id))); if (!people.length || !trail.some((m) => m.by?.length)) { say({ stage: 'end', t, s }, {}); return false; }
  const [{ Album }, { appraiseAll }] = await Promise.all([import('./profile.mjs'), import('./appraisal.js')]);
  album = new Album(appraiseAll(story, trail, people)); album.people = people; say({ stage: 'end', t, s, soon: true }, {}); wait(); return true;
};
function wait() { clearTimeout(flip); const ms = album?.time(true); if (ms) flip = setTimeout(() => (paused || document.hidden ? wait() : party.turn(1)), ms); }
party.turn = async (d) => {
  if (!album?.turn(d)) return; const mine = album, { leaf } = await import('./appraisal.js'); if (mine !== album) return; wait();
  if (!album.page) app.filed(false);
  else {
    const f = $('file'); f.className = 'tv'; f.innerHTML = leaf(album.see(null, album.people)); app.filed(true); f.querySelector('.prev').onclick = () => party.turn(-1); const on = f.querySelector('.next'); if (on) on.onclick = () => party.turn(1); const anew = f.querySelector('.anew'); if (anew) anew.onclick = app.again; (on || anew).focus({ preventScroll: true });
  }
  const cards = Object.fromEntries(album.people.map((p) => [p.id, album.see(p, album.people).card]).filter(([, c]) => c)); say(last, cards);
};
addEventListener('keydown', (e) => { if (album && !$('end').hidden && !paused && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) party.turn(e.key === 'ArrowRight' ? 1 : -1); });

party.begin = (hooks) => {
  app = hooks; let n = 1; try { n = +(localStorage.getItem(RULE) ?? 1); } catch { /* private window */ } rule(n >= 0 && n <= MOST ? Math.floor(n) : 1); $('friends').onclick = () => open(); $('word').onsubmit = (e) => { e.preventDefault(); open($('word').querySelector('input').value); }; $('alone').onclick = () => { post('shut', {}).catch(() => {}); leave('You decide what happens.'); };
  try { seat = JSON.parse(sessionStorage.getItem(KEEP)); } catch { seat = null; } if (seat?.room) listen(); addEventListener('resize', () => now && look());
};
