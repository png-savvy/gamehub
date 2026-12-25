// The sets that only some roads go to: the gravel bar, the grass at Itai by night, the yard and the office at the mine (and the hospital
// corridor), and the side of the Gull while it rolls. Same rules as sets.js.
import { T, card, piece, poly, rect, disc, halo, INK, Steam, Snow, rnd, reseed } from './paper.js';
import { put, key, lamp, fill, sky, ridge, scroll, leaf, fern, Rain, swap, gull, palm, coolerCard, GREENS, RED, CREAM } from './sets.js';
import { folk, swell, flat, dirt, slide, flame, flicker, pickup, hut } from './river.js';

const text = (g, t, x, y, size, c, al = 'center') => ((g.fillStyle = c), (g.font = `${size}px 'Alfa Slab One'`), (g.textAlign = al), g.fillText(t, x, y));
const PEOPLE = [{ top: '#d9a35c', hat: '#c9a45a' }, { skirt: '#c8402f', top: '#f0d9a0', long: 1 }, { top: '#4f9a8c' }, { skirt: '#2f7d86', top: '#e8a0a0', long: 1, hair: '#8d898a' }, { top: '#8fb6d0' }, { top: '#a9b07a', hair: '#d9d6cf' }, { skirt: '#e0b03e', top: '#c8402f', long: 1 }];

// ---------- a long, thin island of stones ----------
function bar() {
  reseed(1201);
  const root = new T.Group();
  const skies = { day: sky(60, 26, '#4f7f8c', '#b9c4a0', '#f0c88c'), wet: sky(60, 26, '#2c3d4c', '#526a70', '#8a9c90'), night: sky(60, 26, '#0e1a38', '#22386a', '#4f568c', [620, 1180, 74]) };
  for (const k in skies) root.add(put(skies[k], 0, -6, -26));
  root.add(put(ridge(30, 7, 44, '#5f9484', { base: 0.42, trees: 40, tall: 120, tree: '#5f9484', repeat: 1 }), 0, -1.4, -20), put(ridge(24, 5, 56, '#2f6a56', { base: 0.42, trees: 42, tall: 150, tree: '#326f59', repeat: 1 }), 0, -1.2, -13));
  const sea = [[-10, -0.7, 1.1, 14, 9], [-7, -0.76, 1.6, 13, 8], [-4.6, -0.84, 2.1, 11, 7], [2.15, -1.12, 3.2, 8, 5]].map(([z, y, v, w, n]) => [put(swell(w, 1.05, 80, '#b8763c', { n, amp: 13 }), 0, y, z), v]);
  root.add(...sea.map((m) => m[0]));
  const stones = ['#a9a08c', '#8d8676', '#c2b594', '#7f7a70', '#b3a184'];
  const beach = card(24, 5.4, 90, (g) => {
    piece(g, 'M-1200 -40Q-700 -10 0 0Q700 -10 1200 -40L1200 -500Q600 -540 0 -530Q-600 -540 -1200 -500Z', '#9a8a6c', { lift: 0 });
    for (let i = 0; i < 900; i++) piece(g, disc((rnd() - 0.5) * 2380, -20 - rnd() * 490, 5 + rnd() * 13, 3 + rnd() * 6), stones[i % 5], { edge: 1.6 });
  }, { cast: false });
  flat(beach, 1.9);
  root.add(beach, put(card(14, 1, 100, (g) => {
    piece(g, 'M-700 20L-700 -50Q-300 -66 0 -58Q320 -50 700 -62L700 20Z', '#7d6d54', { edge: 5 });
    for (let i = 0; i < 80; i++) piece(g, disc(-690 + rnd() * 1380, -10 - rnd() * 44, 8 + rnd() * 15, 6 + rnd() * 8), stones[i % 5], { edge: 3 });
  }, { cast: false }), 0, -0.55, 1.95));
  const drift = put(card(3, 0.8, 170, (g) => {
    piece(g, 'M-130 0Q-60 -34 40 -30L118 -52L124 -44L62 -14Q0 0 -130 6Z', '#a08a70', { edge: 5 });
    piece(g, 'M20 -28L38 -66L46 -62L40 -26Z', '#a08a70', { edge: 4 });
  }), -2.6, 0, -1.2);
  root.add(drift);
  const whole = gull(190), torn = gull(190, true);
  root.add(whole, torn);
  const smoke = new Steam(26, [2.8, 1.3, -1.5, 0.4, 0.2, 0.2], { size: 1.0, rise: 0.6, drift: 0.2, life: 4, alpha: 0.42, color: '#57534c' });
  const box = put(coolerCard(0.46, 700), 0.12, 0, 0.5), rain = put(new Rain(600, 12, 6, 6), 0, 0, -0.5);
  root.add(smoke, box, rain);
  // somebody's stove, one bend away
  const far = put(new T.Group(), -4.4, 1.0, -12.6);
  const wisp = new Steam(10, [0, 0.3, 0, 0.1, 0.1, 0.1], { size: 0.8, rise: 0.4, drift: 0.25, life: 5, alpha: 0.3, color: '#c9d0e4' });
  far.add(wisp, halo(1.1, '#ffb25c', 0.7));
  root.add(far);
  fill(root, '#e6e6d0', '#7a6a58', 1);
  const hemi = root.children.at(-1);
  const sun = key(root, '#ffe0b0', 13, [-4.6, 7, 7], [0, 0.6, -0.8], { angle: 0.78 });
  return {
    root,
    wide: [0.1, 1.2, 6.1],
    fog: (e) => (e.night ? ['#2c3a62', 8, 40] : ['#a5ac98', 9, 46]),
    tick(dt, t, env) {
      const night = !!env.night, wet = !!env.rain && !night;
      swap(skies.night, night), swap(skies.wet, wet), swap(skies.day, !night && !wet), swap(rain, wet), swap(far, night), swap(box, !env.nobox);
      if (wet) rain.tick(dt, -1.6);
      if (night) wisp.tick(dt);
      for (const [m, v] of sea) slide(m, v * 0.7, dt);
      swap(whole, !env.torn), swap(torn, !!env.torn), swap(smoke, !!env.torn || wet);
      smoke.tick(dt);
      whole.prop.scale.y = 0.02;
      for (const g of [whole, torn]) (put(g, 0.7, env.torn ? -0.36 : -0.06, -1.7), g.scale.setScalar(0.86), (g.rotation.z = env.torn ? -0.16 : 0.03));
      hemi.intensity = night ? 0.78 : wet ? 0.85 : 1;
      hemi.color.set(night ? '#93a4e4' : wet ? '#b9ccd0' : '#e6e6d0');
      sun.color.set(night ? '#b9caf6' : wet ? '#c4d2d0' : '#ffe0b0');
      sun.intensity = night ? 8.5 : wet ? 9 : 13;
    },
  };
}

// ---------- the grass at Itai: three hundred metres, with trees at both ends ----------
function field() {
  reseed(1301);
  const root = new T.Group();
  const skies = { night: sky(60, 26, '#0e1a38', '#22386a', '#5a5a8c', [-640, 1200, 66]), dawn: sky(60, 26, '#5a7fa0', '#e8b9a0', '#ffd9a0') };
  for (const k in skies) root.add(put(skies[k], 0, -6, -26));
  root.add(put(ridge(32, 8, 46, '#3f6f74', { base: 0.42, trees: 46, tall: 170, tree: '#3f6f74', repeat: 1 }), 0, -1.6, -21));
  const huts = [0, 1].map((on) => (reseed(5), put(card(17, 4.4, 80, (g) => {
    hut(g, -640, 210, 130, '#c98a55', '#b0863f', on);
    hut(g, -330, 190, 120, '#4a8fae', '#c9a45a', on);
    hut(g, 560, 220, 130, '#a9b07a', '#a4703a', on);
  }, { cast: false }), 0, -0.2, -13)));
  root.add(...huts);
  reseed(61);
  const floor = flat(card(26, 18, 60, (g) => {
    piece(g, rect(-1300, -1800, 2600, 1800), '#6f9a4c', { lift: 0 });
    for (let i = 0; i < 560; i++) {
      const x = (rnd() - 0.5) * 2560, y = -rnd() * 1780, l = 14 + rnd() * 26;
      piece(g, `M${x} ${y}Q${x + 3} ${y - l * 0.6} ${x + l * 0.4} ${y - l}Q${x + 8} ${y - l * 0.4} ${x + 7} ${y}Z`, ['#8fb257', '#557f3f', '#a9c06a'][i % 3], { edge: 1 });
    }
  }, { cast: false }), 4.6);
  root.add(floor);
  // two lines of people, each with something that burns; or Vargas's lamps, with nobody holding them
  const torches = [], lamps = [];
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const z = -1.2 - i * 1.75, x = s * (2.55 - i * 0.05), m = put(new T.Group(), x, 0, z), h = 146 + ((i * 37 + s * 9) % 30);
    const f = put(flame(0.34, 150), s * -0.27, 1.62, 0.02);
    m.add(card(1.3, 2.2, 110, (g) => {
      folk(g, 0, 0, h, { ...PEOPLE[(i + (s > 0 ? 3 : 0)) % 7], f: -s, skin: ['#a8714c', '#8a5a3c', '#b87748'][i % 3] });
      piece(g, `M${s * -14} -104L${s * -31} -166L${s * -24} -168L${s * -7} -108Z`, '#6b4a35', { edge: 3 });
    }), f, put(halo(0.9, '#ff9a3c', 0.55), s * -0.27, 1.8, 0.04));
    m.f = f;
    torches.push(m);
    const l = put(new T.Group(), s * (2.2 - i * 0.04), 0, z + 0.3);
    l.add(card(0.4, 0.5, 200, (g) => (piece(g, rect(-9, -30, 18, 28, 3), '#3a3b45', { edge: 4 }), piece(g, rect(-6, -26, 12, 18, 2), '#ffe08a', { edge: 2 }), piece(g, 'M-8 -30Q0 -44 8 -30L5 -30Q0 -38 -5 -30Z', '#3a3b45', { edge: 3 }))), put(halo(0.9, '#ffe08a', 0.7), 0, 0.17, 0.03));
    lamps.push(l);
  }
  root.add(...torches, ...lamps);
  const whole = gull(190), torn = gull(190, true);
  root.add(whole, torn);
  // the trees at the end of it
  reseed(9);
  const wood = put(card(6, 6, 110, (g) => {
    for (const [x, r, k] of [[60, 34, -30], [210, 26, 20], [-60, 22, -14]]) piece(g, `M${x - r + k} -600Q${x - r} -240 ${x - r * 1.2} -50L${x - r * 2} 6L${x + r * 2} 6L${x + r * 1.2} -50Q${x + r * 0.8} -240 ${x + r + k} -600Z`, '#6b5a4c', { edge: 6 });
    for (let i = 0; i < 90; i++) leaf(g, -200 + rnd() * 460, -190 - rnd() * 330, 40 + rnd() * 54, 14 + rnd() * 9, rnd() * 6.3, GREENS[i % 4], { edge: 3 });
    for (let i = 0; i < 6; i++) fern(g, -160 + i * 80, 0, 60 + rnd() * 30, 7, GREENS);
  }), 3.2, 0, -1.9);
  root.add(wood);
  // the clinic, with half a plane in it
  const clinic = put(card(5.2, 3.8, 150, (g) => {
    const e = { edge: 6 };
    piece(g, rect(-200, -236, 400, 238), '#efe6cc', { ...e, fade: [200, 0, -200, 0, 'rgba(255,255,240,.2)', 'rgba(40,20,40,.45)'] });
    piece(g, 'M-236 -226L0 -338L236 -226Z', '#b9572f', e);
    piece(g, rect(74, -152, 74, 154), '#4f6d5c', { edge: 5 });
    piece(g, disc(138, -74, 4), '#e0b03e', { edge: 2 });
    piece(g, rect(56, -200, 112, 36, 2), CREAM, { edge: 4 });
    text(g, 'CLÍNICA', 112, -175, 22, '#b32f24');
    piece(g, rect(-10, -270, 14, 44), '#d43a35', { edge: 3 }), piece(g, rect(-25, -255, 44, 14), '#d43a35', { edge: 0 });
    piece(g, 'M-200 -190L-140 -206L-96 -170L-60 -178L-44 -120L-70 -84L-52 -40L-100 -20L-140 -34L-200 -18Z', '#17110f', { edge: 5 });
    for (const [x, y, a] of [[-120, -10, 0.2], [-40, -8, -0.3], [-170, -6, 0.5], [-70, -26, 0.9], [-10, -5, 0.1]]) (g.save(), g.translate(x, y), g.rotate(a), piece(g, rect(-17, -9, 34, 17, 2), '#d9cba6', { edge: 3 }), g.restore());
  }), 1.9, 0, -2.4);
  const across = put(card(3.8, 1.5, 150, (g) => piece(g, 'M-180 -20L-150 -96L120 -112L176 -86L164 -50Z', RED, { edge: 6, fade: [0, -112, 0, -20, 'rgba(255,220,170,.3)', 'rgba(50,0,20,.5)'] })), 2.55, 0.1, -1.35);
  across.rotation.z = 0.1;
  const dust = new Steam(18, [1.0, 0.5, -1.4, 1.8, 0.4, 0.3], { size: 1.0, rise: 0.25, life: 3.6, alpha: 0.3, color: '#d9cba6' });
  root.add(clinic, across, dust);
  const hat = put(card(1.4, 1.6, 170, (g) => {
    for (const x of [-46, 40]) piece(g, rect(x, -104, 9, 106), '#8a5a34', { edge: 4 });
    for (const y of [-84, -44]) piece(g, `M-70 ${y}L70 ${y - 5}L70 ${y + 4}L-70 ${y + 9}Z`, '#a4703f', { edge: 4 });
    piece(g, 'M10 -104Q42 -120 76 -106L74 -101Q42 -108 12 -98Z', '#f3e6c8', { edge: 3 }), piece(g, 'M24 -108Q26 -130 43 -130Q60 -130 62 -110Z', '#f3e6c8', { edge: 3 }), piece(g, 'M25 -111Q43 -118 62 -113L62 -109Q43 -113 25 -106Z', '#17110f', { edge: 0 });
  }), -2.5, 0, -0.7);
  root.add(hat);
  const box = put(coolerCard(0.46, 700), 0.1, 0, 0.5);
  root.add(box);
  const hemi = new T.HemisphereLight('#a4b0e4', '#5a6a48', 0.8);
  root.add(hemi);
  const sun = key(root, '#c4d0f4', 8, [4, 7, 7], [0, 0.6, -0.8], { angle: 0.78 }), warm = [lamp(root, '#ff9440', 0, -2.2, 1.7, -0.6, 8), lamp(root, '#ff9440', 0, 2.2, 1.7, -0.6, 8), lamp(root, '#ffb060', 0, 0, 1.4, 2.0, 7)];
  return {
    root,
    wide: [0.1, 1.25, 6.4],
    fog: (e) => (e.dawn ? ['#e0b8a0', 10, 46] : ['#33406c', 9, 42]),
    tick(dt, t, env) {
      const dawn = !!env.dawn;
      swap(skies.dawn, dawn), swap(skies.night, !dawn), swap(huts[0], dawn), swap(huts[1], !dawn);
      const lit = !!env.lines && !dawn;
      torches.forEach((m, i) => (swap(m, lit && !env.lamps), flicker(m.f, t, i), (m.f.scale.x *= 1), (m.position.y = Math.abs(Math.sin(t * 1.3 + i)) * 0.012)));
      lamps.forEach((m) => swap(m, lit && !!env.lamps));
      swap(whole, env.gull === 1), swap(torn, env.gull >= 2), swap(wood, env.gull === 2), swap(clinic, env.gull === 3), swap(across, env.gull === 3), swap(dust, env.gull === 3 && !dawn), swap(hat, env.gull === 3 && dawn);
      put(whole, 0.5, 0, -2.3), whole.scale.setScalar(0.86), (whole.prop.scale.y = 0.02);
      if (env.gull === 3) (put(torn, -1.4, -0.1, -2.0), torn.scale.setScalar(0.8), (torn.rotation.z = -0.07));
      else (put(torn, 1.0, 0.05, -2.3), torn.scale.setScalar(0.86), (torn.rotation.z = 0.09));
      if (dust.visible) dust.tick(dt);
      swap(box, !!env.gull && !env.nobox);
      const q = 0.86 + ((Math.floor(t * 11) * 7) % 5) * 0.06;
      warm.forEach((l, i) => (l.intensity = lit ? (i < 2 ? 5 : 3.2) * q : !dawn && env.gull === 3 ? 2.6 * q : 0));
      hemi.intensity = dawn ? 1 : 0.86;
      hemi.color.set(dawn ? '#f0d8d0' : '#a4b0e4');
      sun.color.set(dawn ? '#ffcfb0' : '#c4d0f4');
      sun.intensity = dawn ? 13 : 8;
    },
  };
}

// ---------- the mine: a yard, an office with a lit window, and a runway ----------
function mine() {
  reseed(1401);
  const root = new T.Group();
  const skies = { wet: sky(60, 26, '#26333f', '#465c62', '#7a8f86'), night: sky(60, 26, '#0c1630', '#1f3160', '#54507c', [640, 1200, 60]), dawn: sky(60, 26, '#3f9db4', '#a9d8bc', '#ffd99a', [560, 1060, 110]) };
  for (const k in skies) root.add(put(skies[k], 0, -6, -26));
  // what is left of the hill
  root.add(put(card(26, 8, 60, (g) => {
    piece(g, 'M-1300 0L-1300 -360Q-900 -560 -520 -590L240 -610Q700 -560 1300 -330L1300 0Z', '#b87c46', { edge: 7 });
    for (let i = 0; i < 6; i++) piece(g, `M${-1200 + i * 90} ${-150 - i * 62}Q0 ${-220 - i * 62} ${1180 - i * 110} ${-150 - i * 60}L${1160 - i * 110} ${-126 - i * 60}Q0 ${-190 - i * 62} ${-1180 + i * 90} ${-124 - i * 62}Z`, i % 2 ? '#96603a' : '#d39a5c', { edge: 4 });
    for (const x of [-700, -260, 420, 860]) (piece(g, `M${x} -330L${x + 110} -430L${x + 118} -420L${x + 14} -314Z`, '#4a3a34', { edge: 5 }), piece(g, rect(x + 40, -364, 8, 90), '#4a3a34', { edge: 4 }));
  }, { cast: false }), 0, -1.6, -17));
  root.add(flat(dirt('#c08050', ['#d99a62', '#94593a', '#a86a42'], { n: 260 }), 4.8));
  // the office
  const office = put(card(4.6, 3.6, 150, (g) => {
    const e = { edge: 6 };
    for (const x of [-180, 0, 176]) piece(g, rect(x - 6, -34, 12, 38), '#5b3a22', { edge: 4 });
    piece(g, rect(-200, -232, 400, 204), '#f0e6cc', { ...e, fade: [200, 0, -200, 0, 'rgba(255,255,240,.2)', 'rgba(40,20,40,.4)'] });
    for (let y = -210; y < -40; y += 20) (g.strokeStyle = 'rgba(60,30,30,.3)'), (g.lineWidth = 1.8), g.beginPath(), g.moveTo(-200, y), g.lineTo(200, y), g.stroke();
    piece(g, 'M-226 -222L-190 -292L190 -298L228 -226Z', '#4f7a5c', e);
    piece(g, rect(-150, -186, 130, 92), '#ffdf8c', { edge: 6 });
    piece(g, rect(-88, -186, 6, 92), '#7a4f32', { edge: 2 });
    piece(g, 'M-128 -94Q-128 -138 -112 -138Q-100 -138 -98 -122L-86 -94Z', '#5a4238', { edge: 0 });
    piece(g, rect(66, -190, 74, 164), '#7a4f32', { edge: 5 });
    piece(g, disc(80, -104, 4), '#e0b03e', { edge: 2 });
    for (let i = 0; i < 3; i++) piece(g, rect(54 - i * 6, -28 + i * 10, 98 + i * 12, 10), '#a4703f', { edge: 3 });
    for (const x of [-168, 176]) (piece(g, `M${x - 14} -40L${x + 14} -40L${x + 10} -10L${x - 10} -10Z`, '#b9572f', { edge: 4 }), [-10, 0, 10].forEach((q) => piece(g, disc(x + q, -50 - Math.abs(q) * 0.4, 9), '#d9486a', { edge: 3 })));
  }), -3.2, 0, -2.6), glow = put(halo(2.2, '#ffd27a', 0.7), -3.75, 1.45, -2.4);
  root.add(office, glow);
  // lamps down both sides of the runway: the far end goes dark first
  const lamps = [];
  for (let i = 0; i < 9; i++) for (const s of [0, 1]) {
    const m = put(new T.Group(), 0.4 + i * 0.62 + s * 2.6, 0, -2.6 - i * 1.5);
    m.add(card(0.4, 0.6, 130, (g) => (piece(g, rect(-3, -30, 6, 31), '#3a3b45', { edge: 3 }), piece(g, disc(0, -36, 9), '#ffe9a8', { edge: 3 }))));
    m.h = halo(0.9, '#ffe08a', 0.9);
    m.add(put(m.h, 0, 0.36, 0.05));
    m.i = i;
    lamps.push(m);
  }
  root.add(...lamps);
  const plane = gull(190);
  root.add(plane);
  const post = put(card(0.5, 2.5, 170, (g) => piece(g, 'M-10 4L-9 -216L9 -220L11 4Z', '#c08a55', { edge: 6 })), -0.5, 0, -0.1);
  root.add(post);
  // the gate, and what is behind it
  const gate = put(new T.Group(), 0, 0, 0);
  const trucks = [[-0.7, -3.2, 1], [1.7, -4.4, 1]].map(([x, z]) => { const m = put(new T.Group(), x, 0, z); m.add(pickup(140), put(halo(1.3, '#fff0b8', 1.2), 1.9, 0.83, 0.06), put(halo(2.6, '#fff0b8', 0.35), 2.1, 0.83, 0.05)); m.scale.setScalar(0.92); return m; });
  const bars = put(card(5.6, 2.6, 150, (g) => {
    for (const x of [-250, 246]) piece(g, rect(x - 9, -214, 18, 220), '#5b3a22', { edge: 6 });
    for (const y of [-176, -122, -68]) piece(g, `M-240 ${y}L236 ${y - 4}L236 ${y + 12}L-240 ${y + 16}Z`, '#a4703f', { edge: 5 });
    piece(g, 'M-236 -56L224 -184L230 -168L-232 -40Z', '#8a5a34', { edge: 5 });
    for (let x = -200; x < 230; x += 72) piece(g, rect(x, -190, 10, 164), '#8a5a34', { edge: 4 });
    piece(g, rect(196, -112, 44, 12, 2), '#8e99a4', { edge: 3 });
  }), 0.5, 0, -0.9);
  gate.add(...trucks, bars);
  root.add(gate);
  const block = put(new T.Group(), 1.3, 0, -1.5);
  block.add(pickup(200), put(halo(1.1, '#fff0b8', 1.1), 1.9, 0.83, 0.05));
  root.add(block);
  const guards = put(card(4.4, 2.2, 140, (g) => (folk(g, -140, 0, 176, { gun: 1, top: '#3a3b45', leg: '#26242c', hat: '#26242c' }), folk(g, 150, 0, 178, { gun: 1, f: -1, top: '#4a4b56', leg: '#26242c', hair: '#17110f' }))), 1.1, 0, -2.0);
  root.add(guards);
  const box = put(coolerCard(0.46, 700), 0.15, 0, 0.5), rain = put(new Rain(700, 12, 6, 6), 0, 0, -0.5);
  root.add(box, rain);
  const hemi = new T.HemisphereLight('#a9c3cc', '#7a5a44', 0.9);
  root.add(hemi);
  const sun = key(root, '#b4c8c8', 8, [4.5, 7, 7], [0, 0.6, -0.8], { angle: 0.78 }), win = lamp(root, '#ffc060', 0, -2.4, 1.5, -0.6, 8), head = lamp(root, '#fff0c0', 0, 2.2, 1.0, 0.8, 8);
  let out = 0;
  return {
    root,
    wide: [0.1, 1.25, 6.4],
    fog: (e) => (e.night ? ['#26305a', 9, 44] : e.dawn ? ['#d9d2a4', 11, 56] : ['#667a78', 9, 42]),
    tick(dt, t, env) {
      const night = !!env.night, dawn = !!env.dawn, wet = !night && !dawn;
      swap(skies.night, night), swap(skies.dawn, dawn), swap(skies.wet, wet), swap(rain, wet), swap(glow, !dawn), swap(box, !!env.box);
      if (wet) rain.tick(dt, -2);
      swap(post, !!env.post), swap(gate, !!env.gate), swap(block, !!env.block), swap(guards, !!env.guards), swap(office, !env.gate), swap(plane, !env.gate);
      if (env.gate) glow.visible = false;
      out = env.out ? out + dt : 0; // one lamp after the other
      lamps.forEach((m) => (swap(m, !env.gate), (m.h.visible = !dawn && 8 - m.i >= Math.min(env.out === 2 ? 5 : 8, out * 0.8 + (env.out === 2 ? 4 : 0)))));
      put(plane, env.near ? 1.0 : 1.6, 0, env.near ? -1.7 : -3.4), plane.scale.setScalar(0.84), (plane.rotation.z = 0);
      plane.prop.scale.y = env.turning ? 0.94 + Math.random() * 0.1 : 0.02;
      if (env.gate) (trucks.forEach((m, i) => (m.position.y = Math.abs(Math.sin(t * 9 + i)) * 0.02)), (bars.rotation.z = Math.sin(t * 13) * 0.006), (bars.position.z = -0.9 + Math.abs(Math.sin(t * 3)) * 0.04));
      hemi.intensity = night ? 0.8 : dawn ? 1.15 : 0.9;
      hemi.color.set(night ? '#8f9fe0' : dawn ? '#f0ecc8' : '#a9c3cc');
      sun.color.set(night ? '#b4c4f0' : dawn ? '#ffe2a8' : '#b4c8c8');
      sun.intensity = night ? 7.5 : dawn ? 15 : 9;
      win.intensity = night && !env.gate ? 7 : 0;
      head.intensity = env.gate || env.block ? 6 : 0;
    },
  };
}

// ---------- two rooms: Vargas's office, and a hospital corridor ----------
function room() {
  reseed(1501);
  const root = new T.Group();
  const office = new T.Group(), ward = new T.Group();
  root.add(office, ward);
  // outside the window: the yard, the lamp, and a post
  office.add(put(card(9, 5, 70, (g) => {
    const f = g.createLinearGradient(0, -500, 0, 0);
    f.addColorStop(0, '#0e1a38'), f.addColorStop(0.7, '#2a3c70'), f.addColorStop(1, '#5a4a5c');
    (g.fillStyle = f), g.fillRect(-450, -500, 900, 500);
    piece(g, 'M-450 0L-450 -150Q-200 -220 60 -200Q300 -190 450 -130L450 0Z', '#4a3a48', { edge: 5 });
    piece(g, 'M-450 0L-450 -84L450 -90L450 0Z', '#8a5c44', { edge: 4 });
  }, { glow: 0.95, cast: false }), 0, 0, -5));
  const stars = put(card(9, 2.6, 60, (g) => { for (let i = 0; i < 46; i++) piece(g, disc(-430 + rnd() * 860, -20 - rnd() * 220, 1.4 + rnd() * 1.8), '#f3f0d8', { edge: 0 }); }, { glow: 1, cast: false }), 0, 2.4, -4.9);
  const rain = put(new Rain(320, 5, 4, 1), 0, 0, -2.6);
  const tied = [0, 1].map((on) => put(card(2, 2.6, 150, (g) => {
    piece(g, 'M-9 4L-8 -206L8 -210L10 4Z', '#6b4a35', { edge: 6 });
    if (on) {
      folk(g, 4, 0, 168, { top: '#e8dcc0', leg: '#e0d2b2', hair: '#7a4a2c', skin: '#eebd9e', sleeve: '#e8dcc0' });
      for (const y of [-104, -92, -80]) piece(g, `M-16 ${y}L24 ${y - 3}L24 ${y + 3}L-16 ${y + 6}Z`, '#c9a868', { edge: 3 });
    }
  }), 0.02, 0.42, -2.7));
  office.add(stars, rain, ...tied, put(halo(2.0, '#ffd27a', 0.5), 0.5, 2.3, -2.6));
  // the wall, with its big clean window
  office.add(put(card(7.6, 3.6, 170, (g) => {
    const hole = 'M-96 -254L-96 -98L104 -98L104 -254Z';
    piece(g, new Path2D('M-380 -350L380 -350L380 10L-380 10Z' + hole), '#7f9c84', { lift: 0, gouge: 0 });
    piece(g, 'M-380 -86L380 -86L380 10L-380 10Z', '#5b3a2c', { edge: 4 });
    for (let x = -370; x < 380; x += 46) piece(g, rect(x, -80, 40, 82), '#6b4636', { edge: 2.4 });
    (g.lineWidth = 12), (g.strokeStyle = '#e8dcc0'), g.stroke(new Path2D(hole)), (g.lineWidth = 2), (g.strokeStyle = INK), g.stroke(new Path2D(hole));
    piece(g, 'M-112 -264L-60 -264Q-72 -170 -108 -100L-116 -100Z', '#c8402f', { edge: 5 }), piece(g, 'M120 -264L68 -264Q80 -170 116 -100L124 -100Z', '#c8402f', { edge: 5 });
    piece(g, 'M-122 -270L130 -272L130 -262L-122 -260Z', '#e0b03e', { edge: 4 });
    // a map of the river, a clock at eight, a certificate
    piece(g, rect(-286, -252, 118, 96, 2), '#ecdcae', { edge: 5 }), piece(g, 'M-252 -250Q-272 -210 -236 -196Q-206 -182 -222 -158L-212 -158Q-190 -186 -224 -204Q-254 -216 -240 -250Z', '#ee7d22', { edge: 3 });
    piece(g, disc(196, -220, 27), '#f3e6c0', { edge: 5 }), piece(g, rect(194.6, -240, 3, 21), INK, { edge: 0 }), piece(g, 'M195 -221L182 -210L184 -207L197 -218Z', INK, { edge: 0 });
    piece(g, rect(252, -246, 72, 54, 1), '#f7f0dc', { edge: 5 }), text(g, 'AURELIO VARGAS', 288, -224, 6.4, '#b32f24'), text(g, 'CIUDADANO DEL AÑO', 288, -212, 5, '#3a3b45');
  }), 0, 0, -1.3));
  const door = put(card(1.3, 2.7, 170, (g) => {
    piece(g, rect(-50, -224, 100, 228), '#17212c', { edge: 6 });
    piece(g, 'M-50 -224L-22 -206L-22 8L-50 4Z', '#8a5a34', { edge: 5 });
    piece(g, disc(-30, -104, 3.6), '#e0b03e', { edge: 2 });
  }), 2.75, 0, -1.2);
  office.add(door);
  // the green chair, and the table
  office.add(put(card(1.4, 1.7, 200, (g) => {
    piece(g, 'M-50 0L-54 -138Q-50 -156 -26 -156L28 -156Q50 -154 52 -138L50 0Z', '#3f7a5c', { edge: 6, fade: [0, -156, 0, 0, 'rgba(220,255,210,.25)', 'rgba(0,10,10,.5)'] });
    for (const [x, y] of [[-20, -126], [18, -126], [-20, -94], [18, -94]]) piece(g, disc(x, y, 3), '#e0b03e', { edge: 2 });
  }), 1.3, 0, -0.45));
  const table = put(card(5.2, 1.1, 200, (g) => {
    piece(g, rect(-246, -78, 492, 14, 2), '#8a4f32', { edge: 6 });
    piece(g, 'M-232 -64L232 -64L226 6L-226 6Z', '#6b3a28', { edge: 5, fade: [0, -64, 0, 0, 'rgba(255,220,170,.2)', 'rgba(10,0,5,.6)'] });
    for (const x of [-120, 0, 120]) piece(g, rect(x - 48, -54, 96, 44, 2), '#7a4632', { edge: 3 });
  }), 0, 0, 0.5);
  const set = put(card(1.5, 0.6, 340, (g) => {
    piece(g, 'M-66 0Q0 9 66 0L62 -5L-62 -5Z', '#c3ccd2', { edge: 4 });
    piece(g, 'M-16 -5Q-22 -34 -10 -40L10 -40Q22 -34 16 -5Z', '#f7f2e4', { edge: 4 }), piece(g, 'M15 -30L30 -42L33 -38L16 -20Z', '#f7f2e4', { edge: 3 }), piece(g, disc(0, -43, 4), '#f7f2e4', { edge: 3 });
    for (const x of [-46, 46]) (piece(g, `M${x - 11} -20L${x + 11} -20Q${x + 10} -5 ${x} -5Q${x - 10} -5 ${x - 11} -20Z`, '#f7f2e4', { edge: 4 }), piece(g, disc(x, -20, 9.6, 2.6), '#3a211a', { edge: 2 }));
  }), 0.55, 0.78, 0.56);
  const steam = new Steam(8, [0.5, 1.1, 0.55, 0.5, 0.05, 0.05], { size: 0.22, rise: 0.2, life: 2.2, alpha: 0.4, color: '#fff3da' });
  const box = put(coolerCard(0.46, 700), -0.62, 0.78, 0.54);
  office.add(table, set, steam, box, put(card(0.6, 1.2, 240, (g) => {
    piece(g, rect(-3, -62, 6, 62), '#b58a3c', { edge: 3 }), piece(g, disc(0, -2, 16, 5), '#b58a3c', { edge: 3 }), piece(g, 'M-24 -56L-13 -86L13 -86L24 -56Z', '#f0b84a', { edge: 4 });
  }), 1.95, 0.78, 0.45), put(halo(1.5, '#ffcf7a', 0.6), 1.95, 1.45, 0.5));

  // the corridor
  ward.add(put(card(8, 3.6, 150, (g) => {
    piece(g, rect(-400, -350, 800, 360), '#d9e0c8', { lift: 0 });
    piece(g, rect(-400, -112, 800, 122), '#7fa89a', { edge: 4 });
    piece(g, rect(-400, -122, 800, 10), '#4f7a70', { edge: 3 });
    for (const x of [-250, 235]) {
      piece(g, rect(x - 52, -226, 104, 230), '#b9c8b4', { edge: 6 });
      piece(g, rect(x - 28, -200, 56, 56, 4), '#ffe7a4', { edge: 4 });
      piece(g, rect(x + 32, -106, 10, 5), '#8e99a4', { edge: 2 });
    }
    piece(g, rect(-90, -262, 190, 36, 2), CREAM, { edge: 5 }), text(g, 'HOSPITAL SANTA RITA', 5, -238, 14.5, '#b32f24');
    piece(g, rect(-52, -200, 104, 66, 2), '#26333f', { edge: 6 });
    for (let i = 0; i < 16; i++) (g.strokeStyle = 'rgba(200,220,235,.6)'), (g.lineWidth = 1.4), g.beginPath(), g.moveTo(-46 + rnd() * 92, -196 + rnd() * 30), g.lineTo(-50 + rnd() * 92, -166 + rnd() * 26), g.stroke();
    piece(g, disc(140, -240, 21), '#f3e6c0', { edge: 5 }), piece(g, rect(138.8, -240, 2.6, 16), INK, { edge: 0 }), piece(g, 'M139 -241L130 -228L132 -226L142 -239Z', INK, { edge: 0 });
    piece(g, rect(300, -196, 60, 46, 1), '#f7f0dc', { edge: 4 }), text(g, 'SILENCIO', 330, -168, 11, '#27506a');
  }), 0, 0, -1.3));
  ward.add(put(card(4.4, 1, 190, (g) => {
    piece(g, rect(-200, -52, 400, 12, 2), '#a4703f', { edge: 5 }), piece(g, rect(-200, -96, 400, 18, 2), '#a4703f', { edge: 5 });
    for (const x of [-186, -4, 178]) piece(g, rect(x, -96, 9, 98), '#5b6a62', { edge: 4 });
  }), 0, 0, -0.35));
  const cold = put(coolerCard(0.46, 700, 19), 1.75, 0.46, 0.02);
  ward.add(cold, put(halo(1.7, '#eaf4d8', 0.6), 0, 3.0, -0.6));

  const floors = [['#7a5240', '#8d6250', '#6b4636', office], ['#b9b49c', '#a49f88', '#c9c4ac', ward]].map(([a, b, c, to], k) => {
    const m = flat(card(14, 8, 80, (g) => {
      piece(g, rect(-700, -800, 1400, 800), a, { lift: 0 });
      if (k) for (let i = 0; i < 14; i++) for (let j = 0; j < 8; j++) (i + j) % 2 && piece(g, rect(-700 + i * 100, -800 + j * 100, 100, 100), b, { edge: 1 });
      else for (let i = 0; i < 24; i++) piece(g, rect(-700, -800 + i * 34, 1400, 32), i % 2 ? b : c, { edge: 2 });
    }, { cast: false }), 5);
    to.add(m);
    return m;
  });
  const hemi = new T.HemisphereLight('#ffe9c4', '#5a3f34', 0.8);
  root.add(hemi);
  const top = key(root, '#ffd9a0', 11, [2.4, 4.6, 5.2], [0, 1, -0.4], { angle: 0.62 }), desk = lamp(root, '#ffb85c', 0, 1.8, 1.6, 1.1, 6);
  return {
    root,
    wide: [0.05, 1.28, 5.4],
    fog: (e) => (e.ward ? ['#c9d0b8', 10, 40] : ['#4a3a34', 9, 40]),
    tick(dt, t, env) {
      const w = !!env.ward;
      swap(ward, w), swap(office, !w);
      swap(rain, !w && !env.clear), swap(stars, !!env.clear), swap(tied[1], !!env.tied), swap(tied[0], !env.tied);
      if (rain.visible) rain.tick(dt, -0.8);
      swap(steam, !env.late), swap(box, !env.nobox), swap(door, !!env.open);
      if (steam.visible) steam.tick(dt);
      const q = 0.96 + ((Math.floor(t * 9) * 7) % 5) * 0.015;
      hemi.color.set(w ? '#eef4dc' : '#ffe9c4');
      hemi.intensity = w ? 1.05 : env.late ? 0.55 : 0.78;
      top.color.set(w ? '#f4f6dc' : '#ffd9a0');
      top.intensity = w ? 11 : env.late ? 6 : 10;
      desk.intensity = w ? 0 : 5 * q;
    },
  };
}

// ---------- the side of the Gull while she rolls, with the door open ----------
function pass() {
  reseed(1601);
  const root = new T.Group();
  const haze = put(sky(60, 26, '#51707a', '#a9ab8c', '#e2b277'), 0, -5, -26);
  root.add(haze);
  const back = [[put(ridge(26, 7, 46, '#5f8f84', { base: 0.42, trees: 40, tall: 130, tree: '#5f8f84', repeat: 2 }), 0, -1.2, -19), 2.4], [put(ridge(20, 4.4, 60, '#2c6a52', { base: 0.36, trees: 40, tall: 130, tree: '#2f7054', repeat: 2 }), 0, -0.7, -11), 6]];
  root.add(...back.map((m) => m[0]));
  const ground = card(12, 7, 80, (g) => {
    piece(g, rect(-600, -700, 1200, 700), '#d98a4e', { lift: 0 });
    for (let i = 0; i < 110; i++) {
      const x = -600 + rnd() * 1060, y = -rnd() * 690, l = 60 + rnd() * 130;
      piece(g, `M${x} ${y}Q${x + l / 2} ${y - 5} ${x + l} ${y}Q${x + l / 2} ${y + 5} ${x} ${y}Z`, i % 3 ? '#b8683a' : '#f0b36c', { lift: 0 });
    }
  }, { repeat: 2, cast: false });
  flat(ground, 4);
  root.add(ground);
  const plane = new T.Group();
  // inside, seen through the door
  plane.add(put(card(2.6, 2.6, 130, (g) => {
    piece(g, rect(-120, -250, 240, 250), '#4a4038', { lift: 0 });
    for (const x of [-70, 0, 70]) piece(g, rect(x - 3, -250, 6, 250), '#6f6250', { edge: 3 });
    piece(g, rect(-100, -60, 70, 60, 6), '#8d5836', { edge: 4 });
  }, { cast: false }), 0.1, 0.62, -0.75));
  const DOOR = 'M-52 -262L-52 -74L72 -74L72 -262Q72 -274 60 -274L-40 -274Q-52 -274 -52 -262Z';
  plane.add(put(card(10.5, 4.6, 130, (g) => {
    const body = 'M-520 -300Q-300 -330 -80 -334L330 -330Q440 -318 520 -262L520 -120Q420 -66 250 -58Q-120 -52 -320 -92L-520 -140Z';
    piece(g, new Path2D(body + DOOR), CREAM, { edge: 6, gouge: 0 });
    g.save(), g.clip(new Path2D('M-600 -460L600 -460L600 0L-600 0Z' + DOOR), 'evenodd'), g.clip(new Path2D(body));
    piece(g, 'M-540 -206L540 -196L540 0L-540 0Z', RED, { edge: 5, fade: [0, -206, 0, -50, 'rgba(255,190,130,.22)', 'rgba(50,0,30,.5)'] });
    piece(g, 'M-540 -190L540 -180L540 -172L-540 -182Z', CREAM, { lift: 0 });
    g.restore();
    for (const x of [-330, -205, 176]) piece(g, rect(x, -292, 74, 70, 16), '#26414e', { edge: 5, fade: [x, -292, x + 74, -222, 'rgba(255,230,170,.6)', 'rgba(20,40,70,.3)'] });
    piece(g, 'M330 -300L420 -296Q470 -276 500 -238L330 -230Z', '#26414e', { edge: 5 });
    (g.lineWidth = 9), (g.strokeStyle = '#8c3026'), g.stroke(new Path2D(DOOR)), (g.lineWidth = 2), (g.strokeStyle = INK), g.stroke(new Path2D(DOOR));
    text(g, 'GULL', -270, -122, 62, CREAM);
    piece(g, rect(-60, -76, 140, 9), '#8e99a4', { edge: 4 });
  }, { cast: false }), 0, 0, -0.42));
  // the wing over us, its strut, and the wheel
  plane.add(put(card(7, 1.2, 110, (g) => piece(g, 'M-330 -40L-300 -96L300 -100Q336 -92 330 -60L300 -30Z', RED, { edge: 6, fade: [0, -100, 0, -30, 'rgba(255,200,140,.25)', 'rgba(50,0,20,.4)'] })), 1.1, 3.0, 0.1));
  plane.add(put(card(1.6, 2.8, 120, (g) => piece(g, 'M50 -262L62 -262L-24 0L-36 0Z', '#e0d2ac', { edge: 5 })), 2.1, 0.8, -0.1));
  const wheel = put(card(0.9, 0.9, 200, (g) => {
    piece(g, disc(0, 0, 36), '#2c2a30', { edge: 6 }), piece(g, disc(0, 0, 16), '#b9b2a2', { edge: 4 });
    for (let i = 0; i < 5; i++) piece(g, disc(Math.cos(i * 1.257) * 9, Math.sin(i * 1.257) * 9, 2.4), INK, { edge: 0 });
  }, { ay: 0.45 }), 2.0, 0.36, -0.2);
  plane.add(wheel);
  root.add(plane);
  const dust = new Steam(26, [-1.6, 0.15, 0.2, 5, 0.2, 0.6], { size: 0.9, rise: 0.25, drift: -2.2, life: 1.8, alpha: 0.3, color: '#e8b98a' });
  root.add(dust);
  fill(root, '#f0e2c0', '#8a5f44', 1.05);
  key(root, '#f8dcae', 12, [-4.5, 6.5, 7], [0, 0.9, -0.5], { angle: 0.75 });
  return {
    root,
    wide: [0.05, 1.42, 6.2],
    fog: () => ['#b9ac84', 10, 50],
    roll: (e, t) => Math.sin(t * 7.3) * 0.006,
    tick(dt, t) {
      for (const [m, v] of back) slide(m, v, dt);
      scroll(ground, (dt * 7) / 12);
      plane.position.y = Math.abs(Math.sin(t * 8.1)) * 0.035;
      wheel.rotation.z = -t * 17;
      dust.tick(dt);
    },
  };
}

export const SETS = { bar, field, mine, room, pass };
