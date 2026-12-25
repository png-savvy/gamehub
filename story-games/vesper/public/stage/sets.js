// The sets. Each returns { root, wide: [x, y, distance, height], fog, tick(dt, t, env) } and owns its lamps.
// World units are metres; actors stand on y = 0 around z = 0, and the camera looks down the -z axis.
import { T, card, piece, poly, rect, disc, halo, Steam, Snow, rnd, reseed } from './paper.js';
import { portrait } from './puppets.js';

export const put = (m, x, y, z) => (m.position.set(x, y, z), m);
export function key(root, color, power, from, to, o = {}) {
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
export const lamp = (root, color, power, x, y, z, far = 7) => {
  const l = new T.PointLight(color, power, far, 1.4);
  l.position.set(x, y, z);
  root.add(l);
  return l;
};
export const fill = (root, sky, ground, n) => root.add(new T.HemisphereLight(sky, ground, n));

export function sky(w, h, top, mid, low, moon) {
  return card(w, h, 1500 / w, (g) => {
    const W = w * 100,
      H = h * 100,
      f = g.createLinearGradient(0, -H, 0, 0);
    f.addColorStop(0, top);
    f.addColorStop(0.6, mid);
    f.addColorStop(1, low);
    g.fillStyle = f;
    g.fillRect(-W / 2, -H, W, H);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(230,236,255,${0.15 + rnd() * 0.7})`;
      g.fill(disc((rnd() - 0.5) * W, -H * (0.35 + rnd() * 0.65), (W / 1500) * (0.5 + rnd() * 1.1)));
    }
    if (moon) {
      const [x, y, r] = moon;
      for (let i = 4; i > 0; i--) {
        g.fillStyle = `rgba(170,190,240,${0.05 * (5 - i)})`;
        g.fill(disc(x, -y, r * (1 + i * 0.42)));
      }
      g.fillStyle = '#f6eed6';
      g.fill(disc(x, -y, r));
      g.fillStyle = 'rgba(150,150,180,.25)';
      for (const [a, b, c] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.3], [0.35, -0.35, 0.13]]) g.fill(disc(x + a * r, -y + b * r, c * r));
    }
  }, { glow: 1, cast: false });
}
// A strip of hills or pines that tiles, for scenery that rolls by.
export function ridge(w, h, ppm, color, o = {}) {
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
          for (let k = 0; k < 4; k++) {
            const yy = y - s * (0.12 + k * 0.23),
              ww = s * (0.3 - k * 0.062);
            piece(g, poly([xx, yy - s * 0.36], [xx + ww, yy], [xx + ww * 0.3, yy - 2], [xx - ww * 0.35, yy], [xx - ww, yy - 1]), o.tree || color, { lift: 0, grain: 0.3, edge: o.edgeW || 4, edgeColor: o.edge || 'rgba(225,235,255,.55)' });
          }
        }
      }
  }, { repeat: o.repeat || 3, cast: false, puff: 0.5 });
}
export const scroll = (m, dx) => {
  const w = m.paper.map.image.width; // keep both maps together
  m.paper.map.offset.x = (m.paper.map.offset.x + dx) % 1;
  if (m.material.normalMap) m.material.normalMap.offset.x = m.paper.map.offset.x;
  return w;
};

const BODY = '#5a1f2b'; // the Vesper is oxblood and brass
export function carriage(len, ppm) {
  const g0 = new T.Group();
  const L = len * 100;
  const windows = [];
  for (let x = -L / 2 + 190; x < L / 2 - 150; x += 135) windows.push(x);
  g0.add(card(len, 3.5, ppm, (g) => {
    piece(g, `M${-L / 2 + 4} -45L${-L / 2 + 4} -300Q${-L / 2 + 10} -338 ${-L / 2 + 60} -342L${L / 2 - 60} -342Q${L / 2 - 10} -338 ${L / 2 - 4} -300L${L / 2 - 4} -45Z`, '#2a2230', { fade: [0, -342, 0, -300, 'rgba(210,220,255,.35)', 'rgba(0,0,0,0)'] });
    piece(g, rect(-L / 2 + 4, -298, L - 8, 256, 4), BODY, { fade: [0, -298, 0, -42, 'rgba(255,170,130,.12)', 'rgba(15,0,20,.5)'] });
    piece(g, rect(-L / 2 + 4, -128, L - 8, 86, 3), '#4a1723', { lift: 0.7 });
    for (const y of [-290, -134, -124, -52]) piece(g, rect(-L / 2 + 8, y, L - 16, 2.6), '#d3a24a', { lift: 0.4, grain: 0.2 });
    for (const x of windows) {
      piece(g, rect(x - 52, -268, 104, 122, 9), '#7a3a2c', { edgeColor: 'rgba(255,205,130,.6)' });
      piece(g, rect(x - 45, -261, 90, 108, 6), '#2a1418', { lift: 0 });
    }
    for (const x of [-L / 2 + 75, L / 2 - 75]) {
      piece(g, rect(x - 44, -284, 88, 240, 7), '#6b2632', { edgeColor: 'rgba(255,205,130,.55)' });
      piece(g, rect(x - 37, -277, 74, 232, 4), '#1c1016', { lift: 0 });
      piece(g, rect(x + 50, -190, 4, 90, 2), '#e0b25a', { lift: 0.5 });
      piece(g, rect(x - 48, -40, 96, 8, 2), '#2b2530');
      piece(g, rect(x - 42, -22, 84, 7, 2), '#2b2530');
    }
    g.fillStyle = '#e2b565';
    g.font = '30px Limelight';
    g.textAlign = 'center';
    g.fillText('T H E   V E S P E R', 0, -78);
    for (let x = -L / 2 + 60; x < L / 2; x += 62) if (Math.abs(((x + L / 2) % 400) - 200) > 90) piece(g, disc(x, -18, 19), '#1c1a24', { edgeColor: 'rgba(190,205,240,.6)' });
    piece(g, rect(-L / 2 + 20, -44, L - 40, 14), '#17141d');
  }, { puff: 0.8 }));
  const glow = card(len, 3.5, ppm * 0.6, (g) => {
    for (const [i, x] of windows.entries()) {
      const f = g.createLinearGradient(0, -261, 0, -153);
      f.addColorStop(0, '#ffd58a');
      f.addColorStop(1, '#e08a3c');
      g.fillStyle = f;
      g.fill(rect(x - 45, -261, 90, 108, 6));
      g.fillStyle = 'rgba(130,40,30,.82)';
      g.fill(new Path2D(`M${x - 45} -261L${x - 18} -261Q${x - 24} -200 ${x - 38} -153L${x - 45} -153Z`));
      g.fill(new Path2D(`M${x + 45} -261L${x + 18} -261Q${x + 24} -200 ${x + 38} -153L${x + 45} -153Z`));
      g.fillStyle = 'rgba(70,24,30,.8)';
      if (i % 3 !== 1) {
        const p = x + (i % 2 ? 9 : -9);
        g.fill(disc(p, -196, 11, 13));
        g.fill(new Path2D(`M${p - 22} -153Q${p - 20} -180 ${p} -181Q${p + 20} -180 ${p + 22} -153Z`));
        if (i % 2) g.fill(rect(p - 15, -212, 30, 7, 3)), g.fill(rect(p - 9, -224, 18, 14, 4));
      }
      g.fillStyle = 'rgba(80,30,30,.55)';
      g.fillRect(x - 45, -209, 90, 2.6);
    }
    for (const x of [-L / 2 + 75, L / 2 - 75]) {
      const f = g.createLinearGradient(0, -277, 0, -45);
      f.addColorStop(0, '#ffd999');
      f.addColorStop(1, '#a85a2c');
      g.fillStyle = f;
      g.fill(rect(x - 37, -277, 74, 232, 4));
      g.fillStyle = 'rgba(90,30,30,.5)';
      g.fill(rect(x - 30, -200, 60, 150, 3));
    }
  }, { glow: 0.92 });
  glow.position.z = 0.02;
  g0.add(glow);
  return g0;
}

function platform() {
  reseed(11);
  const root = new T.Group();
  root.add(put(sky(60, 26, '#0a1030', '#1d2a5a', '#4a4a7c', [980, 1960, 120]), 0, -4, -24));
  const city = put(ridge(26, 6, 70, '#1c2650', { base: 0.4, repeat: 2, edgeW: 5 }), 0, 0, -17);
  const roofs = card(24, 7, 80, (g) => {
    for (let i = 0; i < 26; i++) {
      const x = -1200 + i * 93,
        w = 70 + rnd() * 90,
        h = 260 + rnd() * 330;
      const c = ['#232b52', '#2b2f58', '#1f2648'][i % 3];
      piece(g, `M${x} 20L${x} ${-h}L${x + w / 2} ${-h - 60 - rnd() * 60}L${x + w} ${-h}L${x + w} 20Z`, c, { edge: 5, edgeColor: 'rgba(225,235,255,.65)', lift: 3 });
      piece(g, rect(x + w * 0.7, -h - 70, 14, 50), c, { edge: 4 });
      g.fillStyle = '#ffc873';
      for (let k = 0; k < 6; k++) if (rnd() > 0.55) g.fillRect(x + 14 + (k % 2) * (w - 44), -h + 26 + Math.floor(k / 2) * 60, 13, 22);
    }
    piece(g, 'M-190 20L-190 -560L-150 -640L-110 -560L-110 20Z', '#2a3160', { edge: 5 });
    g.fillStyle = '#ffe2a6';
    g.fill(disc(-150, -520, 24));
  }, { cast: false, puff: 0.6 });
  put(roofs, 0, 0, -12);
  const train = new T.Group();
  const cars = [-1, 0, 1].map((i) => put(carriage(12, 170), i * 12.15, 0, 0));
  train.add(...cars);
  put(train, 4.65, 0, -1.45); // a door stands open at x = -1.2, beside Ada
  const floor = card(26, 8, 90, (g) => {
    piece(g, rect(-1310, -800, 2620, 810), '#525a7c', { lift: 0 });
    for (let y = -800; y < 0; y += 44)
      for (let x = -1300 + ((y / 44) % 2) * 45; x < 1300; x += 90) piece(g, rect(x + 1.5, y + 1.5, 87, 41, 4), ['#59618a', '#4d5579', '#626a92'][Math.floor(rnd() * 3)], { lift: 0.6, edge: 2 });
    for (let i = 0; i < 50; i++) piece(g, disc((rnd() - 0.5) * 2600, -rnd() * 800, 30 + rnd() * 130, 8 + rnd() * 26), '#c9d3ee', { lift: 1, dark: 0.25, edge: 1.5 });
    piece(g, rect(-1310, -800, 2620, 34), '#d8b45e', { lift: 1, edge: 2 });
  }, { repeat: 1, cast: false, puff: 0.6 });
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 6.6);
  const tile = floor.material.map;
  tile.wrapS = tile.wrapT = T.RepeatWrapping;
  if (floor.material.normalMap) floor.material.normalMap.wrapS = T.RepeatWrapping;
  root.add(city, roofs, train, floor);
  const posts = new T.Group();
  for (const x of [-4.1, 2.7, 9.5]) {
    const p = new T.Group();
    p.add(card(1.7, 3.9, 260, (g) => {
      piece(g, 'M-10 0L10 0L6 -14L4 -40L-4 -40L-6 -14Z', '#1c2238', { edge: 3 });
      piece(g, rect(-3, -330, 6, 295), '#1c2238', { edge: 3 });
      g.strokeStyle = '#1c2238';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(0, -300);
      g.quadraticCurveTo(0, -372, 40, -366);
      g.moveTo(0, -300);
      g.quadraticCurveTo(0, -372, -40, -366);
      g.stroke();
      for (const s of [-1, 1]) piece(g, `M${s * 50 - 24} -330L${s * 50 - 10} -362L${s * 50 + 10} -362L${s * 50 + 24} -330Z`, '#283055', { edge: 3 });
    }));
    for (const s of [-0.5, 0.5]) p.add(put(halo(1.9, '#ffb24d', 0.62), s, 3.2, 0.05), put(halo(0.42, '#ffe2a0', 2.2), s, 3.25, 0.06));
    put(p, x, 0, -0.85);
    posts.add(p);
  }
  root.add(posts);
  // station roof and clock in the foreground, out of focus
  const valance = put(card(15, 1.2, 130, (g) => {
    piece(g, rect(-750, -120, 1500, 62), '#141a34', { edge: 4 });
    for (let x = -750; x < 750; x += 30) piece(g, `M${x} -60L${x + 29} -60L${x + 29} -34L${x + 14.5} -12L${x} -34Z`, '#141a34', { edge: 3, lift: 1 });
  }, { cast: false }), 0, 3.42, 1.2);
  const clock = put(card(1.2, 1.5, 420, (g) => {
    piece(g, rect(-4, -150, 8, 50), '#1a203a', { edge: 2 });
    piece(g, disc(0, -56, 46), '#1f2747', { edge: 4, edgeColor: 'rgba(230,190,110,.8)' });
    piece(g, disc(0, -56, 38), '#f6e8c4', { lift: 0 });
    g.strokeStyle = '#231a28';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      g.lineWidth = i % 3 ? 1.5 : 3.4;
      g.beginPath();
      g.moveTo(Math.sin(a) * 30, -56 - Math.cos(a) * 30);
      g.lineTo(Math.sin(a) * 35, -56 - Math.cos(a) * 35);
      g.stroke();
    }
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(0, -56);
    g.lineTo(-7, -74);
    g.moveTo(0, -56);
    g.lineTo(25, -41);
    g.stroke();
  }, { cast: false }), 2.05, 2.72, 0.35);
  clock.scale.setScalar(0.62);
  clock.position.y = 2.6;
  root.add(valance, clock, put(halo(1, '#ffd890', 0.4), 2.05, 2.95, 0.4));
  const bags = put(card(2, 1.1, 260, (g) => {
    piece(g, rect(-90, -46, 78, 46, 4), '#4a2a22', { edge: 3 });
    piece(g, rect(-74, -80, 56, 34, 4), '#6b4a2c', { edge: 3 });
    piece(g, rect(0, -62, 60, 62, 4), '#2e3a50', { edge: 3 });
  }), -3.3, 0, 1.5);
  root.add(bags);
  const trunk = put(magicTrunk(), 1.25, 0, 0.16);
  root.add(trunk);
  const steam = new Steam(46, [0, 0.25, -0.9, 11, 0.3, 0.5], { size: 1.5, rise: 0.42, drift: 0.25, alpha: 0.2, color: '#aebbe0' });
  const snow = new Snow(1300, 16, 6, 11, 0.06);
  snow.position.z = -1;
  root.add(steam, snow);
  fill(root, '#6f86d6', '#231d3c', 0.95);
  key(root, '#ffbd78', 13, [-3.6, 5.2, 6.4], [0, 0.9, -0.5], { angle: 0.62 });
  lamp(root, '#ffa850', 5, 2.7, 3.0, 0.2, 8);
  lamp(root, '#ffa850', 4, -4.1, 3.0, 0.2, 8);
  lamp(root, '#6d8dff', 4, 4.5, 2.2, 2.6, 9);
  return {
    root,
    wide: [0.1, 1.36, 6.7],
    fog: ['#1c2650', 9, 38],
    tick(dt, t, env) {
      const v = (env.roll || 0) * 5.5;
      trunk.visible = !!env.trunk;
      steam.rate = env.steam ? (v ? 0.55 : 1) : 0.35;
      steam.tick(dt, -v * 0.35);
      snow.tick(dt, t, -0.3 - v * 0.5);
      for (const p of posts.children) {
        p.position.x -= v * dt;
        if (p.position.x < -8) p.position.x += 20.4;
      }
      tile.offset.x = (tile.offset.x + (v * dt) / 26) % 1;
      if (floor.material.normalMap) floor.material.normalMap.offset.x = tile.offset.x;
      roofs.position.x -= v * 0.16 * dt;
      clock.position.x -= v * dt;
      valance.position.x = 0;
      train.position.y = v ? Math.sin(t * 9) * 0.006 : 0;
      if (!v) ((roofs.position.x = 0), (clock.position.x = 2.05));
    },
  };
}

export function magicTrunk() {
  return card(1.35, 1.0, 520, (g) => {
    piece(g, rect(-60, -88, 120, 86, 5), '#1f5f63', { fade: [-60, -88, 60, 0, 'rgba(190,255,240,.2)', 'rgba(0,5,25,.5)'], edge: 3 });
    piece(g, 'M-62 -88Q0 -104 62 -88L62 -70L-62 -70Z', '#2a7276', { edge: 3 });
    for (const x of [-58, -6, 46]) piece(g, rect(x, -94, 12, 92), '#5a3420', { edge: 2 });
    piece(g, rect(-62, -73, 124, 5), '#d9a94e', { lift: 0.6 });
    piece(g, rect(-9, -78, 18, 16, 2), '#d9a94e', { edge: 2 });
    for (const [x, y, r] of [[-30, -38, 11], [27, -36, 11], [-41, -20, 4], [-20, -54, 4], [38, -54, 4], [17, -18, 4]]) {
      const p = [];
      for (let i = 0; i < 10; i++) p.push([x + Math.sin(i * 0.628) * (i % 2 ? r * 0.42 : r), y - Math.cos(i * 0.628) * (i % 2 ? r * 0.42 : r)]);
      piece(g, poly(...p), '#f0cd77', { lift: 0.4 });
    }
    for (const x of [-60, 48]) for (const y of [-14, -92]) piece(g, rect(x, y, 12, 12, 2), '#d9a94e', { lift: 0.5 });
  });
}

export function wood(g, x, y, w, h, c, o = {}) {
  piece(g, rect(x, y, w, h, o.r || 0), c, { edge: 1.6, ...o });
  g.save();
  g.clip(rect(x, y, w, h));
  g.strokeStyle = 'rgba(30,5,10,.16)';
  g.lineWidth = 0.8;
  for (let i = 0; i < w / 5; i++) {
    const a = x + rnd() * w;
    g.beginPath();
    g.moveTo(a, y);
    g.bezierCurveTo(a + 4 * rnd(), y + h * 0.3, a - 5 * rnd(), y + h * 0.6, a + 2, y + h);
    g.stroke();
  }
  g.restore();
}

function corridor() {
  reseed(23);
  const root = new T.Group(),
    sway = new T.Group();
  root.add(sway);
  const W = 1300;
  sway.add(put(card(13, 2.9, 190, (g) => {
    piece(g, rect(-W / 2, -290, W, 290), '#3f5650', { lift: 0 });
    for (let x = -W / 2 + 8; x < W / 2; x += 23) for (let y = -252; y < -100; y += 30) piece(g, `M${x} ${y}Q${x + 6} ${y + 9} ${x} ${y + 18}Q${x - 6} ${y + 9} ${x} ${y}Z`, '#4d6a61', { lift: 0.2, grain: 0, edge: 0.6 });
    wood(g, -W / 2, -92, W, 92, '#4a241f');
    piece(g, rect(-W / 2, -98, W, 7), '#c8964a', { lift: 0.8 });
    piece(g, rect(-W / 2, -262, W, 6), '#c8964a', { lift: 0.8 });
    for (let i = -3; i <= 3; i++) {
      const x = i * 185;
      wood(g, x - 52, -246, 104, 246, '#7f3f2a', { edgeColor: 'rgba(255,200,130,.55)' });
      piece(g, rect(x - 40, -228, 80, 118, 5), '#a2583a', { lift: 0.6, edgeColor: 'rgba(255,215,150,.6)' });
      piece(g, rect(x - 35, -223, 70, 108, 3), '#2a1216', { lift: 0 });
      wood(g, x - 38, -84, 76, 66, '#6d3324', { r: 3 });
      piece(g, rect(x + 40, -118, 5, 20, 2), '#e0b45c', { lift: 0.8 });
      piece(g, disc(x, -238.5, 0.1), '#fff', { lift: 0 });
      piece(g, disc(x + 74, -196, 13), '#d9ac57', { lift: 0.8, edge: 2 });
      g.fillStyle = '#3a141a';
      g.font = '17px Limelight';
      g.textAlign = 'center';
      g.fillText(String(7 + i), x + 74, -190);
    }
  }, { puff: 0.8 }), 0, 0, -0.95));
  sway.add(put(card(13, 2.9, 90, (g) => {
    for (let i = -3; i <= 3; i++) {
      const x = i * 185,
        f = g.createLinearGradient(0, -223, 0, -115);
      f.addColorStop(0, '#d98a45');
      f.addColorStop(1, '#8a3d2a');
      g.fillStyle = f;
      g.fill(rect(x - 35, -223, 70, 108, 3));
      g.fillStyle = 'rgba(110,30,34,.85)';
      for (let k = 0; k < 6; k++) g.fill(new Path2D(`M${x - 35 + k * 12} -223L${x - 26 + k * 12} -223Q${x - 28 + k * 12} -170 ${x - 27 + k * 12} -115L${x - 34 + k * 12} -115Q${x - 32 + k * 12} -170 ${x - 35 + k * 12} -223Z`));
    }
  }, { glow: 0.85 }), 0, 0, -0.93));
  const floor = card(13, 3.4, 100, (g) => {
    piece(g, rect(-W / 2, -340, W, 340), '#3a1a1c', { lift: 0 });
    piece(g, rect(-W / 2, -300, W, 170), '#8a2f33', { edge: 3 });
    piece(g, rect(-W / 2, -292, W, 6), '#d9a94e', { lift: 0 });
    piece(g, rect(-W / 2, -146, W, 6), '#d9a94e', { lift: 0 });
    for (let x = -W / 2; x < W / 2; x += 60) piece(g, poly([x, -216], [x + 22, -244], [x + 44, -216], [x + 22, -188]), '#a8443d', { lift: 0 });
  }, { cast: false });
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 2.0;
  sway.add(floor);
  const ceil = put(card(13, 0.7, 120, (g) => {
    piece(g, rect(-W / 2, -70, W, 58), '#3b1a20', { edge: 3 });
    for (let x = -W / 2; x < W / 2; x += 46) piece(g, `M${x} -14L${x + 45} -14Q${x + 22} 4 ${x} -14Z`, '#c8964a', { lift: 0.8 });
  }, { cast: false }), 0, 2.32, -0.55);
  sway.add(ceil);
  const lamps = [];
  for (const x of [-3.7, -1.25, 1.2, 3.65]) {
    const l = put(card(0.4, 0.42, 420, (g) => {
      piece(g, rect(-2, -42, 4, 16), '#c8964a');
      piece(g, 'M-7 -27L7 -27L15 -6L-15 -6Z', '#ffd994', { fade: [0, -27, 0, -6, 'rgba(255,255,220,.3)', 'rgba(220,120,50,.35)'] });
    }, { cast: false }), x, 2.05, -0.5);
    l.material.emissive = new T.Color('#ffb860');
    l.material.emissiveIntensity = 0.9;
    const h = put(halo(1.5, '#ffa347', 0.42), x, 2.14, -0.42);
    lamps.push(h);
    sway.add(l, h);
  }
  // window posts between us and them, so the corridor feels narrow
  for (const x of [-4.4, 4.4]) sway.add(put(card(0.55, 3.6, 160, (g) => {
    wood(g, -24, -360, 48, 360, '#2b1216');
    piece(g, rect(12, -360, 5, 360), '#9a7038', { lift: 0.6 });
  }, { cast: false }), x, -0.3, 1.9));
  fill(root, '#8d7fc0', '#5a2c26', 0.8);
  key(root, '#ffc98a', 13, [-1.7, 4.4, 5.6], [0, 1, -0.6], { angle: 0.55 });
  lamp(root, '#ff9f4d', 2.4, -1.25, 1.95, 0.25, 5);
  lamp(root, '#ff9f4d', 2.4, 1.2, 1.95, 0.25, 5);
  const moon = lamp(root, '#6f92ff', 0, 0, 1.4, 2.6, 7);
  return { root, wide: [0.1, 1.28, 6.2], fog: ['#241326', 9, 26], tick: ride(sway, moon) };
}
// Train motion: a little sway, and moonlight sliding past between the trees.
export const ride = (sway, moon) => (dt, t, env) => {
  const r = env.roll || 0;
  sway.position.y = r * (Math.sin(t * 8.3) * 0.0035 + Math.sin(t * 1.9) * 0.004);
  sway.rotation.z = r * Math.sin(t * 1.15) * 0.0028;
  const c = (t * 0.55) % 1;
  moon.position.x = 5 - c * 10;
  moon.intensity = r * 10 * Math.max(0, Math.sin(c * Math.PI)) * (Math.sin(t * 0.9) > -0.3 ? 1 : 0.25);
};

function compartment() {
  reseed(37);
  const root = new T.Group(),
    sway = new T.Group();
  root.add(sway);
  const strips = [
    [put(ridge(16, 6, 60, '#33407c', { base: 0.5, repeat: 2 }), 0, -1.2, -11), 0.35],
    [put(ridge(12, 3.6, 90, '#27346a', { base: 0.42, trees: 46, tall: 80, tree: '#22305f', repeat: 2 }), 0, -0.7, -7), 1.0],
    [put(ridge(9, 2.6, 130, '#1a2450', { base: 0.3, trees: 20, tall: 120, tree: '#172044', repeat: 2 }), 0, -0.4, -3.6), 2.8],
  ];
  root.add(put(sky(26, 11, '#0c1436', '#27356e', '#5b6299', [250, 640, 50]), 0, -2, -14), ...strips.map((s) => s[0]));
  const snow = new Snow(260, 7, 4, 2.4, 0.035);
  snow.position.z = -2.4;
  root.add(snow);
  sway.add(put(card(6, 3, 320, (g) => {
    const wall = new Path2D('M-300 -300L300 -300L300 0L-300 0ZM-88 -222L-88 -98L88 -98L88 -222Z');
    piece(g, wall, '#4b5a52', { lift: 0 });
    wood(g, -300, -92, 600, 92, '#5f2a22');
    for (const x of [-290, -196, 104, 198]) {
      piece(g, rect(x, -236, 88, 134, 4), '#874b35', { edgeColor: 'rgba(255,210,150,.5)' });
      piece(g, rect(x + 8, -228, 72, 118, 3), '#3f5a56', { lift: 0 });
      for (let k = 0; k < 12; k++) piece(g, disc(x + 20 + (k % 3) * 24, -216 + Math.floor(k / 3) * 31, 5, 8, 0.5), '#5b7a70', { lift: 0.3 });
    }
    // window frame
    const frame = new Path2D('M-102 -236L102 -236L102 -86L-102 -86ZM-88 -222L-88 -98L88 -98L88 -222Z');
    piece(g, frame, '#a0633d', { edge: 3, edgeColor: 'rgba(255,220,160,.7)' });
    piece(g, rect(-3, -224, 6, 128), '#a0633d', { edge: 2 });
    piece(g, rect(-300, -98, 600, 6), '#c8964a', { lift: 0.8 });
    piece(g, rect(-300, -272, 600, 6), '#c8964a', { lift: 0.8 });
  }, { puff: 0.7 }), 0, 0, -1.05));
  sway.add(put(card(2.6, 1.7, 300, (g) => {
    for (const s of [-1, 1]) {
      piece(g, `M${s * 118} -160L${s * 50} -160Q${s * 62} -110 ${s * 92} -74Q${s * 100} -40 ${s * 96} 0L${s * 118} 0Z`, '#a5343a', { fade: [s * 50, 0, s * 118, 0, 'rgba(255,190,150,.2)', 'rgba(40,0,10,.45)'], edge: 2 });
      for (const k of [66, 80, 94]) (g.strokeStyle = 'rgba(60,0,15,.4)'), (g.lineWidth = 2), g.beginPath(), g.moveTo(s * k, -156), g.quadraticCurveTo(s * (k + 8), -100, s * (k + 14), -70), g.stroke();
      piece(g, `M${s * 88} -76L${s * 120} -76L${s * 120} -68L${s * 90} -68Z`, '#e0b25a');
    }
    piece(g, 'M-124 -170L124 -170L124 -154Q93 -138 62 -154Q31 -138 0 -154Q-31 -138 -62 -154Q-93 -138 -124 -154Z', '#8f2a33', { edge: 2.4 });
  }), 0, 0.82, -0.98));
  // luggage racks and the little window table
  for (const x of [-1.95, 1.95]) sway.add(put(card(1.9, 0.8, 260, (g) => {
    piece(g, rect(-88, -20, 176, 5), '#d9a94e');
    for (let k = -80; k < 88; k += 14) piece(g, rect(k, -16, 2, 12), '#b98b3e', { lift: 0.4 });
    piece(g, rect(-62, -56, 70, 36, 4), x < 0 ? '#6d4a2c' : '#3a4f5c', { edge: 2 });
    piece(g, rect(18, -46, 46, 26, 4), x < 0 ? '#50303a' : '#7a5a34', { edge: 2 });
  }), x, 2.18, -0.62));
  sway.add(put(card(0.9, 0.95, 380, (g) => {
    piece(g, 'M-34 -66L34 -66L30 -58L-30 -58Z', '#8d4d31', { edge: 2 });
    piece(g, 'M-4 -58L4 -58L8 0L-8 0Z', '#5d2b20');
    piece(g, rect(-2, -80, 4, 15), '#d9a94e');
    piece(g, 'M-9 -80L9 -80L6 -93L-6 -93Z', '#ffdc9c', { lift: 0 });
  }), 0, 0.12, -0.78), put(halo(0.42, '#ffb05a', 0.5), 0, 1.0, -0.7));
  for (const s of [-1, 1]) {
    // seat back behind the passengers, arm rest in front of them
    sway.add(put(card(1.5, 1.5, 300, (g) => {
      piece(g, 'M-70 0L-70 -126Q-66 -146 -40 -146L40 -146Q66 -146 70 -126L70 0Z', '#8a2f38', { edge: 3, fade: [0, -146, 0, 0, 'rgba(255,170,140,.18)', 'rgba(30,0,10,.5)'] });
      for (let y = -124; y < -40; y += 28) for (let x = -48; x <= 48; x += 24) piece(g, disc(x + ((y / 28) % 2 ? 12 : 0) - 6, y, 1.9), '#d9a94e', { lift: 0.5 });
      piece(g, rect(-34, -148, 68, 20, 4), '#e9dcc0', { edge: 1.4 });
    }), s * 1.75, 0, -0.5));
    sway.add(put(card(1.75, 0.75, 300, (g) => {
      piece(g, 'M-84 0L-84 -46Q-82 -56 -70 -56L70 -56Q84 -56 84 -46L84 0Z', '#7a2831', { edge: 3, fade: [0, -56, 0, 0, 'rgba(255,170,140,.2)', 'rgba(30,0,10,.55)'] });
      piece(g, rect(-86, -62, 172, 9, 4), '#9a5735', { edge: 2 });
      piece(g, rect(-84, -10, 168, 10), '#4a1f1a');
    }), s * 1.72, 0, 0.3));
  }
  const floor = card(7, 3.4, 110, (g) => {
    piece(g, rect(-350, -340, 700, 340), '#4a2020', { lift: 0 });
    piece(g, rect(-200, -330, 400, 260, 6), '#2f5552', { edge: 3 });
    piece(g, rect(-186, -318, 372, 236, 4), '#3c6a64', { lift: 0.4 });
    for (let x = -160; x < 170; x += 40) piece(g, poly([x, -200], [x + 14, -224], [x + 28, -200], [x + 14, -176]), '#d0a254', { lift: 0 });
  }, { cast: false });
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 2.1;
  sway.add(floor);
  const trunk = put(magicTrunk(), 0.62, 0, 0.14);
  sway.add(trunk);
  fill(root, '#8c86cc', '#5a2c26', 0.78);
  const top = key(root, '#ffc684', 13, [-1.3, 4.6, 5.2], [0, 1, -0.6], { angle: 0.52 });
  const table = lamp(root, '#ffa24a', 3.2, 0, 1.05, -0.35, 4);
  const moon = lamp(root, '#6f92ff', 0, 0, 1.8, 2.4, 7);
  const tick = ride(sway, moon);
  return {
    root,
    wide: [0, 1.22, 5.6],
    fog: ['#2a2d5c', 8, 30],
    tick(dt, t, env) {
      tick(dt, t, env);
      trunk.visible = !!env.trunk;
      top.intensity = env.dim ? 7 : 13;
      table.intensity = 3.2 * (1 + Math.sin(t * 7) * 0.03);
      for (const [m, v] of strips) scroll(m, (v * (env.roll || 0) * dt) / (m.paper.c.width / 100));
      snow.tick(dt, t, -5 * (env.roll || 0));
    },
  };
}

function hide() {
  reseed(5);
  const root = new T.Group();
  const wall = (kind, gobo) => {
    const p = new Path2D('M-400 -300L400 -300L400 60L-400 60Z');
    const hole = (d) => p.addPath(new Path2D(d));
    if (kind === 'stars')
      for (let i = 0; i < 15; i++) {
        const x = -230 + (i % 5) * 104 + (i % 2) * 34,
          y = -205 + Math.floor(i / 5) * 62 + (i % 3) * 14,
          r = 9 + (i % 4) * 4;
        let d = '';
        for (let k = 9; k >= 0; k--) d += `${d ? 'L' : 'M'}${x + Math.sin(k * 0.628) * (k % 2 ? r * 0.42 : r)} ${y - Math.cos(k * 0.628) * (k % 2 ? r * 0.42 : r)}`;
        hole(d + 'Z');
      }
    else if (kind === 'slats') for (let y = -232; y < -40; y += 24) hole(`M-150 ${y}L-150 ${y + 9}L150 ${y + 9}L150 ${y}Z`);
    else hole('M46 -300L40 60L58 60L70 -300Z');
    if (gobo && kind === 'stars') {
      let d = '';
      for (let k = 9; k >= 0; k--) d += `${d ? 'L' : 'M'}${34 + Math.sin(k * 0.628) * (k % 2 ? 17 : 34)} ${-156 - Math.cos(k * 0.628) * (k % 2 ? 17 : 34)}`;
      hole(d + 'Z');
    }
    return card(8, 3.6, 150, (g) => {
      piece(g, p, kind === 'curtain' ? '#5a1c26' : kind === 'stars' ? '#174548' : '#4a2620', { lift: 0, edge: 3 });
      if (kind === 'curtain') for (let x = -390; x < 390; x += 34) if (Math.abs(x - 50) > 34) piece(g, `M${x} -300Q${x + 12} -120 ${x + 4} 60L${x + 20} 60Q${x + 24} -120 ${x + 16} -300Z`, '#74242f', { edge: 2 });
    }, { ay: 3 });
  };
  const walls = {},
    gobos = {};
  for (const k of ['stars', 'slats', 'curtain']) {
    walls[k] = put(wall(k), 0, 0, -0.7);
    root.add(walls[k]);
    // the same holes again, just out of shot, so their light falls on her face
    gobos[k] = wall(k, true);
    gobos[k].scale.setScalar(k === 'curtain' ? 0.7 : 0.62);
    put(gobos[k], k === 'curtain' ? 1.33 : 1.5, 0.55, 3.0);
    gobos[k].rotation.y = 0.5;
    root.add(gobos[k]);
    gobos[k].material.colorWrite = gobos[k].material.depthWrite = false;
  }
  root.add(put(card(9, 4, 40, (g) => {
    const f = g.createLinearGradient(0, -400, 0, 0);
    f.addColorStop(0, '#ffc77a');
    f.addColorStop(1, '#b8622f');
    g.fillStyle = f;
    g.fillRect(-450, -400, 900, 400);
  }, { glow: 1.1 }), 0, 0, -3));
  fill(root, '#6f7fd6', '#2a1c3c', 1.25);
  const l = key(root, '#ffcf8e', 17, [3.4, 2.0, 6.2], [0, 1.0, -0.4], { angle: 0.42, soft: 0.4 });
  l.shadow.radius = 1.6;
  return {
    root,
    wide: [0, 1.02, 2.6],
    fog: ['#120a18', 9, 30],
    tick(dt, t, env) {
      for (const k in walls) walls[k].visible = gobos[k].visible = k === (env.holes || 'slats');
      l.position.x = 3.4 + Math.sin(t * 0.8) * 0.14;
      l.position.y = 2 + Math.sin(t * 5) * 0.012;
    },
  };
}

// Props held up to the audience.
function detail() {
  reseed(77);
  const root = new T.Group();
  root.add(put(card(7, 4, 200, (g) => {
    piece(g, rect(-360, -400, 720, 420), '#3a1d2c', { lift: 0 });
    for (let i = 0; i < 9; i++) piece(g, `M${-360 + i * 84} -400Q${-330 + i * 84} -200 ${-352 + i * 84} 10L${-300 + i * 84} 10Q${-286 + i * 84} -200 ${-306 + i * 84} -400Z`, i % 2 ? '#4a2436' : '#432033', { lift: 4, edge: 3 });
  }, { cast: false }), 0, -1, -0.8));
  const write = (g, font, c, lines, x, y, dy) => {
    g.fillStyle = c;
    g.font = font;
    lines.forEach((l, i) => g.fillText(l, x, y + i * dy));
  };
  const props = {
    list: card(1.5, 1.3, 900, (g) => {
      piece(g, rect(-46, -116, 92, 106, 1), '#e7d9b4', { lift: 3, edge: 3 });
      piece(g, 'M-46 -63L46 -61L46 -59L-46 -61Z', 'rgba(120,80,50,.25)', { lift: 0 });
      write(g, '600 4.6px Cabin', '#6a4a40', ['NO.', 'CHILD', 'MOTHER'], -40, -108, 0);
      g.fillStyle = '#e7d9b4'; g.fillRect(-44, -114, 88, 8);
      for (const [t, x] of [['no.', -41], ['child', -28], ['mother', 6]]) write(g, '600 4.4px Cabin', '#7a5548', [t], x, -108.4, 0);
      const kids = ['Tomas', 'Lena', 'Ivo', 'Klara', 'Josef', 'Pia', 'Anton', 'Mila', 'Ruta', 'Emmi'], mums = ['Elena Brod', 'Ruth Adler', 'S. Novak', 'Greta Holm', 'A. Vesely', 'Marta Lorne', 'Ilse Kern', 'D. Marek', 'H. Aldane', 'Nina Roth'];
      kids.forEach((k, i) => {
        const y = -100 + i * 9;
        if (k === 'Pia') piece(g, rect(-43, y - 6.4, 86, 8.6, 2), 'rgba(214,120,60,.35)', { lift: 0 });
        write(g, 'italic 6.6px Georgia', '#2a2f5e', [String(14 + i)], -41, y, 0);
        write(g, 'italic 6.6px Georgia', '#2a2f5e', [k], -28, y, 0);
        write(g, 'italic 6.6px Georgia', '#2a2f5e', [mums[i]], 6, y, 0);
      });
    }, { puff: 0.3 }),
    orders: card(1.5, 1.3, 900, (g) => {
      piece(g, rect(-46, -116, 92, 106, 1), '#efe8d6', { lift: 3, edge: 3 });
      piece(g, rect(-46, -116, 92, 15, 1), '#2b3352', { lift: 0 });
      write(g, '7px Limelight', '#e9dcc0', ['OFFICE OF PUBLIC ORDER'], -41, -105.6, 0);
      write(g, 'italic 7px Georgia', '#2a2433', ['If the child is found,', 'the corporal signs', 'the report alone.'], -38, -84, 12);
      write(g, '600 6px Cabin', '#2a2433', ['CORPORAL JANEK'], -38, -40, 0);
      g.fillStyle = '#2a2433'; g.fillRect(-38, -26, 46, 0.8);
      g.save(); g.translate(28, -28); g.rotate(-0.2); g.globalAlpha = 0.85; g.strokeStyle = '#a8292c'; g.lineWidth = 1.6; g.stroke(disc(0, 0, 12)); write(g, '600 5px Cabin', '#a8292c', ['SECRET'], -9, 1.8, 0); g.restore();
    }, { puff: 0.3 }),
    glove: card(1.4, 1.3, 800, (g) => {
      g.save(); g.translate(0, -8); g.rotate(-0.12);
      for (const [x, y, a, l] of [[-19, -66, -0.16, 34], [-7, -70, -0.05, 41], [6, -69, 0.06, 38], [18, -63, 0.18, 30], [26, -44, 0.75, 27]]) { g.save(); g.translate(x, y); g.rotate(a); piece(g, rect(-6.4, -l, 12.8, l + 14, 6), '#7d8291', { edge: 3 }); g.restore(); }
      piece(g, 'M-27 -70Q0 -80 26 -66L27 -34L22 0L-22 0Z', '#868b9a', { edge: 3, fade: [0, -76, 0, 0, 'rgba(255,255,255,.2)', 'rgba(30,20,50,.35)'] });
      piece(g, rect(-24, -20, 48, 20, 2), '#5d6272', { edge: 3 });
      write(g, 'italic 600 13px Georgia', '#9fc0ff', ['V. D.'], -14, -5.5, 0);
      g.restore();
    }, { puff: 1.2 }),
    chalk: card(2.6, 1.6, 620, (g) => {
      for (let i = 0; i < 5; i++) wood(g, -128, -152 + i * 30, 256, 29, i % 2 ? '#4a2a20' : '#533024', { lift: 0.8 });
      g.save(); g.rotate(-0.03);
      write(g, '15px "Comic Sans MS", "Chalkboard SE", "Segoe Print", cursive', 'rgba(240,238,228,.88)', ['DEEP SNOW BEFORE HALM', 'NEVER RAM IT WITH', 'A COLD BOILER'], -98, -92, 22);
      g.strokeStyle = 'rgba(240,238,228,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-98, -38); g.quadraticCurveTo(-20, -33, 24, -40); g.stroke();
      g.restore();
    }, { puff: 0.7 }),
    hooks: card(2.6, 1.6, 620, (g) => {
      for (let i = 0; i < 5; i++) wood(g, -128, -152 + i * 30, 256, 29, i % 2 ? '#5a3325' : '#643a29', { lift: 0.8 });
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) for (const d of [0, 13]) {
        const x = -112 + i * 38 + d, y = -128 + r * 62, bent = r === 1 && i === 5;
        piece(g, rect(x - 3, y - 6, 7, 9, 1), '#9a7038', { edge: 2 });
        g.strokeStyle = '#d3a24a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y);
        bent ? g.quadraticCurveTo(x + 4, y + 14, x + 13, y + 11) : g.quadraticCurveTo(x - 1, y + 16, x + 7, y + 10); g.stroke();
      }
      for (let i = 0; i < 6; i++) write(g, '6px Limelight', 'rgba(240,215,160,.55)', [String(i + 1)], -108 + i * 38, -140, 0);
    }, { puff: 0.7 }),
    news: card(1.6, 1.35, 900, (g) => {
      g.save(); g.rotate(-0.03);
      piece(g, rect(-54, -122, 108, 112, 1), '#e9e2cf', { lift: 3, edge: 3 });
      g.textAlign = 'center';
      write(g, '9.4px Limelight', '#1d1822', ['THE HALM COURIER'], 0, -110, 0);
      g.fillStyle = '#1d1822'; g.fillRect(-50, -106, 100, 0.8);
      write(g, '600 13.4px Cabin', '#1d1822', ['31 STOLEN', 'CHILDREN'], 0, -92, 13);
      g.textAlign = 'left';
      piece(g, rect(-49, -72, 40, 46, 0.5), '#8b8478', { lift: 0 });
      g.save(); g.clip(rect(-49, -72, 40, 46)); g.filter = 'grayscale(1) contrast(1.1)'; g.drawImage(portrait('PIA', 'calm'), -49, -75, 40, 55); g.restore();
      g.fillStyle = 'rgba(30,24,34,.6)';
      for (let y = -71; y < -14; y += 3.1) { g.fillRect(-5, y, 25, 1); g.fillRect(24, y, 25 - ((y * 7) % 5), 1); if (y > -23) g.fillRect(-49, y, 40, 1); }
      g.restore();
    }, { puff: 0.3 }),
    toast: card(1.7, 1.1, 800, (g) => {
      piece(g, disc(0, -46, 66, 36), '#dfe4ea', { lift: 3, edge: 4 });
      piece(g, disc(0, -48, 50, 25), '#f4f5f2', { lift: 0.5 });
      for (const [x, y, a] of [[-24, -50, 0.1], [6, -56, -0.2], [26, -44, 0.35], [-4, -38, 0.05]]) {
        g.save(); g.translate(x, y); g.rotate(a);
        piece(g, 'M-19 11L0 -17L19 11Z', '#9a5a26', { lift: 1.6, edge: 2 });
        piece(g, 'M-14 8L0 -12L14 8Z', '#dca35a', { lift: 0, fade: [0, -12, 0, 8, 'rgba(255,240,170,.4)', 'rgba(120,50,10,.25)'] });
        g.restore();
      }
    }, { puff: 1 }),
    papers: card(1.5, 1.1, 900, (g) => {
      g.save();
      g.rotate(0.05);
      piece(g, rect(-58, -96, 78, 84, 2), '#d8cba6', { lift: 2 });
      g.restore();
      piece(g, rect(-48, -100, 92, 84, 2), '#efe5c6', { lift: 2.4, edge: 3 });
      piece(g, rect(-44, -96, 84, 14, 1), '#7c2630', { lift: 0 });
      write(g, '7.4px Limelight', '#f3dca0', ['PERMIT OF TRAVEL'], -40, -85.6, 0);
      write(g, '600 5.6px Cabin', '#4a3440', ['NAME', 'AGE', 'FROM', 'TO'], -14, -72, 11);
      write(g, 'italic 6.4px Georgia', '#1f2a5a', ['Anna Brandt', 'nine', 'Karrow', 'Halm'], 6, -71.6, 11);
      piece(g, rect(-43, -78, 25, 32, 1), '#cdbf9b', { lift: 0.8 });
      const p = portrait('PIA', 'calm');
      g.drawImage(p, -42.5, -80, 24.5, 34);
      g.save();
      g.translate(26, -30);
      g.rotate(-0.24);
      g.globalAlpha = 0.8;
      g.strokeStyle = '#a8292c';
      g.lineWidth = 1.5;
      g.stroke(disc(0, 0, 13));
      g.stroke(disc(0, 0, 10.4));
      write(g, '600 4.4px Cabin', '#a8292c', ['PASSPORT', 'OFFICE', 'SUN 16'], -9.6, -3, 5);
      g.restore();
    }, { puff: 0.4 }),
    photo: card(1.2, 1.3, 900, (g) => {
      piece(g, rect(-43, -112, 86, 104, 1.5), '#f1e8d2', { lift: 3, edge: 3 });
      piece(g, rect(-37, -106, 74, 80, 1), '#7c654c', { lift: 0, fade: [0, -106, 0, -26, 'rgba(240,220,180,.35)', 'rgba(50,30,20,.35)'] });
      const p = portrait('PIA', 'warm'),
        c = document.createElement('canvas');
      c.width = p.width;
      c.height = p.height;
      const x = c.getContext('2d');
      x.drawImage(p, 0, 0);
      const im = x.getImageData(0, 0, c.width, c.height),
        d = im.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = d[i] * 0.35 + d[i + 1] * 0.5 + d[i + 2] * 0.15;
        (d[i] = Math.min(255, v * 1.08 + 12)), (d[i + 1] = v * 0.88 + 6), (d[i + 2] = v * 0.64);
      }
      x.putImageData(im, 0, 0);
      g.save();
      g.clip(rect(-37, -106, 74, 80));
      g.fillStyle = '#5b452f';
      g.fill(new Path2D('M-30 -20Q-26 -46 0 -46Q28 -46 32 -20Z'));
      g.drawImage(c, -36, -112, 72, 99);
      g.restore();
      write(g, 'italic 8px Georgia', '#40304a', ['Pia, eight and a half'], -33, -14.5, 0);
    }, { puff: 0.4 }),
    letter: card(1.6, 1.2, 900, (g) => {
      piece(g, 'M-62 -104L60 -108L64 -12L-58 -8Z', '#ece0c2', { lift: 3, edge: 3, fade: [-60, -100, 60, -10, 'rgba(255,255,255,.2)', 'rgba(120,80,40,.3)'] });
      g.strokeStyle = 'rgba(120,90,60,.3)';
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(-60, -57);
      g.lineTo(62, -60);
      g.stroke();
      g.save();
      g.rotate(-0.03);
      write(g, 'italic 7px Georgia', '#2a2c56', ['They let me have her for ten months.', 'If she asks about me, tell her', 'I never let go.', 'They had to open my hands.', '', '            Marta Sorel'], -50, -88, 13.4);
      g.restore();
      piece(g, disc(-44, -20, 5), '#9a2b30', { edge: 2 });
    }, { puff: 0.4 }),
    button: card(1.1, 1.2, 1000, (g) => {
      g.strokeStyle = '#6a3a2a';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-34, -122);
      g.quadraticCurveTo(-14, -98, 0, -84);
      g.quadraticCurveTo(16, -100, 38, -122);
      g.stroke();
      piece(g, disc(0, -52, 33), '#b98434', { lift: 3.4, edge: 5, fade: [-24, -80, 24, -24, 'rgba(255,240,180,.6)', 'rgba(60,20,0,.5)'] });
      piece(g, disc(0, -52, 26), '#d6a24a', { lift: 0.8, edge: 4, edgeColor: 'rgba(90,40,0,.55)', fade: [-20, -72, 20, -30, 'rgba(255,245,190,.4)', 'rgba(90,40,0,.35)'] });
      // a winged wheel: the railway's badge, almost rubbed away
      piece(g, disc(0, -50, 8.5), '#a8762c', { lift: 0.8, edge: 3 });
      piece(g, disc(0, -50, 4), '#d6a24a', { lift: 0 });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) piece(g, `M${s * 8} ${-54 + i * 4}Q${s * 16} ${-64 + i * 6} ${s * (23 - i * 3)} ${-60 + i * 6}Q${s * 16} ${-55 + i * 5} ${s * 8} ${-50 + i * 3}Z`, '#a8762c', { lift: 0.5, edge: 2 });
      piece(g, disc(0, -80, 3), '#3a1f1a', { lift: 0 });
    }, { puff: 1.4 }),
  };
  for (const p of Object.values(props)) (put(p, 0, 0.42, 0), root.add(p));
  fill(root, '#8a7cc0', '#40202a', 0.6);
  key(root, '#ffd29a', 7.5, [-1.8, 3.4, 3.4], [0, 1, 0], { angle: 0.55 });
  lamp(root, '#7a96ff', 2.6, 1.8, 0.8, 1.2, 5);
  return {
    root,
    wide: [0, 0.98, 2.75],
    fog: ['#1a0d18', 9, 30],
    show: (id) => {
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

// the Vesper's engine, facing right, and the light in its cab
export function loco(ppm) {
  const engine = card(7.4, 3.6, ppm, (g) => {
    piece(g, rect(-350, -92, 640, 26, 4), '#1a1622', { edge: 3 });
    piece(g, 'M-120 -250L250 -250Q300 -246 306 -190L306 -96L-120 -96Z', '#2a2433', { edge: 4, fade: [0, -250, 0, -96, 'rgba(200,215,255,.3)', 'rgba(0,0,10,.5)'] });
    for (const x of [-60, 40, 140, 230]) piece(g, rect(x, -251, 8, 156), '#c8964a', { lift: 0.6, edge: 2 });
    piece(g, 'M-345 -300L-112 -300L-112 -92L-345 -92Z', BODY, { edge: 4 });
    piece(g, 'M-362 -316Q-230 -346 -96 -316L-96 -300L-362 -300Z', '#2a2230', { edge: 4 });
    piece(g, 'M206 -250L212 -318L196 -330L262 -330L246 -318L252 -250Z', '#211c2b', { edge: 4 });
    piece(g, 'M60 -250Q62 -284 86 -284Q110 -284 112 -250Z', '#c8964a', { edge: 3 });
    piece(g, disc(312, -170, 15), '#ffe3a0', { edge: 3 });
    piece(g, 'M290 -96L352 -30L290 -30Z', '#3a2a30', { edge: 4 });
    for (const [x, r] of [[-280, 40], [-150, 52], [-30, 52], [90, 52], [200, 34], [268, 34]]) {
      piece(g, disc(x, -r, r), '#7a2632', { edge: 4 });
      piece(g, disc(x, -r, r * 0.76), '#1a1622', { lift: 0 });
      for (let k = 0; k < 6; k++) piece(g, poly([x - 2, -r], [x + Math.cos(k * 1.05) * r * 0.8, -r + Math.sin(k * 1.05) * r * 0.8], [x + 2, -r]), '#a03a42', { lift: 0 });
      piece(g, disc(x, -r, r * 0.2), '#c8964a', { lift: 0 });
    }
    piece(g, rect(-160, -58, 262, 9, 4), '#c9b487', { edge: 3 });
  });
  const eg = card(7.4, 3.6, 90, (g) => {
    g.fillStyle = '#ffb35a';
    g.fill(rect(-310, -276, 70, 74, 6));
    g.fill(rect(-216, -276, 70, 74, 6));
    g.fillStyle = '#5a1f2b';
    g.fill(disc(-262, -222, 15, 18));
    g.fill(rect(-282, -210, 42, 10));
  }, { glow: 1.6 });
  eg.position.z = 0.02;
  return [engine, eg];
}

// The Vesper crossing the mountains: the cover, the opening card, the end.
function exterior() {
  reseed(91);
  const root = new T.Group();
  root.add(put(sky(70, 32, '#0a1030', '#2b3568', '#c08a86', [-760, 1560, 165]), 0, -6, -30));
  const strips = [
    [put(ridge(40, 15, 40, '#7d82ab', { base: 0.6, edgeW: 9 }), 0, -5, -26), 0.25],
    [put(ridge(34, 10, 46, '#4d5684', { base: 0.52, trees: 70, tall: 130, tree: '#454e7c', edgeW: 6 }), 0, -5, -19), 0.7],
    [put(ridge(26, 6.4, 60, '#323b66', { base: 0.6, trees: 60, tall: 170, tree: '#2c355e', edgeW: 6 }), 0, -5.2, -12), 1.7],
  ];
  root.add(...strips.map((s) => s[0]));
  // mist in the gorge
  root.add(put(card(60, 7, 24, (g) => {
    const f = g.createLinearGradient(0, -700, 0, 0);
    f.addColorStop(0, 'rgba(120,125,175,0)');
    f.addColorStop(0.55, 'rgba(120,125,175,.75)');
    f.addColorStop(1, 'rgba(150,140,180,.95)');
    g.fillStyle = f;
    g.fillRect(-3000, -700, 6000, 700);
  }, { glow: 0.5 }), 0, -7.2, -8));
  // viaduct
  const via = card(8, 5.2, 110, (g) => {
    const p = new Path2D('M-405 -520L405 -520L405 0L-405 0Z');
    for (const x of [-200, 200]) p.addPath(new Path2D(`M${x - 150} 5L${x - 150} -280Q${x - 150} -440 ${x} -440Q${x + 150} -440 ${x + 150} -280L${x + 150} 5Z`));
    // evenodd holes: drawn by hand because piece() fills nonzero
    const solid = new Path2D('M-405 -520L405 -520L405 0L350 0L350 -280Q350 -440 200 -440Q50 -440 50 -280L50 0L-50 0L-50 -280Q-50 -440 -200 -440Q-350 -440 -350 -280L-350 0L-405 0Z');
    piece(g, solid, '#5d5a78', { edge: 6, fade: [0, -520, 0, 0, 'rgba(200,215,255,.12)', 'rgba(5,5,30,.65)'] });
    g.strokeStyle = 'rgba(10,12,40,.35)';
    g.lineWidth = 3;
    for (let y = -480; y < 0; y += 42) (g.beginPath(), g.moveTo(-405, y), g.lineTo(405, y), g.save(), g.clip(solid), g.stroke(), g.restore());
    piece(g, rect(-405, -532, 810, 22), '#8d90b4', { edge: 5, edgeColor: 'rgba(235,242,255,.8)' });
  }, { repeat: 4, cast: false, puff: 0.6 });
  put(via, 0, -5.2, -5);
  root.add(via);
  const train = new T.Group();
  const [engine, eg] = loco(220);
  train.add(engine, eg, put(halo(2.0, '#ffd890', 0.9), 3.15, 1.7, 0.1), put(halo(7, '#ffb45a', 0.2), 4.6, 1.5, 0.05));
  for (let i = 0; i < 4; i++) train.add(put(carriage(12, 100), -10 - i * 12.3, 0, 0));
  train.scale.setScalar(0.42);
  put(train, 2.6, -0.02, -4.7);
  root.add(train);
  const smoke = new Steam(150, [3.55, 1.45, -4.72, 0.1, 0.1, 0.1], { size: 0.75, rise: 0.3, drift: -1.5, life: 5, alpha: 0.3, color: '#c9bfd2' });
  const front = [put(ridge(16, 3.2, 90, '#111840', { base: 0.35, trees: 26, tall: 150, tree: '#0f1639', edgeW: 4 }), 0, -3.5, -1.2), 5];
  strips.push(front);
  root.add(smoke, front[0]);
  const snow = new Snow(1100, 22, 11, 9, 0.05);
  snow.position.set(0, -4, -2);
  root.add(snow);
  fill(root, '#8f9bd0', '#4a3550', 1.15);
  key(root, '#d6dcf5', 15, [-8, 11, 9], [0, -1, -6], { angle: 0.85, far: 50 });
  const glowOnBridge = lamp(root, '#ffa24a', 6, 0, 0.5, -3.8, 6);
  return {
    root,
    wide: [0, 0.95, 9.6],
    fog: ['#5a5f92', 14, 70],
    tick(dt, t, env) {
      const v = env.roll ?? 1;
      for (const [m, s] of strips) scroll(m, (s * v * dt) / (m.geometry.parameters.width / 3));
      scroll(via, (2.6 * v * dt) / 8);
      train.position.y = -0.02 + Math.sin(t * 7) * 0.006;
      train.position.x = 2.6 + Math.sin(t * 0.12) * 0.5;
      for (const o of [...train.children.slice(0, 4), smoke]) o.visible = !env.cut; // half a train, rolling home by itself
      smoke.box[0] = train.position.x + 0.95;
      smoke.tick(dt);
      snow.tick(dt, t, -2.4 * v);
      glowOnBridge.intensity = 6 + Math.sin(t * 9) * 0.6;
    },
  };
}
export const SETS = { platform, corridor, compartment, hide, detail, exterior };
