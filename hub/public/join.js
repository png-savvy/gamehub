'use strict';
// A phone on the hub: it joins the party once, then waits here whenever the big screen is choosing a game.
const $ = (s, el = document) => el.querySelector(s), hub = window.GameHub, main = $('main');
const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const wanted = (new URLSearchParams(location.search).get('party') || '').toUpperCase().slice(0, 5);
const recall = () => { try { return localStorage.getItem('hub:name') || ''; } catch { return ''; } };
const awake = () => navigator.wakeLock?.request('screen').catch(() => {});
document.addEventListener('visibilitychange', () => { if (!document.hidden && party) awake(); });
let party = null, had = false;

function door(why) {
  main.dataset.lead = '';
  const code = el('input', { value: wanted, maxLength: 5, required: true, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, placeholder: 'CODE', id: 'code' });
  const name = el('input', { value: recall(), maxLength: 12, required: true, autocomplete: 'nickname', placeholder: 'Your name', id: 'name' }), go = el('button', { textContent: 'Join' }), oops = el('p', { className: 'oops', role: 'status', textContent: why || '' });
  const form = el('form', {}, el('h1', { textContent: 'Join the party' }), el('label', { htmlFor: 'name', textContent: 'Your name' }), name, el('label', { htmlFor: 'code', textContent: 'Code on the big screen' }), code, go, oops);
  form.onsubmit = async (e) => {
    e.preventDefault(); go.disabled = true; try { localStorage.setItem('hub:name', name.value.trim()); } catch { /* private window */ }
    const r = await hub.post('join', { code: code.value, name: name.value }).catch(() => ({ error: 'No connection. Try again.' })); go.disabled = false;
    if (!r.ok) { oops.textContent = r.error || 'That did not work. Try again.'; return; }
    awake(); history.replaceState(null, '', '/join'); hub.sit(r); hub.follow(); hub.listen();
  };
  main.replaceChildren(form); (code.value && !name.value ? name : code.value ? go : code).focus();
}
function waiting(p) {
  const leave = el('button', { className: 'quiet', textContent: 'Leave the party', onclick: () => { hub.post('leave', {}).catch(() => {}); had = false; hub.rise(); } });
  const back = p.at && el('button', { textContent: 'Go to ' + p.at.name, onclick: () => { hub.go({ game: p.at.game, room: p.at.room, name: p.name }); location.assign(p.at.path); } });
  const lead = hub.lead && !p.at, who = p.people.find((x) => x.id === p.first);
  if (lead && main.dataset.lead === p.code + p.name && p.up) return people(p);        // the list is already there; only the names change
  main.dataset.lead = lead && p.up ? p.code + p.name : '';
  main.replaceChildren(el('h1', { textContent: `You’re in, ${p.name}.` }),
    el('p', { textContent: !p.up ? 'The big screen has gone. It should be back in a moment.' : p.at ? `The party is playing ${p.at.name}.` : lead ? 'You are player one. Pick a game, and everybody goes there.' : who ? `${who.name} picks the game. Your phone goes there by itself.` : 'Look at the big screen. When it picks a game, your phone goes there by itself.' }), ...(back ? [back] : []),
    el('ul', { className: 'people' }), leave);
  people(p); if (lead && p.up) { const at = el('div', { className: 'pick' }); $('.people').before(at); hub.list(at); $('.people').before(el('p', { className: 'late', textContent: `More friends? The code is ${p.code}, at ${p.url.replace(/^https?:\/\//, '')}` })); }
}
// player one may also take somebody off the list
function people(p) {
  $('.people').replaceChildren(...p.people.map((x) => { const li = el('li', { className: (x.online ? '' : 'off') + (x.id === p.me ? ' me' : '') }, el('span', { textContent: x.name })); if (hub.lead && x.id !== p.me) { const b = el('button', { textContent: '×', onclick: () => confirm(`Remove ${x.name}?`) && hub.post('remove', { id: x.id }).catch(() => {}) }); b.setAttribute('aria-label', 'Remove ' + x.name); li.append(b); } return li; }));
}
hub.watch((p) => {
  // a code that was just scanned beats the party this phone was in before; the big screen itself is nobody's phone
  if (p && (p.tv || (wanted && p.code !== wanted && location.search))) { if (!had) door(); return; }
  party = p; if (p) { had = true; waiting(p); } else door(had ? 'The party has ended.' : '');
});
if (!hub.token) door();
$('nav').hidden = true;
