// All sound but the voices is made here: the train, the weather, the effects, and a small score built on one lullaby.
let ac, out, bus, noiseBuf, amb, ambName, voice, meter, music, mood, timer;
const f0 = (n) => 440 * 2 ** ((n - 69) / 12);
const clips = new Map();
export const S = { muted: false };

export function init() {
  if (ac) return void ac.resume();
  ac = new (window.AudioContext || window.webkitAudioContext)();
  out = ac.createGain();
  const lim = ac.createDynamicsCompressor();
  out.connect(lim).connect(ac.destination);
  bus = {};
  for (const [k, v] of [['voice', 1.25], ['amb', 0.5], ['music', 0.34], ['sfx', 0.6]]) ((bus[k] = ac.createGain()), (bus[k].gain.value = v), bus[k].connect(out));
  // a room: exponentially dying noise
  const ir = ac.createBuffer(2, ac.sampleRate * 2.4, ac.sampleRate);
  for (let c = 0; c < 2; c++) for (let d = ir.getChannelData(c), i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  bus.hall = ac.createConvolver();
  bus.hall.buffer = ir;
  const hg = ac.createGain();
  hg.gain.value = 0.32;
  bus.hall.connect(hg).connect(out);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
  for (let d = noiseBuf.getChannelData(0), i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  meter = ac.createAnalyser();
  meter.fftSize = 512;
  meter.smoothingTimeConstant = 0.3;
  bus.voice.connect(meter);
  if (S.muted) out.gain.value = 0;
  timer = setInterval(compose, 200);
}
export const ready = () => !!ac && ac.state === 'running';
export function mute() {
  S.muted = !S.muted;
  if (ac) out.gain.setTargetAtTime(S.muted ? 0 : 1, ac.currentTime, 0.05);
  return S.muted;
}

// ---------- voices ----------
const load = (base, clip) => {
  if (!clips.has(clip)) {
    clips.set(clip, fetch(`${base}voice/${clip}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((b) => ac.decodeAudioData(b)).catch(() => (clips.delete(clip), null)));
    if (clips.size > 24) clips.delete(clips.keys().next().value);
  }
  return clips.get(clip);
};
export const preload = (base, clip) => ac && clip && load(base, clip);
let want = null;
export async function say(base, clip) {
  if (!ac) return;
  hush();
  want = clip;
  const b = await load(base, clip);
  if (!b || want !== clip) return;
  voice = ac.createBufferSource();
  voice.buffer = b;
  voice.connect(bus.voice);
  if (ambName !== 'hush') voice.connect(roomSend());
  voice.start();
  for (const k of ['music', 'amb']) bus[k].gain.setTargetAtTime(k === 'music' ? 0.2 : 0.36, ac.currentTime, 0.15);
  voice.onended = () => {
    for (const k of ['music', 'amb']) bus[k].gain.setTargetAtTime(k === 'music' ? 0.34 : 0.5, ac.currentTime, 0.6);
  };
}
let sendGain;
const roomSend = () => {
  if (!sendGain) ((sendGain = ac.createGain()), (sendGain.gain.value = 0.1), sendGain.connect(bus.hall));
  return sendGain;
};
export function hush() {
  want = null;
  try {
    voice?.stop();
  } catch {}
  voice = null;
}
const wave = new Uint8Array(512);
export function level() {
  if (!meter || !voice) return 0;
  meter.getByteTimeDomainData(wave);
  let s = 0;
  for (const v of wave) s += (v - 128) ** 2;
  return Math.min(1, Math.sqrt(s / wave.length) / 24);
}

// ---------- building blocks ----------
function noise(dest, type, freq, q, gain, loop) {
  const n = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain();
  n.buffer = noiseBuf;
  n.loop = !!loop;
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  g.gain.value = gain;
  n.connect(f).connect(g).connect(dest);
  n.start(0, Math.random() * 2);
  return { n, f, g };
}
function burst(dest, t, type, freq, q, gain, len, attack = 0.004) {
  const b = noise(dest, type, freq, q, 0);
  b.g.gain.setValueAtTime(0, t);
  b.g.gain.linearRampToValueAtTime(gain, t + attack);
  b.g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  b.n.stop(t + len + 0.05);
  return b;
}
function tone(dest, t, freq, type, gain, len, o = {}) {
  const v = ac.createOscillator(),
    g = ac.createGain();
  v.type = type;
  v.frequency.setValueAtTime(freq, t);
  if (o.to) v.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || len));
  if (o.detune) v.detune.value = o.detune;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + (o.attack ?? 0.008));
  if (o.hold) g.gain.setValueAtTime(gain, t + o.hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  let end = g;
  if (o.lp) ((end = ac.createBiquadFilter()), (end.type = 'lowpass'), (end.frequency.value = o.lp), g.connect(end));
  v.connect(g);
  end.connect(dest);
  if (o.wet) end.connect(bus.hall);
  v.start(t);
  v.stop(t + len + 0.05);
  return v;
}

// ---------- ambience ----------
export function ambience(name) {
  if (!ac || name === ambName) return;
  ambName = name;
  const old = amb,
    t = ac.currentTime;
  if (old) (old.g.gain.setTargetAtTime(0, t, 0.5), setTimeout(() => (clearInterval(old.beat), old.nodes.forEach((n) => n.n.stop()), old.g.disconnect()), 2600));
  amb = null;
  if (!name) return;
  const g = ac.createGain();
  g.gain.value = 0;
  g.gain.setTargetAtTime(1, t, 0.8);
  g.connect(bus.amb);
  const A = (amb = { g, nodes: [], beat: 0 });
  const wind = (v, f) => {
    const n = noise(g, 'bandpass', f, 0.8, v, true),
      l = ac.createOscillator(),
      lg = ac.createGain();
    l.frequency.value = 0.11;
    lg.gain.value = f * 0.35;
    l.connect(lg).connect(n.f.frequency);
    l.start();
    A.nodes.push(n, { n: l });
  };
  const clack = (every, v, lp) => {
    const go = () => {
      const now = ac.currentTime + 0.05;
      for (const [d, k] of [[0, 1], [0.13, 0.8], [0.52, 0.55], [0.64, 0.45]]) (burst(g, now + d, 'lowpass', lp, 1.4, v * k, 0.09), tone(g, now + d, 74, 'sine', v * k * 0.8, 0.1, { to: 46 }));
    };
    go();
    A.beat = setInterval(go, every);
  };
  if (name === 'station') (wind(0.32, 420), A.nodes.push(noise(g, 'highpass', 5200, 0.4, 0.014, true)), (A.beat = setInterval(() => burst(g, ac.currentTime, 'bandpass', 900, 0.6, 0.12, 1.1, 0.3), 2700)));
  if (name === 'rolling') {
    wind(0.4, 520);
    A.beat = setInterval(() => (burst(g, ac.currentTime, 'bandpass', 620, 0.8, 0.8, 0.26, 0.02), burst(g, ac.currentTime + 0.02, 'lowpass', 150, 1, 0.9, 0.24)), 330);
  }
  if (name === 'train') (A.nodes.push(noise(g, 'lowpass', 130, 0.6, 1.0, true)), wind(0.1, 700), clack(1350, 0.42, 1500));
  if (name === 'train_in') (A.nodes.push(noise(g, 'lowpass', 105, 0.6, 0.85, true)), clack(1350, 0.27, 700));
  if (name === 'hush') {
    A.nodes.push(noise(g, 'lowpass', 90, 0.6, 0.7, true));
    A.beat = setInterval(() => { for (const d of [0, 0.24]) tone(g, ac.currentTime + d, 58, 'sine', d ? 0.55 : 0.85, 0.2, { to: 38 }); }, 1050);
  }
  if (name === 'pass') (A.nodes.push(noise(g, 'lowpass', 160, 0.6, 0.6, true)), wind(0.26, 480), clack(1350, 0.2, 900));
}

// ---------- effects ----------
// Pia's lullaby. It is the title music, what Dahl hums, and what the music box plays when the button comes out.
export const LULLABY = [[76, 1], [79, 1], [81, 1], [84, 2], [83, 1], [79, 2], [76, 1], [74, 3], [72, 1], [76, 1], [79, 1], [81, 2], [79, 1], [76, 3]];
function lullaby(voiceFn, beat, count = LULLABY.length) {
  let t = ac.currentTime + 0.1;
  for (const [n, d] of LULLABY.slice(0, count)) (voiceFn(t, n, d * beat), (t += d * beat));
}
const box = (t, n) => (tone(bus.sfx, t, f0(n + 12), 'sine', 0.13, 1.6, { attack: 0.002, wet: 1 }), tone(bus.sfx, t, f0(n + 24), 'sine', 0.05, 0.6, { attack: 0.002, wet: 1 }), tone(bus.sfx, t, f0(n + 31), 'sine', 0.018, 0.25, { attack: 0.001 }));
export function sfx(name) {
  if (!ac || !name) return;
  const t = ac.currentTime + 0.02,
    d = bus.sfx;
  const F = {
    whistle() {
      for (const [n, g] of [[74, 0.12], [77, 0.1], [81, 0.09], [86, 0.05]]) for (const [a, l] of [[0, 0.5], [0.62, 1.7]]) tone(d, t + a, f0(n) * 0.97, 'triangle', g, l + 0.4, { to: f0(n), glide: 0.12, attack: 0.06, hold: l, wet: 1 });
      burst(d, t, 'bandpass', 2400, 0.7, 0.12, 0.6, 0.05);
      burst(d, t + 0.62, 'bandpass', 2400, 0.7, 0.14, 2, 0.05);
    },
    steam: () => (burst(d, t, 'highpass', 2600, 0.5, 0.35, 2.2, 0.12), burst(d, t, 'bandpass', 700, 0.5, 0.25, 1.6, 0.1)),
    thud: () => (tone(d, t, 110, 'sine', 0.9, 0.4, { to: 42 }), burst(d, t, 'lowpass', 500, 1, 0.6, 0.2)),
    paper: () => [0, 0.07, 0.17].forEach((k) => burst(d, t + k, 'highpass', 3000 + k * 6000, 0.7, 0.16, 0.12, 0.02)),
    door: () => (burst(d, t, 'bandpass', 420, 1, 0.5, 0.4, 0.12), tone(d, t + 0.36, 130, 'sine', 0.8, 0.3, { to: 50 }), burst(d, t + 0.36, 'lowpass', 900, 1, 0.6, 0.12)),
    knock: () => [0, 0.19, 0.38].forEach((k) => (tone(d, t + k, 190, 'sine', 0.8, 0.13, { to: 90 }), burst(d, t + k, 'lowpass', 1300, 1, 0.5, 0.06))),
    brake() {
      for (const n of [2100, 2790, 3330]) tone(d, t, n, 'sawtooth', 0.028, 2, { to: n * 0.72, attack: 0.2, hold: 1.3, lp: 4200, wet: 1 });
      burst(d, t, 'highpass', 1800, 0.6, 0.22, 2.2, 0.2);
    },
    boom: () => (tone(d, t, 90, 'sine', 1, 2.6, { to: 30, wet: 1 }), burst(d, t, 'lowpass', 240, 0.8, 0.7, 1.2)),
    lullaby: () => lullaby(box, 0.4, 8),
    choose: () => [64, 71, 76].forEach((n, i) => tone(d, t + i * 0.07, f0(n), 'triangle', 0.11, 1.5, { wet: 1 })),
    punch: () => (burst(d, t, 'bandpass', 2700, 2, 0.55, 0.045), tone(d, t + 0.03, 260, 'square', 0.13, 0.06, { to: 120 }), burst(d, t + 0.07, 'highpass', 3600, 1, 0.2, 0.05)),
    vote: () => tone(d, t, 880, 'sine', 0.09, 0.14),
    look: () => [81, 84, 88].forEach((n, i) => tone(d, t + i * 0.1, f0(n), 'sine', 0.09, 1.2, { wet: 1 })),
    action: () => (tone(d, t, 62, 'sawtooth', 0.3, 1.1, { lp: 420, to: 55 }), burst(d, t, 'lowpass', 900, 1, 0.6, 0.3)),
    ok: () => [67, 71, 74, 79].forEach((n, i) => tone(d, t + i * 0.09, f0(n), 'triangle', 0.13, 1.3, { wet: 1 })),
    fail: () => [62, 61, 56].forEach((n, i) => tone(d, t + i * 0.17, f0(n), 'triangle', 0.17, 1.5, { wet: 1 })),
    title: () => (F.whistle(), lullaby((a, n) => tone(bus.music, a + 1.9, f0(n - 12), 'triangle', 0.3, 1.5, { wet: 1 }), 0.36, 8)),
  };
  F[name]?.();
}

// ---------- score ----------
const PADS = {
  lobby: { beat: 0.62, chords: [[45, 60, 64, 67], [41, 57, 60, 64], [48, 55, 64, 67], [43, 55, 59, 62]], harp: 1, tune: 1 },
  calm: { beat: 0.75, chords: [[45, 57, 60, 64], [41, 57, 60, 65], [38, 57, 62, 65], [40, 56, 59, 64]], harp: 0.7 },
  warm: { beat: 0.7, chords: [[48, 55, 60, 64], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62]], harp: 0.8 },
  tense: { beat: 0.42, chords: [[38, 50, 53, 57], [38, 50, 53, 56], [36, 48, 51, 55], [37, 49, 52, 56]], pulse: 1 },
  choose: { beat: 0.5, chords: [[40, 52, 55, 59], [40, 52, 57, 60], [38, 54, 57, 59], [40, 52, 55, 59]], tick: 1 },
  sad: { beat: 0.8, chords: [[45, 57, 60, 64], [43, 55, 59, 62], [41, 53, 57, 60], [40, 52, 56, 59]], harp: 0.6, tune: 0.6 },
};
let at = 0,
  bar = 0;
export function score(name) {
  if (name === mood) return;
  mood = name;
  bar = 0;
  if (ac) {
    at = Math.max(at > ac.currentTime + 1.2 ? 0 : at, ac.currentTime + 0.15);
    const old = music;
    if (old) (old.gain.setTargetAtTime(0, ac.currentTime, 0.7), setTimeout(() => old.disconnect(), 5000));
    music = ac.createGain();
    music.connect(bus.music);
  }
}
function compose() {
  if (!mood || !PADS[mood] || ac.state !== 'running') return;
  if (!music) ((music = ac.createGain()), music.connect(bus.music));
  const m = PADS[mood];
  if (at < ac.currentTime) at = ac.currentTime + 0.1;
  while (at < ac.currentTime + 1) {
    const c = m.chords[(bar >> 1) % 4],
      len = m.beat * 6;
    for (const [i, n] of c.entries())
      for (const d of [-6, 6]) tone(music, at, f0(n), i ? 'triangle' : 'sawtooth', i ? 0.075 : 0.05, len * 1.25, { detune: d, attack: len * 0.3, hold: len * 0.8, lp: m.pulse ? 620 : 950, wet: 1 });
    for (let b = 0; b < 6; b++) {
      const t = at + b * m.beat;
      if (m.harp && (b !== 5 || bar % 2)) tone(music, t + Math.random() * 0.015, f0(c[1 + ((b * 2 + bar) % 3)] + (b % 3 === 2 ? 12 : 0)), 'triangle', 0.13 * m.harp, 1.5, { wet: 1, lp: 2400 });
      if (m.pulse) (tone(music, t, f0(c[0]), 'sawtooth', b % 3 ? 0.13 : 0.22, 0.26, { lp: 340 }), b % 2 || tone(music, t, f0(c[3] + 12), 'triangle', 0.05, 0.4, { wet: 1 }));
      if (m.tick) burst(music, t, 'bandpass', b % 2 ? 2100 : 2900, 9, 0.5, 0.05);
    }
    if (m.tune && bar % 4 === 0) {
      let t = at;
      for (const [n, d] of LULLABY) (tone(music, t, f0(n), 'sine', 0.15 * m.tune, 1.8, { attack: 0.02, wet: 1 }), (t += d * m.beat));
    }
    at += len;
    bar++;
  }
}
