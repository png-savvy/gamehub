'use strict';
// The hub page, on the big screen: the games, and the party that goes from one to the next (party.js).
const $ = (s, el = document) => el.querySelector(s), hub = window.GameHub;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
$('nav').hidden = false;
for (const d of document.querySelectorAll('dialog')) {
  $('button.close', d).onclick = () => d.close();
  d.addEventListener('click', e => {
    const box = d.getBoundingClientRect();
    if (e.target === d && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) d.close();
  });
}
$('#help').onclick = () => $('#how').showModal();
const fullscreen = $('#fullscreen');
if (document.fullscreenEnabled) {
  fullscreen.hidden = false;
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { fullscreen.hidden = true; }
  };
  document.addEventListener('fullscreenchange', () => {
    fullscreen.title = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen';
    fullscreen.setAttribute('aria-label', fullscreen.title);
  });
}
const games = [...document.querySelectorAll('.game')];
document.addEventListener('keydown', e => {
  if ($('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey || !games.length) return;
  const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const current = games.indexOf(document.activeElement);
  const first = step > 0 ? 0 : games.length - 1;
  games[current < 0 ? first : (current + step + games.length) % games.length].focus();
});

// ---------- the party
const phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700, start = $('#party');
let party = null, drawn = '', came = false, going = false, wish = hub.picked;
start.hidden = false;
const label = (t) => { $('span', start).textContent = t; };
if (phone) label('Join a party');
start.onclick = async () => {
  if (party && !party.tv) return location.assign('/join');
  if (!party) {
    if (phone) return location.assign('/join');
    start.disabled = true; const r = await hub.post('start', {}).catch(() => ({})); start.disabled = false;
    if (!r.ok) return label(r.error ? 'Try again later' : 'Try again');
    hub.sit(r); hub.listen();
  }
  $('#invite').showModal();
};
$('#end').onclick = () => { hub.post('leave', {}).catch(() => {}); hub.rise(); $('#invite').close(); };

async function code(p) {
  $('#where').textContent = p.url.replace(/^https?:\/\//, ''); $('#code').textContent = p.code;
  if (drawn === p.code) return; drawn = p.code;
  const { create } = await import('/qr.js'), { modules: { size, data } } = create(p.url + '?party=' + p.code, { errorCorrectionLevel: 'M' }); let d = '';
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (data[y * size + x]) d += `M${x} ${y}h1v1h-1z`;
  $('#qr').setAttribute('viewBox', `-2 -2 ${size + 4} ${size + 4}`); $('#qr path').setAttribute('d', d);
}
const chip = (x) => {
  const li = el('li', x.online ? '' : 'off'), b = el('button', '', '×'); li.append(el('span', '', x.name), b);
  b.setAttribute('aria-label', 'Remove ' + x.name); b.onclick = () => hub.post('remove', { id: x.id }).catch(() => {}); return li;
};
function password(wrong) {
  const d = $('#pass'), box = $('input', d); $('p', d).textContent = wrong ? 'That is not the password. Try again.' : 'This site needs it to start a game. You only type it once.'; box.value = ''; d.showModal(); box.focus();
  return new Promise((done) => { d.onclose = () => done(''); $('form', d).onsubmit = (e) => { e.preventDefault(); done(box.value); d.close(); }; });
}

// picking a game with a party: its room opens by itself, and the phones follow once it is there
for (const card of games) card.addEventListener('click', async (e) => {
  const id = card.dataset.game; if (!party?.tv || !id || card.classList.contains('off') || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); play(card);
});
// player one's phone picked something. From here on it is the same as a click on the card
hub.pick = ({ go, page }) => {
  const card = games.find((g) => g.dataset.game === go);
  if (go === 'home') { if (location.pathname !== '/') location.assign('/'); return; }
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  if (card && !card.classList.contains('off')) return void play(card);
  if (!card && page && page !== location.pathname) { going = true; hub.wish(go); return location.assign(page); }
  gather();
};
const gather = () => hub.post('home', {}).then((v) => v.ok && hub.sit(v)).catch(() => {});       // nothing opened: everybody comes here
async function play(card) {
  const id = card.dataset.game; if (going) return; going = true; card.classList.add('going');
  const room = party.rooms?.[id] || '', open = (key) => fetch(`/${id}/${card.dataset.open}`, { method: 'POST', body: new URLSearchParams({ mode: 'screen', key }) }); let to = card.href;
  if (card.dataset.open) {
    try {
      const inside = () => fetch(`/${id}/info`).then((r) => (r.ok ? r.json() : null)).then((i) => /\/j\/([A-Z0-9]{4,10})/.exec(i?.joinUrl)?.[1], () => '');
      if (room && await inside() === room) to = `/${id}/screen`;
      else { 
        let r = await open(hub.key), wrong = !!hub.key;
        if (r.status === 403 && party?.at) gather();
        while (r.status === 403) { const key = await password(wrong); if (!key) { going = false; card.classList.remove('going'); return; } wrong = true; r = await open(key); if (r.status !== 403) hub.key = key; }
        if (r.ok && r.redirected) to = r.url;
      }
      const now = to !== card.href && await inside(); if (now) await hub.post('here', { game: id, room: now, host: true });    // the phones need not wait for this screen to load
    } catch { /* its own page says what is wrong */ }
  }
  hub.go({ game: id, host: true, room, key: hub.key }); location.assign(to);
}

hub.watch((p) => {
  party = p; const here = $('#here'); here.hidden = !p; here.replaceChildren();
  label(!p ? (phone ? 'Join a party' : 'Start a party') : p.tv ? 'Show the code' : 'Your party');
  for (const g of games) {                                                 // a game with too few places says so before anybody is left out
    const most = +g.dataset.most, over = p?.tv && most && p.people.length > most; g.classList.toggle('tight', !!over);
    g.style.setProperty('--tight', over ? `"Room for ${most} of your ${p.people.length}"` : '""');
  }
  if (!p) return;
  if (!p.tv) { here.append(el('p', '', p.at ? `Your party is playing ${p.at.name}.` : 'You are in the party.')); return; }
  if (wish) { const id = wish; wish = ''; hub.pick({ go: id }); }              // player one picked it from inside another game
  if (p.at && hub.mineHere && !came && !going) { came = true; hub.post('home', {}).then((v) => v.ok && hub.sit(v)).catch(() => {}); }        // this screen is here, so everybody is
  code(p); const list = p.people.map(chip);
  $('#invite ul').replaceChildren(...(list.length ? list : [el('li', 'none', 'Nobody yet.')]));
  if (p.at && !hub.mineHere) { const b = el('button', '', 'Bring everybody here'); b.onclick = () => hub.post('home', {}).then((v) => v.ok && hub.sit(v)); here.append(el('p', '', `Your party is playing ${p.at.name} on another screen.`), b); return; }
  const ul = el('ul', 'people'); ul.append(...p.people.map((x) => { const li = el('li', x.online ? '' : 'off'); li.append(el('span', '', x.name)); return li; }));
  here.append(el('p', '', p.people.length ? `Pick a game here${hub.first ? `, or on ${hub.first}’s phone` : ''}. Everybody goes:` : 'Pick a game, or show the code so phones can join.'), ul);
});
