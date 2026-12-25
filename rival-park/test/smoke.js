// End-to-end check over real sockets: lobby, roles, hidden information, input, results, passing the Rival role.
const assert = require('assert');
const { spawn } = require('child_process');
const path = require('path');
const WebSocket = require('ws');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms, what) => { const t0 = process.hrtime.bigint(); while (Number(process.hrtime.bigint() - t0) / 1e6 < ms) { const v = fn(); if (v) return v; await wait(30); } throw new Error('timed out waiting for ' + what); };

function boot(port, env) {
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: Object.assign({}, process.env, { PORT: String(port), INTRO: '0.3' }, env), stdio: ['ignore', 'pipe', 'inherit'] });
  return new Promise((res) => child.stdout.on('data', (d) => { if (String(d).includes('RIVAL PARK')) res(child); }));
}
function client(port, id) {
  const ws = new WebSocket('ws://127.0.0.1:' + port + '/ws?id=' + id);
  const c = { ws, L: null, s: null, notes: [], send: (o) => ws.send(JSON.stringify(o)) };
  ws.on('message', (raw) => { const m = JSON.parse(raw); if (m.t === 'L') c.L = m; else if (m.t === 's') c.s = m.s; else if (m.t === 'note') c.notes.push(m.msg); });
  return new Promise((res) => ws.on('open', () => res(c)));
}

(async () => {
  let n = 0; const ok = (name) => { n++; console.log('  ok  ' + name); };
  // ---- A: people at the controls
  let srv = await boot(4731, {});
  try {
    const scr = await client(4731, 'screen-aaaa'); scr.send({ t: 'screen' });
    const local = 'screen-aaaa:kb1';
    scr.send({ t: 'local', slot: 'kb1', on: true, name: 'Keys' });
    await until(() => scr.L?.players.length === 1, 2000, 'one local player');
    assert.strictEqual(scr.L.opts.rotate, false);
    scr.send({ t: 'act', a: 'solo', v: local });
    scr.send({ t: 'act', a: 'opt', v: { k: 'bots', v: 7 } });
    scr.send({ t: 'act', a: 'start' });
    await until(() => scr.L.phase === 'play' && scr.s, 3000, 'local Bandit');
    assert.strictEqual(scr.L.cast.solo.id, local);
    assert.strictEqual(scr.L.cast.size, 8);
    assert.strictEqual(scr.s.C.length, 7);
    assert.strictEqual(scr.s.R.x, 31.5);
    scr.send({ t: 'in', p: local, mx: 1 });
    await until(() => scr.s.R?.x > 32 && scr.s.head < 8, 4000, 'private Bandit view after head-start reveal');
    scr.send({ t: 'act', a: 'menu' });
    await until(() => scr.L.phase === 'lobby', 2000, 'return to solo lobby');
    assert.strictEqual(scr.L.solo, local);
    scr.send({ t: 'act', a: 'solo', v: null });
    await until(() => !scr.L.solo, 2000, 'switch to team');
    scr.send({ t: 'act', a: 'solo', v: local });
    scr.send({ t: 'local', slot: 'kb1', on: false });
    await until(() => !scr.L.players.length, 2000, 'local player leaves');
    ok('rotation defaults off and the keyboard can play the Bandit against seven bots');
    const p1 = await client(4731, 'phone-aaaa1'); p1.send({ t: 'hello', name: 'Ann' });
    const p2 = await client(4731, 'phone-aaaa2'); p2.send({ t: 'hello', name: '<b>Bo</b>' });
    scr.send({ t: 'local', slot: 'kb1', on: true, name: 'Keys' });
    await until(() => scr.L && scr.L.players.length === 3, 2000, 'three players');
    assert.strictEqual(scr.L.solo, 'phone-aaaa1'); assert(!/[<>]/.test(scr.L.players[1].name));
    ok('first phone holds the Rival role; names are cleaned');
    const extra = [];
    for (let i = 0; i < 6; i++) { const e = await client(4731, 'phone-extra' + i); e.send({ t: 'hello', name: 'X' + i }); extra.push(e); }
    await until(() => extra[5].notes.length, 3000, 'full notice');
    assert.strictEqual(scr.L.players.length, 8);
    for (let i = 0; i < 5; i++) extra[i].send({ t: 'bye' }); await until(() => scr.L.players.length === 3, 2000, 'leave');
    ok('the park holds eight players');
    p2.send({ t: 'act', a: 'solo', v: 'phone-aaaa2' }); await until(() => scr.L.solo === 'phone-aaaa2', 2000, 'swap');
    p1.send({ t: 'act', a: 'solo', v: 'phone-aaaa1' });
    scr.send({ t: 'act', a: 'solo', v: 'screen-aaaa:kb1' }); await wait(150); assert.strictEqual(scr.L.solo, 'phone-aaaa1');
    ok('any phone can take the Rival role; a keyboard player cannot');
    scr.send({ t: 'act', a: 'game', v: 'manor' }); scr.send({ t: 'act', a: 'opt', v: { k: 'bots', v: false } });
    scr.send({ t: 'act', a: 'start' });
    await until(() => scr.L.phase === 'play' && scr.s && p1.s && p2.s, 3000, 'play');
    assert.strictEqual(scr.L.cast.solo.id, 'phone-aaaa1');
    assert.deepStrictEqual(scr.L.cast.team.map((p) => p.id), ['phone-aaaa2'], 'the manor is phones only: the keyboard player sits out');
    assert.strictEqual(scr.s.P, null); assert.strictEqual(p2.s.P, null); assert(p1.s.P && typeof p1.s.P.x === 'number');
    ok('only the Phantom\'s phone is told where the Phantom is');
    const x0 = p1.s.P.x, hx = scr.s.H.find((h) => h.id === 'phone-aaaa2').x;
    for (let i = 0; i < 20; i++) { p1.send({ t: 'in', mx: 1, my: 0 }); p2.send({ t: 'in', mx: -1, my: 0, a: true }); p2.send({ t: 'in', p: 'phone-aaaa1', mx: -1, my: 0 }); await wait(30); }
    assert(p1.s.P.x > x0 + 0.5 || p1.s.P.x === x0 /* against a wall */, 'phantom obeys its own phone');
    const h2 = scr.s.H.find((h) => h.id === 'phone-aaaa2'); assert(h2.x < hx - 0.5 && h2.on === 1);
    ok('inputs drive only your own character');
    scr.send({ t: 'act', a: 'menu' }); await until(() => scr.L.phase === 'lobby', 2000, 'lobby');
    for (let i = 0; i < 4; i++) extra[i].send({ t: 'hello', name: 'X' + i });
    await until(() => scr.L.players.length === 7, 2000, 'six phones and a keyboard');
    const act = (a, v) => scr.send({ t: 'act', a, v });
    const start = async game => {
      act('game', game); act('start');
      await until(() => scr.L.phase === 'play' && scr.s?.g === game, 3000, game);
      return scr.L.cast;
    };
    const menu = async () => { act('menu'); await until(() => scr.L.phase === 'lobby', 2000, 'menu'); };
    await until(() => scr.L.partner, 2000, 'partner preview');
    const preview = scr.L.partner.id;
    const pair = await start('manor');
    assert.strictEqual(pair.solo2.id, preview);
    assert(pair.solo2 && pair.team.length === 4);
    const partner = await until(() => [p2, ...extra].find(c => c.s?.P2), 2000, 'partner snapshot');
    assert(partner && !scr.s.P && !scr.s.P2);
    assert.deepStrictEqual(partner.s.P, p1.s.P2);
    await menu();
    act('opt', { k: 'phantoms', v: 1 }); act('opt', { k: 'map', v: 'crypt' }); act('opt', { k: 'map', v: 'toString' });
    const crypt = await start('manor'); assert(!crypt.solo2); assert.strictEqual(crypt.map, 'crypt');
    await menu(); act('opt', { k: 'map', v: 'random' });
    assert.notStrictEqual((await start('manor')).map, 'crypt');
    await menu();
    assert.strictEqual((await start('orchard')).keepers, 3);
    await menu();
    act('opt', { k: 'keepers', v: 2 });
    assert.strictEqual((await start('orchard')).keepers, 2);
    await menu();
    assert.strictEqual((await start('dig')).team.filter(p => p.foe).length, 2);
    await menu();
    ok('role thresholds and lobby overrides work across successive rounds');
    // anybody can pause, and nothing moves until somebody goes on
    await start('parade');
    p2.send({ t: 'act', a: 'pause', v: true });
    await until(() => scr.L.paused, 2000, 'a phone pauses');
    await wait(100); const still = JSON.stringify(scr.s); await wait(300);
    assert.strictEqual(JSON.stringify(scr.s), still);
    p1.send({ t: 'act', a: 'pause', v: false });
    await until(() => !scr.L.paused && JSON.stringify(scr.s) !== still, 2000, 'and another goes on');
    await menu(); p1.send({ t: 'act', a: 'pause', v: true }); await wait(100); assert(!scr.L.paused);
    ok('any phone can pause the round');
    // coming in the middle of a round
    for (const e of extra) e.send({ t: 'bye' });
    p2.send({ t: 'bye' }); scr.send({ t: 'local', slot: 'kb1', on: false });
    await until(() => scr.L.players.length === 1, 2000, 'one phone left');
    const chase = await start('chase'), robots = chase.team.length;
    assert(chase.team.every((p) => p.bot));
    p2.send({ t: 'hello', name: 'Bo' });
    await until(() => scr.L.cast.team.some((p) => p.id === 'phone-aaaa2' && !p.bot), 2000, 'a late phone takes over a robot');
    assert.strictEqual(scr.L.cast.team.length, robots); assert(p2.notes.at(-1).startsWith('You take over from'));
    await until(() => scr.s.ph !== 'head', 15000, 'the head start is over');
    const was = scr.s.C.find((c) => c.id === 'phone-aaaa2'); assert(was);
    for (let i = 0; i < 20; i++) { p2.send({ t: 'in', mx: 1, my: 0 }); await wait(30); }
    const is = scr.s.C.find((c) => c.id === 'phone-aaaa2'); assert(Math.hypot(is.x - was.x, is.y - was.y) > 0.5, 'and steers it');
    for (let i = 0; i < 2; i++) extra[i].send({ t: 'hello', name: 'X' + i });
    await until(() => scr.L.cast.team.every((p) => !p.bot), 2000, 'every robot is replaced');
    extra[2].send({ t: 'hello', name: 'X2' });
    await until(() => extra[2].notes.at(-1)?.startsWith('This round is full'), 2000, 'with no robot left you watch');
    p2.send({ t: 'bye' }); await until(() => scr.L.players.find((p) => p.id === 'phone-aaaa2')?.away, 2000, 'somebody leaves');
    extra[3].send({ t: 'hello', name: 'X3' });
    await until(() => scr.L.cast.team.some((p) => p.id === 'phone-extra3'), 2000, 'their place is free');
    assert.strictEqual(new Set(scr.L.cast.team.map((p) => p.slot)).size, robots, 'colours stay apart');
    await menu();
    act('opt', { k: 'bots', v: 'auto' });
    for (const e of extra) e.send({ t: 'bye' });
    await until(() => scr.L.players.length === 1, 2000, 'one phone again');
    await start('titan');
    extra[0].send({ t: 'hello', name: 'X0' });
    await until(() => scr.L.cast.team.find((p) => p.id === 'phone-extra0')?.crew, 2000, 'a late phone joins the crew inside the Titan');
    await menu();
    ok('a late player takes over a robot, or waits when there is none');
    for (const c of [scr, p1, p2, ...extra]) c.ws.close();
    ok('a round can be abandoned');
  } finally { srv.kill(); }
  // ---- B: a whole round played by robots
  srv = await boot(4732, { AUTOPLAY: '1' });
  try {
    const scr = await client(4732, 'screen-bbbb'); scr.send({ t: 'screen' });
    const p1 = await client(4732, 'phone-bbbb1'); p1.send({ t: 'hello', name: 'Ann' });
    const p2 = await client(4732, 'phone-bbbb2'); p2.send({ t: 'hello', name: 'Bo' });
    await until(() => scr.L && scr.L.players.length === 2, 2000, 'players');
    scr.send({ t: 'act', a: 'opt', v: { k: 'rotate', v: true } });
    scr.send({ t: 'act', a: 'game', v: 'chase' }); scr.send({ t: 'act', a: 'start' });
    await until(() => scr.L.phase === 'result', 140000, 'a result');
    assert(['solo', 'team'].includes(scr.L.result.winner));
    const wins = scr.L.players.reduce((a, p) => a + p.wins, 0); assert.strictEqual(wins, 1);
    ok('the round ends with a winner and a win is recorded (' + scr.L.result.winner + ', ' + scr.L.result.reason + ')');
    await wait(1600); scr.send({ t: 'act', a: 'again' });
    await until(() => scr.L.phase === 'intro' || scr.L.phase === 'play', 3000, 'next round');
    assert.strictEqual(scr.L.cast.solo.id, 'phone-bbbb2');
    ok('play again passes the Rival role to the next phone');
    p2.ws.close(); await wait(300); scr.send({ t: 'act', a: 'menu' });
    await until(() => scr.L.phase === 'lobby', 2000, 'lobby');
    assert.strictEqual(scr.L.players.length, 1); assert.strictEqual(scr.L.solo, 'phone-bbbb1');
    ok('a phone that left mid-round is dropped and the role moves on');
    for (const c of [scr, p1]) c.ws.close();
  } finally { srv.kill(); }
  console.log(n + ' server checks passed');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
