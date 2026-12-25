// Rival Park - MAZE WARDEN (rules). Runners search a torch-lit maze for Sun Keys while stone Golems plod after them.
// The Warden (phone) has no body: it sees the whole maze and slams gates shut to pen Runners in with a Golem.
(function (RP) {
  'use strict';
  const NX = 10, NY = 6, W = NX * 3 + 1, H = NY * 3 + 1;
  // ---- the maze is built once from a fixed seed: rooms of 2x2 on a lattice, joined by 2-wide doorways
  const MAP = RP.makeGrid(W, H);
  MAP.rect(0, 0, W, H, 1);
  const node = (i, j) => j * NX + i;
  const EDGES = [];                                 // { a, b, cells, x, y, horiz }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    MAP.rect(1 + i * 3, 1 + j * 3, 2, 2, 0);
    if (i < NX - 1) EDGES.push({ a: node(i, j), b: node(i + 1, j), cells: [[3 + i * 3, 1 + j * 3], [3 + i * 3, 2 + j * 3]], x: 3.5 + i * 3, y: 2 + j * 3, horiz: false });
    if (j < NY - 1) EDGES.push({ a: node(i, j), b: node(i, j + 1), cells: [[1 + i * 3, 3 + j * 3], [2 + i * 3, 3 + j * 3]], x: 2 + i * 3, y: 3.5 + j * 3, horiz: true });
  }
  const HOME = [node(4, 2), node(5, 2), node(4, 3), node(5, 3)];
  (function build() {
    const rnd = RP.rng(20261207);
    const open = EDGES.map(() => true);
    const deg = (n) => EDGES.reduce((s, e, k) => s + (open[k] && (e.a === n || e.b === n) ? 1 : 0), 0);
    const joined = () => { const seen = new Set([0]), q = [0]; while (q.length) { const n = q.pop(); EDGES.forEach((e, k) => { if (!open[k]) return; const m = e.a === n ? e.b : e.b === n ? e.a : -1; if (m >= 0 && !seen.has(m)) { seen.add(m); q.push(m); } }); } return seen.size === NX * NY; };
    const order = EDGES.map((_, k) => k).sort(() => rnd() - 0.5);
    let walls = 0;
    for (const k of order) {
      const e = EDGES[k];
      if (walls >= 36 || (HOME.includes(e.a) && HOME.includes(e.b))) continue;
      if (deg(e.a) <= 2 || deg(e.b) <= 2) continue;                 // no dead ends: there is always another way round
      open[k] = false;
      if (joined()) walls++; else open[k] = true;
    }
    const gated = new Set();
    EDGES.forEach((e, k) => { e.open = open[k]; e.gate = false; });
    for (const k of order.slice().reverse()) {
      const e = EDGES[k];
      if (!e.open || gated.has(e.a) || gated.has(e.b) || (HOME.includes(e.a) && HOME.includes(e.b))) continue;
      e.gate = true; gated.add(e.a); gated.add(e.b);
    }
    for (const e of EDGES) if (e.open) for (const c of e.cells) { MAP.c[c[1] * W + c[0]] = 0; if (e.gate) MAP.tag[c[1] * W + c[0]] = 2; }
  })();
  const GATES = EDGES.filter((e) => e.gate);

  const K = {
    R: 0.36, SPEED: 4.4, CARRY: 0.93, BOT: 0.9, VIEW: 5.5, TIME: 180,
    GOLEM: 3.0, GOLEMS: [0, 1, 1, 2, 2, 3, 3, 4, 4], CATCH: 0.78, DAZE: 1.6,
    KEYS: [0, 4, 6, 8, 9, 10, 11, 12, 13], LIVES: [0, 5, 6, 8, 9, 10, 11, 12, 13], CAGE: 3.5, SAFE: 2.5,
    HAND: 11, PICK: 3.2, TAP: 2.4,                          // the Warden's hand: how fast it flies, how near a gate it must be
    GATE_T: 6, GATE_CD: 2.5, ENERGY: 3, REGEN: 6, HEAVE: 2.6,
  };

  function create(cfg) {
    const rnd = RP.rng(cfg.seed || 1);
    const g = RP.makeGrid(W, H); g.c.set(MAP.c); g.tag.set(MAP.tag);       // gates change the walls, so each round owns its grid
    const n = Math.min(8, cfg.team.length), total = Math.round(K.TIME * ((cfg.opts && cfg.opts.len) || 1));
    const home = [[14, 8], [17, 8], [14, 11], [17, 11]];
    const Rn = cfg.team.map((p, i) => ({ id: p.id, name: p.name, x: home[i % 4][0], y: home[i % 4][1], vx: 0, vy: 0, a: 0, sp: 0, inp: { mx: 0, my: 0, a: false }, out: 0, safe: 0, heave: 0, carry: null,
      bot: p.bot ? { at: -9, f: null } : null }));
    const corners = [[2, 2], [W - 2, H - 2], [W - 2, 2], [2, H - 2]];
    const B = Array.from({ length: K.GOLEMS[n] }, (_, i) => ({ id: i + 1, x: corners[i][0], y: corners[i][1], vx: 0, vy: 0, a: 0, sp: 0, daze: 2, at: -9, f: null, tgt: null }));
    const gates = GATES.map((e, i) => ({ id: i + 1, x: e.x, y: e.y, horiz: e.horiz, cells: e.cells, t: 0, cd: 0 }));
    const keys = [];
    for (let i = 0; i < K.KEYS[n] + 2; i++) {                                // two spare keys, so the last one is never a siege
      for (let k = 0; k < 60; k++) {
        const x = 2 + Math.floor(rnd() * NX) * 3, y = 2 + Math.floor(rnd() * NY) * 3;
        if (Math.hypot(x - 15.5, y - 9.5) < 6 || keys.some((q) => Math.hypot(q.x - x, q.y - y) < 4)) continue;
        keys.push({ id: i + 1, x, y, seen: false }); break;
      }
    }
    const S = { g, K, R: Rn, B, gates, keys, need: K.KEYS[n], got: 0, lives: K.LIVES[n], energy: 2, hand: { x: 15.5, y: 9.5 }, sel: 0, time: total, total, t: 0, ev: [], over: null, lastTick: 99,
      W: { inp: { mx: 0, my: 0, a: false }, pa: false, bot: cfg.solo.bot ? { at: 0 } : null } };
    const byId = new Map(Rn.map((r) => [r.id, r])); byId.set(cfg.solo.id, S.W);
    S.swap = RP.swap(Rn, byId);
    S.setInput = (id, inp) => {
      const e = byId.get(id); if (!e || e.bot) return;
      e.inp.mx = +inp.mx || 0; e.inp.my = +inp.my || 0; e.inp.a = !!inp.a;
      // the Warden's phone sends taps: a point on the map and a counter that goes up with each new tap
      if (e === S.W && inp.tn !== undefined && inp.tn !== e.tn && isFinite(+inp.tx) && isFinite(+inp.ty)) { e.tn = inp.tn; e.tap = { x: RP.clamp(+inp.tx, 0, W), y: RP.clamp(+inp.ty, 0, H) }; }
    };
    const inHome = (e) => e.x > 13 && e.x < 18 && e.y > 7 && e.y < 12;          // the shrine: Golems cannot touch a Runner here
    const emit = (k, o) => S.ev.push(Object.assign({ k }, o));
    const alive = () => Rn.filter((r) => r.out <= 0);
    const setGate = (q, v) => { for (const c of q.cells) g.c[c[1] * W + c[0]] = v; syncGG(); };
    const blocked = (q) => Rn.concat(B).some((e) => q.cells.some((c) => Math.abs(e.x - c[0] - 0.5) < 0.9 && Math.abs(e.y - c[1] - 0.5) < 0.9));
    function slam(q) {
      if (!q || q.t > 0 || q.cd > 0 || S.energy < 1 || blocked(q)) return false;
      q.t = K.GATE_T; S.energy -= 1; setGate(q, 1); emit('slam', { x: q.x, y: q.y, id: q.id });
      return true;
    }
    const sees = (r, x, y) => Math.hypot(r.x - x, r.y - y) < K.VIEW && RP.los(g, r.x, r.y, x, y);

    function botWarden() {                        // shut the door a fleeing Runner is about to use
      const b = S.W.bot;
      if (S.t - b.at < 0.9 || S.energy < 1) return;
      b.at = S.t;
      let best = null, bv = 1e9;
      for (const r of alive()) {
        let bd = 99, bn = null; for (const m of B) { const d = RP.dist(m, r); if (d < bd) { bd = d; bn = m; } }
        if (!bn || bd > 8) continue;
        for (const q of gates) {
          if (q.t > 0 || q.cd > 0 || blocked(q)) continue;
          const d = RP.dist(q, r);
          if (d > 3.6 || RP.dist(q, bn) < bd) continue;              // only doors ahead of the Runner, not between it and the Golem
          if (d + bd * 0.3 < bv) { bv = d + bd * 0.3; best = q; }
        }
      }
      if (best) { S.hand.x = best.x; S.hand.y = best.y; slam(best); }
    }
    const GG = RP.makeGrid(W, H);                  // the maze as a Golem walks it (it may cross the shrine, but cannot catch anyone there)
    const syncGG = () => { GG.c.set(g.c); };
    syncGG();
    const AG = RP.makeGrid(W, H);                  // the maze as a wary robot sees it: the ground around a Golem is a wall
    function botRunner(r) {
      const b = r.bot; r.inp.a = false;
      if (S.t - b.at > 0.25) {
        b.at = S.t; b.heave = false; b.flee = null; b.path = null;
        const awake = B.filter((m) => m.daze <= 0);
        const threats = r.safe > 0 || inHome(r) ? [] : awake.filter((m) => { const d = RP.dist(m, r); return d < 3 || (d < 5.5 && RP.los(g, r.x, r.y, m.x, m.y)); });
        if (threats.length) {
          b.flee = RP.fleeTo(g, r, threats, 14, b.flee0, 1, null, K.GOLEM / (K.SPEED * K.BOT * (r.carry ? K.CARRY : 1))) || { x: r.x * 2 - threats[0].x, y: r.y * 2 - threats[0].y };
          b.flee0 = b.flee;
        } else {
          let tgt = null;
          const hm = home[Rn.indexOf(r) % 4];
          for (const rad of [2.6, 1.5]) {                             // give Golems a wide berth; if that leaves no way through, a narrow one
            AG.c.set(g.c);
            for (const m of awake) for (let y = Math.floor(m.y - rad); y <= m.y + rad; y++) for (let x = Math.floor(m.x - rad); x <= m.x + rad; x++) if (x > 0 && y > 0 && x < W && y < H && Math.hypot(x + 0.5 - m.x, y + 0.5 - m.y) < rad) AG.c[y * W + x] = 1;
            AG.c[Math.floor(r.y) * W + Math.floor(r.x)] = 0;
            b.f = RP.field(AG, [[r.x, r.y]], b.f);
            let bd = 1e9;
            if (r.carry) { if (RP.fieldAt(AG, b.f, hm[0], hm[1]) >= 0) tgt = { x: hm[0], y: hm[1] }; }
            else for (const q of keys) { const d = RP.fieldAt(AG, b.f, q.x, q.y); if (d >= 0 && d < bd) { bd = d; tgt = q; } }
            if (tgt) break;
          }
          if (tgt) b.path = RP.field(AG, [[tgt.x, tgt.y]], b.path0), b.path0 = b.path, b.goal = tgt;
          else { let gd = 6; for (const q of gates) if (q.t > 0) { const d = RP.dist(q, r); if (d < gd) { gd = d; b.goal = q; b.heave = true; } } }      // walled in: put a shoulder to the gate
        }
      }
      r.inp.mx = 0; r.inp.my = 0;
      if (b.flee) { const v = RP.goTo(g, r, b.flee.x, b.flee.y); r.inp.mx = v.x; r.inp.my = v.y; }
      else if (b.path) { const v = Math.hypot(b.goal.x - r.x, b.goal.y - r.y) < 1.2 ? { x: b.goal.x - r.x, y: b.goal.y - r.y } : RP.steer(AG, b.path, r.x, r.y, 1); if (v) { r.inp.mx = v.x; r.inp.my = v.y; } }
      else if (b.heave) { const d = RP.dist(b.goal, r); if (d < 1.3) r.inp.a = true; else { r.inp.mx = (b.goal.x - r.x) / d; r.inp.my = (b.goal.y - r.y) / d; } }
    }
    function golem(m, dt) {
      if (m.daze > 0) { m.daze -= dt; RP.drive(GG, m, 0, 0, 0, dt, K.R); return; }
      if (S.t - m.at > 0.3) {
        m.at = S.t;
        m.f = RP.field(GG, [[m.x, m.y]], m.f);
        let bd = 1e9, t = null;
        for (const r of alive()) { if (r.safe > 0 || inHome(r)) continue; const d = RP.fieldAt(GG, m.f, r.x, r.y); if (d >= 0 && d - (m.tgt === r ? 3 : 0) < bd) { bd = d - (m.tgt === r ? 3 : 0); t = r; } }
        if (!t) {                                                    // nobody to reach: patrol the far rooms rather than camp the shrine
          if (!m.tgt || m.tgt.id !== undefined || RP.dist(m, m.tgt) < 1 || RP.fieldAt(GG, m.f, m.tgt.x, m.tgt.y) < 0) m.tgt = RP.randFloor(GG, rnd);
          t = m.tgt;
        }
        m.tgt = t; m._fk = null;
      }
      if (!m.tgt) { RP.drive(GG, m, 0, 0, 0, dt, K.R); return; }
      const v = RP.goTo(GG, m, m.tgt.x, m.tgt.y);
      RP.drive(GG, m, v.x, v.y, K.GOLEM, dt, K.R);
    }

    S.step = function (dt) {
      if (S.over) return;
      S.t += dt; S.time -= dt;
      // ---- the Warden's hand and the gates
      const w = S.W;
      if (w.bot) botWarden();
      else {
        let mx = w.inp.mx, my = w.inp.my; const mm = Math.hypot(mx, my); if (mm > 1) { mx /= mm; my /= mm; }
        S.hand.x = RP.clamp(S.hand.x + mx * K.HAND * dt, 1, W - 1); S.hand.y = RP.clamp(S.hand.y + my * K.HAND * dt, 1, H - 1);
      }
      let sel = null, sd = K.PICK; for (const q of gates) { const d = RP.dist(q, S.hand); if (d < sd) { sd = d; sel = q; } }
      S.sel = sel ? sel.id : 0;
      if (w.tap) {                                // a tap: slam the gate nearest the finger
        S.hand.x = w.tap.x; S.hand.y = w.tap.y; w.tap = null;
        sel = null; sd = K.TAP; for (const q of gates) { const d = RP.dist(q, S.hand); if (d < sd) { sd = d; sel = q; } }
        S.sel = sel ? sel.id : 0;
        if (sel && !slam(sel)) emit('nope', {});
      }
      if (!w.bot && w.inp.a && !w.pa && sel && !slam(sel)) emit('nope', {});
      w.pa = w.inp.a;
      S.energy = Math.min(K.ENERGY, S.energy + dt / K.REGEN);
      for (const q of gates) {
        if (q.cd > 0) q.cd -= dt;
        if (q.t > 0) {
          q.t -= dt;
          for (const r of alive()) if (r.inp.a && RP.dist(r, q) < 1.5) { q.t -= dt * K.HEAVE; r.heave = 0.2; }
          if (q.t <= 0) { q.t = 0; q.cd = K.GATE_CD; setGate(q, 0); emit('open', { x: q.x, y: q.y, id: q.id }); }
        }
      }
      // ---- Runners
      for (const r of Rn) {
        if (r.heave > 0) r.heave -= dt;
        if (r.out > 0) {
          r.out -= dt;
          if (r.out <= 0) { const i = Rn.indexOf(r); r.x = home[i % 4][0]; r.y = home[i % 4][1]; r.safe = K.SAFE; emit('back', { id: r.id, x: r.x, y: r.y }); }
          continue;
        }
        if (r.safe > 0) r.safe -= dt;
        if (r.bot) botRunner(r);
        const hv = r.heave > 0 ? 0.25 : 1;
        RP.drive(g, r, r.inp.mx, r.inp.my, K.SPEED * (r.bot ? K.BOT : 1) * hv * (r.carry ? K.CARRY : 1), dt, K.R);
        for (let i = keys.length - 1; i >= 0; i--) {
          const q = keys[i];
          if (!q.seen && sees(r, q.x, q.y)) q.seen = true;
          if (!r.carry && Math.hypot(q.x - r.x, q.y - r.y) < 0.8) { keys.splice(i, 1); r.carry = q; emit('pick', { id: r.id, x: q.x, y: q.y }); }
        }
        if (r.carry && inHome(r)) {                                   // carried home to the shrine: that one counts
          r.carry = null; S.got++; emit('key', { id: r.id, x: r.x, y: r.y, n: S.got });
          if (S.got >= S.need) { S.over = { winner: 'team', reason: 'keys', by: r.id, stats: { got: S.got, need: S.need, left: Math.ceil(S.time), lives: S.lives } }; return; }
        }
      }
      // ---- Golems
      for (const m of B) {
        golem(m, dt);
        if (m.daze > 0) continue;
        for (const r of alive()) {
          if (r.safe > 0 || inHome(r) || RP.dist(m, r) > K.CATCH) continue;
          if (r.carry) { keys.push(r.carry); r.carry = null; }        // the key flies back to where it was found
          r.out = K.CAGE; S.lives--; m.daze = K.DAZE; m.tgt = null;
          emit('caught', { id: r.id, x: r.x, y: r.y, n: S.lives });
          if (S.lives <= 0) { S.over = { winner: 'solo', reason: 'caught', stats: { got: S.got, need: S.need } }; return; }
          break;
        }
      }
      const sec = Math.ceil(S.time);
      if (sec <= 10 && sec < S.lastTick && sec > 0) emit('tick', { n: sec });
      S.lastTick = sec;
      if (S.time <= 0) { S.time = 0; S.over = { winner: 'solo', reason: 'time', stats: { got: S.got, need: S.need } }; emit('timeup'); }
    };

    const r2 = RP.round1;
    S.snap = function (role) {
      const all = role !== 'team' || !!S.over;
      const up = alive();
      return {
        g: 'maze', time: r2(S.time), total: S.total, got: S.got, need: S.need, lives: S.lives,
        R: Rn.map((r) => ({ id: r.id, x: r2(r.x), y: r2(r.y), a: r2(r.a), sp: r2(r.sp), o: r.out > 0 ? 1 : 0, sf: r.safe > 0 ? 1 : 0, hv: r.heave > 0 ? 1 : 0, k: r.carry ? 1 : 0 })),
        // the team only hears about a Golem or a key that one of its torches has found
        B: B.filter((m) => all || up.some((r) => sees(r, m.x, m.y))).map((m) => ({ id: m.id, x: r2(m.x), y: r2(m.y), a: r2(m.a), sp: r2(m.sp), dz: m.daze > 0 ? 1 : 0 })),
        K: keys.filter((q) => all || q.seen).map((q) => ({ id: q.id, x: q.x, y: q.y })),
        gt: gates.map((q) => ({ id: q.id, c: q.t > 0 ? r2(q.t / K.GATE_T) : 0, cd: all && q.cd > 0 ? 1 : 0 })),
        hand: all ? { x: r2(S.hand.x), y: r2(S.hand.y) } : null, sel: all ? S.sel : 0, en: all ? r2(S.energy) : 0,
      };
    };
    return S;
  }

  RP.GAMES.maze = {
    id: 'maze', name: 'Maze Warden', solo: 'The Warden', team: 'Runners', W, H, MAP, K, GATES, create,
    blurb: 'Runners hunt for keys by torchlight. The Warden slams the gates.',
    soloHow: ['You see the whole maze. Tap a gate to slam it shut.', 'Shut Runners in with a Golem! Gates reopen after a few seconds.', 'Each slam costs a charge. Empty their lives or run out the clock.'],
    teamHow: ['You only see by torchlight. Find Sun Keys and carry them home to the shrine in the middle.', 'Golems are slow but never stop. Get caught and the team loses a life (and your key flies back).', 'Gate slammed in your face? Hold A to heave it open, or find another way.'],
    soloKeys: ['Slam'], teamKeys: ['Heave'], tapSolo: true,
  };
})(typeof module === 'object' && module.exports ? require('./core.js') : self.RP);
