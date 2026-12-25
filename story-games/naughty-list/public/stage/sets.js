// The places: miniature rooms and streets. SETS[name](env) builds one; env is a list of words from the script, such as night, dawn, snow.
// A set is { root, wide: [x, y, distance], bg, light, seat, ... }. Its floor is y = 0 and people stand around z = 0.
import { T, felt, wood, paint, metal, glow, glass, ball, cyl, cone, pill, ring, box, tube, plane, group, put, sign, gift, tree, star, lamp, fairy, canvas, print, rnd, mesh, HAND, DISPLAY } from './felt.js';
import { horse, bike } from './puppets.js';
import { penguin } from './things.js';

const flat = (t, o) => { const m = new T.MeshBasicMaterial({ map: t, transparent: true, fog: false, ...o }); return m; };
const still = (o) => (o.traverse((x) => ((x.castShadow = false), (x.receiveShadow = false))), o);
const LIGHT = {
  day: { hemi: ['#dfe9f5', '#c9b8a0', 1.5], key: ['#fff1d6', 2.6, [4, 7, 6]], rim: ['#bcd4f0', 0.8, [-5, 4, -4]] },
  snow: { hemi: ['#d6e2f0', '#c8ccd4', 1.7], key: ['#f4f0ea', 1.9, [3, 7, 6]], rim: ['#c4d8f0', 0.8, [-5, 4, -4]] },
  night: { hemi: ['#7486bc', '#544a5e', 1.35], key: ['#b4c6f0', 2.0, [-4, 7, 5]], rim: ['#ffb070', 1.1, [5, 3, -3]] },
  dawn: { hemi: ['#a9a8cc', '#8a6a64', 1.2], key: ['#ffc48c', 2.3, [6, 4, 5]], rim: ['#8fa8e0', 0.9, [-5, 4, -4]] },
  warm: { hemi: ['#e6c8a0', '#6a4632', 0.95], key: ['#ffdcab', 2.0, [3.5, 6, 6]], rim: ['#8aa4e0', 0.8, [-5, 4, -3]] },
  dark: { hemi: ['#4a5070', '#2a2430', 0.6], key: ['#8fa0d0', 0.9, [-3, 7, 5]], rim: ['#c88a5a', 0.6, [5, 3, -3]] },
  cold: { hemi: ['#d4e4ea', '#8a949c', 1.2], key: ['#e8f4ff', 1.9, [2, 7, 5]], rim: ['#a8c4d0', 0.7, [-5, 4, -3]] },
};
// A pitched roof: w along the ridge, d from eave to eave
const gable = (w, h, d, c = '#eef2f8') => { const s = new T.Shape(); s.moveTo(-d / 2, 0).lineTo(d / 2, 0).lineTo(0, h).closePath(); const m = mesh(new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }), c); m.rotation.y = 1.571; m.position.x = -w / 2; return group(m); };
const has = (env, ...w) => w.some((x) => env.includes(x));
const time = (env, or = 'day') => ['night', 'dawn', 'dark', 'snow', 'day', 'cold'].find((k) => env.includes(k)) || or;
const SKY = { day: ['#7fb0d8', '#d8e6ee'], snow: ['#a4b4c8', '#dfe4ea'], night: ['#0d1430', '#38426e'], dawn: ['#5a6aa0', '#f0b08a'], dark: ['#06080f', '#161a2a'], cold: ['#a8bccc', '#dce6ec'], warm: ['#141a38', '#4a4a70'] };
function sky(kind, o = {}) {
  const [a, b] = SKY[kind], r = rnd(5);
  const t = canvas(1024, 512, (g) => {
    const l = g.createLinearGradient(0, 0, 0, 512);
    l.addColorStop(0, a);
    l.addColorStop(0.82, b);
    g.fillStyle = l;
    g.fillRect(0, 0, 1024, 512);
    // cut-paper clouds, or stars on pins
    if (['night', 'dark', 'warm', 'dawn'].includes(kind)) for (let i = 0; i < (kind === 'dawn' ? 30 : 170); i++) { g.fillStyle = `rgba(255,244,214,${0.35 + r() * 0.65})`; const s = 0.6 + r() * 1.7; g.beginPath(); g.arc(r() * 1024, r() * 360, s, 0, 7); g.fill(); }
    if (kind !== 'night' && kind !== 'dark' && kind !== 'warm') for (let i = 0; i < 7; i++) { const x = r() * 1024, y = 90 + r() * 200; g.fillStyle = `rgba(255,255,255,${kind === 'dawn' ? 0.22 : 0.5})`; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + (k - 3) * 28, y + Math.sin(k * 2) * 7, 34, 18, 0, 0, 7); g.fill(); } }
    if (o.aurora) for (let k = 0; k < 3; k++) for (let x = 0; x < 1024; x += 3) { const y = 130 + k * 46 + Math.sin(x * 0.008 + k * 2) * 46 + Math.sin(x * 0.023) * 14, h = 90 + Math.sin(x * 0.03 + k) * 34, u = g.createLinearGradient(0, y - h, 0, y); u.addColorStop(0, 'rgba(90,240,190,0)'); u.addColorStop(1, `rgba(${k === 1 ? '150,130,255' : '90,240,180'},.17)`); g.fillStyle = u; g.fillRect(x, y - h, 3, h); }
    if (o.moon) { g.fillStyle = '#fbf0cf'; g.beginPath(); g.arc(780, 110, 34, 0, 7); g.fill(); g.fillStyle = 'rgba(200,185,150,.5)'; g.beginPath(); g.arc(770, 102, 8, 0, 7); g.arc(792, 122, 5, 0, 7); g.fill(); }
  });
  return still(plane(56, 28, flat(t, { transparent: false, depthWrite: false }), 0, 8, -19));
}
// The city, cut from card and lit from behind
function skyline(z, seed, night, o = {}) {
  const r = rnd(seed), t = canvas(2048, 512, (g) => {
    let x = -20;
    while (x < 2060) {
      const w = 50 + r() * 100, h = (o.low || 110) + r() * (o.high || 270), v = night ? `rgb(${24 + r() * 16},${28 + r() * 16},${50 + r() * 22})` : `rgb(${138 + r() * 22},${148 + r() * 22},${168 + r() * 20})`;
      g.fillStyle = v;
      g.fillRect(x, 512 - h, w, h);
      if (r() < 0.25) g.fillRect(x + w * 0.35, 512 - h - 26, w * 0.3, 26);
      if (r() < 0.12) (g.fillRect(x + w * 0.47, 512 - h - 70, 4, 70));
      if (r() < 0.2) { g.beginPath(); g.moveTo(x + w * 0.2, 512 - h); g.lineTo(x + w * 0.5, 512 - h - 34); g.lineTo(x + w * 0.8, 512 - h); g.fill(); }
      for (let a = x + 7; a < x + w - 9; a += 13) for (let b = 512 - h + 10; b < 505; b += 17) if (r() < (night ? 0.42 : 0.7)) { g.fillStyle = night ? ['#ffd27a', '#ffb860', '#ffe7b0', '#a8c8ff'][Math.floor(r() * 4)] : 'rgba(80,92,120,.55)'; g.fillRect(a, b, 6, 9); }
      x += w + (r() < 0.3 ? 8 : 0);
    }
  });
  return still(plane(o.w || 26, o.h || 6.5, flat(t), o.x || 0, (o.h || 6.5) / 2 + (o.y || 0), z));
}
const snowground = (w = 26, d = 16, color = '#e9eef6') => {
  const g = new T.PlaneGeometry(w, d, 60, 40), p = g.attributes.position, r = rnd(9);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, (Math.sin(x * 1.3 + y) * 0.05 + Math.sin(y * 2.1 - x * 0.6) * 0.04 + r() * 0.015) * Math.min(1, Math.max(0, (y > 0 ? y - 1.3 : -y - 6) * 0.6))); }
  g.computeVertexNormals();
  return mesh(g, felt(color, 0.4), 0, 0, -3, -1.571);
};
const boards = (w, d, color = '#8a5a34') => { const g = group(), n = Math.ceil(w / 0.42); for (let i = 0; i < n; i++) g.add(box(0.405, 0.06, d, wood(['', '1', '2'][i % 3] ? new T.Color(color).multiplyScalar(0.86 + (i % 3) * 0.08).getStyle() : color), -w / 2 + 0.21 + i * 0.42, -0.03, 0)); return g; };
const paper = (w, h, a, b, kind = 'stripe') => {
  const t = canvas(256, 256, (g) => {
    g.fillStyle = a;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = b;
    if (kind === 'stripe') for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 26, 256);
    if (kind === 'dots') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(i * 64 + (j % 2) * 32 + 16, j * 64 + 32, 9, 0, 7); g.fill(); }
    if (kind === 'tile') { for (let i = 0; i < 5; i++) (g.fillRect(i * 64 - 2, 0, 4, 256), g.fillRect(0, i * 64 - 2, 256, 4)); }
    if (kind === 'brick') for (let j = 0; j < 8; j++) { g.fillRect(0, j * 32, 256, 4); for (let i = 0; i < 4; i++) g.fillRect(i * 64 + (j % 2) * 32, j * 32, 4, 32); }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(w / 1.4, h / 1.4);
  return plane(w, h, print(t), 0, h / 2, 0);
};
// a room open at the front
function room(w, h, d, wall, floor) {
  const back = wall(w, h), l = wall(d, h), r = wall(d, h);
  back.position.z = -d + 1.6;
  l.position.set(-w / 2, h / 2, -d / 2 + 1.6);
  l.rotation.y = 1.571;
  r.position.set(w / 2, h / 2, -d / 2 + 1.6);
  r.rotation.y = -1.571;
  floor.position.z = -d / 2 + 1.6;
  return group(back, l, r, floor, box(w, 0.16, 0.05, wood('#5c3b22'), 0, 0.08, -d + 1.64));
}
// a window with weather in it
function pane(x, y, z, w = 1.1, h = 1.3, night = 1, frame = '#e8dcc4') {
  const t = canvas(256, 300, (g) => { const l = g.createLinearGradient(0, 0, 0, 300), [a, b] = SKY[night ? 'night' : 'snow']; l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, 256, 300); const r = rnd(x * 10 + 40); g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 44; i++) { g.beginPath(); g.arc(r() * 256, r() * 300, 1 + r() * 2.4, 0, 7); g.fill(); } });
  const f = paint(frame, 0.7);
  return put(group(still(plane(w, h, flat(t, { transparent: false }), 0, 0, 0.01)), box(w + 0.16, 0.09, 0.12, f, 0, h / 2, 0.04), box(w + 0.26, 0.09, 0.2, f, 0, -h / 2, 0.07), box(0.09, h, 0.12, f, -w / 2, 0, 0.04), box(0.09, h, 0.12, f, w / 2, 0, 0.04), box(0.045, h, 0.07, f, 0, 0, 0.03), box(w, 0.045, 0.07, f, 0, 0.08, 0.03), ball(0.3, '#f1f4fa', 0, -h / 2 + 0.05, 0.03, w * 1.5, 0.22, 0.3)), x, y, z);
}
// a door that can swing: act door
function door(x, z, color = '#7a3b2c', w = 0.95, h = 2.15) {
  const leaf = group(box(w, h, 0.07, paint(color, 0.6), w / 2, h / 2, 0), box(w * 0.7, h * 0.34, 0.085, paint(color, 0.75), w / 2, h * 0.72, 0), box(w * 0.7, h * 0.34, 0.085, paint(color, 0.75), w / 2, h * 0.28, 0), ball(0.045, metal('#d0a23c'), w * 0.88, h * 0.47, 0.06), box(0.05, 0.1, 0.02, metal('#d0a23c'), w * 0.88, h * 0.55, 0.04));
  const o = put(group(leaf, box(0.1, h + 0.1, 0.16, wood('#5c3b22'), -0.05, h / 2, 0), box(0.1, h + 0.1, 0.16, wood('#5c3b22'), w + 0.05, h / 2, 0), box(w + 0.3, 0.12, 0.18, wood('#5c3b22'), w / 2, h + 0.06, 0)), x - w / 2, 0, z);
  o.leaf = leaf;
  return o;
}
const table = (x, z, w = 1.5, d = 0.8, c = '#9a6a3c') => put(group(box(w, 0.06, d, wood(c), 0, 0.74, 0), ...[-1, 1].flatMap((i) => [-1, 1].map((j) => cyl(0.035, 0.03, 0.72, wood(c), i * (w / 2 - 0.1), 0.36, j * (d / 2 - 0.1))))), x, 0, z);
const pendant = (x, y, z, c = '#ffcf8a', k = 7) => group(cyl(0.008, 0.008, 1.6, paint('#2a2422'), x, y + 0.9, z), cone(0.26, 0.2, paint('#3f6f5a', 0.4), x, y + 0.1, z), still(ball(0.075, glow(c, 2.6), x, y - 0.02, z)), lamp(c, k, 7, x, y - 0.12, z + 0.1));
const wreath = (x, y, z, s = 1) => put(group(ring(0.2, 0.06, '#2c6648', 0, 0, 0), ...Array.from({ length: 7 }, (_, i) => ball(0.026, '#c23b35', Math.cos(i * 0.9) * 0.2, Math.sin(i * 0.9) * 0.2, 0.06)), ball(0.06, '#c23b35', -0.05, -0.2, 0.05, 1.3, 0.8, 0.6), ball(0.06, '#c23b35', 0.05, -0.2, 0.05, 1.3, 0.8, 0.6)), x, y, z, 0, s);
const post = (x, z, h = 2.9) => group(cyl(0.05, 0.07, h, metal('#2e3a38'), x, h / 2, z), box(0.24, 0.34, 0.24, glow('#ffcf80', 2), x, h + 0.14, z), cone(0.22, 0.16, metal('#2e3a38'), x, h + 0.4, z), ball(0.17, '#f1f4fa', x, h + 0.44, z, 1.2, 0.4, 1.2), lamp('#ffc070', 9, 7, x, h + 0.1, z + 0.35));
const pine = (x, z, h = 2.4, snow = 1) => put(group(cyl(0.08, 0.11, 0.4, wood('#5c3b22'), 0, 0.2, 0), ...[0, 1, 2, 3].flatMap((i) => [cone(h * 0.3 * (1 - i * 0.2), h * 0.36, '#2a5a44', 0, 0.35 + h * (0.17 + i * 0.2), 0), snow ? cone(h * 0.2 * (1 - i * 0.2), h * 0.2, '#eef2f8', 0, 0.35 + h * (0.255 + i * 0.2), 0) : null])), x, 0, z);
const shelfOf = (w, y, z, items) => group(box(w, 0.05, 0.36, wood('#7a4c2a'), 0, y, z), items);
const bear = (x, y, z, c = '#a8713c', s = 1) => put(group(ball(0.13, c, 0, 0.13, 0, 1, 1.05, 0.9), ball(0.1, c, 0, 0.31, 0), ball(0.036, c, -0.075, 0.39, 0), ball(0.036, c, 0.075, 0.39, 0), ball(0.045, '#e6cfae', 0, 0.29, 0.085), ball(0.012, paint('#1a1216'), -0.036, 0.335, 0.09), ball(0.012, paint('#1a1216'), 0.036, 0.335, 0.09), ball(0.012, paint('#1a1216'), 0, 0.305, 0.128), pill(0.036, 0.07, c, -0.13, 0.17, 0.03, -0.6, 0, -0.5), pill(0.036, 0.07, c, 0.13, 0.17, 0.03, -0.6, 0, 0.5), ball(0.045, c, -0.075, 0.03, 0.09, 1, 1, 1.4), ball(0.045, c, 0.075, 0.03, 0.09, 1, 1, 1.4)), x, y, z, 0, s);
const stoveOf = (x, z) => { const fire = still(ball(0.12, glow('#ff8a3c', 2.6), 0, 0.42, 0.2, 1.3, 1, 0.5)); const o = put(group(box(0.72, 0.8, 0.55, paint('#33383e', 0.5), 0, 0.5, 0), box(0.8, 0.06, 0.62, paint('#22262b', 0.4), 0, 0.93, 0), cyl(0.08, 0.08, 2.4, paint('#22262b', 0.5), 0.18, 2.1, -0.1), box(0.4, 0.3, 0.02, paint('#14100f'), 0, 0.42, 0.275), fire, lamp('#ff9a4a', 5, 4, 0, 0.5, 0.6)), x, 0, z); o.fire = fire; return o; };
const skyset = (kind, o) => ({ sky: sky(kind, o), light: LIGHT[kind], bg: SKY[kind][1] });
const outdoor = (env, or, o) => skyset(time(env, or), o);

// ---------- riding in something ----------
function ride(env, o) {
  const night = !has(env, 'snow', 'day'), root = group(), back = night ? 'night' : 'snow', c = paint(o.shell, 0.5);
  const far = o.air ? sky(back) : group(sky(back), skyline(-9, 21, night, { w: 34, h: 7, low: o.country ? 20 : 90, high: o.country ? 60 : 240 }));
  root.add(far);
  const passing = group();
  for (let i = 0; i < 9; i++) passing.add(o.air ? put(group(ball(0.7, '#dfe6f2', 0, 0, 0, 1.8, 0.7, 0.6), ball(0.5, '#dfe6f2', 0.9, -0.1, 0, 1.5, 0.7, 0.6)), 0, 0.5 + (i % 3) * 0.9, -5 - (i % 3)) : o.country ? pine(0, -4 - (i % 3) * 0.8, 2 + (i % 4) * 0.4) : i % 2 ? post(0, -3.6, 2.6) : put(box(0.7, 1.4, 0.4, '#5a4a52'), 0, 0.7, -4.4));
  passing.children.forEach((p, i) => { p.children.forEach((l) => l.isPointLight && (l.intensity = 0)); p.userData.x = i * 1.7; });
  root.add(passing);
  root.add(box(o.w, 0.95, 0.12, c, 0, 0.62, -0.72), box(o.w, 0.3, 0.14, c, 0, 2.28, -0.72), box(o.w, 0.12, 1.9, c, 0, 2.42, 0.1), box(o.w, 0.1, 1.9, paint('#3a332e', 0.8), 0, 0.02, 0.1));
  for (let i = 0; i <= o.panes; i++) root.add(box(0.1, 1.2, 0.13, c, -o.w / 2 + (i * o.w) / o.panes, 1.62, -0.72));
  root.add(box(o.w * 0.9, 0.16, 0.6, o.seat, 0, 0.42, -0.18), box(o.w * 0.9, 0.62, 0.16, o.seat, 0, 0.82, -0.5), box(o.w * 0.9, 0.3, 0.5, paint('#2c2724'), 0, 0.2, -0.2), still(ball(0.05, glow('#ffd9a0', 2), 0, 2.33, 0.2, 1.6, 0.5, 1.6)), lamp(o.lamp || '#ffd9a0', 4, 5, 0, 2.1, 0.9));
  if (o.wheel !== undefined) root.add(ring(0.19, 0.02, paint('#1c1a1c'), o.wheel, 0.98, 0.52, 0.5), box(0.9, 0.24, 0.24, paint('#2c2a2c'), o.wheel, 0.72, 0.72));
  if (o.more) root.add(o.more());
  return { root, wide: [0, 1.28, 5.0], light: night ? LIGHT.dark : LIGHT.snow, bg: SKY[back][1], seat: 0.46, seated: 1, snow: o.air ? 0.4 : 0.8, z: (a) => (Math.abs(a.x) < 0.2 && o.w < 3.4 ? -0.05 : 0),
    tick: (dt, t) => { passing.children.forEach((p) => (p.position.x = 7.6 - ((p.userData.x + t * (o.air ? 1.2 : 3.6)) % 15.3))); root.position.y = Math.sin(t * 9) * 0.006 + Math.sin(t * 2.3) * 0.008; } };
}

// ---------- every place in the story ----------
export const SETS = {
  office(env) {
    const root = room(8, 3.6, 5.4, (w, h) => paper(w, h, '#7a4c30', '#6a4028', 'stripe'), boards(8, 5.4, '#7a5030')), night = has(env, 'night');
    const drawers = group();
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) drawers.add(put(group(box(0.62, 0.42, 0.3, wood(j % 2 ? '#a9763f' : '#9a6a38'), 0, 0, 0), box(0.24, 0.1, 0.02, paint('#f0e2c0'), 0, 0.07, 0.16), ball(0.026, metal('#d0a23c'), 0, -0.07, 0.17)), -2.7 + i * 0.66, 0.28 + j * 0.46, -3.5));
    const low = drawers.children[4 * 7];
    low.children[0].material = wood('#6e2a22');
    root.add(drawers, stoveOf(3.3, -2.3), pane(-3.25, 1.9, -3.7, 0.9, 1.2, 1), table(-1.1, -0.85, 1.0, 0.55), ...[0, 1, 2, 3, 4].map((i) => box(0.3, 0.05, 0.22, paint(i % 2 ? '#f0e2c0' : '#d8c39a'), -1.3 + (i % 2) * 0.03, 0.8 + i * 0.05, -0.85, 0, i * 0.2)), table(1.5, -1.5, 0.8, 0.5), pendant(-1.0, 2.35, -0.9), pendant(1.8, 2.35, -1.4, '#ffcf8a', 5), box(0.5, 0.62, 0.14, paint('#7a2320'), 1.5, 1.1, -1.5, -0.25), fairy([[-3.9, 3.2, -3.4], [-1.5, 2.95, -3.3], [1, 3.2, -3.3], [3.9, 2.95, -3.4]], 26), wreath(3.3, 2.5, -3.72, 0.8));
    return { root, wide: [0, 1.3, 6.6], light: night ? LIGHT.dark : LIGHT.warm, bg: '#3a2618', drawer: low, acts: { drawer: (s) => (s.pull = 1) }, tick(dt) { low.position.z += ((this.pull ? -3.05 : -3.5) - low.position.z) * Math.min(1, dt * 2); } };
  },
  study(env) {
    const root = room(7.4, 3.5, 5, (w, h) => paper(w, h, '#5c2a30', '#6e343a', 'dots'), boards(7.4, 5, '#6a4228'));
    const fire = group(...[0, 1, 2, 3].map((i) => still(ball(0.11, glow(i % 2 ? '#ffb44c' : '#ff7a34', 2.8), -0.22 + i * 0.15, 0.32, 0.05, 0.9, 1.5, 0.6))));
    root.add(put(group(box(1.9, 1.35, 0.5, paint('#8a8078', 0.9), 0, 0.67, 0), box(1.05, 0.85, 0.52, paint('#1a1412'), 0, 0.45, 0.02), box(2.2, 0.12, 0.66, wood('#5c3b22'), 0, 1.4, 0.04), box(1.4, 2.0, 0.4, paint('#8a8078', 0.9), 0, 2.45, -0.03), fire, cyl(0.06, 0.06, 0.8, wood('#5c3b22'), 0, 0.12, 0.12, 0, 0, 1.571), lamp('#ff8a3c', 14, 6, 0, 0.6, 0.8), ...[-0.7, -0.35, 0.4, 0.75].map((x) => box(0.16, 0.34, 0.06, '#b8332e', x, 1.2, 0.36)), ...[-0.8, 0.8].map((x) => group(cyl(0.03, 0.03, 0.2, '#f4ead2', x, 1.56, 0.05), still(ball(0.03, glow('#ffd070', 3), x, 1.7, 0.05, 0.7, 1.4, 0.7))))), 0, 0, -3.0),
      put(tree(2.7), 2.8, 0, -2.4), put(gift(0.5, 0.35, 0.4), 2.3, 0, -1.6, 0.4), put(gift(0.35, 0.45, 0.35, '#3f7f58'), 3.1, 0, -1.5, -0.3), pane(-2.75, 1.85, -3.38, 1, 1.4, 1), box(7.4, 0.24, 0.24, wood('#4a2e1c'), 0, 2.95, -0.7), box(0.9, 0.5, 0.75, '#7a2f36', 1.2, 0.28, -0.75), box(0.9, 1.0, 0.2, '#7a2f36', 1.2, 0.8, -1.05), box(3.6, 0.03, 1.7, '#a8443a', 0, 0.012, -0.2), box(3.2, 0.034, 1.35, '#d8b878', 0, 0.013, -0.2));
    return { root, wide: [0, 1.35, 6.2], light: LIGHT.warm, bg: '#2a1418', tick: (dt, t) => fire.children.forEach((f, i) => (f.scale.y = 0.165 * (1 + Math.sin(Math.floor(t * 12) * 2.1 + i * 2) * 0.3))) };
  },
  pole(env) {
    const o = outdoor(env, 'night', { aurora: 1 }), night = !has(env, 'snow'), root = group(o.sky, snowground());
    const barn = put(group(box(3.4, 1.9, 2.2, '#8a3a30', 0, 0.95, 0), put(gable(3.7, 1.15, 2.7), 0, 1.88, 0), box(1.1, 1.4, 0.08, wood('#5c3b22'), 0, 0.7, 1.12), ...[-1.1, 1.1].map((x) => box(0.5, 0.5, 0.06, glow('#ffc670', 1.6), x, 1.15, 1.12)), sign('WORKSHOP', 1.3, 0.26, { bg: '#f0e2c0', fg: '#7a2320' }).translateY(1.65).translateZ(1.13), lamp('#ffb860', 7, 6, 0, 1.4, 1.9)), -2.6, 0, -4.4, 0.25);
    const stripe = group(...Array.from({ length: 9 }, (_, i) => cyl(0.07, 0.07, 0.2, i % 2 ? '#f6f0e4' : '#c23b35', 0, 0.1 + i * 0.2, 0)), ball(0.13, metal('#e8b93c', 0.25), 0, 1.92, 0));
    root.add(barn, put(stripe, 0.2, 0, -2.4), put(group(box(1.1, 1.3, 0.9, '#3f6f8a', 0, 0.65, 0), box(1.3, 0.16, 1.1, '#eef2f8', 0, 1.36, 0, 0, 0, 0.06), box(0.5, 0.4, 0.05, glow('#ffc670', 1.6), 0, 0.85, 0.46), sign('POST', 0.6, 0.18, { bg: '#f0e2c0', fg: '#2a4a6a' }).translateY(1.18).translateZ(0.47)), 3.1, 0, -3.3, -0.3), pine(4.6, -4.8, 3), pine(-5.3, -3.6, 2.6), pine(1.6, -6, 2.6), pine(-0.4, -6.6, 3), fairy([[-1.2, 2.0, -3.1], [0.2, 1.9, -2.4], [1.7, 1.7, -2.9], [2.6, 1.5, -2.9]], 18));
    return { root, wide: [0.2, 1.4, 7.4], ...o, light: night ? LIGHT.night : LIGHT.snow, snow: 1 };
  },
  sky(env) {
    const o = skyset(has(env, 'dawn') ? 'dawn' : 'night', { moon: 1 }), root = group(o.sky, skyline(-15, 4, 1, { w: 42, h: 7, y: -5.4 }), skyline(-10, 9, 1, { w: 34, h: 6, y: -5.6 }));
    const clouds = group();
    for (let i = 0; i < 13; i++) { const z = -2.5 - (i % 5) * 1.6, s = 0.5 + (i % 4) * 0.22; clouds.add(put(group(ball(0.8, '#8c98c0', 0, 0, 0, 1.5, 0.6, 0.7), ball(0.62, '#9aa6cc', 0.85, -0.06, 0.1, 1.3, 0.6, 0.7), ball(0.55, '#9aa6cc', -0.85, -0.1, 0.1, 1.3, 0.55, 0.7)), 0, -1.3 - (i % 3) * 0.35 + (i % 5) * 0.12, z, 0, s)); clouds.children[i].userData.x = i * 1.55; }
    still(clouds);
    root.add(clouds, lamp('#ffd9a0', 6, 6, 0, 1.6, 2.4));
    const sleigh = (s) => s.cast && 'SLEIGH' in s.cast;
    return { root, wide: [0.3, 1.05, 7.4], ...o, light: { ...LIGHT.night, key: ['#c8d4ff', 2.1, [-3, 6, 6]] }, snow: 0.9, wind: 1, seated: 1, seat: 0.4, air: 1, kevin: 1,
      x(a, who) { return who === 'KEVIN' && sleigh(this) ? a.x + 1.2 : a.x; },
      lift(a, who) { const bob = 0; return who === 'KEVIN' ? 0.15 + bob : who === 'SLEIGH' ? 0 : sleigh(this) ? 0.42 : 0.92; },
      z(a, who) { return who === 'SLEIGH' ? 0 : who === 'KEVIN' ? 0 : 0; },
      tick: (dt, t) => { clouds.children.forEach((c, i) => (c.position.x = 10 - ((c.userData.x + t * (2.6 - (i % 5) * 0.4)) % 20.1))); root.children[1].position.x = Math.sin(t * 0.05) * 3; } };
  },
  roof(env) {
    const o = outdoor(env, 'night', { moon: 1 }), night = time(env, 'night') !== 'dawn', root = group(o.sky, skyline(-14, 3, night, { w: 40, h: 8, y: -1.6 }), skyline(-9.5, 8, night, { w: 30, h: 5.5, y: -2.2 }));
    const chimney = put(group(box(0.8, 1.25, 0.7, '#94503c', 0, 0.62, 0), box(0.94, 0.14, 0.84, '#7a4030', 0, 1.3, 0), box(0.5, 0.05, 0.4, paint('#14100f'), 0, 1.37, 0), ball(0.4, '#f1f4fa', 0, 1.36, 0.1, 1.15, 0.22, 0.9)), -0.6, 0, -2.0);
    const tank = put(group(cyl(0.62, 0.66, 1.2, wood('#8a5a34'), 0, 2.0, 0), cone(0.76, 0.5, wood('#6a4228'), 0, 2.85, 0), ball(0.62, '#f1f4fa', 0, 2.75, 0, 1, 0.3, 1), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => cyl(0.035, 0.035, 1.5, metal('#4a4a50'), x * 0.45, 0.72, z * 0.4)))), 3.4, 0, -3.6);
    root.add(box(13, 0.3, 6.4, '#5a5660', 0, -0.15, -1.6), box(13, 0.1, 6.2, '#e9eef6', 0, 0.0, -1.62), box(13, 0.45, 0.24, '#94503c', 0, 0.2, -4.7), box(13, 0.08, 0.34, '#f1f4fa', 0, 0.45, -4.7), chimney, tank, fairy([[-4, 1.5, -3], [-2, 1.15, -2.2], [-0.9, 1.5, -1.8], [1.2, 1.1, -2.4], [3, 2.2, -3.2]], 22), ...Array.from({ length: 8 }, (_, i) => ball(0.045, metal('#e8b93c', 0.25), -3.4 + i * 0.95, 0.75 - Math.abs(i - 3.5) * -0.03, -2.6, 1, 1.2, 1)), tube([[-4, 0.95, -2.6], [0, 0.8, -2.6], [4, 0.95, -2.6]], 0.008, paint('#e8dcc0')), box(1.0, 1.9, 0.7, '#7a6a62', -3.6, 0.95, -2.7), box(0.62, 1.4, 0.05, paint('#5a7a68'), -3.6, 0.72, -2.33), still(ball(0.06, glow('#ffd9a0', 2.4), -3.6, 1.65, -2.3)), lamp('#ffb870', 8, 6, -3.2, 1.7, -1.5));
    if (!night) root.add(lamp('#ffb080', 9, 9, 3, 2, 1));
    return { root, wide: [0, 1.35, 7.2], ...o, snow: 0.9, seat: 0.1, seated: 1, kevin: -1, lift(a, who) { return a.pose === 'fly' && who !== 'SLEIGH' ? (this.cast?.SLEIGH?.up || 0) + 0.42 : 0; }, z(a, who) { return who === 'SLEIGH' ? -0.95 : who === 'KEVIN' ? -0.7 : a.pose === 'fly' ? -0.95 : 0; } };
  },
  kitchen(env) {
    const blue = has(env, 'blue'), night = has(env, 'night', 'fire'), root = room(7, 3.1, 4.6, (w, h) => (blue ? paper(w, h, '#cfe0dc', '#bcd4d0', 'dots') : paper(w, h, '#d8c088', '#c9ae72', 'stripe')), boards(7, 4.6, blue ? '#b08a5c' : '#8a6038'));
    const d = door(2.75, -2.92, blue ? '#4a7aa0' : '#7a3b2c'), st = stoveOf(-2.9, -2.4);
    root.add(d, st, cyl(0.17, 0.16, 0.2, metal('#b5613c'), -2.95, 1.06, -2.35), pane(-1.25, 1.75, -2.96, 1.1, 1.15, night), box(1.9, 0.06, 0.62, wood('#a87a48'), -1.2, 0.92, -2.6), box(1.8, 0.85, 0.56, paint(blue ? '#e8efe9' : '#5f8a78', 0.7), -1.2, 0.45, -2.6), ...[-1.9, -1.55].map((x, i) => cyl(0.06, 0.06, 0.18, paint(i ? '#c8423a' : '#e6cf9a'), x, 1.04, -2.6)), table(0.75, -1.25, 1.6, 0.8), cyl(0.12, 0.08, 0.08, paint('#e8dcc4'), 0.5, 0.81, -1.2), cyl(0.12, 0.08, 0.08, paint('#e8dcc4'), 1.05, 0.81, -1.3), pendant(0.7, 2.15, -0.9, '#ffd49a', night ? 9 : 4), box(0.9, 0.7, 0.03, wood('#a87a48'), 0.95, 1.9, -2.95));
    if (blue) root.add(wreath(2.75, 1.6, -2.84, 1.1), put(tree(1.9), 1.5, 0, -2.45), box(0.7, 0.5, 0.034, '#8fb6d8', 0.95, 1.9, -2.94));
    else root.add(box(0.66, 0.46, 0.034, '#e6d6b0', 0.95, 1.9, -2.94), box(0.2, 0.26, 0.036, '#c8604a', 0.8, 1.9, -2.94), box(0.2, 0.26, 0.036, '#4a78a8', 1.1, 1.9, -2.94));
    const L = night ? { ...LIGHT.warm, hemi: ['#c8a888', '#4a3428', 0.8] } : has(env, 'dawn') ? { ...LIGHT.dawn, key: ['#ffd0a0', 2.2, [4, 5, 6]] } : LIGHT.day;
    return { root, wide: [0.05, 1.3, 6.0], light: L, bg: '#3a2a20', door: d, stove: st, tick(dt, t) { st.fire.scale.y = 0.12 * (1 + Math.sin(Math.floor(t * 12) * 1.9) * 0.3) * (this.burning ? 2.4 : 1); } };
  },
  hall() {
    const root = room(6.4, 3.1, 4.2, (w, h) => paper(w, h, '#8fa8a0', '#829a92', 'stripe'), boards(6.4, 4.2, '#7a5236')), d = door(-0.3, -2.5, '#e8dcc4');
    root.add(d, sign('BATHROOM', 0.6, 0.13, { fg: '#6a5a48' }).translateX(-0.3).translateY(1.85).translateZ(-2.42), box(1.3, 0.02, 3, '#a8443a', -0.2, 0.01, -0.9), pendant(0.6, 2.2, -1), put(group(...[0, 1, 2, 3, 4, 5].map((i) => box(1.1, 0.18, 0.3, wood('#7a4c2a'), 0, 0.09 + i * 0.18, -i * 0.3))), 2.5, 0, -0.9), put(tree(0.9), -2.4, 0, -1.8), box(0.5, 0.62, 0.03, wood('#a87a48'), 1.2, 1.75, -2.56), box(0.4, 0.5, 0.035, '#e6cfae', 1.2, 1.75, -2.555));
    return { root, wide: [0.3, 1.25, 5.8], light: LIGHT.warm, bg: '#2a3430', door: d, seat: 0.08, seated: 1 };
  },
  bedroom() {
    const root = room(6, 3, 4.2, (w, h) => paper(w, h, '#a8b8d8', '#98aacc', 'dots'), boards(6, 4.2, '#b08a5c'));
    root.add(put(group(box(1.9, 0.32, 1.0, wood('#e8dcc4'), 0, 0.2, 0), box(1.8, 0.16, 0.95, '#f3efe6', 0, 0.42, 0), box(1.15, 0.1, 1.0, '#c8708a', -0.35, 0.53, 0), box(0.09, 1.0, 1.0, wood('#e8dcc4'), 0.95, 0.5, 0), box(0.4, 0.13, 0.6, '#ffffff', 0.7, 0.55, 0)), 1.35, 0, -0.75), pane(-0.9, 1.75, -2.55, 1.2, 1.2, 1), put(tree(1.3), -2.3, 0, -1.9), box(0.2, 0.42, 0.06, '#b8332e', 0.6, 1.35, -2.5), bear(2.4, 0.0, -1.8, '#c9925a', 1.3), box(2.2, 0.02, 1.3, '#d8b878', -0.7, 0.01, 0), star(0.1, -0.2, 2.5, -2.5), star(0.07, 0.6, 2.3, -2.5), lamp('#ffc890', 5, 5, 2.2, 1.6, 0.2));
    return { root, wide: [0, 1.2, 5.6], light: LIGHT.night, bg: '#1c2440', seated: 1, seat: 0.5, z: (a, who) => (who === 'INGRID' ? -0.35 : 0) };
  },
  street(env) {
    const k = time(env), o = outdoor(env, 'day', { moon: k === 'night' }), night = k === 'night', root = group(o.sky, skyline(-13, 14, night, { w: 38, h: 7.5, y: -0.4 }), snowground(26, 14));
    root.add(box(26, 0.1, 1.5, paint('#5a5c66', 0.95), 0, -0.035, -1.2));
    const cols = ['#94503c', '#a8674a', '#7a4a44', '#b0805a', '#8a5a4a'];
    for (let i = 0; i < 6; i++) {
      const h = 3.6 + ((i * 37) % 5) * 0.24, x = -6.3 + i * 2.5, b = put(group(box(2.4, h, 0.9, cols[i % 5], 0, h / 2, 0), box(2.5, 0.16, 1.04, '#5c3a30', 0, h, 0), box(2.5, 0.07, 1.08, '#f1f4fa', 0, h + 0.1, 0)), x, 0, -3.3);
      for (const [wx, wy] of [[-0.65, 2.85], [0.0, 2.85], [0.65, 2.85], ...(i === 3 ? [] : [[-0.6, 1.4], [0.7, 1.4]])]) b.add(box(0.42, 0.66, 0.04, night && (i * 7 + wx * 10 + wy) % 3 > 0.9 ? glow('#ffc670', 1.5) : paint('#3a4658', 0.25), wx, wy, 0.46), box(0.52, 0.07, 0.14, '#e8dcc4', wx, wy - 0.36, 0.48), box(0.5, 0.05, 0.13, '#f1f4fa', wx, wy - 0.31, 0.48));
      if (i !== 3) b.add(box(0.62, 1.25, 0.06, paint(['#2f5a48', '#7a2f36', '#2f4a6a'][i % 3], 0.5), 0.05, 0.9, 0.46), box(0.9, 0.14, 0.5, '#8a8088', 0.05, 0.07, 0.65), box(0.9, 0.14, 0.3, '#8a8088', 0.05, 0.21, 0.55));
      root.add(b);
    }
    const d = door(1.2, -2.82, '#7a3b2c', 0.85, 1.95);
    root.add(d, box(1.1, 0.12, 0.5, '#8a8088', 1.2, 0.0, -2.6), box(0.34, 0.26, 0.04, paint('#2f4a6a', 0.4), 1.2, 2.24, -2.8), sign('41', 0.28, 0.2, { fg: '#f6e8c4' }).translateX(1.2).translateY(2.24).translateZ(-2.77), wreath(1.2, 1.5, -2.76, 0.8), still(ball(0.06, glow('#ffd9a0', 2.6), 0.55, 2.0, -2.7)), lamp('#ffc080', night ? 9 : 2, 5, 0.9, 1.9, -2.0), post(-2.9, -2.2), post(4.2, -2.2), fairy([[-6, 2.9, -2.6], [-3, 2.6, -2.4], [0, 2.95, -2.6], [3.2, 2.6, -2.4], [6, 2.9, -2.6]], 34));
    if (!night) root.children.forEach((c) => c.traverse((x) => x.isPointLight && (x.intensity *= 0.3)));
    return { root, wide: [0, 1.35, 7.2], ...o, light: LIGHT[k], snow: k === 'day' ? 0.3 : 1, door: d, kevin: -1, seated: 1, seat: 0.45,
      lift(a, who) { return a.pose === 'fly' ? 0.42 : 0; }, z(a, who) { return a.pose === 'fly' ? -1.0 : ['CAB', 'VAN', 'TRUCK'].includes(who) ? -1.1 : 0; } };
  },
  store(env) {
    const night = has(env, 'night'), root = room(10, 4.4, 6, (w, h) => paper(w, h, '#8a2f36', '#7a282f', 'stripe'), group(box(10, 0.06, 6, paint('#e8dcc8', 0.3), 0, -0.03, 0), ...Array.from({ length: 12 }, (_, i) => box(0.7, 0.062, 0.7, paint('#a8443a', 0.3), -4.4 + (i % 6) * 1.6 + (i > 5 ? 0.8 : 0), -0.029, i > 5 ? 0.9 : -0.6))));
    const r = rnd(12);
    for (const [x, ry] of [[-3.2, 0], [3.2, 0]]) for (let j = 0; j < 4; j++) { const s = group(box(2.7, 0.06, 0.42, wood('#c9a060'), 0, 0.5 + j * 0.72, 0)); for (let i = 0; i < 6; i++) { const q = r(); s.add(x < 0 ? bear(-1.1 + i * 0.44, 0.53 + j * 0.72, 0.02, ['#a8713c', '#8a5a34', '#c9925a', '#d8d0c0', '#6a4a3a'][Math.floor(q * 5)], 1.05) : q < 0.3 ? put(horse(), -1.1 + i * 0.44, 0.53 + j * 0.72, 0, 0.3, 0.38) : q < 0.6 ? put(gift(0.3, 0.3, 0.25, ['#3f7f58', '#4a78a8', '#e0a838'][i % 3]), -1.1 + i * 0.44, 0.53 + j * 0.72, 0) : ball(0.14, ['#c8322c', '#4a78a8', '#e0a838', '#8a5aa0'][i % 4], -1.1 + i * 0.44, 0.67 + j * 0.72, 0)); } root.add(put(s, x, 0, -3.9, ry)); }
    const track = group(ring(1.25, 0.022, metal('#8a8f98'), 0, 0.02, 0, 1.571), ring(1.13, 0.022, metal('#8a8f98'), 0, 0.02, 0, 1.571)), train = group(...[0, 1, 2, 3].map((i) => group(box(0.26, 0.15, 0.13, paint(['#c8322c', '#3f7f58', '#4a78a8', '#e0a838'][i], 0.4), 0, 0.12, 0), i ? null : cyl(0.03, 0.04, 0.1, paint('#1c1a1c'), 0.07, 0.24, 0))));
    root.add(put(tree(4.1, 1, 4), 0, 0, -3.1), put(track, 0, 0, -2.6), put(train, 0, 0, -2.6), put(gift(0.6, 0.45, 0.5), -1.3, 0, -2.5, 0.4), put(gift(0.45, 0.6, 0.45, '#3f7f58'), 1.4, 0, -2.4, -0.3), put(gift(0.4, 0.3, 0.4, '#4a78a8', '#f0e6d2'), 1.9, 0, -1.9, 0.5), sign('KROLL’S TOYS', 3.4, 0.55, { fg: '#f0cf80' }).translateY(3.95).translateZ(-4.33), fairy([[-4.9, 3.7, -4], [-2.5, 3.3, -3.8], [0, 3.8, -4], [2.5, 3.3, -3.8], [4.9, 3.7, -4]], 40), lamp('#ffcf90', night ? 9 : 14, 9, 0, 3.4, -0.4), lamp('#ff9a70', 5, 5, -2.8, 1.2, -1.6));
    return { root, wide: [0, 1.45, 7.6], light: night ? { ...LIGHT.warm, hemi: ['#8a7aa0', '#4a3038', 0.7], key: ['#cdbcf0', 1.2, [-3, 6, 5]] } : LIGHT.warm, bg: '#3a1418', seat: 0.08, seated: 1, tick(dt, t) { this.go = (this.go || 0) + dt * (this.running ? 1.1 : 0.25); train.children.forEach((c, i) => { const a = -this.go + i * 0.25; c.position.set(Math.cos(a) * 1.19, 0, Math.sin(a) * 1.19); c.rotation.y = -a - 1.571; }); } };
  },
  crate() {
    const root = group(), w = wood('#a9763f');
    for (let i = 0; i < 6; i++) root.add(box(2.6, 0.29, 0.07, w, 0, 0.16 + i * 0.325, -0.85), box(0.07, 0.29, 2.0, w, -1.3, 0.16 + i * 0.325, 0.1), box(0.07, 0.29, 2.0, w, 1.3, 0.16 + i * 0.325, 0.1));
    root.add(box(2.7, 0.08, 2.1, w, 0, -0.04, 0.1), box(0.14, 2.0, 0.06, w, -1.0, 1, -0.78, 0, 0, 0.0), box(0.14, 2.0, 0.06, w, 1.0, 1, -0.78), sign('↓ THIS WAY UP', 1.1, 0.26, { fg: '#8a2320' }).translateY(1.55).translateZ(-0.805), still(plane(4, 3, new T.MeshBasicMaterial({ color: '#ffdf9c' }), 0, 1, -1.1)), ...Array.from({ length: 26 }, (_, i) => box(0.3, 0.014, 0.03, '#e6cf9a', Math.sin(i * 7) * 1.1, 0.03 + (i % 4) * 0.02, 0.2 + Math.cos(i * 5) * 0.6, 0, i, 0.1)));
    root.children.at(-27).rotation.z = Math.PI;
    return { root, wide: [0, 0.92, 4.4], light: { ...LIGHT.dark, hemi: ['#8a7058', '#4a3420', 1.0], key: ['#ffd9a0', 1.8, [2, 5, 5]] }, bg: '#120c08', seat: 0.06, seated: 1 };
  },
  tower() {
    const o = skyset('day'), root = group(o.sky, skyline(-11, 6, 0, { w: 32, h: 7, y: -3.2 }), box(9, 0.08, 5.5, paint('#efeae2', 0.35), 0, -0.04, -1), box(3.4, 0.05, 2.2, '#f6f1e8', 0.4, 0.02, -0.4));
    for (let i = 0; i <= 5; i++) root.add(box(0.1, 4, 0.12, metal('#c9b27a'), -4.4 + i * 1.76, 2, -3.4));
    root.add(box(9, 0.12, 0.12, metal('#c9b27a'), 0, 0.5, -3.4), box(9, 0.5, 0.3, paint('#efeae2'), 0, 3.95, -3.4), still(plane(9, 4, glass('#cfe0f0', 0.12), 0, 2, -3.42)), put(group(box(2.0, 0.07, 0.8, paint('#2c2430', 0.2), 0, 0.76, 0), box(0.08, 0.74, 0.7, metal('#c9b27a'), -0.85, 0.37, 0), box(0.08, 0.74, 0.7, metal('#c9b27a'), 0.85, 0.37, 0), box(0.3, 0.02, 0.4, paint('#f3e6c8'), -0.3, 0.8, 0), box(0.2, 0.12, 0.12, paint('#a32438', 0.3), 0.6, 0.86, 0)), 1.6, 0, -1.3), put(group(cyl(0.2, 0.26, 0.9, paint('#efeae2', 0.3), 0, 0.45, 0), put(horse(), 0, 0.92, 0, 0.4, 0.6)), -3.1, 0, -1.9), put(tree(2.4, 1, 9), 3.7, 0, -2.4));
    const birds = group(...Array.from({ length: 6 }, (_, i) => put(copter(), -3 + i * 1.1, 2.0 + (i % 3) * 0.5, -7 - (i % 2), 0, 0.42)));
    birds.visible = false;
    root.add(birds);
    return { root, wide: [0.1, 1.35, 6.6], ...o, light: LIGHT.day, acts: { copter: (s) => (birds.visible = true) }, tick: (dt, t) => birds.children.forEach((b, i) => { b.position.y += Math.sin(t * 2 + i) * 0.002; b.children[0].rotation.y = t * 22; }) };
  },
  copter(env) { return ride(['snow'], { w: 4.2, panes: 3, shell: '#5b3a78', seat: '#3a2a4a', air: 1, lamp: '#ffe8c8' }); },
  cab(env) { return ride(has(env, 'day') ? ['day'] : ['night'], { w: 3.4, panes: 2, shell: '#eeb522', seat: '#4a2f26', wheel: 0.6, more: () => group(tube([[0, 2.3, 0.3], [0.02, 2.1, 0.3]], 0.006, paint('#222')), cone(0.09, 0.22, '#2c6648', 0.02, 2.0, 0.3)) }); },
  van(env) { return ride(env, { w: 3.6, panes: 2, shell: '#c9c2b0', seat: '#6a5a48', country: has(env, 'snow'), wheel: 0.62 }); },
  vault(env) {
    const m = metal('#8d97a3', 0.4), root = room(6.4, 3.2, 4.6, (w, h) => { const p = plane(w, h, metal('#78828f', 0.45), 0, h / 2, 0); return p; }, box(6.4, 0.06, 4.6, metal('#5c646e', 0.5), 0, -0.03, 0));
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) root.add(ball(0.035, m, -2.9 + i * 0.72, 0.4 + j * 0.8, -2.98, 1, 1, 0.5));
    const leaf = group(cyl(1.05, 1.05, 0.22, metal('#a4adb8', 0.3), 0, 0, 0, 1.571, 0, 0, 40), ring(0.92, 0.05, m, 0, 0, 0.12), ...Array.from({ length: 10 }, (_, i) => cyl(0.05, 0.05, 0.1, metal('#d0a23c'), Math.cos(i * 0.628) * 0.78, Math.sin(i * 0.628) * 0.78, 0.13, 1.571)), ring(0.3, 0.03, metal('#d0a23c'), 0, 0, 0.26), ...[0, 1, 2].map((i) => cyl(0.02, 0.02, 0.6, metal('#d0a23c'), 0, 0, 0.26, 0, 0, i * 1.047)));
    leaf.children.forEach((c) => (c.position.x += 1.05));
    const hinge = put(group(leaf), 0.45, 1.3, -2.86);
    const shelf = put(group(...[0.55, 1.2, 1.85].map((y) => box(1.7, 0.05, 0.4, m, 0, y, 0)), ...Array.from({ length: 11 }, (_, i) => i % 3 ? put(gift(0.24, 0.22, 0.22, ['#c8322c', '#3f7f58', '#4a78a8'][i % 3]), -0.65 + (i % 4) * 0.42, [0.58, 1.23, 1.88][i % 3], 0) : bear(-0.65 + (i % 4) * 0.42, [0.58, 1.23, 1.88][Math.floor(i / 3) % 3], 0)), sign('TOY DRIVE', 1.2, 0.24, { bg: '#f3e6c8', fg: '#a8302a' }).translateY(2.2).translateZ(0.1)), -1.95, 0, -2.6);
    root.add(cyl(1.16, 1.16, 0.1, metal('#4a525c', 0.4), 1.5, 1.3, -2.97, 1.571, 0, 0, 40), still(cyl(1.0, 1.0, 0.04, glow('#ffd9a0', 0.9), 1.5, 1.3, -2.93, 1.571, 0, 0, 40)), hinge, shelf, box(0.5, 0.12, 0.2, glow('#dff0ff', 1.6), 0, 3.05, -0.6), lamp('#dfeaff', has(env, 'dim') ? 4 : 9, 8, 0, 2.7, 0), box(0.55, 0.45, 0.5, wood('#a9763f'), 2.5, 0.23, -0.9), put(gift(0.45, 0.4, 0.4), -2.6, 0, -0.9, 0.4));
    return { root, wide: [0, 1.15, 6.0], light: has(env, 'dim') ? { ...LIGHT.warm, hemi: ['#a0a4b0', '#4a4440', 0.8] } : LIGHT.cold, bg: '#1c2026', seat: 0.08, seated: 1, open: 0, acts: { vaultopen: (s) => (s.want = -1.5), vaultshut: (s) => ((hinge.rotation.y = -1.2), (s.want = 0)) }, tick(dt, t) { hinge.rotation.y += ((this.want || 0) - hinge.rotation.y) * Math.min(1, dt * 1.6); } };
  },
  cell(env) {
    const white = has(env, 'white'), root = room(8, 3.1, 4.6, (w, h) => paper(w, h, white ? '#e6eef0' : '#8fa090', white ? '#d4e0e4' : '#7f9080', 'tile'), box(8, 0.06, 4.6, paint(white ? '#d8dee0' : '#6a6a62', 0.5), 0, -0.03, 0));
    let gate;
    if (white) root.add(box(2.5, 0.3, 1.0, metal('#c4ccd4'), 0, 0.35, -0.05), box(2.45, 0.16, 0.98, '#ffffff', 0, 0.56, -0.05), box(0.06, 1.2, 1.0, metal('#c4ccd4'), 1.25, 0.6, -0.05), box(0.5, 0.14, 0.7, '#f0f4f6', 0.9, 0.7, -0.05), pane(-1.6, 1.85, -2.96, 1.2, 1.1, 0), put(tree(0.8), 2.6, 0, -1.8), cyl(0.02, 0.02, 1.9, metal(), 1.7, 0.95, -0.7), box(0.2, 0.3, 0.06, glass('#cfe8ff', 0.5), 1.7, 1.75, -0.7), lamp('#fff4e0', 6, 7, 0, 2.6, 1));
    else {
      gate = group(...Array.from({ length: 9 }, (_, i) => cyl(0.025, 0.025, 2.5, metal('#5a6068', 0.4), i * 0.17, 1.25, 0)), box(1.5, 0.06, 0.06, metal('#5a6068'), 0.68, 0.7, 0), box(1.5, 0.06, 0.06, metal('#5a6068'), 0.68, 1.9, 0), box(0.12, 0.2, 0.1, metal('#c39a42'), 0.1, 1.15, 0.03));
      root.add(put(gate, 2.35, 0, 0.45), ...Array.from({ length: 10 }, (_, i) => cyl(0.025, 0.025, 2.5, metal('#5a6068', 0.4), 2.3, 1.25, 0.4 - i * 0.24)), box(0.9, 0.08, 0.5, wood('#7a4c2a'), 3.4, 0.44, -0.6), put(table(1.4, -1.5, 1.5, 0.7), 1.2, 0, -1.6), box(0.4, 0.28, 0.3, paint('#c9c2b0'), 1.0, 0.92, -1.6), pendant(0.8, 2.2, -0.9, '#ffe0b0', 7), sign('108TH PRECINCT', 1.9, 0.3, { bg: '#2c3f68', fg: '#e6cf9a' }).translateX(-0.8).translateY(2.35).translateZ(-2.96), put(tree(0.9), -2.9, 0, -2), box(0.8, 0.6, 0.03, wood('#a87a48'), 0.9, 1.75, -2.96), ...[0, 1, 2, 3].map((i) => box(0.14, 0.18, 0.01, paint('#f3e6c8'), 0.62 + i * 0.19, 1.75 + (i % 2) * 0.1, -2.93)));
    }
    return { root, wide: white ? [0, 1.25, 5.6] : [0.4, 1.3, 6.8], light: white ? LIGHT.day : has(env, 'night') ? LIGHT.warm : LIGHT.cold, bg: '#3a443c', seat: 0.46, seated: !white && !has(env, 'night'), lift: (a) => (white && a.pose === 'lie' ? 0.62 : 0), acts: { celldoor: (s) => (s.want = -1.7) }, tick(dt) { if (gate) gate.rotation.y += ((this.want || 0) - gate.rotation.y) * Math.min(1, dt * 1.8); } };
  },
  square(env) {
    const dark = has(env, 'dark'), o = skyset(dark ? 'dark' : 'night'), root = group(o.sky, skyline(-16, 31, !dark, { w: 40, h: 11, y: 0, low: 200, high: 280 }), snowground(26, 16, '#8a90a4')), screens = [], r = rnd(17);
    const ads = ['JINGLE COLA', 'HATS!', 'THE SHOW', 'KROLL’S', 'PIE', 'SHOES', 'NEW YORK', 'GLOVES'], cols = ['#c8322c', '#2f7f9a', '#d8902c', '#5b3a78', '#3f7f58', '#b8407a', '#3a5ab0', '#a8602c'];
    for (let i = 0; i < 8; i++) { const w = 1.5 + r() * 0.8, h = 1.1 + r() * 1.2, x = -6.2 + i * 1.77, y = 2.3 + (i % 3) * 1.15, z = -8.4 + Math.abs(i - 3.5) * 0.5, s = group(box(w + 0.14, h + 0.14, 0.2, paint('#1a1c26'), 0, 0, -0.12), still(plane(w, h, new T.MeshBasicMaterial({ map: canvas(256, 256, (g) => { g.fillStyle = dark ? '#0a0c14' : cols[i]; g.fillRect(0, 0, 256, 256); if (!dark) { g.fillStyle = '#fff4d8'; let p = 90; do g.font = `${(p -= 2)}px ${DISPLAY}`; while (g.measureText(ads[i]).width > 226); g.textAlign = 'center'; g.fillText(ads[i], 128, 128 + p * 0.36); } }) }), 0, 0, 0))); put(s, x, y, z, -x * 0.05); screens.push(s.children[1]); root.add(s); }
    const pages = screens.map((_, i) => canvas(256, 256, (g) => { g.fillStyle = '#f3e6c8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#3a2a22'; g.font = `24px ${HAND}`; ['Told him it was fine.', 'Read her diary.', 'Kept the change.', 'Never rang back.', 'Said it was the dog.', 'Ate the last one.', 'Took the credit.', 'Knew. Said nothing.', 'Broke it. Hid it.'].forEach((l, k, a) => g.fillText(a[(k + i * 2) % 9], 14, 32 + k * 26)); }));
    if (!dark) root.add(lamp('#ff9a80', 12, 12, -4, 3, -3), lamp('#80c0ff', 12, 12, 4, 3, -3), lamp('#ffd9a0', 6, 7, 0, 2.6, 2));
    return { root, wide: [0, 1.75, 8.6], ...o, light: dark ? LIGHT.dark : { ...LIGHT.night, hemi: ['#8a80b0', '#5a4a58', 1.2] }, snow: 0.8, acts: { screens: () => screens.forEach((s, i) => ((s.material.map = pages[i]), (s.material.needsUpdate = true))) }, tick(dt, t) { if (!dark) screens.forEach((s, i) => s.material.color.setScalar(1.15 + Math.sin(t * 2 + i * 2) * 0.12)); } };
  },
  parlor(env) {
    const red = has(env, 'red'), root = room(7, 3.2, 4.6, (w, h) => paper(w, h, red ? '#5a1c22' : '#6a4a34', red ? '#4c161c' : '#5c3e2a', 'stripe'), boards(7, 4.6, '#5c3b22'));
    root.add(put(group(box(1.7, 0.07, 0.62, wood('#5c2f1c'), 0, 0.72, 0), box(1.6, 0.68, 0.5, wood('#4a2414'), 0, 0.35, 0)), 0, 0, 0.62), put(group(box(0.95, 1.5, 0.18, red ? '#8a2a30' : '#7a4c2a', 0, 1.0, 0), box(0.14, 0.5, 0.6, red ? '#8a2a30' : '#7a4c2a', -0.5, 0.6, 0.3), box(0.14, 0.5, 0.6, red ? '#8a2a30' : '#7a4c2a', 0.5, 0.6, 0.3)), 0, 0, -0.42), pendant(0, 2.3, 0.2, '#ffc070', 8), pane(-2.4, 1.8, -2.96, 1, 1.2, 1), shelfOf(1.8, 1.4, -2.75, null).translateX(2.2), shelfOf(1.8, 2.0, -2.75, null).translateX(2.2), ...Array.from({ length: 8 }, (_, i) => put(group(pill(0.06, 0.24, '#d09a4c', 0, 0, 0, 0, 0, 1.571)), 1.6 + (i % 4) * 0.4, i > 3 ? 2.1 : 1.5, -2.72)), sign('BAKERY', 1.3, 0.3, { fg: '#e6cf9a' }).translateX(0.4).translateY(2.5).translateZ(-2.95), wreath(0.4, 1.7, -2.93));
    root.add(cyl(0.05, 0.08, 0.05, metal('#c9a040'), 0.6, 0.78, 0.6), still(ball(0.08, glow('#ffc070', 1.8), 0.6, 0.95, 0.6)));
    return { root, wide: [0, 1.35, 6.2], light: red ? { hemi: ['#a86a5a', '#3a1c1c', 0.7], key: ['#ffc08a', 1.7, [2, 7, 4]], rim: ['#a04a5a', 1, [-5, 4, -3]] } : LIGHT.warm, bg: '#1c100c', seat: 0.5, seated: 1 };
  },
  diner(env) {
    if (has(env, 'out')) {
      const o = skyset('night', { moon: 1 }), root = group(o.sky, snowground(), pine(-4.5, -4, 3), pine(4.8, -5, 3.4), pine(3.2, -5.5, 2.6), put(group(box(4.6, 1.8, 1.8, metal('#a8b0ba', 0.4), 0, 0.9, 0), box(4.8, 0.2, 2, paint('#c8322c'), 0, 1.9, 0), ...[-1.6, -0.55, 0.5, 1.55].map((x) => box(0.86, 0.7, 0.05, glow('#ffd48a', 1.5), x, 1.1, 0.92)), sign('DINER', 1.8, 0.6, { fg: '#ff8a7a' }).translateY(2.45).translateZ(0.5), lamp('#ffb870', 10, 7, 0, 1.4, 1.8)), -0.8, 0, -3.6));
      return { root, wide: [0, 1.35, 6.8], ...o, light: LIGHT.night, snow: 1 };
    }
    const root = room(7.4, 3.1, 4.2, (w, h) => paper(w, h, '#a8d0c8', '#94c0b8', 'tile'), group(...Array.from({ length: 60 }, (_, i) => box(0.74, 0.06, 0.7, paint((i + Math.floor(i / 10)) % 2 ? '#e8e2d4' : '#3a3a42', 0.35), -3.33 + (i % 10) * 0.74, -0.03, -1.75 + Math.floor(i / 10) * 0.7))));
    const red = paint('#b8302a', 0.35);
    root.add(pane(-0.1, 1.75, -2.55, 2.6, 1.2, 1), box(0.7, 0.05, 0.7, paint('#efe8da', 0.3), 0.05, 0.76, 0), cyl(0.04, 0.04, 0.74, metal(), 0.05, 0.37, 0), cyl(0.035, 0.035, 0.1, paint('#c8322c'), 0.12, 0.83, -0.2), cyl(0.035, 0.035, 0.1, paint('#e0a838'), 0.0, 0.83, -0.22), box(0.62, 0.16, 0.7, red, -0.78, 0.42, -0.1), box(0.16, 1.1, 0.7, red, -1.18, 0.65, -0.1), box(0.62, 0.16, 0.7, red, 0.9, 0.42, -0.1), box(0.16, 1.1, 0.7, red, 1.3, 0.65, -0.1), box(2.0, 0.95, 0.5, paint('#c9d0d4', 0.4), 2.7, 0.48, -1.6), box(2.1, 0.06, 0.6, red, 2.7, 0.98, -1.6), ...[2.2, 2.7, 3.2].map((x) => group(cyl(0.1, 0.1, 0.012, metal(), x, 1.02, -1.6), cyl(0.12, 0.13, 0.07, '#d09a4c', x, 1.07, -1.6))), pendant(0.05, 2.1, -0.4, '#ffe0a8', 7), pendant(2.6, 2.2, -1, '#ffe0a8', 4), fairy([[-3.6, 2.9, -2.4], [-1.2, 2.65, -2.4], [1.2, 2.9, -2.4], [3.6, 2.65, -2.4]], 24));
    return { root, wide: [0.3, 1.25, 5.6], light: LIGHT.warm, bg: '#24343a', seat: 0.48, seated: 1 };
  },
  pier(env) {
    const o = skyset('night', { moon: 1 }), root = group(o.sky, skyline(-13, 41, 1, { w: 40, h: 8, y: -0.8 }), box(40, 0.05, 14, paint('#1c2a48', 0.15), 0, -0.5, -8));
    root.add(boards(9, 3.4, '#6a5038'), ...[-3.6, -1.2, 1.4, 3.8].map((x) => cyl(0.13, 0.13, 1.3, wood('#4a3626'), x, 0.1, -1.75)), ...[-3.6, -1.2, 1.4, 3.8].map((x) => ball(0.15, '#f1f4fa', x, 0.76, -1.75, 1, 0.5, 1)), put(group(box(6, 1.5, 1.6, paint('#8a3a30', 0.6), 0, 0.4, 0), box(6.1, 0.3, 1.65, paint('#e8dcc4', 0.6), 0, 1.2, 0), box(1.3, 1.5, 1.2, paint('#e8dcc4', 0.6), 1.6, 2.0, 0), cyl(0.24, 0.24, 0.9, paint('#c8322c'), 1.6, 3.1, 0), ...[1.2, 1.6, 2.0].map((x) => box(0.25, 0.25, 0.05, glow('#ffd48a', 1.7), x, 2.3, 0.62))), -2.4, -0.4, -4.6, 0.1), post(2.6, -1.3, 2.3), ...[0, 1, 2].map((i) => box(0.6, 0.5, 0.55, wood('#a9763f'), 3.4 - i * 0.35, 0.25 + (i === 2 ? 0.52 : 0), 0.4 - i * 0.3, 0, 0.2)));
    return { root, wide: [0, 1.35, 7.0], ...o, light: LIGHT.night, snow: 0.6, tick: (dt, t) => (root.children.at(-5).position.y = -0.4 + Math.sin(t * 0.9) * 0.05) };
  },
  ice(env) {
    const o = skyset('day'), root = group(o.sky, snowground(40, 24, '#eef4fc'));
    root.add(put(group(...Array.from({ length: 7 }, (_, i) => cyl(0.05, 0.05, 0.25, i % 2 ? '#f6f0e4' : '#3a6ab0', 0, 0.12 + i * 0.25, 0)), ball(0.13, metal('#d6dae0', 0.1), 0, 1.85, 0), sign('SOUTH POLE', 0.95, 0.24, { bg: '#f3e6c8', fg: '#3a4a6a' }).translateY(1.35).translateZ(0.07)), -2.6, 0, -1.7), ...Array.from({ length: 6 }, (_, i) => put(mesh(new T.ConeGeometry(1.4, 1.6 + (i % 3) * 0.7, 5), '#c4dcf0', 0, 0.5, 0), -7 + i * 2.9, 0, -9.5 - (i % 2) * 2)));
    return { root, wide: [0.3, 1.35, 7.4], ...o, light: { ...LIGHT.snow, key: ['#fff4dc', 2.6, [5, 4, 6]] }, snow: 0.35 };
  },
  tent() {
    const c = felt('#e08a3c', 0.6), root = group(box(6, 0.05, 4, '#c8d8e8', 0, -0.03, 0), box(3, 0.05, 1.8, '#4a78a8', 0, 0.02, 0)), wall = new T.Shape();
    wall.moveTo(-2.7, 0).lineTo(2.7, 0).lineTo(0, 2.9).closePath();
    root.add(mesh(new T.ShapeGeometry(wall), c, 0, 0, -1.5), box(0.05, 4.0, 3.2, c, -1.42, 1.42, 0, 0, 0, -0.75), box(0.05, 4.0, 3.2, c, 1.42, 1.42, 0, 0, 0, 0.75), put(group(box(0.13, 0.2, 0.13, glow('#ffd070', 2.6), 0, 0, 0), ring(0.06, 0.008, metal(), 0, 0.14, 0)), 0, 2.0, -0.3), lamp('#ffc070', 12, 7, 0, 1.8, 0.3), pill(0.2, 1.1, '#7a4f80', 1.4, 0.18, -0.7, 0, 0, 1.571), pill(0.2, 1.1, '#3f7f58', -1.4, 0.18, -0.7, 0, 0, 1.571));
    return { root, wide: [0, 0.98, 5.4], light: { hemi: ['#ffcf9a', '#8a5a3a', 1.1], key: ['#ffe6c0', 1.7, [2, 5, 6]], rim: ['#ffffff', 0.6, [-4, 4, -3]] }, bg: '#cfe0ee', seat: 0.12, seated: 1 };
  },
  field(env) {
    const k = time(env, 'night'), o = skyset(k, { moon: 1 }), root = group(o.sky, snowground(34, 20)), r = rnd(23);
    for (let i = 0; i < 70; i++) root.add(cyl(0.014, 0.02, 0.28 + r() * 0.3, '#c9a860', -9 + (i % 14) * 1.35 + r() * 0.2, 0.15, -2.3 - Math.floor(i / 14) * 1.3, (r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.6, 6));
    root.add(put(group(box(2.6, 1.7, 1.6, '#8a3a30', 0, 0.85, 0), put(gable(2.9, 1.0, 2.0), 0, 1.68, 0), box(0.7, 1.0, 0.05, '#f0e6d2', 0, 0.5, 0.82), box(0.4, 0.4, 0.05, glow('#ffc670', 1.8), 0, 1.4, 0.82), lamp('#ffb860', 5, 5, 0, 1.4, 1.4)), -5, 0, -8, 0.3), ...Array.from({ length: 26 }, (_, i) => put(gift(0.18 + r() * 0.25, 0.15 + r() * 0.2, 0.2 + r() * 0.16, ['#b8332e', '#3f7f58', '#e0a838', '#4a78a8', '#8a5aa0'][i % 5], ['#f0d9a0', '#f6f0e4'][i % 2]), -7 + r() * 14, -0.03, -1.5 - r() * 5, r() * 3)));
    const beams = group(...Array.from({ length: 16 }, (_, i) => still(put(group(ball(0.07, glow('#fff0c0', 3), -0.14, 0, 0), ball(0.07, glow('#fff0c0', 3), 0.14, 0, 0)), -9 + i * 1.2, 0.5 + (i % 3) * 0.18, -9 - (i % 4) * 1.4))));
    beams.visible = false;
    root.add(beams);
    return { root, wide: [0.3, 1.35, 7.4], ...o, light: LIGHT[k], snow: 0.8, kevin: -1, seat: 0.1, seated: 1, acts: { trucks: () => (beams.visible = true) }, tick: (dt, t) => beams.visible && beams.children.forEach((b, i) => (b.position.x += Math.sin(i * 7) * dt * 0.6)) };
  },
  border() {
    const o = skyset('snow'), root = group(o.sky, snowground(), pine(-5, -4, 3.2), pine(-3.4, -5.5, 2.8), pine(4.8, -4.6, 3.4), pine(2.6, -6, 3), pine(0.2, -6.5, 2.6)), bar = group(...Array.from({ length: 9 }, (_, i) => box(0.36, 0.13, 0.08, paint(i % 2 ? '#f6f0e4' : '#c8322c'), 0.2 + i * 0.36, 0, 0)));
    root.add(put(group(box(1.3, 1.7, 1.1, paint('#d8d2c4'), 0, 0.85, 0), box(1.5, 0.12, 1.3, '#f1f4fa', 0, 1.78, 0), box(0.8, 0.6, 0.05, glow('#ffd48a', 1.3), 0, 1.15, 0.57)), 2.9, 0, -2.0), put(bar, 1.0, 0.95, -0.45), cyl(0.07, 0.07, 1.1, metal('#4a4a50'), 1.0, 0.5, -0.45), put(group(cyl(0.04, 0.04, 2.6, metal(), -1.2, 1.3, 0), cyl(0.04, 0.04, 2.6, metal(), 1.2, 1.3, 0), sign('WELCOME TO THE\nUNITED STATES', 2.7, 0.75, { bg: '#2f5a48', fg: '#f3ecd8' }).translateY(2.35).translateZ(0.05)), -0.6, 0, -3.0));
    return { root, wide: [0.3, 1.35, 7.2], ...o, light: LIGHT.snow, snow: 0.9, kevin: -1, seat: 0.45, seated: 1, lift: (a) => (a.pose === 'fly' ? 0.42 : 0), z: (a, who) => (a.pose === 'fly' ? -1 : who === 'VAN' ? -1.1 : 0), acts: { away: (s) => (s.want = 1.2) }, tick(dt) { bar.rotation.z += ((this.want || 0) - bar.rotation.z) * dt * 2; } };
  },
  workshop(env) {
    const cold = has(env, 'cold'), root = room(8.6, 3.6, 5, (w, h) => paper(w, h, cold ? '#aab4ba' : '#8a6038', cold ? '#9aa6ae' : '#7c5430', cold ? 'tile' : 'stripe'), cold ? box(8.6, 0.06, 5, paint('#8a949c', 0.5), 0, -0.03, 0) : boards(8.6, 5, '#8a5a34'));
    root.add(table(-2.6, -1.9, 1.9, 0.7), table(2.6, -1.9, 1.9, 0.7), ...Array.from({ length: 6 }, (_, i) => put(horse(), -3.3 + (i % 3) * 0.7 + (i > 2 ? 5.2 : 0), 0.77, -1.9, 0.5, 0.42)));
    const belt = group(box(8.4, 0.12, 0.6, paint('#33383e'), 0, 0.72, -2.9), ...Array.from({ length: 12 }, (_, i) => put(cold ? group(box(0.42, 0.32, 0.4, wood('#c9a070'), 0, 0.16, 0), box(0.14, 0.09, 0.41, paint('#f6f3ec'), 0, 0.18, 0)) : gift(0.36, 0.3, 0.34, ['#b8332e', '#3f7f58', '#e0a838'][i % 3]), -4 + i * 0.7, 0.79, -2.9)));
    root.add(belt);
    if (cold) root.add(...[-2.4, 0, 2.4].map((x) => box(1.5, 0.05, 0.16, glow('#e6f4ff', 2), x, 3.1, -0.8)), lamp('#e0f0ff', 9, 9, 0, 2.8, 0.2), sign('EVERY SECOND COUNTS', 3.2, 0.34, { fg: '#5b3a78' }).translateY(2.6).translateZ(-3.35), put(clockface(), 2.9, 2.5, -3.35));
    else root.add(pendant(-1.6, 2.4, -0.9), pendant(1.6, 2.4, -0.9), fairy([[-4.2, 3.2, -3.2], [-2, 2.9, -3.1], [0, 3.2, -3.2], [2, 2.9, -3.1], [4.2, 3.2, -3.2]], 34), pane(0, 2.0, -3.36, 1.4, 1.1, 1), ...Array.from({ length: 7 }, (_, i) => group(cyl(0.015, 0.015, 0.32, wood(), -3.6 + i * 0.28, 2.1, -3.33), box(0.12, 0.08, 0.05, metal('#7a828c'), -3.6 + i * 0.28, 2.27, -3.33))), put(clockface(), 2.9, 2.3, -3.35));
    return { root, wide: [0, 1.2, 6.6], light: cold ? LIGHT.cold : LIGHT.warm, bg: cold ? '#58626a' : '#3a2618', acts: { belt: (s) => (s.stop = 1) }, tick(dt) { if (!this.stop) belt.children.slice(1).forEach((b) => (b.position.x += dt * (cold ? 0.8 : 0.25), b.position.x > 4.2 && (b.position.x -= 8.4))); } };
  },
};
export const clockface = () => group(cyl(0.3, 0.3, 0.05, paint('#f6f0e4'), 0, 0, 0, 1.571), ring(0.3, 0.03, metal('#c9a040'), 0, 0, 0.02), box(0.025, 0.2, 0.02, paint('#2a1d18'), 0, 0.09, 0.04), box(0.02, 0.26, 0.02, paint('#2a1d18'), -0.03, 0.1, 0.045, 0, 0, 0.2));
export function copter() { const c = paint('#5b3a78', 0.4); return group(group(box(2.6, 0.03, 0.12, metal(), 0, 0.72, 0), box(0.12, 0.03, 2.6, metal(), 0, 0.72, 0)), ball(0.5, c, 0, 0.2, 0, 1.3, 0.85, 0.8), ball(0.36, glass('#bfe0ff', 0.7), 0.42, 0.24, 0, 1, 0.8, 0.9), box(1.3, 0.13, 0.1, c, -1.1, 0.35, 0), box(0.1, 0.44, 0.06, c, -1.7, 0.5, 0), cyl(0.03, 0.03, 0.3, metal(), 0, 0.62, 0), ...[-0.3, 0.3].map((z) => box(1.2, 0.04, 0.05, metal(), 0, -0.4, z))); }
