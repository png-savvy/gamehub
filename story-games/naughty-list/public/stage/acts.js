// What happens while you watch: sleighs land, pages fall, boxes burst. ACTS[name](stage) starts one; it may return a function called twelve times a
// second with its age in seconds, until that returns false. A set's own moving parts (drawers, vaults, belts) are in sets.js under `acts`.
import { K, el, rect, poly, starpath } from './ink.js';
import { giftbox, bear, farsleigh } from './things.js';

const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), hop = (t) => Math.sin(Math.min(1, Math.max(0, t)) * Math.PI);
const R = Math.random, spread = (n) => (R() - 0.5) * 2 * n, INKS = [K.red, K.green, K.must, K.teal];

// ---------- bits and pieces: things thrown, that fall and lie where they land (centimetres; y is up here) ----------
const dot = (c, a, b) => () => { const r = a + R() * b; return (p) => p.fill(el(0, 0, +r.toFixed(1)), c); };
const BITS = {
  snow: dot('#fff6de', 2, 4.4), soot: dot(K.dark, 2.4, 5), cocoa: dot('#6a3a22', 1.6, 3), ember: () => { const c = R() < 0.5 ? K.red : K.must, r = 1.2 + R() * 1.8; return (p) => p.fill(el(0, 0, r), c); },
  scrap: () => { const w = 4 + R() * 5; return (p) => p.fill(rect(-w / 2, -2.4, w, 5), K.cream); },
  page: () => (p) => p.fill(rect(-10, -13, 20, 26), K.cream).line('M-7 -8L7 -8M-7 -3L5 -3M-7 2L7 2M-7 7L3 7', 1.2, K.rust),
  brick: () => (p) => p.fill(rect(-10, -5, 20, 10), K.rust), plank: () => (p) => p.fill(rect(-44, -6, 88, 12), K.tan).line('M-40 0L40 0', 1, K.brown), straw: () => (p) => p.line('M-10 0L10 0', 1.4, K.must),
  gift: () => { const w = 18 + R() * 14, h = 14 + R() * 12, c = INKS[Math.floor(R() * 4)]; return (p) => giftbox(p, 0, h / 2, w, h, c); },
  bear: () => { const k = 0.8 + R() * 0.7, c = [K.tan, K.brown, K.cream][Math.floor(R() * 3)]; return (p) => bear(p, 0, 12 * k, k, c); }, blue: dot('#3f7fb5', 2, 6), drop: () => (p) => p.line('M0 -12L0 10', 2.4, K.ice),
  star: () => (p) => p.fill(starpath(0, 0, 10), K.must), confetti: () => { const c = [...INKS, K.cream][Math.floor(R() * 5)]; return (p) => p.fill(rect(-3, -2, 6, 4), c); },
};
export class Bits {
  constructor() { this.all = []; }
  clear() { this.all = []; }
  // kind, how many, where in metres, { v: push, up: push up, g: gravity, life, r: how wide }
  burst(kind, n, x, y, o = {}) {
    const v = o.v ?? 1.4;
    for (let i = 0; i < n; i++) this.all.push({ f: BITS[kind](), x: x + spread(o.r ?? 0.12), y: y + spread(o.r ?? 0.12), a: R() * 360, vx: spread(v) + (o.x || 0), vy: (o.up ?? 1.8) * (0.5 + R() * 0.7), w: spread(300), g: o.g ?? 5, floor: (o.floor ?? 0) - R() * 0.3, life: (o.life ?? 3) * (0.7 + R() * 0.6), wave: o.flutter ? R() * 9 + 1 : 0 });
  }
  tick(dt) {
    this.all = this.all.filter((b) => {
      b.life -= dt;
      if (b.y > b.floor || b.vy > 0) { b.vy -= b.g * dt; if (b.wave) ((b.vy = Math.max(b.vy, -0.75)), (b.x += Math.sin(b.life * 3 + b.wave) * dt * 0.7)); b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; } else b.y = b.floor;
      return b.life > 0;
    });
  }
  draw(p) { for (const b of this.all) p.at(b.x * 100, -b.y * 100, () => b.f(p), { r: b.a, s: Math.min(1, Math.max(0.05, b.life / 0.4)) }); }
}
// Move somebody away from their mark, for a moment.
const off = (s, who, dx, dy = 0) => { const a = s.on(who); if (a) ((a.dx = dx), (a.dy = dy)); };
const riders = (s, all) => ['SLEIGH', 'KEVIN', 'SANTA', ...(all || !s.on('FRANK') ? ['TINY'] : []), ...(all ? ['FRANK', 'MO', 'HAZEL', 'DEE'] : [])].filter((w) => s.on(w));

// A snowball from one person to another.
const thrown = (s, a, b) => { let t = 0, hit; s.extras.push((p) => { const k = t / 0.45; if (k < 1) p.at((a.goal.x + (b.goal.x - a.goal.x) * k) * 100, -((a.eye - 0.2) + (b.eye - a.eye + 0.2) * k + hop(k) * 0.4) * 100, () => p.fill(el(0, 0, 9), K.cream)); }); return (x) => { t = x; if (t > 0.45 && !hit) ((hit = 1), (s.shake = 0.3), s.bits.burst('snow', 40, b.goal.x, b.eye, { v: 1.8, up: 1.4 })); return t < 0.6; }; };
export const LASTING = ['pagesnow', 'fade', 'crowd', 'burn', 'wet'];
export const ACTS = {
  spill: (s) => { const t = s.on('TINY'); s.bits.burst('cocoa', 34, t.goal.x + 0.1, 1.2, { v: 1.3, up: 2.4, floor: 0.6, life: 5 }); s.shake = 0.3; },
  eat: (s) => { const t = s.on('TINY'); let n = 0; return (a) => { if (a > n * 0.2) (n++, s.bits.burst('scrap', 3, t.x + 0.05, t.eye - 0.16, { v: 0.7, up: 0.9, life: 3 })); return a < 2; }; },
  flyby: (s) => (t) => { const k = ease(t / 2.4); for (const w of riders(s, 1)) off(s, w, -7.5 * (1 - k), Math.sin(t * 2.6) * 0.12 * (1 - k) + (1 - k) * 0.7); return t < 2.4; },
  landing(s) { const x = (s.on('SLEIGH') || s.on('KEVIN')).goal.x; let hit; return (t) => { const k = ease(t / 1.25); for (const w of riders(s)) off(s, w, 4.5 * (1 - k), 3.6 * (1 - k)); if (t > 0.95 && !hit) ((hit = 1), (s.shake = 0.9), s.bits.burst('snow', 60, x, 0.1, { v: 2.6, up: 2.2, r: 0.5 })); return t < 1.25; }; },
  sleighpass(s) { let t = 0; s.sky = (p) => p.at(-560 + t * 210, -262 + Math.sin(t * 0.9) * 26, () => farsleigh(p, t), { s: 0.3, r: -4 + Math.sin(t * 1.6) * 3 }); return (a) => { t = a; return a < 7 || !!(s.sky = null); }; },
  jump: (s) => (t) => { const k = t / 1.1; off(s, 'TINY', -1.4 * (1 - ease(k)), Math.max(0, hop(k) * 1.25)); return t < 1.1; },
  fall(s) {
    const t0 = s.on('TINY');
    let hit;
    if (s.cast.TINY?.pose !== 'lie') { s.shake = 0.7; s.bits.burst('gift', 5, t0.goal.x - 0.4, 0.5, { v: 1.4, up: 2 }); s.bits.burst('soot', 20, t0.goal.x, 0.9, { v: 1.4, up: 1 }); return (t) => { t0.rot = -hop(t / 0.8) * 0.5; return t < 0.8 || !!(t0.rot = 0); }; }
    return (t) => { const k = Math.min(1, t / 0.55); off(s, 'TINY', 0, 6 * (1 - k * k)); if (k >= 1 && !hit) ((hit = 1), (s.shake = 1.2), s.bits.burst('snow', 80, t0.goal.x, 0.15, { v: 2.8, up: 2.6, r: 0.6 })); return t < 0.7; };
  },
  wrap(s) { const x = s.on('TINY').goal.x; let a = 0; s.extras.push((p) => { for (let i = 0; i < 7; i++) { const k = ease((a - i * 0.28) / 0.25), top = i > 3; if (k > 0) p.at(x * 100 - 90 - (top ? 48 : 0), -(top ? i - 4 : i) * 27 + 8, () => giftbox(p, 0, 0, 42 - (i % 3) * 6, 26, INKS[i % 4], i % 2 ? K.must : K.cream), { s: k * (1 + hop((a - i * 0.28) / 0.35) * 0.2) }); } }); return (t) => { a = t; return t < 2.6; }; },
  crateopen(s) { const x = s.on('TINY').goal.x; s.shake = 0.8; for (const d of [-1, 1]) s.bits.burst('plank', 4, x + d * 0.5, 0.9, { v: 0.8, x: d * 1.7, up: 1.8, life: 9 }); s.bits.burst('straw', 50, x, 1.1, { v: 1.6, up: 2.4, life: 9, g: 3 }); },
  shake: (s) => { s.shake = 1.1; s.bits.burst('straw', 14, 0, 1.4, { v: 0.8, up: 0.4 }); return (t) => { off(s, 'TINY', 0, Math.abs(Math.sin(t * 9)) * 0.16 * Math.max(0, 1 - t)); return t < 1; }; },
  chimney(s) {
    const x = s.on('TINY').goal.x;
    let r = 0;
    s.extras.unshift((p) => p.at(x * 100, -20, () => { p.sh(rect(-40, -130, 80, 130), K.rust, 'l', 0.6).fill(rect(-46, -140, 92, 13), K.cream); for (let i = 1; i < 8; i++) p.line(`M-40 ${-i * 16}L40 ${-i * 16}`, 1, K.cream); }, { r: -r }));
    s.shake = 1; s.bits.burst('brick', 16, x, 1.3, { v: 1.7, up: 1.8, life: 12 }); s.bits.burst('soot', 50, x, 1.4, { v: 1.3, up: 1.6, g: 1.2, life: 2.6 });
    return (t) => { r = Math.min(14, t * 28); off(s, 'TINY', 0, Math.max(0, 1.2 - t * t * 9)); return t < 0.9; };
  },
  crowd(s) {
    const col = [K.green, K.must, K.red, K.teal], words = ['NO FACES,\nNO HORSES', 'HANDS\nMADE THIS', 'STOP\nTHE BELT', 'ASK\nHAZEL'];
    let a = 0;
    s.extras.unshift((p) => { for (let i = 0; i < 12; i++) p.at(-400 + i * 72, -24 - (i % 2) * 14 - Math.abs(Math.sin(a * 6 + i * 1.3)) * 12, () => { if (i % 3 === 0) p.line('M20 -40L20 -110', 2.4, K.brown).fill(rect(-10, -142, 60, 34), K.cream).text(words[(i / 3) % 4], 20, -128, 10.4, K.red, { fit: 54 }); p.sh(poly(-16, 0, 16, 0, 5, -44, -5, -44), col[i % 4], 'l', 0.5).fill(el(0, -52, 13), ['#efb799', '#84492f', '#c98a5c'][i % 3]).fill(poly(-14, -58, 14, -58, 4, -88), col[(i + 1) % 4]).fill(el(-4, -52, 1.7) + el(5, -52, 1.7) + el(1, -45, 3, 2 + Math.sin(a * 8 + i) * 1.4), K.dark); }, { r: Math.sin(a * 5 + i) * 5 }); });
    return (t) => { a = t; return true; };
  },
  carol: (s) => { const c = s.on('CROWD'); if (c) c.sing = true; },
  // he is being rubbed out
  fade: (s) => (t) => { const a = s.on('TINY'); if (!a) return false; a.alpha = 0.62 + Math.sin(t * 1.7) * 0.16 - Math.min(0.24, t * 0.03) + (Math.floor(t * 12) % 7 === 0 ? -0.18 : 0); if (R() < 0.3) s.bits.burst('scrap', 1, a.x + spread(0.2), 1 + R() * 0.8, { v: 0.2, up: 0.5, g: 0.3, life: 1.6 }); return true; },
  burn(s) { s.set.burning = 1; s.bits.burst('ember', 40, -3.05, 1.4, { v: 0.9, up: 2.4, g: 1, life: 2.6 }); return () => { if (R() < 0.7) s.bits.burst('ember', 1, -3.05, 1.5, { v: 0.4, up: 1.6, g: 0.3, life: 1.8 }); if (R() < 0.3) s.bits.burst('scrap', 1, -3.05, 1.6, { v: 0.5, up: 1.6, g: 0.4, life: 2.6 }); return true; }; },
  brake: (s) => { s.shake = 0.9; s.set.stopped = 1; return (t) => { const k = Math.exp(-t * 2.6); for (const w in s.cast) off(s, w, Math.sin(t * 7) * 0.24 * k); s.roll = Math.sin(t * 6) * 0.03 * k; return t < 2 || !!(s.roll = 0); }; },
  cableave: (s) => (t) => { off(s, 'CAB', Math.max(0, t - 0.3) ** 2 * 2.6, Math.abs(Math.sin(t * 14)) * 0.012); if (t < 1.5) s.bits.burst('snow', 2, s.on('CAB').x + s.on('CAB').dx - 1.2, 0.15, { v: 0.6, up: 0.9 }); return t < 2.8 || !(s.on('CAB').alpha = 0); },
  away: (s) => (t) => { for (const w of ['VAN', 'TINY', 'SANTA']) off(s, w, Math.max(0, t - 0.2) ** 2 * 2.8, Math.abs(Math.sin(t * 13)) * 0.02); if (t > 0.5 && t < 1.4) s.bits.burst('snow', 4, s.on('VAN').x + s.on('VAN').dx - 1.5, 0.2, { v: 0.9, up: 1.2 }); if (t < 3) return true; for (const w of ['VAN', 'TINY', 'SANTA']) if (s.on(w)) s.on(w).alpha = 0; return false; },
  drive(s) { const v = s.on('VAN'); if (v) v.running = 1; return (t) => { const k = ease(t / 2.2); for (const w of ['VAN', 'TINY', 'FRANK', 'MO']) if (w === 'VAN' || ['fly', 'sit'].includes(s.cast[w]?.pose)) off(s, w, -8 * (1 - k), Math.abs(Math.sin(t * 11)) * 0.02); return true; }; },
  pagesnow: (s) => { s.bits.burst('page', 30, 0, 3.4, { r: 3.4, v: 0.3, up: 0, g: 1.4, flutter: 1, life: 6 }); return () => { if (R() < 0.8) s.bits.burst('page', 1, spread(4), 4, { v: 0.2, up: 0, g: 1.4, flutter: 1, life: 8 }); return true; }; },
  punch: (s) => { let hit; return (t) => { const k = t < 0.22 ? t / 0.22 : Math.max(0, 1 - (t - 0.22) / 0.7); off(s, 'FRANK', -0.75 * k); if (t > 0.2) off(s, 'SANTA', -0.55 * ease((t - 0.2) / 0.3) * Math.max(0, 1 - (t - 0.9) / 0.6)); if (t > 0.2 && !hit) ((hit = 1), (s.shake = 1.2), s.bits.burst('star', 8, s.on('SANTA').goal.x + 0.2, 1.65, { v: 1.4, up: 1.6, g: 2, life: 1.3 })); return t < 1.5; }; },
  ride: (s) => (t) => { const a = s.on('TINY'); off(s, 'TINY', Math.sin(t * 0.9) * 1.5 - 0.5); a.face = Math.cos(t * 0.9) < 0 ? -1 : 1; a.turned = 1; a.rot = Math.sin(t * 7) * 0.05 * Math.exp(-t * 0.2); return true; },
  wreck(s) { let hit; return (t) => { const k = Math.min(1, t / 0.7); off(s, 'SLEIGH', 5 * (1 - k), 4 * (1 - k)); if (k >= 1 && !hit) ((hit = 1), (s.shake = 1.4), s.bits.burst('snow', 90, 1.1, 0.2, { v: 3, up: 2.6, r: 0.7 }), s.bits.burst('gift', 22, 1, 0.7, { v: 2.8, up: 3, r: 0.4, life: 99 })); return t < 0.9; }; },
  door: (s) => (t) => { s.set.open = t < 3 ? ease(t / 0.6) : 1 - ease((t - 3) / 0.8); return t < 4; },
  bears(s) { let n = 0; s.shake = 1.1; return (t) => { while (n < Math.min(70, t * 45)) (n++, s.bits.burst('bear', 1, spread(2.4), 3.6, { r: 0.5, v: 0.7, up: 0.2, floor: 0.35, life: 12 })); return t < 2; }; },
  paint(s) { const t = s.on('TINY'), k = s.on('KROLL'); s.bits.burst('blue', 90, t.goal.x + 0.2, 0.9, { v: 2.6, up: 3, r: 0.3, life: 8 }); if (k) s.bits.burst('blue', 24, k.goal.x, 1.5, { v: 0.5, up: 0.5, r: 0.25, g: 0.8, life: 7 }); s.shake = 0.3; },
  wet: (s) => () => { for (let i = 0; i < 16; i++) { s.bits.burst('drop', 1, spread(3.4), 3.3, { v: 0.05, up: 0, g: 9, life: 0.8 }); Object.assign(s.bits.all.at(-1), { a: 6, w: 0, vy: -2 }); } return true; },
  snowball(s) { const a = s.on('TINY'), b = s.on('FRANK'); return thrown(s, a, b); },
  snowback(s) { const a = s.on('FRANK'), b = s.on('TINY'); return thrown(s, a, b); },
  sootfall(s) { let hit; return (t) => { const k = Math.min(1, t / 0.5); for (const w of ['TINY', 'SANTA']) off(s, w, 0, 3 * (1 - k * k)); if (k >= 1 && !hit) ((hit = 1), (s.shake = 1.1), s.bits.burst('soot', 110, -1.2, 0.5, { v: 2, up: 2, r: 0.5, g: 1.4, life: 4 }), s.bits.burst('brick', 9, -1.2, 0.8, { v: 1.8, up: 1.6, life: 10 })); return t < 0.8; }; },
  shaker: (s) => { s.shake = 0.8; },
  vaultshut: (s) => { s.shake = 0.9; },
};
