// The mixer. Every sound is a recording in audio/ (rendered by tools/audio); this decides what plays, where and how loud.
// Four buses: voices, places, music, effects. Whoever is speaking always wins: the rest steps back until they finish.
import { heart } from './heart.js';
const LEVEL = { voice: 1.45, amb: 0.34, music: 0.19, fx: 0.9 };
const DUCK = { amb: 0.5, music: 0.5 }; // while somebody speaks

// A place is its echo, its beds [file, level], and single calls [names, how many, seconds between, level, how far apart].
const PLACES = {
  sea: { room: 'out', wet: 0.08, beds: [['sea', 1], ['wind', 0.7]], calls: [['gull', 3, 24, 0.5, 0.9]] },
  jetty: { room: 'out', wet: 0.1, beds: [['wind', 1.1], ['sea', 0.45]], calls: [['groan', 5, 15, 0.6, 0.8]] },
  mess: { room: 'hall', wet: 0.24, beds: [['tubes', 0.8], ['low', 0.7], ['wind', 0.3]], calls: [['groan', 5, 13, 0.8, 0.8], ['drip', 3, 6, 0.8, 0.6]] },
  corridor: { room: 'hall', wet: 0.34, beds: [['low', 0.9], ['tubes', 0.6], ['wind', 0.25]], calls: [['groan', 5, 9, 0.9, 0.9], ['far', 3, 17, 0.8, 0.7]] },
  stove: { room: 'small', wet: 0.16, beds: [['fire', 1.1], ['wind', 0.35]], calls: [['far', 3, 8, 1, 0.5]] },
  room: { room: 'small', wet: 0.16, beds: [['wind', 0.45], ['low', 0.5]], calls: [['far', 3, 21, 0.8, 0.8], ['groan', 5, 18, 0.5, 0.8]] },
  store: { room: 'tin', wet: 0.3, beds: [['store', 1], ['low', 0.35]], calls: [['drip', 3, 5, 0.9, 0.7], ['groan', 5, 16, 0.6, 0.9]] },
  nest: { room: 'hall', wet: 0.3, beds: [['nest', 1.2], ['low', 0.8]], calls: [['heart', 3, 1.1, 1, 0]] },
  dark: { room: 'dark', wet: 0.32, beds: [['low', 1.2], ['wind', 0.2]], calls: [['heart', 3, 1.4, 0.8, 0], ['far', 3, 11, 1, 0.9]] },
};
// Who plays in each mood. Parts of one group always run in step, so players come and go without a seam.
const GROUPS = { cold: ['low', 'glass', 'strings', 'pulse', 'tune'] };
const MOODS = {
  lobby: { low: 0.8, glass: 0.8, tune: 0.9 },
  quiet: { low: 0.6, glass: 0.5 },
  choose: { low: 0.8, glass: 0.4 },
  look: { glass: 0.8, low: 0.4 },
  fear: { low: 0.9, strings: 0.8, glass: 0.3 },
  tense: { low: 1, strings: 1.1, pulse: 1.2 },
  live: { tune: 0.9, low: 0.5, glass: 0.5 },
  die: { low: 0.9, strings: 0.4 },
};
// The band leaves long silences. In here, silence is worse.
const RESTS = { quiet: 1, fear: 1 }, PLAY = 26, REST = 40;
// Milliseconds the voice waits for its sound, or (below zero) the sound waits for the voice.
const LEAD = { burst: 900, horn: 700, tin: 1500, powerdown: 900, click: 400, static: 250, crunch: 500, growl: 500, door: 350, ice: 300 };
const BIG = { burst: 4, horn: 3, powerdown: 3 };

let pulse, ac, root, master, bus, duck, meter, info, readyInfo, place, mood, chain, voice, hiss, playing = [];
const bytes = new Map(), buffers = new Map();
export const S = { muted: false };
const now = () => ac.currentTime;
const pick = (n) => 1 + Math.floor(Math.random() * n);
const to = (param, v, tc = 0.3, at = now()) => (param.cancelScheduledValues(at), param.setTargetAtTime(v, at, tc));
const gain = (v, dest) => { const g = ac.createGain(); g.gain.value = v; if (dest) g.connect(dest); return g; };
const filter = (type, f, q = 0.7, g = 0) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; };
const link = (...n) => n.reduce((a, b) => (a.connect(b), b));

export function init(base) {
  if (ac) return void ac.resume();
  ac = new (window.AudioContext || window.webkitAudioContext)();
  root = base;
  master = gain(S.muted ? 0 : 1);
  const lim = ac.createDynamicsCompressor(); // a safety net for the crash, silent the rest of the time
  Object.entries({ threshold: -5, knee: 3, ratio: 14, attack: 0.003, release: 0.18 }).forEach(([k, v]) => (lim[k].value = v));
  link(master, lim, gain(0.72), ac.destination); // browsers turn a compressor's output up by themselves; turn it back down
  (bus = {}), (duck = {});
  for (const k in LEVEL) (duck[k] = gain(1, master)), (bus[k] = gain(LEVEL[k], duck[k]));
  meter = ac.createAnalyser();
  meter.fftSize = 512;
  meter.smoothingTimeConstant = 0.3;
  bus.voice.connect(meter);
  // Three ways to be heard: in the room, on a tape, inside somebody's head.
  const glue = () => { const c = ac.createDynamicsCompressor(); Object.entries({ threshold: -26, knee: 12, ratio: 2.6, attack: 0.008, release: 0.16 }).forEach(([k, v]) => (c[k].value = v)); return c; };
  chain = { send: gain(0), pan: ac.createStereoPanner?.() || gain(1) };
  chain.pan.connect(bus.voice);
  chain.pan.connect(chain.send);
  chain.room = filter('highpass', 85);
  link(chain.room, filter('peaking', 280, 0.9, -2), filter('peaking', 3400, 0.8, 2.5), glue(), gain(0.34), chain.pan);
  chain.radio = filter('highpass', 480);
  const crush = ac.createWaveShaper();
  crush.curve = Float32Array.from({ length: 513 }, (_, i) => Math.tanh(((i - 256) / 256) * 3.2) * 0.62);
  link(chain.radio, filter('peaking', 1500, 0.9, 7), crush, filter('lowpass', 2900, 0.9), gain(0.28, bus.voice));
  chain.thought = filter('lowshelf', 220, 0.7, 2.5);
  link(chain.thought, filter('lowpass', 6500), glue(), gain(0.31, bus.voice));
  readyInfo = fetch(root + 'audio/audio.json').then((r) => r.json()).then((j) => ((info = j), fetchAll())).catch(() => (info ||= { files: {}, loops: { cold: 48 }, voices: {} }));
  pulse = heart(ac, bus.fx);
  setInterval(tick, 250);
}
// while they choose: st is the question, or nothing
export const beat = (st) => (st ? pulse?.start(st.left, st.limit) : pulse?.stop());
export const ready = () => !!ac && ac.state === 'running';
let held = false;
const volume = (tc) => to(master.gain, S.muted ? 0 : held ? 0.35 : 1, tc); // paused: still there, further off
export function mute() {
  S.muted = !S.muted;
  if (ac) volume(0.05);
  return S.muted;
}
export function hold(on) {
  if (!ac || held === !!on) return;
  held = !!on;
  volume(0.3);
}

// ---------- files ----------
const grab = (path) => {
  if (!bytes.has(path)) bytes.set(path, fetch(root + path).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).catch(() => (bytes.delete(path), null)));
  return bytes.get(path);
};
// Decoded sound is big, so only the most recent is kept; the small files behind it stay in memory.
function sound(path) {
  let b = buffers.get(path);
  if (b) buffers.delete(path);
  else b = grab(path).then((d) => d && ac.decodeAudioData(d.slice(0))).catch(() => null);
  buffers.set(path, b);
  if (buffers.size > 46) buffers.delete(buffers.keys().next().value);
  return b;
}
const file = (name) => sound(`audio/${name}.mp3`);
async function fetchAll() {
  const order = { sting: 0, room: 1, fx: 2, call: 3, bed: 4, score: 5 };
  for (const n of Object.keys(info.files).sort((a, b) => order[info.files[a].kind] - order[info.files[b].kind])) await grab(`audio/${n}.mp3`);
}
function start(buffer, dest, at = now(), o = {}) {
  const s = ac.createBufferSource(), g = gain(o.gain ?? 1);
  s.buffer = buffer;
  if (o.rate) s.playbackRate.value = o.rate;
  s.connect(g);
  if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); link(g, p, dest); } else g.connect(dest);
  s.start(Math.max(at, now()), o.offset || 0);
  s.onended = () => g.disconnect();
  return { s, g };
}

// ---------- voices ----------
export const preload = (base, clip) => ac && clip && sound(`voice/${clip}.mp3`);
let want = null;
export async function say(base, clip, o = {}) {
  if (!ac) return;
  hush();
  const id = (want = {}), asked = now();
  const [b] = await Promise.all([sound(`voice/${clip}.mp3`), readyInfo && Promise.race([readyInfo, 0])]);
  if (!b || want !== id) return;
  const at = Math.max(now(), asked + Math.max(0, LEAD[o.after] || 0) / 1000);
  if (chain.pan.pan) chain.pan.pan.setValueAtTime(Math.max(-0.38, Math.min(0.38, (o.x || 0) * 0.2)), now());
  const kind = o.radio ? 'radio' : o.thought ? 'thought' : 'room';
  const v = (voice = start(b, chain[kind], at, { gain: 10 ** ((info?.voices?.[clip] || 0) / 20) }));
  if (kind === 'radio') {
    file('bed_tape').then((h) => { if (h && voice === v) hiss = start(h, bus.fx, at, { gain: 0.8, offset: Math.random() * 8 }); });
  }
  to(duck.amb.gain, DUCK.amb * (kind === 'thought' ? 0.6 : 1), 0.12, at);
  to(duck.music.gain, DUCK.music, 0.15, at);
  v.s.onended = () => {
    v.g.disconnect();
    if (voice !== v) return;
    voice = null;
    if (kind === 'radio') hush();
    release();
  };
}
const release = () => { for (const k in DUCK) to(duck[k].gain, 1, 0.55, now() + 0.25); };
export function hush() {
  want = null;
  if (!ac) return;
  for (const x of [voice, hiss]) if (x) { to(x.g.gain, 0, 0.012); try { x.s.stop(now() + 0.07); } catch {} }
  if (voice) (voice = null), release();
  hiss = null;
}
const wave = new Uint8Array(512);
export function level() {
  if (!meter || !voice) return 0;
  meter.getByteTimeDomainData(wave);
  let s = 0;
  for (const v of wave) s += (v - 128) ** 2;
  return Math.min(1, Math.sqrt(s / wave.length) / 26);
}

// ---------- places ----------
const SECS = 44, SEAM = 3; // a bed fades over its last seconds while its next copy fades in
export function ambience(name) {
  if (!ac || (name || null) === (place?.name ?? null)) return;
  const old = place;
  place = null;
  if (old) {
    to(old.g.gain, 0, name ? 0.7 : 0.12);
    old.over = true;
    setTimeout(() => (old.live.forEach((x) => { try { x.s.stop(); } catch {} }), old.g.disconnect(), old.echo.disconnect()), 5000);
  }
  if (!name) return void to(chain.send.gain, 0, 0.2);
  const P = PLACES[name], p = (place = { name, P, g: gain(0, bus.amb), beds: [], calls: [], live: new Set(), late: 0 });
  p.echo = gain(1, bus.voice);
  file('room_' + P.room).then((ir) => {
    if (!ir || p.over) return;
    const c = ac.createConvolver();
    c.buffer = ir;
    link(chain.send, c, p.echo);
    p.off = () => chain.send.disconnect(c);
    to(chain.send.gain, P.wet, 0.2);
  });
  if (old?.off) old.off();
  to(p.g.gain, 1, 0.9);
  for (const [bed, v] of P.beds) p.beds.push({ file: 'bed_' + bed, g: gain(v, p.g), next: 0, v });
  for (const [set, n, every, v, wide] of P.calls) p.calls.push({ set, n, every, v, wide, next: now() + every * (0.25 + Math.random() * 0.6), last: 0 });
}
const keep = (p, x) => { p.live.add(x); const done = x.s.onended; x.s.onended = () => (done(), p.live.delete(x)); };
function tickPlace(p) {
  const t = now();
  for (const b of p.beds) {
    if (b.wait || t < b.next - 1) continue;
    b.wait = true;
    file(b.file).then((buf) => {
      b.wait = false;
      if (!buf || p.over) return void (b.next = now() + 3);
      const first = !b.next, at = Math.max(now(), b.next), skip = first ? SEAM + Math.random() * 15 : 0; // come in anywhere, at full level
      keep(p, start(buf, b.g, at, { offset: skip }));
      b.next = at + SECS - skip - SEAM;
    });
  }
  for (const c of p.calls) {
    if (t < c.next) continue;
    c.next = t + c.every * (0.45 + Math.random() * 1.1);
    if (c.set === 'heart' && pulse.on) continue; // one heart at a time
    if (voice && Math.random() < 0.5) continue; // the forest leaves gaps for people, mostly
    let k = pick(c.n);
    if (k === c.last) k = 1 + (k % c.n);
    c.last = k;
    file(c.set + k).then((b) => b && !p.over && keep(p, start(b, p.g, now(), { gain: c.v * (0.45 + Math.random() * 0.55), pan: (Math.random() * 2 - 1) * c.wide, rate: 0.93 + Math.random() * 0.14 })));
  }
}

// ---------- effects ----------
let rung = 0;
export function sfx(name) {
  if (!ac || !name) return;
  if (name === 'vote') name = 'vote' + (1 + (rung++ % 4));
  if (name === 'choose') rung = 0;
  const at = now() + Math.max(0, -(LEAD[name] || 0)) / 1000;
  if (BIG[name]) (to(bus.music.gain, LEVEL.music * 0.4, 0.1, at), bus.music.gain.setTargetAtTime(LEVEL.music, at + BIG[name], 0.8));
  file(name).then((b) => {
    if (!b) return;
    const x = { ...start(b, bus.fx, at), name };
    playing.push(x);
    x.s.addEventListener('ended', () => (playing = playing.filter((y) => y !== x)));
  });
}

// ---------- score ----------
const bands = Object.fromEntries(Object.entries(GROUPS).map(([k, parts]) => [k, { k, parts, on: false, next: 0, live: [], g: {} }]));
let breath = 0;
export function score(name) {
  if (name === mood) return;
  if (!RESTS[name] || !RESTS[mood]) breath = ac ? now() : 0; // moving between quiet moods does not wake the band
  mood = name;
  if (ac) blend();
}
const resting = () => RESTS[mood] && (now() - breath) % (PLAY + REST) > PLAY;
function blend() {
  const mix = (mood && !resting() && MOODS[mood]) || {};
  for (const b of Object.values(bands)) {
    const on = b.parts.some((p) => mix[p]);
    if (on && !b.on && !b.live.length) b.next = 0;
    if (on) b.quiet = 0;
    else if (b.on) b.quiet = now();
    b.on = on;
    for (const p of b.parts) {
      const g = (b.g[p] ||= gain(0, bus.music)), v = mix[p] || 0;
      if (g.want !== v) to(g.gain, v, v ? 0.5 : mood ? 1.1 : 0.35), (g.want = v);
    }
  }
}
async function band(b) {
  if (!b.on) {
    // silent long enough: put the instruments down, so the next entrance is from the top
    if (b.live.length && now() - b.quiet > 5) (b.live.forEach((x) => { try { x.s.stop(); } catch {} }), (b.live = []), (b.next = 0));
    return;
  }
  if (b.busy || (b.next && now() < b.next - 1.5)) return;
  b.busy = true;
  const bufs = await Promise.all(b.parts.map((p) => file('score_' + p)));
  b.busy = false;
  if (!b.on) return;
  const at = Math.max(b.next, now() + 0.08);
  for (const [i, buf] of bufs.entries()) if (buf) {
    const x = start(buf, b.g[b.parts[i]], at), done = x.s.onended;
    b.live.push(x);
    x.s.onended = () => (done(), (b.live = b.live.filter((y) => y !== x)));
  }
  b.next = at + info.loops[b.k];
}
function tick() {
  if (ac.state !== 'running' || !info) return;
  if (place) tickPlace(place);
  blend();
  Object.values(bands).forEach(band);
}
