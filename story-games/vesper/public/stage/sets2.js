// More sets: the extra carriage, the dining car, the drift, the bridge, and a kitchen in Halm.
import { T, card, piece, poly, rect, disc, halo, Steam, Snow, rnd, reseed } from './paper.js';
import { put, key, lamp, fill, sky, ridge, scroll, wood, ride, loco, carriage, magicTrunk } from './sets.js';

const flat = (m, z) => ((m.rotation.x = -Math.PI / 2), (m.position.z = z), m);

function van() {
  reseed(31);
  const root = new T.Group(), sway = new T.Group();
  root.add(sway);
  sway.add(put(card(9, 3, 230, (g) => {
    piece(g, rect(-450, -300, 900, 300), '#33201d', { lift: 0 });
    for (let x = -450, i = 0; x < 450; x += 30, i++) wood(g, x, -300, 29, 300, ['#5b3a2b', '#543427', '#62402f'][i % 3], { lift: 0.8 });
    for (const y of [-266, -36]) piece(g, rect(-450, y, 900, 13), '#43291f', { lift: 1, edge: 2 });
    // small brass hooks in pairs, and a number over each
    for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) {
      const x = -405 + i * 54, y = -196 + r * 58;
      for (const d of [0, 14]) {
        piece(g, rect(x + d - 2, y - 5, 5, 7, 1), '#9a7038', { edge: 1.6 });
        g.strokeStyle = '#d3a24a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x + d, y); g.quadraticCurveTo(x + d - 1, y + 11, x + d + 5, y + 7); g.stroke();
      }
      g.fillStyle = 'rgba(240,215,160,.5)'; g.font = '8px Limelight'; g.textAlign = 'center'; g.fillText(String(1 + i + r * 16), x + 7, y - 10);
    }
    // the last board, pulled away
    piece(g, rect(-196, -92, 60, 30), '#120a0c', { lift: 0 });
  }, { puff: 0.8 }), 0, 0, -1));
  const crate = (w, h, c, stamp) => card(w, h, 320, (g) => {
    const W = w * 50, H = h * 100;
    wood(g, -W + 3, -H + 4, W * 2 - 6, H - 5, c, { edge: 3 });
    for (const y of [-H + 4, -H / 2 - 4, -12]) piece(g, rect(-W + 2, y, W * 2 - 4, 8), '#6f4a30', { edge: 2 });
    if (stamp) { g.fillStyle = 'rgba(30,10,14,.75)'; g.font = '14px Limelight'; g.textAlign = 'center'; g.fillText(stamp, 0, -H / 2 + 14); }
  });
  sway.add(put(crate(1.0, 0.72, '#7a5236', 'OFFICE'), -2.0, 0, -0.55), put(crate(0.8, 0.56, '#835a3c'), -2.0, 0.71, -0.6), put(crate(1.2, 0.9, '#6d4830'), 2.35, 0, -0.5), put(crate(0.9, 0.6, '#7a5236', 'HALM'), 3.1, 0, 0.35), put(crate(1.0, 0.7, '#6d4830'), -3.0, 0, 0.3));
  // one basket nobody ever came back for
  sway.add(put(card(0.7, 0.5, 520, (g) => {
    piece(g, 'M-28 -24Q0 -52 28 -24L25 -24Q0 -46 -25 -24Z', '#8a6236', { edge: 2 });
    piece(g, 'M-30 -26L30 -26L23 0L-23 0Z', '#a8763f', { edge: 3 });
    for (let y = -22; y < 0; y += 5) piece(g, rect(-28 + (y + 22) * 0.2, y, 56 - (y + 22) * 0.4, 1.4), '#7a5227', { lift: 0 });
    piece(g, 'M-24 -27Q-8 -36 6 -29Q18 -35 25 -26L22 -20Q0 -14 -22 -20Z', '#d9cdb6', { lift: 0.8 });
  }), 1.5, 0.9, -0.42));
  sway.add(flat(card(9, 3.4, 110, (g) => { for (let y = -340; y < 0; y += 26) wood(g, -450, y, 900, 25, y % 52 ? '#3f2a22' : '#483027', { lift: 0.5 }); }, { cast: false }), 2.1));
  sway.add(put(card(9, 0.6, 110, (g) => piece(g, rect(-450, -60, 900, 56), '#2a1816', { edge: 3 }), { cast: false }), 0, 2.45, -0.5));
  fill(root, '#7f86c8', '#3a2420', 0.62);
  key(root, '#ffc587', 9, [-2.4, 4.4, 5.4], [0, 1, -0.6], { angle: 0.5 });
  lamp(root, '#ffa24a', 3.4, -0.6, 1.3, 0.5, 5);
  const moon = lamp(root, '#7fa0ff', 0, 0, 1.6, 2.6, 7);
  return { root, wide: [0.1, 1.24, 5.9], fog: ['#170f1a', 8, 24], tick: ride(sway, moon) };
}

function dining() {
  reseed(47);
  const root = new T.Group(), sway = new T.Group();
  root.add(sway);
  const strips = [
    [put(ridge(16, 6, 60, '#33407c', { base: 0.5, repeat: 2 }), 0, -1.2, -11), 0.35],
    [put(ridge(12, 3.6, 90, '#27346a', { base: 0.42, trees: 46, tall: 80, tree: '#22305f', repeat: 2 }), 0, -0.7, -7), 1.0],
  ];
  root.add(put(sky(26, 11, '#0c1436', '#27356e', '#5b6299', [-250, 640, 50]), 0, -2, -14), ...strips.map((s) => s[0]));
  const snow = new Snow(260, 8, 4, 2.4, 0.035);
  snow.position.z = -2.4;
  root.add(snow);
  const W = 2.05;
  sway.add(put(card(9, 3, 230, (g) => {
    let d = 'M-450 -300L450 -300L450 0L-450 0Z';
    const wins = [-1, 0, 1].map((i) => i * W * 100);
    for (const x of wins) d += `M${x - 66} -112L${x + 66} -112L${x + 66} -206Q${x} -246 ${x - 66} -206Z`;
    piece(g, d, '#24423f', { lift: 0 });
    g.save(); g.clip(new Path2D(d));
    for (let x = -450; x < 450; x += 26) for (let y = -270; y < -96; y += 26) piece(g, poly([x, y - 6], [x + 5, y], [x, y + 6], [x - 5, y]), '#2f544f', { lift: 0, grain: 0, edge: 0.5 });
    g.restore();
    wood(g, -450, -92, 900, 92, '#5a2c22');
    piece(g, rect(-450, -98, 900, 7), '#d3a24a', { lift: 0.8 });
    for (const x of wins) {
      piece(g, `M${x - 78} -100L${x + 78} -100L${x + 78} -210Q${x} -262 ${x - 78} -210ZM${x - 66} -112L${x - 66} -206Q${x} -246 ${x + 66} -206L${x + 66} -112Z`, '#c8964a', { edge: 3 });
      for (const s of [-1, 1]) piece(g, `M${x + s * 84} -236L${x + s * 40} -238Q${x + s * 44} -170 ${x + s * 70} -132Q${x + s * 78} -112 ${x + s * 74} -96L${x + s * 88} -96Z`, '#8f2f3b', { edge: 2, fade: [0, -236, 0, -96, 'rgba(255,190,150,.2)', 'rgba(40,0,10,.45)'] });
    }
    for (const x of [-W * 50, W * 50]) {
      piece(g, disc(x, -172, 15, 22), '#d9ac57', { edge: 2 });
      piece(g, disc(x, -172, 11, 18), '#9fc2c4', { lift: 0 });
    }
  }, { puff: 0.7 }), 0, 0, -1.05));
  for (const x of [-W / 2, W / 2]) sway.add(put(halo(1.1, '#ffb05a', 0.5), x, 1.98, -0.9));
  // the table between them, laid for two
  const table = put(card(1.5, 1.2, 420, (g) => {
    piece(g, 'M-6 -60L6 -60L10 0L-10 0Z', '#5d2b20');
    piece(g, 'M-62 -76L62 -76L66 -34Q44 -22 22 -34Q0 -22 -22 -34Q-44 -22 -66 -34Z', '#efe8da', { edge: 3, fade: [0, -76, 0, -30, 'rgba(255,255,255,.3)', 'rgba(90,70,100,.4)'] });
    piece(g, disc(0, -76, 63, 5), '#fbf5e8', { lift: 0.6 });
    for (const s of [-1, 1]) {
      piece(g, `M${s * 38 - 13} -83Q${s * 38} -72 ${s * 38 + 13} -83Z`, '#dfe6ee', { edge: 2 });
      piece(g, disc(s * 38, -83, 13, 2.2), '#c9713a', { lift: 0 });
      piece(g, `M${s * 17 - 4} -96L${s * 17 + 4} -96L${s * 17 + 1} -86L${s * 17 + 1} -78L${s * 17 - 1} -78L${s * 17 - 1} -86Z`, '#a34a52', { edge: 1.4 });
    }
    piece(g, rect(-1.4, -98, 2.8, 20), '#d9a94e');
    piece(g, 'M-10 -98L10 -98L6 -113L-6 -113Z', '#ffdc9c', { lift: 0 });
  }), 0, 0, 0.16);
  const glow = put(halo(0.75, '#ffb05a', 0.55), 0, 1.05, 0.24);
  sway.add(table, glow);
  for (const x of [-1.25, 1.25]) sway.add(put(card(0.9, 1.35, 300, (g) => {
    piece(g, 'M-32 0L-32 -112Q-28 -130 0 -130Q28 -130 32 -112L32 0Z', '#7a2b38', { edge: 3, fade: [0, -130, 0, 0, 'rgba(255,180,150,.2)', 'rgba(30,0,10,.5)'] });
    for (let y = -108; y < -30; y += 24) for (const k of [-15, 0, 15]) piece(g, disc(k, y, 1.8), '#d9a94e', { lift: 0.4 });
  }), x, 0, -0.34));
  sway.add(flat(card(9, 3.4, 110, (g) => {
    piece(g, rect(-450, -340, 900, 340), '#47201f', { lift: 0 });
    piece(g, rect(-450, -300, 900, 200), '#245049', { edge: 3 });
    for (let x = -440; x < 450; x += 46) piece(g, poly([x, -200], [x + 16, -226], [x + 32, -200], [x + 16, -174]), '#c79a50', { lift: 0 });
  }, { cast: false }), 2.1));
  fill(root, '#8c90cc', '#5a2c26', 0.7);
  key(root, '#ffcb8e', 12, [-1.6, 4.6, 5.2], [0, 1, -0.5], { angle: 0.5 });
  const candle = lamp(root, '#ffa650', 3.4, 0, 1.2, 0.5, 4);
  const moon = lamp(root, '#6f92ff', 0, 0, 1.8, 2.4, 7);
  const tick = ride(sway, moon);
  const trunk = put(magicTrunk(), 0, 0, 0.5);
  sway.add(trunk);
  return { root, parts: { trunk }, wide: [0, 1.18, 5.3], fog: ['#2a2d5c', 8, 30], tick(dt, t, env) {
    tick(dt, t, env);
    trunk.visible = !!env.trunk;
    table.visible = glow.visible = !env.trunk;
    candle.intensity = 3.4 + Math.sin(t * 9) * 0.16;
    for (const [m, v] of strips) scroll(m, (v * (env.roll || 0) * dt) / (m.paper.c.width / 100));
    snow.tick(dt, t, -5 * (env.roll || 0));
  } };
}

const drift = (w, h, c, seed) => card(w, h, 130, (g) => {
  reseed(seed);
  const W = w * 50, H = h * 100;
  let d = `M${-W} 10L${-W} ${-H * 0.3}`;
  for (let x = -W; x < W; x += 50) d += `Q${x + 25} ${-H * (0.45 + rnd() * 0.5)} ${x + 50} ${-H * (0.3 + rnd() * 0.25)}`;
  piece(g, d + `L${W} 10Z`, c, { edge: 6, edgeColor: 'rgba(245,250,255,.9)', fade: [0, -H, 0, 0, 'rgba(255,255,255,.35)', 'rgba(60,70,130,.45)'] });
}, { cast: false });

function snowline() {
  reseed(61);
  const root = new T.Group();
  const night = put(sky(60, 26, '#0b1233', '#24316a', '#6d72a8', [-900, 1900, 110]), 0, -4, -24), day = put(sky(60, 26, '#5b78b8', '#d8a4a0', '#ffd9a8'), 0, -4, -23.9);
  root.add(night, day);
  root.add(put(ridge(30, 11, 60, '#5b66a0', { base: 0.6, edgeW: 7, repeat: 1 }), 0, -1.5, -17), put(ridge(24, 6, 70, '#3a4680', { base: 0.5, trees: 50, tall: 120, tree: '#323d74', edgeW: 5, repeat: 1 }), 0, -0.6, -10));
  const train = new T.Group();
  const car = carriage(12, 120);
  train.add(...loco(200), put(car, -10, 0, 0), put(halo(2.4, '#ffd890', 1), 3.15, 1.7, 0.1), put(halo(6, '#ffb45a', 0.22), 4.2, 1.6, 0.1));
  put(train, -1.7, 0.02, -1.7);
  root.add(train);
  const drifts = [put(drift(7, 4.2, '#cdd6f2', 3), 5.0, -0.1, -1.4), put(drift(6, 2.7, '#dde4fa', 8), 4.4, -0.1, -0.9)];
  root.add(...drifts, put(drift(16, 0.8, '#c3cdee', 5), 0, -0.24, -0.7));
  // the broken snow fence
  const fence = put(card(3.2, 1.6, 160, (g) => { for (let i = 0; i < 9; i++) wood(g, -150 + i * 34, -120 + (i > 5 ? 50 + i * 4 : 0), 14, 130, '#4a3a42', { edge: 3 }); piece(g, 'M-155 -92L60 -96L60 -88L-155 -84Z', '#4a3a42', { edge: 3 }); }), 4.4, 2.9, -1.5);
  root.add(fence);
  root.add(flat(card(24, 8, 60, (g) => { piece(g, rect(-1200, -800, 2400, 800), '#c5cff0', { lift: 0 }); for (let i = 0; i < 70; i++) piece(g, disc((rnd() - 0.5) * 2300, -rnd() * 780, 60 + rnd() * 160, 10 + rnd() * 22), i % 2 ? '#d6def8' : '#b3bfe6', { lift: 0.6, edge: 2 }); }, { cast: false, puff: 0.6 }), 6.2));
  root.add(put(drift(7, 0.7, '#8d9acb', 21), -2.6, -0.34, 2.2), put(drift(7, 0.6, '#8d9acb', 25), 3.2, -0.36, 2.3));
  // a fire of their own in the forest, and the flag of a very small country
  const camp = new T.Group();
  camp.add(put(card(0.9, 0.7, 320, (g) => { for (const a of [-0.5, 0.5]) (g.save(), g.translate(0, -10), g.rotate(a), wood(g, -34, -5, 68, 10, '#5a3a2a', { edge: 2 }), g.restore()); }), 0.25, 0, 0.5), put(card(0.8, 0.9, 320, (g) => { piece(g, 'M-24 -8Q-30 -40 -12 -48Q-10 -76 6 -84Q8 -56 20 -46Q30 -26 22 -8Z', '#ff9a3c', { lift: 0 }); piece(g, 'M-12 -8Q-14 -32 0 -46Q14 -30 11 -8Z', '#fff0b4', { lift: 0 }); }, { glow: 1.5 }), 0.25, 0.04, 0.52), put(halo(3.4, '#ff8a3c', 0.6), 0.25, 0.5, 0.55));
  const flag = put(card(1.6, 1.6, 200, (g) => { piece(g, rect(-4, -160, 7, 160), '#4a3a42', { edge: 3 }); piece(g, 'M3 -156Q36 -168 74 -152L74 -92Q36 -108 3 -96Z', '#e9b75c', { edge: 3 }); piece(g, disc(38, -128, 12), '#b5382f', { lift: 0.4 }); piece(g, rect(24, -132, 30, 5), '#f3e6c8', { lift: 0.4 }); }, { ax: 0.05 }), 0, 3.2, -1.65);
  const pines = new T.Group();
  for (const [x, z, s] of [[-4.4, -1.2, 1.3], [-3.1, -2.4, 1.05], [-1.7, -3.4, 0.9], [0.7, -3.8, 0.95], [2.1, -2.5, 1.1], [3.5, -1.4, 1.35], [4.9, -2.1, 1.1]]) {
    const p = put(card(2.6, 4.6, 110, (g) => { piece(g, rect(-9, -60, 18, 60), '#2c2338', { edge: 3 }); for (let k = 0; k < 6; k++) { const y = -46 - k * 62, w = 118 - k * 18; piece(g, poly([0, y - 104], [w, y], [w * 0.45, y - 12], [0, y + 6], [-w * 0.45, y - 12], [-w, y]), ['#22305f', '#283868'][k % 2], { edge: 5, edgeColor: 'rgba(235,242,255,.85)' }); } }), x, -0.1, z);
    p.scale.setScalar(s);
    pines.add(p);
  }
  root.add(camp, flag, pines);
  const steam = new Steam(50, [-0.8, 1.2, -1.5, 5, 0.5, 0.3], { size: 1.5, rise: 0.5, drift: 0.3, alpha: 0.22, color: '#c6cfee' });
  const snow = new Snow(1500, 16, 6, 11, 0.06);
  root.add(steam, snow);
  fill(root, '#8fa2ea', '#6a70a8', 1.05);
  key(root, '#ffcb94', 11, [-3.4, 5, 6.4], [0.2, 0.9, -0.5], { angle: 0.6 });
  const head = lamp(root, '#ffbe6a', 8, 2.0, 1.7, -0.6, 7), fire = lamp(root, '#ff6a2c', 0, -1.2, 1.2, 0.9, 5);
  return { root, parts: { train, drifts, fence }, wide: [0.25, 1.36, 6.9], fog: ['#4b5790', 10, 44], tick(dt, t, env) {
    const v = env.roll || 0;
    day.visible = !!env.dawn;
    train.visible = fence.visible = !env.alone;
    for (const d of drifts) d.visible = !env.alone && !env.flag;
    pines.visible = !!env.alone;
    camp.visible = !!(env.alone && env.fire);
    flag.visible = !!env.flag;
    if (env.flag) (flag.position.x = train.position.x - 0.7, flag.rotation.y = Math.sin(t * 3) * 0.35);
    steam.rate = env.alone ? 0 : 1;
    head.visible = !env.alone;
    steam.tick(dt, -v);
    snow.tick(dt, t, -0.9 - v * 5);
    fire.intensity = env.alone && env.fire ? 14 + Math.sin(t * 11) * 2 : env.fire ? 9 + Math.sin(t * 11) * 2 : 0;
    head.intensity = 8 + Math.sin(t * 8) * 0.3;
    train.position.y = 0.02 + (v ? Math.sin(t * 13) * 0.012 : 0);
  } };
}

function bridge() {
  reseed(71);
  const root = new T.Group();
  const night = put(sky(60, 26, '#101a48', '#4a4f92', '#c98a9a'), 0, -5, -24), day = put(sky(60, 26, '#6f8fd0', '#e8b0a0', '#ffe0a8', [520, 1000, 90]), 0, -5, -23.9);
  root.add(night, day);
  root.add(put(ridge(32, 13, 55, '#7a7fb4', { base: 0.6, edgeW: 8, repeat: 1 }), 0, -5, -19), put(ridge(26, 9, 60, '#4b5590', { base: 0.52, trees: 60, tall: 120, tree: '#434c86', edgeW: 6, repeat: 1 }), 0, -4.6, -12));
  // Halm, on the far side
  root.add(put(card(7, 4, 110, (g) => {
    for (let i = 0; i < 9; i++) {
      const x = -300 + i * 66, h = 110 + rnd() * 120;
      piece(g, `M${x} 10L${x} ${-h}L${x + 32} ${-h - 46}L${x + 64} ${-h}L${x + 64} 10Z`, ['#3c4279', '#464c86', '#353a6d'][i % 3], { edge: 4, lift: 2 });
      g.fillStyle = '#ffce7c';
      for (let k = 0; k < 4; k++) if (rnd() > 0.35) g.fillRect(x + 12 + (k % 2) * 28, -h + 20 + (k >> 1) * 44, 11, 17);
    }
    piece(g, 'M60 10L60 -300L84 -370L108 -300L108 10Z', '#4b5190', { edge: 4 });
  }, { cast: false }), 5.2, -0.6, -7));
  const mist = new Steam(40, [0, -0.6, -3.5, 14, 0.6, 1.5], { size: 3.2, rise: 0.12, drift: 0.2, life: 6, alpha: 0.16, color: '#c9c3e4' });
  root.add(mist);
  // iron trusses behind them, and the rail in front
  const truss = put(card(18, 3.6, 100, (g) => {
    const beam = (x0, y0, x1, y1, w) => { const a = Math.atan2(y1 - y0, x1 - x0), sx = Math.sin(a) * w, sy = -Math.cos(a) * w; piece(g, poly([x0 + sx, y0 + sy], [x1 + sx, y1 + sy], [x1 - sx, y1 - sy], [x0 - sx, y0 - sy]), '#4a3f63', { edge: 4, edgeColor: 'rgba(235,225,255,.6)' }); };
    for (let x = -900; x < 900; x += 180) (beam(x, -10, x + 180, -330, 5), beam(x + 180, -10, x, -330, 5), beam(x, 0, x, -340, 8));
    beam(-900, -334, 900, -334, 9);
    beam(-900, -96, 900, -96, 5);
  }), 0, 0, -1.3);
  root.add(truss);
  root.add(flat(card(18, 5, 90, (g) => {
    for (let x = -900, i = 0; x < 900; x += 38, i++) wood(g, x, -500, 37, 500, i % 2 ? '#6a5f7c' : '#746988', { lift: 0.5 });
    for (let i = 0; i < 60; i++) piece(g, disc((rnd() - 0.5) * 1800, -rnd() * 490, 30 + rnd() * 90, 8 + rnd() * 16), '#dfe6fb', { lift: 0.6, edge: 2 });
    piece(g, rect(62, -500, 16, 500), '#c0392f', { lift: 0.4 }); // the line
  }, { cast: false, puff: 0.6 }), 3.4));
  // the barrier and its lamp
  const barrier = card(1.6, 1.9, 260, (g) => {
    piece(g, rect(-7, -120, 14, 120, 2), '#3a3358', { edge: 3 });
    piece(g, rect(-12, -128, 24, 16, 2), '#c0392f', { edge: 2 });
    g.save(); g.translate(0, -112); g.rotate(-1.05);
    for (let i = 0; i < 6; i++) piece(g, rect(i * 13, -4, 13, 8), i % 2 ? '#f0e6d2' : '#c0392f', { edge: 1.4 });
    g.restore();
  });
  put(barrier, 0.92, 0, -0.75);
  root.add(barrier, put(halo(1.6, '#ff6a50', 0.45), 0.92, 1.35, -0.65));
  for (const x of [-2.9, 3.1]) root.add(put(card(0.5, 3, 200, (g) => { piece(g, rect(-3, -270, 6, 270), '#2c2648', { edge: 3 }); piece(g, 'M-14 -262L14 -262L9 -290L-9 -290Z', '#3a3358', { edge: 3 }); }), x, 0, -0.7), put(halo(2, '#ffb24d', 0.6), x, 2.55, -0.6));
  const snow = new Snow(900, 14, 6, 9, 0.05);
  root.add(snow);
  fill(root, '#a3a6e8', '#5a4a6c', 1.0);
  const sun = key(root, '#ffcfa0', 12, [3.6, 4.6, 6.2], [0, 0.9, -0.4], { angle: 0.6 });
  lamp(root, '#ffa850', 5, -2.9, 2.3, 0.3, 7); lamp(root, '#ffa850', 4, 3.1, 2.3, 0.3, 7);
  return { root, parts: { barrier, truss }, wide: [0.1, 1.34, 6.4], fog: ['#6a6aa6', 10, 48], tick(dt, t, env) {
    day.visible = !!env.dawn;
    truss.visible = !env.broken;
    sun.intensity = env.dawn ? 17 : 12;
    mist.tick(dt);
    snow.tick(dt, t, -0.25);
  } };
}

function room() {
  reseed(83);
  const root = new T.Group();
  root.add(put(sky(20, 9, '#7f9ed8', '#e6bcae', '#ffe4b6', [150, 420, 34]), 0, -1.4, -9), put(ridge(12, 3.6, 90, '#8b93c8', { base: 0.45, trees: 26, tall: 80, tree: '#7a82ba', repeat: 1 }), 0, -0.4, -6));
  root.add(put(card(7, 3, 280, (g) => {
    const wall = new Path2D('M-350 -300L350 -300L350 0L-350 0ZM-72 -224L-72 -104L72 -104L72 -224Z');
    piece(g, wall, '#8c9a86', { lift: 0 });
    g.save(); g.clip(wall);
    for (let x = -340; x < 350; x += 34) for (let y = -286; y < -96; y += 34) piece(g, disc(x + ((y / 34) % 2 ? 17 : 0), y, 3, 4), '#a5b19c', { lift: 0, grain: 0, edge: 0.6 });
    g.restore();
    wood(g, -350, -86, 700, 86, '#7a5238');
    piece(g, rect(-350, -92, 700, 7), '#b98a55', { lift: 0.8 });
    piece(g, 'M-86 -238L86 -238L86 -90L-86 -90ZM-72 -224L-72 -104L72 -104L72 -224Z', '#c79a68', { edge: 3 });
    piece(g, rect(-2.5, -226, 5, 124), '#c79a68', { edge: 2 });
    piece(g, rect(-74, -168, 148, 4), '#c79a68', { edge: 2 });
    for (const s of [-1, 1]) piece(g, `M${s * 98} -246L${s * 42} -246Q${s * 50} -170 ${s * 84} -132L${s * 98} -132Z`, '#d98f6a', { edge: 2, fade: [0, -246, 0, -132, 'rgba(255,230,190,.3)', 'rgba(90,20,20,.35)'] });
    // a shelf of cups, coats on pegs
    piece(g, rect(-262, -186, 130, 8), '#7a5238', { edge: 2 });
    for (let i = 0; i < 5; i++) piece(g, rect(-254 + i * 25, -206, 17, 20, 3), ['#c9584a', '#e8d9b8', '#5f8f96', '#e2ae55', '#8a6a9a'][i], { edge: 2 });
    piece(g, rect(150, -214, 130, 8), '#7a5238', { edge: 2 });
    piece(g, 'M168 -206Q190 -216 208 -206L214 -96L160 -96Z', '#26365f', { edge: 3 });
    piece(g, 'M228 -206Q246 -214 262 -206L268 -128L222 -128Z', '#d99a2b', { edge: 3 });
  }, { puff: 0.7 }), 0, 0, -1.05));
  const table = put(card(1.7, 1.05, 380, (g) => {
    piece(g, rect(-60, -66, 9, 66), '#6b4229', { edge: 2 }); piece(g, rect(51, -66, 9, 66), '#6b4229', { edge: 2 });
    piece(g, 'M-76 -74L76 -74L78 -64L-78 -64Z', '#96643f', { edge: 3 });
    piece(g, 'M-20 -92Q0 -76 20 -92L16 -76Q0 -70 -16 -76Z', '#5f8f96', { edge: 2 });
    piece(g, rect(-56, -87, 13, 13, 2), '#e8d9b8', { edge: 2 }); piece(g, rect(40, -87, 13, 13, 2), '#c9584a', { edge: 2 });
  }), 0, -0.12, 0.42);
  root.add(table);
  const steam = new Steam(8, [-0.49, 0.8, 0.45, 0.05, 0.03, 0.05], { size: 0.12, rise: 0.12, drift: 0.02, alpha: 0.22, color: '#fff2dc' });
  root.add(steam);
  root.add(flat(card(8, 3.4, 110, (g) => { for (let y = -340; y < 0; y += 30) wood(g, -400, y, 800, 29, y % 60 ? '#8a5f42' : '#956848', { lift: 0.5 }); piece(g, disc(0, -170, 220, 80), '#a8483f', { edge: 3 }); piece(g, disc(0, -170, 180, 62), '#c97a56', { lift: 0.4 }); }, { cast: false }), 2.1));
  const snow = new Snow(180, 5, 4, 2, 0.035);
  snow.position.z = -2.6;
  root.add(snow);
  fill(root, '#c8c0dc', '#8a5a40', 1.05);
  key(root, '#ffdcae', 13, [2.2, 4.4, 5.4], [0, 1, -0.6], { angle: 0.52 });
  lamp(root, '#ffc37a', 2.4, -1.6, 1.8, 0.6, 5);
  return { root, wide: [0, 1.2, 5.2], fog: ['#8d8fb8', 9, 34], tick(dt, t) { steam.tick(dt); snow.tick(dt, t, -0.1); } };
}

export const MORE = { van, dining, snow: snowline, bridge, room };
