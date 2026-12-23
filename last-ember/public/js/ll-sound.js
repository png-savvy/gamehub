// Last Light's sound: recorded guns, creatures and places, and a small orchestra playing a live score.
// audio.js owns the mixer, the clock and the menus; it hands them over as `kit` and asks this file to play.
// Nothing is fetched until a device picks one of the two styles ('field' guns, 'lastlight' music). Until a pack
// has arrived (or if it never does) every call answers false and audio.js plays its own synthesized version.
// The packs are baked by tools/lastlight/sound.py.
(function (root) {
  'use strict';
  const SND = '460b437307';        // fingerprint of the packs, written by tools/lastlight/stamp.py
  const PHONE = /Android|iPhone|iPad|Mobile/i.test((root.navigator && navigator.userAgent) || '');
  const R = (a, b) => a + Math.random() * (b - a);

  // level, how far the pitch wanders, share sent to the outdoor echo
  const FX = {
    pistol: [0.293, 0.04, 0.12], smg: [0.205, 0.05, 0.08], rifle: [0.268, 0.04, 0.14], shotgun: [0.484, 0.03, 0.22], sniper: [0.514, 0.02, 0.3],
    minigun: [0.155, 0.05, 0.05], turret: [0.078, 0.05, 0.07], cannon: [0.324, 0.05, 0.25], launcher: [0.318, 0.05, 0.15], leviathan: [0.673, 0.03, 0.35],
    flame: [0.038, 0.08, 0.04], cryo: [0.128, 0.06, 0.12], saw: [0.139, 0.05, 0.12], rail: [0.369, 0.03, 0.25], arc: [0.172, 0.08, 0.1],
    hit: [0.165, 0.14, 0], die: [0.19, 0.1, 0.1], groan: [0.061, 0.12, 0.45], scream: [0.193, 0.07, 0.3], boss: [0.492, 0.02, 0.4], elite: [0.312, 0.04, 0.4],
    charge: [0.146, 0.05, 0.25], wyrm: [0.409, 0.03, 0.35], gorewyrm: [0.46, 0.03, 0.35], wyrmDie: [0.458, 0.02, 0.35], sever: [0.32, 0.05, 0.25],
    split: [0.368, 0.08, 0.1], brood: [0.234, 0.08, 0.15], acid: [0.155, 0.1, 0.08], leap: [0.046, 0.1, 0.1], land: [0.163, 0.08, 0.1], surface: [0.213, 0.06, 0.25],
    raise: [0.218, 0.05, 0.3], shrug: [0.104, 0.08, 0.1], explosion: [0.746, 0.06, 0.3], structHit: [0.271, 0.1, 0.08], structDie: [0.549, 0.05, 0.2],
    build: [0.429, 0.05, 0.1], slam: [0.793, 0.02, 0.3], stomp: [0.457, 0.05, 0.2], spikes: [0.338, 0.08, 0.06], crit: [0.106, 0.08, 0.05], ricochet: [0.051, 0.1, 0.3],
    reload: [0.409, 0.04, 0.05], swap: [0.208, 0.05, 0], dry: [0.409, 0.04, 0], sell: [0.23, 0.05, 0.03], deny: [0.127, 0, 0], hurt: [0.354, 0.06, 0.04],
    fireHit: [0.289, 0.06, 0.1], fireOut: [0.507, 0, 0.3], tarFire: [0.119, 0.06, 0.12], hellStart: [0.531, 0, 0.2], emp: [0.307, 0.02, 0.2], sunOn: [0.409, 0, 0.25],
    nightStart: [0.465, 0, 0], dawn: [0.431, 0, 0], over: [0.497, 0, 0], fireLow: [0.47, 0, 0], down: [0.454, 0, 0], revive: [0.319, 0, 0], heal: [0.125, 0, 0],
    join: [0.183, 0, 0], buy: [0.169, 0, 0], supply: [0.315, 0, 0], nova: [0.859, 0, 0.2],
  };

  // ---------------------------------------------------------------- the score
  // D minor, eight bars that never quite resolve: the tune climbs toward the light and falls back a semitone short.
  const SONG = [
    { b: 38, v: [57, 62, 65] }, { b: 34, v: [58, 62, 65] }, { b: 31, v: [58, 62, 67] }, { b: 33, v: [57, 61, 64] },
    { b: 41, v: [57, 60, 65] }, { b: 36, v: [55, 60, 64] }, { b: 34, v: [58, 62, 65] }, { b: 33, v: [57, 61, 67] }];
  const TUNE = [                                       // [16th, note, length in 16ths]
    [[0, 62, 6], [6, 64, 2], [8, 65, 8]], [[0, 62, 6], [6, 65, 2], [8, 69, 8]], [[0, 67, 10], [10, 65, 2], [12, 62, 4]], [[0, 64, 12], [12, 61, 4]],
    [[0, 65, 6], [6, 67, 2], [8, 69, 8]], [[0, 72, 6], [6, 67, 2], [8, 64, 8]], [[0, 65, 6], [6, 62, 2], [8, 58, 8]], [[0, 57, 9], [10, 61, 6]]];
  const SIEGE = [{ b: 38, v: [50, 57, 62] }, { b: 38, v: [50, 57, 65] }, { b: 34, v: [50, 58, 65] }, { b: 33, v: [49, 57, 64] },
    { b: 38, v: [50, 57, 62] }, { b: 39, v: [51, 58, 63] }, { b: 43, v: [50, 58, 62] }, { b: 33, v: [49, 57, 64] }];     // the sixth bar leans on E flat

  root.LLSound = function (kit) {
    const packs = { field: { got: null, busy: false, n: 0, all: 0, fail: 0 }, score: { got: null, busy: false, n: 0, all: 0, fail: 0 } };
    let table = null;
    const url = (f) => (root.LE_BASE || '') + '/ll/' + f + (SND ? '?v=' + SND : '');
    const need = (r) => { if (!r.ok) throw new Error('sound ' + r.status); return r; };
    // a phone keeps two takes of each sound and leaves the quiet background beds out: its speaker loses them anyway
    const skip = (n) => PHONE && (/^(wind2|birds|crickets|horde|over)$/.test(n) || /^(pistol|smg|rifle|minigun|turret|hit|die|groan|structHit)[3-9]$/.test(n));
    async function load(which) {
      const p = packs[which];
      if (p.got || p.busy || p.fail > 3) return;
      p.busy = true;
      try {
        if (!table) table = await fetch(url('sound.json')).then(need).then((r) => r.json());
        const blob = await fetch(url(which + '.pak')).then(need).then((r) => r.arrayBuffer());
        const got = {}, todo = Object.keys(table[which]).filter((n) => !skip(n)); p.all = todo.length; p.n = 0;
        const work = async () => {
          while (todo.length) {
            const n = todo.shift(), [at, len, dur, midi, a, b] = table[which][n];
            const buf = await new Promise((ok, no) => { const q = kit.ac().decodeAudioData(blob.slice(at, at + len), ok, no); if (q && q.catch) q.catch(no); });
            // browsers disagree about the silence an mp3 starts with: find the sound itself
            const d = buf.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < 0.0015) i++;
            got[n] = { buf, at: Math.max(0, i / buf.sampleRate - 0.001), dur, midi, a, b }; p.n++;
          }
        };
        await Promise.all([work(), work(), work(), work()]);
        const sets = {}; for (const n in got) { const k = n.replace(/\d+$/, ''); (sets[k] = sets[k] || []).push(got[n]); }
        p.got = sets;
      } catch (e) { p.fail++; kit.err(e); setTimeout(() => { p.busy = false; }, 4000 * p.fail); return; }
      p.busy = false;
    }
    const want = (which) => { if (!packs[which].got) load(which); return packs[which].got; };

    // ---------------------------------------------------------------- effects
    const lastTake = {};
    function effect(name, pan, gain) {
      const set = want('field'), o = FX[name];
      if (!set || !o || !set[name]) return false;
      const takes = set[name], ac = kit.ac();
      let i = (Math.random() * takes.length) | 0; if (takes.length > 1 && i === lastTake[name]) i = (i + 1) % takes.length;
      lastTake[name] = i;
      const d = kit.dest(kit.sfx(), pan, o[2]), src = ac.createBufferSource(); src.buffer = takes[i].buf;
      src.playbackRate.value = 1 + R(-o[1], o[1]);
      d.gain.value = o[0] * gain * R(0.9, 1.06);
      src.connect(d); src.start(0, takes[i].at); src.onended = () => d.disconnect();
      return true;
    }

    // ---------------------------------------------------------------- places: beds that fade with the hour and the size of the horde
    const beds = {};
    function bed(name, level, pan, rate) {
      const ac = kit.ac(), set = packs.field.got; let b = beds[name];
      if (!b) {
        if (!level || !set || !set[name]) return;
        const s = set[name][0], src = ac.createBufferSource(), g = kit.dest(kit.sfx(), pan || 0, 0); src.buffer = s.buf; src.loop = true;
        src.loopStart = s.at; src.loopEnd = Math.min(s.buf.duration, s.at + s.dur); src.playbackRate.value = rate || 1; g.gain.value = 0;
        src.connect(g); src.start(0, s.at + Math.random() * s.dur * 0.8); b = beds[name] = { src, g, level: 0, off: 0 };
      }
      if (Math.abs(level - b.level) > 0.004 || (!level && b.level)) { b.level = level; b.g.gain.setTargetAtTime(level, ac.currentTime, level ? 1.4 : 0.25); b.off = level ? 0 : ac.currentTime + 2; }
      if (!level && b.off && ac.currentTime > b.off) { b.src.stop(); b.g.disconnect(); delete beds[name]; }
    }
    function landscape(on, m) {
      if (on && !want('field')) return false;
      const night = m.mode === 'night', day = m.mode === 'day', I = m.intensity;
      bed('wind', on ? (night ? 0.075 : 0.05) : 0, -0.25);
      bed('wind2', on && night ? 0.05 + (m.blood ? 0.05 : 0) : 0, 0.4, m.blood ? 0.7 : 0.86);
      bed('fire', on ? (day ? 0.12 : 0.2) : 0, 0);
      bed('birds', on && day ? 0.022 : 0, 0.35);
      bed('crickets', on && (night && !m.blood && I < 0.35) ? 0.016 * (1 - I * 2.6) : 0, -0.5);       // they go quiet when something is coming
      bed('horde', on && night ? Math.round(Math.min(1, I * 1.25) * 20) / 20 * 0.15 : 0, 0.1);
      return true;
    }

    // ---------------------------------------------------------------- instruments
    let level = 1;      // the whole orchestra: it steps back as it grows, or the climax would bury the guns
    const near = (set, midi) => set.reduce((a, b) => (Math.abs(b.midi - midi) < Math.abs(a.midi - midi) ? b : a));
    // a held note: the recording's own attack, then its loop, shaped by a bow
    function held(inst, midi, t, len, vol, pan, wet, att, rel) {
      const ac = kit.ac(), s = near(packs.score.got[inst], midi), src = ac.createBufferSource(), g = ac.createGain(), d = kit.dest(kit.mus(), pan, wet);
      const rate = Math.pow(2, (midi - s.midi) / 12); src.buffer = s.buf; src.playbackRate.value = rate; src.loop = true; src.loopStart = s.at + s.a; src.loopEnd = s.at + s.b;
      const up = Math.min(att, len * 0.5); vol *= level;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + up); g.gain.setValueAtTime(vol, Math.max(t + up, t + len - rel * 0.4)); g.gain.linearRampToValueAtTime(0, t + len + rel * 0.6);
      src.connect(g); g.connect(d); src.start(t, s.at + (att < 0.3 ? 0.12 : 0)); src.stop(t + len + rel * 0.6 + 0.05); src.onended = () => d.disconnect();
    }
    function pluck(inst, midi, t, vol, pan, wet) {
      const ac = kit.ac(), s = near(packs.score.got[inst], midi), src = ac.createBufferSource(), d = kit.dest(kit.mus(), pan, wet);
      src.buffer = s.buf; src.playbackRate.value = Math.pow(2, (midi - s.midi) / 12); d.gain.value = vol * level; src.connect(d); src.start(t, s.at); src.onended = () => d.disconnect();
    }
    function strike(inst, i, t, vol, pan, wet, rate) {
      const ac = kit.ac(), set = packs.score.got[inst], src = ac.createBufferSource(), d = kit.dest(kit.mus(), pan, wet), s = set[i % set.length];
      src.buffer = s.buf; src.playbackRate.value = rate || 1; d.gain.value = vol * level; src.connect(d); src.start(t, s.at); src.onended = () => d.disconnect();
    }

    let bossSince = -1, heat = 0;
    function score(t, step, mode, m, bpm) {
      if (!want('score')) return false;
      const bar = Math.floor(step / 16), s = step % 16, six = 15 / bpm, barLen = six * 16, hash = kit.hash, human = (hash(step * 31) - 0.5) * 0.014;
      const at = Math.max(kit.ac().currentTime, t + human);
      if (mode !== 'night') { bossSince = -1; heat = 0; level = 1; return calm(at, bar, s, six, barLen, mode, step); }
      heat += (Math.max(m.intensity, m.boss ? 0.75 : 0, m.blood ? 0.35 : 0) - heat) * (m.intensity > heat ? 0.06 : 0.02);      // it winds up fast and lets go slowly
      level = 0.9 - 0.42 * heat;
      const I = heat, c = SIEGE[bar % 8], phrase = Math.floor(bar / 8), dread = m.boss || m.blood;
      if (m.boss && bossSince < 0 && !s) { bossSince = bar; strike('gong', 0, t, 0.5, 0, 0.5, 0.8); strike('bd', 2, t, 0.9, 0, 0.4); }
      if (!m.boss) bossSince = -1;
      if (!s) {
        held('bass', c.b, t, barLen, 0.2 + I * 0.1, 0.05, 0.25, 0.25, 0.6);
        if (I > 0.18) for (let i = 0; i < 3; i++) if (i < 2 || I > 0.4) held('trem', c.v[i] + (i === 2 && I > 0.6 ? 12 : 0), t, barLen, (0.07 + I * 0.13) * (i ? 0.8 : 1), [-0.4, 0.35, -0.1][i], 0.45, 0.5, 0.5);
        if (dread) { held('cello', c.b + 12, t, barLen, 0.2, -0.2, 0.3, 0.06, 0.3); held('trem', c.v[0] + 13, t, barLen, 0.05 + (m.boss ? 0.05 : 0), 0.5, 0.6, 1.2, 0.8); }
        if (m.boss && (bar - bossSince) % 8 === 4) strike('bowed', 0, t, 0.09, 0.4, 0.7, 0.5);
        if (I > 0.5 && bar % 8 === 7) strike('cymbal', 0, Math.max(kit.ac().currentTime, t + barLen - 3.6), 0.13 + I * 0.1, 0.3, 0.4, 1.1);
      }
      // the pulse: two beats of a heart, a little closer together as they come nearer
      if (s === 0 || s === 3 || (I > 0.4 && (s === 8 || s === 11))) strike('mute', s, at, (s % 8 ? 0.2 : 0.34) + I * 0.12, 0, 0.18, 0.82);
      // low strings, 3 + 3 + 2 and then some
      const on = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0][s] || (I > 0.55 && s % 2 === 0) || (I > 0.8 && s > 11);
      if (on && I > 0.06) pluck('pizz', [c.b + 12, c.v[0], c.v[1], c.b + 12, c.v[0], c.v[2] - 12][Math.floor(hash(bar % 4 * 16 + s) * 6)], at, 0.24 + I * 0.24 + (s % 8 ? 0 : 0.08), -0.25 + (s % 3) * 0.12, 0.28);
      // drums come in by weight
      if (I > 0.22 && (s === 0 || s === 6 || (s === 12 && I > 0.45) || (s === 10 && m.boss))) strike('bd', I > 0.65 ? 2 : I > 0.4 ? 1 : 0, at, (s ? 0.34 : 0.55) + I * 0.25, 0, 0.3);
      if (I > 0.38 && (s === 4 || s === 12 || (I > 0.62 && s % 4 === 3))) strike('frame', s, at, s % 4 ? 0.13 : 0.24 + I * 0.1, 0.35, 0.3);
      if (I > 0.5 && (bar % 4 === 3 || m.boss) && s >= 10) strike('tom', s, at, 0.09 + (s - 10) * 0.035 + (m.boss ? 0.05 : 0), -0.45 + (s - 10) * 0.16, 0.35, 0.8 + (s - 10) * 0.045);
      if (I > 0.3 && s % 2 === 0) strike('shake', s / 2, at, 0.05 + I * 0.06, 0.5, 0.1);
      if (I > 0.6 && [2, 5, 9, 14].includes(s)) strike('logs', 0, at, 0.12, -0.55, 0.3, s === 5 ? 1.12 : 0.94);
      // over the top of it, the day's tune comes back an octave down in the cellos
      if (I > 0.5 && phrase % 2) for (const n of TUNE[bar % 8]) if (n[0] === s) held('cello', n[1] - 12, at, n[2] * six, 0.24 + I * 0.1, 0.18, 0.4, 0.05, 0.25);
      if (I > 0.72 && phrase % 2) for (const n of TUNE[bar % 8]) if (n[0] === s) held('violin', n[1], at, n[2] * six, 0.13, -0.35, 0.55, 0.12, 0.35);
      return true;
    }
    function calm(t, bar, s, six, barLen, mode, step) {
      const c = SONG[bar % 8], end = mode === 'over', phrase = Math.floor(bar / 8) % 4, hash = kit.hash, tune = TUNE[bar % 8];
      const part = end ? 9 : mode === 'menu' ? [1, 2, 1, 0][phrase] : phrase;          // 0 harp and air, 1 cello, 2 violin, 3 almost nothing
      if (!s) {
        held('bass', c.b, t, barLen, end ? 0.2 : 0.1, 0, 0.3, 0.9, 1);
        if (part !== 3 || bar % 2 === 0) c.v.forEach((n, i) => { held(i === 2 ? 'viola' : i ? 'violin' : 'cello', n, t + i * 0.05, barLen, (end ? 0.06 : 0.1) * (part === 3 ? 0.7 : 1), [-0.45, 0.4, -0.05][i], 0.6, 1.3, 1.4); });
        if ((part === 0 || part === 2) && bar % 4 === 0) pluck('vibe', c.v[2] + 12, t, 0.09, 0.3, 0.7);
      }
      if (part === 1 || end) for (const n of tune) if (n[0] === s && (!end || bar % 8 < 4)) held('cello', n[1] - (end ? 12 : 0), t, n[2] * six * 1.02, end ? 0.3 : 0.27, 0.12, 0.45, 0.14, 0.4);
      if (part === 2) for (const n of tune) if (n[0] === s && n[2] > 3) held('violin', n[1] + 12, t, n[2] * six, 0.085, -0.28, 0.75, 0.4, 0.7);
      if (part === 3 || end) { if (s === 0 || (s === 10 && hash(bar) > 0.5)) pluck('harp', c.v[s ? 2 : 0], t, 0.2, -0.3, 0.6); return true; }
      // the harp walks through the chord and sometimes loses its place
      if (s % 2 === 0) {
        const up = [c.b + (c.b < 36 ? 12 : 0), c.v[0] - 12 + (c.v[0] < 57 ? 12 : 0), c.v[0], c.v[1], c.v[2], c.v[1], c.v[0] + 12, c.v[2]][s / 2];
        if (!s || hash(step * 7 + 3) > (part === 1 ? 0.45 : 0.22)) pluck('harp', up, t, (s ? 0.17 : 0.25) * (0.8 + hash(step) * 0.4), -0.34 + (s / 16) * 0.3, 0.5);
      }
      return true;
    }
    return { effect, landscape, score, load, ready: (w) => !!packs[w].got, info: () => ({ field: packs.field.n + '/' + packs.field.all, score: packs.score.n + '/' + packs.score.all, beds: Object.keys(beds) }) };
  };
})(window);
