// The page. On the TV it runs the puppet stage, the sound and the votes; on a phone it is a small controller.
import * as SND from './sound.js';
import { page, room, did } from './who.js';
import { remote, free } from './remote.js';
import { way, still, missed, bring as share } from './late.js';
import { mark, goal, todo, stakes, share as part, fill } from './marks.js';

const base = location.pathname.replace(/[^/]*$/, '');
const $ = (s, el = document) => el.querySelector(s);
const ui = $('#ui'),
  sub = $('#sub');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LAMPS = ['#ffb648', '#6fc7ff', '#ff8078', '#86dc8f', '#d79bff', '#ffe36e', '#5fe0cf', '#ff9fd0', '#b9d15a', '#9fb0ff', '#ffa26b', '#e4e8f2'];
const KEY = 'naughty-list:session';
const params = new URLSearchParams(location.search);
let saved = null;
try {
  saved = JSON.parse(localStorage.getItem(KEY));
} catch {}
const invited = (params.get('room') || '').toUpperCase();
if (invited && saved && saved.code !== invited) saved = null;
// The hub in front of the games moves the whole party between them (hub/public/party.js). On its own, the game has no hub.
const hub = window.GameHub;
let brought = hub?.arrive();
if (hub) hub.changed = () => (me.host ? act('first', { name: hub.first }) : st && render()); // who player one is
if (hub) hub.left = 'calc(50vw - 68px)'; // its button: clear of the goal and the controls
if (brought?.host && saved?.code !== brought.room) saved = null;
const bring = () => {
  const b = brought;
  brought = null;
  if (b && (!b.host || !locked || b.key)) ws.send(JSON.stringify(b.host ? { action: 'create', key: b.key } : { action: 'join', name: b.name, code: b.room }));
};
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
      else (bring(), queue.splice(0).forEach((q) => ws.send(JSON.stringify(q))), render());
    }
    if (m.error) toast(m.error);
    if (m.reset) {
      if (m.out) hub?.out();
      localStorage.removeItem(KEY);
      saved = st = null;
      me = {};
      document.body.className = '';
      SND.hush();
      SND.beat();
      bring();
      return render();
    }
    if (m.token) {
      me = m;
      saved = { code: m.code, token: m.token };
      brought = null;
      localStorage.setItem(KEY, JSON.stringify(saved));
      document.body.className = m.host ? 'tv' : 'phone';
      if (m.host) (raise(), hub && act('first', { name: hub.first }));
    }
    if (m.url) ((url = m.url), (qr = m.image || ''), st && render());
    if (m.state) {
      const was = st;
      st = m.state;
      got = performance.now();
      if (hub) (hub.here({ room: me.code, host: me.host, name: st.people[st.me]?.name }), (hub.busy = st.paused || ['lobby', 'end'].includes(st.stage) ? 0 : 1));
      if (me.host && st.muted !== SND.S.muted) SND.mute();
      if (me.host) perform(was);
      if (me.host && was && st.stage !== 'lobby' && st.people.length > was.people.length) toast(st.people.at(-1).name + ' joined.');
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
function toast(text, ms = 3400) {
  const o = $('#toast');
  o.textContent = text;
  o.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => (o.hidden = true), ms);
}

// ---------- the theatre (TV only) ----------
const COVER = { set: 'pole', env: ['night'], on: { TINY: { x: 1.4, up: 0, pose: 'stand', worn: '', hold: 'lantern' }, KEVIN: { x: 3.0, up: 0, pose: 'look', worn: '', hold: '' } }, cam: 'wide' }; // behind the first screen. A chapter title has its own place, sent with it.
// paint the sets of the next stretch of road ahead of time, one at a time, so no scene change has to wait
let painting = Promise.resolve();
const prepare = (sets) => sets.forEach((set) => (painting = painting.then(() => new Promise((r) => setTimeout(() => (stage?.build(set), r()), 500)))));
async function raise() {
  if (stage || raise.busy) return;
  raise.busy = true;
  await Promise.all(['40px "Titan One"', '40px "Patrick Hand"', '20px Cabin', '600 20px Cabin'].map((f) => document.fonts.load(f))).catch(() => {});
  try {
    const { Stage } = await import('./stage/stage.js');
    stage = new Stage($('#stage'));
  } catch (e) {
    console.error(e);
    raise.busy = false;
    return toast('This browser could not open the stage. Try Chrome, Edge or Safari with 3D graphics turned on.');
  }
  stage.talk.level = SND.level;
  let last = performance.now();
  const loop = (now) => {
    stage.tick((now - last) / 1000);
    last = now;
    requestAnimationFrame(loop);
  };
  curtain();
  requestAnimationFrame(loop);
  window.theatre = stage;
  prepare(st?.sets || ['office', 'office+night']);
}
// Where each of them is found when the story is over.
const HOME = { TINY: ['workshop', []], FRANK: ['kitchen', []], HAZEL: ['workshop', []], SANTA: ['study', []], MO: ['bedroom', []], KROLL: ['store', []], DEE: ['diner', []], PELL: ['street', ['night']] };
function curtain(fresh) {
  if (!stage || !st) return;
  const cover = ['lobby', 'title'].includes(st.stage);
  const like = st.stage === 'end' && st.album?.card?.like;
  stage.aside = like ? 0.11 : st.stage === 'end' ? 0.23 : st.stage === 'lobby' ? 0.06 : 0;
  if (like) {
    // whoever you are most like stands beside your page and says so
    Object.assign(stage, { raised: false, poster: false, dim: 0, hot: 0 });
    stage.talk.who = like.who;
    const [set, env] = HOME[like.who];
    return stage.show({ set, env, who: like.who, mood: like.mood, on: { [like.who]: { x: 0, up: 0, pose: 'stand', worn: '', hold: '' } }, cam: 'med:' + like.who });
  }
  const asking = ['choose', 'override', 'result'].includes(st.stage),
    on = Object.keys(st.scene?.on || {});
  stage.poster = st.stage === 'end';
  stage.raised = asking || st.stage === 'action'; // clear of the words at the bottom
  // what somebody does, they do once: when the line starts, not again after a pause or a reload
  stage.show(cover ? (st.stage === 'title' && st.scene) || COVER : asking ? { ...st.scene, cam: on.length === 2 && Math.abs(st.scene.on[on[0]].x - st.scene.on[on[1]].x) < 3 ? 'two:' + on : 'wide' } : ['action', 'end'].includes(st.stage) ? { ...st.scene, cam: 'wide' } : st.scene, { act: fresh && st.stage === 'scene' });
  stage.dim = asking ? 1 : 0;
  stage.hot = st.stage === 'action' ? 1 : 0;
  stage.talk.who = st.stage === 'scene' && !st.paused && !st.line.radio ? st.line.who : null;
}
// The band follows the place, and turns sad when somebody is, until they cheer up or the place changes.
const MOOD = { sky: 'fly', roof: 'fly', store: 'bright', square: 'bright', cab: 'bright', diner: 'warm', office: 'warm', workshop: 'warm', study: 'warm', kitchen: 'warm', bedroom: 'calm', hall: 'calm', street: 'calm', pole: 'calm', tower: 'busy', vault: 'calm', copter: 'busy', crate: 'busy', van: 'bright', pier: 'calm', ice: 'calm', tent: 'sad', field: 'sad', border: 'busy', cell: 'dread', parlor: 'dread' };
let tone = '', toneAt = '';
const mood = ({ scene, line }) => {
  const at = [scene.set, ...(scene.env || [])].join('+');
  if (!scene.prop && at !== toneAt) ((toneAt = at), (tone = scene.env.includes('cold') ? 'dread' : MOOD[scene.set] || 'calm'));
  if (line.mood === 'sad') tone = 'sad';
  else if (line.mood === 'joy' && tone === 'sad') tone = MOOD[scene.set] === 'dread' ? 'dread' : 'warm';
  return tone;
};
// What a place sounds like depends on the time of day there.
const PLACE = new Set(['store+night', 'street+night', 'kitchen+fire', 'workshop+cold', 'square+night']);
const amb = (sc) => { const n = `${sc?.set}+${sc?.env?.[0]}`; return PLACE.has(n) ? n : sc?.set; };
const JOLT = ['crash', 'brake', 'glass', 'vault', 'punch2', 'land'];
let clip = null,
  asked = false;
// started from a phone, or opened again in the middle: the browser may want one click here before there is any sound
async function sound() {
  if (asked) return;
  asked = true;
  if (!(await free())) return void (SND.ready() || (toast('Click this screen once to turn the sound on.', 1e8), (asked = 'click')));
  SND.init(base);
  clip = null;
  if (st) perform(st);
}
function perform(was) {
  if (!SND.ready() && st.stage !== 'lobby') sound();
  const s = st,
    now = s.stage,
    fresh = !was || was.stage !== now || (was.seq !== s.seq && was.paused === s.paused);
  curtain(fresh && was);
  SND.ambience(now === 'lobby' ? 'pole' : amb(s.scene));
  SND.hold(s.paused);
  if (now === 'scene') {
    if (s.paused) (SND.hush(), (clip = null));
    else if (s.line.beat) {
      if (clip) SND.hush();
      clip = null;
      if (fresh) SND.sfx(s.line.fx);
      if (fresh && JOLT.includes(s.line.fx) && stage) stage.shake = 1;
      SND.preload(base, s.next);
    } else if (s.line.clip !== clip) {
      clip = s.line.clip;
      const x = s.scene.on?.[s.line.who]?.x || 0;
      SND.say(base, clip, { radio: s.line.radio, x: s.scene.cam.startsWith('cu') ? x / 3 : x, after: fresh && s.line.fx });
      if (fresh) SND.sfx(s.line.fx);
      if (JOLT.includes(s.line.fx) && stage) stage.shake = 1;
      SND.preload(base, s.next);
    }
    SND.score(mood(s));
  } else if (s.album?.card?.like) {
    if (clip !== s.album.card.like.clip) ((clip = s.album.card.like.clip), SND.hush(), SND.sfx('punch'), setTimeout(() => clip === st?.album?.card?.like?.clip && SND.say(base, clip), 1500));
    SND.score('warm');
  } else {
    if (clip) SND.hush();
    clip = null;
    SND.score({ lobby: 'lobby', title: null, choose: 'choose', override: 'choose', result: 'choose', action: 'tense', actionDone: 'calm', end: 'end' }[now]);
  }
  if (fresh && (!was || was.stage !== now)) {
    if (now === 'title' && stage) prepare(s.sets);
    SND.sfx({ choose: 'choose', override: 'punch', result: was?.stage === 'override' ? null : 'punch', action: 'action', title: s.ch > 0 ? 'title_after' : 'title', actionDone: s.ok ? 'ok' : 'fail' }[now]);
    if (now === 'action' && stage) stage.shake = 0.7;
  }
  SND.beat(['choose', 'override'].includes(now) && !s.paused && s);
  if (now === 'override' && was?.stage === 'override' && was.by !== s.by) SND.sfx('punch');
  if (now === 'choose' && was?.stage === 'choose' && was.votes.length < s.votes.length) SND.sfx('vote');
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
  const mine = boss();
  paint(`${mine}${!me.host && st.paused}${st.stage}:${['action', 'choose', 'override'].includes(st.stage) ? st.seq : st.album ? `${st.album.page}${!!st.album.card}` : ''}`, me.host ? (f ? f() : '') : REMOTE.bar(st, mine) + (st.paused ? REMOTE.paused(mine && 'Leave this story') : f ? f() : ''));
  subtitles();
  clock();
  if (me.host && st.stage === 'end') found(st.ending.n);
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
  const html = me.host && st.stage === 'scene' && st.line.who ? `<div class="${st.line.radio ? 'radio' : ''}" style="--c:${st.line.color}"><b>${esc(st.line.name)}${st.line.role ? `<small>${esc(st.line.role)}</small>` : ''}</b><p>${esc(st.line.text)}</p></div>` : '';
  if (sub.dataset.html !== html) ((sub.dataset.html = html), (sub.innerHTML = html));
}
// Which of the endings this TV has seen.
const BOOK = 'naughty-list:endings';
let ends = [];
try {
  ends = JSON.parse(localStorage.getItem(BOOK)) || [];
} catch {}
function found(n) {
  if (ends.includes(n)) return;
  ends.push(n);
  found.fresh = n;
  localStorage.setItem(BOOK, JSON.stringify(ends));
  render();
}
const logo = `<h1 class="logo">Naughty<small>List</small></h1>`;
function front() {
  if (invited || front.join)
    return `<section class="card join">${logo}<form data-form="join"><label>Your name<input name="name" maxlength="12" autocomplete="off" required placeholder="First name"></label>
      <label ${invited ? 'hidden' : ''}>Code on the TV<input name="code" maxlength="5" autocomplete="off" autocapitalize="characters" required value="${esc(invited)}" placeholder="ABCDE"></label>
      <button class="ticket go">Come in</button></form>${invited ? '' : '<button class="link" data-do="back">This is the TV</button>'}</section>`;
  return `<section class="card join">${logo}<p>One big screen, and a phone for everyone on the couch. Play alone with just this screen, too.</p>
    ${locked ? '<label>Host password<input id="key" type="password"></label>' : ''}
    <button class="ticket go" data-do="create">Play on this screen</button><button class="link" data-do="phone">Join with a phone instead</button></section>`;
}
const seg = (name, list, at) => `<div class="seg" role="group" aria-label="${name}"><span>${name}</span>${list.map((t, i) => `<button data-set="${name}" data-i="${i}" class="${i === at ? 'on' : ''}" aria-pressed="${i === at}">${t}</button>`).join('')}</div>`;

function tickets(o = {}) {
  const top = Math.max(1, ...(st.tally || [0]));
  return `<div class="tickets n${st.options.length}">${st.options
    .map((t, i) => {
      const by = (st.votes || []).filter((v) => v.o === i);
      const cls = [st.no[i] ? 'shut' : '', o.picked === i ? 'won' : o.picked !== undefined ? 'lost' : '', st.mine === i ? 'mine' : ''].join(' ');
      return `<button class="ticket ${cls}" ${o.live && !st.no[i] ? `data-vote="${i}"` : 'disabled'}><em>${i + 1}</em><span>${esc(t)}</span>${st.no[i] ? `<small>${esc(st.no[i])}</small>` : ''}
        <div class="holes">${by.map((v) => `<i style="--c:${lampOf(v.seat)}">${v.seat < 0 ? '' : esc(st.people[v.seat]?.name[0] || '')}</i>`).join('')}</div></button>`;
    })
    .join('')}</div>`;
}
const spare = () => { const n = st.people[st.me].overrides; return n === 1 ? 'This is your last one.' : `You have ${n}.`; };
// with one left, anybody can lock their own answer in for everybody
const force = () => (st.can ? `<button class="force" ${st.mine < 0 ? 'disabled' : `data-force="${st.mine}"`}>Override the vote<small>${st.mine < 0 ? 'Pick an answer first.' : `Locks in your answer. ${spare()}`}</small></button>` : '');
const bar = () => (st.limit && st.left ? `<div class="fuse"><i style="animation-duration:${st.limit}ms;animation-delay:${st.left - st.limit}ms"></i></div>` : '');
const hud = () => (st.goal ? `<div class="hud"><b>${esc(st.day)}</b><span>${esc(st.goal)}</span></div>` : '');
const controls = () => `<nav class="ctl"><button data-do="pause" title="Pause (P)">${st.paused ? 'Resume' : 'Pause'}</button><button data-do="mute" title="Mute (M)">${SND.S.muted ? 'Sound on' : 'Mute'}</button><button data-do="full" title="Fullscreen (F)">Fullscreen</button></nav>${['title', 'scene', 'choose'].includes(st.stage) || (st.stage === 'look' && !st.solo) ? way({ ...entry(), shy: st.solo || st.stage === 'scene' }) : ''}`;
// anybody can still come in, until every seat is taken
const entry = () => ({ img: qr ? `<img src="${qr}" alt="QR code to join">` : '', url, code: st.people.length < st.cap && me.code });
const paused = () =>
  st.paused ? `<section class="pause"><h2>Paused</h2><button class="ticket go" data-do="pause">Keep going</button><button class="link" data-do="lobby">Leave this story</button>${still(entry())}</section>` : '';

const SIDES = `<div class="cue" id="cue"></div><div class="sides"><button class="pad" data-pad="-1" aria-label="Left"><i></i></button><button class="pad" data-pad="1" aria-label="Right"><i></i></button></div>`;
const segs = () => `${seg('Time to choose', ['45 s', '25 s', 'No limit'], st.settings.timer)}${seg('Pace', ['Slower', 'Normal', 'Faster'], st.settings.pace)}${seg('Overrides each', ['None', '1', '2', '3'], st.settings.overrides)}`;
const TV = {
  lobby: () => `<section class="lobby"><div class="left">${logo}<p class="tag">Tiny was raised by elves. His dad is a real person, in New York, and he is on the Naughty List.<br>Everyone on the couch decides what he does next.${ends.length ? `<br>This screen has seen ${ends.length} of 24 endings.` : ''}</p>
      <div class="people">${st.people.length ? st.people.map((p, i) => `<button class="bare" data-kick="${i}" title="Remove ${esc(p.name)}">${chip(p, i)}</button>`).join('') : '<span class="hint">No phones yet. You can also play alone, right here.</span>'}</div>
      <button class="ticket go" data-do="start">${st.people.length ? `Begin with ${st.people.length}` : 'Play alone'}</button>${first() ? `<p class="hint">Or ${esc(first())} starts it, on their phone.</p>` : ''}
      ${segs()}</div>
    <div class="ticket pass">${qr ? `<img src="${qr}" alt="QR code to join">` : ''}<b>${esc(me.code)}</b><span>Scan to join</span><small>${esc(url.replace(/^https?:\/\//, ''))}</small></div></section>${controls()}`,
  title: () => `<section class="chapter"><small>${esc(st.day)}</small><h2>${esc(st.title)}</h2><p>${esc(st.where)}. ${esc(st.when)}.</p><p class="goal">${esc(st.goal)}.</p></section>${controls()}${paused()}`,
  scene: () => hud() + controls() + (st.paused ? paused() : ''),
  choose: () => `<section class="ask"><h2>${esc(st.ask)}</h2>${tickets({ live: st.solo })}
      <div class="foot">${st.solo ? '<span>Click an answer, or press its number.</span>' : `<span class="people">${st.people.map((p, i) => (st.votes.some((v) => v.seat === i) ? '' : p.online ? chip(p, i) : '')).join('') || 'All in.'}</span>${holder() ? `<span>In a tie, ${esc(holder())} decides. They wear the bell.</span>` : ''}`}</div>${bar()}</section>${hud()}${controls()}${paused()}`,
  // somebody forced an answer, and for a moment the others may do the same
  override: () => `<section class="ask done open"><h2>${esc(st.ask)}</h2>${tickets({ picked: st.picked })}
      <p class="note"><b>${esc(st.forced)}</b> Does anybody override that?</p>
      <div class="foot"><span class="people">${st.able.map((i) => chip(st.people[i], i)).join('')}</span></div>${bar()}</section>${controls()}${paused()}`,
  result: () => `<section class="ask done"><h2>${esc(st.ask)}</h2>${tickets({ picked: st.picked })}
      <p class="note">${st.forced ? `<b>${esc(st.forced)}</b> ` : ''}${st.byLantern >= 0 ? `<b>A tie. ${esc(st.people[st.byLantern]?.name)} wears the bell.</b> ` : st.silent ? '<b>Nobody spoke up, so Kevin decided.</b> ' : ''}${esc(st.note)}</p></section>${hud()}`,
  action: () => `<section class="act ${st.kind}"><h2>${esc(st.label)}</h2>${how(st.solo ? 0 : 1)}<div class="rope" ${mark(st.need)}><i id="live"></i>${goal}</div>${stakes(st.stakes)}${st.solo ? (st.kind === 'dodge' ? SIDES : `<button class="pad" data-pad>${st.kind === 'pull' ? 'Tap' : 'Hold'}</button>`) : ''}</section>`,
  actionDone: () => `<section class="act done"><h2>${esc(st.note)}</h2></section>${hud()}`,
  end: () => {
    if (st.album?.page) return pages();
    const { n, title, text } = st.ending;
    return `<section class="end"><small>${esc(st.day.toLowerCase().replace(/^d/, 'D'))}</small><h2>${esc(title)}</h2><p class="last">${esc(text)}</p>
      <dl>${st.fates.map((f) => `<div style="--c:${f.color}"><dt>${esc(f.name)}</dt><dd>${esc(f.text)}</dd></div>`).join('')}</dl>
      <div class="foot"><button class="ticket go" data-turn="1">Who were you in all this?</button><button class="link" data-do="start">Tell it again</button>${all()}<button class="link" data-do="lobby">Back to the start</button><span class="hint">Ending ${n} of ${st.total}${found.fresh === n ? ', new to you' : ''}</span></div></section>${controls()}`;
  },
};
const all = () => did([...new Set(st.log.map((x) => x.ch))].map((ch) => { const l = st.log.filter((x) => x.ch === ch); return [l[0].title || `Chapter ${ch + 1}`, l.map((x) => x.after)]; }), 'link', me.host ? '<a class="link" href="audio/credits.txt" target="_blank">Sound credits</a>' : '');
// ---------- who everybody was: the pages after the ending ----------
const WHO = { t: { was: 'You are', moment: 'The answer that gave you away', like: 'Most like', room: 'Together you are' }, pic: (who) => `cast/${who}.webp`, color: lampOf };
const pages = () => {
  const a = st.album, end = a.page === a.last;
  return `<section class="after">${a.card ? page(a.card, WHO) : room(a.all, WHO)}<div class="foot"><button class="link" data-turn="-1">Back</button>${end ? '<button class="ticket go small" data-do="start">Tell it again</button><button class="link" data-do="lobby">Back to the start</button>' : `<button class="ticket go small" data-turn="1">${a.page < a.count ? 'Next' : 'Everybody together'}</button>`}${a.last > 1 ? `<span class="hint">${a.page} of ${a.last}</span>` : ''}</div></section>${controls()}`;
};
const mine = (over) => (st.album?.card ? `<section class="after">${page(st.album.card, WHO)}</section>` : over());
const wait = (t, s = '') => `<section class="wait">${head()}<h2>${t}</h2><p>${s}</p>${missed(st.missed)}</section>`;
const head = () => `<header>${chip(st.people[st.me], st.me)}${st.lantern === st.me && st.people.length > 1 ? '<span class="lan">You wear the bell. Ties are yours.</span>' : ''}</header>`;
const allowed = () => { const n = st.settings.overrides; return n ? ` You can override the vote ${['', 'once', 'twice', 'three times'][n]} in this story.` : ''; };
// ---------- player one's phone runs the story, like the big screen ----------
const REMOTE = remote({ go: 'ticket go', link: 'link' });
const boss = () => !me.host && st.lead === st.me;
const first = () => st.people[st.lead]?.name || '';
const desk = () => `<section class="desk">${head()}<h2>You are player one.</h2><p>Start when everybody is in.${allowed()}</p>
  <button class="ticket go" data-do="start">${st.people.length ? `Begin with ${st.people.length}` : 'Play alone'}</button>
  ${st.people.length > 1 ? `<div class="guests">${st.people.map((p, i) => (i === st.me ? '' : `<button class="out chip ${p.online ? '' : 'off'}" style="--c:${lampOf(i)}" data-kick="${i}" aria-label="Remove ${esc(p.name)}"><i></i>${esc(p.name)}<b>×</b></button>`)).join('')}</div>` : ''}
  ${segs()}</section><button class="link foot" data-do="leave">Leave</button>`;
const PHONE = {
  lobby: () => boss() ? desk() : wait('You are in.', `Watch the big screen. ${esc(first()) || 'The host'} starts the story.` + allowed()) + '<button class="link foot" data-do="leave">Leave</button>',
  title: () => wait(esc(st.title), `${esc(st.where)}. ${esc(st.when)}.`),
  scene: () => `<section class="wait">${head()}<p class="eyes">Watch the big screen.</p>${missed(st.missed)}${st.people.length < st.cap ? share(me.code) : ''}${boss() ? '' : `<button class="link foot" data-do="skip" ${st.skipped ? 'disabled' : ''}>${st.skipped ? `Waiting for the others (${st.skips})` : 'Skip this line'}</button>`}</section>`,
  choose: () => `<section class="vote">${head()}<h2>${esc(st.ask)}</h2>${tickets({ live: true })}${bar()}${force()}${missed(st.missed)}</section>`,
  override: () => {
    const picked = esc(st.options[st.picked]);
    if (st.by === st.me) return wait(picked, 'You overrode it. Somebody can still override you.');
    if (!st.can) return wait(picked, esc(st.forced));
    return `<section class="vote">${head()}<h2>${esc(st.forced)}</h2><p>${picked}</p><button class="ticket mine" data-fine>Let it stand</button>
      <p class="or">Or override it. ${spare()}</p><div class="tickets">${st.options.map((t, i) => (i === st.picked || st.no[i] ? '' : `<button class="ticket" data-force="${i}"><span>${esc(t)}</span></button>`)).join('')}</div>${bar()}</section>`;
  },
  result: () => wait(esc(st.options[st.picked]), `${st.forced ? `<b>${esc(st.forced)}</b> ` : ''}${esc(st.note)}`),
  action: () => (st.mine ? `<section class="hands ${st.kind}"><h2>${esc(st.label)}</h2>${how(2)}${st.kind === 'dodge' ? SIDES : `<button class="pad" data-pad>${st.kind === 'pull' ? 'Tap!' : 'Hold here'}</button>`}<div class="rope" ${mark(st.need)}><i id="live"></i>${goal}</div></section>` : wait(esc(st.label), 'You came in just now. Next time you do this too.')),
  actionDone: () => wait(esc(st.note)),
  end: () => mine(() => wait(esc(st.ending.title), 'Now watch the big screen. Somebody there has been paying attention to you.')) + (boss() ? REMOTE.leaf(st.album, { first: 'Who were you in all this?', again: 'Tell it again', lobby: 'Back to the start' }) : '') + (st.album?.card ? '' : all()),
};
let ticker;
function clock() {
  clearTimeout(ticker);
  const f = $('.fuse');
  if (f && st.left && !st.paused) ticker = setTimeout(() => f.classList.add('low'), Math.max(0, st.left - 8000));
}

// ---------- action moments ----------
const HOW = {
  pull: ['Tap the <kbd>space bar</kbd> fast!', 'Everybody, tap your phone fast!', 'Tap fast!'],
  still: ['Hold the <kbd>space bar</kbd> down!', 'Everybody, hold your phone!', 'Hold your finger down!'],
  dodge: ['Press the arrow you see!', 'Everybody, press the arrow you see!', 'Press the arrow you see!'],
};
const how = (who) => todo(HOW[st.kind][who], st.ms);
let playing = null;
function playAction() {
  const live = $('#live');
  if (!playing || playing.seq !== st.seq) {
    playing = { seq: st.seq, kind: st.kind, ms: st.ms, t0: performance.now(), taps: 0, held: 0, down: false, cue: -1, side: 0, hits: 0, last: performance.now(), sent: 0, over: st.done };
    requestAnimationFrame(strain);
  }
  if (live && !$('[data-pad]')) fill(live.parentElement, st.live);
}
const CUES = 5, FIRST = 600;
const worth = (p) => (p.kind === 'pull' ? Math.min(1, p.taps / 27) : p.kind === 'dodge' ? p.hits / CUES : Math.min(1, p.held / (p.ms - 1500)));
// Left or right, five times: an arrow stays up until it is answered or its time is over. An answer the wrong way is a miss.
const cue = (p, cls) => { const el = $('#cue'); if (el) el.className = `cue ${p.side < 0 ? 'left' : 'right'} ${cls}`; };
function steer(p, now) {
  const each = (p.ms - FIRST - 200) / CUES, k = Math.floor((now - p.t0 - FIRST) / each);
  if (k === p.cue || k < 0) return;
  if (p.side && !p.answer && me.host && stage) stage.shake = Math.max(stage.shake, 0.6);
  p.cue = k;
  p.answer = 0;
  p.side = k < CUES ? (Math.random() < 0.5 ? -1 : 1) : 0;
  if (p.side) (void $('#cue')?.offsetWidth, cue(p, k % 2 ? 'a' : 'b'));
  else $('#cue') && ($('#cue').className = 'cue');
}
function strain(now) {
  const p = playing;
  if (!p || !$('[data-pad]')) return;
  if (p.kind === 'still' && p.down) p.held += now - p.last;
  if (p.kind === 'dodge') steer(p, now);
  p.last = now;
  const v = worth(p),
    live = $('#live');
  if (live) fill(live.parentElement, v);
  if (p.kind !== 'dodge') $('.pad')?.classList.toggle('down', p.down);
  const full = v >= st.need && !p.full;
  if (full) p.full = true;
  if ((full || now - p.sent > 260) && !p.over) ((p.sent = now), act('progress', { score: v }));
  if (!p.over && (now - p.t0 > p.ms || (p.kind === 'pull' && v >= 1) || (p.kind === 'dodge' && p.cue >= CUES))) ((p.over = true), act('act', { score: v }));
  if (!p.over) requestAnimationFrame(strain);
}
const press = (side = 0) => {
  const p = playing;
  if (!p || p.over) return;
  if (p.kind === 'dodge') {
    if (!side || !p.side || p.answer) return;
    p.answer = side;
    const ok = side === p.side;
    if (ok) p.hits++;
    cue(p, ok ? 'hit' : 'miss');
    navigator.vibrate?.(ok ? 15 : [40, 40, 40]);
    if (me.host && stage) stage.shake = Math.max(stage.shake, ok ? 0.2 : 0.7);
    return;
  }
  if (p.down) return;
  p.down = true;
  if (p.kind === 'pull') p.taps++;
  navigator.vibrate?.(p.kind === 'pull' ? 18 : 8);
  if (me.host && p.kind === 'pull' && stage) stage.shake = Math.max(stage.shake, 0.25);
};
const release = () => playing && (playing.down = false);
addEventListener('pointerdown', (e) => {
  const pad = e.target.closest('[data-pad]');
  if (pad) (e.preventDefault(), press(+pad.dataset.pad || 0));
});
for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, release);
addEventListener('contextmenu', (e) => e.target.closest('[data-pad]') && e.preventDefault());

if (hub) hub.leaving = () => me.host && st && !st.paused && act('pause'); // the story waits, in case they come back

// ---------- input ----------
const DO = {
  create: () => (hub && (hub.key = $('#key')?.value), send({ action: 'create', key: $('#key')?.value })),
  phone: () => ((front.join = true), render()),
  back: () => ((front.join = false), render()),
  start: () => act('start'),
  lobby: () => act('lobby'),
  pause: () => act('pause', { on: !st.paused }), // so that two people who press it together do not undo each other
  skip: () => act('skip'),
  leave: () => act('leave'),
  mute: () => act('mute'),
  next: () => act('next'),
  games: () => hub?.games(),
  full: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()),
};
addEventListener('click', (e) => {
  if (me.host || e.target.closest('[data-do=create]')) SND.init(base), st && me.host && perform(st);
  if (asked === 'click') ((asked = true), ($('#toast').hidden = true));
  const b = e.target.closest('button');
  if (!b || b.disabled) {
    if (me.host && st && ['scene', 'title', 'result', 'actionDone'].includes(st.stage) && !st.paused && e.target.closest('#stage,#ui,#sub')) act('next');
    return;
  }
  const d = b.dataset;
  if (d.do) DO[d.do]?.();
  if (d.turn) act('turn', { d: +d.turn });
  // a thumb still on its way to an answer does not count as an override
  if (d.force && (st.stage === 'choose' || performance.now() - since > 700)) (act('force', { o: +d.force }), navigator.vibrate?.([30, 40, 60]));
  if ('fine' in d) act('fine');
  if (d.vote) (act('vote', { o: +d.vote }), navigator.vibrate?.(12));
  if (d.set) send({ action: 'settings', settings: { [{ Pace: 'pace', 'Overrides each': 'overrides' }[d.set] || 'timer']: +d.i } });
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
  if (st.stage === 'action') {
    const side = { arrowleft: -1, a: -1, arrowright: 1, d: 1 }[k];
    if (side || k === ' ') (e.preventDefault(), e.repeat || press(side));
    return;
  }
  if (e.repeat) return;
  if (k === 'p' || k === 'escape') return DO.pause();
  if (k === 'm') return DO.mute();
  if (k === 'f') return DO.full();
  if (st.stage === 'end' && (k === 'arrowleft' || k === 'arrowright')) return act('turn', { d: k === 'arrowleft' ? -1 : 1 });
  if (k >= '1' && k <= '9' && st.solo) return act('vote', { o: k - 1 });
  if (k === ' ' || k === 'enter') {
    e.preventDefault();
    SND.init(base);
    if (st.stage === 'lobby') return;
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
