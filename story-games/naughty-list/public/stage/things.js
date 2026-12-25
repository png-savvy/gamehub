// Everything on the stage that is not a person: Kevin, the sleigh, cars, a crowd, a penguin. They are placed the same way people are.
import { T, felt, wood, paint, metal, glow, glass, ball, cyl, cone, pill, ring, box, tube, group, put, sign, gift, plane, rnd } from './felt.js';

class Thing extends T.Group {
  constructor(who) { super(); this.who = who; this.goal = { x: 0, y: 0, z: 0 }; this.f = 1; this.seed = Math.random() * 9; }
  place(a, enter, set) {
    this.a = a;
    this.goal.x = a.x;
    this.goal.y = (a.up || 0) + (set.lift ? set.lift(a, this.who) : 0);
    this.goal.z = set.z ? set.z(a, this.who) : (this.depth || 0);
    if (enter) this.position.set(this.goal.x, this.goal.y, this.goal.z);
    this.pose?.(a, set);
  }
  get eye() { return this.goal.y + (this.high || 1); }
  tick(dt, t, step) {
    const dx = this.goal.x - this.position.x;
    if (Math.abs(dx) > 0.02) this.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 1.4);
    this.position.y += (this.goal.y - this.position.y) * Math.min(1, dt * 6);
    this.position.z += (this.goal.z - this.position.z) * Math.min(1, dt * 6);
    if (step) this.live?.(t, dt);
  }
}
class Kevin extends Thing {
  constructor() {
    super('KEVIN');
    this.high = 1.45;
    const f = '#a9744a', d = '#7d5234', c = '#e6cfae';
    this.body = group(pill(0.29, 0.62, f, 0, 0.98, 0, 0, 0, 1.571), ball(0.27, c, 0.02, 0.88, 0, 1.6, 0.8, 0.85), ball(0.1, c, -0.66, 1.12, 0));
    this.neck = group(pill(0.13, 0.36, f, 0.1, 0.17, 0, 0, 0, -0.55), ball(0.15, c, 0.06, 0.05, 0, 1, 1.3, 1));
    this.neck.position.set(0.44, 1.12, 0);
    this.head = group(ball(0.17, f, 0, 0, 0, 1.05, 1, 0.92), ball(0.13, c, 0.17, -0.05, 0, 1.25, 0.85, 0.9), ball(0.05, paint('#2e1c18', 0.35), 0.32, -0.01, 0, 1, 0.8, 1.2));
    this.eyes = [-1, 1].map((s) => { const e = group(ball(0.042, paint('#fbf7ef', 0.35), 0, 0, 0), ball(0.024, paint('#1a1216', 0.2), 0.022, 0, s * 0.014), ball(0.047, f, -0.006, 0.03, 0, 1, 0.8, 1)); e.position.set(0.1, 0.07, s * 0.115); this.head.add(e); return e; });
    this.head.add(ring(0.06, 0.006, paint('#4a2a22'), 0.24, -0.1, 0.06, 0.3, 0.6, 3.6, 2.2));
    for (const s of [-1, 1]) {
      this.head.add(ball(0.06, f, -0.09, 0.07, s * 0.2, 0.6, 0.55, 1.6), tube([[-0.06, 0.13, s * 0.06], [-0.14, 0.32, s * 0.16], [-0.06, 0.5, s * 0.24], [0.02, 0.6, s * 0.2]], 0.021, wood('#c9a878')), tube([[-0.13, 0.3, s * 0.15], [0.03, 0.38, s * 0.19]], 0.017, wood('#c9a878')), tube([[-0.07, 0.48, s * 0.23], [-0.18, 0.58, s * 0.28]], 0.016, wood('#c9a878')));
    }
    this.head.position.set(0.24, 0.42, 0);
    this.neck.add(this.head, ring(0.16, 0.026, '#b8332e', 0.03, 0.08, 0, 1.2, -0.45), ball(0.045, metal('#e8b93c', 0.25), 0.14, -0.04, 0));
    this.legs = [[0.33, 0.13], [0.33, -0.13], [-0.36, 0.13], [-0.36, -0.13]].map(([x, z], i) => { const g = group(pill(0.055, 0.32, d, 0, -0.2, 0), group(pill(0.042, 0.3, d, 0, -0.18, 0), ball(0.06, paint('#33241e'), 0.015, -0.39, 0, 1, 0.7, 0.9))); g.children[1].position.y = -0.38; g.position.set(x, 0.86, z); if (i === 0) g.children[1].add(ring(0.055, 0.02, '#f0e6d2', 0, -0.02, 0, 1.571)); return g; });
    this.rig = group(this.body, this.neck, ...this.legs);
    this.add(this.rig);
  }
  pose(a, set) { this.flying = a.pose === 'fly'; this.face = set.kevin ?? (a.x > 0 ? -1 : 1); this.asleep = a.pose === 'sleep'; if (this.flying) this.face = 1; }
  live(t) {
    const g = t * 7;
    this.rig.rotation.y = this.flying ? -0.12 : this.face > 0 ? -0.45 : Math.PI + 0.45;
    this.legs.forEach((l, i) => { const s = Math.sin(g + (i < 2 ? 0 : 2.4) + (i % 2) * 0.5); l.rotation.z = this.flying ? (i < 2 ? 0.75 : -0.5) + s * 0.5 : Math.abs(this.goal.x - this.position.x) > 0.03 ? s * 0.4 : i === 0 ? 0.06 : 0; l.children[1].rotation.z = this.flying ? -0.7 - s * 0.45 : 0; });
    this.rig.position.y = this.flying ? Math.sin(g) * 0.05 : 0;
    this.neck.rotation.z = Math.sin(t * 0.8 + this.seed) * 0.05 + (this.flying ? 0.12 : 0);
    this.head.rotation.set(0, Math.sin(t * 0.5) * 0.3 + (this.flying ? 0 : -0.25), Math.sin(t * 1.7) * 0.05);
    const b = Math.sin(t * 1.3 + this.seed) > 0.985 || (this.flying && Math.sin(t * 0.7) > 0.4); // he flies with his eyes shut, mostly
    this.eyes.forEach((e) => e.children[2].position.set(-0.004, b ? 0.004 : 0.034, 0));
  }
}
export const sleigh = () => {
  const r = paint('#a8262a', 0.35), g = metal('#dcb24c', 0.3), s = new T.Shape();
  s.moveTo(-0.95, 0.1).lineTo(0.75, 0.1).bezierCurveTo(1.15, 0.12, 1.2, 0.55, 0.95, 0.78).bezierCurveTo(0.85, 0.5, 0.65, 0.42, 0.35, 0.42).lineTo(-0.2, 0.42).bezierCurveTo(-0.5, 0.45, -0.55, 0.95, -0.78, 1.12).bezierCurveTo(-1.1, 0.95, -1.05, 0.4, -0.95, 0.1);
  const o = group();
  for (const z of [-0.46, 0.46]) {
    const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), r);
    m.position.set(0, 0.28, z - 0.025);
    m.castShadow = m.receiveShadow = true;
    o.add(m, tube([[-1.1, 0.07, z], [0.8, 0.07, z], [1.35, 0.2, z], [1.45, 0.5, z], [1.25, 0.62, z]], 0.028, g), cyl(0.02, 0.02, 0.34, g, -0.6, 0.22, z), cyl(0.02, 0.02, 0.34, g, 0.55, 0.22, z), tube([[-0.95, 0.42, z * 1.08], [0.7, 0.42, z * 1.08], [1.0, 0.7, z * 1.08]], 0.016, g));
  }
  o.add(box(1.6, 0.05, 0.9, r, -0.1, 0.42, 0), box(0.09, 0.62, 0.9, r, -0.92, 0.85, 0, 0, 0, 0.15), box(0.42, 0.1, 0.84, '#7a2f36', -0.52, 0.72, 0), box(0.08, 0.36, 0.9, r, 0.96, 0.7, 0, 0, 0, -0.25));
  return o;
};
const toys = (n, seed) => { const g = group(), r = rnd(seed), c = ['#b8332e', '#3f7f58', '#e0a838', '#4a78a8', '#8a5aa0', '#e8dcc4']; g.add(ball(0.5, '#9a6636', -0.95, 1.05, 0, 0.95, 1.05, 0.85)); for (let i = 0; i < n; i++) g.add(put(gift(0.2 + r() * 0.16, 0.16 + r() * 0.14, 0.2 + r() * 0.12, c[Math.floor(r() * 6)], c[Math.floor(r() * 6)]), -0.95 + (r() - 0.5) * 0.9, 1.25 + r() * 0.35, (r() - 0.5) * 0.7, r() * 3)); return g; };
class Sleigh extends Thing {
  constructor() { super('SLEIGH'); this.high = 1.2; this.depth = -0.9; this.rig = group(sleigh(), toys(9, 5)); this.add(this.rig); }
  pose(a) { this.air = a.pose === 'fly' || a.up > 0.3; this.wreck = a.pose === 'wreck'; }
  live(t) { this.rig.rotation.set(0, this.air ? -0.12 : 0.18, this.wreck ? -0.42 : this.air ? Math.sin(t * 1.4) * 0.03 : 0); this.rig.position.y = this.wreck ? 0.2 : this.air ? Math.sin(t * 2) * 0.06 : 0; }
}
const wheel = (x, z, r = 0.3) => group(cyl(r, r, 0.18, paint('#1c1a1c', 0.9), x, r, z, 1.571), cyl(r * 0.5, r * 0.5, 0.2, metal('#a9adb5'), x, r, z, 1.571));
const lights = (x, y, w, c = '#ffe9b0') => [-1, 1].map((s) => cyl(0.1, 0.1, 0.05, glow(c, 1.8), x, y, s * w, 0, 0, 1.571));
class Car extends Thing {
  constructor(who) {
    super(who);
    this.depth = -1.1;
    this.high = 1.2;
    if (who === 'CAB') { const y = paint('#eeb522', 0.35); this.add(box(3.1, 0.55, 1.35, y, 0, 0.62, 0), box(1.7, 0.5, 1.2, y, -0.1, 1.12, 0), box(1.55, 0.36, 1.23, paint('#26303c', 0.15), -0.1, 1.12, 0), ...[-0.8, 0.0, 0.62].map((x) => box(0.09, 0.42, 1.25, y, x, 1.12, 0)), put(sign('TAXI', 0.55, 0.2, { bg: '#fff3c8', fg: '#2a2018' }), -0.1, 1.5, 0.09), box(0.6, 0.24, 0.16, glow('#ffe9a8', 1.1), -0.1, 1.5, 0), sign('■□■□■□■□■□■', 2.6, 0.14, { fg: '#1d1a18' }).translateY(0.72).translateZ(0.69), ...lights(1.56, 0.68, 0.45), ...lights(-1.56, 0.68, 0.45, '#ff5040'), wheel(1.0, 0.6), wheel(1.0, -0.6), wheel(-1.0, 0.6), wheel(-1.0, -0.6)); }
    if (who === 'TRUCK') { const r = paint('#3f6f9a', 0.4); this.add(box(1.2, 0.95, 1.4, r, 0.75, 1.0, 0), box(0.85, 0.45, 1.42, paint('#26303c', 0.15), 0.78, 1.25, 0), box(0.7, 0.45, 1.4, r, 1.55, 0.72, 0), box(1.7, 0.1, 1.4, r, -0.7, 0.6, 0), box(1.7, 0.34, 0.07, r, -0.7, 0.82, 0.68), box(1.7, 0.34, 0.07, r, -0.7, 0.82, -0.68), box(0.07, 0.34, 1.4, r, -1.55, 0.82, 0), ...lights(1.92, 0.75, 0.5), wheel(1.4, 0.62, 0.36), wheel(1.4, -0.62, 0.36), wheel(-1.0, 0.62, 0.36), wheel(-1.0, -0.62, 0.36), put(gift(0.4, 0.3, 0.35), -0.4, 0.65, 0), put(gift(0.3, 0.4, 0.3, '#3f7f58'), -0.95, 0.65, 0.2)); }
    if (who === 'VAN') { // cut open along the side, so whoever is in it can be seen
      const c = paint('#d9d3c2', 0.5), r = paint('#a8302a', 0.5);
      this.add(box(3.5, 0.62, 0.08, c, 0, 0.66, 0.72), box(3.5, 0.13, 0.1, r, 0, 0.88, 0.72), box(3.5, 0.1, 1.5, c, 0, 0.4, 0), box(3.5, 1.4, 0.08, paint('#b9b3a2'), 0, 1.1, -0.72), box(3.6, 0.1, 1.55, c, 0, 2.02, 0), box(0.09, 1.65, 1.5, c, -1.72, 1.2, 0), ...[-1.7, -0.35, 1.1, 1.72].map((x) => box(0.08, 1.1, 0.08, c, x, 1.5, 0.7)), box(0.5, 0.42, 1.45, c, 1.98, 0.62, 0), ...lights(2.24, 0.68, 0.5), wheel(1.25, 0.66, 0.33), wheel(1.25, -0.66, 0.33), wheel(-1.15, 0.66, 0.33), wheel(-1.15, -0.66, 0.33), sign('DOYLE  BOOKS', 2.5, 0.28, { fg: '#7a201c' }).translateY(0.63).translateZ(0.77));
    }
  }
  live(t) { this.children[0].position.z += 0; this.rotation.z = this.running ? Math.sin(t * 20) * 0.004 : 0; }
}
export const penguin = (s = 1) => put(group(pill(0.18, 0.28, '#2b2f3e', 0, 0.36, 0), ball(0.17, '#f3efe6', 0, 0.32, 0.055, 0.85, 1.35, 0.85), ball(0.15, '#2b2f3e', 0, 0.68, 0), ball(0.05, '#f3efe6', -0.06, 0.69, 0.115, 1, 1.3, 0.5), ball(0.05, '#f3efe6', 0.06, 0.69, 0.115, 1, 1.3, 0.5), ball(0.017, paint('#111'), -0.05, 0.7, 0.145), ball(0.017, paint('#111'), 0.05, 0.7, 0.145), cone(0.035, 0.11, '#e8973a', 0, 0.65, 0.19, 1.571), pill(0.045, 0.2, '#2b2f3e', -0.2, 0.4, 0, 0, 0, -0.35), pill(0.045, 0.2, '#2b2f3e', 0.2, 0.4, 0, 0, 0, 0.35), ball(0.06, '#e8973a', -0.08, 0.03, 0.07, 1, 0.4, 1.5), ball(0.06, '#e8973a', 0.08, 0.03, 0.07, 1, 0.4, 1.5), ring(0.12, 0.03, '#b8332e', 0, 0.56, 0, 1.571)), 0, 0, 0, 0, s);
class Penguin extends Thing {
  constructor() { super('PENGUIN'); this.high = 0.75; this.rig = penguin(1.15); this.add(this.rig); }
  live(t) { this.rig.rotation.set(0, -0.5 + Math.sin(t * 0.6) * 0.25, Math.sin(t * 2.2) * 0.05); }
}
// Fifty people from a bag of clothes pegs, or as many penguins
class Crowd extends Thing {
  constructor() { super('CROWD'); this.high = 1.2; this.bags = {}; }
  pose(a) {
    const kind = ['line', 'penguins'].includes(a.pose) ? a.pose : 'crowd';
    this.angry = a.pose === 'angry';
    for (const k in this.bags) this.bags[k].visible = k === kind;
    if (this.bags[kind]) return;
    const g = (this.bags[kind] = group()), r = rnd(kind.length * 31), coats = ['#a8443a', '#3f6f8a', '#d0a040', '#5a7a4c', '#7a4f80', '#4a4a58', '#c07a4a', '#8a9aa8'], skins = ['#eac0a0', '#c98f68', '#8d5a3c', '#6b4330'];
    const spots = kind === 'line' ? Array.from({ length: 13 }, (_, i) => [-i * 0.5 + 0.2, -0.5 - (i % 2) * 0.25]) : Array.from({ length: kind === 'penguins' ? 46 : 64 }, () => [(r() - 0.5) * 13, -1.7 - r() * 7]);
    for (const [x, z] of spots) {
      if (kind === 'penguins') { const p = penguin(0.8 + r() * 0.4); p.position.set(x, 0, z); g.add(p); continue; }
      const h = 1.05 + r() * 0.35, c = coats[Math.floor(r() * 8)], p = group(cyl(0.13, 0.24, h * 0.85, c, 0, h * 0.43, 0), ball(0.17, skins[Math.floor(r() * 4)], 0, h, 0), ball(0.178, coats[Math.floor(r() * 8)], 0, h + 0.05, -0.015, 1, 0.85, 1), ball(0.016, paint('#1a1216'), -0.055, h, 0.155), ball(0.016, paint('#1a1216'), 0.055, h, 0.155), pill(0.045, 0.28, c, -0.2, h * 0.55, 0.05, -0.3, 0, -0.15), pill(0.045, 0.28, c, 0.2, h * 0.55, 0.05, -0.3, 0, 0.15));
      p.position.set(x, 0, z);
      p.rotation.y = kind === 'line' ? 1.2 : (r() - 0.5) * 1.2 - x * 0.08;
      g.add(p);
    }
    this.add(g);
  }
  live(t) {
    for (const g of Object.values(this.bags)) if (g.visible) g.children.forEach((p, i) => { p.position.y = Math.max(0, Math.sin(t * (this.angry ? 9 : 2.4) + i * 1.7)) * (this.angry ? 0.1 : this.sing ? 0.09 : 0.025); p.rotation.z = Math.sin(t * 1.9 + i * 2.1) * (this.angry ? 0.12 : this.sing ? 0.1 : 0.03); });
  }
}
export const make = (who) => new ({ KEVIN: Kevin, SLEIGH: Sleigh, PENGUIN: Penguin, CROWD: Crowd }[who] || Car)(who);
