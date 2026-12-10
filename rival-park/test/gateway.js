// The party gateway (gateway.js): codes, isolation between parties, limits. Run: node test/gateway.js  (TEST_BASE=/rival-park for the folder form)
const { spawn } = require('child_process'), http = require('http'), path = require('path');
const WebSocket = require('ws');
function assert(c, msg) { if (!c) throw new Error('ASSERT: ' + msg); console.log('  ok  ' + msg); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const B = process.env.TEST_BASE || '', PORT = 4677;
const req = (p, o) => new Promise((res) => {
  o = o || {};
  const r = http.request({ host: '127.0.0.1', port: PORT, path: o.raw ? p : B + p, method: o.method || 'GET',
    headers: Object.assign(o.cookie ? { cookie: 'rp_room=' + o.cookie } : {}, o.body ? { 'content-type': 'application/x-www-form-urlencoded' } : {}, o.headers || {}) }, (q) => {
    let b = ''; q.on('data', (d) => b += d); q.on('end', () => {
      const loc = q.headers.location || '', m = /rp_room=([A-Z2-9]*)/.exec(String(q.headers['set-cookie'] || ''));
      res({ s: q.statusCode, b, loc: B && loc.startsWith(B) ? loc.slice(B.length) : loc, code: m ? m[1] : null });
    });
  });
  r.on('error', () => res({ s: 0, b: '' })); r.end(o.body);
});
const ws = (id, o) => new Promise((res) => {
  o = o || {};
  const w = new WebSocket('ws://127.0.0.1:' + PORT + B + '/ws?id=' + id, { headers: Object.assign(o.cookie ? { cookie: 'rp_room=' + o.cookie } : {}, o.origin ? { origin: o.origin } : {}) });
  w.msgs = []; w.on('message', (d) => { try { w.msgs.push(JSON.parse(d)); } catch (e) { /* binary */ } });
  w.on('open', () => res(w)); w.on('error', () => res(null)); w.on('unexpected-response', () => res(null));
});
(async () => {
  const gw = spawn(process.execPath, [path.join(__dirname, '..', 'gateway.js')], { stdio: 'ignore', env: Object.assign({}, process.env, { PORT: String(PORT), BASE_PATH: B, MAX_ROOMS: '2', PUBLIC_URL: '', TRUST_PROXY: '', CREATE_KEY: '' }) });
  try {
    for (let i = 0; i < 60 && (await req('/healthz', { raw: true })).s !== 200; i++) await sleep(100);
    const home = await req('/');
    assert(home.s === 200 && /START A NEW PARTY/.test(home.b) && /JOIN A PARTY/.test(home.b), 'landing page without a party');
    assert((await req('/js/app.js')).s === 404 && (await req('/info')).s === 404, 'no game files without a party');
    assert((await ws('nocookie1')) === null, 'no socket without a party');
    assert((await req('/new')).s === 405 && (await req('/new', { method: 'POST', body: 'mode=screen', headers: { origin: 'https://evil.example' } })).s === 405, 'a party is only started by the form on this site');
    const a = await req('/new', { method: 'POST', body: 'mode=screen' }), b = await req('/new', { method: 'POST', body: 'mode=screen' });
    assert(a.s === 303 && a.loc === '/screen' && /^[A-HJ-NP-Z2-9]{5}$/.test(a.code) && b.code && b.code !== a.code, 'two parties, each with its own code');
    assert((await req('/new', { method: 'POST', body: 'mode=screen' })).s === 503, 'no third party when two is the limit');
    const page = await req('/screen', { cookie: a.code }), info = JSON.parse((await req('/info', { cookie: a.code })).b);
    assert(page.s === 200 && /<canvas/.test(page.b) && (await req('/js/app.js', { cookie: a.code })).s === 200 && (await req('/qr.svg', { cookie: a.code })).s === 200, 'the games are served inside a party');
    assert(info.joinUrl.endsWith(B + '/j/' + a.code), 'the join link carries the code: ' + info.joinUrl);
    if (B) {
      assert(page.b.includes('src="' + B + '/js/app.js') && page.b.includes('window.RP_BASE="' + B + '"') && !/(src|href)="\/(js|css)/.test(page.b), 'page links stay inside the folder');
      assert((await req('/screen', { raw: true, cookie: a.code })).s === 404, 'nothing is served outside the folder');
    }
    const j = await req('/j/' + a.code.toLowerCase());
    assert(j.s === 303 && j.loc === '/pad' && j.code === a.code, 'the join link sends a phone to the controller');
    assert((await req('/j/ZZZZZ')).s === 404, 'a wrong code is refused');
    assert((await ws('evilorigin1', { cookie: a.code, origin: 'https://evil.example' })) === null, 'no socket from another site');
    const wa = await ws('screenAAAA', { cookie: a.code }), wb = await ws('screenBBBB', { cookie: b.code });
    assert(wa && wb, 'sockets open inside a party');
    wa.send(JSON.stringify({ t: 'hello', screen: true })); wb.send(JSON.stringify({ t: 'hello', screen: true })); await sleep(500);
    const la = wa.msgs.find((m) => m.t === 'L'), lb = wb.msgs.find((m) => m.t === 'L');
    assert(la && lb && la.url.includes(a.code) && lb.url.includes(b.code) && !la.url.includes(b.code), 'each party has its own lobby');
    wa.close(); wb.close();
    for (let i = 0; i < 31; i++) await req('/j/ZZZZ' + 'ABCDEFGHJKLMNPQRSTUVWXYZ2345678'[i]);
    assert((await req('/j/' + a.code)).s === 429, 'thirty wrong codes lock that address out');
    console.log('gateway checks passed' + (B ? ' (under ' + B + ')' : ''));
  } catch (e) { console.error(e.message); process.exitCode = 1; } finally { gw.kill('SIGTERM'); }
})();
