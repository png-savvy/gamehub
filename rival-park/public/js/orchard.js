// Rival Park - ORCHARD RAID (rules). The Raiders shake fruit out of the trees and hoard it; every fruit carried
// makes them slower. One player on the phone runs BOTH Keepers, one with each thumb.
(function (RP) {
  'use strict';
  function layout(size) {
    size = RP.clamp(size, 2, 8);
    const extra = Math.max(0, Math.min(8, size) - 4);
    const W = 51 + 4 * extra, H = 31 + 2 * extra;
    const sx = x => Math.round(x * (W - 1) / 50), sy = y => Math.round(y * (H - 1) / 30);
    const MAP = RP.makeGrid(W, H);
    MAP.border();
    // hedges and ponds (the map is the same turned upside down, so no side is favoured)
    const BLOCKS = [[11, 5, 1, 5, 1], [16, 3, 4, 1, 1], [21, 9, 1, 4, 1], [13, 13, 3, 2, 2], [5, 19, 5, 1, 1], [28, 2, 1, 4, 1], [35, 6, 4, 1, 1], [3, 8, 2, 2, 2]];
    for (const b of BLOCKS) for (const m of [0, 1]) {
      const x = m ? W - sx(b[0]) - b[2] : sx(b[0]), y = m ? H - sy(b[1]) - b[3] : sy(b[1]);
      MAP.rect(x, y, b[2], b[3], 1); MAP.tagRect(x, y, b[2], b[3], b[4]);       // tag 1 hedge, 2 pond
    }
    // trees: [x, y, pads needed]
    const TREES = [[5, 4, 1], [45, 26, 1], [45, 4, 1], [5, 26, 1], [33, 10, 1], [17, 20, 1], [25, 5, 2], [25, 25, 2], [9, 15, 2], [41, 15, 2], [17, 10, 2], [33, 20, 2], [25, 15, 3]].map((t, i) => {
      t[0] = sx(t[0]); t[1] = sy(t[1]);
      MAP.rect(t[0], t[1], 1, 1, 1); MAP.tagRect(t[0], t[1], 1, 1, 3);
      const cx = t[0] + 0.5, cy = t[1] + 0.5;
      const offs = t[2] === 1 ? [[0, 1.6]] : t[2] === 2 ? [[-1.7, 0.4], [1.7, 0.4]] : [[-1.8, 0.9], [1.8, 0.9], [0, -1.9]];
      return { i, x: cx, y: cy, need: t[2], pads: offs.map((o) => ({ x: cx + o[0], y: cy + (cy > H / 2 && t[2] === 1 ? -o[1] : o[1]) })), yield: [0, 3, 8, 14][t[2]] };
    });
    const K = {
      R: 0.36, GR: 0.44, SPEED: 5.0, SLOW: 0.05, MIN: 0.42, GSPEED: 4.55, GBOT: 0.82, TIME: 240,
      CATCH: 0.78, STRIKES: 3, TARGET: [0, 10, 18, 23, 32, 42, 51, 58, 64],
      TARGET_THREE: [0, 7, 12, 17, 21, 25, 38, 47, 52], PRESS: 0.8, REGROW: 9, PAD_R: 0.6,
      RESPAWN: 2.4, INV: 2.5, GLOAT: 1.1,
    };
    const SPAWN = [[2, H / 2], [W - 2, H / 2], [W / 2, 1.6], [W / 2, H - 1.6], [2, 2], [W - 2, H - 2], [2, H - 2], [W - 2, 2]];
    return { W, H, MAP, K, TREES, SPAWN };
  }

  function create(cfg) {
    const size = cfg.players || Math.max(4, cfg.team.length + 1);
    const { W, H, MAP, K, TREES, SPAWN } = layout(size);
    const rnd = RP.rng(cfg.seed || 1), g = MAP, n = cfg.team.length;
    const total = Math.round(K.TIME * ((cfg.opts && cfg.opts.len) || 1));
    const Rs = cfg.team.map((p, i) => ({ id: p.id, name: p.name, x: SPAWN[i][0], y: SPAWN[i][1], sx: SPAWN[i][0], sy: SPAWN[i][1], vx: 0, vy: 0, a: 0, sp: 0, n: 0, out: 0, inv: 1.5, dropT: 0, got: 0,
      inp: { mx: 0, my: 0, a: false }, pa: false, bot: p.bot ? { at: -9, i } : null }));
    const count = cfg.keepers || (size >= 6 ? 3 : 2);
    const Gs = Array.from({ length: count }, (_, i) => ({ id: 'g' + i, x: W / 2 + [-2, 2, 0][i], y: H / 2 + [-2.5, 2.5, 3][i], vx: 0, vy: 0, a: i ? 0 : Math.PI, sp: 0, gloat: 0, mx: 0, my: 0, bot: i === 2 || cfg.solo.bot ? { at: -9 } : null }));
    const trees = TREES.map((t) => ({ t, need: Math.min(t.need, n), cd: 2 + (t.i % 5) * 0.4, press: 0, on: t.pads.map(() => 0) }));
    const S = { g, K, R: Rs, G: Gs, trees, fruit: [], fid: 1, strikes: 0, target: (count === 3 ? K.TARGET_THREE : K.TARGET)[Math.min(n, 8)], time: total, total, t: 0, ev: [], over: null, held: 0, best: 0, lastTick: 99 };
    const emit = (k, o) => S.ev.push(Object.assign({ k }, o));
    S.swap = RP.swap(Rs);
    S.setInput = (id, inp) => {
      if (id === cfg.solo.id && !cfg.solo.bot) { Gs[0].mx = +inp.mx || 0; Gs[0].my = +inp.my || 0; Gs[1].mx = +inp.ax || 0; Gs[1].my = +inp.ay || 0; return; }
      const e = Rs.find((r) => r.id === id);
      if (e && !e.bot) { e.inp.mx = +inp.mx || 0; e.inp.my = +inp.my || 0; e.inp.a = !!inp.a; }
    };
    const speedOf = (r) => K.SPEED * Math.max(K.MIN, 1 - K.SLOW * r.n);
    function spill(x, y, k, from, tossR) {
      for (let i = 0; i < k; i++) {
        let fx = x, fy = y;
        for (let tries = 0; tries < 12; tries++) {
          const a = rnd() * RP.TAU, d = (tossR || 1.2) * (0.5 + rnd() * 0.9);
          fx = x + Math.cos(a) * d; fy = y + Math.sin(a) * d;
          if (!g.solid(Math.floor(fx), Math.floor(fy)) && !g.solid(Math.floor(fx + 0.3), Math.floor(fy)) && !g.solid(Math.floor(fx - 0.3), Math.floor(fy)) && !g.solid(Math.floor(fx), Math.floor(fy + 0.3)) && !g.solid(Math.floor(fx), Math.floor(fy - 0.3))) break;
          fx = x; fy = y;
        }
        S.fruit.push({ id: S.fid++, x: fx, y: fy, ox: x, oy: y, air: 0.45, c: Math.floor(rnd() * 3), no: from || null, noT: 1.2 });
      }
    }

    function botRaider(r) {
      const b = r.bot;
      let ng = Gs[0]; for (const k of Gs) if (RP.dist(k, r) < RP.dist(ng, r)) ng = k;
      const gd = RP.dist(ng, r);
      r.inp.a = false;
      const scare = 4.2 + Math.min(r.n, 10) * 0.15;
      if (gd < scare) {
        if (S.t - b.at > 0.2) { b.at = S.t; b.flee = RP.fleeTo(g, r, Gs, 16, b.flee, 2, null, K.GSPEED * (Gs[0].bot ? K.GBOT : 1) / speedOf(r)); }
        if (b.flee) { const v = RP.goTo(g, r, b.flee.x, b.flee.y); r.inp.mx = v.x; r.inp.my = v.y; }
        else { r.inp.mx = (r.x - ng.x) / gd; r.inp.my = (r.y - ng.y) / gd; }
        if (gd < 3 && r.n > 1 && speedOf(r) < K.GSPEED * 1.05) r.inp.a = (Math.floor(S.t * 8) % 2) === 0;      // shed weight to get away
        return;
      }
      // loose fruit nearby that no keeper is sitting on?
      let bf = null, bd = 9;
      for (const f of S.fruit) {
        if (f.air > 0 || (f.no === r.id && f.noT > 0)) continue;
        const d = Math.hypot(f.x - r.x, f.y - r.y);
        if (d < bd && Gs.every(k => RP.dist(f, k) > 3.5)) { bd = d; bf = f; }
      }
      if (bf) { const v = RP.goTo(g, r, bf.x, bf.y); r.inp.mx = v.x; r.inp.my = v.y; return; }
      // otherwise work a tree: prefer one a friend is already at, away from the keepers
      if (S.t - (b.treeAt || -9) > 1.5 || !b.tree || b.tree.cd > 3) {
        b.treeAt = S.t;
        let best = null, bv = 1e9;
        for (const tr of trees) {
          if (tr.cd > 3) continue;
          const t = tr.t;
          const gdist = Math.min(...Gs.map(k => RP.dist(k, t)));
          const taken = Rs.filter((o) => o !== r && o.bot && o.bot.tree === tr && o.out <= 0).length;
          if (taken >= tr.need) continue;
          const v = RP.dist(r, t) - gdist * 0.8 - (taken > 0 ? 6 : 0) - tr.need * 1.5 + (b.tree === tr ? -2 : 0);
          if (v < bv) { bv = v; best = tr; }
        }
        b.tree = best;
      }
      if (b.tree) {
        const tr = b.tree, pads = tr.t.pads;
        let pi = -1, pd = 99;
        for (let i = 0; i < tr.need; i++) {
          const used = Rs.some((o) => o !== r && o.out <= 0 && Math.hypot(o.x - pads[i].x, o.y - pads[i].y) < K.PAD_R + 0.5);
          const d = Math.hypot(pads[i].x - r.x, pads[i].y - r.y);
          if (!used && d < pd) { pd = d; pi = i; }
        }
        if (pi >= 0) { const v = pd < 0.2 ? { x: 0, y: 0 } : RP.goTo(g, r, pads[pi].x, pads[pi].y); r.inp.mx = v.x; r.inp.my = v.y; return; }
      }
      r.inp.mx = 0; r.inp.my = 0;
    }
    function botKeepers() {
      const live = Rs.filter((r) => r.out <= 0 && r.inv <= 0);
      const taken = new Set();
      for (const k of Gs) {
        if (!k.bot) continue;
        if (S.t - k.bot.at < 1.3 && k.bot.tgt && k.bot.tgt.out <= 0 && k.bot.tgt.inv <= 0) { taken.add(k.bot.tgt); const b0 = k.bot.tgt, v0 = RP.goTo(g, k, b0.x, b0.y); k.mx = v0.x; k.my = v0.y; continue; }
        k.bot.at = S.t;
        let best = null, bv = -1e9;
        for (const r of live) {
          const v = (r.n * 1.2 + 2) / (RP.dist(k, r) + 2) - (taken.has(r) && live.length > 1 ? 0.5 : 0) + (k.bot.tgt === r ? 0.08 : 0);
          if (v > bv) { bv = v; best = r; }
        }
        k.bot.tgt = best;
        if (!best) { k.mx = 0; k.my = 0; continue; }
        taken.add(best);
        const d = RP.dist(k, best), lead = Math.min(0.6, d / 8);
        let tx = best.x + best.vx * lead, ty = best.y + best.vy * lead;
        if (g.solid(Math.floor(tx), Math.floor(ty))) { tx = best.x; ty = best.y; }
        const v = RP.goTo(g, k, tx, ty);
        k.mx = v.x; k.my = v.y;
      }
    }

    S.step = function (dt) {
      if (S.over) return;
      S.t += dt; S.time -= dt;
      for (const f of S.fruit) { if (f.air > 0) f.air -= dt; if (f.noT > 0) f.noT -= dt; }
      // ---- raiders
      let held = 0;
      for (const r of Rs) {
        if (r.out > 0) {
          r.out -= dt;
          if (r.out <= 0) { r.x = r.sx; r.y = r.sy; r.vx = r.vy = 0; r.inv = K.INV; emit('back', { id: r.id, x: r.x, y: r.y }); }
          continue;
        }
        if (r.bot) botRaider(r);
        r.inv = Math.max(0, r.inv - dt);
        r.dropT -= dt;
        if (r.inp.a && r.n > 0 && (!r.pa || r.dropT <= 0)) {
          r.dropT = r.pa ? 0.14 : 0.3; r.n--;
          S.fruit.push({ id: S.fid++, x: r.x - Math.cos(r.a) * 0.3, y: r.y - Math.sin(r.a) * 0.3, ox: r.x, oy: r.y, air: 0.15, c: Math.floor(rnd() * 3), no: r.id, noT: 1.6 });
          emit('drop', { id: r.id, x: r.x, y: r.y });
        }
        r.pa = r.inp.a;
        RP.drive(g, r, r.inp.mx, r.inp.my, speedOf(r), dt, K.R);
        for (let i = S.fruit.length - 1; i >= 0; i--) {
          const f = S.fruit[i];
          if (f.air > 0 || (f.no === r.id && f.noT > 0)) continue;
          if (Math.hypot(f.x - r.x, f.y - r.y) < 0.62) { S.fruit.splice(i, 1); r.n++; r.got++; emit('got', { id: r.id, x: f.x, y: f.y, n: r.n }); }
        }
        held += r.n;
      }
      S.held = held; if (held > S.best) S.best = held;
      if (held >= S.target) { S.over = { winner: 'team', reason: 'feast', stats: { left: Math.ceil(S.time), strikes: S.strikes } }; emit('feast', {}); return; }
      // ---- trees
      for (const tr of trees) {
        if (tr.cd > 0) { tr.cd -= dt; if (tr.cd <= 0) emit('ripe', { i: tr.t.i }); tr.press = 0; tr.on.fill(0); continue; }
        let on = 0;
        tr.t.pads.forEach((p, i) => {
          tr.on[i] = i < tr.need && Rs.some((r) => r.out <= 0 && Math.hypot(r.x - p.x, r.y - p.y) < K.PAD_R) ? 1 : 0;
          on += tr.on[i];
        });
        if (on >= tr.need) {
          tr.press += dt;
          if (tr.press >= K.PRESS) { tr.press = 0; tr.cd = K.REGROW; spill(tr.t.x, tr.t.y, [0, 3, 8, 14][tr.need], null, 1.9); emit('shake', { i: tr.t.i, x: tr.t.x, y: tr.t.y }); }
        } else tr.press = Math.max(0, tr.press - dt * 2);
      }
      // ---- keepers
      if (Gs.some(k => k.bot)) botKeepers();
      for (const k of Gs) {
        if (k.gloat > 0) { k.gloat -= dt; RP.drive(g, k, 0, 0, 0, dt, K.GR); continue; }
        RP.drive(g, k, k.mx, k.my, K.GSPEED * (k.bot ? K.GBOT : 1), dt, K.GR, 12);
        for (const r of Rs) {
          if (r.out > 0 || r.inv > 0 || RP.dist(r, k) > K.CATCH) continue;
          S.strikes++; k.gloat = K.GLOAT;
          spill(r.x, r.y, r.n, null, 1.6); const lost = r.n; r.n = 0; r.out = K.RESPAWN;
          emit('caught', { id: r.id, by: k.id, x: r.x, y: r.y, lost, n: S.strikes });
          if (S.strikes >= K.STRIKES) { S.over = { winner: 'solo', reason: 'caught3', stats: { best: S.best, target: S.target, left: Math.ceil(S.time) } }; return; }
          break;
        }
      }
      const sec = Math.ceil(S.time);
      if (sec <= 10 && sec < S.lastTick && sec > 0) emit('tick', { n: sec });
      S.lastTick = sec;
      if (S.time <= 0) { S.time = 0; S.over = { winner: 'solo', reason: 'time', stats: { best: S.best, target: S.target } }; emit('timeup'); }
    };

    const r2 = RP.round1;
    S.snap = function () {
      return {
        g: 'orchard', ph: 'play', time: r2(S.time), total: S.total, held: S.held, target: S.target, strikes: S.strikes,
        R: Rs.map((r) => ({ id: r.id, x: r2(r.x), y: r2(r.y), a: r2(r.a), sp: r2(r.sp), n: r.n, out: r.out > 0 ? 1 : 0, inv: r.inv > 0 ? 1 : 0 })),
        G: Gs.map((k) => ({ id: k.id, x: r2(k.x), y: r2(k.y), a: r2(k.a), sp: r2(k.sp), gl: k.gloat > 0 ? 1 : 0 })),
        T: trees.map((tr) => ({ cd: tr.cd > 0 ? r2(tr.cd / K.REGROW) : 0, need: tr.need, on: tr.on.slice(0, tr.need), pr: r2(tr.press / K.PRESS) })),
        F: S.fruit.map((f) => ({ id: f.id, x: r2(f.x), y: r2(f.y), ox: r2(f.ox), oy: r2(f.oy), air: r2(Math.max(0, f.air)), c: f.c })),
      };
    };
    return S;
  }

  RP.GAMES.orchard = {
    id: 'orchard', name: 'Orchard Raid', solo: 'The Keepers', team: 'Raiders', ...layout(4), layout, create,
    blurb: 'Two thumb-controlled Keepers get a bot ally at six players.',
    soloHow: ['Steer two Keepers with your thumbs. A third is automatic.', 'Your view zooms out as they split up. Arrows point to Raiders.', 'Tag a Raider to make them spill everything. Three tags win.'],
    teamHow: ['Stand on the buttons to shake fruit out of a tree.', 'You only see what is near you. Keepers appear out of nowhere!', 'Fruit makes you slow! Press A to drop some and bolt.'],
    soloKeys: [], teamKeys: ['Drop'], twin: true,
  };
})(typeof module === 'object' && module.exports ? require('./core.js') : self.RP);
