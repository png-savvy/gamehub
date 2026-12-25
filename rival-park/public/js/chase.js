// Rival Park - DASH BANDIT (rules). One Bandit runs and hides in the hedge maze; the Rangers hunt as a pack.
// The Bandit (phone) sees the whole maze. Rangers only see what is in front of their noses, plus a distance meter.
(function (RP) {
  'use strict';
  function layout(size) {
    size = RP.clamp(size, 2, 8);
    const extra = Math.max(0, size - 4);
    const W = 35 + [0, 8, 16, 22, 28][extra] - Math.max(0, 4 - size) * 2;
    const H = 21 + extra * 4 - (size < 4 ? 2 : 0);
    const cx = W / 2, cy = H / 2;
    const Q = [
      '##################',
      '#.................',
      '#.................',
      '#..###..##..####..',
      '#..###..##..####..',
      '#.......##........',
      '#.......##........',
      '#..##.......##..##',
      '#..##.......##..##',
      '#......###........',
      '#......###........',
    ];
    const MAP = RP.makeGrid(W, H);
    const dx = Math.max(0, (W - 35) / 2), dy = extra * 2;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      // Mirror the four quadrants. Add side loops instead of stretching the hedges.
      const u = Math.min(x, W - 1 - x), v = Math.min(y, H - 1 - y);
      // Extend the central maze with perpendicular short hedges and staggered openings.
      let hedge;
      if (!u || !v) hedge = true;
      else if (u <= dx || v <= dy) {
        const col = (u - 1) % 7, row = (v - 1) % 6;
        hedge = (col === 2 || col === 3) && row >= 2 && row <= 4
          || (col === 5 || col === 6) && row === 2;
      } else {
        const qx = Math.round((u - dx) * 34 / Math.min(34, W - 1));
        const qy = Math.round((v - dy) * 20 / Math.min(20, H - 1));
        hedge = Q[qy][qx] === '#';
      }
      MAP.c[y * W + x] = hedge ? 1 : 0;
    }
    for (const m of [[dx + 4, cy - 1.5, 2, 3], [W - dx - 6, cy - 1.5, 2, 3], [cx - 1.5, 1, 3, 2], [cx - 1.5, H - 3, 3, 2]]) MAP.tagRect(m[0], m[1], m[2], m[3], 1);   // mud
    const ZONES = ['Plaza', 'Red', 'Blue', 'Yellow', 'Green'];
    const zoneAt = (x, y) => (Math.abs(x - cx) < 4.5 && Math.abs(y - cy) < 3.5 ? 0 : (x < cx ? 1 : 2) + (y < cy ? 0 : 2));

    const K = {
      R: 0.38, SPEED: 5.15, RSPEED: 5.0, MUD: 0.55, VIEW: 8.5, HEAD: 6 + extra, BOT: 0.8, TIME: 120,
      CATCH: 0.82, LUNGE_T: 0.26, LUNGE_V: 11.5, LUNGE_CATCH: 1.05, REC: 0.75 + extra * 0.08, CD: 1.5 + extra * 0.12,
      DASH_T: 0.6, DASH_M: 1.6, DASH_CD: 4 - extra * 0.35,          // the Bandit is the slower runner; the dash is how it gets away
      PRINT_GAP: 0.8, PRINT_T: 6,                    // paw prints: a fresh trail for the Rangers to follow
      CHARM_AT: 0.5, CHARM_T: 8, CHARM_SPD: 1.22, STUN: 2.6,
      ITEMS: [[1.5, cy], [W - 1.5, cy], [cx, 1.5], [cx, H - 1.5]],
    };
    return { W, H, MAP, K, ZONES, zoneAt, cx, cy, extra };
  }

  function create(cfg) {
    const size = cfg.players || Math.max(4, cfg.team.length + 1);
    const { MAP, K, cx, cy, extra } = layout(size);
    const rnd = RP.rng(cfg.seed || 1), g = MAP;
    const total = Math.round(K.TIME * ((cfg.opts && cfg.opts.len) || 1));
    const ent = (p, x, y, a) => ({ id: p.id, name: p.name, bot: p.bot ? { notice: 0, guessAt: -9, tx: x, ty: y, at: 0 } : null, x, y, vx: 0, vy: 0, a, sp: 0, inp: { mx: 0, my: 0, a: false }, pa: false });
    const R = Object.assign(ent(cfg.solo, cx, cy - 1, -Math.PI / 2), { charm: 0, run: 0, dash: 0, dcd: 0 });
    const spots = [[-1.6, 0.3], [1.6, 0.3], [0, 0.8], [-4, 0], [4, 0], [-2.6, -1], [2.6, -1], [0, -0.2]];
    const C = cfg.team.map((p, i) => Object.assign(ent(p, cx + spots[i][0], cy + spots[i][1], Math.PI / 2), { lunge: 0, rec: 0, cd: 0, stun: 0, la: 0 }));
    const charms = extra >= 1 ? [2 / 3, 1 / 3] : [K.CHARM_AT];
    const S = { g, K, R, C, ph: 'head', head: K.HEAD, time: total, total, t: 0, ev: [], over: null, item: null, seen: false, closest: 99, lastTick: 99, prints: [], pacc: 0, pid: 0 };
    const byId = new Map([[R.id, R]].concat(C.map((c) => [c.id, c])));

    S.swap = RP.swap(C, byId);
    S.setInput = (id, inp) => { const e = byId.get(id); if (e && !e.bot) { e.inp.mx = +inp.mx || 0; e.inp.my = +inp.my || 0; e.inp.a = !!inp.a; } };
    const emit = (k, o) => S.ev.push(Object.assign({ k }, o));

    function botCatcher(c) {
      const b = c.bot, d = RP.dist(c, R);
      const sees = d < K.VIEW && RP.los(g, c.x, c.y, R.x, R.y);
      if (!sees) b.notice = S.t;
      const tracking = sees && S.t - b.notice > 0.35;
      if (tracking) { b.tx = R.x + R.vx * 0.2; b.ty = R.y + R.vy * 0.2; if (g.solid(Math.floor(b.tx), Math.floor(b.ty))) { b.tx = R.x; b.ty = R.y; } }
      else if (S.t - b.guessAt > 1.8 || Math.hypot(b.tx - c.x, b.ty - c.y) < 0.6) {
        // A meter gives range, never a bearing through a hedge.
        b.guessAt = S.t;
        const range = Math.round(d);
        const p = RP.randFloor(g, rnd, (x, y) => Math.abs(Math.hypot(x - c.x, y - c.y) - range) < 2);
        b.tx = p.x; b.ty = p.y;
      }
      if (sees && R.charm > 0 && d < 5) {               // do not hug a charged-up bandit
        const f = RP.fleeTo(g, c, [R], 8); if (f) { b.tx = f.x; b.ty = f.y; }
      }
      const v = RP.goTo(g, c, b.tx, b.ty);
      c.inp.mx = v.x; c.inp.my = v.y;
      c.inp.a = tracking && R.charm <= 0 && d < 2.3 && c.cd <= 0 && Math.abs(RP.angDiff(c.a, Math.atan2(R.y - c.y, R.x - c.x))) < 0.3 && rnd() < 0.12;
    }
    function botRunner() {
      const b = R.bot;
      if (S.t - b.at > 0.2) {
        b.at = S.t;
        const threats = C.filter((c) => c.stun <= 0);
        let tgt = null;
        if (S.item && R.charm <= 0) {
          const f = RP.field(g, [[S.item.x, S.item.y]]);
          const mine = RP.fieldAt(g, f, R.x, R.y);
          let theirs = 99; for (const c of threats) theirs = Math.min(theirs, RP.fieldAt(g, f, c.x, c.y));
          if (mine >= 0 && mine < theirs - 2) tgt = S.item;
        }
        if (S.ph === 'head') tgt = b.hide || (b.hide = RP.randFloor(g, rnd, (x, y) => Math.hypot(x - cx, y - cy) > 12));
        if (!tgt && threats.length) { let nd = 99; for (const c of threats) nd = Math.min(nd, RP.dist(c, R)); tgt = RP.fleeTo(g, R, threats, 18, b.tgt, 3, MAP, K.SPEED * (C.every((c) => c.bot) ? K.BOT : 1) / K.RSPEED * 1.05); }
        b.tgt = tgt;
        let near = 99; for (const c of threats) near = Math.min(near, RP.dist(c, R));
        R.inp.a = S.ph === 'play' && near < 2.6 && R.dcd <= 0;
      }
      if (b.tgt) { const v = RP.goTo(g, R, b.tgt.x, b.tgt.y); R.inp.mx = v.x; R.inp.my = v.y; }
      else {
        let n = null, nd = 99; for (const c of C) { const d = RP.dist(c, R); if (d < nd) { nd = d; n = c; } }
        if (n) { R.inp.mx = (R.x - n.x) / (nd || 1); R.inp.my = (R.y - n.y) / (nd || 1); }
      }
    }

    S.step = function (dt) {
      if (S.over) return;
      S.t += dt;
      if (R.bot) botRunner();
      const mudR = g.tagAt(R.x, R.y) === 1 ? K.MUD : 1;
      R.dcd -= dt;
      if (R.inp.a && !R.pa && R.dcd <= 0 && (R.inp.mx || R.inp.my)) { R.dash = K.DASH_T; R.dcd = K.DASH_CD; emit('dash', { x: R.x, y: R.y }); }
      R.pa = R.inp.a;
      if (R.dash > 0) R.dash -= dt;
      const ran = RP.drive(g, R, R.inp.mx, R.inp.my, K.RSPEED * mudR * (R.charm > 0 ? K.CHARM_SPD : 1) * (R.dash > 0 ? K.DASH_M : 1), dt, K.R);
      R.run += ran;
      while (S.prints.length && S.t - S.prints[0].t > K.PRINT_T) S.prints.shift();
      if (S.ph === 'play' && (S.pacc += ran) >= K.PRINT_GAP) { S.pacc = 0; S.prints.push({ id: ++S.pid, x: R.x, y: R.y, a: R.a, t: S.t }); }
      if (R.charm > 0) { R.charm -= dt; if (R.charm <= 0) emit('charmEnd'); }
      if (S.ph === 'head') {
        S.head -= dt;
        if (S.head <= 0) { S.ph = 'play'; emit('go'); }
        return;
      }
      S.time -= dt;
      S.seen = false;
      for (const c of C) {
        if (c.bot) botCatcher(c);
        c.cd -= dt;
        if (c.stun > 0) { c.stun -= dt; RP.drive(g, c, 0, 0, 0, dt, K.R, 5); c.pa = c.inp.a; continue; }
        if (c.lunge > 0) {
          c.lunge -= dt;
          RP.move(g, c, Math.cos(c.la) * K.LUNGE_V * dt, Math.sin(c.la) * K.LUNGE_V * dt, K.R);
          c.vx = Math.cos(c.la) * 3; c.vy = Math.sin(c.la) * 3; c.sp = K.LUNGE_V;
          if (c.lunge <= 0) { c.rec = K.REC; emit('miss', { id: c.id, x: c.x, y: c.y, near: RP.dist(c, R) < 2 ? 1 : 0 }); }
        } else if (c.rec > 0) { c.rec -= dt; RP.drive(g, c, 0, 0, 0, dt, K.R, 9); }
        else {
          if (c.inp.a && !c.pa && c.cd <= 0) { c.lunge = K.LUNGE_T; c.la = c.a; c.cd = K.CD; emit('lunge', { id: c.id, x: c.x, y: c.y }); }
          else RP.drive(g, c, c.inp.mx, c.inp.my, K.SPEED * (c.bot ? K.BOT : 1) * (g.tagAt(c.x, c.y) === 1 ? K.MUD : 1), dt, K.R);
        }
        c.pa = c.inp.a;
        const d = RP.dist(c, R);
        if (d < S.closest) S.closest = d;
        if (d < K.VIEW && RP.los(g, c.x, c.y, R.x, R.y)) S.seen = true;
        if (R.charm > 0) {
          if (d < 0.95) { c.stun = K.STUN; c.lunge = 0; c.rec = 0; const m = d || 1; c.vx = (c.x - R.x) / m * 9; c.vy = (c.y - R.y) / m * 9; emit('zap', { id: c.id, x: c.x, y: c.y }); }
        } else if (c.rec <= 0 && d < (c.lunge > 0 ? K.LUNGE_CATCH : K.CATCH)) {
          S.over = { winner: 'team', reason: 'caught', by: c.id, stats: { left: Math.ceil(S.time), ran: Math.round(R.run) } };
          emit('catch', { id: c.id, x: R.x, y: R.y });
          return;
        }
        if (S.item && d > 0 && Math.hypot(c.x - S.item.x, c.y - S.item.y) < 0.8) { emit('charmDeny', { id: c.id, x: S.item.x, y: S.item.y }); S.item = null; }
      }
      // the Thunder Charm: twice in larger parks. The Bandit wants it; a Ranger who reaches it first destroys it.
      if (charms.length && S.time <= S.total * charms[0]) {
        charms.shift();
        const far = K.ITEMS.map((p) => ({ x: p[0], y: p[1] })).sort((a, b) => Math.abs(RP.dist(a, R) - 12) - Math.abs(RP.dist(b, R) - 12));
        S.item = far[Math.floor(rnd() * 2)];
        emit('charmSpawn', { x: S.item.x, y: S.item.y });
      }
      if (S.item && Math.hypot(R.x - S.item.x, R.y - S.item.y) < 0.8) { R.charm = K.CHARM_T; S.item = null; emit('charmGet', { x: R.x, y: R.y }); }
      const sec = Math.ceil(S.time);
      if (sec <= 10 && sec < S.lastTick && sec > 0) emit('tick', { n: sec });
      S.lastTick = sec;
      if (S.time <= 0) { S.time = 0; S.over = { winner: 'solo', reason: 'time', stats: { closest: Math.round(S.closest * 10) / 10, ran: Math.round(R.run) } }; emit('timeup'); }
    };

    const r2 = RP.round1;
    S.snap = function (role) {
      const all = role !== 'team';
      const showR = all || S.seen || S.ph === 'head' && S.head > K.HEAD - 1.2 || !!S.over;
      const pr = [];
      for (const p of S.prints) {
        if (!all && !S.over && !C.some((c) => RP.dist(c, p) < K.VIEW && RP.los(g, c.x, c.y, p.x, p.y))) continue;
        pr.push({ id: p.id, x: r2(p.x), y: r2(p.y), a: r2(p.a), g: r2((S.t - p.t) / K.PRINT_T) });
      }
      return {
        pr, dc: all ? r2(Math.max(0, R.dcd) / K.DASH_CD) : 0,
        g: 'chase', ph: S.ph, head: r2(Math.max(0, S.head)), time: r2(S.time), total: S.total, seen: S.seen,
        it: S.item ? { x: S.item.x, y: S.item.y } : null,
        R: showR ? { x: r2(R.x), y: r2(R.y), a: r2(R.a), sp: r2(R.sp), ch: r2(Math.max(0, R.charm)), ds: R.dash > 0 ? 1 : 0 } : null,
        C: C.map((c) => ({ id: c.id, x: r2(c.x), y: r2(c.y), a: r2(c.lunge > 0 ? c.la : c.a), sp: r2(c.sp), l: c.lunge > 0 ? 1 : 0, rc: c.rec > 0 ? 1 : 0, st: c.stun > 0 ? 1 : 0,
          cd: r2(Math.max(0, c.cd) / K.CD), d: Math.round(RP.dist(c, R) * 2) })),
      };
    };
    return S;
  }

  RP.GAMES.chase = {
    id: 'chase', name: 'Dash Bandit', solo: 'The Bandit', team: 'Rangers', ...layout(4), layout, create,
    blurb: 'One Bandit runs. Everyone else hunts.',
    soloHow: ['You see the whole maze. They do not.', 'They run faster than you! Press DASH to burst away, then break their line of sight.', 'Grab the Thunder Charm to turn the tables.'],
    teamHow: ['You only see what is near you. Follow the paw prints!', 'You are faster than the Bandit. Your meter shows how far it is. Shout out colours!', 'Press A to dive. Miss and you eat dirt.'],
    soloKeys: ['Dash'], teamKeys: ['Dive'],
  };
})(typeof module === 'object' && module.exports ? require('./core.js') : self.RP);
