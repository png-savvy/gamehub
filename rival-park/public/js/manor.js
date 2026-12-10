// Rival Park - PHANTOM MANOR (rules). The Phantom (phone) is invisible on the big screen. Seekers carry
// flashlights: light burns the Phantom, the Phantom grabs anyone it reaches in the dark.
(function (RP) {
  'use strict';
  const W = 33, H = 19;
  const MAP = RP.makeGrid(W, H);
  MAP.border();
  MAP.rect(0, 6, W, 1, 1); MAP.rect(0, 12, W, 1, 1);
  for (const x of [8, 16, 24]) { MAP.rect(x, 1, 1, 5, 1); MAP.rect(x, 13, 1, 5, 1); }
  MAP.rect(4, 9, 25, 1, 1);
  for (const x of [3, 11, 20, 28]) { MAP.rect(x, 6, 2, 1, 0); MAP.rect(x, 12, 2, 1, 0); }
  for (const x of [8, 24]) { MAP.rect(x, 2, 1, 2, 0); MAP.rect(x, 15, 1, 2, 0); }
  MAP.rect(15, 9, 3, 1, 0);
  const CRATES = [[5, 2], [13, 4], [19, 2], [27, 4], [5, 16], [13, 14], [19, 16], [27, 14]];
  for (const c of CRATES) { MAP.rect(c[0], c[1], 1, 1, 1); MAP.tagRect(c[0], c[1], 1, 1, 3); }
  MAP.tagRect(1, 7, 31, 2, 2); MAP.tagRect(1, 10, 31, 2, 2); MAP.tagRect(15, 9, 3, 1, 2);       // hall carpet
  const ROOMS = [[4, 3.5], [12, 2.5], [20, 3.5], [28, 2.5], [4, 15], [12, 15.5], [20, 15], [28, 15.5], [2.5, 9.5], [30.5, 9.5], [16.5, 7.5], [16.5, 11]];

  const K = {
    R: 0.36, PBOT: 0.86, HSPEED: 3.9, LSPEED: 3.0, PSPEED: 4.5, DASH: 6.8, LIT_SLOW: 0.72, TIME: 240,
    RANGE: 5.2, HALF: 0.36, DMG: 10.5, HP: 100, SCALE: [1, 2.3, 1.9, 0.9, 0.75, 0.66, 0.6, 0.55, 0.5],     // fewer lights burn harder
    DRAIN: 9, TRICKLE: 0, BATT_GAIN: 100, BATT_EVERY: 8, BATT_MAX: 3,
    GRAB_R: 0.8, GRAB_T: 1.0, BREAK_T: 0.3, STUN: 1.3, GRAB_CD: 1.2,
    REVIVE: 2.2, FEEL: 6.5, STAM: 2.2, STAM_REGEN: 0.5,
  };

  function create(cfg) {
    const rnd = RP.rng(cfg.seed || 1), g = MAP;
    const total = Math.round(K.TIME * ((cfg.opts && cfg.opts.len) || 1));
    const base = (p, x, y) => ({ id: p.id, name: p.name, x, y, vx: 0, vy: 0, a: Math.PI / 2, sp: 0, inp: { mx: 0, my: 0, a: false }, bot: p.bot ? { at: -9, err: 0, tx: x, ty: y, fleeT: 0 } : null });
    const spots = [[15, 7.6], [18, 7.6], [16.5, 10.6], [16.5, 8.4]];
    const Hs = cfg.team.map((p, i) => Object.assign(base(p, spots[i % 4][0], spots[i % 4][1]), { batt: 100, on: false, down: false, rev: 0, rum: 0, imm: 0, held: false, faints: 0 }));
    const pr = ROOMS[Math.floor(rnd() * 8)];
    const P = Object.assign(base(cfg.solo, pr[0], pr[1]), { hp: K.HP, vis: 0, lit: false, stun: 0, grab: null, gcd: 0, stam: K.STAM, dash: false, brk: 0, grabs: 0 });
    const S = { g, K, H: Hs, P, time: total, total, t: 0, ev: [], over: null, batts: [], battAt: 4, bid: 1, boltAt: 14 + rnd() * 8, ph: 'play', lastTick: 99 };
    const byId = new Map([[P.id, P]].concat(Hs.map((h) => [h.id, h])));
    S.setInput = (id, inp) => { const e = byId.get(id); if (e && !e.bot) { e.inp.mx = +inp.mx || 0; e.inp.my = +inp.my || 0; e.inp.a = !!inp.a; } };
    const emit = (k, o) => S.ev.push(Object.assign({ k }, o));
    const inCone = (h, x, y) => {
      const d = Math.hypot(x - h.x, y - h.y);
      return h.on && d < K.RANGE && (d < 0.5 || Math.abs(RP.angDiff(h.a, Math.atan2(y - h.y, x - h.x))) < K.HALF) && RP.los(g, h.x, h.y, x, y);
    };
    S.inCone = inCone;

    function botSeeker(h) {
      const b = h.bot, d = RP.dist(h, P);
      const sees = P.vis > 0 && d < 9 && RP.los(g, h.x, h.y, P.x, P.y);
      if (sees || h.rum > 0.45) {
        if (S.t - b.at > 0.75) { b.at = S.t; b.err = sees ? (rnd() - 0.5) * 0.9 : (rnd() - 0.5) * 2 * (2.2 * (1 - h.rum) + 0.3); }
        const ang = Math.atan2(P.y - h.y, P.x - h.x) + b.err;
        const back = sees && d < 2.2 ? -1 : 1;                 // too close: this is as good as it gets, hold ground
        h.inp.mx = Math.cos(ang) * 0.22 * back; h.inp.my = Math.sin(ang) * 0.22 * back;
        if (back < 0) { h.inp.mx = Math.cos(ang) * 0.2; h.inp.my = Math.sin(ang) * 0.2; }
        h.inp.a = h.batt > 2;
        return;
      }
      const downed = Hs.find((o) => o.down && o !== h);
      if (downed) {
        const dd = RP.dist(h, downed);
        if (dd < 4.5 && RP.los(g, h.x, h.y, downed.x, downed.y)) {
          h.inp.mx = (downed.x - h.x) / dd * 0.2; h.inp.my = (downed.y - h.y) / dd * 0.2; h.inp.a = dd > 0.6;
        } else { const v = RP.goTo(g, h, downed.x, downed.y); h.inp.mx = v.x; h.inp.my = v.y; h.inp.a = false; }
        return;
      }
      h.inp.a = false;
      if (h.batt < 45 && S.batts.length) {
        let n = S.batts[0]; for (const o of S.batts) if (RP.dist(o, h) < RP.dist(n, h)) n = o;
        b.tx = n.x; b.ty = n.y;
      } else if (Math.hypot(b.tx - h.x, b.ty - h.y) < 0.8 || S.t - b.pick > 12 || b.pick === undefined) {
        b.pick = S.t;
        // stay loosely together: mostly walk to where a team-mate is heading
        const mate = Hs.find((o) => o !== h && !o.down && o.bot);
        const r = mate && rnd() < 0.55 ? [mate.bot.tx, mate.bot.ty] : ROOMS[Math.floor(rnd() * ROOMS.length)];
        b.tx = r[0] + (rnd() - 0.5) * 2; b.ty = r[1] + (rnd() - 0.5);
        if (g.solid(Math.floor(b.tx), Math.floor(b.ty))) { b.tx = r[0]; b.ty = r[1]; }
      }
      const v = RP.goTo(g, h, b.tx, b.ty);
      h.inp.mx = v.x * 0.85; h.inp.my = v.y * 0.85;
    }
    function botPhantom() {
      const b = P.bot;
      P.inp.a = false;
      const lighters = Hs.filter((h) => !h.down && h.on && RP.dist(h, P) < K.RANGE + 2);
      if (P.lit) b.fleeT = 1.4;
      if (b.fleeT > 0 && lighters.length) {
        b.fleeT -= 1 / 60;
        const f = RP.fleeTo(g, P, lighters, 12, b.ft, 0);
        b.ft = f;
        if (f) { const v = RP.goTo(g, P, f.x, f.y); P.inp.mx = v.x; P.inp.my = v.y; P.inp.a = P.lit; }
        return;
      }
      b.fleeT = 0;
      if (S.t - b.at > 0.5 || !b.tgt || b.tgt.down) {
        b.at = S.t;
        let best = null, bv = 1e9;
        for (const h of Hs) {
          if (h.down || h.imm > 0) continue;
          let near = 0; for (const o of Hs) if (o !== h && !o.down && RP.dist(o, h) < 5) near++;
          const v = RP.dist(h, P) + near * 5 + (h.on ? 4 : 0) + h.batt * 0.04;
          if (v < bv) { bv = v; best = h; }
        }
        b.tgt = best;
      }
      const h = b.tgt;
      if (!h) return;
      const d = RP.dist(h, P);
      let tx = h.x - Math.cos(h.a) * 1.3, ty = h.y - Math.sin(h.a) * 1.3;
      const front = Math.abs(RP.angDiff(h.a, Math.atan2(P.y - h.y, P.x - h.x))) < 0.9;
      if (g.solid(Math.floor(tx), Math.floor(ty)) || !front || d < 1.4) { tx = h.x; ty = h.y; }
      if (h.on && front && d < K.RANGE + 1.5 && RP.los(g, h.x, h.y, P.x, P.y)) {      // staring down a beam: back off and wait
        const f = RP.fleeTo(g, P, [h], 8, b.ft, 0); b.ft = f;
        if (f) { const v = RP.goTo(g, P, f.x, f.y); P.inp.mx = v.x * 0.8; P.inp.my = v.y * 0.8; }
        b.at = S.t - 0.3;
        return;
      }
      const v = RP.goTo(g, P, tx, ty);
      P.inp.mx = v.x; P.inp.my = v.y;
      P.inp.a = d < 3.2 && d > 0.9 && !front && P.stam > 0.5;
    }

    S.step = function (dt) {
      if (S.over) return;
      S.t += dt; S.time -= dt;
      // ---- seekers
      for (const h of Hs) {
        if (h.bot && !h.down && !h.held) botSeeker(h);
        h.imm = Math.max(0, h.imm - dt);
        const d = RP.dist(h, P);
        h.rum = h.down ? 0 : RP.clamp(1 - d / K.FEEL, 0, 1);
        if (h.down || h.held) { h.on = h.held && h.on; RP.drive(g, h, 0, 0, 0, dt, K.R); if (h.held) h.batt = Math.max(0, h.batt - K.DRAIN * dt * (h.on ? 1 : 0)); continue; }
        h.on = h.inp.a && h.batt > 0;
        if (h.on) { h.batt -= K.DRAIN * dt; if (h.batt <= 0) { h.batt = 0; h.on = false; emit('dead', { id: h.id, x: h.x, y: h.y }); } }
        else h.batt = Math.min(100, h.batt + K.TRICKLE * dt);
        RP.drive(g, h, h.inp.mx, h.inp.my, h.on ? K.LSPEED : K.HSPEED, dt, K.R);
        for (let i = S.batts.length - 1; i >= 0; i--) {
          const b = S.batts[i];
          if (Math.hypot(b.x - h.x, b.y - h.y) < 0.75 && h.batt < 99) { h.batt = Math.min(100, h.batt + K.BATT_GAIN); S.batts.splice(i, 1); emit('batt', { id: h.id, x: b.x, y: b.y }); }
        }
      }
      // ---- revive fallen friends with light
      for (const h of Hs) {
        if (!h.down) continue;
        let lit = false;
        for (const o of Hs) if (o !== h && !o.down && inCone(o, h.x, h.y)) lit = true;
        if (Hs.length === 1 && h.faints <= 2) lit = true;        // a lone seeker shakes it off twice
        if (lit) { h.rev += dt * (Hs.length === 1 ? 0.6 : 1); if (h.rev >= K.REVIVE) { h.down = false; h.rev = 0; h.imm = 2.5; h.batt = Math.max(h.batt, 40); emit('revive', { id: h.id, x: h.x, y: h.y }); } }
        else h.rev = Math.max(0, h.rev - dt * 0.4);
      }
      // ---- the phantom
      if (P.bot) botPhantom();
      P.gcd -= dt; P.vis = Math.max(0, P.vis - dt);
      let lit = false, litBy = null;
      for (const h of Hs) if (!h.down && inCone(h, P.x, P.y)) { lit = true; litBy = h; }
      P.lit = lit;
      if (lit) {
        P.hp -= K.DMG * K.SCALE[Math.min(Hs.length, 8)] * dt; P.vis = Math.max(P.vis, 0.3);
        if (!P.wasLit) emit('burn', { x: P.x, y: P.y, id: litBy.id });
        if (P.hp <= 0) { P.hp = 0; S.over = { winner: 'team', reason: 'banished', by: litBy.id, stats: { left: Math.ceil(S.time), faints: Hs.reduce((n, h) => n + h.faints, 0) } }; emit('banish', { x: P.x, y: P.y }); return; }
      }
      P.wasLit = lit;
      if (P.stun > 0) { P.stun -= dt; P.vis = Math.max(P.vis, 0.2); RP.drive(g, P, 0, 0, 0, dt, K.R, 6); }
      else if (P.grab) {
        const h = P.grab.h;
        P.grab.t += dt; P.vis = Math.max(P.vis, 0.25);
        P.vx = P.vy = 0; P.sp = 0;
        if (lit) { P.brk += dt; } else P.brk = Math.max(0, P.brk - dt);
        if (P.brk >= K.BREAK_T) {
          h.held = false; h.imm = 2; P.grab = null; P.stun = K.STUN; P.gcd = K.GRAB_CD; P.brk = 0;
          emit('saved', { id: h.id, x: h.x, y: h.y });
        } else if (P.grab.t >= K.GRAB_T) {
          h.held = false; h.down = true; h.on = false; h.rev = 0; h.faints++; P.grab = null; P.gcd = K.GRAB_CD; P.brk = 0; P.grabs++; P.vis = Math.max(P.vis, 0.9);
          emit('faint', { id: h.id, x: h.x, y: h.y });
          if (Hs.every((o) => o.down) && (Hs.length > 1 || h.faints > 2)) { S.over = { winner: 'solo', reason: 'allDown', stats: { hp: Math.ceil(P.hp), left: Math.ceil(S.time) } }; return; }
        }
      } else {
        P.dash = P.inp.a && P.stam > 0 && Math.hypot(P.inp.mx, P.inp.my) > 0.2;
        if (P.dash) { P.stam -= dt; P.vis = Math.max(P.vis, 0.12); if (P.stam <= 0) P.stam = -0.6; }
        else P.stam = Math.min(K.STAM, P.stam + K.STAM_REGEN * dt);
        RP.drive(g, P, P.inp.mx, P.inp.my, (P.dash ? K.DASH : K.PSPEED) * (P.bot ? K.PBOT : 1) * (lit ? K.LIT_SLOW : 1), dt, K.R, 10);
        if (!lit && P.gcd <= 0) {
          for (const h of Hs) {
            if (h.down || h.imm > 0 || RP.dist(h, P) > K.GRAB_R) continue;
            P.grab = { h, t: 0 }; h.held = true; P.brk = 0;
            emit('grab', { id: h.id, x: h.x, y: h.y });
            break;
          }
        }
      }
      // ---- batteries and lightning
      S.battAt -= dt;
      if (S.battAt <= 0) {
        S.battAt = K.BATT_EVERY;
        if (S.batts.length < K.BATT_MAX) {
          const p = RP.randFloor(g, rnd, (x, y) => Hs.every((h) => Math.hypot(h.x - x, h.y - y) > 4) && S.batts.every((b) => Math.hypot(b.x - x, b.y - y) > 6));
          S.batts.push({ id: S.bid++, x: p.x, y: p.y });
        }
      }
      S.boltAt -= dt;
      if (S.boltAt <= 0) { S.boltAt = 16 + rnd() * 12; if (!P.grab) P.vis = Math.max(P.vis, 0.75); emit('bolt', {}); }
      const sec = Math.ceil(S.time);
      if (sec <= 10 && sec < S.lastTick && sec > 0) emit('tick', { n: sec });
      S.lastTick = sec;
      if (S.time <= 0) { S.time = 0; S.over = { winner: 'team', reason: 'dawn', stats: { hp: Math.ceil(P.hp), faints: Hs.reduce((n, h) => n + h.faints, 0) } }; emit('timeup'); }
    };

    const r2 = RP.round1;
    S.snap = function (role) {
      const all = role !== 'team' || !!S.over;
      return {
        g: 'manor', ph: 'play', time: r2(S.time), total: S.total, hp: r2(P.hp),
        P: all || P.vis > 0 ? { x: r2(P.x), y: r2(P.y), a: r2(P.a), sp: r2(P.sp), lit: P.lit ? 1 : 0, st: P.stun > 0 ? 1 : 0, gr: P.grab ? P.grab.h.id : 0, gt: P.grab ? r2(P.grab.t / K.GRAB_T) : 0, da: P.dash ? 1 : 0,
          stam: all ? r2(Math.max(0, P.stam) / K.STAM) : 0, vis: P.vis > 0 ? 1 : 0 } : null,
        H: Hs.map((h) => ({ id: h.id, x: r2(h.x), y: r2(h.y), a: r2(h.a), sp: r2(h.sp), on: h.on ? 1 : 0, b: Math.round(h.batt), dn: h.down ? 1 : 0, rv: r2(h.rev / K.REVIVE), rum: r2(h.rum), held: h.held ? 1 : 0, imm: h.imm > 0 ? 1 : 0 })),
        B: S.batts.map((b) => ({ id: b.id, x: b.x, y: b.y })),
      };
    };
    return S;
  }

  RP.GAMES.manor = {
    id: 'manor', name: 'Phantom Manor', solo: 'The Phantom', team: 'Seekers', W, H, MAP, K, CRATES, create,
    blurb: 'An invisible Phantom stalks the flashlight crew. Phones only.',
    soloHow: ['Only you can see yourself. Sneak up from the dark.', 'Touch a Seeker to grab them. Light burns you!', 'Hold A to dash, but dashing makes you shimmer.'],
    teamHow: ['The Phantom is invisible. Your phone buzzes (and red rings pulse on the TV) as it gets close!', 'Hold LIGHT to shine and burn it away. Batteries only refill from pickups.', 'Shine on a fainted friend to wake them. Survive until dawn.'],
    soloKeys: ['Dash'], teamKeys: ['Light'], phonesOnly: true,
  };
})(typeof module === 'object' && module.exports ? require('./core.js') : self.RP);
