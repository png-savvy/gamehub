// The print shop: flat inks, and shade that is sprayed on as dots, the way Christmas cards were printed in the 1950s.
// Everything is drawn in centimetres with y pointing down, so "up" is negative and the floor is 0. Path strings use absolute M L Q C Z only.
export const K = { night: '#17313b', teal: '#2f7f79', pale: '#5fa79a', cream: '#f4e7c9', red: '#d8432e', must: '#e8ad33', pink: '#efb799', green: '#3f8f4a', dark: '#1b2630', rust: '#b5562a', brown: '#7a4326', navy: '#24405a', plum: '#6a3f6e', wine: '#8c2a2c', sky: '#8fc3bd', ice: '#cfe3dc', pine: '#28554f', olive: '#66713a', coral: '#d06a57', steel: '#6d8a90', tan: '#c98d4e', black: '#141d25' };
export const TITLE = "'Titan One'", HAND = "'Patrick Hand'", TEXT = 'Cabin';
export const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
export const rnd = (s = 1) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---------- shapes, as path strings ----------
export const el = (x, y, a, b = a) => { const k = 0.5523, p = a * k, q = b * k; return `M${x - a} ${y}C${x - a} ${y - q} ${x - p} ${y - b} ${x} ${y - b}C${x + p} ${y - b} ${x + a} ${y - q} ${x + a} ${y}C${x + a} ${y + q} ${x + p} ${y + b} ${x} ${y + b}C${x - p} ${y + b} ${x - a} ${y + q} ${x - a} ${y}Z`; };
export const rect = (x, y, w, h) => `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;
export const round = (x, y, w, h, r) => `M${x + r} ${y}L${x + w - r} ${y}Q${x + w} ${y} ${x + w} ${y + r}L${x + w} ${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}L${x + r} ${y + h}Q${x} ${y + h} ${x} ${y + h - r}L${x} ${y + r}Q${x} ${y} ${x + r} ${y}Z`;
export const poly = (...a) => { let s = ''; for (let i = 0; i < a.length; i += 2) s += (i ? 'L' : 'M') + a[i] + ' ' + a[i + 1]; return s + 'Z'; };
export const starpath = (x, y, r, n = 5, q = 0.45, turn = -Math.PI / 2) => poly(...Array.from({ length: n * 2 }, (_, i) => { const a = turn + (i * Math.PI) / n, d = i % 2 ? r * q : r; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }).flat());

const paths = new Map();
export function path(d) {
  let p = paths.get(d);
  if (!p) {
    if (paths.size > 6000) paths.clear();
    const n = d.match(/-?\d*\.?\d+(?:e-?\d+)?/g).map(Number);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n.length; i += 2) ((x0 = Math.min(x0, n[i])), (x1 = Math.max(x1, n[i])), (y0 = Math.min(y0, n[i + 1])), (y1 = Math.max(y1, n[i + 1])));
    paths.set(d, (p = { p: new Path2D(d), b: [x0, y0, x1, y1] }));
  }
  return p;
}

// ---------- the spray ----------
// One sheet of noise, cut at sixteen levels: each level's dots are among the next one's, so strips of them make a smooth fade.
const SIDE = 200, LEVELS = 16, dots = new Map();
let noise;
function dotted(color, level) {
  const key = color + level;
  if (!dots.has(key)) {
    if (!noise) { const r = rnd(77); noise = Float32Array.from({ length: SIDE * SIDE }, r); }
    const c = canvas(SIDE, SIDE), g = c.getContext('2d'), im = g.createImageData(SIDE, SIDE), v = parseInt(color.slice(1), 16);
    for (let i = 0; i < noise.length; i++) if (noise[i] < level / LEVELS) im.data.set([v >> 16, (v >> 8) & 255, v & 255, 255], i * 4);
    g.putImageData(im, 0, 0);
    dots.set(key, g.createPattern(c, 'repeat'));
  }
  return dots.get(key);
}

export class Ink {
  constructor(g) { this.g = g; this.dot = 1; } // dot: how many screen dots a speck of spray is wide
  at(x, y, f, o = {}) { const g = this.g; g.save(); g.translate(x, y); if (o.r) g.rotate((o.r * Math.PI) / 180); if (o.s || o.sx) g.scale((o.s || 1) * (o.sx || 1), o.s || 1); if (o.a !== undefined) g.globalAlpha *= o.a; f(this); g.restore(); return this; }
  fill(d, c) { this.g.fillStyle = c; this.g.fill(path(d).p); return this; }
  // flat ink with spray on one side: l r t b, k = how thick, reach = how far it goes
  sh(d, c, side = 'l', k = 0.6, ink = K.dark, reach = 0.95) {
    const g = this.g, { p, b } = path(d);
    if (c) { g.fillStyle = c; g.fill(p); }
    g.save(); g.clip(p); this.spray(b, side, k, ink, reach); g.restore();
    return this;
  }
  spray([x0, y0, x1, y1], side = 't', k = 0.6, ink = K.dark, reach = 1) {
    const g = this.g, t = g.getTransform(), z = this.dot / Math.hypot(t.a, t.b), m = new DOMMatrix([z, 0, 0, z, 0, 0]), n = Math.max(1, Math.round(k * LEVELS)), across = side === 'l' || side === 'r', size = (across ? x1 - x0 : y1 - y0) * reach, w = size / n;
    for (let i = 0; i < n; i++) {
      const q = dotted(ink, n - i);
      q.setTransform(m);
      g.fillStyle = q;
      if (side === 'l') g.fillRect(x0 + i * w, y0, w, y1 - y0);
      else if (side === 'r') g.fillRect(x1 - (i + 1) * w, y0, w, y1 - y0);
      else if (side === 't') g.fillRect(x0, y0 + i * w, x1 - x0, w);
      else g.fillRect(x0, y1 - (i + 1) * w, x1 - x0, w);
    }
    return this;
  }
  line(d, w = 1.4, c = K.dark, cap = 'round') { const g = this.g; g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(path(d).p); return this; }
  clip(d, f) { this.g.save(); this.g.clip(path(d).p); f(this); this.g.restore(); return this; }
  text(s, x, y, px, c = K.cream, o = {}) {
    const g = this.g, lines = String(s).split('\n');
    g.fillStyle = c; g.textAlign = o.align || 'center'; g.textBaseline = 'alphabetic';
    // letters are set large and drawn small: canvas text below a few units gets lumpy
    g.save(); g.translate(x, y); if (o.r) g.rotate((o.r * Math.PI) / 180); g.scale(px / 100, px / 100);
    g.font = `100px ${o.font || TITLE}`;
    const w = Math.max(...lines.map((l) => g.measureText(l).width)) * px / 100;
    if (o.fit && w > o.fit) g.scale(o.fit / w, o.fit / w);
    lines.forEach((l, i) => g.fillText(l, 0, i * 100 * (o.gap || 1.1)));
    g.restore();
    return this;
  }
}
