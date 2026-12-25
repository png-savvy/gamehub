// Things held up to the audience along the roads and in the endings. Each is cut when it is first shown (sets.js, detail).
import { card, piece, poly, rect, disc, INK, rnd } from './paper.js';
import { leaf, fern, GREENS, RED, CREAM } from './sets.js';
import { folk } from './river.js';

const words = (g, t, x, y, f, c, al = 'left') => ((g.fillStyle = c), (g.font = f), (g.textAlign = al), g.fillText(t, x, y));
const hand = (g, x, y, a, c, sleeve, k = 1) => {
  g.save();
  g.translate(x, y - 46 * k);
  g.rotate(a);
  g.scale(k, k);
  piece(g, 'M-15 60L-17 16Q-22 -2 -14 -14L-12 -30Q-10 -36 -5 -34L-4 -16L-2 -38Q2 -43 6 -38L6 -16L10 -34Q15 -38 18 -32L16 -8Q26 -16 30 -10Q28 2 17 14L15 60Z', c, { edge: 4, fade: [-20, 0, 24, 0, 'rgba(60,10,20,.5)', 'rgba(255,235,200,.25)'] });
  if (sleeve) piece(g, 'M-24 62L-21 30L20 30L23 62Z', sleeve, { edge: 4 });
  g.restore();
};
const bookPage = (g, lines, c = '#26305a') => {
  piece(g, rect(-64, -106, 128, 84, 4), c, { edge: 5 });
  piece(g, 'M-59 -102L-1 -101L-1 -26L-59 -27Z', '#efe5c6', { edge: 3 });
  piece(g, 'M59 -102L1 -101L1 -26L59 -27Z', '#f5ecd0', { edge: 3 });
  lines.forEach(([a, b], i) => {
    g.strokeStyle = 'rgba(80,120,150,.4)';
    g.lineWidth = 0.5;
    for (const [x, q] of [[-55, a], [6, b]]) {
      g.beginPath();
      g.moveTo(x, -86 + i * 9 + 2);
      g.lineTo(x + 50, -86 + i * 9 + 2);
      g.stroke();
      if (q) words(g, q, x, -86 + i * 9, 'italic 6.4px Georgia', '#27405a');
    }
  });
};
const smallCooler = (g, x, y, k) => {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  piece(g, rect(-56, -66, 112, 66, 7), '#eef1ea', { edge: 6 });
  piece(g, rect(-60, -86, 120, 24, 7), '#f8faf3', { edge: 6 });
  for (const q of [-46, 36]) piece(g, rect(q, -88, 10, 88, 1), '#ef7d2b', { edge: 3 });
  piece(g, rect(-4, -52, 9, 34), '#d43a35', { lift: 0 });
  piece(g, rect(-16, -40, 33, 10), '#d43a35', { lift: 0 });
  g.restore();
};

// A clean hole, and the lines that run out from it.
const holed = (box) => {
  box.add(((m) => (m.position.set(0, 0, 0.012), m))(card(1.3, 1.05, 900, (g) => {
    piece(g, disc(-8, -73, 6.4, 5.6), INK, { edge: 2 });
    g.strokeStyle = INK;
    g.lineWidth = 1.8;
    g.stroke(new Path2D('M-14 -76L-27 -82M-13 -69L-24 -60L-21 -52M-3 -68L4 -58M-2 -76L11 -83L20 -80'));
    for (let i = 0; i < 5; i++) piece(g, `M${-15 + i * 4} -60Q${-18 + i * 4} -52 ${-15 + i * 4} -50Q${-12 + i * 4} -52 ${-15 + i * 4} -60Z`, '#8df0ff', { edge: 1.4 });
  })));
  return box;
};
export const MORE = {
  cooler6: (k) => k.coolerCard(1, 900, 6),
  cooler9: (k) => k.coolerCard(1, 900, 9),
  cooler7: (k) => k.coolerCard(1, 900, 7),
  cracked7: (k) => k.crackedCard(7),
  shot4: (k) => holed(k.coolerCard(1, 900, 4)),
  shot6: (k) => holed(k.coolerCard(1, 900, 6)),
  // the radio in the Gull: a dial, a speaker and a red light
  panel: () =>
    card(2.4, 1.5, 700, (g) => {
      piece(g, rect(-96, -116, 192, 104, 8), '#3f4a48', { edge: 6, fade: [0, -116, 0, -12, 'rgba(255,240,200,.3)', 'rgba(0,0,10,.6)'] });
      for (const [x, y] of [[-86, -106], [86, -106], [-86, -22], [86, -22]]) piece(g, disc(x, y, 3.4), '#9b9a92', { edge: 2 });
      piece(g, rect(-74, -96, 74, 66, 4), '#23282b', { edge: 4 });
      for (let i = 0; i < 7; i++) piece(g, rect(-67, -90 + i * 8.4, 60, 3.6, 1), '#6b756f', { edge: 0 });
      piece(g, rect(12, -98, 70, 30, 3), '#f3e6c0', { edge: 4 });
      for (let i = 0; i < 9; i++) piece(g, rect(17 + i * 7.2, -94, 1.6, i % 4 ? 7 : 12), INK, { edge: 0 });
      piece(g, rect(53, -96, 2.4, 25), '#c8402f', { edge: 0 });
      words(g, 'LUME', 20, -73, "6px 'Alfa Slab One'", '#5a4a3a');
      for (const [x, r] of [[27, 12], [60, 12]]) (piece(g, disc(x, -44, r), '#1c2628', { edge: 4 }), piece(g, disc(x, -44, r * 0.6), '#5b6a62', { edge: 2 }), piece(g, rect(x - 1, -44 - r, 2, r * 0.7), CREAM, { edge: 0 }));
      piece(g, disc(79, -58, 4.4), '#ff5a3a', { edge: 3 });
      piece(g, 'M-10 -12Q-20 14 -50 8Q-76 2 -88 -6L-86 -2Q-70 12 -48 14Q-14 16 -5 -12Z', '#17110f', { edge: 2 });
    }),
  // Vargas's coffee: four very clean cups, on a very clean cloth
  cups: () =>
    card(2.6, 1.5, 700, (g) => {
      g.translate(0, -10), g.scale(0.8, 0.8);
      piece(g, 'M-118 -34L118 -34L126 -8L-126 -8Z', '#f5ecd0', { edge: 5, fade: [0, -34, 0, -8, 'rgba(255,255,255,.4)', 'rgba(80,60,90,.35)'] });
      for (let i = 0; i < 12; i++) piece(g, poly([-121 + i * 20.4, -14], [-111 + i * 20.4, -14], [-116 + i * 20.4, -8]), '#c8402f', { edge: 0 });
      piece(g, 'M26 -104Q54 -100 52 -78Q50 -62 24 -56L23 -63Q42 -68 43 -80Q43 -94 25 -96Z', '#e9e4d6', { edge: 4 });
      piece(g, 'M-28 -98L-58 -112L-64 -106L-36 -72Z', '#f8f4e8', { edge: 4 });
      piece(g, 'M-30 -112Q0 -122 30 -112L36 -30Q0 -20 -36 -30Z', '#f8f4e8', { edge: 5, fade: [-36, 0, 36, 0, 'rgba(255,255,255,.4)', 'rgba(50,40,90,.4)'] });
      piece(g, 'M-32 -112Q0 -130 32 -112Q0 -106 -32 -112Z', '#e9e4d6', { edge: 4 }), piece(g, disc(0, -126, 5), '#c8402f', { edge: 3 });
      piece(g, 'M-33 -66Q0 -58 33 -66L34 -58Q0 -50 -34 -58Z', '#2f8f96', { edge: 2 });
      for (const x of [-92, -58, 62, 96]) {
        piece(g, disc(x, -22, 19, 5), '#e9e4d6', { edge: 3 });
        piece(g, `M${x + 11} -44Q${x + 23} -46 ${x + 20} -36Q${x + 17} -30 ${x + 9} -31Z`, '#e9e4d6', { edge: 3 });
        piece(g, `M${x - 14} -50L${x + 14} -50Q${x + 13} -26 ${x + 5} -23L${x - 5} -23Q${x - 13} -26 ${x - 14} -50Z`, '#f8f4e8', { edge: 4, fade: [x - 14, 0, x + 14, 0, 'rgba(255,255,255,.4)', 'rgba(50,40,90,.4)'] });
        piece(g, disc(x, -50, 14, 3.6), '#4a2a1c', { edge: 3 });
        piece(g, `M${x - 13} -40Q${x} -36 ${x + 13} -40L${x + 12.5} -36Q${x} -32 ${x - 12.5} -36Z`, '#2f8f96', { edge: 1.5 });
      }
    }),
  // the bolt cutters from beside the door
  cutters: () =>
    card(2.4, 1.4, 700, (g) => {
      g.translate(0, -64);
      g.rotate(-0.24);
      for (const s of [-1, 1]) {
        piece(g, `M-6 ${s * 3}Q-40 ${s * 8} -102 ${s * 27}L-104 ${s * 34}Q-44 ${s * 17} -2 ${s * 11}Z`, '#5b6a62', { edge: 5 });
        piece(g, `M-64 ${s * 14}L-112 ${s * 28}Q-120 ${s * 34} -112 ${s * 40}L-60 ${s * 24}Z`, '#c8402f', { edge: 5 });
        piece(g, `M-8 ${s * 2}L34 ${s * 13}Q62 ${s * 15} 74 ${s * 2.4}Q56 ${s * 4} 44 ${s * 1.4}L-4 ${s * 0.6}Z`, '#9aa5ac', { edge: 5, fade: [0, s * 14, 0, 0, 'rgba(255,255,255,.5)', 'rgba(0,0,20,.5)'] });
      }
      for (const x of [2, 24]) piece(g, disc(x, 0, 4.6), '#3a3b45', { edge: 3 });
      piece(g, rect(4, -7, 18, 14, 2), '#6f7b80', { edge: 3 });
    }),
  cooler19: (k) => k.coolerCard(1, 900, 19),
  cracked6: (k) => k.crackedCard(6),
  cracked9: (k) => k.crackedCard(9),
  cracked19: (k) => k.crackedCard(19),
  map: () =>
    card(1.9, 1.35, 850, (g) => {
      g.rotate(-0.03);
      piece(g, 'M-84 -112L-28 -116L28 -110L84 -115L84 -12L28 -7L-28 -13L-84 -8Z', '#ecdcae', { edge: 5 });
      piece(g, 'M-84 -112L-28 -116L-28 -13L-84 -8Z', '#dfcb96', { lift: 0 });
      piece(g, 'M28 -110L84 -115L84 -12L28 -7Z', '#dfcb96', { lift: 0 });
      piece(g, 'M38 -112Q22 -84 44 -66Q66 -46 48 -10L58 -9Q76 -44 54 -70Q34 -88 50 -113Z', '#2f8f96', { edge: 3 });
      piece(g, 'M-66 -50Q-20 -66 10 -52Q28 -44 46 -56L46 -51Q26 -38 8 -46Q-20 -58 -66 -44Z', '#59b9b0', { edge: 2 });
      for (const [x, y] of [[-52, -92], [-36, -98], [-20, -88], [-6, -96], [8, -86]]) piece(g, poly([x - 9, y + 9], [x, y - 7], [x + 9, y + 9]), '#a5673a', { edge: 2 });
      for (let i = 0; i < 18; i++) piece(g, disc(-74 + rnd() * 96, -40 + rnd() * 24, 4, 3), '#6f9a4c', { edge: 1.5 });
      g.setLineDash([4, 3]);
      g.strokeStyle = '#c22c2c';
      g.lineWidth = 1.8;
      g.stroke(new Path2D('M-66 -56Q-10 -72 36 -68M-66 -62Q-20 -108 34 -84'));
      g.setLineDash([]);
      piece(g, disc(-69, -56, 4), '#c22c2c', { edge: 2 });
      words(g, 'SERPA', 60, -34, "6px 'Alfa Slab One'", '#17405a');
      piece(g, disc(56, -16, 3.6), '#c22c2c', { edge: 2 });
      words(g, 'Itai', 42, -14, "6px 'Alfa Slab One'", '#2b2220', 'right');
      hand(g, -8, 20, -0.35, '#b87748', '#c3322c', 0.8);
    }),
  bottle: () =>
    card(1.2, 1.5, 850, (g) => {
      g.scale(0.88, 0.88);
      piece(g, 'M-9 -132L9 -132L9 -118L-9 -118Z', '#2f7d86', { edge: 4 });
      piece(g, 'M-8 -118L8 -118Q10 -106 23 -98Q28 -94 28 -86L28 -12Q28 -6 20 -6L-20 -6Q-28 -6 -28 -12L-28 -86Q-28 -94 -23 -98Q-10 -106 -8 -118Z', '#d5e6dc', { edge: 5 });
      piece(g, 'M-26 -52L26 -56L26 -12Q26 -8 20 -8L-20 -8Q-26 -8 -26 -12Z', '#6fc0cc', { edge: 3 });
      for (const y of [-80, -46, -26]) piece(g, `M-26 ${y}Q0 ${y + 7} 26 ${y}L26 ${y + 2.6}Q0 ${y + 10} -26 ${y + 2.6}Z`, 'rgba(255,255,255,.8)', { lift: 0 });
      hand(g, 40, 17, -0.9, '#c98a5e', '#66733f', 0.8);
    }),
  notebook: () =>
    card(1.7, 1.3, 850, (g) => {
      g.rotate(0.05);
      bookPage(g, [['Davi, 4', 'half dose'], ['Lucia, 6', 'half dose'], ['Nico, 7', 'half dose'], ['Ana R., 51', 'full'], ['Old Tomé', 'full, twice'], ['the twins', 'half, half'], ['', '']], '#7a3f2a');
      piece(g, 'M22 -20L72 -58L76 -53L27 -14L18 -13Z', '#e0b03e', { edge: 3 });
    }),
  // what Sam sees when he says "a warehouse"
  warehouse: (k) =>
    k.plate((g) => {
      piece(g, rect(-280, -290, 560, 420), '#c9713f', { edge: 0 });
      piece(g, disc(60, -118, 30), '#ffd98a', { edge: 5 });
      piece(g, 'M-280 10L280 10L280 90L-280 90Z', '#a5553a', { edge: 5 });
      piece(g, 'M-150 12L-150 -96L-20 -128L112 -96L112 12Z', '#6f8a86', { edge: 6, fade: [-150, 0, 112, 0, 'rgba(10,10,30,.6)', 'rgba(255,240,200,.3)'] });
      piece(g, rect(-92, -72, 146, 84), '#17201f', { edge: 5 });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5 - r; c++) smallCooler(g, -72 + c * 27 + r * 13, 10 - r * 21, 0.2);
      piece(g, 'M112 46Q180 30 280 44L280 60Q180 46 100 64Z', '#e2975e', { lift: 0 });
      piece(g, 'M-52 90L-8 12L16 12L60 90Z', '#d98a5a', { edge: 4 });
    }, 0.74, -2),
  bridge: (k) =>
    k.plate((g) => {
      piece(g, rect(-280, -290, 560, 420), '#8fc7c4', { edge: 0 });
      piece(g, disc(-92, -106, 26), '#fff0b8', { edge: 4 });
      piece(g, 'M-280 -30Q-120 -62 0 -40Q140 -20 280 -50L280 90L-280 90Z', '#5f9484', { edge: 4 });
      piece(g, 'M-280 26L280 26L280 90L-280 90Z', '#3f7d9a', { edge: 5 });
      for (const y of [40, 54]) piece(g, `M-200 ${y}Q-100 ${y + 8} 0 ${y}Q100 ${y - 8} 200 ${y}L200 ${y + 3}Q100 ${y - 4} 0 ${y + 4}Q-100 ${y + 12} -200 ${y + 3}Z`, '#d5efe2', { lift: 0 });
      for (const x of [-84, 84]) piece(g, rect(x - 8, -116, 16, 156), '#c8402f', { edge: 5 });
      g.strokeStyle = INK;
      g.lineWidth = 4;
      g.stroke(new Path2D('M-190 -20Q-130 -40 -84 -112Q0 -10 84 -112Q130 -40 190 -20'));
      for (let x = -70; x <= 70; x += 14) (g.beginPath(), (g.lineWidth = 2), g.moveTo(x, -8), g.lineTo(x, -112 + (1 - (x / 84) ** 2) * 50), g.stroke());
      piece(g, 'M-200 -8L200 -8L200 6L-200 6Z', '#a4333a', { edge: 5 });
      folk(g, -14, -8, 44, { top: '#dccfae', leg: '#d6c8a6', skin: '#eebd9e', hair: '#d3ab64' });
      folk(g, 8, -8, 25, { skirt: '#e0b03e', top: '#e0b03e', skin: '#eebd9e', hair: '#d3ab64', long: 1 });
    }, 0.8, 0),
  // two men went down to the water
  twowalk: (k) =>
    k.plate((g) => {
      piece(g, rect(-280, -290, 560, 420), '#3a3f63', { edge: 0 });
      piece(g, disc(-60, -120, 20), '#ffe3a0', { edge: 4 });
      piece(g, 'M-280 -34L280 -34L280 90L-280 90Z', '#e07a2c', { edge: 5 });
      for (const y of [-22, -8, 8, 26]) piece(g, `M-170 ${y}Q-80 ${y + 7} 0 ${y}Q80 ${y - 7} 170 ${y}L170 ${y + 3}Q80 ${y - 3} 0 ${y + 4}Q-80 ${y + 11} -170 ${y + 3}Z`, '#ffcf7a', { lift: 0 });
      piece(g, 'M-280 90L-280 40Q-60 10 40 30Q150 46 280 30L280 90Z', '#2a2430', { edge: 6 });
      folk(g, 50, 40, 120, { top: '#26242c', leg: '#17110f', hat: '#26242c', gun: 1, f: 1 });
      for (let i = 0; i < 6; i++) for (const q of [0, 1]) piece(g, disc(-118 + i * 24 + q * 6, 58 - i * 3.4 + q * 10, 4.6, 2.8, -0.2), '#c8a070', { edge: 1.5 });
      piece(g, 'M-128 26L-114 20L-104 28L-120 34Z', '#c9a45a', { edge: 3 });
      piece(g, 'M-124 22Q-116 6 -108 22Z', '#c9a45a', { edge: 3 });
    }, 0.7, -8),
  cashstone: (k) =>
    card(1.9, 1.2, 800, (g) => {
      piece(g, 'M-90 0Q-94 -14 -60 -18L70 -20Q94 -14 88 0Z', '#8a6a42', { edge: 5 });
      for (let i = 0; i < 7; i++) k.note(g, -44 + i * 14, -22 - (i % 3) * 4, -0.4 + i * 0.13, 1.2);
      piece(g, 'M-40 -28Q-46 -66 -8 -74Q40 -78 46 -44Q48 -26 30 -24Q-20 -18 -40 -28Z', '#8d8a86', { edge: 6, fade: [46, -70, -40, -20, 'rgba(255,250,220,.5)', 'rgba(10,5,20,.7)'] });
      for (let i = 0; i < 6; i++) leaf(g, -84 + i * 32, -8, 26, 8, -1.2 + rnd(), GREENS[i % 4], { edge: 3 });
    }),
  feet: () =>
    card(2.5, 1.4, 700, (g) => {
      piece(g, rect(-125, -30, 250, 34), '#a9794c', { edge: 5 });
      for (let x = -120; x < 120; x += 34) piece(g, rect(x, -30, 32, 30), ['#b98a58', '#9a6a40'][Math.abs(x) % 2], { edge: 3 });
      for (const [x, k, c, t] of [[-88, 1, '#a8714c', '#4a4a55'], [-24, 0.78, '#b87748', '#8a5c36'], [40, 1.04, '#7d4c33', '#5a5a50'], [96, 0.94, '#a8714c', '#4a4a55']])
        for (const q of [-13, 12]) {
          piece(g, `M${x + q * k - 9 * k} ${-134}L${x + q * k + 9 * k} -134L${x + q * k + 7 * k} -72L${x + q * k - 8 * k} -72Z`, t, { edge: 4 });
          piece(g, `M${x + q * k - 6 * k} -74L${x + q * k + 6 * k} -74L${x + q * k + 6 * k} -26Q${x + q * k + 20 * k} -22 ${x + q * k + 19 * k} -15L${x + q * k - 9 * k} -15Z`, c, { edge: 4 });
          piece(g, rect(x + q * k - 9 * k, -46, 18 * k, 10, 2), '#9aa5ad', { edge: 4 });
        }
      g.strokeStyle = INK;
      g.lineWidth = 9;
      const l = new Path2D('M-124 -40Q-112 -26 -98 -40M-74 -40Q-52 -16 -34 -40M-14 -40Q10 -16 28 -40M52 -40Q70 -18 84 -40M108 -40L124 -32');
      g.stroke(l);
      g.strokeStyle = '#c3ccd2';
      g.lineWidth = 5;
      g.setLineDash([7, 5]);
      g.stroke(l);
      g.setLineDash([]);
    }),
  // the ledger over the river
  thrown: (k) =>
    k.plate((g) => {
      piece(g, rect(-280, -290, 560, 420), '#d9a86a', { edge: 0 });
      for (let i = 0; i < 6; i++) {
        const y = -24 + i * 17;
        piece(g, `M-290 ${y}${Array.from({ length: 8 }, (_, q) => `Q${-290 + q * 74 + 34} ${y + 12} ${-290 + q * 74 + 56} ${y - 10}Q${-290 + q * 74 + 68} ${y - 18} ${-290 + q * 74 + 74} ${y}`).join('')}L300 90L-290 90Z`, ['#a5673a', '#b8763c', '#c58a4e'][i % 3], { edge: 5 });
      }
      g.save();
      g.translate(4, -76);
      g.rotate(-0.5);
      piece(g, 'M-58 -30Q-28 -44 0 -30Q28 -46 60 -32L60 34Q28 22 0 36Q-28 22 -58 34Z', '#1d1a20', { edge: 6 });
      piece(g, 'M-52 -26Q-26 -38 0 -25L0 30Q-26 18 -52 28Z', '#efe5c6', { edge: 4 });
      piece(g, 'M54 -28Q26 -40 0 -25L0 30Q26 18 54 28Z', '#f5ecd0', { edge: 4 });
      for (let i = 0; i < 5; i++) for (const m of [-1, 1]) piece(g, rect(m < 0 ? -46 : 6, -18 + i * 8, 38, 2), '#5a6a8a', { lift: 0 });
      g.restore();
      for (const [x, y, a] of [[-100, -96, 0.6], [92, -120, -0.4], [112, -52, 0.9]]) (g.save(), g.translate(x, y), g.rotate(a), piece(g, 'M-20 -14Q0 -22 20 -13L19 14Q0 6 -20 14Z', '#f5ecd0', { edge: 4 }), g.restore());
    }, 0.92, 2),
  burning: () =>
    card(2.2, 1.6, 750, (g) => {
      for (const [q, c] of [[1, '#c23b24'], [0.76, '#f28a2e'], [0.5, '#ffd35c']]) piece(g, `M${-84 * q} -8Q${-104 * q} ${-60 * q} ${-60 * q} ${-96 * q}Q${-56 * q} ${-70 * q} ${-38 * q} ${-70 * q}Q${-44 * q} ${-120 * q} ${4 * q} ${-150 * q}Q${4 * q} ${-106 * q} ${34 * q} ${-92 * q}Q${46 * q} ${-104 * q} ${44 * q} ${-126 * q}Q${100 * q} ${-74 * q} ${80 * q} -8Z`, c, { edge: 5 });
      piece(g, 'M-58 -58L-4 -66L-2 -14L-56 -8Z', '#efe5c6', { edge: 5 });
      piece(g, 'M56 -62L-4 -66L-2 -14L58 -12Z', '#f5ecd0', { edge: 5 });
      piece(g, 'M56 -62L30 -64Q22 -50 34 -42Q26 -30 40 -24Q34 -16 44 -12L58 -12Z', '#17110f', { edge: 3 });
      piece(g, 'M-58 -58L-34 -61Q-30 -50 -42 -46Q-36 -38 -48 -34L-57 -30Z', '#17110f', { edge: 3 });
      for (let i = 0; i < 5; i++) piece(g, rect(-34, -48 + i * 7, 26, 1.8), '#5a6a8a', { lift: 0 });
      for (const [a, b] of [[-90, -20], [90, 20]]) piece(g, `M${a} 2L${b} -16L${b + 8} -8L${a} 12Z`, '#5b3a22', { edge: 5 });
    }),
  tooth: () =>
    card(1.3, 1.5, 850, (g) => {
      g.strokeStyle = '#2b1a14';
      g.lineWidth = 4;
      g.stroke(new Path2D('M-46 -138Q-30 -80 -4 -72Q26 -82 44 -138'));
      piece(g, 'M-12 -76L10 -76L9 -64L-11 -64Z', '#c69a45', { edge: 4 });
      piece(g, 'M-14 -66L13 -66Q22 -36 -8 -6Q-2 -34 -14 -66Z', '#f7edcf', { edge: 5, fade: [-14, 0, 20, 0, 'rgba(90,50,20,.5)', 'rgba(255,255,255,.4)'] });
      hand(g, -34, 10, 0.5, '#b87748', '#e8b84a', 0.8);
    }),
  tie: () =>
    card(1.9, 1.4, 800, (g) => {
      piece(g, 'M-92 -40L92 -46L92 -6L-92 0Z', '#8c6a48', { edge: 5 });
      piece(g, 'M-60 -96L-40 -100L-34 -84L-20 -30L-42 -14L-58 -34L-50 -82Z', '#7d2436', { edge: 5, fade: [-60, 0, -20, 0, 'rgba(255,180,180,.3)', 'rgba(20,0,10,.6)'] });
      g.save();
      g.rotate(0.06);
      piece(g, 'M-6 -106L78 -110L82 -34L-4 -30Z', '#f5ecd0', { edge: 5 });
      ['Sorry about', 'the canoe.', '      G.'].forEach((t, i) => words(g, t, 4, -84 + i * 18, 'italic 12px Georgia', '#26305a'));
      g.restore();
    }),
  wine: () =>
    card(1.3, 1.6, 850, (g) => {
      piece(g, 'M-8 -148L8 -148L8 -112Q24 -98 24 -80L24 -8Q24 -4 18 -4L-18 -4Q-24 -4 -24 -8L-24 -80Q-24 -98 -8 -112Z', '#234a34', { edge: 6, fade: [-24, 0, 24, 0, 'rgba(230,255,220,.4)', 'rgba(0,0,0,.6)'] });
      piece(g, 'M-9 -150L9 -150L9 -124L-9 -124Z', '#a4333a', { edge: 4 });
      piece(g, rect(-22, -70, 44, 44, 1), '#f3ead0', { edge: 4 });
      words(g, 'RESERVA', 0, -54, "7px 'Alfa Slab One'", '#a4333a', 'center');
      words(g, '1998', 0, -38, "10px 'Alfa Slab One'", '#2b2220', 'center');
      g.save();
      g.translate(38, -56);
      g.rotate(0.2);
      piece(g, 'M-24 -18L24 -18L24 18L-24 18Z', '#fbf3dc', { edge: 4 });
      words(g, 'With thanks,', 0, -3, 'italic 7.4px Georgia', '#26305a', 'center');
      words(g, 'A. V.', 0, 10, 'italic 9px Georgia', '#26305a', 'center');
      g.restore();
    }),
  chain: () =>
    card(2, 1.3, 800, (g) => {
      for (let i = 0; i < 9; i++) {
        const a = i / 8, x = -80 + a * 160, y = -44 - Math.sin(a * Math.PI) * -26;
        g.save();
        g.translate(x, y);
        g.rotate((a - 0.5) * -0.9 + (i % 2 ? 0.2 : 0));
        g.strokeStyle = INK;
        g.lineWidth = i % 2 ? 7 : 10;
        g.stroke(disc(0, 0, 14, i % 2 ? 2 : 8));
        g.strokeStyle = '#aab4ba';
        g.lineWidth = i % 2 ? 4 : 6;
        g.stroke(disc(0, 0, 14, i % 2 ? 2 : 8));
        g.restore();
      }
      hand(g, -76, 14, 0.25, '#b87748', '#c3322c', 0.9);
      hand(g, 78, 14, -0.25, '#b87748', '#c3322c', 0.9);
    }),
  photos: () =>
    card(2.1, 1.4, 750, (g) => {
      const shot = (x, y, a, f) => (g.save(), g.translate(x, y), g.rotate(a), piece(g, rect(-44, -38, 88, 76, 1), '#fbf3dc', { edge: 5 }), g.save(), g.clip(rect(-38, -32, 76, 54)), f(), g.restore(), words(g, '12 · 03', 36, 33, "8px 'Alfa Slab One'", '#c22c2c', 'right'), g.restore());
      shot(-46, -76, -0.18, () => {
        piece(g, rect(-40, -34, 80, 60), '#8fc7c4', { edge: 0 });
        piece(g, 'M-40 -6L40 -12L40 26L-40 26Z', '#3f7d62', { edge: 3 });
        piece(g, 'M-40 6Q0 -6 40 10L40 18Q0 4 -40 16Z', '#f07f22', { edge: 3 });
      });
      shot(46, -72, 0.14, () => {
        piece(g, rect(-40, -34, 80, 60), '#c58a4e', { edge: 0 });
        for (const y of [-14, 0, 14]) piece(g, `M-40 ${y}Q0 ${y - 9} 40 ${y}L40 ${y + 6}Q0 ${y - 3} -40 ${y + 6}Z`, '#a5673a', { edge: 2 });
        for (const x of [-20, 0, 20]) folk(g, x, 18, 36, { top: '#26242c', arms: 'up' });
      });
      shot(0, -44, -0.03, () => {
        piece(g, rect(-40, -34, 80, 60), '#4f9a8c', { edge: 0 });
        piece(g, disc(0, 26, 40, 34), '#f07f22', { edge: 4 });
        piece(g, disc(34, 22, 13, 17, -0.5), '#7d4c33', { edge: 4 });
      });
    }),
  letteremily: () =>
    card(1.5, 1.4, 850, (g) => {
      g.rotate(-0.04);
      piece(g, 'M-52 -122L52 -120L54 -8L-54 -10Z', '#f7efd8', { edge: 5 });
      ['Dear Emily,', 'I flew your father', 'for a while. He was', 'very good with', 'numbers. I think', 'you should know', 'about the bridge.'].forEach((t, i) => words(g, t, -44, -104 + i * 13, 'italic 9.6px Georgia', '#26305a'));
      hand(g, 46, 14, -0.6, '#c98a5e', '#66733f', 0.8);
      piece(g, 'M14 -24L54 -62L58 -58L20 -18L12 -17Z', '#c8402f', { edge: 3 });
    }),
  paperfront: () =>
    card(1.6, 1.5, 850, (g) => {
      g.scale(0.84, 0.84);
      g.rotate(0.03);
      piece(g, 'M-60 -132L60 -134L62 -6L-60 -4Z', '#f1e6c8', { edge: 5 });
      words(g, 'EL CORREO', 0, -114, "15px 'Alfa Slab One'", '#17110f', 'center');
      piece(g, rect(-54, -109, 108, 1.8), INK, { edge: 0 });
      words(g, 'THE BOOK', 0, -91, "18px 'Alfa Slab One'", '#c22c2c', 'center');
      words(g, 'OF THE SERPA', 0, -78, "11px 'Alfa Slab One'", '#c22c2c', 'center');
      piece(g, rect(-54, -72, 58, 58), '#c9a25c', { edge: 4 });
      g.save();
      g.clip(rect(-54, -72, 58, 58));
      folk(g, -26, 34, 104, { top: '#4f8a5c', hair: '#e6e2d8', skin: '#c08a62', chain: 0 });
      piece(g, 'M-34 -46Q-26 -51 -17 -46Q-25 -42 -34 -46Z', '#e6e2d8', { edge: 1.5 });
      g.restore();
      for (let i = 0; i < 9; i++) piece(g, rect(10, -70 + i * 6.4, 44 - ((i * 7) % 3) * 6, 2.6), '#6a5f58', { edge: 0 });
      hand(g, -56, 12, 0.4, '#b87748', '#c3322c', 0.8);
    }),
};
