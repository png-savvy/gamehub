// The cast: flat paper-shape people. CAST says how each is cut; Person poses them, twelve times a second.
// Everybody is drawn facing right and turned over to face left. Bodies start at the hips and heads at the neck, both going up (negative).
import { K, el, rect, round, poly } from './ink.js';
import { HELD } from './things.js';

const S = { light: ['#efb799', '#c8704c', '#e2896a'], tan: ['#c98a5c', '#8a5030', '#b06a42'], brown: ['#84492f', '#4c2417', '#a85f3c'], deep: ['#5f3826', '#331a10', '#7d4a30'], pale: ['#f6cfb4', '#d08a68', '#eba084'] };
const hair = '#b5562a', grey = '#c9c5b2';
// ears, seen from the front; elves' are pointed
const ear = (p, x, y, c, r = 5) => p.fill(el(x, y, r * 0.8, r * 1.15), c);
const point = (p, x, y, c, d) => p.fill(`M${x} ${y - 4}Q${x + d * 9} ${y - 8} ${x + d * 15} ${y - 13}Q${x + d * 11} ${y + 3} ${x} ${y + 5}Z`, c);
const pearls = (p, y, w) => { for (let i = -3; i <= 3; i++) p.fill(el((i * w) / 3, y + 3 - Math.abs(i) * 0.9, 1.7), K.cream); };
const glasses = (p, f, c = K.dark) => { const r = f.r + 2.2; f.x.forEach((x) => p.line(el(x, f.y, r), 1.3, c)); p.line(`M${f.x[0] + r} ${f.y}L${f.x[1] - r} ${f.y}`, 1.3, c); };
const dress = (p, sw, T, hem, c, o = {}) => p.sh(`M${-sw * 0.8} ${-T}L${-hem} ${o.down ?? 14}Q0 ${(o.down ?? 14) + 4} ${hem} ${o.down ?? 14}L${sw * 0.8} ${-T}Q0 ${-T - 5} ${-sw * 0.8} ${-T}Z`, c, 'l', o.k ?? 0.55);

export const CAST = {
  TINY: {
    L: 82, T: 64, sw: 23, hw: 12, A: 62, aw: 12.5, lw: 15, skin: 'light', sleeve: K.green, cuff: K.cream, leg: K.must, shoe: 'elf', hh: 56, stool: 1,
    f: { x: [-1, 17], y: -29, r: 6.7, m: [8, -10], brow: hair, bw: 2.2, cheek: [[-6, -17, 5], [21, -17, 4]], nose: 'M9 -27Q19 -25 17 -18Q13 -14 7 -18Z' },
    body(p) {
      p.sh('M-14 -65Q-33 -60 -37 22L37 22Q33 -60 14 -65Z', K.green, 'l', 0.7);
      p.fill('M-37 15Q0 22 37 15L38 26Q0 32 -38 26Z', K.cream).fill('M-35 -14Q0 -8 35 -14L36 -6Q0 1 -36 -6Z', K.must);
      p.fill(poly(-19, -66, 19, -66, 25, -56, 14, -54, 9, -45, 1, -52, -7, -44, -12, -53, -24, -55), K.cream);
    },
    head(p, s) {
      ear(p, -24, -25, s[0], 6);
      p.sh('M-23 -28Q-26 -54 1 -55Q27 -55 27 -28Q28 2 2 3Q-23 2 -23 -28Z', s[0], 'r', 0.42, s[1]);
      p.fill('M-26 -34Q-30 -56 -12 -58L20 -58Q31 -52 28 -38Q23 -46 17 -44Q14 -50 9 -44Q4 -50 -2 -43Q-7 -48 -11 -40Q-13 -43 -17 -26Q-24 -26 -26 -34Z', hair);
    },
    hat(p, sw) { p.sh(`M-23 -52Q-14 -84 14 -81Q${33 + sw} -78 ${37 + sw * 2} -54Q28 -68 17 -65Q15 -58 19 -52Q-2 -58 -23 -52Z`, K.red, 'l', 0.62).fill('M-26 -56Q-1 -63 23 -57L24 -50Q-1 -56 -25 -48Z', K.cream).fill(el(37 + sw * 2, -51, 4.6), K.must).line(`M${34 + sw * 2} -50L${40 + sw * 2} -50`, 0.9); },
  },
  FRANK: {
    L: 52, T: 66, sw: 27, hw: 9, A: 58, aw: 10.5, lw: 7.5, skin: 'light', sleeve: K.navy, cuff: K.cream, leg: K.dark, shoe: K.dark, hh: 52,
    f: { x: [-4, 10], y: -27, r: 5.4, m: [4, -5.5], mw: 5, brow: K.dark, bw: 3.6, nose: 'M3 -26Q-9 -20 -4 -14Q3 -10 10 -16Z', stern: 1 },
    body(p) {
      p.sh('M-30 -62Q0 -71 30 -62L19 24L-19 24Z', K.navy, 'r', 0.62);
      p.fill('M-11 -66L0 -14L13 -66Z', K.cream).fill('M-2.5 -62L4 -62L3 -56L6 -29L1 -20L-3 -29L-1 -56Z', K.red).fill('M-12 -67L-21 -54L-1 -12ZM14 -67L22 -53L1 -12Z', '#182c40').fill(el(2, -4, 1.8) + el(1.5, 9, 1.8), K.must);
    },
    head(p, s) {
      p.sh('M-18 -26Q-20 -54 1 -54Q21 -54 21 -26Q21 2 1 2Q-18 2 -18 -26Z', s[0], 'l', 0.4, s[1]);
      p.fill('M14 -36Q27 -35 25 -24Q24 -14 16 -13Q20 -24 14 -36Z', K.cream).fill('M-18 -34Q-24 -30 -21 -20Q-19 -16 -15 -15Q-18 -24 -18 -34Z', K.cream);
    },
    over(p) { p.fill('M-14 -10Q-8 -18 3 -14Q12 -18 19 -10Q12 -7 3 -9Q-6 -7 -14 -10Z', K.cream); },
  },
  YOUNG: {
    L: 52, T: 66, sw: 27, hw: 9, A: 58, aw: 10.5, lw: 7.5, skin: 'light', sleeve: K.must, leg: K.dark, shoe: K.dark, hh: 52,
    f: { x: [-4, 10], y: -27, r: 5.4, m: [4, -6], mw: 6, brow: K.brown, bw: 2.4, nose: 'M3 -26Q-7 -20 -3 -15Q3 -12 9 -17Z' },
    body(p) { p.sh('M-26 -62Q0 -70 26 -62L22 24L-22 24Z', K.must, 'r', 0.55).fill('M-10 -66L0 -44L12 -66Z', K.cream); for (const y of [-34, -20, -6]) p.line(`M-22 ${y}L22 ${y}`, 2.4, K.rust); },
    head(p, s) { p.sh('M-18 -26Q-20 -54 1 -54Q21 -54 21 -26Q21 2 1 2Q-18 2 -18 -26Z', s[0], 'l', 0.36, s[1]).fill('M-20 -26Q-26 -58 -2 -60Q28 -62 23 -28Q20 -30 18 -42Q4 -40 -6 -48Q-14 -42 -16 -28Z', K.brown); },
    over(p) { p.fill('M-9 -12Q-4 -17 3 -14Q9 -17 15 -12Q9 -10 3 -11Q-3 -10 -9 -12Z', K.brown); },
  },
  ANNA: {
    L: 50, T: 58, sw: 17, hw: 7, A: 52, aw: 8, lw: 6, skin: 'light', sleeve: K.teal, leg: K.dark, shoe: K.dark, hh: 46,
    f: { x: [-4, 10], y: -24, r: 4.6, m: [4, -7], brow: hair, bw: 1.7, cheek: [[-8, -14, 3.6], [14, -14, 3]], nose: 'M4 -22L1 -14L7 -14Z' },
    back(p) { p.sh('M-24 -26Q-26 -52 0 -53Q26 -52 24 -26Q28 -2 22 10Q0 2 -22 10Q-28 -2 -24 -26Z', hair, 'r', 0.5); },
    body(p) { dress(p, 18, 58, 25, K.teal).fill(poly(-10, -60, 10, -60, 0, -50), K.cream); },
    head(p, s) { p.sh('M-16 -24Q-16 -45 0 -45Q17 -45 17 -24Q16 2 1 2Q-15 2 -16 -24Z', s[0], 'l', 0.34, s[1]).fill('M-18 -22Q-18 -50 2 -48Q20 -46 18 -22Q12 -36 2 -39Q-8 -30 -18 -22Z', hair); },
  },
  MO: {
    L: 34, T: 44, sw: 15, hw: 6, A: 38, aw: 8, lw: 8, skin: 'brown', sleeve: K.must, leg: '#3a6a8c', shoe: K.red, hh: 44, stool: 1,
    f: { x: [-3, 11], y: -21, r: 5.6, m: [5, -7], mw: 4.5, brow: K.black, bw: 1.6, nose: el(5, -15, 2.5) },
    back(p) { p.fill(el(-17, -42, 11) + el(18, -42, 11), K.dark); },
    body(p) { p.sh('M-11 -45Q-18 -40 -19 8L19 8Q18 -40 11 -45Z', K.must, 'r', 0.6).fill('M-11 -48L11 -48L10 -39L-10 -39Z', K.red).fill('M2 -42L9 -42L12 -20L4 -20Z', K.red); },
    head(p, s) { p.sh('M-18 -20Q-19 -43 0 -43Q19 -43 19 -20Q18 2 0 2Q-18 2 -18 -20Z', s[0], 'l', 0.42, s[1]).fill('M-19 -20Q-20 -46 0 -46Q20 -46 19 -20Q12 -34 0 -34Q-12 -34 -19 -20Z', K.dark); },
  },
  CAROL: {
    L: 48, T: 58, sw: 17, hw: 7, A: 52, aw: 8.5, lw: 5, skin: 'light', sleeve: K.coral, leg: K.dark, shoe: K.dark, hh: 46,
    f: { x: [-4, 10], y: -24, r: 4.6, m: [4, -7], brow: hair, bw: 1.7, cheek: [[-8, -14, 3.4], [14, -14, 3]], nose: 'M4 -22L0 -13L6 -13Z' },
    back(p) { p.sh('M-20 -30Q-22 -53 0 -53Q23 -53 21 -30Q28 0 22 12Q0 4 -21 12Q-27 0 -20 -30Z', hair, 'r', 0.55); },
    body(p) { dress(p, 18, 58, 29, K.coral, { down: 20 }).fill('M-13 -28L-23 12Q0 16 23 12L13 -28Z', K.cream).line('M-20 2Q0 6 20 2', 1, K.red).fill('M-14 -31Q0 -28 14 -31L15 -26Q0 -23 -15 -26Z', K.must); },
    head(p, s) { p.sh('M-15 -24Q-16 -45 0 -45Q17 -45 17 -24Q16 2 1 2Q-15 2 -15 -24Z', s[0], 'l', 0.34, s[1]).fill('M-17 -22Q-16 -49 2 -48Q19 -46 18 -23Q12 -36 2 -39Q-7 -29 -17 -22Z', hair); },
  },
  HAZEL: {
    L: 20, T: 32, sw: 12, hw: 5, A: 28, aw: 6, lw: 5, skin: 'pale', sleeve: K.red, leg: K.dark, shoe: K.dark, hh: 36,
    f: { x: [-3, 10], y: -17, r: 4, m: [4, -5.5], mw: 3.6, brow: '#8d8a7c', bw: 1.5, cheek: [[-7, -9, 3], [14, -9, 2.6]], nose: el(5, -12, 2.6, 2.1) },
    back(p) { p.sh(el(-1, -43, 9, 8), grey, 'l', 0.45); },
    body(p) { p.sh('M-9 -33L-20 13Q0 17 20 13L9 -33Z', K.red, 'l', 0.6).fill('M-6 -22L-11 9Q1 12 13 9L7 -22Z', K.cream).fill(poly(-10, -35, 10, -35, 5, -27, 0, -31, -5, -27), K.cream); },
    head(p, s) { point(p, -16, -17, s[0], -1); point(p, 17, -17, s[0], 1); p.sh('M-17 -17Q-18 -36 0 -36Q18 -36 18 -17Q17 2 1 2Q-16 2 -17 -17Z', s[0], 'l', 0.3, s[1]).fill('M-18 -18Q-20 -40 0 -40Q20 -40 19 -18Q14 -30 1 -30Q-12 -30 -18 -18Z', grey); },
    over(p, s, f) { glasses(p, f); },
  },
  SANTA: {
    L: 40, T: 70, sw: 27, hw: 14, A: 60, aw: 14, lw: 14, skin: 'light', sleeve: K.red, cuff: K.cream, leg: K.red, shoe: K.black, hh: 48,
    f: { x: [-4, 11], y: -26, r: 4.4, m: [4, -9], mw: 5, brow: K.cream, bw: 3.4, cheek: [[-10, -18, 4.4], [18, -18, 4]], nose: el(5, -19, 4.6, 3.8) },
    body(p) { p.sh('M-20 -70Q-52 -40 -44 6Q-38 24 0 25Q38 24 44 6Q52 -40 20 -70Z', K.red, 'l', 0.62).fill('M-6 -70L6 -70L7 24L-7 24Z', K.cream).fill('M-46 -14Q0 -6 46 -14L46 -3Q0 6 -46 -3Z', K.black).fill(rect(-9, -13, 18, 13), K.must).fill(rect(-5, -9.5, 10, 6), K.black); },
    head(p, s) { p.sh('M-19 -26Q-20 -48 1 -48Q21 -48 21 -26Q21 0 1 0Q-19 0 -19 -26Z', s[0], 'l', 0.3, s[1]); },
    beard: 1,
    over(p, s, f) { glasses(p, f, K.must); },
    hat(p, sw) { santahat(p, sw); },
  },
  KROLL: {
    L: 56, T: 62, sw: 17, hw: 6, A: 55, aw: 7.5, lw: 5, skin: 'pale', sleeve: K.plum, leg: K.dark, shoe: K.red, hh: 46,
    f: { x: [-3, 10], y: -23, r: 4.2, m: [5, -6.5], mw: 4, brow: K.dark, bw: 1.6, nose: 'M5 -22L12 -12L4 -12Z', lash: 1 },
    back(p) { p.sh('M-23 -24Q-24 -51 0 -51Q24 -51 24 -24L26 -4L-25 -4Z', K.cream, 'r', 0.3, '#8d8a7c'); },
    body(p) { p.sh('M-14 -62L-22 26L22 26L14 -62Z', K.plum, 'l', 0.6); p.sh('M-23 -62Q-27 -52 -17 -48Q0 -40 18 -48Q27 -52 23 -62Q0 -72 -23 -62Z', '#d9cba8', 'b', 0.5, K.brown); pearls(p, -51, 9); p.fill(el(-14, -40, 3), K.must); },
    head(p, s) { p.sh('M-15 -24Q-16 -45 0 -45Q17 -45 17 -24Q17 -2 3 2Q-14 0 -15 -24Z', s[0], 'l', 0.26, s[1]).fill('M-23 -22Q-24 -51 1 -51Q25 -51 24 -22L19 -20Q19 -34 14 -36Q0 -32 -13 -36Q-17 -32 -16 -20Z', K.cream); },
  },
  DEE: {
    L: 46, T: 56, sw: 21, hw: 10, A: 50, aw: 11, lw: 10, skin: 'tan', sleeve: '#d9762c', leg: '#3a5a78', shoe: K.brown, hh: 46,
    f: { x: [-4, 10], y: -22, r: 4.7, m: [4, -6.5], mw: 5, brow: K.black, bw: 2, cheek: [[-8, -13, 3.4], [14, -13, 3]], nose: 'M4 -21Q-3 -14 2 -11Q8 -10 9 -14Z' },
    back(p) { p.fill(el(-16, -22, 10) + el(-20, -9, 9) + el(18, -20, 9) + el(21, -8, 8) + el(-12, -36, 10) + el(14, -36, 10), '#3a2018'); },
    body(p) { p.sh('M-17 -56Q-29 -48 -27 10L27 10Q29 -48 17 -56Z', '#d9762c', 'l', 0.6).line('M0 -44L0 9', 1.3, K.dark).fill('M-16 -60Q0 -52 16 -60L18 -48Q0 -40 -18 -48Z', K.teal).fill('M-10 -48L-1 -46L-4 -24L-13 -26Z', K.teal); },
    head(p, s) { p.sh('M-16 -23Q-17 -43 0 -43Q18 -43 18 -23Q17 2 1 2Q-16 2 -16 -23Z', s[0], 'l', 0.4, s[1]); },
    hat(p) { p.sh('M-19 -34Q-20 -54 1 -54Q21 -54 20 -34Z', K.must, 'l', 0.5).fill('M-20 -36L20 -36L34 -31Q30 -28 18 -31L-20 -31Z', K.dark); },
  },
  PELL: {
    L: 54, T: 66, sw: 26, hw: 11, A: 58, aw: 11.5, lw: 11, skin: 'light', sleeve: '#2c5a86', leg: K.navy, shoe: K.black, hh: 46,
    f: { x: [-4, 10], y: -24, r: 4.4, m: [4, -5], mw: 5, brow: K.brown, bw: 2.4, nose: 'M4 -23Q-4 -15 1 -12Q8 -11 9 -16Z' },
    body(p) { p.sh('M-26 -62Q0 -70 26 -62Q31 -30 26 22L-26 22Q-31 -30 -26 -62Z', '#2c5a86', 'l', 0.6).fill('M-10 -66L0 -50L11 -66Z', K.cream).fill('M-2 -58L3 -58L4 -34L1 -30L-3 -34Z', K.dark).fill('M-28 -8Q0 -3 28 -8L28 0Q0 5 -28 0Z', K.black).fill(rect(-5, -8, 10, 9), K.must).fill('M11 -49L19 -49L19 -42Q15 -37 11 -42Z', K.must); },
    head(p, s) { ear(p, -17, -22, s[0]); p.sh('M-17 -25Q-18 -45 1 -45Q19 -45 19 -25Q21 2 2 3Q-19 2 -17 -25Z', s[0], 'l', 0.34, s[1]); },
    over(p) { p.fill('M-8 -11Q-2 -16 4 -13Q10 -16 15 -11Q9 -8 4 -10Q-2 -8 -8 -11Z', K.brown); },
    hat(p) { p.sh('M-26 -46Q-24 -60 2 -61Q28 -60 27 -46L19 -38L-18 -38Z', '#2c5a86', 'l', 0.55).fill('M-18 -41L19 -41Q28 -36 25 -34Q3 -38 -18 -35Z', K.black).fill('M-1 -54L6 -54L6 -48Q2 -44 -1 -48Z', K.must); },
  },
  ELF: {
    L: 18, T: 30, sw: 11, hw: 5, A: 26, aw: 6, lw: 5, skin: 'pale', sleeve: K.teal, leg: K.cream, shoe: 'elf', hh: 34,
    f: { x: [-3, 9], y: -16, r: 4, m: [4, -5.5], mw: 4, brow: '#d9762c', bw: 1.6, cheek: [[-7, -9, 3], [13, -9, 2.6]], nose: el(4, -11, 3) },
    body(p) { p.sh('M-10 -31L-17 11L17 11L10 -31Z', K.teal, 'l', 0.55).fill('M-6 -20L-9 8L11 8L8 -20Z', K.tan).line('M-6 -20L-8 -30M8 -20L8 -30', 1.4, K.tan); },
    head(p, s) { point(p, -15, -16, s[0], -1); point(p, 16, -16, s[0], 1); p.sh('M-16 -16Q-17 -34 0 -34Q17 -34 17 -16Q16 2 1 2Q-15 2 -16 -16Z', s[0], 'l', 0.3, s[1]).fill('M-17 -17Q-19 -38 1 -37Q19 -37 18 -17Q15 -25 11 -25Q7 -29 2 -24Q-4 -29 -8 -24Q-13 -26 -17 -17Z', '#d9762c'); },
    hat(p, sw) { p.sh(`M-16 -30Q-6 -58 ${14 + sw} -64Q12 -50 17 -30Q0 -35 -16 -30Z`, K.must, 'l', 0.5).fill('M-18 -33Q0 -39 18 -33L18 -28Q0 -33 -18 -27Z', K.red).fill(el(14 + sw, -64, 3), K.red); },
  },
  KID: {
    L: 24, T: 34, sw: 12, hw: 5, A: 30, aw: 6, lw: 5, skin: 'light', sleeve: '#e58a86', leg: K.cream, shoe: K.red, hh: 38,
    f: { x: [-3, 10], y: -18, r: 4.4, m: [4, -6], mw: 3.6, brow: '#c98d2c', bw: 1.5, cheek: [[-7, -10, 3.2], [14, -10, 2.8]], nose: el(5, -13, 2) },
    back(p) { p.line('M-15 -20L-22 6', 7, K.must).line('M16 -20L23 6', 7, K.must).fill(el(-22, 8, 3.4) + el(23, 8, 3.4), K.red); },
    body(p) { dress(p, 12, 35, 21, '#e58a86', { down: 10 }).fill(poly(-9, -36, 9, -36, 6, -29, 0, -33, -6, -29), K.cream); },
    head(p, s) { p.sh('M-16 -18Q-17 -38 0 -38Q17 -38 17 -18Q16 2 1 2Q-15 2 -16 -18Z', s[0], 'l', 0.3, s[1]).fill('M-17 -16Q-19 -42 0 -42Q19 -42 18 -16Q14 -31 1 -31Q-12 -31 -17 -16Z', K.must); },
  },
  INGRID: {
    L: 22, T: 34, sw: 11, hw: 5, A: 29, aw: 6, lw: 5, skin: 'pale', sleeve: K.sky, leg: K.sky, shoe: K.cream, hh: 36,
    f: { x: [-3, 9], y: -17, r: 4.4, m: [4, -5.5], mw: 3.4, brow: '#c9a860', bw: 1.4, cheek: [[-7, -9, 3], [13, -9, 2.6]], nose: el(4, -12, 1.9) },
    back(p) { p.line('M-14 -18L-19 8', 6, '#e6cf90').line('M15 -18L20 8', 6, '#e6cf90'); },
    body(p) { dress(p, 11, 35, 18, K.sky, { down: 14, k: 0.4 }); for (const [x, y] of [[-6, -20], [5, -12], [-9, -3], [9, 4], [0, -28]]) p.fill(el(x, y, 1.6), K.cream); },
    head(p, s) { p.sh('M-15 -17Q-16 -36 0 -36Q16 -36 16 -17Q15 2 1 2Q-14 2 -15 -17Z', s[0], 'l', 0.28, s[1]).fill('M-16 -15Q-18 -40 0 -40Q18 -40 17 -15Q14 -29 5 -30Q-10 -28 -16 -15Z', '#e6cf90'); },
  },
  ROBBER: {
    L: 60, T: 66, sw: 24, hw: 9, A: 60, aw: 10, lw: 9, skin: 'light', sleeve: K.dark, leg: '#4a5a52', shoe: K.brown, hh: 48,
    f: { x: [-4, 10], y: -23, r: 4.6, m: [4, -6], mw: 5, brow: K.brown, bw: 2.6, nose: 'M4 -22Q-5 -13 1 -10Q9 -9 10 -15Z' },
    body(p) { const d = 'M-23 -64Q0 -70 23 -64L20 14L-20 14Z'; p.fill(d, K.cream).clip(d, () => { for (let y = -62; y < 14; y += 16) p.fill(rect(-30, y, 60, 8), K.dark); p.spray([-30, -70, 30, 14], 'l', 0.4); }); },
    head(p, s) { ear(p, -17, -21, s[0]); p.sh('M-17 -24Q-17 -44 1 -44Q19 -44 19 -24Q21 2 2 3Q-19 2 -17 -24Z', s[0], 'l', 0.36, s[1]).sh('M-18 -14Q-10 -4 2 -6Q14 -4 20 -14Q18 3 2 4Q-16 3 -18 -14Z', null, 'b', 0.4, K.brown); },
    hat(p) { p.sh('M-19 -33Q-20 -56 1 -57Q22 -56 21 -33Z', K.dark, 'r', 0.4, K.steel).fill('M-20 -38L21 -38L21 -31L-20 -31Z', '#33464e'); },
  },
  BARB: {
    L: 46, T: 60, sw: 24, hw: 11, A: 52, aw: 12, lw: 11, skin: 'light', sleeve: K.red, leg: '#3a5a78', shoe: K.brown, hh: 44,
    f: { x: [-4, 9], y: -21, r: 4.2, m: [3, -6], mw: 5, brow: grey, bw: 2.2, cheek: [[-9, -13, 4], [14, -13, 3.6]], nose: 'M3 -20Q-5 -13 1 -10Q8 -9 9 -14Z' },
    back(p) { p.fill(el(-14, -9, 9) + el(17, -9, 8) + el(-17, -19, 7) + el(19, -19, 6), grey); },
    body(p) { const d = 'M-20 -60Q-30 -50 -29 18L29 18Q30 -50 20 -60Z'; p.fill(d, K.red).clip(d, () => { for (let i = -30; i < 30; i += 13) p.fill(rect(i, -62, 5.5, 84), '#8c2a2c'); for (let y = -56; y < 20; y += 13) p.g.globalAlpha *= 0.65, p.fill(rect(-32, y, 64, 5.5), K.black), (p.g.globalAlpha = 1); p.spray([-30, -60, 30, 18], 'l', 0.45); }).line('M0 -58L0 17', 1.4); },
    head(p, s) { p.sh('M-16 -22Q-17 -42 0 -42Q18 -42 18 -22Q17 2 1 2Q-16 2 -16 -22Z', s[0], 'l', 0.34, s[1]); },
    hat(p) { p.fill('M-24 -36Q-28 -14 -20 -10Q-13 -14 -15 -34ZM24 -36Q28 -14 21 -10Q15 -14 17 -34Z', K.tan).sh('M-20 -32Q-21 -56 1 -56Q22 -56 21 -32Z', K.olive, 'l', 0.55).sh('M-18 -44L19 -44L20 -31L-19 -31Z', K.tan, 'b', 0.4, K.brown); },
  },
  PETRA: {
    L: 44, T: 54, sw: 18, hw: 7, A: 48, aw: 8.5, lw: 5, skin: 'light', sleeve: '#9a6f9e', leg: K.dark, shoe: K.dark, hh: 42,
    f: { x: [-4, 9], y: -20, r: 4, m: [3, -6], mw: 4, brow: '#7a6a5a', bw: 1.6, nose: 'M3 -19Q-2 -12 2 -10Q8 -10 8 -13Z' },
    back(p) { p.sh(el(-2, -46, 10, 8), '#8a7a6a', 'l', 0.4); },
    body(p) { dress(p, 19, 54, 23, '#9a6f9e', { down: 16 }).line('M0 -46L0 14', 1); pearls(p, -51, 8); },
    head(p, s) { p.sh('M-15 -20Q-16 -40 0 -40Q17 -40 17 -20Q16 2 1 2Q-15 2 -15 -20Z', s[0], 'l', 0.32, s[1]).fill('M-17 -18Q-19 -44 0 -44Q19 -44 18 -18Q14 -32 1 -33Q-12 -32 -17 -18Z', '#8a7a6a'); },
    over(p, s, f) { glasses(p, f, K.red); },
  },
  GUARD: {
    L: 52, T: 60, sw: 22, hw: 9, A: 54, aw: 10, lw: 9, skin: 'deep', sleeve: K.olive, leg: '#454d28', shoe: K.black, hh: 44,
    f: { x: [-4, 10], y: -22, r: 4.5, m: [4, -6], mw: 4.6, brow: K.black, bw: 2, nose: el(4, -14, 3.4, 2.8) },
    back(p) { p.fill(el(-14, -16, 8) + el(16, -16, 7), K.black); },
    body(p) { p.sh('M-22 -58Q0 -65 22 -58L24 18L-24 18Z', K.olive, 'l', 0.6).line('M0 -58L0 16', 1.2).fill('M-24 -6L24 -6L24 1L-24 1Z', K.black).fill(rect(-4, -7, 8, 9), K.must).fill(rect(-16, -44, 10, 9) + rect(7, -44, 10, 9), '#545d2f'); },
    head(p, s) { p.sh('M-16 -22Q-17 -42 0 -42Q18 -42 18 -22Q17 2 1 2Q-16 2 -16 -22Z', s[0], 'l', 0.42, s[1]); },
    hat(p) { p.sh('M-20 -36Q-20 -54 1 -54Q21 -54 21 -36Z', K.olive, 'l', 0.5).fill('M-20 -38L21 -38Q33 -34 30 -31L-20 -32Z', K.black).fill(el(1, -45, 3), K.must); },
  },
};
export const isPerson = (w) => !!CAST[w];
export const santahat = (p, sw = 0, w = 1) => p.at(0, 0, () => p.sh(`M-21 -42Q-16 -72 8 -70Q${28 + sw} -68 ${34 + sw * 2} -42Q24 -56 15 -54L20 -42Z`, K.red, 'l', 0.55).fill(round(-24, -46, 48, 10, 5), K.cream).fill(el(34 + sw * 2, -40, 5.6), K.cream), { sx: w });
const beard = (p, talk = 0) => p.sh(`M-22 -24Q-28 -2 -15 14Q-6 ${26 + talk * 3} 3 ${27 + talk * 3}Q14 ${26 + talk * 3} 20 14Q30 -2 23 -24Q17 -8 2 -11Q-14 -8 -22 -24Z`, K.cream, 'b', 0.3, '#a89c80').fill('M-12 -11Q-5 -19 4 -15Q13 -19 21 -11Q12 -7 4 -10Q-4 -7 -12 -11Z', '#fff6de');

// ---------- faces ----------
// brow: inner and outer end, up is negative; lid: how much of the eye it hides; m: the bend of the mouth
const MOOD = {
  calm: { b: [0, 0], m: 1.6 }, warm: { b: [-1.4, -0.4], m: 3.4 }, sly: { b: [1.4, -2.6], lid: 0.36, m: 3, side: 1 }, stern: { b: [2.6, -0.6], lid: 0.2, m: -0.6 },
  sad: { b: [-3.4, 1.6], lid: 0.22, m: -3 }, worry: { b: [-3.2, 0.4], m: -1.6 }, angry: { b: [4, -2.8], lid: 0.26, m: -3 }, afraid: { b: [-4.2, -1.4], big: 1.12, tiny: 0.7, m: -2.4, wave: 1 },
  shock: { b: [-5, -4.4], big: 1.22, tiny: 0.66, m: 0, o: 1 }, tired: { b: [-0.8, 1.8], lid: 0.5, m: -1 }, joy: { b: [-3.4, -2.4], big: 1.06, m: 5, open: 1 },
};
function face(p, c, st) {
  const f = c.f, [skin, dark, nose] = S[c.skin], m = MOOD[st.mood] || MOOD.calm, gx = st.gx, gy = st.gy;
  for (const [x, y, r] of f.cheek || []) p.g.globalAlpha *= 0.42, p.fill(el(x, y, r), K.red), (p.g.globalAlpha /= 0.42);
  f.x.forEach((x, i) => {
    const r = f.r * (m.big || 1);
    if (st.shut) return p.line(`M${x - r * 0.8} ${f.y}Q${x} ${f.y + r * 0.8} ${x + r * 0.8} ${f.y}`, 1.6);
    p.fill(el(x, f.y, r), K.cream).fill(el(x + gx * r * 0.46, f.y + gy * r * 0.46, r * 0.47 * (m.tiny || 1)), K.dark);
    const lid = Math.max(m.lid || 0, f.stern && !m.big ? 0.16 : 0);
    if (lid) p.clip(el(x, f.y, r + 0.3), () => { const d = (i ? 1 : -1) * (m.b[1] - m.b[0]) * 0.22, y = f.y - r + r * 2 * lid; p.fill(`M${x - r - 1} ${f.y - r - 2}L${x + r + 1} ${f.y - r - 2}L${x + r + 1} ${y + d}L${x - r - 1} ${y - d}Z`, skin).line(`M${x - r} ${y - d}L${x + r} ${y + d}`, 1.1, dark); });
    if (f.lash) p.line(`M${x - r} ${f.y - r * 0.5}Q${x} ${f.y - r * 1.5} ${x + r * 1.1} ${f.y - r * 0.6}L${x + r * 1.7} ${f.y - r * 1.1}`, 1.2);
  });
  f.x.forEach((x, i) => {
    const w = f.r * 1.05, y = f.y - f.r - 4 - (m.big ? 1.4 : 0) - st.talk * 1.2, up = f.stern && Math.abs(m.b[0]) < 1 ? 2.2 : 0, a = i ? -1 : 1, one = m.side && i ? -2 : 0;
    p.line(`M${x - a * w} ${y + m.b[1] - up * 0.6 + one}Q${x} ${y + (m.b[0] + m.b[1]) / 2 - 1.6 + one} ${x + a * w} ${y + m.b[0] + up + one}`, f.bw, f.brow);
  });
  p.fill(f.nose, nose);
  const [mx, my] = f.m, w = f.mw || 5.6, t = st.talk;
  if (t > 0.12) {
    // three shapes of an open mouth, taken in turn while the voice is loud
    const h = 1.2 + t * 4.6, q = [1, 0.72, 0.9][st.step % 3] * w;
    p.fill(`M${mx - q} ${my - 0.6}Q${mx} ${my - 1.8 - (m.m < 0 ? 1.4 : 0)} ${mx + q} ${my - 0.6}Q${mx + q * 0.8} ${my + h} ${mx} ${my + h}Q${mx - q * 0.8} ${my + h} ${mx - q} ${my - 0.6}Z`, K.dark);
    if (h > 3) p.fill(el(mx, my + h - 1.3, q * 0.5, 1.2), K.red);
  } else if (m.o) p.fill(el(mx, my + 0.6, w * 0.5, w * 0.66), K.dark);
  else if (m.open && !st.shut) p.fill(`M${mx - w} ${my - 2}Q${mx} ${my} ${mx + w} ${my - 2}Q${mx + w * 0.7} ${my + 4.6} ${mx} ${my + 4.8}Q${mx - w * 0.7} ${my + 4.6} ${mx - w} ${my - 2}Z`, K.dark).fill(`M${mx - w * 0.86} ${my - 1.8}Q${mx} ${my} ${mx + w * 0.86} ${my - 1.8}L${mx + w * 0.7} ${my - 0.2}Q${mx} ${my + 1.4} ${mx - w * 0.7} ${my - 0.2}Z`, K.cream);
  else if (m.wave) p.line(`M${mx - w * 0.8} ${my + 0.6}Q${mx - w * 0.4} ${my - 2} ${mx} ${my}Q${mx + w * 0.4} ${my + 2} ${mx + w * 0.8} ${my - 0.4}`, 1.5, K.red);
  else p.line(`M${mx - w * (m.side ? 0.4 : 0.8)} ${my - m.m * 0.25}Q${mx} ${my + m.m * 0.75} ${mx + w * 0.85} ${my - m.m * (m.side ? 0.7 : 0.25)}`, 1.5, K.red);
}

// ---------- bodies ----------
// Where the hips, feet and hands are in each pose. Hands are measured from their own shoulder in arm lengths, feet from the hips in leg lengths.
const POSE = {
  stand: { l: [-0.16, 0.94], r: [0.16, 0.94] },
  sit: { sit: 1, l: [0.42, 0.62], r: [0.44, 0.56] },
  tied: { sit: 1, l: [0.1, 0.7], r: [-0.1, 0.7] },
  up: { l: [-0.42, -0.86], r: [0.42, -0.86], wave: 1 },
  point: { l: [-0.16, 0.94], r: [0.98, -0.06] },
  hug: { lean: 7, l: [0.94, 0.1], r: [0.8, 0.26] },
  kneel: { hip: 0.46, feet: [-0.52, 0.42], l: [0.3, 0.72], r: [0.42, 0.62] },
  lie: { flat: 1, l: [-0.1, 0.9], r: [0.1, 0.9] },
  cover: { face: 1 },
  sneak: { hip: 0.84, lean: 12, feet: [-0.42, 0.3], l: [0.5, 0.34], r: [0.62, 0.2], step: 1 },
  fly: { ride: 1, l: [0.74, 0.36], r: [0.8, 0.26] },
  reach: { lean: 16, feet: [-0.3, 0.34], l: [0.86, 0.14], r: [1, -0.04] },
  give: { lean: 4, l: [0.62, 0.42], r: [0.78, 0.24] },
  carry: { lean: -4, l: [0.6, 0.42], r: [0.62, 0.36] },
  sleep: { sit: 1, lean: 14, tilt: 22, l: [0.3, 0.7], r: [0.42, 0.66], shut: 1 },
  bike: { bike: 1, lean: 14, l: [0.86, 0.3], r: [0.88, 0.24] },
  back: { l: [-0.16, 0.94], r: [0.16, 0.94], away: 1 },
};
const lerp = (a, b, k) => a + (b - a) * k;
// the bend of an arm or a leg of two equal halves
function bend(x0, y0, x1, y1, len, way) {
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, (len * len) / 4 - Math.min(d, len) ** 2 / 4));
  return [(x0 + x1) / 2 + (-dy / d) * h * way, (y0 + y1) / 2 + (dx / d) * h * way];
}
// elbows hang down, or out to the side when the arm goes straight down or up
const elbow = ([x, y], side, up) => (up < -0.3 ? 0 : y) + side * x * (up > 0.8 || up < -0.3 ? 2 : 0.25);
export class Person {
  constructor(who) {
    Object.assign(this, { who, c: CAST[who], person: true, visible: false, x: 0, y: 0, dx: 0, dy: 0, rot: 0, alpha: 1, face: 1, goal: { x: 0, y: 0 }, now: null, blink: Math.random() * 4, st: { mood: 'calm', talk: 0, gx: 0.4, gy: 0, step: 0 }, swing: 0, seed: who.length * 1.7 + who.charCodeAt(0) });
  }
  place(a, enter, set) {
    this.a = a;
    this.goal = { x: a.x, y: set.lift?.(a, this.who) || 0 };
    this.set = set;
    if (enter) ((this.x = a.x), (this.now = null));
    this.y = this.goal.y;
  }
  get spec() { return POSE[this.a.pose] || POSE.stand; }
  // the height of the eyes, in metres, for the camera
  get eye() {
    const c = this.c, q = this.spec, seat = this.set?.seat ?? 0.44, e = -c.f.y / 100;
    if (q.flat || (q.shut && this.set?.bed)) return this.goal.y + (q.flat ? 0.25 : 0.75);
    const hip = q.sit ? Math.max(seat, 0.12) : q.ride ? 0.06 : q.bike ? 0.72 : (c.L / 100) * (q.hip || 1);
    return this.goal.y + hip + (c.T / 100) * (q.lean > 10 ? 0.95 : 1) + e;
  }
  tick(dt, t, o) {
    // called twelve times a second; o = { talk, side, mood, gx, gy }
    const d = this.goal.x - this.x;
    this.walking = Math.abs(d) > 0.03;
    this.x = this.walking ? this.x + Math.sign(d) * Math.min(Math.abs(d), dt * (Math.abs(d) > 1.6 ? 3.4 : 2.1)) : this.goal.x;
    this.phase = (this.phase || 0) + dt * 10;
    if (this.walking) this.face = Math.sign(d);
    else if (o.side) this.face = o.side;
    this.blink -= dt;
    if (this.blink < -0.12) this.blink = 1.6 + Math.random() * 3.4;
    this.swing = this.swing * 0.8 + Math.sin(t * 2.1 + this.seed) * 0.4;
    Object.assign(this.st, { mood: o.mood, talk: lerp(this.st.talk, o.talk, 0.7), gx: o.gx * this.face, gy: o.gy, shut: this.blink < 0 || !!this.spec.shut, step: this.st.step + 1 });
    this.t = t;
    this.pose();
  }
  pose() {
    const { c, a, t } = this, q = this.spec, { L, T, A, sw, hw } = c, breath = Math.sin(t * 1.9 + this.seed) * 0.6, talk = this.st.talk, w = this.walking ? Math.sin(this.phase) : 0;
    const seat = (this.set?.seat ?? 0.44) * 100, n = {};
    n.lean = (q.lean || 0) + (this.walking ? 4 : 0) + Math.sin(t * 1.3 + this.seed) * 0.8 + talk * 1.6;
    n.tilt = (q.tilt || 0) + Math.sin(t * 1.7 + this.seed * 2) * 1.6 + talk * Math.sin(t * 9) * 3 + ({ sad: 7, tired: 6, sly: -5, joy: -4, worry: 3, shock: -5 }[this.st.mood] || 0);
    const low = q.sit && seat < 24;
    n.hy = q.sit ? Math.max(seat, 12) : q.ride ? 6 : q.bike ? 72 : L * (q.hip || 1) - Math.abs(w) * 1.5;
    if (q.sit) ((n.lx = low ? L * 0.94 : L * 0.5 + 4), (n.rx = low ? L * 0.8 : L * 0.42 - 6), (n.ly = n.ry = 0));
    else if (q.ride) ((n.lx = L * 0.34), (n.rx = L * 0.28), (n.ly = n.ry = -L * 0.72 + n.hy));
    else if (q.bike) { const u = t * 5; ((n.lx = 14 + Math.cos(u) * 13), (n.ly = 24 + Math.sin(u) * 13), (n.rx = 14 - Math.cos(u) * 13), (n.ry = 24 - Math.sin(u) * 13)); }
    else {
      const [f0, f1] = q.feet || [-hw / L, hw / L];
      ((n.lx = f0 * L + w * L * 0.34), (n.rx = f1 * L - w * L * 0.34), (n.ly = Math.max(0, Math.cos(this.phase)) * (this.walking ? 8 : 0)), (n.ry = Math.max(0, -Math.cos(this.phase)) * (this.walking ? 8 : 0)));
      if (this.walking) ((n.lx = w * L * 0.42), (n.rx = -w * L * 0.42));
    }
    let l = q.l || [0, 0], r = q.r || [0, 0];
    if (q.wave) ((l = [l[0] + Math.sin(t * 9) * 0.1, l[1]]), (r = [r[0] - Math.sin(t * 9 + 1) * 0.1, r[1]]));
    if (a.hold && !['up', 'give', 'reach', 'carry', 'bike'].includes(a.pose)) ((r = [0.28, 0.56]), BOTH.has(a.hold) && (l = [0.62, 0.62]));
    if (a.hold === 'phone' && !['give', 'up'].includes(a.pose)) r = [0.12, -0.32 * (c.hh / c.A) - 0.1];
    if (talk > 0.1 && ['stand', 'sit', 'kneel'].includes(a.pose)) { const k = 0.5 + Math.sin(t * 4.3) * 0.5; if (!a.hold) r = [lerp(r[0], 0.6, k), lerp(r[1], 0.36, k)]; else if (!BOTH.has(a.hold)) l = [lerp(l[0], -0.3, k), lerp(l[1], 0.6, k)]; }
    if (this.walking && !a.hold && a.pose === 'stand') ((l = [w * 0.4 - 0.05, 0.86]), (r = [-w * 0.4 + 0.05, 0.86]));
    if (q.face) ((l = [(sw + 1) / A, -(c.hh * 0.22) / A]), (r = [(-sw + 12) / A, -(c.hh * 0.24) / A]));
    ((n.hlx = l[0] * A), (n.hly = l[1] * A + breath), (n.hrx = r[0] * A), (n.hry = r[1] * A + breath));
    n.up = breath * 0.5;
    if (!this.now) this.now = n;
    else for (const k in n) this.now[k] = lerp(this.now[k] ?? n[k], n[k], this.walking || q.bike ? 0.8 : 0.5);
  }
  draw(p) {
    const { c, a, st } = this, q = this.spec, n = this.now, g = p.g, { L, T, A, sw, hw } = c, skin = S[c.skin], coat = a.worn === 'coat', santa = a.worn === 'santa' && this.who !== 'SANTA', inBed = q.shut && this.set?.bed;
    if (!n) return;
    g.save();
    g.globalAlpha *= this.alpha;
    g.translate((this.x + this.dx) * 100, -(this.y + this.dy) * 100);
    if (inBed) this.face = 1;
    if (q.flat || inBed) { g.translate((-(L + T + c.hh) / 2) * this.face, -sw * 0.8 - (inBed ? 54 : 0)); g.scale(this.face, 1); g.rotate(Math.PI / 2); if (inBed) st.shut = true; }
    else g.scale(this.face, 1);
    if (this.rot) { g.translate(0, -60); g.rotate(this.rot); g.translate(0, 60); }
    const sleeve = santa ? K.red : coat ? '#4a3a34' : c.sleeve, leg = santa ? K.red : c.leg;
    const hy = -n.hy, sit = q.sit;
    if (a.hold === 'bike' || q.bike) p.at(q.bike ? 6 : 34, 0, () => HELD.bike(p, this.t * (q.bike ? 5 : 0)));
    if (sit && c.stool && this.set?.stool && !(this.set.seat < 0.24)) p.fill(rect(-17, hy + 4, 34, 5), K.must).line(`M-10 ${hy + 9}L-15 0M10 ${hy + 9}L15 0`, 3, K.brown);
    // legs, far one first
    const foot = (x, y, far) => p.at(x, -y, () => {
      if (c.shoe === 'elf') { p.fill('M-6 -8L6 -8L8 -5Q22 -5 24 -12Q28 -4 23 0Q18 3 -7 2Z', far ? '#b8372a' : K.red).fill(el(24, -13, 2.8), K.must); }
      else p.fill('M-5 -7L6 -7Q16 -6 17 2L-6 2Z', santa ? K.black : c.shoe);
    }, { s: c.shoe === 'elf' && this.who !== 'TINY' ? 0.6 : c.L < 40 ? 0.7 : 1 });
    const bent = sit || q.ride || q.bike || q.hip || q.lean > 10 || this.walking;
    const limb = (x, y, fx, fy, far) => { const d0 = Math.hypot(fx - x, -fy - 5 - y), [kx, ky] = bend(x, y, fx, -fy - 5, bent ? Math.max(L, d0) : d0 * 1.004, -1); const d = q.flat ? `M${x} ${y}L${fx} ${-fy - 5}` : `M${x} ${y}L${kx.toFixed(1)} ${ky.toFixed(1)}L${fx.toFixed(1)} ${(-fy - 5).toFixed(1)}`; p.line(d, c.lw, leg); if (far) (g.globalAlpha *= 0.22, p.line(d, c.lw, K.dark), g.globalAlpha /= 0.22); foot(fx, fy, far); };
    if (!this.boxed) limb(-hw * (sit ? 0.2 : 1), hy, n.lx, n.ly, 1);
    if (!sit && !q.ride) limb(hw, hy, n.rx, n.ry);
    const skirt = c.lw <= 6;
    if ((sit || q.ride) && skirt && !this.boxed) limb(hw * 0.6, hy, n.rx, n.ry);
    g.save();
    g.translate(0, hy);
    g.rotate((n.lean * Math.PI) / 180);
    const wide = sit || q.ride ? 0.94 : 1;
    if (!q.away) p.at(0, -T - 1 - n.up, () => c.back?.(p), { r: n.tilt });
    if (coat || santa) {
      const w = Math.max(sw, 20) * (santa ? 1.25 : 1.1), col = santa ? K.red : '#4a3a34';
      p.sh(`M${-w * 0.75} ${-T - 1}Q${-w * 1.35} ${-T * 0.6} ${-w * 1.3} ${L * 0.42}L${w * 1.3} ${L * 0.42}Q${w * 1.35} ${-T * 0.6} ${w * 0.75} ${-T - 1}Z`, col, 'l', 0.55);
      if (santa) p.fill(rect(-5, -T, 10, T + L * 0.42), K.cream).fill(rect(-w * 1.3, -12, w * 2.6, 9), K.black).fill(rect(-7, -13, 14, 11), K.must).fill(rect(-w * 1.32, L * 0.42 - 5, w * 2.64, 8), K.cream);
      else p.line(`M0 ${-T}L0 ${L * 0.4}`, 1.4, K.black).fill(poly(-14, -T - 2, 14, -T - 2, 0, -T + 22), K.cream).fill(el(5, -T * 0.4, 2) + el(5, -T * 0.12, 2), K.must);
    } else p.at(0, 0, () => c.body(p), { sx: wide });
    // neck and head
    p.fill(rect(-5, -T - 4, 10, 8), skin[0]);
    p.at(sit ? 2 : 0, -T - 1 - n.up, () => {
      if (q.away) { c.back?.(p); p.sh(el(0, -c.hh / 2, c.hh * 0.42, c.hh / 2), this.who === 'FRANK' ? skin[0] : c.f.brow, 'l', 0.5); }
      else {
        c.head(p, skin);
        face(p, c, st);
        c.over?.(p, skin, c.f);
        if (c.beard || santa) beard(p, st.talk), st.talk > 0.12 && p.fill(el(c.f.m[0], -7, 4, 1 + st.talk * 3.4), K.dark);
      }
      if (santa) p.at(0, -(c.hh - 48), () => santahat(p, this.swing, c.hh > 50 ? 1.12 : 1));
      else c.hat?.(p, this.swing);
    }, { r: n.tilt });
    g.restore();
    if ((sit || q.ride) && !skirt && !this.boxed) limb(hw * 0.6, hy, n.rx, n.ry);
    // arms on top of everything; the right hand holds
    const rad = (n.lean * Math.PI) / 180, joint = (x, y) => [x * Math.cos(rad) - y * Math.sin(rad), hy + x * Math.sin(rad) + y * Math.cos(rad)];
    const arm = (side, hx, hy2, far) => {
      const [x, y] = joint(side * (sw - c.aw * 0.35), -T + c.aw * 0.55), ex = x + hx, ey = y + hy2, [bx, by] = [bend(x, y, ex, ey, A, 1), bend(x, y, ex, ey, A, -1)].sort((u, v) => elbow(v, side, hy2 / A) - elbow(u, side, hy2 / A))[0];
      const qx = bx * 1.35 - (x + ex) * 0.175, qy = by * 1.35 - (y + ey) * 0.175, d = `M${x.toFixed(1)} ${y.toFixed(1)}Q${qx.toFixed(1)} ${qy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
      p.line(d, c.aw, sleeve);
      if (far) (g.globalAlpha *= 0.16, p.line(d, c.aw, K.dark), g.globalAlpha /= 0.16);
      const ang = Math.atan2(ey - qy, ex - qx), cw = c.aw * 0.56, ux = Math.cos(ang), uy = Math.sin(ang);
      if (c.cuff || santa) p.line(`M${(ex - ux * 1.5 - uy * cw).toFixed(1)} ${(ey - uy * 1.5 + ux * cw).toFixed(1)}L${(ex - ux * 1.5 + uy * cw).toFixed(1)} ${(ey - uy * 1.5 - ux * cw).toFixed(1)}`, 4, K.cream, 'butt');
    };
    const spot = (side, hx, hy2) => { const [x, y] = joint(side * (sw - c.aw * 0.35), -T + c.aw * 0.55); return [x + hx, y + hy2]; };
    const hand = (side, hx, hy2) => { const [x, y] = spot(side, hx, hy2); p.fill(el(+x.toFixed(1), +y.toFixed(1), c.aw * 0.52), santa ? K.black : skin[0]); };
    if (a.pose === 'tied') { arm(-1, n.hlx, n.hly, 1); arm(1, n.hrx, n.hry); for (let i = 0; i < 4; i++) p.line(`M${-sw - 6} ${hy - T * 0.7 + i * 8}Q0 ${hy - T * 0.7 + i * 8 + 5} ${sw + 6} ${hy - T * 0.7 + i * 8}`, 3, K.tan); }
    else {
      arm(-1, n.hlx, n.hly, 1);
      if (!BOTH.has(a.hold)) hand(-1, n.hlx, n.hly);
      arm(1, n.hrx, n.hry);
      if (a.hold && a.hold !== 'bike' && HELD[a.hold]) { const [x, y] = spot(1, n.hrx, n.hry); p.at(x + (BOTH.has(a.hold) ? 6 : 2), y, () => HELD[a.hold](p), { s: this.who === 'TINY' || L > 40 ? 1 : 0.8 }); }
      hand(1, n.hrx, n.hry);
      if (BOTH.has(a.hold)) hand(-1, n.hlx, n.hly);
    }
    if (a.worn === 'net') for (let i = -4; i < 5; i++) p.line(`M${i * 9 - 30} ${hy - T - c.hh}L${i * 9 + 30} 0M${i * 9 + 30} ${hy - T - c.hh}L${i * 9 - 30} 0`, 0.9, K.cream);
    g.restore();
  }
}
const BOTH = new Set(['book', 'album', 'box', 'gift', 'sack', 'pot', 'plate', 'pie', 'horse', 'toolbox']);
