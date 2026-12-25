// The company: nine jointed figures, all drawn in three-quarter view facing right (a facing of -1 mirrors them).
// Body units are centimetres. Bodies move on twelves, like stop motion; faces are repainted live for gaze, blink and speech.
import { T, card, canvas, piece, poly, rect, disc, texture } from './paper.js';
import { coolerCard } from './sets.js';

const INK = '#1b1420';
const S = {
  ROSA: { h: 168, skin: '#c98a5e', dark: '#87492f', iris: '#4a2c1c', brow: '#2a1711', lip: '#a04a3c', chin: 14.4, w: 10.1, jaw: 0.6, sw: 18, ww: 13, hw: 15.5, hem: 52, lash: 1, leg: '#a98a5c', shoe: '#5b3a22', sleeve: '#66733f', cuff: '#4b552d' },
  TEO: { h: 162, skin: '#b87748', dark: '#743f26', iris: '#38211a', brow: '#1c1212', lip: '#91473a', chin: 13.8, w: 10, jaw: 0.58, sw: 17, ww: 13.5, hw: 15, hem: 50, eye: 1.1, leg: '#3b3d46', shoe: '#3f4a2c', sleeve: '#c3322c', cuff: '#f0e6d2', bare: 1 },
  SAM: { h: 180, skin: '#7d4c33', dark: '#4a2820', iris: '#26140f', brow: '#8f8a84', lip: '#6b332d', chin: 15, w: 11, jaw: 0.76, sw: 23, ww: 20, hw: 20.5, hem: 56, leg: '#a8956a', shoe: '#4c2f1f', sleeve: '#8fb6d0', cuff: '#7ba3bf', bare: 1 },
  GRANT: { h: 176, skin: '#eebd9e', dark: '#b27862', iris: '#7396ac', brow: '#b18a52', lip: '#b0655a', chin: 14.4, w: 10.8, jaw: 0.8, sw: 20, ww: 19, hw: 21, hem: 62, leg: '#d6c8a6', shoe: '#5e3322', sleeve: '#dccfae', cuff: '#efb9b0' },
  BRITO: { h: 178, skin: '#a8714c', dark: '#5f3524', iris: '#2a1a14', brow: '#1c1212', lip: '#7a3f33', chin: 15.4, w: 11.8, jaw: 0.86, sw: 24, ww: 21.5, hw: 21, hem: 56, leg: '#33343c', shoe: '#1d1a1e', sleeve: '#3a3b45', cuff: '#4a4b56', bare: 1 },
  VARGAS: { h: 176, skin: '#c08a62', dark: '#6f4330', iris: '#4a5a4a', brow: '#e6e2d8', lip: '#8a4a3c', chin: 15, w: 10.6, jaw: 0.72, sw: 21, ww: 20, hw: 23, hem: 60, leg: '#e6dcc0', shoe: '#4c2f1f', sleeve: '#4f8a5c', cuff: '#e0b03e' },
  ANA: { h: 158, skin: '#b87748', dark: '#743f26', iris: '#38211a', brow: '#2a2226', lip: '#a04a3c', chin: 13.8, w: 10.2, jaw: 0.6, sw: 17.5, ww: 15.5, hw: 23, hem: 84, lash: 0.8, leg: '#b87748', shoe: '#7a4a2c', sleeve: '#e8b84a', cuff: '#c8402f', bare: 1 },
  LUZ: { h: 160, skin: '#d09a70', dark: '#8a5236', iris: '#4a3222', brow: '#5a4a48', lip: '#b8433c', chin: 14.6, w: 11.8, jaw: 0.9, sw: 21, ww: 22, hw: 24, hem: 58, lash: 1, leg: '#4a4f78', shoe: '#7a2f38', sleeve: '#b04a78', cuff: '#e8a0a0', bare: 1 },
  RUIZ: { h: 177, skin: '#b88058', dark: '#6a3f2c', iris: '#2a1a14', brow: '#1c1616', lip: '#7a3f33', chin: 15, w: 11.2, jaw: 0.82, sw: 23, ww: 22.5, hw: 22, hem: 57, leg: '#2f4460', shoe: '#17110f', sleeve: '#8fa6b8', cuff: '#e0b03e' },
};

// ---------- heads: what lies behind the features, and what lies over them ----------
const faceShape = (s) => {
  const { w, chin: c, jaw: j } = s;
  return new Path2D(`M${-w * 0.95} -3C${-w} -17 ${w * 0.95} -18 ${w} -4C${w * 1.02} -1 ${w * 0.88} 1 ${w * 0.95} 4.4C${w * 0.98} ${c * 0.6} ${3 + w * j * 0.75} ${c * 0.93} ${3 + 3.2 * (j + 0.4)} ${c}Q3 ${c + 1.1} ${3 - 3.6 * (j + 0.4)} ${c - 0.2}C${-w * j * 0.8} ${c - 2.2} ${-w * 0.9} ${c * 0.55} ${-w * 0.95} -3Z`);
};
const hairs = {
  ROSA: {
    back: (g) => {
      piece(g, 'M-11 -9C-14.6 1 -13 8 -9 10L-4 4L10 -6L8 -14L-6 -16Z', '#2c1a14');
      for (const [x, y, r] of [[-10.6, 10, 3.6], [-11.6, 15, 3.4], [-11.6, 20, 3.1], [-10.8, 24.6, 2.7]]) piece(g, disc(x, y, r, r * 0.95), '#3b241a', { fade: [x - 3, y, x + 3, y, 'rgba(0,0,0,.35)', 'rgba(255,190,130,.22)'] });
      piece(g, 'M-12.6 26.4L-8.8 26.4L-9.6 32L-12 31Z', '#3b241a');
    },
    over: (g) => {
      piece(g, 'M-10.4 -3C-12 3 -10.6 7 -9 9.4C-7.6 5 -7.4 0 -6.4 -4C-3 -9 2 -10.6 5.4 -11.6C8 -10 10 -7 10.8 -2C13 -9 12 -17 4 -19.4C-5 -21.6 -13 -16 -10.4 -3Z', '#38221a', { fade: [-12, -18, 11, -4, 'rgba(255,190,130,.24)', 'rgba(0,0,0,.3)'] });
      g.strokeStyle = 'rgba(255,200,150,.2)';
      g.lineWidth = 0.5;
      for (const d of ['M4 -18.6C-3 -17 -8 -11 -9.4 -4', 'M5 -18C0 -15.6 -4 -12 -6 -7.6', 'M6.4 -17.6C9 -15 10.6 -11 11 -7']) g.stroke(new Path2D(d));
      // sunglasses pushed up on her head
      piece(g, 'M-10.4 -12.4Q0 -17.6 11.6 -13.6L11.4 -12.2Q0 -16 -10 -11Z', '#c69a45', { lift: 0.4 });
      piece(g, 'M-4.4 -16.6Q0 -18.2 3 -16.8Q3.8 -12.2 0 -11.4Q-4.4 -11.2 -4.4 -16.6Z', '#31424a', { edgeColor: 'rgba(200,235,240,.8)', fade: [-4, -17, 3, -11, 'rgba(255,200,120,.5)', 'rgba(0,10,20,.2)'] });
      piece(g, 'M5 -16.8Q9 -17.2 11.4 -15.2Q11.4 -11.4 8.2 -11.2Q5 -11.6 5 -16.8Z', '#31424a', { edgeColor: 'rgba(200,235,240,.8)', fade: [5, -17, 11, -11, 'rgba(255,200,120,.5)', 'rgba(0,10,20,.2)'] });
    },
  },
  TEO: {
    back: (g) => piece(g, 'M-10.6 -10C-13 -2 -11.6 4 -8.6 6L-5 2L9 -8L6 -15Z', '#15101a'),
    over: (g) => {
      piece(g, 'M-9.8 -4C-10.4 0 -9.4 3 -8.2 5L-6.6 0L-5 -7Z', '#1d1620');
      piece(g, 'M-11.4 -4C-15.4 -13 -9 -20.6 1 -20.6C11 -20.8 15 -13 12 -5.4C11 -7.4 10 -8 9.4 -9.6C8.4 -6 7 -4.6 4.6 -3.4C5 -5.6 4.8 -7.4 4 -9C2 -5.6 -1 -4 -4 -3.6C-3 -5.6 -3 -7.4 -3.6 -9C-6 -7.6 -8.6 -5.4 -9.4 -2Z', '#241a26', { fade: [-10, -20, 11, -5, 'rgba(190,190,255,.24)', 'rgba(0,0,0,.35)'] });
      piece(g, 'M-6 -19C-4 -23.4 1 -24 4 -22.4C2.6 -21.6 2.4 -20.6 2.6 -19.6Z', '#241a26', { lift: 0.5 });
    },
  },
  SAM: {
    back: (g) => piece(g, 'M-11.6 -8C-13 -2 -11.6 3 -9 5L-5 1L10 -8L6 -13Z', '#6d6a6b'),
    over: (g) => {
      piece(g, 'M-10.8 -4C-13.6 -13 -8 -19.4 1 -19.4C10 -19.4 14.4 -14 11.4 -6.6C10.4 -9.6 8 -11.6 4 -12C-2 -12.4 -7 -10.4 -8.8 -3Z', '#8d898a', { fade: [-10, -19, 11, -6, 'rgba(255,255,255,.3)', 'rgba(40,20,30,.35)'] });
    },
  },
  GRANT: {
    back: (g) => piece(g, 'M-11 -8C-12.6 -2 -11.4 4 -8.8 6L-5 2L9 -8L6 -12Z', '#b98f4e'),
    over: (g) => {
      piece(g, 'M-10.4 -6C-11.6 -1 -10 3 -8.6 5L-7 0L-6.4 -7Z', '#c99f5a');
      piece(g, 'M-11 -7C-13 -14 -8 -18.4 -2 -18.4C5 -18.6 10 -16.6 11 -11C7 -14.4 3 -14.2 -1 -13.4C-5 -13 -8 -11 -9 -5.6Z', '#d3ab64', { fade: [-10, -18, 9, -9, 'rgba(255,250,200,.3)', 'rgba(90,40,0,.3)'] });
      g.strokeStyle = 'rgba(200,160,90,.8)';
      g.lineWidth = 0.6;
      for (const d of ['M-3 -14C1 -13 4 -12.4 6.6 -10.4', 'M0 -14.6C4 -14 7 -13 9 -11']) g.stroke(new Path2D(d));
    },
  },
};

hairs.BRITO = {
  back: () => {},
  over: (g) => {
    // mirrored glasses, whatever the weather
    piece(g, 'M-10.8 -2.8L11 -3.4L11 -2L-10.8 -1.4Z', '#c69a45', { edge: 0.4 });
    for (const d of ['M-6.6 -3.2Q-2.6 -4.4 1.4 -3.2Q2 2.4 -2 3.2Q-6.4 3.2 -6.6 -3.2Z', 'M4.2 -3.4Q7.6 -4.4 10.8 -3Q10.8 2.2 7.8 2.8Q4.4 2.6 4.2 -3.4Z']) piece(g, d, '#d9803a', { edge: 0.9, fade: [0, 4, 0, -4, 'rgba(10,10,30,.8)', 'rgba(255,255,240,.7)'] });
    g.strokeStyle = '#e2a88c';
    g.lineWidth = 0.9;
    g.stroke(new Path2D('M-8 3.4Q-5.4 6.6 -5.8 10.4'));
  },
};
hairs.VARGAS = {
  back: (g) => piece(g, 'M-11 -8C-13 -1 -11.6 5 -8.8 7L-5 2L9 -8L6 -13Z', '#c9c5bb'),
  over: (g) => {
    piece(g, 'M-10.4 -5C-11.6 0 -10 4 -8.4 6L-7 0L-6.4 -7Z', '#d9d6cf');
    piece(g, 'M-11 -6C-14 -14 -8 -20 0 -20C9 -20.4 13.4 -15 11.4 -8C8 -13 3 -14.4 -2 -13.4C-6 -12.6 -8.4 -10 -9 -5Z', '#e6e2d8', { fade: [-10, -19, 11, -8, 'rgba(255,255,255,.4)', 'rgba(40,40,60,.5)'] });
    // a white moustache, better kept than his promises
    piece(g, 'M4.6 6.2Q-0.6 5.6 -3.2 9.4Q0.6 9.2 4.4 8.2Q8 9 10.4 8.2Q9 5.4 4.6 6.2Z', '#f0ede4', { edge: 0.7 });
  },
};
hairs.ANA = {
  back: (g) => piece(g, 'M-10.6 -10C-16 4 -16.4 22 -13 34L-3 33Q-6 16 -3 6L9 -8L6 -15Z', '#241c22', { fade: [-16, 0, -4, 0, 'rgba(0,0,0,.4)', 'rgba(220,210,200,.4)'] }),
  over: (g) => {
    piece(g, 'M-10 -3C-12.6 6 -12.4 18 -10.6 27L-6.4 25C-8 14 -7.6 4 -6.4 -4C-3 -9.6 1 -12 5 -13.4C8.4 -11.4 10.4 -7 10.8 -2C13 -9 12 -17.4 3.6 -19.4C-6 -21.4 -13 -15 -10 -3Z', '#2f2428', { fade: [-12, -18, 11, -4, 'rgba(255,240,220,.3)', 'rgba(0,0,0,.4)'] });
    g.strokeStyle = '#a8a09c';
    g.lineWidth = 1;
    for (const d of ['M4.6 -18.4C-3 -17 -8.6 -11 -9.4 -2C-10.4 8 -10 16 -8.6 24', 'M6 -17.6C10 -14 11.2 -9 11 -5']) g.stroke(new Path2D(d));
    piece(g, disc(-8.4, 7, 1.7), '#e0b03e', { edge: 0.7 });
  },
};
hairs.LUZ = {
  back: (g) => { for (const [x, y, r] of [[-11, -8, 6], [-12.6, 0, 5.6], [-10.6, 7, 5]]) piece(g, disc(x, y, r), '#8d898a'); },
  over: (g) => {
    for (const [x, y, r] of [[-9, -10, 5.4], [-4, -15.4, 5.6], [3, -16.6, 5.4], [8.6, -13, 4.6], [-9.4, -3, 4]]) piece(g, disc(x, y, r), '#a8a4a2', { fade: [x - r, y - r, x + r, y + r, 'rgba(255,255,255,.5)', 'rgba(40,20,40,.5)'] });
    // the headset
    g.strokeStyle = INK;
    g.lineWidth = 2.6;
    g.stroke(new Path2D('M-9.4 1Q-12 -21 3 -22.4Q10 -22 11.4 -14'));
    g.strokeStyle = '#e0b03e';
    g.lineWidth = 1;
    g.stroke(new Path2D('M-9.4 1Q-12 -21 3 -22.4Q10 -22 11.4 -14'));
    piece(g, disc(-8.8, 1.6, 4, 5), '#2c2a30', { edge: 1.4 });
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.stroke(new Path2D('M-8.4 6Q-5 14 2 13.6'));
    piece(g, disc(3, 13.4, 1.8, 1.3), '#2c2a30', { edge: 0.8 });
  },
};
hairs.RUIZ = {
  back: (g) => piece(g, 'M-11 -8C-12.6 -2 -11.4 3 -8.8 5L-5 2L9 -8L6 -12Z', '#1c1616'),
  over: (g) => {
    piece(g, 'M-10.4 -8C-11.4 -2 -10 1 -8.6 3L-7 -2L-6.4 -8Z', '#241c1c');
    piece(g, 'M-14.6 -10Q-15 -20 -2 -21.4Q12 -22.6 14.4 -13.4L12.6 -8.6Q0 -13 -11.6 -8.6Z', '#2f4460', { edge: 1.2, fade: [-12, -20, 12, -8, 'rgba(255,255,255,.35)', 'rgba(0,0,20,.5)'] });
    piece(g, 'M-3 -11.6Q8 -12.6 15.6 -6.8Q8 -8.4 -3.4 -8.2Z', '#17110f', { edge: 0.8 });
    piece(g, disc(4.4, -15.6, 2.8), '#e0b03e', { edge: 0.9 });
    piece(g, 'M4.4 6.8Q0.6 6.4 -0.8 8.4Q2 8.8 4.4 8Q7.6 8.8 9.4 8.2Q8.4 6.2 4.4 6.8Z', '#1c1616', { edge: 0.4 });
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
  out: [-0.2, -0.2, -0.1, 1, 0.6, -0.1, 0.85],
  stern: [-0.7, -0.7, 0.3, 0.22, 0.12, -0.2, 0.92],
  angry: [-1.1, -1, 0.55, 0.12, 0.3, -0.55, 0.95],
};

function paintBase(g, s, who) {
  hairs[who].back(g);
  const face = faceShape(s);
  // ear
  piece(g, disc(-s.w * 0.83, 1.4, 2.1, 3.1, -0.15), s.skin, { fade: [-10, 0, -6, 3, 'rgba(70,10,20,.45)', 'rgba(70,10,20,.1)'] });
  piece(g, face, s.skin, { fade: [-9, -4, 11, 6, 'rgba(60,10,40,.30)', 'rgba(255,225,170,.20)'] });
  g.save();
  g.clip(face);
  // the shadow side of the head, cut as one plane
  g.fillStyle = s.dark;
  g.globalAlpha = 0.5;
  g.fill(new Path2D(`M-14 -18L-5.4 -12Q-7.4 -4 -6.6 1Q-5.8 6 -2.6 ${s.chin - 4}L0.4 ${s.chin + 3}L-14 20Z`));
  g.globalAlpha = 0.28;
  g.fill(new Path2D('M-14 -18L15 -18L14 -8Q2 -11 -9 -7Z')); // under the hair
  g.globalAlpha = who === 'SAM' ? 0.14 : who === 'GRANT' || who === 'LUZ' ? 0.4 : 0.24;
  g.fillStyle = '#d4553f';
  g.fill(disc(-1.6, 5.2, 3, 1.9, -0.1));
  g.fill(disc(9.2, 5, 1.6, 1.7));
  g.globalAlpha = 1;
  if (who === 'GRANT') {
    g.fillStyle = 'rgba(120,80,40,.26)';
    g.fill(new Path2D('M-9 4Q-5 8 -1.6 7.6Q3.6 5.4 8.6 7.4L11 5L8 18L-6 18Z'));
  }
  if (who === 'SAM') {
    piece(g, 'M-12 -2C-11 8 -7 15 0 19L11 17C12 12 11 8 10.4 7.4Q9 11.8 8 7.4Q4.6 5.6 1.2 7.6Q0 11.6 -1.6 9Q-6.6 6 -7.6 -2Z', '#a39e9c', { edge: 0.5 });
    g.fillStyle = s.skin;
    g.fill(disc(4.4, 9.9, 3.3, 1.7));
    g.fillStyle = INK;
    for (const [x, y] of [[-6, 7], [-4, 10.4], [-1.4, 13], [2, 14.6], [5.4, 14.8], [-8, 3.4], [-2.4, 15.4], [8.4, 13]]) g.fill(new Path2D(`M${x} ${y}l0.5 1.9l0.5 -1.9Z`));
  }
  if (who === 'TEO') {
    g.fillStyle = 'rgba(25,16,20,.4)';
    g.fill(new Path2D('M-6 4.4Q-3 3.4 -1 4.8Q-2 6.6 -5.4 6.4Z'));
  }
  if (['SAM', 'GRANT', 'VARGAS', 'ANA', 'LUZ', 'RUIZ'].includes(who)) {
    g.strokeStyle = who === 'SAM' ? 'rgba(30,10,10,.45)' : 'rgba(130,60,50,.35)';
    g.lineWidth = 0.42;
    for (const d of ['M-3.6 2.8Q-1.6 4.2 0.8 3.4', 'M-4.6 -0.4Q-5.6 0.4 -6.2 1.6', 'M-3 -6.4Q3 -7.4 8 -6']) g.stroke(new Path2D(d));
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
    if (blink < 0.85) {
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
      th = who === 'ROSA' ? 0.95 : 1.25;
    piece(g, `M${x - bw} ${by - tilt + 0.35}Q${x} ${by - 1.5} ${x + bw} ${by + tilt + 0.2}L${x + bw * 0.96} ${by + tilt + 0.2 + th * (near ? 1 : 0.55)}Q${x} ${by - 1.5 + th * 1.35} ${x - bw} ${by - tilt + 0.35 + th * (near ? 0.5 : 1)}Z`, s.brow, { lift: 0.3, grain: 0, edge: 0.5 });
  }
  // nose: a folded wedge
  const n = who === 'SAM' ? 1.3 : who === 'GRANT' ? 1.15 : 0.95;
  g.fillStyle = s.dark;
  g.globalAlpha = 0.55;
  g.fill(new Path2D(`M${3.9} ${-2.2}L${3 - 0.6 * n} ${4.9}Q${4.6} ${6.4} ${6.9 + 0.6 * n} ${5.6}L6 3Z`));
  g.globalAlpha = 1;
  g.fillStyle = s.skin;
  g.fill(new Path2D(`M4.5 -2.6Q6.4 1 ${7.2 + 1.5 * n} ${3.7 + 0.4 * n}Q${7.6 + 1.4 * n} ${5.5} ${5.6} ${5.3}L${4 - 0.2 * n} ${4.9}Q5 1 4.5 -2.6Z`));
  g.fillStyle = 'rgba(255,238,205,.35)';
  g.fill(new Path2D(`M4.6 -2.2Q6 1 ${6.8 + 1.4 * n} ${3.6 + 0.3 * n}L6 4Q5.4 1 4.6 -2.2Z`));
  if (who === 'GRANT') {
    g.fillStyle = 'rgba(200,70,50,.32)';
    g.fill(disc(6.6 + n * 0.8, 4.2, 1.5, 1.2));
  }
  // mouth
  const mx = 4.3,
    my = who === 'TEO' ? 9.1 : 9.7,
    mw = (who === 'TEO' ? 3.1 : 2.9) * m[6] * (1 - e.round * 0.35),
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
    g.strokeStyle = s.lash ? s.lip : who === 'SAM' ? '#35130f' : '#6d2c2a';
    g.lineWidth = s.lash ? 1.05 : 0.7;
    g.beginPath();
    g.moveTo(xl, my - cv * 0.6);
    g.quadraticCurveTo(mx, my + cv * 0.9, xr, my - cv * 0.6);
    g.stroke();
    g.fillStyle = 'rgba(90,30,30,.25)';
    g.fill(disc(mx, my + 2 + Math.max(0, cv), mw * 0.5, 0.45));
  }
  if (e.hurt) {
    const cut = (d) => {
      g.strokeStyle = 'rgba(120,14,20,.85)';
      g.lineWidth = 0.75;
      g.stroke(new Path2D(d));
      g.strokeStyle = 'rgba(210,60,50,.6)';
      g.lineWidth = 0.3;
      g.stroke(new Path2D(d));
    };
    g.fillStyle = 'rgba(70,45,25,.3)';
    for (const [x, y, r] of [[-4, 6, 1.6], [9, 8, 1.1], [-6.4, 9, 1.3]]) g.fill(disc(x, y, r, r * 0.6, 0.4));
    cut({ ROSA: 'M-6 -7.4L-3.4 -5.6M-5.2 -6.8L-5.4 -3.4', TEO: 'M7.8 4.6L10 3.4M8 6L9.6 5.2', SAM: 'M-7.4 -5.4L-5 -6.6', GRANT: 'M-5.6 5.4L-1.6 4M-3.4 4.8L-3.2 7', BRITO: '' }[who] || '');
  }
  if (who === 'ROSA') {
    g.strokeStyle = 'rgba(250,215,190,.75)';
    g.lineWidth = 0.55;
    g.stroke(new Path2D('M0.4 -5.4L-0.6 -2.2')); // the old scar
  }
  if (who === 'SAM' || who === 'LUZ') {
    g.strokeStyle = who === 'LUZ' ? '#c8402f' : '#d8c48a';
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
  ROSA(g, s) {
    piece(g, 'M-12 -4L13 -4L13 50L-13 50Z', '#8a8d8c', { fade: [0, 0, 0, 50, 'rgba(255,255,255,.12)', 'rgba(0,0,0,.35)'] });
    piece(g, `M-6 -5Q-13 -1 ${-s.sw} 5Q${-s.sw - 1.6} 22 ${-s.ww - 2} 42L${-s.hw - 1} ${s.hem}Q-8 ${s.hem + 3} 0 ${s.hem}L-1 26L-4 4Z`, '#6e7c45', { fade: [-20, 0, 0, 10, 'rgba(15,20,0,.5)', 'rgba(240,250,170,.18)'] });
    piece(g, `M8 -5Q14 -1 ${s.sw} 5Q${s.sw + 1} 22 ${s.ww + 2} 42L${s.hw + 1} ${s.hem}Q12 ${s.hem + 2} 8 ${s.hem}L8.6 26L9 4Z`, '#6e7c45', { fade: [6, 0, 20, 10, 'rgba(240,250,170,.2)', 'rgba(15,20,0,.35)'] });
    piece(g, 'M-7 -7L-12.6 0L-8 13L-2.4 8Z', '#7f8d52');
    piece(g, 'M8.6 -7L14 0L12.6 12L8.4 7Z', '#7f8d52');
    piece(g, rect(-13, 24, 9.6, 9, 1), '#7c8a4f', { lift: 0.6 });
    piece(g, 'M-13.4 23.6L-3 23.6L-3.4 27.4L-13 27.4Z', '#6a7842', { lift: 0.4 });
    piece(g, disc(-12.4, 13.6, 3.1), '#c4582f', { lift: 0.6, edge: 1.4 });
    piece(g, poly([-14.6, 14.6], [-12.4, 11.4], [-10.2, 14.6]), '#f2e2b8', { lift: 0 });
    piece(g, `M${-s.ww - 1} 46L${s.ww + 1} 46L${s.ww + 1} 50.6L${-s.ww - 1} 50.6Z`, '#4b2f1d');
  },
  TEO(g, s) {
    piece(g, coatPath(s), '#cf352f', { fade: [-18, 0, 18, 10, 'rgba(60,0,20,.5)', 'rgba(255,200,150,.2)'] });
    piece(g, 'M-7 -6Q2 4 9 -5.6L6.6 -7.4Q1 0 -5 -7.4Z', '#f0e6d2');
    piece(g, `M${-s.ww - 1.4} ${s.hem - 7}Q0 ${s.hem - 3} ${s.ww + 1.6} ${s.hem - 7}L${s.hw - 0.4} ${s.hem - 3.4}Q0 ${s.hem + 0.6} ${-s.hw + 0.4} ${s.hem - 3.4}Z`, '#f0e6d2', { lift: 0.4 });
    g.strokeStyle = '#2b1a14';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(-4, -4);
    g.quadraticCurveTo(0, 7, 3, 8.6);
    g.quadraticCurveTo(6, 5, 7.6, -3);
    g.stroke();
    piece(g, 'M1.6 7.6L4.6 7.6Q5 11.6 2.4 13.8Q2.6 10.6 1.6 7.6Z', '#f3e6c0', { edge: 1.4 });
  },
  SAM(g, s) {
    piece(g, coatPath(s), '#9cc2da', { fade: [-22, 0, 22, 14, 'rgba(10,20,60,.45)', 'rgba(255,255,240,.25)'] });
    piece(g, `M4 -3L${s.sw - 3} 6L${s.ww - 1} 40L${s.hw - 4} ${s.hem - 1}L5 ${s.hem + 1}Z`, '#a9cde2', { lift: 0.6 });
    piece(g, 'M-6 -6L2.4 8L8 -5.6L4 -2Z', s.skin, { fade: [0, -6, 0, 8, 'rgba(20,0,0,.4)', 'rgba(20,0,0,.1)'] });
    piece(g, 'M-7.6 -7L-10.6 0L-1 9L2.4 7Z', '#b7d8ea');
    piece(g, 'M8.6 -7L12 -1L6.6 9L3 7Z', '#b7d8ea');
    buttons(g, 5, 15, 9, 5, '#eef4f4', 1);
    piece(g, rect(8.6, 14, 10, 10.6, 1), '#b3d4e6', { lift: 0.6 });
    // stethoscope
    g.lineCap = 'round';
    for (const [c, w] of [['#20242e', 2], ['rgba(150,170,190,.5)', 0.5]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke(new Path2D('M-8.6 -6C-13 6 -11 18 -4 22C0 24 0 28 -3 30M9.6 -6C13 2 14 8 13.6 14'));
    }
    piece(g, disc(-3.6, 32, 3), '#c9d2d8', { edge: 2 });
    piece(g, `M${-s.ww - 0.6} 49L${s.ww + 0.8} 49L${s.hw - 0.6} 54L${-s.hw + 0.6} 54Z`, '#4b2f1d');
    piece(g, rect(2, 48.6, 6, 5.8, 0.8), '#c9a24c');
  },
  BRITO(g, s) {
    piece(g, coatPath(s), '#3a3b45', { edge: 1.2, fade: [22, 0, -22, 14, 'rgba(230,240,255,.4)', 'rgba(0,0,0,.6)'] });
    piece(g, 'M-8 -6Q1 4 9.4 -6L7 -8Q1 -1 -6 -8Z', '#23232b');
    g.strokeStyle = '#e0b03e';
    g.lineWidth = 1.5;
    g.stroke(new Path2D('M-6 -5Q0 12 7.6 -5'));
    piece(g, 'M-19 2L-14 -1L20 48L15 52Z', '#7a5a34'); // the sling
    piece(g, `M${-s.ww - 0.6} 49L${s.ww + 0.8} 49L${s.hw - 0.6} 54L${-s.hw + 0.6} 54Z`, '#16151a');
  },
  VARGAS(g, s) {
    piece(g, 'M-14 -4L14 -4L20 58L-20 58Z', '#efe6cc');
    // a poncho of good wool, and it is not the weather for it
    piece(g, `M-6 -6Q-14 -3 ${-s.sw - 2} 6Q${-s.sw - 8} 30 ${-s.hw - 3} ${s.hem - 4}Q-10 ${s.hem + 8} 2 ${s.hem + 10}Q14 ${s.hem + 8} ${s.hw + 3} ${s.hem - 5}Q${s.sw + 7} 28 ${s.sw + 1} 6Q14 -3 8 -6Z`, '#4f8a5c', { edge: 1.2, fade: [-24, 0, 24, 14, 'rgba(5,25,15,.6)', 'rgba(240,255,200,.25)'] });
    for (const [y, c] of [[30, '#e0b03e'], [36, '#c8402f'], [42, '#efe6cc']]) piece(g, `M${-s.sw - 5.6 - (y - 30) * 0.1} ${y}Q0 ${y + 11} ${s.sw + 5 + (y - 30) * 0.1} ${y - 1}L${s.sw + 5.4 + (y - 30) * 0.1} ${y + 3}Q0 ${y + 15} ${-s.sw - 6 - (y - 30) * 0.1} ${y + 4}Z`, c, { edge: 0.4 });
    piece(g, 'M-6 -7L2 12L9 -7Q1 1 -6 -7Z', '#efe6cc', { edge: 0.9 });
    for (let x = -20; x <= 22; x += 4) piece(g, `M${x} ${s.hem + 5 - Math.abs(x) * 0.3}l1.6 7l1.4 -7Z`, '#e0b03e', { edge: 0.4 });
  },
  ANA(g, s) {
    piece(g, `M-6 -5Q-13 -1 ${-s.sw} 4Q${-s.sw} 20 ${-s.ww + 1} 38Q${-s.hw} 60 ${-s.hw - 1} ${s.hem}Q0 ${s.hem + 5} ${s.hw + 1} ${s.hem - 1}Q${s.hw} 60 ${s.ww} 38Q${s.sw} 20 ${s.sw - 1} 4Q13 -1 7 -5Z`, '#e8b84a', { edge: 1.1, fade: [-20, 0, 20, 12, 'rgba(90,30,0,.55)', 'rgba(255,255,220,.3)'] });
    piece(g, 'M-7 -6Q2 9 9 -6L6.6 -8Q1 3 -5 -8Z', '#c8402f', { edge: 0.6 });
    for (const [x, y] of [[-10, 14], [4, 20], [12, 10], [-6, 32], [8, 36], [-14, 52], [2, 56], [15, 58], [-6, 72], [10, 74]]) (piece(g, disc(x, y, 2.8), '#c8402f', { edge: 0.5 }), piece(g, disc(x, y, 1), '#fbf3dc', { lift: 0 }));
    piece(g, `M${-s.ww} 39Q0 43 ${s.ww} 38L${s.ww + 0.6} 43Q0 48 ${-s.ww - 0.6} 44Z`, '#efe6cc', { edge: 0.8 });
    piece(g, `M-9 43L10 43L14 ${s.hem - 14}Q2 ${s.hem - 10} -13 ${s.hem - 14}Z`, '#efe6cc', { edge: 0.9 });
  },
  LUZ(g, s) {
    piece(g, coatPath(s), '#b04a78', { edge: 1.1, fade: [-22, 0, 22, 14, 'rgba(50,0,40,.55)', 'rgba(255,230,230,.28)'] });
    for (const [x, y, c] of [[-13, 12, '#f2c25a'], [2, 18, '#fbf3dc'], [13, 14, '#59b9b0'], [-8, 30, '#59b9b0'], [8, 34, '#f2c25a'], [-16, 44, '#fbf3dc'], [16, 46, '#f2c25a'], [0, 48, '#59b9b0']]) {
      for (let i = 0; i < 5; i++) piece(g, disc(x + Math.cos(i * 1.257) * 2.7, y + Math.sin(i * 1.257) * 2.7, 2), c, { edge: 0.3 });
      piece(g, disc(x, y, 1.3), '#c8402f', { lift: 0 });
    }
    piece(g, 'M-6 -6L2.4 10L9 -6Q2 0 -6 -6Z', s.skin, { edge: 0.8 });
    for (let i = 0; i < 7; i++) piece(g, disc(-6 + i * 2.4, 2 + Math.sin((i / 6) * 3.14) * 5.4, 1.3), '#e0b03e', { edge: 0.5 });
  },
  RUIZ(g, s) {
    piece(g, coatPath(s), '#8fa6b8', { edge: 1.1, fade: [22, 0, -22, 14, 'rgba(255,255,240,.3)', 'rgba(10,15,50,.55)'] });
    piece(g, 'M-7 -7L-11 0L1 8L3 5Z', '#a9bccb');
    piece(g, 'M8.6 -7L12.6 0L4 8L3 5Z', '#a9bccb');
    piece(g, 'M1.4 6L5.2 6L6.6 38L3.6 42L0.8 38Z', '#22304a', { edge: 0.8 });
    for (const x of [-15, 9]) (piece(g, rect(x, 14, 9, 10, 1), '#9cb1c2', { lift: 0.4 }), piece(g, rect(x, 14, 9, 3.4), '#8298ab', { lift: 0.3 }));
    piece(g, poly([12, 5], [13.6, 9], [17.8, 9.2], [14.6, 11.8], [15.8, 15.8], [12, 13.4], [8.4, 15.8], [9.6, 11.8], [6.4, 9.2], [10.6, 9]), '#e0b03e', { edge: 0.7 });
    for (const x of [-19, 13]) piece(g, `M${x} 1L${x + 7} -0.6L${x + 7.4} 3L${x} 5Z`, '#e0b03e', { edge: 0.5 });
    piece(g, `M${-s.ww - 0.6} 49L${s.ww + 0.8} 49L${s.hw - 0.6} 55L${-s.hw + 0.6} 55Z`, '#17110f');
    piece(g, rect(0, 48.6, 7, 6.4, 0.8), '#e0b03e');
    piece(g, 'M-20 50L-11 50L-12 64L-19 64Z', '#17110f', { edge: 0.8 });
  },
  GRANT(g, s) {
    piece(g, 'M-8 -4L12 -4L10 58L-8 58Z', '#efb9b0');
    piece(g, 'M1.6 1L6 1L8 40L4.6 45L1.4 40Z', '#7d2436', { fade: [0, 0, 6, 40, 'rgba(255,170,170,.2)', 'rgba(20,0,10,.4)'] });
    piece(g, `M-6 -5Q-13 -1 ${-s.sw} 5Q${-s.sw - 1.6} 22 ${-s.ww} 40L${-s.hw} ${s.hem}Q-8 ${s.hem + 3} 2 ${s.hem}L2 34L-3 4Z`, '#e4d8b8', { fade: [-20, 0, 2, 10, 'rgba(80,45,20,.42)', 'rgba(255,255,240,.25)'] });
    piece(g, `M8 -5Q14 -1 ${s.sw} 5Q${s.sw + 1} 22 ${s.ww + 1} 40L${s.hw} ${s.hem - 1}Q12 ${s.hem + 2} 7 ${s.hem}L8 34L10 4Z`, '#e4d8b8', { fade: [6, 0, 21, 10, 'rgba(255,255,240,.25)', 'rgba(80,45,20,.32)'] });
    piece(g, 'M-7 -7L-12.6 1L-9 8L-10 11L2 35L-0.6 12Z', '#d3c59f');
    piece(g, 'M9 -7L14.4 1L11.8 8L13 11L8 35L9 12Z', '#d3c59f');
    piece(g, 'M-7 -7L-3 5L3.6 1Z', '#f6cfc6');
    piece(g, 'M8.6 -7L8 5L4.6 1Z', '#f6cfc6');
    piece(g, 'M-15 44L-5 45L-5.4 48L-15.4 47Z', '#c8b98f');
    buttons(g, 5, 41, 0, 1, '#8a6a3c', 1.4);
  },
};
function legs(g, s, who) {
  // origin at the floor
  const top = -(s.h - 30 - s.hem) - 12;
  const c = s.leg,
    shoe = s.shoe,
    t = who === 'SAM' ? 8 : 6.6;
  for (const [x, z] of [[7, 0], [-6, 1]]) {
    piece(g, `M${x - t} ${top}L${x + t} ${top}L${x + t * 0.75} -7L${x - t * 0.75} -7Z`, c, { fade: [x - t, 0, x + t, 0, 'rgba(0,0,15,.5)', z ? 'rgba(255,240,220,.08)' : 'rgba(0,0,15,.4)'] });
    const sh = who === 'ROSA' ? -16 : who === 'TEO' ? -24 : -7;
    piece(g, `M${x - t * 0.85} ${sh}L${x + t * 0.85} ${sh}L${x + t * 0.8} -5Q${x + t + 6} -4 ${x + t + 6} 0L${x - t} 0Z`, shoe, { edgeColor: 'rgba(200,215,255,.5)' });
  }
}
const sleeve = (g, s, who, len, fore, far) => {
  const a = who === 'SAM' ? 6.8 : 5.8,
    b = a * 0.82,
    c = a * 0.72;
  const shade = far ? ['rgba(0,0,20,.45)', 'rgba(0,0,20,.4)'] : ['rgba(0,0,20,.42)', 'rgba(255,235,210,.16)'];
  if (!fore) return piece(g, `M${-a} 0Q${-a - 0.6} ${-a} 0 ${-a}Q${a + 0.6} ${-a} ${a} 0L${b} ${len}Q0 ${len + b * 1.4} ${-b} ${len}Z`, s.sleeve, { fade: [-a, 0, a, 0, ...shade] });
  const skin = s.glove || s.skin,
    y = len;
  // the hand first, so the cuff sits on it
  piece(g, `M-2.6 ${y - 2}L2.6 ${y - 2}Q4.6 ${y + 2} 3.9 ${y + 6}Q3.6 ${y + 10} 1.4 ${y + 10.4}Q-2.4 ${y + 10.6} -3 ${y + 6}Q-3.8 ${y + 2} -2.6 ${y - 2}Z`, skin, { fade: [-3, y, 4, y + 8, 'rgba(70,15,25,.4)', 'rgba(255,230,190,.12)'] });
  piece(g, `M2 ${y}Q5.4 ${y + 1} 5.8 ${y + 5}Q5.2 ${y + 6.4} 4 ${y + 5}Q3.4 ${y + 3} 1.6 ${y + 3.4}Z`, skin, { lift: 0.5 });
  g.strokeStyle = 'rgba(60,15,25,.4)';
  g.lineWidth = 0.35;
  for (const x of [-1.2, 0.6]) (g.beginPath(), g.moveTo(x, y + 6), g.lineTo(x + 0.2, y + 9.8), g.stroke());
  piece(g, `M${-b} 0Q0 ${-b * 1.5} ${b} 0L${c} ${y}Q0 ${y + 1.6} ${-c} ${y}Z`, s.bare ? s.skin : s.sleeve, { fade: [-a, 0, a, 0, ...shade] });
  if (s.bare) return piece(g, `M${-b - 0.5} -1Q0 ${-b * 1.5} ${b + 0.5} -1L${b + 0.3} 5Q0 7 ${-b - 0.3} 5Z`, s.cuff, { lift: 0.5 });
  piece(g, `M${-c - 0.5} ${y - 3}Q0 ${y - 1.6} ${c + 0.5} ${y - 3}L${c + 0.4} ${y + 0.4}Q0 ${y + 2} ${-c - 0.4} ${y + 0.4}Z`, s.cuff, { lift: 0.5 });
  if (who === 'GRANT' && !far) piece(g, `M${-c} ${y - 0.6}L${c} ${y - 0.6}L${c - 0.2} ${y + 1.6}L${-c + 0.2} ${y + 1.6}Z`, '#e0b03e', { lift: 0.3, edge: 1.6 });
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
  raise: [1.72, 0.95, 0.1, 0.3, -0.03, -0.05],
  reach: [1.42, 0.1, 1.25, 0.2, 0.2, 0.06],
  fly: [0.72, 0.95, 0.95, 0.7, 0.03, 0],
  radio: [0.72, 2.1, 0.12, 0.2, 0, 0.03],
  clutch: [0.42, 1.3, 0.55, 1.15, 0.04, 0],
  bound: [0.34, 0.98, -0.18, 1.18, 0.05, 0.05],
  aim: [1.5, 0.06, 1.18, 0.62, 0.02, 0.05],
  swim: [2.75, 0.1, 2.5, 0.1, 0.06, -0.1],
  wide: [1.42, 0.3, -1.5, -0.4, -0.02, -0.02],
  give: [1.0, 0.7, 0.9, 0.85, 0.06, 0.05],
  arms: [0.36, 1.86, 0.5, 1.9, 0, 0],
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
    // sitting on the ground: knees out, one shin over the other
    const q = s.hw + 9, up = this.folded = card(0.95, 0.42, pp, (g) => {
      for (const [m, z] of [[1, 0], [-1, 1]]) {
        piece(g, `M${m * -6} -34L${m * 9} -36Q${m * (q + 8)} -34 ${m * (q + 9)} -16Q${m * (q + 6)} -4 ${m * (q - 8)} -5L${m * -14} -14Z`, who === 'ANA' ? '#e8b84a' : s.leg, { fade: [m * q, 0, 0, 0, 'rgba(0,0,15,.45)', 'rgba(255,240,220,.1)'] });
        piece(g, `M${m * (q + 2)} -16Q${m * (q - 6)} -4 ${m * 6} -1L${m * -12} -1L${m * -10} -12Q${m * 10} -14 ${m * (q - 8)} -20Z`, who === 'ANA' ? s.skin : s.leg, { fade: [0, -18, 0, 0, 'rgba(255,240,220,.1)', 'rgba(0,0,15,.4)'] });
        piece(g, `M${m * -10} -11L${m * -25} -9Q${m * -30} -4 ${m * -24} 0L${m * -8} 0Z`, s.shoe);
      }
    }, {});
    up.visible = false;
    up.position.z = 0.03;
    this.rig.add(up);
    this.body = new T.Group();
    this.hip = sh - 0.46;
    this.body.position.y = this.hip;
    this.rig.add(this.body);
    const torso = card(0.78, (s.hem + 16) / 100, pp, (g) => outfits[who](g, s), { ay: 0.12 });
    torso.position.y = sh - this.hip;
    this.body.add(torso);
    if (who === 'TEO') {
      // his number is a patch of its own, so it still reads when he turns round
      this.patch = card(0.3, 0.3, pp, (g) => {
        g.fillStyle = '#f7efdc';
        g.font = "26px 'Alfa Slab One'";
        g.textAlign = 'center';
        g.fillText('9', 0, 0);
      }, { ay: 0.26, cast: false });
      this.patch.position.set(0.026, sh - this.hip - 0.345, 0.006);
      this.body.add(this.patch);
    }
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
    this.headCard.position.y = 0.155 ;
    this.headCard.scale.setScalar(1.14); // a touch large, so faces read from the couch
    this.headCard.position.y += 0.012;
    this.head.add(this.headCard);
    this.head.position.set(0.004, sh - this.hip + 0.045, 0.022);
    this.body.add(this.head);

    this.props = {};
    if (who === 'ROSA' || who === 'LUZ') this.hold(this.near.fore.hand, 'mic', handset());
    // the box, tied on to somebody's back; and what a bullet does to a shirt
    if (who === 'TEO') {
      this.pack = coolerCard(0.44, 700);
      this.pack.position.set(-0.24, sh - this.hip - 0.52, -0.05);
      this.pack.visible = false;
      this.body.add(this.pack);
    }
    this.stain = card(0.34, 0.34, pp, (g) => {
      const red = who === 'TEO' ? '#4a0b12' : '#a81c26'; // his shirt is red already
      const wet = new Path2D();
      for (const [x, y, r] of [[0, -2, 7], [-5, -6, 4.6], [5, -7, 4.2], [6, 2, 4.6], [-4, 4, 5], [2, 7, 4], [-1, 12, 2.4], [6, 9, 1.9]]) wet.addPath(disc(x, y, r));
      g.fillStyle = red;
      g.fill(wet);
      for (const [x, y, r] of [[-12, -12, 1.4], [12, -4, 1.1], [-10, 11, 1.5]]) g.fill(disc(x, y, r));
    }, { ay: 0.17, cast: false });
    this.stain.position.set(who === 'TEO' ? 0.1 : 0.03, sh - this.hip - (who === 'TEO' ? 0.36 : 0.3), 0.012);
    this.stain.visible = false;
    this.body.add(this.stain);
    if (who === 'GRANT') this.hold(this.far.fore.hand, 'case', briefcase());
    this.hold(this.near.fore.hand, 'pistol', flareGun());
    this.hold(this.near.fore.hand, 'rope', rope());
    if (who === 'VARGAS') this.hold(this.near.fore.hand, 'rifle', rifle());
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
    const down = o.sit === 2 ? -(this.s.h - 30 - this.s.hem) / 100 + 0.2 : o.sit ? -0.4 : 0;
    const y = (o.y || 0) + down;
    this.folded.visible = o.sit === 2;
    this.folded.position.y = -down;
    this.legs.visible = o.sit !== 2;
    this.goal = { x: o.x, y, z: o.z || 0 };
    this.run = o.run;
    if (now) this.position.set(o.x, y, o.z || 0);
    this.setFacing(o.f || 1, now);
    this.target = POSE[o.pose] || POSE.rest;
    this.poseName = o.pose;
    this.face.to = MOODS[o.mood] || MOODS.calm;
    this.mood = o.mood;
    if (this.props.mic) this.props.mic.visible = o.pose === 'radio';
    if (this.props.case) this.props.case.visible = o.pose === 'clutch' && !o.nocase;
    if (this.pack) this.pack.visible = !!o.pack;
    this.stain.visible = !!o.shot;

    this.props.pistol.visible = !!o.gun;
    this.props.rope.visible = o.pose === 'bound';
    if (this.props.rifle) this.props.rifle.visible = o.pose === 'aim';
    this.lean = o.r || 0; // the whole body, for somebody who is swimming, hurt or asleep
    if (this.face.hurt !== o.hurt) ((this.face.hurt = o.hurt), (this.stale = true));
    if (now) this.angles = [...this.target];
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
    if (this.patch) this.patch.scale.x = Math.sign(this.turn) || 1;
    if (!step) return;
    const a = this.angles,
      q = this.t,
      e = this.face;
    for (let i = 0; i < 6; i++) a[i] += (this.target[i] - a[i]) * 0.34;
    const breathe = Math.sin(q * 1.7) * 0.011,
      act = talk > 0.02 ? 1 : 0;
    this.gest = (this.gest || 0) + ((act ? 1 : 0) - (this.gest || 0)) * 0.2;
    const wave = this.gest * (Math.sin(q * 3.1) * 0.6 + Math.sin(q * 5.3 + 1) * 0.4),
      busy = ['speak', 'plead'].includes(this.poseName) ? 1 : 0.35;
    this.near.rotation.z = a[0] + wave * 0.07 * busy;
    this.near.fore.rotation.z = a[1] + wave * 0.16 * busy;
    this.far.rotation.z = a[2] - wave * 0.05 * busy;
    this.far.fore.rotation.z = a[3] + wave * 0.12 * busy;
    this.near.position.z = this.poseName === 'behind' ? -0.02 : 0.04;
    const runs = this.run ? Math.sin(q * 11) : 0;
    this.body.rotation.z = -a[4] - breathe * 0.5 - runs * 0.03;
    this.body.position.y = this.hip + breathe * 0.4 + Math.abs(runs) * 0.03;
    this.legs.rotation.z = runs * 0.14;
    this.rig.rotation.z = -(this.lean || 0);
    this.head.rotation.z = -a[5] + breathe + this.gest * (Math.sin(q * 2.3) * 0.035 + talk * 0.03) + (this.mood === 'sad' ? -0.07 : 0);
    for (const h of [this.near.fore.hand, this.far.fore.hand]) {
      const arm = h.parent.parent;
      h.rotation.z = -(arm.rotation.z + h.parent.rotation.z + this.body.rotation.z) + Math.sin(q * 2.2) * 0.05;
    }
    // face
    let dirty = this.stale;
    this.stale = false;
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

const flareGun = () =>
  card(0.3, 0.24, 700, (g) => {
    piece(g, 'M-4 -2L20 -4L20 4L4 5L3 13L-5 13Z', '#e2602c', { edge: 1.4 });
  }, { ax: 0.08, ay: 0.08 });
const rope = () =>
  card(0.24, 0.16, 700, (g) => {
    for (let i = 0; i < 4; i++) piece(g, `M-8 ${-4 + i * 2.6}Q0 ${-1.6 + i * 2.6} 9 ${-4 + i * 2.6}L9 ${-1.6 + i * 2.6}Q0 ${0.8 + i * 2.6} -8 ${-1.6 + i * 2.6}Z`, '#d9b878', { edge: 0.6 });
  }, { ay: 0.08 });
const rifle = () =>
  card(1.2, 0.3, 600, (g) => {
    piece(g, 'M-34 -4L-10 -5L-8 4L-30 9L-36 8Z', '#7a4a2c', { edge: 1.6 });
    piece(g, 'M-12 -5L16 -5L16 2L-12 3Z', '#7a4a2c', { edge: 1.6 });
    piece(g, 'M-4 -7.4L66 -5.6L66 -2.6L-4 -3Z', '#2c2a30', { edge: 1.6 });
  }, { ax: 0.4, ay: 0.12 });
const handset = () =>
  card(0.16, 0.24, 800, (g) => {
    piece(g, rect(-4, 4, 8, 14, 1.5), '#2f3a34');
    piece(g, rect(-2.6, 6, 5.2, 4), '#8d9a78', { edge: 0.4 });
    piece(g, rect(1.6, -4, 1.6, 9), '#17110f', { edge: 0 });
  }, { ay: 0.1 });
// Grant's silver case, hugged to his chest.
function briefcase() {
  const c = card(0.5, 0.42, 700, (g) => {
    piece(g, 'M-6 5Q-6 0 0 0Q6 0 6 5L4 5Q4 2 0 2Q-4 2 -4 5Z', '#4a4f58');
    piece(g, rect(-21, 5, 42, 30, 2.5), '#b9c3cb', { fade: [-21, 5, 21, 35, 'rgba(255,255,255,.5)', 'rgba(30,40,70,.4)'], edge: 2 });
    for (const y of [11, 28]) piece(g, rect(-21, y, 42, 1.4), '#8e99a4', { lift: 0.3 });
    for (const x of [-14, 9]) piece(g, rect(x, 4, 5, 6, 0.8), '#e3e8ea', { edge: 1.5 });
  }, { ay: 0.16 });
  return c;
}
export const CAST = Object.keys(S);
