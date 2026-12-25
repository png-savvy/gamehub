// A guest's phone: a name, the answers, and afterwards what the hotel thought of them.
import { page } from './who.js';
import { WHO } from './look.js';
import './remote.js';
import { missed, bring } from './late.js';
const $ = (i) => document.getElementById(i), KEEP = 'late-checkout:phone', main = $('phone');
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter((k) => k != null)); return e; };
let seat = null, line = null, st = null, drawn = '', since = 0, mine = null, oops;
const wanted = (new URLSearchParams(location.search).get('room') || '').toUpperCase().slice(0, 5);
const say = (t) => { $('oops').textContent = t; $('oops').className = 'on'; clearTimeout(oops); oops = setTimeout(() => ($('oops').className = ''), 3500); };
const post = (what, m) => fetch('api/party/' + what, { method: 'POST', body: JSON.stringify({ ...seat, ...m }) });
const keep = (s) => { seat = s; try { s ? localStorage.setItem(KEEP, JSON.stringify(s)) : localStorage.removeItem(KEEP); } catch { /* private window */ } };

// the hub in front of the games brings phones in with the party (hub/public/party.js); on its own, the game has no hub
const hub = window.GameHub, brought = hub?.arrive();
async function enter(room, name) {
  try { const r = await fetch('api/party/join', { method: 'POST', body: JSON.stringify({ room, name }) }), m = await r.json(); if (r.ok) { keep({ room: m.room, token: m.token }); awake(); listen(); return true; } say(m.error || 'That didn’t work. Try again.'); } catch { say('The hotel isn’t answering. Try again in a moment.'); }
  return false;
}
function door(why) {
  drawn = 'door'; st = null; desk(); const code = el('input'), name = el('input'), go = el('button', 'tag', 'Check in');
  Object.assign(code, { value: wanted, maxLength: 5, placeholder: 'Room code', autocomplete: 'off', autocapitalize: 'characters', required: true, ariaLabel: 'Room code' }); Object.assign(name, { maxLength: 12, placeholder: 'Your name', autocomplete: 'nickname', required: true, ariaLabel: 'Your name' });
  const f = el('form', '', el('h1', '', 'Late Checkout'), el('p', '', why || 'Sign the guest book.'), code, name, go);
  f.onsubmit = async (e) => {
    e.preventDefault(); go.disabled = true;
if (await enter(code.value, name.value)) return;
    go.disabled = false;
  };
  main.className = 'door'; main.replaceChildren(f); (code.value ? name : code).focus();
}
function listen() {
  line?.close(); const l = (line = new EventSource(`api/party?room=${seat.room}&token=${seat.token}`));
  l.onmessage = (e) => { const m = JSON.parse(e.data); if (m.gone) { l.close(); keep(null); if (m.out) hub?.out(); return door('The room has closed.'); } if (m.moved) { l.close(); st = null; desk(); main.className = 'wait'; return main.replaceChildren(el('h2', '', 'You opened this in another tab.')); } st = m; hub?.here({ room: seat.room, name: m.name }); draw(); desk(); };
  l.onerror = () => { if (l === line && l.readyState === 2) setTimeout(() => l === line && seat && listen(), 2000); };
}
const html = (t) => { const d = el('div'); d.innerHTML = t; return d.firstElementChild; };
const past = (s) => (s.late?.includes(st.me) ? html(missed(s.past)) : null);
const wait = (h, p) => [el('h2', '', h), p ? el('p', '', p) : null];
function draw() {
  const s = st.state || {}, id = s.stage === 'ask' ? 'ask' + s.n : s.stage === 'override' ? 'override' + s.n + s.can.includes(st.me) : s.stage + (s.t || '') + (s.overrides ?? '') + !!st.card + st.host + (s.stage === 'lobby' ? s.first : '') + (s.late?.includes(st.me) ? s.past : ''); const voted = s.votes?.[st.me];
  if (s.stage === 'ask' && mine?.n !== s.n) mine = null; const on = mine ? mine.o : voted;
  if (drawn !== id) {
    drawn = id; since = performance.now(); scrollTo(0, 0); let body;
    if (!st.host) body = wait('The big screen has gone.', 'It should be back in a moment.');
    else if (s.stage === 'ask') {
      navigator.vibrate?.(30); main.className = 'ask';
      return void (main.replaceChildren(top(s), el('h2', '', s.q), ...s.a.map((t, o) => { const b = el('button', 'tag', el('b', '', String(o + 1)), t); b.onclick = () => { mine = { n: s.n, o }; navigator.vibrate?.(12); mark(o); post('vote', { n: s.n, o }).then((r) => { if (!r.ok) throw 0; }).catch(() => { mine = null; mark(st?.state?.votes?.[st.me]); say('That didn’t get through. Try again.'); }); }; return b; }), ...(s.can.includes(st.me) ? [force()] : []), ...[past(s)].filter(Boolean)), mark(on));
    } else if (s.stage === 'override' && s.can.includes(st.me)) {
      if (s.by) navigator.vibrate?.(30); main.className = 'ask'; const button = (cls, text, f) => { const b = el('button', 'tag ' + cls, text); b.onclick = f; return b; };
      return void main.replaceChildren(top(s), el('h2', '', s.told), el('p', '', s.t), button('on', 'Let it stand', () => tell('fine', { n: s.n })), el('p', 'or', 'Or override it. ' + spare()), ...s.a.map((t, o) => o !== s.o && button('', t, () => performance.now() - since > 700 && tell('force', { n: s.n, o }))).filter(Boolean)); // a thumb still on its way to an answer does not count
    } else if (s.stage === 'end' && st.card) { main.className = 'phone'; const d = el('div', 'after'); d.innerHTML = page(st.card, WHO); return void main.replaceChildren(d); }
    else body = s.stage === 'lobby' ? wait(`You’re checked in, ${st.name}.`, `${s.first === st.me ? 'You are player one. Start when everybody is in.' : `Watch the big screen. ${s.tools?.people?.find(([id]) => id === s.first)?.[1] || 'The host'} starts the night.`}${s.overrides ? ` You can override the vote ${['', 'once', 'twice', 'three times'][s.overrides]} tonight.` : ''}`) : s.stage === 'override' ? wait(s.t, s.by === st.me ? 'You overrode it. Somebody can still override you.' : s.told) : s.stage === 'done' ? wait(s.t, s.told || (s.tie ? `A tie. ${s.tie} had the master key.` : 'That’s what the room decided.')) : s.stage === 'end' ? wait(s.t, s.soon ? 'The hotel has been writing about you. Yours is coming.' : s.s) : s.stage === 'pause' ? wait('Paused') : wait('Eyes on the big screen.');
    main.className = 'wait'; const out = s.stage === 'lobby' ? el('button', 'out', 'Leave') : null; if (out) out.onclick = () => { post('leave', {}).catch(() => {}); hub?.out(); line.close(); keep(null); door(); };
    return void main.replaceChildren(top(s), ...body.filter(Boolean), ...[past(s), s.stage === 'film' && st.host ? html(bring(seat.room)) : null, out].filter(Boolean));
  }
  if (s.stage === 'ask') { mark(on); main.querySelector('header').replaceWith(top(s)); }
}
// player one's phone: the buttons of the big screen, under whatever this phone shows
const hand = Object.assign(el('nav'), { id: 'hand' }); main.after(hand); let held = '';
function desk() {
  const s = st?.state, all = s?.tools, boss = s?.first === st?.me, t = all && (boss ? all : { list: all.list.filter(([k]) => ['pause', 'resume'].includes(k)) }), on = !!t && st.host && (boss || t.list.length > 0), sig = on ? JSON.stringify([t, boss, !!hub?.lead]) : ''; // everybody can pause; the rest is for player one
  if (sig === held) return; held = sig; hand.hidden = !on; document.body.classList.toggle('first', on); if (!on) return hand.replaceChildren();
  const press = (b, v) => { navigator.vibrate?.(12); post('press', { b, v }).then((r) => { if (!r.ok) throw 0; }).catch(() => say('That didn’t get through. Try again.')); }, make = (cls, text, f) => { const b = el('button', cls, text); b.onclick = f; return b; };
  const small = ['pause', 'skip', 'subs', 'prev', 'over', 'back'], big = t.list.filter(([k]) => !small.includes(k)), few = t.list.filter(([k]) => small.includes(k));
  const row = el('div', 'boss', ...few.filter(([k]) => ['pause', 'skip', 'prev'].includes(k)).map(([k, x]) => make('', x, () => press(k))), ...(boss ? [make('', t.muted ? 'Sound on' : 'Mute', () => press('sound'))] : []), ...(boss && hub?.lead ? [make('', 'All games', () => hub.games())] : []));
  const each = t.each === undefined ? null : el('div', 'seg', el('span', '', 'Overrides each'), ...Array.from({ length: t.most + 1 }, (_, i) => make(i === t.each ? 'on' : '', String(i || 'None'), () => press('each', i))));
  const others = (t.people || []).filter(([id]) => id !== st.me), out = others.length ? el('div', 'guests', ...others.map(([id, n]) => { const b = make('out', n, () => confirm(`Remove ${n}?`) && press('out', id)); b.append(el('b', '', '×')); b.setAttribute('aria-label', 'Remove ' + n); return b; })) : null;
  hand.className = 'desk'; hand.replaceChildren(...[out, ...big.map(([k, x]) => make('tag', x, () => press(k))), each, ...few.filter(([k]) => ['subs', 'over', 'back'].includes(k)).map(([k, x]) => make('plain', x, () => press(k))), row].filter(Boolean));
}
if (hub) hub.changed = desk;
const top = (s) => el('header', '', el('span', '', st.name), s.stage === 'ask' && s.key === st.me ? el('em', '', 'You have the master key. Ties are yours.') : null);
const mark = (o) => { main.querySelectorAll('.tag').forEach((b, i) => { b.classList.toggle('on', i === o); b.setAttribute('aria-pressed', i === o); }); const f = main.querySelector('.force'); if (f) (f.disabled = o == null, f.lastChild.textContent = o == null ? 'Pick an answer first.' : 'Locks in your answer. ' + spare()); };
const tell = (what, m) => { navigator.vibrate?.(what === 'force' ? [30, 40, 60] : 12); post(what, m).then((r) => { if (!r.ok) throw 0; }).catch(() => say('That didn’t get through. Try again.')); };
const spare = () => { const n = st.state.left[st.me]; return n === 1 ? 'This is your last one.' : `You have ${n}.`; };
// with one left, anybody can lock their own answer in for everybody
const force = () => { const b = el('button', 'force', 'Override the vote', el('small', '')); b.onclick = () => { const s = st.state, o = mine?.n === s.n ? mine.o : s.votes?.[st.me]; if (o != null) tell('force', { n: s.n, o }); }; return b; };
const awake = () => navigator.wakeLock?.request('screen').catch(() => {}); document.addEventListener('visibilitychange', () => { if (!document.hidden && seat) awake(); });
try { seat = JSON.parse(localStorage.getItem(KEEP)); } catch { seat = null; }
if (seat?.token && (!wanted || wanted === seat.room)) listen(); else { seat = null; door(); if (brought?.name) enter(brought.room, brought.name); }
