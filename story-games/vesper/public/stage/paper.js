// Cut paper. Everything on stage is a card: a canvas painted from layered shapes, cut out along its own outline, with a
// normal map puffed up from that outline so the lamps catch its edges. Canvas units are centimetres; the world is metres.
import * as T from '../vendor/three.js';

let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const reseed = (n) => (seed = n);

const grain = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d'),
    d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 70;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  for (let i = 0; i < 260; i++) {
    g.strokeStyle = Math.random() > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.14)';
    g.lineWidth = 0.7;
    const x = Math.random() * 256,
      y = Math.random() * 256,
      a = Math.random() * 6.3;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 9 * Math.cos(a), y + 9 * Math.sin(a), x + 20 * Math.cos(a + 0.5), y + 20 * Math.sin(a + 0.5));
    g.stroke();
  }
  return c;
})();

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

// One piece of paper laid on the card: drop shadow, colour, fibres, and a lit top-left edge.
export function piece(g, path, color, o = {}) {
  path = P(path);
  const k = g.k;
  g.save();
  if (o.lift !== 0) {
    const l = (o.lift ?? 1) * k;
    g.shadowColor = `rgba(8,6,20,${o.dark ?? 0.5})`;
    g.shadowBlur = 1.5 * l;
    g.shadowOffsetX = 0.35 * l;
    g.shadowOffsetY = 0.7 * l;
  }
  g.fillStyle = color;
  g.fill(path);
  g.restore();
  g.save();
  g.clip(path);
  if (o.fade) {
    const [x0, y0, x1, y1, c0, c1] = o.fade;
    const f = g.createLinearGradient(x0, y0, x1, y1);
    f.addColorStop(0, c0);
    f.addColorStop(1, c1);
    g.fillStyle = f;
    g.fill(path);
  }
  if (o.grain !== 0) {
    g.globalCompositeOperation = 'soft-light';
    g.globalAlpha = o.grain ?? 0.55;
    g.save();
    g.scale(1 / k, 1 / k);
    g.fillStyle = g.fibre;
    const t = g.getTransform().inverse();
    const a = t.transformPoint(new DOMPoint(0, 0)),
      b = t.transformPoint(new DOMPoint(g.canvas.width, g.canvas.height));
    g.fillRect(Math.min(a.x, b.x) - 9, Math.min(a.y, b.y) - 9, Math.abs(b.x - a.x) + 18, Math.abs(b.y - a.y) + 18);
    g.restore();
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
  }
  if (o.edge !== 0) {
    const e = (o.edge ?? 1) * 0.22;
    g.translate(e, e * 1.2);
    g.lineWidth = e * 2;
    g.strokeStyle = o.edgeColor || 'rgba(255,244,220,.34)';
    g.stroke(path);
  }
  g.restore();
}

export function canvas(w, h, ppm, ax, ay) {
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(w * ppm));
  c.height = Math.max(2, Math.round(h * ppm));
  const g = c.getContext('2d');
  g.k = ppm / 100;
  g.scale(g.k, g.k);
  g.translate(ax * 100, ay * 100);
  g.fibre = g.createPattern(grain, 'repeat');
  g.lineJoin = g.lineCap = 'round';
  return { c, g };
}

// Height from the blurred outline plus a little of the picture's own brightness, then slopes.
function normals(src, puff) {
  const s = Math.min(1, 384 / Math.max(src.width, src.height));
  const w = Math.max(4, Math.round(src.width * s)),
    h = Math.max(4, Math.round(src.height * s));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h),
    d = im.data;
  let a = new Float32Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = (d[i * 4 + 3] / 255) * (0.72 + (0.28 * (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2])) / 765);
  const r = Math.max(2, Math.round(Math.min(w, h) * 0.035));
  for (let pass = 0; pass < 2; pass++) {
    const b = new Float32Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0, sum = 0; x < w + r; x++) {
        if (x < w) sum += a[y * w + x];
        if (x - 2 * r - 1 >= 0) sum -= a[y * w + x - 2 * r - 1];
        if (x - r >= 0) b[y * w + x - r] = sum / (2 * r + 1);
      }
    const e = new Float32Array(w * h);
    for (let x = 0; x < w; x++)
      for (let y = 0, sum = 0; y < h + r; y++) {
        if (y < h) sum += b[y * w + x];
        if (y - 2 * r - 1 >= 0) sum -= b[(y - 2 * r - 1) * w + x];
        if (y - r >= 0) e[(y - r) * w + x] = sum / (2 * r + 1);
      }
    a = e;
  }
  const at = (x, y) => a[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const nx = (at(x - 1, y) - at(x + 1, y)) * puff * r,
        ny = (at(x, y + 1) - at(x, y - 1)) * puff * r,
        l = Math.hypot(nx, ny, 1),
        i = (y * w + x) * 4;
      d[i] = 127.5 + (127.5 * nx) / l;
      d[i + 1] = 127.5 + (127.5 * ny) / l;
      d[i + 2] = 127.5 + 127.5 / l;
      d[i + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return c;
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
  if (o.glow) mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide, color: new T.Color(o.glow, o.glow, o.glow), blending: o.add ? T.AdditiveBlending : T.NormalBlending });
  else {
    mat = new T.MeshStandardMaterial({ map, roughness: 0.92, metalness: 0, side: T.DoubleSide, alphaTest: 0.5, alphaToCoverage: true });
    if (o.puff !== 0) {
      mat.normalMap = texture(normals(c, o.puff ?? 1.1), false);
      if (o.repeat) mat.normalMap.wrapS = T.RepeatWrapping;
    }
  }
  if (o.repeat) (map.repeat.x = o.repeat), mat.normalMap && (mat.normalMap.repeat.x = o.repeat);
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
