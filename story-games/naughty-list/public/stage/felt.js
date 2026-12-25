// The workshop: felt, wood, tin and paper, and the simple shapes everything on the stage is sewn and carved from.
import * as T from '../vendor/three.js';
export { T };
export const DISPLAY = '"Titan One", system-ui', HAND = '"Patrick Hand", cursive', TEXT = 'Cabin, system-ui';
export const rnd = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

export function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const tile = (t, x = 1, y = x) => ((t.wrapS = t.wrapT = T.RepeatWrapping), t.repeat.set(x, y), t);
// Wool: thousands of short, curled hairs, light on dark. Wood: long uneven lines.
const wool = (color) => {
  const r = rnd(7), t = canvas(512, 512, (g) => {
    g.fillStyle = color ? '#dcdcdc' : '#808080';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      const x = r() * 512, y = r() * 512, a = r() * 6.3, l = 4 + r() * 13, v = Math.floor(r() * 255);
      g.strokeStyle = `rgba(${v},${v},${v},${color ? 0.16 : 0.3})`;
      g.lineWidth = 0.6 + r() * 1.3;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.9) * l * 1.5, y + Math.sin(a + 0.9) * l * 1.5);
      g.stroke();
    }
  });
  return tile(t, 2);
};
const grain = () => {
  const r = rnd(11);
  return tile(canvas(256, 512, (g) => {
    g.fillStyle = '#d0d0d0';
    g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 160; i++) {
      const x = r() * 256, v = Math.floor(90 + r() * 165);
      g.strokeStyle = `rgba(${v},${v},${v},.35)`;
      g.lineWidth = 0.5 + r() * 2.5;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + r() * 14 - 7, 170, x + r() * 14 - 7, 340, x + r() * 8 - 4, 512);
      g.stroke();
    }
  }));
};
let W, B, G;
const tex = () => (W ||= wool(1), B ||= wool(0), G ||= grain());
const kept = new Map();
const keep = (k, make) => (kept.has(k) || kept.set(k, make()), kept.get(k));
// The fuzz at the edge of a woollen thing: light caught in the loose hairs.
const fuzzy = (m, amount) => {
  m.onBeforeCompile = (s) => {
    s.uniforms.fuzz = { value: amount };
    s.fragmentShader = 'uniform float fuzz;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float rim=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),2.6);outgoingLight+=(diffuseColor.rgb*.75+.05)*rim*fuzz*(.25+dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.8)));\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'fuzz';
  return m;
};
export const felt = (color, fuzz = 1) => keep(`f${color}${fuzz}`, () => (tex(), fuzzy(new T.MeshStandardMaterial({ color, map: W, bumpMap: B, bumpScale: 1.6, roughness: 1 }), fuzz)));
export const wood = (color = '#8a5a34') => keep('w' + color, () => (tex(), new T.MeshStandardMaterial({ color, map: G, bumpMap: G, bumpScale: 0.8, roughness: 0.72 })));
export const paint = (color, rough = 0.5) => keep(`p${color}${rough}`, () => new T.MeshStandardMaterial({ color, roughness: rough }));
export const metal = (color = '#b9bec6', rough = 0.35) => keep(`m${color}${rough}`, () => new T.MeshStandardMaterial({ color, metalness: 0.75, roughness: rough, emissive: color, emissiveIntensity: 0.06 }));
export const glow = (color, k = 2) => keep(`g${color}${k}`, () => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k) }));
export const glass = (color = '#cfe8ff', o = 0.28) => keep(`l${color}${o}`, () => new T.MeshStandardMaterial({ color, transparent: true, opacity: o, roughness: 0.08, metalness: 0.1, depthWrite: false }));
export const print = (t, o = {}) => new T.MeshStandardMaterial({ map: t, roughness: 0.9, side: T.DoubleSide, ...o });

// ---------- shapes ----------
const mat = (m) => (typeof m === 'string' ? felt(m) : m);
export const mesh = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const o = new T.Mesh(g, mat(m));
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  o.castShadow = o.receiveShadow = true;
  return o;
};
const geo = new Map();
const shape = (k, make) => (geo.has(k) || geo.set(k, make()), geo.get(k));
export const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => {
  const o = mesh(shape('ball', () => new T.SphereGeometry(1, 28, 20)), m, x, y, z);
  o.scale.set(r * sx, r * sy, r * sz);
  return o;
};
export const cyl = (a, b, h, m, x, y, z, rx, ry, rz, n = 24) => mesh(shape(`cyl${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n)), m, x, y, z, rx, ry, rz);
export const cone = (r, h, m, x, y, z, rx, ry, rz) => cyl(0.004, r, h, m, x, y, z, rx, ry, rz);
export const pill = (r, l, m, x, y, z, rx, ry, rz) => mesh(shape(`pill${r},${l}`, () => new T.CapsuleGeometry(r, l, 6, 14)), m, x, y, z, rx, ry, rz);
export const ring = (r, t, m, x, y, z, rx, ry, rz, arc = Math.PI * 2) => mesh(shape(`ring${r},${t},${arc}`, () => new T.TorusGeometry(r, t, 10, 36, arc)), m, x, y, z, rx, ry, rz);
export const lathe = (pts, m, x, y, z) => mesh(new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), 28), m, x, y, z);
// a box with soft corners, its cloth laid at the same scale whatever its size
export const box = (w, h, d, m, x, y, z, rx, ry, rz) =>
  mesh(shape(`box${w},${h},${d}`, () => {
    const e = Math.min(0.03, w / 6, h / 6, d / 6), s = new T.Shape(), a = w / 2 - e, b = h / 2 - e;
    s.moveTo(-a, -b).lineTo(a, -b).lineTo(a, b).lineTo(-a, b).closePath();
    const g = new T.ExtrudeGeometry(s, { depth: d - e * 2, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 2 });
    g.translate(0, 0, -(d - e * 2) / 2);
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
      if (nx > 0.7) u.setXY(i, p.getZ(i), p.getY(i));
      else if (ny > 0.7) u.setXY(i, p.getX(i), p.getZ(i));
      else u.setXY(i, p.getX(i), p.getY(i));
    }
    return g;
  }), m, x, y, z, rx, ry, rz);
export const tube = (pts, r, m, n = 24) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), n, r, 8), m);
export const plane = (w, h, m, x, y, z, rx, ry, rz) => mesh(shape(`pl${w},${h}`, () => new T.PlaneGeometry(w, h)), m, x, y, z, rx, ry, rz);
export const group = (...kids) => {
  const g = new T.Group();
  kids.flat().forEach((k) => k && g.add(k));
  return g;
};
export const put = (o, x = 0, y = 0, z = 0, ry = 0, s = 1) => (o.position.set(x, y, z), (o.rotation.y = ry), o.scale.multiplyScalar(s), o);

// Words on a board. { bg, fg, font, px, w, h }
export const sign = (text, w, h, o = {}) => {
  const k = 512 / Math.max(w, h), W2 = Math.round(w * k * 2), H2 = Math.round(h * k * 2);
  return plane(w, h, print(canvas(W2, H2, (g) => {
    if (o.bg) ((g.fillStyle = o.bg), g.fillRect(0, 0, W2, H2));
    const lines = String(text).split('\n');
    let px = Math.min((H2 / lines.length) * 0.78, 400);
    const fit = () => ((g.font = `${px}px ${o.font || DISPLAY}`), Math.max(...lines.map((l) => g.measureText(l).width)));
    while (fit() > W2 * 0.9) px *= 0.94;
    g.fillStyle = o.fg || '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, W2 / 2, H2 / 2 + (i - (lines.length - 1) / 2) * px * 1.12));
  }), { transparent: !o.bg, ...(o.glow ? { emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0 } : {}) }));
};
// Little lights on a wire, along a line of points
export const fairy = (pts, n, colors = ['#ffcf6b', '#ff6b5e', '#7fd6a0', '#79b8ff']) => {
  const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
  const g = group(mesh(new T.TubeGeometry(c, 60, 0.006, 5), paint('#20342a')));
  for (let i = 0; i < n; i++) {
    const p = c.getPointAt((i + 0.5) / n), b = ball(0.026, glow(colors[i % colors.length], 2.4), p.x, p.y - 0.03, p.z, 1, 1.35, 1);
    b.castShadow = false;
    g.add(b);
  }
  return g;
};
export const gift = (w = 0.4, h = 0.3, d = 0.35, a = '#b8332e', b = '#f0d9a0') => group(box(w, h, d, a, 0, h / 2, 0), box(w * 0.16, h + 0.012, d + 0.012, b, 0, h / 2, 0), box(w + 0.012, h + 0.012, d * 0.16, b, 0, h / 2, 0), ball(0.06, b, -0.05, h + 0.035, 0, 1.2, 0.7, 0.8), ball(0.06, b, 0.05, h + 0.035, 0, 1.2, 0.7, 0.8));
export const tree = (h = 2.4, lit = 1, seed = 3) => {
  const g = group(cyl(0.07, 0.1, 0.4, wood('#5c3b22'), 0, 0.2, 0)), r = rnd(seed), n = 5;
  for (let i = 0; i < n; i++) {
    const k = i / n, w = h * 0.36 * (1 - k * 0.82);
    g.add(cone(w, h * 0.34, i % 2 ? '#2c6648' : '#25583f', 0, 0.3 + h * (0.16 + k * 0.75), 0));
    if (lit) for (let j = 0; j < 9 - i; j++) {
      const a = (j / (9 - i)) * 6.283 + r(), y = 0.3 + h * (0.03 + k * 0.75), b = ball(0.035, j % 3 ? glow(['#ffcf6b', '#ff7a63', '#8fd0ff'][j % 3], 2) : felt('#c23b35'), Math.cos(a) * w * 0.93, y, Math.sin(a) * w * 0.93);
      b.castShadow = false;
      g.add(b);
    }
  }
  if (lit) g.add(star(0.13, 0, 0.42 + h * 1.02, 0));
  return g;
};
export const star = (r, x, y, z, m = glow('#ffd873', 2)) => {
  const s = new T.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + 1.571, q = i % 2 ? r * 0.45 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  const o = mesh(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), m, x, y, z);
  o.castShadow = false;
  return o;
};
export const lamp = (color, k, dist, x, y, z) => { const l = new T.PointLight(color, k, dist, 1.6); l.position.set(x, y, z); return l; };
