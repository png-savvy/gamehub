import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { fresh, enter, answers, onward, fates } from './story/engine.js';
const story = JSON.parse(fs.readFileSync(new URL('./story/story.json', import.meta.url)));
test('every route ends, and every place, line, answer and ending can happen', () => {
  const seen = new Set(), said = new Set(), ends = {}, picked = new Set(), told = new Set(), NIGHTS = 40000;
  let r = 7; const any = (a) => a[(r = Math.imul(r ^ (r >>> 15), 0x2c1b3c6d) + 0x6d2b79f5 | 0, (r >>> 8) % a.length)]; // the same nights every time: there are too many states to walk them all
  const here = { // nobody speaks who is not there: where somebody may be heard after they are lost, or before they are met
    toby: ['p_toby', 'st_t', 'blame_t', 'w_toby', 'last', 'cure', 'dry', 'fin_cure'], marcus: ['d_marcus', 'blame_m', 'w_marcus', 'last', 'cure', 'dry', 'fin_cure'], kid: ['kid', 'leavekid', 'last', 'fin_cure'], mom: ['kid', 'leavekid'], dad: ['kid'], momw: ['dry'], halloran: ['open', 'hands', 'dark', 'fin_cure', 'monday2'], rosalind: ['c_fed'], vane: ['open', 'hall', 'drinks', 'grab'] };
  const alive = { toby: (s) => s.toby, marcus: (s) => s.marcus, halloran: (s) => s.hal === 1 || s.hal === 4, halloranx: (s) => s.hal === 2 || s.hal === 3, kid: (s) => s.kid, mom: (s) => s.kid, dad: (s) => s.kid, momw: (s) => s.kid, vane: (s) => s.vane, rosalind: (s) => s.ros !== 3 || s.world === 1, rosalindx: (s) => s.ros === 3 || !s.ros };
  for (let i = 0; i < NIGHTS; i++) for (let name = story.start, s = fresh(), steps = 0; ; steps++) {
    assert.ok(steps < 80, 'going round in circles at ' + name); const e = enter(story, name, s); s = e.state; seen.add(name); e.beats.forEach((b) => said.add(b.id));
    for (const b of e.beats) if (b.who && alive[b.who]) assert.ok(alive[b.who](s) || here[b.who]?.includes(name), `${b.who} in ${b.id}`);
    if (e.node.end) { ends[e.node.end] = (ends[e.node.end] || 0) + 1; for (const f of fates(story, s)) told.add(f.t); break; }
    if (e.node.ask) { const a = answers(e.node, s); assert.ok(a.length >= 2 && a.length <= 6, `${name}: ${a.length} answers`); assert.equal(new Set(a.map((x) => x.to)).size, a.length); const x = any(a); picked.add(name + '>' + x.to); name = x.to; continue; }
    const to = onward(e.node, s); assert.ok(to, 'dead end: ' + name); name = to;
  }
  assert.deepEqual(Object.keys(story.nodes).filter((n) => !seen.has(n)), [], 'unreachable places'); assert.deepEqual(Object.values(story.nodes).flatMap((n) => n.beats.map((b) => b.id)).filter((b) => !said.has(b)), [], 'unreachable lines');
  assert.deepEqual(Object.keys(story.ends).filter((e) => !ends[e]), [], 'unreachable endings'); assert.deepEqual(Object.entries(story.nodes).flatMap(([n, d]) => (d.ask?.a || []).map((a) => n + '>' + a.to)).filter((a) => !picked.has(a)), [], 'answers nobody can give');
  assert.deepEqual(story.fates.flatMap((f) => f.of.map((o) => o.t)).filter((t) => !told.has(t)), [], 'fates that never happen');
  for (const [n, d] of Object.entries(story.nodes)) for (const b of d.beats) assert.ok(!b.who || /^[a-z]+2?$/.test(b.who), `a name read wrongly in ${b.id}`);
  console.log(ends);
});
// Plays a night by a list of rules: { place: answer }. Anything not named takes the first answer.
const night = (o) => { let name = story.start, s = fresh(), shots = 0, asks = 0; const way = []; for (let i = 0; i < 80; i++) { const e = enter(story, name, s); s = e.state; way.push(name); shots += e.beats.length; if (e.node.end) return { end: e.node.end, s, shots, asks, way }; if (e.node.ask) { asks++; const a = answers(e.node, s), x = o[name] ? a.find((q) => q.to === o[name]) : a[0]; assert.ok(x, `no ${o[name]} in ${name}`); name = x.to; } else name = onward(e.node, s); } assert.fail('a night without an end'); };
const cure = { open: 'in', hall: 'keep', room: 'page', knock: 'later', kid: 'club', dinner: 'eat_m', spa: 'grab', st_d: 'd_bag', st_p: 'p_toby', who: 'reveal', six: 'bye', last: 'go' };
test('the same night ends differently for every answer that matters', () => {
  const end = (o) => night({ ...cure, ...o }).end, w = night(cure); assert.equal(w.end, 'cure'); assert.ok(fates(story, w.s).every((f) => f.ok), 'the best night loses nobody'); console.log(`a night is ${w.asks} questions and ${w.shots} shots`);
  for (const [o, e] of [
    [{ who: 'none' }, 'drive'], [{ spa: 'walk', who: 'blame_t', st_p: 'p_give' }, 'gate'], [{ knock: 'hand' }, 'open'], [{ room: 'kit' }, 'open'], [{ st_p: 'p_give' }, 'open'], [{ spa: 'walk', st_p: 'p_toby', dinner: 'eat_r' }, 'burn'], // the report, page two, and who is sick
    [{ open: 'hands', last: 'stay', st_d: 'd_marcus' }, 'dry'], [{ open: 'hands', last: 'stay' }, 'thirst'], [{ open: 'hands', last: 'stay', hall: 'give' }, 'thirst'], // the water
    [{ open: 'dark', dinner: 'eat_r', spa: 'walk', st_d: 'd_bag', st_p: 'p_give' }, 'open'], [{ open: 'dark', spa: 'walk', dinner: 'eat_t', who: 'none', hall: 'give', st_p: 'p_toby', locked: 'push' }, 'home'], // Mr. Halloran
    [{ kid: 'leavekid', spa: 'walk', st_d: 'd_marcus', st_p: 'p_toby' }, 'alone'], [{ six: 'refuse' }, 'late'], [{ last: 'desk' }, 'cities'], [{ knock: 'hand', spa: 'job' }, 'promo'], [{ dinner: 'eat_d', spa: 'walk', last: 'send', st_p: 'p_give' }, 'keeper']]) assert.equal(end(o), e, JSON.stringify(o));
  assert.equal(night({ ...cure, open: 'hands', who: 'none' }).way.includes('caught'), true, 'you made him show his hands, so he asks to see yours');
});
test('what you hand over is gone, and whoever you refuse comes back once', () => {
  let r = 11; const any = (a) => a[(r = Math.imul(r ^ (r >>> 15), 0x2c1b3c6d) + 0x6d2b79f5 | 0, (r >>> 8) % a.length)];
  for (let i = 0; i < 8000; i++) { const o = {}, seen = {}; for (const [n, d] of Object.entries(story.nodes)) if (d.ask) o[n] = d.ask.a; let name = story.start, s = fresh(); for (let k = 0; k < 80; k++) { const e = enter(story, name, s); s = e.state; seen[name] = (seen[name] || 0) + 1; assert.ok(seen[name] === 1 || ['test', 'save'].includes(name), 'twice in ' + name); if (e.node.end) break; name = e.node.ask ? any(answers(e.node, s)).to : onward(e.node, s); }
    if (seen.miami) continue; assert.equal(!!seen.st_d, !!seen.keep); assert.equal(!!(seen.st_p || seen.st_t), !!seen.later); assert.equal(!!seen.six, !!(seen.club || seen.snatch));
    if (seen.give || seen.d_bag) assert.equal(s.bag, 0); if (seen.hand || seen.trade || seen.p_give) assert.ok(!s.page && !s.kit); if (seen.dry) assert.ok(s.know && s.bag); if (seen.cure) assert.ok(s.know && s.page); }
});
test('no single habit wins: always yes, always no', () => {
  const run = (o) => night(o).end; assert.equal(run({ hall: 'give', knock: 'hand', kid: 'leavekid', dinner: 'eat_r', spa: 'job' }), 'promo'); assert.equal(run({ open: 'dark', hall: 'keep', knock: 'later', kid: 'snatch', dinner: 'eat_r', spa: 'walk', six: 'refuse', st_d: 'd_marcus', st_p: 'p_toby' }), 'late');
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
    for (const f of ['engine.js', 'profile.mjs', 'override.mjs', 'character.js', 'who.js', 'appraisal.js', 'party.js', 'look.js', 'qr.js', 'phone.js', 'app.js']) assert.match((await fetch(at + '/late-checkout/' + f)).headers.get('content-type'), /javascript/, f);
    for (const bad of ['/late-checkout/../server.js', '/late-checkout/server.js', '/late-checkout/%2e%2e/package.json', '/elsewhere']) assert.equal((await fetch(at + bad)).status, 404, bad);
    const pick = (k) => fetch(at + '/late-checkout/api/pick', { method: 'POST', body: JSON.stringify({ k }) }); assert.equal((await (await pick('open>in')).json()).in, 1); assert.deepEqual(await (await pick('open>in')).json(), { in: 2, hands: 0, dark: 0 }); assert.equal((await pick('open>nowhere')).status, 400); assert.equal((await pick('__proto__')).status, 400);
  } finally { server.closeAllConnections(); server.close(); }
});
// ------------------------------------------------------------ playing with friends
test('a room carries questions out and answers back, for twelve phones and no more', async () => {
  const { createServer } = await import('node:http'); let t = 1e6; const { parties } = await import('./party.js'); const room = parties({ base: '/late-checkout', maxRooms: 2, createKey: '', now: () => t });
  const web = createServer((q, r) => room.listen(r, new URL(q.url, 'http://x').searchParams)); await new Promise((r) => web.listen(0, '127.0.0.1', r)); const post = (w, m, who = 'a') => room.post(w, m, { headers: { host: 'x.test' } }, who);
  const lines = []; const listen = async (s) => { const c = new AbortController(), f = await fetch(`http://127.0.0.1:${web.address().port}/?room=${s.room}&token=${s.token}`, { signal: c.signal }), got = [], l = { got, stop: () => c.abort(), last: (k) => got.findLast((m) => k in m)?.[k] }; lines.push(l); (async () => { let b = ''; try { for await (const x of f.body.pipeThrough(new TextDecoderStream())) { b += x; const p = b.split('\n\n'); b = p.pop(); for (const y of p) if (y.startsWith('data: ')) got.push(JSON.parse(y.slice(6))); } } catch { /* hung up */ } l.done = true; })(); return l; };
  const soon = async (f, why) => { for (let i = 0; i < 200; i++) { if (f()) return; await new Promise((r) => setTimeout(r, 10)); } assert.fail(why); };
  try {
    const [ok, host] = post('open', {}); assert.equal(ok, 200); assert.match(host.room, /^[A-Z2-9]{5}$/); assert.equal(host.url, 'http://x.test/late-checkout/phone.html'); const tv = await listen(host); await soon(() => tv.last('room') === host.room, 'the big screen hears its code');
    assert.equal(post('join', { room: 'ZZZZZ', name: 'A' })[0], 404); assert.equal(post('join', { room: host.room, name: ' \n ' })[0], 400); const seats = []; for (let i = 0; i < 12; i++) { const [c, s] = post('join', { room: host.room.toLowerCase(), name: 'Guest ' + i }); assert.equal(c, 200); seats.push(s); } assert.equal(post('join', { room: host.room, name: 'One more' })[0], 409);
    const phone = await listen(seats[0]), other = await listen(seats[1]); await soon(() => tv.last('people')?.filter((p) => p.online).length === 2, 'who is here'); assert.equal(post('join', { room: host.room, name: 'guest 0' })[0], 409, 'a name in use');
    assert.equal(post('show', { ...seats[0], state: { stage: 'ask' } })[0], 403, 'a phone is not the big screen'); assert.equal(post('vote', { room: host.room, token: 'x', n: 1, o: 0 })[0], 403); assert.equal(post('constructor', { ...host })[0], 404);
    assert.equal(post('show', { ...host, state: { stage: 'ask', n: 1 }, cards: { [phone.last('me')]: { title: 'mine' } } })[0], 200); await soon(() => phone.last('state')?.n === 1 && phone.last('card')?.title === 'mine', 'the question arrives'); assert.ok(!other.got.some((m) => m.card), 'a card is for one person');
    assert.equal(post('vote', { ...seats[0], n: 1, o: 2 })[0], 200); await soon(() => tv.last('vote')?.o === 2, 'the answer arrives'); assert.equal(tv.last('vote').id, phone.last('me')); for (const o of [-1, 1.5, '1', 99]) assert.equal(post('vote', { ...seats[0], n: 1, o })[0], 400); assert.equal(post('force', { ...seats[0], n: 1, o: 2 })[0], 200); await soon(() => tv.last('force')?.o === 2 && tv.last('force').id === phone.last('me'), 'an override arrives'); assert.equal(post('fine', { ...seats[0], n: 2 })[0], 200); await soon(() => tv.last('fine')?.n === 2, 'and letting one stand'); assert.equal(post('force', { ...seats[0], n: 2 })[0], 400); assert.equal(post('force', { ...host, n: 2, o: 1 })[0], 403, 'the big screen has none'); let n = 0; while (post('vote', { ...seats[1], n: 1, o: 1 })[0] === 200) assert.ok(++n < 20, 'a flood is cut off');
    assert.ok(!JSON.stringify(tv.got).includes(seats[0].token) && !JSON.stringify(other.got).includes(seats[0].token), 'nobody is told another seat’s secret');
    phone.stop(); await soon(() => tv.last('people').filter((p) => p.online).length === 1, 'a phone that left is not waited for'); const [c, again] = post('join', { room: host.room, name: 'Guest 0' }); assert.equal(c, 200, 'and can come back by name'); const back = await listen(again); await soon(() => back.last('me') === phone.last('me'), 'in the same seat');
    post('remove', { ...host, id: back.last('me') }); await soon(() => back.last('gone') && back.done, 'removed'); assert.equal(post('open', {})[0], 200); assert.equal(post('open', {})[0], 503, 'only so many rooms'); post('shut', host); await soon(() => other.last('gone'), 'closed'); assert.equal(room.rooms.size, 1);
    const locked = parties({ createKey: 'k' }); assert.equal(locked.post('open', {}, { headers: {} }, 'a')[1].locked, true); assert.equal(locked.post('open', { key: 'k' }, { headers: {} }, 'a')[0], 200); locked.stop();
  } finally { lines.forEach((l) => l.stop()); room.stop(); web.closeAllConnections(); web.close(); }
});
