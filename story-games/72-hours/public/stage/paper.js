// Printing blocks. Everything on stage is a flat card, cut and inked like a woodcut: a few flat colours, a carved black
// outline, and shading made of gouge marks. The press itself (stage.js) turns light and shadow into ink.
// Canvas units are centimetres; the world is metres.
import * as T from '../vendor/three.js';

let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const reseed = (n) => (seed = n);

const P = (d) => (typeof d === 'string' ? new Path2D(d) : d);
export const poly = (...pts) => new Path2D('M' + pts.map((p) => p.join(' ')).join('L') + 'Z');
export const rect = (x, y, w, h, r = 0) => {
  const p = new Path2D();
  r ? p.roundRect(x, y, w, h, r) : p.rect(x, y, w, h);
  return p;
};
export const disc = (x, y, rx, ry = rx, a = 0) => {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, a, 0, 7);
  return p;
};

export const INK = '#17110f';
const alphaOf = (c) => (/rgba\(.*?,\s*([\d.]+)\)$/.exec(c) || [0, 1])[1] * 1;
const lightOf = (c) => {
  const m = /rgba\((\d+),\s*(\d+),\s*(\d+)/.exec(c);
  return m ? (+m[1] + +m[2] + +m[3]) / 765 : 1;
};
// Gouge marks: long tapered cuts that run in from one side of a shape. a, b: from and to, across a band `wide` across.
function gouge(g, x0, y0, x1, y1, wide, color, amount) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1,
    ux = (x1 - x0) / len,
    uy = (y1 - y0) / len,
    gap = Math.max(1.5, Math.min(13, Math.sqrt(len * wide) / 13));
  g.fillStyle = color;
  let q = (x0 * 7.1 + y0 * 3.3 + wide) % 97; // its own small dice, so the scenery's stay in step
  const die = () => (q = (q * 9301 + 49.297) % 233.28) / 233.28;
  // the band runs on well past the shape; the clip takes care of the rest
  for (let k = -wide * 3; k < wide * 3; k += gap) {
    const l = len * amount * (0.35 + 0.65 * Math.abs(die())),
      w = gap * (0.22 + 0.16 * Math.abs(die())),
      o = k + (Math.abs(die()) - 0.5) * gap * 0.5,
      cx = x0 - uy * o,
      cy = y0 + ux * o;
    g.beginPath();
    g.moveTo(cx + uy * w - ux * 2, cy - ux * w - uy * 2);
    g.lineTo(cx + ux * l, cy + uy * l);
    g.lineTo(cx - uy * w - ux * 2, cy + ux * w - uy * 2);
    g.fill();
  }
}
// One block: flat colour, gouge marks where it turns from the light, then the black line around it.
//   edge  weight of the outline (0: none). A piece with lift: 0 is printed inside another one and has no outline unless asked.
//   fade  [x0, y0, x1, y1, colour at the start, colour at the end]: which sides are lit and which are in shadow.
export function piece(g, path, color, o = {}) {
  path = P(path);
  g.fillStyle = color;
  g.fill(path);
  const edge = o.edge ?? (o.lift === 0 ? 0 : 1);
  if (o.fade) {
    g.save();
    g.clip(path);
    const [x0, y0, x1, y1, c0, c1] = o.fade,
      wide = Math.hypot(x1 - x0, y1 - y0) * 1.6 + 20;
    for (const [c, a, b, d, e] of [[c0, x0, y0, x1, y1], [c1, x1, y1, x0, y0]]) {
      const v = alphaOf(c);
      if (v < 0.16 || o.gouge === 0) continue;
      const dark = lightOf(c) < 0.55;
      gouge(g, a, b, d, e, wide, dark ? INK : 'rgba(255,248,222,.85)', Math.min(0.62, v * (dark ? 1.15 : 0.9)) * (o.gouge || 1));
    }
    g.restore();
  }
  if (edge) {
    g.strokeStyle = o.ink || INK;
    g.lineWidth = 0.32 + edge * 0.5;
    g.stroke(path);
  }
}

export function canvas(w, h, ppm, ax, ay) {
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(w * ppm));
  c.height = Math.max(2, Math.round(h * ppm));
  const g = c.getContext('2d');
  g.k = ppm / 100;
  g.scale(g.k, g.k);
  g.translate(ax * 100, ay * 100);
  g.lineJoin = g.lineCap = 'round';
  return { c, g };
}

export function texture(c, color = true) {
  const t = new T.CanvasTexture(c);
  if (color) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// card(width, height, pixels per metre, paint, options): a mesh whose origin is the anchor (metres from the top left).
export function card(w, h, ppm, paint, o = {}) {
  const ax = o.ax ?? w / 2,
    ay = o.ay ?? h;
  const { c, g } = canvas(w, h, ppm, ax, ay);
  paint(g);
  const map = texture(c);
  if (o.repeat) map.wrapS = T.RepeatWrapping;
  let mat;
  if (o.glow) mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide, color: new T.Color(o.glow, o.glow, o.glow), fog: o.fog ?? false, blending: o.add ? T.AdditiveBlending : T.NormalBlending });
  else {
    mat = new T.MeshStandardMaterial({ map, roughness: 1, metalness: 0, side: T.DoubleSide, alphaTest: 0.5, alphaToCoverage: true });
  }
  if (o.repeat) (map.repeat.x = o.repeat);
  const geo = new T.PlaneGeometry(w * (o.repeat || 1), h);
  geo.translate((w / 2 - ax) * (o.repeat || 1), ay - h / 2, 0);
  const m = new T.Mesh(geo, mat);
  m.castShadow = o.cast ?? !o.glow;
  m.receiveShadow = !o.glow;
  m.paper = { c, g, map };
  return m;
}

// Soft round light, for lamps, windows, steam.
const puffTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'),
    f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  f.addColorStop(0, 'rgba(255,255,255,1)');
  f.addColorStop(0.35, 'rgba(255,255,255,.42)');
  f.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = f;
  g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
})();
export function halo(size, color, power = 1) {
  const s = new T.Sprite(new T.SpriteMaterial({ map: puffTex, color: new T.Color(color).multiplyScalar(power), blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  s.scale.setScalar(size);
  return s;
}

// Drifting paper-soft steam. rate 0..1 is set by the scene.
export class Steam extends T.Group {
  constructor(n, box, o = {}) {
    super();
    this.box = box;
    this.o = Object.assign({ size: 1.1, rise: 0.5, drift: 0.2, life: 3.2, color: '#b9c6dc', alpha: 0.24 }, o);
    this.rate = 1;
    for (let i = 0; i < n; i++) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: puffTex, color: this.o.color, transparent: true, depthWrite: false, opacity: 0 }));
      s.t = (i / n) * this.o.life;
      this.add(s);
      this.spawn(s);
    }
  }
  spawn(s) {
    const [x, y, z, w, h, d] = this.box;
    s.position.set(x + (Math.random() - 0.5) * w, y + (Math.random() - 0.5) * h, z + (Math.random() - 0.5) * d);
    s.live = Math.random() < this.rate;
    s.material.rotation = Math.random() * 6;
    s.v = 0.6 + Math.random() * 0.8;
  }
  tick(dt, wind = 0) {
    for (const s of this.children) {
      s.t += dt;
      if (s.t > this.o.life) ((s.t %= this.o.life), this.spawn(s));
      const p = s.t / this.o.life;
      s.position.y += this.o.rise * s.v * dt;
      s.position.x += (this.o.drift * s.v + wind) * dt;
      s.scale.setScalar(this.o.size * (0.5 + p * 1.7));
      s.material.opacity = s.live ? this.o.alpha * Math.sin(Math.PI * Math.min(1, p)) : 0;
    }
  }
}

export class Snow extends T.Points {
  constructor(n, w, h, d, size = 0.045) {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) (a[i * 3] = (Math.random() - 0.5) * w), (a[i * 3 + 1] = Math.random() * h), (a[i * 3 + 2] = (Math.random() - 0.5) * d);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(a, 3));
    super(geo, new T.PointsMaterial({ map: puffTex, size, color: '#dfe8ff', transparent: true, opacity: 0.85, depthWrite: false, alphaTest: 0.02 }));
    this.frustumCulled = false;
    Object.assign(this, { w, h, v: Float32Array.from({ length: n }, () => 0.35 + Math.random() * 0.5) });
  }
  tick(dt, t, wind = 0) {
    const a = this.geometry.attributes.position.array;
    for (let i = 0; i < this.v.length; i++) {
      a[i * 3 + 1] -= this.v[i] * dt;
      a[i * 3] += (Math.sin(t * 0.7 + i) * 0.12 + wind * this.v[i]) * dt;
      if (a[i * 3 + 1] < 0) a[i * 3 + 1] += this.h;
      if (a[i * 3] < -this.w / 2) a[i * 3] += this.w;
      if (a[i * 3] > this.w / 2) a[i * 3] -= this.w;
    }
    this.geometry.attributes.position.needsUpdate = true;
  }
}
export { T };
