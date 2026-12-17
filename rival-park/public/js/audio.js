// Rival Park • Web Audio instruments, mix and transport. No network loads.
(function () {
  'use strict';
  const score = self.ParkScore;
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const random = (lo, hi) => lo + Math.random() * (hi - lo);
  const spectra = {
    bass: [1, .46, .21, .08], growl: [1, .55, .41, .3, .25, .18, .08],
    keys: [1, .24, .08, .03, .06], wood: [1, .06, .02, .32],
    reed: [1, .12, .44, .04, .12, 0, .06], organ: [1, .64, .12, .29, 0, .09],
    brass: [1, .8, .47, .26, .13, .07], veil: [1, .08, .16],
    glass: [1, .12, 0, .06], bronze: [1, .48, 0, .13],
    prism: [1, .32, .31, .09, .04], lute: [1, .62, .19, .21, .07, .14]
  };
  let ctx, noise, master, fx, music, duck, track;
  let song = null, next = 0, step = 0, rush = false, enabled = true, level = 1;
  const waves = {}, last = new Map();
  function gain(out, v) {
    const g = ctx.createGain();
    g.gain.value = v;
    g.connect(out);
    return g;
  }
  function init() {
    const Context = self.AudioContext || self.webkitAudioContext;
    if (!Context) return;
    ctx = new Context({ latencyHint: 'interactive' });
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 8;
    limiter.ratio.value = 12;
    limiter.attack.value = .003;
    limiter.release.value = .16;
    limiter.connect(ctx.destination);
    master = gain(limiter, .92);
    fx = gain(master, level);
    music = gain(master, enabled ? .72 : 0);
    duck = gain(music, 1);
    // Short stereo early reflections, kept on the music side of the mute.
    for (const [delay, pan] of [[.071, -.72], [.113, .72], [.187, .25]]) {
      const tap = ctx.createDelay(), side = ctx.createStereoPanner();
      tap.delayTime.value = delay;
      side.pan.value = pan;
      duck.connect(tap).connect(side).connect(gain(music, .11));
    }
    for (const [name, partials] of Object.entries(spectra)) {
      waves[name] = ctx.createPeriodicWave(new Float32Array(partials.length + 1), Float32Array.of(0, ...partials));
    }
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = random(-1, 1);
    reset();
    setInterval(pump, 40);
  }
  function unlock() {
    try {
      if (!ctx) init();
      if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch { /* A device without audio can still play. */ }
  }
  function envelope(out, t, dur, v, attack, body, pan) {
    const g = ctx.createGain(), a = g.gain;
    a.setValueAtTime(0, t);
    a.linearRampToValueAtTime(v, t + Math.min(attack, dur * .35));
    if (body) a.exponentialRampToValueAtTime(v * .63, t + dur * .63);
    a.exponentialRampToValueAtTime(.0001, t + dur);
    if (pan) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p).connect(out);
    } else g.connect(out);
    return g;
  }
  function tone(out, t, wave, f, end, dur, v, attack = .004, body = false, pan = 0) {
    const o = ctx.createOscillator();
    if (waves[wave]) o.setPeriodicWave(waves[wave]);
    else o.type = wave;
    o.frequency.setValueAtTime(f, t);
    if (end !== f) o.frequency.exponentialRampToValueAtTime(end, t + dur * (body ? .88 : .55));
    o.connect(envelope(out, t, dur, v, attack, body, pan));
    o.start(t);
    o.stop(t + dur + .005);
  }
  function air(out, t, f, end, dur, v, attack = .003, pan = 0, body = false) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = noise;
    src.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = .85;
    filter.frequency.setValueAtTime(f, t);
    filter.frequency.exponentialRampToValueAtTime(end, t + dur);
    src.connect(filter).connect(envelope(out, t, dur, v, attack, body, pan));
    src.start(t, random(0, 1));
    src.stop(t + dur + .005);
  }
  function note(voice, n, t, dur, v, pan) {
    const f = hz(n), pad = voice === 'veil';
    if (voice === 'felt' || voice === 'round') {
      const bass = voice === 'round';
      tone(track, t, 'sine', f, f, dur, v, bass ? .035 : .022, true, pan);
      tone(track, t, 'sine', f * 2.003, f * 2, dur * .8, v * (bass ? .38 : .22), .015, false, pan);
      if (!bass) tone(track, t, 'sine', f * 3.01, f * 3, .38, v * .13, .009, false, pan);
      return;
    }
    const held = pad || ['reed', 'brass', 'organ', 'prism', 'growl', 'bass'].includes(voice);
    tone(track, t, voice, f, f, dur, v, pad ? .28 : held ? .016 : .004, held, pan);
    if (pad || voice === 'prism' || voice === 'brass')
      tone(track, t, voice, f * 1.005, f * 1.003, dur, v * .45, pad ? .36 : .023, true, -pan);
    const overtone = { glass: 2.71, bronze: 2.39, lute: 3.01, keys: 4.01, wood: 3.94 }[voice];
    if (overtone) tone(track, t, 'sine', f * overtone, f * overtone, dur * .42, v * .29, .002, false, pan);
  }
  function drum(kind, t, v, index) {
    switch (kind) {
      case 'thump': tone(track, t, 'sine', 108, 49, .32, v * .16, .012); break;
      case 'brush': air(track, t, 2600, 850, .29, v * .105, .023, -.21); break;
      case 'kick':
        tone(track, t, 'bass', 155, 51, .24, v * .25);
        air(track, t, 1900, 430, .045, v * .14);
        break;
      case 'clap':
        for (const d of [0, .011, .024]) air(track, t + d, 1800, 950, d === .024 ? .19 : .032, v * .22, .002, -.15);
        tone(track, t, 'sine', 214, 162, .125, v * .10);
        break;
      case 'rim': tone(track, t, 'wood', 510, 380, .088, v * .12); air(track, t, 3100, 1400, .076, v * .21); break;
      case 'hat': air(track, t, 7800, 5300, .098, v * .118, .002, .32); break;
      case 'tom': tone(track, t, 'bass', 244 - index * 34, 148 - index * 25, .19, v * .16, .004, false, index * .22 - .33); break;
    }
  }
  const band = { note, drum };
  function reset() {
    if (track) track.gain.setTargetAtTime(0, ctx.currentTime, .025);
    track = song ? gain(duck, 1) : null;
    step = 0;
    next = ctx.currentTime + .065;
    rush = false;
  }
  function pump() {
    if (!song || ctx.state !== 'running' || document.hidden) return;
    const s = score.songs[song], dt = 15 / (s.bpm * (rush ? 1.085 : 1));
    const now = ctx.currentTime;
    if (next < now - .08) next = now + .02; // never replay a stalled tab's backlog
    while (next < now + .16) {
      if (enabled) score.arrange(song, step, next, dt, rush, band);
      step++;
      next += dt;
    }
  }
  function setSong(id) {
    if (song === id) return;
    song = score.songs[id] ? id : null;
    if (ctx) reset();
  }
  function dip(t) {
    const g = duck.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(.48, t, .012);
    g.setTargetAtTime(1, t + .19, .11);
  }

  // Cue times are relative to one event, including the two halves of the private heartbeat.
  function cue(name, v, n, t) {
    const bus = name === 'beat' ? master : fx;
    const bend = (wave, f, to, len, vol, at = 0, attack = .004, hold = false) =>
      tone(bus, t + at, wave, f, to, len, vol * v, attack, hold);
    const puff = (f, to, len, vol, at = 0, attack = .003, hold = false) =>
      air(bus, t + at, f, to, len, vol * v, attack, 0, hold);
    const run = (wave, notes, gap, len, vol, at = 0) => notes.forEach((key, i) => {
      if (key) bend(wave, hz(key), hz(key), len, vol, at + gap * i, .005, wave === 'brass');
    });
    function bell(key, at = 0, vol = .18, len = .57) {
      const f = hz(key);
      bend('glass', f, f, len, vol, at);
      bend('sine', f * 2.65, f * 2.65, len * .43, vol * .25, at);
    }
    function hit(f, len = .29, at = 0) {
      bend('bass', f * 2.7, f, len, .34, at);
      puff(1650, 230, len * .58, .35, at);
    }
    function metal(f, at = 0) {
      [1, 1.49, 2.38, 3.91].forEach((r, i) => bend('sine', f * r, f * r * .995, .55 - i * .107, .14 / (1 + i), at));
      puff(5400, 1100, .095, .26, at);
    }
    const pitch = random(.94, 1.06);
    switch (name) {
      case 'ui': bend('wood', 545, 770, .097, .16); break;
      case 'join': run('keys', [62, 69, 73], .066, .31, .2); bell(76, .21); break;
      case 'count': hit(92, .2); bell(n === 1 ? 76 : n === 2 ? 73 : 69, 0, .22, .34); break;
      case 'go': puff(900, 5200, .38, .26); run('brass', [69, 74, 81], .07, .22, .16); break;
      case 'tick': {
        const f = n <= 3 ? 1080 : 790;
        bend('wood', f, f * .89, .124, .18);
        puff(4400, 1500, .063, .22);
        if (n <= 3) bell(86, .115, .125, .21);
        break;
      }
      case 'horn': hit(76); run('brass', [50, 57, 62], .018, .32, .13); break;
      case 'win':
        hit(66, .5, .18);
        run('brass', [62, 66, 69, 0, 73, 74], .115, .21, .19, .18);
        run('brass', [54, 57, 62, 0, 64, 66], .115, .21, .115, .18);
        run('keys', [57, 62, 66, 69, 74, 78, 81], .055, .65, .145, .89);
        run('organ', [50, 57, 66, 71], .016, .98, .103, 1.1);
        bell(86, 1.28, .14, 1.1); puff(4900, 1800, .88, .18, 1.1); break;
      case 'lose': run('reed', [69, 66, 62, 0, 61], .165, .37, .145, .2); bend('bass', 147, 110, .7, .21, .85); break;
      case 'deny': run('reed', [57, 51], .097, .23, .16); break;
      case 'dive': puff(610, 3600, .28, .42, 0, .06, true); bend('sine', 285 * pitch, 640, .23, .115, 0, .04); break;
      case 'dash': puff(460, 5100, .37, .4, 0, .08, true); bend('reed', 180, 910, .28, .15, 0, .045, true); break;
      case 'thud': hit(83 * pitch); break;
      case 'lastGuess':
        puff(350, 3400, .58, .25, 0, .18, true);
        bend('veil', 110, 146, 2.85, .12, 0, .32, true);
        for (const at of [0, .72, 1.33, 1.83, 2.21, 2.48]) hit(65, .2, at);
        break;
      case 'catch': hit(88); puff(3200, 900, .46, .38); run('wood', [62, 69, 74], .053, .28, .2); break;
      case 'chime': bell(81); bell(88, .097, .14); break;
      case 'power': run('prism', [62, 66, 69, 73, 76], .052, .32, .154); bell(81, .3); break;
      case 'zap': bend('growl', 980 * pitch, 73, .29, .19); puff(4600, 610, .24, .29); break;
      case 'pick': {
        const f = hz(69 + [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, Math.max(0, n - 1))]);
        bend('wood', f * .72, f, .145, .21, 0, .003, true); break;
      }
      case 'drop': bend('wood', 385 * pitch, 142, .18, .2); puff(940, 430, .132, .22); break;
      case 'shake':
        for (let i = 0; i < 5; i++) puff(random(2200, 5200), 1100, .14, .23, i * .069, .03);
        run('wood', [76, 69, 64], .116, .19, .129); break;
      case 'ripe': bell(86, 0, .2, .35); break;
      case 'whistle': bend('sine', 1120, 1610, .156, .14, 0, .02, true); bend('sine', 1550, 1190, .245, .13, .19, .012, true); break;
      case 'alarm': run('brass', [76, 69, 76, 69], .133, .168, .157); metal(860); break;
      case 'beat':
        for (const [at, f, vol] of [[0, 85, .39], [.133, 73, .28]]) {
          bend('bass', f * 1.55, f, .159, vol, at, .014);
          bend('sine', f * 3, f * 2.65, .112, vol * .34, at, .012);
        } break;
      case 'thunder': puff(4600, 370, .29, .42); puff(620, 92, 1.65, .82, .058, .14, true); hit(48, .8, .092); break;
      case 'sizzle': puff(6100, 2300, .47, .31, 0, .05, true); bend('sine', 1350, 440, .4, .086); break;
      case 'grab': bend('veil', 189, 577, .44, .18, 0, .07, true); bend('veil', 196, 540, .52, .14, 0, .08, true); puff(850, 2500, .48, .35); break;
      case 'saved': bell(74); bell(81, .095); break;
      case 'faint': bend('veil', 540, 81, .84, .22, 0, .03, true); puff(2100, 190, .73, .32); break;
      case 'revive': run('keys', [62, 69, 74, 78], .069, .4, .18); bell(81, .29, .12); break;
      case 'banish': puff(730, 6400, .65, .31, 0, .12, true); bell(81); bell(86, .11); break;
      case 'gate': hit(59, .53); metal(181, .021); metal(257, .148); break;
      case 'open': puff(420, 1660, .36, .36, 0, .06, true); metal(328, .19); break;
      case 'flare': bend('sine', 515, 1210, .28, .15, 0, .023, true); bell(86, .24); break;
      case 'sand': puff(3400, 780, .28, .43, 0, .03, true); puff(1100, 410, .23, .37, .19); break;
      case 'curse': run('lute', [70, 69, 65, 58], .082, .36, .2); bend('growl', 189, 62, .52, .18); break;
      case 'relic': metal(436); run('lute', [57, 64, 69, 73, 76], .066, .41, .19); bell(81, .37); break;
      case 'fall': case 'bigFall': {
        const big = name === 'bigFall';
        bend('prism', big ? 980 : 1300, big ? 96 : 260, big ? 1 : .58, .147, 0, .11, true);
        puff(4600, 520, big ? 1 : .6, .38, 0, .19, true);
        if (big) bend('growl', 380, 73, 1, .18, 0, .17, true);
        break;
      }
      case 'impact': case 'crash':
        hit(54, .52); puff(3800, 170, .57, .48);
        if (name === 'crash') { hit(42, .83, .11); puff(830, 98, 1.12, .67, .04, .094, true); }
        break;
      case 'shard': bell(83, 0, .148, .38); bell(90, .068, .098, .37); break;
      case 'frenzy': run('prism', [62, 69, 74, 69, 74, 81], .073, .23, .18); break;
      case 'fire': hit(108 * pitch, .22); puff(2500, 720, .17, .32); break;
      case 'bolt': bend('prism', 740 * pitch, 310, .145, .12); break;
      case 'clank': metal(373 * pitch); hit(117, .16); break;
      case 'block': metal(638 * pitch); bend('sine', 410, 1070, .18, .13); break;
      case 'windup': bend('growl', 78, 365, .53, .185, 0, .17, true); puff(340, 2900, .52, .34, 0, .17, true); break;
      case 'stomp': hit(43, .8); metal(127); puff(1300, 135, .8, .56); hit(67, .36, .16); break;
    }
  }
  const cooldown = { bolt: .11, clank: .11, block: .115, fire: .105, impact: .095, ripe: .19, sizzle: .19, deny: .16, win: 1, lose: 1 };
  const important = new Set(['go', 'tick', 'horn', 'alarm', 'win', 'lose', 'beat', 'windup', 'bigFall', 'gate', 'curse']);
  function play(name, v = 1, n = 1) {
    if (!ctx || ctx.state !== 'running' || document.hidden) return;
    const t = ctx.currentTime;
    if (t - (last.get(name) ?? -Infinity) < (cooldown[name] || .06)) return;
    last.set(name, t);
    if (name === 'tick' || name === 'frenzy') rush = true;
    if (important.has(name)) dip(t);
    cue(name, v, n, t + .004);
  }
  self.SFX = {
    unlock, play, music: setSong,
    ready: () => ctx?.state === 'running',
    mix(on, volume) {
      if (enabled === on && level === volume) return;
      enabled = on;
      level = volume;
      if (!ctx) return;
      music.gain.setTargetAtTime(on ? .72 : 0, ctx.currentTime, .026);
      fx.gain.setTargetAtTime(volume, ctx.currentTime, .015);
    }
  };
})();
