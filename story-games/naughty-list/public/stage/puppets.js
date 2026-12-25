// The cast. Each is a wire skeleton in felt clothes, moved twelve times a second the way a hand would move it.
import { T, felt, wood, paint, metal, glow, ball, cyl, cone, pill, ring, lathe, box, tube, plane, group, put, print, canvas, mesh, sign, gift, HAND } from './felt.js';

const SKIN = { pale: '#eac0a0', rosy: '#e8ae90', tan: '#c98f68', brown: '#8d5a3c', deep: '#6b4330' };
// h: metres. w: how wide. big: size of the head. Everything else is cloth.
const CAST = {
  TINY: { h: 2.0, w: 0.21, skin: 'pale', top: '#3f8a5a', trim: '#f4ead2', legs: '#d8b04a', shoe: '#8a3b2c', hair: ['mop', '#b4763a'], hat: 'elf', nose: 0.034, brow: '#8f5a2a', stripes: '#d8b04a' },
  HAZEL: { h: 0.86, w: 0.14, big: 1.3, skin: 'rosy', top: '#a8455a', trim: '#f4ead2', legs: '#5a3a4a', shoe: '#40302e', hair: ['bun', '#e6e2dc'], ears: 1, glasses: '#c9a24a', skirt: 1, nose: 0.03, brow: '#cfc9c0' },
  SANTA: { h: 1.82, w: 0.34, skin: 'rosy', top: '#b32d2b', trim: '#f6f0e4', legs: '#a32826', shoe: '#2a2422', hair: ['bald', '#f3efe8'], beard: '#f6f3ee', hat: 'santa', nose: 0.045, brow: '#f3efe8', belt: 1, glasses: '#d3b25a' },
  FRANK: { h: 1.74, w: 0.23, skin: 'rosy', top: '#efe9dc', trim: '#efe9dc', sleeve: '#39455c', legs: '#39455c', shoe: '#1f1b1c', hair: ['ring', '#9a958d'], tash: '#a39d94', nose: 0.05, brow: '#8b857c', tie: '#8e2430', vest: '#39455c' },
  YOUNG: { h: 1.74, w: 0.2, skin: 'rosy', top: '#efe9dc', trim: '#efe9dc', sleeve: '#8a5a3a', legs: '#4a4038', shoe: '#2e2824', hair: ['mop', '#4a3426'], nose: 0.046, brow: '#3a2a20', tie: '#3f6f9a', vest: '#8a5a3a' }, // Frank, thirty years ago
  ANNA: { h: 1.92, w: 0.18, skin: 'pale', top: '#d9a02c', trim: '#f4ead2', legs: '#5a6a48', shoe: '#7a4a2e', hair: ['long', '#b4763a'], nose: 0.032, brow: '#8f5a2a', lips: '#b2524a' },
  MO: { h: 1.3, w: 0.155, big: 1.14, skin: 'brown', top: '#e0a030', trim: '#c9541f', legs: '#39507a', shoe: '#d8d2c6', hair: ['puffs', '#2a1d18'], nose: 0.026, brow: '#2a1d18', scarf: '#c9472f' },
  KROLL: { h: 1.72, w: 0.17, skin: 'pale', top: '#5b3a78', trim: '#e6dcc6', legs: '#2c2430', shoe: '#1f1a22', hair: ['bob', '#e9e5dd'], nose: 0.03, brow: '#5a5058', skirt: 1, pearls: 1, lips: '#a32438', fur: '#efe6d6' },
  DEE: { h: 1.66, w: 0.23, skin: 'tan', top: '#c0622d', trim: '#f0d9a0', legs: '#3a4a5c', shoe: '#33291f', hair: ['curls', '#4a2f26'], hat: 'cap', nose: 0.034, brow: '#3b2720', scarf: '#3f7f78', lips: '#a3493f' },
  PELL: { h: 1.78, w: 0.23, skin: 'tan', top: '#2c3f68', trim: '#1f2c4a', legs: '#263657', shoe: '#1c1a1c', hair: ['short', '#7a6a5a'], hat: 'police', nose: 0.042, brow: '#6a5a4a', badge: 1 },
  CAROL: { h: 1.64, w: 0.185, skin: 'rosy', top: '#4f8f8a', trim: '#f0e6d2', legs: '#5c5048', shoe: '#3a2c26', hair: ['long', '#b9794a'], nose: 0.028, brow: '#96603a', lips: '#b2524a' },
  ELF: { h: 0.8, w: 0.13, big: 1.3, skin: 'tan', top: '#c9832c', trim: '#7a3b28', legs: '#4a7a55', shoe: '#7a3b28', hair: ['mop', '#d06a2c'], ears: 1, hat: 'elf', nose: 0.036, brow: '#a34d1c', apron: '#7a5a40' },
  KID: { h: 1.08, w: 0.14, big: 1.2, skin: 'pale', top: '#d2566a', trim: '#f6e8d8', legs: '#f0e4d4', shoe: '#7a2f3a', hair: ['plaits', '#d9a04a'], nose: 0.02, brow: '#b27f34', skirt: 1 },
  INGRID: { h: 1.06, w: 0.14, big: 1.2, skin: 'pale', top: '#e6dff0', trim: '#b9a8d8', legs: '#e6dff0', shoe: '#d98a9a', hair: ['plaits', '#efd9a0'], nose: 0.02, brow: '#cfae6a', skirt: 1 },
  ROBBER: { h: 1.82, w: 0.24, skin: 'pale', top: '#3c3c44', trim: '#2a2a30', legs: '#4a4a52', shoe: '#222', hair: ['short', '#5a4632'], hat: 'beanie', nose: 0.045, brow: '#4a3828' },
  BARB: { h: 1.68, w: 0.25, skin: 'rosy', top: '#b8433a', trim: '#2e2a2a', legs: '#48607c', shoe: '#6a4a2e', hair: ['curls', '#c9c2b4'], hat: 'trapper', nose: 0.034, brow: '#a89f90', check: 1 },
  PETRA: { h: 1.52, w: 0.24, skin: 'tan', top: '#7a5a8c', trim: '#e8d9b8', legs: '#4c3a50', shoe: '#33262e', hair: ['bun', '#7b7370'], nose: 0.045, brow: '#5a5250', skirt: 1, glasses: '#c9a24a', pearls: 1 },
  GUARD: { h: 1.7, w: 0.22, skin: 'deep', top: '#4c5a34', trim: '#2f3820', legs: '#38422a', shoe: '#1e1e1a', hair: ['bob', '#241a18'], hat: 'police', nose: 0.034, brow: '#241a18', badge: 1 },
};
export const isPerson = (who) => !!CAST[who];

// [shoulder forward (minus), shoulder out, elbow]; hips and knees; lean; head tilt
const POSE = {
  stand: { l: [0.02, 0.16, -0.18], r: [0.02, 0.16, -0.18] },
  sit: { l: [-0.45, 0.14, -0.85], r: [-0.45, 0.14, -0.85], sit: 1 },
  tied: { l: [0.25, -0.02, -0.5], r: [0.25, -0.02, -0.5], sit: 1 },
  up: { l: [-0.3, 2.55, -0.25], r: [-0.3, 2.55, -0.25], lean: -0.06 },
  point: { l: [0.05, 0.16, -0.2], r: [-1.5, 0.25, -0.05], lean: 0.08 },
  hug: { l: [-1.25, 0.1, -0.75], r: [-1.35, 0.1, -0.75], lean: 0.14, head: 0.2 },
  kneel: { l: [-0.5, 0.12, -0.6], r: [-0.6, 0.12, -0.7], kneel: 1, lean: 0.14 },
  lie: { l: [-0.4, 0.5, -0.4], r: [-0.2, 0.6, -0.3], lie: 1 },
  cover: { l: [-1.5, -0.1, -2.0], r: [-1.5, -0.1, -2.0], lean: 0.22, head: 0.3 },
  sneak: { l: [-0.9, 0.3, -1.1], r: [-0.6, 0.3, -1.3], lean: 0.32, crouch: 0.14 },
  fly: { l: [-1.0, 0.16, -0.5], r: [-1.0, 0.16, -0.5], sit: 1, ride: 1 },
  reach: { l: [-0.2, 0.2, -0.4], r: [-1.35, 0.1, -0.15], lean: 0.2 },
  give: { l: [-1.05, 0.05, -0.55], r: [-1.05, 0.05, -0.55], lean: 0.1 },
  carry: { l: [-0.9, 0.12, -1.1], r: [-0.9, 0.12, -1.1], lean: -0.06 },
  sleep: { l: [-0.3, 0.1, -0.9], r: [-0.3, 0.1, -0.9], sit: 1, head: 0.45, shut: 1, lean: 0.16 },
  look: { l: [0.02, 0.16, -0.18], r: [0.02, 0.16, -0.18] },
  bike: { l: [-1.1, 0.2, -0.3], r: [-1.1, 0.2, -0.3], sit: 1, ride: 1 },
  back: { l: [0.02, 0.16, -0.18], r: [0.02, 0.16, -0.18] },
};
const HOLDING = [-0.62, 0.02, -1.25], BOTH = [-0.72, -0.08, -1.05];
const WIDE = new Set(['gift', 'book', 'sack', 'album', 'horse', 'box', 'pot', 'toolbox', 'bike', 'shovel']);
// brows (tilt, height), lids, mouth: how much it curves, how wide
const FACE = {
  calm: [0, 0, 0.12, 0.35, 1], warm: [-0.1, 0.012, 0.2, 1, 1.15], sly: [0.12, 0.004, 0.34, 0.7, 0.9], stern: [0.32, -0.012, 0.16, -0.35, 0.95], sad: [-0.42, 0.01, 0.3, -0.8, 0.85],
  worry: [-0.36, 0.016, 0.02, -0.35, 0.8], angry: [0.52, -0.018, 0.1, -0.75, 1.1], afraid: [-0.46, 0.028, -0.1, -0.6, 0.75], shock: [-0.12, 0.04, -0.14, -0.1, 0.6], tired: [-0.16, -0.004, 0.46, -0.15, 0.85], joy: [-0.16, 0.024, 0.1, 1.5, 1.35],
};
const netting = () => new T.MeshStandardMaterial({ map: canvas(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = '#d9c9a0'; g.lineWidth = 9; for (let i = -1; i < 9; i++) { g.beginPath(); g.moveTo(i * 64 - 256, 0); g.lineTo(i * 64, 256); g.moveTo(i * 64 + 256, 0); g.lineTo(i * 64, 256); g.stroke(); } }), transparent: true, alphaTest: 0.4, side: T.DoubleSide, roughness: 1 });

// ---------- things in hands: made where the hand is, y up, facing out ----------
const page = (t) => plane(0.2, 0.27, print(canvas(200, 270, (g) => { g.fillStyle = '#f3e6c8'; g.fillRect(0, 0, 200, 270); g.fillStyle = '#5a4634'; for (let i = 0; i < 9; i++) g.fillRect(24, 40 + i * 22, 90 + ((i * 53) % 62), 5); if (t) ((g.fillStyle = '#17120f'), g.fillRect(22, 122, 150, 26)); })), 0, 0.08, 0.02, -0.3);
export const HELD = {
  page: () => page(1),
  mug: () => group(cyl(0.05, 0.045, 0.1, paint('#c8423a'), 0, 0.05, 0), ring(0.032, 0.009, paint('#c8423a'), 0.058, 0.05, 0), cyl(0.043, 0.043, 0.006, paint('#4a2a18'), 0, 0.1, 0)),
  box: () => put(tinbox(), 0, 0.03, 0.08, 0, 0.62),
  book: () => put(bigbook(), 0, 0.12, 0.1, 0, 0.62),
  album: () => group(box(0.42, 0.32, 0.09, '#6a2f3a', 0, 0.12, 0.08, -0.3), box(0.2, 0.12, 0.094, '#e6cf9a', 0, 0.13, 0.083, -0.3)),
  lantern: () => group(box(0.11, 0.16, 0.11, glow('#ffc86a', 2.2), 0, -0.14, 0), box(0.14, 0.03, 0.14, metal('#3a3030'), 0, -0.05, 0), box(0.14, 0.03, 0.14, metal('#3a3030'), 0, -0.23, 0), ring(0.05, 0.007, metal('#3a3030'), 0, 0, 0)),
  bat: () => cyl(0.042, 0.02, 0.78, wood('#c08a50'), 0, 0.28, 0.02, 0.25),
  radio: () => group(box(0.07, 0.15, 0.04, paint('#d8a52c'), 0, 0.06, 0), cyl(0.005, 0.005, 0.16, metal(), 0.02, 0.2, 0)),
  net: () => { const m = mesh(new T.SphereGeometry(0.26, 14, 10), netting(), 0, -0.1, 0.05); m.scale.set(1, 0.7, 0.8); return m; },
  key: () => put(key(), 0, 0.05, 0.03, 0, 0.5),
  keys: () => group(ring(0.05, 0.006, metal('#c9a040'), 0, 0, 0.02), put(key(), -0.03, -0.09, 0.02, 0, 0.4), put(key(), 0.03, -0.1, 0.02, 0.4, 0.4)),
  tin: () => cyl(0.09, 0.09, 0.1, metal('#7a96a8'), 0, 0.05, 0.03),
  gift: () => put(gift(0.34, 0.26, 0.28), 0, -0.04, 0.12),
  sack: () => group(ball(0.3, '#a8713c', 0.02, 0.0, 0.2, 1, 1.05, 0.9), cyl(0.06, 0.11, 0.14, '#a8713c', 0.02, 0.33, 0.2)),
  camera: () => group(box(0.075, 0.14, 0.014, paint('#1c1c22'), 0, 0.06, 0), box(0.06, 0.11, 0.004, glow('#9ed0ff', 1), 0, 0.06, -0.01)),
  phone: () => HELD.camera(),
  blanket: () => group(box(0.34, 0.4, 0.05, '#8fb6d8', 0, -0.06, 0.05, 0.1), sign('D', 0.16, 0.16, { fg: '#f6ecd2' }).translateZ(0.085)),
  coal: () => ball(0.06, paint('#1d1a1c', 0.6), 0, 0.03, 0.02),
  torch: () => group(cyl(0.03, 0.022, 0.2, metal('#2c2c34'), 0, 0.03, 0.06, 1.5), ball(0.03, glow('#fff0b8', 3), 0, 0.03, 0.17)),
  lock: () => put(padlock(), 0, 0.03, 0.04, 0, 0.42),
  pie: () => group(cyl(0.13, 0.1, 0.05, metal('#a9adb3'), 0, 0.03, 0.06), cyl(0.12, 0.13, 0.03, '#d09a4c', 0, 0.065, 0.06)),
  plate: () => group(cyl(0.12, 0.08, 0.015, paint('#f4efe4'), 0, 0.03, 0.06), box(0.09, 0.03, 0.09, '#d8a45a', 0, 0.055, 0.06)),
  pot: () => group(cyl(0.15, 0.14, 0.17, metal('#b5613c'), 0, 0.04, 0.12), ring(0.15, 0.012, metal('#8a4628'), 0, 0.125, 0.12, 1.57)),
  tap: () => group(cyl(0.018, 0.018, 0.14, metal('#d6dae0'), 0, 0.06, 0.02), cyl(0.05, 0.05, 0.015, metal('#d6dae0'), 0, 0.14, 0.02)),
  rope: () => ring(0.1, 0.018, '#c9a870', 0, -0.05, 0.03, 0.4),
  toolbox: () => group(box(0.42, 0.19, 0.2, paint('#b03a2c'), 0, -0.22, 0.04), box(0.2, 0.03, 0.03, metal(), 0, -0.05, 0.04), box(0.02, 0.09, 0.03, metal(), -0.09, -0.09, 0.04), box(0.02, 0.09, 0.03, metal(), 0.09, -0.09, 0.04)),
  shovel: () => group(cyl(0.017, 0.017, 1.05, wood('#a9763f'), 0, 0.05, 0.06, 0.2), box(0.27, 0.3, 0.03, metal('#6d7a88'), 0, -0.55, -0.06, 0.2)),
  pen: () => cyl(0.012, 0.008, 0.16, metal('#c9a040'), 0, 0.05, 0.02, 0.5),
  brush: () => group(cyl(0.01, 0.012, 0.2, wood(), 0, 0.05, 0.02, 0.4), ball(0.018, '#c23b35', 0, 0.15, 0.06)),
  scanner: () => group(box(0.06, 0.12, 0.05, paint('#33363e'), 0, 0.02, 0), box(0.07, 0.05, 0.12, paint('#e6b32c'), 0, 0.09, 0.03), ball(0.012, glow('#ff4a3a', 3), 0, 0.09, 0.1)),
  sign: () => group(cyl(0.015, 0.015, 0.8, wood(), 0, 0.2, 0.03), put(sign('NO FACES\nNO HORSES', 0.72, 0.44, { bg: '#f3e6c8', fg: '#a8302a' }), 0, 0.72, 0.05)),
  horse: () => put(horse(), 0, -0.02, 0.12, 1.2, 0.42),
  bike: () => put(bike(), 0.1, -0.72, 0.3, 1.1),
  ice: () => ball(0.08, paint('#d8ecf8'), 0, 0.03, 0.03, 1.2, 0.7, 1),
};
export function key() { return group(ring(0.07, 0.02, metal('#d0a23c'), 0, 0.14, 0), cyl(0.018, 0.018, 0.24, metal('#d0a23c'), 0, -0.04, 0), box(0.07, 0.035, 0.03, metal('#d0a23c'), 0.045, -0.13, 0), box(0.05, 0.03, 0.03, metal('#d0a23c'), 0.035, -0.08, 0)); }
export function padlock() { return group(box(0.32, 0.27, 0.12, metal('#c39a42'), 0, 0.12, 0), ring(0.11, 0.028, metal('#a9aeb6'), 0, 0.26, 0, 0, 0, 0, Math.PI), cyl(0.028, 0.028, 0.13, paint('#1d1712'), 0, 0.14, 0, 1.571), box(0.02, 0.07, 0.13, paint('#1d1712'), 0, 0.1, 0)); }
export function tinbox(open) {
  const lid = group(box(0.42, 0.07, 0.3, metal('#4f8a62', 0.5), 0, 0.035, 0.15), box(0.3, 0.075, 0.18, metal('#6aa87c', 0.5), 0, 0.037, 0.15));
  lid.position.set(0, 0.2, -0.15);
  if (open) lid.rotation.x = -1.9;
  return group(box(0.42, 0.2, 0.3, metal('#4f8a62', 0.5), 0, 0.1, 0), open ? box(0.36, 0.01, 0.24, '#7a2f2c', 0, 0.2, 0) : null, lid, box(0.07, 0.09, 0.02, metal('#d0a23c'), 0, 0.16, 0.16), open ? null : cyl(0.012, 0.012, 0.024, paint('#1d1712'), 0, 0.16, 0.165, 1.571));
}
export function bigbook() { return group(box(0.72, 0.9, 0.05, paint('#7a2320', 0.7), 0, 0, 0.1), box(0.66, 0.84, 0.16, paint('#efe2c4', 0.9), 0.02, 0, 0), box(0.72, 0.9, 0.05, paint('#7a2320', 0.7), 0, 0, -0.1), box(0.06, 0.9, 0.24, paint('#5e1916', 0.7), -0.35, 0, 0), put(sign('THE\nNAUGHTY\nLIST', 0.5, 0.5, { fg: '#e8c25a' }), 0.02, 0.06, 0.132)); }
export function horse() { return group(ring(0.42, 0.025, wood('#b5793f'), -0.12, 0.42, 0, 0, 0, Math.PI + 0.55, 2.05), ring(0.42, 0.025, wood('#b5793f'), 0.12, 0.42, 0, 0, 0, Math.PI + 0.55, 2.05), pill(0.14, 0.3, '#e8dcc4', 0, 0.42, 0, 0, 0, 1.571), ...[-0.17, 0.17].flatMap((x) => [cyl(0.03, 0.025, 0.36, '#e8dcc4', x, 0.18, 0.07), cyl(0.03, 0.025, 0.36, '#e8dcc4', x, 0.18, -0.07)]), pill(0.085, 0.2, '#e8dcc4', 0.27, 0.62, 0, 0, 0, -0.5), ball(0.1, '#e8dcc4', 0.38, 0.76, 0, 1.5, 0.85, 0.8), box(0.05, 0.3, 0.05, '#b8433a', 0.2, 0.68, 0, 0, 0, -0.5), box(0.2, 0.05, 0.3, '#b8433a', 0, 0.56, 0), ball(0.018, paint('#141014'), 0.4, 0.8, 0.075), ball(0.018, paint('#141014'), 0.38, 0.78, -0.078)); }
export function bike() { const f = paint('#c8322c'); return group(...[-0.36, 0.36].flatMap((x) => [ring(0.23, 0.022, paint('#1c1c20'), x, 0.25, 0), cyl(0.02, 0.02, 0.05, metal(), x, 0.25, 0, 1.571), ring(0.12, 0.004, metal(), x, 0.25, 0)]), tube([[-0.36, 0.25, 0], [-0.12, 0.56, 0], [0.26, 0.56, 0], [0.0, 0.25, 0], [-0.12, 0.56, 0]], 0.018, f), tube([[0.36, 0.25, 0], [0.26, 0.56, 0], [0.24, 0.7, 0]], 0.018, f), cyl(0.014, 0.014, 0.4, metal(), 0.24, 0.72, 0, 1.571), box(0.18, 0.05, 0.1, paint('#2c2424'), -0.13, 0.62, 0)); }

// ---------- people ----------
const LID = new T.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
export class Puppet extends T.Group {
  constructor(who) {
    super();
    const c = (this.c = CAST[who]), h = c.h, skin = felt(SKIN[c.skin], 0.7);
    this.who = who;
    this.person = true;
    this.goal = { x: 0, y: 0, z: 0 };
    this.now = { l: [0, 0.16, -0.2], r: [0, 0.16, -0.2], lean: 0, head: 0, hip: 0, knee: 0, y: 0, roll: 0 };
    this.blink = 1 + Math.random() * 3;
    this.boil = Math.random() * 9;
    this.f = 1;
    const R = (this.R = 0.118 * h * (c.big || 1) + 0.01), hipY = (this.hipY = h * 0.4), T1 = (this.T1 = h * 0.33), w = c.w, limb = 0.026 * h * (c.big || 1);
    this.rig = group();
    this.add(this.rig);
    this.body = group();
    this.body.position.y = hipY;
    this.rig.add(this.body);
    // coat or jumper
    const top = lathe([[0, -0.02], [w * 0.98, -0.02], [w * 1.06, T1 * 0.16], [w * 1.03, T1 * 0.42], [w * 0.86, T1 * 0.78], [w * 0.6, T1 * 0.98], [w * 0.26, T1 * 1.06], [0, T1 * 1.07]], c.top, 0, 0, 0);
    top.scale.z = 0.82;
    this.body.add(top);
    const hem = ring(w * 1.02, 0.02 * h * 0.8, c.sleeve || c.trim, 0, 0.012, 0, 1.571);
    hem.scale.y = 0.82;
    this.body.add(hem, cyl(w * 0.36, w * 0.42, T1 * 0.16, c.scarf || c.trim, 0, T1 * 1.02, 0));
    const front = (y) => w * (y < 0.42 ? 1.04 : 1.04 - (y - 0.42) * 0.55) * 0.82;
    if (c.skirt) { const s = lathe([[w * 0.9, 0.05], [w * 1.12, -hipY * 0.3], [w * 1.3, -hipY * 0.62], [w * 1.22, -hipY * 0.63], [0, -hipY * 0.5]], c.apron ? '#5a4258' : c.top); s.scale.z = 0.85; this.skirt = s; this.body.add(s); }
    if (c.belt) { const b = ring(w * 1.05, 0.032, paint('#1f1a18'), 0, T1 * 0.2, 0, 1.571); b.scale.y = 0.83; this.body.add(b, box(0.1, 0.09, 0.03, metal('#d8ae48'), 0, T1 * 0.2, front(0.2) + 0.03), box(0.09, T1 * 0.8, 0.03, c.trim, 0, T1 * 0.55, front(0.55) - 0.005, -0.16)); }
    if (c.vest) { const v = lathe([[w * 1.02, 0.0], [w * 1.1, T1 * 0.2], [w * 1.07, T1 * 0.45], [w * 0.9, T1 * 0.8], [w * 0.6, T1 * 1.0]], c.vest); v.geometry = new T.LatheGeometry([[w * 1.02, 0], [w * 1.1, T1 * 0.2], [w * 1.07, T1 * 0.45], [w * 0.9, T1 * 0.8], [w * 0.6, T1]].map((p) => new T.Vector2(...p)), 24, 0.45, 5.4); v.scale.z = 0.83; this.body.add(v); }
    if (c.apron) { const a = lathe([[0, 0], [0, 0.1]], c.apron); a.geometry = new T.LatheGeometry([[w * 1.36, -hipY * 0.55], [w * 1.13, 0], [w * 1.12, T1 * 0.3], [w * 0.98, T1 * 0.7]].map((p) => new T.Vector2(...p)), 14, -0.7, 1.4); a.scale.z = 0.86; a.material = felt(c.apron); a.material.side = T.DoubleSide; this.body.add(a); }
    if (c.stripes) for (const y of [0.24, 0.5]) { const s = ring(w * (1.055 - (y > 0.4 ? 0.05 : 0)), 0.014, c.stripes, 0, T1 * y, 0, 1.571); s.scale.y = 0.83; this.body.add(s); }
    if (c.check) for (const y of [0.15, 0.4, 0.65]) { const s = ring(w * (1.06 - Math.max(0, y - 0.35) * 0.5), 0.012, c.trim, 0, T1 * y, 0, 1.571); s.scale.y = 0.83; this.body.add(s); }
    if (!c.belt && !c.vest && !c.stripes && !c.apron) for (const y of [0.25, 0.5, 0.75]) this.body.add(ball(0.014, paint(c.skirt ? '#e6cf9a' : c.trim), 0, T1 * y, front(y) + 0.012));
    if (c.tie) this.body.add(ball(0.024, c.tie, 0, T1 * 0.93, front(0.93) + 0.012, 1.1, 0.9, 0.7), box(0.058, T1 * 0.62, 0.014, c.tie, 0, T1 * 0.58, front(0.6) + 0.018, -0.13));
    if (c.pearls) for (let i = 0; i < 13; i++) { const a = -1.3 + (i / 12) * 2.6; this.body.add(ball(0.016, paint('#fbf5ea', 0.25), Math.sin(a) * w * 0.55, T1 * (0.98 - Math.cos(a) * 0.12), Math.cos(a) * w * 0.55 + 0.02)); }
    if (c.fur) { const f = ring(w * 0.6, 0.05, c.fur, 0, T1 * 0.96, 0, 1.45); f.scale.y = 0.9; this.body.add(f); }
    if (c.scarf) { const s = ring(w * 0.46, 0.034 * h * 0.8, c.scarf, 0, T1 * 1.0, 0, 1.571); this.body.add(s, box(0.075, T1 * 0.5, 0.03, c.scarf, w * 0.25, T1 * 0.72, front(0.72) + 0.02, -0.12, 0, 0.1)); }
    if (c.badge) this.body.add(mesh(new T.CylinderGeometry(0.032, 0.032, 0.012, 6), metal('#e0b84c'), w * 0.42, T1 * 0.66, front(0.66) - 0.01, 1.4));
    // arms and legs
    const arm = (s) => { const a = group(), e = group(), len = h * 0.145; a.position.set(s * w * 0.8, T1 * 0.88, 0); a.add(pill(limb * 1.12, len, c.sleeve || c.top, 0, -len / 2, 0)); e.position.y = -len - limb * 0.4; e.add(pill(limb * 1.02, len * 0.82, c.sleeve || c.top, 0, -len / 2, 0), ring(limb * 1.0, limb * 0.36, c.trim, 0, -len * 0.98, 0, 1.571), ball(limb * 1.45, who === 'TINY' || c.ears || who === 'SANTA' ? (who === 'SANTA' ? '#2c2624' : c.trim) : skin, 0, -len * 1.22, 0, 0.92, 1.1, 0.85), ball(limb * 0.55, who === 'TINY' || c.ears || who === 'SANTA' ? (who === 'SANTA' ? '#2c2624' : c.trim) : skin, -s * limb * 1.15, -len * 1.12, limb * 0.5)); const grip = group(); grip.position.y = -len * 1.26; e.add(grip); a.add(e); this.body.add(a); return { a, e, grip }; };
    this.L = arm(1);
    this.Rr = arm(-1);
    const leg = (s) => { const a = group(), k = group(), len = hipY * 0.45; a.position.set(s * w * 0.48, hipY, 0); a.add(pill(limb * 1.35, len * 0.86, c.legs, 0, -len / 2, 0)); k.position.y = -len; k.add(pill(limb * 1.2, len * 0.8, c.legs, 0, -len / 2, 0), ball(limb * 1.6, c.shoe, 0, -len * 1.0, limb * 0.9, 0.95, 0.72, 1.65)); if (who === 'TINY' || who === 'ELF') k.add(ball(limb * 0.7, c.shoe, 0, -len * 0.84, limb * 3.6), ball(limb * 0.42, metal('#e0b84c'), 0, -len * 0.7, limb * 3.9)); a.add(k); this.rig.add(a); return { a, k }; };
    this.G = [leg(1), leg(-1)];
    this.head = this.face(R, skin);
    this.head.position.y = T1 * 1.06 + R * 0.86;
    this.body.add(this.head);
    this.worn = {};
    this.held = {};
  }
  face(R, skin) {
    const c = this.c, g = group(), k = R / 0.2;
    g.add(ball(R, skin, 0, 0, 0, 0.95, 1.04, 0.94));
    const eye = (s) => {
      const e = group(ball(0.043 * k, paint('#fbf7ef', 0.35), 0, 0, 0, 1, 1.12, 0.6)), p = ball(0.021 * k, paint('#1a1216', 0.2), 0, 0, 0.022 * k, 1, 1.1, 0.6), lid = mesh(LID, skin), hood = group(lid); // the lid is half a ball that tips forward over the eye
      hood.scale.set(0.0485 * k, 0.053 * k, 0.034 * k);
      p.add(ball(0.32, glow('#ffffff', 1.1), -0.4, 0.45, 0.75));
      e.add(p, hood);
      e.position.set(s * 0.078 * k, 0.03 * k, R * 0.86);
      e.rotation.y = s * 0.3;
      g.add(e);
      return { e, p, lid };
    };
    this.eyes = [eye(-1), eye(1)];
    this.brows = [-1, 1].map((s) => { const b = pill(0.0125 * k, 0.05 * k, c.brow, s * 0.08 * k, 0.108 * k, R * 0.92, 0, 0, 1.571); b.castShadow = false; g.add(b); return b; });
    g.add(ball(c.nose * k * 1.05, felt(c.beard || c.tash ? '#d98d74' : new T.Color(SKIN[c.skin]).lerp(new T.Color('#d0584a'), 0.28).getStyle(), 0.6), 0, -0.022 * k, R * 0.97, 1, 0.95, 1));
    for (const s of [-1, 1]) g.add(ball(0.036 * k, felt(new T.Color(SKIN[c.skin]).lerp(new T.Color('#d8483c'), 0.35).getStyle(), 0.3), s * 0.112 * k, -0.045 * k, R * 0.76, 1, 0.8, 0.45));
    // a mouth: a stitched line that bends, and an opening behind it
    const lip = paint(c.lips || '#6d2f2a', 0.6);
    this.smile = group(ring(0.05 * k, 0.0062 * k, lip, 0, 0.034 * k, 0, 0, 0, Math.PI + 0.5, Math.PI - 1));
    this.smile.position.set(0, -0.092 * k, R * 0.9);
    this.gap = ball(0.034 * k, paint('#4a1518', 0.8), 0, -0.095 * k, R * 0.88, 1.1, 1, 0.45);
    this.gap.add(ball(0.6, felt('#c8564e'), 0, -0.55, 0.45, 1, 0.5, 0.7));
    g.add(this.smile, this.gap);
    const hair = c.hair[1], [style] = c.hair, b = (r, x, y, z, a, d, e) => g.add(ball(r * k, hair, x * k, y * k, z * k, a, d, e));
    if (style !== 'bald') b(style === 'ring' ? 0.19 : 0.208, 0, style === 'ring' ? -0.02 : 0.03, -0.03, 1, style === 'ring' ? 0.62 : 1, 0.98);
    if (style === 'mop') for (let i = 0; i < 9; i++) b(0.07, Math.sin(i * 0.75 - 3) * 0.16, 0.13 + (i % 3) * 0.02, 0.09 + Math.cos(i * 0.75 - 3) * 0.05, 1.1, 0.7, 1);
    if (style === 'bun') { b(0.095, 0, 0.235, -0.05); b(0.09, -0.12, 0.13, 0.08, 1, 0.6, 1); b(0.09, 0.12, 0.13, 0.08, 1, 0.6, 1); }
    if (style === 'ring') { b(0.07, -0.185, 0.0, 0, 0.7, 1, 1); b(0.07, 0.185, 0.0, 0, 0.7, 1, 1); }
    if (style === 'bob') { b(0.1, -0.165, -0.04, 0.01, 0.62, 1.7, 1); b(0.1, 0.165, -0.04, 0.01, 0.62, 1.7, 1); b(0.12, 0.07, 0.15, 0.11, 1.35, 0.55, 0.8); }
    if (style === 'long') { b(0.11, -0.15, -0.12, -0.03, 0.7, 2, 1); b(0.11, 0.15, -0.12, -0.03, 0.7, 2, 1); b(0.12, -0.05, 0.15, 0.11, 1.5, 0.55, 0.8); }
    if (style === 'curls') for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.28; b(0.075, Math.cos(a) * 0.18, 0.06 + Math.sin(a * 2) * 0.05 - (Math.sin(a) > 0.6 ? -0.07 : 0.03), Math.sin(a) * 0.1 - 0.04); }
    if (style === 'puffs') { b(0.11, -0.17, 0.17, -0.02); b(0.11, 0.17, 0.17, -0.02); b(0.045, -0.12, 0.12, 0.04, 1, 1, 1); }
    if (style === 'plaits') for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) b(0.045 - i * 0.004, s * (0.18 + i * 0.012), -0.03 - i * 0.065, 0.02); b(0.12, s * 0.07, 0.14, 0.1, 1.1, 0.5, 0.8); }
    if (style === 'short') b(0.13, 0, 0.13, 0.08, 1.2, 0.5, 0.8);
    for (const s of [-1, 1]) {
      const e = c.ears ? cone(0.05 * k, 0.17 * k, skin, s * 0.235 * k, 0.03 * k, -0.01, 0, 0, -s * 1.25) : ball(0.042 * k, skin, s * 0.19 * k, 0, 0, 0.55, 1, 0.8);
      if (style !== 'bob' && style !== 'long') g.add(e);
    }
    if (c.beard) this.beard(g, k, R, c.beard);
    if (c.tash) for (const s of [-1, 1]) g.add(ball(0.042 * k, c.tash, s * 0.042 * k, -0.062 * k, R * 0.93, 1.35, 0.62, 0.7));
    if (c.glasses) for (const s of [-1, 1]) g.add(ring(0.055 * k, 0.005 * k, metal(c.glasses), s * 0.078 * k, 0.018 * k, R * 1.0, 0, s * 0.22));
    this.hats = group();
    g.add(this.hats);
    if (c.hat) this.hats.add(this.hat(c.hat, k, R));
    return g;
  }
  beard(g, k, R, color) {
    const out = group();
    for (let i = 0; i < 17; i++) { const a = -1.75 + (i / 16) * 3.5, d = Math.cos(a) * 0.09; out.add(ball((0.066 + Math.cos(a) * 0.022) * k, color, Math.sin(a) * 0.17 * k, (-0.09 - d * 1.05) * k, (0.09 + Math.cos(a) * 0.085) * k)); }
    for (let i = 0; i < 7; i++) out.add(ball((0.075 - i * 0.004) * k, color, Math.sin(i * 2.2) * 0.055 * k, (-0.215 - i * 0.022) * k, (0.13 - i * 0.012) * k));
    for (const s of [-1, 1]) out.add(ball(0.045 * k, color, s * 0.045 * k, -0.06 * k, R * 0.95, 1.45, 0.62, 0.7));
    g.add(out);
    return out;
  }
  hat(kind, k, R) {
    const c = this.c, g = group();
    if (kind === 'elf' || kind === 'santa') {
      const col = kind === 'santa' ? '#b32d2b' : this.who === 'ELF' ? '#4a7a55' : '#c8392f', trim = kind === 'santa' ? '#f6f0e4' : '#f0d9a0';
      g.add(ring(R * 0.92, 0.034 * k, trim, 0, 0.1 * k, -0.02 * k, 1.42), cone(R * 0.93, 0.26 * k, col, 0, 0.22 * k, -0.02 * k), tube([[0, 0.27 * k, -0.02], [0.08 * k, 0.34 * k, -0.03 * k], [0.19 * k, 0.28 * k, -0.04 * k], [0.24 * k, 0.16 * k, -0.03 * k]], 0.036 * k, col), ball(0.045 * k, kind === 'santa' ? trim : metal('#e8b93c', 0.25), 0.25 * k, 0.13 * k, -0.03 * k));
    }
    if (kind === 'cap') g.add(ball(R * 1.06, '#3f7f78', 0, 0.075 * k, -0.02, 1, 0.72, 1), box(0.2 * k, 0.018, 0.12 * k, '#3f7f78', 0, 0.085 * k, R * 1.05, 0.15));
    if (kind === 'police') g.add(cyl(R * 1.22, R * 0.98, 0.09 * k, c.top, 0, 0.19 * k, 0), cyl(R * 0.98, R * 0.98, 0.05 * k, paint('#15161c'), 0, 0.125 * k, 0), box(0.24 * k, 0.014, 0.1 * k, paint('#15161c', 0.25), 0, 0.105 * k, R * 1.0, 0.3), ball(0.024 * k, metal('#e0b84c'), 0, 0.165 * k, R * 1.03));
    if (kind === 'beanie') g.add(ball(R * 1.07, '#4c4c58', 0, 0.06 * k, -0.01, 1, 0.92, 1), ring(R * 0.98, 0.03 * k, '#3a3a44', 0, 0.07 * k, 0, 1.5));
    if (kind === 'trapper') g.add(ball(R * 1.08, '#8a5a34', 0, 0.075 * k, -0.02, 1, 0.8, 1), ball(0.07 * k, '#e2d2b4', 0, 0.12 * k, R * 0.95, 1.7, 0.75, 0.5), ball(0.07 * k, '#e2d2b4', -0.2 * k, -0.03 * k, 0, 0.55, 1.6, 1), ball(0.07 * k, '#e2d2b4', 0.2 * k, -0.03 * k, 0, 0.55, 1.6, 1));
    return g;
  }
  // what is put on for a while: the net, the lights Frank ties people up with, the red coat, the beard
  wear(name, on) {
    if (on && !this.worn[name]) {
      const { w, h } = this.c, T1 = this.T1, k = this.R / 0.2;
      let o;
      if (name === 'net') { o = mesh(new T.SphereGeometry(1, 20, 14, 0, 6.3, 0, 2.2), netting(), 0, h * 0.62, 0); o.scale.set(w * 2.4, h * 0.52, w * 2.1); o.material.map.repeat.set(4, 3); o.material.map.wrapS = o.material.map.wrapT = T.RepeatWrapping; this.rig.add(o); }
      if (name === 'tied') { o = group(); for (let i = 0; i < 4; i++) { const r = ring(w * (1.16 + 0.05 * (i % 2)), 0.008, paint('#23402f'), 0, T1 * (0.2 + i * 0.18), 0, 1.571 + (i % 2 ? 0.12 : -0.1)); r.scale.y = 0.95; o.add(r); for (let j = 0; j < 9; j++) { const a = j * 0.7 + i; o.add(ball(0.02, glow(['#ffcf6b', '#ff6b5e', '#7fd6a0', '#79b8ff'][(i + j) % 4], 2.4), Math.cos(a) * w * 1.2, T1 * (0.2 + i * 0.18), Math.sin(a) * w * 1.14)); } } this.body.add(o); }
      if (name === 'coat') {
        const c = lathe([[w * 1.18, -this.hipY * 0.36], [w * 1.16, 0], [w * 1.2, T1 * 0.2], [w * 1.14, T1 * 0.5], [w * 0.98, T1 * 0.8], [w * 0.62, T1 * 1.02], [w * 0.3, T1 * 1.05]], '#b32d2b'), hem = ring(w * 1.17, 0.045, '#f6f0e4', 0, -this.hipY * 0.36, 0, 1.571), b = ring(w * 1.2, 0.03, paint('#1f1a18'), 0, T1 * 0.18, 0, 1.571);
        c.scale.z = 0.86; hem.scale.y = 0.86; b.scale.y = 0.86;
        o = group(c, hem, b, box(0.1, 0.09, 0.03, metal('#d8ae48'), 0, T1 * 0.18, w * 1.06), box(0.08, T1 * 0.85, 0.03, '#f6f0e4', 0, T1 * 0.55, w * 0.97, -0.14), ring(w * 0.52, 0.05, '#f6f0e4', 0, T1 * 1.0, 0, 1.5));
        for (const a of [this.L, this.Rr]) { const l = h * 0.145, r = h * 0.036, up = pill(r, l, '#b32d2b', 0, -l / 2, 0), lo = pill(r * 0.95, l * 0.75, '#b32d2b', 0, -l / 2, 0), cuff = ring(r * 0.98, r * 0.45, '#f6f0e4', 0, -l * 0.96, 0, 1.571); a.a.add(up); a.e.add(lo, cuff); (o.sleeves ||= []).push(up, lo, cuff); }
        this.body.add(o);
      }
      if (name === 'beard') { o = this.beard(this.head, k, this.R, '#f6f3ee'); }
      if (name === 'redhat') { o = this.hat('santa', k, this.R); this.head.add(o); }
      this.worn[name] = o;
    }
    const o = this.worn[name];
    if (o) ((o.visible = !!on), o.sleeves?.forEach((s) => (s.visible = !!on)));
  }
  // a: what the script says about them. enter: they were not here a moment ago
  place(a, enter, set) {
    const P = POSE[a.pose] || POSE.stand, worn = a.worn.split(' ');
    this.P = P;
    this.a = a;
    this.goal.x = a.x;
    this.goal.z = set.z ? set.z(a, this.who) : 0;
    this.goal.y = (a.up || 0) + (set.lift ? set.lift(a, this.who) : 0);
    if (enter) (this.position.set(this.goal.x, this.goal.y, this.goal.z), (this.snap = 1));
    this.wear('net', worn.includes('net'));
    this.wear('tied', a.pose === 'tied');
    const suit = worn.includes('santa') || worn.includes('coat');
    this.wear('coat', suit);
    this.wear('redhat', worn.includes('santa'));
    this.wear('beard', worn.includes('santa'));
    this.hats.visible = !suit;
    for (const n in this.held) this.held[n].visible = n === a.hold;
    if (a.hold && !this.held[a.hold]) (this.held[a.hold] = HELD[a.hold]()), this.Rr.grip.add(this.held[a.hold]);
    this.seat = set.seat ?? 0.44;
    if (a.pose === 'bike' && !this.wheels) this.add((this.wheels = put(bike(), 0, 0, 0, 0, 1.45)));
    if (this.wheels) this.wheels.visible = a.pose === 'bike';
    if (a.pose === 'bike') this.seat = 0.92;
    if (P.sit && !P.ride && this.seat > 0.2 && !set.seated) { if (!this.stool) this.add((this.stool = group(box(0.42, 0.05, 0.38, wood('#7a4c2a'), 0, 0.42, 0), ...[-1, 1].flatMap((s) => [cyl(0.02, 0.025, 0.42, wood('#7a4c2a'), s * 0.16, 0.21, 0.13), cyl(0.02, 0.025, 0.42, wood('#7a4c2a'), s * 0.16, 0.21, -0.13)])))); }
    if (this.stool) this.stool.visible = !!(P.sit && !P.ride && this.seat > 0.2 && !set.seated);
  }
  // how high the eyes are, for the camera
  get eye() {
    const base = this.goal.y, P = this.P || {}, full = this.hipY + this.T1 * 1.06 + this.R;
    return base + (P.lie ? 0.35 : P.sit ? full - this.hipY + this.seat + 0.04 : P.kneel ? full - this.hipY * 0.48 : full - (P.crouch || 0));
  }
  tick(dt, t, step, level, gaze, mood, face) {
    const dx = this.goal.x - this.position.x, walking = Math.abs(dx) > 0.03;
    if (walking) this.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 1.5);
    this.position.y += (this.goal.y - this.position.y) * Math.min(1, dt * 6);
    this.position.z += (this.goal.z - this.position.z) * Math.min(1, dt * 6);
    if (!step && !this.snap) return;
    const P = this.P, n = this.now, k = this.snap ? 1 : 0.42, a = this.a, two = WIDE.has(a.hold), b = this.boil + Math.floor(t * 12);
    this.snap = 0;
    const j = (q) => Math.sin(b * 12.9898 + q * 78.233) * 0.006, talk = level * 0.5, go = (cur, to) => cur + (to - cur) * k, swing = walking ? Math.sin(t * 9) : 0;
    const armL = two && !P.lie ? (P === POSE.give ? P.l : BOTH) : P.l, armR = a.hold && P !== POSE.give && P !== POSE.up && P !== POSE.reach && P !== POSE.carry ? (two ? BOTH : HOLDING) : P.r;
    for (let i = 0; i < 3; i++) {
      n.l[i] = go(n.l[i], armL[i] + (i === 0 ? swing * 0.4 - (two ? 0 : talk * 0.45 * (0.5 + 0.5 * Math.sin(t * 3))) : i === 2 && !two ? -talk * 0.8 : 0) + j(i));
      n.r[i] = go(n.r[i], armR[i] + (i === 0 ? -swing * 0.4 - (a.hold ? 0 : talk * 0.7 * (0.5 + 0.5 * Math.sin(t * 2.3 + 1))) : i === 2 && !a.hold ? -talk * 1.1 : 0) + j(i + 3));
    }
    if (P === POSE.up) ((n.l[1] += Math.sin(t * 8) * 0.12), (n.r[1] -= Math.sin(t * 8) * 0.12));
    this.L.a.rotation.set(n.l[0], 0, n.l[1]);
    this.L.e.rotation.set(n.l[2], 0, 0);
    this.Rr.a.rotation.set(n.r[0], 0, -n.r[1]);
    this.Rr.e.rotation.set(n.r[2], 0, 0);
    this.Rr.grip.rotation.x = -(n.r[0] + n.r[2]) - n.lean; // what they hold stays upright
    const floor = P.sit && this.seat < 0.2;
    n.hip = go(n.hip, P.sit ? -1.5 : P.kneel ? -0.1 : P.crouch ? -0.5 : 0);
    n.knee = go(n.knee, P.sit ? (floor ? 0.12 : 1.45) : P.kneel ? 1.62 : P.crouch ? 0.85 : 0);
    n.y = go(n.y, P.sit ? this.seat - this.hipY + 0.04 : P.kneel ? -this.hipY * 0.46 : P.lie ? 0.12 : -(P.crouch || 0));
    n.lean = go(n.lean, (P.lean || 0) + talk * 0.04 + Math.sin(t * 1.6 + this.boil) * 0.008);
    n.roll = go(n.roll, P.lie ? 1.45 : 0);
    this.rig.position.y = n.y + (walking ? Math.abs(Math.sin(t * 9)) * 0.03 : 0);
    this.rig.rotation.x = P.lie ? -n.roll : 0;
    this.body.rotation.x = n.lean;
    this.G.forEach((g, i) => { const s = i ? -1 : 1; g.a.rotation.set(n.hip + swing * s * 0.55, 0, P.sit ? s * 0.07 : 0); g.k.rotation.x = n.knee + (walking ? Math.max(0, -swing * s) * 0.6 : 0); });
    if (this.skirt) this.skirt.scale.set(1, P.sit ? 0.45 : 1, P.sit ? 1.3 : 0.85);
    this.turn = go(this.turn ?? face, walking ? Math.sign(dx) * 1.2 : face);
    this.rotation.y = a.pose === 'back' ? 0 : this.turn;
    n.head = go(n.head, (P.head || 0) + (mood === 'sad' || mood === 'tired' ? 0.13 : mood === 'joy' ? -0.1 : 0) - talk * 0.12);
    this.head.rotation.set(n.head + j(7), (this.look = go(this.look || 0, gaze * 0.35)) + j(8), Math.sin(t * 0.9 + this.boil) * 0.03 + (mood === 'sly' ? 0.1 : mood === 'worry' ? -0.07 : 0));
    // the face
    const F = FACE[mood] || FACE.calm, f = (this.fc ||= [...F]);
    for (let i = 0; i < 5; i++) f[i] += (F[i] - f[i]) * 0.5;
    this.blink -= 1 / 12;
    if (this.blink < 0) this.blink = 1.6 + Math.random() * 3.4;
    const shut = P.shut ? 1 : this.blink < 0.13 ? 1 : 0, q = this.R / 0.2;
    this.brows.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.z = 1.571 + s * f[0]; o.position.y = (0.108 + f[1]) * q; });
    this.eyes.forEach((o) => { const cover = shut ? 1 : Math.max(0, f[2]); o.lid.rotation.x = shut ? 1.35 : cover * 2.2 - 1.15; o.p.position.x = Math.max(-0.016, Math.min(0.016, gaze * 0.015)) * q; o.e.scale.y = 1 - Math.min(0, f[2]) * 1.2; });
    const open = P.shut ? 0 : Math.max(level > 0.06 ? 0.2 + level * 0.95 : 0, mood === 'shock' && !level ? 0.55 : mood === 'joy' && !level ? 0.35 : 0);
    this.gap.visible = open > 0.05;
    this.gap.scale.set(0.034 * q * (1.05 * f[4] + (Math.sin(b * 2.1) * 0.12 * open)), 0.034 * q * (0.25 + open), 0.016 * q);
    this.smile.visible = open < 0.32;
    this.smile.scale.set(f[4], f[3] || 0.05, 1);
    this.smile.position.y = (-0.092 - f[3] * 0.012) * q;
    if (this.wheels) this.wheels.rotation.y = -1.571;
  }
}
