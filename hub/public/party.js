// The party, on every page of the site. The hub puts this script into each game's pages (and its own), before the game's scripts.
// A game says where it is, and asks whether somebody is being brought in:
//   GameHub.here({ room, host, name })   this page has a seat in that room (host: it is the big screen)
//   GameHub.arrive()                     how this page was opened by the party, once: { host, room, key } or { room, name }, else null
//   GameHub.out()                        this phone was removed, or left: it no longer follows the party
//   GameHub.busy = 0 | 1 | 2             the "All games" button: always there | only while the mouse moves | only near its corner
//   GameHub.left = '14px'               where along the top edge that button sits, when a game has something in the corner
//   GameHub.key                          the host password, once typed, so the next game does not ask again
//   GameHub.leaving = () => {}           called on the big screen just before it goes
// Player one is the first phone in the party that is still here. It may pick the next game:
//   GameHub.first                        their name ('' if there is nobody)
//   GameHub.lead                         whether this phone is player one
//   GameHub.changed = () => {}           called when either of those may have changed
//   GameHub.games()                      player one's list of games, over the page
//   GameHub.button(small)                a button for that list, to put where it fits; it shows itself on player one's phone only
// Without the hub there is no window.GameHub, and a game must work the same: always write window.GameHub?.
(() => {
  'use strict';
  const on = document.currentScript.dataset.on || '';                      // the hub's own pages: "tv" or "phone"
  const game = on ? '' : location.pathname.split('/')[1];
  const box = (s) => ({ get: (k) => { try { return s().getItem('hub:' + k) || ''; } catch { return ''; } }, set: (k, v) => { try { v ? s().setItem('hub:' + k, v) : s().removeItem('hub:' + k); } catch { /* private window */ } } });
  const tab = box(() => sessionStorage), kept = box(() => localStorage);
  const mineHere = !!tab.get('seat'); let token = tab.get('seat') || (on === 'phone' && kept.get('tv') ? '' : kept.get('seat'));     // another tab of this browser may be the big screen
  let changed = null, told = ''; const news = () => { const k = first() + '|' + lead(); if (k === told) return; told = k; for (const b of buttons) b.hidden = !lead(); changed?.(); };
  const first = () => S?.people.find((x) => x.id === S.first)?.name || '', lead = () => !!S && !S.tv && S.first === S.me, buttons = [];
  let S = null, me = null, line = null, timer = 0, wait = 0, gone = false; const eyes = [];

  async function post(what, m) {
    const r = await fetch('/party/' + what, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, ...m }), keepalive: true });
    return { ok: r.ok, ...(await r.json().catch(() => ({}))) };
  }
  const sit = (v) => { if (v.token) (token = v.token, tab.set('seat', token), kept.set('seat', token)); S = v; for (const b of [tab, kept]) b.set('tv', v.tv ? '1' : ''); for (const f of eyes) f(S); news(); };
  const rise = () => { token = ''; S = null; tab.set('seat'); tab.set('n'); tab.set('tv'); kept.set('seat'); kept.set('tv'); line?.close(); line = null; for (const f of eyes) f(null); news(); };
  const mark = () => tab.set('n', S.code + S.n);
  const leave = (path) => { gone = true; line?.close(); clearTimeout(timer); location.replace(path); };

  // ---------- a phone goes where the big screen went
  function follow() {
    if (gone || !S || S.tv || (on === 'tv' && !mineHere) || tab.get('n') === S.code + S.n) return;
    mark();
    if (!S.at) { if (on !== 'phone') leave('/join'); return; }
    if (S.at.game === game && S.at.room === me?.room) return;
    tab.set('go', JSON.stringify({ game: S.at.game, room: S.at.room, name: S.name })); leave(S.at.path);
  }
  function listen() {
    line?.close(); if (!token || gone) return;
    const l = line = new EventSource('/party/live?token=' + encodeURIComponent(token));
    l.onmessage = (e) => { const m = JSON.parse(e.data); if (l !== line) return; if (m.moved) return l.close(); if (m.go) return obey(m); if (m.gone) { rise(); if (me) again(3000); return; } sit(m); follow(); };
    l.onerror = () => { if (l.readyState === 2) setTimeout(() => l === line && listen(), 2500); };
  }

  // ---------- a page of a game says where it is. The big screen repeats it now and then, which also keeps the party alive
  const again = (ms) => { clearTimeout(timer); timer = setTimeout(tellHub, ms); };
  async function tellHub() {
    if (gone || !me) return; let v; const was = me;
    try { v = await post('here', { game, ...me }); } catch { return again(5000); }
    if (gone || me !== was) return;
    if (!v.ok || v.none) { wait = Math.min(60000, (wait || 2000) * 2); return again(wait); }
    wait = 0; sit(v); mark();
    if (me.host) again(45000);
    if (!line || line.readyState === 2) listen();
  }
  // ---------- the big screen goes where player one says
  function obey(m) {
    if (gone || !S?.tv || m.go === game) return;
    if (on) return void window.GameHub.pick?.(m);
    if (m.go === 'home') return void menu();
    try { window.GameHub.leaving?.(); } catch (e) { console.error(e); }
    gone = true; clearTimeout(timer); tab.set('pick', m.go); setTimeout(() => location.assign(m.page), 150);    // the hub page opens the room; the phones wait where they are until it is there
  }
  // a phone nobody touches for a while would go dark in the middle of a story
  const awake = () => { if (!document.hidden && me && !me.host) navigator.wakeLock?.request('screen').catch(() => {}); };
  document.addEventListener('visibilitychange', awake);

  // ---------- "All games", on the big screen of a game
  let ui = null, busy = 0, hide = 0, left = '';
  const css = `:host{all:initial;position:fixed;left:14px;top:14px;z-index:2147483000;font:700 16px/1.35 ui-rounded,"Nunito",system-ui,sans-serif}
button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 16px 0 12px;border-radius:12px;background:#1c1845e8;color:#fffaf0;border:2px solid #6b64ad;white-space:nowrap;user-select:none}
button:hover{background:#3a3171;border-color:#a49df4}button:focus-visible{outline:3px solid #fff;outline-offset:3px}
svg{width:20px;height:20px;flex:none}
#go{transition:opacity .25s,transform .25s}#go.off{opacity:0;transform:translateY(-10px);pointer-events:none}#go.off:focus-visible{opacity:1;transform:none}
dialog{box-sizing:border-box;width:min(92vw,440px);padding:26px;border:3px solid #a49df4;border-radius:18px;background:#1c1845;color:#fffaf0;font:inherit}dialog::backdrop{background:#0b072acc}
h2{margin:0 0 8px;font-size:26px;line-height:1.1}p{margin:0 0 20px;color:#d0cde4}div{display:flex;gap:12px;flex-wrap:wrap}div button{padding:0 18px}.yes{background:#56f4da;color:#100d2e;border-color:#56f4da}.yes:hover{background:#8ffbe9;border-color:#8ffbe9}`;
  function button() {
    if (ui || on) return; const host = document.createElement('div'); host.id = 'gamehub'; ui = host.attachShadow({ mode: 'open' });
    const sheet = new CSSStyleSheet(); sheet.replaceSync(css); ui.adoptedStyleSheets = [sheet];
    ui.innerHTML = `<button id="go"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>All games</button>
<dialog aria-labelledby="t"><h2 id="t">Back to all games?</h2><p></p><div><button class="yes">All games</button><button class="no">Stay here</button></div></dialog>`;
    const $ = (s) => ui.querySelector(s), ask = $('dialog');
    const say = () => { const n = S?.people.length; $('p').textContent = (n ? (n === 1 ? 'The phone comes' : n === 2 ? 'Both phones come' : `All ${n} phones come`) + ' along. ' : '') + 'Pick this game again soon to come back to it.'; };
    $('#go').onclick = () => { if (!busy) return menu(); say(); ask.showModal(); $('.yes').focus(); if (me) post('here', { game, ...me }).then((v) => v.token && !gone && (sit(v), say())).catch(() => {}); };
    $('.yes').onclick = menu; $('.no').onclick = () => ask.close();
    // the game underneath must not take these for its own
    for (const e of ['click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'keydown', 'keyup', 'wheel']) host.addEventListener(e, (x) => x.stopPropagation());
    host.style.left = left; (document.body || document.documentElement).append(host); show();
    addEventListener('pointermove', (e) => { if (busy === 1 || (busy === 2 && near(e, host.getBoundingClientRect()))) show(); }, { passive: true });
  }
  const near = (e, r) => e.clientX > r.left - 60 && e.clientX < r.right + 60 && e.clientY < r.bottom + 50;
  function show() { const b = ui?.querySelector('#go'); if (!b) return; b.classList.remove('off'); clearTimeout(hide); if (busy) hide = setTimeout(() => b.classList.add('off'), 2600); }
  async function menu() {
    try { window.GameHub.leaving?.(); } catch (e) { console.error(e); }
    gone = true; clearTimeout(timer); const late = new Promise((r) => setTimeout(r, 1500));
    if (token) await Promise.race([post('home', {}).catch(() => {}), late]);
    location.assign('/');                                                  // the hub page says it again, should that have been lost
  }

  // ---------- player one's list of games
  const looks = `:host{all:initial;display:block;font:700 16px/1.3 "Nunito",ui-rounded,system-ui,sans-serif;color:#fffaf0}:host([hidden]){display:none!important}
*{box-sizing:border-box}button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.list{display:grid;gap:10px}h3{margin:10px 0 0;font-size:15px;color:#cfcaea}.pick{display:flex;align-items:center;gap:14px;min-height:68px;padding-right:16px;border-radius:12px;background:#2d2763;border:2px solid #6b64ad;overflow:hidden;font-size:19px;text-align:left}
.pick span{flex:1}.pick small{display:block;font-size:14px;color:#ffdb59}.pick img{width:114px;height:64px;object-fit:cover;flex:none}.pick:active{background:#3a3171}.pick[disabled]{opacity:.5;cursor:default}.pick.on{border-color:#56f4da;background:#3a3171;opacity:1}
.home{justify-content:center;min-height:54px;padding:0 16px;background:none;text-align:center}.home span{flex:none}.say{min-height:1.3em;margin:0;color:#ffdb59;text-align:center;font-size:16px}.say:empty{display:none}
dialog{width:100vw;max-width:none;height:100vh;height:100dvh;max-height:none;margin:0;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));border:0;background:#1c1845;color:inherit;font:inherit;overflow-y:auto}dialog>*{max-width:560px;margin-left:auto;margin-right:auto}
header{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}h2{margin:0;font-size:26px}.x{width:46px;height:46px;border-radius:12px;border:2px solid #6b64ad;text-align:center;font-size:26px;line-height:42px}
.open{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 13px 0 10px;border-radius:10px;background:#1c1845e8;border:2px solid #6b64ad;white-space:nowrap;font-size:15px}.open.small{padding:0;width:38px;justify-content:center}.open svg{width:20px;height:20px}`;
  const grid = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>';
  const shade = () => { const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' }), sheet = new CSSStyleSheet(); sheet.replaceSync(looks); root.adoptedStyleSheets = [sheet];
    for (const e of ['click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'keydown', 'keyup', 'contextmenu']) host.addEventListener(e, (x) => x.stopPropagation()); return { host, root }; };
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  let asked = 0;
  // the games themselves. Used by the sheet below and by the page a phone waits on
  function list(root) {
    const box = make('div', 'list'), say = make('p', 'say'); say.setAttribute('role', 'status'); box.append(say); root.append(box);
    const pick = async (go, b, name) => {
      if (Date.now() - asked < 1500) return; asked = Date.now(); const mine = asked;
      for (const x of box.querySelectorAll('.pick')) x.classList.toggle('on', x === b); navigator.vibrate?.(15); say.textContent = go === 'home' ? 'One moment…' : `Opening ${name}…`; say.scrollIntoView({ block: 'nearest' });
      const r = await post('ask', { go }).catch(() => ({ error: 'No connection. Try again.' })); if (mine !== asked || gone) return;
      const undo = (t) => { say.textContent = t; b.classList.remove('on'); say.scrollIntoView({ block: 'nearest' }); };
      if (!r.ok) return undo(r.error || 'That didn’t work. Try again.');
      setTimeout(() => { if (mine === asked && !gone && box.isConnected) undo('Still waiting. Look at the big screen: it may be asking for something.'); }, 15000);
    };
    fetch('/party/games').then((r) => r.json()).then((all) => {
      let shelf; for (const g of all) {
        if (g.shelf !== shelf) { shelf = g.shelf; if (shelf) box.append(make('h3', '', shelf)); }
        const b = make('button', 'pick'), i = make('img'), t = make('span', '', g.name), n = S?.people.length || 0; i.src = g.img; i.alt = ''; b.append(i, t);
        const note = g.id === game ? 'Playing now' : !g.up ? 'Offline right now' : g.most && n > g.most ? `Room for ${g.most} of your ${n}` : ''; if (note) t.append(make('small', '', note));
        b.disabled = g.id === game || !g.up; b.onclick = () => pick(g.id, b, g.name); box.append(b);
      }
      if (!on) { const b = make('button', 'pick home'); b.append(make('span', '', 'Back to the hub')); b.onclick = () => pick('home', b); box.append(b); }
    }, () => { say.textContent = 'The list didn’t load. Try again.'; });
  }
  let sheet = null;
  function games() {
    if (!lead() || sheet) return; const { host, root } = shade(), d = make('dialog'), h = make('header'), x = make('button', 'x', '×'); sheet = host;
    x.setAttribute('aria-label', 'Close'); x.onclick = () => d.close(); d.onclose = () => { host.remove(); sheet = null; }; h.append(make('h2', '', 'Switch game'), x); d.append(h); root.append(d); document.body.append(host); list(d); d.showModal();
  }
  function opener(small) {
    const { host, root } = shade(), b = make('button', 'open' + (small ? ' small' : '')); b.innerHTML = grid; if (small) b.setAttribute('aria-label', 'All games'); else b.append('All games'); b.onclick = games; root.append(b);
    host.style.display = ''; host.hidden = !lead(); buttons.push(host); return host;
  }

  window.GameHub = {
    get first() { return first(); }, get lead() { return lead(); }, get changed() { return changed; }, set changed(f) { changed = f; }, games, button: opener,
    here(o) {
      const room = String(o.room || '').toUpperCase(); if (!room || (me && me.room === room && me.host === !!o.host)) return;
      me = { room, host: !!o.host, name: o.name }; wait = 0; if (me.host) button(); awake(); tellHub();
    },
    arrive() { let g = null; try { g = JSON.parse(tab.get('go')); } catch { /* nobody is being brought in */ } if (!g || g.game !== game) return null; tab.set('go'); return g; },
    out() { me = null; clearTimeout(timer); if (S && !S.tv) (post('leave', {}).catch(() => {}), rise()); },
    screen: button, get busy() { return busy; }, set busy(v) { if (v !== busy) (busy = v, show()); },
    set left(v) { left = v; if (ui) ui.host.style.left = v; },
    get key() { return tab.get('key'); }, set key(v) { tab.set('key', v); }, leaving: null,
    // for the hub's own pages
    watch(f) { eyes.push(f); if (S) f(S); }, post, sit, rise, listen, follow, mark, mineHere, list(el) { const { host, root } = shade(); el.append(host); list(root); }, pick: null, wish(g) { tab.set('pick', g); }, get picked() { const g = tab.get('pick'); tab.set('pick'); return g; }, go(m) { tab.set('go', JSON.stringify(m)); }, get token() { return token; },
  };
  if (token && (on || mineHere)) listen();
  if (!on && mineHere && tab.get('tv')) addEventListener('DOMContentLoaded', button);
  addEventListener('pageshow', (e) => e.persisted && location.reload());   // the Back button brings back a page from before the move
})();
