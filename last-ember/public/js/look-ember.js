// Last Ember - "Ember & Iron" flagship AAA hand-painted overhaul (powered by Nano Banana sprites & dynamic lighting).
// Replaces procedural shapes with hand-painted top-down sprites, grounded contact shadows, volumetric firelight &
// flashlight beams, drifting battlefield embers, and rich dark-fantasy atmosphere.
(function (root) {
  'use strict';
  const R = root.Renderer;
  if (!R) return;
  const GD = root.GD, { CELL, W, H } = GD, FIRE = root.SIM.FIRE, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  const BASE = () => (root.LE_BASE || '') + '/img/ember/';

  // ---- Asset registry & lazy loader
  const IMGS = {};
  const READY = {};
  let activeR = null;

  function loadImg(key, file, onLoad) {
    if (IMGS[key]) return IMGS[key];
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      READY[key] = true;
      if (onLoad) onLoad(img);
    };
    img.src = BASE() + file;
    IMGS[key] = img;
    return img;
  }

  function preloadAll() {
    loadImg('ground', 'ground.jpg', () => {
      if (activeR && activeR.style === 'ember') paintGroundImg(activeR, activeR.ground.getContext('2d'));
    });
    loadImg('campfire', 'campfire.png');
    loadImg('player_1', 'player_1.png');
    loadImg('player_2', 'player_2.png');

    const zKeys = [
      'walker', 'runner', 'crawler', 'brute', 'bloater', 'screamer', 'leaper',
      'ironhide', 'tarborn', 'smoker', 'boss', 'juggernaut', 'broodmother',
      'colossus', 'gravecaller', 'splitter', 'disruptor', 'gorefly', 'wyrm',
    ];
    for (const k of zKeys) loadImg('z_' + k, 'z_' + k + '.png');

    const sKeys = [
      'wood', 'steel', 'bunker', 'sandbag', 'gate', 'fence', 'wire', 'beartrap', 'mine',
      'spikes', 'lamp', 'medic', 'lure', 'ward', 'turret_base', 'tesla', 'cannon',
      'phoenix', 'gravity', 'napalm', 'leviathan', 'hellmouth', 'sunlance',
    ];
    for (const k of sKeys) {
      loadImg('s_' + k, 's_' + k + '.png', () => {
        if (activeR && activeR.style === 'ember') activeR.sprites = {};
      });
    }

    for (const k of ['auto', 'minigun', 'rail', 'flame']) {
      loadImg('t_' + k, 't_' + k + '.png', () => {
        if (activeR && activeR.style === 'ember') activeR.sprites = {};
      });
    }
  }

  // ---- Pre-rendered soft radial glows for zero-alloc per-frame volumetric lighting
  let GLOW_WARM = null, GLOW_HOT = null, GLOW_CYAN = null, GLOW_VIOLET = null, GLOW_GREEN = null, GLOW_RED = null, BEAM_CONE = null;
  function makeRadial(sz, stops) {
    const c = mk(sz, sz), g = c.getContext('2d'), h = sz / 2;
    const gr = g.createRadialGradient(h, h, 0, h, h, h);
    for (const [o, col] of stops) gr.addColorStop(o, col);
    g.fillStyle = gr; g.fillRect(0, 0, sz, sz);
    return c;
  }
  function ensureGlows() {
    if (GLOW_WARM) return;
    GLOW_WARM = makeRadial(256, [[0, 'rgba(255,155,60,0.42)'], [0.35, 'rgba(255,105,30,0.2)'], [0.7, 'rgba(180,55,15,0.06)'], [1, 'rgba(0,0,0,0)']]);
    GLOW_HOT = makeRadial(128, [[0, 'rgba(255,245,200,0.85)'], [0.3, 'rgba(255,160,55,0.45)'], [0.65, 'rgba(220,65,15,0.12)'], [1, 'rgba(0,0,0,0)']]);
    GLOW_CYAN = makeRadial(128, [[0, 'rgba(140,235,255,0.65)'], [0.45, 'rgba(40,175,255,0.22)'], [1, 'rgba(0,0,0,0)']]);
    GLOW_VIOLET = makeRadial(128, [[0, 'rgba(190,130,255,0.55)'], [0.5, 'rgba(110,50,220,0.18)'], [1, 'rgba(0,0,0,0)']]);
    GLOW_GREEN = makeRadial(128, [[0, 'rgba(130,255,120,0.55)'], [0.5, 'rgba(50,190,60,0.18)'], [1, 'rgba(0,0,0,0)']]);
    GLOW_RED = makeRadial(128, [[0, 'rgba(255,70,40,0.6)'], [0.5, 'rgba(180,25,15,0.18)'], [1, 'rgba(0,0,0,0)']]);
    // Soft volumetric flashlight cone
    const cr = 256, cc = mk(cr * 2, cr * 2), cg = cc.getContext('2d');
    const cgr = cg.createRadialGradient(cr, cr, 10, cr, cr, cr);
    cgr.addColorStop(0, 'rgba(255,244,214,0.22)');
    cgr.addColorStop(0.45, 'rgba(235,232,215,0.10)');
    cgr.addColorStop(1, 'rgba(200,215,230,0)');
    cg.fillStyle = cgr;
    cg.beginPath(); cg.moveTo(cr, cr); cg.arc(cr, cr, cr, -0.44, 0.44); cg.closePath(); cg.fill();
    BEAM_CONE = cc;
  }

  // ---- Atmospheric drifting embers & mist motes (client-side cosmetic only)
  const MOTES = [];
  for (let i = 0; i < 65; i++) {
    MOTES.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.35) * 24,
      vy: -8 - Math.random() * 26,
      s: 0.9 + Math.random() * 2.2,
      ph: Math.random() * TAU,
      ember: i < 42,
    });
  }

  // ---- Ground painting
  function paintGroundImg(r, g) {
    g.globalAlpha = 1;
    if (READY.ground) {
      g.drawImage(IMGS.ground, 0, 0, W, H);
      // Subtle warm hearth scorch right under the campfire
      const gr = g.createRadialGradient(FIRE.x, FIRE.y, 8, FIRE.x, FIRE.y, 120);
      gr.addColorStop(0, 'rgba(18,10,6,0.58)');
      gr.addColorStop(0.55, 'rgba(24,14,8,0.22)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(FIRE.x, FIRE.y, 120, 0, TAU); g.fill();
    } else {
      // Rich dark forest fallback while image streams in
      g.fillStyle = '#1d2419'; g.fillRect(0, 0, W, H);
      const gr = g.createRadialGradient(FIRE.x, FIRE.y, 30, FIRE.x, FIRE.y, 420);
      gr.addColorStop(0, '#3a3022'); gr.addColorStop(1, '#181e15');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
  }

  // ---- Structure sprite mapping
  function turretHeadKey(gun) {
    if (!gun) return 't_auto';
    if (gun === 'minigun' || gun === 'smg') return 't_minigun';
    if (gun === 'sniper' || gun === 'rail' || gun === 'arc' || gun === 'cryo') return 't_rail';
    if (gun === 'flamer' || gun === 'launcher' || gun === 'saw') return 't_flame';
    return 't_auto';
  }

  // Map structure id -> base sprite key
  const STRUCT_KEY = {
    wood: 's_wood', steel: 's_steel', bunker: 's_bunker', sandbag: 's_sandbag',
    gate: 's_gate', fence: 's_fence', wire: 's_wire', beartrap: 's_beartrap',
    mine: 's_mine', spikes: 's_spikes', lamp: 's_lamp', medic: 's_medic',
    lure: 's_lure', ward: 's_ward', tesla: 's_tesla', cannon: 's_cannon',
    phoenix: 's_phoenix', gravity: 's_gravity', napalm: 's_napalm',
    leviathan: 's_leviathan', hellmouth: 's_hellmouth', sunlance: 's_sunlance',
    camp: 'campfire',
  };

  // Gun-turret accent tint badge colors so each turret type is instantly distinguishable
  const GUN_ACCENT = {
    pistol: '#cfd6de', smg: '#ffbe4f', shotgun: '#ff7440', rifle: '#88c8ff',
    sniper: '#e8f4ff', flamer: '#ff5a1f', cryo: '#6ce8ff', launcher: '#a4e84c',
    saw: '#ff9640', minigun: '#ffd23f', arc: '#78d8ff', rail: '#b896ff',
  };

  function makeStructIcon(id) {
    const cv = mk(CELL * 2, CELL * 2), g = cv.getContext('2d');
    const isGunT = id === 'turret' || id.startsWith('gt_');
    const key = isGunT ? 's_turret_base' : STRUCT_KEY[id];
    if (key && READY[key]) {
      g.drawImage(IMGS[key], 2, 2, CELL * 2 - 4, CELL * 2 - 4);
      if (isGunT) {
        const def = GD.STRUCTS[id];
        const hk = turretHeadKey(def && def.gun);
        if (READY[hk]) {
          g.save(); g.translate(CELL, CELL); g.rotate(-Math.PI / 4);
          g.drawImage(IMGS[hk], -CELL * 0.9, -CELL * 0.9, CELL * 1.8, CELL * 1.8);
          g.restore();
        }
      }
      return cv;
    }
    return null;
  }

  // ---- Draw a structure with grounded shadow, painted sprite, rotating heads & dynamic FX
  function drawStruct(r, c, s, alpha, noBase) {
    const def = GD.STRUCTS[s.id];
    if (!def) return false;
    const isGunT = s.id === 'turret' || s.id.startsWith('gt_');
    const key = isGunT ? 's_turret_base' : STRUCT_KEY[s.id];

    // Special procedural-enhanced structures without bespoke PNGs (mud, trail, torch, husk)
    if (s.id === 'mud' || s.id === 'trail' || s.id === 'torch' || s.id === 'husk') {
      if (s.id === 'torch') {
        const a0 = c.globalAlpha;
        c.globalAlpha = alpha === undefined ? 1 : alpha;
        c.fillStyle = 'rgba(0,0,0,0.45)';
        c.beginPath(); c.ellipse(s.x + 2, s.y + 3, 10, 8, 0, 0, TAU); c.fill();
        c.fillStyle = '#2d241c'; c.strokeStyle = '#5c4b3a'; c.lineWidth = 2;
        c.beginPath(); c.arc(s.x, s.y, 7.5, 0, TAU); c.fill(); c.stroke();
        const fl = 1 + 0.14 * Math.sin(r.time * 14 + s.x);
        c.fillStyle = '#ff8a28'; c.beginPath(); c.arc(s.x, s.y, 4.5 * fl, 0, TAU); c.fill();
        c.fillStyle = '#fff0b8'; c.beginPath(); c.arc(s.x, s.y, 2.2 * fl, 0, TAU); c.fill();
        c.globalAlpha = a0;
        return true;
      }
      return false; // let classic draw mud, blood trail, wyrm husk cleanly
    }

    if (!key || !READY[key]) return false;

    const a0 = c.globalAlpha;
    const al = alpha === undefined ? 1 : alpha;
    c.globalAlpha = al;

    const x = s.x, y = s.y;
    const big = (s.id === 'leviathan' || s.id === 'hellmouth' || s.id === 'phoenix' || s.id === 'sunlance') ? 1.28
      : (s.id === 'tesla' || s.id === 'cannon' || s.id === 'napalm' || s.id === 'gravity' || isGunT) ? 1.12
      : (s.id === 'wood' || s.id === 'steel' || s.id === 'bunker' || s.id === 'sandbag' || s.id === 'gate' || s.id === 'fence') ? 1.06
      : 1.0;
    const sz = CELL * big;

    // 1. Grounded drop shadow for solid structures
    if (!noBase && def.block && al > 0.7) {
      c.fillStyle = 'rgba(0,0,0,0.48)';
      if (def.wall) {
        c.fillRect(s.cx * CELL + 3, s.cy * CELL + 5, CELL, CELL);
      } else {
        c.beginPath(); c.ellipse(x + 3, y + 5, sz * 0.44, sz * 0.38, 0, 0, TAU); c.fill();
      }
    }

    // 2. Base sprite (or rotating superweapon)
    if (!noBase) {
      if (s.id === 'leviathan' || s.id === 'hellmouth' || s.id === 'napalm') {
        // Pedestal base underneath directional artillery
        if (READY.s_turret_base) c.drawImage(IMGS.s_turret_base, x - sz * 0.46, y - sz * 0.46, sz * 0.92, sz * 0.92);
        c.save(); c.translate(x, y); c.rotate(s.ang || 0);
        const kick = s.flash > 0 ? -4 : 0;
        c.drawImage(IMGS[key], -sz * 0.56 + kick, -sz * 0.52, sz * 1.12, sz * 1.04);
        c.restore();
      } else if (s.id === 'lamp') {
        c.save(); c.translate(x, y); c.rotate((s.ang || 0) - Math.PI / 2);
        c.drawImage(IMGS[key], -sz * 0.5, -sz * 0.5, sz, sz);
        c.restore();
      } else {
        c.drawImage(IMGS[key], x - sz * 0.5, y - sz * 0.5, sz, sz);
      }
    }

    // 3. Rotating weapon head for gun turrets
    if (isGunT) {
      const gun = def.gun;
      const hk = turretHeadKey(gun);
      if (READY[hk]) {
        const kick = s.flash > 0 ? -3 : 0;
        c.save(); c.translate(x, y); c.rotate(s.ang || 0);
        const hsz = CELL * 1.18;
        c.drawImage(IMGS[hk], -hsz * 0.45 + kick, -hsz * 0.5, hsz, hsz);
        // Subtle color-coded tactical ring so players can tell turret ammo types at a glance
        if (gun && GUN_ACCENT[gun]) {
          c.strokeStyle = GUN_ACCENT[gun];
          c.globalAlpha = al * 0.72;
          c.lineWidth = 2;
          c.beginPath(); c.arc(-2, 0, 6.5, 0, TAU); c.stroke();
        }
        c.restore();
        c.globalAlpha = al;
      }
    }

    // 4. Special animated overlays (aim arcs, charge rings, gravity swirl, phoenix flames, EMP offline)
    if (s.id === 'phoenix') {
      const k = alpha === undefined ? (s.chargeK || 0) : 0.35, t = r.time;
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const h = (8 + 18 * k) * (1 - i * 0.2) * (1 + 0.14 * Math.sin(t * (9 + i) + i));
        c.fillStyle = ['rgba(220,70,20,0.55)', 'rgba(255,145,45,0.6)', 'rgba(255,210,100,0.65)', 'rgba(255,248,215,0.85)'][i];
        c.beginPath(); c.ellipse(x, y - h * 0.35, (6 + 7 * k) * (1 - i * 0.18), h, 0, 0, TAU); c.fill();
      }
      if (k >= 1 && alpha === undefined) {
        c.fillStyle = 'rgba(255,225,130,' + (0.2 + 0.12 * Math.sin(t * 7)) + ')';
        c.beginPath(); c.arc(x, y, 38, 0, TAU); c.fill();
      }
      c.restore();
    } else if (s.id === 'gravity') {
      const t = r.time;
      c.save(); c.translate(x, y);
      if (alpha === undefined) {
        c.strokeStyle = 'rgba(165,120,255,' + (0.14 + 0.06 * Math.sin(t * 3)) + ')';
        c.lineWidth = 2; c.setLineDash([4, 10]); c.lineDashOffset = t * 32;
        c.beginPath(); c.arc(0, 0, def.range, 0, TAU); c.stroke(); c.setLineDash([]);
      }
      c.globalCompositeOperation = 'lighter';
      c.rotate(-t * 2.8);
      for (let k = 0; k < 3; k++) {
        c.rotate(TAU / 3);
        c.strokeStyle = 'rgba(195,150,255,0.75)'; c.lineWidth = 2;
        c.beginPath();
        for (let i = 0; i <= 10; i++) {
          const a = i * 0.35, rad = 3 + i * 1.25;
          i ? c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        c.stroke();
      }
      c.restore();
    } else if (s.id === 'hellmouth' || s.id === 'leviathan') {
      if (alpha === undefined && s.aiming) {
        r.drawArc(c, x, y, s.ang || 0, def, 0.95);
        c.font = 'bold 14px "Segoe UI", sans-serif'; c.textAlign = 'center';
        const txt = s.id === 'hellmouth' ? 'AIMING: point where it should breathe fire, click to lock' : 'AIMING: point where it should fire, click to lock';
        c.fillStyle = '#000'; c.fillText(txt, x + 1, y - 35);
        c.fillStyle = '#ffcf9a'; c.fillText(txt, x, y - 36);
      } else if (alpha === undefined && s.face !== undefined) {
        r.drawArc(c, x, y, s.face, def, r.showOwners ? 0.42 : 0.14);
      }
      if (s.id === 'hellmouth' && alpha === undefined && !s.fire) {
        const k = s.chargeK || 0;
        c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 26, 0, TAU); c.stroke();
        c.strokeStyle = k >= 1 ? `rgba(255,${185 + 60 * Math.sin(r.time * 10)},85,1)` : `rgba(255,${95 + 100 * k},30,0.95)`;
        c.lineWidth = 3; c.beginPath(); c.arc(x, y, 26, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke();
      }
    } else if (s.id === 'ward' && alpha === undefined && r.showOwners) {
      c.strokeStyle = 'rgba(232,224,204,0.28)'; c.lineWidth = 1.5; c.setLineDash([4, 8]);
      c.beginPath(); c.arc(x, y, def.wardR * CELL, 0, TAU); c.stroke(); c.setLineDash([]);
    } else if (s.id === 'sunlance' && alpha === undefined && s.beam && s.bx !== undefined) {
      c.strokeStyle = 'rgba(255,235,160,0.42)'; c.lineWidth = 1.4; c.setLineDash([2, 6]);
      c.beginPath(); c.moveTo(x, y); c.lineTo(s.bx, s.by); c.stroke(); c.setLineDash([]);
    } else if (s.id === 'medic' && alpha === undefined) {
      c.strokeStyle = 'rgba(90,240,140,' + (0.14 + 0.06 * Math.sin(r.time * 3.5)) + ')';
      c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, def.range, 0, TAU); c.stroke();
    }

    // 5. Hit flash, damage cracks, EMP stun, and turret health bar
    if (s.hitT > 0 && al > 0.7) {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.fillStyle = 'rgba(255,220,180,' + Math.min(0.45, s.hitT * 2.5) + ')';
      c.beginPath(); c.arc(x, y, sz * 0.42, 0, TAU); c.fill();
      c.restore();
    }
    if (s.emp > 0 && al > 0.7) {
      c.save(); c.strokeStyle = '#70e2ff'; c.lineWidth = 2;
      c.beginPath(); c.arc(x, y, sz * 0.46, 0, TAU); c.stroke();
      c.restore();
    }
    if (alpha === undefined && s.hp !== undefined && s.maxHp && s.hp < s.maxHp && def.hp > 1) {
      const f = clamp(s.hp / s.maxHp, 0, 1);
      const bw = 32, bx = x - bw / 2, by = y + CELL * 0.46;
      c.fillStyle = 'rgba(0,0,0,0.72)'; c.fillRect(bx - 1, by - 1, bw + 2, 5);
      c.fillStyle = f > 0.55 ? '#6ee36a' : f > 0.25 ? '#ffb54a' : '#ff4b3e';
      c.fillRect(bx, by, bw * f, 3);
    }

    c.globalAlpha = a0;
    return true;
  }

  // ---- Zombie sprite drawing
  function zombieImgKey(type) {
    if (type === 'splitling') return 'z_splitter';
    if (type === 'gorewyrm') return 'z_wyrm';
    if (type === 'wyrmseg' || type === 'goreseg') return null; // custom articulated bone/flesh segment
    return IMGS['z_' + type] ? 'z_' + type : 'z_walker';
  }

  function drawZombie(r, c, z) {
    ensureGlows();
    const rad = z.r || 13;
    const air = z.leap || 0;
    const yOff = -air * 16;
    const a0 = c.globalAlpha;
    const za = z.vis === undefined ? 1 : z.vis;
    c.globalAlpha = a0 * za;

    // Wyrm body segments: rich painted bone/flesh articulated segments
    if (z.type === 'wyrmseg' || z.type === 'goreseg') {
      const gore = z.type === 'goreseg';
      c.save(); c.translate(z.x, z.y); c.rotate(z.ang || 0);
      c.fillStyle = 'rgba(0,0,0,0.45)';
      c.beginPath(); c.ellipse(3, 5, rad * 1.1, rad * 0.95, 0, 0, TAU); c.fill();
      // Legs
      c.strokeStyle = gore ? '#5e1a14' : '#7a6c52'; c.lineWidth = Math.max(2, rad * 0.22); c.lineCap = 'round';
      const w = Math.sin(r.time * 12 + (z.id || 0)) * 0.25;
      for (const sd of [-1, 1]) {
        c.beginPath(); c.moveTo(0, sd * rad * 0.65); c.lineTo(Math.cos(w) * rad * 0.5, sd * rad * 1.45); c.stroke();
      }
      // Armored carapace plate
      c.fillStyle = gore ? '#7e221b' : '#b8a47e';
      c.strokeStyle = gore ? '#2a0907' : '#3a3020'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(0, 0, rad * 1.05, rad * 0.92, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = gore ? '#b83c2c' : '#dfd0ae';
      c.beginPath(); c.ellipse(rad * 0.15, 0, rad * 0.45, rad * 0.65, 0, 0, TAU); c.fill();
      c.restore();
      drawZombieStatus(r, c, z, rad, 0);
      c.globalAlpha = a0;
      return;
    }

    const key = zombieImgKey(z.type);
    const img = key && READY[key] ? IMGS[key] : null;
    if (!img) { c.globalAlpha = a0; return; }

    const t = r.time;
    const seed = ((z.id || 1) * 1.618) % TAU;
    const spd = z.type === 'runner' || z.type === 'splitling' ? 14 : z.type === 'boss' || z.type === 'colossus' ? 6 : 9.5;
    const wobble = Math.sin(t * spd + seed) * (z.stun > 0 ? 0.02 : 0.085);
    const stride = 1 + Math.sin(t * spd * 2 + seed) * 0.035;

    // Visual scale calibrated to zombie radius so silhouettes look imposing and readable
    const scaleMul = z.type === 'boss' ? 3.25
      : z.type === 'colossus' ? 3.15
      : z.type === 'juggernaut' || z.type === 'broodmother' ? 3.15
      : z.type === 'wyrm' || z.type === 'gorewyrm' ? 3.3
      : z.type === 'gorefly' ? 4.4
      : z.type === 'crawler' ? 3.4
      : 3.35;
    const sz = rad * scaleMul;

    c.save();
    c.translate(z.x, z.y);

    // Champion golden ring beneath feet
    if (z.champ) {
      c.strokeStyle = 'rgba(255,210,75,0.85)';
      c.lineWidth = 2.5;
      c.beginPath(); c.arc(0, 0, rad + 6, 0, TAU); c.stroke();
    }

    // Grounded soft contact shadow
    c.fillStyle = air > 0.05 ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.48)';
    c.beginPath();
    c.ellipse(3 + air * 6, 5 + air * 8, rad * (1.05 - air * 0.25), rad * (0.88 - air * 0.2), 0, 0, TAU);
    c.fill();

    // Subtle colored ground aura for special zombies
    if (z.type === 'bloater') {
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.25;
      c.drawImage(GLOW_GREEN, -rad * 2, -rad * 2, rad * 4, rad * 4);
      c.restore();
    } else if (z.type === 'disruptor') {
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.28;
      c.drawImage(GLOW_CYAN, -rad * 2, -rad * 2, rad * 4, rad * 4);
      c.restore();
    } else if (z.type === 'gravecaller') {
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.3;
      c.drawImage(GLOW_VIOLET, -rad * 2.2, -rad * 2.2, rad * 4.4, rad * 4.4);
      c.restore();
    } else if (z.type === 'boss') {
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.24;
      c.drawImage(GLOW_RED, -rad * 2.1, -rad * 2.1, rad * 4.2, rad * 4.2);
      c.restore();
    }

    c.translate(0, yOff);
    c.rotate((z.ang || 0) + wobble);
    c.scale(stride, 2 - stride);

    // Gorewyrm crimson tint over bonewyrm head
    if (z.type === 'gorewyrm') {
      c.filter = 'sepia(1) hue-rotate(-45deg) saturate(2.6) brightness(0.88)';
    } else if (z.hitT > 0.01) {
      c.filter = 'brightness(1.75) contrast(1.1)';
    } else if (z.chill > 0) {
      c.filter = 'hue-rotate(165deg) saturate(1.4) brightness(1.15)';
    }

    c.drawImage(img, -sz / 2, -sz / 2, sz, sz);
    c.filter = 'none';
    c.restore();

    drawZombieStatus(r, c, z, rad, yOff);
    c.globalAlpha = a0;
  }

  function drawZombieStatus(r, c, z, rad, yOff) {
    // Burning flames on zombie
    if (z.burn > 0) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const fl = 0.85 + 0.25 * Math.sin(r.time * 16 + (z.id || 0));
      c.fillStyle = 'rgba(255,120,30,0.65)';
      c.beginPath(); c.arc(z.x, z.y + yOff - 2, rad * 0.72 * fl, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,225,110,0.7)';
      c.beginPath(); c.arc(z.x, z.y + yOff - 4, rad * 0.36 * fl, 0, TAU); c.fill();
      c.restore();
    }
    // Stunned / shock-immune crackle ring
    if (z.stun > 0 || z.stunImm > 0) {
      c.save();
      c.strokeStyle = z.stun > 0 ? '#7ae4ff' : 'rgba(110,180,255,0.55)';
      c.lineWidth = z.stun > 0 ? 2.2 : 1.5;
      c.beginPath(); c.arc(z.x, z.y + yOff, rad + 4, 0, TAU); c.stroke();
      c.restore();
    }
    // Exposed (Flood Lamp) gold ring
    if (z.lit) {
      c.strokeStyle = 'rgba(255,220,90,0.75)'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(z.x, z.y + yOff, rad + 3, 0, TAU); c.stroke();
    }
    // Enraged (Screamer buff) crimson pulse
    if (z.enraged > 0) {
      c.strokeStyle = 'rgba(255,60,45,0.75)'; c.lineWidth = 2;
      c.beginPath(); c.arc(z.x, z.y + yOff, rad + 5, 0, TAU); c.stroke();
    }
    // Health bar for damaged tough zombies & bosses
    if (z.hp < z.maxHp && (z.maxHp >= 140 || z.champ)) {
      const f = clamp(z.hp / z.maxHp, 0, 1);
      const bw = Math.max(24, Math.min(72, rad * 2.1));
      const bx = z.x - bw / 2, by = z.y + yOff - rad - 10;
      c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillRect(bx - 1, by - 1, bw + 2, 5);
      c.fillStyle = z.type === 'boss' || z.type === 'colossus' ? '#ff3b30' : '#ff6a3a';
      c.fillRect(bx, by, bw * f, 3);
    }
  }

  // ---- Survivor sprite drawing
  function drawPlayer(r, c, p) {
    const key = ((p.idx || 0) % 2 === 0) ? 'player_1' : 'player_2';
    const img = READY[key] ? IMGS[key] : null;

    c.save();
    c.translate(p.x, p.y);

    if (p.down) {
      c.rotate(1.1 + (p.x % 3));
      c.fillStyle = 'rgba(110,12,10,0.68)';
      c.beginPath(); c.ellipse(0, 0, 26, 20, 0, 0, TAU); c.fill();
      if (img) {
        c.globalAlpha = 0.72;
        c.filter = 'saturate(0.4) brightness(0.7)';
        c.drawImage(img, -24, -24, 48, 48);
        c.filter = 'none';
      }
      c.restore();
      return;
    }

    // Player color tactical locator ring under feet so co-op players are 100% readable
    c.strokeStyle = p.color || '#ffb54a';
    c.lineWidth = 2.4;
    c.globalAlpha = 0.85;
    c.beginPath(); c.arc(0, 0, 18.5, 0, TAU); c.stroke();
    c.globalAlpha = 0.14;
    c.fillStyle = p.color || '#ffb54a';
    c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill();
    c.globalAlpha = 1;

    // Grounded shadow
    c.fillStyle = 'rgba(0,0,0,0.5)';
    c.beginPath(); c.ellipse(3, 5, 17, 15, 0, 0, TAU); c.fill();

    const kick = p.flash > 0 ? -2.5 : 0;
    const bob = p.moving ? Math.sin(p.walk || 0) * 0.055 : 0;
    c.rotate((p.aim || 0) + bob);

    if (img) {
      if (p.hurtT > 0.2) c.filter = 'brightness(1.9) saturate(0.4)';
      c.drawImage(img, -27 + kick, -27, 54, 54);
      c.filter = 'none';
    } else {
      c.fillStyle = p.color || '#4fb4ff';
      c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fill();
    }

    // Muzzle flash bloom right at weapon tip
    if (p.flash > 0) {
      c.globalCompositeOperation = 'lighter';
      c.drawImage(GLOW_HOT, 10, -20, 40, 40);
      c.globalCompositeOperation = 'source-over';
    }
    c.restore();
  }

  // ---- Central Campfire Hearth (replaces classic campfire logs)
  function drawHearth(r, c) {
    ensureGlows();
    // Subtle pulsing warm glow cast onto the ground right around the hearth
    const flick = 1 + 0.06 * Math.sin(r.time * 11.5) + 0.04 * Math.sin(r.time * 6.7);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.44;
    const gr = 148 * flick;
    c.drawImage(GLOW_WARM, FIRE.x - gr, FIRE.y - gr, gr * 2, gr * 2);
    c.restore();

    // Hand-painted stone campfire hearth
    if (READY.campfire) {
      const hsz = 80;
      c.save();
      c.fillStyle = 'rgba(0,0,0,0.48)';
      c.beginPath(); c.ellipse(FIRE.x + 3, FIRE.y + 5, hsz * 0.48, hsz * 0.44, 0, 0, TAU); c.fill();
      c.drawImage(IMGS.campfire, FIRE.x - hsz / 2, FIRE.y - hsz / 2, hsz, hsz);
      c.restore();
    }
  }

  function drawFlames(r, c, fireS) {
    if (fireS <= 0) return;
    ensureGlows();
    const t = r.time;
    const flick = 1 + 0.08 * Math.sin(t * 14) + 0.05 * Math.cos(t * 8.3);

    // Outer fiery aura
    const auraR = 46 * fireS * flick;
    c.globalAlpha = 0.62;
    c.drawImage(GLOW_HOT, FIRE.x - auraR, FIRE.y - auraR, auraR * 2, auraR * 2);

    // Layered dancing flame tongues
    const cols = ['#b8280a', '#e85214', '#ff8c24', '#ffc954', '#fff5cc'];
    for (let i = 0; i < 5; i++) {
      const ph = t * (6.2 + i * 1.15) + i * 1.9;
      const rad = (17 - i * 2.5 + Math.sin(ph) * 2.8) * fireS;
      const dx = Math.sin(ph * 0.8) * (3.8 - i * 0.5);
      const dy = -i * 2.4 + Math.cos(ph * 1.1) * 2.2;
      c.globalAlpha = 0.56 + i * 0.06;
      c.fillStyle = cols[i];
      c.beginPath();
      c.ellipse(FIRE.x + dx, FIRE.y + dy, Math.max(2, rad * 0.88), Math.max(2, rad * 1.12), Math.sin(ph) * 0.25, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  // ---- Post-lighting atmospheric layer: warm firelight bounce, volumetric flashlights, drifting embers, vignette
  function drawOver(r, c, sim) {
    ensureGlows();
    const t = r.time;
    const nightAmt = clamp(r.dark || 0, 0, 1);

    c.save();
    c.globalCompositeOperation = 'lighter';

    // 1. Rich warm firelight atmospheric bloom over the camp
    const flick = 1 + 0.05 * Math.sin(t * 12.5) + 0.04 * Math.sin(t * 6.9);
    const campR = 390 * flick;
    c.globalAlpha = 0.34 + nightAmt * 0.42;
    c.drawImage(GLOW_WARM, FIRE.x - campR, FIRE.y - campR, campR * 2, campR * 2);

    // 2. Volumetric flashlight cones for alive survivors at dusk/night
    if (nightAmt > 0.12) {
      c.globalAlpha = clamp((nightAmt - 0.1) * 0.85, 0, 0.72);
      for (const p of sim.players) {
        if (p.away || p.down) continue;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.aim || 0);
        const len = 340;
        c.drawImage(BEAM_CONE, -len, -len, len * 2, len * 2);
        c.restore();
      }
    }

    // 3. Structure ambient glows (lamps, torches, campfires, tesla, phoenix, gravity, sunlance)
    for (const s of sim.structs) {
      if (s.id === 'torch' || s.id === 'camp') {
        const rad = (s.id === 'camp' ? 150 : 95) * (1 + 0.05 * Math.sin(t * 11 + s.x));
        c.globalAlpha = 0.14 + nightAmt * 0.20;
        c.drawImage(GLOW_WARM, s.x - rad, s.y - rad, rad * 2, rad * 2);
      } else if (s.id === 'tesla') {
        c.globalAlpha = 0.20 + 0.10 * Math.sin(t * 9 + s.x);
        c.drawImage(GLOW_CYAN, s.x - 54, s.y - 54, 108, 108);
      } else if (s.id === 'gravity') {
        c.globalAlpha = 0.22 + 0.08 * Math.sin(t * 5 + s.x);
        c.drawImage(GLOW_VIOLET, s.x - 62, s.y - 62, 124, 124);
      } else if (s.id === 'phoenix') {
        const k = 0.35 + 0.65 * (s.chargeK || 0);
        c.globalAlpha = 0.26 * k;
        c.drawImage(GLOW_HOT, s.x - 68 * k, s.y - 68 * k, 136 * k, 136 * k);
      } else if (s.id === 'medic') {
        c.globalAlpha = 0.14 + 0.05 * Math.sin(t * 3 + s.x);
        c.drawImage(GLOW_GREEN, s.x - 48, s.y - 48, 96, 96);
      } else if (s.id === 'lamp') {
        c.globalAlpha = 0.10 + nightAmt * 0.14;
        c.drawImage(GLOW_HOT, s.x - 54, s.y - 54, 108, 108);
      }
    }

    // 4. Drifting battlefield embers & atmospheric dust motes
    for (const m of MOTES) {
      const pulse = 0.45 + 0.55 * Math.sin(t * 4.5 + m.ph);
      if (m.ember) {
        c.globalAlpha = (0.35 + nightAmt * 0.55) * pulse;
        c.fillStyle = pulse > 0.72 ? '#ffe08a' : '#ff7b24';
        c.beginPath(); c.arc(m.x, m.y, m.s, 0, TAU); c.fill();
      } else {
        c.globalAlpha = (0.08 + nightAmt * 0.12) * pulse;
        c.fillStyle = '#c8d6e8';
        c.beginPath(); c.arc(m.x, m.y, m.s * 1.4, 0, TAU); c.fill();
      }
    }

    c.restore();

    // 5. Subtle cinematic edge vignette
    const vg = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.65);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(4,5,8,' + (0.28 + nightAmt * 0.22) + ')');
    c.fillStyle = vg;
    c.fillRect(0, 0, W, H);
  }

  function tick(r, dt) {
    const step = Math.min(dt || 0.016, 0.05);
    for (const m of MOTES) {
      m.x += (m.vx + Math.sin(r.time * 0.9 + m.ph) * 14) * step;
      m.y += m.vy * step;
      if (m.y < -12) { m.y = H + 12; m.x = Math.random() * W; }
      if (m.x < -12) m.x = W + 12;
      if (m.x > W + 12) m.x = -12;
    }
  }

  // ---- Register "ember" look
  R.LOOKS = R.LOOKS || {};
  R.LOOKS.ember = {
    hudFont: '"Cinzel", Georgia, "Palatino Linotype", serif',
    titleFont: '900 PXpx "Cinzel", Georgia, "Times New Roman", serif',
    eye: '#ff5238',
    bloodMul: 1.35,
    ownShadows: true,
    ground(r, g) {
      activeR = r;
      preloadAll();
      paintGroundImg(r, g);
    },
    sprite(r, id) {
      activeR = r;
      preloadAll();
      return makeStructIcon(id);
    },
    struct: drawStruct,
    zombie: drawZombie,
    player: drawPlayer,
    hearth: drawHearth,
    flames: drawFlames,
    over: drawOver,
    tick,
  };
})(window);
