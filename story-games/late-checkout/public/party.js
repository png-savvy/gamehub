// Playing with friends: this page is the big screen. It opens a room, shows the way in, hands every question to the phones and
// lets the room decide. The story itself is still told by app.js, and without a room nothing here does anything.
import { LAMPS } from './look.js';
import { Overrides, MOST, COUNTER } from './override.mjs';
import { free } from './remote.js';
import { way, still } from './late.js';
const $ = (i) => document.getElementById(i), LIMIT = 45000, SOON = 1300, LATE = 5000, KEEP = 'late-checkout:room', RULE = 'late-checkout:overrides';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
let seat = null, line = null, app = null, now = null, n = 0, turnOf = -1, paused = 0, album = null, flip = 0, asked = null, each = 1, waiting = null, known = null, latecomers = new Set();
export const party = { on: false, people: [], get busy() { return !!(party.on && now && !now.over && (now.won || online().length)); }, get album() { return album; } };
// The hub in front of the games moves the whole party between them (hub/public/party.js). On its own, the game has no hub.
const hub = window.GameHub; let brought = hub?.arrive();
const online = () => party.people.filter((p) => p.online), lamp = (id) => LAMPS[Math.max(0, party.people.findIndex((p) => p.id === id)) % LAMPS.length], named = (id) => party.people.find((p) => p.id === id)?.name || '';
const post = (what, m) => fetch('api/party/' + what, { method: 'POST', body: JSON.stringify({ ...seat, ...m }) });

// ---------- telling the phones: only the newest word matters, and it never overtakes itself
let word = null, sending = false, shown = null, sent = '';
async function show(state, cards) {
  if (!party.on) return;
  const t = tools(), f = first(), l = missed(); shown = state; sent = JSON.stringify([t, f, l.late]); word = { state: { ...state, first: f, tools: t, ...l }, cards: cards || word?.cards };
  if (sending) return;
  sending = true;
  while (word && party.on) { const m = word; word = null; try { await post('show', m); } catch { word ||= m; await new Promise((r) => setTimeout(r, 1500)); } }
  sending = false;
}
// Whoever came in the middle is told the last things that were decided, until the first answer they were part of.
const missed = () => { const trail = app?.trail() || [], late = [...latecomers].filter((id) => !trail.some((m) => m.by?.some(([who]) => who === id))); return late.length && trail.length ? { late, past: trail.slice(-5).map((m) => m.t) } : {}; };
const begun = () => !['lobby', 'end'].includes(last.stage);
function arrived() { // who is new since the last time we heard
  const fresh = known ? party.people.filter((p) => !known.has(p.id)) : []; known = new Set(party.people.map((p) => p.id));
  if (!fresh.length || !begun()) return; for (const p of fresh) latecomers.add(p.id); app.toast(fresh.map((p) => p.name).join(' and ') + ' joined.');
}
let last = { stage: 'lobby', overrides: each };
const say = (state, cards) => { last = state; show(paused ? { stage: 'pause' } : state, cards); }; // a pause covers everything until it is over

// ---------- player one: the first phone that is still here, unless the hub says it is somebody else. That phone may press
// whatever can be pressed on this screen: it is sent the buttons, and what it presses is clicked here
const first = () => { const here = online(), named = hub?.first?.toLowerCase(); return (here.find((p) => p.name.toLowerCase() === named) || here[0])?.id || 0; };
const PRESS = ['resume', 'go', 'on', 'again', 'skip', 'pause', 'who', 'back', 'flip', 'subs', 'over'], button = (k) => (['prev', 'next', 'anew', 'bill'].includes(k) ? $('file').querySelector('.' + k) : PRESS.includes(k) ? $(k) : null);
const live = (b) => !!b && !b.disabled && !b.hidden && b.offsetParent !== null;
function tools() {
  const paper = !$('file').hidden && !$('end').hidden, menu = !$('menu').hidden, lobby = !$('start').hidden;
  const list = (paper && !menu ? ['next', 'anew', 'prev', 'bill'] : PRESS.filter((k) => !menu || $('menu').contains($(k)))).filter((k) => live(button(k))).map((k) => [k, k === 'pause' ? 'Pause' : button(k).textContent.trim()]);
  return { list, muted: +$('vol').value === 0, ...(lobby ? { each, most: MOST, people: party.people.map((p) => [p.id, p.name]) } : {}) };
}
let soon = 0, loud = 1; const changed = () => { if (!party.on || !shown || soon) return; soon = setTimeout(() => { soon = 0; if (party.on && JSON.stringify([tools(), first(), missed().late]) !== sent) show(shown); }, 120); };
async function press({ id, b, v }) {
  if (id !== first() && !['pause', 'resume'].includes(b)) return; // anybody can pause, and go on again
  if (b === 'sound') { const x = $('vol'); if (+x.value) (loud = x.value, x.value = 0); else x.value = loud; x.oninput(); return changed(); }
  if (b === 'each') return $('start').hidden || !(v >= 0 && v <= MOST) ? undefined : rule(v);
  if (b === 'out') return v === id ? undefined : void post('remove', { id: v }).catch(() => {});
  if (!live(button(b))) return;
  if (['go', 'on', 'again', 'anew', 'back', 'over', 'resume'].includes(b) && !navigator.userActivation?.hasBeenActive && !(await free())) return touch(() => button(b)?.click());
  if (live(button(b))) button(b).click();
}
// a browser may want one click on this screen before a film may be heard
function touch(f) { if ($('touch')) return; const b = el('button', '', 'Click here once to turn the sound on'); b.id = 'touch'; b.onclick = () => { b.remove(); f(); }; $('frame').append(b); b.focus(); }

// ---------- the room
async function open(key) {
  const mid = $('start').hidden, note = $(mid ? 'mnote' : 'note'), word = $(mid ? 'mword' : 'word'); $('friends').disabled = $('invite').disabled = true; // from the pause menu, when the night has already begun
  let r, m = {};
  try { r = await fetch('api/party/open', { method: 'POST', body: JSON.stringify({ key }) }); m = await r.json(); } catch { m = { error: 'The hotel isn’t answering. Try again in a moment.' }; }
  $('friends').disabled = $('invite').disabled = false;
  if (!r?.ok) { note.textContent = m.error || 'That didn’t work. Try again.'; if (m.locked) { word.hidden = false; word.querySelector('input').focus(); } return; }
  seat = { room: m.room, token: m.token }; try { sessionStorage.setItem(KEEP, JSON.stringify(seat)); } catch { /* private window */ }
  word.hidden = true; note.textContent = ''; known = new Set(); latecomers.clear(); listen();
}
function listen() {
  line?.close(); line = new EventSource(`api/party?room=${seat.room}&token=${seat.token}`);
  line.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.gone || m.moved) return leave(m.moved ? 'The room moved to another tab.' : 'The room has closed.');
    if (m.room) { brought = null; hub?.here({ room: m.room, host: true }); party.on = true; door(m.room, m.url); if (waiting && !now) party.ask(waiting); else say(last); if (paused) show({ stage: 'pause' }); if (hub) hub.changed = changed; }
    if (m.press) press(m.press);
    if (m.people) { party.people = m.people; arrived(); changed(); guests(); door.show(); if (now) (look(), now.over || tell()); }
    if (m.vote) vote(m.vote);
    if (m.force) force(m.force);
    if (m.fine) fine(m.fine);
  };
  const mine = line; line.onerror = () => { if (mine === line && line.readyState === 2) setTimeout(() => mine === line && seat && listen(), 2000); };
}
function leave(why) {
  line?.close(); line = null; seat = null; party.on = false; party.people = []; known = null; latecomers.clear(); door.at = null; door.show(); try { sessionStorage.removeItem(KEEP); } catch { /* private window */ }
  $('lobby').hidden = true; $('friends').hidden = false; $('code').hidden = false; if (why) $('note').textContent = why; if (now) look();
  if (brought) bring();
}
const bring = () => { const key = brought.key; brought = null; open(key); };
async function door(code, url) {
  $('lobby').hidden = false; $('friends').hidden = true; $('code').hidden = true; $('note').textContent = 'Everybody answers on their own phone, and most votes win. An override beats them all, until somebody overrides that.';
  $('lobby').querySelector('b').textContent = code; $('lobby').querySelector('small').textContent = url.replace(/^https?:\/\//, '');
  const { create } = await import('./qr.js'), { modules: { size, data } } = create(url + '?room=' + code, { errorCorrectionLevel: 'M' }); let d = '';
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (data[y * size + x]) d += `M${x} ${y}h1v1h-1z`;
  $('lobby').querySelector('svg').setAttribute('viewBox', `-2 -2 ${size + 4} ${size + 4}`); $('lobby').querySelector('path').setAttribute('d', d);
  door.at = { img: $('lobby').querySelector('svg').outerHTML, code, url }; door.show();
}
// The way in stays on the screen: in the corner, and on the pause menu. Without a room the menu can still open one.
door.at = null;
door.show = () => { const at = door.at && party.people.length < 12 ? door.at : null; $('invite').hidden = party.on; $('way').innerHTML = at ? way({ ...at, shy: false }) : ''; $('still').innerHTML = at ? still(at) : ''; };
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
const until = (ms) => { now.limit = ms; now.end = (paused || performance.now()) + ms; app.clock(ms, ms); };
party.ask = (question) => {
  const { q, list, pick, trail } = waiting = question; // kept, so a room that opens in the middle of a question can still answer it
  if (!party.on) return;
  // what has been spent is read from tonight's answers, so taking one back gives the override back too
  const overrides = new Overrides(each); for (const m of trail) for (const id of m.forced || []) overrides.spend(id);
  asked = null; const here = online(); turnOf++;
  now = { n: ++n, q, list, pick, t: paused || performance.now(), votes: new Map(), key: here.length ? here[turnOf % here.length].id : 0, over: false, overrides, forced: [], told: '', won: null }; until(LIMIT);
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
party.film = () => { if (now) clearInterval(now.tick); now = waiting = null; if (!app?.trail().length) latecomers.clear(); clearTimeout(flip); album = null; $('hands').replaceChildren(); $('tally').hidden = true; last = { stage: 'film' }; if (party.on) say(last, {}); };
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
  app = hooks; let n = 1; try { n = +(localStorage.getItem(RULE) ?? 1); } catch { /* private window */ } rule(n >= 0 && n <= MOST ? Math.floor(n) : 1); $('friends').onclick = () => open(); $('word').onsubmit = (e) => { e.preventDefault(); if (hub) hub.key = $('word').querySelector('input').value; open($('word').querySelector('input').value); }; $('invite').onclick = () => open(); $('mword').onsubmit = (e) => { e.preventDefault(); const k = $('mword').querySelector('input').value; if (hub) hub.key = k; open(k); }; $('alone').onclick = () => { post('shut', {}).catch(() => {}); leave('You decide what happens.'); };
  try { seat = JSON.parse(sessionStorage.getItem(KEEP)); } catch { seat = null; } if (brought && seat?.room !== brought.room) seat = null;
  if (seat?.room) listen(); else if (brought) bring();
  if (hub) { const calm = ['start', 'end', 'menu'].map($), see = () => { hub.busy = calm.some((e) => !e.hidden) ? 0 : 1; }; hub.screen(); see(); for (const e of calm) new MutationObserver(see).observe(e, { attributeFilter: ['hidden'] }); }
  addEventListener('resize', () => now && look());
  new MutationObserver(changed).observe($('frame'), { subtree: true, childList: true, attributeFilter: ['hidden', 'disabled'] }); $('vol').addEventListener('input', changed);
};
