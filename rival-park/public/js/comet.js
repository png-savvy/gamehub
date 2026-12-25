// Rival Park - COMET CRASH (rules). Stargazers dash about a moonlit field grabbing star shards.
// The Comet Caller (phone) has no body: it taps the map to call comets down. The phone sees every target the moment it
// is called; the big screen only shows a shadow for the last instant before it lands.
(function (RP) {
  'use strict';
  const W = 31, H = 19;
  const MAP = RP.makeGrid(W, H);
  MAP.rect(0, 0, W, H, 1); MAP.rect(1, 1, W - 2, H - 2, 0);
  for (const r of [[6, 4, 2, 2], [23, 4, 2, 2], [6, 13, 2, 2], [23, 13, 2, 2], [14, 8, 3, 3], [11, 2, 1, 2], [19, 15, 1, 2], [3, 9, 2, 1], [26, 9, 2, 1]]) MAP.rect(r[0], r[1], r[2], r[3], 1);

  const K = {
    R: 0.36, SPEED: 4.7, BOT: 0.9, TIME: 120,
    FUSE: 1.5, WARN: 0.62, RAD: 1.3,                       // a comet: seconds from tap to impact, how long the team sees its shadow, blast size
    BIG_FUSE: 2.3, BIG_WARN: 1.05, BIG_RAD: 3.1, BIG_T: 22,  // the Big One charges on its own; the next tap spends it
    ENERGY: 4, REGEN: [0, 2.4, 1.4, 1.05, 0.88, 0.72, 0.62, 0.55, 0.5], GAP: 0.22, FRENZY: 30, FRENZY_X: 1.5,
    BURN: 2.6, BURN_R: 0.8,                               // a crater stays hot for a while
    OUT: 2.4, SAFE: 1.8, AIM: 0.6, REACT: 0.36,                // robots: the Caller's aiming slop, a Stargazer's reaction time
    ROLL_T: 0.32, ROLL_X: 2.5, ROLL_CD: 2.6,                // the Stargazers' dive: quick, and nothing can hit you during it
    NEED: [0, 22, 42, 52, 58, 72, 84, 94, 104], LIVES: [0, 4, 4, 5, 5, 5, 6, 6, 6], SHARDS: [0, 2, 2, 2, 2, 3, 3, 3, 3],
  };

  function create(cfg) {
    const rnd = RP.rng(cfg.seed || 1), g = MAP;
    const n = Math.min(8, cfg.team.length), total = Math.round(K.TIME * ((cfg.opts && cfg.opts.len) || 1));
    const spots = [[12.5, 7.5], [18.5, 11.5], [18.5, 7.5], [12.5, 11.5], [15.5, 6.5], [15.5, 12.5], [11.5, 9.5], [19.5, 9.5]];
    const Rn = cfg.team.map((p, i) => ({ id: p.id, name: p.name, x: spots[i % 8][0], y: spots[i % 8][1], vx: 0, vy: 0, a: 0, sp: 0, inp: { mx: 0, my: 0, a: false }, pa: false,
      out: 0, safe: 1.5, roll: 0, rcd: 0, rx: 1, ry: 0, bot: p.bot ? { at: -9, react: 0.2, mx: 0, my: 0 } : null }));
    // Block routes longer against bigger groups without increasing the tap rate.
    const burn = K.BURN + Math.min(2, Math.max(0, n - 3)) * 0.95;
    const S = { g, K, R: Rn, M: [], C: [], shards: [], need: K.NEED[n], got: 0, lives: K.LIVES[n], energy: 2, big: 0, gap: 0, time: total, total, t: 0, ev: [], over: null, lastTick: 99, seq: 0,
      W: { inp: {}, bot: cfg.solo.bot ? { at: 1.5 } : null } };
    const byId = new Map(Rn.map((r) => [r.id, r])); byId.set(cfg.solo.id, S.W);
    S.swap = RP.swap(Rn, byId);
    S.setInput = (id, inp) => {
      const e = byId.get(id); if (!e || e.bot) return;
      if (e === S.W) {                             // the Caller's phone sends taps: a point on the map and a counter that goes up with each new tap
        if (inp.tn !== undefined && inp.tn !== e.tn && isFinite(+inp.tx) && isFinite(+inp.ty)) { e.tn = inp.tn; e.tap = { x: +inp.tx, y: +inp.ty }; }
        return;
      }
      e.inp.mx = +inp.mx || 0; e.inp.my = +inp.my || 0; e.inp.a = !!inp.a;
    };
    const emit = (k, o) => S.ev.push(Object.assign({ k }, o));
    const alive = () => Rn.filter((r) => r.out <= 0);
    function addShard() {
      const p = RP.randFloor(g, rnd, (x, y) => Rn.every((r) => Math.hypot(r.x - x, r.y - y) > 4.5) && S.shards.every((q) => Math.hypot(q.x - x, q.y - y) > 4));
      S.shards.push({ id: ++S.seq, x: p.x, y: p.y });
    }
    for (let i = 0; i < K.SHARDS[n]; i++) addShard();

    function call(x, y) {                          // true if a comet is now on its way
      if (S.gap > 0) return false;
      x = RP.clamp(x, 1, W - 1); y = RP.clamp(y, 1, H - 1);
      if (S.big >= 1) { S.big = 0; S.M.push({ id: ++S.seq, x, y, r: K.BIG_RAD, f: K.BIG_FUSE, w: K.BIG_WARN, big: 1, seen: false }); }
      else if (S.energy >= 1) { S.energy -= 1; S.M.push({ id: ++S.seq, x, y, r: K.RAD, f: K.FUSE, w: K.WARN, big: 0, seen: false }); }
      else return false;
      S.gap = K.GAP; emit('cast', {});              // no place in the event: the team must not learn where from it
      return true;
    }
    function hit(r, x, y) {
      r.out = K.OUT; r.roll = 0; r.vx = 0; r.vy = 0; S.lives--;
      emit('hit', { id: r.id, x: r.x, y: r.y, n: S.lives });
      if (S.lives <= 0) S.over = { winner: 'solo', reason: 'crushed', stats: { got: S.got, need: S.need } };
    }
    const open = (r) => r.out <= 0 && r.safe <= 0 && r.roll <= 0;

    function botCaller() {                         // aim where a Stargazer is heading, with a human amount of slop
      const b = S.W.bot;
      if (S.t < b.at || (S.energy < 1 && S.big < 1)) return;
      if (b.pair) { const p = b.pair; b.pair = null; if (call(p.x, p.y)) { b.at = S.t + 0.5 + rnd() * 0.6; return; } }      // second half of a bracket
      const ts = alive().filter((r) => r.safe <= 0.6);
      if (!ts.length) { b.at = S.t + 0.3; return; }
      const big = S.big >= 1, r = ts[Math.floor(rnd() * ts.length)];
      const fuse = big ? K.BIG_FUSE : K.FUSE, err = big ? 1.3 : K.AIM;
      let q = null, bd = 1e9; for (const s of S.shards) { const d = RP.dist(s, r); if (d < bd) { bd = d; q = s; } }
      const go = Math.hypot(r.vx, r.vy) * fuse * (0.75 + rnd() * 0.3);
      let x = r.x + r.vx * fuse * 0.9, y = r.y + r.vy * fuse * 0.9;
      if (q && bd > 0.1 && rnd() < 0.7) { const k = Math.min(1, go / bd); x = r.x + (q.x - r.x) * k; y = r.y + (q.y - r.y) * k; }      // they are probably off to the nearest shard
      x += (rnd() - 0.5) * 2 * err; y += (rnd() - 0.5) * 2 * err;
      call(x, y);
      if (!big && S.energy >= 1 && rnd() < 0.65) { const a = rnd() * RP.TAU; b.pair = { x: x + Math.cos(a) * K.RAD * 1.35, y: y + Math.sin(a) * K.RAD * 1.35 }; b.at = S.t + K.GAP + 0.03; return; }
      b.at = S.t + (S.energy >= 3 ? 0.3 : 0.55 + rnd() * 0.7);
    }
    function botRunner(r) {                        // knows only what the big screen shows: shadows and hot craters
      const b = r.bot; r.inp.a = false;
      let dx = 0, dy = 0, danger = 0, soon = 9;
      for (const m of S.M) {
        if (m.f > m.w - b.react) continue;
        const d = Math.hypot(r.x - m.x, r.y - m.y), reach = m.r + 0.45;
        if (d < reach) { const k = (reach - d) / reach + 0.3; dx += (d > 0.05 ? (r.x - m.x) / d : 1) * k; dy += (d > 0.05 ? (r.y - m.y) / d : 0) * k; danger++; soon = Math.min(soon, m.f - (reach - d) / (K.SPEED * K.BOT)); }
      }
      for (const c of S.C) { const d = Math.hypot(r.x - c.x, r.y - c.y), reach = c.r + 0.7; if (d < reach) { const k = (reach - d) / reach + 0.2; dx += (d > 0.05 ? (r.x - c.x) / d : 1) * k; dy += (d > 0.05 ? (r.y - c.y) / d : 0) * k; danger++; } }
      if (danger) {
        const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
        if (g.solid(Math.floor(r.x + dx * 0.9), Math.floor(r.y + dy * 0.9))) { const t = dx; dx = -dy; dy = t; }      // a rock in the way: slide round it
        r.inp.mx = dx; r.inp.my = dy;
        if (soon < 0.12 && r.rcd <= 0) r.inp.a = true;                  // not going to make it on foot: dive
        return;
      }
      if (S.t - b.at > 0.2) {
        b.at = S.t; b.react = K.REACT + rnd() * 0.25;
        let bd = 1e9; b.goal = null;
        for (const q of S.shards) {
          let d = RP.dist(q, r);
          for (const o of Rn) if (o !== r && o.out <= 0 && RP.dist(o, q) < d - 1) d += 6;      // leave it to whoever is nearer
          if (S.C.some((c) => RP.dist(c, q) < c.r + 0.5)) d += 8;
          if (d < bd) { bd = d; b.goal = q; }
        }
      }
      r.inp.mx = 0; r.inp.my = 0;
      if (b.goal) { const v = RP.goTo(g, r, b.goal.x, b.goal.y); r.inp.mx = v.x; r.inp.my = v.y; }
    }

    S.step = function (dt) {
      if (S.over) return;
      S.t += dt; S.time -= dt;
      // ---- the Caller
      const w = S.W, frenzy = S.time <= K.FRENZY;
      S.gap = Math.max(0, S.gap - dt);
      S.energy = Math.min(K.ENERGY, S.energy + dt / K.REGEN[n] * (frenzy ? K.FRENZY_X : 1));
      S.big = Math.min(1, S.big + dt / K.BIG_T);
      if (w.bot) botCaller();
      else if (w.tap) { if (!call(w.tap.x, w.tap.y)) emit('nope', {}); w.tap = null; }
      // ---- Stargazers
      for (const r of Rn) {
        if (r.out > 0) { r.out -= dt; if (r.out <= 0) { r.safe = K.SAFE; emit('back', { id: r.id, x: r.x, y: r.y }); } continue; }
        if (r.safe > 0) r.safe -= dt;
        if (r.rcd > 0) r.rcd -= dt;
        if (r.bot) botRunner(r);
        if (r.inp.a && !r.pa && r.rcd <= 0 && r.roll <= 0) {
          const m = Math.hypot(r.inp.mx, r.inp.my);
          r.rx = m > 0.2 ? r.inp.mx / m : Math.cos(r.a); r.ry = m > 0.2 ? r.inp.my / m : Math.sin(r.a);
          r.roll = K.ROLL_T; r.rcd = K.ROLL_CD; emit('roll', { id: r.id, x: r.x, y: r.y });
        }
        r.pa = r.inp.a;
        if (r.roll > 0) { r.roll -= dt; RP.drive(g, r, r.rx, r.ry, K.SPEED * K.ROLL_X, dt, K.R, 40); }
        else RP.drive(g, r, r.inp.mx, r.inp.my, K.SPEED * (r.bot ? K.BOT : 1), dt, K.R);
        for (let i = S.shards.length - 1; i >= 0; i--) {
          const q = S.shards[i];
          if (Math.hypot(q.x - r.x, q.y - r.y) > 0.85) continue;
          S.shards.splice(i, 1); S.got++; emit('shard', { id: r.id, x: q.x, y: q.y, n: S.got });
          if (S.got >= S.need) { S.over = { winner: 'team', reason: 'shards', by: r.id, stats: { got: S.got, need: S.need, left: Math.ceil(S.time), lives: S.lives } }; return; }
          addShard();
        }
      }
      // ---- comets and craters
      for (let i = S.M.length - 1; i >= 0; i--) {
        const m = S.M[i];
        m.f -= dt;
        if (!m.seen && m.f <= m.w) { m.seen = true; emit('shadow', { x: m.x, y: m.y, big: m.big }); }
        if (m.f > 0) continue;
        S.M.splice(i, 1);
        emit('boom', { x: m.x, y: m.y, r: m.r, big: m.big });
        S.C.push({ id: ++S.seq, x: m.x, y: m.y, r: m.r * K.BURN_R, t: burn * (m.big ? 1.4 : 1) });
        for (const r of Rn) if (open(r) && Math.hypot(r.x - m.x, r.y - m.y) < m.r) { hit(r); if (S.over) return; }
      }
      for (let i = S.C.length - 1; i >= 0; i--) {
        const c = S.C[i];
        c.t -= dt;
        if (c.t <= 0) { S.C.splice(i, 1); continue; }
        for (const r of Rn) if (open(r) && Math.hypot(r.x - c.x, r.y - c.y) < c.r - 0.15) { hit(r); if (S.over) return; }
      }
      const sec = Math.ceil(S.time);
      if (sec === K.FRENZY && S.lastTick > sec) emit('frenzy', {});
      if (sec <= 10 && sec < S.lastTick && sec > 0) emit('tick', { n: sec });
      S.lastTick = sec;
      if (S.time <= 0) { S.time = 0; S.over = { winner: 'solo', reason: 'time', stats: { got: S.got, need: S.need } }; emit('timeup'); }
    };

    const r2 = RP.round1;
    S.snap = function (role) {
      const all = role !== 'team' || !!S.over;
      return {
        g: 'comet', time: r2(S.time), total: S.total, got: S.got, need: S.need, lives: S.lives, fz: S.time <= K.FRENZY ? 1 : 0,
        R: Rn.map((r) => ({ id: r.id, x: r2(r.x), y: r2(r.y), a: r2(r.a), sp: r2(r.sp), o: r.out > 0 ? 1 : 0, sf: r.safe > 0 ? 1 : 0, rl: r.roll > 0 ? 1 : 0, rc: r2(Math.max(0, r.rcd) / K.ROLL_CD) })),
        // the team is only told about a comet once its shadow is on the ground
        M: S.M.filter((m) => all || m.f <= m.w).map((m) => ({ id: m.id, x: r2(m.x), y: r2(m.y), r: m.r, f: r2(m.f), w: m.w, big: m.big })),
        C: S.C.map((c) => ({ id: c.id, x: r2(c.x), y: r2(c.y), r: r2(c.r), t: r2(c.t) })),
        S: S.shards.map((q) => ({ id: q.id, x: q.x, y: q.y })),
        en: all ? r2(S.energy) : 0, big: all ? r2(S.big) : 0,
      };
    };
    return S;
  }

  RP.GAMES.comet = {
    id: 'comet', name: 'Comet Crash', solo: 'The Comet Caller', team: 'Stargazers', W, H, MAP, K, create,
    blurb: 'Grab star shards while a friend drops comets on your head.',
    soloHow: ['Tap anywhere on the map to call a comet down there.', 'They only see its shadow at the last moment, so aim where they are going!', 'The Big One charges by itself. Flatten them all or run out the clock.'],
    teamHow: ['Grab star shards. Collect enough before time runs out to win.', 'A shadow means a comet is about to land. Get out from under it! Craters stay hot.', 'Press A to dive: fast, and nothing can hit you mid-dive.'],
    soloKeys: ['Comet'], teamKeys: ['Dive'], tapSolo: true, tapHow: 'Tap the map to drop a comet there',
  };
})(typeof module === 'object' && module.exports ? require('./core.js') : self.RP);
