// The places. SETS[kind](lights) gives { back, live, front, ... }: back is painted once for each camera, live twelve times a second behind the
// people, front once and laid over everybody but those in a pose that is on the floor. The floor people stand on is 0; the wall meets it at W.
//   h: how much height the wide picture shows, in metres    seat: how high a seat is    stool: people bring their own    lift(actor, who): off the floor
import { K, HAND, TEXT, el, rect, round, poly, starpath, rnd } from './ink.js';
import { CAST } from './people.js';
import { giftbox, horse, bear, copter, bigbook } from './things.js';

const W = -34, X = 900, has = (env, x) => env.includes(x);
const time = (env, or) => ['night', 'dawn', 'day', 'snow'].find((x) => has(env, x)) || or;

// ---------- walls and floors ----------
const wall = (p, c, o = {}) => p.fill(rect(-X, -620, 2 * X, 620 + W), c).spray([-X, -420, X, W], 't', o.k ?? 0.62, o.ink || K.night, 0.92);
const floor = (p, c, line = K.cream) => p.fill(rect(-X, W, 2 * X, 260), c).fill(rect(-X, W - 3, 2 * X, 4.5), line);
const diamonds = (p, a = K.red, b = K.must, y = 6) => { for (let i = -22; i < 22; i++) p.fill(poly(i * 40 - 20, y, i * 40, y - 15, i * 40 + 20, y, i * 40, y + 15), i % 2 ? a : b); };
const checks = (p, c) => { for (let j = 0; j < 7; j++) for (let i = -18; i < 18; i++) if ((i + j) % 2) p.fill(rect(i * 50, W + 1.5 + j * 26, 50, 26), c); };
const boards = (p, c = K.brown) => { for (let j = 0; j < 7; j++) { p.line(`M${-X} ${W + 14 + j * 26}L${X} ${W + 14 + j * 26}`, 1.2, c); for (let i = -7; i < 8; i++) p.line(`M${i * 120 + (j % 2) * 60} ${W + 14 + j * 26}L${i * 120 + (j % 2) * 60} ${W + 40 + j * 26}`, 1.2, c); } };
const burst = (p, x, y, r, c, n = 8, w = 0.9) => { let d = ''; for (let i = 0; i < n; i++) { const a = (i * Math.PI * 2) / n, q = i % 2 ? r * 0.6 : r; d += `M${(x + Math.cos(a) * r * 0.2).toFixed(1)} ${(y + Math.sin(a) * r * 0.2).toFixed(1)}L${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; } p.line(d, w, c); };
const paper = (p, c = K.cream, a = 0.2, kind = 'star') => p.at(0, 0, () => {
  for (let j = 0; j < 8; j++) for (let i = -10; i < 11; i++) {
    const x = i * 84 + (j % 2) * 42, y = -64 - j * 62;
    if (kind === 'star') burst(p, x, y, 8, c); else if (kind === 'dot') p.fill(el(x, y, 3.4), c); else if (kind === 'tree') p.fill(poly(x, y - 11, x + 6, y + 4, x - 6, y + 4), c); else if (kind === 'diamond') p.fill(poly(x, y - 12, x + 7, y, x, y + 12, x - 7, y), c);
  }
}, { a });
const stripes = (p, c, a = 0.35, w = 22) => p.at(0, 0, () => { for (let i = -20; i < 20; i++) p.fill(rect(i * w * 2, -620, w, 620 + W), c); }, { a });
const tiles = (p, c, a = 0.4) => p.at(0, 0, () => { for (let i = -22; i < 23; i++) p.line(`M${i * 40} -620L${i * 40} ${W}`, 1.1, c); for (let j = 0; j < 16; j++) p.line(`M${-X} ${W - j * 40}L${X} ${W - j * 40}`, 1.1, c); }, { a });

// ---------- outdoors ----------
const SKY = { night: [K.night, '#0c1c24', K.teal], dawn: ['#e59a78', '#8c4a5a', K.must], day: [K.sky, K.teal, K.cream], snow: ['#9fbdb6', '#4e7f7c', K.cream] };
const sky = (p, k, o = {}) => {
  const [c, top, low] = SKY[k];
  p.fill(rect(-X, -900, 2 * X, 1100), c).spray([-X, -520, X, -60], 't', 0.75, top, 0.9).spray([-X, -230, X, W], 'b', 0.55, low, 0.9);
  if (k === 'night') { const r = rnd(o.seed || 21); for (let i = 0; i < 70; i++) { const x = -X + r() * 2 * X, y = -480 + r() * 330; if (i % 6) p.fill(el(+x.toFixed(1), +y.toFixed(1), 0.8 + r() * 0.9), K.cream); else burst(p, x, y, 6 + r() * 5, K.cream, 8, 0.8); } }
  if (o.moon !== undefined && k === 'night') p.sh(el(o.moon, o.my || -258, 26), K.must, 'l', 0.3, K.rust);
  if (k === 'dawn' || k === 'day') p.at(o.sun ?? 190, k === 'dawn' ? -90 : -270, () => (burst(p, 0, 0, 96, K.must, 24, 2.4), p.fill(el(0, 0, 32), k === 'dawn' ? K.red : K.must)));
};
const mounds = (p, y, c, ink, seed = 1) => { const r = rnd(seed); let d = `M${-X} 200L${-X} ${y}`, x = -X; while (x < X) { const w = 130 + r() * 170; d += `Q${(x + w / 2).toFixed(0)} ${(y - 16 - r() * 30).toFixed(0)} ${(x + w).toFixed(0)} ${y}`; x += w; } p.sh(d + `L${X} 200Z`, c, 't', 0.32, ink, 0.4); };
const ground = (p, k) => { const c = k === 'night' ? '#cfe0d6' : K.cream, ink = k === 'dawn' ? '#d08a78' : K.pale; mounds(p, W - 10, k === 'night' ? '#9dbdb5' : '#e0e3cf', K.teal, 5); p.fill(rect(-X, W + 6, 2 * X, 240), c).spray([-X, W + 6, X, 150], 'b', 0.5, ink, 0.9).spray([-X, W + 6, X, W + 30], 't', 0.22, ink); };
const pine = (p, x, y, s, c = K.pine) => p.sh(poly(x, y - s * 2.7, x + s * 0.64, y, x - s * 0.64, y), c, 'l', 0.45).line(`M${x} ${y - s * 2.6}L${x} ${y + s * 0.2}M${x} ${y - s * 0.5}L${x + s * 0.34} ${y - s * 0.85}M${x} ${y - s * 0.95}L${x - s * 0.28} ${y - s * 1.28}M${x} ${y - s * 1.35}L${x + s * 0.2} ${y - s * 1.6}`, s * 0.045 + 0.4, K.cream);
const skyline = (p, y, o = {}) => {
  const r = rnd(o.seed || 9), night = o.night, cs = night ? ['#1f4650', '#28555c', '#17353f'] : ['#5f9a92', '#7bb0a5', '#4c857f'];
  for (let x = -X, i = 0; x < X; i++) {
    const w = 46 + r() * 50, h = (o.h || 190) * (0.45 + r() * 0.65), top = i % 7 === 3;
    p.sh(rect(+x.toFixed(1), y - h, w, h + 200), cs[i % 3], 'l', 0.4, K.night);
    if (top) p.fill(poly(x + w * 0.2, y - h, x + w * 0.8, y - h, x + w * 0.5, y - h - 46), cs[i % 3]).line(`M${x + w / 2} ${y - h - 40}L${x + w / 2} ${y - h - 72}`, 2, cs[i % 3]);
    let d = ''; for (let q = y - h + 12; q < y - 8; q += 17) for (let j = x + 8; j < x + w - 10; j += 14) if (r() < (night ? 0.42 : 0.6)) d += rect(+j.toFixed(1), +q.toFixed(1), 6, 8);
    if (d) p.fill(d, night ? K.must : '#cfe3dc');
    x += w + (r() < 0.4 ? 6 : 0);
  }
};
const cloud = (p, x, y, s, c = K.cream, ink = K.pale) => p.sh(`M${x - 60 * s} ${y}Q${x - 66 * s} ${y - 22 * s} ${x - 38 * s} ${y - 22 * s}Q${x - 28 * s} ${y - 46 * s} ${x} ${y - 38 * s}Q${x + 22 * s} ${y - 54 * s} ${x + 36 * s} ${y - 26 * s}Q${x + 68 * s} ${y - 26 * s} ${x + 62 * s} ${y}Z`, c, 'b', 0.5, ink);
const flakes = (p, x, y, w, h, n, seed = 4) => { const r = rnd(seed); let d = ''; for (let i = 0; i < n; i++) d += el(+(x + r() * w).toFixed(1), +(y + r() * h).toFixed(1), +(0.7 + r() * 1.2).toFixed(1)); p.fill(d, K.cream); };

// ---------- furniture ----------
const win = (p, x, y, w, h, o = {}) => {
  const l = x - w / 2, k = o.k || 'night';
  p.fill(rect(l - 5, y - 5, w + 10, h + 10), K.cream).clip(rect(l, y, w, h), () => {
    p.fill(rect(l, y, w, h), k === 'night' ? K.night : SKY[k][0]);
    if (k === 'night') p.fill(el(x + w * 0.27, y + h * 0.24, Math.min(w, h) * 0.13), K.must); else p.spray([l, y, l + w, y + h], 't', 0.4, SKY[k][1]);
    if (o.city) p.at(x, 0, () => skyline(p, y + h, { night: k === 'night', h: h * 0.9, seed: 5 }), { s: 1 });
    else { pine(p, x - w * 0.3, y + h * 0.93, h * 0.15, '#3a6d62'); pine(p, x, y + h * 0.95, h * 0.2); pine(p, x + w * 0.33, y + h * 0.93, h * 0.13, '#3a6d62'); p.fill(`M${l} ${y + h * 0.92}Q${x - w * 0.2} ${y + h * 0.85} ${x} ${y + h * 0.91}Q${x + w * 0.3} ${y + h * 0.95} ${l + w} ${y + h * 0.89}L${l + w} ${y + h}L${l} ${y + h}Z`, K.cream); }
    flakes(p, l, y, w, h, 26, 7 + Math.round(w));
  });
  if (!o.bare) p.fill(rect(x - 1.5, y, 3, h) + rect(l, y + h * 0.46, w, 3), K.cream);
  p.fill(rect(l - 10, y + h + 4, w + 20, 6), o.sill || K.must);
};
const lamp = (p, x, y, c = K.red, o = {}) => {
  // the light it throws goes on first
  p.sh(poly(x, y, x + 170, W, x - 170, W), o.light || K.pale, 't', 0.7, K.cream, 0.95);
  p.line(`M${x} -620L${x} ${y - 12}`, 1.6).sh(`M${x - 30} ${y + 4}Q${x - 26} ${y - 18} ${x} ${y - 19}Q${x + 26} ${y - 18} ${x + 30} ${y + 4}Z`, c, 'r', 0.6).fill(el(x, y + 4, 11, 4.4), K.cream);
};
const bunting = (p, y = -300, o = {}) => { const cs = o.c || [K.red, K.cream, K.must, K.green]; for (let k = -5; k < 5; k++) { const x0 = k * 150 + (o.x || 0), at = (u) => y + 26 * 4 * u * (1 - u); p.line(`M${x0} ${y}Q${x0 + 75} ${y + 52} ${x0 + 150} ${y}`, 1.5, K.night); for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, x = x0 + u * 150; p.fill(poly(x - 4, at(u), x + 4, at(u), x, at(u) + 11), cs[(i + k + 20) % cs.length]); } } };
const fairy = (p, y = -300, o = {}) => { for (let k = -5; k < 5; k++) { const x0 = k * 150 + (o.x || 0); p.line(`M${x0} ${y}Q${x0 + 75} ${y + 46} ${x0 + 150} ${y}`, 1.2, K.night); for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7; p.fill(el(x0 + u * 150, y + 92 * u * (1 - u) + 3, 3), [K.must, K.red, K.cream, K.pale][(i + k + 20) % 4]); } } };
const clock = (p, x, y, r, hh = 0, mm = 0) => { for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; p.line(`M${x + Math.cos(a) * r} ${y + Math.sin(a) * r}L${x + Math.cos(a) * r * 1.7} ${y + Math.sin(a) * r * 1.7}`, 1.2, K.cream).fill(el(+(x + Math.cos(a) * r * 1.8).toFixed(1), +(y + Math.sin(a) * r * 1.8).toFixed(1), i % 3 ? r * 0.15 : r * 0.23), i % 3 ? K.must : K.red); } const h = ((hh + mm / 60) * Math.PI) / 6 - Math.PI / 2, m = (mm * Math.PI) / 30 - Math.PI / 2; p.fill(el(x, y, r), K.cream).line(`M${x} ${y}L${x + Math.cos(h) * r * 0.5} ${y + Math.sin(h) * r * 0.5}`, 2.6).line(`M${x} ${y}L${x + Math.cos(m) * r * 0.78} ${y + Math.sin(m) * r * 0.78}`, 1.8).fill(el(x, y, 2), K.red); };
export const xtree = (p, x, y, s, o = {}) => {
  p.fill(rect(x - s * 0.05, y - s * 0.12, s * 0.1, s * 0.12), K.brown);
  for (let i = 0; i < 3; i++) p.sh(poly(x, y - s * (0.52 + i * 0.24), x + s * (0.34 - i * 0.08), y - s * (0.1 + i * 0.25), x - s * (0.34 - i * 0.08), y - s * (0.1 + i * 0.25)), o.c || K.green, 'l', 0.55);
  const r = rnd(o.seed || 3); for (let i = 0; i < 13; i++) { const u = r(), w = (1 - u) * 0.24 * s; p.fill(el(+(x + (r() - 0.5) * 2 * w).toFixed(1), +(y - s * (0.14 + u * 0.7)).toFixed(1), +(s * 0.02 + 0.5).toFixed(1)), [K.red, K.must, K.cream][i % 3]); }
  if (!o.bare) p.fill(starpath(x, y - s * 1.02, s * 0.07), K.must);
};
const table = (p, x0, x1, h = 76, c = K.cream) => p.line(`M${x0 + 22} ${-h + 8}L${x0 + 12} -2M${x1 - 22} ${-h + 8}L${x1 - 12} -2`, 4.4, K.brown).fill(poly(x0, -h, x1, -h, x1 - 6, -h + 7, x0 + 6, -h + 7), c).fill(poly(x0 + 6, -h + 7, x1 - 6, -h + 7, x1 - 8, -h + 11, x0 + 8, -h + 11), K.brown);
const cups = (p, x, y, c = K.red) => p.fill(`M${x - 11} ${y - 8}L${x + 11} ${y - 8}Q${x + 10} ${y} ${x} ${y}Q${x - 10} ${y} ${x - 11} ${y - 8}Z`, c);
const shelf = (p, x, y, w, c = K.tan) => p.fill(rect(x - w / 2, y, w, 5), c).fill(poly(x - w / 2 + 8, y + 5, x - w / 2 + 14, y + 5, x - w / 2 + 8, y + 14) + poly(x + w / 2 - 14, y + 5, x + w / 2 - 8, y + 5, x + w / 2 - 8, y + 14), K.brown);
const books = (p, x, y, n, seed = 3) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const w = 5 + r() * 5, h = 20 + r() * 14; p.fill(rect(x, y - h, w - 0.8, h), [K.red, K.must, K.cream, K.teal, K.rust, K.navy][Math.floor(r() * 6)]); x += w; } };
const board = (p, x, y, w, h, s, c = K.night, fg = K.cream, o = {}) => p.fill(rect(x - w / 2, y - h / 2, w, h), c).line(rect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6), 1, fg).text(s, x, y + h * 0.17 - (s.split('\n').length - 1) * h * 0.2, o.px || h * 0.5, fg, { fit: w - 16, ...o });
const picture = (p, x, y, w, h, c = K.must) => p.fill(rect(x - w / 2, y - h / 2, w, h), c).fill(rect(x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8), K.cream).fill(el(x, y - h * 0.08, w * 0.14) + `M${x - w * 0.26} ${y + h / 2 - 4}Q${x} ${y - h * 0.1} ${x + w * 0.26} ${y + h / 2 - 4}Z`, K.teal);
const crate = (p, x, y, w, h) => { p.sh(rect(x - w / 2, y - h, w, h), K.tan, 'l', 0.4, K.brown); p.line(`M${x - w / 2} ${y - h / 2}L${x + w / 2} ${y - h / 2}M${x - w / 2 + 6} ${y - h}L${x - w / 2 + 6} ${y}M${x + w / 2 - 6} ${y - h}L${x + w / 2 - 6} ${y}`, 1.6, K.brown); };
// A door in the wall, in feet and hands: k from shut (0) to open (1), swinging into the room as in a pop-up card
const door = (p, d, k) => {
  const { x, w = 84, h = 200, c = K.red } = d, l = x - w / 2, r = x + w / 2, y = W, t = W - h;
  p.fill(rect(l - 7, t - 7, w + 14, h + 7), K.cream);
  if (k > 0.02) { p.clip(rect(l, t, w, h), () => { p.fill(rect(l, t, w, h), d.inside || K.night); if (!d.inside) (pine(p, x + 6, y - 8, 26), p.fill(rect(l, y - 12, w, 12), K.cream), flakes(p, l, t, w, h, 40, 9)); }); const q = r - w * Math.cos(k * 1.9) * 1, z = Math.sin(Math.min(1, k) * 1.9) * 34; p.sh(poly(r, t, q, t - z * 0.5, q, y + z, r, y), c, 'l', 0.6).line(poly(r + (q - r) * 0.16, t + 12, r + (q - r) * 0.84, t + 12 - z * 0.4, r + (q - r) * 0.84, y - 12 + z * 0.8, r + (q - r) * 0.16, y - 12), 1.2, K.cream).fill(el(r + (q - r) * 0.86, y - h * 0.47 + z * 0.3, 3), K.must); }
  else p.sh(rect(l, t, w, h), c, 'r', 0.55).line(rect(l + 12, t + 14, w - 24, h * 0.38) + rect(l + 12, t + h * 0.52, w - 24, h * 0.4), 1.3, K.cream).fill(el(l + 10, y - h * 0.46, 3), K.must);
  if (d.wreath && k < 0.02) p.line(el(x, t + h * 0.28, 13), 6, K.green).fill(el(x - 12, t + h * 0.24, 2) + el(x + 9, t + h * 0.2, 2) + el(x + 10, t + h * 0.36, 2), K.red).fill(poly(x - 7, t + h * 0.35, x + 7, t + h * 0.43, x + 7, t + h * 0.35, x - 7, t + h * 0.43), K.red);
};
const fireplace = (p, x) => p.sh(rect(x - 80, W - 130, 160, 130), K.rust, 'l', 0.55).fill(rect(x - 90, W - 142, 180, 13), K.cream).at(0, 0, () => { for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) p.line(rect(x - 80 + i * 27 + (j % 2) * 13, W - 128 + j * 18, 27, 18), 0.8, K.cream); }, { a: 0.35 }).fill(`M${x - 48} ${W}L${x - 48} ${W - 70}Q${x} ${W - 104} ${x + 48} ${W - 70}L${x + 48} ${W}Z`, K.black);
const fire = (p, x, y, s, t) => { const f = (q, w, h, c) => { const b = Math.sin(t * 9 + q) * 5; p.fill(`M${x + q - w} ${y}Q${x + q - w * 1.1} ${y - h * 0.5} ${x + q + b} ${y - h * (1 + Math.sin(t * 11 + q * 3) * 0.14)}Q${x + q + w * 1.1} ${y - h * 0.4} ${x + q + w} ${y}Z`, c); }; f(-13 * s, 13 * s, 34 * s, K.red); f(12 * s, 13 * s, 40 * s, K.red); f(0, 15 * s, 48 * s, K.red); f(-5 * s, 9 * s, 27 * s, K.must); f(8 * s, 8 * s, 24 * s, K.must); f(1 * s, 5 * s, 14 * s, K.cream); };
const stocking = (p, x, y, c) => p.fill(`M${x - 6} ${y}L${x + 6} ${y}L${x + 6} ${y + 16}Q${x + 16} ${y + 18} ${x + 14} ${y + 26}L${x - 2} ${y + 26}Q${x - 6} ${y + 24} ${x - 6} ${y + 16}Z`, c).fill(rect(x - 7, y - 2, 14, 6), K.cream);
const lamppost = (p, x) => p.fill(el(x, -214, 34), '#e8ad3338').line(`M${x} -4L${x} -196`, 4.4, K.black).fill(rect(x - 7, -8, 14, 9), K.black).fill(`M${x - 11} -222L${x + 11} -222L${x + 7} -196L${x - 7} -196Z`, K.must).fill(poly(x - 14, -222, x + 14, -222, x, -236), K.black).line(el(x, -168, 9), 4, K.green).fill(poly(x - 5, -162, x + 5, -156, x + 5, -162, x - 5, -156), K.red);

// ---------- inside a car, a van, a helicopter: windows, and the world going past ----------
const ride = (kind, o) => ({
  kind, h: 2.35, cy: 1.02, seat: 0.46, moving: 1,
  back(p) { p.fill(rect(-X, -620, 2 * X, 900), o.shell).spray([-X, -300, X, -120], 't', 0.6, K.night); },
  live(p, t, s) {
    const v = s.stopped ? 0 : o.speed ?? 150, n = o.panes, w = o.w / n;
    s.road = (s.road || 0) + v / 12;
    for (let i = 0; i < n; i++) {
      const x = -o.w / 2 + i * w + 7, d = round(x, -186, w - 14, 88, 12);
      p.fill(round(x - 5, -191, w - 4, 98, 15), K.cream).clip(d, () => {
        p.fill(rect(x, -190, w, 100), SKY[o.sky][0]).spray([x, -190, x + w, -96], 't', 0.5, SKY[o.sky][1]);
        for (let q = 0; q < 9; q++) {
          const z = ((((q * 137 - s.road) % 1200) + 1200) % 1200) - 600, h = 40 + ((q * 37) % 5) * 10;
          if (z < x - 130 || z > x + w + 130) continue;
          if (o.air) cloud(p, z, -110 - (q % 3) * 24, 0.55); else if (o.country) pine(p, z, -98, 18 + (q % 3) * 6); else { p.fill(rect(z - 45, -98 - h, 90, h + 5), ['#28555c', K.rust, '#1f4650'][q % 3]); for (let a = 0; a < 4; a++) p.fill(rect(z - 36 + a * 20, -90 - h, 8, 11), o.sky === 'night' ? K.must : '#cfe3dc'); }
        }
        if (!o.air) p.fill(rect(x, -101, w, 6), K.cream);
        const r = rnd(5 + i); let f = ''; for (let q = 0; q < 16; q++) f += el(+(x + ((((r() * w - s.road * 1.7) % w) + w) % w)).toFixed(1), +(-188 + ((r() * 90 + t * 40) % 90)).toFixed(1), 1.3); p.fill(f, K.cream);
      });
    }
    p.sh(round(-o.w / 2 + 6, -112, o.w - 12, 80, 14), o.seat, 'l', 0.5).sh(round(-o.w / 2, -54, o.w, 40, 12), o.seat, 'b', 0.55).line(`M0 -110L0 -56`, 1.4, K.dark);
    o.more?.(p, t);
  },
  front(p) { p.fill(rect(-X, -8, 2 * X, 240), o.shell).fill(rect(-X, -12, 2 * X, 5), K.cream).spray([-X, -8, X, 110], 'b', 0.7, K.night); },
});
const wheelOf = (x) => (p, t) => p.at(x, -78, () => p.line(el(0, 0, 21, 24), 5, K.dark).line('M-20 0L20 0M0 0L0 22', 4, K.dark), { r: Math.sin(t * 1.5) * 9 });

const snowy = (k) => ({ night: 0.9, day: 0.3, snow: 1, dawn: 0.6 })[k];
const riders = function (a, who) { const p = this.cast?.VAN && a.pose === 'fly' && CAST[who]; return p ? 1.24 - (p.T - p.f.y) / 100 - 0.06 : 0; }; // their eyes are at the window
export const SETS = {
  office(env) {
    const night = has(env, 'night');
    return {
      seat: 0.4, stool: 1, acts: { drawer: (s) => (s.pull = 1) },
      back(p) {
        wall(p, K.rust, { ink: '#4c1f1c' }); paper(p, K.must, 0.22, 'diamond'); lamp(p, -70, -222, K.teal, { light: '#cf7a45' }); floor(p, K.night); diamonds(p, K.teal, K.must);
        win(p, 208, -250, 96, 110, { k: night ? 'night' : 'snow' }); bunting(p, -302); clock(p, 78, -214, 15, 9, 10);
        board(p, -248, -236, 132, 46, 'DEPARTMENT\nOF LISTS', K.night, K.must, { px: 17 });
        // shelves of names
        for (const y of [-182, -132]) { shelf(p, -262, y, 170); books(p, -342, y, 21, -y); }
        p.sh(rect(-330, W - 62, 120, 62), K.teal, 'l', 0.5).fill(rect(-322, W - 54, 104, 22) + rect(-322, W - 28, 104, 22), K.pale).fill(el(-270, W - 43, 3) + el(-270, W - 17, 3), K.must);
        xtree(p, 316, W + 4, 130);
        // the cabinet: everything in it is ordinary but the bottom drawer
        p.sh(rect(66, W - 128, 92, 132), K.teal, 'l', 0.55); for (const y of [-120, -86]) p.fill(rect(73, W + y, 78, 29), K.pale).fill(rect(100, W + y + 5, 24, 8), K.cream).fill(rect(104, W + y + 18, 16, 3.4), K.must); books(p, 72, W - 128, 11, 8);
      },
      live(p, t, s) { s.out = (s.out || 0) + ((s.pull ? 1 : 0) - (s.out || 0)) * 0.35; const o = s.out * 14; p.fill(rect(73, W - 50, 78, 48), K.black); if (s.out > 0.1) for (let i = 0; i < 5; i++) p.fill(rect(80 + i * 13, W - 60 + (i % 2) * 4, 12, 26), K.cream); p.sh(rect(73 - o * 0.3, W - 50 + o, 78 + o * 0.6, 46), K.red, 'l', 0.5).text('DO NOT\nOPEN', 112, W - 34 + o, 11.5, K.cream).fill(rect(102, W - 15 + o, 20, 4), K.must); },
      // the desk is much too small for him
      front(p) { table(p, -152, -36, 58, K.must); p.at(-52, -58, () => { p.fill(poly(-16, 0, 14, 0, 12, -4, -14, -4), K.cream).line('M4 -4L10 -20', 1.4, K.red); }); for (let i = 0; i < 4; i++) p.fill(rect(-146 + (i % 2) * 2, -62 - i * 4, 34, 3.4), [K.cream, K.red, K.cream, K.teal][i]); },
    };
  },
  study() {
    return {
      seat: 0.46,
      back(p) { wall(p, K.pine, { ink: '#0f2622' }); stripes(p, '#1f463f', 0.6); floor(p, '#3a1f1c'); boards(p, '#5a2f22'); p.sh(el(10, 12, 190, 26), K.red, 'b', 0.5).line(el(10, 12, 172, 21), 1.6, K.must); fireplace(p, -20); for (const [i, c] of [K.red, K.must, K.green, K.cream].entries()) stocking(p, -76 + i * 36, W - 128, c); picture(p, -20, -232, 62, 54); win(p, -210, -240, 88, 112); for (const y of [-220, -168, -116]) { shelf(p, 268, y, 150, K.brown); books(p, 198, y, 19, -y * 3); } xtree(p, -330, W + 8, 190); fairy(p, -304); p.sh('M88 -118Q90 -138 122 -138Q154 -138 156 -118L160 -34L84 -34Z', K.red, 'l', 0.55).fill(round(74, -70, 18, 44, 6) + round(152, -70, 18, 44, 6), '#8c2a2c').fill(rect(80, -28, 7, 28) + rect(156, -28, 7, 28), K.brown); },
      live(p, t) { fire(p, -20, W - 2, 1.2, t); p.fill(rect(-54, W - 8, 68, 7), K.brown); },
    };
  },
  pole(env) {
    const k = has(env, 'snow') ? 'snow' : 'night';
    return {
      h: 2.9, snow: 1, kevin: 1,
      back(p) {
        sky(p, k, { moon: -230 });
        if (k === 'night') p.at(0, 0, () => { for (const [y, c] of [[-330, K.green], [-300, K.pale]]) p.sh(`M${-X} ${y}Q-500 ${y - 90} -200 ${y - 10}Q100 ${y + 60} 380 ${y - 40}Q600 ${y - 90} ${X} ${y}L${X} ${y + 80}Q600 ${y - 10} 380 ${y + 40}Q100 ${y + 130} -200 ${y + 60}Q-500 ${y} ${-X} ${y + 80}Z`, null, 'b', 0.42, c); });
        for (const [x, s] of [[-420, 74], [-350, 56], [-52, 44], [330, 66], [402, 84], [470, 60]]) pine(p, x, W - 8, s);
        ground(p, k);
        const house = (x, w, h, c) => { p.sh(rect(x - w / 2, W - h, w, h + 6), c, 'l', 0.55).fill(poly(x - w / 2 - 14, W - h, x, W - h - w * 0.52, x + w / 2 + 14, W - h), K.cream).spray([x - w / 2 - 14, W - h - w * 0.5, x + w / 2 + 14, W - h], 'b', 0.3, K.pale); for (const q of [-0.27, 0.27]) p.fill(rect(x + q * w - 10, W - h * 0.74, 20, 24), K.must).fill(rect(x + q * w - 1, W - h * 0.74, 2, 24) + rect(x + q * w - 10, W - h * 0.74 + 11, 20, 2), K.night); p.fill(round(x - 13, W - 44, 26, 48, 10), K.red); };
        house(-190, 150, 92, K.teal); house(226, 128, 78, K.rust); p.fill(rect(-240, W - 172, 16, 46), K.rust);
        // the pole itself
        for (let i = 0; i < 8; i++) p.fill(poly(44, -30 - i * 22, 58, -36 - i * 22, 58, -25 - i * 22, 44, -19 - i * 22), K.red); p.fill(rect(44, -206, 14, 196), K.cream); for (let i = 0; i < 9; i++) p.fill(poly(44, -14 - i * 22, 58, -22 - i * 22, 58, -11 - i * 22, 44, -3 - i * 22), K.red); p.fill(el(51, -214, 13), K.must);
        board(p, 51, -152, 92, 26, 'NORTH POLE', K.night, K.cream, { px: 13 });
      },
    };
  },
  sky() {
    return {
      h: 3.05, cy: 1.25, snow: 0.9, wind: 1, seat: 0.4, kevin: 1, moving: 1,
      lift(a, who) { const s = this.cast?.SLEIGH; return who === 'KEVIN' ? 0.1 : who === 'SLEIGH' ? 0 : s ? 0.5 : 0.98; },
      back(p) { sky(p, 'night', { moon: 170, my: -230, seed: 8 }); p.at(0, 0, () => skyline(p, 190, { night: 1, h: 90, seed: 3 }), { a: 0.75 }); p.spray([-X, 40, X, 200], 'b', 0.6, K.night); },
      live(p, t) { for (let i = 0; i < 9; i++) { const z = 620 - ((i * 151 + t * (70 + (i % 3) * 45)) % 1240), y = i % 2 ? 90 + (i % 4) * 16 : -230 + (i % 3) * 60; p.at(0, 0, () => cloud(p, z, y, 0.7 + (i % 3) * 0.35, i % 2 ? K.cream : '#5f8f8c', i % 2 ? K.pale : K.teal), { a: i % 2 ? 1 : 0.6 }); } },
    };
  },
  roof(env) {
    const k = has(env, 'dawn') ? 'dawn' : 'night';
    return {
      h: 2.95, snow: 0.9, seat: 0.12, kevin: -1, lift(a) { return a.pose === 'fly' ? 0.5 : 0; },
      back(p) {
        sky(p, k, { moon: -60, my: -272 }); skyline(p, 20, { night: k === 'night', h: 230, seed: 13 });
        // the edge of the roof, and nothing beyond it
        p.sh(rect(-X, W - 4, 2 * X, 260), K.rust, 'b', 0.6); p.at(0, 0, () => { for (let j = 0; j < 7; j++) for (let i = -24; i < 24; i++) p.line(rect(i * 38 + (j % 2) * 19, 30 + j * 14, 38, 14), 1, K.cream); }, { a: 0.3 });
        p.fill(`M${-X} 34L${-X} ${W - 10}Q-500 ${W - 22} -200 ${W - 12}Q100 ${W - 24} 400 ${W - 12}Q600 ${W - 20} ${X} ${W - 10}L${X} 34Q600 46 400 32Q200 48 0 34Q-200 50 -400 34Q-600 46 ${-X} 34Z`, k === 'night' ? '#dbe6d8' : K.cream).spray([-X, -10, X, 40], 'b', 0.45, k === 'night' ? K.pale : '#d08a78');
        p.sh(rect(-300, W - 98, 66, 104), K.rust, 'l', 0.6).fill(rect(-308, W - 110, 82, 15), K.cream); p.at(0, 0, () => { for (let j = 0; j < 6; j++) p.line(`M-300 ${W - 84 + j * 15}L-234 ${W - 84 + j * 15}`, 1, K.cream); }, { a: 0.4 });
        p.line('M318 -24L318 -176M288 -160L348 -160M296 -140L340 -140', 3, K.dark).fill(rect(388, W - 88, 74, 90), K.brown).fill(poly(380, W - 88, 470, W - 88, 425, W - 132), K.dark).line('M396 -30L388 0M454 -30L462 0', 4, K.dark);
      },
      live(p, t) { for (let i = 0; i < 4; i++) { const u = (t * 0.22 + i / 4) % 1; p.at(0, 0, () => p.fill(el(-268 + Math.sin(t + i * 2) * 8 * u + u * 26, W - 118 - u * 90, 8 + u * 18), K.cream), { a: 0.5 * (1 - u) }); } },
    };
  },
  kitchen(env) {
    const k = time(env, 'night'), blaze = has(env, 'fire');
    return {
      seat: 0.44, stool: 1, door: { x: 268, w: 86, h: 200 }, table: 1,
      back(p) {
        wall(p, K.teal, { ink: k === 'dawn' ? '#7a4a4a' : K.night, k: k === 'day' ? 0.4 : 0.62 }); paper(p, K.cream, 0.22); lamp(p, 30, -206); floor(p, K.night); diamonds(p);
        win(p, -206, -238, 104, 122, { k }); clock(p, 146, -200, 14, { night: 0, dawn: 6, day: 11 }[k] ?? 0, k === 'night' ? 0 : 20); bunting(p, -286);
        // stove, sink, cupboards
        p.sh(rect(-352, W - 92, 90, 96), K.cream, 'l', 0.35, K.brown).fill(round(-340, W - 58, 66, 44, 5), K.night).fill(el(-330, W - 76, 5) + el(-312, W - 76, 5) + el(-294, W - 76, 5), K.red).fill(rect(-356, W - 97, 98, 7), K.dark).sh(rect(-330, W - 118, 38, 22), K.red, 'l', 0.5).fill(rect(-336, W - 121, 50, 5), K.must);
        p.sh(rect(-256, W - 86, 142, 90), K.must, 'l', 0.45, K.rust).fill(rect(-262, W - 92, 154, 8), K.cream).line('M-185 -112L-185 -40M-198 -88L-198 -76M-172 -88L-172 -76', 1.6, K.rust).line('M-206 -126L-206 -146Q-206 -154 -196 -152L-190 -146', 3, K.steel);
        shelf(p, 122, -146, 96); for (const [i, c] of [K.red, K.must, K.cream, K.green].entries()) p.fill(round(82 + i * 22, -166 + (i % 2) * 3, 15, 20 - (i % 2) * 3, 3), c);
        xtree(p, 368, W + 6, 150); picture(p, -84, -186, 40, 48);
      },
      live(p, t, s) { if (s.burning || blaze) { fire(p, -310, W - 96, 1.1 + (s.burning ? 0.4 : 0), t); for (let i = 0; i < 5; i++) { const u = (t * 0.3 + i / 5) % 1; p.at(0, 0, () => p.fill(el(-306 + Math.sin(i * 3 + t) * 20 + u * 40, W - 150 - u * 130, 14 + u * 26), K.dark), { a: 0.55 * (1 - u) }); } } },
      front(p) { table(p, -178, 214); cups(p, -122, -76, K.must); p.at(188, -76, () => { p.fill('M-20 -11L20 -11Q18 0 0 0Q-18 0 -20 -11Z', K.pale).fill(el(-8, -14, 6) + el(5, -15, 6.4) + el(14, -12, 4.4), K.red); }); },
    };
  },
  hall() {
    return {
      seat: 0.1, door: { x: -30, w: 82, h: 196, c: K.cream, inside: '#cfe3dc' },
      back(p) { wall(p, '#7fa58c', { ink: K.pine, k: 0.5 }); stripes(p, '#6f977f', 0.8); floor(p, '#5a3527'); boards(p, '#74462f'); p.sh(el(10, 10, 200, 24), K.red, 'b', 0.5).line(el(10, 10, 184, 19), 1.6, K.must); lamp(p, 100, -224, K.must, { light: '#a5c4a4' }); board(p, -30, -254, 74, 18, 'BATHROOM', K.night, K.cream, { px: 9.5 }); picture(p, -140, -170, 46, 56); picture(p, -200, -186, 38, 44, K.red); for (let i = 0; i < 6; i++) p.sh(rect(200 + i * 30, W - 24 * (i + 1), 400, 24), i % 2 ? K.brown : '#8a5030', 'l', 0.2); p.line('M206 -50L206 -128L420 -300', 4, K.cream); for (let i = 1; i < 7; i++) p.line(`M${206 + i * 30} ${W - 24 * i}L${206 + i * 30} ${-128 - i * 24}`, 2.4, K.cream); xtree(p, -290, W + 6, 140); },
    };
  },
  bedroom(env) {
    const night = has(env, 'night');
    return {
      seat: 0.5, bed: night,
      back(p) { wall(p, '#3d6a86', { ink: K.night, k: 0.7 }); paper(p, K.cream, 0.32); floor(p, '#5a3a34'); boards(p, '#744a3c'); p.sh(el(-60, 12, 150, 22), K.must, 'b', 0.4, K.rust); win(p, -90, -240, 104, 118); xtree(p, -256, W + 6, 150); picture(p, 30, -186, 38, 46, K.red); bunting(p, -302, { c: [K.must, K.cream, K.coral] }); shelf(p, 262, -160, 120); books(p, 208, -160, 8, 4); bear(p, 294, -160, 0.8); bear(p, -196, W + 26, 1.2);
        p.sh(round(48, -104, 12, 100, 4) + round(206, -128, 14, 126, 5), K.cream, 'l', 0.3, K.brown).sh(rect(54, -44, 158, 26), K.cream, 'b', 0.4, K.brown).sh(round(56, -62, 152, 24, 8), '#cfe3dc', 'b', 0.3, K.steel).fill(round(158, -76, 44, 20, 9), '#fff6de'); },
      front: night ? (p) => p.sh('M58 -58Q104 -84 160 -66L166 -26L58 -26Z', K.red, 'l', 0.5).line('M62 -44L164 -48', 2.6, K.must) : undefined,
    };
  },
  street(env) {
    const k = time(env, 'day'), night = k === 'night';
    return {
      h: 2.95, snow: snowy(k), seat: 0.45, kevin: -1, door: { x: 128, w: 62, h: 146, c: K.red, wreath: 1, inside: K.must }, lift: riders,
      back(p) {
        sky(p, k, { moon: -290, my: -288, sun: -290 }); skyline(p, W, { night, h: 240, seed: 17 });
        for (let i = -4; i < 5; i++) {
          const x = i * 158 + 50, c = [K.rust, '#8c3b32', '#7a4326', '#a5533a'][(i + 8) % 4], h = 268 + ((i * 37 + 200) % 4) * 12;
          p.sh(rect(x - 78, W - h, 156, h), c, 'l', 0.55).fill(rect(x - 84, W - h - 9, 168, 12), K.cream).fill(rect(x - 82, W - h + 6, 164, 6), K.brown);
          p.at(0, 0, () => { for (let q = 0; q < 26; q++) p.line(`M${x - 74 + ((q * 53) % 140)} ${W - 20 - ((q * 41) % (h - 40))}L${x - 62 + ((q * 53) % 140)} ${W - 20 - ((q * 41) % (h - 40))}`, 1.2, K.cream); }, { a: 0.4 });
          for (const wy of [-236, -160]) for (const wx of [-42, 42]) { if (i === 0 && wy > -200 && wx > 0) continue; const on = night && (i * 3 + wx + wy) % 5 !== 0; p.fill(rect(x + wx - 17, W + wy + 12, 34, 46), K.cream).fill(rect(x + wx - 13, W + wy + 16, 26, 38), on ? K.must : night ? K.night : '#5f8f8c').fill(rect(x + wx - 1, W + wy + 16, 2, 38) + rect(x + wx - 13, W + wy + 33, 26, 2), K.cream).fill(rect(x + wx - 20, W + wy + 57, 40, 4), K.cream); }
          if (i !== 0) p.fill(round(x - 20, W - 96, 40, 100, 4), [K.teal, K.must, K.green][(i + 9) % 3]).fill(el(x + 13, W - 48, 2.4), K.cream);
          else win(p, x - 34, W - 104, 52, 54, { k: night ? 'night' : 'snow', bare: 1 });
          if (i === 0) p.fill(rect(x + 44, W, 74, 5), K.steel);
        }
        ground(p, k); p.fill(rect(-X, 44, 2 * X, 200), '#33464e').spray([-X, 44, X, 140], 'b', 0.6, K.black); for (let i = -9; i < 9; i++) p.fill(rect(i * 100, 74, 46, 5), K.cream);
        fairy(p, W - 262); lamppost(p, -212); lamppost(p, 306);
        p.fill(rect(170, W - 132, 22, 20), K.night).text('41', 181, W - 117, 14, K.must);
      },
    };
  },
  store(env) {
    const night = has(env, 'night'), r = rnd(12);
    const toys = Array.from({ length: 40 }, () => r());
    return {
      h: 3.0, seat: 0.4, acts: { train: (s) => (s.running = 1) },
      back(p) {
        wall(p, '#c4453a', { ink: night ? '#2a1a3a' : '#6a1c22', k: night ? 0.95 : 0.55 }); stripes(p, '#d8654f', night ? 0.2 : 0.5, 26); floor(p, K.cream); checks(p, night ? '#a5564a' : K.red); p.spray([-X, W, X, 130], 'b', 0.4, '#6a1c22');
        for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const y = W - 34 - j * 56, x = s * 246; p.fill(rect(x - 118, y, 236, 6), K.must).fill(rect(x - 118, y - 50, 236, 50), night ? '#4a2230' : '#8c2a2c'); for (let i = 0; i < 6; i++) { const q = toys[(j * 6 + i + (s > 0 ? 17 : 0)) % 40], z = x - 98 + i * 39; if (q < 0.4) bear(p, z, y, 0.92, [K.tan, K.cream, K.rust][Math.floor(q * 7)]); else if (q < 0.62) horse(p, 0.42, z, y); else if (q < 0.85) giftbox(p, z, y, 24, 22 + q * 10, [K.teal, K.green, K.must][i % 3]); else p.sh(el(z, y - 13, 13), K.teal, 'l', 0.5).fill(rect(z - 13, y - 16, 26, 5), K.cream); } }
        p.sh(poly(0, W - 290, 96, W + 2, -96, W + 2), K.night, null).at(0, 0, () => xtree(p, 0, W + 8, 262, { seed: 4 }));
        giftbox(p, -74, W + 14, 40, 34, K.teal, K.must); giftbox(p, 80, W + 12, 34, 44, K.green); board(p, 0, -322, 250, 34, 'KROLL’S TOYS', K.night, K.must, { px: 25 }); fairy(p, -300, { x: 20 });
      },
      live(p, t, s) { s.go = (s.go || 0) + (s.running ? 0.16 : 0.03); p.line(el(0, W + 14, 128, 13), 3, K.night); for (let i = 0; i < 4; i++) { const a = s.go - i * 0.24, x = Math.cos(a) * 128, y = W + 14 + Math.sin(a) * 13; if (Math.sin(a) < -0.2) continue; p.fill(round(x - 13, y - 15, 26, 14, 3), [K.red, K.green, K.teal, K.must][i]); if (!i) p.fill(rect(x - 9, y - 25, 6, 11), K.dark); p.fill(el(x - 7, y - 1, 3) + el(x + 7, y - 1, 3), K.dark); } },
    };
  },
  crate() {
    return {
      h: 1.95, cy: 0.78, seat: 0.06, tight: 1,
      back(p) { p.fill(rect(-X, -620, 2 * X, 900), K.black); for (let i = 0; i < 7; i++) p.sh(rect(-158, -170 + i * 28, 316, 26.4), i % 2 ? K.tan : '#b97f43', 'l', 0.62, '#4a2414').spray([60, -170 + i * 28, 158, -143.6 + i * 28], 'r', 0.62, '#4a2414'); p.fill(rect(-158, -172, 18, 200) + rect(140, -172, 18, 200), '#8a5030'); p.at(0, -140, () => p.text('THIS WAY UP', 0, 8, 17, K.red).fill(poly(-86, 6, -78, 6, -78, -8, -70, -8, -82, -20, -94, -8, -86, -8) + poly(78, 6, 86, 6, 86, -8, 94, -8, 82, -20, 70, -8, 78, -8), K.red), { r: 180 }); p.fill(poly(-20, -114, 160, -114, 230, 20, 20, 20), '#f4e7c933'); p.sh('M-158 28L-158 0Q-90 -16 -20 -2Q70 -18 158 -2L158 28Z', K.must, 'b', 0.5, K.rust); const r = rnd(8); for (let i = 0; i < 40; i++) { const x = -150 + r() * 290, y = -8 + r() * 26; p.line(`M${x} ${y}L${x + 16 - r() * 30} ${y - 10 + r() * 12}`, 1.3, K.cream); } p.fill(rect(-X, 26, 2 * X, 300), K.black); },
    };
  },
  tower() {
    return {
      seat: 0.46, stool: 1, acts: { copter: (s) => (s.birds = 1) },
      back(p) { sky(p, 'day', { sun: -250 }); skyline(p, 60, { h: 250, seed: 6 }); floor(p, '#e6d5ac', K.brown); p.at(0, 0, () => { for (let i = -9; i < 10; i++) p.line(`M${i * 60} ${W}L${i * 110} 200`, 1.2, K.brown); }, { a: 0.3 }); for (let i = -5; i < 6; i++) p.fill(rect(i * 128 - 4, -620, 8, 620 + W), K.night); p.fill(rect(-X, W - 14, 2 * X, 12) + rect(-X, -262, 2 * X, 8), K.night).fill(rect(-X, -620, 2 * X, 358), K.night); lampOf(p, 30); board(p, -196, -284, 150, 26, 'DOYLE BOOKS', K.night, K.must, { px: 17 }); p.fill(rect(-330, -70, 40, 72), K.must).spray([-330, -70, -290, 2], 'l', 0.4); horse(p, 0.8, -310, -70); xtree(p, 330, W + 8, 170); for (let i = 0; i < 7; i++) p.fill(rect(-268 + (i % 2) * 3, W + 6 - i * 7, 42, 6), [K.cream, K.red, K.teal, K.must][i % 4]); },
      live(p, t, s) { if (!s.birds) return; s.b = (s.b || 0) + 1 / 12; for (let i = 0; i < 5; i++) p.at(-420 + i * 170 + Math.min(1, s.b / 2) * 60, -190 - (i % 2) * 40 + Math.sin(t * 2 + i) * 5, () => copter(p, t + i), { s: 0.55 }); for (let i = -5; i < 6; i++) p.fill(rect(i * 128 - 4, -262, 8, 262 + W), K.night); },
      front(p) { p.fill(poly(74, -76, 292, -76, 286, -68, 80, -68), K.night).fill(rect(92, -68, 8, 66) + rect(266, -68, 8, 66), K.must).fill(rect(182, -68, 84, 40), K.teal).fill(rect(216, -52, 16, 4), K.must); for (let i = 0; i < 5; i++) p.fill(rect(238 + (i % 2) * 2, -80 - i * 4, 36, 3.4), [K.cream, K.cream, K.red, K.cream, K.must][i]); p.fill(rect(108, -79, 30, 3), K.cream); },
    };
  },
  copter: () => ride('copter', { w: 340, panes: 3, shell: K.plum, seat: '#4a2a50', sky: 'snow', air: 1, speed: 50 }),
  cab: (env) => ride('cab', { w: 300, panes: 2, shell: K.must, seat: K.brown, sky: has(env, 'day') ? 'day' : 'night', more: (p, t) => { wheelOf(118)(p, t); p.at(0, -192, () => p.line('M0 0L0 14', 1).fill(poly(0, 12, 9, 34, -9, 34), K.green), { r: Math.sin(t * 3) * 12 }); } }),
  van: (env) => ride('van', { w: 320, panes: 2, shell: K.teal, seat: K.rust, sky: time(env, 'day'), country: has(env, 'snow'), more: wheelOf(128) }),
  vault(env) {
    const dim = has(env, 'dim');
    return {
      seat: 0.14, acts: { vaultopen: (s) => (s.want = 1), vaultshut: (s) => ((s.k = 1), (s.want = 0)) },
      back(p) { wall(p, K.steel, { ink: K.night, k: dim ? 0.95 : 0.6 }); p.at(0, 0, () => { for (let i = -9; i < 10; i++) p.line(`M${i * 92} -620L${i * 92} ${W}`, 1.6, K.night); p.line(`M${-X} -130L${X} -130M${-X} -230L${X} -230`, 1.6, K.night); }, { a: 0.6 }); for (let i = -9; i < 10; i++) for (const y of [-52, -114, -146, -214, -246]) p.fill(el(i * 92 + 10, y, 2.4) + el(i * 92 - 10, y, 2.4), K.cream); floor(p, '#2b444c', K.steel); p.spray([-X, W, X, 60], 't', 0.4, K.steel); lamp(p, -24, -232, K.cream, { light: '#87a2a5' });
        for (const [j, y] of [-62, -122, -182].entries()) { shelf(p, -226, y, 180, K.cream); for (let i = 0; i < 5; i++) (i + j) % 3 ? giftbox(p, -296 + i * 35, y, 27, 22 + ((i * 7) % 9), [K.red, K.green, K.must][(i + j) % 3]) : bear(p, -296 + i * 35, y, 0.8); } board(p, -226, -246, 130, 26, 'TOY DRIVE', K.red, K.cream, { px: 16 }); crate(p, 316, 4, 70, 56); giftbox(p, -330, 14, 48, 38, K.red); },
      live(p, t, s) {
        s.k = (s.k ?? 0) + ((s.want || 0) - (s.k ?? 0)) * 0.22;
        const x = 168, y = -136, k = s.k;
        p.fill(el(x, y, 100), K.night).fill(el(x, y, 90), K.must).clip(el(x, y, 90), () => { p.spray([x - 90, y - 90, x + 90, y + 90], 't', 0.6, K.rust); p.fill(rect(x - 90, y + 62, 180, 40), K.brown); });
        p.at(x + 98 * k, y, () => { p.sh(el(0, 0, 94), '#9fb3b3', 'l', 0.6).line(el(0, 0, 80), 3, K.night); for (let i = 0; i < 10; i++) p.fill(el(+(Math.cos(i * 0.628) * 68).toFixed(1), +(Math.sin(i * 0.628) * 68).toFixed(1), 5), K.must); p.at(0, 0, () => p.line('M0 -36L0 36M-32 -18L32 18M-32 18L32 -18', 4, K.must).fill(el(0, 0, 11), K.red), { r: k * 200 }); }, { sx: Math.max(0.12, 1 - k * 0.86) });
      },
    };
  },
  cell(env) {
    const night = has(env, 'night');
    if (has(env, 'white')) return {
      seat: 0.46, lift: (a) => (a.pose === 'lie' ? 0.62 : 0), h: 2.5,
      back(p) { wall(p, '#bcd6cd', { ink: K.pale, k: 0.5 }); tiles(p, K.cream, 0.7); floor(p, '#8fb5ac'); checks(p, '#a5c6bc'); win(p, -170, -232, 104, 110, { k: 'snow' }); board(p, 60, -232, 130, 30, 'QUIET, PLEASE', K.teal, K.cream, { px: 15 }); xtree(p, 262, W + 6, 100); picture(p, 150, -190, 36, 44, K.red); p.line('M-118 -60L-118 -188L-98 -188', 2.6, K.steel).sh(round(-108, -186, 20, 30, 5), K.sky, 'b', 0.4); bunting(p, -290); p.sh(round(-136, -132, 12, 130, 4) + round(128, -98, 12, 96, 4), K.steel, 'l', 0.4).sh(round(-128, -64, 260, 26, 8), K.cream, 'b', 0.4, K.pale).fill(round(-122, -80, 54, 20, 9), '#fff6de').line('M-124 -36L-124 0M128 -36L128 0', 5, K.steel); },
      front(p) { p.sh('M-40 -64Q30 -92 124 -72L130 -40L-44 -40Z', K.red, 'l', 0.5).line('M-40 -52L128 -56', 3, K.cream); },
      low: 1,
    };
    return {
      seat: 0.46, h: 2.85, acts: { celldoor: (s) => (s.want = 1) },
      back(p) { wall(p, '#6f8f78', { ink: K.night, k: night ? 0.85 : 0.6 }); tiles(p, '#5c7c68', 0.6); floor(p, '#3d4a44'); checks(p, '#4a5a52'); lamp(p, 60, -226, K.dark, { light: '#93ad8c' }); board(p, -150, -244, 170, 32, 'POLICE  108TH PRECINCT', K.navy, K.must, { px: 13 }); p.fill(rect(74, -198, 78, 56), K.tan); for (const [i, c] of [K.cream, K.red, K.cream, K.must, K.cream, K.cream].entries()) p.fill(rect(80 + (i % 3) * 23, -192 + Math.floor(i / 3) * 25, 18, 20), c); xtree(p, -318, W + 6, 120); bunting(p, -302); p.sh(rect(-180, -50, 330, 9), K.brown, 'l', 0.3).fill(rect(-164, -42, 8, 42) + rect(126, -42, 8, 42), K.dark); },
      live(p, t, s) { s.k = (s.k || 0) + ((s.want || 0) - (s.k || 0)) * 0.2; const o = s.k * 104; p.fill(rect(172, -276, 8, 280), K.dark).line(`M176 -276L560 -276`, 7, K.dark); for (let i = 0; i < 8; i++) p.line(`M${186 + i * 15 + o} -274L${186 + i * 15 + o} 2`, 3.6, K.steel); p.line(`M${182 + o} -86L${296 + o} -86M${182 + o} -200L${296 + o} -200`, 4, K.steel).fill(rect(182 + o, -142, 15, 24), K.must); for (let i = 0; i < 18; i++) p.line(`M${306 + i * 15} -274L${306 + i * 15} 2`, 3.6, K.steel); },
    };
  },
  square(env) {
    const ads = [['JINGLE COLA', K.red], ['HATS!', K.teal], ['THE SHOW', K.must], ['KROLL’S', K.plum], ['PIE', K.green], ['SHOES', K.coral], ['NEW YORK', K.navy]];
    const SECRETS = ['ATE THE\nLAST ONE', 'READ HER\nDIARY', 'BLAMED\nTHE DOG', 'KEPT THE\nCHANGE', 'NEVER\nCALLED', 'BROKE IT.\nHID IT.', 'KNEW.\nSAID NOTHING.'];
    return {
      h: 3.7, cy: 1.35, snow: 0.8, acts: { screens: (s) => (s.on = 1) },
      back(p) { sky(p, 'night'); skyline(p, W, { night: 1, h: 330, seed: 23 }); ground(p, 'night'); p.fill(rect(-X, 30, 2 * X, 200), '#33464e').spray([-X, 30, X, 130], 'b', 0.6, K.black); p.spray([-X, W - 60, X, 30], 'b', 0.4, K.red); },
      live(p, t, s) { ads.forEach(([w, c], i) => { const x = -318 + i * 106, y = [-250, -196, -272, -206, -262, -190, -246][i], h = [88, 66, 80, 74, 92, 60, 84][i], lit = Math.floor(t * 2 + i) % 5; p.fill(rect(x - 48, y - h / 2 - 4, 96, h + 8), K.black).fill(rect(x - 44, y - h / 2, 88, h), s.on ? K.cream : c); if (!s.on) p.spray([x - 44, y - h / 2, x + 44, y + h / 2], 'b', 0.4, K.night); p.text(s.on ? SECRETS[i] : w, x, y + (s.on ? -3 : 7), s.on ? 15 : 22, s.on ? K.red : K.cream, { fit: 78 }); for (let q = 0; q < 8; q++) p.fill(el(x - 42 + q * 12, y - h / 2 - 8, 2), (q + lit) % 2 ? K.must : K.cream); p.line(`M${x} ${y + h / 2 + 4}L${x} ${W - 10}`, 4, K.black); }); },
    };
  },
  parlor(env) {
    const red = has(env, 'red');
    return {
      seat: 0.5,
      back(p) { wall(p, red ? '#a83a32' : K.tan, { ink: red ? '#3a1016' : K.brown, k: 0.75 }); stripes(p, red ? '#8c2a2c' : '#b97f43', 0.6); lamp(p, 0, -232, K.must, { light: red ? '#c9604a' : '#dba766' }); floor(p, '#3a1f1c'); boards(p, '#5a2f22'); p.sh(el(0, 14, 210, 26), '#8c2a2c', 'b', 0.5).line(el(0, 14, 192, 21), 1.6, K.must); win(p, -230, -234, 92, 116); board(p, 74, -262, 0.1, 0.1, ''); for (const y of [-196, -140]) { shelf(p, 236, y, 150, K.brown); for (let i = 0; i < 5; i++) p.sh(`M${176 + i * 30 - 13} ${y}Q${176 + i * 30} ${y - 26} ${176 + i * 30 + 13} ${y}Z`, i % 2 ? K.must : K.tan, 'b', 0.4, K.brown); } board(p, 236, -246, 110, 30, 'BAKERY', K.night, K.must, { px: 18 }); fairy(p, -306);
        p.sh('M-56 -172Q0 -196 56 -172L60 -30L-60 -30Z', red ? K.red : K.teal, 'l', 0.6).line('M-46 -164Q0 -184 46 -164L49 -60L-49 -60Z', 1.8, K.must).fill(round(-78, -84, 20, 56, 8) + round(58, -84, 20, 56, 8), '#8c2a2c'); },
      front(p) { p.sh(poly(-104, -70, 104, -70, 96, 6, -96, 6), K.brown, 'l', 0.5).fill(rect(-114, -78, 228, 9), K.cream).line('M-84 -58L84 -58L78 -6L-78 -6Z', 1.4, K.must).at(74, -78, () => p.fill('M-9 0L9 0L5 -12L-5 -12Z', K.must).fill(el(0, -18, 4, 7), '#fff3c4')); },
    };
  },
  diner(env) {
    if (has(env, 'out')) return {
      snow: 1, h: 2.95,
      back(p) { sky(p, 'night', { moon: 230 }); for (const [x, s] of [[-430, 80], [300, 76], [364, 100], [-360, 60], [440, 70]]) pine(p, x, W - 6, s); ground(p, 'night'); p.sh(round(-300, W - 150, 480, 156, 22), K.sky, 'l', 0.4).fill(rect(-306, W - 56, 492, 14) + rect(-300, W - 132, 480, 8), K.red); for (let i = 0; i < 4; i++) p.fill(round(-276 + i * 84, W - 118, 66, 54, 7), K.must).fill(el(-244 + i * 84, W - 76, 10, 12) + el(-244 + i * 84, W - 94, 8), K.night).fill(round(-276 + i * 84, W - 74, 66, 10, 2), K.cream); p.fill(round(74, W - 118, 50, 122, 5), K.red).fill(rect(84, W - 106, 30, 48), K.must); p.fill(rect(-110, W - 190, 8, 42) + rect(10, W - 190, 8, 42), K.dark).sh(round(-146, W - 246, 200, 60, 30), K.red, 'l', 0.5).text('DINER', -46, W - 203, 42, K.cream); burst(p, 66, W - 240, 26, K.must, 12, 2.4); p.spray([-300, W + 6, 180, W + 40], 't', 0.5, K.must); },
    };
    return {
      seat: 0.48, h: 2.45,
      back(p) { wall(p, K.sky, { ink: K.teal, k: 0.5 }); tiles(p, K.cream, 0.5); p.fill(rect(-X, W - 96, 2 * X, 10), K.red); floor(p, K.cream); checks(p, K.dark); win(p, -20, -234, 250, 108, { bare: 1 }); p.text('RENID', -20, -194, 0.01, K.red); lamp(p, 0, -214, K.red, { light: '#b9dbd0' }); p.sh(rect(206, W - 104, 300, 108), K.teal, 'l', 0.4).fill(rect(196, W - 114, 320, 12), K.cream); for (const x of [236, 286, 336]) p.fill(el(x, W - 118, 20, 4), K.cream).sh(`M${x - 17} ${W - 120}Q${x} ${W - 142} ${x + 17} ${W - 120}Z`, K.tan, 'l', 0.4, K.brown); board(p, 270, -232, 120, 46, 'PIE 50¢\nCOFFEE', K.night, K.cream, { px: 16 }); fairy(p, -292); for (const s of [-1, 1]) p.sh(round(s * 128 - (s > 0 ? 12 : 16), -124, 28, 122, 10), K.red, 'l', 0.55).sh(round(s > 0 ? 58 : -128, -54, 70, 22, 8), K.red, 'b', 0.55).fill(rect(s > 0 ? 66 : -122, -34, 56, 32), '#8c2a2c'); },
      front(p) { p.fill(rect(-4, -74, 8, 74), K.steel).fill(poly(-48, -80, 48, -80, 44, -72, -44, -72), K.cream).fill(rect(-44, -72, 88, 3), K.red).fill(round(-4, -98, 8, 18, 2), K.red).fill(round(6, -96, 8, 16, 2), K.must); cups(p, -30, -80, K.cream); cups(p, 30, -80, K.cream); },
    };
  },
  pier() {
    return {
      snow: 0.6, seat: 0.3, h: 2.9,
      back(p) { sky(p, 'night', { moon: 120 }); skyline(p, W - 40, { night: 1, h: 180, seed: 31 }); p.fill(rect(-X, W - 44, 2 * X, 240), '#1f4650').spray([-X, W - 44, X, W + 6], 't', 0.5, K.must); for (let i = 0; i < 26; i++) p.line(`M${-X + i * 70 + (i % 3) * 20} ${W - 34 + (i % 4) * 7}L${-X + i * 70 + 26 + (i % 3) * 20} ${W - 34 + (i % 4) * 7}`, 1.4, i % 3 ? K.pale : K.must); },
      live(p, t) { const y = W - 30 + Math.sin(t * 0.9) * 3; p.at(-236, y, () => { p.sh('M-150 -34L150 -34L122 14L-126 14Z', K.red, 'b', 0.5).fill(rect(-152, -42, 304, 10), K.cream).sh(rect(10, -96, 96, 56), K.cream, 'l', 0.4, K.brown).fill(rect(42, -132, 22, 38), K.red).fill(rect(42, -120, 22, 7), K.cream); for (let i = 0; i < 3; i++) p.fill(el(30 + i * 28, -70, 8), K.must); for (let i = 0; i < 3; i++) { const u = (t * 0.2 + i / 3) % 1; p.at(0, 0, () => p.fill(el(53 + u * 50, -140 - u * 66, 8 + u * 18), K.cream), { a: 0.5 * (1 - u) }); } });
        p.fill(rect(-X, W + 6, 2 * X, 240), '#7a4a2e').spray([-X, W + 6, X, 130], 'b', 0.6, K.black); for (let i = -15; i < 16; i++) p.line(`M${i * 46} ${W + 6}L${i * 62} 200`, 1.4, K.black); p.fill(`M${-X} ${W + 6}Q-300 ${W - 4} 0 ${W + 6}Q300 ${W - 4} ${X} ${W + 6}L${X} ${W + 14}L${-X} ${W + 14}Z`, K.cream); for (const x of [-330, -120, 150, 360]) p.sh(rect(x - 11, W - 40, 22, 60), K.brown, 'l', 0.5).fill(el(x, W - 41, 13, 6), K.cream); lamppost(p, 238); crate(p, 330, 6, 60, 46); crate(p, 300, -40, 46, 38); p.sh(rect(-42, -30, 84, 30), K.tan, 'l', 0.4, K.brown).line('M-42 -15L42 -15', 1.4, K.brown); },
    };
  },
  ice() {
    return {
      snow: 0.35, h: 2.95,
      back(p) { sky(p, 'day', { sun: 270 }); for (let i = 0; i < 9; i++) p.sh(poly(-520 + i * 130, W, -470 + i * 130, W - 80 - ((i * 53) % 90), -430 + i * 130, W - 60, -390 + i * 130, W - 110 - ((i * 31) % 50), -350 + i * 130, W), i % 2 ? '#dcebdf' : '#b5d3cb', 'l', 0.5, K.teal); ground(p, 'day'); p.fill(rect(-222, -196, 13, 196), K.cream); for (let i = 0; i < 8; i++) p.fill(poly(-222, -14 - i * 24, -209, -22 - i * 24, -209, -10 - i * 24, -222, -2 - i * 24), K.navy); p.fill(el(-215.5, -204, 12), K.steel); board(p, -215, -146, 104, 28, 'SOUTH POLE', K.navy, K.cream, { px: 14 }); },
    };
  },
  tent() {
    return {
      seat: 0.14, h: 2.2, cy: 0.9, tight: 1,
      back(p) { p.fill(rect(-X, -620, 2 * X, 900), K.night); flakes(p, -500, -300, 1000, 300, 120, 6); p.fill(rect(-X, -6, 2 * X, 300), '#9dbdb5').sh(poly(0, -232, 250, 14, -250, 14), K.must, 't', 0.7, K.rust).spray([-250, -100, -60, 14], 'l', 0.6, K.rust).fill(poly(0, -190, 90, 10, -90, 10), '#f0c25a').line('M0 -232L0 10M0 -232L-90 10M0 -232L90 10', 1.6, K.rust).fill(el(0, 14, 236, 12), K.teal).sh(round(110, -26, 96, 26, 12), K.red, 'l', 0.5).sh(round(-206, -26, 96, 26, 12), K.green, 'l', 0.5); },
      live(p, t) { p.at(0, -196, () => { p.line('M0 -30L0 0', 1.2, K.dark); p.fill(el(0, 14, 40), '#fff3c444').fill('M-7 4L7 4L9 24L-9 24Z', K.cream).fill(rect(-9, 0, 18, 4) + rect(-10, 23, 20, 4), K.dark); }, { r: Math.sin(t * 1.4) * 5 }); },
    };
  },
  field(env) {
    const k = time(env, 'night'), r = rnd(23), g = Array.from({ length: 24 }, () => [r(), r(), r(), r()]);
    return {
      snow: 0.8, kevin: -1, seat: 0.14, h: 2.95, acts: { trucks: (s) => (s.lit = 1) },
      back(p) { sky(p, k, { moon: 210, sun: 130 }); mounds(p, W - 28, k === 'night' ? '#6f9c95' : '#d9a58c', K.teal, 9); p.sh(rect(-330, W - 96, 116, 92), K.red, 'l', 0.6).sh(poly(-344, W - 94, -318, W - 138, -272, W - 160, -226, W - 138, -200, W - 94), K.night, 'l', 0.4).fill(rect(-292, W - 50, 40, 48), K.cream).line(`M-292 ${W - 50}L-252 ${W - 2}M-252 ${W - 50}L-292 ${W - 2}`, 2.4, K.red).fill(rect(-282, W - 118, 20, 20), K.must); ground(p, k); let d = ''; for (let i = 0; i < 90; i++) { const x = -560 + (i % 45) * 25 + (i > 44 ? 12 : 0), y = W + (i > 44 ? 4 : -10); d += `M${x} ${y}L${x + ((i * 7) % 11) - 5} ${y - 14 - ((i * 13) % 12)}`; } p.line(d, 1.8, K.must); for (const [a, b, c, e] of g) p.at(-460 + a * 920, W + 6 + b * 26, () => giftbox(p, 0, 0, 16 + c * 14, 12 + e * 14, [K.red, K.green, K.must, K.teal, K.plum][Math.floor(c * 5)]), { r: (e - 0.5) * 50 }); },
      live(p, t, s) { if (!s.lit) return; for (let i = 0; i < 14; i++) { const x = -470 + i * 72 + Math.sin(t * 0.4 + i) * 10, y = W - 30 - (i % 3) * 11; p.fill(poly(x, y, x - 60, y + 40, x + 60, y + 40), '#f4e7c92e').fill(el(x - 5, y, 3.4) + el(x + 5, y, 3.4), '#fff3c4'); } },
    };
  },
  border() {
    return {
      snow: 0.9, kevin: -1, seat: 0.45, h: 2.95, lift: riders, acts: { away: (s) => (s.want = 1) },
      back(p) { sky(p, 'snow'); for (const [x, s] of [[-430, 86], [-350, 64], [-60, 58], [20, 74], [120, 60], [386, 90], [450, 66]]) pine(p, x, W - 8, s); ground(p, 'snow'); p.fill(rect(-190, W - 214, 6, 214) + rect(64, W - 214, 6, 214), K.dark); board(p, -60, W - 206, 286, 62, 'WELCOME TO THE\nUNITED STATES', K.pine, K.cream, { px: 23 }); p.sh(rect(226, W - 138, 112, 144), K.cream, 'l', 0.4, K.brown).fill(rect(214, W - 150, 136, 15), K.red).fill(rect(242, W - 116, 80, 46), K.must).fill(rect(280, W - 116, 3, 46), K.cream).text('STOP', 282, W - 28, 22, K.red); p.fill(rect(-X, 26, 2 * X, 200), '#d3d9c4'); },
      live(p, t, s) { s.k = (s.k || 0) + ((s.want || 0) - (s.k || 0)) * 0.2; p.fill(rect(202, -96, 14, 98), K.dark); p.at(208, -88, () => { p.fill(rect(-330, -6, 340, 12), K.cream); for (let i = 0; i < 9; i++) p.fill(poly(-330 + i * 38, -6, -312 + i * 38, -6, -320 + i * 38, 6, -338 + i * 38, 6), K.red); }, { r: s.k * 68 }); },
    };
  },
  workshop(env) {
    const cold = has(env, 'cold');
    return {
      acts: { belt: (s) => (s.stop = 1) }, seat: 0.4, stool: 1, h: 2.75,
      back(p) {
        if (cold) { wall(p, '#a9bdb8', { ink: K.steel, k: 0.6 }); tiles(p, K.steel, 0.5); floor(p, '#6d8a90', K.dark); board(p, -30, -262, 250, 32, 'EVERY SECOND COUNTS', K.plum, K.cream, { px: 19 }); clock(p, 176, -232, 17, 3, 0); for (const x of [-260, 0, 260]) p.fill(rect(x - 70, -300, 140, 7), '#fff6de').spray([x - 90, -292, x + 90, -180], 't', 0.4, K.cream); }
        else { wall(p, K.must, { ink: '#8a3f22', k: 0.7 }); paper(p, K.rust, 0.25, 'tree'); lamp(p, -140, -226, K.red, { light: '#f3cd6e' }); lamp(p, 160, -226, K.green, { light: '#f3cd6e' }); floor(p, '#5a3527'); boards(p, '#74462f'); win(p, 10, -250, 110, 92); bunting(p, -302, { c: [K.red, K.cream, K.green, K.teal] }); clock(p, 246, -216, 14, 11, 30); shelf(p, -280, -196, 130, K.brown); for (let i = 0; i < 4; i++) bear(p, -326 + i * 31, -196, 0.72, i % 2 ? K.tan : K.cream); for (let i = 0; i < 6; i++) p.line(`M${300 + i * 17} -190L${300 + i * 17} -160`, 3, K.brown).fill(rect(294 + i * 17, -196, 13, 9), K.steel); xtree(p, 366, W + 4, 130); }
      },
      live(p, t, s) { if (!s.stop) s.go = (s.go || 0) + (cold ? 8 : 2.4); p.fill(rect(-X, W - 58, 2 * X, 13), K.dark).fill(rect(-X, W - 45, 2 * X, 6), cold ? K.steel : K.red); for (let i = -7; i < 8; i++) p.fill(rect(i * 90, W - 40, 9, 42), K.dark); for (let i = 0; i < 20; i++) { const x = ((i * 70 + (s.go || 0)) % 1400) - 700; if (cold) crate(p, x, W - 58, 42, 32); else if (i % 3 === 1) horse(p, 0.62, x, W - 58); else giftbox(p, x, W - 58, 36, 28 + (i % 2) * 8, [K.red, K.teal, K.green][i % 3]); } for (let i = -20; i < 21; i++) p.fill(el(i * 34 + ((s.go || 0) % 34), W - 51, 3.4), K.steel); },
    };
  },
};
for (const k in SETS) { const f = SETS[k]; SETS[k] = (env) => ({ paintDoor: door, ...f(env) }); }
const lampOf = (p, x) => p.fill(rect(x - 1, -262, 2, 30), K.dark).fill(el(x, -224, 14, 9), K.must);
