// staged scenes for looking at the renderer without a server
(() => {
  const q = new URLSearchParams(location.search), sc = q.get('scene') || 'night';
  let seed = +(q.get('seed') || 7); const rnd = Math.random;
  Math.random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const { Sim, FIRE } = window.SIM, GD = window.GD, C = GD.CELL;
  const R = window.R = new Renderer(document.getElementById('game'));
  const sim = window.sim = new Sim(); sim.dev.unlockAll = true; sim.dev.money = true;
  for (let i = 0; i < 4; i++) sim.addPlayer('p' + i, ['Ash', 'Mara', 'Jo', 'Tomas'][i]);
  sim.startGame();
  const put = (id, cx, cy, ang) => { const p = sim.players[0]; p.money = 1e9; if (!sim.canPlace(cx, cy)) return null; sim.phase = 'day'; sim.placeMany('p0', id, [[cx, cy]]); sim.players[0].aimLev = null; const s = sim.structAt(cx, cy); if (!s && !window.failedPut) { window.failedPut = 1; console.log('put failed', id, JSON.stringify(sim.events && sim.events.slice(-2)), sim.phase); } if (s) { s.ang = ang === undefined ? Math.atan2(cy - 13, cx - 24) : ang; s.aiming = false; if (GD.STRUCTS[id].aimed) s.face = s.ang; } return s; };
  const P = sim.players;
  const guns = ['rifle', 'shotgun', 'flamer', 'minigun'];
  P.forEach((p, i) => { const a = [0.1, 2.4, -2.2, -0.7][i]; p.x = FIRE.x + Math.cos(a) * [150, 130, 170, 210][i]; p.y = FIRE.y + Math.sin(a) * [150, 110, 120, 120][i]; p.aim = a; if (GD.WEAPONS[guns[i]]) { p.money = 1e9; sim.buyWeapon(p.id, guns[i]); sim.selectWeapon(p.id, guns[i]); } });
  if (sc !== 'empty') {
    for (let x = 15; x <= 33; x++) { if (x === 24) continue; put(x < 20 ? 'wood' : x < 28 ? 'steel' : 'bunker', x, 6); put(x < 20 ? 'sandbag' : x < 28 ? 'fence' : 'wood', x, 20); }
    for (let y = 7; y <= 19; y++) { if (y === 13) continue; put(y < 12 ? 'wood' : 'steel', 15, y); put(y < 12 ? 'bunker' : 'sandbag', 33, y); }
    put('gate', 24, 6); put('gate', 24, 20); put('gate', 15, 13); put('gate', 33, 13);
    const t = ['turret', 'gt_pistol', 'gt_smg', 'gt_shotgun', 'gt_rifle', 'gt_sniper', 'gt_flamer', 'gt_cryo', 'gt_launcher', 'gt_saw', 'gt_minigun', 'gt_arc', 'gt_rail'];
    if (q.get('lite')) t.length = 6; t.forEach((id, i) => put(id, 18 + i, i % 2 ? 8 : 18, i % 2 ? -1.6 + i * 0.05 : 1.5 - i * 0.05));
    if (!q.get('lite')) { put('cannon', 17, 10); put('tesla', 31, 10); put('napalm', 17, 16); put('gravity', 31, 16); put('leviathan', 19, 13, 3.1); put('hellmouth', 29, 13, 0); put('sunlance', 21, 10); put('phoenix', 27, 10);
    } put('medic', 21, 16); put('lure', 27, 16); put('ward', 13, 9); put('lamp', 13, 13); put('lamp', 35, 9); put('torch', 36, 17); put('torch', 12, 18);
    for (let i = 0; i < 6; i++) { put('mud', 37, 11 + i); put('wire', 36, 10 + i); put('spikes', 12 - (i & 1), 10 + i); put('beartrap', 18 + i * 2, 4); put('mine', 18 + i * 2, 22); put('trail', 38 + i, 13); }
  }
  R.resize(); if (q.get('view')) { R.viewH = +q.get('view'); R.resize(); }
  const night = +(q.get('night') || 8);
  const types = (q.get('z') || 'walker,walker,walker,runner,runner,crawler,brute,bloater,screamer,leaper,ironhide,splitter,tarborn,smoker').split(',');
  if (sc !== 'day') {
    sim.night = night; sim.forecast = sim.makeForecast(night); if (sim.forecast) { sim.forecast.dark = false; sim.forecast.blood = false; }
    sim.startNight(); sim.queue.length = 0;
    const n = +(q.get('n') || 70);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = 380 + Math.random() * 420; const x = Math.max(40, Math.min(GD.W - 40, FIRE.x + Math.cos(a) * d * 1.15)), y = Math.max(40, Math.min(GD.H - 40, FIRE.y + Math.sin(a) * d * 0.62)); const z = sim.spawnZombie(types[i % types.length], x, y); if (z) z.ang = Math.atan2(FIRE.y - y, FIRE.x - x); }
    if (q.get('line')) { sim.zombies.length = 0; types.forEach((k, i) => { const z = sim.spawnZombie(k, 700 + (i % 8) * 70, 440 + (i / 8 | 0) * 90); if (z) z.ang = q.get('ang') ? +q.get('ang') : 1.2; }); }
    for (const b of (q.get('boss') || '').split(',')) if (b) { const z = sim.spawnZombie(b, FIRE.x + 420, FIRE.y - 60 + Math.random() * 200); if (z) z.ang = 3.1; }
  }
  R.dark = q.get('dark') !== null ? +q.get('dark') : sc === 'day' ? 0 : 0.8;
  const step = window.step = (T, fire) => { if (q.get('line')) { for (let t = 0; t < T; t += 1 / 60) { R.updateFx(1 / 60, sim); } return; } const dt = 1 / 60; for (let t = 0; t < T; t += dt) {
    if (fire && sc !== 'day') for (const p of P) { let b = null, bd = 1e9; for (const z of sim.zombies) { const d = Math.hypot(z.x - p.x, z.y - p.y); if (d < bd) { bd = d; b = z; } } if (b) sim.setInput(p.id, { mx: 0, my: 0, aim: Math.atan2(b.y - p.y, b.x - p.x), fire: bd < 600, assist: true }); p.hp = p.maxhp; }
    sim.update(dt); for (const e of sim.events || []) R.handle(e, sim); if (sim.events) sim.events.length = 0; R.updateFx(dt, sim); if (R.lk && R.lk.frameTick) R.lk.frameTick(R, dt, sim); } };
  if (q.get('at')) { const [x, y] = q.get('at').split(',').map(Number); R.setCam(x, y); }
  // every build alone on nothing, for the shop: returns a data URL (tools/lastlight/icons.js saves it)
  window.iconSheet = () => {
    const S = R.lk.scene3d, G = S.G, gl = G.gl, n = 128, big = 256, ids = GD.STRUCT_ORDER, per = 8, out = document.createElement('canvas'); out.width = per * n; out.height = Math.ceil(ids.length / per) * n; const o = out.getContext('2d'), tmp = document.createElement('canvas'); tmp.width = tmp.height = big; const tg = tmp.getContext('2d');
    const real = G.frame; let last = null; G.frame = (F) => { F.fog = [0, 0, 0, 0]; F.vig = 0; F.bloom = 0.12; F.exposure = 1.25; F.sunDir = [-0.55, 0.5, 0.67]; F.nFx = 0; last = F; real(F); };
    ids.forEach((id, i) => {
      const tall = { lamp: 1, ward: 1, torch: 1, tesla: 1, phoenix: 1, sunlance: 1, lure: 1 }[id] ? 1.25 : /leviathan|hellmouth/.test(id) ? 1.5 : 1, vw = 60 * tall, y = -5000, r = Object.create(R), d = GD.STRUCTS[id]; Object.assign(r, { canvas: { width: big, height: big, style: {} }, scale: big / vw, ox: 0, oy: 0, camX: -5000 - vw / 2, camY: y - vw / 2 - 9 * tall, dark: 0, flashes: [], pools: [], arcs: [], rings: [], marks: [], novas: [], crate: null, gore: 0 });
      S.R = r; S.hadStructs = false; S.ss.clear(); S.P.length = 0; S.draw({ phase: 'day', structs: [{ id, uid: 7, cx: -125, cy: -125, x: -5000, y, hp: 1, maxhp: 1, ang: -0.75, gun: d.gun, chargeK: 0.6 }], zombies: [], players: [], bullets: [], cash: [], structAt: () => null, fireHp: 0, fireMax: 1 }, 0, 0);
      tg.clearRect(0, 0, big, big); tg.drawImage(R.lk.canvas, 0, 0); const px = new Uint8Array(big * big * 4); G.mask(px); const im = tg.getImageData(0, 0, big, big), fl = { torch: 1, camp: 1, phoenix: 1 }[id];
      for (let yy = 0; yy < big; yy++) for (let x = 0; x < big; x++) { const a = (yy * big + x) * 4, b = ((big - 1 - yy) * big + x) * 4, solid = Math.abs(px[b] - 128) > 1 || Math.abs(px[b + 1] - 128) > 1 || px[b + 2] > 2, l = Math.max(im.data[a], im.data[a + 1], im.data[a + 2]); im.data[a + 3] = solid ? 255 : fl ? Math.min(255, Math.max(0, l - 26) * 1.6) : 0; }
      tg.putImageData(im, 0, 0); o.imageSmoothingQuality = 'high'; o.drawImage(tmp, (i % per) * n, Math.floor(i / per) * n, n, n);
    });
    G.frame = real; S.R = R; return out.toDataURL('image/png');
  };
  window.draw = () => R.safeRender(sim, { hud: q.get('hud') === '1' });
  const LL = R.lk && R.lk.gl ? R.lk : null; if (LL) { const w = setInterval(() => { if (LL.active()) { clearInterval(w); window.ready = true; } }, 100); } else window.ready = true;
  if (q.get('live')) { let l = performance.now(); const f = (n) => { const dt = Math.min(0.05, (n - l) / 1000); l = n; step(dt, true); R.dark = q.get('dark') !== null ? +q.get('dark') : R.dark; window.draw(); requestAnimationFrame(f); }; requestAnimationFrame(f); }
})();
