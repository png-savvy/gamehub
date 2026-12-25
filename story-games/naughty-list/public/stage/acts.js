// What happens while you watch: nets drop, sleighs land, pages fall. ACTS[name](stage) starts one; it may return a function called every picture
// with its age in seconds until that returns false. A set's own moving parts (doors, vaults, belts) are in sets.js under `acts`.
import { T, felt, wood, paint, metal, glow, ball, cyl, cone, box, plane, group, put, gift, sign, star, print, canvas, HAND } from './felt.js';
import { sleigh, make } from './things.js';

const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), hop = (t) => Math.sin(Math.min(1, Math.max(0, t)) * Math.PI);
const R = Math.random, spread = (n) => (R() - 0.5) * 2 * n;

// ---------- bits and pieces: things thrown, that fall and lie where they land ----------
const pageOf = () => print(canvas(96, 128, (g) => { g.fillStyle = '#f4e8cb'; g.fillRect(0, 0, 96, 128); g.fillStyle = '#6a5442'; for (let i = 0; i < 8; i++) g.fillRect(12, 18 + i * 12, 40 + ((i * 29) % 32), 4); }));
let pageMat;
const BITS = {
  snow: () => ball(0.03 + R() * 0.05, '#f4f7fc', 0, 0, 0),
  soot: () => ball(0.03 + R() * 0.05, '#2a2624', 0, 0, 0),
  cocoa: () => ball(0.018 + R() * 0.03, paint('#5a3320', 0.25), 0, 0, 0),
  ember: () => ball(0.014 + R() * 0.02, glow(R() < 0.5 ? '#ff9a3c' : '#ffd070', 3), 0, 0, 0),
  coal: () => ball(0.06 + R() * 0.03, paint('#1d1a1c', 0.6), 0, 0, 0),
  scrap: () => plane(0.05 + R() * 0.05, 0.05, (pageMat ||= pageOf())),
  page: () => plane(0.24, 0.32, (pageMat ||= pageOf())),
  brick: () => box(0.2, 0.1, 0.11, '#94503c'),
  plank: () => box(0.9, 0.13, 0.05, wood('#a9763f')),
  straw: () => box(0.22, 0.012, 0.02, '#e6cf9a'),
  gift: () => gift(0.2 + R() * 0.15, 0.16 + R() * 0.12, 0.2, ['#b8332e', '#3f7f58', '#e0a838', '#4a78a8'][Math.floor(R() * 4)]),
  star: () => star(0.07, 0, 0, 0),
  bell: () => ball(0.05, metal('#e8b93c', 0.25), 0, 0, 0),
};
export class Bits {
  constructor(scene) { this.root = group(); scene.add(this.root); this.all = []; }
  clear() { this.all.forEach((b) => this.root.remove(b.o)); this.all = []; }
  // kind, how many, where, { v: push, up: push up, g: gravity, life, near }
  burst(kind, n, x, y, z, o = {}) {
    for (let i = 0; i < n; i++) {
      const m = BITS[kind](), v = o.v ?? 1.4;
      m.position.set(x + spread(o.r ?? 0.12), y + spread(o.r ?? 0.12), z + spread(o.r ?? 0.12));
      m.rotation.set(R() * 6, R() * 6, R() * 6);
      this.root.add(m);
      this.all.push({ o: m, v: [spread(v) + (o.x || 0), (o.up ?? 1.8) * (0.5 + R() * 0.7), spread(v * 0.7) + 0.2], w: [spread(6), spread(6), spread(6)], g: o.g ?? 5, floor: o.floor ?? 0.03, life: (o.life ?? 3) * (0.7 + R() * 0.6), flutter: o.flutter ? R() * 9 + 1 : 0, s: m.scale.clone() });
    }
  }
  tick(dt) {
    this.all = this.all.filter((b) => {
      b.life -= dt;
      const p = b.o.position;
      if (p.y > b.floor || b.v[1] > 0) {
        b.v[1] -= b.g * dt;
        if (b.flutter) (b.v[1] = Math.max(b.v[1], -0.75), (p.x += Math.sin(b.life * 3 + b.flutter) * dt * 0.7));
        p.x += b.v[0] * dt; p.y += b.v[1] * dt; p.z += b.v[2] * dt;
        b.o.rotation.x += b.w[0] * dt; b.o.rotation.y += b.w[1] * dt; b.o.rotation.z += b.w[2] * dt;
      } else p.y = b.floor;
      if (b.life < 0.4) b.o.scale.copy(b.s).multiplyScalar(Math.max(0.01, b.life / 0.4));
      if (b.life <= 0) this.root.remove(b.o);
      return b.life > 0;
    });
  }
}
// Move somebody away from their mark, for a moment. Called after they have been posed.
const off = (s, who, dx, dy, dz = 0) => { const a = s.on(who); if (a) a.position.set(a.goal.x + dx, a.goal.y + dy, a.goal.z + dz); };
const riders = (s, all) => ['SLEIGH', 'KEVIN', 'SANTA', ...(all || !s.on('FRANK') ? ['TINY'] : []), ...(all ? ['FRANK', 'MO', 'HAZEL', 'DEE'] : [])].filter((w) => s.on(w));

export const ACTS = {
  spill: (s) => { const t = s.on('TINY'); s.bits.burst('cocoa', 34, t.goal.x + 0.1, 1.5, 0.35, { v: 1.3, up: 2.4, floor: 0.78, life: 5 }); s.shake = 0.3; },
  eat: (s) => { const t = s.on('TINY'); let n = 0; return (a) => { if (a > n * 0.22) (n++, s.bits.burst('scrap', 2, t.position.x + 0.05, t.eye - 0.12, 0.3, { v: 0.5, up: 0.7, life: 3 })); return a < 2; }; },
  flyby: (s) => (t) => { const k = ease(t / 2.4); for (const w of riders(s, 1)) off(s, w, -7.5 * (1 - k), Math.sin(t * 2.6) * 0.12 * (1 - k) + (1 - k) * 0.7); return t < 2.4; },
  landing(s) {
    const x = (s.on('SLEIGH') || s.on('KEVIN')).goal.x;
    let hit;
    return (t) => { const k = ease(t / 1.25); for (const w of riders(s)) off(s, w, 4.5 * (1 - k), 3.6 * (1 - k)); if (t > 0.95 && !hit) ((hit = 1), (s.shake = 0.9), s.bits.burst('snow', 60, x, 0.1, 0.1, { v: 2.6, up: 2.2, r: 0.5 })); return t < 1.25; };
  },
  sleighpass(s) {
    const o = group(sleigh(), ball(0.4, '#9a6636', -0.8, 1.0, 0)), m = group(o);
    for (let i = 0; i < 4; i++) { const k = make('KEVIN'); k.place({ x: 0, pose: 'fly', up: 0 }, true, {}); k.live(i * 0.4); k.position.set(2.6 + i * 1.5, 0.1, 0); m.add(k); }
    m.scale.setScalar(0.34);
    m.rotation.y = Math.PI;
    m.traverse((q) => (q.castShadow = false));
    s.extra(m);
    return (t) => { m.position.set(6.5 - t * 2.3, 3.0 + Math.sin(t * 0.9) * 0.35, -5.5); m.rotation.z = -0.06 + Math.sin(t * 1.6) * 0.04; m.children.slice(1).forEach((k, i) => k.live(t + i * 0.4)); return t < 6; };
  },
  jump: (s) => (t) => { const k = t / 1.1; off(s, 'TINY', -1.4 * (1 - ease(k)), Math.max(0, hop(k) * 1.25)); return t < 1.1; },
  fall(s) {
    const t0 = s.on('TINY'), deep = s.cast.TINY?.pose === 'lie';
    let hit;
    if (!deep) { s.shake = 0.7; s.bits.burst('gift', 5, t0.goal.x - 0.4, 0.5, 0.3, { v: 1.4, up: 2 }); s.bits.burst('soot', 20, t0.goal.x, 0.9, 0.2, { v: 1.4, up: 1 }); return (t) => { t0.rig.rotation.z = -hop(t / 0.8) * 0.5; return t < 0.8 || !!(t0.rig.rotation.z = 0); }; }
    return (t) => { const k = Math.min(1, t / 0.55); off(s, 'TINY', 0, 6 * (1 - k * k)); if (k >= 1 && !hit) ((hit = 1), (s.shake = 1.2), s.bits.burst('snow', 80, t0.goal.x, 0.15, 0.1, { v: 2.8, up: 2.6, r: 0.6 })); return t < 0.6; };
  },
  wrap: (s) => { const t = s.on('TINY'), heap = [0, 1, 2, 3, 4, 5, 6].map((i) => { const g = put(gift(0.42 - (i % 3) * 0.06, 0.26, 0.36, ['#b8332e', '#3f7f58', '#e0a838', '#4a78a8'][i % 4], ['#f0d9a0', '#f6f0e4'][i % 2]), t.goal.x - 0.95 - (i > 3 ? 0.48 : 0), (i > 3 ? i - 4 : i) * 0.27, 0.15, i * 0.3); s.extra(g); return g; }); return (a) => { heap.forEach((g, i) => { const k = ease((a - i * 0.28) / 0.25); g.visible = k > 0; g.scale.setScalar(Math.max(0.01, k * (1 + hop((a - i * 0.28) / 0.35) * 0.2))); }); return a < 2.6; }; },
  crateopen(s) { const x = s.on('TINY').goal.x; s.shake = 0.8; for (const d of [-1, 1]) s.bits.burst('plank', 4, x + d * 0.5, 0.9, 0.2, { v: 0.8, x: d * 1.7, up: 1.8, life: 9 }); s.bits.burst('straw', 50, x, 1.1, 0.3, { v: 1.6, up: 2.4, life: 9, g: 3 }); },
  shake: (s) => { s.shake = 1.1; s.bits.burst('straw', 14, 0, 1.4, 0.2, { v: 0.8, up: 0.4 }); return (t) => { off(s, 'TINY', 0, Math.abs(Math.sin(t * 9)) * 0.16 * Math.max(0, 1 - t)); return t < 1; }; },
  chimney(s) {
    const x = s.on('TINY').goal.x, c = group(...Array.from({ length: 8 }, (_, i) => box(0.8, 0.17, 0.6, i % 2 ? '#94503c' : '#86473a', 0, 0.09 + i * 0.18, 0)));
    c.position.set(x, 0, -0.95);
    s.extra(c);
    s.shake = 1;
    s.bits.burst('brick', 16, x, 1.3, -0.5, { v: 1.7, up: 1.8, life: 12 });
    s.bits.burst('soot', 50, x, 1.4, 0, { v: 1.3, up: 1.6, g: 1.2, life: 2.6 });
    return (t) => { c.rotation.z = -Math.min(0.24, t * 0.5); off(s, 'TINY', 0, Math.max(0, 1.2 - t * t * 9)); return t < 0.7; };
  },
  crowd(s) {
    const g = group(), col = ['#4a7a55', '#c9832c', '#a8443a', '#4a78a8'], words = ['NO FACES\nNO HORSES', 'HANDS\nMADE THIS', 'STOP THE\nBELT', 'ASK HAZEL'];
    for (let i = 0; i < 11; i++) { const c = col[i % 4], e = group(cone(0.17, 0.5, c, 0, 0.25, 0), ball(0.12, ['#eac0a0', '#c98f68', '#8d5a3c'][i % 3], 0, 0.56, 0), cone(0.11, 0.26, col[(i + 1) % 4], 0, 0.75, 0), ball(0.012, paint('#1a1216'), -0.04, 0.57, 0.11), ball(0.012, paint('#1a1216'), 0.04, 0.57, 0.11)); if (i % 3 === 0) e.add(cyl(0.012, 0.012, 0.6, wood(), 0.17, 0.75, 0.05), put(sign(words[(i / 3) % 4 | 0], 0.5, 0.32, { bg: '#f3e6c8', fg: '#a8302a' }), 0.17, 1.12, 0.06)); g.add(put(e, -4 + i * 0.72, 0, -1.1 - (i % 2) * 0.35)); }
    s.extra(g);
    return (t) => { g.children.forEach((e, i) => { e.position.y = Math.abs(Math.sin(t * 6 + i * 1.3)) * 0.13; e.rotation.z = Math.sin(t * 5 + i) * 0.08; }); return true; };
  },
  carol: (s) => { const c = s.on('CROWD'); if (c) c.sing = true; },
  fade(s) {
    // he is being rubbed out: his own copy of every cloth he is made of, thinner and thinner
    const a = s.on('TINY'), was = [];
    a.traverse((o) => { if (o.isMesh) { was.push([o, o.material]); o.material = o.material.clone(); o.material.transparent = true; } });
    s.undo.push(() => was.forEach(([o, m]) => (o.material = m)));
    return (t) => { const k = 0.62 + Math.sin(t * 1.7) * 0.16 - Math.min(0.24, t * 0.03) + (Math.floor(t * 12) % 7 === 0 ? -0.18 : 0); was.forEach(([o]) => (o.material.opacity = k)); if (R() < 0.06) s.bits.burst('scrap', 1, a.position.x + spread(0.2), 1 + R() * 0.8, 0.2, { v: 0.2, up: 0.5, g: 0.3, life: 1.6 }); return true; };
  },
  burn(s) { s.set.burning = 1; const x = -2.9; s.bits.burst('ember', 40, x + 0.05, 0.6, -2.0, { v: 0.9, up: 2.4, g: 1, life: 2.6 }); return (t) => { if (R() < 0.3) s.bits.burst('ember', 1, x, 0.6, -2.0, { v: 0.4, up: 1.6, g: 0.3, life: 1.8 }); if (R() < 0.08) s.bits.burst('scrap', 1, x, 0.9, -1.9, { v: 0.5, up: 1.6, g: 0.4, life: 2.6 }); s.warm = 1 + Math.sin(t * 11) * 0.25; return true; }; },
  brake: (s) => { s.shake = 0.9; return (t) => { const k = Math.exp(-t * 2.6); for (const w in s.cast) off(s, w, Math.sin(t * 7) * 0.24 * k, 0); s.roll = Math.sin(t * 6) * 0.03 * k; return t < 2 || !!(s.roll = 0); }; },
  cableave: (s) => (t) => { off(s, 'CAB', Math.max(0, t - 0.3) ** 2 * 2.6, Math.abs(Math.sin(t * 14)) * 0.012); if (t < 1.5 && R() < 0.4) s.bits.burst('snow', 1, s.on('CAB').position.x - 1.2, 0.15, -0.5, { v: 0.6, up: 0.9 }); return t < 2.8 || !(s.on('CAB').visible = false); },
  away: (s) => (t) => { for (const w of ['VAN', 'TINY', 'SANTA']) off(s, w, Math.max(0, t - 0.2) ** 2 * 2.8, Math.abs(Math.sin(t * 13)) * 0.02); if (t > 0.5 && t < 1.4 && R() < 0.5) s.bits.burst('snow', 2, s.on('VAN').position.x - 1.5, 0.2, -0.5, { v: 0.9, up: 1.2 }); return t < 3 || !(s.on('VAN').visible = s.on('TINY').visible = s.on('SANTA').visible = false); },
  drive(s) { const v = s.on('VAN'); if (v) v.running = 1; return (t) => { const k = ease(t / 2.2); for (const w of ['VAN', 'TINY', 'FRANK', 'MO']) if (w === 'VAN' || s.cast[w]?.pose === 'fly' || s.cast[w]?.pose === 'sit') off(s, w, -8 * (1 - k), Math.abs(Math.sin(t * 11)) * 0.025); return true; }; },
  pagesnow: (s) => { s.bits.burst('page', 30, 0, 4, 0, { r: 4, v: 0.3, up: 0, g: 1.4, flutter: 1, life: 6 }); return () => { if (R() < 0.22) s.bits.burst('page', 1, spread(5), 5, spread(2) - 0.5, { v: 0.2, up: 0, g: 1.4, flutter: 1, life: 8 }); return true; }; },
  punch: (s) => { let hit; return (t) => { const k = t < 0.22 ? t / 0.22 : Math.max(0, 1 - (t - 0.22) / 0.7); off(s, 'FRANK', -0.55 * k, 0); if (t > 0.2) off(s, 'SANTA', -0.55 * ease((t - 0.2) / 0.3) * Math.max(0, 1 - (t - 0.9) / 0.6), 0); if (t > 0.2 && !hit) ((hit = 1), (s.shake = 1.2), s.bits.burst('star', 7, s.on('SANTA').goal.x + 0.2, 1.65, 0.4, { v: 1.2, up: 1.4, g: 2, life: 1.2 })); return t < 1.5; }; },
  ride: (s) => (t) => { off(s, 'TINY', Math.sin(t * 0.9) * 1.7 - 0.6, 0, Math.cos(t * 0.9) * 0.5 - 0.6); const a = s.on('TINY'); a.rig.rotation.z = Math.sin(t * 7) * 0.06 * Math.exp(-t * 0.2); return true; },
  train: (s) => { s.set.running = 1; },
  wreck(s) { let hit; return (t) => { const k = Math.min(1, t / 0.7); off(s, 'SLEIGH', 5 * (1 - k), 4 * (1 - k)); if (k >= 1 && !hit) ((hit = 1), (s.shake = 1.4), s.bits.burst('snow', 90, 1.1, 0.2, 0, { v: 3, up: 2.6, r: 0.7 }), s.bits.burst('gift', 22, 1, 0.7, 0, { v: 2.8, up: 3, r: 0.4, life: 99 })); return t < 0.8; }; },
  door(s) { const d = s.set.door; if (!d) return; return (t) => { const k = t < 3 ? ease(t / 0.7) : 1 - ease((t - 3) / 0.9); d.leaf.rotation.y = 1.25 * k; return t < 4; }; },
  vaultshut: (s) => { s.shake = 0.9; },
  vaultopen: () => {},
};
