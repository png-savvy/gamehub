'use strict';
// All sound on the TV: character voices (recorded files), and jungle ambience, effects and score made live with
// Web Audio. Ambience names and effect names come from the story (amb on nodes, sfx on lines).
window.SOUND = (() => {
  let ctx, master, voiceBus, voiceMeter, voiceWave, ambBus, sfxBus, musicBus, noiseBuf;
  let amb = { name: null, nodes: [] };
  let voice = null;
  const cache = new Map();
  let muted = false,
    pulse = null,
    asking = null;
  let musicMood = null,
    musicNodes = [];

  function init() {
    if (ctx) return ctx.resume();
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    master.connect(comp).connect(ctx.destination);
    voiceBus = bus(1);
    voiceMeter = ctx.createAnalyser();
    voiceMeter.fftSize = 256;
    voiceMeter.smoothingTimeConstant = 0.72;
    voiceBus.connect(voiceMeter);
    voiceWave = new Uint8Array(voiceMeter.frequencyBinCount);
    ambBus = bus(0.3);
    sfxBus = bus(0.7);
    musicBus = bus(0.17);
    import('./heart.js').then((m) => ((pulse = m.heart(ctx, sfxBus, 1.3)), beat(asking)));
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < d.length; i++) {
      // a little pink, so rain and river do not hiss
      const w = Math.random() * 2 - 1;
      b = 0.97 * b + 0.03 * w;
      d[i] = w * 0.5 + b * 3;
    }
  }
  function bus(v) {
    const g = ctx.createGain();
    g.gain.value = v;
    g.connect(master);
    return g;
  }
  const now = () => ctx.currentTime;

  // ---------- building blocks ----------
  function noise(type, freq, q, gain, out) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(gain, now() + 2.5);
    src.connect(f).connect(g).connect(out);
    src.start(now(), Math.random() * 2);
    return { stop: (t) => fade(g, src, t), g, f };
  }
  function tone(type, freq, gain, out, attack = 2.5) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(gain, now() + attack);
    o.connect(g).connect(out);
    o.start();
    return { stop: (t) => fade(g, o, t), o, g };
  }
  function fade(g, src, t = 2) {
    g.gain.cancelScheduledValues(now());
    g.gain.setValueAtTime(g.gain.value, now());
    g.gain.linearRampToValueAtTime(0, now() + t);
    setTimeout(() => {
      try {
        src.stop();
      } catch {}
    }, t * 1000 + 100);
  }
  // A repeating random event (a bird, a frog, a crackle) that keeps going until stopped.
  function every(min, max, fn) {
    let alive = true,
      id;
    const go = () => {
      if (!alive) return;
      fn();
      id = setTimeout(go, min + Math.random() * (max - min));
    };
    id = setTimeout(go, Math.random() * max);
    return { stop: () => ((alive = false), clearTimeout(id)) };
  }
  function chirp(f0, f1, dur, gain, out = ambBus, type = 'sine') {
    const t = now();
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + dur * 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const p = ctx.createStereoPanner();
    p.pan.value = Math.random() * 1.6 - 0.8;
    o.connect(g).connect(p).connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function burst(freq, q, dur, gain, out = sfxBus, type = 'bandpass', delay = 0) {
    const t = now() + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + Math.min(0.01, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(out);
    src.start(t, Math.random() * 2);
    src.stop(t + dur + 0.05);
  }
  function thump(f0, f1, dur, gain, delay = 0, out = sfxBus) {
    const t = now() + delay;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  // ---------- jungle voices ----------
  const birds = () => every(900, 4200, () => {
    const f = 1800 + Math.random() * 2600;
    const n = 1 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) setTimeout(() => chirp(f, f * (0.7 + Math.random() * 0.6), 0.09 + Math.random() * 0.12, 0.05), i * 140);
  });
  const parrots = () => every(5000, 14000, () => chirp(1200, 700, 0.35, 0.05, ambBus, 'sawtooth'));
  const insects = (gain = 0.03, f = 4200) => {
    const o = ctx.createOscillator();
    o.frequency.value = f;
    const am = ctx.createOscillator();
    am.frequency.value = 28 + Math.random() * 12;
    const amg = ctx.createGain();
    amg.gain.value = gain;
    const g = ctx.createGain();
    g.gain.value = 0;
    am.connect(amg).connect(g.gain);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3000;
    o.connect(g).connect(hp).connect(ambBus);
    o.start();
    am.start();
    return { stop: () => (fade(amg, o, 2), setTimeout(() => am.stop(), 2200)) };
  };
  const frogs = () => every(300, 1400, () => chirp(420 + Math.random() * 200, 300, 0.12, 0.05, ambBus, 'triangle'));
  const crickets = () => every(80, 400, () => chirp(5200, 5000, 0.04, 0.012));
  const howlers = () => every(9000, 22000, () => {
    for (let i = 0; i < 6; i++) setTimeout(() => chirp(160 + Math.random() * 40, 120, 0.7, 0.05, ambBus, 'sawtooth'), i * 500);
  });
  const crackle = () => every(60, 380, () => burst(2500 + Math.random() * 3000, 2, 0.03, 0.05 + Math.random() * 0.08, ambBus));
  const drips = () => every(400, 1800, () => chirp(1400 + Math.random() * 900, 600, 0.06, 0.04));

  // Each ambience is a list of layers. Names match story amb values; unknown names fall back to the jungle.
  const BEDS = {
    airstrip: () => [noise('lowpass', 500, 0.5, 0.05, ambBus), birds(), parrots(), insects(0.015)],
    airstrip_wind: () => [noise('bandpass', 400, 0.4, 0.12, ambBus), birds(), thunderRoll(18000)],
    rain: () => [noise('highpass', 900, 0.3, 0.16, ambBus), noise('lowpass', 300, 0.4, 0.08, ambBus), thunderRoll(14000)],
    cockpit: () => [engine(), noise('bandpass', 900, 0.6, 0.04, ambBus)],
    storm: () => [engine(true), noise('highpass', 700, 0.3, 0.22, ambBus), thunderRoll(5000)],
    canopy: () => [noise('lowpass', 700, 0.4, 0.04, ambBus), birds(), drips(), insects(0.02)],
    jungle_day: () => [noise('lowpass', 600, 0.4, 0.04, ambBus), birds(), parrots(), insects(0.025)],
    jungle_morning: () => [noise('lowpass', 600, 0.4, 0.035, ambBus), birds(), birds(), parrots(), insects(0.015)],
    jungle_high: () => [noise('bandpass', 500, 0.4, 0.06, ambBus), birds(), insects(0.02)],
    wind_high: () => [noise('bandpass', 350, 0.5, 0.14, ambBus), birds()],
    night_jungle: () => [insects(0.03, 4600), crickets(), frogs(), howlers()],
    creek: () => [noise('bandpass', 1400, 0.6, 0.08, ambBus), birds(), insects(0.02)],
    stream: () => [noise('bandpass', 2200, 0.7, 0.06, ambBus), birds(), insects(0.02)],
    night_rain: () => [noise('highpass', 900, 0.3, 0.17, ambBus), noise('lowpass', 250, 0.5, 0.08, ambBus), frogs(), thunderRoll(20000)],
    campfire: () => [noise('highpass', 1200, 0.3, 0.07, ambBus), crackle(), noise('lowpass', 180, 0.6, 0.06, ambBus), frogs()],
    night_quiet: () => [noise('lowpass', 200, 0.4, 0.03, ambBus)],
    night_dogs: () => [noise('highpass', 1100, 0.3, 0.06, ambBus), dogs(), insects(0.02)],
    night_chase: () => [noise('highpass', 900, 0.3, 0.12, ambBus), dogs(), heart()],
    fire_big: () => [noise('lowpass', 500, 0.5, 0.18, ambBus), crackle(), crackle()],
    river_flood: () => [noise('lowpass', 420, 0.5, 0.22, ambBus), noise('bandpass', 900, 0.5, 0.06, ambBus), birds()],
    river_calm: () => [noise('bandpass', 700, 0.4, 0.05, ambBus), birds(), birds(), insects(0.015)],
    landing: () => [generator(), noise('lowpass', 400, 0.5, 0.08, ambBus), chainsLoop()],
    landing_riot: () => [generator(), noise('bandpass', 800, 0.4, 0.12, ambBus), heart()],
    rapids: () => [noise('lowpass', 900, 0.4, 0.3, ambBus), noise('highpass', 2000, 0.3, 0.1, ambBus)],
    underwater: () => [noise('lowpass', 220, 0.8, 0.3, ambBus), heart()],
    boat_chase: () => [motor(), noise('lowpass', 500, 0.5, 0.14, ambBus), heart()],
    flooded_trees: () => [noise('bandpass', 600, 0.5, 0.06, ambBus), drips(), insects(0.015)],
    village_evening: () => [noise('lowpass', 500, 0.4, 0.05, ambBus), birds(), voices(), insects(0.02)],
    village_night: () => [crackle(), insects(0.025, 4400), crickets(), frogs()],
    village_dawn: () => [birds(), birds(), noise('lowpass', 400, 0.4, 0.04, ambBus)],
  };
  function engine(rough) {
    const a = tone('sawtooth', 62, 0.05, ambBus),
      b = tone('square', 31, 0.03, ambBus);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    a.g.disconnect();
    b.g.disconnect();
    a.g.connect(lp);
    b.g.connect(lp);
    lp.connect(ambBus);
    let wob;
    if (rough) wob = every(400, 1600, () => a.o.frequency.setTargetAtTime(48 + Math.random() * 26, now(), 0.1));
    return { stop: (t) => (a.stop(t), b.stop(t), wob && wob.stop()) };
  }
  function motor() {
    const a = tone('sawtooth', 96, 0.05, ambBus);
    const wob = every(300, 900, () => a.o.frequency.setTargetAtTime(90 + Math.random() * 20, now(), 0.2));
    return { stop: (t) => (a.stop(t), wob.stop()) };
  }
  function generator() {
    const a = tone('square', 50, 0.02, ambBus);
    return { stop: (t) => a.stop(t) };
  }
  const thunderRoll = (gap) => every(gap * 0.6, gap * 1.4, () => thunder(0.18));
  const dogs = () => every(1500, 5000, () => {
    for (let i = 0; i < 2; i++) setTimeout(() => chirp(520, 380, 0.13, 0.04, ambBus, 'sawtooth'), i * 220);
  });
  const chainsLoop = () => every(2500, 6000, () => chains(0.05));
  const voices = () => every(2000, 6000, () => chirp(220 + Math.random() * 160, 180 + Math.random() * 100, 0.4, 0.015, ambBus, 'triangle'));
  const heart = () => every(780, 820, () => pulse?.on || (thump(70, 40, 0.18, 0.18, 0, ambBus), thump(70, 40, 0.15, 0.12, 0.22, ambBus)));

  function ambience(name) {
    if (!ctx || name === amb.name) return;
    for (const n of amb.nodes) n.stop(2.5);
    amb = { name, nodes: name ? (BEDS[name] || BEDS.jungle_day)() : [] };
  }

  // ---------- one-shot effects ----------
  function thunder(v = 0.4) {
    burst(120, 0.7, 2.8, v, sfxBus, 'lowpass');
    burst(400, 0.5, 1.2, v * 0.5, sfxBus, 'lowpass', 0.05);
  }
  function chains(v = 0.12) {
    for (let i = 0; i < 4; i++) burst(3000 + Math.random() * 2500, 8, 0.08, v, sfxBus, 'bandpass', i * 0.07);
  }
  function gun(n = 1, v = 0.5) {
    for (let i = 0; i < n; i++) {
      const d = i * (0.12 + Math.random() * 0.2);
      burst(1800, 0.6, 0.12, v, sfxBus, 'lowpass', d);
      thump(160, 50, 0.25, v * 0.6, d);
    }
  }
  function splash(v = 0.4) {
    burst(900, 0.5, 0.7, v, sfxBus, 'lowpass');
    burst(3000, 1, 0.4, v * 0.4, sfxBus, 'bandpass', 0.05);
  }
  const SFX = {
    wrench: () => (chirp(2600, 2400, 0.05, 0.06, sfxBus, 'square'), chirp(2400, 2200, 0.05, 0.05, sfxBus, 'square')),
    paper: () => burst(4000, 1, 0.25, 0.08),
    steps: () => [0, 0.4, 0.8].forEach((d) => burst(500, 1, 0.08, 0.1, sfxBus, 'lowpass', d)),
    radio: () => (burst(2500, 1, 0.2, 0.1), chirp(1200, 1200, 0.08, 0.04, sfxBus, 'square')),
    radio_on: () => (chirp(900, 1400, 0.1, 0.05, sfxBus, 'square'), burst(2500, 1, 0.5, 0.06)),
    static: () => burst(3000, 0.4, 1.4, 0.12),
    car_door: () => thump(120, 60, 0.2, 0.3),
    clink: () => (chirp(3200, 3100, 0.12, 0.06), chirp(4100, 4000, 0.1, 0.04)),
    latch: () => (burst(3500, 4, 0.04, 0.2), burst(2000, 4, 0.05, 0.15, sfxBus, 'bandpass', 0.12)),
    thunder_far: () => thunder(0.18),
    thunder: () => thunder(0.5),
    rain_start: () => burst(2000, 0.3, 2, 0.1, sfxBus, 'highpass'),
    truck: () => tone('sawtooth', 70, 0.04, sfxBus, 0.8).stop(3),
    truck_near: () => tone('sawtooth', 75, 0.06, sfxBus, 0.5).stop(2.5),
    truck_away: () => tone('sawtooth', 70, 0.03, sfxBus, 0.1).stop(2),
    engine_start: () => (thump(60, 40, 0.5, 0.3), tone('sawtooth', 60, 0.05, sfxBus, 1).stop(3)),
    camera: () => (burst(5000, 2, 0.05, 0.15), burst(3000, 2, 0.06, 0.12, sfxBus, 'bandpass', 0.08)),
    engine_cough: () => [0, 0.3, 0.55].forEach((d) => thump(90, 30, 0.2, 0.4, d)),
    alarm: () => [0, 0.5, 1, 1.5].forEach((d) => setTimeout(() => chirp(880, 880, 0.25, 0.06, sfxBus, 'square'), d * 1000)),
    creak: () => chirp(180, 120, 1.2, 0.08, sfxBus, 'sawtooth'),
    creak_big: () => (chirp(140, 80, 2, 0.12, sfxBus, 'sawtooth'), burst(300, 1, 1, 0.15, sfxBus, 'lowpass', 0.5)),
    scrape: () => burst(1500, 2, 0.8, 0.12),
    grab: () => thump(200, 90, 0.15, 0.3),
    fall_crash: () => [0, 0.3, 0.6, 1.1].forEach((d) => burst(600, 0.6, 0.3, 0.25, sfxBus, 'lowpass', d)),
    metal: () => (chirp(700, 500, 0.4, 0.06, sfxBus, 'square'), burst(2000, 3, 0.3, 0.1)),
    tape: () => burst(3500, 2, 0.5, 0.08),
    click: () => burst(4000, 5, 0.03, 0.2),
    blade: () => chirp(5000, 3000, 0.3, 0.04),
    zip: () => burst(3000, 3, 0.35, 0.1),
    plane_crash: () => (thump(80, 25, 1.5, 0.6), [0, 0.2, 0.5, 0.9].forEach((d) => burst(500, 0.5, 0.5, 0.3, sfxBus, 'lowpass', d))),
    chop: () => [0, 0.5].forEach((d) => thump(300, 100, 0.08, 0.3, d)),
    howlers: () => {
      for (let i = 0; i < 5; i++) setTimeout(() => chirp(170, 120, 0.7, 0.08, sfxBus, 'sawtooth'), i * 450);
    },
    wade: () => burst(800, 0.8, 0.6, 0.12, sfxBus, 'lowpass'),
    water_swirl: () => burst(500, 1, 1.2, 0.16, sfxBus, 'lowpass'),
    splash: () => splash(0.45),
    scrape_wood: () => burst(400, 2, 0.8, 0.15),
    panting: () => [0, 0.5, 1].forEach((d) => burst(900, 1, 0.25, 0.06, sfxBus, 'bandpass', d)),
    growl: () => chirp(90, 70, 1.4, 0.2, sfxBus, 'sawtooth'),
    flare: () => (burst(2000, 0.5, 0.2, 0.4), burst(1200, 0.4, 2.5, 0.12, sfxBus, 'bandpass', 0.1)),
    shout: () => chirp(400, 300, 0.4, 0.05, sfxBus, 'sawtooth'),
    engines_far: () => tone('sawtooth', 70, 0.02, sfxBus, 1).stop(3),
    shots: () => gun(4, 0.45),
    shot_single: () => gun(1, 0.55),
    stream: () => burst(2400, 0.7, 1.5, 0.08),
    rope: () => burst(1800, 3, 0.5, 0.1),
    rain_heavy: () => burst(1500, 0.3, 2, 0.12, sfxBus, 'highpass'),
    fire_start: () => (burst(800, 0.6, 1, 0.2, sfxBus, 'lowpass'), burst(3000, 1, 0.6, 0.1, sfxBus, 'bandpass', 0.3)),
    dogs: () => [0, 0.25, 0.7].forEach((d) => setTimeout(() => chirp(560, 380, 0.14, 0.08, sfxBus, 'sawtooth'), d * 1000)),
    dogs_far: () => [0, 0.3].forEach((d) => setTimeout(() => chirp(520, 380, 0.14, 0.03, sfxBus, 'sawtooth'), d * 1000)),
    megaphone: () => chirp(1600, 1500, 0.3, 0.05, sfxBus, 'square'),
    explosion: () => (thump(90, 20, 2.5, 0.8), burst(400, 0.4, 3, 0.5, sfxBus, 'lowpass')),
    river_roar: () => burst(400, 0.5, 2.5, 0.2, sfxBus, 'lowpass'),
    generator: () => {},
    chains: () => chains(0.14),
    keys: () => [0, 0.08, 0.17].forEach((d) => burst(5000, 6, 0.05, 0.15, sfxBus, 'bandpass', d)),
    chains_drop: () => (chains(0.18), thump(200, 80, 0.3, 0.2, 0.2)),
    water_lap: () => burst(700, 1, 1.2, 0.06, sfxBus, 'lowpass'),
    motor: () => tone('sawtooth', 110, 0.05, sfxBus, 0.3).stop(3),
    birds_river: () => {},
    dolphin: () => (burst(1000, 1, 0.4, 0.15, sfxBus, 'lowpass'), chirp(2400, 3400, 0.25, 0.04)),
    rapids_far: () => burst(700, 0.5, 2.5, 0.12, sfxBus, 'lowpass'),
    rapids: () => burst(900, 0.4, 2.5, 0.25, sfxBus, 'lowpass'),
    water_calm: () => burst(700, 1, 1, 0.06, sfxBus, 'lowpass'),
    dive: () => splash(0.6),
    cough: () => [0, 0.35].forEach((d) => burst(700, 1.5, 0.2, 0.15, sfxBus, 'bandpass', d)),
    motor_chase: () => tone('sawtooth', 130, 0.06, sfxBus, 0.5).stop(3),
    motor_rev: () => {
      const t = tone('sawtooth', 90, 0.07, sfxBus, 0.2);
      t.o.frequency.linearRampToValueAtTime(170, now() + 1.2);
      t.stop(2);
    },
    crash_wood: () => (thump(120, 40, 0.6, 0.5), [0, 0.15, 0.4].forEach((d) => burst(700, 0.7, 0.4, 0.3, sfxBus, 'lowpass', d))),
    motor_pass: () => tone('sawtooth', 100, 0.05, sfxBus, 1.2).stop(2.5),
    struggle: () => [0, 0.3, 0.6].forEach((d) => thump(150, 70, 0.15, 0.25, d)),
    village_voices: () => {},
    fire_crackle: () => [0, 0.2, 0.5, 0.7].forEach((d) => burst(3000, 2, 0.04, 0.12, sfxBus, 'bandpass', d)),
  };
  function sfx(name) {
    if (!ctx || muted || !name) return;
    (SFX[name] || (() => {}))();
  }

  // ---------- score: a slow pad ----------
  function music(mood) {
    if (!ctx || mood === musicMood) return;
    musicMood = mood;
    for (const n of musicNodes) n.stop(3);
    musicNodes = [];
    const chord = { calm: [110, 164.8, 220], tense: [98, 146.8, 233.1], choose: [87.3, 130.8, 207.7], end: [130.8, 196, 261.6] }[mood];
    if (!chord) return;
    for (const f of chord) {
      const t = tone('triangle', f, 0.035, musicBus, 4);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07 + Math.random() * 0.08;
      const lg = ctx.createGain();
      lg.gain.value = 0.015;
      lfo.connect(lg).connect(t.g.gain);
      lfo.start();
      musicNodes.push({ stop: (x) => (t.stop(x), setTimeout(() => lfo.stop(), x * 1000 + 200)) });
    }
  }
  // while they choose: s is the question, or nothing
  const beat = (s) => ((asking = s), s ? pulse?.start(s.left, s.limit) : pulse?.stop());
  function sting(kind) {
    if (!ctx || muted) return;
    if (kind === 'action') (thump(80, 30, 0.6, 0.6), burst(300, 0.5, 0.6, 0.3, sfxBus, 'lowpass'));
    if (kind === 'ok') [523, 659, 784].forEach((f, i) => setTimeout(() => chirp(f, f, 0.5, 0.05, sfxBus, 'triangle'), i * 90));
    if (kind === 'fail') [220, 207, 196].forEach((f, i) => setTimeout(() => chirp(f, f * 0.97, 0.6, 0.07, sfxBus, 'sawtooth'), i * 160));
    if (kind === 'pick') chirp(660, 990, 0.18, 0.05, sfxBus, 'triangle');
    if (kind === 'title') (thump(60, 35, 2, 0.3), burst(200, 0.5, 2.5, 0.1, sfxBus, 'lowpass'));
  }

  // ---------- voices ----------
  async function clip(base, key) {
    if (!key) return null;
    if (!cache.has(key))
      cache.set(
        key,
        fetch(base + 'voice/' + key + '.mp3')
          .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
          .then((b) => ctx.decodeAudioData(b))
          .catch(() => null),
      );
    return cache.get(key);
  }
  function stopVoice() {
    if (voice) {
      try {
        voice.stop();
      } catch {}
      voice = null;
    }
  }
  async function say(base, key, rate = 1) {
    if (!ctx) return;
    stopVoice();
    const buf = await clip(base, key);
    if (!buf || muted) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    src.connect(voiceBus);
    // the ambience ducks under speech
    ambBus.gain.setTargetAtTime(0.15, now(), 0.15);
    src.onended = () => {
      if (voice === src) {
        voice = null;
        ambBus.gain.setTargetAtTime(0.3, now(), 0.6);
      }
    };
    src.start();
    voice = src;
  }
  function level() {
    if (!voice || !voiceMeter || muted) return 0;
    voiceMeter.getByteTimeDomainData(voiceWave);
    let sum = 0;
    for (let i = 0; i < voiceWave.length; i++) {
      const v = (voiceWave[i] - 128) / 128;
      sum += v * v;
    }
    return Math.min(1, Math.sqrt(sum / voiceWave.length) * 4.5);
  }
  function mute(on) {
    muted = on;
    if (master) master.gain.value = on ? 0 : 0.9;
    if (on) stopVoice();
  }

  return { init, ambience, sfx, music, beat, sting, say, stopVoice, preload: clip, mute, level, get muted() {
    return muted;
  }, get ready() {
    return !!ctx;
  } };
})();
