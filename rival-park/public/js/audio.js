// Rival Park - every sound and tune is synthesized here (no audio files).
(function () {
  'use strict';
  let ac = null, master = null, musicGain = null, noiseBuf = null;
  const A = { on: true, musicOn: true };
  function ctx() {
    if (ac) return ac;
    const C = self.AudioContext || self.webkitAudioContext;
    if (!C) return null;
    ac = new C();
    master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    musicGain = ac.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ac;
  }
  A.unlock = function () { const c = ctx(); if (c && c.state === 'suspended') c.resume(); };
  A.ready = () => !!ac && ac.state === 'running';
  function tone(f, dur, o) {
    o = o || {};
    const t = ac.currentTime + (o.at || 0), os = ac.createOscillator(), g = ac.createGain();
    os.type = o.type || 'square'; os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
    const v = (o.vol || 0.3);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.att || 0.008)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    os.connect(g); g.connect(o.dest || master); os.start(t); os.stop(t + dur + 0.02);
  }
  function noise(dur, o) {
    o = o || {};
    const t = ac.currentTime + (o.at || 0), src = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter();
    src.buffer = noiseBuf; src.loop = true;
    fl.type = o.type || 'lowpass'; fl.frequency.setValueAtTime(o.f || 1200, t); if (o.fto) fl.frequency.exponentialRampToValueAtTime(o.fto, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.vol || 0.3, t + (o.att || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl); fl.connect(g); g.connect(master); src.start(t); src.stop(t + dur + 0.02);
  }
  const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const seq = (notes, step, o) => notes.forEach((n, i) => { if (n) tone(N(n), (o.len || step) * 1.1, Object.assign({}, o, { at: i * step })); });
  const S = {
    ui: () => tone(660, 0.07, { type: 'triangle', vol: 0.25 }),
    join: () => seq([72, 76, 79], 0.07, { type: 'triangle', vol: 0.3 }),
    count: () => tone(523, 0.12, { type: 'square', vol: 0.2 }),
    go: () => seq([72, 0, 79, 84], 0.07, { type: 'square', vol: 0.25, len: 0.18 }),
    dive: () => { noise(0.22, { f: 900, fto: 3000, vol: 0.25, type: 'bandpass' }); tone(300, 0.2, { to: 700, type: 'sawtooth', vol: 0.12 }); },
    thud: () => { tone(110, 0.2, { to: 50, type: 'sine', vol: 0.5 }); noise(0.12, { f: 500, vol: 0.25 }); },
    catch: () => { seq([67, 72, 76, 79, 84], 0.06, { type: 'square', vol: 0.28, len: 0.15 }); noise(0.3, { f: 4000, type: 'highpass', vol: 0.15 }); },
    chime: () => seq([84, 88, 91, 96], 0.09, { type: 'triangle', vol: 0.3, len: 0.3 }),
    power: () => { for (let i = 0; i < 8; i++) tone(N(60 + i * 3), 0.1, { at: i * 0.04, type: 'sawtooth', vol: 0.18 }); },
    deny: () => seq([58, 52], 0.1, { type: 'sawtooth', vol: 0.2, len: 0.16 }),
    zap: () => { tone(1400, 0.3, { to: 90, type: 'sawtooth', vol: 0.25 }); noise(0.25, { f: 3000, type: 'highpass', vol: 0.2 }); },
    tick: () => tone(880, 0.06, { type: 'square', vol: 0.22 }),
    horn: () => { tone(196, 0.9, { type: 'sawtooth', vol: 0.3 }); tone(247, 0.9, { type: 'sawtooth', vol: 0.2 }); },
    thunder: () => { noise(1.6, { f: 400, fto: 60, vol: 0.9, att: 0.01 }); noise(0.15, { f: 5000, type: 'highpass', vol: 0.3 }); },
    sizzle: () => noise(0.35, { f: 5000, type: 'highpass', vol: 0.22 }),
    grab: () => { tone(160, 0.5, { to: 420, type: 'sawtooth', vol: 0.25 }); tone(164, 0.5, { to: 430, type: 'square', vol: 0.12 }); },
    saved: () => seq([76, 81, 88], 0.07, { type: 'triangle', vol: 0.3, len: 0.16 }),
    faint: () => { tone(500, 0.7, { to: 80, type: 'triangle', vol: 0.35 }); },
    revive: () => seq([64, 69, 76, 81], 0.06, { type: 'triangle', vol: 0.28, len: 0.16 }),
    pick: (v, n) => tone(N(72 + Math.min(16, (n || 1))), 0.09, { type: 'triangle', vol: 0.28 }),
    beat: (v) => { tone(62, 0.12, { type: 'sine', vol: 0.7 * v }); tone(55, 0.14, { type: 'sine', vol: 0.5 * v, at: 0.16 }); },
    shake: () => { noise(0.45, { f: 2500, type: 'bandpass', vol: 0.35 }); seq([79, 76, 72], 0.05, { type: 'triangle', vol: 0.15 }); },
    drop: () => tone(300, 0.08, { to: 160, type: 'triangle', vol: 0.25 }),
    whistle: () => { tone(2100, 0.14, { type: 'sine', vol: 0.3 }); tone(2100, 0.3, { type: 'sine', vol: 0.3, at: 0.18 }); tone(2250, 0.3, { type: 'sine', vol: 0.15, at: 0.18 }); },
    ripe: (v) => tone(N(91), 0.2, { type: 'sine', vol: 0.2 * (v || 1) }),
    win: () => seq([72, 72, 72, 76, 79, 0, 76, 79, 84], 0.11, { type: 'square', vol: 0.25, len: 0.2 }),
    lose: () => seq([67, 63, 60, 55], 0.2, { type: 'triangle', vol: 0.3, len: 0.35 }),
  };
  A.play = function (name, a, b) {
    if (!A.on || !ctx() || ac.state !== 'running' || !S[name]) return;
    try { S[name](a === undefined ? 1 : a, b); } catch (e) { /* sound must never break the game */ }
  };

  // ---- music: tiny step sequencer. Each tune: bpm, chords (root midi + minor?), a lead pattern over the chord.
  const TUNES = {
    lobby: { bpm: 104, wave: 'triangle', chords: [[60, 0], [57, 1], [65, 0], [67, 0]], lead: [0, 2, 4, 2, 7, 4, 2, 4], bass: [1, 0, 0, 1, 0, 0, 1, 0], swing: 0.12 },
    chase: { bpm: 152, wave: 'square', chords: [[57, 1], [57, 1], [65, 0], [67, 0]], lead: [0, 4, 7, 4, 9, 7, 4, 2], bass: [1, 0, 1, 0, 1, 0, 1, 1], swing: 0 },
    manor: { bpm: 76, wave: 'sine', chords: [[50, 1], [46, 0], [43, 1], [45, 0]], lead: [7, 0, 3, 0, 8, 0, 7, 0], bass: [1, 0, 0, 0, 1, 0, 0, 0], swing: 0 },
    comet: { bpm: 144, wave: 'square', chords: [[57, 1], [53, 0], [60, 0], [55, 0]], lead: [0, 7, 12, 7, 4, 7, 12, 14], bass: [1, 0, 1, 1, 0, 1, 0, 1], swing: 0 },
    dig: { bpm: 120, wave: 'triangle', chords: [[50, 1], [51, 0], [50, 1], [48, 1]], lead: [0, 1, 4, 5, 7, 5, 4, 1], bass: [1, 0, 1, 0, 1, 0, 1, 1], swing: 0.1 },
    titan: { bpm: 138, wave: 'square', chords: [[45, 1], [45, 1], [48, 0], [43, 0]], lead: [0, 0, 7, 0, 3, 0, 7, 5], bass: [1, 1, 0, 1, 1, 0, 1, 0], swing: 0 },
    maze: { bpm: 132, wave: 'square', chords: [[52, 1], [55, 0], [50, 1], [47, 1]], lead: [0, 7, 3, 7, 5, 7, 3, 2], bass: [1, 0, 1, 0, 1, 1, 0, 1], swing: 0 },
    parade: { bpm: 116, wave: 'triangle', chords: [[57, 1], [62, 1], [64, 0], [57, 1]], lead: [0, 3, 7, 3, 8, 7, 3, 2], bass: [1, 0, 0, 1, 1, 0, 1, 0], swing: 0.2 },
    orchard: { bpm: 126, wave: 'triangle', chords: [[62, 0], [67, 0], [59, 1], [69, 0]], lead: [4, 7, 12, 7, 4, 7, 9, 7], bass: [1, 0, 1, 1, 0, 1, 1, 0], swing: 0.16 },
  };
  let tune = null, step = 0, nextAt = 0, timer = null;
  function pump() {
    if (!tune || !ac || ac.state !== 'running') return;
    const T = TUNES[tune], st = 60 / T.bpm / 2;
    while (nextAt < ac.currentTime + 0.25) {
      const bar = Math.floor(step / 8) % T.chords.length, i = step % 8, ch = T.chords[bar];
      const at = Math.max(0, nextAt - ac.currentTime) + (i % 2 ? T.swing * st : 0);
      const third = ch[1] ? 3 : 4;
      const scale = (d) => (d === 4 ? third : d === 2 ? 2 : d === 3 ? third : d);
      if (A.musicOn) {
        if (T.bass[i]) tone(N(ch[0] - 24), st * 1.6, { type: 'triangle', vol: 0.5, at, dest: musicGain });
        const l = T.lead[i];
        if (l || i === 0) tone(N(ch[0] + 12 + scale(l)), st * (tune === 'manor' ? 2.4 : 0.9), { type: T.wave, vol: tune === 'manor' ? 0.3 : 0.22, at, dest: musicGain, att: tune === 'manor' ? 0.08 : 0.008 });
        if (i === 0) for (const n of [0, third, 7]) tone(N(ch[0] + n), st * 7, { type: 'sine', vol: 0.09, at, dest: musicGain, att: 0.05 });
        if (tune !== 'manor' && i % 2 === 0) { const src = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); src.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 7000; const t0 = ac.currentTime + at; g.gain.setValueAtTime(i % 4 === 0 ? 0.12 : 0.3, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05); src.connect(f); f.connect(g); g.connect(musicGain); src.start(t0); src.stop(t0 + 0.06); }
      }
      nextAt += st; step++;
    }
  }
  A.music = function (id) {
    if (id === tune) return;
    tune = TUNES[id] ? id : null; step = 0;
    if (ctx()) nextAt = ac.currentTime + 0.1;
    if (!timer) timer = setInterval(pump, 80);
  };
  self.SFX = A;
})();
