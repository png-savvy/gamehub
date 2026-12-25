// The company: eight jointed paper actors, all drawn in three-quarter view facing right (a facing of -1 mirrors them).
// Body units are centimetres. Bodies move on twelves, like stop motion; faces are repainted live for gaze, blink and speech.
import { T, card, canvas, piece, poly, rect, disc, texture } from './paper.js';

const INK = '#1b1420';
const S = {
  ADA: { h: 168, skin: '#e2ac86', dark: '#a9684f', iris: '#3f6f6a', brow: '#6b2d1c', lip: '#a8483f', chin: 14.2, w: 10.2, jaw: 0.55, coat: '#26365f', coat2: '#1a2546', trim: '#d9a441', sw: 18, ww: 12.5, hw: 20, hem: 84, glove: '#5a3322', lash: 1 },
  EMIL: { h: 178, skin: '#dba47e', dark: '#9c6047', iris: '#4d7a52', brow: '#5a2618', lip: '#a05747', chin: 15.4, w: 10.4, jaw: 0.72, coat: '#8a5a34', coat2: '#63391f', trim: '#c98f3f', sw: 20.5, ww: 16, hw: 22, hem: 88 },
  PIA: { h: 124, skin: '#e8b793', dark: '#b2735a', iris: '#5a3d2a', brow: '#3a2119', lip: '#b5574e', chin: 12.4, w: 10.4, jaw: 0.6, coat: '#d99a2b', coat2: '#a96d1a', trim: '#f3e2bb', sw: 13.5, ww: 12, hw: 19, hem: 54, lash: 1, eye: 1.22, arm: 0.72, scale: 0.92 },
  DAHL: { h: 186, skin: '#d3a68b', dark: '#8f6355', iris: '#5f7f98', brow: '#7b7a80', lip: '#96574d', chin: 16.6, w: 9.6, jaw: 0.62, coat: '#5b6675', coat2: '#3c4553', trim: '#2c2a33', sw: 20.5, ww: 15.5, hw: 21, hem: 98, glove: '#1f1d26' },
  JANEK: { h: 180, skin: '#e6b594', dark: '#b2745c', iris: '#5b86a5', brow: '#b98a4a', lip: '#ad6355', chin: 14.6, w: 9.8, jaw: 0.6, coat: '#5a6b4d', coat2: '#3f4d37', trim: '#c9a557', sw: 18.5, ww: 13, hw: 16.5, hem: 66 },
  BRUNO: { h: 172, skin: '#c98d6a', dark: '#87523c', iris: '#5a4632', brow: '#9a948c', lip: '#8c4a3c', chin: 14.5, w: 11.8, jaw: 0.85, coat: '#3e4a59', coat2: '#28313d', trim: '#7d5a37', sw: 25, ww: 24, hw: 25, hem: 60 },
  MARTA: { h: 166, skin: '#e6b48f', dark: '#a86d57', iris: '#5a3d2a', brow: '#3a2119', lip: '#a5554c', chin: 14.6, w: 9.7, jaw: 0.52, coat: '#7c3f48', coat2: '#552832', trim: '#d8c9ae', sw: 17.5, ww: 12.5, hw: 20, hem: 92, lash: 1 },
  ODILE: { h: 160, skin: '#e3b79d', dark: '#a8776a', iris: '#6d5a94', brow: '#5d3a4b', lip: '#a02b45', chin: 14.6, w: 9.6, jaw: 0.5, coat: '#6b2f63', coat2: '#451c45', trim: '#e0b85c', sw: 18, ww: 15, hw: 31, hem: 122, lash: 1.6, glove: '#2a1a30' },
};

// ---------- heads: what lies behind the features, and what lies over them ----------
const faceShape = (s) => {
  const { w, chin: c, jaw: j } = s;
  return new Path2D(`M${-w * 0.95} -3C${-w} -17 ${w * 0.95} -18 ${w} -4C${w * 1.02} -1 ${w * 0.88} 1 ${w * 0.95} 4.4C${w * 0.98} ${c * 0.6} ${3 + w * j * 0.75} ${c * 0.93} ${3 + 3.2 * (j + 0.4)} ${c}Q3 ${c + 1.1} ${3 - 3.6 * (j + 0.4)} ${c - 0.2}C${-w * j * 0.8} ${c - 2.2} ${-w * 0.9} ${c * 0.55} ${-w * 0.95} -3Z`);
};
const hairs = {
  ADA: {
    back: (g) => piece(g, 'M-11 -8C-15 2 -14 11 -9.5 13.5C-4 14 -3 8 -4 2L10 -6L9 -13L-6 -15Z', '#7a3020', { fade: [-14, 0, 2, 4, 'rgba(20,0,10,.5)', 'rgba(255,140,80,.12)'] }),
    over: (g) => {
      piece(g, 'M-10.6 -9C-13.5 0 -12.6 9 -10 12.6C-7 12 -6.2 6 -6.6 1C-7 -3 -5 -6 -1 -8.4L-3 -12Z', '#8d3a25', { fade: [-13, 0, -4, 6, 'rgba(20,0,10,.4)', 'rgba(255,160,90,.2)'] });
      piece(g, 'M7.4 -9C10 -8 11.4 -5 11 0.5C10.2 -2 9 -4.6 6 -7Z', '#7a3020');
      // the peaked cap
      piece(g, 'M-12.4 -9.5C-15 -17 -12 -22.5 -1 -22.8C9.5 -22.8 14 -18 12.6 -10.6Q0 -13.6 -12.4 -9.5Z', '#223056', { fade: [-14, -20, 12, -10, 'rgba(120,150,230,.22)', 'rgba(5,5,25,.5)'] });
      piece(g, 'M-12.6 -13Q0 -17 12.9 -13.6L12.4 -8.6Q0 -12 -12.2 -7.8Z', '#a8332f');
      piece(g, 'M-12.7 -12.4Q0 -16.4 12.9 -13L12.8 -12.1Q0 -15.4 -12.6 -11.4Z', '#e0ad4a', { lift: 0 });
      piece(g, 'M-5.6 -10.4Q5 -12.6 12.5 -9Q16.4 -5.6 15.6 -4.6Q6 -8.4 -4.2 -7Q-6.4 -8.6 -5.6 -10.4Z', '#141626', { edgeColor: 'rgba(190,210,255,.7)' });
      piece(g, disc(5.4, -14.2, 2.7, 2.9), '#e3b04c', { edge: 1.4 });
      piece(g, poly([5.4, -16.2], [6, -14.7], [7.4, -14.4], [6.3, -13.5], [6.6, -12.1], [5.4, -12.9], [4.2, -12.1], [4.5, -13.5], [3.4, -14.4], [4.8, -14.7]), '#7b2a26', { lift: 0 });
    },
  },
  EMIL: {
    back: (g) => piece(g, 'M-11 -10C-14 -2 -12.4 5 -9 7L-5 2L9 -8L6 -16L-6 -17Z', '#5e2415'),
    over: (g) => {
      piece(g, 'M-9.8 -4C-10.6 0 -9.6 4 -8.4 7L-6.6 3L-6.8 -2L-4.6 -6Z', '#70301c');
      piece(g, 'M-11.6 -5C-16 -13 -10 -21 -3 -20C0 -24 9 -22.6 12 -18C15.6 -15 14 -9 11.4 -6C11.6 -9 10 -11 7.6 -11.6C5 -7.4 1.6 -8.2 3 -11.6C-1 -7.6 -5 -7.4 -5.6 -9.4C-8 -8 -9.6 -6 -9.6 -3Z', '#823a21', { fade: [-12, -22, 10, -6, 'rgba(255,170,90,.25)', 'rgba(30,0,10,.35)'] });
      piece(g, 'M2 -20C7 -20.6 11 -18 11.6 -14C8 -17 5 -17.6 0 -16.6Z', '#9b4a2a', { lift: 0.5 });
      piece(g, 'M-9 -16C-6 -19 -3 -19 0 -18C-4 -16.6 -6.6 -14.6 -7.6 -11.6Z', '#9b4a2a', { lift: 0.5 });
    },
  },
  PIA: {
    back: (g) => {
      piece(g, 'M-11 -8C-13.6 2 -12 8 -8 10L-4 4L10 -6L8 -14Z', '#3b2018');
      for (const [x, y] of [[-10, 9], [-10.8, 13.6], [-11, 18.2]]) piece(g, disc(x, y, 3.1, 3), '#4a291c', { fade: [x - 3, y, x + 3, y, 'rgba(10,0,10,.4)', 'rgba(255,190,120,.2)'] });
      piece(g, disc(-11, 21.4, 2.3, 1.6), '#b03a36');
      piece(g, 'M-12.6 22L-9.4 22L-10 27L-11.6 26Z', '#4a291c');
    },
    over: (g) => {
      piece(g, 'M-10.4 -8C-11.4 -2 -10.6 3 -9 6.4C-7 3 -7 -1 -5 -4.6C-1 -5 3.6 -6.4 5 -8.6C7 -6 9.4 -5 10.6 -2C11.6 -8 9 -11 6 -12Z', '#4a291c', { fade: [-10, -8, 8, 0, 'rgba(255,190,120,.2)', 'rgba(20,0,10,.3)'] });
      piece(g, 'M-12.6 -7C-14.6 -17 -8 -24 1 -24C10 -24 14 -17 12.2 -8Q0 -11.4 -12.6 -7Z', '#efe3c6', { fade: [-10, -22, 10, -8, 'rgba(255,255,255,.3)', 'rgba(110,60,40,.35)'] });
      g.strokeStyle = 'rgba(150,110,80,.45)';
      g.lineWidth = 0.5;
      for (let i = -9; i <= 9; i += 3) (g.beginPath(), g.moveTo(i * 0.5, -23.6), g.quadraticCurveTo(i * 1.4, -17, i * 1.25, -10), g.stroke());
      piece(g, 'M-13.4 -10.4Q0 -15 13 -11.4L12.8 -6Q0 -9.4 -13 -4.8Z', '#c94a3b');
      piece(g, 'M-13.3 -8.4Q0 -13 13 -9.4L13 -8.2Q0 -11.8 -13.2 -7.2Z', '#efe3c6', { lift: 0 });
      piece(g, disc(0.4, -25.6, 3.9), '#c94a3b', { fade: [-2, -29, 3, -22, 'rgba(255,220,180,.35)', 'rgba(60,0,20,.4)'] });
    },
  },
  DAHL: {
    back: (g) => piece(g, 'M-10 -9C-12.6 -2 -11.4 5 -8.4 7L-5 2L9 -8L6 -13Z', '#77767d'),
    over: (g) => {
      piece(g, 'M-9.4 -8C-10.4 -2 -9.6 2 -7.8 5.6L-6.2 0L-5.6 -7Z', '#8d8c94');
      // moustache is over the mouth's top edge
      piece(g, 'M3.6 6.9C1.6 6.6 -0.8 7.4 -1.6 9.3C0.8 9 3 9.2 4.6 8.4C6.4 9 8 8.6 9.2 8.2C8 6.8 6 6.4 3.6 6.9Z', '#8b8a90', { lift: 0.5 });
      // homburg
      piece(g, 'M-10.6 -9C-12 -18 -9.6 -24.4 -5 -24.6C-1 -22.4 4 -22.6 8 -24.6C12 -23 13 -16 11.2 -9.6Q0 -13 -10.6 -9Z', '#49525f', { fade: [-10, -24, 11, -10, 'rgba(190,210,240,.25)', 'rgba(5,5,20,.45)'] });
      piece(g, 'M-11.3 -13.8Q0 -17.6 11.9 -14.4L11.4 -9.4Q0 -12.8 -10.7 -8.8Z', '#23222b');
      piece(g, 'M-17 -8.4C-14 -11.4 -8 -11.6 0 -12.2C8 -12.4 14 -11.6 17.4 -8.8C17 -6.8 14 -6.2 9 -7.4C2 -9 -6 -8.4 -11 -6.6C-15 -5.6 -17.6 -6.4 -17 -8.4Z', '#525c6a', { edgeColor: 'rgba(210,225,250,.5)' });
    },
  },
  JANEK: {
    back: (g) => piece(g, 'M-10 -9C-12 -3 -10.6 2 -8.6 4L-5 1L9 -8L6 -13Z', '#b9873f'),
    over: (g) => {
      piece(g, 'M-9.6 -8C-10.2 -3 -9.4 0 -8 2.6L-6.6 -2L-5 -7L2 -9.6C5 -7.6 8 -8 10.4 -4C11 -9 9 -12 5 -13Z', '#cf9c4c', { fade: [-9, -9, 9, 0, 'rgba(255,240,170,.25)', 'rgba(60,20,0,.3)'] });
      piece(g, 'M-12 -10C-15.4 -16 -11 -21.4 0 -21.6C11 -21.4 15.6 -17 12.8 -10.8Q0 -14 -12 -10Z', '#5f7050', { fade: [-12, -21, 12, -10, 'rgba(220,240,180,.2)', 'rgba(5,15,5,.45)'] });
      piece(g, 'M-12.2 -12.4Q0 -16.6 13 -13L12.4 -8.4Q0 -11.8 -11.8 -7.4Z', '#3f4d37');
      piece(g, 'M-4.6 -10Q6 -12.4 12.6 -8.8Q16.6 -5.6 15.8 -4.6Q6 -8.2 -3.6 -6.8Q-5.4 -8.4 -4.6 -10Z', '#23261f', { edgeColor: 'rgba(215,230,190,.6)' });
      piece(g, disc(5.6, -14.4, 1.9), '#d8b057', { edge: 1.4 });
    },
  },
  BRUNO: {
    back: (g) => piece(g, 'M-12 -8C-14 0 -12.4 7 -9 9L-5 2L10 -8L6 -13Z', '#8d877e'),
    over: (g) => {
      piece(g, 'M-10.6 -9C-13 4 -11 15 -4 20C2 23.6 9 21.6 11.6 15C13 10 12 5 10.6 2.6C10 6 8.6 7 6 6.6C2.6 5.4 -1 6 -2.6 8.4C-5.6 7 -7.8 0 -7.6 -9Z', '#a39c92', { fade: [-10, 0, 10, 20, 'rgba(255,240,220,.22)', 'rgba(40,20,20,.45)'], hole: 1 });
      g.strokeStyle = 'rgba(70,55,50,.35)';
      g.lineWidth = 0.55;
      for (let i = 0; i < 8; i++) (g.beginPath(), g.moveTo(-6 + i * 2.1, 12), g.quadraticCurveTo(-4.6 + i * 1.7, 16, -3 + i * 1.4, 20), g.stroke());
      piece(g, 'M-12.8 -7C-15 -16 -8 -21 1 -21C11 -21 15 -15 13.4 -8.6Q0 -12 -12.8 -7Z', '#2f3640', { fade: [-10, -20, 12, -8, 'rgba(170,190,220,.22)', 'rgba(0,0,10,.5)'] });
      piece(g, 'M-3 -9.6Q7 -12.4 14 -8.6Q17.4 -5.6 16.6 -4.6Q7 -8 -2 -6.8Z', '#1b1e26', { edgeColor: 'rgba(190,210,240,.5)' });
      piece(g, 'M-13.2 -9.6Q0 -14 13.8 -10.6L13.6 -8.4Q0 -11.8 -12.9 -7.2Z', '#1f242d');
    },
  },
  MARTA: {
    back: (g) => piece(g, 'M-11 -8C-15 0 -14.5 12 -11 19C-7 21 -4 16 -4 6L10 -6L8 -14Z', '#3b2018', { fade: [-14, 0, 0, 8, 'rgba(10,0,10,.5)', 'rgba(255,190,120,.12)'] }),
    over: (g) => {
      piece(g, 'M-10 -7C-12.6 2 -12 12 -9.4 18C-6.4 14 -6.6 5 -5.4 -3C-1 -5 4 -7 5 -10C8 -7 10 -4 10.6 0C12.4 -8 9 -14 4 -15C-4 -16 -9 -13 -10 -7Z', '#4a291c', { fade: [-10, -12, 8, 4, 'rgba(255,190,120,.22)', 'rgba(20,0,10,.35)'] });
      piece(g, 'M-3.6 -13C-6 -9 -7.4 -4 -7.6 2C-6.4 -3 -4 -7 -0.6 -9.6Z', '#a59a96', { lift: 0.4 }); // eight years of waiting
      // a wool headscarf, tied under the chin
      piece(g, 'M-12.4 6C-16.4 -6 -14 -20 0 -21.6C12 -21.6 14.6 -13 12.6 -5C11.4 -11 7 -15.4 0 -15.4C-8 -15 -11 -7 -9.6 7Q-11 8 -12.4 6Z', '#8a9c78', { fade: [-12, -20, 10, 0, 'rgba(240,255,210,.25)', 'rgba(10,25,15,.45)'] });
      for (const [x, y] of [[-9, -14], [-2, -18.6], [6, -17.6], [11, -11.6], [-12.4, -6]]) piece(g, disc(x, y, 1.1), '#e9dcc0', { lift: 0 });
    },
  },
  ODILE: {
    back: (g) => {
      piece(g, 'M-11 -8C-15.6 -2 -13 6 -9 7C-6 5 -5 0 -4 -4L9 -8L6 -15Z', '#cfc4cc');
      piece(g, disc(-11.6, -6, 5.4, 6), '#e2d8df', { fade: [-16, -10, -8, 0, 'rgba(255,255,255,.4)', 'rgba(80,40,90,.4)'] });
    },
    over: (g) => {
      piece(g, 'M-10 -7C-11 -2 -10 1 -8.4 3.4C-7 0 -7 -3 -4.6 -6C0 -7 5 -8 7 -10C9 -8 10.4 -6 10.8 -3C12.6 -10 9 -15 2 -15.4C-5 -15.6 -9 -13 -10 -7Z', '#ece4ea', { fade: [-10, -14, 9, -3, 'rgba(255,255,255,.4)', 'rgba(90,50,100,.35)'] });
      piece(g, disc(-7.9, 5.6, 1.5, 2.1), '#f2ead9', { edge: 1.6 });
      // little velvet hat and one ridiculous feather
      piece(g, 'M-8 -20C-20 -26 -23 -38 -15 -45C-17 -36 -10 -29 -1 -22Z', '#2f8d86', { fade: [-20, -42, -4, -20, 'rgba(180,255,230,.35)', 'rgba(0,20,40,.4)'] });
      g.strokeStyle = 'rgba(230,255,240,.55)';
      g.lineWidth = 0.4;
      g.beginPath();
      g.moveTo(-3, -21);
      g.quadraticCurveTo(-17, -29, -15.4, -43);
      g.stroke();
      piece(g, 'M-9.6 -13C-11 -20 -4 -24.6 4 -23.4C10 -22 11.6 -17 10.4 -12.4Q1 -17.4 -9.6 -13Z', '#5a2456', { fade: [-8, -23, 10, -12, 'rgba(255,170,240,.25)', 'rgba(15,0,20,.45)'] });
      piece(g, 'M-10.4 -14.6Q1 -19 11 -14.4L10.6 -11.8Q1 -16.2 -9.8 -11.8Z', '#e0b85c');
    },
  },
};

const MOODS = {
  // brow lift (near, far), brow tilt (+ = angry), eyelid 0 open..1 shut, lower lid, mouth curve, mouth width
  calm: [0, 0, 0, 0.12, 0, 0.05, 1],
  warm: [0.5, 0.5, -0.12, 0.2, 0.45, 0.75, 1.12],
  sly: [-0.2, 1.3, -0.05, 0.32, 0.4, 0.6, 1.05],
  worry: [0.7, 0.7, -0.42, 0.04, 0.05, -0.35, 0.86],
  afraid: [1.5, 1.5, -0.5, -0.14, 0, -0.45, 0.9],
  shock: [1.9, 1.9, -0.18, -0.18, 0, -0.12, 0.75],
  sad: [0.5, 0.5, -0.55, 0.34, 0.1, -0.5, 0.9],
  tired: [0, 0, -0.25, 0.45, 0.1, -0.15, 0.92],
  stern: [-0.7, -0.7, 0.3, 0.22, 0.12, -0.2, 0.92],
  angry: [-1.1, -1, 0.55, 0.12, 0.3, -0.55, 0.95],
};

function paintBase(g, s, who) {
  hairs[who].back(g);
  const face = faceShape(s);
  // ear
  piece(g, disc(-s.w * 0.83, 1.4, 2.1, 3.1, -0.15), s.skin, { fade: [-10, 0, -6, 3, 'rgba(70,10,20,.45)', 'rgba(70,10,20,.1)'] });
  if (who === 'JANEK') piece(g, disc(-s.w * 0.92, 0.8, 3, 4, -0.2), s.skin, { fade: [-12, 0, -7, 3, 'rgba(150,30,20,.4)', 'rgba(120,20,20,.15)'] });
  piece(g, face, s.skin, { fade: [-9, -4, 11, 6, 'rgba(60,10,40,.30)', 'rgba(255,225,170,.20)'] });
  g.save();
  g.clip(face);
  // the shadow side of the head, cut as one plane
  g.fillStyle = s.dark;
  g.globalAlpha = 0.5;
  g.fill(new Path2D(`M-14 -18L-5.4 -12Q-7.4 -4 -6.6 1Q-5.8 6 -2.6 ${s.chin - 4}L0.4 ${s.chin + 3}L-14 20Z`));
  g.globalAlpha = 0.28;
  g.fill(new Path2D('M-14 -18L15 -18L14 -5.6Q2 -9 -9 -5Z')); // under the hat
  g.globalAlpha = who === 'PIA' || who === 'JANEK' ? 0.42 : 0.24;
  g.fillStyle = '#d4553f';
  g.fill(disc(-1.6, 5.2, 3, 1.9, -0.1));
  g.fill(disc(9.2, 5, 1.6, 1.7));
  g.globalAlpha = 1;
  if (['ADA', 'PIA', 'MARTA'].includes(who)) {
    g.fillStyle = 'rgba(140,60,40,.42)';
    for (const [x, y] of [[-2.8, 3.4], [-1.4, 4.4], [0.4, 3.6], [1.6, 4.6], [-0.6, 5.4], [8.6, 3.8], [9.4, 4.8]]) g.fill(disc(x, y, 0.24));
  }
  if (who === 'EMIL') {
    g.fillStyle = 'rgba(70,35,30,.34)';
    g.fill(new Path2D(`M-9 4Q-5 8 -1.6 7.6Q3.6 5.4 8.6 7.4L11 5L8 18L-6 18Z`));
  }
  if (who === 'DAHL' || who === 'ODILE' || who === 'BRUNO') {
    g.strokeStyle = 'rgba(90,40,40,.42)';
    g.lineWidth = 0.42;
    for (const d of ['M-3.6 2.8Q-1.6 4.2 0.8 3.4', 'M0.4 6.6Q-0.6 8.8 -1.8 10.4', 'M-4.6 -0.4Q-5.6 0.4 -6.2 1.6']) g.stroke(new Path2D(d));
    g.strokeStyle = 'rgba(90,40,40,.2)';
    g.stroke(new Path2D('M-3 -6.4Q3 -7.4 8 -6'));
  }
  if (who === 'BRUNO') {
    g.fillStyle = 'rgba(20,14,20,.28)';
    g.fill(new Path2D('M-6 2L-1 0L1 3L-4 5Z'));
    g.fill(new Path2D('M8 -6L11 -4L10 -1Z'));
  }
  g.restore();
}
function paintFeatures(g, s, who, e) {
  const m = e.m;
  const k = s.eye || 1;
  const blink = Math.min(1, Math.max(m[3], e.blink));
  // eyes: [centre x, y, half width, brow lift]
  for (const [x, y, w, near] of [[-0.9, 0, 2.55 * k, 1], [7.55, 0, 1.85 * k, 0]]) {
    const hh = 1.75 * k,
      up = hh * (1 - blink) + 0.02,
      dn = hh * 0.72 * (1 - Math.max(m[4] * 0.6, e.blink * 0.7));
    const eye = new Path2D(`M${x - w} ${y + 0.3}Q${x - w * 0.2} ${y - up * 1.75} ${x + w} ${y + 0.1}Q${x + w * 0.1} ${y + dn * 1.6} ${x - w} ${y + 0.3}Z`);
    g.fillStyle = 'rgba(80,25,35,.30)';
    g.fill(disc(x, y - 0.5, w * 1.25, hh * 1.35));
    if (who === 'ODILE') {
      g.fillStyle = 'rgba(70,130,140,.5)';
      g.fill(new Path2D(`M${x - w * 1.1} ${y}Q${x} ${y - hh * 2.7} ${x + w * 1.2} ${y - 0.8}Q${x} ${y - hh} ${x - w * 1.1} ${y}Z`));
    }
    if (e.blink < 0.85) {
      g.fillStyle = '#f7efdf';
      g.fill(eye);
      g.save();
      g.clip(eye);
      const ix = x + e.gx * w * 0.42 + (near ? 0.3 : 0.05),
        iy = y - 0.1 + e.gy * 0.6;
      g.fillStyle = s.iris;
      g.fill(disc(ix, iy, 1.36 * k * (near ? 1 : 0.86), 1.42 * k));
      g.fillStyle = INK;
      g.fill(disc(ix, iy, 0.72 * k * (near ? 1 : 0.86), 0.76 * k));
      g.fillStyle = 'rgba(40,10,30,.28)';
      g.fillRect(x - w, y - hh * 2, w * 2, hh * 1.25);
      g.fillStyle = '#fff';
      g.fill(disc(ix + 0.55, iy - 0.6, 0.4 * k));
      g.restore();
    }
    // upper lid
    g.strokeStyle = INK;
    g.lineWidth = 0.62 + 0.2 * (s.lash || 0);
    g.beginPath();
    g.moveTo(x - w * 1.06, y + 0.34);
    g.quadraticCurveTo(x - w * 0.2, y - up * 1.8, x + w * 1.03, y + 0.08);
    g.stroke();
    if (s.lash) {
      g.lineWidth = 0.45;
      g.beginPath();
      const f = near ? -1 : 1;
      g.moveTo(x + f * w, y + 0.2);
      g.lineTo(x + f * (w + 0.9 * s.lash), y - 0.7 * s.lash);
      g.stroke();
    }
    // brow
    const lift = (near ? m[0] : m[1]) * 0.75 + e.lift,
      tilt = m[2] * (near ? 1 : -1) * 1.5,
      by = y - 3.3 * (0.6 + 0.4 * k) - lift,
      bw = w * 1.12,
      th = who === 'DAHL' || who === 'BRUNO' ? 1.35 : who === 'EMIL' ? 1.2 : 0.85;
    piece(g, `M${x - bw} ${by - tilt + 0.35}Q${x} ${by - 1.5} ${x + bw} ${by + tilt + 0.2}L${x + bw * 0.96} ${by + tilt + 0.2 + th * (near ? 1 : 0.55)}Q${x} ${by - 1.5 + th * 1.35} ${x - bw} ${by - tilt + 0.35 + th * (near ? 0.5 : 1)}Z`, s.brow, { lift: 0.3, grain: 0, edge: 0.5 });
  }
  // nose: a folded wedge
  const n = who === 'ODILE' ? 1.25 : who === 'DAHL' ? 1.2 : who === 'PIA' || who === 'MARTA' ? 0.72 : who === 'BRUNO' ? 1.25 : 1;
  g.fillStyle = s.dark;
  g.globalAlpha = 0.55;
  g.fill(new Path2D(`M${3.9} ${-2.2}L${3 - 0.6 * n} ${4.9}Q${4.6} ${6.4} ${6.9 + 0.6 * n} ${5.6}L6 3Z`));
  g.globalAlpha = 1;
  g.fillStyle = s.skin;
  g.fill(new Path2D(`M4.5 -2.6Q6.4 1 ${7.2 + 1.5 * n} ${3.7 + 0.4 * n}Q${7.6 + 1.4 * n} ${5.5} ${5.6} ${5.3}L${4 - 0.2 * n} ${4.9}Q5 1 4.5 -2.6Z`));
  g.fillStyle = 'rgba(255,238,205,.35)';
  g.fill(new Path2D(`M4.6 -2.2Q6 1 ${6.8 + 1.4 * n} ${3.6 + 0.3 * n}L6 4Q5.4 1 4.6 -2.2Z`));
  if (who === 'BRUNO' || who === 'PIA') {
    g.fillStyle = 'rgba(200,70,50,.32)';
    g.fill(disc(6.6 + n * 0.8, 4.2, 1.5, 1.2));
  }
  // mouth
  const mx = 4.3,
    my = who === 'PIA' ? 8.5 : 9.6,
    mw = (who === 'PIA' ? 2.3 : 2.9) * m[6] * (1 - e.round * 0.35),
    cv = m[5] * 1.35,
    op = e.open * 2.7;
  const xl = mx - mw * 1.12,
    xr = mx + mw * 0.88;
  if (op > 0.25) {
    const mouth = new Path2D(`M${xl} ${my - cv * 0.6}Q${mx} ${my - 0.5 + cv * 0.3 - op * 0.22} ${xr} ${my - cv * 0.6}Q${mx + mw * 0.4} ${my + cv * 0.7 + op * 1.25} ${mx} ${my + cv * 0.7 + op * 1.25}Q${mx - mw * 0.7} ${my + cv * 0.7 + op * 1.2} ${xl} ${my - cv * 0.6}Z`);
    g.fillStyle = '#4a1420';
    g.fill(mouth);
    g.save();
    g.clip(mouth);
    g.fillStyle = '#f5eadb';
    g.fillRect(xl, my - 2.6 + cv * 0.2, mw * 2.2, 2.6);
    g.fillStyle = '#b8504e';
    g.fill(disc(mx, my + cv * 0.7 + op * 1.35, mw * 0.7, op * 0.5));
    g.restore();
    g.strokeStyle = s.lip;
    g.lineWidth = s.lash ? 0.85 : 0.5;
    g.stroke(mouth);
  } else {
    g.strokeStyle = s.lash ? s.lip : '#6d2c2a';
    g.lineWidth = s.lash && who !== 'PIA' ? 1.15 : 0.7;
    g.beginPath();
    g.moveTo(xl, my - cv * 0.6);
    g.quadraticCurveTo(mx, my + cv * 0.9, xr, my - cv * 0.6);
    g.stroke();
    g.fillStyle = 'rgba(90,30,30,.25)';
    g.fill(disc(mx, my + 2 + Math.max(0, cv), mw * 0.5, 0.45));
  }
  if (who === 'DAHL') {
    g.strokeStyle = '#d8c48a';
    g.lineWidth = 0.42;
    g.stroke(disc(-0.9, 0.3, 3.5, 3.4));
    g.stroke(disc(7.7, 0.3, 2.6, 3.3));
    g.beginPath();
    g.moveTo(2.6, -0.2);
    g.quadraticCurveTo(4, -1.2, 5.1, -0.2);
    g.moveTo(-4.4, 0);
    g.lineTo(-8, -0.6);
    g.stroke();
    g.fillStyle = 'rgba(200,225,255,.13)';
    g.fill(disc(-0.9, 0.3, 3.4, 3.3));
    g.fill(disc(7.7, 0.3, 2.5, 3.2));
  }
}

// ---------- bodies ----------
const coatPath = ({ sw, ww, hw, hem }) => new Path2D(`M-6 -5Q-13 -1 ${-sw} 5Q${-sw - 1.6} 22 ${-ww} 42Q${-ww - 2} ${hem * 0.72} ${-hw} ${hem}Q0 ${hem + 4} ${hw} ${hem - 1}Q${ww + 3} ${hem * 0.7} ${ww} 42Q${sw} 20 ${sw - 1.5} 5Q13 -1 7 -5Z`);
const buttons = (g, x, y0, dy, n, c, r = 1.35) => {
  for (let i = 0; i < n; i++) piece(g, disc(x - i * 0.12, y0 + i * dy, r), typeof c === 'function' ? c(i) : c, { lift: 0.5, edge: 1.3 });
};
const outfits = {
  ADA(g, s) {
    piece(g, coatPath(s), s.coat, { fade: [-18, 0, 20, 10, 'rgba(4,4,30,.55)', 'rgba(130,160,255,.14)'] });
    piece(g, `M4 -4L${s.sw - 3} 6L${s.ww - 1} 42L${s.hw - 5} ${s.hem - 1}L5 ${s.hem + 1}Z`, '#2d4070', { lift: 0.8, fade: [4, 0, 20, 60, 'rgba(140,170,255,.14)', 'rgba(0,0,20,.35)'] });
    piece(g, 'M-7 -6L2 7L6.4 14L9.4 6L8 -6L1 -2Z', '#e9e2d2');
    piece(g, 'M1.4 3L5 3L6.6 24L4 27L1.6 23Z', '#8f2d2c');
    piece(g, 'M-7.4 -6.6L-10 0L3.4 25L6 16Z', s.coat2, { edgeColor: 'rgba(235,185,90,.9)' });
    piece(g, 'M8 -6.6L11.4 0L6.4 24L5.6 15Z', s.coat2, { edgeColor: 'rgba(235,185,90,.9)' });
    piece(g, `M${-s.ww - 0.8} 40Q0 45 ${s.ww + 0.8} 40L${s.ww + 0.9} 45.6Q0 50.6 ${-s.ww - 1.1} 45.6Z`, '#141a30');
    piece(g, rect(2.6, 43, 6, 5.6, 0.8), s.trim);
    // nine buttons; the fourth is the wrong one
    buttons(g, 9.6, 14, 7.4, 9, (i) => (i === 3 ? '#cfd6dc' : s.trim), 1.45);
    piece(g, 'M-17 4L-9.6 0L-9 2.4L-17 6.8Z', s.trim, { lift: 0.4 });
  },
  EMIL(g, s) {
    piece(g, 'M-9 0L12 0L12 92L-11 92Z', '#3f4244');
    piece(g, 'M-1 2L9 2L8 40L1 40Z', '#ddd2ba');
    piece(g, `M-6 -5Q-13 -1 ${-s.sw} 5Q${-s.sw - 1.6} 22 ${-s.ww} 42Q${-s.ww - 3} 66 ${-s.hw} ${s.hem}Q-6 ${s.hem + 3} 3 ${s.hem}L1 40L-3 4Z`, s.coat, { fade: [-20, 0, 2, 10, 'rgba(30,5,10,.55)', 'rgba(255,200,120,.16)'] });
    piece(g, `M8 -5Q14 -1 ${s.sw} 5Q${s.sw + 1} 22 ${s.ww + 1} 42Q${s.ww + 4} 66 ${s.hw} ${s.hem - 1}Q12 ${s.hem + 2} 8 ${s.hem}L9 40L10 4Z`, s.coat, { fade: [6, 0, 22, 10, 'rgba(255,200,120,.18)', 'rgba(30,5,10,.35)'] });
    piece(g, 'M-6 -6L-12 1L-6 22L1.4 42L0 16Z', '#6f4526');
    piece(g, 'M9 -6L14.4 1L13 20L9.4 42L9.6 14Z', '#6f4526');
    piece(g, 'M-15 50L-5 51L-5.6 54L-15.4 53Z', s.coat2);
    // mustard scarf
    piece(g, 'M2 3L9.6 5L12 34L4.4 36Z', '#c98a2c', { fade: [2, 6, 10, 34, 'rgba(255,230,140,.2)', 'rgba(60,10,0,.4)'] });
    for (let y = 22; y < 34; y += 4) piece(g, `M3.6 ${y}L11 ${y - 1}L11.2 ${y + 0.8}L3.8 ${y + 1.8}Z`, '#7c3121', { lift: 0 });
    piece(g, 'M-9 -7Q2 -11 11.6 -7Q14 -1 10 4Q1 9 -8 3.4Q-12 -2 -9 -7Z', '#d99a35', { fade: [-9, -7, 9, 5, 'rgba(255,235,160,.25)', 'rgba(70,15,0,.35)'] });
  },
  PIA(g, s) {
    piece(g, coatPath(s), s.coat, { fade: [-14, 0, 15, 10, 'rgba(80,20,10,.5)', 'rgba(255,240,170,.2)'] });
    piece(g, `M3 0L${s.sw - 2.5} 5L${s.ww} 30L${s.hw - 5} ${s.hem - 1}L4 ${s.hem + 1}Z`, '#e3a838', { lift: 0.7 });
    piece(g, `M${-s.hw + 0.5} ${s.hem - 5}Q0 ${s.hem - 1} ${s.hw - 1} ${s.hem - 6}L${s.hw} ${s.hem - 1}Q0 ${s.hem + 4} ${-s.hw} ${s.hem}Z`, s.coat2, { lift: 0.6 });
    piece(g, 'M-9 -5Q-10 4 0 5.4L4 -1Z', s.trim);
    piece(g, 'M10 -5Q13 3 6 5.4L3.4 -1Z', s.trim);
    buttons(g, 6, 11, 9, 4, '#8a3a2a', 1.6);
    // the string at her neck
    g.strokeStyle = '#5b2f22';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(-1.6, 1);
    g.quadraticCurveTo(1, 9, 3.4, 10.6);
    g.quadraticCurveTo(5.4, 7, 6.6, 1.6);
    g.stroke();
    piece(g, disc(3.2, 11.8, 1.7), '#dcae52', { edge: 1.6 });
    // satchel
    piece(g, 'M-9 -2L-6.6 -3L12 30L10 31.6Z', '#6d3a22', { lift: 0.5 });
    piece(g, rect(5, 28, 13, 11, 1.6), '#83492b', { fade: [5, 28, 18, 39, 'rgba(255,200,140,.2)', 'rgba(30,0,0,.35)'] });
    piece(g, 'M5 28L18 28L17.6 34Q11 37 5.4 34Z', '#94552f', { lift: 0.5 });
  },
  DAHL(g, s) {
    piece(g, coatPath(s), s.coat, { fade: [-20, 0, 20, 14, 'rgba(8,8,30,.55)', 'rgba(210,225,255,.16)'] });
    piece(g, `M5 -2L${s.sw - 3} 6L${s.ww - 1} 44L${s.hw - 5} ${s.hem - 1}L6 ${s.hem + 1}Z`, '#66727f', { lift: 0.8, fade: [6, 0, 20, 90, 'rgba(220,235,255,.12)', 'rgba(0,0,20,.4)'] });
    piece(g, 'M-5 -6L3 6L7 12L9 4L8 -6Z', '#e8e4dc');
    piece(g, 'M2.6 1L6 1L7 16L4.6 19L2.6 15Z', '#1f1d28');
    piece(g, 'M-8 -8Q-16 -3 -13 6Q-8 18 3.4 30L6.4 19Q-1 8 -4 -6Z', '#2f2b33', { fade: [-14, 0, 4, 20, 'rgba(180,170,190,.24)', 'rgba(0,0,0,.4)'] });
    piece(g, 'M8.6 -8Q15 -4 14 6Q11.6 18 6.4 30L6 18Q9.4 8 8 -6Z', '#2f2b33', { fade: [6, 0, 14, 20, 'rgba(180,170,190,.24)', 'rgba(0,0,0,.4)'] });
    buttons(g, 11, 36, 11, 3, '#26242c', 1.8);
    buttons(g, 2.4, 36, 11, 3, '#26242c', 1.8);
    piece(g, disc(-9.6, 15, 1.4), '#c8b06a', { edge: 1.6 });
    piece(g, 'M-15 54L-5 55L-5.4 59L-15.4 58Z', s.coat2);
  },
  JANEK(g, s) {
    piece(g, coatPath(s), s.coat, { fade: [-18, 0, 18, 12, 'rgba(5,12,8,.55)', 'rgba(230,240,180,.16)'] });
    piece(g, 'M-8 -6Q1 -9.6 9.6 -6L10 1Q1 4.6 -8.6 1Z', s.coat2, { edgeColor: 'rgba(215,180,95,.8)' });
    piece(g, rect(-13, 13, 9, 9, 1), '#64764f', { lift: 0.6 });
    piece(g, rect(8, 13, 7, 9, 1), '#64764f', { lift: 0.6 });
    buttons(g, 4.6, 8, 7.4, 5, s.trim, 1.2);
    piece(g, `M${-s.ww - 0.8} 40Q0 45 ${s.ww + 0.8} 40L${s.ww + 1} 45Q0 50 ${-s.ww - 1} 45Z`, '#3a261a');
    piece(g, rect(1.6, 42.4, 6, 5.4, 0.8), s.trim);
    piece(g, 'M-13 2L-10 0L11 40L8 42Z', '#3a261a', { lift: 0.6 });
  },
  BRUNO(g, s) {
    piece(g, coatPath({ ...s, hem: 64 }), '#8b3f33', { fade: [-24, 0, 24, 14, 'rgba(25,0,10,.55)', 'rgba(255,190,150,.14)'] });
    piece(g, 'M-14 18L15 18L17 60L19 66L-20 66L-18 58Z', s.coat, { fade: [-18, 20, 18, 60, 'rgba(150,180,220,.16)', 'rgba(0,0,15,.45)'] });
    piece(g, 'M-14 2L-9.6 0L-6 20L-11 20Z', s.coat, { lift: 0.6 });
    piece(g, 'M13 1L16.6 3L14 20L9.6 20Z', s.coat, { lift: 0.6 });
    buttons(g, -8.4, 20, 0, 1, s.trim, 1.6);
    buttons(g, 12, 20, 0, 1, s.trim, 1.6);
    piece(g, rect(-4, 26, 13, 11, 1.5), '#4a5868', { lift: 0.6 });
    piece(g, 'M4 22L8 22L8 32L5 32Z', '#c9a24c', { lift: 0.4 });
    piece(g, 'M-9 -7Q2 -11 12 -7L12 0L6 5L9 14L2 9L0 5L-8 1Z', '#b8402f', { fade: [-8, -6, 10, 10, 'rgba(255,190,150,.2)', 'rgba(40,0,0,.4)'] });
  },
  MARTA(g, s) {
    piece(g, coatPath(s), s.coat, { fade: [-18, 0, 18, 12, 'rgba(20,0,10,.55)', 'rgba(255,200,180,.15)'] });
    piece(g, `M4 -3L${s.sw - 3} 6L${s.ww - 1} 42L${s.hw - 5} ${s.hem - 1}L5 ${s.hem + 1}Z`, '#8a4852', { lift: 0.8 });
    piece(g, 'M-9 -6Q1 -10 11 -6Q13 1 8 5Q0 9 -8 4Q-12 0 -9 -6Z', s.trim, { fade: [-9, -6, 9, 6, 'rgba(255,255,240,.25)', 'rgba(70,40,30,.35)'] });
    buttons(g, 8.6, 15, 10, 6, '#d8c9ae', 1.5);
    piece(g, 'M-14 50L-4 51L-4.6 63L-14.6 62Z', s.coat2, { lift: 0.5 });
    piece(g, 'M-14.6 49L-3.6 50L-3.8 53L-14.6 52Z', s.trim, { lift: 0.4 });
  },
  ODILE(g, s) {
    piece(g, coatPath({ ...s, hw: 27 }), '#3d2350', { fade: [-26, 0, 26, 30, 'rgba(10,0,25,.55)', 'rgba(220,170,255,.14)'] });
    for (const [x, d] of [[-12, 30], [-2, 34], [9, 31]]) piece(g, `M${x} 46Q${x + 2} 84 ${x - 4} ${s.hem}L${x + 5} ${s.hem + 1}Q${x + 6} 84 ${x + 3} 46Z`, '#4b2b62', { lift: 0.5 });
    piece(g, 'M-2 -4L9 -4L11 30L3 44L-3 30Z', '#e8dccb', { fade: [0, 0, 8, 40, 'rgba(255,255,255,.2)', 'rgba(90,40,70,.4)'] });
    buttons(g, 4.4, 8, 6.4, 5, '#c9a24c', 1);
    // cape
    piece(g, 'M-6 -7Q-18 -2 -22 12Q-27 40 -30 62Q-18 70 -7 62Q-6 30 0 6Z', s.coat, { fade: [-28, 10, -2, 30, 'rgba(15,0,20,.55)', 'rgba(255,170,230,.2)'] });
    piece(g, 'M9 -7Q18 -2 20 12Q24 38 26 58Q18 64 11 58Q12 30 7 6Z', s.coat, { fade: [8, 0, 26, 40, 'rgba(255,170,230,.2)', 'rgba(15,0,20,.45)'] });
    piece(g, 'M-29.6 56Q-18 66 -7 57L-7 62Q-18 71 -30 62Z', s.trim, { lift: 0.4 });
    piece(g, 'M11 54Q18 60 25.6 53L26 58Q18 65 11 59Z', s.trim, { lift: 0.4 });
    for (let i = 0; i < 9; i++) piece(g, disc(-9 + i * 2.6, -4 + Math.sin((i / 8) * 3.14) * 7, 3.4, 3), i % 2 ? '#d8cfe0' : '#efe8f2', { lift: 0.5 });
    piece(g, disc(3.6, 5, 2.3, 2.9), '#4fb0a6', { edge: 2 });
  },
};
function legs(g, s, who) {
  // origin at the floor
  const top = -(s.h - 30 - s.hem) - 12;
  if (who === 'ODILE') {
    piece(g, 'M-9 -5L4 -5Q7 -1 7 0L-10 0Z', '#1d1420');
    return;
  }
  const c = { MARTA: '#3a2c30', ADA: '#1b2340', EMIL: '#3a3634', PIA: '#e9dfc9', DAHL: '#2b2e38', JANEK: '#4a5840', BRUNO: '#2f3947' }[who];
  const shoe = { MARTA: '#241a18', ADA: '#22160f', EMIL: '#3b2114', PIA: '#17141c', DAHL: '#121118', JANEK: '#1c1512', BRUNO: '#2a1c14' }[who];
  const t = who === 'PIA' ? 3.6 : who === 'BRUNO' ? 9 : 6.4;
  for (const [x, z] of [[7, 0], [-6, 1]]) {
    piece(g, `M${x - t} ${top}L${x + t} ${top}L${x + t * 0.75} -7L${x - t * 0.75} -7Z`, c, { fade: [x - t, 0, x + t, 0, 'rgba(0,0,15,.5)', z ? 'rgba(255,240,220,.08)' : 'rgba(0,0,15,.4)'] });
    const sh = who === 'JANEK' || who === 'ADA' ? -20 : who === 'BRUNO' ? -12 : -7;
    piece(g, `M${x - t * 0.85} ${sh}L${x + t * 0.85} ${sh}L${x + t * 0.8} -5Q${x + t + 6} -4 ${x + t + 6} 0L${x - t} 0Z`, shoe, { edgeColor: 'rgba(200,215,255,.5)' });
    if (who === 'PIA') piece(g, rect(x + 1.5, -6, 3, 2.6, 0.5), '#d9b04f', { lift: 0.3 });
  }
}
const SLEEVE = { MARTA: '#713843', ADA: '#22315a', EMIL: '#7e5130', PIA: '#d2932a', DAHL: '#55606e', JANEK: '#54654a', BRUNO: '#83392f', ODILE: '#5d2857' };
const sleeve = (g, s, who, len, fore, far) => {
  const a = who === 'BRUNO' ? 7 : who === 'PIA' ? 5.6 : 5.8,
    b = a * 0.82,
    c = a * 0.72;
  const shade = far ? ['rgba(0,0,20,.45)', 'rgba(0,0,20,.4)'] : ['rgba(0,0,20,.42)', 'rgba(255,235,210,.16)'];
  if (!fore) return piece(g, `M${-a} 0Q${-a - 0.6} ${-a} 0 ${-a}Q${a + 0.6} ${-a} ${a} 0L${b} ${len}Q0 ${len + b * 1.4} ${-b} ${len}Z`, SLEEVE[who], { fade: [-a, 0, a, 0, ...shade] });
  const skin = s.glove || s.skin,
    y = len;
  // the hand first, so the cuff sits on it
  piece(g, `M-2.6 ${y - 2}L2.6 ${y - 2}Q4.6 ${y + 2} 3.9 ${y + 6}Q3.6 ${y + 10} 1.4 ${y + 10.4}Q-2.4 ${y + 10.6} -3 ${y + 6}Q-3.8 ${y + 2} -2.6 ${y - 2}Z`, skin, { fade: [-3, y, 4, y + 8, 'rgba(70,15,25,.4)', 'rgba(255,230,190,.12)'] });
  piece(g, `M2 ${y}Q5.4 ${y + 1} 5.8 ${y + 5}Q5.2 ${y + 6.4} 4 ${y + 5}Q3.4 ${y + 3} 1.6 ${y + 3.4}Z`, skin, { lift: 0.5 });
  g.strokeStyle = 'rgba(60,15,25,.4)';
  g.lineWidth = 0.35;
  for (const x of [-1.2, 0.6]) (g.beginPath(), g.moveTo(x, y + 6), g.lineTo(x + 0.2, y + 9.8), g.stroke());
  piece(g, `M${-b} 0Q0 ${-b * 1.5} ${b} 0L${c} ${y}Q0 ${y + 1.6} ${-c} ${y}Z`, SLEEVE[who], { fade: [-a, 0, a, 0, ...shade] });
  const cuff = { MARTA: '#d8c9ae', ADA: '#d9a441', EMIL: '#5b361d', PIA: '#f3e2bb', DAHL: '#2f2b33', JANEK: '#3f4d37', BRUNO: '#6b2c25', ODILE: '#e0b85c' }[who];
  piece(g, `M${-c - 0.5} ${y - 4}Q0 ${y - 2.6} ${c + 0.5} ${y - 4}L${c + 0.4} ${y + 0.4}Q0 ${y + 2} ${-c - 0.4} ${y + 0.4}Z`, cuff, { lift: 0.5 });
};

const POSE = {
  // near upper, near fore, far upper, far fore, body lean, head tilt
  rest: [0.06, 0.16, 0.12, 0.2, 0, 0],
  speak: [0.3, 1.45, 0.2, 0.35, 0.02, 0.02],
  point: [1.05, 0.42, 0.1, 0.2, 0.05, 0.02],
  show: [0.5, 1.15, 0.62, 0.95, 0.03, 0.05],
  plead: [0.55, 1.35, 0.85, 1.1, 0.07, 0.02],
  pockets: [-0.28, 0.62, 0.05, 0.6, -0.02, -0.02],
  behind: [-0.42, 0.12, -0.3, 0.1, -0.015, 0],
  lamp: [0.42, 0.95, 0.1, 0.2, 0, 0],
  raise: [2.25, 0.42, 0.1, 0.3, -0.03, -0.05],
  reach: [1.42, 0.1, 1.25, 0.2, 0.2, 0.06],
  ears: [0.75, 2.35, 0.95, 2.25, 0.04, 0.08],
};

export class Puppet extends T.Group {
  constructor(who) {
    super();
    const s = (this.s = S[who]);
    this.who = who;
    this.k = s.scale || 1;
    const A = (this.A = s.arm || 1),
      sh = (s.h - 30) / 100; // shoulder height
    this.rig = new T.Group();
    this.add(this.rig);
    const pp = 620;
    const leg = card(0.7, (s.h - 30 - s.hem) / 100 + 0.2, pp, (g) => legs(g, s, who), {});
    leg.position.z = -0.012;
    this.rig.add(leg);
    this.legs = leg;
    this.body = new T.Group();
    this.hip = sh - 0.46;
    this.body.position.y = this.hip;
    this.rig.add(this.body);
    const torso = card(0.78, (s.hem + 16) / 100, pp, (g) => outfits[who](g, s), { ay: 0.12 });
    torso.position.y = sh - this.hip;
    this.body.add(torso);
    this.body.add((this.neck = card(0.2, 0.2, pp, (g) => piece(g, 'M-4.6 -9L5 -9L6 8L-5.6 8Z', s.skin, { fade: [-4, -8, 5, 6, 'rgba(70,10,30,.6)', 'rgba(70,10,30,.32)'] }), { ay: 0.1 })));
    this.neck.position.set(0, sh - this.hip + 0.02, -0.006);
    const arm = (far) => {
      const u = new T.Group(),
        f = new T.Group(),
        L1 = 26 * A,
        L2 = 21 * A;
      const c1 = card(0.2, (L1 + 18) / 100, pp, (g) => sleeve(g, s, who, L1, false, far), { ay: 0.09 }),
        c2 = card(0.2, (L2 + 22) / 100, pp, (g) => sleeve(g, s, who, L2, true, far), { ay: 0.09 });
      c2.position.z = 0.012;
      f.add(c2);
      f.position.set(0, -L1 / 100, 0);
      u.add(c1, f);
      f.hand = new T.Group();
      f.hand.position.set(0.01, -(L2 + 7) / 100, 0.02);
      f.add(f.hand);
      u.fore = f;
      return u;
    };
    this.far = arm(true);
    this.far.position.set((s.sw - 5) / 100, sh - this.hip - 0.07, -0.03);
    this.near = arm(false);
    this.near.position.set((-s.sw + 5.5) / 100, sh - this.hip - 0.075, 0.04);
    this.body.add(this.far, this.near);

    // the head, repainted live
    const hw = 0.62,
      hh = 0.86,
      ppm = 1250,
      ax = 0.31,
      ay = 0.5;
    const base = canvas(hw, hh, ppm, ax, ay),
      over = canvas(hw, hh, ppm, ax, ay);
    paintBase(base.g, s, who);
    hairs[who].over(over.g);
    this.head = new T.Group();
    this.face = { m: [...MOODS.calm], to: MOODS.calm, blink: 0, open: 0, round: 0, gx: 0.3, gy: 0, lift: 0 };
    this.headCard = card(
      hw,
      hh,
      ppm,
      (g) => {
        g.drawBase = () => {
          g.save();
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.clearRect(0, 0, g.canvas.width, g.canvas.height);
          g.drawImage(base.c, 0, 0);
          g.restore();
          paintFeatures(g, s, who, this.face);
          g.save();
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.drawImage(over.c, 0, 0);
          g.restore();
        };
        g.drawBase();
      },
      { ax, ay, puff: 1.35 },
    );
    this.headCard.position.y = 0.155 * (who === 'PIA' ? 0.95 : 1);
    this.headCard.scale.setScalar(1.14); // a touch large, so faces read from the couch
    this.headCard.position.y += 0.012;
    this.head.add(this.headCard);
    this.head.position.set(0.004, sh - this.hip + 0.045, 0.022);
    this.body.add(this.head);

    this.props = {};
    if (who === 'ADA') this.hold(this.near.fore.hand, 'lantern', lantern());
    if (who === 'EMIL') this.hold(this.far.fore.hand, 'case', suitcase());
    this.hold(this.near.fore.hand, 'sheet', card(0.16, 0.2, 900, (g) => {
      piece(g, rect(-7, -18, 14, 17, 0.4), '#efe4c8');
      g.fillStyle = 'rgba(60,40,50,.55)';
      for (let y = -15; y < -5; y += 2) g.fillRect(-5, y, y === -7 ? 5 : 10, 0.6);
      piece(g, disc(3.4, -5, 2.1), '#a8332f', { lift: 0.3 });
    }));
    this.angles = [...POSE.rest];
    this.target = POSE.rest;
    this.t = Math.random() * 10;
    this.nextBlink = 1;
    this.at = { x: 0, y: 0, z: 0 };
    this.scale.set(this.k, this.k, 1);
  }
  hold(hand, name, obj) {
    obj.visible = false;
    this.props[name] = obj;
    hand.add(obj);
  }
  // where the head is, in stage space, for the camera
  eye() {
    return this.position.y + (this.s.h * this.k) / 100 - 0.12;
  }
  place(o, now) {
    const y = (o.y || 0) + (o.sit ? (this.who === 'PIA' ? 0.06 : -0.26) : 0);
    this.goal = { x: o.x, y, z: o.z || 0 };
    this.run = o.run;
    if (now) this.position.set(o.x, y, o.z || 0);
    this.setFacing(o.f || 1, now);
    this.target = POSE[o.pose] || POSE.rest;
    this.poseName = o.pose;
    this.face.to = MOODS[o.mood] || MOODS.calm;
    this.mood = o.mood;
    if (this.props.lantern) this.props.lantern.visible = ['lamp', 'raise'].includes(o.pose);
    if (this.props.case) this.props.case.visible = !!o.run;
    this.props.sheet.visible = o.pose === 'show' && ['DAHL', 'EMIL'].includes(this.who);
    if (now) this.angles = [...this.target];
  }
  // the same, a little at a time, for the moves: only what is given changes
  act(o) {
    if (o.f) this.f = o.f;
    if (o.pose) ((this.target = POSE[o.pose]), (this.poseName = o.pose), (this.props.sheet.visible = false));
    if (o.mood) ((this.face.to = MOODS[o.mood]), (this.mood = o.mood));
    if ('run' in o) this.run = o.run;
    if (this.props.case) this.props.case.visible = !!(o.carry ?? this.run);
  }
  setFacing(f, now) {
    this.f = f;
    if (now) this.turn = f;
  }
  // step: true on the 12 fps beat. talk: 0..1 loudness of this actor's line.
  tick(dt, t, step, talk, look) {
    this.t += dt;
    const g = this.goal;
    if (g) for (const k of ['x', 'y', 'z']) this.position[k] += (g[k] - this.position[k]) * Math.min(1, dt * 3.2);
    this.turn += (this.f - this.turn) * Math.min(1, dt * 7);
    this.scale.x = this.k * (Math.abs(this.turn) < 0.08 ? 0.08 * Math.sign(this.turn || 1) : this.turn);
    if (!step) return;
    const a = this.angles,
      q = this.t,
      e = this.face;
    for (let i = 0; i < 6; i++) a[i] += (this.target[i] - a[i]) * 0.34;
    const breathe = Math.sin(q * 1.7) * 0.011,
      act = talk > 0.02 ? 1 : 0;
    this.gest = (this.gest || 0) + ((act ? 1 : 0) - (this.gest || 0)) * 0.2;
    const wave = this.gest * (Math.sin(q * 3.1) * 0.6 + Math.sin(q * 5.3 + 1) * 0.4),
      busy = ['speak', 'plead', 'show'].includes(this.poseName) ? 1 : 0.35;
    this.near.rotation.z = a[0] + wave * 0.07 * busy;
    this.near.fore.rotation.z = a[1] + wave * 0.16 * busy;
    this.far.rotation.z = a[2] - wave * 0.05 * busy;
    this.far.fore.rotation.z = a[3] + wave * 0.12 * busy;
    this.near.position.z = this.poseName === 'behind' ? -0.02 : 0.04;
    const runs = this.run ? Math.sin(q * 11) : 0;
    this.body.rotation.z = -a[4] - breathe * 0.5 - runs * 0.03;
    this.body.position.y = this.hip + breathe * 0.4 + Math.abs(runs) * 0.03;
    this.legs.rotation.z = runs * 0.14;
    this.head.rotation.z = -a[5] + breathe + this.gest * (Math.sin(q * 2.3) * 0.035 + talk * 0.03) + (this.mood === 'sad' ? -0.07 : 0);
    for (const h of [this.near.fore.hand, this.far.fore.hand]) {
      const arm = h.parent.parent;
      h.rotation.z = -(arm.rotation.z + h.parent.rotation.z + this.body.rotation.z) + Math.sin(q * 2.2) * 0.05;
    }
    this.props.sheet.rotation.z = -0.15;
    // face
    let dirty = false;
    for (let i = 0; i < 7; i++) {
      const d = e.to[i] - e.m[i];
      if (Math.abs(d) > 0.004) ((e.m[i] += d * 0.4), (dirty = true));
    }
    this.nextBlink -= 1 / 12;
    const blink = this.nextBlink < 0 ? 1 : this.nextBlink < 0.09 ? 0.6 : 0;
    if (this.nextBlink < -0.09) this.nextBlink = 1.8 + Math.random() * 3.6;
    const open = talk > 0.03 ? Math.min(1, talk * (0.75 + Math.random() * 0.5)) : 0;
    const gx = look === undefined ? 0.35 : look,
      gy = this.mood === 'sad' ? 0.6 : 0;
    if (blink !== e.blink || Math.abs(open - e.open) > 0.03 || Math.abs(gx - e.gx) > 0.05 || Math.abs(gy - e.gy) > 0.05) dirty = true;
    e.blink = blink;
    e.open = open;
    if (open && Math.random() < 0.4) e.round = Math.random();
    e.gx += (gx - e.gx) * 0.5;
    e.gy += (gy - e.gy) * 0.5;
    e.lift += ((talk > 0.35 ? 0.35 : 0) - e.lift) * 0.4;
    if (dirty) {
      this.headCard.paper.g.drawBase();
      this.headCard.paper.map.needsUpdate = true;
    }
  }
}

function lantern() {
  const l = card(0.24, 0.36, 800, (g) => {
    g.strokeStyle = '#b98b3e';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(0, 6, 6, Math.PI, 0);
    g.stroke();
    piece(g, 'M-5 6L5 6L7 10L-7 10Z', '#8a5f2a');
    piece(g, rect(-6, 10, 12, 15, 1), '#ffcf73', { lift: 0, grain: 0.2 });
    for (const x of [-6.4, -0.6, 5.2]) piece(g, rect(x, 10, 1.2, 15), '#7a5226', { lift: 0.3 });
    piece(g, 'M-7.4 25L7.4 25L6 29L-6 29Z', '#8a5f2a');
  }, { ay: 0.02 });
  l.material.emissive = new T.Color('#ffb040');
  l.material.emissiveIntensity = 0.5;
  l.material.emissiveMap = l.material.map;
  const h = halo2(0.85, '#ff9d3a', 0.75);
  h.position.set(0, -0.17, 0.03);
  l.add(h);
  const p = new T.PointLight('#ffb053', 0.7, 4, 1.7);
  p.position.set(0, -0.17, 0.28);
  l.add(p);
  return l;
}
import { halo as halo2 } from './paper.js';
export function suitcase() {
  return card(0.6, 0.44, 600, (g) => {
    piece(g, 'M-6 4Q-6 0 0 0Q6 0 6 4L4 4Q4 2 0 2Q-4 2 -4 4Z', '#3a2015');
    piece(g, rect(-25, 4, 50, 34, 3), '#7a4527', { fade: [-25, 4, 25, 38, 'rgba(255,200,140,.2)', 'rgba(20,0,0,.4)'] });
    for (const x of [-17, 13]) piece(g, rect(x, 4, 4, 34), '#4a2715');
    piece(g, rect(-4, 12, 14, 9, 1), '#d8c79c');
  }, { ay: 0 });
}
export const portrait = (who, mood) => {
  // a still head, for the photograph
  const s = S[who],
    { c, g } = canvas(0.62, 0.86, 1000, 0.31, 0.5);
  paintBase(g, s, who);
  paintFeatures(g, s, who, { m: MOODS[mood], blink: 0, open: 0, round: 0, gx: -0.2, gy: 0, lift: 0 });
  hairs[who].over(g);
  return c;
};
export const CAST = Object.keys(S);
