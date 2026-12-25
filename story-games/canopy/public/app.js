'use strict';
// CANOPY client. The TV (host) shows the film and plays all sound; phones vote and play the action moments.
// With no phones joined, the TV plays alone from the keyboard.
(() => {
  const base = location.pathname.replace(/[^/]*$/, '');
  const $ = (s, el = document) => el.querySelector(s);
  const main = $('main');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const CAST = {
    ROSA: ['Rosa', '#f2a65a'],
    TEO: ['Teo', '#6fd08c'],
    SAM: ['Sam', '#7cc6fe'],
    GRANT: ['Grant', '#e8d27a'],
    VARGAS: ['Vargas', '#e5625e'],
    BRITO: ['Brito', '#c9776b'],
    LUZ: ['Luz', '#c7a6ff'],
    ANA: ['Ana', '#f7b2c4'],
    ITAI: ['Itai', '#f7c77a'],
  };
  const ITEMS = { radio: 'Radio', flare: 'Flare gun', machete: 'Machete', medkit: 'First aid kit' };
  const ICON = {
    snow: '<svg viewBox="0 0 24 24"><path d="M12 2v20M4 7l16 10M20 7L4 17M9 3l3 3 3-3M9 21l3-3 3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>',
    radio: '<svg viewBox="0 0 24 24"><rect x="6" y="7" width="12" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M14 7l3-5M9 12h6M9 16h6" stroke="currentColor" stroke-width="1.8"/></svg>',
    flare: '<svg viewBox="0 0 24 24"><path d="M4 14h10l3-3h3v6h-3l-3-3M7 14v5h3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="20" cy="6" r="2" fill="currentColor"/></svg>',
    machete: '<svg viewBox="0 0 24 24"><path d="M3 21l5-5M8 16l12-12c1 4-2 9-8 12z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    medkit: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 7V4h6v3M12 10v7M8.5 13.5h7" stroke="currentColor" stroke-width="1.8"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    sound: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8c2 2 2 6 0 8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    crown: '<svg viewBox="0 0 24 24"><path d="M3 18h18l-2-10-5 4-2-6-2 6-5-4z" fill="currentColor"/></svg>',
  };

  // ---------- connection ----------
  const params = new URLSearchParams(location.search);
  let saved = JSON.parse(localStorage.getItem('canopy:session') || 'null');
  if (params.get('room') && saved && saved.code !== params.get('room').toUpperCase()) saved = null;
  // The hub in front of the games moves the whole party between them (hub/public/party.js). On its own, the game has no hub.
  const hub = window.GameHub;
  let brought = hub?.arrive(), locked = false;
  if (hub) hub.changed = () => (me.host ? me.token && send({ action: 'first', name: hub.first }) : st && render()); // who player one is
  if (hub) hub.left = 'calc(50vw - 68px)'; // its button: clear of the goal and the controls
  if (brought?.host && saved?.code !== brought.room) saved = null;
  const bring = () => {
    const b = brought;
    brought = null;
    if (b && (!b.host || !locked || b.key)) ws.send(JSON.stringify(b.host ? { action: 'create', key: b.key } : { action: 'join', name: b.name, code: b.room }));
  };
  let ws,
    st = null,
    me = { host: false, token: null, code: null },
    qr = null,
    joinUrl = '',
    toastTimer;
  const isTV = () => me.host;

  let retry;
  function connect() {
    clearTimeout(retry);
    if (ws && ws.readyState < 2) return;
    ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + base + 'ws');
    ws.onopen = () => {
      if (saved) ws.send(JSON.stringify({ action: 'resume', code: saved.code, token: saved.token }));
    };
    ws.onerror = () => console.warn('connection to the game failed: ' + ws.url);
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.error) toast(m.error);
      if (m.hello) locked = m.locked;
      if (m.reset) {
        if (m.out) hub?.out();
        localStorage.removeItem('canopy:session');
        saved = null;
        st = null;
        SOUND.beat();
        me = { host: false };
        bring();
        return render();
      }
      if (m.token) {
        me = { host: m.host, token: m.token, code: m.code };
        saved = { code: m.code, token: m.token };
        brought = null;
        localStorage.setItem('canopy:session', JSON.stringify(saved));
        document.body.classList.toggle('tv', m.host);
        document.body.classList.toggle('phone', !m.host);
        if (m.host && hub) ws.send(JSON.stringify({ action: 'first', name: hub.first }));
      }
      if (m.image || m.url) ((qr = m.image || qr), (joinUrl = m.url || joinUrl));
      if (m.state) {
        const prev = st;
        st = m.state;
        if (hub) (hub.here({ room: me.code, host: me.host, name: st.people[st.me]?.name }), (hub.busy = st.paused || ['lobby', 'ending', 'end'].includes(st.stage) ? 0 : 1));
        onState(prev);
        if (me.host && prev && st.stage !== 'lobby' && st.people.length > prev.people.length) toast(st.people.at(-1).name + ' joined.');
      }
      if (m.hello && !saved) (bring(), render());
      if ((m.hello && !saved) || m.token || m.reset) {
        const later = queued.filter((q) => (me.token ? q.action !== 'create' : q.action === 'create' || q.action === 'join'));
        queued = [];
        later.forEach((q) => ws.send(JSON.stringify(q)));
      }
    };
    ws.onclose = () => {
      toast('Reconnecting…');
      clearTimeout(retry);
      retry = setTimeout(connect, 1500);
    };
  }
  // A click while the connection is down is kept and sent as soon as it is back, never dropped without a word.
  let queued = [];
  const send = (o) => {
    if (ws && ws.readyState === 1) return ws.send(JSON.stringify(o));
    queued = queued.filter((q) => q.action !== o.action).concat(o).slice(-4);
    toast('Connecting to the game…');
    if (!ws || ws.readyState > 1) connect();
  };
  const audio = () => {
    try {
      SOUND.init();
    } catch (e) {
      console.warn('sound unavailable', e);
    }
  };
  function toast(text, ms = 3200) {
    const o = $('output');
    o.textContent = text;
    o.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (o.hidden = true), ms);
  }

  // ---------- state changes drive sound and picture on the TV ----------
  // started from a phone, or opened again in the middle: the browser may want one click here before there is any sound
  let asked = false;
  async function wake() {
    if (asked || !remote) return;
    asked = true;
    if (!(await remote.free())) return void (SOUND.ready || (toast('Click this screen once to turn the sound on.', 1e8), (asked = 'click')));
    audio();
    lastClip = lastStage = null;
    if (st) onState(st);
  }
  let lastClip = null,
    lastStage = null,
    endingPlayed = null;
  function onState(prev) {
    document.body.dataset.stage = st.stage;
    if (isTV()) {
      const s = st;
      if (s.muted !== SOUND.muted) SOUND.mute(s.muted);
      if (!SOUND.ready && s.stage !== 'lobby') wake();
      if (s.amb) (SOUND.ambience(s.amb), ART.weatherFor(s.amb));
      if (s.shot) ART.show(s.shot, { cut: s.stage === 'action', alt: s.alt });
      updateFeedbackContext();
      if (s.stage === 'scene') {
        if (s.line.clip !== lastClip) {
          lastClip = s.line.clip;
          SOUND.say(base, s.paused ? null : s.line.clip);
          if (s.line.sfx) (SOUND.sfx(s.line.sfx), ART.hit(s.line.sfx));
          if (s.next) SOUND.preload(base, s.next);
        }
        SOUND.music(s.hud && s.hud.danger >= 3 ? 'tense' : 'calm');
      } else lastClip = null;
      if (s.stage !== lastStage) {
        if (['choose', 'override'].includes(s.stage)) (SOUND.music('choose'), SOUND.sting('pick'));
        if (s.stage === 'action') (SOUND.music('tense'), SOUND.sting('action'), ART.hit('struggle'));
        if (s.stage === 'actionDone') SOUND.sting(s.ok ? 'ok' : 'fail');
        if (s.stage === 'title') (SOUND.sting('title'), SOUND.stopVoice());
        if (s.stage === 'ending') SOUND.music('end');
        else endingPlayed = null;
        if (s.stage === 'lobby') (SOUND.ambience('village_dawn'), SOUND.music(null), ART.show('cover'));
      }
      if (s.stage === 'override' && prev?.stage === 'override' && prev.by !== s.by) SOUND.sting('pick');
      SOUND.beat(['choose', 'override'].includes(s.stage) && !s.paused && s);
      if (s.paused) SOUND.stopVoice();
      speakFor(s);
    }
    // a page about somebody is written once; people coming and going does not write it again
    if ((isTV() || prev?.lead === st.lead) && prev?.muted === st.muted && st.stage === 'ending' && st.album?.page && prev?.stage === 'ending' && prev.seq === st.seq && !prev.album?.card === !st.album.card) return;
    if (st.stage !== lastStage || st.stage === 'lobby' || st.stage === 'ending' || !prev || prev.seq !== st.seq) render();
    else if (st.stage !== 'action' && (prev.paused !== st.paused || prev.muted !== st.muted || (!isTV() && prev.lead !== st.lead))) render();
    else if (['choose', 'override'].includes(st.stage)) (render(), main.classList.add('same')); // somebody answered: only the marks change
    lastStage = st.stage;
  }

  // ---------- who everybody was: the pages after the ending ----------
  let sheet = null,
    quoted = null;
  // player one's phone runs the story, like the big screen
  let remote = null,
    REMOTE = null;
  let late = null;
  let marks = null; // the line on the bar
  import('./marks.js').then((m) => (marks = m));
  import('./late.js').then((m) => ((late = m), st && st.stage !== 'action' && render()));
  const entry = (s) => ({ img: qr ? `<img src="${qr}" alt="QR code to join">` : '', url: joinUrl, code: s.people.length < s.cap && me.code });
  const missed = (s) => late?.missed(s.missed) || '';
  import('./remote.js').then((m) => ((remote = m), (REMOTE = m.remote({ go: 'big', link: 'quiet', act: 'act' })), st && (isTV() ? !SOUND.ready && st.stage !== 'lobby' && wake() : render())));
  const boss = () => !!REMOTE && !me.host && st.lead === st.me;
  const first = () => st.people[st.lead]?.name || '';
  import('./who.js').then((m) => ((sheet = m), st?.stage === 'ending' && render()));
  const LAMPS = ['#f2b25a', '#7cc6fe', '#e5625e', '#7fd28f', '#c7a6ff', '#f7e08a', '#f7b2c4', '#6fd6d0', '#e8935a', '#a9c46c', '#9aa7ff', '#d9d3c4'];
  const WHO = {
    t: { was: 'Field report', moment: 'The choice that gave you away', like: 'Most like', room: 'The expedition' },
    pic: (who) => `${base}refs/${who}_face.webp`,
    color: (seat) => LAMPS[Math.max(0, seat) % LAMPS.length],
  };
  function pages(s) {
    const a = s.album;
    if (!sheet) return '';
    return `<section class="after">${a.card ? sheet.page(a.card, WHO) : sheet.room(a.all, WHO)}<div class="foot"><button class="quiet" data-turn="-1">Back</button>${
      a.page === a.last ? '<button class="big" data-act="start">Play again</button><button class="quiet" data-act="lobby">Lobby</button>' : `<button class="big" data-turn="1">${a.page < a.count ? 'Next' : 'Everybody together'}</button>`
    }${a.last > 1 ? `<span class="hint">${a.page} of ${a.last}</span>` : ''}</div></section>`;
  }
  // the character you are most like says so
  function speakFor(s) {
    const clip = (s.stage === 'ending' && s.album?.card?.like?.clip) || null;
    if (clip === quoted) return;
    quoted = clip;
    if (s.stage === 'ending') SOUND.stopVoice();
    if (clip) setTimeout(() => quoted === clip && SOUND.say(base, clip), 1500);
  }

  // ---------- rendering ----------
  let actionRun = null,
    drawn = '',
    since = 0; // when this screen came up
  function render() {
    if (actionRun && (!st || st.stage !== 'action')) (actionRun.stop(), (actionRun = null));
    if (!me.token) return renderWelcome();
    if (!st) return;
    const view = isTV() ? TV[st.stage] : PHONE[st.stage];
    if (drawn !== st.stage + st.seq) ((drawn = st.stage + st.seq), (since = performance.now()));
    main.className = (isTV() ? 'tv-' : 'ph-') + st.stage + (st.paused ? ' paused' : '');
    main.innerHTML = (!isTV() && REMOTE ? REMOTE.bar(st, boss()) : '') + (!isTV() && REMOTE && st.paused ? REMOTE.paused(boss() && 'Back to the lobby') : view ? view(st) : '') + (isTV() && st.stage !== 'lobby' ? chrome(st) : '') + (st.paused && isTV() ? pausedPanel() : '');
    if (st.stage === 'action' && (isTV() ? st.mine : st.mine && !st.done)) startAction();
    if (st.stage === 'ending') afterEnding();
    bind();
  }

  function renderWelcome() {
    document.body.classList.remove('tv', 'phone');
    const code = (params.get('room') || '').toUpperCase();
    main.className = 'welcome';
    main.innerHTML = `
      <section class="poster">
        <h1 class="logo">CANOPY</h1>
        <p class="tag">Seventy-two hours. One vaccine. Sixty kilometres of jungle.</p>
        <p class="sub">An interactive thriller for one screen and up to 12 phones · about 30 minutes · 30 endings</p>
        ${
          code
            ? ''
            : `<button class="big" data-act="create">Play on this screen</button>
               <p class="hint">Friends join on their phones once the room is open.</p>`
        }
        <form class="join" data-act="join">
          <h2>${code ? 'Join the story' : 'Or join on a phone'}</h2>
          <input name="code" maxlength="5" placeholder="Room code" value="${esc(code)}" autocomplete="off" autocapitalize="characters" ${code ? 'hidden' : ''}>
          <input name="name" maxlength="12" placeholder="Your name" autocomplete="nickname" required>
          <button>Join</button>
        </form>
      </section>`;
    bind();
  }

  // ---------- TV ----------
  const hours = (h) => (h <= 0 ? 'spoiled' : h + 'h');
  function hud(s) {
    const h = s.hud;
    if (!h) return '';
    const bond = (who) => {
      const n = h.bond[who.toLowerCase()];
      return `<li style="--c:${CAST[who][1]}" class="b${Math.max(-3, Math.min(3, n))}" title="${CAST[who][0]}"><b>${CAST[who][0][0]}</b><i>${n > 0 ? '+' + n : n}</i></li>`;
    };
    const dangerWord = ['far away', 'searching', 'close', 'very close', 'on your trail', 'right behind you'][Math.max(0, Math.min(5, h.danger))];
    return `<aside class="hud">
      <div class="box ${h.hours <= 8 ? 'low' : ''}">${ICON.snow}<b>${hours(h.hours)}</b><small>cold box</small></div>
      <div class="danger d${Math.min(5, Math.max(0, h.danger))}">${ICON.eye}<b>Vargas</b><small>${dangerWord}</small></div>
      <ul class="bonds">${['SAM', 'TEO', 'GRANT'].map(bond).join('')}</ul>
      ${h.items.length ? `<ul class="items">${h.items.map((i) => `<li title="${ITEMS[i]}">${ICON[i] || ''}</li>`).join('')}</ul>` : ''}
    </aside>`;
  }
  function chrome(s) {
    const goal = s.hud && s.hud.goal && !['title', 'ending'].includes(s.stage) ? `<p class="goal">${esc(s.chapters[s.hud.ch])} · ${esc(s.hud.goal)}</p>` : '';
    return `${goal}${s.stage !== 'title' && s.stage !== 'ending' ? hud(s) : ''}
      <nav class="tools">
        <button data-act="pause" title="Pause (P)">${ICON.pause}</button>
        <button data-act="mute" title="Sound (M)" class="${SOUND.muted ? 'off' : ''}">${ICON.sound}</button>
        <button data-act="full" title="Full screen (F)">${ICON.full}</button>
      </nav>
      ${late && !s.solo && ['title', 'choose'].includes(s.stage) ? late.way(entry(s)) : ''}
      ${s.people.length >= s.cap ? '' : `<p class="room">Join: <b>${esc(me.code)}</b></p>`}`;
  }
  function pausedPanel() {
    return `<div class="pause"><h2>Paused</h2><button data-act="pause">Resume</button><button data-act="lobby" class="quiet">Back to the lobby</button>${late?.still(entry(st)) || ''}</div>`;
  }
  const speaker = (l) => `<b class="who" style="color:${CAST[l.who][1]}">${CAST[l.who][0]}${l.radio ? ' <i>(radio)</i>' : ''}</b>`;
  const timer = (s) => (s.left && s.limit ? `<div class="timer" style="--t:${s.left}ms;--w:${(100 * s.left) / s.limit}%"></div>` : '');
  const voters = (s, i) =>
    s.people
      .map((p, seat) => [p, seat])
      .filter(([, seat]) => s.votes.some((v) => v.seat === seat && v.o === i))
      .map(([p, seat]) => `<span class="${seat === s.captain ? 'cap' : ''}">${esc(p.name)}</span>`)
      .join('');

  const answers = (s) => s.options.map((o, i) => `<li class="${s.mine === i ? 'mine' : ''}" data-vote="${i}"><kbd>${i + 1}</kbd><span>${esc(o)}</span><em>${voters(s, i)}</em></li>`).join('');
  // with one left, anybody can lock their own answer in for everybody
  const spare = (s) => (s.people[s.me].overrides === 1 ? 'This is your last one.' : `You have ${s.people[s.me].overrides}.`);
  const force = (s) => (s.can ? `<button class="force" ${s.mine < 0 ? 'disabled' : `data-force="${s.mine}"`}>Override the vote<small>${s.mine < 0 ? 'Pick an answer first.' : `Locks in your answer. ${spare(s)}`}</small></button>` : '');

  const settings = (s) => `<div class="settings">
            <label>Time to choose
              ${['20s', '30s', 'Wait for all'].map((t, i) => `<button data-set="timer" data-v="${i}" class="${s.settings.timer === i ? 'on' : ''}">${t}</button>`).join('')}</label>
            <label>Speech pace
              ${['Slower', 'Normal', 'Faster'].map((t, i) => `<button data-set="pace" data-v="${i}" class="${s.settings.pace === i ? 'on' : ''}">${t}</button>`).join('')}</label>
            <label>Overrides each
              ${['None', '1', '2', '3'].map((t, i) => `<button data-set="overrides" data-v="${i}" class="${s.settings.overrides === i ? 'on' : ''}">${t}</button>`).join('')}</label>
          </div>`;
  const TV = {
    lobby: (s) => `
      <section class="lobby">
        <div class="left">
          <h1 class="logo">CANOPY</h1>
          <p class="tag">Seventy-two hours. One vaccine. Sixty kilometres of jungle.</p>
          <ol class="how">
            <li>Every choice changes the ending. There are 30.</li>
            <li>Watch the cold box. When it runs out, the vaccine is useless.</li>
            <li>Some moments need quick hands. They will not warn you.</li>
          </ol>
          ${settings(s)}
          <button class="big" data-act="start">${s.people.length ? 'Start the story' : 'Play on this screen'}</button>
          ${first() ? `<p class="hint">Or ${esc(first())} starts it, on their phone.</p>` : ''}
          <p class="hint">${s.people.length ? 'Ties go to the captain, a role that changes every chapter.' : 'No phones? Play with the keyboard: Space to continue, 1–4 to choose.'}</p>
        </div>
        <div class="right">
          ${qr ? `<img class="qr" src="${qr}" alt="Join code">` : ''}
          <p class="code">Room <b>${esc(me.code)}</b></p>
          <p class="url">${esc(joinUrl)}</p>
          <ul class="players">${s.people.map((p, i) => `<li class="${p.online ? '' : 'away'}">${esc(p.name)} <button data-act="remove" data-seat="${i}" title="Remove">×</button></li>`).join('') || '<li class="empty">Up to 12 phones can join</li>'}</ul>
        </div>
      </section>`,
    title: (s) => `
      <section class="title">
        <p class="num">Chapter ${s.ch + 1}</p>
        <h1>${esc(s.title)}</h1>
        <p class="when">${esc(s.when)} · ${esc(s.where)}</p>
        <p class="goal-big">${esc(s.goal)}</p>
        ${s.hud ? `<p class="coldclock">${ICON.snow} ${hours(s.hud.hours)} left on the cold box</p>` : ''}
      </section>`,
    scene: (s) => `
      <section class="subs ${s.line.thought ? 'thought' : ''} ${s.line.radio ? 'radio' : ''}" data-k="${s.line.clip}">
        ${speaker(s.line)}<p>${esc(s.line.text)}</p>
      </section>
      ${s.solo ? '<p class="press">Space</p>' : s.skips ? `<p class="press">${s.skips} want to skip</p>` : ''}`,
    choose: (s) =>
      s.map
        ? mapChoice(s)
        : `
      <section class="choose ${s.search ? 'search' : ''}">
        <h2>${esc(s.ask)}${s.search ? ` <small>${s.search.left} of ${s.search.total} left</small>` : ''}</h2>
        <ol class="options n${s.options.length}">
          ${answers(s)}
        </ol>
        ${timer(s)}
        <p class="votes">${s.solo ? 'Press 1–' + s.options.length : `${s.voted} of ${s.of} voted${s.limit ? '' : ' · the story waits for everyone'}`}</p>
      </section>`,
    // somebody forced an answer, and for a moment the others may do the same
    override: (s) => `
      <section class="result">
        <p class="ask">${esc(s.ask)}</p>
        <h2>${esc(s.options[s.picked])}</h2>
        <p class="note"><b>${esc(s.forced)}</b> Does anybody override that?</p>
        <ul class="deltas">${s.able.map((i) => `<li>${esc(s.people[i].name)}</li>`).join('')}</ul>
        ${timer(s)}
      </section>`,
    result: (s) => `
      <section class="result ${s.search ? 'search' : ''}">
        <p class="ask">${esc(s.ask)}</p>
        <h2>${esc(s.options[s.picked])}</h2>
        ${s.forced ? `<p class="small">${esc(s.forced)}</p>` : ''}
        ${s.silent && !s.search ? '<p class="small">Nobody chose, so the story chose.</p>' : ''}
        ${s.tie ? '<p class="small">A tie. The captain decided.</p>' : ''}
        ${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}
        ${deltas(s.delta)}
      </section>`,
    action: (s) => `<section class="action k-${s.kind}"><div id="pad"></div></section>`,
    actionDone: (s) => `
      <section class="result done ${s.ok ? 'ok' : 'bad'}">
        <h2>${s.ok ? 'Made it' : 'Too slow'}</h2>
        ${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}
        ${deltas(s.delta)}
      </section>`,
    ending: (s) => endingView(s, true),
  };
  function deltas(list) {
    if (!list || !list.length) return '';
    const word = (d) => {
      if (d.k === 'hours') return `${d.n > 0 ? '+' : '−'}${Math.abs(d.n)}h cold box`;
      if (d.k === 'danger') return d.n > 0 ? 'Vargas is closer' : 'Vargas falls back';
      if (d.k === 'bond') return `${CAST[d.who.toUpperCase()][0]} ${d.n > 0 ? 'trusts you more' : 'trusts you less'}`;
      if (d.k === 'item') return `${d.n > 0 ? '+' : '−'} ${ITEMS[d.it] || d.it}`;
      return '';
    };
    const good = (d) => (d.k === 'danger' ? d.n < 0 : d.n > 0);
    return `<ul class="deltas">${list.map((d) => `<li class="${good(d) ? 'up' : 'down'}">${esc(word(d))}</li>`).join('')}</ul>`;
  }
  function mapChoice(s) {
    // The three routes from the crash to the river, drawn on Teo's dirt map.
    const routes = [
      ['creek', 'M120 300 C 260 340, 330 250, 470 290 S 690 330, 860 260', '#6fb7d6'],
      ['ridge', 'M120 300 L 250 210 L 330 140 L 430 120 L 540 150 L 650 110 L 760 170 L 860 260', '#9fd07f'],
      ['road', 'M120 300 L 380 370 L 640 390 L 860 260', '#e08a4f'],
    ];
    return `<section class="choose map">
      <h2>${esc(s.ask)}</h2>
      <svg viewBox="0 0 980 470" class="routes">
        <defs><filter id="rough"><feTurbulence baseFrequency="0.03" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter></defs>
        <path d="M900 20 C 870 120, 920 220, 880 300 S 900 420, 870 470" stroke="#7a6a4a" stroke-width="26" fill="none" opacity=".7"/>
        <text x="905" y="60" class="lbl">Serpa</text>
        <text x="870" y="455" class="lbl">to Itai ↓</text>
        <g filter="url(#rough)">
          ${routes
            .map(
              ([, d, c], i) =>
                `<path d="${d}" stroke="${c}" stroke-width="${s.mine === i ? 12 : 7}" fill="none" stroke-dasharray="${i === 1 ? '2 14' : i === 2 ? '' : '18 10'}" stroke-linecap="round" opacity="${s.mine >= 0 && s.mine !== i ? 0.45 : 1}"/>`,
            )
            .join('')}
        </g>
        <circle cx="120" cy="300" r="14" fill="#e5625e"/><text x="70" y="345" class="lbl">The wreck</text>
        <text x="420" y="282" class="opt" fill="#6fb7d6">1 Creek</text>
        <text x="420" y="100" class="opt" fill="#9fd07f">2 Ridge</text>
        <text x="500" y="425" class="opt" fill="#e08a4f">3 Road</text>
        <text x="560" y="240" class="lbl">Vargas's mine</text>
        <circle cx="610" cy="250" r="22" fill="#7a4a24" opacity=".8"/>
      </svg>
      <ol class="options n3">${answers(s)}</ol>
      ${timer(s)}
    </section>`;
  }

  // ---------- endings ----------
  const ENDINGS_KEY = 'canopy:endings';
  function found() {
    try {
      return JSON.parse(localStorage.getItem(ENDINGS_KEY) || '[]');
    } catch {
      return [];
    }
  }
  const all = (s) => sheet?.did([['Because you…', s.because]], 'quiet', isTV() ? '<h3>Endings</h3><div class="grid" id="grid"></div>' : '') || '';
  function endingView(s, tv) {
    if (tv && s.album?.page) return pages(s);
    if (!tv && s.album?.card && sheet) return `<section class="after">${sheet.page(s.album.card, WHO)}</section>`;
    if (!tv)
      return `<section class="ph-end"><p class="kicker">Ending</p><h1>${esc(s.title)}</h1><p>${esc(s.outcome)}. ${esc(s.tierText)}.</p>
        <p class="hint">Look at the big screen. There is a report on everybody, and yours is in it.</p></section>`;
    const got = new Set(found());
    got.add(s.id);
    return `
      <section class="ending" tabindex="0">
        <p class="kicker">${got.size} of ${s.endingCount} endings found</p>
        <h1>${esc(s.title)}</h1>
        <p class="verdict">${esc(s.outcome)} · ${esc(s.tierText)}</p>
        <div class="epilogue"></div>
        <ul class="fates">${s.fates.filter(([who]) => who !== 'ITAI').map(([who, t]) => `<li><b style="color:${CAST[who][1]}">${CAST[who][0]}</b><span>${esc(t)}</span></li>`).join('')}</ul>
        <p class="again"><button class="big" data-turn="1">Who were you in all this?</button> <button class="quiet" data-act="start">Play again</button> <button class="quiet" data-act="lobby">Lobby</button> ${all(s)}</p>
      </section>`;
  }
  let ENDINGS = null;
  async function afterEnding() {
    const s = st;
    if (!isTV() || s.album?.page) return;
    const got = new Set(found());
    got.add(s.id);
    localStorage.setItem(ENDINGS_KEY, JSON.stringify([...got]));
    ENDINGS ||= await fetch(base + 'endings.json').then((r) => r.json()).catch(() => []);
    const grid = $('#grid');
    if (grid)
      grid.innerHTML = ENDINGS.map((e) => `<span class="${e.id === s.id ? 'now' : got.has(e.id) ? 'got' : ''}" title="${got.has(e.id) ? esc(e.title) : '?'}">${got.has(e.id) ? esc(e.title) : '?'}</span>`).join('');
    if (endingPlayed === s.id) {
      // back from the reports: the last words stay up
      const l = s.lines.at(-1);
      if (l) $('.epilogue').innerHTML = `${speaker(l)}<p>${esc(l.text)}</p>`;
      return;
    }
    endingPlayed = s.id;
    ART.show(s.lines[0]?.shot || s.shot, { alt: s.shot });
    const box = $('.epilogue');
    // the epilogue is spoken, a line at a time
    for (const l of s.lines) {
      if (st !== s && (st.stage !== 'ending' || st.album?.page)) return;
      const el = $('.epilogue');
      if (el) el.innerHTML = `${speaker(l)}<p>${esc(l.text)}</p>`;
      if (l.shot) ART.show(l.shot, { alt: l.alt });
      SOUND.say(base, l.clip);
      await new Promise((r) => setTimeout(r, 1200 + 62 * l.text.length));
    }
    const el = $('.epilogue');
    if (el) el.classList.add('done');
    void box;
  }

  // ---------- phones ----------
  const PHONE = {
    lobby: (s) => boss() ? `<section class="desk ph-wait"><h2>You are player one.</h2><p>Start when everybody is in.</p>
      <button class="big" data-act="start">Start the story</button>
      ${s.people.length > 1 ? `<div class="guests">${s.people.map((p, i) => (i === s.me ? '' : `<button class="out" data-act="remove" data-seat="${i}" aria-label="Remove ${esc(p.name)}">${esc(p.name)}<b>×</b></button>`)).join('')}</div>` : ''}
      ${settings(s)}<button class="quiet" data-act="leave">Leave</button></section>` : `<section class="ph-wait"><h1 class="logo small">CANOPY</h1><p>You're in, <b>${esc(s.people[s.me]?.name)}</b>.</p><p class="hint">Watch the big screen. ${esc(first()) || 'The host'} starts the story.${s.settings.overrides ? ` You can override the vote ${['', 'once', 'twice', 'three times'][s.settings.overrides]} in this story.` : ''}</p><button class="quiet" data-act="leave">Leave</button></section>`,
    title: (s) => `<section class="ph-wait"><p class="kicker">Chapter ${s.ch + 1}</p><h1>${esc(s.title)}</h1><p>${esc(s.goal)}</p>${missed(s)}</section>`,
    scene: (s) => `<section class="ph-scene">${speaker(s.line)}<p>${esc(s.line.text)}</p>
      ${boss() ? '' : `<button class="quiet" data-act="skip" ${s.skipped ? 'disabled' : ''}>${s.skipped ? 'Waiting for the others…' : 'Skip line'}</button>`}${missed(s)}${late && s.people.length < s.cap ? late.bring(me.code) : ''}</section>`,
    choose: (s) => `<section class="ph-choose">
      ${s.captain === s.me ? `<p class="captain">${ICON.crown} You are the captain. Ties go your way.</p>` : ''}
      <h2>${esc(s.ask)}</h2>
      <ol>${s.options.map((o, i) => `<li><button data-vote="${i}" class="${s.mine === i ? 'mine' : ''}">${esc(o)}</button></li>`).join('')}</ol>
      ${timer(s)}
      ${force(s)}
      ${missed(s)}
    </section>`,
    override: (s) => {
      const picked = esc(s.options[s.picked]), wait = (p) => `<section class="ph-wait"><h2>${picked}</h2><p>${p}</p></section>`;
      if (s.by === s.me) return wait('You overrode it. Somebody can still override you.');
      if (!s.can) return wait(esc(s.forced));
      return `<section class="ph-choose"><h2>${esc(s.forced)}</h2><p>${picked}</p><ol><li><button class="mine" data-act="fine">Let it stand</button></li></ol>
        <p>Or override it. ${spare(s)}</p><ol>${s.options.map((o, i) => (i === s.picked ? '' : `<li><button data-force="${i}">${esc(o)}</button></li>`)).join('')}</ol>${timer(s)}</section>`;
    },
    result: (s) => `<section class="ph-wait"><p class="kicker">${esc(s.ask)}</p><h2>${esc(s.options[s.picked])}</h2>${s.forced ? `<p><b>${esc(s.forced)}</b></p>` : ''}${s.note ? `<p>${esc(s.note)}</p>` : ''}</section>`,
    action: (s) => (s.mine && !s.done ? `<section class="action k-${s.kind}"><div id="pad"></div></section>` : `<section class="ph-wait"><h2>${s.done ? 'Done!' : 'Hold on…'}</h2>${s.mine ? '' : '<p>You came in just now. Next time you do this too.</p>'}</section>`),
    actionDone: (s) => `<section class="ph-wait ${s.ok ? 'ok' : 'bad'}"><h2>${s.ok ? 'Made it' : 'Too slow'}</h2><p>${esc(s.note || '')}</p></section>`,
    ending: (s) => endingView(s, false) + (boss() ? REMOTE.leaf(s.album, { first: 'Who were you in all this?', again: 'Play again', lobby: 'Lobby' }) : '') + (s.album?.card ? '' : all(s)),
  };

  // ---------- action moments ----------
  function startAction() {
    const pad = $('#pad');
    if (!pad || (actionRun && actionRun.seq === st.seq)) return;
    if (actionRun) actionRun.stop();
    actionRun = runAction(pad, st, (score) => send({ action: 'act', score, seq: st.seq }));
    actionRun.seq = st.seq;
  }
  function runAction(pad, s, done) {
    const kind = s.kind,
      ms = s.ms;
    const t0 = performance.now();
    let score = kind === 'still' ? 1 : 0,
      sent = false,
      raf,
      count = 0,
      held = 0,
      holding = false,
      lastT = t0,
      touches = 0;
    let seed = s.seed || 1;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const arrows = ['←', '→', '↑', '↓'];
    const seq = kind === 'swipe' ? Array.from({ length: 5 }, () => Math.floor(rnd() * 4)) : [];
    let step = 0,
      wrong = 0;
    const words = { mash: isTV() ? 'Tap the <kbd>space bar</kbd> fast!' : 'Tap fast!', hold: isTV() ? 'Hold the <kbd>space bar</kbd> down!' : 'Hold your finger down!', tap: 'Tap once, when the rings meet!', swipe: isTV() ? 'Press the arrows in order!' : 'Swipe the arrows in order!', still: 'Do not touch anything!' };
    pad.innerHTML = `<h1 class="label">${esc(s.label)}</h1>${marks ? marks.todo(words[kind], ms) : `<p class="how">${words[kind]}</p>`}
      <div class="stage-pad">${kind === 'tap' ? '<i class="ring target"></i><i class="ring move"></i>' : ''}${kind === 'swipe' ? `<ol class="arrows">${seq.map((a) => `<li>${arrows[a]}</li>`).join('')}</ol>` : ''}<button class="hit" aria-label="${esc(s.label)}"></button></div>
      <div class="meter" ${marks?.mark(s.need) || ''}><b></b>${marks?.goal || ''}</div>${marks?.stakes(s.stakes) || ''}<div class="clock"><b></b></div>`;
    const meter = $('.meter', pad),
      clock = $('.clock b', pad),
      hit = $('.hit', pad),
      move = $('.ring.move', pad);
    // Keeping still fills the bar with the seconds you last, until you touch something.
    const calm = () => (score < s.need ? 0.999 : (sent ? 1 : Math.min(0.999, (performance.now() - t0) / ms))) * s.need;
    const show = () => (meter.dataset.need ? marks.fill(meter, kind === 'still' ? calm() : score, kind === 'still' && score < s.need) : (meter.firstElementChild.style.width = Math.min(100, score * 100) + '%'));
    const target = kind === 'mash' ? Math.max(8, Math.round((ms / 1000) * 6.5)) : 1;
    const finish = () => {
      if (sent) return;
      sent = true;
      cancelAnimationFrame(raf);
      show(); // a single tap only has a score now
      done(Math.max(0, Math.min(1, score)));
      pad.classList.add('sent');
    };
    const press = (down) => {
      if (sent) return;
      const t = performance.now() - t0;
      if (kind === 'mash' && down) {
        count++;
        score = count / target;
        hit.classList.remove('pop');
        void hit.offsetWidth;
        hit.classList.add('pop');
        if (navigator.vibrate) navigator.vibrate(12);
        if (score >= 1) finish();
      } else if (kind === 'hold') holding = down;
      else if (kind === 'tap' && down) {
        const aim = ms * 0.72;
        score = Math.max(0, 1 - Math.abs(t - aim) / 520);
        finish();
      } else if (kind === 'still' && down) {
        touches++;
        score = Math.max(0, 1 - touches * 0.45);
        pad.classList.remove('flinch');
        void pad.offsetWidth;
        pad.classList.add('flinch');
      }
    };
    const dir = (d) => {
      if (kind !== 'swipe' || sent) return;
      const lis = pad.querySelectorAll('.arrows li');
      if (d === seq[step]) {
        lis[step].classList.add('ok');
        step++;
      } else {
        wrong++;
        lis[step]?.classList.add('no');
        setTimeout(() => lis[step]?.classList.remove('no'), 200);
      }
      score = Math.max(0, step / seq.length - wrong * 0.08);
      if (step >= seq.length) finish();
    };
    // touch and mouse
    let sx = 0,
      sy = 0;
    const down = (e) => {
      e.preventDefault();
      sx = e.clientX;
      sy = e.clientY;
      press(true);
    };
    const up = (e) => {
      press(false);
      if (kind === 'swipe') {
        const dx = e.clientX - sx,
          dy = e.clientY - sy;
        if (Math.max(Math.abs(dx), Math.abs(dy)) > 30) dir(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 1) : dy < 0 ? 2 : 3);
      }
    };
    pad.addEventListener('pointerdown', down);
    pad.addEventListener('pointerup', up);
    pad.addEventListener('pointercancel', () => press(false));
    const key = (e) => {
      if (e.repeat && kind !== 'hold') return;
      const k = e.key;
      if (k === ' ' || k === 'Enter') (e.preventDefault(), press(e.type === 'keydown'));
      else if (e.type === 'keydown' && k.startsWith('Arrow')) (e.preventDefault(), dir({ ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3 }[k]));
      else if (kind === 'still' && e.type === 'keydown') press(true);
    };
    addEventListener('keydown', key);
    addEventListener('keyup', key);
    const tick = () => {
      const now = performance.now(),
        t = now - t0;
      if (kind === 'hold') {
        if (holding) held += now - lastT;
        score = held / (ms * 0.85);
        pad.classList.toggle('holding', holding);
      }
      if (kind === 'tap' && move) move.style.transform = `scale(${Math.max(0.2, 3 - (2.6 * t) / (ms * 0.72))})`;
      lastT = now;
      show();
      clock.style.width = Math.max(0, 100 - (100 * t) / ms) + '%';
      if (t >= ms || (s.solo && ['mash', 'hold', 'swipe'].includes(kind) && score >= s.need)) return finish(); // full: with friends the rest may still need you
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return {
      stop() {
        cancelAnimationFrame(raf);
        removeEventListener('keydown', key);
        removeEventListener('keyup', key);
      },
    };
  }

  // ---------- input ----------
  function bind() {
    main.querySelectorAll('[data-act]').forEach((el) => {
      const act = el.dataset.act;
      if (el.tagName === 'FORM')
        el.onsubmit = (e) => {
          e.preventDefault();
          const f = new FormData(el);
          send({ action: 'join', code: String(f.get('code') || '').toUpperCase(), name: f.get('name') });
        };
      else el.onclick = () => command(act, el);
    });
    main.querySelectorAll('[data-turn]').forEach((el) => (el.onclick = () => turn(Number(el.dataset.turn))));
    main.querySelectorAll('[data-vote]').forEach((el) => (el.onclick = () => vote(Number(el.dataset.vote))));
    main.querySelectorAll('[data-force]').forEach((el) => (el.onclick = () => {
      // a thumb still on its way to an answer does not count as an override
      if (st.stage === 'choose' || performance.now() - since > 700) send({ action: 'force', o: Number(el.dataset.force), seq: st.seq });
    }));
    main.querySelectorAll('[data-set]').forEach((el) => (el.onclick = () => send({ action: 'settings', settings: { [el.dataset.set]: Number(el.dataset.v) } })));
  }
  function vote(o) {
    if (!st || st.stage !== 'choose' || !st.voting) return;
    send({ action: 'vote', o, seq: st.seq });
  }
  const turn = (d) => (isTV() && audio(), send({ action: 'turn', d, seq: st.seq }));
  if (hub) hub.leaving = () => me.host && st && !st.paused && send({ action: 'pause' }); // the story waits, in case they come back
  function command(act, el) {
    if (isTV() || act === 'create') audio();
    if (act === 'create') {
      saved = null;
      localStorage.removeItem('canopy:session');
      return send({ action: 'create' });
    }
    if (act === 'start') return send({ action: 'start' });
    if (act === 'pause') return send({ action: 'pause', on: !st.paused });
    if (act === 'lobby') return send({ action: 'lobby' });
    if (act === 'skip') return send({ action: 'skip', seq: st.seq });
    if (act === 'fine') return send({ action: 'fine', seq: st.seq });
    if (act === 'leave') return send({ action: 'leave' });
    if (act === 'next') return send({ action: 'next', seq: st.seq });
    if (act === 'games') return hub?.games();
    if (act === 'remove') return (isTV() || confirm(`Remove ${st.people[el.dataset.seat]?.name}?`)) && send({ action: 'remove', seat: Number(el.dataset.seat) });
    if (act === 'mute') return send({ action: 'mute' });
    if (act === 'full') return document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
  }
  addEventListener('keydown', (e) => {
    if (!isTV() || !st || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.closest?.('#fb-root')) return;
    audio();
    if (st.stage === 'action') return;
    const k = e.key.toLowerCase();
    if (k === 'p' || k === 'escape') return send({ action: 'pause' });
    if (k === 'm') return command('mute');
    if (k === 'f') return command('full');
    if (st.stage === 'ending') {
      const box = $('.ending');
      if (k === 'arrowdown' || k === 'pagedown') return box && box.scrollBy({ top: 300, behavior: 'smooth' });
      if (k === 'arrowup' || k === 'pageup') return box && box.scrollBy({ top: -300, behavior: 'smooth' });
      if (k === 'arrowleft' || k === 'arrowright') return turn(k === 'arrowleft' ? -1 : 1);
      if (k === ' ' || k === 'enter') {
        if (e.target.tagName === 'BUTTON') return;
        e.preventDefault();
        return turn(1);
      }
      return;
    }
    if (st.stage === 'lobby' && k === 'enter') return send({ action: 'start' });
    if (st.stage === 'choose' && /^[1-9]$/.test(k)) return vote(Number(k) - 1);
    if (k === ' ' || k === 'enter') {
      e.preventDefault();
      send({ action: 'next', seq: st.seq });
    }
  });
  // the first touch anywhere unlocks audio
  addEventListener('pointerdown', () => {
    if (!isTV()) return;
    audio();
    if (asked === 'click') ((asked = true), ($('output').hidden = true));
  });

  // ---------- context-linked in-game feedback chat box ----------
  const fbRoot = $('#fb-root');
  let fbOpen = false,
    fbAutoPaused = false,
    fbTag = 'Art',
    fbT3Ready = false,
    fbItems = [];

  function currentContext() {
    const s = st;
    const art = ART.current ? ART.current() : {};
    if (!s) return { stage: 'landing', shot: art.shotId || 'cover', renderedImg: art.imgId || 'cover', renderMode: art.mode || 'direct' };
    const h = s.hud;
    const hudStr = h ? `${h.hours}h cold box | Vargas:${h.danger} | S=${h.bond.sam} T=${h.bond.teo} G=${h.bond.grant}` : '';
    return {
      node: s.node || null,
      stage: s.stage,
      ch: h ? h.ch + 1 : null,
      lineIndex: s.stage === 'scene' ? `${s.i + 1}/${s.count}` : null,
      who: s.line?.who || null,
      emotion: s.line?.emotion || null,
      lineText: s.line?.text || null,
      clip: s.line?.clip || null,
      ask: s.ask || null,
      shot: s.shot || art.shotId || null,
      renderedImg: art.imgId || null,
      renderMode: art.mode || null,
      hud: hudStr || null,
    };
  }

  function ctxLabel(ctx) {
    const parts = [];
    if (ctx.node) parts.push(ctx.node);
    else if (ctx.stage) parts.push(ctx.stage);
    if (ctx.lineIndex) parts.push('Line ' + ctx.lineIndex);
    if (ctx.who) parts.push(ctx.who + (ctx.emotion ? ` (${ctx.emotion})` : ''));
    if (ctx.shot) parts.push('shot:' + ctx.shot + (ctx.renderMode === '2k-crop' && ctx.renderedImg ? `→${ctx.renderedImg}` : ''));
    return parts.join(' · ') || 'Landing screen';
  }

  function updateFeedbackContext() {
    const el = $('#fb-ctx');
    if (el) el.textContent = ctxLabel(currentContext());
  }

  function renderFbLog() {
    const log = $('#fb-log');
    if (!log) return;
    if (!fbItems.length) {
      log.innerHTML = '<div class="fb-empty">Type feedback about whatever is on screen right now — scene, shot, speaker, and audio clip are linked automatically.</div>';
      return;
    }
    log.innerHTML = fbItems
      .slice(-20)
      .map(
        (it) => `<div class="fb-msg">
          <div class="fb-meta"><span class="fb-chip">${esc(it.tag || 'Note')}</span><span class="fb-where">${esc(ctxLabel(it.context || {}))}</span><span class="fb-stat">${it.sentToT3 ? '→ T3' : 'Saved'}</span></div>
          <p>${esc(it.message)}</p>
        </div>`,
      )
      .join('');
    log.scrollTop = log.scrollHeight;
    const badge = $('#fb-count');
    if (badge) {
      badge.textContent = String(fbItems.length);
      badge.hidden = !fbItems.length;
    }
  }

  function toggleFeedback(force) {
    fbOpen = force !== undefined ? force : !fbOpen;
    fbRoot?.classList.toggle('open', fbOpen);
    if (fbOpen) {
      updateFeedbackContext();
      if (isTV() && st && !st.paused && ['scene', 'choose'].includes(st.stage) && $('#fb-autopause')?.checked) {
        send({ action: 'pause' });
        fbAutoPaused = true;
        document.body.classList.add('fb-paused');
      }
      setTimeout(() => $('#fb-input')?.focus(), 40);
    } else if (fbAutoPaused) {
      fbAutoPaused = false;
      document.body.classList.remove('fb-paused');
      if (isTV() && st && st.paused) send({ action: 'pause' });
    }
  }

  async function initFeedbackBox() {
    if (!fbRoot) return;
    fbRoot.innerHTML = `
      <button id="fb-toggle" type="button" title="Send feedback linked to what is on screen (F2)">💬 Feedback <b id="fb-count" hidden>0</b></button>
      <div id="fb-drawer" role="dialog" aria-label="In-game feedback">
        <header class="fb-head">
          <div>
            <strong>Screen Feedback</strong>
            <div id="fb-ctx" class="fb-ctx">Landing screen</div>
          </div>
          <button id="fb-close" type="button" title="Close (Esc)">×</button>
        </header>
        <div id="fb-log" class="fb-log"></div>
        <div class="fb-tags">
          ${['Art', 'Voice', 'Pacing', 'Story', 'UI'].map((t) => `<button type="button" class="fb-tag${t === fbTag ? ' on' : ''}" data-tag="${t}">${t}</button>`).join('')}
        </div>
        <form id="fb-form" class="fb-form">
          <textarea id="fb-input" rows="2" placeholder="Describe what to change on this screen… (Enter to send)"></textarea>
          <div class="fb-foot">
            <label><input id="fb-t3" type="checkbox" checked> Send live to T3</label>
            <label><input id="fb-autopause" type="checkbox" checked> Auto-pause</label>
            <button id="fb-send" type="submit">Send</button>
          </div>
        </form>
      </div>`;

    $('#fb-toggle').onclick = () => toggleFeedback();
    $('#fb-close').onclick = () => toggleFeedback(false);
    fbRoot.querySelectorAll('.fb-tag').forEach((b) => {
      b.onclick = () => {
        fbTag = b.dataset.tag;
        fbRoot.querySelectorAll('.fb-tag').forEach((x) => x.classList.toggle('on', x === b));
      };
    });
    const input = $('#fb-input');
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        toggleFeedback(false);
      } else if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        $('#fb-form').requestSubmit();
      }
    });
    $('#fb-form').onsubmit = async (e) => {
      e.preventDefault();
      const msg = input.value.trim();
      if (!msg) return;
      const btn = $('#fb-send');
      btn.disabled = true;
      btn.textContent = '…';
      try {
        const res = await fetch(base + 'api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tag: fbTag,
            message: msg,
            sendToT3: !!$('#fb-t3')?.checked,
            context: currentContext(),
          }),
        });
        const data = await res.json();
        if (data.ok && data.entry) {
          fbItems.push(data.entry);
          input.value = '';
          renderFbLog();
          toast(data.entry.sentToT3 ? 'Feedback sent live to T3 Code' : 'Feedback saved to canopy/feedback.jsonl');
        } else {
          toast(data.error || 'Could not send feedback');
        }
      } catch {
        toast('Could not reach feedback endpoint');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Send';
      }
    };
    addEventListener('keydown', (e) => {
      if (e.key === 'F2') {
        e.preventDefault();
        toggleFeedback();
      }
    });
    try {
      const r = await (await fetch(base + 'api/feedback')).json();
      if (r.ok) {
        fbT3Ready = !!r.t3Available;
        fbItems = r.items || [];
        if (!fbT3Ready && $('#fb-t3')) {
          $('#fb-t3').checked = false;
          $('#fb-t3').disabled = true;
        }
        renderFbLog();
      }
    } catch {}
  }

  // ---------- start ----------
  ART.mount($('#art'));
  ART.sky($('#sky'));
  ART.load(base).then(() => ART.show('cover'));
  connect();
  render();
  initFeedbackBox();
})();
