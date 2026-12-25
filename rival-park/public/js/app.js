// Rival Park - the page shell shared by the big screen (/screen) and the phone (/pad):
// connection, lobby, intro and result cards, controls, and the draw loop that hands off to each game's view.
(function () {
  'use strict';
  const MODE = self.MODE || 'pad', SCREEN = MODE === 'screen';
  const BASE = window.RP_BASE || '';             // set by gateway.js when the site lives in a folder (BASE_PATH)
  const qs = new URLSearchParams(location.search);
  const $ = (s, el) => (el || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
  let myId = qs.get('id') || store.get('rp_id_' + MODE);
  if (!myId || !/^[a-zA-Z0-9_-]{6,40}$/.test(myId)) { myId = (SCREEN ? 'scr' : 'pad') + rid(); }
  if (!qs.get('id')) store.set('rp_id_' + MODE, myId);

  const cv = $('#stage'), ctx = cv.getContext('2d'), ui = $('#ui');
  let W = 0, H = 0, DPR = 1;
  let ws = null, L = null, build = null, joined = false, myName = qs.get('name') || store.get('rp_name') || '';
  // The hub in front of the games moves the whole party between them (hub/public/party.js). On its own, the game has no hub.
  const hub = window.GameHub, brought = hub?.arrive();
  if (!SCREEN && brought?.name) { myName = brought.name.slice(0, 12); store.set('rp_name', myName); try { sessionStorage.setItem('rp_in', '1'); } catch (e) { /* private mode */ } }
  if (hub) hub.left = '23vw';                    // beside the logo
  const pickGame = hub?.button();                // player one's phone can switch to another game
  if (pickGame) pickGame.style.margin = '8px 0 10px';
  function tellHub() {
    const code = /\/j\/([A-Z0-9]{4,10})$/.exec(L.url || ''); if (!hub || !code) return;
    if (SCREEN || joined) hub.here({ room: code[1], host: SCREEN, name: myName });
    hub.busy = L.phase === 'lobby' || L.phase === 'result' ? 0 : 2;
  }
  let view = null, viewRound = -1, snaps = [], off = 1e12, lastSnap = null;
  let lobbySig = '', cardSig = '';
  const locals = new Map();              // screen: slot -> { id, mx, my, a }
  const SPY = qs.has('spy');

  // ---------------------------------------------------------------- network
  const send = (o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
  const act = (a, v) => { SFX.unlock(); SFX.play('ui'); send({ t: 'act', a, v }); };
  function connect() {
    ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + BASE + '/ws?id=' + myId);
    ws.onopen = () => {
      $('#offline').hidden = true;
      if (SCREEN) { send({ t: 'screen', spy: SPY }); for (const [slot, l] of locals) send({ t: 'local', slot, on: true, name: l.name }); }
      else if (joined) send({ t: 'hello', name: myName });
    };
    ws.onclose = () => { SFX.music(null); $('#offline').hidden = false; setTimeout(connect, 800); };
    ws.onmessage = (ev) => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.t === 's') onSnap(m);
      else if (m.t === 'L') { if (build && m.build !== build) { location.reload(); return; } build = m.build; L = m; onLobby(); }
      else if (m.t === 'note') toast(m.msg);
      else if (m.t === 'kicked' || m.t === 'full') { if (!SCREEN) { if (m.t === 'kicked') hub?.out(); joined = false; sessionStorage.removeItem('rp_in'); lobbySig = ''; onLobby(); } else if (m.p) for (const [slot, l] of locals) if (l.id === m.p) locals.delete(slot); }
    };
  }
  function onSnap(m) {
    const now = performance.now();
    off = Math.min(off + 0.05, now - m.ts);
    if (m.s.replay && !snaps.at(-1)?.s.replay) SFX.music(null);
    snaps.push({ ts: m.ts, s: m.s });
    if (snaps.length > 8) snaps.shift();
    if (view && m.ev) for (const e of m.ev) { try { view.event(e, me); } catch (err) { console.error(err); } }
  }
  function sample() {
    if (!snaps.length) return null;
    const rt = performance.now() - off - 70;
    for (let i = snaps.length - 2; i >= 0; i--) {
      const a = snaps[i], b = snaps[i + 1];
      if (a.ts <= rt && rt <= b.ts) return RP.mix(a.s, b.s, (rt - a.ts) / Math.max(1, b.ts - a.ts));
    }
    return rt < snaps[0].ts ? snaps[0].s : snaps[snaps.length - 1].s;
  }

  // ---------------------------------------------------------------- who is who
  let hapEl = null;
  function hapTick() {
    try {
      if (!hapEl) {
        hapEl = document.createElement('label'); hapEl.setAttribute('aria-hidden', 'true'); hapEl.style.display = 'none';
        const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); hapEl.appendChild(i);
        document.body.appendChild(hapEl);
      }
      hapEl.click();
    } catch (e) { /* no haptics here */ }
  }
  const me = {
    screen: SCREEN, spy: SPY, role: 'team', pid: myId, cast: null, views: [],
    who(id) {
      const c = me.cast; if (!c) return { name: '?', col: '#888', kind: 'bear', slot: 0 };
      const p = c.solo.id === id ? c.solo : c.solo2 && c.solo2.id === id ? c.solo2 : c.team.find((q) => q.id === id) || c.team[0];
      return { name: p.name, col: D.TEAM[p.slot % D.TEAM.length], kind: D.KINDS[p.slot % D.KINDS.length], bot: p.bot, slot: p.slot };
    },
    sfx(n, a, b) { SFX.play(n, a, b); },
    buzz(p) {
      if (SCREEN) return;
      if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* not allowed */ } return; }
      // iPhones have no vibration API. Unofficial stand-in: Safari gives a small haptic tap when a switch-style
      // checkbox toggles, so toggle a hidden one, more taps for a longer buzz. Does nothing where unsupported.
      const ms = Array.isArray(p) ? p.reduce((n, v, i) => n + (i % 2 ? 0 : v), 0) : +p || 0;
      const n = Math.max(1, Math.min(8, Math.round(ms / 45)));
      for (let i = 0; i < n; i++) setTimeout(hapTick, i * 45);
    },
    rumble(id, v) {
      if (v < 0.06) return;
      const now = performance.now();
      if (!SCREEN) {                               // closer = longer buzzes, closer together; nearly touching = one long buzz
        const gap = 720 - v * 580;
        if (now - (me._r || 0) > gap) { me._r = now; me.buzz(Math.round(v > 0.85 ? gap + 60 : 30 + v * 120)); }
        return;
      }
      for (const [slot, l] of locals) {
        if (l.id !== id || slot[0] !== 'g' || now - (l.rAt || 0) < 110) continue;
        l.rAt = now;
        const gp = navigator.getGamepads()[+slot[2]];
        if (gp && gp.vibrationActuator && gp.vibrationActuator.playEffect) gp.vibrationActuator.playEffect('dual-rumble', { duration: 110, weakMagnitude: Math.min(1, v), strongMagnitude: Math.min(1, v * 0.8) }).catch(() => {});
      }
    },
  };
  function syncCast() {
    me.cast = L.cast; me.intro = L.phase === 'intro';
    if (!L.cast) { view = null; viewRound = -1; return; }
    if (L.round !== viewRound) { viewRound = L.round; view = RP.VIEWS[L.cast.game].create(L.cast); snaps = []; off = 1e12; input.reset(); }
    const c = L.cast, inTeam = c.team.some((p) => p.id === myId);
    const localRival = SCREEN && [...locals.values()].some(l => l.id === c.solo.id);
    me.role = localRival || (!SCREEN && (c.solo.id === myId || c.solo2?.id === myId || c.team.some(p => p.crew && p.id === myId))) ? 'solo' : 'team';
    me.pid = localRival ? c.solo.id : me.role === 'solo' || inTeam ? myId : c.team[0].id;
    const crew = [c.solo, ...c.team.filter(p => p.crew)];
    me.job = me.role === 'solo' && RP.GAMES[c.game].crew ? RP.GAMES[c.game].stations(crew.length)[crew.findIndex(p => p.id === me.pid)] : '';
    me.out = !SCREEN && joined && me.role === 'team' && !inTeam;         // came in when every place was taken: this phone only watches
    me.foe = !SCREEN && c.team.some((p) => p.id === myId && p.foe);
    const humans = c.team.filter((p) => !p.bot);
    me.views = (humans.length ? humans : c.team).slice(0, 8).map((p) => p.id);
  }

  // ---------------------------------------------------------------- lobby and cards (DOM)
  const DEV = { phone: 'phone', kb: 'keyboard', gp: 'gamepad' };
  function outcome(r) {
    const s = r.stats || {};
    const pair = !!L.cast?.solo2;
    const T = {
      chase: { caught: ['RANGERS WIN!', esc(r.by) + ' caught the Bandit with ' + s.left + 's to go'], time: ['THE BANDIT ESCAPES!', 'Closest call: ' + Math.round((s.closest || 0) * 2) + ' m'] },
      manor: { banished: ['SEEKERS WIN!', pair ? 'Both Phantoms are burned away' : 'The Phantom is burned away'], dawn: ['SEEKERS WIN!', 'They made it to sunrise'], allDown: [pair ? 'THE PHANTOMS WIN!' : 'THE PHANTOM WINS!', 'Every light has gone out'] },
      comet: { shards: ['STARGAZERS WIN!', 'Every shard collected, with ' + s.left + 's and ' + s.lives + ' lives to spare'], crushed: ['THE COMET CALLER WINS!', 'Everyone got flattened. Shards: ' + s.got + ' of ' + s.need], time: ['THE COMET CALLER WINS!', 'Time is up. Shards: ' + s.got + ' of ' + s.need] },
      dig: { relics: ['DIGGERS WIN!', 'Every relic dug up, with ' + s.left + 's and ' + s.lives + ' lives to spare'], wrapped: ['THE MUMMIES WIN!', 'Everyone got wrapped up. Relics: ' + s.got + ' of ' + s.need], time: ['THE MUMMIES WIN!', 'The sun came up. Relics: ' + s.got + ' of ' + s.need] },
      titan: { scrap: ['HEROES WIN!', 'The Titan is scrap, with ' + s.left + 's and ' + s.lives + ' lives to spare'], squashed: ['THE TITAN WINS!', 'Every Hero flattened. Titan armour left: ' + s.hp + ' of ' + s.max], time: ['THE TITAN WINS!', 'Still standing at the bell. Armour left: ' + s.hp + ' of ' + s.max] },
      maze: { keys: ['RUNNERS WIN!', 'Every Sun Key is home, with ' + s.left + 's and ' + s.lives + ' lives to spare'], caught: ['THE WARDEN WINS!', 'The Golems got everyone. Keys home: ' + s.got + ' of ' + s.need], time: ['THE WARDEN WINS!', 'Time is up. Keys home: ' + s.got + ' of ' + s.need] },
      parade: { unmasked: ['GUARDS WIN!', esc(r.by) + ' unmasked the Copycat'], time: ['GUARDS WIN!', 'The carnival closed with only ' + s.stolen + ' of ' + s.need + ' gems gone'], heist: ['THE COPYCAT WINS!', s.stolen + ' gems gone and nobody saw a thing'], fooled: ['THE COPYCAT WINS!', 'Three innocent dancers unmasked'] },
      orchard: { feast: ['RAIDERS WIN!', 'A glorious feast, with ' + s.left + 's to spare'], caught3: ['THE KEEPERS WIN!', 'Three tags. Best haul: ' + s.best + ' of ' + s.target], time: ['THE KEEPERS WIN!', 'Time is up. Best haul: ' + s.best + ' of ' + s.target] },
    };
    return (T[r.game] || {})[r.reason] || ['GAME OVER', ''];
  }
  function chips(showKick) {
    return L.players.map((p) => {
      const rival = p.id === L.solo || p.id === L.partner?.id, G = RP.GAMES[L.game];
      return '<div class="chip' + (rival ? ' rival' : '') + (p.id === myId ? ' me' : '') + '" style="--c:' + D.TEAM[p.slot % 8] + '" data-pid="' + esc(p.id) + '" data-dev="' + p.dev + '">' +
        '<canvas class="face" width="96" height="96" data-slot="' + p.slot + '"></canvas>' +
        '<div class="who"><b>' + esc(p.name) + '</b><small>' + (rival ? esc(G.solo) : G.phonesOnly && L.players.length > 1 && p.dev !== 'phone' ? 'sits out: phones only' : DEV[p.dev] + (p.away ? ' (away)' : '')) + '</small></div>' +
        (p.wins ? '<span class="wins">' + p.wins + ' win' + (p.wins > 1 ? 's' : '') + '</span>' : '') +
        (showKick ? '<button class="kick" data-kick="' + esc(p.id) + '" aria-label="Remove ' + esc(p.name) + '">x</button>' : '') + '</div>';
    }).join('');
  }
  const audioKey = 'rp_music_' + MODE;
  const modes = SCREEN ? ['on', 'off'] : ['auto', 'on', 'off'];
  let musicMode = store.get(audioKey);
  if (!modes.includes(musicMode)) musicMode = modes[0];
  function syncAudio() {
    // One conductor even in crew games and two-Lookout rounds.
    const lead = SCREEN || (!L.hasScreen && L.solo === myId);
    const on = musicMode === 'on' || (musicMode === 'auto' && lead);
    SFX.mix(on, lead || on ? 1 : .36);
    SFX.music(L.phase === 'lobby' ? 'lobby' : L.phase === 'play' && !snaps.at(-1)?.s.replay ? view.music : null);
  }
  let panel = 'preview';
  const gameIds = Object.keys(RP.GAMES);
  function browse(dir) {
    const i = gameIds.indexOf(L.game);
    act('game', gameIds[(i + dir + gameIds.length) % gameIds.length]);
  }
  function showPanel(next) {
    panel = next;
    for (const b of ui.querySelectorAll('[data-panel]')) b.setAttribute('aria-pressed', b.dataset.panel === next);
    for (const el of ui.querySelectorAll('.preview, .how, .opts')) el.hidden = !el.classList.contains(next);
  }
  function tvLobby(G, old) {
    const lobby = $('.lobby'), header = $('header'), rail = $('.games');
    header.insertAdjacentHTML('beforeend', '<nav>' + [['preview', 'Games'], ['how', 'How to play'], ['opts', 'Settings']]
      .map(([key, label]) => '<button data-panel="' + key + '">' + label + '</button>').join('') + '</nav>');
    header.append($('.corner'));
    const n = gameIds.indexOf(G.id);
    let blurb = G.blurb;
    if (G.id === 'chase') {
      const humans = L.players.length - (L.solo ? 1 : 0);
      const rangers = L.opts.bots === 'auto' ? Math.max(3, humans) : Math.max(1, humans + L.opts.bots);
      const park = G.layout(rangers + 1);
      blurb += ' · ' + park.W + ' × ' + park.H + ' tiles';
    }
    lobby.insertAdjacentHTML('beforeend', '<section class="preview"><canvas class="thumb" width="1440" height="810" data-thumb="' + G.id +
      '"></canvas><div><h2>' + G.name + '</h2><p>' + blurb + '</p></div></section>');
    lobby.append($('.opts'));
    for (const pane of [$('.how'), $('.opts')]) {
      pane.tabIndex = 0;
      pane.insertAdjacentHTML('afterbegin', '<h2>' + G.name + '</h2>');
    }
    rail.insertAdjacentHTML('beforebegin', '<div class="picker"><div class="browse"><strong>Pick a game &nbsp; ' + (n+1) + ' / ' + gameIds.length +
      '</strong><span>1–8 &nbsp; · &nbsp; LB / RB</span><button data-step="-1" aria-label="Previous game">‹</button><button data-step="1" aria-label="Next game">›</button></div></div>');
    $('.picker').append(rail);
    Array.from(rail.children).forEach((b, i) => {
      b.setAttribute('aria-pressed', i === n);
      b.insertAdjacentHTML('afterbegin', '<span>' + (i+1) + '</span>');
    });
    $('.players').insertAdjacentHTML('beforebegin', '<div class="roster"><h2>Players <span>' + L.players.length + '/' + L.max + '</span></h2></div>');
    $('.roster').append($('.rotation'));
    showPanel(panel);
    if (old.game === G.id) {
      rail.scrollLeft = old.left;
      $('.players').scrollTop = old.players;
      $('.how').scrollTop = old.rules;
    } else {
      const selected = $('.game.sel');
      rail.scrollLeft = selected.offsetLeft - (rail.clientWidth - selected.offsetWidth) / 2;
    }
    rail.onwheel = e => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        rail.scrollLeft += e.deltaY * (e.deltaMode ? 40 : 1);
      }
    };
  }
  // the way in for a phone: the same in the lobby and in the middle of a round
  function joinForm() {
    const n = L.players.length + ' of ' + L.max + ' players in the park';
    if ($('#joinf')) { ui.querySelector('.fine').textContent = n; return; }     // somebody may be typing
    ui.innerHTML = '<div class="join"><h1 class="logo">RIVAL<span>PARK</span></h1>' +
      '<form id="joinf"><label for="nm">Your name</label><input id="nm" maxlength="12" autocomplete="off" autocapitalize="words" placeholder="Name" value="' + esc(myName) + '">' +
      '<button class="big" type="submit">JOIN</button></form><p class="fine">' + n + '</p></div>';
    $('#joinf').onsubmit = (e) => { e.preventDefault(); join($('#nm').value); };
  }
  // Phantom Manor's houses, each with its floor plan
  function houses(G) {
    return '<div class="houses"><span>House</span><div>' + [...G.FLOORS, { id: 'random', name: 'Random', about: 'A different house every round.' }].map((f) =>
      '<button data-opt="map" data-val="' + f.id + '" aria-pressed="' + (L.opts.map === f.id) + '"><canvas class="plan" width="264" height="152" data-plan="' + f.id + '"></canvas><b>' + f.name + '</b><small>' + f.about + '</small></button>').join('') + '</div></div>';
  }
  function drawPlans() {
    const G = RP.GAMES.manor, COL = { 0: '#120d09', 3: '#8a6a3c', 4: '#7fb0ae', 5: '#b81f27' };
    for (const c of document.querySelectorAll('canvas.plan')) {
      const x = c.getContext('2d'), u = c.width / G.W;
      x.fillStyle = '#e8d8b2'; x.fillRect(0, 0, c.width, c.height);
      if (c.dataset.plan === 'random') { x.fillStyle = '#120d09'; x.font = '700 110px Baskerville, Palatino, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', c.width / 2, c.height / 2); continue; }
      const g = G.layout(c.dataset.plan).MAP;
      for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) if (g.solid(i, j)) { x.fillStyle = COL[g.tagAt(i, j)] || COL[0]; x.fillRect(i * u, j * u, u + 0.5, u + 0.5); }
    }
  }
  function renderLobby() {
    const G = RP.GAMES[L.game];
    const sig = JSON.stringify([L.players, L.game, L.opts, L.solo, L.partner, joined, L.url, [...locals.keys()]]);
    if (sig === lobbySig) return;
    lobbySig = sig; cardSig = '';
    if (!SCREEN && !joined) return joinForm();
    const phones = L.players.filter((p) => p.dev === 'phone');
    const mine = L.players.find((p) => p.id === myId);
    const games = Object.values(RP.GAMES).map((g) =>
      '<button class="game' + (g.id === L.game ? ' sel' : '') + '" data-game="' + g.id + '"><canvas class="thumb" width="480" height="270" data-thumb="' + g.id + '"></canvas>' +
      '<div class="gtext"><h2>' + g.name + '</h2><p>' + g.blurb + '</p><div class="vs"><b>' + g.solo + '</b>' + (g.guide ? '<i>+</i><b>' + g.team + '</b><i>vs</i><b>' + g.foe + '</b>' : '<i>vs</i><b>' + g.team + '</b>') + '</div></div></button>').join('');
    const seg = (k, vals) => '<div class="seg">' + vals.map((v) => '<button data-opt="' + k + '" data-val="' + v[0] + '" class="' + (String(L.opts[k]) === String(v[0]) ? 'on' : '') + '">' + v[1] + '</button>').join('') + '</div>';
    const robots = '<div class="opt robots"><span>' + (SCREEN ? 'Robots' : 'Robots on the team') + '</span>' + seg('bots', [['auto', 'Auto'], [0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7']]) + '</div>';
    const rotation = '<div class="opt rotation" title="Pass the Rival role each round"><span>' + (SCREEN ? 'Pass Rival' : 'Pass the Rival role each round') + '</span>' + seg('rotate', [[true, 'On'], [false, 'Off']]) + '</div>';
    const optsHtml = '<div class="opts">' + (SCREEN ? '' : robots) + rotation +
      (G.id === 'manor' ? '<div class="opt"><span>Phantoms</span>' + seg('phantoms', [['auto', 'Auto · 2 at 6+'], [1, '1'], [2, '2']]) + '</div>' + houses(G) : '') +
      (G.id === 'orchard' ? '<div class="opt"><span>Keepers</span>' + seg('keepers', [['auto', 'Auto · 3 at 6+'], [2, '2'], [3, '3']]) + '</div>' : '') +
      (G.duo ? '<div class="opt"><span>Two secret phones</span>' + seg('duo', [[true, 'On'], [false, 'Off']]) + '</div>' : '') +
      '<div class="opt"><span>Round length</span>' + seg('len', [[0.75, 'Short'], [1, 'Normal'], [1.5, 'Long']]) + '</div></div>';
    const practice = L.players.length === 1;
    const can = practice || (L.players.length > 0 && (!G.phonesOnly || phones.length > 0));
    const rolePicker = practice || (SCREEN && !L.players.length) ? '<div class="opt practice"><span>Play as</span><div class="seg">' +
      [G.team, G.solo.replace(/^The /, '')].map((label, i) => '<button data-practice="' + i + '" aria-pressed="' + (practice && !!L.solo === !!i) + '">' + label + '</button>').join('') + '</div></div>' : '';
    const mineIsRival = myId === L.solo || myId === L.partner?.id;
    const leadName = esc(phones.find(p => p.id === L.solo)?.name || '');
    const rivalNote = !L.players.length ? 'Choose a role to join with WASD, or connect a phone.' : practice ? (L.solo ? 'You’re the Rival. Robots fill the other roles.' : 'A robot plays ' + G.solo + '.') : L.partner ? leadName + ' &amp; ' + esc(L.partner.name) + (G.guide ? ' are the Lookouts.' : ' are the Phantoms. They share energy.')
      : !phones.length ? (G.phonesOnly ? G.name + ' needs phones: everyone plays on their own phone.' : 'No phone has joined: a robot will play ' + G.solo + '.')
      : leadName + ' plays ' + G.solo + '. Tap a phone player to swap.';
    const soloCtl = '<b>Controls</b> ' + (G.crew ? 'Pilot: stick steers, A stomps &nbsp;|&nbsp; Gunner: stick aims, A fires &nbsp;|&nbsp; Shield: stick points it, A full shield' : G.tapSolo ? G.tapHow || 'Tap the map' : G.twin ? 'Left thumb moves one Keeper, right thumb the other' : 'Left thumb moves, right thumb: ' + G.soloKeys[0]);
    const teamCtl = (key) => SCREEN
      ? '<b>Move + ' + key + '</b><br>Phone · left + right thumb' +
        (G.phonesOnly ? '' : '<br>Stick + A<br>WASD + Space<br>Arrows + Enter')
      : '<b>Controls</b> move + <b class="k">' + key + '</b><br>Phone: left thumb, right thumb' + (G.phonesOnly ? '' : ' &nbsp;|&nbsp; Keyboard: W A S D + Space, or arrows + Enter &nbsp;|&nbsp; Gamepad: stick + A');
    let side = '';
    const code = /\/j\/([A-Z0-9]{4,10})$/.exec(L.url || '');          // hosted behind gateway.js: the party code is the end of the link
    if (SCREEN) side += '<div class="joinbox"><img src="' + BASE + '/qr.svg" alt="QR code to join"><div><small>Scan to join or open</small>' + (code ? '<b>' + esc(L.url.slice(0, -code[0].length)) + '</b><small>and type the party code</small><b class="pcode">' + code[1] + '</b>' : '<b>' + esc(L.url) + '</b>') + '<small>Gamepad: press A to join</small></div></div>' +
      '<div class="kbjoin">' + [['kb1', 'W A S D + Space'], ['kb2', 'Arrows + Enter']].map((k) => '<button data-kb="' + k[0] + '" class="' + (locals.has(k[0]) ? 'on' : '') + '">' + (locals.has(k[0]) ? '✓ ' : 'Join · ') + k[1] + '</button>').join('') + '</div>';
    else if (mine && !practice) side += '<div class="mine" style="--c:' + D.TEAM[mine.slot % 8] + '">' + '<span>' + (mineIsRival ? 'You are <b>' + G.solo + '</b>. This phone is your secret screen.' : 'You are one of the <b>' + G.team + '</b>. Watch the big screen, or play on this one.') + '</span>' + (!mineIsRival ? '<button data-solo="' + myId + '">Make me ' + G.solo + '</button>' : '') + '</div>';
    side += '<div class="players">' + (chips(true) || '<p class="empty">Nobody is here yet</p>') + '</div><p class="fine">' + rivalNote + '</p>' + rolePicker + (SCREEN ? robots : '') + optsHtml +
      '<button class="big start"' + (can ? '' : ' disabled') + ' data-start="1">' + (can ? 'START' : G.phonesOnly && L.players.length ? 'Needs a phone' : 'Waiting for players') + '</button>';
    const old = SCREEN && { game: $('.game.sel')?.dataset.game, left: $('.games')?.scrollLeft,
      players: $('.players')?.scrollTop, rules: $('.how')?.scrollTop };
    ui.innerHTML = '<div class="lobby"><header><h1 class="logo">RIVAL<span>PARK</span></h1></header><div class="games">' + games + '</div><div class="how' + (G.foeHow ? ' three' : '') + '"><div><h3>' + (G.crew ? 'On every phone: ' : 'On the phone: ') + G.solo + '</h3><ul>' + G.soloHow.map((l) => '<li>' + l + '</li>').join('') + '</ul><p class="keys">' + soloCtl + '</p></div><div><h3>' + (G.phonesOnly ? 'On their own phones: ' : 'On the big screen: ') + G.team + '</h3><ul>' + G.teamHow.map((l) => '<li>' + l + '</li>').join('') + '</ul><p class="keys">' + teamCtl(G.teamKeys[0]) + '</p></div>' + (G.foeHow ? '<div><h3>Also on the big screen: ' + G.foe + '</h3><ul>' + G.foeHow.map((l) => '<li>' + l + '</li>').join('') + '</ul><p class="keys">' + teamCtl(G.foeKeys[0]) + '</p></div>' : '') + '</div><aside class="side">' + side + '</aside></div>' +
      '<div class="corner"><button data-fs="1">Fullscreen</button><button data-mute="1">Music ' + musicMode + '</button>' +
      (SCREEN ? '<span id="snd" hidden>Click for sound</span>' : '') + '</div>';
    if (SCREEN) tvLobby(G, old); else if (hub) $('header').append(pickGame);
    drawFaces(); drawPlans();
  }
  function drawFaces() {
    for (const c of document.querySelectorAll('canvas.face')) {
      const x = c.getContext('2d'), slot = +c.dataset.slot;
      x.clearRect(0, 0, 96, 96);
      D.critter(x, 48, 62, 30, { col: D.TEAM[slot % 8], kind: D.KINDS[slot % 8], a: Math.PI / 2, seed: slot }, 0);
    }
  }
  function drawThumbs(t) {
    if (SCREEN && panel === 'how') return;
    const rail = SCREEN && $('.games');
    for (const c of document.querySelectorAll('canvas.thumb')) {
      if (rail) {
        const tile = c.parentNode;
        if (tile.parentNode === rail) {
          if (tile.offsetLeft + tile.offsetWidth <= rail.scrollLeft || tile.offsetLeft >= rail.scrollLeft + rail.clientWidth) continue;
        } else if (panel !== 'preview') continue;
      }
      const x = c.getContext('2d'), id = c.dataset.thumb, w = c.width, h = c.height;
      x.save(); x.setTransform(w / 480, 0, 0, h / 270, 0, 0); x.lineCap = 'butt'; x.globalAlpha = 1;
      (RP.THUMBS[id] || RP.THUMBS.orchard)(x, 480, 270, t);
      x.restore();
    }
  }
  function renderCard() {
    const c = L.cast, G = RP.GAMES[c.game];
    const sig = L.phase + L.round + (L.result ? L.result.reason : '') + joined + me.role + me.out + L.paused + (L.phase === 'play' && L.players.length < L.max);
    if (sig === cardSig) {                        // same card: only the countdown number changes, so the card does not re-animate
      const n = L.phase === 'intro' && ui.querySelector('.count'), v = String(Math.max(1, L.intro));
      if (n && n.textContent !== v) { n.textContent = v; SFX.play('count', 1, +v); }
      return;
    }
    cardSig = sig; lobbySig = ''; panel = 'preview';
    if (!SCREEN && !joined) return joinForm();
    if (L.paused) {                               // the big screen uses the moment to let people in
      ui.innerHTML = '<div class="card paused"><h1>Paused</h1>' + (SCREEN && L.players.length < L.max ? '<img src="' + BASE + '/qr.svg" alt="QR code to join"><p class="role">Anybody can still join: <b>' + esc(L.url) + '</b></p>' : '') +
        '<div class="btns"><button class="big" data-pause="0">Keep going</button>' + (SCREEN ? '<button class="big alt" data-quit="1">Quit round</button>' : '') + '</div></div>';
      return;
    }
    if (L.phase === 'play') { ui.innerHTML = SCREEN ? '<div class="corner">' + (L.players.length < L.max ? '<span class="late">Join any time: <b>' + esc(L.url) + '</b></span>' : '') + '<button data-pause="1">Pause</button><button data-quit="1">Quit round</button></div>' : '<button class="pz" data-pause="1" aria-label="Pause"><i></i><i></i></button>' + (me.out ? '<p class="late">You are watching. You play in the next round.</p>' : ''); return; }
    const solo = me.role === 'solo';
    if (L.phase === 'intro') {
      const foe = !!me.foe, foes = c.team.filter((p) => p.foe);
      const how = (foe ? G.foeHow : SCREEN || !solo ? G.teamHow : G.soloHow).map((l) => '<li>' + l + '</li>').join('');
      const key = foe ? G.foeKeys[0] : solo ? G.soloKeys[0] : G.teamKeys[0];
      const ctl = SCREEN && G.phonesOnly ? 'Everyone plays on their phone: left thumb moves, right thumb is ' + key : SCREEN ? 'Keyboard: W A S D + Space, or arrows + Enter &nbsp; Gamepad: stick + A' + (key ? ' = ' + key : '')
        : G.tapSolo && solo ? G.tapHow || 'Tap a gate on the map to slam it' : G.twin && solo ? 'Left thumb moves one Keeper, right thumb the other' : 'Left thumb: move' + (key ? ' &nbsp; Right thumb: ' + key : '');
      const heroes = c.team.filter((p) => !p.crew);
      const role = SCREEN && solo ? 'You are <b>' + G.solo + '</b> · ' + (G.tapSolo ? 'Click the map or aim and press action' : G.twin ? 'Use WASD and arrows or both sticks' : esc(input.label() || 'Move') + ' with Space, Enter or A')
        : G.crew ? (SCREEN ? 'Phones: <b style="color:#ffe14d">the Titan crew</b>. On this screen: <b>' + heroes.map((p) => esc(p.name)).join(' and ') + '</b>, the Heroes' : solo ? 'You are the Titan\'s <b style="color:#ffe14d">' + G.JOBS[me.job] + '</b>' : 'You are a <b>Hero</b>. Watch the big screen!')
        : SCREEN && G.guide ? '<b style="color:#ffe14d">' + esc(c.solo.name) + (c.solo2 ? ' and ' + esc(c.solo2.name) : '') + '</b> on the phone: ' + G.solo + '. <b style="color:#ff6f91">' + foes.map((p) => esc(p.name)).join(' and ') + '</b>: ' + G.foe + '. Everyone else: <b>' + G.team + '</b>'
        : G.id === 'manor' && c.solo2 ? (SCREEN ? '<b>' + esc(c.solo.name) + ' &amp; ' + esc(c.solo2.name) + '</b> are the Phantoms' : solo ? 'You are a <b>Phantom</b> · Shared energy' : 'You are a <b>Seeker</b> · Hunt both Phantoms')
        : SCREEN ? '<b style="color:#ffe14d">' + esc(c.solo.name) + '</b> is ' + G.solo + '. Everyone else: <b>' + G.team + '</b>'
        : me.out ? 'This round is full. You play in the next one'
        : foe ? 'You are one of the <b style="color:#ff6f91">' + G.foe + '</b>'
        : 'You are ' + (solo ? '<b style="color:#ffe14d">' + G.solo + '</b>' : 'one of the <b style="color:' + me.who(me.pid).col + '">' + G.team + '</b>');
      ui.innerHTML = '<div class="card intro"><h1>' + G.name + '</h1><p class="role">' + role + (c.keepers === 3 ? ' · Third Keeper controlled by a bot' : '') + '</p>' +
        (solo && !SCREEN ? '<p class="secret">Keep this screen secret!</p>' : '') + '<div class="count">' + Math.max(1, L.intro) + '</div></div>';
      SFX.play('count', 1, L.intro);
      return;
    }
    const r = L.result, o = outcome(r), won = SCREEN || me.out ? null : G.guide ? (r.winner === 'foes') === !!me.foe : (r.winner === 'solo') === solo;
    const next = L.opts.rotate && L.players.filter((p) => p.dev === 'phone').length > 1;
    ui.innerHTML = '<div class="card result ' + (r.winner === 'solo' || r.winner === 'foes' ? 'w-solo' : 'w-team') + '">' + (won === null ? '' : '<p class="you">' + (won ? 'YOU WIN' : 'YOU LOSE') + '</p>') +
      '<h1>' + o[0] + '</h1><p class="role">' + o[1] + '</p><div class="players row">' + chips(false) + '</div>' +
      '<div class="btns"><button class="big" data-again="1">Play again</button><button class="big alt" data-menu="1">Pick a game</button></div>' +
      (next ? '<p class="fine">The Rival role passes to the next phone</p>' : '') + '</div>';
    drawFaces();
    SFX.play(won === false ? 'lose' : 'win');
  }
  function onLobby() {
    const starting = L.phase === 'play' && document.body.dataset.phase === 'intro';
    syncCast(); tellHub();
    document.body.dataset.phase = L.phase;
    if (L.cast && L.cast.game) RP.applyTheme(L.cast.game);
    syncAudio();
    if (L.phase === 'lobby') renderLobby();
    else renderCard();
    if (starting && L.game !== 'chase') SFX.play('go');
  }
  function join(name) {
    myName = String(name || '').trim().slice(0, 12) || 'Player';
    store.set('rp_name', myName); sessionStorage.setItem('rp_in', '1');
    joined = true; SFX.unlock(); SFX.play('join');
    send({ t: 'hello', name: myName });
    if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {});
    lobbySig = ''; if (L) onLobby();
  }
  let toastT = 0;
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2600); }
  function fullscreen() { const d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen().catch(() => {}); }

  function joinKeyboard(slot) {
    const player = { id: myId + ':' + slot, name: slot === 'kb1' ? 'WASD' : 'Arrows' };
    locals.set(slot, player);
    send({ t: 'local', slot, on: true, name: player.name });
    SFX.play('join');
    return player;
  }

  ui.addEventListener('click', (e) => {
    const b = e.target.closest('button, .chip'); if (!b) return;
    SFX.unlock();
    const d = b.dataset;
    if (d.panel) showPanel(d.panel);
    else if (d.step) browse(+d.step);
    else if (d.kick) { e.stopPropagation(); const l = [...locals].find((x) => x[1].id === d.kick); if (l) { locals.delete(l[0]); send({ t: 'local', slot: l[0], on: false }); } else act('kick', d.kick); }
    else if (d.game) { if (!(L.games || ['chase', 'manor', 'orchard']).includes(d.game)) toast('The running server is older than this game. Restart it (npm start) to play.'); else act('game', d.game); }
    else if (d.opt) act('opt', { k: d.opt, v: d.opt === 'map' ? d.val : d.opt === 'len' ? +d.val : ['bots', 'phantoms', 'keepers'].includes(d.opt) ? (d.val === 'auto' ? 'auto' : +d.val) : d.val === 'true' });
    else if (d.kb) { if (locals.has(d.kb)) { locals.delete(d.kb); send({ t: 'local', slot: d.kb, on: false }); } else joinKeyboard(d.kb); lobbySig = ''; }
    else if (d.start) act('start');
    else if (d.practice !== undefined) {
      const player = L.players[0] || joinKeyboard('kb1');
      act('solo', d.practice === '1' ? player.id : null);
    }
    else if (d.solo) act('solo', d.solo);
    else if (d.again) act('again');
    else if (d.pause) act('pause', d.pause === '1');
    else if (d.menu || d.quit) act('menu');
    else if (d.fs) fullscreen();
    else if (d.mute) {
      musicMode = modes[(modes.indexOf(musicMode) + 1) % modes.length];
      store.set(audioKey, musicMode);
      b.textContent = 'Music ' + musicMode;
      syncAudio();
      SFX.play('ui');
    }
    else if (d.pid && (d.dev === 'phone' || L.players.length === 1) && L.phase === 'lobby') act('solo', d.pid);
  });
  addEventListener('pointerdown', () => SFX.unlock(), { passive: true });

  // ---------------------------------------------------------------- controls
  const input = {
    L: null, R: null, A: null, keys: new Set(),
    tap: null, taps: 0, cursor: null,
    reset() { this.L = this.R = this.A = null; this.tap = this.cursor = null; },
    tapMode: () => !!(view && view.tap && me.cast && RP.GAMES[me.cast.game].tapSolo && me.role === 'solo'),
    twin: () => !!(me.cast && RP.GAMES[me.cast.game].twin && me.role === 'solo'),
    label: () => { if (!me.cast) return ''; const G = RP.GAMES[me.cast.game]; return (me.foe ? G.foeKeys[0] : me.role === 'solo' ? (G.crew ? G.KEYS[me.job] : G.soloKeys[0]) : G.teamKeys[0]) || ''; },
  };
  const STICK = () => Math.max(38, Math.min(W, H) * 0.11);
  function tapMap(x, y) {
    const w = view.tap(x, y);
    if (w) input.tap = { x: w.x, y: w.y, n: ++input.taps };
  }
  if (SCREEN) cv.addEventListener('pointerdown', e => {
    if (input.tapMode()) { input.cursor = null; tapMap(e.clientX, e.clientY); }
  });
  if (!SCREEN) {
    const pt = (t) => ({ x: t.clientX, y: t.clientY });
    cv.addEventListener('touchstart', (e) => {
      e.preventDefault(); SFX.unlock();
      if (input.tapMode()) { for (const t of e.changedTouches) tapMap(t.clientX, t.clientY); return; }
      for (const t of e.changedTouches) {
        const p = pt(t);
        if (p.x < W / 2) { if (!input.L) input.L = { id: t.identifier, ox: p.x, oy: p.y, dx: 0, dy: 0 }; }
        else if (input.twin()) { if (!input.R) input.R = { id: t.identifier, ox: p.x, oy: p.y, dx: 0, dy: 0 }; }
        else if (input.A === null) input.A = t.identifier;
      }
    }, { passive: false });
    const moveT = (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) for (const s of [input.L, input.R]) {
        if (!s || s.id !== t.identifier) continue;
        const R = STICK(); let dx = t.clientX - s.ox, dy = t.clientY - s.oy; const m = Math.hypot(dx, dy);
        if (m > R) { s.ox += dx * (m - R) / m; s.oy += dy * (m - R) / m; dx *= R / m; dy *= R / m; }     // the stick follows a dragging thumb
        s.dx = dx / R; s.dy = dy / R;
      }
    };
    cv.addEventListener('touchmove', moveT, { passive: false });
    cv.addEventListener('mousedown', (e) => { if (input.tapMode()) tapMap(e.clientX, e.clientY); });
    const endT = (e) => { e.preventDefault(); for (const t of e.changedTouches) { if (input.L && input.L.id === t.identifier) input.L = null; if (input.R && input.R.id === t.identifier) input.R = null; if (input.A === t.identifier) input.A = null; } };
    cv.addEventListener('touchend', endT, { passive: false }); cv.addEventListener('touchcancel', endT, { passive: false });
  }
  const KB = {
    kb1: { u: 'KeyW', d: 'KeyS', l: 'KeyA', r: 'KeyD', a: ['Space', 'KeyE', 'ShiftLeft'] },
    kb2: { u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight', a: ['Enter', 'ShiftRight', 'Slash', 'Numpad0'] },
  };
  let escAt = 0;
  addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    SFX.unlock();
    if (e.repeat) { if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); return; }
    input.keys.add(e.code);
    if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
    if (!L) return;
    if (SCREEN) {
      if (L.phase === 'lobby') {
        if (e.code === 'PageUp' || e.code === 'PageDown') { e.preventDefault(); browse(e.code === 'PageUp' ? -1 : 1); }
        if (panel === 'how' && (e.code === 'BracketLeft' || e.code === 'BracketRight')) {
          $('.how').scrollTop += (e.code === 'BracketLeft' ? -1 : 1) * innerHeight * .4;
        }
        if (e.code === 'KeyH') showPanel(panel === 'how' ? 'preview' : 'how');
        for (const slot of ['kb1', 'kb2']) {
          const k = KB[slot];
          if ([k.u, k.d, k.l, k.r].includes(e.code) && !locals.has(slot)) joinKeyboard(slot);
        }
        if (e.code === 'Enter' && L.players.length) { e.preventDefault(); act('start'); }
        const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8'].indexOf(e.code); if (n >= 0) act('game', Object.keys(RP.GAMES)[n]);
      } else if (L.phase === 'result') { if (e.code === 'Enter' || e.code === 'Space') act('again'); if (e.code === 'Escape') act('menu'); }
      else if (e.code === 'KeyP') act('pause', !L.paused);
      else if (e.code === 'Escape') { const now = performance.now(); if (now - escAt < 2000) act('menu'); else { escAt = now; toast('Press Esc again to quit the round'); } }
      if (e.code === 'KeyF') fullscreen();
    }
  });
  addEventListener('keyup', (e) => input.keys.delete(e.code));
  addEventListener('blur', () => input.keys.clear());
  const padPrev = {};
  function pollPads() {
    if (!navigator.getGamepads) return;
    const gps = navigator.getGamepads();
    for (let i = 0; i < gps.length && i < 4; i++) {
      const gp = gps[i], slot = 'gp' + i;
      if (!gp || !gp.connected) { if (locals.has(slot)) { locals.delete(slot); send({ t: 'local', slot, on: false }); } continue; }
      const b = (n) => !!(gp.buttons[n] && gp.buttons[n].pressed), prev = padPrev[i] || {};
      const a = b(0) || b(2) || b(7), start = b(9);
      if (L && L.phase === 'lobby') {
        if (b(4) && !prev.lb) browse(-1);
        if (b(5) && !prev.rb) browse(1);
        if (b(3) && !prev.y) showPanel(panel === 'how' ? 'preview' : 'how');
        if (panel === 'how') $('.how').scrollTop += (Number(b(13)) - Number(b(12))) * innerHeight * .065;
        if (a && !prev.a && !locals.has(slot)) { locals.set(slot, { id: myId + ':' + slot, name: 'Pad ' + (i + 1) }); send({ t: 'local', slot, on: true, name: 'Pad ' + (i + 1) }); SFX.play('join'); }
        if (b(1) && !prev.b && L.players.length === 1 && locals.has(slot)) act('solo', L.solo ? null : locals.get(slot).id);
        if (start && !prev.start) act('start');
      } else if (L && L.phase === 'result' && ((start && !prev.start) || (a && !prev.a))) act('again');
      padPrev[i] = { a, b: b(1), start, lb: b(4), rb: b(5), y: b(3) };
      const l = locals.get(slot);
      if (l) { const dz = (v) => (Math.abs(v) < 0.18 ? 0 : v); l.mx = dz(gp.axes[0] || 0) + (b(15) ? 1 : 0) - (b(14) ? 1 : 0); l.my = dz(gp.axes[1] || 0) + (b(13) ? 1 : 0) - (b(12) ? 1 : 0); l.a = a; l.ax = dz(gp.axes[2] || 0); l.ay = dz(gp.axes[3] || 0); }
    }
  }
  function sendInput() {
    if (!L || L.phase !== 'play') return;
    const K = input.keys, ax = (p, n) => (K.has(p) ? 1 : 0) - (K.has(n) ? 1 : 0);
    if (SCREEN) {
      pollPads();
      for (const [slot, l] of locals) {
        if (slot[0] === 'k') { const k = KB[slot]; l.mx = ax(k.r, k.l); l.my = ax(k.d, k.u); l.a = k.a.some((c) => K.has(c)); }
        const m = { t: 'in', p: l.id, mx: l.mx || 0, my: l.my || 0, a: !!l.a };
        if (input.twin()) {
          const other = KB[slot === 'kb1' ? 'kb2' : 'kb1'];
          m.ax = slot[0] === 'k' ? ax(other.r, other.l) : l.ax;
          m.ay = slot[0] === 'k' ? ax(other.d, other.u) : l.ay;
        }
        if (input.tapMode()) {
          if (m.mx || m.my || m.a) {
            const cursor = input.cursor ||= { x: W / 2, y: H / 2 };
            cursor.x = RP.clamp(cursor.x + m.mx * H / 36, 0, W);
            cursor.y = RP.clamp(cursor.y + m.my * H / 36, 0, H);
            if (m.a && !l.pressed) tapMap(cursor.x, cursor.y);
          }
          if (input.tap) Object.assign(m, { tx: input.tap.x, ty: input.tap.y, tn: input.tap.n });
        }
        l.pressed = m.a;
        send(m);
      }
    } else if (joined) {
      const m = { t: 'in', mx: input.L ? input.L.dx : ax('KeyD', 'KeyA'), my: input.L ? input.L.dy : ax('KeyS', 'KeyW'), a: input.A !== null || K.has('Space') };
      if (input.twin()) { m.ax = input.R ? input.R.dx : ax('ArrowRight', 'ArrowLeft'); m.ay = input.R ? input.R.dy : ax('ArrowDown', 'ArrowUp'); }
      if (input.tap) { m.tx = Math.round(input.tap.x * 100) / 100; m.ty = Math.round(input.tap.y * 100) / 100; m.tn = input.tap.n; }
      send({ t: 'in', mx: Math.round(m.mx * 100) / 100, my: Math.round(m.my * 100) / 100, a: m.a, tx: m.tx, ty: m.ty, tn: m.tn, ax: m.ax === undefined ? undefined : Math.round(m.ax * 100) / 100, ay: m.ay === undefined ? undefined : Math.round(m.ay * 100) / 100 });
    }
  }
  setInterval(sendInput, 33);
  if (SCREEN) setInterval(() => { if (!L || L.phase !== 'play') pollPads(); }, 100);

  function drawControls(t, vh) {
    const R = STICK(), portrait = H > W, by = portrait ? vh + (H - vh) / 2 : H - R * 1.9;
    const th = RP.THEME[L.cast.game] || { stick: '#ffffff', btn: '#ffe14d', ink: '#3a2a00' };
    const cols = input.twin() ? RP.VIEWS.orchard.KEEPER : [th.stick, th.stick];
    const stick = (s, hx, col) => {
      const x = s ? s.ox : hx, y = s ? s.oy : by;
      ctx.save(); ctx.globalAlpha = s ? 0.9 : 0.5;
      ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.fillStyle = 'rgba(12,13,15,0.4)';
      ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + (s ? s.dx : 0) * R, y + (s ? s.dy : 0) * R, R * 0.45, 0, 7); ctx.fill();
      ctx.restore();
    };
    stick(input.L, R * 1.7, cols[0]);
    if (input.twin()) stick(input.R, W - R * 1.7, cols[1]);
    else if (input.label()) {
      const x = W - R * 1.7, on = input.A !== null;
      ctx.save(); ctx.globalAlpha = on ? 1 : 0.7;
      ctx.fillStyle = th.btn; ctx.globalAlpha = on ? 1 : 0.55; ctx.beginPath(); ctx.arc(x, by, R * (on ? 0.95 : 1), 0, 7); ctx.fill();
      ctx.globalAlpha = on ? 1 : 0.9; ctx.strokeStyle = th.stick; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = th.ink; ctx.font = '800 ' + Math.round(R * 0.4) + 'px ' + th.font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(input.label().toUpperCase(), x, by, R * 1.7);
      ctx.restore();
    }
  }

  // ---------------------------------------------------------------- draw loop
  function resize() {
    DPR = Math.min(2, self.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
  }
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200));
  let lastT = performance.now() / 1000, thumbAt = 0;
  function frame() {
    requestAnimationFrame(frame);
    const t = performance.now() / 1000, dt = Math.min(0.05, t - lastT);
    lastT = t;
    if (!L) return;
    if (L.phase === 'lobby') { if (t - thumbAt > 0.033) { thumbAt = t; drawThumbs(t); const sn = $('#snd'); if (sn) sn.hidden = SFX.ready(); } return; }
    const s = sample();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (!view || !s || s.g !== L.cast.game) { ctx.fillStyle = '#121316'; ctx.fillRect(0, 0, W, H); return; }
    lastSnap = s;
    const portrait = !SCREEN && !s.replay && H > W, vh = portrait ? Math.round(H * 0.6) : H;
    if (portrait) { ctx.fillStyle = '#120d33'; ctx.fillRect(0, 0, W, H); }
    ctx.save();
    if (portrait) { ctx.beginPath(); ctx.rect(0, 0, W, vh); ctx.clip(); }
    try { view.draw(ctx, W, vh, s, me, t, dt); } catch (e) { if (!frame.err) { frame.err = true; console.error(e); } }
    ctx.restore();
    if (SCREEN && input.tapMode() && input.cursor) {
      ctx.save(); ctx.beginPath(); ctx.arc(input.cursor.x, input.cursor.y, H * .018, 0, Math.PI * 2);
      ctx.lineWidth = 6; ctx.strokeStyle = '#101333'; ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = '#ffdd55'; ctx.stroke(); ctx.restore();
    }
    if (!SCREEN && !s.replay && L.phase !== 'result' && joined && !me.out && !input.tapMode()) drawControls(t, vh);
  }

  self.__rp = { get L() { return L; }, get snap() { return lastSnap; }, me, input, send, act, join };
  resize();
  if (!SCREEN && (brought?.name || sessionStorage.getItem('rp_in') || qs.has('auto')) && myName) { joined = true; }
  connect();
  requestAnimationFrame(frame);
})();
