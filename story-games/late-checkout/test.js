import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { fresh, enter, answers, onward } from './story/engine.js';
const story = JSON.parse(fs.readFileSync(new URL('./story/story.json', import.meta.url)));
test('every route ends, and every place, line, answer and ending can happen', () => {
  const seen = new Set(), said = new Set(), ends = {}, picked = new Set(), len = []; let routes = 0; const memo = new Set();
  const walk = (name, s, n, words) => {
    const e = enter(story, name, s); seen.add(name); e.beats.forEach((b) => said.add(b.id)); assert.ok(n < 60, 'goes round in circles'); words += e.beats.length;
    // nobody speaks who is not there
    for (const b of e.beats) { if (b.who === 'dennis' && name !== 'hall') assert.ok(e.state.dennis || ['run'].includes(name), `Dennis in ${b.id}`); if (b.who === 'toby' && !['e_left', 'e_lost', 'leave'].includes(name)) assert.ok(e.state.toby, `Toby in ${b.id}`); if (b.who === 'marcus') assert.ok(s.soup !== 2, `Marcus in ${b.id}`); if (b.who === 'halloran' && !['open', 'in', 'sleeve', 'dark'].includes(name)) assert.ok(e.state.hal); }
    if (e.node.end) { ends[e.node.end] = (ends[e.node.end] || 0) + 1; routes++; len.push(words); return; }
    if (e.node.ask) { const a = answers(e.node, e.state); assert.ok(a.length >= 2 && a.length <= 6, `${name}: ${a.length} answers`); for (const x of a) { picked.add(name + '>' + x.to); const k = x.to + JSON.stringify(e.state); if (memo.has(k)) continue; memo.add(k); walk(x.to, e.state, n + 1, words); } return; }
    const to = onward(e.node, e.state); assert.ok(to, 'dead end: ' + name); walk(to, e.state, n + 1, words);
  };
  walk(story.start, fresh(), 0, 0);
  assert.deepEqual(Object.keys(story.nodes).filter((n) => !seen.has(n)), [], 'unreachable places'); assert.deepEqual(Object.values(story.nodes).flatMap((n) => n.beats.map((b) => b.id)).filter((b) => !said.has(b)), [], 'unreachable lines'); assert.deepEqual(Object.keys(story.ends).filter((e) => !ends[e]), [], 'unreachable endings');
  console.log(routes, 'distinct finishes; shots in a run', Math.min(...len), 'to', Math.max(...len), ends);
});
test('the film has every shot, in order, with every line under it', { skip: !fs.existsSync(new URL('./public/film/film.json', import.meta.url)) }, () => {
  const film = JSON.parse(fs.readFileSync(new URL('./public/film/film.json', import.meta.url))), there = (f) => assert.ok(fs.statSync(new URL('./public/film/' + f, import.meta.url)).size > 10000, f);
  for (const [n, d] of Object.entries(story.nodes)) {
    const m = film[n]; assert.ok(m, 'no film for ' + n); m.parts.forEach((p) => there(p.f)); if (d.ask) there(m.ask.f);
    assert.deepEqual(m.parts.flatMap((p) => p.sub.map((s) => s[3])), d.beats.filter((b) => b.say).map((b) => b.text), 'lines of ' + n);
    for (const p of m.parts) { let t = 0; for (const [a, b] of p.sub) { assert.ok(a >= t && b > a && b <= p.len + .01, `subtitles of ${p.f}`); t = a; } }
    // a conditional line is always a film of its own, so the page can leave it out
    for (const b of d.beats.filter((q) => q.if)) assert.ok(m.parts.some((p) => p.if === b.if && p.sub.length === 1 && p.sub[0][3] === b.text), b.id);
  }
});
test('the server hands out films in pieces, counts answers, and refuses nonsense', async () => {
  process.env.DATA_DIR = fs.mkdtempSync('/tmp/late-'); process.env.BASE_PATH = '/late-checkout'; const { server } = await import('./server.js'); await new Promise((r) => server.listen(0, '127.0.0.1', r)); const at = `http://127.0.0.1:${server.address().port}`;
  try {
    assert.equal(await (await fetch(at + '/healthz')).text(), 'ok'); assert.equal((await fetch(at + '/late-checkout', { redirect: 'manual' })).headers.get('location'), '/late-checkout/'); assert.match(await (await fetch(at + '/late-checkout/')).text(), /Late Checkout/);
    const part = await fetch(at + '/late-checkout/sound/pick.m4a', { headers: { range: 'bytes=10-19' } }); assert.equal(part.status, 206); assert.equal((await part.arrayBuffer()).byteLength, 10); assert.equal((await fetch(at + '/late-checkout/sound/pick.m4a', { headers: { range: 'bytes=99999999-' } })).status, 416);
    for (const bad of ['/late-checkout/../server.js', '/late-checkout/server.js', '/late-checkout/%2e%2e/package.json', '/elsewhere']) assert.equal((await fetch(at + bad)).status, 404, bad);
    const pick = (k) => fetch(at + '/late-checkout/api/pick', { method: 'POST', body: JSON.stringify({ k }) }); assert.equal((await (await pick('open>in')).json()).in, 1); assert.deepEqual(await (await pick('open>in')).json(), { in: 2, sleeve: 0, dark: 0 }); assert.equal((await pick('open>nowhere')).status, 400); assert.equal((await pick('__proto__')).status, 400);
  } finally { server.closeAllConnections(); server.close(); }
});
