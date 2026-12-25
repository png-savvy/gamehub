// Rival Park - COPYCAT CARNIVAL (rules). A crowd of identical masked dancers mills about the plaza. One of them is
// the Copycat (phone): only that phone shows which one. The Copycat lifts gems off the pedestals while blending in;
// the Guards watch the crowd on the big screen and unmask whoever they suspect. Unmask an innocent and it costs them.
(function (RP) {
  'use strict';
  const W = 31, H = 19;
  const MAP = RP.makeGrid(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) MAP.c[y * W + x] = x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 1 : 0;
  const solid = (x, y, w, h, tag) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) MAP.c[j * W + i] = 1; MAP.tagRect(x, y, w, h, tag); };
  const PEDS = [[5, 4], [15, 3], [25, 4], [5, 14], [15, 15], [25, 14]];
  for (const p of PEDS) solid(p[0], p[1], 1, 1, 2);
  solid(14, 8, 3, 3, 3);                                                                   // the fountain
  for (const b of [[9, 6, 2, 1], [20, 6, 2, 1], [9, 12, 2, 1], [20, 12, 2, 1], [3, 9, 2, 1], [26, 9, 2, 1], [10, 9, 1, 1], [20, 9, 1, 1]]) solid(b[0], b[1], b[2], b[3], 1);   // planters

  const K = {
    R: 0.36, WALK: 2.5, GSPEED: 4.3, BOT: 0.9, TIME: 150,
    CROWD: [0, 17, 20, 24, 26, 32, 37, 41, 44],                   // decoys by number of Guards, excluding the Copycat
    NEED: [0, 5, 4, 4, 4, 4, 4, 4, 4], STEAL_T: 1.1, STEAL_R: 1.4,          // hold A beside a gem this long
    REPLAY: { span: 1.25, freeze: 2.5, verdict: 3, expose: 4.4, caughtEnd: 5.4, fooledEnd: 7.6 },
    STRIKES: 3, REACH: 1.3, ARC: 1.25, STUN: 2.2, UCD: 0.9,
    WHISTLE_R: 4.5, WHISTLE_N: 4, WHISTLE_CD: 9, SPOOK_T: 1.5, SPOOK_V: 1.8,
    SEE: 7.5,                                     // how far a robot Guard notices who stood by a robbed pedestal
  };

  function create(cfg) {
    const rnd = RP.rng(cfg.seed || 1), g = MAP;
    const total = Math.round(K.TIME * ((cfg.opts && cfg.opts.len) || 1));
    const n = K.CROWD[Math.min(8, cfg.team.length)], need = K.NEED[Math.min(8, cfg.team.length)];
    const ids = Array.from({ length: n + 1 }, (_, i) => i + 1);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
    const far = (x, y) => Math.hypot(x - 15.5, y - 9.5) > 4.5;
    const M = ids.map((id) => { const p = RP.randFloor(g, rnd, far); return { id, x: p.x, y: p.y, vx: 0, vy: 0, a: rnd() * 6.28, sp: 0, out: 0, npc: { tx: p.x, ty: p.y, wait: rnd() * 2, spook: 0, ped: -1 } }; });
    const T = M[0];                                                            // ids are shuffled, so slot 0 gives nothing away
    T.npc = null; T.inp = { mx: 0, my: 0, a: false }; T.pa = false; T.bot = cfg.solo.bot ? { tx: T.x, ty: T.y, wait: 1, ped: -1 } : null;
    M.sort((a, b) => a.id - b.id);
    const gs = [[13, 7.5], [18, 7.5], [13, 11.5], [18, 11.5]];
    const G = cfg.team.map((p, i) => ({ id: p.id, name: p.name, x: gs[i % 4][0], y: gs[i % 4][1], vx: 0, vy: 0, a: i % 2 ? 0 : Math.PI, sp: 0, inp: { mx: 0, my: 0, a: false }, pa: false, stun: 0, cd: 0,
      bot: p.bot ? { sus: new Map(), tx: gs[i % 4][0], ty: gs[i % 4][1], wait: 1 + rnd() * 2, think: 0 } : null }));
    const S = { g, K, M, G, T, time: total, total, t: 0, ev: [], over: null, gems: PEDS.map(() => 1), stolen: 0, wrong: 0, prog: 0, at: -1, wcd: 3, lastTick: 99 };
    const byId = new Map(G.map((c) => [c.id, c])); byId.set(cfg.solo.id, T);
    S.swap = RP.swap(G, byId);
    S.setInput = (id, inp) => { const e = byId.get(id); if (e && !e.bot) { e.inp.mx = +inp.mx || 0; e.inp.my = +inp.my || 0; e.inp.a = !!inp.a; } };
    const emit = (k, o) => S.ev.push(Object.assign({ k }, o));
    const pc = (i) => ({ x: PEDS[i][0] + 0.5, y: PEDS[i][1] + 0.5 });
    const live = () => M.filter((m) => !m.out);

    function pick(b, m) {                         // where a dancer wanders next: often up to a pedestal to admire the gem
      if (rnd() < 0.5) {
        const i = Math.floor(rnd() * PEDS.length), c = pc(i);
        for (let k = 0; k < 8; k++) {
          const a = rnd() * 6.28, x = c.x + Math.cos(a) * 1.05, y = c.y + Math.sin(a) * 1.05;
          if (!g.solid(Math.floor(x), Math.floor(y))) { b.tx = x; b.ty = y; b.ped = i; return; }
        }
      }
      const p = RP.randFloor(g, rnd); b.tx = p.x + (rnd() - 0.5) * 0.6; b.ty = p.y + (rnd() - 0.5) * 0.6; b.ped = -1;
    }
    function dancer(m, dt) {
      const b = m.npc;
      if (b.spook > 0) { b.spook -= dt; const v = RP.goTo(g, m, b.tx, b.ty); RP.drive(g, m, v.x, v.y, K.WALK * K.SPOOK_V, dt, K.R); if (b.spook <= 0) b.wait = 0.4 + rnd(); return; }
      if (b.wait > 0) { b.wait -= dt; RP.drive(g, m, 0, 0, 0, dt, K.R); if (b.ped >= 0) m.a = RP.angLerp(m.a, Math.atan2(pc(b.ped).y - m.y, pc(b.ped).x - m.x), Math.min(1, dt * 6)); if (b.wait <= 0) pick(b, m); return; }
      if (Math.hypot(b.tx - m.x, b.ty - m.y) < 0.3) { b.wait = b.ped >= 0 ? 1.2 + rnd() * 2.6 : rnd() < 0.6 ? 0.4 + rnd() * 1.8 : 0.05; return; }
      const v = RP.goTo(g, m, b.tx, b.ty); RP.drive(g, m, v.x, v.y, K.WALK, dt, K.R);
    }
    function nearGem() { let best = -1, bd = K.STEAL_R; for (let i = 0; i < PEDS.length; i++) if (S.gems[i]) { const d = RP.dist(pc(i), T); if (d < bd) { bd = d; best = i; } } return best; }
    function botThief(dt) {                       // acts like a dancer, but lifts the gem when no Guard is breathing down its neck
      const b = T.bot; T.inp.a = false; T.inp.mx = 0; T.inp.my = 0;
      let gd = 99; for (const c of G) if (c.stun <= 0) gd = Math.min(gd, RP.dist(c, T));
      if (b.wait > 0) {
        b.wait -= dt;
        if (b.ped >= 0 && S.gems[b.ped] && nearGem() === b.ped && gd > 3 && b.wait < b.hold) T.inp.a = true;
        if (b.wait <= 0) { const open = PEDS.map((_, i) => i).filter((i) => S.gems[i]); pick(b, T); if (rnd() < 0.65 && open.length) { const i = open[Math.floor(rnd() * open.length)], c = pc(i); for (let k = 0; k < 8; k++) { const a = rnd() * 6.28, x = c.x + Math.cos(a) * 1.05, y = c.y + Math.sin(a) * 1.05; if (!g.solid(Math.floor(x), Math.floor(y))) { b.tx = x; b.ty = y; b.ped = i; break; } } } }
        return;
      }
      if (Math.hypot(b.tx - T.x, b.ty - T.y) < 0.3) { b.wait = b.ped >= 0 ? 2.2 + rnd() * 2 : 0.4 + rnd() * 1.5; b.hold = b.wait - 0.3 - rnd() * 0.6; return; }
      const v = RP.goTo(g, T, b.tx, b.ty); T.inp.mx = v.x; T.inp.my = v.y;
    }
    function noticed(i) {                         // robot Guards: the thief was one of the dancers beside that pedestal
      const c = pc(i), near = new Set(live().filter((m) => RP.dist(m, c) < K.STEAL_R + 0.3).map((m) => m.id));
      for (const q of G) if (q.bot) {
        const b = q.bot;
        if (RP.dist(q, c) > K.SEE || q.stun > 0) { b.tx = c.x; b.ty = c.y + 1.2; b.wait = 0; continue; }          // only heard it: go and look
        for (const m of live()) { if (near.has(m.id)) b.sus.set(m.id, (b.sus.get(m.id) || 0) + 1); else if (rnd() < 0.6) b.sus.delete(m.id); }
        b.think = 0.8 + rnd() * 1.2;
      }
    }
    function botGuard(c, dt) {
      const b = c.bot; c.inp.a = false; c.inp.mx = 0; c.inp.my = 0;
      if (b.think > 0) { b.think -= dt; return; }
      let top = null, ts = 0, ties = 0;
      for (const m of live()) { const s = b.sus.get(m.id) || 0; if (s > ts) { ts = s; top = m; ties = 1; } else if (s === ts && s > 0) ties++; }
      if (top && (ts >= 2 || ties === 1 || S.time < 25)) {
        const d = RP.dist(c, top);
        if (d > K.REACH * 0.75) { const v = RP.goTo(g, c, top.x, top.y); c.inp.mx = v.x; c.inp.my = v.y; }
        else { c.a = Math.atan2(top.y - c.y, top.x - c.x); c.inp.a = !c.pa && c.cd <= 0; }
        return;
      }
      if (b.wait > 0) { b.wait -= dt; return; }
      if (Math.hypot(b.tx - c.x, b.ty - c.y) < 0.5) { b.wait = 1.5 + rnd() * 3; const open = PEDS.map((_, i) => i).filter((i) => S.gems[i]); const p = pc(open[Math.floor(rnd() * open.length)] || 0); const f = RP.randFloor(g, rnd, (x, y) => Math.hypot(x - p.x, y - p.y) < 3.5); b.tx = f.x; b.ty = f.y; return; }
      const v = RP.goTo(g, c, b.tx, b.ty); c.inp.mx = v.x; c.inp.my = v.y;
    }

    // Keep a short, anonymous recording only while the last guess is in play.
    // The server plays it back on the normal snapshot stream, including for late viewers.
    const reel = [], timing = K.REPLAY;
    let replay = null;
    function caught(c) {
      return { winner: 'team', reason: 'unmasked', by: c.id, who: T.id,
        stats: { need, stolen: S.stolen, wrong: S.wrong, left: Math.ceil(S.time) } };
    }
    function record() {
      reel.push({ t: S.t, frame: S.snap('team') });
      while (reel.length > 2 && reel[1].t < S.t - timing.span) reel.shift();
    }
    function playback() {
      const { age, pick, guard } = replay;
      const start = Math.max(reel[0].t, S.t - timing.span);
      const at = start + (S.t - start) * Math.min(1, age / timing.freeze);
      let i = 1;
      while (i < reel.length - 1 && reel[i].t < at) i++;
      const a = reel[i - 1], b = reel[i];
      const frame = RP.mix(a.frame, b.frame, (at - a.t) / (b.t - a.t));
      frame.replay = { age: r2(age), pick, guard };
      if (age >= timing.verdict) frame.replay.correct = pick === T.id;
      if (age >= timing.expose || frame.replay.correct) frame.me = T.id;
      return frame;
    }
    S.step = function (dt) {
      if (S.over) return;
      if (replay) {
        replay.age += dt;
        if (replay.age >= (replay.pick === T.id ? timing.caughtEnd : timing.fooledEnd)) S.over = replay.result;
        return;
      }
      if (S.wrong === K.STRIKES - 1 && (!reel.length || S.t - reel[reel.length - 1].t >= 1 / 30)) record();
      S.t += dt; S.time -= dt;
      for (let i = M.length - 1; i >= 0; i--) if (M[i].out && (M[i].out += dt) > 1.3) M.splice(i, 1);
      for (const m of M) if (m.npc && !m.out) dancer(m, dt);
      // ---- the Copycat
      if (T.bot) botThief(dt);
      RP.drive(g, T, T.inp.mx, T.inp.my, K.WALK, dt, K.R);
      S.wcd -= dt;
      S.at = nearGem();
      if (S.at >= 0 && T.inp.a) {
        S.prog += dt / K.STEAL_T;
        if (S.prog >= 1) {
          const i = S.at, c = pc(i);
          S.gems[i] = 0; S.stolen++; S.prog = 0; S.at = -1;
          emit('steal', { i, x: c.x, y: c.y, n: S.stolen });
          noticed(i);
          if (S.stolen >= need) { S.over = { winner: 'solo', reason: 'heist', who: T.id, stats: { need, stolen: S.stolen, wrong: S.wrong } }; return; }
        }
      } else {
        S.prog = 0;
        if (S.at < 0 && T.inp.a && !T.pa && S.wcd <= 0) {                     // whistle: nearby dancers bolt, and look guilty doing it
          S.wcd = K.WHISTLE_CD;
          const near = live().filter((m) => m.npc && RP.dist(m, T) < K.WHISTLE_R).sort((a, b) => RP.dist(a, T) - RP.dist(b, T)).slice(0, K.WHISTLE_N);
          for (const m of near) { const p = RP.randFloor(g, rnd, (x, y) => Math.hypot(x - m.x, y - m.y) > 5); m.npc.tx = p.x; m.npc.ty = p.y; m.npc.ped = -1; m.npc.spook = K.SPOOK_T; m.npc.wait = 0; emit('spook', { x: m.x, y: m.y }); }
          emit('whistle', {});
        }
      }
      T.pa = T.inp.a;
      // ---- the Guards
      for (const c of G) {
        c.cd -= dt;
        if (c.stun > 0) { c.stun -= dt; RP.drive(g, c, 0, 0, 0, dt, K.R); c.pa = c.inp.a; continue; }
        if (c.bot) botGuard(c, dt);
        RP.drive(g, c, c.inp.mx, c.inp.my, K.GSPEED * (c.bot ? K.BOT : 1), dt, K.R);
        if (c.inp.a && !c.pa && c.cd <= 0) {
          c.cd = K.UCD;
          let hit = null, hd = K.REACH;
          for (const m of live()) { const d = RP.dist(c, m); if (d < hd && (d < 0.5 || Math.abs(RP.angDiff(c.a, Math.atan2(m.y - c.y, m.x - c.x))) < K.ARC)) { hd = d; hit = m; } }
          if (!hit) emit('swipe', { id: c.id, x: c.x + Math.cos(c.a) * 0.8, y: c.y + Math.sin(c.a) * 0.8 });
          else if (S.wrong === K.STRIKES - 1) {
            // Record before applying the strike. No stun, event or HUD change can spoil the verdict.
            // Two Guards can use the last two guesses in the same tick.
            if (!reel.length) reel.push({ t: S.t - dt, frame: S.snap('team') });
            record();
            const correct = hit === T;
            if (!correct) { S.wrong++; hit.out = 0.01; }
            const result = correct ? caught(c) : { winner: 'solo', reason: 'fooled', who: T.id,
              stats: { need, stolen: S.stolen, wrong: S.wrong } };
            replay = { age: 0, pick: hit.id, guard: c.id, result };
            return;
          } else if (hit === T) {
            S.over = caught(c);
            emit('unmask', { id: c.id, x: T.x, y: T.y }); c.pa = c.inp.a; return;
          } else {
            hit.out = 0.01; S.wrong++; c.stun = K.STUN;
            for (const q of G) if (q.bot) q.bot.sus.delete(hit.id);
            emit('wrong', { id: c.id, x: hit.x, y: hit.y, n: S.wrong });
          }
        }
        c.pa = c.inp.a;
      }
      const sec = Math.ceil(S.time);
      if (sec <= 10 && sec < S.lastTick && sec > 0) emit('tick', { n: sec });
      S.lastTick = sec;
      if (S.time <= 0) { S.time = 0; S.over = { winner: 'team', reason: 'time', who: T.id, stats: { need, stolen: S.stolen, wrong: S.wrong } }; emit('timeup'); }
    };

    const r2 = RP.round1;
    S.snap = function (role) {
      if (replay && !S.over) return playback();
      const all = role !== 'team';
      let danger = 99; for (const c of G) if (c.stun <= 0) danger = Math.min(danger, RP.dist(c, T));
      return {
        g: 'parade', time: r2(S.time), total: S.total, gems: S.gems.slice(), stolen: S.stolen, wrong: S.wrong, need,
        // every dancer is sent the same way: nothing here says which one is the Copycat
        M: M.map((m) => ({ id: m.id, x: r2(m.x), y: r2(m.y), a: r2(m.a), sp: r2(m.sp), o: m.out ? 1 : 0 })),
        G: G.map((c) => ({ id: c.id, x: r2(c.x), y: r2(c.y), a: r2(c.a), sp: r2(c.sp), st: c.stun > 0 ? 1 : 0, cd: r2(Math.max(0, c.cd) / K.UCD) })),
        me: all || S.over ? T.id : 0,
        pr: all ? r2(S.prog) : 0, at: all ? S.at : -1, wc: all ? r2(Math.max(0, S.wcd) / K.WHISTLE_CD) : 0, dg: all ? r2(danger) : 0,
      };
    };
    return S;
  }

  RP.GAMES.parade = {
    id: 'parade', name: 'Copycat Carnival', solo: 'The Copycat', team: 'Guards', W, H, MAP, K, PEDS, create,
    blurb: 'One dancer in the crowd is a thief. Which one?',
    soloHow: ['Only your phone shows which dancer is you. Walk like the crowd!', 'Stand by a gem and hold STEAL. Take 4 gems to win (5 against a lone Guard).', 'Away from gems, the button whistles: nearby dancers bolt and look guilty.'],
    teamHow: ['One masked dancer is the Copycat. An alarm rings when a gem vanishes: who was standing there?', 'Walk up and press A to unmask a dancer.', 'Only ' + K.STRIKES + ' wrong guesses between you. Catch the Copycat or run out the clock.'],
    soloKeys: ['Steal'], teamKeys: ['Unmask'],
  };
})(typeof module === 'object' && module.exports ? require('./core.js') : self.RP);
