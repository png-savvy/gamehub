// Rival Park - TITAN TROUBLE (rules). Every phone is one station inside the same giant robot: one steers, one holds the
// shield, the rest each aim a cannon. One or two Heroes on the big screen try to scrap it before the clock runs out.
// The phones see where every cannon is pointing; the big screen does not.
(function (RP) {
  'use strict';
  const W = 31, H = 19;
  const MAP = RP.makeGrid(W, H);
  MAP.rect(0, 0, W, H, 1); MAP.rect(1, 1, W - 2, H - 2, 0);

  const K = {
    R: 0.36, TR: 1.45, TSPEED: 2.5, TIME: 120,
    HSPEED: 5.0, HBOT: 0.92, BOLT: 13, BOLT_CD: 0.6, BOLT_T: 0.85, OUT: 2.6, SAFE: 1.6,
    BALL: 7.5, BALL_T: 1.9, BALL_R: 0.8, GUN_CD: 1.3, GUN_MORE: 0.5, AIM: 3.4,        // cannon reload grows with the number of Gunners; AIM is how fast a barrel swings
    STOMP_R: 3.5, STOMP_T: 0.6, STOMP_CD: 5,
    ARC: 0.75, TURN: 0.7, FULL_T: 1.6, FULL_CD: 9,                                       // the shield covers ARC radians either side of where it points
    HP: [0, 17, 105, 185, 265, 345, 425, 505, 585], HP_BARE: [0, 140, 215, 290, 360, 430, 500, 570, 640], HP_GUN: 4, LIVES: [0, 7, 9, 11, 13, 15, 17, 19, 21], LIVES_GUN: 1,      // hit points with / without a Shield aboard, by number of Heroes
    GERR: 0.3, GLEAD: 0.75,                                                             // robot Gunners: aiming slop, how far they lead a target
  };
  // who does what, by the number of crew aboard
  const stations = (n) => (n <= 1 ? ['captain'] : ['pilot', 'gunner', 'shield', 'gunner', 'gunner', 'gunner', 'gunner', 'gunner'].slice(0, n));
  const KEYS = { captain: 'Fire', pilot: 'Stomp', gunner: 'Fire', shield: 'Full shield' };
  const JOBS = { captain: 'CAPTAIN: you steer and fire', pilot: 'PILOT: you steer. A = stomp', gunner: 'GUNNER: stick aims your cannon. A = fire', shield: 'SHIELD: stick points the shield. A = full shield' };

  function create(cfg) {
    const rnd = RP.rng(cfg.seed || 1), g = MAP;
    const crewP = [cfg.solo].concat(cfg.team.filter((p) => p.crew)), heroP = cfg.team.filter((p) => !p.crew);
    if (!heroP.length) heroP.push({ id: 'hero-0', name: 'Hero', bot: true });
    const nh = Math.min(8, heroP.length), st = stations(crewP.length), total = Math.round(K.TIME * ((cfg.opts && cfg.opts.len) || 1));
    const guns = st.filter((k) => k === 'gunner' || k === 'captain').length;
    let gi = 0;
    const crew = crewP.map((p, i) => ({ id: p.id, k: st[i], inp: { mx: 0, my: 0, a: false }, pa: false, a: -Math.PI / 2, cd: 0, ti: st[i] === 'gunner' || st[i] === 'captain' ? gi++ : -1, bot: p.bot ? { at: 0, err: 0, dir: 1 } : null }));
    const corners = [[3, 3], [W - 3, H - 3], [W - 3, 3], [3, H - 3]];
    const starts = [...corners, [W / 2, 3], [W / 2, H - 3], [3, H / 2], [W - 3, H / 2]];
    const Hs = heroP.map((p, i) => ({ id: p.id, name: p.name, x: starts[i % starts.length][0], y: starts[i % starts.length][1], vx: 0, vy: 0, a: 0, sp: 0, inp: { mx: 0, my: 0, a: false }, out: 0, safe: 1.5, cd: 0.8, bot: p.bot ? { dir: rnd() < 0.5 ? 1 : -1, flip: 2, at: 0 } : null }));
    const hp = (st.includes('shield') ? K.HP : K.HP_BARE)[nh] + K.HP_GUN * Math.max(0, guns - 1);
    const T = { x: W / 2, y: H / 2, vx: 0, vy: 0, hp, max: hp, stomp: 0, scd: 2, sh: st.includes('shield') ? { a: Math.PI / 2, full: 0, cd: 3 } : null, hurt: 0 };
    const S = { g, K, T, crew, H: Hs, balls: [], bolts: [], lives: K.LIVES[nh] + K.LIVES_GUN * nh * Math.max(0, guns - 1), time: total, total, t: 0, ev: [], over: null, lastTick: 99, seq: 0 };
    const byId = new Map(crew.concat(Hs).map((e) => [e.id, e]));
    S.swap = RP.swap(crew.concat(Hs), byId);
    S.setInput = (id, inp) => { const e = byId.get(id); if (!e || e.bot) return; e.inp.mx = +inp.mx || 0; e.inp.my = +inp.my || 0; e.inp.a = !!inp.a; };
    const emit = (k, o) => S.ev.push(Object.assign({ k }, o));
    const up = () => Hs.filter((h) => h.out <= 0);
    const gunPos = (c) => { const a = c.ti / Math.max(1, guns) * RP.TAU - Math.PI / 2; return guns <= 1 ? { x: T.x, y: T.y } : { x: T.x + Math.cos(a) * K.TR * 0.62, y: T.y + Math.sin(a) * K.TR * 0.62 }; };
    const near = (e) => { let bd = 1e9, q = null; for (const h of up()) { const d = RP.dist(h, e); if (d < bd) { bd = d; q = h; } } return q; };
    function knock(h) {
      h.out = K.OUT; h.vx = 0; h.vy = 0; S.lives--; emit('out', { id: h.id, x: h.x, y: h.y, n: S.lives });
      if (S.lives <= 0) S.over = { winner: 'solo', reason: 'squashed', stats: { hp: Math.ceil(T.hp), max: T.max } };
    }
    function fire(c) {
      if (c.cd > 0) return;
      c.cd = K.GUN_CD * (1 + K.GUN_MORE * (guns - 1));
      const p = gunPos(c); S.balls.push({ id: ++S.seq, x: p.x + Math.cos(c.a) * 0.6, y: p.y + Math.sin(c.a) * 0.6, vx: Math.cos(c.a) * K.BALL, vy: Math.sin(c.a) * K.BALL, t: K.BALL_T });
      emit('fire', { x: p.x, y: p.y });
    }

    // ---- robots
    function botCrew(c) {
      const b = c.bot, h = near(T); c.inp.mx = 0; c.inp.my = 0; c.inp.a = false;
      if (!h) return;
      const d = RP.dist(h, T), ang = Math.atan2(h.y - T.y, h.x - T.x);
      if (c.k === 'pilot' || c.k === 'captain') {                     // lumber after the nearest Hero
        if (T.stomp <= 0) { c.inp.mx = Math.cos(ang); c.inp.my = Math.sin(ang); }
        if (c.k === 'pilot') { c.inp.a = d < K.STOMP_R - 0.5 && T.scd <= 0; return; }
      }
      if (c.k === 'shield') { c.inp.mx = Math.cos(ang); c.inp.my = Math.sin(ang); c.inp.a = S.bolts.length >= 2 && T.sh.cd <= 0; return; }
      // a cannon: lead the target, with some slop
      if (S.t > b.at) { b.at = S.t + 0.5; b.err = (rnd() - 0.5) * 2 * K.GERR; }
      const p = gunPos(c), tt = RP.dist(h, p) / K.BALL * K.GLEAD, want = Math.atan2(h.y + h.vy * tt - p.y, h.x + h.vx * tt - p.x) + b.err;
      if (c.k === 'gunner') { c.inp.mx = Math.cos(want); c.inp.my = Math.sin(want); } else c.a = want;
      c.inp.a = Math.abs(RP.angDiff(c.a, want)) < 0.12 && RP.dist(h, p) < K.BALL * K.BALL_T;
      if (c.inp.a) c.pa = false;
    }
    function botHero(h) {
      const b = h.bot, dx = h.x - T.x, dy = h.y - T.y, d = Math.hypot(dx, dy) || 1;
      let mx = 0, my = 0;
      b.flip -= 1 / 60; if (b.flip <= 0) { b.flip = 1.5 + rnd() * 3; if (rnd() < 0.5) b.dir = -b.dir; }
      // circle the Titan just outside stomping range, drifting round to the side the shield is not on
      const want = 5.6, rad = (want - d) * 0.6;
      let tang = b.dir;
      if (T.sh && T.sh.full <= 0) { const off = RP.angDiff(T.sh.a, Math.atan2(dy, dx)); if (Math.abs(off) < K.ARC + 0.5) tang = off >= 0 ? 1 : -1; }
      mx = dx / d * rad - dy / d * tang; my = dy / d * rad + dx / d * tang;
      if (T.stomp > 0 && d < K.STOMP_R + 1) { mx = dx / d * 3; my = dy / d * 3; }
      for (const q of S.balls) {                    // step out of the way of a cannonball
        const rx = h.x - q.x, ry = h.y - q.y, sp = Math.hypot(q.vx, q.vy), ux = q.vx / sp, uy = q.vy / sp, along = rx * ux + ry * uy;
        if (along < 0 || along > 6) continue;
        const side = rx * -uy + ry * ux;
        if (Math.abs(side) < 1.5) { const s = side >= 0 ? 1 : -1; mx += -uy * s * 2.2; my += ux * s * 2.2; }
      }
      if (h.x < 2.5) mx += 1.5; if (h.x > W - 2.5) mx -= 1.5; if (h.y < 2.5) my += 1.5; if (h.y > H - 2.5) my -= 1.5;
      h.inp.mx = mx; h.inp.my = my; h.inp.a = d < K.BOLT * K.BOLT_T - 0.5;
    }

    S.step = function (dt) {
      if (S.over) return;
      S.t += dt; S.time -= dt;
      T.hurt = Math.max(0, T.hurt - dt);
      // ---- the crew
      let mx = 0, my = 0;
      for (const c of crew) {
        if (c.cd > 0) c.cd -= dt;
        if (c.bot) botCrew(c);
        const m = Math.hypot(c.inp.mx, c.inp.my), press = c.inp.a && !c.pa;
        if (c.k === 'pilot' || c.k === 'captain') {
          mx = c.inp.mx; my = c.inp.my;
          if (c.k === 'pilot' && press && T.scd <= 0 && T.stomp <= 0) { T.stomp = K.STOMP_T; emit('windup', { x: T.x, y: T.y }); }
          if (c.k === 'captain') { const h = near(T); if (h && !c.bot) c.a = Math.atan2(h.y - T.y, h.x - T.x); if (c.inp.a) fire(c); }      // a lone Captain's cannon aims itself
        } else if (c.k === 'gunner') {
          if (m > 0.3) c.a += RP.clamp(RP.angDiff(c.a, Math.atan2(c.inp.my, c.inp.mx)), -K.AIM * dt, K.AIM * dt);
          if (c.inp.a) fire(c);
        } else if (c.k === 'shield') {
          if (m > 0.3) T.sh.a += RP.clamp(RP.angDiff(T.sh.a, Math.atan2(c.inp.my, c.inp.mx)), -K.TURN * dt, K.TURN * dt);
          if (press && T.sh.cd <= 0) { T.sh.full = K.FULL_T; T.sh.cd = K.FULL_CD; emit('full', {}); }
        }
        c.pa = c.inp.a;
      }
      if (T.sh) { T.sh.cd = Math.max(0, T.sh.cd - dt); T.sh.full = Math.max(0, T.sh.full - dt); }
      // ---- the Titan itself
      const mm = Math.hypot(mx, my); if (mm > 1) { mx /= mm; my /= mm; }
      const sp = T.stomp > 0 ? 0 : K.TSPEED, k = Math.min(1, 6 * dt);
      T.vx += (mx * sp - T.vx) * k; T.vy += (my * sp - T.vy) * k;
      T.x = RP.clamp(T.x + T.vx * dt, 1 + K.TR, W - 1 - K.TR); T.y = RP.clamp(T.y + T.vy * dt, 1 + K.TR, H - 1 - K.TR);
      if (T.scd > 0) T.scd -= dt;
      if (T.stomp > 0) {
        T.stomp -= dt;
        if (T.stomp <= 0) {
          T.scd = K.STOMP_CD; emit('stomp', { x: T.x, y: T.y });
          for (const h of up()) if (h.safe <= 0 && RP.dist(h, T) < K.STOMP_R) { knock(h); if (S.over) return; }
        }
      }
      // ---- Heroes
      for (const h of Hs) {
        if (h.out > 0) {
          h.out -= dt;
          if (h.out <= 0) { let best = corners[0], bd = -1; for (const c of corners) { const d = Math.hypot(c[0] - T.x, c[1] - T.y); if (d > bd) { bd = d; best = c; } } h.x = best[0]; h.y = best[1]; h.safe = K.SAFE; emit('back', { id: h.id, x: h.x, y: h.y }); }
          continue;
        }
        if (h.safe > 0) h.safe -= dt;
        if (h.cd > 0) h.cd -= dt;
        if (h.bot) botHero(h);
        RP.drive(g, h, h.inp.mx, h.inp.my, K.HSPEED * (h.bot ? K.HBOT : 1), dt, K.R);
        const dx = h.x - T.x, dy = h.y - T.y, d = Math.hypot(dx, dy);
        if (d < K.TR + K.R) { h.x = T.x + dx / (d || 1) * (K.TR + K.R); h.y = T.y + dy / (d || 1) * (K.TR + K.R); RP.move(g, h, 0, 0, K.R); }      // cannot walk through it
        if (h.inp.a && h.cd <= 0) {                  // a thrown bolt always flies at the Titan: the skill is where you throw it from
          h.cd = K.BOLT_CD; const a = Math.atan2(T.y - h.y, T.x - h.x);
          S.bolts.push({ id: ++S.seq, x: h.x, y: h.y, vx: Math.cos(a) * K.BOLT, vy: Math.sin(a) * K.BOLT, t: K.BOLT_T, by: h.id });
          emit('throw', { id: h.id });
        }
      }
      // ---- things in the air
      for (let i = S.bolts.length - 1; i >= 0; i--) {
        const q = S.bolts[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.t -= dt;
        if (Math.hypot(q.x - T.x, q.y - T.y) < K.TR) {
          S.bolts.splice(i, 1);
          const blocked = T.sh && (T.sh.full > 0 || Math.abs(RP.angDiff(T.sh.a, Math.atan2(q.y - T.y, q.x - T.x))) < K.ARC);
          if (blocked) { emit('block', { x: q.x, y: q.y }); continue; }
          T.hp -= 1; T.hurt = 0.15; emit('clank', { x: q.x, y: q.y, by: q.by });
          if (T.hp <= 0) { T.hp = 0; S.over = { winner: 'team', reason: 'scrap', by: q.by, stats: { left: Math.ceil(S.time), lives: S.lives } }; return; }
        } else if (q.t <= 0) S.bolts.splice(i, 1);
      }
      for (let i = S.balls.length - 1; i >= 0; i--) {
        const q = S.balls[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.t -= dt;
        const h = up().find((o) => o.safe <= 0 && Math.hypot(o.x - q.x, o.y - q.y) < K.BALL_R);
        if (h) { S.balls.splice(i, 1); emit('boom', { x: q.x, y: q.y }); knock(h); if (S.over) return; continue; }
        if (q.t <= 0 || q.x < 1 || q.y < 1 || q.x > W - 1 || q.y > H - 1) { S.balls.splice(i, 1); emit('boom', { x: q.x, y: q.y }); }
      }
      const sec = Math.ceil(S.time);
      if (sec <= 10 && sec < S.lastTick && sec > 0) emit('tick', { n: sec });
      S.lastTick = sec;
      if (S.time <= 0) { S.time = 0; S.over = { winner: 'solo', reason: 'time', stats: { hp: Math.ceil(T.hp), max: T.max } }; emit('timeup'); }
    };

    const r2 = RP.round1;
    S.snap = function (role) {
      const all = role !== 'team' || !!S.over;      // where the cannons point is for the crew's eyes only
      return {
        g: 'titan', time: r2(S.time), total: S.total, lives: S.lives, guns,
        T: { x: r2(T.x), y: r2(T.y), hp: Math.ceil(T.hp), max: T.max, st: T.stomp > 0 ? r2(1 - T.stomp / K.STOMP_T) : 0, sc: r2(Math.max(0, T.scd) / K.STOMP_CD), hurt: T.hurt > 0 ? 1 : 0,
          sh: T.sh ? { a: r2(T.sh.a), full: T.sh.full > 0 ? 1 : 0, cd: r2(T.sh.cd / K.FULL_CD) } : 0 },
        U: crew.map((c) => ({ id: c.id, k: c.k, ti: c.ti, a: all ? r2(c.a) : 0, cd: all ? r2(Math.max(0, c.cd)) : 0 })),
        H: Hs.map((h) => ({ id: h.id, x: r2(h.x), y: r2(h.y), a: r2(h.a), sp: r2(h.sp), o: h.out > 0 ? 1 : 0, sf: h.safe > 0 ? 1 : 0 })),
        B: S.balls.map((q) => ({ id: q.id, x: r2(q.x), y: r2(q.y) })),
        Z: S.bolts.map((q) => ({ id: q.id, x: r2(q.x), y: r2(q.y) })),
      };
    };
    return S;
  }

  RP.GAMES.titan = {
    id: 'titan', name: 'Titan Trouble', solo: 'The Titan crew', team: 'Heroes', W, H, MAP, K, create, stations, KEYS, JOBS,
    blurb: 'Every phone runs one part of the same giant robot. The Heroes on the TV try to scrap it.',
    soloHow: ['Every phone is one station in the SAME robot: a Pilot steers, a Shield blocks, the rest are Gunners.', 'Only your phones show where the cannons point. Talk to each other!', 'Flatten the Heroes or keep the Titan standing until time runs out.'],
    teamHow: ['You are small and fast. Press A to throw a bolt: it always flies at the Titan.', 'Bolts bounce off the shield, so get round the side. Dodge cannonballs and the stomp ring.', 'Scrap the Titan before time runs out. You share a few lives.'],
    soloKeys: ['Act'], teamKeys: ['Throw'], crew: true,
  };
})(typeof module === 'object' && module.exports ? require('./core.js') : self.RP);
