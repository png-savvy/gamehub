// The wilder sets: the roof, the outside step, the gap between two carriages, the engine's cab and the border river.
import { T, card, piece, poly, rect, disc, halo, Steam, Snow, rnd, reseed } from './paper.js';
import { put, key, lamp, fill, sky, ridge, scroll, wood, carriage } from './sets.js';

const flat = (m, z) => ((m.rotation.x = -Math.PI / 2), (m.position.z = z), m);
// the mountains going by outside; run() moves them
function country(root, low = -2.4) {
  const strips = [
    [put(ridge(32, 11, 50, '#6a72a8', { base: 0.58, edgeW: 8, repeat: 2 }), 0, low - 1.6, -20), 0.3],
    [put(ridge(26, 7, 60, '#3f4a86', { base: 0.5, trees: 60, tall: 120, tree: '#38427b', edgeW: 6, repeat: 2 }), 0, low - 1.4, -13), 1.0],
    [put(ridge(20, 4.6, 80, '#27316a', { base: 0.42, trees: 40, tall: 170, tree: '#222b5f', edgeW: 5, repeat: 2 }), 0, low - 0.8, -7), 3.0],
  ];
  root.add(put(sky(60, 26, '#0a1030', '#26336c', '#6b6fa8', [-820, 1750, 120]), 0, -6, -24), ...strips.map((s) => s[0]));
  return (v, dt) => { for (const [m, s] of strips) scroll(m, (s * v * dt) / m.geometry.parameters.width); };
}

function roof() {
  reseed(103);
  const root = new T.Group(), run = country(root);
  // the curved top of the carriage they stand on, and the wall under it
  const top = new T.Group();
  top.add(put(card(24, 2.4, 100, (g) => {
    piece(g, rect(-1200, -238, 2400, 60), '#2f2838', { edge: 4, fade: [0, -238, 0, -178, 'rgba(225,232,255,.55)', 'rgba(0,0,0,.1)'] });
    piece(g, rect(-1200, -182, 2400, 182), '#5a1f2b', { edge: 3 });
    for (const y of [-172, -30]) piece(g, rect(-1200, y, 2400, 4), '#d3a24a', { lift: 0.4 });
    for (let x = -1150; x < 1200; x += 135) (piece(g, rect(x, -150, 104, 116, 9), '#7a3a2c', { edge: 2 }), piece(g, rect(x + 7, -143, 90, 102, 6), '#ffc277', { lift: 0 }), piece(g, rect(x + 7, -143, 26, 102, 4), '#8a2f33', { lift: 0 }));
  }), 0, -2.36, 0.5));
  top.add(flat(card(24, 3, 80, (g) => { piece(g, rect(-1200, -300, 2400, 300), '#3a3246', { lift: 0 }); for (let i = 0; i < 60; i++) piece(g, disc((rnd() - 0.5) * 2300, -rnd() * 290, 40 + rnd() * 120, 8 + rnd() * 16), i % 2 ? '#dfe6fb' : '#c3cdee', { lift: 0.6, edge: 2 }); }, { cast: false }), 0.52));
  for (const x of [-3.4, 0.1, 3.6]) top.add(put(card(0.6, 0.6, 260, (g) => { piece(g, 'M-14 0L-10 -34L10 -34L14 0Z', '#2a2230', { edge: 3 }); piece(g, 'M-22 -34Q0 -56 22 -34Z', '#3a3046', { edge: 3 }); }), x, 0, -0.9));
  root.add(top);
  // the hill with the hole in it. The moves bring it in from the right
  const tunnel = card(16, 11, 70, (g) => {
    const hill = new Path2D('M-60 0L-60 -330Q40 -760 300 -900Q560 -1010 800 -1060L800 0Z');
    piece(g, hill, '#1f2752', { edge: 8, edgeColor: 'rgba(235,242,255,.85)' });
    for (let i = 0; i < 16; i++) { const y = -250 - i * 6; piece(g, rect(-62 + (i % 2) * 14, -i * 24 - 20, 44, 21, 2), ['#6a6688', '#5d5a7a', '#747092'][i % 3], { edge: 2 }); }
    piece(g, 'M-40 0L-40 -300Q60 -330 160 -300L800 -300L800 0Z', '#05060f', { lift: 0 });
    piece(g, 'M-74 -306Q60 -352 210 -306L210 -334Q60 -384 -74 -334Z', '#8d90b4', { edge: 4, edgeColor: 'rgba(240,245,255,.85)' });
  }, { ax: 0.8, cast: false });
  put(tunnel, 14, -2.3, 0.75);
  tunnel.visible = false;
  root.add(tunnel);
  const steam = new Steam(26, [4.5, 2.1, -1.6, 1, 0.6, 0.6], { size: 1.5, rise: 0.2, drift: -3.4, life: 3.4, alpha: 0.12, color: '#c6cfee' }), snow = new Snow(1700, 16, 7, 9, 0.06);
  snow.position.y = -1.5;
  root.add(steam, snow);
  fill(root, '#8fa2ea', '#3b3560', 1.0);
  key(root, '#d9e2ff', 12, [-4, 6, 6], [0, 0.6, -0.4], { angle: 0.6 });
  lamp(root, '#ffb05a', 7, 3.6, 0.8, 1.4, 8);
  return { root, parts: { tunnel, top }, wide: [0.1, 0.92, 6.6], fog: ['#39447c', 12, 46], tick(dt, t, env) {
    const v = env.roll || 0;
    run(v, dt); steam.tick(dt); snow.tick(dt, t, -9 * v);
    top.position.y = Math.sin(t * 9) * 0.008 * v;
  } };
}

// the running board outside an open door
function side() {
  reseed(113);
  const root = new T.Group();
  const car = put(carriage(12, 170), 4.05, 0.14, -0.95);
  root.add(car, put(carriage(12, 170), -8.1, 0.14, -0.95));
  root.add(put(card(14, 0.5, 110, (g) => { piece(g, rect(-700, -48, 1400, 12), '#6a5a52', { edge: 3 }); piece(g, rect(-700, -38, 1400, 30), '#1f1a26', { edge: 2 }); }), 0, -0.44, 0.35));
  root.add(put(card(14, 1.0, 80, (g) => piece(g, rect(-700, -94, 1400, 90), '#2b2530', { lift: 0 }), { cast: false }), 0, 0.02, -0.0).rotateX(-Math.PI / 2));
  // the snow going by, right under their feet
  const bank = put(card(20, 1.8, 90, (g) => {
    let d = 'M-1010 20L-1010 -90';
    for (let x = -1010; x < 1010; x += 101) d += `Q${x + 50} ${-120 - 40 * Math.sin(x)} ${x + 101} -90`;
    piece(g, d + 'L1010 20Z', '#cdd6f4', { edge: 6, edgeColor: 'rgba(250,252,255,.9)', fade: [0, -150, 0, 0, 'rgba(255,255,255,.3)', 'rgba(60,70,130,.5)'] });
  }, { repeat: 2, cast: false }), 0, -1.9, 1.0);
  root.add(bank);
  const snow = new Snow(1300, 14, 6, 6, 0.06);
  snow.position.set(0, -1.6, 1);
  root.add(snow, put(halo(2.6, '#ffc27a', 0.5), -1.2, 1.5, -0.8));
  fill(root, '#7f93e0', '#2c2747', 1.0);
  key(root, '#ffc98a', 12, [-2.6, 4.6, 6], [0, 0.9, -0.5], { angle: 0.55 });
  lamp(root, '#ffb05a', 7, -1.2, 1.6, 0.3, 6);
  return { root, wide: [-0.1, 1.02, 5.9], fog: ['#1c2650', 9, 38], tick(dt, t, env) {
    const v = env.roll || 0;
    scroll(bank, (v * 7 * dt) / 20); snow.tick(dt, t, -9 * v);
    car.position.y = 0.14 + Math.sin(t * 9) * 0.006 * v;
  } };
}

// Two carriages with one iron pin between them. The back half is on the left, the engine is on the right.
function coupling() {
  reseed(127);
  const root = new T.Group(), run = country(root, -1.8);
  const half = (s) => {
    const h = new T.Group();
    h.add(put(card(7, 3.7, 150, (g) => {
      const x = (a, w) => (s < 0 ? -350 + a : 350 - a - w);
      piece(g, rect(x(0, 560), -330, 560, 290, 6), '#5a1f2b', { edge: 4 });
      piece(g, rect(x(-10, 590), -352, 590, 30, 8), '#2a2230', { edge: 3, fade: [0, -352, 0, -322, 'rgba(220,230,255,.5)', 'rgba(0,0,0,0)'] });
      for (const a of [40, 180]) (piece(g, rect(x(a, 104), -268, 104, 122, 9), '#7a3a2c', { edge: 2 }), piece(g, rect(x(a + 7, 90), -261, 90, 108, 6), '#ffc277', { lift: 0 }), piece(g, rect(x(a + 7, 26), -261, 26, 108, 4), '#8a2f33', { lift: 0 }));
      piece(g, rect(x(400, 104), -284, 104, 240, 7), '#6b2632', { edge: 3 });
      piece(g, rect(x(408, 88), -276, 88, 230, 5), '#1c1016', { lift: 0 });
      for (const y of [-300, -128, -56]) piece(g, rect(x(0, 560), y, 560, 4), '#d3a24a', { lift: 0.4 });
      // the little balcony at the end, its rail, and the buffer
      piece(g, rect(x(0, 690), -22, 690, 16, 2), '#3a3040', { edge: 3 });
      for (const a of [672, 632, 592]) piece(g, rect(x(a, 6), -96, 6, 76), '#1c1826', { edge: 2 });
      piece(g, rect(x(566, 122), -102, 122, 8, 3), '#c8964a', { edge: 2 });
    }), 0, -0.08, -0.35));
    h.add(put(card(6.6, 0.8, 120, (g) => { for (let i = 0; i < 6; i++) piece(g, disc(-270 + i * 108, -34, 34), '#1c1a24', { edge: 3, edgeColor: 'rgba(190,205,240,.6)' }); }), s * 0.3, -0.78, -0.4));
    return put(h, s * 3.62, 0, 0);
  };
  const back = half(-1), front = half(1);
  root.add(back, front);
  const pin = put(card(1.6, 0.8, 300, (g) => {
    piece(g, rect(-70, -44, 60, 18, 4), '#4a4356', { edge: 3 }); piece(g, rect(10, -44, 60, 18, 4), '#4a4356', { edge: 3 });
    piece(g, disc(-6, -36, 17), '#5d566c', { edge: 3 }); piece(g, disc(8, -36, 17), '#6d6580', { edge: 3 });
  }), 0, -0.55, 0.05), bolt = put(card(0.3, 0.9, 400, (g) => { piece(g, rect(-4, -60, 8, 58, 3), '#c8964a', { edge: 2 }); piece(g, disc(0, -66, 10), '#e9b75c', { edge: 2 }); piece(g, disc(0, -66, 5), '#2a2230', { lift: 0 }); }), 0, -0.6, 0.12);
  root.add(pin, bolt);
  const ground = put(card(20, 1.4, 70, (g) => { piece(g, rect(-1000, -100, 2000, 110), '#b9c4ea', { edge: 5 }); for (let x = -1000; x < 1000; x += 50) piece(g, rect(x, -92, 26, 22, 2), '#3a3040', { edge: 2 }); piece(g, rect(-1000, -108, 2000, 9), '#8d90a8', { edge: 3 }); }, { repeat: 2, cast: false }), 0, -1.72, 0.2);
  root.add(ground);
  const snow = new Snow(1100, 15, 6, 6, 0.06);
  snow.position.y = -1.4;
  root.add(snow, put(halo(2.2, '#ffc27a', 0.45), -1.7, 1.6, -0.2), put(halo(2.2, '#ffc27a', 0.45), 1.7, 1.6, -0.2));
  fill(root, '#8597e2', '#332c50', 1.0);
  key(root, '#ffd2a0', 12, [-1.4, 5, 6.4], [0, 0.7, -0.4], { angle: 0.58 });
  lamp(root, '#ffb05a', 6, 0, 1.4, 1.2, 6);
  return { root, parts: { back, front, pin, bolt }, wide: [0, 1.02, 6.4], fog: ['#2a3468', 10, 44], tick(dt, t, env) {
    const v = env.roll || 0;
    run(v, dt); scroll(ground, (v * 6 * dt) / 20); snow.tick(dt, t, -7 * v);
    if (env.gone) front.visible = pin.visible = bolt.visible = false; else front.visible = pin.visible = bolt.visible = true;
  } };
}

function cab() {
  reseed(137);
  const root = new T.Group(), sway = new T.Group(), run = country(root, -1.2);
  root.add(sway);
  sway.add(put(card(8, 3.4, 230, (g) => {
    // the open sides show the mountains; the boiler fills the middle
    const wall = new Path2D('M-400 -340L400 -340L400 0L-400 0ZM-330 -250L-330 -120L-180 -120L-180 -250ZM180 -250L180 -120L330 -120L330 -250Z');
    piece(g, wall, '#3c1a24', { lift: 0 });
    for (const x of [-255, 255]) piece(g, new Path2D(`M${x - 84} -260L${x + 84} -260L${x + 84} -110L${x - 84} -110ZM${x - 75} -250L${x - 75} -120L${x + 75} -120L${x + 75} -250Z`), '#c8964a', { edge: 3 });
    piece(g, 'M-150 0L-150 -190Q-150 -300 0 -300Q150 -300 150 -190L150 0Z', '#241f2e', { edge: 5, fade: [-150, -300, 150, 0, 'rgba(200,210,255,.2)', 'rgba(0,0,0,.4)'] });
    for (let i = 0; i < 17; i++) { const a = Math.PI * (i / 16); piece(g, disc(Math.cos(a) * 138, -180 - Math.sin(a) * 108, 4), '#c8964a', { lift: 0.5 }); }
    piece(g, 'M-66 -30L-66 -96Q-66 -128 0 -128Q66 -128 66 -96L66 -30Z', '#4a4356', { edge: 4 });
    for (const [x, y, r, a] of [[-72, -214, 25, 0.8], [0, -244, 29, -0.6], [72, -214, 25, 2.2]]) {
      piece(g, disc(x, y, r), '#c8964a', { edge: 3 }); piece(g, disc(x, y, r * 0.82), '#f3ead2', { lift: 0 });
      g.strokeStyle = '#a32b23'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * r * 0.65, y - Math.cos(a) * r * 0.65); g.stroke();
    }
    for (const [x, h] of [[-110, 70], [-92, 54], [104, 62]]) (piece(g, rect(x, -150, 6, h), '#8a8398', { edge: 2 }), piece(g, disc(x + 3, -152, 8), '#5a3420', { edge: 2 }));
    piece(g, rect(-400, -14, 800, 14), '#1a1420', { lift: 0.5 });
  }), 0, 0, -1.0));
  const door = put(card(1.6, 1.4, 260, (g) => { piece(g, 'M-54 -28L-54 -88Q-54 -114 0 -114Q54 -114 54 -88L54 -28Z', '#ffb14a', { lift: 0 }); piece(g, 'M-40 -28Q-34 -70 -20 -52Q-8 -98 4 -60Q18 -88 26 -56Q38 -70 40 -28Z', '#fff0b4', { lift: 0 }); }, { glow: 1.5 }), 0, 0, -0.96);
  const blaze = put(halo(3.2, '#ff7a2c', 0.7), 0, 0.75, -0.6);
  sway.add(door, blaze);
  // the big red lever, and the sign that goes with it
  const lever = put(card(0.5, 1.5, 300, (g) => { piece(g, rect(-5, -118, 10, 118, 3), '#b5382f', { edge: 3 }); piece(g, disc(0, -128, 13), '#e0483c', { edge: 3 }); }), 1.72, 0.2, -0.7);
  sway.add(lever, put(card(0.9, 0.5, 300, (g) => { piece(g, rect(-40, -44, 80, 38, 3), '#f1e8d2', { edge: 2 }); g.fillStyle = '#a32b23'; g.font = '13px Limelight'; g.textAlign = 'center'; g.fillText('DO NOT', 0, -28); g.fillText('PULL', 0, -13); }), 1.72, 1.72, -0.85));
  sway.add(put(card(1.9, 0.9, 200, (g) => { reseed(5); for (let i = 0; i < 46; i++) { const x = (rnd() - 0.5) * 160, y = -rnd() * (70 - Math.abs(x) * 0.7); piece(g, disc(x, y, 9 + rnd() * 8, 7 + rnd() * 6), ['#17141d', '#221d2b', '#2d2738'][i % 3], { edge: 2 }); } }), -2.55, 0, 0.1));
  sway.add(flat(card(9, 3.4, 90, (g) => { for (let y = -340; y < 0; y += 34) piece(g, rect(-450, y, 900, 33), y % 68 ? '#2f2632' : '#372d3a', { lift: 0.5 }); }, { cast: false }), 2.1));
  sway.add(put(card(9, 0.6, 90, (g) => piece(g, rect(-450, -60, 900, 56), '#211822', { edge: 3 }), { cast: false }), 0, 2.72, -0.3));
  const snow = new Snow(400, 12, 5, 2, 0.05);
  snow.position.z = -3;
  root.add(snow);
  fill(root, '#7f8ad0', '#4a2420', 0.7);
  key(root, '#ffc587', 9, [-2.2, 4.4, 5.6], [0, 1, -0.5], { angle: 0.52 });
  const fire = lamp(root, '#ff7a2c', 9, 0, 0.8, 0.3, 6);
  return { root, parts: { lever, fire, door, blaze }, wide: [0, 1.2, 5.9], fog: ['#241326', 10, 40], tick(dt, t, env) {
    const v = env.roll || 0, f = Math.sin(t * 11) * 0.5 + Math.sin(t * 17.3) * 0.5;
    run(v * 1.3, dt); snow.tick(dt, t, -7 * v);
    fire.intensity = 9 + f * 1.6 + (this.hot || 0) * 9;
    blaze.material.opacity = 0.7 + f * 0.1; blaze.scale.setScalar(3.2 + f * 0.12 + (this.hot || 0) * 1.6);
    sway.position.y = v * Math.sin(t * 13) * 0.006;
  } };
}

function river() {
  reseed(149);
  const root = new T.Group();
  const night = put(sky(60, 26, '#0b1336', '#2b376f', '#7f78a8', [560, 1500, 130]), 0, -5, -24);
  root.add(night, put(ridge(32, 12, 55, '#6b74ab', { base: 0.6, edgeW: 8, repeat: 1 }), 0, -4, -19), put(ridge(26, 7, 60, '#38437e', { base: 0.5, trees: 70, tall: 130, tree: '#313b72', edgeW: 6, repeat: 1 }), 0, -2.4, -13));
  // the bridge, far off, with its lamps
  root.add(put(card(16, 4, 80, (g) => {
    piece(g, rect(-800, -300, 1600, 14), '#2c3162', { edge: 4 });
    for (let x = -800; x < 800; x += 100) { piece(g, poly([x, -300], [x + 50, -372], [x + 100, -300], [x + 94, -300], [x + 50, -362], [x + 6, -300]), '#2c3162', { edge: 3 }); if (x % 400 === 0) piece(g, rect(x + 40, -290, 22, 290), '#2c3162', { edge: 4 }); }
  }, { cast: false }), 0, 0.1, -8));
  for (const x of [-4, -1.4, 1.4, 4]) root.add(put(halo(0.8, '#ffb24d', 0.8), x, 3.5, -7.8));
  root.add(flat(card(24, 12, 60, (g) => {
    const f = g.createLinearGradient(0, -1200, 0, 0);
    f.addColorStop(0, '#8fa3df'); f.addColorStop(1, '#5a6cb4');
    g.fillStyle = f; g.fillRect(-1200, -1200, 2400, 1200);
    for (let i = 0; i < 46; i++) piece(g, disc((rnd() - 0.5) * 2300, -rnd() * 1180, 70 + rnd() * 190, 12 + rnd() * 26), i % 3 ? '#dbe4fc' : '#2f3f86', { lift: 0.5, edge: 2 });
    g.strokeStyle = 'rgba(235,242,255,.8)';
    for (let i = 0; i < 26; i++) { let x = (rnd() - 0.5) * 2200, y = -rnd() * 1100; g.lineWidth = 1.5 + rnd() * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo((x += (rnd() - 0.4) * 90), (y += (rnd() - 0.5) * 34)); g.stroke(); }
  }, { cast: false, puff: 0.3 }), 4));
  // the crack that opens where somebody stood, and the hole that is left of it
  const hole = flat(card(3.4, 1.6, 150, (g) => { piece(g, 'M-150 -74L-96 -128L-20 -112L44 -146L120 -108L160 -66L96 -30L30 -14L-50 -30L-118 -22Z', '#eef3ff', { edge: 6 }); piece(g, 'M-128 -74L-84 -112L-18 -98L42 -128L104 -98L138 -66L86 -40L28 -26L-46 -40L-104 -34Z', '#0b1234', { lift: 0 }); }, { cast: false }), 0.75);
  hole.position.y = 0.015;
  const cracks = flat(card(5, 2.4, 150, (g) => { g.strokeStyle = '#f4f8ff'; for (let i = 0; i < 9; i++) { let x = 0, y = -120, a = i * 0.7; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (rnd() - 0.5) * 0.9; g.lineTo((x += Math.cos(a) * 42), (y += Math.sin(a) * 18)); } g.stroke(); } }, { glow: 1, cast: false }), 1.2);
  cracks.position.y = 0.012;
  const lantern = new T.Group();
  lantern.add(put(card(0.4, 0.5, 500, (g) => { piece(g, rect(-9, -34, 18, 26, 3), '#ffd27a', { edge: 2 }); piece(g, rect(-12, -10, 24, 7, 2), '#6a4a2a', { edge: 2 }); piece(g, 'M-12 -33L0 -44L12 -33Z', '#6a4a2a', { edge: 2 }); }), 0, 0, 0), put(halo(2.6, '#ffb24d', 0.9), 0, 0.22, 0.05));
  put(lantern, -0.9, 0, 0.6);
  root.add(hole, cracks, lantern);
  const banks = (x, s) => put(card(5, 1.2, 110, (g) => piece(g, s > 0 ? 'M-250 10L-250 -10Q-160 -30 -90 -74Q60 -120 250 -110L250 10Z' : 'M250 10L250 -10Q160 -30 90 -74Q-60 -120 -250 -110L-250 10Z', '#dbe3fa', { edge: 6, fade: [0, -120, 0, 0, 'rgba(255,255,255,.3)', 'rgba(60,70,130,.5)'] }), { cast: false }), x, -0.06, -0.9);
  root.add(banks(4.6, 1), banks(-4.8, -1));
  const mist = new Steam(34, [0, 0.1, -3, 14, 0.4, 3], { size: 2.6, rise: 0.08, drift: 0.25, life: 6, alpha: 0.13, color: '#c9d0f4' }), snow = new Snow(700, 14, 6, 9, 0.05);
  root.add(mist, snow);
  fill(root, '#93a4ee', '#52588f', 1.0);
  key(root, '#dfe7ff', 13, [3.4, 5.4, 6], [0, 0.6, -0.3], { angle: 0.6 });
  const warm = lamp(root, '#ffb05a', 5, -1.0, 1.1, 0.9, 5);
  return { root, parts: { hole, cracks, lantern }, wide: [0.2, 1.16, 6.5], fog: ['#4a5796', 11, 46], tick(dt, t, env) {
    if (!this.busy) (hole.visible = !!env.hole, cracks.visible = !!env.hole, cracks.scale.setScalar(1));
    lantern.visible = !!env.lantern;
    warm.intensity = env.lantern ? 11 + Math.sin(t * 9) * 0.6 : 5;
    mist.tick(dt); snow.tick(dt, t, -0.25);
  } };
}

// Rows of hats and shoulders between us and the scene, for when a whole train is listening.
export function crowd() {
  const g0 = new T.Group();
  for (const [z, y, n, c] of [[1.75, -0.16, 9, '#241a30'], [2.35, -0.36, 7, '#150f20']]) g0.add(put(card(8, 1.4, 130, (g) => {
    reseed(n * 7);
    for (let i = 0; i < n; i++) {
      const x = -340 + (i * 680) / (n - 1) + (rnd() - 0.5) * 34, h = 62 + rnd() * 26, kind = Math.abs(x) < 130 ? 3 : i % 4; // nobody with a hat sits in the middle
      piece(g, `M${x - 40} 10L${x - 36} ${-h + 34}Q${x} ${-h + 8} ${x + 36} ${-h + 34}L${x + 40} 10Z`, c, { edge: 3, edgeColor: 'rgba(255,200,140,.6)' });
      piece(g, disc(x, -h, 16, 19), c, { edge: 3, edgeColor: 'rgba(255,200,140,.6)' });
      if (kind === 0) (piece(g, rect(x - 27, -h - 14, 54, 6, 3), c, { edge: 2 }), piece(g, rect(x - 16, -h - 36, 32, 24, 4), c, { edge: 2 }));
      if (kind === 1) piece(g, disc(x + 6, -h - 18, 11), c, { edge: 2 });
      if (kind === 2) piece(g, `M${x - 21} ${-h - 6}Q${x} ${-h - 32} ${x + 21} ${-h - 6}L${x + 32} ${-h - 3}L${x - 21} ${-h - 2}Z`, c, { edge: 2 });
    }
  }, { cast: false }), 0, y, z));
  return g0;
}
export const WILD = { roof, side, coupling, cab, river };
