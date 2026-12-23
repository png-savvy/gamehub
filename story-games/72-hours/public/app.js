// The page. On the TV it runs the press room, the sound and the votes; on a phone it is a small controller.
import * as SND from './sound.js';

const base = location.pathname.replace(/[^/]*$/, '');
const $ = (s, el = document) => el.querySelector(s);
const ui = $('#ui'),
  sub = $('#sub');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LAMPS = ['#ffb648', '#6fc7ff', '#ff8078', '#86dc8f', '#d79bff', '#ffe36e', '#5fe0cf', '#ff9fd0', '#b9d15a', '#9fb0ff', '#ffa26b', '#e4e8f2'];
const KEY = '72-hours:session';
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

// ---------- the theatre (TV only) ----------
const COVERS = ['sky', 'crown', 'forest', 'dark', 'river', 'village'].map((set) => ({ set, env: {}, on: {}, cam: 'wide' })); // one per chapter title
const NEEDS = [['strip', 'detail', 'cabin', 'crown'], ['crown', 'forest', 'creek'], ['creek', 'high', 'road', 'forest'], ['dark', 'landing', 'river'], ['river', 'landing', 'under', 'village'], ['village', 'tower']];
// paint a chapter's sets ahead of time, one at a time, so no scene change has to wait
let painting = Promise.resolve();
const prepare = (ch) => NEEDS[Math.max(0, ch)].forEach((set) => (painting = painting.then(() => new Promise((r) => setTimeout(() => (stage.build(set), r()), 500)))));
async function raise() {
  if (stage || raise.busy) return;
  raise.busy = true;
  await Promise.all(['40px "Alfa Slab One"', '20px Cabin', '600 20px Cabin'].map((f) => document.fonts.load(f))).catch(() => {});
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
  prepare(st?.ch ?? 0);
}
function curtain() {
  if (!stage || !st) return;
  const cover = ['lobby', 'title'].includes(st.stage);
  const asking = ['choose', 'result'].includes(st.stage),
    on = Object.keys(st.scene?.on || {});
  stage.show(cover ? COVERS[st.stage === 'lobby' ? 0 : Math.max(0, st.ch)] : asking && !st.scene.cam.startsWith('detail') ? { ...st.scene, cam: on.length === 2 ? 'two:' + on : 'wide' } : st.scene);
  stage.raised = asking;
  stage.dim = asking || st.stage === 'end' ? 1 : 0;
  stage.hot = st.stage === 'action' ? 1 : 0;
  stage.talk.who = st.stage === 'scene' && !st.paused ? st.line.who : null;
}
// The band follows the place, unless the scene itself says otherwise.
const MOOD = { strip: 'warm', sky: 'tense', cabin: 'calm', crown: 'sad', forest: 'calm', creek: 'calm', high: 'calm', road: 'dread', dark: 'sad', landing: 'dread', river: 'calm', under: 'tense', village: 'sad', tower: 'sad' };
const HEAT = { campfire: 'warm', night_quiet: 'dread', night_chase: 'tense', fire_big: 'tense', rapids: 'tense', underwater: 'tense', boat_chase: 'tense', flooded_trees: 'dread', river_calm: 'warm', village_day: 'warm' };
const mood = ({ scene: { env: e, cam, set, amb }, line }) =>
  e.storm || line.fx === 'plane_crash' ? 'tense' : e.mine || e.truck || e.trucks || line.fx === 'growl' ? 'dread' : /memory|mother|letter|photos/.test(cam) || e.dusk ? 'sad' : HEAT[amb] || MOOD[set];
const JOLT = ['thunder', 'fall_crash', 'plane_crash', 'creak_big', 'metal', 'explosion', 'crash_wood', 'shot', 'shots', 'wave'];
let clip = null;
function perform(was) {
  curtain();
  if (!was && !SND.ready() && st.stage !== 'lobby') toast('Click anywhere to turn the sound back on.');
  const s = st,
    now = s.stage,
    fresh = !was || was.stage !== now || was.seq !== s.seq;
  const falling = s.scene?.amb === 'storm' && now === 'actionDone'; // the trees, then nothing
  SND.ambience(falling ? null : now === 'lobby' ? 'airstrip' : now === 'title' ? ['airstrip', 'after', 'jungle_day', 'night_rain', 'river_flood', 'village_evening'][Math.max(0, s.ch)] : s.scene?.amb);
  SND.hold(s.paused);
  if (now === 'scene') {
    if (s.paused) (SND.hush(), (clip = null));
    else if (s.line.clip !== clip) {
      clip = s.line.clip;
      const x = s.scene.on?.[s.line.who]?.x || 0;
      SND.say(base, clip, { radio: s.line.radio, thought: s.line.thought, x: s.scene.cam.startsWith('cu') ? x / 3 : x, after: fresh && s.line.fx });
      if (fresh) SND.sfx(s.line.fx);
      if (JOLT.includes(s.line.fx) && stage) stage.shake = 1;
      SND.preload(base, s.next);
    }
    SND.score(mood(s));
  } else {
    if (clip) SND.hush();
    clip = null;
    SND.score({ lobby: 'lobby', title: null, choose: 'choose', result: 'choose', action: 'tense', actionDone: falling ? null : 'calm', end: 'end' }[now]);
  }
  if (fresh && (!was || was.stage !== now)) {
    if (now === 'title') prepare(s.ch);
    SND.sfx({ choose: 'choose', result: 'punch', action: s.scene?.amb === 'storm' ? 'dive' : 'action', title: s.ch > 0 ? 'title_after' : 'title', actionDone: falling ? (s.ok ? 'crash_soft' : 'crash_hard') : s.ok ? 'ok' : 'fail' }[now]);
    if ((now === 'action' || falling) && stage) stage.shake = falling ? 1 : 0.7;
  }
  if (now === 'choose' && was?.stage === 'choose' && was.votes.length < s.votes.length) SND.sfx('vote');
}

// ---------- screens ----------
const lampOf = (seat) => (seat < 0 ? '#ffb648' : LAMPS[seat % LAMPS.length]);
const chip = (p, i, extra = '') => `<span class="chip ${p.online ? '' : 'off'}" style="--c:${lampOf(i)}"><i></i>${esc(p.name)}${extra}</span>`;
const holder = () => (st.lantern >= 0 && st.people.length > 1 ? st.people[st.lantern].name : '');
let painted = '';
function render() {
  if (!st) {
    sub.innerHTML = '';
    return paint('front', front());
  }
  document.body.dataset.stage = st.stage;
  document.body.classList.toggle('paused', st.paused);
  const f = (me.host ? TV : PHONE)[st.stage];
  paint(`${st.stage}:${['action', 'choose'].includes(st.stage) ? st.seq : ''}`, f ? f() : '');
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
  painted = id;
  ui.innerHTML = html;
}
function subtitles() {
  const html = me.host && st.stage === 'scene' ? `<div class="${st.line.radio ? 'radio' : st.line.thought ? 'thought' : ''}" style="--c:${st.line.color}"><b>${esc(st.line.name)}${st.line.role ? `<small>${esc(st.line.role)}</small>` : st.line.thought ? '<small>thinking</small>' : ''}</b><p>${esc(st.line.text)}</p></div>` : '';
  if (sub.dataset.html !== html) ((sub.dataset.html = html), (sub.innerHTML = html));
}
// Which of the endings this TV has seen.
const BOOK = '72-hours:endings';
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
const logo = `<h1 class="logo">72<small>Hours</small></h1>`;
function front() {
  if (invited || front.join)
    return `<section class="card join">${logo}<form data-form="join"><label>Your name<input name="name" maxlength="12" autocomplete="off" required placeholder="First name"></label>
      <label ${invited ? 'hidden' : ''}>Code on the TV<input name="code" maxlength="5" autocomplete="off" autocapitalize="characters" required value="${esc(invited)}" placeholder="ABCDE"></label>
      <button class="ticket go">Join the crew</button></form>${invited ? '' : '<button class="link" data-do="back">This is the TV</button>'}</section>`;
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
const bar = () => (st.limit && st.left ? `<div class="fuse"><i style="animation-duration:${st.limit}ms;animation-delay:${st.left - st.limit}ms"></i></div>` : '');
const hud = (less) => (st.goal ? `<div class="hud ${less ? 'less' : ''}"><b>${st.hours}h</b><span>${esc(st.goal)}<small>${st.hours} hours until the vaccine spoils</small></span></div>` : '');
const cost = (h) => (h ? ` <b class="${h < 0 ? 'red' : ''}">${h > 0 ? '+' : '−'}${Math.abs(h)} hours</b>` : '');
const controls = () => `<nav class="ctl"><button data-do="pause" title="Pause (P)">${st.paused ? 'Resume' : 'Pause'}</button><button data-do="mute" title="Mute (M)">${SND.S.muted ? 'Sound on' : 'Mute'}</button><button data-do="full" title="Fullscreen (F)">Fullscreen</button></nav>`;
const paused = () =>
  st.paused ? `<section class="pause"><h2>Paused</h2><button class="ticket go" data-do="pause">Keep going</button><button class="link" data-do="lobby">Leave this story</button></section>` : '';

const SIDES = `<div class="cue" id="cue"></div><div class="sides"><button class="pad" data-pad="-1" aria-label="Left"><i></i></button><button class="pad" data-pad="1" aria-label="Right"><i></i></button></div>`;
const TV = {
  lobby: () => `<section class="lobby"><div class="left">${logo}<p class="tag">One old plane. One box of vaccine that has to stay cold.<br>Everyone on the couch decides what happens to them.${ends.length ? `<br>This screen has seen ${ends.length} of 30 endings.` : ''}</p>
      <div class="people">${st.people.length ? st.people.map((p, i) => `<button class="bare" data-kick="${i}" title="Remove ${esc(p.name)}">${chip(p, i)}</button>`).join('') : '<span class="hint">No phones yet. You can also play alone, right here.</span>'}</div>
      <button class="ticket go" data-do="start">${st.people.length ? `Take off with ${st.people.length}` : 'Fly alone'}</button>
      ${seg('Time to choose', ['45 s', '25 s', 'No limit'], st.settings.timer)}${seg('Pace', ['Slower', 'Normal', 'Faster'], st.settings.pace)}</div>
    <div class="ticket pass">${qr ? `<img src="${qr}" alt="QR code to join">` : ''}<b>${esc(me.code)}</b><span>Scan to join</span><small>${esc(url.replace(/^https?:\/\//, ''))}</small></div></section>${controls()}`,
  title: () => `<section class="chapter"><small>Chapter ${st.ch + 1}</small><h2>${esc(st.title)}</h2><p>${esc(st.where)}. ${esc(st.when)}.</p><p class="goal">${esc(st.goal)}. ${st.hours} hours until it spoils.</p></section>${controls()}${paused()}`,
  scene: () => hud() + controls() + (st.paused ? paused() : ''),
  choose: () => `<section class="ask"><h2>${esc(st.ask)}</h2>${tickets({ live: st.solo })}
      <div class="foot">${st.solo ? '<span>Click an answer, or press its number.</span>' : `<span class="people">${st.people.map((p, i) => (st.votes.some((v) => v.seat === i) ? '' : p.online ? chip(p, i) : '')).join('') || 'All in.'}</span>${holder() ? `<span>In a tie, ${esc(holder())} decides. They hold the compass.</span>` : ''}`}</div>${bar()}</section>${hud()}${controls()}${paused()}`,
  result: () => `<section class="ask done"><h2>${esc(st.ask)}</h2>${tickets({ picked: st.picked })}
      <p class="note">${st.byLantern >= 0 ? `<b>A tie. ${esc(st.people[st.byLantern]?.name)} holds the compass.</b> ` : st.silent ? '<b>Nobody spoke up, so the jungle decided.</b> ' : ''}${esc(st.note)}${cost(st.hoursBy)}</p></section>${hud(st.hoursBy < 0)}`,
  action: () => `<section class="act ${st.kind}"><h2>${esc(st.label)}</h2><div class="rope"><i id="live"></i></div><p>${st.solo ? { pull: 'Tap the space bar, fast', still: 'Hold the space bar, and do not let go', dodge: 'Press the arrow key it shows you' }[st.kind] : 'On your phones'}</p>${st.solo ? (st.kind === 'dodge' ? SIDES : `<button class="pad" data-pad>${st.kind === 'pull' ? 'Tap' : 'Hold'}</button>`) : ''}</section>`,
  actionDone: () => `<section class="act done"><h2>${esc(st.note)}</h2></section>${hud(st.lost < 0)}`,
  end: () => {
    const { n, title, kicker, text } = st.ending;
    const part = (ch) => { const l = st.log.filter((x) => x.ch === ch); return l.length ? `<h3>Chapter ${ch + 1}</h3><ul>${l.map((x) => `<li>${esc(x.after)}</li>`).join('')}</ul>` : ''; };
    return `<section class="end"><div class="fin"><small>${esc(kicker)}</small><h2>${esc(title)}</h2><p class="last">${esc(text)}</p>
      <dl>${st.fates.map((f) => `<div style="--c:${f.color}"><dt>${esc(f.name)}</dt><dd>${esc(f.text)}</dd></div>`).join('')}</dl>
      ${st.agree.length > 1 ? `<p class="people">${st.agree.map((p, i) => chip({ name: p.name, online: true }, i, ` <small>got their way ${p.agree}%</small>`)).join('')}</p>` : ''}
      <p class="count">Ending ${n} of ${st.total}${found.fresh === n ? ', and it is new to you' : ''}. This screen has seen ${ends.length}.</p>
      <div class="foot"><button class="ticket go" data-do="start">Fly it again</button><button class="link" data-do="lobby">Back to the start</button><a class="link" href="audio/credits.txt" target="_blank">Sound credits</a></div></div>
      <aside class="ticket"><h3>What you did</h3>${[0, 1, 2, 3, 4, 5].map(part).join('')}</aside></section>${controls()}`;
  },
};
const wait = (t, s = '') => `<section class="wait">${head()}<h2>${t}</h2><p>${s}</p></section>`;
const head = () => `<header>${chip(st.people[st.me], st.me)}${st.lantern === st.me && st.people.length > 1 ? '<span class="lan">You hold the compass. Ties are yours.</span>' : ''}</header>`;
const PHONE = {
  lobby: () => wait('You are in.', 'Watch the big screen. The game starts there.') + '<button class="link foot" data-do="leave">Leave</button>',
  title: () => wait(`Chapter ${st.ch + 1}`, esc(st.title)),
  scene: () => `<section class="wait">${head()}<p class="eyes">Watch the big screen.</p><button class="link foot" data-do="skip" ${st.skipped ? 'disabled' : ''}>${st.skipped ? `Waiting for the others (${st.skips})` : 'Skip this line'}</button></section>`,
  choose: () => `<section class="vote">${head()}<h2>${esc(st.ask)}</h2>${tickets({ live: true })}${bar()}</section>`,
  result: () => wait(esc(st.options[st.picked]), esc(st.note)),
  action: () => (st.mine ? `<section class="hands ${st.kind}"><h2>${esc(st.label)}</h2>${st.kind === 'dodge' ? SIDES : `<button class="pad" data-pad>${st.kind === 'pull' ? 'Tap!' : 'Hold here'}</button>`}<div class="rope"><i id="live"></i></div></section>` : wait(esc(st.label))),
  actionDone: () => wait(esc(st.note)),
  end: () => wait(esc(st.ending.title), 'Thank you for flying with Rosa.'),
};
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
    playing = { seq: st.seq, kind: st.kind, ms: st.ms, t0: performance.now(), taps: 0, held: 0, down: false, cue: -1, side: 0, hits: 0, last: performance.now(), sent: 0, over: st.done };
    requestAnimationFrame(strain);
  }
  if (live && !$('[data-pad]')) live.style.width = `${st.live * 100}%`;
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
  if (live) live.style.width = `${v * 100}%`;
  if (p.kind !== 'dodge') $('.pad')?.classList.toggle('down', p.down);
  if (now - p.sent > 260 && !p.over) ((p.sent = now), act('progress', { score: v }));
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

// ---------- input ----------
const DO = {
  create: () => send({ action: 'create', key: $('#key')?.value }),
  phone: () => ((front.join = true), render()),
  back: () => ((front.join = false), render()),
  start: () => act('start'),
  lobby: () => act('lobby'),
  pause: () => act('pause'),
  skip: () => act('skip'),
  leave: () => act('leave'),
  mute: () => (SND.mute(), render()),
  full: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()),
};
addEventListener('click', (e) => {
  if (me.host || e.target.closest('[data-do=create]')) SND.init(base), st && me.host && perform(st);
  const b = e.target.closest('button');
  if (!b || b.disabled) {
    if (me.host && st && ['scene', 'title', 'result', 'actionDone'].includes(st.stage) && !st.paused && e.target.closest('#stage,#ui,#sub')) act('next');
    return;
  }
  const d = b.dataset;
  if (d.do) DO[d.do]?.();
  if (d.vote) (act('vote', { o: +d.vote }), navigator.vibrate?.(12));
  if (d.set) send({ action: 'settings', settings: { [d.set === 'Pace' ? 'pace' : 'timer']: +d.i } });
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
