// The sets. Each returns { root, wide: [x, y, distance], fog(env), tick(dt, t, env), roll(env, t) } and owns its lamps.
// World units are metres; actors stand on y = 0 around z = 0, and the camera looks down the -z axis.
import { T, card, piece, poly, rect, disc, halo, INK, Steam, Snow, rnd, reseed } from './paper.js';
import { MORE } from './props.js';
import { folk } from './river.js';

const put = (m, x, y, z) => (m.position.set(x, y, z), m);
function key(root, color, power, from, to, o = {}) {
  const l = new T.SpotLight(color, power, o.far || 30, o.angle || 0.6, o.soft ?? 0.7, o.decay ?? 0.6);
  l.position.set(...from);
  l.target.position.set(...to);
  l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048);
  l.shadow.camera.near = o.near || 1;
  l.shadow.camera.far = o.far || 30;
  l.shadow.bias = -0.0012;
  l.shadow.normalBias = 0.01;
  l.shadow.radius = 3.5;
  root.add(l, l.target);
  return l;
}
const lamp = (root, color, power, x, y, z, far = 7) => {
  const l = new T.PointLight(color, power, far, 1.4);
  l.position.set(x, y, z);
  root.add(l);
  return l;
};
const fill = (root, sky, ground, n) => root.add(new T.HemisphereLight(sky, ground, n));

function sky(w, h, top, mid, low, moon) {
  return card(w, h, 1500 / w, (g) => {
    const W = w * 100,
      H = h * 100,
      f = g.createLinearGradient(0, -H, 0, 0);
    f.addColorStop(0, top);
    f.addColorStop(0.6, mid);
    f.addColorStop(1, low);
    g.fillStyle = f;
    g.fillRect(-W / 2, -H, W, H);
    if (moon) {
      const [x, y, r] = moon;
      for (let i = 4; i > 0; i--) {
        g.fillStyle = `rgba(255,225,160,${0.07 * (5 - i)})`;
        g.fill(disc(x, -y, r * (1 + i * 0.42)));
      }
      g.fillStyle = '#fff0c2';
      g.fill(disc(x, -y, r));
    }
  }, { glow: 0.58, cast: false });
}
// One rounded treetop, built from overlapping discs of paper, lighter towards the sun.
function crown(g, x, y, r, c, edge) {
  piece(g, disc(x, y + r * 0.2, r * 1.15, r * 0.8), c, { lift: 1.4, grain: 0.4, edge: 3, edgeColor: edge, fade: [x, y - r, x, y + r, 'rgba(255,240,150,.05)', 'rgba(0,20,30,.45)'] });
  for (const [a, b, q] of [[-0.62, 0.02, 0.5], [0.6, 0.06, 0.46], [0.05, -0.32, 0.62], [-0.3, -0.12, 0.42]])
    piece(g, disc(x + a * r, y + b * r, q * r, q * r * 0.72), c, { lift: 0.8, grain: 0.3, edge: 3, edgeColor: edge, fade: [x, y + (b - q) * r, x, y + (b + q) * r, 'rgba(255,240,150,.2)', 'rgba(0,20,30,.25)'] });
}
// A strip of hills or treetops that tiles, for scenery that rolls by.
function ridge(w, h, ppm, color, o = {}) {
  return card(w, h, ppm, (g) => {
    const W = w * 100,
      H = h * 100,
      n = 5,
      amp = [];
    for (let i = 0; i < n; i++) amp.push([(rnd() * 0.16 + 0.05) / (1 + i * 0.5), rnd() * 6.3]);
    const top = (x) => -H * (o.base ?? 0.55) - H * amp.reduce((s, [a, p], i) => s + a * Math.sin(((i + 1) * 2 * Math.PI * x) / W + p), 0);
    let d = `M${-W / 2 - 5} 20`;
    for (let x = -W / 2 - 5; x <= W / 2 + 5; x += W / 120) d += `L${x} ${top(x)}`;
    piece(g, d + `L${W / 2 + 5} 20Z`, color, { edgeColor: o.edge || 'rgba(230,240,255,.5)', edge: o.edgeW || 6, lift: 0, fade: [0, -H * 0.8, 0, 0, 'rgba(255,255,255,.08)', 'rgba(0,0,20,.4)'] });
    if (o.trees)
      for (let i = 0; i < o.trees; i++) {
        const x = (rnd() - 0.5) * W,
          s = (o.tall || 60) * (0.6 + rnd() * 0.7);
        for (const xx of [x, x - W, x + W]) {
          if (Math.abs(xx) > W / 2 + s) continue;
          const y = top(Math.max(-W / 2, Math.min(W / 2, xx))) + 6;
          crown(g, xx, y - s * 0.25, s * 0.62, o.tree || color, o.edge);
        }
      }
  }, { repeat: o.repeat || 3, cast: false, glow: o.glow, fog: true });
}
const scroll = (m, dx) => {
  const w = m.paper.map.image.width; // keep both maps together
  m.paper.map.offset.x = (m.paper.map.offset.x + dx) % 1;
  if (m.material.normalMap) m.material.normalMap.offset.x = m.paper.map.offset.x;
  return w;
};


const leafPath = (x, y, l, w, a) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    q = (u, v) => `${x + u * c - v * s} ${y + u * s + v * c}`;
  return `M${q(0, 0)}Q${q(l * 0.35, -w)} ${q(l, 0)}Q${q(l * 0.35, w)} ${q(0, 0)}Z`;
};
function leaf(g, x, y, l, w, a, c, o = {}) {
  piece(g, leafPath(x, y, l, w, a), c, { edge: 2, ...o });
  g.strokeStyle = 'rgba(23,17,15,.75)';
  g.lineWidth = Math.max(0.5, w * 0.09);
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + Math.cos(a) * l * 0.9, y + Math.sin(a) * l * 0.9);
  g.stroke();
}
// A fern or palm: stems that arc out of one point, with leaflets down both sides.
function fern(g, x, y, r, n, colors, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + ((i + 0.5) / n - 0.5) * (o.spread ?? 2.5) + (rnd() - 0.5) * 0.2,
      l = r * (0.75 + rnd() * 0.35),
      c = colors[i % colors.length];
    let px = x,
      py = y,
      b = a;
    const bend = Math.sign(Math.cos(a) || 1) * 0.11;
    for (let k = 0; k < 11; k++) {
      px += (Math.cos(b) * l) / 11;
      py += (Math.sin(b) * l) / 11;
      b += bend;
      const q = l * 0.3 * Math.sin(((k + 2) / 13) * Math.PI);
      for (const s of [-1, 1]) piece(g, leafPath(px, py, q, q * 0.2, b + s * 0.95), c, { lift: 0.7, grain: 0.25, edge: 1.5, edgeColor: 'rgba(230,255,170,.4)' });
    }
  }
}
const vine = (g, x0, y0, x1, y1, sag, w = 3, c = '#3d5a30') => {
  for (const [col, ww] of [['rgba(5,15,10,.5)', w * 1.7], [c, w], ['rgba(230,255,180,.25)', w * 0.3]]) {
    g.strokeStyle = col;
    g.lineWidth = ww;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
    g.stroke();
  }
};
class Rain extends T.LineSegments {
  constructor(n, w, h, d) {
    const a = new Float32Array(n * 6),
      geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(a, 3));
    super(geo, new T.LineBasicMaterial({ color: '#bcd8e6', transparent: true, opacity: 0.38, depthWrite: false }));
    this.frustumCulled = false;
    this.drops = Array.from({ length: n }, () => [(Math.random() - 0.5) * w, Math.random() * h, (Math.random() - 0.5) * d, 0.8 + Math.random() * 0.5]);
    Object.assign(this, { w, h });
  }
  tick(dt, wind) {
    const a = this.geometry.attributes.position.array;
    this.drops.forEach((q, i) => {
      q[1] -= 9 * q[3] * dt;
      q[0] += wind * q[3] * dt;
      if (q[1] < 0) q[1] += this.h;
      if (q[0] < -this.w / 2) q[0] += this.w;
      a.set([q[0], q[1], q[2], q[0] - wind * 0.026, q[1] + 0.24, q[2]], i * 6);
    });
    this.geometry.attributes.position.needsUpdate = true;
  }
}
// Lightning: 0..1, two quick strokes every few seconds.
const flash = (t) => {
  const c = t % 4.7;
  return c < 0.09 ? 1 : c < 0.16 ? 0.2 : c < 0.3 ? 0.8 : c < 0.6 ? (0.6 - c) * 1.6 : 0;
};
const shafts = (w, h, list, color = '255,240,170') =>
  card(w, h, 40, (g) => {
    for (const [x, a, b, p] of list) {
      const f = g.createLinearGradient(0, -h * 100, 0, 0);
      f.addColorStop(0, `rgba(${color},${p * 0.5})`);
      f.addColorStop(1, `rgba(${color},0)`);
      g.fillStyle = f;
            g.fill(new Path2D(`M${x} ${-h * 100}L${x + a} ${-h * 100}L${x + a + b + a * 0.7} 0L${x + b - a * 0.3} 0Z`));
    }
  }, { glow: 1, add: true });
const swap = (m, to) => {
  m.visible = to;
  return m;
};
const bark = (g, x, y, w, h, n = 40, c = 'rgba(20,12,20,.28)') => {
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = x + rnd() * w,
      b = y + rnd() * h * 0.8,
      l = h * (0.06 + rnd() * 0.2);
    g.strokeStyle = i % 3 ? c : 'rgba(255,240,190,.16)';
    g.lineWidth = 0.8 + rnd() * 2;
    g.beginPath();
    g.moveTo(a, b);
    g.quadraticCurveTo(a + (rnd() - 0.5) * 9, b + l / 2, a + (rnd() - 0.5) * 6, b + l);
    g.stroke();
  }
};

// The Gull, side on, nose to the right. Origin: under the belly, on the wheels.
const RED = '#c8402f',
  CREAM = '#f1e3c0';
function gull(ppm, broken) {
  const p = new T.Group();
  p.add(card(8.4, 3.5, ppm, (g) => {
    const e = { edge: 4, edgeColor: 'rgba(255,250,225,.75)' };
    piece(g, 'M-362 -168L-385 -300Q-380 -316 -350 -314L-318 -300L-262 -186Z', RED, e); // fin
    piece(g, 'M-392 -186L-286 -196L-276 -180L-388 -170Z', CREAM, e);
    if (!broken) piece(g, 'M30 -96L52 -40L62 -40L52 -96Z', '#5b5148', e);
    piece(g, 'M110 -96L142 -40L152 -40L136 -96Z', '#5b5148', e);
    for (const [x, r] of broken ? [[146, 34]] : [[56, 34], [146, 34]]) {
      piece(g, disc(x, -r, r), '#2c2a30', e);
      piece(g, disc(x, -r, r * 0.45), '#b9b2a2', { edge: 3 });
    }
    piece(g, 'M-384 -170Q-250 -214 -110 -234Q-60 -272 20 -276L112 -272Q150 -262 184 -212Q262 -206 286 -186Q296 -160 284 -136Q250 -98 150 -86Q-60 -76 -200 -116Q-330 -150 -384 -170Z', CREAM, { ...e, lift: 2, fade: [0, -270, 0, -80, 'rgba(255,255,255,.18)', 'rgba(70,20,40,.42)'] });
    piece(g, 'M-384 -170Q-330 -182 -284 -192Q-100 -170 292 -166Q294 -150 284 -136Q250 -98 150 -86Q-60 -76 -200 -116Q-330 -150 -384 -170Z', RED, { lift: 0.6, edge: 3, fade: [0, -190, 0, -80, 'rgba(255,190,130,.22)', 'rgba(50,0,30,.45)'] });
    piece(g, 'M-250 -176Q-60 -158 291 -156L291 -149Q-60 -150 -268 -171Z', CREAM, { lift: 0 });
    for (const [a, b] of [[-96, 34], [-48, 38], [4, 40]]) piece(g, rect(a, -236, b, 42, 10), '#26414e', { lift: 0.5, edge: 3, fade: [a, -236, a + b, -194, 'rgba(255,230,170,.6)', 'rgba(20,40,70,.3)'] });
    piece(g, 'M62 -250L112 -252Q140 -240 162 -206L62 -198Z', '#26414e', { lift: 0.5, edge: 3, fade: [62, -250, 160, -200, 'rgba(255,235,180,.7)', 'rgba(20,40,70,.25)'] });
    piece(g, rect(102, -254, 5, 52), CREAM, { lift: 0.3 });
    for (let i = 0; i < 3; i++) piece(g, rect(206 + i * 17, -192, 9, 22, 4), '#3b2a30', { lift: 0 });
    g.fillStyle = CREAM;
    g.font = "42px 'Alfa Slab One'";
    g.textAlign = 'center';
    g.save();
    g.translate(-160, -128);
    g.rotate(0.17);
    g.fillText('GULL', 0, 0);
    g.restore();
    piece(g, disc(292, -161, 15, 19), '#8c3026', e);
  }));
  // the wing hangs over us, so the plane has some depth
  const wing = card(3.4, 1.4, ppm, (g) => {
    if (broken) piece(g, 'M-96 -120L64 -124L52 -70L22 -78L4 -44L-24 -66L-60 -36L-120 -58Z', RED, { edge: 4, lift: 2 });
    else {
      piece(g, 'M-96 -120L64 -124Q84 -120 80 -110L46 -26Q30 -12 0 -12L-122 -14Q-142 -18 -136 -30Z', RED, { edge: 4, lift: 2, fade: [0, -124, 0, -10, 'rgba(255,200,140,.12)', 'rgba(255,230,180,.25)'] });
      piece(g, 'M-119 -62L62 -66L54 -46L-128 -42Z', CREAM, { lift: 0.4, edge: 2 });
    }
  });
  put(wing, 0.05, 1.56, 0.06);
  p.add(wing);
  if (!broken) {
    p.prop = card(0.5, 2.4, 80, (g) => {
      g.fillStyle = 'rgba(60,40,40,.24)';
      g.fill(disc(0, -120, 15, 112));
      g.fillStyle = 'rgba(255,240,200,.35)';
      g.fill(disc(-3, -120, 3, 108));
    }, { glow: 1, ay: 1.2 });
    p.add(put(p.prop, 3.02, 1.61, 0.03));
  }
  return p;
}

// ---------- the airstrip at Puerto Lume ----------
function palm(g, x, y, h, lean, r, c) {
  piece(g, `M${x - 9} ${y}Q${x + lean * 0.3 - 6} ${y - h * 0.5} ${x + lean - 4} ${y - h}L${x + lean + 5} ${y - h}Q${x + lean * 0.3 + 8} ${y - h * 0.5} ${x + 11} ${y}Z`, '#8c6a48', { edge: 3 });
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * (0.02 + (i / 8) * 0.96),
      ex = x + lean + Math.cos(a) * r,
      ey = y - h + Math.sin(a) * r * 0.55 + r * 0.32 * Math.abs(Math.cos(a));
    const mx = x + lean + Math.cos(a) * r * 0.55,
      my = y - h + Math.sin(a) * r * 0.75;
    piece(g, `M${x + lean} ${y - h}Q${mx} ${my - r * 0.13} ${ex} ${ey}Q${mx} ${my + r * 0.12} ${x + lean} ${y - h}Z`, c[i % c.length], { edge: 3 });
  }
}
function strip() {
  reseed(41);
  const root = new T.Group();
  const skies = { dawn: sky(60, 26, '#4aa3a8', '#ffc877', '#ff8a4c', [-520, 1010, 125]), dull: sky(60, 26, '#51707a', '#a9ab8c', '#e2b277'), wet: sky(60, 26, '#26333f', '#465c62', '#7a8f86'), evening: sky(60, 26, '#2d4a78', '#c97f6a', '#ffb765', [560, 640, 120]) };
  for (const k in skies) root.add(put(skies[k], 0, -5, -26));
  root.add(put(ridge(36, 9, 44, '#6b8f8b', { base: 0.42, repeat: 1 }), 0, -1.2, -22), put(ridge(30, 6, 56, '#3f7d62', { base: 0.34, trees: 46, tall: 130, tree: '#3f7d62', repeat: 1 }), 0, -0.9, -16), put(ridge(24, 4, 70, '#215a45', { base: 0.3, trees: 44, tall: 120, tree: '#24604a', repeat: 1 }), 0, -0.5, -10));
  const front = put(card(26, 7, 60, (g) => {
    for (let i = 0; i < 9; i++) {
      const x = -1000 + i * 118 + rnd() * 60,
        y = -330 - rnd() * 230,
        q = 110 + rnd() * 70;
      for (const [a, b, c] of [[-1, 0.35, 0.7], [1, 0.3, 0.65], [0, 0, 1]]) piece(g, disc(x + a * q, y + b * q, c * q * 1.2, c * q * 0.75), '#43545f', { edge: 7, fade: [x, y - q, x, y + q, 'rgba(220,235,240,.4)', 'rgba(0,0,20,.5)'] });
    }
  }), 5.5, 2.2, -19);
  root.add(front);
  // the hangar
  root.add(put(card(5.6, 4, 150, (g) => {
    piece(g, 'M-250 0L-250 -236L0 -322L250 -236L250 0Z', '#d9a35c', { edge: 5 });
    for (let x = -238; x < 250; x += 24) (g.strokeStyle = 'rgba(70,30,20,.55)'), (g.lineWidth = 2), g.beginPath(), g.moveTo(x, 0), g.lineTo(x, -240 - 80 * (1 - Math.abs(x) / 250)), g.stroke();
    piece(g, 'M-276 -226L0 -322L276 -226L272 -250L0 -348L-272 -250Z', '#b9472f', { edge: 5 });
    piece(g, rect(-150, -190, 300, 190), '#2a211d', { edge: 5 });
    piece(g, rect(-128, -84, 60, 84, 3), '#c8402f', { edge: 4 });
    piece(g, rect(60, -58, 74, 58, 3), '#6f7f63', { edge: 4 });
    piece(g, rect(-166, -244, 332, 48, 3), '#f1e3c0', { edge: 5 });
    g.fillStyle = '#b32f24';
    g.font = "33px 'Alfa Slab One'";
    g.textAlign = 'center';
    g.fillText('PUERTO LUME', 0, -208);
  }), -4.6, 0, -6));
  const palms = [];
  for (const [x, z, h, l, q] of [[-1.3, -7, 330, 34, 120], [5.2, -6, 380, -50, 130], [3.9, -8, 300, 40, 120], [-7.0, -4.4, 360, 40, 140]]) {
    const m = put(card(4.4, 5.6, 120, (g) => palm(g, 0, 0, h, l, q, ['#2f7a4a', '#3f8f4d', '#1f5f48'])), x, 0, z);
    palms.push(m);
    root.add(m);
  }
  const floor = card(26, 13, 70, (g) => {
    piece(g, rect(-1300, -1300, 2600, 1300), '#d98a4e', { lift: 0 });
    piece(g, 'M-1300 -1300L1300 -1300L1300 -1010Q600 -960 0 -1000Q-700 -1040 -1300 -980Z', '#6f9a4c', { edge: 5 });
    for (let i = 0; i < 90; i++) {
      const x = (rnd() - 0.5) * 2500,
        y = -rnd() * 960;
      piece(g, `M${x} ${y}Q${x + 50} ${y - 7} ${x + 90 + rnd() * 90} ${y}Q${x + 50} ${y + 6} ${x} ${y}Z`, i % 3 ? '#b8683a' : '#f0b36c', { lift: 0 });
    }
    for (const y of [-520, -440]) piece(g, `M-1300 ${y}Q-400 ${y - 14} 1300 ${y + 6}L1300 ${y + 16}Q-400 ${y} -1300 ${y + 12}Z`, '#a5573a', { lift: 0 });
  }, { cast: false });
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 4.8;
  root.add(floor);
  const sock = put(new T.Group(), 4.1, 0, -4);
  const cone = put(card(1.3, 0.5, 200, (g) => [0, 1, 2, 3].forEach((i) => piece(g, `M${i * 28} ${-20 + i * 2.6}L${i * 28 + 28} ${-17.4 + i * 2.6}L${i * 28 + 28} ${17.4 - i * 2.6}L${i * 28} ${20 - i * 2.6}Z`, i % 2 ? '#f1e3c0' : '#e0532f', { edge: 3 })), { ax: 0.06, ay: 0.25 }), 0.03, 3.05, 0);
  sock.add(card(0.2, 3.4, 120, (g) => piece(g, rect(-3, -330, 6, 330), '#f1e3c0', { edge: 3 })), cone);
  root.add(sock);
  const plane = gull(190);
  root.add(plane);
  const cart = put(new T.Group(), 0.5, 0, 0.16);
  cart.add(card(1.1, 1.2, 300, (g) => {
    piece(g, 'M-44 -30L40 -30L40 -24L-44 -24Z', '#4f6d5c', { edge: 3 });
    piece(g, 'M-44 -26L-50 -96L-42 -98L-36 -28Z', '#4f6d5c', { edge: 3 });
    for (const x of [-26, 26]) (piece(g, disc(x, -13, 13), '#2c2a30', { edge: 3 }), piece(g, disc(x, -13, 5), '#d8c89a', { edge: 2 }));
  }), put(coolerCard(0.5, 700), 0.02, 0.29, 0.02));
  root.add(cart);
  const truck = put(card(4.2, 2.3, 230, (g) => {
    const e = { edge: 4 };
    piece(g, 'M-190 -46L-190 -112L-40 -114L-20 -176Q-14 -186 0 -186L74 -186Q88 -184 96 -172L120 -116L176 -106Q190 -102 192 -84L194 -44Z', '#2b2a33', { ...e, fade: [0, -186, 0, -44, 'rgba(230,240,255,.42)', 'rgba(0,0,0,.4)'] });
    piece(g, 'M-6 -168L42 -170L42 -118L-24 -118Z', '#8fa6a4', { edge: 3, fade: [-6, -170, 30, -118, 'rgba(255,255,255,.5)', 'rgba(0,0,0,0)'] });
    piece(g, 'M50 -170L76 -170L102 -118L50 -118Z', '#8fa6a4', { edge: 3 });
    piece(g, rect(180, -92, 14, 18, 3), '#ffe08a', { edge: 3 });
    piece(g, rect(-196, -56, 392, 13, 3), '#57555e', { edge: 3 });
    for (const x of [-124, 126]) (piece(g, disc(x, -36, 37), '#1d1a1e', e), piece(g, disc(x, -36, 16), '#9b9a92', { edge: 3 }));
  }), -2.5, 0, -0.85);
  // a spare wing, under a tarpaulin, with one brown shoe
  const tarp = put(card(3, 1, 230, (g) => {
    piece(g, 'M-128 0Q-120 -34 -84 -40Q-40 -62 6 -50Q52 -58 84 -34Q112 -28 124 0Z', '#5d7a62', { edge: 6, fade: [0, -60, 0, 0, 'rgba(230,255,220,.3)', 'rgba(5,15,20,.55)'] });
    for (const d of ['M-96 -6Q-70 -26 -76 -38', 'M-30 -4Q-14 -30 -22 -52', 'M40 -4Q44 -28 36 -50', 'M92 -5Q80 -18 84 -32']) (g.strokeStyle = 'rgba(15,25,20,.75)'), (g.lineWidth = 2.2), g.stroke(new Path2D(d));
    piece(g, 'M-126 0L-150 0Q-158 -2 -156 -10L-150 -26Q-146 -32 -138 -28L-124 -18Z', '#7a4a2c', { edge: 5 });
  }), -0.55, 0, 0.62);
  root.add(tarp);
  const beam = put(halo(0.6, '#ffe6a0', 0.7), 1.9, 0.83, 0.05);
  truck.add(beam);
  root.add(truck);
  root.add(put(card(1.5, 1.2, 240, (g) => {
    for (const [x, c] of [[-34, '#2f7d86'], [28, '#c8402f']]) {
      piece(g, rect(x - 28, -88, 56, 88, 4), c, { edge: 4, fade: [x + 28, 0, x - 28, 0, 'rgba(255,240,200,.35)', 'rgba(0,0,20,.6)'] });
      for (const y of [-62, -30]) piece(g, rect(x - 29, y, 58, 5, 2), c, { edge: 3 });
    }
  }), -2.75, 0, 0.55));
  reseed(4);
  root.add(put(card(8, 1.2, 130, (g) => {
    for (let i = 0; i < 44; i++) {
      const x = (i < 22 ? -390 + i * 9 : 200 + (i - 22) * 9) + rnd() * 8,
        h = 34 + rnd() * 52,
        l = (rnd() - 0.5) * 40;
      piece(g, `M${x - 5} 2Q${x} ${-h * 0.6} ${x + l} ${-h}Q${x + 5} ${-h * 0.5} ${x + 6} 2Z`, ['#2f6a3e', '#48853f', '#1f5038'][i % 3], { edge: 2 });
    }
  }, { cast: false }), 0, -0.08, 1.7));
  const rain = put(new Rain(700, 12, 6, 6), 0, 0, -0.5);
  root.add(rain);
  const h = new T.HemisphereLight('#ffe9c0', '#7a5a3a', 1.1);
  root.add(h);
  const sun = key(root, '#ffc98a', 14, [-5.5, 6, 7], [0, 0.7, -0.6], { angle: 0.75 });
  let go = 0;
  return {
    root,
    wide: [0.15, 1.3, 6.4],
    fog: (e) => (e.rain ? ['#667a78', 8, 40] : e.evening ? ['#c98a70', 10, 50] : e.wind ? ['#b9ac84', 10, 52] : ['#f2bd84', 11, 60]),
    tick(dt, t, env) {
      const wet = !!env.rain,
        wind = !!env.wind;
      const eve = !!env.evening;
      swap(skies.wet, wet), swap(skies.evening, eve), swap(skies.dull, wind && !wet && !eve), swap(skies.dawn, !wind && !eve);
      swap(front, wind && !eve), swap(rain, wet), swap(tarp, !!env.tarp);
      if (wet) rain.tick(dt, -2.4);
      go = env.go ? go + dt : 0;
      const u = Math.max(0, go - 0.4);
      if (env.go) {
        put(plane, -3.6 + 0.62 * u * u, Math.max(0, u - 2.6) ** 2 * 0.42 + Math.abs(Math.sin(t * 17)) * 0.015, -2.6);
        plane.rotation.z = Math.min(0.2, Math.max(0, u - 2.3) * 0.16);
      } else (put(plane, 1.0, 0, -1.55), (plane.rotation.z = 0));
      plane.scale.setScalar(env.go ? 0.8 : 0.88);
      swap(plane.prop, !!env.go), (plane.prop.scale.y = 0.94 + Math.random() * 0.1);
      swap(cart, !env.go && !env.nocart), swap(truck, !!env.truck);
      cone.rotation.z = (wind ? -0.08 : -0.85) + Math.sin(t * (wind ? 7 : 1.5)) * (wind ? 0.09 : 0.05);
      palms.forEach((m, i) => (m.rotation.z = Math.sin(t * (wind ? 2.4 : 0.8) + i) * (wind ? 0.035 : 0.01) - (wind ? 0.04 : 0)));
      h.intensity = wet ? 0.85 : wind ? 1.1 : 1.3;
      h.color.set(wet ? '#a9c3cc' : eve ? '#dcb4b0' : '#ffe9c0');
      sun.color.set(wet ? '#b4c8c8' : eve ? '#ff9a5c' : wind ? '#f2d3a4' : '#ffc98a');
      sun.intensity = wet ? 8 : wind ? 11 : 14;
    },
  };
}

// ---------- the air, and the jungle from above ----------
const DAWN = ['#3f9db4', '#9fd0b8', '#ffdf9c'],
  STORM = ['#141c30', '#2c4152', '#5d7a78'],
  GLOOM = ['#466f80', '#8aa39a', '#dcc79a'];
function air() {
  reseed(91);
  const root = new T.Group();
  const skies = { dawn: sky(70, 32, ...DAWN, [900, 1240, 130]), storm: sky(70, 32, ...STORM), gloom: sky(70, 32, ...GLOOM), night: sky(70, 32, '#0a1430', '#1d3060', '#4a4c80', [-900, 1300, 80]) };
  for (const k in skies) root.add(put(skies[k], 0, -6, -30));
  const clouds = (c, edge, seed) => (reseed(seed), card(26, 6, 50, (g) => {
    for (let i = 0; i < 7; i++) {
      const x = -1150 + i * 380 + rnd() * 90,
        y = -250 - rnd() * 170,
        r = 60 + rnd() * 60;
      for (const [a, b, q] of [[-1.5, 0.3, 0.6], [1.5, 0.35, 0.55], [-0.7, 0, 0.85], [0.8, 0.02, 0.8], [0, -0.3, 1]]) piece(g, disc(x + a * r, y + b * r, q * r * 1.25, q * r * 0.7), c, { lift: 3, edge: 6, edgeColor: edge });
    }
  }, { repeat: 2, cast: false, puff: 0.8 }));
  const fair = put(clouds('#fff0d0', 'rgba(255,255,255,.8)', 5), 0, 0.9, -22),
    dark = put(clouds('#3a4a5c', 'rgba(170,200,220,.5)', 8), 0, 0.2, -14);
  dark.scale.set(1.2, 1.2, 1);
  const far = (o) => ridge(40, 14, 40, o.a, { base: 0.5, edgeW: 7, edge: 'rgba(255,250,210,.5)' });
  reseed(17);
  const strips = [
    [fair, 0.12],
    [dark, 1.1],
    [put(far({ a: '#6fa39a' }), 0, -5.6, -26), 0.25],
    [put(ridge(34, 9, 46, '#3f8270', { base: 0.46, trees: 60, tall: 150, tree: '#43876f' }), 0, -5.2, -19), 0.7],
    [put(ridge(26, 6.4, 60, '#2c6a52', { base: 0.46, trees: 56, tall: 170, tree: '#2f7054' }), 0, -5.4, -12), 1.7],
    [put(ridge(16, 3.6, 90, '#164434', { base: 0.3, trees: 30, tall: 170, tree: '#1b4d37' }), 0, -4.1, -1.6), 5],
  ];
  // the river, or what the mine has made of it: a bend that keeps opening between the trees
  const bend = (mine) => (reseed(3), card(26, 4.2, 70, (g) => {
    if (mine) {
      piece(g, 'M-900 -360Q-500 -400 60 -372Q620 -400 900 -330L960 -40L-960 -30Z', '#c58a4e', { edge: 7, lift: 3 });
      for (let i = 0; i < 5; i++) piece(g, `M${-860 + i * 40} ${-330 + i * 52}Q0 ${-380 + i * 56} ${870 - i * 30} ${-320 + i * 54}L${880 - i * 30} ${-300 + i * 54}Q0 ${-352 + i * 56} ${-870 + i * 40} ${-306 + i * 52}Z`, i % 2 ? '#a86a38' : '#dba463', { lift: 1.6, edge: 4 });
    }
    const c = mine ? '#f07f22' : '#8ed4cf';
    piece(g, 'M-1310 -190Q-900 -300 -480 -210Q0 -110 420 -230Q900 -330 1310 -190L1310 -90Q900 -215 460 -120Q0 -8 -500 -98Q-900 -180 -1310 -90Z', c, { edge: 6, lift: 1.5, fade: [0, -300, 0, -40, 'rgba(255,250,200,.45)', mine ? 'rgba(130,20,10,.4)' : 'rgba(0,60,90,.35)'] });
    if (mine)
      for (const x of [-640, -210, 260, 640]) {
        piece(g, `M${x} -300L${x + 100} -330L${x + 104} -318L${x + 8} -286Z`, '#5a4238', { edge: 4 });
        for (const k of [10, 50, 90]) piece(g, rect(x + k, -318 + (50 - k) * 0.1, 5, 60), '#5a4238', { edge: 3 });
        piece(g, poly([x + 120, -300], [x + 150, -340], [x + 190, -340], [x + 215, -300]), '#e8dcc0', { edge: 4 });
      }
  }, { repeat: 2, cast: false, puff: 0.7 }));
  const clean = put(bend(0), 0, -5.05, -9.4),
    foul = put(bend(1), 0, -4.5, -9.2);
  strips.push([clean, 2.1], [foul, 1.6]);
  root.add(...strips.map((q) => q[0]));
  // what there is to see down there: Puerto Lume, an island of stones, or two lines of lights at Itai
  const below = put(card(11, 3.4, 90, (g) => {
    piece(g, 'M-540 -90Q-300 -190 40 -176Q360 -168 540 -96Q300 -30 0 -36Q-340 -30 -540 -90Z', '#d98a4e', { edge: 7 });
    for (let i = 0; i < 24; i++) (g.fillStyle = i % 3 ? '#b8683a' : '#f0b36c'), g.fill(disc(-440 + rnd() * 880, -76 - rnd() * 70, 30 + rnd() * 40, 2.4));
    piece(g, 'M-330 -112L-330 -164L-262 -196L-194 -164L-194 -112Z', '#d9a35c', { edge: 5 }), piece(g, 'M-342 -160L-262 -200L-182 -160L-190 -174L-262 -214L-334 -174Z', '#b9472f', { edge: 4 });
    for (let i = 0; i < 8; i++) crown(g, -500 + i * 144, -30 + (i % 2) * 14, 42, '#2f7054');
  }), 0.2, -3.35, -6.0);
  const chase = [1, 2, 3].map((k) => put(card(4, 1.4, 170, (g) => {
    const man = (x, y, c, o = {}) => {
      const l = o.run ? 9 : 3;
      piece(g, `M${x - 4} ${y - 18}L${x - l - 3} ${y}L${x - l + 2} ${y}L${x} ${y - 14}L${x + l - 2} ${y}L${x + l + 3} ${y}L${x + 4} ${y - 18}Z`, c, { edge: 2.4 }), piece(g, `M${x - 6} ${y - 38}L${x + 6} ${y - 38}L${x + 6} ${y - 16}L${x - 6} ${y - 16}Z`, c, { edge: 2.4 }), piece(g, disc(x, y - 44, 6), o.head || '#eebd9e', { edge: 2.4 });
      if (o.up) for (const s of [-1, 1]) piece(g, `M${x + s * 5} ${y - 37}L${x + s * 14} ${y - 54}L${x + s * 17} ${y - 51}L${x + s * 7} ${y - 30}Z`, c, { edge: 2 });
    };
    const x = k === 1 ? -132 : k === 2 ? -40 : 40;
    piece(g, `M${x - 46} -8L${x - 46} -28L${x - 6} -28L${x + 2} -44L${x + 26} -44L${x + 36} -26L${x + 48} -23L${x + 48} -8Z`, '#2b2a33', { edge: 4 });
    for (const q of [-28, 30]) piece(g, disc(x + q, -8, 9), '#17110f', { edge: 3 });
    if (k === 1) (man(56, 0, '#f3e6c8'), piece(g, rect(66, -13, 18, 13, 1), '#c3ccd2', { edge: 2.4 }));
    if (k === 2) man(92, 0, '#f3e6c8', { run: 1, up: 1 });
    if (k === 3) (man(-46, 0, '#3a3b45', { head: '#c08a62' }), man(-28, 0, '#f3e6c8'), man(-10, 0, '#3a3b45', { head: '#a8714c' }));
  }), 1.2, -2.35, -5.6));
  const isle = put(card(9, 2, 90, (g) => {
    piece(g, 'M-420 -60Q-200 -112 60 -100Q300 -104 420 -64Q200 -24 -40 -30Q-280 -24 -420 -60Z', '#b9ac8c', { edge: 7 });
    for (let i = 0; i < 70; i++) piece(g, disc(-330 + rnd() * 660, -46 - rnd() * 34, 6 + rnd() * 9, 3 + rnd() * 4), ['#8d8676', '#d9cba6'][i % 2], { edge: 1.4 });
  }), 0.6, -3.5, -5.8);
  const fields = put(new T.Group(), 0.3, -3.6, -6.2);
  fields.add(put(card(9, 3, 80, (g) => piece(g, 'M-300 0L-110 -200L130 -200L330 0Z', '#4a7a4c', { edge: 6 })), 0, 0, 0));
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
    const u = i / 7, q = 1.05 - u * 0.62;
    fields.add(put(halo(0.75 * q, '#ff9a3c', 1.2), s * (2.35 - u * 1.62), 0.22 + u * 1.66, 0.1), put(halo(0.24 * q, '#fff0b0', 1.6), s * (2.35 - u * 1.62), 0.22 + u * 1.66, 0.12));
  }
  root.add(below, ...chase, isle, fields);
  const plane = gull(150);
  plane.scale.setScalar(0.46);
  root.add(plane);
  const smoke = new Steam(70, [0, 0, -4.2, 0.1, 0.1, 0.1], { size: 0.7, rise: 0.25, drift: -2.6, life: 2.6, alpha: 0.4, color: '#3a3436' }),
    burn = new Steam(24, [1.6, -1.5, -8.6, 5, 0.2, 0.2], { size: 1.6, rise: 0.6, drift: -0.7, life: 5, alpha: 0.4, color: '#4c4038' }),
    rain = new Rain(900, 16, 10, 7);
  rain.position.set(0, -4, 1);
  const bolt = card(3, 7, 60, (g) => {
    g.strokeStyle = '#f2f6ff';
    for (const [w, d] of [[9, 'M0 -700L-34 -520L26 -450L-22 -270L30 -200L0 0'], [4, 'M26 -450L90 -340L70 -240'], [4, 'M-22 -270L-90 -180']]) (g.lineWidth = w), g.stroke(new Path2D(d));
  }, { glow: 2.4, add: true });
  put(bolt, 3.4, -2.2, -16);
  root.add(smoke, burn, rain, bolt);
  const h = new T.HemisphereLight('#dff0e4', '#3b6350', 1.2);
  root.add(h);
  const sun = key(root, '#ffe0a6', 16, [8, 10, 10], [0, -1, -6], { angle: 0.85, far: 50 });
  const zap = lamp(root, '#cfe0ff', 0, 3, 4, 2, 30);
  return {
    root,
    wide: [0.1, 0.5, 9.6],
    flat: 1,
    fog: (e) => (e.storm ? ['#4d6a70', 10, 44] : e.night ? ['#26305c', 10, 46] : e.gloom ? ['#a4ae98', 14, 62] : ['#d9dfb4', 16, 74]),
    roll: (e, t) => (e.storm ? Math.sin(t * 0.9) * 0.05 : 0.012 * Math.sin(t * 0.4)),
    tick(dt, t, env) {
      const storm = !!env.storm,
        f = storm ? flash(t) : 0;
      const night = !!env.night && !storm;
      swap(skies.storm, storm), swap(skies.night, night), swap(skies.gloom, !storm && !night && !!env.gloom), swap(skies.dawn, !storm && !night && !env.gloom);
      swap(dark, storm || !!env.gloom), swap(fair, !storm && !night && !env.gloom);
      swap(below, !!env.strip), chase.forEach((m, i) => swap(m, env.strip === i + 1)), swap(isle, !!env.bar), swap(fields, !!env.lines);
      if (env.strip === 2) (chase[1].position.x = 1.0 + ((t * 0.16) % 1.2)), (chase[1].position.y = -2.35 + Math.abs(Math.sin(t * 9)) * 0.03);
      swap(strips[5][0], !env.strip && !env.bar && !env.lines); // the nearest trees would roll across what there is to see
      swap(clean, !env.mine && !env.strip), swap(foul, !!env.mine), swap(burn, !!env.mine), swap(rain, storm), swap(smoke, !!env.dive);
      swap(bolt, f > 0.7);
      for (const [m, v] of strips) if (m.visible) scroll(m, (v * (env.dive ? 1.9 : 1) * dt) / (m.geometry.parameters.width / (m.paper.map.repeat.x || 1)));
      const j = storm ? 1 : 0.2;
      if (env.dive) plane.position.set(-0.3 + Math.sin(t * 9) * 0.03, -1.15 + Math.sin(t * 7) * 0.05, -2.4);
      else put(plane, -0.05 + Math.sin(t * 0.23) * 0.3, 0.2 + Math.sin(t * 0.8) * (0.07 + j * 0.12) + Math.sin(t * 5.1) * 0.02 * j, -2.6);
      if (env.turn) plane.position.y += 0.35;
      plane.scale.y = env.turn ? 0.34 : 0.46;
      plane.scale.x = env.turn ? -0.46 : 0.46;
      plane.rotation.z = (env.dive ? -0.3 : env.turn ? 0.22 : 0.04) + Math.sin(t * 0.7) * 0.03 + Math.sin(t * 3.1) * 0.035 * j;
      if (env.dive) (smoke.box.splice(0, 3, 1.0, -0.62, -2.5), smoke.tick(dt));
      plane.prop.scale.y = 0.94 + Math.random() * 0.1;
      if (storm) rain.tick(dt, -7);
      if (env.mine) burn.tick(dt);
      h.intensity = (storm ? 0.75 : night ? 0.7 : env.gloom ? 1 : 1.2) + f * 1.6;
      h.color.set(night ? '#93a4e4' : '#dff0e4');
      sun.color.set(night ? '#b9caf6' : '#ffe0a6');
      sun.intensity = storm ? 5 : night ? 7 : env.gloom ? 11 : 16;
      zap.intensity = f * 30;
    },
  };
}

// ---------- inside the Gull: the near side of the plane is cut away ----------
function cabin() {
  reseed(37);
  const root = new T.Group();
  const day = sky(26, 12, ...DAWN),
    dull = sky(26, 12, ...GLOOM),
    night = sky(26, 12, ...STORM),
    late = sky(26, 12, '#0a1430', '#1d3060', '#4a4c80', [420, 760, 46]);
  for (const m of [day, dull, night, late]) root.add(put(m, 0, -4, -14));
  const strips = [
    [put(ridge(16, 6, 60, '#5b9486', { base: 0.44, repeat: 2, glow: 1 }), 0, -3.0, -11), 0.3],
    [put(ridge(12, 4, 90, '#2f7258', { base: 0.42, trees: 40, tall: 70, tree: '#3d8a66', repeat: 2, glow: 1 }), 0, -1.9, -7), 1],
  ];
  root.add(...strips.map((q) => q[0]));
  const rain = new Rain(260, 8, 4, 1.4);
  put(rain, 0, -0.6, -2.2);
  root.add(rain);
  const smoke = new Steam(30, [2.6, 1.3, -1.6, 0.4, 0.5, 0.2], { size: 0.8, rise: 0.12, drift: -2.0, life: 2.6, alpha: 0.6, color: '#2f2a2c' });
  root.add(smoke);
  const WIN = [[-200, 27], [-98, 25], [-3, 25], [93, 25]];
  const hole = ([x, w]) => `M${x - w} -160L${x - w} -106Q${x - w} -94 ${x - w + 12} -94L${x + w - 12} -94Q${x + w} -94 ${x + w} -106L${x + w} -160Q${x + w} -172 ${x + w - 12} -172L${x - w + 12} -172Q${x - w} -172 ${x - w} -160Z`;
  const SHIELD = 'M140 -178L140 -92L226 -90L268 -104L236 -180Z',
    outer = 'M-340 -260L340 -260L340 20L-340 20Z';
  root.add(put(card(6.8, 2.8, 320, (g) => {
    const wall = new Path2D(outer + WIN.map(hole).join('') + 'M140 -178L140 -92L226 -90L268 -104L236 -180Z');
    piece(g, wall, '#c9bd98', { lift: 0, gouge: 0 });
    piece(g, 'M-340 -84L340 -84L340 20L-340 20Z', '#6f7f63', { lift: 1.2, edge: 3 });
    for (const x of [-250, -149, -51, 45, 134]) piece(g, `M${x - 4} -260L${x + 4} -260L${x + 4} 0L${x - 4} 0Z`, '#a99a74', { lift: 1.4, edge: 3 });
    for (let x = -330; x < 330; x += 13) for (const y of [-78, -186]) piece(g, disc(x, y, 1.1), '#efe4c2', { lift: 0.3, grain: 0 });
    for (const w of WIN) {
      g.lineWidth = 6;
      g.strokeStyle = '#7d5a43';
      g.stroke(new Path2D(hole(w)));
      g.lineWidth = 1.2;
      g.strokeStyle = 'rgba(255,240,200,.6)';
      g.stroke(new Path2D(hole(w)));
    }
    g.lineWidth = 8;
    g.strokeStyle = '#7d5a43';
    g.stroke(new Path2D(SHIELD));
    piece(g, 'M184 -180L191 -180L195 -90L188 -90Z', '#7d5a43', { edge: 2 });
    // pinned up by the pilot: a paper saint, a postcard, a football sticker
    piece(g, rect(-60, -214, 22, 28, 1), '#f2dfa8', { edge: 3 });
    piece(g, disc(-49, -203, 6), '#d9634a', { lift: 0.3 });
    piece(g, rect(30, -212, 34, 22, 1), '#8fc7c4', { edge: 3 });
    piece(g, 'M30 -196L42 -206L52 -198L64 -204L64 -190L30 -190Z', '#e58d5a', { lift: 0.3 });
    vine(g, -340, -226, 340, -224, 16, 2.4, '#a5523a');
  }, { puff: 0.7, ay: 2.6 }), 0, 0, -0.95));
  // tail end: cargo net and sacks
  root.add(put(card(1.3, 2.4, 300, (g) => {
    piece(g, 'M-60 0L-60 -230L-6 -230Q26 -120 10 0Z', '#5f6d55', { edge: 3 });
    for (const [x, y, w, h, c] of [[-54, -62, 60, 62, '#b98d54'], [-56, -112, 52, 52, '#a4683d'], [-54, -160, 44, 48, '#c7a066']]) piece(g, rect(x, y, w, h, 10), c, { edge: 3, fade: [x, y, x, y + h, 'rgba(255,240,200,.2)', 'rgba(40,10,20,.4)'] });
    g.strokeStyle = 'rgba(250,235,190,.75)';
    g.lineWidth = 1.7;
    for (let i = -14; i < 14; i++) for (const q of [1, -1]) (g.save(), g.clip(rect(-60, -166, 66, 166)), g.beginPath(), g.moveTo(-70 + i * 16, 0), g.lineTo(-70 + i * 16 + q * 166, -166), g.stroke(), g.restore());
  }), -2.42, 0, -0.42));
  for (const [i, x] of [-1.45, -0.5, 0.45, 1.42].entries())
    root.add(put(card(0.95, 1.4, 320, (g) => {
      piece(g, 'M-36 0L-40 -112Q-38 -128 -20 -128L18 -128Q34 -127 36 -112L38 0Z', ['#8d5836', '#9a6238', '#845031', '#744a34'][i], { edge: 4, edgeColor: 'rgba(255,225,170,.55)', fade: [0, -128, 0, 0, 'rgba(255,220,160,.2)', 'rgba(40,5,20,.5)'] });
      for (const k of [-16, 0, 16]) (g.strokeStyle = 'rgba(50,15,15,.4)'), (g.lineWidth = 1.6), g.beginPath(), g.moveTo(k, -122), g.lineTo(k, 0), g.stroke();
      if (i === 1) piece(g, 'M-34 -92L-12 -98L-10 -90L-32 -84Z', '#c9ccca', { edge: 3 });
    }), x - 0.1, 0, -0.32));
  // dashboard and yoke
  root.add(put(card(1.5, 1.5, 380, (g) => {
    piece(g, 'M-14 0L-10 -84Q-8 -98 10 -100L74 -108L74 0Z', '#3f4a48', { edge: 4, fade: [0, -108, 0, 0, 'rgba(255,240,200,.16)', 'rgba(0,0,10,.5)'] });
    for (const [x, y, r] of [[8, -80, 9], [31, -84, 10], [55, -86, 9], [12, -56, 7], [32, -58, 8], [54, -60, 7]]) {
      piece(g, disc(x, y, r), '#d8c89a', { edge: 2 });
      piece(g, disc(x, y, r * 0.8), '#1c2628', { lift: 0 });
      g.strokeStyle = '#ffce6b';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + r * 0.6 * Math.cos(x), y - r * 0.6 * Math.abs(Math.sin(x + 1)));
      g.stroke();
    }
    piece(g, 'M-32 -66L-8 -60L-8 -55L-32 -60Z', '#23282b', { edge: 2 });
    piece(g, 'M-42 -84Q-34 -88 -31 -80L-28 -52Q-29 -43 -38 -46Q-42 -48 -38 -54L-39 -74Q-46 -78 -42 -84Z', '#2b2422', { edge: 3 });
  }), 2.12, 0.02, 0.1));
  const red = put(halo(0.8, '#ff3b2b', 1.3), 2.42, 1.02, 0.2);
  root.add(red);
  // the cutaway edge of the near side: hides the seats' feet and frames the picture
  root.add(put(card(8, 0.9, 260, (g) => {
    piece(g, 'M-400 0L-400 -50Q-100 -57 230 -52Q300 -48 400 -30L400 0Z', CREAM, { lift: 3, edge: 6, edgeColor: 'rgba(255,255,240,.85)', fade: [0, -56, 0, 0, 'rgba(255,255,255,0)', 'rgba(90,30,30,.4)'] });
    piece(g, 'M-400 0L-400 -36Q-100 -43 230 -38Q300 -34 400 -17L400 0Z', RED, { lift: 0.8, edge: 4 });
    for (let x = -390; x < 390; x += 16) piece(g, disc(x, -46 + (x > 250 ? (x - 250) * 0.1 : 0), 1.1), '#a99a74', { lift: 0 });
  }, { cast: false }), 0, 0, 0.42), put(card(8, 0.7, 200, (g) => {
    piece(g, 'M-400 -70L400 -70L400 -8Q300 -22 230 -25Q-100 -32 -400 -24Z', RED, { lift: 3, edge: 6, edgeColor: 'rgba(255,240,210,.8)' });
    piece(g, 'M-400 -36Q-100 -44 230 -37Q300 -34 400 -20L400 -8Q300 -22 230 -25Q-100 -32 -400 -24Z', CREAM, { lift: 0.6, edge: 3 });
  }, { cast: false }), 0, 1.92, 0.42));
  const box = put(coolerCard(0.5, 700), 0.93, 0.5, 0.2);
  root.add(box);
  // after the crash: the tree has come in
  const tree = new T.Group();
  reseed(8);
  tree.add(put(card(3.4, 2.6, 240, (g) => {
    piece(g, 'M160 -250Q70 -190 30 -160Q-10 -140 -70 -138L-72 -132Q0 -124 44 -138Q100 -160 165 -190Z', '#6b4a35', { edge: 4 });
    for (let i = 0; i < 30; i++) {
      const u = rnd();
      leaf(g, 150 - u * 210, -215 + u * 80 + (rnd() - 0.5) * 24, 26 + rnd() * 30, 9 + rnd() * 6, rnd() * 6.3, ['#4f9a4c', '#79b84f', '#2f7a4a', '#a6cc5c'][i % 4]);
    }
  }), 1.35, -0.12, -0.55), put(card(2.6, 1.1, 240, (g) => {
    for (let i = 0; i < 26; i++) leaf(g, -110 + rnd() * 220, -80 - rnd() * 24, 26 + rnd() * 34, 9 + rnd() * 7, 0.6 + rnd() * 2, ['#4f9a4c', '#79b84f', '#2f7a4a'][i % 3]);
  }), -1.7, 1.24, -0.2));
  const green = put(card(16, 9, 60, (g) => {
    const f = g.createLinearGradient(0, -900, 0, 0);
    f.addColorStop(0, '#d8e58c');
    f.addColorStop(0.5, '#6cab6a');
    f.addColorStop(1, '#1f5c50');
    g.fillStyle = f;
    g.fillRect(-800, -900, 1600, 900);
    for (let i = 0; i < 150; i++) leaf(g, -760 + rnd() * 1520, -880 + rnd() * 860, 60 + rnd() * 90, 20 + rnd() * 18, rnd() * 6.3, ['#3c8a52', '#5ea457', '#8fc25e', '#2a6d4c'][i % 4], { lift: 3 });
  }, { cast: false, puff: 0.6 }), 0, -3.6, -5);
  tree.add(green, put(shafts(5, 3, [[-140, 40, -60, 0.3], [-20, 26, -60, 0.24], [90, 46, -70, 0.3]]), 0, -0.2, 0.36));
  root.add(tree);
  const h = new T.HemisphereLight('#e6e4cf', '#6a4a3c', 0.85);
  root.add(h);
  const top = key(root, '#ffdda2', 13, [1.6, 4.8, 5.4], [0, 1, -0.6], { angle: 0.56 });
  const zap = lamp(root, '#cfe2ff', 0, 0, 1.7, 1.6, 9),
    alarm = lamp(root, '#ff3a24', 0, 2.0, 1.1, 0.8, 5);
  return {
    root,
    wide: [0.02, 1.18, 5.0],
    fog: (e) => (e.wreck ? ['#7fae72', 8, 30] : e.storm ? ['#3c5260', 8, 30] : e.night ? ['#26305c', 8, 32] : ['#a9cdb8', 9, 40]),
    roll: (e, t) => (e.wreck ? -0.13 + Math.sin(t * 0.8) * 0.012 : e.storm ? Math.sin(t * 1.3) * 0.055 + Math.sin(t * 7) * 0.006 : Math.sin(t * 0.7) * 0.008),
    tick(dt, t, env) {
      const storm = !!env.storm,
        wreck = !!env.wreck,
        f = storm ? flash(t) : 0;
      const dim = !!env.night && !storm;
      swap(night, storm), swap(late, dim), swap(dull, !storm && !dim && !!env.gloom && !env.dawn), swap(day, !storm && !dim && (!env.gloom || !!env.dawn));
      swap(smoke, !!env.smoke), env.smoke && smoke.tick(dt);
      for (const [m] of strips) m.material.color.setScalar(dim ? 0.34 : 1);
      swap(tree, wreck), swap(rain, storm);
      for (const [m, v] of strips) (swap(m, !wreck), scroll(m, (v * dt) / (m.geometry.parameters.width / m.paper.map.repeat.x)));
      if (storm) rain.tick(dt, -9);
      box.visible = !env.nobox;
      box.position.x = (env.box ?? 0.93) + (wreck && !env.box ? 0.05 + Math.sin(t * 0.8) * 0.04 : 0);
      box.rotation.z = wreck ? -0.12 + Math.sin(t * 0.8) * 0.04 : storm ? Math.sin(t * 6) * 0.02 : 0;
      const a = storm || env.smoke ? Math.max(0, Math.sin(t * 6.5)) : 0;
      red.visible = a > 0.05;
      red.material.opacity = a;
      alarm.intensity = a * 5;
      zap.intensity = f * 9;
      h.intensity = storm ? 0.62 : dim ? 0.6 : wreck ? 0.95 : env.gloom ? 0.72 : 0.85;
      h.color.set(storm ? '#8fb0c8' : dim ? '#8c9ce0' : wreck ? '#d3efb4' : '#e6e4cf');
      top.color.set(storm ? '#a9c4d6' : dim ? '#f4c890' : wreck ? '#f4f0ae' : env.gloom ? '#f0dcb8' : '#ffdda2');
      top.intensity = storm ? 8 : dim ? 6.5 : env.gloom ? 10 : 13;
    },
  };
}
const dials = new Set();
function coolerCard(h, ppm, temp = 4) {
  // drawn about a metre wide, scaled to size
  const c = card(1.3, 1.05, ppm * h, (g) => {
    piece(g, 'M-30 -84Q-30 -98 -16 -98L16 -98Q30 -98 30 -84L24 -84Q24 -92 16 -92L-16 -92Q-24 -92 -24 -84Z', '#8b979c', { edge: 3 });
    piece(g, rect(-56, -66, 112, 66, 7), '#eef1ea', { edge: 5, edgeColor: 'rgba(255,255,255,.9)', fade: [-56, -66, 56, 0, 'rgba(255,255,255,.2)', 'rgba(40,60,90,.4)'] });
    piece(g, rect(-60, -86, 120, 24, 7), '#f8faf3', { edge: 5, edgeColor: 'rgba(255,255,255,.9)', fade: [0, -86, 0, -62, 'rgba(255,255,255,0)', 'rgba(40,60,90,.28)'] });
    for (const x of [-46, 36]) piece(g, rect(x, -88, 10, 88, 1), '#ef7d2b', { lift: 0.8, edge: 3 });
    piece(g, rect(-25, -45, 9, 27), '#d43a35', { lift: 0.3 });
    piece(g, rect(-34, -36, 27, 9), '#d43a35', { lift: 0 });
    piece(g, rect(1, -46, 30, 24, 3), '#22303a', { edge: 3 });
    piece(g, rect(4, -43, 24, 18, 2), '#0f3b56', { lift: 0 });
    g.fillStyle = temp > 8 ? '#ff9a7a' : '#8df0ff';
    g.font = `700 ${temp > 9 ? 9.5 : 11}px Cabin`;
    g.textAlign = 'center';
    g.fillText(temp + '°C', 16, -30);
  });
  c.scale.setScalar(h);
  c.add(put(halo(0.7, '#4fd6ff', 0.4), 0.16, 0.34, 0.05));
  // the same number on every box in the picture: whatever it read when they last looked
  let now = temp, over = null;
  if (h < 1 && temp === 4) dials.add((deg) => {
    if (deg === now) return;
    now = deg;
    if (over) c.remove(over);
    over = deg === temp ? null : put(card(0.34, 0.26, ppm * h, (g) => {
      piece(g, rect(-12, -21, 24, 18, 2), '#0f3b56', { lift: 0 });
      g.fillStyle = deg > 8 ? '#ff9a7a' : '#8df0ff';
      g.font = `700 ${deg > 9 ? 9.5 : 11}px Cabin`;
      g.textAlign = 'center';
      g.fillText(deg + '°C', 0, -8);
    }, { cast: false }), 0.16, 0.22, 0.008);
    if (over) c.add(over);
  });
  return c;
}

// ---------- the forest: straight up in it, and down on its floor ----------
const GREENS = ['#2f7a4a', '#4f9a4c', '#1f5f48', '#79b84f'];
function trunks(w, h, ppm, n, c, o = {}) {
  return card(w, h, ppm, (g) => {
    const W = w * 100,
      H = h * 100;
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + ((i + 0.5) / n + (rnd() - 0.5) * 0.06) * W,
        r = (o.r || 22) * (0.6 + rnd() * 0.8),
        k = (rnd() - 0.5) * 60;
      const d = `M${x - r + k} ${-H}Q${x - r * 0.8} ${-H * 0.4} ${x - r * 1.1} -60Q${x - r * 1.4} -14 ${x - r * 2.6} 6L${x + r * 2.6} 6Q${x + r * 1.4} -14 ${x + r * 1.1} -60Q${x + r * 0.8} ${-H * 0.4} ${x + r + k} ${-H}Z`;
      piece(g, d, c, { lift: 3, edge: 5, edgeColor: 'rgba(240,255,190,.4)' });
    }
    for (let i = 0; i < (o.ferns ?? n); i++) fern(g, -W / 2 + rnd() * W, 0, 60 + rnd() * 80, 7, o.greens || GREENS);
  }, { cast: false, puff: 0.7 });
}
const haze = (stops, w = 40, h = 22) =>
  card(w, h, 20, (g) => {
    const f = g.createLinearGradient(0, -h * 100, 0, 0);
    stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c));
    g.fillStyle = f;
    g.fillRect(-w * 50, -h * 100, w * 100, h * 100);
  }, { glow: 1 });

function treetop() {
  reseed(61);
  const root = new T.Group();
  root.add(put(haze(['#f6edb0', '#b9d58c', '#5da48c', '#1c5a5c', '#0d3340']), 0, -10, -26));
  root.add(put(trunks(30, 20, 34, 9, '#4c8c7a', { r: 46, ferns: 0 }), 0, -10, -18), put(trunks(26, 18, 44, 6, '#2d6a5c', { r: 50, ferns: 0 }), 1, -9, -11));
  for (const [z, y, c, s] of [[-14, -5.2, '#3b8069', 9], [-8, -4.7, '#205c4c', 11]]) root.add(put(ridge(24, 4, 50, c, { base: 0.4, trees: 30, tall: 190, tree: c, repeat: 1 }), 0, y, z));
  // the great kapok
  root.add(put(card(11, 12, 120, (g) => {
    piece(g, 'M-250 -1200Q-215 -700 -250 -380Q-262 -160 -300 0L10 0Q-20 -260 -22 -440Q-10 -520 90 -590Q250 -660 540 -700L540 -752Q250 -730 80 -676Q-20 -640 -40 -720Q-50 -950 -30 -1200Z', '#8c7a68', { lift: 4, edge: 9, edgeColor: 'rgba(255,248,210,.65)', fade: [-280, 0, 20, 0, 'rgba(40,20,50,.55)', 'rgba(255,240,180,.2)'] });
    piece(g, 'M-250 -640Q-380 -700 -540 -690L-540 -730Q-370 -746 -232 -690Z', '#7b6a5c', { edge: 7 });
    piece(g, 'M-20 -330Q80 -290 190 -300Q280 -306 360 -350L364 -326Q290 -270 190 -262Q60 -256 -26 -286Z', '#7b6a5c', { edge: 7 });
    bark(g, -250, -1150, 220, 1100, 150);
    for (let i = 0; i < 90; i++) {
      const k = i % 3;
      const x = k ? 60 + rnd() * 470 : -530 + rnd() * 270,
        y = (k ? -690 - rnd() * 60 : -730) + (rnd() - 0.5) * 100;
      leaf(g, x, y, 40 + rnd() * 50, 13 + rnd() * 10, rnd() * 6.3, GREENS[i % 4], { lift: 2 });
    }
    for (let i = 0; i < 34; i++) leaf(g, 90 + rnd() * 270, -320 + rnd() * 50, 34 + rnd() * 40, 12 + rnd() * 8, rnd() * 6.3, GREENS[i % 4], { lift: 2 });
    for (const [a, b, c, d, q] of [[170, -690, 330, -330, 60], [260, -700, 420, -640, 120], [-420, -700, -260, -500, 90], [60, -650, 110, -280, 30]]) vine(g, a, b, c, d, q, 4);
  }), -0.7, -4.2, -3.4));
  const plane = gull(150, true),
    hang = new T.Group();
  plane.scale.setScalar(0.5);
  plane.rotation.z = -0.92;
  put(plane, -0.62, -0.62, 0);
  hang.add(plane);
  put(hang, 1.0, 1.35, -2.7);
  root.add(hang);
  root.add(put(card(7, 3, 130, (g) => {
    for (let i = 0; i < 60; i++) leaf(g, (rnd() - 0.5) * 420, -120 + (rnd() - 0.5) * 60, 40 + rnd() * 50, 13 + rnd() * 9, rnd() * 6.3, GREENS[i % 4], { lift: 2 });
  }), 1.5, -0.55, -2.4));
  const front = put(card(12, 7, 80, (g) => {
    for (const s of [-1, 1]) for (let i = 0; i < 26; i++) leaf(g, s * (330 + rnd() * 230), -rnd() * 660, 90 + rnd() * 90, 26 + rnd() * 18, (s > 0 ? Math.PI : 0) + (rnd() - 0.5) * 1.6, ['#123f36', '#1a5141', '#0e342f'][i % 3], { lift: 3 });
  }), 0, -2.9, 1.8);
  root.add(front, put(shafts(14, 10, [[-300, 90, -260, 0.34], [-60, 60, -260, 0.26], [180, 130, -300, 0.34], [430, 70, -260, 0.24]]), 0.6, -4, -2.2));
  const fall = new Snow(160, 12, 9, 6, 0.07);
  fall.material.color.set('#b9d86a');
  put(fall, 0, -4, -1);
  root.add(fall);
  fill(root, '#e4f2c0', '#1e5a55', 1.15);
  key(root, '#fff0ac', 17, [5, 10, 7], [0, 0, -3], { angle: 0.8, far: 40 });
  return {
    root,
    wide: [0.55, 0.5, 9.2],
    flat: 1,
    fog: () => ['#8fc79a', 13, 62],
    roll: (e, t) => Math.sin(t * 0.5) * 0.01,
    tick(dt, t) {
      hang.rotation.z = Math.sin(t * 0.9) * 0.022;
      hang.position.y = 1.35 - 0.05 * ((t * 0.12) % 1);
      fall.tick(dt, t, -0.1);
    },
  };
}

function forest() {
  reseed(19);
  const root = new T.Group();
  const day = put(haze(['#f3eea6', '#c3d98c', '#7dba86', '#3d8a74']), 0, -6, -22),
    dusk = put(haze(['#10203c', '#22355a', '#6a4f74', '#c47a62']), 0, -8, -22);
  root.add(day, dusk);
  root.add(put(trunks(28, 13, 44, 11, '#5f9f83', { r: 26, ferns: 14, greens: ['#5f9f83', '#73ae84'] }), 0, -0.3, -15));
  root.add(put(trunks(20, 11, 60, 7, '#35755f', { r: 28, ferns: 16, greens: ['#35755f', '#468a63'] }), 0.6, -0.2, -9));
  root.add(put(trunks(15, 9, 90, 4, '#1f5548', { r: 26, ferns: 14, greens: ['#22604b', '#33774f', '#1a4d42'] }), 0.2, -0.1, -5));
  // the foot of the kapok: roots like walls
  root.add(put(card(6, 6.4, 200, (g) => {
    piece(g, 'M-110 -640Q-96 -400 -130 -250Q-170 -90 -290 6L290 6Q170 -30 110 -120Q64 -210 62 -360Q60 -500 70 -640Z', '#8c7a68', { lift: 4, edge: 7, edgeColor: 'rgba(255,248,210,.6)', fade: [-130, 0, 100, 0, 'rgba(40,20,50,.5)', 'rgba(255,240,180,.18)'] });
    bark(g, -110, -620, 170, 560, 110);
    for (const [d, c] of [['M-60 -330Q-70 -130 -190 6L-90 6Q-34 -120 -40 -330Z', '#78685a'], ['M10 -300Q30 -110 180 6L60 6Q-8 -110 -8 -300Z', '#9a8873'], ['M-26 -250Q-20 -90 20 6L-46 6Q-50 -100 -40 -250Z', '#857361']]) piece(g, d, c, { lift: 3, edge: 6, edgeColor: 'rgba(255,248,210,.5)' });
    for (let i = 0; i < 30; i++) piece(g, disc(-170 + rnd() * 330, -rnd() * 60, 9 + rnd() * 16, 5 + rnd() * 6), ['#6f9c46', '#568a45'][i % 2], { lift: 0.8 });
    for (const [a, b, c, d, q] of [[-90, -640, -60, -200, 20], [40, -640, 90, -330, 60], [0, -640, 20, -420, 30]]) vine(g, a, b, c, d, q, 3.4);
  }), -1.75, 0, -1.7));
  const floor = card(22, 12, 80, (g) => {
    piece(g, rect(-1100, -1200, 2200, 1200), '#5d6f43', { lift: 0 });
    for (let i = 0; i < 700; i++) leaf(g, (rnd() - 0.5) * 2200, -rnd() * 1200, 18 + rnd() * 26, 5 + rnd() * 6, rnd() * 6.3, ['#7c7a3e', '#a07a3c', '#4b6a3e', '#8a5a34', '#6c8a48'][i % 5], { lift: 0.6 });
  }, { cast: false, puff: 0.6 });
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 4.6;
  root.add(floor);
  reseed(29);
  for (const [x, z, r] of [[2.7, -1.2, 110], [-3.2, 0.3, 100], [3.1, 0.5, 90], [0.3, -2.6, 90]]) root.add(put(card(3, 1.8, 170, (g) => fern(g, 0, 0, r, 9, GREENS, { spread: 2.7 })), x, 0, z));
  root.add(put(card(9, 5, 100, (g) => {
    for (const s of [-1, 1]) for (let i = 0; i < 15; i++) leaf(g, s * (270 + rnd() * 150), -rnd() * 480, 80 + rnd() * 70, 24 + rnd() * 14, (s > 0 ? Math.PI : 0) + (rnd() - 0.5) * 1.5, ['#123f36', '#1a5141', '#0e342f'][i % 3], { lift: 3 });
  }, { cast: false }), 0, -0.5, 2.0));
  // what Sam sits against
  const log = put(card(1.9, 0.75, 320, (g) => {
    piece(g, 'M-84 0Q-94 -26 -80 -46Q0 -58 78 -48Q92 -24 82 0Z', '#7a5a42', { lift: 2, edge: 5, fade: [0, -52, 0, 0, 'rgba(255,240,180,.15)', 'rgba(20,5,20,.5)'] });
    piece(g, disc(78, -24, 11, 23), '#c89e6c', { edge: 4 });
    for (const r of [0.66, 0.34]) (g.strokeStyle = 'rgba(90,50,30,.6)'), (g.lineWidth = 1.2), g.stroke(disc(78, -24, 11 * r, 23 * r));
    piece(g, 'M-82 -42Q-40 -60 6 -53Q40 -58 62 -50Q50 -38 30 -40Q8 -32 -14 -40Q-40 -30 -56 -38Q-72 -30 -82 -42Z', '#7fae4c', { lift: 1, edge: 3 });
    for (const [x, y] of [[-50, -56], [-40, -59], [44, -56]]) piece(g, `M${x - 6} ${y + 2}Q${x} ${y - 9} ${x + 6} ${y + 2}Z`, '#e2764a', { edge: 3 });
  }), -1.28, 0, 0.24);
  const bed = put(card(2.3, 0.8, 320, (g) => {
    piece(g, 'M-86 -44L86 -46Q80 -12 0 -10Q-80 -12 -86 -44Z', '#a4683d', { lift: 2, edge: 5, fade: [0, -46, 0, -8, 'rgba(255,230,170,.2)', 'rgba(40,5,20,.5)'] });
    for (const x of [-48, 0, 48]) (g.strokeStyle = 'rgba(50,15,15,.45)'), (g.lineWidth = 1.6), g.beginPath(), g.moveTo(x, -44), g.lineTo(x * 0.9, -12), g.stroke();
    piece(g, 'M-108 -50L108 -53L108 -44L-108 -41Z', '#c9a868', { lift: 1.4, edge: 4 });
    for (const x of [-80, -30, 30, 80]) piece(g, rect(x - 3, -54, 7, 15, 1), '#ef7d2b', { edge: 3 });
  }), -1.28, 0, 0.24);
  const box = put(coolerCard(0.46, 700), -0.62, 0, 0.34);
  root.add(log, bed, box);
  // the Gull: first over their heads, then not
  const plane = gull(150, true),
    nest = put(card(6, 2.4, 110, (g) => {
      piece(g, 'M-290 -120Q-100 -96 60 -130Q180 -150 290 -210L292 -190Q190 -120 60 -104Q-100 -70 -290 -92Z', '#6b5a4c', { edge: 6 });
      for (let i = 0; i < 70; i++) leaf(g, (rnd() - 0.5) * 540, -125 + (rnd() - 0.5) * 110, 34 + rnd() * 44, 12 + rnd() * 8, rnd() * 6.3, GREENS[i % 4], { lift: 2 });
    }), 1.3, 2.5, -3.2);
  plane.scale.setScalar(0.42);
  const wreckSmoke = new Steam(26, [1.9, 0.9, -2.6, 0.6, 0.2, 0.2], { size: 1.0, rise: 0.55, drift: 0.12, life: 4.5, alpha: 0.4, color: '#57534c' });
  root.add(plane, nest, wreckSmoke);
  // to lie behind; and forty people walking, seen from the front of the line
  reseed(47);
  const cover = put(card(8, 1.6, 150, (g) => {
    for (let i = 0; i < 14; i++) fern(g, -370 + i * 57 + rnd() * 20, 0, 66 + rnd() * 28, 8, i % 2 ? ['#2f7a4a', '#4f9a4c'] : ['#1f5f48', '#3a8a4c'], { spread: 2.7 });
  }), 0, -0.12, 0.72);
  const column = put(new T.Group(), 0, 0, 0);
  column.men = Array.from({ length: 13 }, (_, i) => {
    const m = card(1.3, 2.1, 120, (g) => folk(g, 0, 0, 146 + ((i * 17) % 30), { top: ['#8a8a72', '#b08a5c', '#c0a070', '#6f7f7a', '#a07a5a'][i % 5], leg: ['#5a5a50', '#4a4a55'][i % 2], skin: ['#a8714c', '#8a5a3c', '#b87748'][i % 3], hat: i % 3 === 0 ? '#c9a45a' : 0 }));
    column.add(m);
    return m;
  });
  root.add(cover, column);
  let fell = null,
    drop = 1;
  const rays = put(shafts(11, 7, [[-320, 70, -120, 0.34], [-90, 44, -120, 0.26], [130, 90, -150, 0.32], [380, 50, -120, 0.24]]), 0.4, -0.2, -2.0),
    dust = new Snow(170, 9, 4, 5, 0.035);
  dust.material.color.set('#fff0a8');
  root.add(rays, dust);
  const h = new T.HemisphereLight('#e8f2c4', '#3e5a3c', 1.0);
  root.add(h);
  const sun = key(root, '#fff0b0', 14, [3.4, 7, 6.4], [0, 0.6, -0.8], { angle: 0.7 });
  const cold = lamp(root, '#7fa6ff', 0, -2.6, 2.6, 2.4, 9),
    ember = lamp(root, '#ff9a5a', 0, 3.2, 1.2, 1.4, 7);
  return {
    root,
    wide: [0.1, 1.22, 5.9],
    fog: (e) => (e.dusk || e.night ? ['#3c4468', 6, 30] : ['#a5cb8c', 8, 36]),
    tick(dt, t, env) {
      const night = !!env.dusk || !!env.night;
      swap(cover, !!env.hide), swap(column, !!env.line), swap(plane, !env.line);
      if (env.line) column.men.forEach((m, i) => put(m, ((((i * 0.92 + t * 0.34) % 12) + 12) % 12) - 6, Math.abs(Math.sin(t * 3.2 + i * 1.7)) * 0.03, -1.35 - (i % 2) * 0.5));
      swap(day, !night), swap(dusk, night), swap(rays, !night), swap(dust, !night);
      if (fell === null || (fell && !env.fell)) drop = env.fell ? 1 : 0;
      fell = !!env.fell;
      drop = Math.min(1, drop + (fell ? dt * 1.5 : 0));
      const q = drop * drop;
      put(plane, 0.95 + q * 0.35, 2.55 - q * 2.45 + (fell ? 0 : Math.sin(t * 1.3) * 0.02), -2.9);
      plane.rotation.z = -0.62 + q * 0.42 + (fell ? 0 : Math.sin(t * 1.1) * 0.03);
      swap(wreckSmoke, fell && !env.line), wreckSmoke.tick(dt);
      swap(nest, !env.line);
      swap(bed, !!env.stretcher), swap(log, !env.stretcher && !env.nolog), swap(box, !env.nobox), (box.position.x = env.box ?? -0.62);
      if (!night) dust.tick(dt * 0.3, t, 0);
      h.intensity = night ? 0.62 : 1;
      h.color.set(night ? '#7f92d8' : '#e8f2c4');
      sun.color.set(night ? '#f0a27c' : '#fff0b0');
      sun.intensity = night ? 6 : 14;
      cold.intensity = night ? 4 : 0;
      ember.intensity = night ? 2.5 : 0;
    },
  };
}

// ---------- things held up to the audience ----------
function detail() {
  reseed(77);
  const root = new T.Group();
  root.add(put(card(7, 4, 200, (g) => {
    piece(g, rect(-360, -400, 720, 420), '#173f38', { lift: 0 });
    for (let i = 0; i < 60; i++) leaf(g, (rnd() - 0.5) * 700, -rnd() * 400, 60 + rnd() * 70, 20 + rnd() * 14, rnd() * 6.3, ['#1c4c40', '#225a48', '#16423a', '#2b6b4e'][i % 4], { lift: 3 });
  }, { cast: false }), 0, -1, -0.8));
  const plate = (paint, k, y) => card(3.4, 2.1, 520, (g) => (g.translate(0, y), g.scale(k, k), paint(g)), { ay: 1.55 });
  const box = (g, open) => {
    if (open) piece(g, 'M-60 -56L-52 -104L52 -104L60 -56Z', '#8e99a4', { edge: 4 });
    piece(g, rect(-62, -58, 124, 52, 5), '#b9c3cb', { edge: 5, fade: [-62, -58, 62, 0, 'rgba(255,255,255,.6)', 'rgba(20,20,40,.5)'] });
  };
  const note = (g, x, y, a, k = 1) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(k, k);
    piece(g, rect(-24, -11, 48, 22, 1), '#a8c88f', { edge: 2 });
    piece(g, rect(-20, -8, 40, 16), '#c3dba8', { lift: 0 });
    piece(g, disc(0, 0, 6), '#5f8d5c', { lift: 0 });
    g.restore();
  };
  const crackedCard = (temp) => {
  const cracked = coolerCard(1, 900, temp);
  cracked.add(put(card(1.3, 1.05, 900, (g) => {
    g.strokeStyle = '#17110f';
    g.lineWidth = 2.2;
    g.stroke(new Path2D('M-20 -86L-10 -74L-18 -62L-4 -48L-12 -34M-10 -74L4 -70M-4 -48L-14 -52'));
    for (const [x, y, a] of [[-22, -70, 0.5], [2, -56, -0.4]]) (g.save(), g.translate(x, y), g.rotate(a), piece(g, rect(-24, -5, 48, 10), '#cfcab4', { edge: 2 }), g.restore());
  }), 0, 0, 0.01));
    return cracked;
  };
  const props = {
    cooler: coolerCard(1, 900),
    cracked: crackedCard(4),
    letter: card(1.3, 1.3, 900, (g) => {
      g.rotate(0.04);
      piece(g, 'M-44 -112L42 -110L44 -12L-46 -10Z', '#f3ead0', { edge: 4 });
      piece(g, rect(-37, -104, 72, 11), '#27506a', { lift: 0 });
      const w = (t, x, y, f, c) => ((g.fillStyle = c), (g.font = f), g.fillText(t, x, y));
      w('BANCO DEL LITORAL', -33, -96, "5.2px 'Alfa Slab One'", '#f3ead0');
      w('FINAL NOTICE', -37, -78, "8.6px 'Alfa Slab One'", '#c22c2c');
      ['Ms. Rosa Vega', 'Loan 0417, aircraft: "Gull"', 'You have not paid. We will take', 'the plane on the first of the month.'].forEach((t, i) => w(t, -37, -65 + i * 8.4, '600 4.5px Cabin', '#2b2220'));
      piece(g, disc(24, -24, 10), '#c22c2c', { edge: 1.5 });
      w('26 days', -37, -22, "8px 'Alfa Slab One'", '#2b2220');
    }),
    cash: card(1.8, 1.1, 800, (g) => {
      for (let i = 0; i < 5; i++) note(g, -34 + i * 17, -44 - Math.abs(2 - i) * -3, -0.42 + i * 0.2, 1.5);
      piece(g, 'M-20 4L-24 -26Q-26 -38 -14 -38L16 -40Q30 -38 26 -24L22 4Z', '#eebd9e', { edge: 4 });
      for (const x of [-12, 0, 12]) (g.strokeStyle = '#17110f'), (g.lineWidth = 1.4), g.beginPath(), g.moveTo(x, -38), g.lineTo(x + 1, -22), g.stroke();
      piece(g, 'M-24 -30Q-40 -44 -34 -58Q-26 -60 -22 -46L-12 -34Z', '#eebd9e', { edge: 3 });
      piece(g, 'M-26 4L-25 -8L24 -8L25 4Z', '#e4d8b8', { edge: 3 });
      piece(g, rect(-24, -18, 47, 7, 2), '#e0b03e', { edge: 2.4 });
    }),
    case: card(1.7, 1.3, 800, (g) => {
      box(g, 1);
      for (let i = 0; i < 9; i++) note(g, -44 + (i % 5) * 22, -58 - (i > 4 ? 9 : 0), (rnd() - 0.5) * 0.3, 0.9);
      g.save();
      g.translate(26, -66);
      g.rotate(0.16);
      piece(g, rect(-19, -26, 38, 46, 2), '#1d1a20', { edge: 3 });
      piece(g, rect(9, -26, 4, 46), '#cf2f33', { lift: 0 });
      g.restore();
      piece(g, 'M-62 -50L62 -50L62 -12Q62 -6 56 -6L-56 -6Q-62 -6 -62 -12Z', '#b9c3cb', { edge: 5, fade: [-62, -50, 62, 0, 'rgba(255,255,255,.6)', 'rgba(20,20,40,.5)'] });
      for (const x of [-36, 24]) piece(g, rect(x, -46, 13, 12, 1), '#e3e8ea', { edge: 3 });
    }),
    burst: card(2.3, 1.2, 700, (g) => {
      g.save();
      g.rotate(-0.12);
      box(g, 1);
      g.restore();
      for (let i = 0; i < 20; i++) note(g, (rnd() - 0.5) * 190, -8 - rnd() * 62, rnd() * 3, 0.8);
      g.save();
      g.translate(24, -34);
      g.rotate(-0.3);
      piece(g, rect(-22, -29, 44, 56, 2), '#1d1a20', { edge: 4 });
      piece(g, rect(11, -29, 5, 56), '#cf2f33', { lift: 0 });
      g.restore();
    }),
    radio: card(1, 1.5, 900, (g) => {
      piece(g, rect(12, -136, 6, 44, 2), '#17110f', { edge: 1 });
      piece(g, rect(-27, -98, 54, 90, 6), '#d9a22f', { edge: 5, fade: [-27, 0, 27, 0, 'rgba(255,250,210,.5)', 'rgba(20,10,0,.55)'] });
      piece(g, rect(-19, -90, 38, 18, 2), '#a9c78e', { edge: 3 });
      g.fillStyle = '#17110f';
      g.font = '700 12px Cabin';
      g.fillText('CH 7', -13, -77);
      for (let i = 0; i < 6; i++) piece(g, rect(-18, -62 + i * 6, 36, 3), '#17110f', { edge: 0 });
      for (const x of [-15, 0, 15]) piece(g, disc(x, -18, 4), '#c8402f', { edge: 2 });
      g.strokeStyle = '#17110f';
      g.lineWidth = 1.5;
      g.stroke(new Path2D('M-27 -66L-16 -58L-20 -46L-8 -40'));
    }),
    flare: card(1.6, 1.2, 900, (g) => {
      g.rotate(-0.08);
      piece(g, 'M-58 -84L20 -88Q30 -88 30 -78L30 -62L-4 -58L-58 -58Z', '#e2602c', { edge: 5, fade: [0, -88, 0, -56, 'rgba(255,240,200,.5)', 'rgba(40,0,0,.5)'] });
      piece(g, 'M2 -62L30 -64L46 -14Q46 -8 40 -8L22 -8Z', '#3a2a2a', { edge: 5 });
      piece(g, disc(-2, -48, 11), '#0000', { edge: 4 });
      piece(g, rect(-64, -88, 12, 34, 2), '#b63f1c', { edge: 4 });
      piece(g, rect(-56, -34, 34, 15, 3), '#d43a35', { edge: 4 });
      piece(g, rect(-28, -34, 9, 15), '#e0b03e', { edge: 3 });
    }),
    machete: card(2.3, 1.1, 800, (g) => {
      g.rotate(-0.22);
      piece(g, 'M-40 -62L70 -74Q96 -74 88 -56Q74 -34 40 -36L-40 -44Z', '#c9d2d4', { edge: 5, fade: [0, -34, 0, -74, 'rgba(255,255,255,.7)', 'rgba(20,20,40,.35)'] });
      piece(g, 'M-104 -58Q-106 -40 -96 -36L-40 -40L-40 -64L-88 -66Q-102 -68 -104 -58Z', '#8a4a2b', { edge: 5 });
      for (const x of [-84, -68, -52]) piece(g, disc(x, -51, 3), '#e0b03e', { edge: 2 });
    }),
    medkit: card(1.6, 1.25, 850, (g) => {
      piece(g, 'M-22 -92Q-22 -108 0 -108Q22 -108 22 -92', '#0000', { edge: 7 });
      piece(g, rect(-60, -92, 120, 86, 10), '#c8302c', { edge: 5, fade: [-60, -92, 60, 0, 'rgba(255,220,190,.45)', 'rgba(40,0,0,.6)'] });
      piece(g, disc(0, -50, 29), '#f6efda', { edge: 4 });
      piece(g, rect(-6, -70, 12, 40), '#c8302c', { lift: 0 });
      piece(g, rect(-20, -56, 40, 12), '#c8302c', { lift: 0 });
    }),
    // the girl on the roof: two hands and the rain
    memory: plate((g) => {
      piece(g, rect(-280, -290, 560, 420), '#23485c', { edge: 0 });
      for (let i = 0; i < 90; i++) {
        const x = (rnd() - 0.5) * 360,
          y = -160 + rnd() * 200;
        piece(g, `M${x} ${y}L${x - 7} ${y + 26}L${x - 5} ${y + 26}Z`, '#8fc0c8', { lift: 0 });
      }
      for (let i = 0; i < 5; i++) piece(g, `M-180 ${2 + i * 11}Q-110 ${-16 + i * 11} -60 ${2 + i * 11}Q0 ${-16 + i * 11} 60 ${2 + i * 11}Q110 ${-16 + i * 11} 180 ${2 + i * 11}L180 90L-180 90Z`, i % 2 ? '#2f6a78' : '#173748', { edge: 3 });
      piece(g, 'M-30 -170L34 -170L24 -84L-18 -84Z', '#c8402f', { edge: 5, fade: [-30, 0, 34, 0, 'rgba(255,220,180,.35)', 'rgba(20,0,0,.6)'] });
      piece(g, 'M-18 -88L24 -88L22 -66L-16 -66Z', '#f1e3c0', { edge: 4 });
      piece(g, 'M-10 14L14 14L13 -58L-9 -58Z', '#b87748', { edge: 5, fade: [-10, 0, 14, 0, 'rgba(255,230,190,.3)', 'rgba(30,0,0,.55)'] });
      piece(g, 'M-15 -70L21 -70Q30 -50 24 -34L-14 -34Q-26 -52 -15 -70Z', '#c98a5e', { edge: 5 });
      for (let i = 0; i < 4; i++) piece(g, rect(-18, -64 + i * 8.6, 42, 8.6, 4), '#d79a6c', { edge: 3 });
      piece(g, 'M22 -72Q38 -62 34 -44L22 -40Z', '#c98a5e', { edge: 4 });
    }, 0.92, 2),
    // Teo's grandmother's story: the Mother of the River
    mother: plate((g) => {
      piece(g, rect(-280, -290, 560, 420), '#1d3a5a', { edge: 0 });
      piece(g, disc(0, -92, 60), '#f2c25a', { edge: 5 });
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * 6.283,
          q = 66,
          w = i % 2 ? 34 : 20;
        piece(g, poly([Math.cos(a - 0.05) * q, -92 + Math.sin(a - 0.05) * q], [Math.cos(a) * (q + w), -92 + Math.sin(a) * (q + w)], [Math.cos(a + 0.05) * q, -92 + Math.sin(a + 0.05) * q]), '#f2c25a', { lift: 0 });
      }
      // her hair is the river
      for (const m of [-1, 1])
        for (let i = 6; i >= 0; i--) {
          const x = m * (24 + i * 9);
          piece(g, `M${m * 4} ${-142 + i * 2}Q${x * 1.5} ${-136 + i * 4} ${x * 1.25} -70Q${x * 0.9} -30 ${x * 2.1} 2Q${x * 2.6} 20 ${m * 280} ${14 + i * 7}L${m * 280} 90L${m * 10} 70Z`, ['#2f8f96', '#59b9b0', '#1f6d84'][i % 3], { edge: 4 });
        }
      piece(g, 'M-26 -108Q-26 -138 0 -140Q26 -138 26 -108Q25 -78 0 -58Q-25 -78 -26 -108Z', '#8a5a3c', { edge: 5, fade: [26, 0, -26, 0, 'rgba(255,225,170,.4)', 'rgba(20,0,10,.7)'] });
      for (const m of [-1, 1]) {
        piece(g, `M${m * 5} -106Q${m * 12} -114 ${m * 20} -105Q${m * 12} -99 ${m * 5} -106Z`, '#f7efda', { edge: 2 });
        piece(g, disc(m * 12, -106, 3.2), INK, { edge: 0 });
        for (let i = 0; i < 3; i++) piece(g, disc(m * (9 + i * 5), -92 + i * 1.5, 1.6), '#f2c25a', { edge: 0 });
      }
      piece(g, 'M-2 -106L2 -106L5 -88L-5 -88Z', '#744a32', { lift: 0 });
      piece(g, 'M-9 -77Q0 -82 9 -77Q0 -70 -9 -77Z', '#b8402f', { edge: 2 });
      piece(g, 'M-30 -122Q0 -150 30 -122L26 -112Q0 -132 -26 -112Z', '#e0532f', { edge: 3 });
      for (let i = -3; i <= 3; i++) leaf(g, i * 8, -132 + Math.abs(i) * 3.4, 30, 7, -Math.PI / 2 + i * 0.24, ['#4f9a4c', '#c8402f', '#f0b03a'][(i + 3) % 3], { edge: 2 });
      // a fish, a caiman, a jaguar's eye in the leaves
      piece(g, 'M-138 -16Q-118 -32 -94 -16L-82 -25L-82 -5L-94 -14Q-118 2 -138 -16Z', '#e0532f', { edge: 3 });
      piece(g, disc(-126, -18, 2), INK, { edge: 0 });
      piece(g, 'M80 -10Q110 -24 160 -12L170 -16L164 -4Q120 2 80 -4Z', '#6fa04c', { edge: 3 });
      for (let i = 0; i < 6; i++) piece(g, poly([98 + i * 9, -16], [102 + i * 9, -23], [106 + i * 9, -16]), '#6fa04c', { edge: 1.5 });
      for (const m of [-1, 1]) for (let i = 0; i < 9; i++) leaf(g, m * 178, -150 + i * 17, 60 + rnd() * 20, 13, (m > 0 ? Math.PI : 0) + (rnd() - 0.5) * 0.9, ['#1f5f48', '#2f7a4a'][i % 2], { edge: 3 });
    }, 0.62, 12),
    ledger: card(1.7, 1.25, 900, (g) => {
      g.save();
      g.rotate(-0.06);
      for (const [x, y, a] of [[-58, -24, -0.3], [36, -16, 0.2], [-10, -10, 0.05]]) {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        piece(g, rect(-26, -11, 52, 22, 1), '#9fc08a', { lift: 2, edge: 3 });
        g.strokeStyle = 'rgba(30,70,40,.6)';
        g.lineWidth = 0.8;
        g.stroke(rect(-23, -8, 46, 16));
        piece(g, disc(0, 0, 6), '#c5dcae', { lift: 0 });
        g.restore();
      }
      piece(g, rect(-64, -106, 128, 84, 4), '#1d1a20', { lift: 3, edge: 5 });
      piece(g, 'M-59 -102L-1 -101L-1 -26L-59 -27Z', '#efe5c6', { lift: 1, edge: 3 });
      piece(g, 'M59 -102L1 -101L1 -26L59 -27Z', '#f5ecd0', { lift: 1, edge: 3 });
      g.strokeStyle = 'rgba(80,120,150,.35)';
      g.lineWidth = 0.5;
      for (let y = -86; y < -30; y += 9) (g.beginPath(), g.moveTo(-56, y + 2), g.lineTo(-4, y + 2), g.moveTo(4, y + 2), g.lineTo(56, y + 2), g.stroke());
      g.fillStyle = '#26305a';
      g.font = 'italic 5.3px Georgia';
      const L = [['Judge Morán', '40,000'], ['Capt. Ruiz', '12,500'], ['Harbour', '8,000'], ['Judge Leal', '55,000'], ['Senator P.', '90,000'], ['Trucks, guns', '31,200']];
      L.forEach(([a, b], i) => {
        g.textAlign = 'left';
        g.fillText(a, -55, -86 + i * 9);
        g.fillText(['north camp', 'mercury, 60 l', 'the river: no', 'sign nothing', 'pay in cash', 'V. says yes'][i], 6, -86 + i * 9);
        g.textAlign = 'right';
        g.fillText(b, -5, -86 + i * 9);
      });
      g.strokeStyle = '#c22c2c';
      g.lineWidth = 1.2;
      g.stroke(disc(-30, -61, 28, 5.4));
      g.textAlign = 'left';
      g.fillStyle = '#c22c2c';
      g.font = "700 6px Cabin";
      g.fillText('VARGAS', -55, -94);
      piece(g, 'M47 -108L51 -108L51 -20L47 -20Z', '#cf2f33', { lift: 0.8, edge: 2 });
      g.restore();
    }, { puff: 0.4 }),
  };
  const add = (p) => (put(p, 0, 0.42, 0), root.add(p));
  Object.values(props).forEach(add);
  fill(root, '#cfe6cf', '#2a4a3c', 0.7);
  key(root, '#ffe3aa', 8, [1.8, 3.4, 3.4], [0, 1, 0], { angle: 0.55 });
  lamp(root, '#6fd0ff', 2.2, -1.8, 0.8, 1.2, 5);
  return {
    root,
    wide: [0, 0.93, 2.75],
    fog: () => ['#102a26', 9, 30],
    show: (id) => {
      // the later chapters' props are cut when they are first held up
      if (!props[id]) add((props[id] = MORE[id]({ crackedCard, plate, note, coolerCard })));
      for (const k in props) props[k].visible = k === id;
    },
    tick(dt, t) {
      for (const p of Object.values(props)) {
        p.rotation.y = Math.sin(t * 0.7) * 0.07;
        p.rotation.z = Math.sin(t * 0.5) * 0.014;
        p.position.y = 0.42 + Math.sin(t * 0.9) * 0.008;
      }
    },
  };
}
export { dials, put, key, lamp, fill, sky, crown, ridge, scroll, leaf, fern, vine, Rain, flash, shafts, swap, bark, gull, palm, coolerCard, trunks, haze, GREENS, RED, CREAM };
export const SETS = { strip, sky: air, cabin, crown: treetop, forest, detail };
