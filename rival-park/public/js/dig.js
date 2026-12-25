// Rival Park - SAND SECRETS (rules). The sides are the other way round from the other games: the phone HELPS the team.
// The Lookout (phone) can see what is buried: relics and curses. The Diggers on the big screen see only sand, so they
// dig where the Lookout shouts. One or two players are Mummies, out to wrap the Diggers up. They can hear the shouting too.
// With two phones, one Lookout sees only the relics and the other only the curses.
(function (RP) {
  'use strict';
  const W = 37, H = 21, CX = 18.5, CY = 10.5;
  const MAP = RP.makeGrid(W, H);
  MAP.rect(0, 0, W, H, 1); MAP.rect(1, 1, W - 2, H - 2, 0);
  for (const r of [[6, 4, 3, 1], [6, 5, 1, 2], [28, 4, 3, 1], [30, 5, 1, 2], [6, 16, 3, 1], [6, 14, 1, 2], [28, 16, 3, 1], [30, 14, 1, 2],
    [13, 8, 1, 2], [23, 11, 1, 2], [17, 3, 3, 1], [17, 17, 3, 1], [11, 13, 2, 1], [24, 7, 2, 1], [2, 10, 2, 1], [33, 10, 2, 1]]) MAP.rect(r[0], r[1], r[2], r[3], 1);

  const K = {
    R: 0.36, SPEED: 4.6, BOT: 0.9, TIME: 150,
    DIG_T: 0.85, DIG_R: 1.0, CURSE_T: 2.6,                 // hold A this long to dig; how near counts; a curse stuns you
    MSPEED: 3.7, MBOT: 0.92, CATCH: 0.78, DAZE: 3, LUNGE_T: 0.3, LUNGE_X: 2.1, LUNGE_CD: 5,
    OUT: 3.5, SAFE: 2.2, CAMP: 2.3,                        // wrapped up this long, then back at the camp fire
    PINGS: 3, PING_REGEN: 7, PING_T: 5,                    // the Lookout's flares: everyone sees them, Mummies too
    NEED: [0, 6, 9, 11, 12, 12, 13, 14, 15], SPARE: 3, CURSES: [0, 4, 5, 6, 7, 8, 9, 10, 10], LIVES: [0, 7, 5, 6, 7, 9, 10, 11, 12],
    TWO_MUMMY_LIVES: [0, 9, 8, 9, 11, 11, 12, 12, 12],
    GUESS: 2.6, GBOT: 3.5, IDLE: 1.2,                                             // robot Diggers: how far off their own guesses are
  };

  function create(cfg) {
    const rnd = RP.rng(cfg.seed || 1), g = MAP;
    const dig = cfg.team.filter((p) => !p.foe), foe = cfg.team.filter((p) => p.foe);
    const n = Math.min(8, dig.length), total = Math.round(K.TIME * ((cfg.opts && cfg.opts.len) || 1));
    if (!foe.length) for (let i = 0; i < (n >= 5 ? 2 : 1); i++) foe.push({ id: 'foe-' + i, name: 'Mummy', bot: true });
    const Rn = dig.map((p, i) => { const a = i / Math.max(1, dig.length) * RP.TAU; return { id: p.id, name: p.name, x: CX + Math.cos(a) * 1.4, y: CY + Math.sin(a) * 1.4, vx: 0, vy: 0, a, sp: 0, inp: { mx: 0, my: 0, a: false }, pa: false,
      out: 0, safe: 2.5, dig: 0, stun: 0, bot: p.bot ? { at: -9, goal: null, flee: null } : null }; });
    const corners = [[2.5, 2.5], [W - 2.5, H - 2.5], [W - 2.5, 2.5], [2.5, H - 2.5]];
    const Ms = foe.map((p, i) => ({ id: p.id, name: p.name, x: corners[i % 4][0], y: corners[i % 4][1], vx: 0, vy: 0, a: 0, sp: 0, inp: { mx: 0, my: 0, a: false }, pa: false,
      daze: 2.5, lunge: 0, lcd: 0, lx: 1, ly: 0, bot: p.bot ? { at: -9, tgt: null } : null }));
    const two = !!cfg.solo2;
    const guides = [{ id: cfg.solo.id, pings: 2, bot: cfg.solo.bot ? { at: 2 } : null }];
    if (two) guides.push({ id: cfg.solo2.id, pings: 2, bot: cfg.solo2.bot ? { at: 3 } : null });
    const S = { g, K, R: Rn, M: Ms, relics: [], curses: [], holes: [], pings: [], need: K.NEED[n], got: 0, lives: (Ms.length > 1 ? K.TWO_MUMMY_LIVES : K.LIVES)[n], time: total, total, t: 0, ev: [], over: null, lastTick: 99, seq: 0, guides };
    const far = (x, y, d) => S.relics.concat(S.curses).every((q) => Math.hypot(q.x - x, q.y - y) > d);
    const bury = (list) => { const p = RP.randFloor(g, rnd, (x, y) => Math.hypot(x - CX, y - CY) > 4 && far(x, y, 2.4)); list.push({ id: ++S.seq, x: p.x, y: p.y }); };
    for (let i = 0; i < S.need + K.SPARE; i++) bury(S.relics);
    for (let i = 0; i < Math.round(K.CURSES[n] * (two ? 1.4 : 1)); i++) bury(S.curses);

    const byId = new Map(Rn.concat(Ms, guides).map((e) => [e.id, e]));
    S.swap = RP.swap(Rn.concat(Ms), byId);
    S.setInput = (id, inp) => {
      const e = byId.get(id); if (!e || e.bot) return;
      if (e.pings !== undefined) {                 // a Lookout's phone sends taps
        if (inp.tn !== undefined && inp.tn !== e.tn && isFinite(+inp.tx) && isFinite(+inp.ty)) { e.tn = inp.tn; e.tap = { x: +inp.tx, y: +inp.ty }; }
        return;
      }
      e.inp.mx = +inp.mx || 0; e.inp.my = +inp.my || 0; e.inp.a = !!inp.a;
    };
    const emit = (k, o) => S.ev.push(Object.assign({ k }, o));
    const alive = () => Rn.filter((r) => r.out <= 0);
    const inCamp = (e) => Math.hypot(e.x - CX, e.y - CY) < K.CAMP;
    function ping(w, x, y) {
      if (w.pings < 1) return false;
      w.pings -= 1; S.pings.push({ id: ++S.seq, x: RP.clamp(x, 1, W - 1), y: RP.clamp(y, 1, H - 1), t: K.PING_T, by: guides.indexOf(w) });
      emit('ping', { x, y }); return true;
    }
    const nearest = (list, e, max) => { let bd = max === undefined ? 1e9 : max, q = null; for (const o of list) { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; q = o; } } return q; };

    function botGuide(w) {                         // a robot Lookout cannot shout, so it spends flares on the relic nearest each Digger
      const b = w.bot;
      if (S.t < b.at || w.pings < 1) return;
      b.at = S.t + K.GBOT + rnd() * 2;
      const two1 = two && guides.indexOf(w) === 1;
      const ds = alive().filter((r) => !S.pings.some((p) => Math.hypot(p.x - r.x, p.y - r.y) < 6));
      if (!ds.length) return;
      const r = ds[Math.floor(rnd() * ds.length)];
      const q = nearest(two1 ? S.curses : S.relics.filter((o) => !S.pings.some((p) => Math.hypot(p.x - o.x, p.y - o.y) < 1)), r);
      if (q && !two1) ping(w, q.x, q.y);
    }
    function botDigger(r) {
      const b = r.bot; r.inp.a = false; r.inp.mx = 0; r.inp.my = 0;
      if (r.dig > 0 && !Ms.some((m) => m.daze <= 0 && RP.dist(m, r) < 2.2)) { r.inp.a = true; return; }      // finish the hole unless a Mummy is on top of us
      if (S.t - b.at > 0.25) {
        b.at = S.t;
        const threats = r.safe > 0 || inCamp(r) ? [] : Ms.filter((m) => m.daze <= 0 && RP.dist(m, r) < 3.6);
        b.flee = threats.length ? (RP.fleeTo(g, r, threats, 12, b.flee, 1, null, K.MSPEED / (K.SPEED * K.BOT)) || { x: r.x * 2 - threats[0].x, y: r.y * 2 - threats[0].y }) : null;
        const p = nearest(S.pings.filter((q) => !Rn.some((o) => o !== r && o.out <= 0 && RP.dist(o, q) < RP.dist(r, q) - 0.5)), r);
        if (p) b.goal = { x: p.x, y: p.y, ping: p.id };
        else if (b.goal && b.goal.ping) { b.goal = null; b.idle = S.t + K.IDLE; }
        else if (!b.goal && S.t > (b.idle || 0)) {        // nobody is telling me anything: scratch my head, then have a guess
          const q = S.relics[Math.floor(rnd() * S.relics.length)];
          b.goal = q ? { x: RP.clamp(q.x + (rnd() - 0.5) * 2 * K.GUESS, 1.5, W - 1.5), y: RP.clamp(q.y + (rnd() - 0.5) * 2 * K.GUESS, 1.5, H - 1.5) } : null;
        }
      }
      if (b.flee) { const v = RP.goTo(g, r, b.flee.x, b.flee.y); r.inp.mx = v.x; r.inp.my = v.y; return; }
      if (!b.goal) return;
      if (Math.hypot(b.goal.x - r.x, b.goal.y - r.y) < 0.35) { r.inp.a = true; b.dug = true; return; }
      const v = RP.goTo(g, r, b.goal.x, b.goal.y); r.inp.mx = v.x; r.inp.my = v.y;
    }
    function botMummy(m) {
      const b = m.bot; m.inp.a = false;
      if (S.t - b.at > 0.3) {
        b.at = S.t; b.tgt = null; let bd = 1e9;
        for (const r of alive()) { if (r.safe > 0 || inCamp(r)) continue; const d = RP.dist(m, r) - (r.dig > 0 || r.stun > 0 ? 3 : 0) - (b.last === r ? 2 : 0) + (Ms.some((o) => o !== m && o.bot && o.bot.tgt === r) ? 5 : 0); if (d < bd) { bd = d; b.tgt = r; } }
        b.last = b.tgt;
        if (!b.tgt && (!b.roam || RP.dist(m, b.roam) < 1.5)) b.roam = RP.randFloor(g, rnd, (x, y) => Math.hypot(x - CX, y - CY) > 5);
      }
      const t = b.tgt || b.roam; if (!t) return;
      const v = RP.goTo(g, m, t.x, t.y); m.inp.mx = v.x; m.inp.my = v.y;
      if (b.tgt && RP.dist(m, b.tgt) < 2.3 && m.lcd <= 0) m.inp.a = true;
    }

    S.step = function (dt) {
      if (S.over) return;
      S.t += dt; S.time -= dt;
      // ---- Lookouts and their flares
      for (const w of guides) {
        w.pings = Math.min(K.PINGS, w.pings + dt / K.PING_REGEN);
        if (w.bot) botGuide(w);
        else if (w.tap) { if (!ping(w, w.tap.x, w.tap.y)) emit('nope', {}); w.tap = null; }
      }
      for (let i = S.pings.length - 1; i >= 0; i--) { S.pings[i].t -= dt; if (S.pings[i].t <= 0) S.pings.splice(i, 1); }
      // ---- Diggers
      for (const r of Rn) {
        if (r.out > 0) { r.out -= dt; if (r.out <= 0) { r.x = CX + (rnd() - 0.5) * 2; r.y = CY + (rnd() - 0.5) * 2; r.safe = K.SAFE; emit('back', { id: r.id, x: r.x, y: r.y }); } continue; }
        if (r.safe > 0) r.safe -= dt;
        if (r.stun > 0) { r.stun -= dt; r.dig = 0; RP.drive(g, r, 0, 0, 0, dt, K.R); r.pa = r.inp.a; continue; }
        if (r.bot) botDigger(r);
        if (r.inp.a && (r.dig > 0 || !r.pa)) {     // digging: feet planted until the hole is done or the button is let go
          if (r.dig <= 0) emit('digging', { id: r.id });
          r.dig += dt; RP.drive(g, r, 0, 0, 0, dt, K.R);
          if (r.dig >= K.DIG_T) {
            r.dig = 0; r.pa = true;
            const q = nearest(S.relics, r, K.DIG_R), c = q ? null : nearest(S.curses, r, K.DIG_R);
            if (q) {
              S.relics.splice(S.relics.indexOf(q), 1); S.got++; emit('relic', { id: r.id, x: q.x, y: q.y, n: S.got });
              if (r.bot) r.bot.goal = null;
              if (S.got >= S.need) { S.over = { winner: 'team', reason: 'relics', by: r.id, stats: { got: S.got, need: S.need, left: Math.ceil(S.time), lives: S.lives } }; return; }
            } else if (c) { S.curses.splice(S.curses.indexOf(c), 1); r.stun = K.CURSE_T; emit('curse', { id: r.id, x: c.x, y: c.y }); if (r.bot) r.bot.goal = null; }
            else { S.holes.push({ id: ++S.seq, x: r.x, y: r.y }); if (S.holes.length > 70) S.holes.shift(); emit('empty', { id: r.id, x: r.x, y: r.y }); if (r.bot) { r.bot.goal = null; r.bot.idle = S.t + K.IDLE; } }
            continue;
          }
        } else { r.dig = 0; RP.drive(g, r, r.inp.mx, r.inp.my, K.SPEED * (r.bot ? K.BOT : 1), dt, K.R); }
        r.pa = r.inp.a;
      }
      // ---- Mummies
      for (const m of Ms) {
        if (m.lcd > 0) m.lcd -= dt;
        if (m.daze > 0) { m.daze -= dt; RP.drive(g, m, 0, 0, 0, dt, K.R); m.pa = m.inp.a; continue; }
        if (m.bot) botMummy(m);
        if (m.inp.a && !m.pa && m.lcd <= 0 && m.lunge <= 0) {
          const k = Math.hypot(m.inp.mx, m.inp.my);
          m.lx = k > 0.2 ? m.inp.mx / k : Math.cos(m.a); m.ly = k > 0.2 ? m.inp.my / k : Math.sin(m.a);
          m.lunge = K.LUNGE_T; m.lcd = K.LUNGE_CD; emit('lunge', { id: m.id, x: m.x, y: m.y });
        }
        m.pa = m.inp.a;
        if (m.lunge > 0) { m.lunge -= dt; RP.drive(g, m, m.lx, m.ly, K.MSPEED * K.LUNGE_X, dt, K.R, 40); }
        else RP.drive(g, m, m.inp.mx, m.inp.my, K.MSPEED * (m.bot ? K.MBOT : 1), dt, K.R);
        for (const r of Rn) {
          if (r.out > 0 || r.safe > 0 || inCamp(r) || RP.dist(m, r) > K.CATCH) continue;
          r.out = K.OUT; r.dig = 0; r.stun = 0; S.lives--; m.daze = K.DAZE; m.lunge = 0;
          emit('wrap', { id: r.id, by: m.id, x: r.x, y: r.y, n: S.lives });
          if (S.lives <= 0) { S.over = { winner: 'foes', reason: 'wrapped', stats: { got: S.got, need: S.need } }; return; }
          break;
        }
      }
      const sec = Math.ceil(S.time);
      if (sec <= 10 && sec < S.lastTick && sec > 0) emit('tick', { n: sec });
      S.lastTick = sec;
      if (S.time <= 0) { S.time = 0; S.over = { winner: 'foes', reason: 'time', stats: { got: S.got, need: S.need } }; emit('timeup'); }
    };

    const r2 = RP.round1;
    S.snap = function (role) {
      // what is buried goes only to a Lookout's phone. With two Lookouts the first gets the relics, the second the curses.
      const over = !!S.over, relics = over || role === 'solo', curses = over || (role === 'solo' && !two) || role === 'solo2';
      const w = role === 'solo2' ? guides[1] : role === 'solo' ? guides[0] : null;
      return {
        g: 'dig', time: r2(S.time), total: S.total, got: S.got, need: S.need, lives: S.lives, two: two ? 1 : 0,
        R: Rn.map((r) => ({ id: r.id, x: r2(r.x), y: r2(r.y), a: r2(r.a), sp: r2(r.sp), o: r.out > 0 ? 1 : 0, sf: r.safe > 0 ? 1 : 0, dg: r2(r.dig / K.DIG_T), st: r.stun > 0 ? 1 : 0 })),
        M: Ms.map((m) => ({ id: m.id, x: r2(m.x), y: r2(m.y), a: r2(m.a), sp: r2(m.sp), dz: m.daze > 0 ? 1 : 0, ln: m.lunge > 0 ? 1 : 0, lc: r2(Math.max(0, m.lcd) / K.LUNGE_CD) })),
        H: S.holes.map((h) => ({ id: h.id, x: r2(h.x), y: r2(h.y) })),
        P: S.pings.map((p) => ({ id: p.id, x: r2(p.x), y: r2(p.y), t: r2(p.t), by: p.by })),
        Q: relics ? S.relics.map((q) => ({ id: q.id, x: q.x, y: q.y })) : [],
        X: curses ? S.curses.map((q) => ({ id: q.id, x: q.x, y: q.y })) : [],
        pg: w ? r2(w.pings) : 0,
      };
    };
    return S;
  }

  RP.GAMES.dig = {
    id: 'dig', name: 'Sand Secrets', solo: 'The Lookout', team: 'Diggers', foe: 'Mummies', foe1: 'Mummy', W, H, MAP, K, create,
    blurb: 'Only the phone knows where the relics are. Shout! The Mummies are listening.',
    soloHow: ['You are on the Diggers\' side. Only you can see what is buried: relics (dig!) and curses (do not!).', 'SHOUT directions at your Diggers. The Mummies can hear you too.', 'Tap the map to drop a flare everyone can see. You only have a few.'],
    teamHow: ['You only see sand. Listen to your Lookout, stand on the spot and hold A to dig.', 'Dig up enough relics before sunrise. A curse leaves you dizzy.', 'One or two players are Mummies. If they touch you the team loses a life. The camp fire is safe.'],
    foeHow: ['You are a Mummy! Touch a Digger to wrap them up.', 'Press A to lunge. Diggers are stuck while they dig.', 'Listen to the Lookout: they are telling you where everyone is going.'],
    soloKeys: ['Flare'], teamKeys: ['Dig'], foeKeys: ['Lunge'], tapSolo: true, tapHow: 'Shout directions! Tap the map to drop a flare', guide: true, duo: true,
  };
})(typeof module === 'object' && module.exports ? require('./core.js') : self.RP);
