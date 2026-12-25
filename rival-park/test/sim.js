// Headless checks of the rule sets: maps are sound, bots can finish rounds, and the key rules hold.
const assert = require('assert');
const RP = require('../public/js/core.js');
for (const f of ['chase', 'manor', 'orchard', 'parade', 'maze', 'comet', 'dig', 'titan']) require('../public/js/' + f + '.js');
let n = 0;
const ok = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };
const mk = (id, size, soloBot = true, teamBot = true, seed = 7, map) => RP.GAMES[id].create({ seed, map, solo: { id: 's', name: 'S', bot: soloBot }, team: Array.from({ length: size }, (_, i) => ({ id: 't' + i, name: 'T' + i, bot: teamBot })) });
const run = (g, secs) => { for (let i = 0; i < secs * 60 && !g.over; i++) g.step(1 / 60); };

for (const id of ['chase', 'manor', 'orchard', 'parade', 'maze', 'comet', 'dig', 'titan']) {
  const G = RP.GAMES[id];
  ok(id + ': every floor tile is reachable', () => {
    let start = -1; for (let i = 0; i < G.MAP.c.length; i++) if (!G.MAP.c[i]) { start = i; break; }
    const f = RP.field(G.MAP, [[start % G.W, Math.floor(start / G.W)]]);
    for (let i = 0; i < f.length; i++) assert(G.MAP.c[i] || f[i] >= 0, 'cut-off tile at ' + (i % G.W) + ',' + Math.floor(i / G.W));
  });
  ok(id + ': bot rounds finish for every team size, snapshots are JSON-safe', () => {
    for (let size = 1; size <= 4; size++) for (let seed = 1; seed <= 3; seed++) {
      const g = mk(id, size, true, true, seed);
      for (let i = 0; i < 60 * 400 && !g.over; i++) { g.step(1 / 60); if (i % 30 === 0) { const s = JSON.stringify(g.snap('team')) + JSON.stringify(g.snap('solo')); assert(!/null,null|NaN/.test(s.replace(/"R":null|"P":null|"it":null|"hand":null|"sh":0/g, '')), 'bad number in snapshot'); } g.ev.length = 0; }
      assert(g.over, id + ' with ' + size + ' never ended');
      assert(['solo', 'team', 'foes'].includes(g.over.winner));
    }
  });
  ok(id + ': nobody ends up inside a wall', () => {
    const g = mk(id, 3);
    for (let i = 0; i < 60 * 60 && !g.over; i++) {
      g.step(1 / 60);
      const all = id === 'chase' ? [g.R, ...g.C] : id === 'manor' ? [g.P, ...g.H] : id === 'parade' ? [...g.M, ...g.G] : id === 'maze' ? [...g.R, ...g.B] : id === 'comet' ? g.R : id === 'dig' ? [...g.R, ...g.M] : id === 'titan' ? g.H : [...g.R, ...g.G];
      for (const e of all) assert(!g.g.solid(Math.floor(e.x), Math.floor(e.y)), 'in a wall at ' + e.x + ',' + e.y);
    }
  });
}

for (const id of ['chase', 'manor', 'orchard', 'parade', 'maze', 'comet', 'dig', 'titan']) ok(id + ': somebody can take over any robot on the team in the middle of a round', () => {
  for (const at of [0, 5, 20]) for (let i = 0; i < 4; i++) {
    const team = Array.from({ length: 4 }, (_, k) => ({ id: 't' + k, name: 'T' + k, bot: true, foe: id === 'dig' && k === 3, crew: id === 'titan' && k < 2 }));
    const g = RP.GAMES[id].create({ seed: 5, solo: { id: 's', name: 'S', bot: true }, team, opts: { len: 1 } });
    run(g, at);
    if (g.over) continue;
    assert(!g.swap('nobody', { id: 'late', name: 'Late' }));
    assert(g.swap('t' + i, { id: 'late', name: 'Late' }));
    const list = g.R && g.R.length ? g.R : g.C || g.H || (id === 'parade' ? g.G : []);
    const me = [...list, ...(g.H || []), ...(g.M || []), ...(g.crew || [])].find((e) => e.id === 'late');
    assert(me && !me.bot, 'the character is there, and is no robot');
    g.setInput('late', { mx: 1, my: 0, a: false }); assert.strictEqual(me.inp.mx, 1);
    for (let n = 0; n < 60 * 400 && !g.over; n++) { if (n % 20 === 0) g.setInput('late', { mx: Math.sin(n), my: Math.cos(n * 0.7), a: n % 40 === 0 }); g.step(1 / 60); if (n % 60 === 0) { g.snap('team'); g.snap('solo'); } }
    assert(g.over, 'the round still ends');
  }
});

ok('dynamic parks have connected floors, clear spawns and reachable objectives at every size', () => {
  for (const id of ['chase', 'orchard']) {
    let area = 0;
    for (let size = 2; size <= 8; size++) {
      const G = RP.GAMES[id].layout(size);
      const s = RP.GAMES[id].create({ players: size, solo: { id: 's' }, team: Array.from({ length: Math.max(3, size - 1) }, (_, id) => ({ id })) });
      const f = RP.field(s.g, [[1, 1]]);
      assert(s.g.c.every((tile, i) => tile || f[i] >= 0));
      if (id === 'chase' || size > 4) assert(G.W * G.H > area);
      area = G.W * G.H;
      const points = id === 'chase' ? [s.R, ...s.C, ...G.K.ITEMS.map(([x, y]) => ({ x, y }))]
        : [...s.R, ...s.G, ...G.TREES.flatMap(t => t.pads)];
      for (const p of points) for (const dx of [-0.36, 0.36]) for (const dy of [-0.36, 0.36])
        assert(!s.g.solid(Math.floor(p.x + dx), Math.floor(p.y + dy)), id + ' blocked at size ' + size);
      if (id === 'orchard') assert.strictEqual(s.G.length, size >= 6 ? 3 : 2);
    }
  }
});
ok('orchard: a third Keeper assists independently, with a smaller fruit goal', () => {
  const cfg = { solo: { id: 's' }, team: Array.from({ length: 5 }, (_, id) => ({ id })) };
  const g = RP.GAMES.orchard.create(cfg);
  assert(g.target < RP.GAMES.orchard.create({ ...cfg, keepers: 2 }).target);
  g.setInput('s', { mx: 1, ax: -1 });
  run(g, 2);
  assert(g.G[0].mx === 1 && g.G[1].mx === -1 && g.G[2].bot.tgt);
});
ok('manor: light wins on the last grab frame, leaves the Phantom its controls, and blocks re-grabs after the beam stops', () => {
  const g = mk('manor', 2, false, false), [h, ally] = g.H;
  Object.assign(h, { x: 4, y: 3.5 });
  Object.assign(ally, { x: 2, y: 3.5, a: 0 });
  Object.assign(g.P, { x: 4.6, y: 3.5 });
  run(g, 1);
  assert(h.held);
  g.setInput(ally.id, { a: true });
  g.step(1 / 60);
  assert(!h.held && !h.down && g.P.hp < 100);
  const at = { x: g.P.x, y: g.P.y };
  run(g, 0.5);
  assert(g.P.lit && g.P.x === at.x && g.P.y === at.y, 'light does not move a Phantom whose stick is still');
  g.setInput('s', { mx: -1 }); run(g, 0.2);
  assert(g.P.lit && g.P.vx < -2, 'and it can walk towards the lamp');
  g.setInput('s', {});
  g.setInput(ally.id, {});
  run(g, 2.2);
  Object.assign(g.P, { x: 4.6, y: 3.5 });
  run(g, 0.15);
  assert(!h.held && !g.P.grab && h.imm === 0);
  run(g, 0.25);
  assert(h.held);
});
ok('manor: a dash into the edge of a beam cannot grab on that tick', () => {
  const g = mk('manor', 1, false, false);
  Object.assign(g.H[0], { x: 3, y: 3.5, a: 0 });
  Object.assign(g.P, { x: 3.7, y: 3.8, vy: -6 });
  g.setInput('t0', { a: true });
  g.setInput('s', { my: -1, a: true });
  g.step(1 / 60);
  assert(g.P.lit && !g.P.grab && g.P.repel > 2);
  g.step(1 / 60);
  assert(g.P.vy < -3 && Math.abs(g.P.vx) < 1e-9, 'the dash goes on where the stick points');
});
for (const F of RP.GAMES.manor.FLOORS) ok('manor, ' + F.name + ': sound floor, clear starts, no strays in walls, rounds finish', () => {
  const field = RP.field(F.MAP, [[F.SPOTS[0][0], F.SPOTS[0][1]]]);
  F.MAP.c.forEach((c, i) => assert(c || field[i] >= 0, 'cut-off tile at ' + (i % F.W) + ',' + Math.floor(i / F.W)));
  assert(F.SPOTS.length === 8 && F.ROOMS.length > 8);
  for (const [x, y] of [...F.SPOTS, ...F.ROOMS]) for (const dx of [-0.36, 0.36]) for (const dy of [-0.36, 0.36]) assert(!F.MAP.solid(Math.floor(x + dx), Math.floor(y + dy)), 'blocked place ' + x + ',' + y);
  for (let i = 0; i < 8; i++) {
    for (const [x, y] of F.SPOTS) assert(Math.hypot(F.ROOMS[i][0] - x, F.ROOMS[i][1] - y) > 3, 'a Phantom starts on a Seeker');
    assert(Math.hypot(F.ROOMS[i][0] - F.ROOMS[7 - i][0], F.ROOMS[i][1] - F.ROOMS[7 - i][1]) > 6, 'two Phantoms start together');
  }
  for (const size of [1, 3, 8]) for (const duo of [false, true]) {
    const g = RP.GAMES.manor.create({ map: F.id, seed: size, solo: { id: 's', bot: true }, solo2: duo ? { id: 'q', bot: true } : null, team: Array.from({ length: size }, (_, i) => ({ id: 't' + i, bot: true })) });
    for (let i = 0; i < 60 * 300 && !g.over; i++) {
      g.step(1 / 60);
      for (const h of g.H) assert(!F.MAP.solid(Math.floor(h.x), Math.floor(h.y)), 'a Seeker in a wall');
      for (const p of g.Ps) assert(!F.PHASE.solid(Math.floor(p.x), Math.floor(p.y)), 'a Phantom in a wall');
    }
    assert(g.over);
  }
});
ok('manor: only a Phantom goes through a cracked wall; light finds it inside, but not beyond', () => {
  const g = mk('manor', 1, false, false, 7, 'crypt'), h = g.H[0];
  Object.assign(g.P, { x: 8.5, y: 7.5 }); Object.assign(h, { x: 8.5, y: 7.5, imm: 99 });
  g.setInput('s', { mx: 1 }); g.setInput('t0', { mx: 1 }); run(g, 1.2);
  assert(g.P.x > 12 && h.x < 11, 'Phantom through, Seeker not');
  Object.assign(g.P, { x: 11.5, y: 7.5 }); Object.assign(h, { x: 10.75, y: 7.5, a: 0, imm: 0 });
  g.setInput('s', {}); g.setInput('t0', { a: true }); run(g, 0.5);
  assert(g.P.hp < 100 && !g.P.grab);
  const { hp } = g.P; Object.assign(g.P, { x: 12.6, y: 7.5 }); run(g, 0.5);
  assert.strictEqual(g.P.hp, hp, 'the far side of the wall is dark');
});
ok('manor: light goes through glass; grabs and feet do not', () => {
  const g = mk('manor', 1, false, false, 7, 'conservatory'), h = g.H[0];
  Object.assign(h, { x: 2.6, y: 4.5, a: 0 }); Object.assign(g.P, { x: 4.4, y: 4.5 });
  g.setInput('s', { mx: -1 }); run(g, 0.5);
  assert(g.P.x > 4.3 && !g.P.grab);
  g.setInput('t0', { a: true }); run(g, 0.5);
  assert(g.P.lit && g.P.hp < 100 && g.snap('team').P);
});
ok('manor: independent views, shared energy, and no hidden partner leak', () => {
  const g = RP.GAMES.manor.create({ solo: { id: 'p' }, solo2: { id: 'q' }, team: [{ id: 'h' }] });
  const [p, q] = g.Ps;
  assert.deepStrictEqual(g.snap('solo').P2, g.snap('solo2').P);
  assert(!g.snap('team').P && !g.snap('team').P2);
  Object.assign(p, { x: 28, y: 15.5 });
  Object.assign(q, { x: 4, y: 3.5 });
  Object.assign(g.H[0], { x: 2, y: 3.5, a: 0 });
  g.setInput('h', { a: true });
  g.step(1 / 60);
  assert(!g.snap('team').P && g.snap('team').P2 && g.snap('solo2').hp < 100);
  assert(q.repel && !p.repel);
});

ok('chase: the team view hides the Bandit unless a Ranger can see it', () => {
  const g = mk('chase', 1, false, false);
  run(g, 7);                                   // head start over, nobody moved
  g.R.x = 1.5; g.R.y = 1.5; g.C[0].x = 33.5; g.C[0].y = 19.5;
  g.step(1 / 60);
  assert.strictEqual(g.snap('team').R, null);
  assert(g.snap('solo').R);
  g.C[0].x = 4.5; g.C[0].y = 1.5; g.step(1 / 60);
  assert(g.snap('team').R, 'visible down a clear corridor');
});
ok('chase: touching the Bandit ends the round; the clock running out saves it', () => {
  let g = mk('chase', 1, false, false);
  run(g, 7); g.C[0].x = g.R.x + 0.5; g.C[0].y = g.R.y; g.step(1 / 60);
  assert.deepStrictEqual([g.over.winner, g.over.reason], ['team', 'caught']);
  g = mk('chase', 1, false, false);
  g.R.x = 1.5; g.R.y = 1.5; run(g, 130);
  assert.deepStrictEqual([g.over.winner, g.over.reason], ['solo', 'time']);
});
ok('chase: a missed dive leaves the Ranger on the floor; the charm stuns', () => {
  const g = mk('chase', 1, false, false);
  run(g, 7); g.R.x = 1.5; g.R.y = 1.5;
  g.setInput('t0', { a: true }); g.step(1 / 60); assert(g.C[0].lunge > 0);
  g.setInput('t0', { a: false }); run(g, 0.4); assert(g.C[0].rec > 0, 'recovering after the dive');
  g.R.charm = 5; g.C[0].rec = 0; g.C[0].x = 1.9; g.C[0].y = 1.5; g.step(1 / 60);
  assert(g.C[0].stun > 0 && !g.over);
});
ok('manor: the Phantom is hidden from the team until lit, and light hurts it', () => {
  const g = mk('manor', 2, false, false);
  g.P.x = 28; g.P.y = 15.5; g.step(1 / 60);
  assert.strictEqual(g.snap('team').P, null);
  const h = g.H[0]; h.x = 26; h.y = 15.5; h.a = 0; g.P.x = 29; g.P.y = 15.5;
  g.setInput('t0', { a: true }); run(g, 0.5);
  assert(g.P.hp < 100 && g.snap('team').P, 'lit and visible');
});
ok('manor: equal warnings from opposite sides produce the same blind search', () => {
  const games = [-1, 1].map(side => {
    const g = mk('manor', 1, false);
    Object.assign(g.H[0], { x: 28, y: 15.5, a: Math.PI / 2 });
    Object.assign(g.P, { x: 28 + side * 3, y: 15.5 });
    return g;
  });
  for (let i = 0; i < 36; i++) {
    for (const g of games) {
      g.step(1 / 60);
      assert.strictEqual(g.snap('team').P, null);
      assert(g.H[0].rum > 0.45);
    }
    assert.deepStrictEqual(games[0].H[0].inp, games[1].H[0].inp);
  }
  assert(games[0].H[0].on, 'the warning still prompts a flashlight sweep');
});
ok('manor: bots can aim at a revealed Phantom but cannot see through walls', () => {
  const g = mk('manor', 1, false), h = g.H[0];
  Object.assign(h, { x: 26, y: 15.5 });
  Object.assign(g.P, { x: 29, y: 15.5, vis: 0.75 });
  g.step(1 / 60);
  assert(h.on && h.inp.mx > 0);
  Object.assign(h, { x: 26, y: 13.5 });
  Object.assign(g.P, { x: 26, y: 11.5 });
  g.step(1 / 60);
  assert(!h.on && !h.inp.mx && !h.inp.my, 'lost sight behind the wall');
});
ok('manor: a grab from the dark faints a Seeker; a friend\'s light wakes them; all down loses', () => {
  const g = mk('manor', 2, false, false);
  const [a, b] = g.H; a.x = 4; a.y = 3.5; b.x = 28; b.y = 15.5; g.P.x = 4.5; g.P.y = 3.5;
  run(g, 1.3); assert(a.down, 'fainted');
  g.P.x = 20; g.P.y = 3.5; b.x = 2; b.y = 3.5; b.a = 0; g.setInput('t1', { a: true });
  run(g, 3); assert(!a.down, 'revived by light');
  g.setInput('t1', { a: false }); a.imm = 0; b.imm = 0; a.x = 4; a.y = 4.8; g.P.x = 4.4; g.P.y = 4.8; run(g, 1.3); g.P.gcd = 0; g.P.x = b.x + 0.4; g.P.y = b.y; run(g, 1.5);
  assert.deepStrictEqual([g.over && g.over.winner, g.over && g.over.reason], ['solo', 'allDown']);
});
ok('orchard: buttons shake a tree, fruit slows you, a tag spills it, three tags lose', () => {
  const g = mk('orchard', 1, false, false);
  const r = g.R[0], tr = g.trees[0], pad = tr.t.pads[0];
  g.G[0].x = 30; g.G[0].y = 14; g.G[1].x = 31; g.G[1].y = 14;
  r.x = pad.x; r.y = pad.y; run(g, 4);
  assert(g.fruit.length === 3 || r.n > 0, 'fruit fell');
  r.n = 6; const slow = 5.0 * (1 - 0.05 * 6);
  g.setInput('t0', { mx: 1, my: 0 }); run(g, 0.6); assert(Math.abs(r.sp - slow) < 0.4, 'slowed to ' + r.sp);
  g.setInput('t0', { mx: 0, my: 0, a: true }); g.step(1 / 60); assert.strictEqual(r.n, 5, 'dropped one');
  g.setInput('t0', {});
  for (let k = 0; k < 3; k++) { r.inv = 0; r.out = 0; g.G[0].gloat = 0; g.G[0].x = r.x + 0.3; g.G[0].y = r.y; g.step(1 / 60); g.G[0].x = 30; g.G[0].y = 14; }
  assert.deepStrictEqual([g.over.winner, g.over.reason], ['solo', 'caught3']);
});
ok('orchard: holding the target between the team wins', () => {
  const g = mk('orchard', 2, false, false);
  g.G[0].x = 30; g.G[1].x = 31; g.R[0].n = 10; g.R[1].n = g.target - 10; g.step(1 / 60);
  assert.deepStrictEqual([g.over.winner, g.over.reason], ['team', 'feast']);
});
ok('parade: the team view does not say who the Copycat is; stealing enough gems wins', () => {
  const g = mk('parade', 2, false, false);
  const t = g.snap('team'), so = g.snap('solo');
  assert.strictEqual(t.me, 0); assert.strictEqual(so.me, g.T.id);
  assert.deepStrictEqual(Object.keys(t.M.find((m) => m.id === g.T.id)), Object.keys(t.M.find((m) => m.id !== g.T.id)));
  for (let i = 0; i < 4 && !g.over; i++) { const p = RP.GAMES.parade.PEDS[i]; g.T.x = p[0] + 0.5; g.T.y = p[1] + 1.5; g.setInput('s', { mx: 0, my: 0, a: true }); run(g, 1.3); }
  assert(g.over && g.over.winner === 'solo' && g.over.reason === 'heist');
});
ok('parade: unmasking the Copycat wins; three innocents unmasked loses', () => {
  let g = mk('parade', 1, false, false);
  g.G[0].x = g.T.x - 0.8; g.G[0].y = g.T.y; g.G[0].a = 0;
  for (const m of g.M) if (m !== g.T) { m.x = 2; m.y = 2; }
  g.setInput('t0', { mx: 0, my: 0, a: true }); run(g, 0.1);
  assert(g.over && g.over.winner === 'team' && g.over.reason === 'unmasked');
  assert(!g.snap('team').replay);
  g = mk('parade', 1, false, false);
  for (let k = 0; k < 3; k++) {
    g.T.x = 28.5; g.T.y = 16.5;
    const m = g.M.find((q) => q !== g.T && !q.out); m.x = 3.3; m.y = 2.5; g.G[0].x = 2.5; g.G[0].y = 2.5; g.G[0].a = 0; g.G[0].stun = 0; g.G[0].cd = 0;
    for (const q of g.M) if (q !== g.T && q !== m) { q.x = 20.5; q.y = 16.5; }
    g.setInput('t0', { a: false }); run(g, 0.05); g.setInput('t0', { a: true }); run(g, 0.05);
  }
  assert(g.snap('team').replay);
  run(g, 8);
  assert(g.over && g.over.winner === 'solo' && g.over.reason === 'fooled', JSON.stringify(g.over));
});
for (const correct of [true, false]) ok('parade: last guess replays the approach and delays the ' + (correct ? 'catch' : 'escape'), () => {
  const g = mk('parade', 1, false, false);
  g.wrong = 2;
  for (const m of g.M) { m.x = 28; m.y = 16; if (m.npc) m.npc.wait = 10; }
  const pick = correct ? g.T : g.M.find(m => m !== g.T);
  Object.assign(pick, { x: 7, y: 2.5 });
  Object.assign(g.G[0], { x: 2, y: 2.5, a: 0 });
  g.setInput('t0', { mx: 1, a: true });
  run(g, 1.05);
  assert(!g.snap('team').replay && g.wrong === 2, 'empty swipe costs no guess');
  g.time = 0.03;
  g.setInput('t0', { a: false }); g.step(1 / 60);
  g.setInput('t0', { a: true }); g.step(1 / 60);
  const start = g.snap('team');
  assert(!g.over && start.replay.pick === pick.id && !('correct' in start.replay));
  assert(!g.ev.some(e => ['wrong', 'unmask'].includes(e.k)));
  assert.deepStrictEqual(start, g.snap('solo'));
  assert.strictEqual(start.me, 0);
  assert.strictEqual(start.wrong, 2);
  const time = g.time;
  run(g, 2.7);
  const freeze = g.snap('team');
  assert(freeze.G[0].x > start.G[0].x + 3);
  assert(!freeze.me && !freeze.M.find(m => m.id === pick.id).o && !g.over);
  run(g, .6);
  const verdict = g.snap('team');
  assert.strictEqual(verdict.replay.correct, correct);
  assert.strictEqual(verdict.me, correct ? g.T.id : 0);
  run(g, 1.4);
  assert.strictEqual(g.snap('team').me, g.T.id);
  assert.strictEqual(g.time, time);
  run(g, 3);
  assert.strictEqual(g.over.reason, correct ? 'unmasked' : 'fooled');
  assert.strictEqual(g.over.stats.wrong, correct ? 2 : 3);
  if (correct) assert.strictEqual(g.over.by, 't0');
});
ok('parade: simultaneous guesses can start a replay with no prior recording', () => {
  const g = mk('parade', 2, false, false);
  g.wrong = 1;
  for (const m of g.M) Object.assign(m, { x: 28, y: 16 });
  const innocent = g.M.find(m => m !== g.T);
  for (const [i, target] of [innocent, g.T].entries()) {
    Object.assign(g.G[i], { x: 2 + 5 * i, y: 2, a: 0 });
    Object.assign(target, { x: 2.8 + 5 * i, y: 2 });
    g.setInput('t' + i, { a: true });
  }
  g.step(1 / 60);
  const s = g.snap('team');
  assert.strictEqual(s.replay.guard, 't1');
  assert(s.M.every(m => Number.isFinite(m.x)));
  run(g, 6);
  assert.strictEqual(g.over.by, 't1');
});
ok('maze: the team is told only about Golems and keys a torch has found; a slammed gate is a wall until it lifts', () => {
  const g = mk('maze', 1, false, false);
  const t = g.snap('team'), so = g.snap('solo');
  assert.strictEqual(t.B.length, 0); assert.strictEqual(t.K.length, 0); assert.strictEqual(t.hand, null);
  assert(so.B.length === 1 && so.K.length > 3 && so.hand);
  const q = g.gates[0], cell = q.cells[0];
  g.hand.x = q.x; g.hand.y = q.y; g.energy = 3;
  g.setInput('s', { a: true }); run(g, 0.1);
  assert(g.g.solid(cell[0], cell[1]), 'the gate should be shut');
  run(g, 7); assert(!g.g.solid(cell[0], cell[1]), 'the gate should lift again');
});
ok('maze: the Warden slams a gate by tapping near it; the same tap is not replayed', () => {
  const g = mk('maze', 1, false, false), q = g.gates[5], cell = q.cells[0];
  g.energy = 3;
  g.setInput('s', { tx: q.x + 0.6, ty: q.y - 0.5, tn: 1 }); run(g, 0.05);
  assert(g.g.solid(cell[0], cell[1]) && q.t > 0, 'tapped gate shuts');
  const e = g.energy; q.t = 0.01; run(g, 3);                       // it lifts and cools down; the phone keeps sending tap 1
  for (let i = 0; i < 30; i++) { g.setInput('s', { tx: q.x, ty: q.y, tn: 1 }); run(g, 0.05); }
  assert(!g.g.solid(cell[0], cell[1]) && g.energy >= e, 'an old tap does nothing');
  g.setInput('s', { tx: 15.5, ty: 9.5, tn: 2 }); run(g, 0.05);     // a tap far from any gate
  assert(g.gates.every((x) => x.t <= 0));
});
ok('maze: a key only counts once carried home; a Golem catch costs a life and the key', () => {
  const g = mk('maze', 1, false, false), r = g.R[0], k = g.keys[0], m = g.B[0];
  m.daze = 99; r.x = k.x; r.y = k.y; run(g, 0.05);
  assert(r.carry && g.got === 0);
  m.daze = 0; m.x = r.x + 0.3; m.y = r.y; const lives = g.lives; run(g, 0.05);
  assert(!r.carry && g.lives === lives - 1 && r.out > 0, 'caught');
  m.daze = 99; run(g, 4); r.x = g.keys[0].x; r.y = g.keys[0].y; run(g, 0.05); assert(r.carry);
  r.x = 15.5; r.y = 9.5; run(g, 0.05); assert.strictEqual(g.got, 1);
});
ok('comet: the team is told about a comet only once its shadow shows; a tap is not replayed', () => {
  const g = mk('comet', 1, false, false), K = RP.GAMES.comet.K;
  g.energy = 4; g.R[0].safe = 0;
  g.setInput('s', { tx: 5, ty: 5, tn: 1 }); run(g, 0.05);
  assert.strictEqual(g.M.length, 1); assert.strictEqual(g.snap('solo').M.length, 1); assert.strictEqual(g.snap('team').M.length, 0);
  assert(!JSON.stringify(g.ev).includes('"x":5'), 'no event gives the spot away');
  run(g, K.FUSE - K.WARN + 0.05); assert.strictEqual(g.snap('team').M.length, 1, 'shadow shows late');
  for (let i = 0; i < 20; i++) { g.setInput('s', { tx: 5, ty: 5, tn: 1 }); run(g, 0.05); }
  assert.strictEqual(g.M.length, 0); assert.strictEqual(g.C.length, 1, 'one comet, one crater');
});
ok('comet: a comet flattens whoever is under it, unless they dive; the crater stays hot; shards count', () => {
  const g = mk('comet', 2, false, false), K = RP.GAMES.comet.K, a = g.R[0], b = g.R[1];
  a.safe = 0; b.safe = 0; a.x = 5; a.y = 5; b.x = 5.6; b.y = 5; g.energy = 4; const lives = g.lives;
  g.setInput('s', { tx: 5.3, ty: 5, tn: 1 }); run(g, K.FUSE - 0.1);
  g.setInput('t1', { mx: 0, my: 0, a: true }); run(g, 0.15);                 // b dives through the blast (standing still: dives the way it faces)
  assert(a.out > 0 && b.out <= 0, 'a is hit, b dived'); assert.strictEqual(g.lives, lives - 1);
  g.setInput('t1', { mx: 0, my: 0, a: false }); b.roll = 0; b.x = 5.3; b.y = 5; run(g, 0.05);
  assert(b.out > 0, 'the crater burns'); assert.strictEqual(g.lives, lives - 2);
  const h = mk('comet', 1, false, false), r = h.R[0], q = h.shards[0]; r.x = q.x; r.y = q.y; run(h, 0.05);
  assert.strictEqual(h.got, 1); assert.strictEqual(h.shards.length, K.SHARDS[1]);
});
ok('dig: only a Lookout is told what is buried; two Lookouts split relics and curses; a flare is public', () => {
  const g = mk('dig', 2, false, false);
  assert(g.snap('team').Q.length === 0 && g.snap('team').X.length === 0, 'the team sees only sand');
  assert(g.snap('solo').Q.length > 0 && g.snap('solo').X.length > 0, 'one Lookout sees both');
  g.setInput('s', { tx: 9, ty: 9, tn: 1 }); run(g, 0.05);
  assert.strictEqual(g.snap('team').P.length, 1);
  const h = RP.GAMES.dig.create({ seed: 3, solo: { id: 's', bot: false }, solo2: { id: 's2', bot: false }, team: [{ id: 't0', bot: false }, { id: 't1', bot: false }, { id: 'm', bot: false, foe: true }] });
  assert(h.snap('solo').Q.length > 0 && h.snap('solo').X.length === 0 && h.snap('solo2').Q.length === 0 && h.snap('solo2').X.length > 0);
  assert.strictEqual(h.M.length, 1); assert.strictEqual(h.M[0].id, 'm'); assert.strictEqual(h.R.length, 2);
});
ok('dig: digging on a relic scores, on a curse stuns, elsewhere leaves a hole; a Mummy touch costs a life', () => {
  const g = mk('dig', 1, false, false), K = RP.GAMES.dig.K, r = g.R[0], m = g.M[0];
  m.daze = 99; r.safe = 0;
  const q = g.relics[0]; r.x = q.x + 0.4; r.y = q.y; g.setInput('t0', { a: true }); run(g, K.DIG_T + 0.1);
  assert.strictEqual(g.got, 1);
  g.setInput('t0', { a: false }); run(g, 0.05);
  const c = g.curses[0]; r.x = c.x; r.y = c.y; g.setInput('t0', { a: true }); run(g, K.DIG_T + 0.1);
  assert(r.stun > 0, 'cursed'); g.setInput('t0', { a: false }); run(g, K.CURSE_T + 0.1);
  r.x = 3.5; r.y = 18.5; const holes = g.holes.length; g.setInput('t0', { a: true }); run(g, K.DIG_T + 0.1);
  assert(g.holes.length === holes + 1 || g.got === 2 || r.stun > 0);
  g.setInput('t0', { a: false }); r.stun = 0; m.daze = 0; m.x = r.x + 0.3; m.y = r.y; const lives = g.lives; run(g, 0.05);
  assert(r.out > 0 && g.lives === lives - 1, 'wrapped');
});
ok('titan: phones share one robot; only the crew is told where cannons point; the shield stops a bolt, a bare side does not', () => {
  const G = RP.GAMES.titan, K = G.K;
  assert.deepStrictEqual(G.stations(1), ['captain']); assert.deepStrictEqual(G.stations(4), ['pilot', 'gunner', 'shield', 'gunner']);
  const g = G.create({ seed: 2, solo: { id: 's', bot: false }, team: [{ id: 'c1', bot: false, crew: true }, { id: 'c2', bot: false, crew: true }, { id: 'h', bot: false }] });
  assert.strictEqual(g.H.length, 1); assert.strictEqual(g.crew.length, 3);
  g.setInput('c1', { mx: 1, my: 0 }); run(g, 1);                       // the Gunner swings the barrel round to the right
  assert(Math.abs(g.crew[1].a) < 0.1); assert.strictEqual(g.snap('team').U[1].a, 0); assert(Math.abs(g.snap('solo').U[1].a) < 0.1);
  const x0 = g.T.x; g.setInput('s', { mx: 1, my: 0 }); run(g, 1); assert(g.T.x > x0 + 1, 'the Pilot steers');
  g.setInput('s', {}); const h = g.H[0], hp = g.T.hp;
  g.T.sh.a = Math.PI / 2; h.safe = 0; h.x = g.T.x; h.y = g.T.y + 5; g.setInput('h', { a: true }); run(g, 0.6);      // from the shielded side
  assert.strictEqual(g.T.hp, hp, 'blocked');
  g.setInput('h', { a: false }); run(g, 1); h.x = g.T.x; h.y = g.T.y - 5; g.setInput('h', { a: true }); run(g, 0.6);
  assert(g.T.hp < hp, 'hit from the open side');
  g.setInput('h', { a: false }); h.x = g.T.x + 2; h.y = g.T.y; g.T.scd = 0; const lives = g.lives; g.setInput('s', { a: true }); run(g, K.STOMP_T + 0.1);
  assert.strictEqual(g.lives, lives - 1, 'stomped');
});
ok('comet: large groups extend crater life without affecting the fuse', () => {
  for (const [size, duration] of [[3, 2.6], [4, 3.55], [7, 4.5]]) {
    const g = mk('comet', size, false, false);
    g.setInput('s', { tx: 5, ty: 5, tn: 1 });
    run(g, g.K.FUSE + 0.05);
    assert(Math.abs(g.C[0].t - duration) < 0.1);
  }
});
ok('dig: a second Mummy gives the Diggers extra shared lives', () => {
  const team = Array.from({ length: 4 }, (_, id) => ({ id }));
  const lives = count => RP.GAMES.dig.create({ solo: { id: 's' }, team: team.concat(
    Array.from({ length: count }, (_, i) => ({ id: 'm' + i, foe: true }))) }).lives;
  assert.strictEqual(lives(1), 7);
  assert.strictEqual(lives(2), 11);
});
ok('titan: seven and eight phone rounds have two Heroes and scaled armour', () => {
  for (const size of [7, 8]) {
    const team = Array.from({ length: size - 1 }, (_, id) => ({ id, crew: id >= 2 }));
    const g = RP.GAMES.titan.create({ solo: { id: 's' }, team });
    assert.strictEqual(g.H.length, 2);
    assert.strictEqual(g.T.max, size === 7 ? 113 : 117);
    assert.strictEqual(g.lives, size === 7 ? 13 : 15);
  }
});

ok('mix: positions slide, angles turn the short way, lists match by id', () => {
  const m = RP.mix({ e: [{ id: 1, x: 0, y: 0, a: 3.1 }, { id: 2, x: 5, y: 5, a: 0 }] }, { e: [{ id: 2, x: 6, y: 5, a: 0 }, { id: 1, x: 1, y: 0, a: -3.1 }] }, 0.5);
  assert.strictEqual(m.e[0].x, 5.5); assert.strictEqual(m.e[1].x, 0.5); assert(Math.abs(Math.abs(m.e[1].a) - Math.PI) < 0.05);
});
console.log(n + ' rule checks passed');
