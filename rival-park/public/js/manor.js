// Rival Park - PHANTOM MANOR (rules). The Phantom (phone) is invisible on the big screen. Seekers carry
// flashlights: light burns the Phantom, the Phantom grabs anyone it reaches in the dark.
(function (RP) {
  'use strict';
  const W = 33, H = 19;
  // ------------------------------------------------------------------ the four houses
  // Every house is the same size. MAP is what stops a Seeker. PHASE is what stops a Phantom: the same, except that it slips
  // through cracked walls. LIGHT is what stops a beam or a look: the same, except that glass lets both through.
  // Tags: 2 hall carpet, 3 furniture, 4 glass, 5 cracked wall. CRATES are [x, y, kind], drawn by view-manor.js.
  // ROOMS: places robots wander to. A Phantom starts in one of the first eight, a second one in 7 - that.
  const turned = (list) => list.concat(list.map(([x, y, w = 1, h = 1]) => [W - x - w, H - y - h, w, h]));      // and again, turned half round
  const about = (p) => [W - p[0], H - p[1]];
  const FLOORS = {
    manor: {
      name: 'The Manor', about: 'Eight rooms along two long halls.',
      build(b) {
        b.wall([0, 6, W, 1], [0, 12, W, 1], [4, 9, 25, 1]);
        for (const x of [8, 16, 24]) b.wall([x, 1, 1, 5], [x, 13, 1, 5]);
        for (const x of [3, 11, 20, 28]) b.gap([x, 6, 2, 1], [x, 12, 2, 1]);
        for (const x of [8, 24]) b.gap([x, 2, 1, 2], [x, 15, 1, 2]);
        b.gap([15, 9, 3, 1]);
        [[5, 2], [13, 4], [19, 2], [27, 4], [5, 16], [13, 14], [19, 16], [27, 14]].forEach((c, i) => b.put((i + (i >= 4 ? 2 : 0)) % 4, c));
        b.carpet([1, 7, 31, 2], [1, 10, 31, 2], [15, 9, 3, 1]);
      },
      rooms: [[4, 3.5], [12, 2.5], [20, 3.5], [28, 2.5], [4, 15], [12, 15.5], [20, 15], [28, 15.5], [2.5, 9.5], [30.5, 9.5], [16.5, 7.5], [16.5, 11]],
      spots: [[15, 7.6], [18, 7.6], [16.5, 10.6], [16.5, 8.4], [14, 11], [19, 11], [13, 8], [20, 8]],
      rugs: [[4.2, 3.7, 0], [12.6, 2.9, 1], [20.4, 3.9, 2], [28.4, 2.8, 0], [4.6, 15.1, 1], [12.4, 15.9, 2], [20.6, 15.2, 0], [28.2, 16.0, 1]],
    },
    library: {
      name: 'The Library', about: 'Tall bookcases everywhere: many corners, short views.',
      build(b) {
        b.wall([13, 6, 7, 1], [13, 12, 7, 1], [13, 6, 1, 7], [19, 6, 1, 7]);               // the reading room
        b.gap([15, 6, 3, 1], [15, 12, 3, 1], [13, 8, 1, 3], [19, 8, 1, 3]);
        b.put(3, [2, 3, 5, 1], [9, 3, 3, 1], [2, 6, 3, 1], [7, 6, 5, 1], [2, 9, 6, 1], [10, 9, 2, 1], [2, 12, 3, 1], [7, 12, 5, 1], [2, 15, 5, 1], [9, 15, 3, 1]);
        b.put(3, [14, 3, 5, 1], [14, 15, 5, 1]);
        b.put(3, [22, 2, 1, 3], [22, 7, 1, 5], [22, 14, 1, 3], [25, 2, 1, 5], [25, 8, 1, 3], [25, 12, 1, 5], [28, 2, 1, 3], [28, 7, 1, 5], [28, 14, 1, 3]);
        b.put(2, [16, 9]); b.put(1, [30, 9]);
        b.carpet([14, 7, 5, 5], [15, 6, 3, 1], [15, 12, 3, 1], [13, 8, 1, 3], [19, 8, 1, 3]);
      },
      rooms: [[3, 2], [8, 5], [20.5, 2], [30.5, 4], [2.5, 14], [8, 14], [20.5, 16.5], [30.5, 15], [4, 8], [24, 11.5], [12.5, 9.5], [27, 7.5], [16.5, 7.7]],
      spots: [[15, 7.7], [18, 7.7], [15, 11.3], [18, 11.3], [16.5, 7.7], [16.5, 11.3], [14.7, 9.5], [18.3, 9.5]],
      rugs: [],
    },
    crypt: {
      name: 'The Crypt', about: 'The Phantom slips through cracked walls. Nobody else can.', floor: 'slab',
      hint: { solo: 'Slip through the cracked walls!', team: 'It walks through cracked walls!' },
      build(b) {
        b.wall(...turned([[11, 5, 11, 1], [11, 5, 1, 9], [1, 5, 6, 1], [1, 13, 6, 1], [6, 5, 1, 9], [9, 1, 1, 4], [16, 1, 1, 4], [24, 1, 1, 4]]));
        b.gap(...turned([[12, 5, 2, 1], [11, 10, 1, 2], [2, 5, 2, 1], [4, 13, 2, 1], [6, 8, 1, 2], [9, 3, 1, 2], [16, 1, 1, 2], [24, 3, 1, 2]]));
        b.crack(...turned([[19, 5], [11, 7], [5, 5], [2, 13], [6, 11], [9, 1], [16, 4], [24, 1]]));
        b.put(4, [15, 9], [16, 9], [17, 9], ...turned([[4, 3], [12, 2], [20, 3], [28, 2], [3, 9]]));
      },
      rooms: [[2.5, 2.5], [13, 3.5], [20.5, 1.8], [28.5, 3.8]].concat([[28.5, 3.8], [20.5, 1.8], [13, 3.5], [2.5, 2.5]].map(about),
        [[4.5, 10.5], [28.5, 8.5], [8.5, 9.5], [24.5, 9.5], [13, 11], [20, 8]]),
      spots: [[14, 7.5], [19, 7.5], [14, 11.5], [19, 11.5], [16.5, 7.5], [16.5, 11.5], [13, 9.5], [20, 9.5]],
      rugs: [],
    },
    conservatory: {
      name: 'The Conservatory', about: 'Glass walls stop feet, but light shines straight through.', floor: 'tile',
      hint: { solo: 'Glass will not hide you!', team: 'Light shines through glass!' },
      build(b) {
        const both = (list) => turned(list.concat(list.map(([x, y, w = 1, h = 1]) => [W - x - w, y, w, h])));      // all four corners alike
        b.wall(...both([[12, 3, 1, 4], [3, 9, 6, 1]]));
        b.glass(...both([[3, 2, 7, 1], [3, 6, 7, 1], [3, 2, 1, 5], [9, 2, 1, 5], [13, 4, 2, 1]]));
        b.gap(...both([[4, 6, 2, 1], [9, 3, 1, 2]]));
        b.put(5, ...both([[6, 4], [11, 9], [1, 9]]), [16, 2], [16, 16]);
        b.put(6, [15, 8, 3, 3]);                                                           // the fountain
      },
      rooms: [[1.8, 1.6], [8, 4.5], [21.5, 1.8], [30.5, 7.5]].concat([[30.5, 7.5], [21.5, 1.8], [8, 4.5], [1.8, 1.6]].map(about),
        [[16.5, 6.4], [16.5, 12.6], [10.5, 7.8], [22.5, 11.2], [16.5, 3.4]]),
      spots: [[14, 7.4], [19, 7.4], [14, 11.6], [19, 11.6], [16.5, 6.6], [16.5, 12.4], [13.5, 9.5], [19.5, 9.5]],
      rugs: [],
    },
  };
  const layouts = {};
  function layout(id) {
    if (!Object.hasOwn(FLOORS, id)) id = 'manor';
    if (layouts[id]) return layouts[id];
    const F = FLOORS[id], MAP = RP.makeGrid(W, H), CRATES = [], CRACKS = [], GLASS = [];
    const each = (list, fn) => { for (const [x, y, w = 1, h = 1] of list) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) fn(i, j); };
    const set = (solid, tag) => (...list) => each(list, (x, y) => { MAP.rect(x, y, 1, 1, solid); MAP.tagRect(x, y, 1, 1, tag); });
    MAP.border();
    F.build({
      wall: set(1, 0), gap: set(0, 0), glass: set(1, 4), crack: set(1, 5),
      carpet: (...list) => { for (const r of list) MAP.tagRect(...r, 2); },
      put: (kind, ...list) => { set(1, 3)(...list); if (kind === 6) CRATES.push([list[0][0], list[0][1], kind]); else each(list, (x, y) => CRATES.push([x, y, kind])); },
    });
    const without = (tag) => {
      const g = RP.makeGrid(W, H);
      g.c.set(MAP.c); g.tag.set(MAP.tag);
      g.tag.forEach((t, i) => { if (t === tag) g.c[i] = 0; });
      return g;
    };
    each([[0, 0, W, H]], (x, y) => { const t = MAP.tagAt(x, y); if (t === 4) GLASS.push([x, y]); if (t === 5) CRACKS.push([x, y]); });
    return (layouts[id] = { id, name: F.name, about: F.about, hint: F.hint, floor: F.floor || 'board', W, H, MAP, CRATES, CRACKS, GLASS,
      ROOMS: F.rooms, SPOTS: F.spots, RUGS: F.rugs, PHASE: CRACKS.length ? without(5) : MAP, LIGHT: GLASS.length ? without(4) : MAP });
  }

  const K = {
    R: 0.36, PBOT: 0.98, HSPEED: 3.9, LSPEED: 3.0, PSPEED: 4.5, DASH: 6.8, LIT_SLOW: 0.72, TIME: 240,
    RANGE: 5.2, HALF: 0.36, DMG: 10.5, HP: 100, SCALE: [1, 2.3, 1.9, 0.9, 0.75, 0.66, 0.6, 0.55, 0.5],     // fewer lights burn harder
    DRAIN: 9, TRICKLE: 0, BATT_GAIN: 100, BATT_EVERY: 8, BATT_MAX: 3,
    GRAB_R: 0.8, GRAB_T: 1.0, REPEL: 2.5, GRAB_CD: 1.2,
    REVIVE: 2.2, FEEL: 6.5, STAM: 2.2, STAM_REGEN: 0.5,
  };

  function create(cfg) {
    const rnd = RP.rng(cfg.seed || 1), { MAP: g, PHASE: pg, LIGHT: lg, ROOMS, SPOTS: spots } = layout(cfg.map);
    const total = Math.round(K.TIME * ((cfg.opts && cfg.opts.len) || 1));
    const base = (p, x, y) => ({ id: p.id, name: p.name, x, y, vx: 0, vy: 0, a: Math.PI / 2, sp: 0, inp: { mx: 0, my: 0, a: false }, bot: p.bot ? { at: -9, err: 0, tx: x, ty: y, rethink: 0 } : null });
    const Hs = cfg.team.map((p, i) => Object.assign(base(p, spots[i % spots.length][0], spots[i % spots.length][1]), { batt: 100, on: false, down: false, rev: 0, rum: 0, imm: 0, held: false, faints: 0 }));
    const room = Math.floor(rnd() * 8);
    const Ps = [cfg.solo, cfg.solo2].filter(Boolean).map((p, i) =>
      Object.assign(base(p, ...ROOMS[i ? 7 - room : room]), { vis: 0, lit: false, repel: 0, grab: null, gcd: 0, stam: K.STAM, dash: false, grabs: 0 }));
    const P = Ps[0];
    P.hp = K.HP; // One shared energy bar. Both Phantoms can take damage at once.
    // A pair can cover both a grab and its rescue. Give small teams time to intervene.
    const pair = Ps.length === 2;
    const extra = Math.max(0, Hs.length - 3);
    const grabTime = pair ? 1.35 + Math.max(0, 4 - Hs.length) * 0.3 : K.GRAB_T - Math.min(0.2, extra * 0.1);
    const reviveTime = K.REVIVE + Math.min(1.3, pair ? Math.max(0, Hs.length - 4) * 0.5 : extra * 1.25);
    const energyScale = pair ? (Hs.length < 4 ? 1 : 0.65) : 1 / (1 + extra * 0.35);
    const damage = K.DMG * K.SCALE[Math.min(Hs.length, 8)] * energyScale;
    const S = { g, pg, K, H: Hs, P, Ps, time: total, total, t: 0, ev: [], over: null, batts: [], battAt: 4, bid: 1, boltAt: 14 + rnd() * 8, ph: 'play', lastTick: 99 };
    const byId = new Map([...Ps, ...Hs].map((h) => [h.id, h]));
    S.swap = RP.swap(Hs, byId);
    S.setInput = (id, inp) => { const e = byId.get(id); if (e && !e.bot) { e.inp.mx = +inp.mx || 0; e.inp.my = +inp.my || 0; e.inp.a = !!inp.a; } };
    const emit = (k, o) => S.ev.push(Object.assign({ k }, o));
    // A beam stops at a cracked wall, but it does reach whoever stands in the crack: a way through, not a place to hide.
    const sees = (h, x, y) => {
      if (RP.los(lg, h.x, h.y, x, y)) return true;
      const cx = Math.floor(x), cy = Math.floor(y);
      if (g.tagAt(x, y) !== 5) return false;
      const d = Math.hypot(x - h.x, y - h.y), dx = (x - h.x) / d, dy = (y - h.y) / d, t = RP.ray(lg, h.x, h.y, dx, dy, d) + 1e-4;
      return Math.floor(h.x + dx * t) === cx && Math.floor(h.y + dy * t) === cy;
    };
    const inCone = (h, x, y) => {
      const d = Math.hypot(x - h.x, y - h.y);
      return h.on && d < K.RANGE && (d < 0.5 || Math.abs(RP.angDiff(h.a, Math.atan2(y - h.y, x - h.x))) < K.HALF) && sees(h, x, y);
    };
    S.inCone = inCone;

    // Only a visible, unobstructed sighting supplies a bearing. The buzz has no direction.
    function botSeeker(h, sighting) {
      const b = h.bot;
      let aim;
      if (sighting && h.batt > 2) {
        if (S.t - b.at > 0.75) { b.at = S.t; b.err = (rnd() - 0.5) * 1.65; }
        aim = Math.atan2(sighting.y - h.y, sighting.x - h.x) + b.err;
        b.search = null;
      } else if (h.rum > (Hs.length >= 3 ? 0.6 : 0.5) && h.batt > 2) {
        // React, then sweep from the current facing. Pause between passes to save power.
        if (!b.search || S.t - b.search.start > 1.65) {
          b.search = { start: S.t, facing: h.a, turn: rnd() < 0.5 ? -1 : 1 };
        }
        const elapsed = S.t - b.search.start - (Hs.length >= 3 ? 0.65 : 0.48);
        if (elapsed >= 0 && elapsed < 1) aim = b.search.facing + b.search.turn * elapsed * 2.8;
        else { h.inp.mx = h.inp.my = 0; h.inp.a = false; return; }
      } else b.search = null;
      if (aim !== undefined) {
        h.inp.mx = Math.cos(aim) * 0.2; h.inp.my = Math.sin(aim) * 0.2;
        h.inp.a = true;
        return;
      }
      const downed = Hs.find((o) => o.down && o !== h);
      if (downed) {
        const dd = RP.dist(h, downed);
        if (dd < 4.5 && RP.los(lg, h.x, h.y, downed.x, downed.y)) {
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
    function botPhantom(P) {
      const b = P.bot;
      P.inp.a = false;
      if (P.repel > 0) {
        if (!b.ft || S.t >= b.rethink) {
          b.ft = RP.fleeTo(pg, P, Hs.filter(h => !h.down), 12, b.ft, 0);
          b.rethink = S.t + 0.45;
        }
        if (b.ft) {
          const v = RP.goTo(pg, P, b.ft.x, b.ft.y);
          P.inp.mx = v.x; P.inp.my = v.y; P.inp.a = P.lit;
        }
        return;
      }
      if (S.t - b.at > 0.5 || !b.tgt || b.tgt.down) {
        b.at = S.t;
        let best = null, bv = 1e9;
        for (const h of Hs) {
          if (h.down || h.held || h.imm > 0) continue;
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
      if (pg.solid(Math.floor(tx), Math.floor(ty)) || !front || d < 1.4) { tx = h.x; ty = h.y; }
      if (h.on && front && d < K.RANGE + 1.5 && sees(h, P.x, P.y)) {      // staring down a beam: back off and wait
        const f = RP.fleeTo(pg, P, [h], 8, b.ft, 0); b.ft = f;
        if (f) { const v = RP.goTo(pg, P, f.x, f.y); P.inp.mx = v.x * 0.8; P.inp.my = v.y * 0.8; }
        b.at = S.t - 0.3;
        return;
      }
      const v = RP.goTo(pg, P, tx, ty);
      P.inp.mx = v.x; P.inp.my = v.y;
      P.inp.a = d < 3.2 && d > 0.9 && !front && P.stam > 0.5;
    }

    function stepPhantom(P, dt) {
      P.gcd -= dt; P.vis = Math.max(0, P.vis - dt);
      P.repel = Math.max(0, P.repel - dt);
      const beam = () => Hs.find(h => !h.down && inCone(h, P.x, P.y));
      let source = beam();
      if (source && P.grab) {
        const h = P.grab.h;
        h.held = false; h.imm = 2; P.grab = null;
        emit('saved', { id: h.id, x: h.x, y: h.y });
      }
      if (P.grab) {
        const h = P.grab.h;
        P.grab.t += dt; P.vis = Math.max(P.vis, 0.25);
        P.vx = P.vy = P.sp = 0;
        if (P.grab.t >= grabTime) {
          h.held = false; h.down = true; h.on = false; h.rev = 0; h.faints++; P.grab = null; P.gcd = K.GRAB_CD; P.grabs++; P.vis = Math.max(P.vis, 0.9);
          emit('faint', { id: h.id, x: h.x, y: h.y });
          if (Hs.every((o) => o.down) && (Hs.length > 1 || h.faints > 2)) { S.over = { winner: 'solo', reason: 'allDown', stats: { hp: Math.ceil(S.P.hp), left: Math.ceil(S.time) } }; return; }
        }
      } else {
        if (P.bot) botPhantom(P);
        // Light burns, slows and blocks grabs. It never steers: the stick is always the player's.
        P.dash = P.inp.a && P.stam > 0 && Math.hypot(P.inp.mx, P.inp.my) > 0.2;
        if (P.dash) { P.stam -= dt; P.vis = Math.max(P.vis, 0.12); if (P.stam <= 0) P.stam = -0.6; }
        else P.stam = Math.min(K.STAM, P.stam + K.STAM_REGEN * dt);
        const speed = (P.dash ? K.DASH : K.PSPEED) * (P.bot ? K.PBOT : 1) * (source ? K.LIT_SLOW : 1);
        RP.drive(pg, P, P.inp.mx, P.inp.my, speed, dt, K.R, 10);
        // Catch a dash into a live beam before resolving any contact.
        if (!source) source = beam();
        if (source) {
          if (!P.lit) emit('burn', { x: P.x, y: P.y, id: source.id });
          P.repel = K.REPEL; P.vis = Math.max(P.vis, 0.3);
          S.P.hp = Math.max(0, S.P.hp - damage * dt);
          if (!S.P.hp) {
            S.over = { winner: 'team', reason: 'banished', by: source.id, stats: { left: Math.ceil(S.time), faints: Hs.reduce((n, h) => n + h.faints, 0) } };
            emit('banish', { x: P.x, y: P.y });
          }
        }
        P.lit = !!source;
        if (!source && P.repel <= 0 && P.gcd <= 0) {
          for (const h of Hs) {
            if (h.down || h.held || h.imm > 0 || RP.dist(h, P) > K.GRAB_R || !RP.los(g, h.x, h.y, P.x, P.y)) continue;
            P.grab = { h, t: 0 }; h.held = true;
            emit('grab', { id: h.id, x: h.x, y: h.y });
            break;
          }
        }
      }
    }

    S.step = function (dt) {
      if (S.over) return;
      S.t += dt; S.time -= dt;
      // ---- seekers
      for (const h of Hs) {
        h.imm = Math.max(0, h.imm - dt);
        const d = Math.min(...Ps.map(p => RP.dist(h, p)));
        h.rum = h.down ? 0 : RP.clamp(1 - d / K.FEEL, 0, 1);
        if (h.bot && !h.down && !h.held) {
          const seen = Ps.filter(p => p.vis > 0 && (!p.grab || p.grab.t > Math.min(0.8, grabTime - 0.1)) && RP.dist(h, p) < 9 && sees(h, p.x, p.y))
            .sort((a, b) => RP.dist(h, a) - RP.dist(h, b))[0];
          botSeeker(h, seen);
        }
        if (h.down || h.held) { h.on = h.held && h.batt > 0 && h.inp.a; RP.drive(g, h, 0, 0, 0, dt, K.R); if (h.held) h.batt = Math.max(0, h.batt - K.DRAIN * dt * (h.on ? 1 : 0)); continue; }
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
        if (lit) { h.rev += dt * (Hs.length === 1 ? 0.6 : 1); if (h.rev >= reviveTime) { h.down = false; h.rev = 0; h.imm = 2.5; h.batt = Math.max(h.batt, Hs.length >= 4 ? 25 : 40); emit('revive', { id: h.id, x: h.x, y: h.y }); } }
        else h.rev = Math.max(0, h.rev - dt * 0.4);
      }
      for (const p of Ps) {
        stepPhantom(p, dt);
        if (S.over) return;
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
      if (S.boltAt <= 0) { S.boltAt = 16 + rnd() * 12; for (const P of Ps) if (!P.grab) P.vis = Math.max(P.vis, 0.75); emit('bolt', {}); }
      const sec = Math.ceil(S.time);
      if (sec <= 10 && sec < S.lastTick && sec > 0) emit('tick', { n: sec });
      S.lastTick = sec;
      if (S.time <= 0) { S.time = 0; S.over = { winner: 'team', reason: 'dawn', stats: { hp: Math.ceil(P.hp), faints: Hs.reduce((n, h) => n + h.faints, 0) } }; emit('timeup'); }
    };

    const r2 = RP.round1;
    S.snap = function (role) {
      const all = role !== 'team' || !!S.over;
      const show = P => P && (all || P.vis > 0) ? { x: r2(P.x), y: r2(P.y), a: r2(P.a), sp: r2(P.sp), lit: P.lit ? 1 : 0, st: r2(P.repel), gr: P.grab ? P.grab.h.id : 0, gt: P.grab ? r2(P.grab.t / grabTime) : 0, da: P.dash ? 1 : 0,
          stam: all ? r2(Math.max(0, P.stam) / K.STAM) : 0, vis: P.vis > 0 ? 1 : 0 } : null;
      return {
        g: 'manor', ph: 'play', time: r2(S.time), total: S.total, hp: r2(P.hp),
        P: show(role === 'solo2' ? Ps[1] : P), P2: show(role === 'solo2' ? P : Ps[1]), duo: Ps.length === 2,
        H: Hs.map((h) => ({ id: h.id, x: r2(h.x), y: r2(h.y), a: r2(h.a), sp: r2(h.sp), on: h.on ? 1 : 0, b: Math.round(h.batt), dn: h.down ? 1 : 0, rv: r2(h.rev / reviveTime), rum: r2(h.rum), held: h.held ? 1 : 0, imm: h.imm > 0 ? 1 : 0 })),
        B: S.batts.map((b) => ({ id: b.id, x: b.x, y: b.y })),
      };
    };
    return S;
  }

  RP.GAMES.manor = {
    ...layout('manor'), solo: 'The Phantom', team: 'Seekers', id: 'manor', name: 'Phantom Manor', FLOORS: Object.keys(FLOORS).map(layout), layout, K, create,
    blurb: 'One or two Phantoms stalk the flashlight crew. Phones only.',
    soloHow: ['Sneak up in darkness. Two Phantoms share energy.', 'Touch a Seeker to grab them. Light breaks grabs and blocks attacks for 2.5s!', 'Hold A to dash, but dashing makes you shimmer.'],
    teamHow: ['The Phantom is invisible. Your phone buzzes (and red rings pulse on the TV) as it gets close!', 'Hold LIGHT to shine and burn it away. Batteries only refill from pickups.', 'Shine on a fainted friend to wake them. Survive until dawn.'],
    soloKeys: ['Dash'], teamKeys: ['Light'], phonesOnly: true,
  };
})(typeof module === 'object' && module.exports ? require('./core.js') : self.RP);
