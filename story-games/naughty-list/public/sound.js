// The mixer. Every sound is a recording in audio/ (rendered by tools/audio); this decides what plays, where and how loud.
// Four buses: voices, places, music, effects. Whoever is speaking always wins: the rest steps back until they finish.
import { heart } from './heart.js';
const LEVEL = { voice: 1.45, amb: 0.34, music: 0.19, fx: 0.9 };
const DUCK = { amb: 0.5, music: 0.5 }; // while somebody speaks

// A place is its echo, its beds [file, level], and single calls [names, how many, seconds between, level, how far apart].
const PLACES = {
  office: { room: 'wood', wet: 0.24, beds: [['fire', 0.7], ['clock', 0.7]], calls: [['creak', 3, 17, 0.7, 0.6], ['hammer', 4, 13, 0.35, 0.8]] },
  study: { room: 'wood', wet: 0.24, beds: [['fire', 1], ['clock', 0.6]], calls: [['creak', 3, 19, 0.6, 0.6]] },
  workshop: { room: 'wood', wet: 0.24, beds: [['fire', 0.4]], calls: [['hammer', 4, 2.6, 0.9, 0.9], ['sleigh', 3, 21, 0.6, 0.8]] },
  'workshop+cold': { room: 'steel', wet: 0.3, beds: [['belt', 0.8], ['hum', 1]], calls: [] },
  pole: { room: 'open', wet: 0.08, beds: [['wind', 0.7]], calls: [['sleigh', 3, 15, 0.9, 0.9], ['hammer', 4, 12, 0.3, 0.7]] },
  sky: { room: 'open', wet: 0.06, beds: [['gale', 0.7]], calls: [['sleigh', 3, 3.4, 1.3, 0.4]] },
  roof: { room: 'open', wet: 0.08, beds: [['city', 0.7], ['wind', 0.6]], calls: [['horn', 3, 14, 0.8, 0.9], ['siren_far', 1, 47, 0.8, 0.6]] },
  kitchen: { room: 'wood', wet: 0.2, beds: [['clock', 1], ['city', 0.2]], calls: [['cup', 3, 17, 0.6, 0.7], ['horn', 3, 34, 0.25, 0.8]] },
  'kitchen+fire': { room: 'wood', wet: 0.2, beds: [['fire', 1.1], ['clock', 0.6]], calls: [] },
  bedroom: { room: 'wood', wet: 0.14, beds: [['city', 0.25], ['clock', 0.5]], calls: [['creak', 3, 21, 0.6, 0.6], ['horn', 3, 37, 0.25, 0.8]] },
  hall: { room: 'wood', wet: 0.3, beds: [['clock', 0.9]], calls: [['creak', 3, 11, 0.8, 0.7], ['cup', 3, 21, 0.4, 0.7]] },
  street: { room: 'open', wet: 0.1, beds: [['city', 1], ['wind', 0.3]], calls: [['horn', 3, 10, 1, 0.9]] },
  'street+night': { room: 'open', wet: 0.1, beds: [['city', 0.6], ['wind', 0.5]], calls: [['horn', 3, 19, 0.7, 0.9], ['siren_far', 1, 52, 0.8, 0.7]] },
  square: { room: 'open', wet: 0.12, beds: [['crowd', 0.8], ['city', 0.7]], calls: [['horn', 3, 9, 1, 0.9]] },
  'square+night': { room: 'open', wet: 0.12, beds: [['crowd', 0.8], ['city', 0.6]], calls: [['horn', 3, 13, 0.8, 0.9]] },
  store: { room: 'hall', wet: 0.14, beds: [['mall', 1]], calls: [['sleigh', 3, 19, 0.6, 0.8]] },
  'store+night': { room: 'hall', wet: 0.3, beds: [['hum', 1]], calls: [['creak', 3, 23, 0.5, 0.8]] },
  tower: { room: 'hall', wet: 0.12, beds: [['hum', 0.9], ['city', 0.2]], calls: [['phone', 2, 12, 0.9, 0.9]] },
  vault: { room: 'steel', wet: 0.34, beds: [['hum', 1.1]], calls: [] },
  cell: { room: 'steel', wet: 0.3, beds: [['hum', 1]], calls: [['phone', 2, 19, 0.6, 0.8], ['creak', 3, 23, 0.4, 0.7]] },
  crate: { room: 'small', wet: 0.3, beds: [['engine', 0.8]], calls: [['creak', 3, 4, 1.3, 0.6]] },
  copter: { room: 'small', wet: 0.16, beds: [['rotor', 0.9]], calls: [] },
  cab: { room: 'small', wet: 0.18, beds: [['engine', 0.8], ['city', 0.4]], calls: [['horn', 3, 8, 1, 0.9]] },
  van: { room: 'small', wet: 0.18, beds: [['engine', 1]], calls: [] },
  diner: { room: 'hall', wet: 0.1, beds: [['diner', 0.8]], calls: [['cup', 3, 9, 0.8, 0.8]] },
  parlor: { room: 'wood', wet: 0.24, beds: [['clock', 1], ['hum', 0.6]], calls: [['creak', 3, 12, 0.8, 0.6]] },
  pier: { room: 'open', wet: 0.08, beds: [['lap', 1], ['city', 0.4], ['wind', 0.4]], calls: [['creak', 3, 9, 0.8, 0.6], ['horn', 3, 23, 0.5, 0.9]] },
  ice: { room: 'open', wet: 0.05, beds: [['gale', 0.8]], calls: [] },
  tent: { room: 'small', wet: 0.12, beds: [['wind', 1.1]], calls: [] },
  field: { room: 'open', wet: 0.06, beds: [['wind', 1]], calls: [['sleigh', 3, 17, 0.5, 0.8]] },
  border: { room: 'open', wet: 0.08, beds: [['wind', 0.8]], calls: [] },
};
// Who plays in each mood. Parts of one carol always run in step, so players come and go without a seam.
const GROUPS = { deck: ['piano', 'pizz', 'glock', 'sleigh', 'warmth'], night: ['keys', 'strings', 'cello', 'chime', 'clock'], bells: ['ring', 'low', 'drive'] };
const MOODS = {
  lobby: { piano: 0.9, pizz: 0.8, glock: 0.8, sleigh: 0.7, warmth: 0.8 },
  bright: { piano: 0.8, pizz: 0.9, glock: 0.6 },
  fly: { pizz: 0.8, glock: 0.7, sleigh: 0.9, warmth: 1 },
  warm: { keys: 0.9, strings: 0.5 },
  calm: { keys: 0.8, chime: 0.4 },
  sad: { strings: 0.8, cello: 1, keys: 0.35 },
  choose: { clock: 1.1, strings: 0.45 },
  busy: { ring: 0.9, low: 0.35 },
  dread: { low: 1, ring: 0.3 },
  tense: { ring: 0.9, low: 0.9, drive: 1.1 },
  end: { strings: 0.8, cello: 0.7, keys: 0.8, chime: 0.5 },
};
// Under a conversation the band plays a carol about once, then leaves the place to speak for itself for a while.
const RESTS = { bright: 1, fly: 1, busy: 1, warm: 1, calm: 1, sad: 1, dread: 1 }, PLAY = 36, REST = 34;
// Milliseconds the voice waits for its sound, or (below zero) the sound waits for the voice.
const LEAD = { door: 500, vault: 900, crash: 700, glass: 400, splash: 300, land: 350, soot: 500, doorbell: 500, radio: 170, brake: 500, punch2: 500, snort: 250, horn: 500, truck: 300 };
const BIG = { crash: 3, vault: 2.4, glass: 1.6, copter: 3, siren: 3, horn: 3, cheer: 3, brake: 1.6, land: 1.6 };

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
  const lim = ac.createDynamicsCompressor(); // a safety net for the crashes, silent the rest of the time
  Object.entries({ threshold: -5, knee: 3, ratio: 14, attack: 0.003, release: 0.18 }).forEach(([k, v]) => (lim[k].value = v));
  link(master, lim, gain(0.72), ac.destination); // browsers turn a compressor's output up by themselves; turn it back down
  (bus = {}), (duck = {});
  for (const k in LEVEL) (duck[k] = gain(1, master)), (bus[k] = gain(LEVEL[k], duck[k]));
  meter = ac.createAnalyser();
  meter.fftSize = 512;
  meter.smoothingTimeConstant = 0.3;
  bus.voice.connect(meter);
  // Two ways to be heard: in the room, or over a radio.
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
  readyInfo = fetch(root + 'audio/audio.json').then((r) => r.json()).then((j) => ((info = j), fetchAll())).catch(() => (info ||= { files: {}, loops: { deck: 26.24, night: 33.12, bells: 27.36 }, voices: {} }));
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
  const kind = o.radio ? 'radio' : 'room';
  const v = (voice = start(b, chain[kind], at, { gain: 10 ** ((info?.voices?.[clip] || 0) / 20) }));
  if (kind === 'radio') {
    if (o.after !== 'radio') sfx('radio');
    file('bed_radio').then((h) => { if (h && voice === v) hiss = start(h, bus.fx, at, { gain: 0.8, offset: Math.random() * 8 }); });
  }
  to(duck.amb.gain, DUCK.amb, 0.12, at);
  to(duck.music.gain, DUCK.music, 0.15, at);
  v.s.onended = () => {
    v.g.disconnect();
    if (voice !== v) return;
    voice = null;
    if (kind === 'radio') (hush(), sfx('radio_off'));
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
  const P = PLACES[name] || PLACES.pole, p = (place = { name, P, g: gain(0, bus.amb), beds: [], calls: [], live: new Set(), late: 0 });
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
    if (voice && Math.random() < 0.5) continue; // a place leaves gaps for people, mostly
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
