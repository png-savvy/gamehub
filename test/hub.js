// The whole site without Docker: hub in front, Rival Park and Last Ember behind it. Run: node test/hub.js
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.join(__dirname, '..'), MODS = path.join(ROOT, 'rival-park', 'node_modules');
const WebSocket = require(path.join(MODS, 'ws'));
function assert(c, msg) { if (!c) throw new Error('ASSERT: ' + msg); console.log('  ok  ' + msg); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HUB = 4690, RP = 4691, LE = 4692, kids = [];
const run = (dir, file, env) => { const k = spawn(process.execPath, [file], { cwd: path.join(ROOT, dir), stdio: 'ignore', env: Object.assign({}, process.env, { NODE_PATH: MODS, PUBLIC_URL: '', CREATE_KEY: '' }, env) }); kids.push(k); };
const req = (port, p, o) => new Promise((res) => {
  o = o || {};
  const r = http.request({ host: '127.0.0.1', port, path: p, method: o.method || 'GET', headers: Object.assign({ host: 'games.test' }, o.cookie ? { cookie: o.cookie } : {}, o.body ? { 'content-type': 'application/x-www-form-urlencoded' } : {}, o.headers || {}) }, (q) => {
    let b = ''; q.on('data', (d) => b += d); q.on('end', () => res({ s: q.statusCode, b, loc: q.headers.location || '', cookie: String(q.headers['set-cookie'] || '').split(';')[0] }));
  });
  r.on('error', () => res({ s: 0, b: '' })); r.end(o.body);
});
(async () => {
  run('rival-park', 'gateway.js', { PORT: String(RP), BASE_PATH: '/rival-park', TRUST_PROXY: '1' });
  run('last-ember', 'gateway.js', { PORT: String(LE), BASE_PATH: '/last-ember', TRUST_PROXY: '1', DATA_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'hub-le-')) });
  run('hub', 'server.js', { PORT: String(HUB), UPSTREAM_RIVAL_PARK: 'http://127.0.0.1:' + RP, UPSTREAM_LAST_EMBER: 'http://127.0.0.1:' + LE });
  try {
    for (let i = 0; i < 80; i++) { if ((await req(HUB, '/healthz')).s === 200 && (await req(RP, '/healthz')).s === 200 && (await req(LE, '/healthz')).s === 200) break; await sleep(100); }
    await sleep(300);
    const home = await req(HUB, '/');
    assert(home.s === 200 && /href="\/rival-park\/"/.test(home.b) && /href="\/last-ember\/"/.test(home.b) && />GameHub</.test(home.b), 'the hub page lists both games');
    assert((await req(HUB, '/rival-park.jpg')).s === 200 && (await req(HUB, '/last-ember.jpg')).s === 200, 'card pictures are served');
    assert((await req(HUB, '/nothing')).s === 404 && (await req(HUB, '/../server.js')).s === 404 && (await req(HUB, '/games.json')).s === 404, 'nothing else is served by the hub');
    const rp = await req(HUB, '/rival-park/'), le = await req(HUB, '/last-ember/');
    assert(rp.s === 200 && /START A NEW PARTY/.test(rp.b) && rp.b.includes('action="/rival-park/new"'), 'Rival Park answers in its folder');
    assert(le.s === 200 && /START A NEW SESSION/.test(le.b) && le.b.includes('action="/last-ember/new"'), 'Last Ember answers in its folder');
    assert((await req(HUB, '/rival-park')).loc === '/rival-park/', 'the folder without a slash is sent to the folder');
    const a = await req(HUB, '/rival-park/new', { method: 'POST', body: 'mode=screen', headers: { origin: 'http://games.test' } });
    assert(a.s === 303 && a.loc === '/rival-park/screen' && /^rp_room=[A-Z2-9]{5}$/.test(a.cookie), 'a party starts through the hub');
    const page = await req(HUB, '/rival-park/screen', { cookie: a.cookie });
    assert(page.s === 200 && page.b.includes('src="/rival-park/js/app.js"') && (await req(HUB, '/rival-park/js/app.js', { cookie: a.cookie })).s === 200, 'its pages and scripts come through the hub');
    const info = JSON.parse((await req(HUB, '/rival-park/info', { cookie: a.cookie })).b);
    assert(info.joinUrl === 'http://games.test/rival-park/j/' + a.cookie.slice(8), 'the join link uses the site address: ' + info.joinUrl);
    const w = await new Promise((res) => { const s = new WebSocket('ws://127.0.0.1:' + HUB + '/rival-park/ws?id=hubtest001', { headers: { cookie: a.cookie, host: 'games.test', origin: 'http://games.test' } }); s.msgs = []; s.on('message', (d) => { try { s.msgs.push(JSON.parse(d)); } catch (e) { /* binary */ } }); s.on('open', () => res(s)); s.on('error', () => res(null)); });
    assert(w, 'the game socket opens through the hub');
    w.send(JSON.stringify({ t: 'hello', screen: true })); await sleep(500);
    assert(w.msgs.some((m) => m.t === 'L' && m.games.length === 8), 'and carries the lobby'); w.close();
    assert((await req(HUB, '/rival-park/screen', { cookie: a.cookie, headers: { 'cf-connecting-ip': '9.9.9.9' } })).s === 200, 'a forged visitor address is dropped when the hub is not behind a tunnel');
    const e = await req(HUB, '/last-ember/new', { method: 'POST', body: 'mode=screen', headers: { origin: 'http://games.test' } });
    assert(e.s === 303 && e.loc === '/last-ember/screen' && (await req(HUB, '/last-ember/screen', { cookie: e.cookie })).s === 200, 'a Last Ember session starts through the hub');
    kids[0].kill('SIGTERM'); await sleep(400);
    const down = await req(HUB, '/rival-park/');
    assert(down.s === 502 && /offline right now/.test(down.b), 'a stopped game shows an offline page, the hub stays up');
    console.log('hub checks passed');
  } catch (err) { console.error(err.message); process.exitCode = 1; } finally { for (const k of kids) try { k.kill('SIGTERM'); } catch (e) { /* gone */ } }
})();
