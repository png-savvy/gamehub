'use strict';
const $ = (s) => document.querySelector(s),
  main = $('main');
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const brand = '<div class="brand">ZACKBOX <span>GAMES</span></div>';
const cover =
  '<div class="cover">' +
  [0, 1, 2, 3, 4].map(mascot).join('') +
  '<div class="logo">ZACKBOX<span>GAMES</span></div></div>';
const storage = 'zackbox:' + location.pathname;
let room = new URLSearchParams(location.search).get('room') || '',
  menu,
  locked,
  ws,
  state,
  image,
  url,
  end,
  dismiss;
// Sound stays on the shared screen, even when all twelve phones are connected.
let audio,
  muted = localStorage.getItem('zbMuted') === 'yes';
function cue(notes) {
  if (!audio || muted) return;
  notes.forEach((key, i) => {
    const o = audio.createOscillator(),
      v = audio.createGain(),
      t = audio.currentTime + 0.08 * i;
    o.frequency.value = 440 * Math.pow(2, (key - 69) / 12);
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(0.12, t + 0.012);
    v.gain.exponentialRampToValueAtTime(0.0001, t + 0.56);
    o.connect(v).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.6);
  });
}
document.addEventListener('pointerdown', () => {
  if (!window.AudioContext || state?.me >= 0) return;
  audio ||= new AudioContext();
  audio.resume().catch(() => {});
});
let saved = JSON.parse(sessionStorage.getItem(storage) || 'null');
if (room && saved?.code !== room) saved = null;
// The hub in front of the games moves the whole party between them (hub/public/party.js). On its own, the game has no hub.
const hub = window.GameHub;
let brought = hub?.arrive();
if (hub) hub.left = '23vw'; // beside the logo
const pickGame = hub?.button(true); // player one's phone can switch to another game
if (brought?.host && saved?.code !== brought.room) saved = null;
function bring() {
  const b = brought;
  brought = null;
  if (b?.host && (!locked || b.key)) send('create', { key: b.key });
  else if (b && !b.host) send('join', { name: b.name, code: b.room });
}
function message(text) {
  const out = $('output');
  out.textContent = text;
  out.hidden = !text;
  clearTimeout(dismiss);
  if (text) dismiss = setTimeout(() => (out.hidden = true), 4000);
}
function send(action, data = {}) {
  if (ws.readyState !== 1) return message('Reconnecting…');
  ws.send(JSON.stringify({ action, seq: state?.seq, ...data }));
}
function connect() {
  ws = new WebSocket(new URL('ws', location.href).href.replace(/^http/, 'ws'));
  ws.onclose = () => {
    message('Reconnecting…');
    setTimeout(connect, 1300);
  };
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.menu) {
      menu = m.menu;
      locked = m.locked;
      message('');
      if (saved) send('resume', saved);
      else {
        welcome();
        bring();
      }
    }
    if (m.reset) {
      if (m.out) hub?.out();
      sessionStorage.removeItem(storage);
      saved = state = null;
      room = '';
      history.replaceState(null, '', location.pathname);
      hold();
      welcome();
      bring();
    }
    if (m.error) message(m.error);
    if (m.token) {
      room = m.code;
      brought = null;
      saved = { token: m.token, code: room };
      sessionStorage.setItem(storage, JSON.stringify(saved));
    }
    if (m.url) {
      image = m.image;
      url = m.url;
      if (state?.stage === 'lobby') render();
    }
    if (m.state) {
      const next = m.state;
      // Another phone submitting must not erase a draft or interrupt a brush stroke.
      const preserve =
        state?.seq === next.seq &&
        next.me >= 0 &&
        ['write', 'caption', 'vote'].includes(next.stage) &&
        !next.done.includes(next.me) &&
        state.me === next.me;
      const changed = state?.seq !== next.seq;
      if (next.me < 0) {
        if (changed)
          cue(
            {
              lobby: [60, 67, 72],
              write: [60, 64, 69],
              caption: [62, 65, 72],
              vote: [72, 67],
              reveal: [69, 72, 76, 79],
              final: [60, 64, 67, 72, 76, 79, 84],
            }[next.stage],
          );
        else if (next.people.length > state.people.length) {
          cue([72, 76]);
          if (next.stage !== 'lobby') message(next.people.at(-1).name + ' joined!');
        }
      }
      if (next.stage === 'lobby' && next.selected !== state?.selected && next.selected < 10)
        shelf = Math.floor(next.selected / 5);
      if (changed) boardOpen = false;
      state = next;
      if (hub) {
        hub.here({ room, host: next.me < 0, name: next.people[next.me]?.name });
        hub.busy = ['lobby', 'final'].includes(next.stage) ? 0 : 1;
      }
      end = Date.now() + next.left;
      if (!preserve) render();
      hold();
      if (changed) {
        window.scrollTo(0, 0);
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
          main.animate(
            [
              { opacity: 0.25, transform: 'translateY(10px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 220 },
          );
      }
    }
  };
}
function welcome() {
  document.body.className = '';
  main.innerHTML = `<div class="landing">${cover}<article><div class="eyebrow">10 games &nbsp; / &nbsp; 3–12 players</div>
  ${
    room
      ? ''
      : `<form id="create"><h1>Bring the chaos.</h1><p>One big screen. A phone for everyone. Leave your dignity at the door.</p>
  ${locked ? '<input type="password" name="key" placeholder="Host password" required>' : ''}<button>Host a party →</button></form>`
  }
  <form id="join"><h2>Join a party</h2><input name="name" required maxlength="14" placeholder="Your name" aria-label="Your name">
  <div class="row"><input name="code" required maxlength="5" minlength="5" value="${esc(room)}" placeholder="Code" aria-label="Room code"><button class="mint">Join →</button></div></form></article></div>`;
}
main.onsubmit = (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  if (e.target.id === 'bids') send('submit', { value: Object.values(data).map(Number) });
  else if (e.target.id === 'answer') send('submit', { value: data.answer });
  else {
    if (hub && data.key) hub.key = data.key;
    send(e.target.id, data);
  }
};
const btn = (action, label, value = '', style = '', disabled = false) =>
  `<button data-action="${action}" data-value="${value}" class="${style}" ${disabled ? 'disabled' : ''}>${label}</button>`;
const who = (i) => esc(state.people[i]?.name);
const chip = (i, text, extra = '') =>
  `<span class="chip ${extra}" style="--color:${palette[i % palette.length]}">${who(i)} ${text}</span>`;
const heading = (text) => `<h1 class="prompt">${text}</h1>`;
let shelf = 0,
  boardOpen = false;
function lobby(s) {
  if (s.me >= 0)
    return `<div class="stack center">${mascot(s.selected)}<h1>You're in, ${who(s.me)}!</h1><h2>${menu[s.selected].name}</h2><p>${menu[s.selected].task}</p><div class="chips">${s.people.map((_, i) => chip(i, '')).join('')}</div><p>Watch the big screen for the start.</p></div>`;
  const needed = 3 - s.people.length,
    away = s.people.some((p) => !p.online);
  return `<div class="lobby"><section class="stack"><div class="row"><h2>Pick a game</h2>${[0, 1].map((i) => btn('shelf', i ? '6–10' : '1–5', i, shelf === i ? 'mint' : 'ghost')).join('')}</div><div class="tiles">${menu
    .map(
      (m, i) =>
        `<button class="tile" ${i !== 10 && Math.floor(i / 5) !== shelf ? 'hidden' : ''} style="--color:${palette[i]}" data-action="select" data-value="${i}" aria-pressed="${i === s.selected}">${mascot(i)}<div><b>${m.name}</b><small>${m.desc}</small></div></button>`,
    )
    .join('')}</div>
    <p>${menu[s.selected].task}</p></section><aside><h2>Scan to join</h2><div class="qr">${image ? `<img src="${image}" alt="Join QR code">` : ''}<div>Room code<div class="code">${room}</div></div></div>
    <div class="url">${esc(url?.replace(/^https?:\/\//, ''))}</div><h3>Players &nbsp; ${s.people.length} / ${s.capacity}</h3>
    <div class="chips">${s.people.map((p, i) => `<button class="chip ${p.online ? '' : 'off'}" style="--color:${palette[i % palette.length]}" data-action="remove" data-value="${i}">${who(i)} ${p.online ? '' : '(away)'} ×</button>`).join('')}</div>
    ${btn('start', away ? 'Remove or reconnect away players' : needed > 0 ? 'Waiting for ' + needed + ' more' : 'Start ' + menu[s.selected].name + ' →', '', '', away || needed > 0)}</aside></div>`;
}
const ink = ['#211436', '#ee484d', '#155fd4', '#00a576', '#ffad15', '#ad44df'];
let lines = [],
  pen = 0;
function draw(cv, data) {
  const c = cv.getContext('2d');
  c.clearRect(0, 0, 500, 350);
  c.lineWidth = 7;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const [x, y, col] of data) {
    if (col >= 0) {
      c.strokeStyle = ink[col];
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 0.01, y);
    } else c.lineTo(x, y);
    c.stroke();
    c.beginPath();
    c.moveTo(x, y);
  }
}
function board() {
  const cv = $('.artboard');
  let active = null;
  function point(e, color) {
    const r = cv.getBoundingClientRect();
    if (lines.length >= 1500) return message('Canvas full. Undo a stroke to make room.');
    const coord = (n, size) => Math.round(Math.max(0, Math.min(1, n)) * size);
    lines.push([coord((e.clientX - r.left) / r.width, 500), coord((e.clientY - r.top) / r.height, 350), color]);
    draw(cv, lines);
  }
  cv.onpointerdown = (e) => {
    if (active !== null) return;
    active = e.pointerId;
    cv.setPointerCapture(active);
    point(e, pen);
  };
  cv.onpointermove = (e) => {
    if (active === e.pointerId) point(e, -1);
  };
  cv.onlostpointercapture = () => (active = null);
  draw(cv, lines);
}
const tally = (s) =>
  `<div class="chips">${s.people.map((p, i) => chip(i, s.done.includes(i) ? '✓' : p.online ? '…' : 'away', s.done.includes(i) ? '' : 'off')).join('')}</div>`;
const sides = (s) => s.prompt.split('|').map((a, i) => (i ? 'B · ' : 'A · ') + esc(a));
function auction(s) {
  let html =
    '<div class="lots">' +
    s.prizes
      .map(
        (prize, k) =>
          `<div style="--color:${palette[k]}"><strong>${'ABC'[k]} · ${prize} pts</strong>${s.winners ? '<p>' + (s.winners[k] === null ? 'No winner' : who(s.winners[k]) + ' · ' + s.entries[s.winners[k]].value[k] + ' coins') + '</p>' : ''}</div>`,
      )
      .join('') +
    '</div>';
  if (s.me >= 0 && s.stage === 'write' && !s.done.includes(s.me)) {
    html +=
      '<form id="bids">' +
      s.prizes
        .map(
          (v, k) =>
            `<label class="bid">${'ABC'[k]}<input name="lot${k}" type="range" min="0" max="10" value="0"><b>0</b></label>`,
        )
        .join('') +
      '<button disabled>10 coins left</button></form>';
  }
  return html;
}
main.oninput = (e) => {
  if (e.target.form?.id !== 'bids') return;
  let left = 10;
  for (const range of document.querySelectorAll('#bids input')) {
    range.nextElementSibling.textContent = range.value;
    left -= Number(range.value);
  }
  const lock = $('#bids button');
  lock.disabled = left !== 0;
  lock.textContent = left > 0 ? left + ' coins left' : left < 0 ? 'Remove ' + -left + ' coins' : 'Seal bids';
};
function quiz(s) {
  const reveal = s.stage === 'reveal',
    can = s.me >= 0 && !reveal && !s.done.includes(s.me);
  return (
    '<div class="entries">' +
    s.labels
      .map((label, j) => {
        const tag = can ? 'button' : 'div';
        const hist = s.histogram ? ' · ' + s.histogram[j] + ' picked this' : '';
        return `<${tag} class="entry paper ${reveal && j === s.key ? 'hot' : ''}" ${can ? 'data-action="submit" data-value="' + j + '"' : ''}><b>${'ABCD'[j]}</b><span>${esc(label)}<small>${s.first === j ? 'Your pick' : ''}${hist}</small></span></${tag}>`;
      })
      .join('') +
    '</div>'
  );
}
function decode(s) {
  if (s.item === undefined) return '<p class="center">No partner this time. Watch the reveal!</p>';
  const sketch = s.game === 5;
  const choices = sketch ? s.buttons : s.options.map((id) => ({ id, label: s.people[id].name }));
  return (
    (sketch
      ? '<canvas width="500" height="350" class="artboard" id="decode"></canvas>'
      : '<h2 class="paper">' + esc(s.item) + '</h2>') +
    '<div class="chips">' +
    choices.map((o) => btn('submit', esc(o.label), o.id)).join('') +
    '</div>'
  );
}
function newResults(s) {
  if (s.game === 6) return heading('Answer · ' + esc(s.labels[s.key])) + quiz(s);
  if (s.game === 8) return heading('The double acts') + entries(s);
  if (s.game === 9)
    return (
      heading('Going, going, gone!') +
      auction(s) +
      '<div class="chips">' +
      s.entries.map((e) => chip(e.author, e.value ? e.value.join(' / ') : 'No bid')).join('') +
      '</div>'
    );
  const sketch = s.game === 5;
  return (
    heading(sketch ? 'Sketch decoded?' : 'The real authors') +
    '<div class="entries">' +
    s.entries
      .map((e, j) => {
        if (e.value === undefined) return '';
        const reader = s.entries.find((o) => o.partner === j),
          hit = reader?.guess === j;
        const content = sketch
          ? `<canvas width="500" height="350" data-art="${j}"></canvas>${esc(e.label)}`
          : esc(e.value);
        return `<div class="entry paper ${hit ? 'hot' : ''}"><span>${content}<small>${who(j)} · ${hit ? '✓ ' : '✗ '}${who(reader?.author)}</small></span></div>`;
      })
      .join('') +
    '</div>'
  );
}
function play(s) {
  const host = s.me < 0,
    write = s.stage === 'write',
    g = s.game;
  const done = s.done.includes(s.me),
    subject = g === 2 && s.subject === s.me;
  const caption = s.stage === 'caption';
  const task = caption
    ? 'Finish the setup on your phone. Both writers share the votes.'
    : write
      ? menu[g].task
      : [
          'Vote for the best pitch. Each vote earns its writer 100 points.',
          'Pick your favorite sketch. Each vote earns the artist 100 points.',
          'Find ' + who(s.subject) + '’s real answer for 150. Each fake vote earns its writer 100.',
          'How many picked A? Exact guesses earn 200. Off by one earns 70.',
          'Discuss the clues. Find the outsider for 150. Each miss earns the outsider 80.',
          'Name the sketch on your phone. A match gives both partners 150 points.',
          'Stay correct for 200 points or switch to the correct answer for 100.',
          'Who wrote the answer on your phone? A match earns 150 points.',
          'Vote for the funniest pair. Each writer gets 60 per vote from someone else.',
        ][g];
  let html = heading(g === 3 ? sides(s).join(' &nbsp; / &nbsp; ') : esc(s.prompt));
  if (g === 5 && write && !host) html += heading('Draw · ' + esc(s.secret));
  if (g === 6) html += quiz(s);
  if (g === 9) html += auction(s);
  if (caption && !host && s.setup) html += '<h2 class="paper">' + esc(s.setup) + '</h2>';
  if (g === 8 && caption && !host && !s.setup) html += '<p>Wait for the vote.</p>';
  if (g === 4 && !host) html += heading('Your word · ' + esc(s.secret));
  if (g === 2 && write)
    html += heading(
      host
        ? 'Answering for ' + who(s.subject)
        : subject
          ? 'Give your real answer'
          : 'Pretend you’re ' + who(s.subject),
    );
  html += '<p style="text-align:center">' + task + '</p>';
  if (host && (write || caption || g === 5 || g === 7))
    html += '<div class="stack center">' + (g === 6 ? '' : mascot(g)) + tally(s) + '</div>';
  if (host && !write && g === 3) html += '<div class="stack center">' + mascot(g) + '</div>';
  if (!host && (write || (caption && s.setup)) && !done && g !== 6 && g !== 9) {
    if (g === 1 || g === 5)
      html += `<canvas class="artboard" width="500" height="350"></canvas><div class="row">${ink.map((c, i) => `<button class="pen ${i === pen ? 'active' : ''}" style="background:${c}" data-action="pen" data-value="${i}" aria-label="Pen ${i + 1}"></button>`).join('')}</div><div class="row">${btn('undo', 'Undo', '', 'ghost')}${btn('draw', 'Send drawing')}</div>`;
    else if (g === 3)
      html += sides(s)
        .map((v, i) => btn('submit', v, i, i ? 'mint' : ''))
        .join('');
    else
      html += `<form id="answer"><textarea required name="answer" rows="3" maxlength="${g === 4 ? 32 : g === 8 ? 60 : 100}" placeholder="${g === 4 ? 'A clue, without the word' : caption ? 'Your punchline…' : 'Your answer…'}"></textarea><button>Lock it in</button></form>`;
  }
  if (s.stage === 'vote' && (g < 3 || g === 4 || g === 8)) html += entries(s);
  if (!host && !done && !write && (g === 5 || g === 7)) html += decode(s);
  if (!host && !write && !done && g === 3)
    html += '<div class="chips">' + s.options.map((v) => btn('submit', v, v)).join('') + '</div>';
  if (!host && !write && !done && g === 8 && !caption && !s.options.length)
    html += '<p>Both entries include your work. Sit this vote out.</p>';
  if (!host && (done || (!write && subject)))
    html += '<h2 class="center">' + (done ? 'Locked in!' : 'Keep a straight face…') + '</h2>' + tally(s);
  if (host)
    html +=
      '<div class="row">' +
      (!write
        ? '<b>' + s.done.length + ' / ' + (s.eligible ?? s.people.length - Number(g === 2)) + ' locked in</b>'
        : '') +
      btn('next', write || caption ? 'End submissions' : 'Close voting', '', 'ghost') +
      '</div>';
  return html;
}
function entries(s) {
  const reveal = s.stage === 'reveal',
    g = s.game,
    max = Math.max(...s.entries.map((e) => e.count));
  return (
    '<div class="entries">' +
    s.entries
      .map((e, k) => {
        const can = !reveal && s.me >= 0 && !s.done.includes(s.me) && s.options.includes(k);
        const hot =
          reveal &&
          (((g < 2 || g === 8) && max > 0 && e.count === max) ||
            ((g === 2 || g === 4) && e.author === s.subject));
        let value =
          g === 1 ? `<canvas width="500" height="350" data-art="${k}"></canvas>` : esc(e.value || 'No clue');
        if (g === 8) value += '<br><em>' + esc(e.caption) + '</em>';
        if (g === 4) value = who(e.author) + ' · ' + value;
        if (reveal)
          value +=
            '<small>' +
            (g === 4 ? '' : (g === 8 ? who(e.writer) + ' + ' : '') + who(e.author) + ' · ') +
            e.count +
            ' vote' +
            (e.count === 1 ? '' : 's') +
            (hot && g === 2 ? ' · Original' : hot && g === 4 ? ' · Outsider' : '') +
            '</small>';
        if (s.me >= 0 && !reveal && !can && !s.done.includes(s.me) && s.options.length)
          value += '<small>Your entry</small>';
        const tag = can ? 'button' : 'div';
        return `<${tag} class="entry paper ${can ? 'votable' : ''} ${hot ? 'hot' : ''}" ${can ? 'data-action="submit" data-value="' + k + '"' : ''}><b>${k + 1}</b><span>${value}</span></${tag}>`;
      })
      .join('') +
    '</div>'
  );
}
function scores(s) {
  return s.people
    .map((p, i) => ({ ...p, i }))
    .sort((a, b) => b.score - a.score)
    .map(
      (p, i) =>
        `<div class="score">${mascot(p.i % 11)}<b>${esc(p.name)}</b><small>${p.delta && s.stage !== 'final' ? '+' + p.delta : ''}</small>${p.score}</div>`,
    )
    .join('');
}
function results(s) {
  if (s.stage === 'final') {
    const max = Math.max(...s.people.map((p) => p.score)),
      best = s.people.filter((p) => p.score === max);
    return (
      heading(best.map((p) => esc(p.name)).join(' & ') + (best.length === 1 ? ' wins!' : ' tie!')) +
      '<div class="entries">' +
      scores(s) +
      '</div>' +
      (s.me < 0
        ? '<div class="row">' +
          btn(
            'start',
            'Play again',
            '',
            '',
            s.people.some((p) => !p.online),
          ) +
          btn('lobby', 'Pick a game', '', 'mint') +
          '</div>'
        : '')
    );
  }
  const g = s.game;
  let html = heading(
    s.void
      ? 'Round skipped · missing answers'
      : g === 3
        ? s.totalA + ' of ' + s.entries.length + ' picked ' + sides(s)[0]
        : g === 4
          ? who(s.subject) + ' had “' + esc(s.words[1]) + '” instead of “' + esc(s.words[0]) + '”'
          : esc(s.prompt),
  );
  if (!s.void && g === 3) html += '<p class="center">' + sides(s)[1] + '</p>';
  if (!s.void && g >= 5) html = newResults(s);
  else if (!s.void)
    html +=
      g === 3
        ? '<div class="chips">' +
          s.entries
            .map((e) => chip(e.author, (e.value ? 'B' : 'A') + ' · guessed ' + (e.guess ?? '–')))
            .join('') +
          '</div>'
        : entries(s);
  if (s.me < 0 && s.people.length > 8) {
    if (boardOpen) html = heading('Scoreboard') + '<div class="entries scores">' + scores(s) + '</div>';
    return (
      html +
      '<div class="row actions">' +
      btn('standings', boardOpen ? 'Back to reveal' : 'Scoreboard', '', 'mint') +
      btn('next', s.round === s.rounds ? 'Final scores →' : 'Next round →') +
      '</div>'
    );
  }
  html +=
    '<div class="chips">' +
    s.people.map((p, i) => chip(i, '+' + p.delta + ' · ' + p.score + ' pts')).join('') +
    '</div>';
  if (s.me < 0) html += btn('next', s.round === s.rounds ? 'Final scores →' : 'Next round →');
  return html;
}
// Paused lies over the page, so a half-finished drawing underneath stays as it is. The big screen uses the moment to let people in.
const curtain = document.createElement('section');
curtain.id = 'paused';
curtain.hidden = true;
document.body.append(curtain);
function hold() {
  const on = !!state?.paused;
  if (on === !curtain.hidden) return;
  curtain.hidden = !on;
  main.inert = on;
  curtain.innerHTML = !on
    ? ''
    : `<h1>Paused</h1>${
        state.me < 0 && state.people.length < state.capacity
          ? `<div class="qr">${image ? `<img src="${image}" alt="Join QR code">` : ''}<div>Anybody can still join<div class="code">${room}</div><div class="url">${esc(url?.replace(/^https?:\/\//, ''))}</div></div></div>`
          : ''
      }${btn('pause', 'Keep going', 0)}`;
  tick();
}
curtain.onclick = (e) => e.target.closest('button') && send('pause', { value: 0 });
function tick() {
  if (state?.paused) end = Date.now() + state.left;
  if ($('.timer')) $('.timer').textContent = Math.max(0, Math.ceil((end - Date.now()) / 1000)) + 's';
}
setInterval(tick, 200);
function render() {
  const s = state,
    host = s.me < 0;
  document.body.className = host ? 'tv' : 'phone';
  main.className = host && s.entries?.length > 4 ? 'crowded' : '';
  if (host && s.people.length > 8) main.classList.add('large');
  main.dataset.stage = s.stage;
  main.dataset.game = s.game;
  const inGame = s.stage !== 'lobby',
    timed = ['write', 'caption', 'vote'].includes(s.stage);
  const sound = btn('sound', muted ? 'Sound off' : 'Sound on', '', 'ghost');
  main.innerHTML =
    `<header>${brand}${inGame ? `<b>${menu[s.game].name} · ${s.round}/${s.rounds}</b>` : ''}${timed ? '<span class="timer"></span>' : ''}${host && inGame && s.people.length < s.capacity ? `<span class="way">${image ? `<img src="${image}" alt="Join QR code">` : ''}Join any time <b>${room}</b></span>` : ''}
  <div class="row">${timed ? btn('pause', 'Pause', 1, 'ghost') : ''}${host ? sound + (inGame ? btn('lobby', 'Exit', '', 'ghost') : btn('fullscreen', 'Fullscreen', '', 'ghost') + btn('leave', 'End party', '', 'ghost')) : chip(s.me, '') + (!inGame ? btn('leave', 'Leave', '', 'ghost') : '')}</div></header>` +
    (!inGame ? lobby(s) : timed ? play(s) : results(s));
  if (!host && pickGame) $('header .row').append(pickGame);
  if (s.stage !== 'write') lines = [];
  if ($('#decode')) draw($('#decode'), s.item);
  else if ($('.artboard')) board();
  document.querySelectorAll('[data-art]').forEach((cv) => draw(cv, s.entries[cv.dataset.art].value));
  tick();
}
main.onclick = (e) => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  const { action, value } = b.dataset;
  if (action === 'standings') {
    boardOpen = !boardOpen;
    render();
    return;
  }
  if (action === 'shelf') {
    shelf = Number(value);
    render();
    return;
  }
  if (action === 'sound') {
    muted = !muted;
    localStorage.setItem('zbMuted', muted ? 'yes' : 'no');
    b.textContent = muted ? 'Sound off' : 'Sound on';
    cue([67, 72]);
    return;
  }
  if (action === 'leave') {
    if (state.me < 0 && !confirm('Close this room for everyone?')) return;
    send('leave');
    return;
  }
  if (action === 'fullscreen') {
    if (!document.fullscreenEnabled) return message('Use your browser’s fullscreen controls.');
    return (
      document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
    ).catch(() => message('Fullscreen unavailable.'));
  }
  if (action === 'pen') {
    pen = +value;
    $('.pen.active').classList.remove('active');
    b.classList.add('active');
    return;
  }
  if (action === 'undo') {
    while (lines.length && lines.pop()[2] < 0) {}
    draw($('.artboard'), lines);
    return;
  }
  if (action === 'draw')
    return lines.length ? send('submit', { value: lines }) : message('Draw something first.');
  if (action === 'remove' && !confirm('Remove ' + state.people[value].name + '?')) return;
  if (action === 'lobby' && state.stage !== 'final' && !confirm('End the game for everyone?')) return;
  send(action, { value: +value });
};
connect();
