// The whole site without Docker: hub in front, all nine games behind it. Run: node test/hub.js
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.join(__dirname, '..'), MODS = path.join(ROOT, 'rival-park', 'node_modules');
const WebSocket = require(path.join(MODS, 'ws'));
function assert(c, msg) { if (!c) throw new Error('ASSERT: ' + msg); console.log('  ok  ' + msg); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HUB = 4690, RP = 4691, LE = 4692, ZB = 4693, CN = 4694, STORY = { canopy: CN, vesper: 4695, 'the-cold-keeps': 4696, '72-hours': 4697, 'naughty-list': 4699, 'late-checkout': 4698 }, kids = [];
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
  run('zackbox-games', 'server.js', { PORT: String(ZB), BASE_PATH: '/zackbox-games' });
  for (const g in STORY) run('story-games/' + g, 'server.js', { PORT: String(STORY[g]), BASE_PATH: '/' + g, DATA_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'hub-st-')) });
  run('hub', 'server.js', { ...Object.fromEntries(Object.entries(STORY).map(([g, port]) => ['UPSTREAM_' + g.toUpperCase().replace(/-/g, '_'), 'http://127.0.0.1:' + port])), UPSTREAM_ZACKBOX_GAMES: 'http://127.0.0.1:' + ZB, PORT: String(HUB), UPSTREAM_RIVAL_PARK: 'http://127.0.0.1:' + RP, UPSTREAM_LAST_EMBER: 'http://127.0.0.1:' + LE });
  try {
    for (let i = 0; i < 80; i++) { if ((await req(HUB, '/healthz')).s === 200 && (await req(RP, '/healthz')).s === 200 && (await req(LE, '/healthz')).s === 200 && (await req(ZB, '/healthz')).s === 200 && (await Promise.all(Object.values(STORY).map((port) => req(port, '/healthz')))).every((r) => r.s === 200)) break; await sleep(100); }
    await sleep(300);
    const home = await req(HUB, '/');
    assert(home.b.includes('href="/zackbox-games/"') && (await req(HUB, '/zackbox-games.jpg')).s === 200, 'Zackbox Games card is live');
    assert((await req(HUB, '/zackbox-games/')).b.includes('Zackbox Games') && (await req(HUB, '/zackbox-games/app.js')).s === 200, 'Zackbox Games runs in its folder');
    assert(home.s === 200 && /href="\/rival-park\/"/.test(home.b) && /href="\/last-ember\/"/.test(home.b) && />GameHub</.test(home.b), 'the hub page lists the games');
    assert((await req(HUB, '/rival-park.jpg')).s === 200 && (await req(HUB, '/last-ember.jpg')).s === 200, 'card pictures are served');
    assert(['/rival-park.jpg', '/last-ember.webp', '/zackbox-games.jpg', '/story-games.jpg'].every(src => home.b.includes('src="' + src + '"')), 'the homepage uses the selected game artwork');
    for (const asset of ['last-ember.webp', 'twilight.webp', 'controller.svg', 'hub.css', 'hub.js', 'jersey.woff2', 'nunito.woff2']) {
      assert((await req(HUB, '/' + asset)).s === 200, 'homepage asset loads: ' + asset);
    }
    assert((await req(HUB, '/nothing')).s === 404 && (await req(HUB, '/../server.js')).s === 404 && (await req(HUB, '/games.json')).s === 404, 'nothing else is served by the hub');
    const shelf = await req(HUB, '/story-games/');
    assert(home.b.includes('href="/story-games/"') && home.b.includes('Bad Decisions') && !home.b.includes('href="/canopy/"') && (await req(HUB, '/story-games')).loc === '/story-games/', 'the story games share one card on the hub');
    assert(shelf.s === 200 && shelf.b.includes('class="back" href="/"') && !shelf.b.includes('href="/rival-park/"'), 'the card opens their own page, with a way back');
    for (const g in STORY) {
      const page = await req(HUB, '/' + g + '/');
      assert(shelf.b.includes(`href="/${g}/"`) === (g !== 'canopy') && (await req(HUB, `/${g}.jpg`)).s === 200 && page.s === 200 && (await req(HUB, `/${g}/app.js`)).s === 200, g + (g === 'canopy' ? ' is left off the story page, and still runs in its folder' : ' is on the story page, and runs in its folder'));
    }
    const ut = await req(HUB, '/canopy/');
    assert(ut.s === 200 && ut.b.includes('<title>Canopy</title>') && (await req(HUB, '/canopy/app.js')).s === 200 && (await req(HUB, '/canopy/art.json')).s === 200, 'Canopy runs in its folder');
    const cnSock = (action, data = {}) => new Promise((resolve, reject) => {
      const socket = new WebSocket('ws://127.0.0.1:' + HUB + '/canopy/ws', { origin: 'http://games.test', headers: { host: 'games.test' } });
      const timer = setTimeout(() => reject(new Error('Canopy connection timed out')), 3000);
      socket.on('error', reject);
      socket.on('message', (raw) => {
        const m = JSON.parse(raw);
        if (m.hello) socket.send(JSON.stringify({ action, ...data }));
        if (m.token) socket.seat = { token: m.token, code: m.code };
        if (m.error) socket.failure = m.error;
        if (m.state) socket.state = m.state;
        if (m.state || m.error) { clearTimeout(timer); resolve(socket); }
      });
    });
    const cnHost = await cnSock('create');
    const cnPhone = await cnSock('join', { code: cnHost.seat.code, name: 'Nora' });
    assert(cnPhone.state.me === 0 && cnPhone.state.stage === 'lobby', 'a phone joins a Canopy story through the hub');
    cnPhone.close();
    const cnBack = await cnSock('resume', cnPhone.seat);
    assert(cnBack.state.me === 0 && cnBack.state.people[0].online, 'a Canopy phone reconnects to its seat');
    const phones = [cnBack];
    try {
      for (let n = 1; n < 12; n++) phones.push(await cnSock('join', { code: cnHost.seat.code, name: 'Player' + n }));
      assert(phones[11].state.me === 11 && phones[11].state.cap === 12, 'all twelve Canopy seats can join');
      const extra = await cnSock('join', { code: cnHost.seat.code, name: 'Extra' });
      extra.close();
      assert(extra.failure?.includes('full'), 'a thirteenth phone cannot join');
      assert((await req(HUB, '/canopy/art/' + JSON.parse((await req(HUB, '/canopy/art.json')).b).have[0] + '.webp')).s === 200, 'the pictures load through the hub');
      const manifest = JSON.parse((await req(HUB, '/canopy/voice/timing.json')).b);
      const take = Object.keys(manifest)[0];
      assert((await req(HUB, '/canopy/voice/' + take + '.mp3', {headers: {range: 'bytes=0-99'}})).s === 206, 'voice audio supports range requests through the hub');
    } finally {
      for (const phone of phones) phone.close();
      cnHost.close();
    }
    const zb = async (action, data={}) => {
      const socket = new WebSocket('ws://127.0.0.1:' + HUB + '/zackbox-games/ws', { origin: 'http://games.test', headers: { host: 'games.test' } });
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Zackbox connection timed out')), 3000);
        socket.on('error', reject);
        socket.on('message', raw => {
          const m = JSON.parse(raw);
          if (m.menu) socket.send(JSON.stringify({ action, ...data }));
          if (m.token) socket.seat = { token: m.token, code: m.code };
          if (m.state) socket.state = m.state;
          if (m.error) socket.failure = m.error;
          if (m.state || m.error) { clearTimeout(timer); resolve(socket); }
        });
      });
    };
    const party = await zb('create');
    const code = party.seat.code;
    const phone = await zb('join', { code, name: 'Mira' });
    const bad = await zb('resume', { code, token: 'bad' });
    assert(bad.failure && !bad.state, 'a room code alone cannot claim another player’s seat');
    bad.close(); phone.close();
    const back = await zb('resume', phone.seat);
    assert(back.state.me === 0 && back.state.people.length === 1 && back.state.people[0].online, 'a phone reconnects to its original seat');
    const host = await zb('resume', party.seat);
    assert(host.state.me === -1 && host.state.people[0].name === 'Mira', 'the host reconnects to the same room');
    const more = [];
    for (let n = 2; n <= 12; n++) more.push(await zb('join', { code, name: 'Player ' + n }));
    const excess = await zb('join', { code, name: 'Player 13' });
    assert(more.at(-1).state.people.length === 12 && /full/.test(excess.failure), 'Zackbox accepts twelve players and rejects a thirteenth');
    for (const s of [...more, excess, host, back]) s.close();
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
    // ---- the party: everybody moves from game to game without joining again
    const say = async (what, m) => { const r = await req(HUB, '/party/' + what, { method: 'POST', body: JSON.stringify(m || {}) }); return { s: r.s, ...JSON.parse(r.b || '{}') }; };
    const listen = (token) => new Promise((res) => { const l = { said: [] }; l.req = http.get({ host: '127.0.0.1', port: HUB, path: '/party/live?token=' + token }, (q) => { let b = ''; q.on('data', (d) => { b += d; for (let i; (i = b.indexOf('\n\n')) >= 0; b = b.slice(i + 2)) if (b.startsWith('data: ')) l.said.push(JSON.parse(b.slice(6, i))); }); setTimeout(() => res(l), 150); }); });
    assert((await req(HUB, '/join')).b.includes('/join.js') && (await req(HUB, '/join.js')).s === 200 && (await req(HUB, '/party.js')).s === 200 && (await req(HUB, '/qr.js')).s === 200, 'the phone page and its scripts load');
    for (const g of ['vesper', 'canopy', '72-hours', 'naughty-list', 'the-cold-keeps', 'late-checkout', 'zackbox-games']) { const h = (await req(HUB, '/' + g + '/')).b; assert(h.indexOf('<script src="/party.js"></script>') > 0 && h.indexOf('/party.js') < h.indexOf('app.js'), g + ' gets the party script before its own'); }
    assert(page.b.indexOf('/party.js') > 0 && page.b.indexOf('/party.js') < page.b.indexOf('/js/core.js') && !rp.b.includes('/party.js'), 'so do the pages behind a session gateway, but not its door');
    assert(!(await req(STORY.vesper, '/vesper/')).b.includes('party.js'), 'a game on its own knows nothing of it');
    const tv = await say('start'), ana = await say('join', { code: tv.code.toLowerCase(), name: 'Ana' });
    assert(tv.tv && /^[A-Z2-9]{5}$/.test(tv.code) && ana.s === 200 && !ana.tv && ana.people.length === 1, 'a phone joins the party on the hub');
    const line = await listen(ana.token), last = () => line.said.at(-1);
    assert((await say('join', { code: tv.code, name: 'ana' })).s === 409 && (await say('join', { code: 'QQQQQ', name: 'Bo' })).s === 404, 'a taken name and a wrong code are refused');
    await say('here', { token: tv.token, game: 'vesper', room: 'ABCDE', host: true }); await sleep(100);
    assert(last().at.path === '/vesper/?room=ABCDE' && last().at.name === 'The Vesper', 'the phone is told where the big screen went');
    await say('here', { token: tv.token, game: 'rival-park', room: 'FGHJK', host: true }); await sleep(100);
    assert(last().at.path === '/rival-park/j/FGHJK/pad', 'and where it went next, by that game’s own way in');
    const bo = await say('here', { game: 'rival-park', room: 'FGHJK', name: 'Bo' });
    assert(bo.code === tv.code && bo.people.length === 2, 'a phone that joined in the game is in the party too');
    assert((await say('home', { token: ana.token })).s === 403 && (await say('remove', { token: bo.token, id: ana.me })).s === 403, 'only the big screen says where it is, and only player one removes people');
    // ---- player one picks the game on the phone
    assert(last().first === ana.me && bo.first === ana.me, 'player one is the first phone that joined');
    assert((await say('ask', { token: ana.token, go: 'vesper' })).s === 409, 'nothing is asked of a big screen that is not listening');
    const big = await listen(tv.token);
    assert((await say('ask', { token: bo.token, go: 'vesper' })).s === 403 && (await say('ask', { go: 'vesper' })).s === 403 && (await say('ask', { token: ana.token, go: 'nothing' })).s === 400, 'only player one asks, and only for real games');
    assert((await say('ask', { token: ana.token, go: 'vesper' })).s === 200 && (await sleep(100), big.said.at(-1).go === 'vesper' && big.said.at(-1).page === '/story-games/'), 'the big screen is told what player one picked, and on which page it is');
    const list = JSON.parse((await req(HUB, '/party/games')).b);
    assert(list.length === 8 && list.every((g) => g.name && g.img) && !list.some((g) => g.id === 'canopy') && list.find((g) => g.id === 'vesper').shelf === 'Bad Decisions', 'and the phone has a list to pick from');
    big.req.destroy();
    assert((await say('here', { token: bo.token, game: 'rival-park', room: 'FGHJK', host: true })).none, 'nobody else can take over as the big screen');
    const back2 = await say('home', { token: tv.token }); await sleep(100);
    assert(back2.at === null && last().at === null && back2.rooms.vesper === 'ABCDE', 'back at the hub, everybody, and the rooms are remembered');
    assert(!JSON.stringify(last()).includes(tv.token) && !JSON.stringify(last()).includes(bo.token), 'nobody is shown anybody else’s seat');
    assert((await say('here', { token: tv.token, game: 'nothing', room: 'ABCDE', host: true })).s === 400 && (await say('here', { token: tv.token, game: 'vesper', room: '../..', host: true })).s === 400 && (await say('toString')).s === 404, 'only real games and real codes');
    const own = await say('here', { game: '72-hours', room: 'MNPQR', host: true }), cy = await say('here', { game: '72-hours', room: 'MNPQR', name: 'Cy' });
    assert(own.tv && own.code !== tv.code && cy.code === own.code, 'a game that opens a room makes a party by itself');
    await say('leave', { token: tv.token }); await sleep(100);
    assert(last().gone && !(await say('here', { game: 'vesper', room: 'ABCDE', name: 'Late' })).code, 'the big screen ends the party for everybody');
    line.req.destroy();
    kids[0].kill('SIGTERM'); await sleep(400);
    const down = await req(HUB, '/rival-park/');
    assert(down.s === 502 && /offline right now/.test(down.b), 'a stopped game shows an offline page, the hub stays up');
    console.log('hub checks passed');
  } catch (err) { console.error(err.message); process.exitCode = 1; } finally { for (const k of kids) try { k.kill('SIGTERM'); } catch (e) { /* gone */ } }
})();
