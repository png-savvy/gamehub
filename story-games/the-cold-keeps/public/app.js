// The page. On the TV it runs the pictures, the torch, the sound and the votes; on a phone it is a small controller and a notebook.
import * as SND from './sound.js';
import { page, room } from './who.js';
import { Stage, GORE } from './stage.js';

const base = location.pathname.replace(/[^/]*$/, '');
const $ = (s, el = document) => el.querySelector(s);
const ui = $('#ui'),
  sub = $('#sub');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LAMPS = ['#ffb648', '#6fc7ff', '#ff8078', '#86dc8f', '#d79bff', '#ffe36e', '#5fe0cf', '#ff9fd0', '#b9d15a', '#9fb0ff', '#ffa26b', '#e4e8f2'];
const KEY = 'cold:session';
const params = new URLSearchParams(location.search);
let saved = null;
try {
  saved = JSON.parse(localStorage.getItem(KEY));
} catch {}
const invited = (params.get('room') || '').toUpperCase();
if (invited && saved && saved.code !== invited) saved = null;
let ws,
  st = null,
  me = {},
  qr = '',
  url = '',
  stage = null,
  got = 0,
  queue = [],
  locked = false;

// ---------- connection ----------
function connect() {
  if (ws && ws.readyState < 2) return;
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}${base}ws`);
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.hello) {
      locked = m.locked;
      if (saved) ws.send(JSON.stringify({ action: 'resume', code: saved.code, token: saved.token }));
      else (queue.splice(0).forEach((q) => ws.send(JSON.stringify(q))), render());
    }
    if (m.error) toast(m.error);
    if (m.reset) {
      localStorage.removeItem(KEY);
      saved = st = null;
      me = {};
      document.body.className = '';
      SND.hush();
      return render();
    }
    if (m.token) {
      me = m;
      saved = { code: m.code, token: m.token };
      localStorage.setItem(KEY, JSON.stringify(saved));
      document.body.className = m.host ? 'tv' : 'phone';
      if (m.host) raise();
    }
    if (m.url) ((url = m.url), (qr = m.image || ''), st && render());
    if (m.state) {
      const was = st;
      st = m.state;
      got = performance.now();
      if (me.host) perform(was);
      render(was);
    }
  };
  ws.onclose = () => (st && toast('Reconnecting…'), setTimeout(connect, 1300));
}
const send = (o) => {
  if (ws?.readyState === 1) ws.send(JSON.stringify(o));
  else queue = [o];
};
const act = (action, o = {}) => send({ action, seq: st?.seq, ...o });
let toastT;
function toast(text) {
  const o = $('#toast');
  o.textContent = text;
  o.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => (o.hidden = true), 3400);
}

// ---------- the pictures (TV only) ----------
async function raise() {
  if (stage) return;
  try {
    stage = new Stage($('#stage'), $('#air'), base);
    await stage.ready;
  } catch (e) {
    console.error(e);
    stage = null;
    return toast('This browser could not open the pictures. Try Chrome, Edge or Safari with 3D graphics turned on.');
  }
  stage.level = SND.level;
  let last = performance.now();
  const loop = (now) => {
    stage.tick((now - last) / 1000);
    last = now;
    requestAnimationFrame(loop);
  };
  light();
  requestAnimationFrame(loop);
  window.cold = stage;
}
const DEAD = ['burst', 'taken', 'comes', 'nest', 'burnt', 'gas', 'boatcrush', 'passenger'];
function light() {
  if (!stage || !st) return;
  const now = st.stage, sc = st.scene, like = now === 'end' && st.album?.card?.like;
  stage.gore = st.settings.gore;
  if (like) {
    // whoever you are most like stands beside your notes and says so
    stage.show(like.tape ? 'tape' : like.who + '_in');
    return void Object.assign(stage, { who: like.tape ? '' : like.who, want: 1, dimTo: 1, hurting: 0 });
  }
  stage.show(now === 'lobby' || !sc ? 'jetty' : now === 'title' ? ['sea', 'mess', 'corridor', 'storedoor', 'map', 'launch'][st.ch] : sc.shot, now === 'title' || now === 'end' || now === 'lobby');
  stage.who = now === 'scene' && !st.paused ? sc.breath : '';
  stage.want = now === 'title' ? 0.25 : st.paused ? 0.4 : 1;
  stage.dimTo = st.paused ? 0.35 : now === 'title' ? 0.6 : now === 'end' ? 0.42 : ['choose', 'override', 'result', 'look'].includes(now) ? 0.82 : 1;
  stage.hurting = now === 'action' ? 0.7 : now === 'end' && !st.good ? 1 : 0;
}
const FEAR = { sea: 'quiet', jetty: 'quiet', mess: 'quiet', corridor: 'fear', stove: 'quiet', room: 'quiet', store: 'fear', nest: 'fear', dark: 'fear' };
let clip = null;
function perform(was) {
  light();
  if (!was && !SND.ready() && st.stage !== 'lobby') toast('Click anywhere to turn the sound back on.');
  const s = st,
    now = s.stage,
    fresh = !was || was.stage !== now || was.seq !== s.seq;
  SND.hold(s.paused);
  SND.ambience(now === 'lobby' ? 'jetty' : now === 'end' ? (s.good ? 'sea' : 'dark') : s.scene?.amb);
  if (now === 'scene') {
    if (s.paused) (SND.hush(), (clip = null));
    else if (s.line.clip !== clip) {
      clip = s.line.clip;
      SND.say(base, clip, { after: s.line.fx, radio: s.line.tape });
      if (fresh) SND.sfx(s.line.fx);
      if (['burst', 'crunch'].includes(s.line.fx) && stage) stage.shake = 1;
      if (['flicker', 'powerdown'].includes(s.line.fx) && stage) stage.power = 0;
      SND.preload(base, s.next);
    }
    SND.score(DEAD.includes(s.scene.shot) ? 'tense' : FEAR[s.scene.amb]);
  } else if (s.album?.card?.like) {
    const { clip: c, tape } = s.album.card.like;
    if (clip !== c) ((clip = c), SND.hush(), SND.sfx('click'), setTimeout(() => clip === c && SND.say(base, c, { radio: tape }), 1500));
    SND.score('quiet');
  } else {
    if (clip) SND.hush();
    clip = null;
    SND.score({ lobby: 'lobby', title: null, choose: 'choose', override: 'choose', look: 'look', result: 'quiet', action: 'tense', actionDone: 'fear', end: s.good ? 'live' : 'die' }[now]);
  }
  if (fresh && (!was || was.stage !== now)) {
    SND.sfx({ choose: 'choose', look: 'look', override: 'punch', result: was?.stage === 'override' ? null : 'punch', action: 'action', title: 'title', actionDone: s.ok ? 'ok' : 'fail', end: s.good ? 'live' : 'death' }[now]);
    if (now === 'action' && stage) stage.shake = 1;
  }
  if (now === 'override' && was?.stage === 'override' && was.by !== s.by) SND.sfx('punch');
  if (now === 'choose' && was?.stage === 'choose' && was.votes.length < s.votes.length) SND.sfx('vote');
  if (now === 'look' && was?.stage === 'look' && was.at !== s.at) SND.sfx('click');
}

// ---------- screens ----------
const lampOf = (seat) => (seat < 0 ? '#ffb648' : LAMPS[seat % LAMPS.length]);
const chip = (p, i, extra = '') => `<span class="chip ${p.online ? '' : 'off'}" style="--c:${lampOf(i)}"><i></i>${esc(p.name)}${extra}</span>`;
const holder = () => (st.lantern >= 0 && st.people.length > 1 ? st.people[st.lantern].name : '');
let painted = '',
  since = 0; // when this screen came up
function render() {
  if (!st) {
    sub.innerHTML = '';
    return paint('front', front());
  }
  document.body.dataset.stage = st.stage;
  document.body.classList.toggle('paused', st.paused);
  const f = (me.host ? TV : PHONE)[st.stage];
  paint(`${st.stage}:${['action', 'choose', 'look', 'override'].includes(st.stage) ? st.seq : st.album ? `${st.album.page}${!!st.album.card}` : ''}`, f ? f() : '');
  subtitles();
  clock();
  if (['scene', 'action', 'title'].includes(st.stage)) book(false);
  if (st.stage === 'action') playAction();
  else playing = null;
}
// Only touch the page when it changed, and only animate when it is a new screen.
function paint(id, html) {
  if (ui.dataset.html === html) return;
  const typed = $('input:focus', ui);
  if (typed && id === painted) return;
  ui.dataset.html = html;
  ui.classList.toggle('same', id === painted);
  if (id !== painted) since = performance.now();
  painted = id;
  ui.innerHTML = html;
}
function subtitles() {
  const html = me.host && st.stage === 'scene' ? `<b style="color:${st.line.color}">${esc(st.line.name)}</b>${st.line.role ? `<small>${esc(st.line.role)}</small>` : ''}<p>${esc(st.line.text)}</p>` : '';
  if (sub.dataset.html !== html) ((sub.dataset.html = html), (sub.innerHTML = html));
}
const logo = `<h1 class="logo"><small>The</small> Cold Keeps</h1>`;
const warning = '<p class="warn">For adults. This story shows dead bodies, open wounds and body horror.</p>';
function front() {
  if (invited || front.join)
    return `<section class="card join">${logo}<form data-form="join"><label>Your name<input name="name" maxlength="12" autocomplete="off" required placeholder="First name"></label>
      <label ${invited ? 'hidden' : ''}>Code on the TV<input name="code" maxlength="5" autocomplete="off" autocapitalize="characters" required value="${esc(invited)}" placeholder="ABCDE"></label>
      <button class="go">Go ashore</button></form>${warning}${invited ? '' : '<button class="link" data-do="back">This is the TV</button>'}</section>`;
  return `<section class="card join">${logo}<p>A survival horror story for one screen. Play alone, or with a phone for everyone on the couch. Most people do not get off the island. Look closely.</p>
    ${locked ? '<label>Host password<input id="key" type="password"></label>' : ''}
    <button class="go" data-do="create">Play on this screen</button><button class="link" data-do="phone">Join with a phone instead</button>${warning}</section>`;
}
const seg = (name, list, at) => `<div class="seg" role="group" aria-label="${name}"><span>${name}</span>${list.map((t, i) => `<button data-set="${name}" data-i="${i}" class="${i === at ? 'on' : ''}" aria-pressed="${i === at}">${t}</button>`).join('')}</div>`;

function options(o = {}) {
  return `<ol class="options n${st.options.length}">${st.options
    .map((t, i) => {
      const by = (st.votes || []).filter((v) => v.o === i);
      const cls = [o.picked === i ? 'won' : o.picked !== undefined ? 'lost' : '', st.mine === i ? 'mine' : ''].join(' ');
      return `<li><button class="opt ${cls}" ${o.live ? `data-vote="${i}"` : 'disabled'}><em>${i + 1}</em><span>${esc(t)}</span>
        <span class="holes">${by.map((v) => `<i style="--c:${lampOf(v.seat)}">${v.seat < 0 ? '' : esc(st.people[v.seat]?.name[0] || '')}</i>`).join('')}</span></button></li>`;
    })
    .join('')}</ol>`;
}
const spare = () => { const n = st.people[st.me].overrides; return n === 1 ? 'This is your last one.' : `You have ${n}.`; };
// with one left, anybody can lock their own answer in for everybody
const force = () => (st.can ? `<button class="force" ${st.mine < 0 ? 'disabled' : `data-force="${st.mine}"`}>Override the vote<small>${st.mine < 0 ? 'Pick an answer first.' : `Locks in your answer. ${spare()}`}</small></button>` : '');
const bar = () => (st.limit && st.left ? `<div class="fuse"><i style="animation-duration:${st.limit}ms;animation-delay:${st.left - st.limit}ms"></i></div>` : '');
const hour = (m) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}`;
const corner = () => (st.clock === null ? '' : `<div class="goal"><span>${hour(st.clock)}</span><b>${esc(st.goal)}</b></div>`);
const FOUND = 'cold:endings';
const found = () => { try { return new Set(JSON.parse(localStorage.getItem(FOUND)) || []); } catch { return new Set(); } };
const controls = () => `<nav class="ctl">${st.notes.length && st.solo ? `<button data-do="book" title="Notebook (N)">Notebook (${st.notes.length})</button>` : ''}<button data-do="pause" title="Pause (P)">${st.paused ? 'Resume' : 'Pause'}</button><button data-do="mute" title="Mute (M)">${SND.S.muted ? 'Sound on' : 'Mute'}</button><button data-do="full" title="Fullscreen (F)">Fullscreen</button></nav>`;
const paused = () =>
  st.paused ? `<section class="pause"><h2>Paused</h2><button class="go" data-do="pause">Keep going</button><button class="link" data-do="lobby">Leave the island</button></section>` : '';

const card = (n) => `<div class="note-card"><b>${esc(n.t)}</b><p>${esc(n.clue)}</p></div>`;
const TV = {
  lobby: () => `<section class="lobby"><div class="left">${logo}<p class="tag">Skarn Island, 1974. Eleven people stopped answering the radio.<br>It can be survived. It cannot be survived carelessly.</p>
      <div class="people">${st.people.length ? st.people.map((p, i) => `<button class="bare" data-kick="${i}" title="Remove ${esc(p.name)}">${chip(p, i)}</button>`).join('') : '<span class="hint">No phones yet. You can also play alone, right here.</span>'}</div>
      <button class="go" data-do="start">${st.people.length ? `Go ashore with ${st.people.length}` : 'Go ashore alone'}</button>
      ${seg('Time to choose', ['45 s', '25 s', 'No limit'], st.settings.timer)}${seg('Pace', ['Slower', 'Normal', 'Faster'], st.settings.pace)}${seg('Overrides each', ['None', '1', '2', '3'], st.settings.overrides)}${seg('Wounds and bodies', ['Show them', 'Shadows only'], st.settings.gore)}${warning}</div>
    <div class="pass">${qr ? `<img src="${qr}" alt="QR code to join">` : ''}<b>${esc(me.code)}</b><span>Scan to join</span><small>${esc(url.replace(/^https?:\/\//, ''))}</small></div></section>${controls()}`,
  title: () => `<section class="chapter"><small>${esc(st.when)}</small><h2>${esc(st.title)}</h2><p>${esc(st.where)}</p></section>${controls()}${paused()}`,
  scene: () => corner() + controls() + (st.paused ? paused() : ''),
  choose: () => `<section class="ask"><h2>${esc(st.ask)}</h2>${options({ live: st.solo })}
      <div class="foot">${st.solo ? `<span>Take your time. Click, or press a number.${st.notes.length ? ' N opens your notebook.' : ''}</span>` : `<span class="people">${st.people.map((p, i) => (st.votes.some((v) => v.seat === i) ? '' : p.online ? chip(p, i) : '')).join('') || 'All in.'}</span>${holder() ? `<span>In a tie, ${esc(holder())} decides. They hold the torch.</span>` : ''}`}</div>${bar()}</section>${corner()}${controls()}${paused()}`,
  // somebody forced an answer, and for a moment the others may do the same
  override: () => `<section class="ask done open"><h2>${esc(st.ask)}</h2>${options({ picked: st.picked })}
      <p class="note"><b>${esc(st.forced)}</b> Does anybody override that?</p>
      <div class="foot"><span class="people">${st.able.map((i) => chip(st.people[i], i)).join('')}</span></div>${bar()}</section>${controls()}${paused()}`,
  result: () => `<section class="ask done"><h2>${esc(st.ask)}</h2>${options({ picked: st.picked })}
      <p class="note">${st.forced ? `<b>${esc(st.forced)}</b> ` : ''}${st.byLantern >= 0 ? `<b>A tie. ${esc(st.people[st.byLantern]?.name)} decided.</b> ` : st.silent ? '<b>Nobody chose, so the night did.</b> ' : ''}${esc(st.note)}</p></section>`,
  look: () => {
    const all = !st.solo && st.people.filter((p) => p.online).length, left = st.looks - st.mine.length, seen = st.solo && st.at >= 0 ? st.spots[st.at] : null;
    return `<section class="ask look"><h2>${esc(st.ask)}</h2><p class="how">${st.solo ? (left > 0 ? `You have time for ${left === st.looks ? '' : 'another '}${['', 'one', 'two', 'three'][left]}.` : 'There is no more time.') : `Pick ${st.looks > 1 ? `${['', 'one', 'two', 'three'][st.looks]} things` : 'one thing'} on your phone. Only you will see it up close. Then tell the others.`}</p>
      <ol class="options">${st.spots.map((s, i) => `<li><button class="opt ${s.by.length ? 'taken' : ''}" ${st.solo && !s.by.length && left > 0 ? `data-look="${i}"` : 'disabled'}><em>${i + 1}</em><span>${esc(s.t)}</span><span class="holes">${s.by.map((b) => `<i style="--c:${lampOf(b)}">${esc(st.people[b]?.name[0] || '')}</i>`).join('')}</span></button></li>`).join('')}</ol>
      <div class="foot">${st.solo ? (left > 0 ? '' : '<button class="go small" data-do="ready">Move on</button>') : `<span>${st.ready.length} of ${all} have finished talking</span>`}</div></section>${seen ? `<div class="found" data-at="${st.at}">${card(seen)}</div>` : ''}${corner()}${controls()}${paused()}`;
  },
  action: () => `<section class="act ${st.kind}"><h2>${esc(st.label)}</h2><div class="rope"><i id="live"></i></div><p>${st.solo ? (st.kind === 'pull' ? 'Tap the space bar, fast' : 'Hold the space bar, and do not let go') : 'On your phones'}</p>${st.solo ? '<button class="pad" data-pad>' + (st.kind === 'pull' ? 'Tap' : 'Hold') + '</button>' : ''}</section>`,
  actionDone: () => `<section class="act done"><h2>${esc(st.note)}</h2></section>`,
  end: () => {
    if (st.album?.page) return files();
    const seen = found().add(st.n);
    localStorage.setItem(FOUND, JSON.stringify([...seen]));
    return `<section class="end ${st.good ? 'lived' : 'died'}"><small>${['You did not survive this one', 'You lived. It cost something', 'You survived'][st.good]}</small><h2>${esc(st.title)}</h2><p class="epi">${esc(st.text)}</p>
      <div class="again"><button class="go small" data-turn="1">Read the doctor’s notes on you</button><h3>or go back to</h3>${st.chapters.map((c, i) => `<button data-retry="${i}">${esc(c)}</button>`).join('')}</div>
      <div class="cols"><div><h3>${st.good ? 'What saved you' : 'What went wrong'}</h3><p class="why">${esc(st.why)}</p>
      <h3>Where the answer was</h3><ul class="clues">${st.clues.map((c) => `<li class="${c.clue ? 'saw' : 'missed'}"><b>${esc(c.t)}</b> ${c.clue ? esc(c.clue) : 'You did not look at this.'}</li>`).join('')}</ul></div>
      <div><h3>What you decided</h3><ul>${st.log.map((l) => `<li>${esc(l.after)}</li>`).join('')}</ul>
      ${st.agree.length > 1 ? `<p class="people">${st.agree.map((p, i) => chip({ name: p.name, online: true }, i, ` <small>got their way ${p.agree}%</small>`)).join('')}</p>` : ''}</div></div>
      <p class="hint">Endings found on this screen: ${seen.size} of ${st.of}. <button class="link" data-do="lobby">Leave the island</button></p></section>${controls()}`;
  },
};
// ---------- who everybody was: the pages after the ending ----------
const WHO = { t: { was: 'Dr Halloran’s notes', moment: 'Observed', like: 'Most like', room: 'The party as a whole' }, pic: (who) => `cast/${who}.webp`, color: lampOf };
const files = () => {
  const a = st.album, end = a.page === a.last;
  return `<section class="after">${a.card ? page(a.card, WHO) : room(a.all, WHO)}<div class="foot"><button class="link" data-turn="-1">Back</button>${end ? '<button class="go small" data-do="lobby">Leave the island</button>' : `<button class="go small" data-turn="1">${a.page < a.count ? 'Next' : 'Everybody together'}</button>`}${a.last > 1 ? `<span class="hint">${a.page} of ${a.last}</span>` : ''}</div></section>${controls()}`;
};
const mine = (over) => (st.album?.card ? `<section class="after">${page(st.album.card, WHO)}</section>` : over());
const wait = (t, s = '') => `<section class="wait">${head()}<h2>${t}</h2><p>${s}</p></section>`;
const head = () => `<header>${chip(st.people[st.me], st.me)}${st.lantern === st.me && st.people.length > 1 ? '<span class="lan">You hold the torch. Ties are yours.</span>' : ''}</header>`;
const pages = () => (st.notes.length ? `<details class="pages"><summary>Your notes (${st.notes.length})</summary>${st.notes.map(card).join('')}</details>` : '');
const allowed = () => { const n = st.settings.overrides; return n ? ` You can override the vote ${['', 'once', 'twice', 'three times'][n]} in this story.` : ''; };
const PHONE = {
  lobby: () => wait('You are on the boat.', 'Watch the big screen. The host takes you ashore.' + allowed()) + '<button class="link foot" data-do="leave">Leave</button>',
  title: () => wait(esc(st.title), esc(st.when)),
  scene: () => `<section class="wait">${head()}<p class="eyes">Watch the big screen.</p>${pages()}<button class="link foot" data-do="skip" ${st.skipped ? 'disabled' : ''}>${st.skipped ? `Waiting for the others (${st.skips})` : 'Skip this line'}</button></section>`,
  choose: () => `<section class="vote">${head()}<h2>${esc(st.ask)}</h2>${options({ live: true })}${bar()}${force()}${pages()}</section>`,
  override: () => {
    const picked = esc(st.options[st.picked]);
    if (st.by === st.me) return wait(picked, 'You overrode it. Somebody can still override you.');
    if (!st.can) return wait(picked, esc(st.forced));
    return `<section class="vote">${head()}<h2>${esc(st.forced)}</h2><p>${picked}</p><button class="opt mine" data-fine>Let it stand</button>
      <p class="or">Or override it. ${spare()}</p>${st.options.map((t, i) => (i === st.picked || st.no[i] ? '' : `<button class="opt" data-force="${i}"><span>${esc(t)}</span></button>`)).join('')}${bar()}</section>`;
  },
  result: () => wait(esc(st.options[st.picked]), `${st.forced ? `<b>${esc(st.forced)}</b> ` : ''}${esc(st.note)}`),
  look: () => {
    const left = st.looks - st.mine.length;
    const clues = st.mine.map((i) => `<div class="clue"><img src="shots/${esc(st.spots[i].shot)}.s.webp" alt=""${st.settings.gore && GORE.has(st.spots[i].shot) ? ' class="shade"' : ''}><b>${esc(st.spots[i].t)}</b><p>${esc(st.spots[i].clue)}</p></div>`).join('');
    const free = st.spots.map((s, i) => (st.mine.includes(i) ? '' : `<button class="opt ${s.by.length && !st.open ? 'taken' : ''}" ${s.by.length && !st.open ? 'disabled' : `data-look="${i}"`}><span>${esc(s.t)}</span>${s.by.length ? `<small>${s.by.map((b) => esc(st.people[b]?.name)).join(', ')}</small>` : ''}</button>`)).join('');
    return `<section class="vote">${head()}<h2>${left ? esc(st.ask) : 'Only you saw this. Tell the others.'}</h2>${clues}${left ? free : `<button class="go" data-do="ready" ${st.ready.includes(st.me) ? 'disabled' : ''}>${st.ready.includes(st.me) ? 'Waiting for the others' : 'We have talked'}</button>`}</section>`;
  },
  action: () => (st.mine ? `<section class="hands ${st.kind}"><h2>${esc(st.label)}</h2><button class="pad" data-pad>${st.kind === 'pull' ? 'Tap!' : 'Hold here'}</button><div class="rope"><i id="live"></i></div></section>` : wait(esc(st.label))),
  actionDone: () => wait(esc(st.note)),
  end: () => mine(() => wait(esc(st.title), `Ending ${st.n} of ${st.of}. The doctor has been taking notes about you.`)),
};
function book(open) {
  const b = $('#book');
  b.hidden = !open || !me.host || !st?.notes.length;
  if (!b.hidden) b.innerHTML = `<header><h2>Notebook</h2><button data-do="book">Close</button></header><div>${st.notes.map(card).join('')}</div>`;
}
let ticker;
function clock() {
  clearTimeout(ticker);
  const f = $('.fuse');
  if (f && st.left && !st.paused) ticker = setTimeout(() => f.classList.add('low'), Math.max(0, st.left - 8000));
}

// ---------- action moments ----------
let playing = null;
function playAction() {
  const live = $('#live');
  if (!playing || playing.seq !== st.seq) {
    playing = { seq: st.seq, kind: st.kind, ms: st.ms, t0: performance.now(), taps: 0, held: 0, down: false, last: performance.now(), sent: 0, over: st.done };
    requestAnimationFrame(strain);
  }
  if (live && !$('[data-pad]')) live.style.width = `${st.live * 100}%`;
}
const worth = (p) => (p.kind === 'pull' ? Math.min(1, p.taps / 27) : Math.min(1, p.held / (p.ms - 1500)));
function strain(now) {
  const p = playing;
  if (!p || !$('[data-pad]')) return;
  if (p.kind === 'still' && p.down) p.held += now - p.last;
  p.last = now;
  const v = worth(p),
    live = $('#live');
  if (live) live.style.width = `${v * 100}%`;
  $('.pad')?.classList.toggle('down', p.down);
  if (now - p.sent > 260 && !p.over) ((p.sent = now), act('progress', { score: v }));
  if (!p.over && (now - p.t0 > p.ms || (p.kind === 'pull' && v >= 1))) ((p.over = true), act('act', { score: v }));
  if (!p.over) requestAnimationFrame(strain);
}
const press = () => {
  if (!playing || playing.over || playing.down) return;
  playing.down = true;
  if (playing.kind === 'pull') playing.taps++;
  navigator.vibrate?.(playing.kind === 'pull' ? 18 : 8);
  if (me.host && playing.kind === 'pull' && stage) stage.shake = Math.max(stage.shake, 0.25);
};
const release = () => playing && (playing.down = false);
addEventListener('pointerdown', (e) => e.target.closest('[data-pad]') && (e.preventDefault(), press()));
for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, release);
addEventListener('contextmenu', (e) => e.target.closest('[data-pad]') && e.preventDefault());

// ---------- input ----------
const DO = {
  create: () => send({ action: 'create', key: $('#key')?.value }),
  phone: () => ((front.join = true), render()),
  back: () => ((front.join = false), render()),
  start: () => (book(false), act('start')),
  lobby: () => act('lobby'),
  pause: () => act('pause'),
  book: () => book($('#book').hidden),
  ready: () => act('ready'),
  skip: () => act('skip'),
  leave: () => act('leave'),
  mute: () => (SND.mute(), render()),
  full: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()),
};
addEventListener('click', (e) => {
  if (me.host || e.target.closest('[data-do=create]')) SND.init(base), st && me.host && perform(st);
  const b = e.target.closest('button');
  if (!b || b.disabled) {
    if (me.host && st && ['scene', 'title', 'result', 'actionDone'].includes(st.stage) && !st.paused && e.target.closest('#stage,#air,#ui,#sub')) act('next');
    return;
  }
  const d = b.dataset;
  if (d.do) DO[d.do]?.();
  if (d.turn) act('turn', { d: +d.turn });
  // a thumb still on its way to an answer does not count as an override
  if (d.force && (st.stage === 'choose' || performance.now() - since > 700)) (act('force', { o: +d.force }), navigator.vibrate?.([30, 40, 60]));
  if ('fine' in d) act('fine');
  if (d.vote) (act('vote', { o: +d.vote }), navigator.vibrate?.(12));
  if (d.look) act('look', { i: +d.look });
  if (d.set) send({ action: 'settings', settings: { [{ Pace: 'pace', 'Time to choose': 'timer', 'Overrides each': 'overrides' }[d.set] || 'gore']: +d.i } });
  if (d.retry) act('retry', { ch: +d.retry });
  if (d.kick && confirm(`Remove ${st.people[d.kick]?.name}?`)) act('remove', { seat: +d.kick });
  b.blur();
});
addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  send({ action: 'join', name: f.get('name'), code: String(f.get('code')).toUpperCase() });
  navigator.wakeLock?.request('screen').catch(() => {});
});
addEventListener('keydown', (e) => {
  if (!me.host || !st || e.target.matches('input') || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (st.stage === 'action') return void (k === ' ' && (e.preventDefault(), e.repeat || press()));
  if (e.repeat) return;
  if (k === 'escape' && !$('#book').hidden) return book(false);
  if (k === 'p' || k === 'escape') return DO.pause();
  if (k === 'm') return DO.mute();
  if (k === 'n' && st.solo) return DO.book();
  if (k === 'f') return DO.full();
  if (st.stage === 'end' && (k === 'arrowleft' || k === 'arrowright')) return act('turn', { d: k === 'arrowleft' ? -1 : 1 });
  if (k >= '1' && k <= '9' && st.solo) return act(st.stage === 'look' ? 'look' : 'vote', st.stage === 'look' ? { i: k - 1 } : { o: k - 1 });
  if (k === ' ' || k === 'enter') {
    e.preventDefault();
    SND.init(base);
    if (st.stage === 'lobby') return;
    if (st.stage === 'look') return DO.ready();
    if (st.stage !== 'choose') act('next');
  }
});
addEventListener('keyup', (e) => e.key === ' ' && release());
let idle;
for (const k of ['pointermove', 'pointerdown', 'keydown'])
  addEventListener(k, () => {
    document.body.classList.remove('idle');
    clearTimeout(idle);
    idle = setTimeout(() => document.body.classList.add('idle'), 2600);
  });
render();
connect();
