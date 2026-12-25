// What people hold, and everybody and everything in the cast that is not a person: reindeer, cars, a sleigh, a crowd.
// HELD things are drawn around the hand (0, 0). Every Thing stands on 0 and faces right.
import { K, HAND, el, rect, round, poly, rnd, starpath } from './ink.js';

const wheel = (p, x, y, r, a) => p.fill(el(x, y, r), K.black).fill(el(x, y, r * 0.55), K.cream).at(x, y, () => p.line(`M${-r * 0.45} 0L${r * 0.45} 0M0 ${-r * 0.45}L0 ${r * 0.45}`, r * 0.12, K.steel), { r: a * 57 });
export const giftbox = (p, x, y, w, h, c = K.red, b = K.cream) => p.sh(rect(x - w / 2, y - h, w, h), c, 'l', 0.5).fill(rect(x - w * 0.09, y - h, w * 0.18, h), b).fill(`M${x} ${y - h}Q${x - w * 0.36} ${y - h - w * 0.34} ${x - w * 0.3} ${y - h}ZM${x} ${y - h}Q${x + w * 0.36} ${y - h - w * 0.34} ${x + w * 0.3} ${y - h}Z`, b);
export const horse = (p, s = 1, x = 0, y = 0) => p.at(x, y, () => p
  .line('M-34 -4Q0 12 36 -6', 4, K.red).line('M-16 -22L-20 0M14 -22L20 0', 5, K.rust)
  .sh('M-22 -36Q-2 -30 12 -38L22 -62Q28 -72 38 -62L48 -54Q48 -46 40 -46L32 -48Q28 -24 18 -18L-18 -18Q-28 -24 -22 -36Z', K.tan, 'l', 0.5)
  .fill('M12 -38L20 -62Q26 -74 30 -70L22 -50L17 -36Z', K.red).line('M-22 -34Q-34 -30 -30 -14', 5, K.red).fill('M-8 -34L10 -36L8 -25L-6 -24Z', K.teal).fill(el(35, -58, 1.8), K.dark), { s });
export const bear = (p, x, y, s = 1, c = K.tan) => p.at(x, y, () => p.sh(el(0, -11, 11, 12), c, 'l', 0.45).fill(el(-8, -36, 4) + el(8, -36, 4), c).sh(el(0, -28, 10), c, 'l', 0.4).fill(el(0, -25, 4.4, 3.4), K.cream).fill(el(-3.6, -30, 1.4) + el(3.6, -30, 1.4) + el(0, -26.4, 1.5), K.dark), { s });
const sheet = (p, w = 17, h = 22) => p.fill(poly(-w / 2, -h, w / 2, -h - 1, w / 2 + 1, 0, -w / 2 + 1, 1), K.cream).line(`M${-w / 2 + 3} ${-h + 5}L${w / 2 - 3} ${-h + 5}M${-w / 2 + 3} ${-h + 9}L${w / 2 - 5} ${-h + 9}M${-w / 2 + 3} ${-h + 13}L${w / 2 - 3} ${-h + 13}M${-w / 2 + 3} ${-h + 17}L${w / 2 - 8} ${-h + 17}`, 0.9, K.rust);
export const bigbook = (p, s = 1) => p.at(0, 0, () => p.sh(round(-22, -46, 44, 52, 3), K.red, 'l', 0.6).fill(rect(18, -43, 5, 46), K.cream).fill(rect(-22, -46, 7, 52), '#8c2a2c').line(rect(-11, -40, 25, 40), 1.1, K.must).text('NAUGHTY\nLIST', 1.5, -22, 6.2, K.must, { fit: 21, gap: 1.2 }), { s });

export const HELD = {
  page: (p) => p.at(3, 4, () => sheet(p), { r: 8 }),
  mug: (p) => p.fill(el(8, -4, 4.6), K.cream).fill(el(8, -4, 2.6), K.red).fill('M-7 -13L7 -13L5.6 4L-5.6 4Z', K.red).fill(rect(-7, -13, 14, 2.6), K.cream).line('M-2 -18Q-5 -22 -2 -26M3 -18Q0 -22 3 -26', 1, K.cream),
  book: (p) => p.at(-2, 14, () => bigbook(p, 0.78)),
  album: (p) => p.at(-2, 12, () => p.sh(round(-20, -34, 38, 38, 2), K.teal, 'l', 0.6).fill(rect(-11, -25, 20, 15), K.cream).fill(starpath(-1, -17, 5), K.red)),
  lantern: (p) => p.line('M-5 6Q0 -4 5 6', 1.2, K.dark).fill('M-7 8L7 8L9 26L-9 26Z', K.must).fill(el(0, 18, 4, 5), '#fff3c4').fill(rect(-8, 5, 16, 3.4) + rect(-10, 25, 20, 4), K.dark),
  bat: (p) => p.at(0, 0, () => p.fill('M-2.2 8L2.2 8L4.6 -52Q0 -58 -4.6 -52Z', K.tan), { r: 24 }),
  keys: (p) => p.line(el(0, 3, 5), 1.4, K.must).line('M-2 8L-5 20M2 8L6 19', 2, K.must).fill(el(-5, 20, 2.6) + el(6, 19, 2.6), K.must),
  gift: (p) => giftbox(p, 0, 11, 34, 26),
  sack: (p) => p.sh('M-6 -14Q-32 2 -27 26Q0 40 28 26Q34 2 8 -14L12 -24L-10 -24Z', K.tan, 'l', 0.6).line('M-8 -13Q1 -10 10 -13', 2.4, K.red),
  phone: (p) => p.fill(round(-4, -14, 8.5, 18, 1.6), K.dark).fill(rect(-2.6, -12, 5.6, 12), K.sky),
  torch: (p) => p.fill('M10 -5L120 -34L120 32L10 5Z', '#f4e7c944').fill(rect(-8, -3, 16, 6), K.dark).fill('M8 -3L14 -6L14 6L8 3Z', K.must),
  pie: (p) => p.fill('M-20 0L20 0L15 9L-15 9Z', K.steel).sh('M-22 0Q0 -17 22 0Z', K.tan, 'l', 0.4).line('M-7 -5L-4 -9M1 -6L3 -10M9 -4L10 -7', 1.3, K.brown),
  plate: (p) => p.fill('M-19 0Q0 9 19 0Z', K.cream).fill(el(-4, -2, 8, 4), K.rust).fill(el(7, -2, 5, 3.4), K.green),
  pot: (p) => p.sh('M-22 -12L22 -12L18 16L-18 16Z', K.night, 'l', 0.5).fill(rect(-25, -16, 50, 5), K.must).line('M-6 -21Q-10 -27 -6 -33M5 -21Q1 -27 5 -33', 1.4, K.cream),
  tap: (p) => p.fill('M-5 -4L8 -4Q14 -4 14 4L14 9L8 9L8 3L-5 3Z', K.steel).fill(rect(-1, -9, 3, 5) + rect(-4, -11, 9, 2.6), K.red),
  toolbox: (p) => p.line('M-9 1Q0 -8 9 1', 2.6, K.dark).sh(rect(-21, 2, 42, 21), K.red, 'l', 0.6).fill(rect(-21, 9, 42, 2.4), K.cream).fill(rect(-3, 7, 6, 6), K.must),
  pen: (p) => p.at(0, 0, () => p.fill('M-1.4 -15L1.4 -15L1.4 5L0 9L-1.4 5Z', K.red), { r: 24 }),
  brush: (p) => p.at(0, 0, () => p.fill(rect(-1.3, -22, 2.6, 26), K.tan).fill('M-2.6 -22L2.6 -22L1.6 -32L-1.6 -32Z', K.red), { r: 18 }),
  scanner: (p) => p.fill('M-3 -2L4 -2L4 12L-2 12Z', K.dark).fill('M-6 -10L14 -10L14 -2L-6 -2Z', K.steel).line('M14 -6L60 2', 1, K.red),
  sign: (p) => p.fill(rect(-1.4, -44, 2.8, 56), K.brown).fill(rect(-26, -72, 52, 32), K.cream).text('DAD\nTHIS WAY', 0, -57, 9.5, K.red, { fit: 46 }),
  horse: (p) => horse(p, 0.66, 0, 18),
  ice: (p) => p.fill('M-9 -8L5 -11L10 2L-4 8Z', K.ice).fill('M-9 -8L5 -11L3 -4L-6 -2Z', K.cream),
  bike(p, a = 0) { wheel(p, -30, -20, 20, a); wheel(p, 34, -20, 20, a); p.line('M-30 -20L-8 -48L24 -48L6 -20L-30 -20M-8 -48L6 -20M34 -20L24 -48L20 -64M-8 -48L-12 -58', 3.4, K.red).line('M12 -66L28 -62M-20 -59L-4 -59', 4, K.dark).fill(el(24, -50, 3), K.must); },
};

// ---------- animals ----------
const deer = (p, st) => {
  const t = st.t, gallop = st.pose === 'fly', w = st.walk, leg = (x, k) => { const s = gallop ? Math.sin(t * 7 + k) : w * Math.sin(k); p.line(`M${x} -62L${x + (gallop ? 14 * s + 6 : 7 * s)} ${gallop ? -34 : -30}L${x + (gallop ? 34 * s + 4 : 12 * s)} ${gallop ? -12 + Math.abs(s) * 6 : 0}`, 6.4, K.rust); };
  leg(-30, 0); leg(26, 1.4);
  p.sh('M-44 -92Q-50 -58 -26 -54L26 -54Q44 -58 42 -88Q20 -100 -10 -96Q-34 -100 -44 -92Z', K.tan, 'l', 0.6, K.brown);
  p.fill(el(-46, -90, 6, 8), K.cream);
  leg(-20, 2.4); leg(34, 3.8);
  p.fill('M-22 -97Q0 -104 20 -98L22 -76Q0 -72 -24 -78Z', K.red).line('M-23 -80Q0 -74 21 -79', 2, K.must);
  p.at(40, -86, () => {
    p.sh('M-14 8Q-10 -30 6 -46L24 -40Q16 -10 6 14Z', K.tan, 'l', 0.4, K.brown).fill('M-10 -8Q0 0 14 -8L12 1Q0 8 -12 2Z', K.red).fill(el(2, 5, 4), K.must);
    p.at(12, -44, () => {
      p.line('M-6 -14Q-16 -34 -8 -50M-11 -28L-24 -36M-12 -38L-2 -46M6 -15Q12 -32 26 -42M12 -27L6 -40M17 -34L30 -32', 3.6, K.brown);
      p.fill('M-12 -10Q-26 -16 -28 -8Q-20 -2 -10 -4Z', K.tan).sh('M-14 2Q-16 -18 4 -18Q18 -16 40 -4Q46 6 34 10Q10 14 -4 12Q-12 10 -14 2Z', K.tan, 'l', 0.4, K.brown).fill(el(39, -1, 6.4, 5.6), K.red);
      const shut = Math.sin(t * 1.3) > 0.96, wide = gallop ? 1.2 : 1;
      if (shut) p.line('M0 -6Q5 -3 10 -6', 1.6); else p.fill(el(4, -8, 6 * wide), K.cream).fill(el(14, -8, 5 * wide), K.cream).fill(el(6 + st.look, -7, 2.6) + el(15 + st.look, -7, 2.4), K.dark);
      p.line(gallop ? 'M-4 -18L8 -17M12 -16L20 -14' : 'M-3 -16L6 -18M11 -17L19 -14', 1.8, K.brown).line('M20 7Q28 9 34 5', 1.6, K.brown);
    }, { r: st.nod });
  }, { r: st.nod * 0.6 });
};
export const DEER = deer;
const penguin = (p, t, s = 1) => p.at(0, 0, () => p.fill('M-13 0L-4 0L-6 -5ZM4 0L14 0L8 -5Z', K.must).sh('M0 -66Q-20 -64 -18 -40Q-24 -8 -10 -3L10 -3Q24 -8 18 -40Q20 -64 0 -66Z', K.dark, 'r', 0.4, K.steel).fill('M2 -44Q-10 -44 -10 -22Q-8 -5 2 -5Q13 -5 14 -22Q14 -44 2 -44Z', K.cream).line(`M-17 -38Q-27 -24 ${-24 + Math.sin(t * 5) * 4} -14M17 -38Q26 -24 ${23 - Math.sin(t * 5) * 4} -14`, 6, K.dark).fill(el(0, -54, 4.4) + el(10, -54, 4), K.cream).fill(el(1.5, -54, 1.8) + el(11, -54, 1.7), K.dark).fill('M4 -50L18 -47L4 -44Z', K.must), { r: Math.sin(t * 3) * 4, s });

// ---------- vehicles: `low` is drawn behind whoever rides, `top` in front ----------
const glass = '#33545c';
const SLEIGH = {
  low: (p) => p.fill('M-104 -44Q-120 -92 -96 -104L-84 -52L70 -52L74 -40L-100 -40Z', '#8c2a2c').at(-68, -58, () => HELD.sack(p), { s: 1.7 }),
  top(p) { p.line('M-108 -4L92 -4Q122 -6 118 -34M-70 -18L-70 -4M50 -18L50 -4', 5, K.must).sh('M-106 -54Q-60 -64 -20 -52Q30 -36 58 -56Q76 -74 92 -70Q104 -62 96 -48Q84 -18 40 -16L-64 -16Q-100 -18 -106 -54Z', K.red, 'b', 0.6).line('M-98 -50Q-60 -56 -20 -45Q30 -28 62 -50Q78 -64 90 -62', 2.6, K.must).at(-16, -30, () => p.fill(starpath(0, 0, 9, 8, 0.4), K.must)); },
};
const VAN = {
  low: (p) => p.fill(rect(-118, -164, 236, 100), glass),
  top(p, st) { p.sh('M-134 -30L-134 -166Q-134 -182 -118 -182L92 -182Q106 -182 112 -168L132 -90Q146 -84 148 -66L148 -24L-134 -24Z' + 'M-22 -88L-22 -166L-116 -166L-116 -88ZM110 -88L92 -166L-6 -166L-6 -88Z', K.cream, 'l', 0.45, K.brown).fill(rect(-134, -74, 278, 14), K.red).line('M-14 -178L-14 -28M-134 -28L146 -28', 1.6, K.dark).fill(el(140, -52, 6, 8), K.must).fill(rect(-140, -34, 290, 8), K.steel).line('M20 -52L36 -52', 3, K.dark); wheel(p, -82, -22, 23, st.spin); wheel(p, 92, -22, 23, st.spin); },
};
const CAB = {
  low: (p) => p.fill(rect(-70, -104, 130, 46), glass),
  top(p, st) { p.fill(rect(-22, -132, 44, 14), K.cream).text('TAXI', 0, -121, 11, K.dark).sh('M-142 -26L-140 -62Q-136 -72 -96 -74L-72 -112Q-66 -118 -54 -118L44 -118Q56 -118 64 -110L92 -74Q142 -70 146 -52L146 -26Z' + 'M-6 -76L-6 -108L-54 -108L-76 -76ZM76 -76L52 -108L6 -108L6 -76Z', K.must, 'l', 0.5, K.rust).fill(Array.from({ length: 18 }, (_, i) => rect(-130 + i * 15, i % 2 ? -56 : -49, 7.5, 7)).join(''), K.dark).fill(el(140, -48, 6, 7), K.cream).fill(rect(-146, -32, 296, 8), K.steel).line('M0 -74L0 -34M16 -64L28 -64', 1.8, K.dark); wheel(p, -84, -22, 22, st.spin); wheel(p, 88, -22, 22, st.spin); },
};
const TRUCK = {
  low() {},
  top(p, st) { p.sh('M-140 -30L-140 -70L-14 -70L-14 -122Q-12 -132 0 -132L56 -132Q66 -132 72 -122L86 -80Q138 -78 142 -58L142 -30Z', K.teal, 'l', 0.55).fill('M0 -84L0 -120L54 -120L70 -84Z', glass); for (let i = 0; i < 4; i++) giftbox(p, -118 + i * 28, -70, 26, 20 + (i % 2) * 12, [K.red, K.must, K.green, K.coral][i]); p.fill(rect(-146, -34, 292, 7), K.steel).fill(el(136, -52, 6), K.must); wheel(p, -92, -22, 23, st.spin); wheel(p, 92, -22, 23, st.spin); },
};

// ---------- a crowd: many small people cut from the same few shapes ----------
const COATS = [K.red, K.teal, K.must, K.navy, K.green, K.coral, K.plum], SKINS = ['#efb799', '#84492f', '#c98a5c', '#f6cfb4', '#5f3826'], HAIR = [K.brown, K.dark, K.rust, K.must, '#c9c5b2'];
function passer(p, i, t, o) {
  const kid = o.kids && i % 3 !== 2, h = kid ? 74 + (i % 4) * 7 : 122 + ((i * 7) % 5) * 6, c = COATS[(i * 3 + 1) % 7], s = SKINS[(i * 2) % 5], hr = kid ? 14 : 15.5, ty = -h + hr * 2, open = o.sing ? Math.max(0, Math.sin(t * 7 + i)) * 4 : 0, hop = o.angry ? Math.abs(Math.sin(t * 6 + i * 2)) * 5 : o.sing ? Math.sin(t * 3 + i) * 1.6 : 0;
  p.at(0, -hop, () => {
    p.line(`M-6 -22L-6 0M6 -22L6 0`, 6, K.dark);
    p.sh(`M-9 ${ty}Q-22 ${ty + 8} -21 -16L21 -16Q22 ${ty + 8} 9 ${ty}Z`, c, 'l', 0.55);
    if (o.angry) p.line(`M16 ${ty + 10}Q34 ${ty} 26 ${ty - 26 - Math.sin(t * 8 + i) * 6}`, 7, c).fill(el(26, ty - 30 - Math.sin(t * 8 + i) * 6, 5), s);
    p.sh(el(0, -h + hr, hr * 0.94, hr), s, 'l', 0.3, K.brown);
    const y = -h + hr;
    if (i % 3) p.fill(`M${-hr} ${y - 3}Q${-hr} ${y - hr * 1.6} 0 ${y - hr * 1.6}Q${hr} ${y - hr * 1.6} ${hr} ${y - 3}Z`, COATS[(i * 5) % 7]).fill(rect(-hr - 1, y - 6, hr * 2 + 2, 4.6), K.cream).fill(el(0, y - hr * 1.65, 3.6), K.cream);
    else p.fill(`M${-hr} ${y + 1}Q${-hr * 1.1} ${y - hr * 1.25} 0 ${y - hr * 1.2}Q${hr * 1.1} ${y - hr * 1.25} ${hr} ${y + 1}Q${hr * 0.5} ${y - hr * 0.6} 0 ${y - hr * 0.5}Q${-hr * 0.6} ${y - hr * 0.6} ${-hr} ${y + 1}Z`, HAIR[i % 5]);
    p.fill(el(-3, y + 1, 1.7) + el(7, y + 1, 1.7), K.dark).fill(el(3, y + 5, 2), K.coral);
    if (o.angry) p.line(`M-7 ${y - 4}L0 ${y - 1.4}M4 ${y - 1.4}L11 ${y - 4}`, 1.6).fill(el(3, y + 9.4, 3.4, 2.4), K.dark);
    else if (open) p.fill(el(3, y + 9, 2.4, 1 + open * 0.7), K.dark);
    else p.line(`M0 ${y + 8.6}Q3 ${y + 10.6} 6.4 ${y + 8.4}`, 1.2);
  });
}
const CROWDS = {
  line: (n) => Array.from({ length: 6 }, (_, i) => [-100 + i * 40, 0, i]),
  many: () => Array.from({ length: 26 }, (_, i) => [((i * 47) % 380) * 1.7 - 320, -34 + (i % 3) * 14 - (i < 13 ? 16 : 0), i]).sort((a, b) => a[1] - b[1]),
  penguins: () => Array.from({ length: 13 }, (_, i) => [((i * 53) % 300) * 1.9 - 280, -40 + (i % 3) * 14, i]).sort((a, b) => a[1] - b[1]),
};

export class Thing {
  constructor(who) { Object.assign(this, { who, visible: false, x: 0, y: 0, dx: 0, dy: 0, rot: 0, alpha: 1, face: 1, goal: { x: 0, y: 0 }, t: 0, st: { t: 0, spin: 0, walk: 0, nod: 0, look: 1 } }); }
  place(a, enter, set) { this.a = a; this.goal = { x: a.x, y: set.lift?.(a, this.who) || 0 }; this.set = set; if (enter) this.x = a.x; this.y = this.goal.y; }
  get eye() { return this.goal.y + ({ KEVIN: 1.3, PENGUIN: 0.55, SLEIGH: 0.8, CROWD: 1.2 }[this.who] || 1.1); }
  tick(dt, t, o) {
    const d = this.goal.x - this.x, m = Math.sign(d) * Math.min(Math.abs(d), dt * 2);
    this.x += m;
    this.t = t;
    Object.assign(this.st, { t, pose: this.a.pose, walk: Math.abs(m) > 0.001 ? Math.sin(t * 11) : 0, spin: this.st.spin + (m + (this.running ? dt * 6 : 0) + (this.dx - (this.was || 0))) / 0.22, nod: Math.sin(t * 1.4) * 4 + (this.a.pose === 'look' ? -4 : 0), look: 1.4 });
    this.was = this.dx;
    if (this.who === 'KEVIN' && o.side && this.a.pose !== 'fly') this.face = o.side;
    else if (this.who === 'PENGUIN') this.face = o.side || 1;
    else this.face = 1;
  }
  at(p, f) { p.at((this.x + this.dx) * 100, -(this.y + this.dy) * 100, f, { sx: this.face, r: (this.rot * 180) / Math.PI, a: this.alpha }); }
  low(p) { const v = { SLEIGH, VAN, CAB, TRUCK }[this.who]; if (v) this.at(p, () => v.low(p, this.st), 0); }
  draw(p) {
    const { who, st, t } = this;
    if (who === 'SLEIGH' && this.a.pose === 'wreck') return this.at(p, () => p.at(0, 14, () => (SLEIGH.low(p), SLEIGH.top(p)), { r: 15 }).sh('M-130 6Q-90 -22 -40 -10Q20 -34 70 -14Q120 -24 150 6Z', '#fff9e8', 'b', 0.4, K.pale).line('M-60 -2L-96 -20M60 -4L92 -26', 5, K.must));
    const v = { SLEIGH, VAN, CAB, TRUCK }[who];
    if (v) return this.at(p, () => v.top(p, st));
    if (who === 'KEVIN') return this.at(p, () => deer(p, st));
    if (who === 'PENGUIN') return this.at(p, () => penguin(p, t));
    const pose = this.a.pose, list = CROWDS[pose === 'line' ? 'line' : pose === 'penguins' ? 'penguins' : 'many']();
    this.at(p, () => list.forEach(([x, y, i]) => p.at(x, y, () => (pose === 'penguins' ? penguin(p, t + i, 0.95) : passer(p, i, t, { angry: pose === 'angry', sing: this.sing, kids: pose === 'line' && this.set.kind === 'store' })), { sx: i % 2 ? -1 : 1 })));
  }
}
// The sleigh and its reindeer, far away and very small
export const farsleigh = (p, t) => { for (let i = 0; i < 4; i++) p.at(150 + i * 105, 10 + Math.sin(t * 2 + i) * 5, () => deer(p, { t: t + i * 0.4, pose: 'fly', walk: 0, nod: 0, look: 1 })); SLEIGH.low(p); SLEIGH.top(p); p.line('M90 -50L560 -70', 2.4, K.must); };
export function copter(p, t, c = K.plum) { p.fill(rect(-120, -46, 90, 9), c).fill('M-124 -66L-108 -66L-104 -36L-120 -40Z', c).sh('M-50 -50Q-40 -80 10 -80Q64 -76 66 -36Q60 -12 10 -12Q-40 -14 -50 -50Z', c, 'b', 0.5).fill('M14 -72Q54 -70 58 -40L14 -40Z', K.sky).line('M-30 -12L-34 0M34 -12L38 0M-46 0L56 0', 4, K.dark).line('M4 -80L4 -92', 4, K.dark); const w = 90 * Math.abs(Math.cos(t * 31)) + 14; p.line(`M${4 - w} -93L${4 + w} -93`, 3.4, K.dark); }
