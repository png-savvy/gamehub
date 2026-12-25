// The sets beyond the airstrip: creek, ridge, road, night forest, landing, river, underwater, village, tower.
// Same rules as sets.js. Water is rows of cut paper waves, one behind the other, that slide past each other.
import { T, card, piece, poly, rect, disc, halo, INK, Steam, Snow, rnd, reseed } from './paper.js';
import { put, key, lamp, fill, sky, ridge, scroll, leaf, fern, vine, Rain, shafts, swap, bark, gull, palm, coolerCard, trunks, haze, GREENS, RED, CREAM } from './sets.js';

const slide = (m, v, dt) => scroll(m, (v * dt) / (m.geometry.parameters.width / (m.paper.map.repeat.x || 1)));
const flat = (m, z) => ((m.rotation.x = -Math.PI / 2), (m.position.z = z), m);
// One row of waves. n crests across the tile, h metres deep under the crest line.
function swell(w, h, ppm, c, o = {}) {
  return card(w, h, ppm, (g) => {
    const W = w * 100, y0 = -h * 100 + (o.amp || 12) * 1.7, n = o.n || 8, st = W / n, cuts = [];
    let d = `M${-W / 2 - 4} 30L${-W / 2 - 4} ${y0}L${-W / 2} ${y0}`;
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + i * st, a = (o.amp || 12) * (0.6 + rnd() * 0.8);
      d += `Q${x + st * 0.42} ${y0 + a * 0.9} ${x + st * 0.74} ${y0 - a * 0.55}Q${x + st * 0.9} ${y0 - a * 1.25} ${x + st} ${y0}`;
      cuts.push([x, a]);
    }
    piece(g, d + `L${W / 2 + 4} ${y0}L${W / 2 + 4} 30Z`, c, { edge: o.edge ?? 4, fade: [0, y0, 0, y0 + 90, 'rgba(255,250,215,.2)', 'rgba(20,10,20,.35)'] });
    for (const [x, a] of cuts) {
      if (o.foam) piece(g, `M${x + st * 0.46} ${y0 + a * 0.1}Q${x + st * 0.72} ${y0 - a * 1.0} ${x + st * 0.93} ${y0 - a * 0.75}Q${x + st * 0.86} ${y0 - a * 0.1} ${x + st * 0.7} ${y0 + a * 0.35}Q${x + st * 0.6} ${y0 + a * 0.6} ${x + st * 0.46} ${y0 + a * 0.1}Z`, '#fbf3dc', { edge: 2 });
      for (let k = 0; k < (o.cuts ?? 3); k++) {
        const u = x + st * (0.05 + k * 0.16), v = y0 + 18 + k * 13 + rnd() * 8, l = st * (0.4 + rnd() * 0.3);
        piece(g, `M${u} ${v}Q${u + l / 2} ${v + 7} ${u + l} ${v}Q${u + l / 2} ${v + 11} ${u} ${v}Z`, o.light || 'rgba(255,244,205,.75)', { lift: 0 });
      }
    }
  }, { repeat: 2, cast: false });
}
// Somebody who is only in the background: a flat card figure, feet at x, y.
function folk(g, x, y, h, o = {}) {
  const k = h / 170, f = o.f || 1;
  g.save();
  g.translate(x, y);
  g.scale(k * f, k);
  const e = { edge: 3.4 / k ** 0.4 }, skin = o.skin || '#a8714c', top = o.top || '#c7a066', leg = o.leg || '#4a4a55';
  const st = o.run ? 20 : 5;
  piece(g, `M-10 -84L${-st - 9} 0L${-st + 5} 0L4 -78Z`, leg, e);
  piece(g, `M-4 -84L${st - 2} 0L${st + 12} 0L14 -84Z`, leg, e);
  if (o.skirt) piece(g, 'M-14 -92L16 -92L24 -26L-22 -26Z', o.skirt, e);
  piece(g, 'M-17 -138Q0 -150 18 -138L17 -78L-16 -78Z', top, { ...e, fade: [-17, 0, 18, 0, 'rgba(30,5,20,.5)', 'rgba(255,240,200,.2)'] });
  if (o.arms === 'up') for (const s of [-1, 1]) piece(g, `M${s * 14} -138L${s * 34} -186L${s * 42} -182L${s * 20} -124Z`, skin, e);
  else if (o.gun) (piece(g, 'M-12 -134L26 -116L24 -106L-16 -118Z', top, e), piece(g, 'M-8 -106L64 -124L66 -119L-6 -98Z', '#2a2430', e));
  else if (o.torch) (piece(g, 'M-8 -134L34 -114L32 -105L-12 -120Z', top, e), piece(g, rect(30, -115, 17, 8, 1), '#d9a22f', e));
  else if (o.chain) piece(g, 'M-15 -134L-18 -96L10 -92L20 -98L16 -132L10 -132L10 -102L-8 -102L-6 -132Z', skin, e);
  else for (const s of [-1, 1]) piece(g, `M${s * 14} -136L${s * 23} -84L${s * 15} -82L${s * 9} -128Z`, o.sleeve || skin, e);
  piece(g, 'M-5 -152L6 -152L6 -138L-5 -138Z', skin, e);
  piece(g, 'M-12 -164Q-12 -180 1 -180Q14 -180 14 -164Q14 -148 3 -147Q-11 -148 -12 -164Z', skin, { ...e, fade: [-12, 0, 14, 0, 'rgba(30,5,20,.6)', 'rgba(255,230,190,.2)'] });
  if (o.hat) (piece(g, 'M-24 -172L27 -174L24 -168L-22 -166Z', o.hat, e), piece(g, 'M-12 -172Q-10 -188 2 -188Q14 -188 15 -173Z', o.hat, e));
  else piece(g, `M-14 -${o.long ? 138 : 162}Q-17 -184 2 -185Q18 -184 15 -168Q4 -176 -6 -168L-7 -${o.long ? 138 : 160}Z`, o.hair || '#1d1620', e);
  g.fillStyle = INK;
  for (const q of [3, 9]) g.fill(disc(q, -165, 1.4, 1.8));
  if (o.chain) piece(g, 'M-20 -2Q0 8 24 -2L24 3Q0 13 -20 3Z', '#8e99a4', { edge: 3 });
  g.restore();
}
const canoe = (len, c, o = {}) =>
  card(len + 0.3, 1.1, 230, (g) => {
    const L = len * 50;
    piece(g, `M${-L} -86Q${-L * 0.86} -26 ${-L * 0.62} 0L${L * 0.62} 0Q${L * 0.87} -28 ${L} -94Q${L * 0.6} -60 0 -58Q${-L * 0.6} -58 ${-L} -86Z`, c, { edge: 6, fade: [0, -90, 0, 0, 'rgba(255,235,190,.3)', 'rgba(30,5,15,.5)'] });
    piece(g, `M${-L * 0.95} -74Q${-L * 0.6} -46 0 -46Q${L * 0.6} -48 ${L * 0.95} -80L${L * 0.92} -68Q${L * 0.6} -37 0 -36Q${-L * 0.6} -36 ${-L * 0.92} -62Z`, o.band || '#e0b03e', { edge: 3 });
    if (o.motor) (piece(g, `M${-L * 1.02} -104L${-L * 0.9} -106L${-L * 0.86} -66L${-L * 1.0} -62Z`, '#2c2a30', { edge: 4 }), piece(g, rect(-L * 0.98, -64, 8, 60), '#2c2a30', { edge: 3 }));
    if (o.name) ((g.fillStyle = CREAM), (g.font = "22px 'Alfa Slab One'"), (g.textAlign = 'center'), g.fillText(o.name, L * 0.4, -20));
  });
const inside = (len, c) => card(len, 0.7, 120, (g) => piece(g, `M${-len * 48} -66Q0 -44 ${len * 48} -68L${len * 40} -20L${-len * 40} -20Z`, c, { edge: 5 }), { cast: false });
const flame = (h, ppm = 200) =>
  card(h * 0.9, h * 1.1, ppm, (g) => {
    const k = h;
    for (const [q, c] of [[1, '#e0532f'], [0.74, '#f28a2e'], [0.46, '#ffd35c'], [0.24, '#fff3c0']])
      piece(g, `M${-34 * q * k} 0Q${-46 * q * k} ${-34 * q * k} ${-20 * q * k} ${-58 * q * k}Q${-18 * q * k} ${-40 * q * k} ${-8 * q * k} ${-40 * q * k}Q${-14 * q * k} ${-74 * q * k} ${8 * q * k} ${-100 * q * k}Q${8 * q * k} ${-68 * q * k} ${20 * q * k} ${-56 * q * k}Q${26 * q * k} ${-62 * q * k} ${25 * q * k} ${-74 * q * k}Q${48 * q * k} ${-36 * q * k} ${32 * q * k} 0Z`, c, { edge: q === 1 ? 5 : 2 });
  }, { glow: 1.1, cast: false });
const flicker = (f, t, i = 0) => {
  const q = Math.floor(t * 11 + i * 3);
  f.scale.set((q % 2 ? 1 : -1) * (0.92 + ((q * 7) % 5) * 0.035), 0.9 + ((q * 13) % 7) * 0.045, 1);
};
const dirt = (c, spots, o = {}) =>
  card(24, 12, 70, (g) => {
    piece(g, rect(-1200, -1200, 2400, 1200), c, { lift: 0 });
    for (let i = 0; i < (o.n || 260); i++) {
      const x = (rnd() - 0.5) * 2400, y = -rnd() * 1200;
      if (o.leaves) leaf(g, x, y, 18 + rnd() * 26, 5 + rnd() * 6, rnd() * 6.3, spots[i % spots.length], { lift: 0.6 });
      else piece(g, `M${x} ${y}Q${x + 40} ${y - 7} ${x + 70 + rnd() * 80} ${y}Q${x + 40} ${y + 6} ${x} ${y}Z`, spots[i % spots.length], { lift: 0 });
    }
  }, { cast: false });
const frame = (c, w = 9, n = 15) =>
  put(card(w, 5, 90, (g) => {
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) leaf(g, s * (w * 30 + rnd() * w * 17), -rnd() * 480, 80 + rnd() * 70, 24 + rnd() * 14, (s > 0 ? Math.PI : 0) + (rnd() - 0.5) * 1.5, c[i % c.length], { lift: 3 });
  }, { cast: false }), 0, -0.5, 2.0);
const DARK = ['#123f36', '#1a5141', '#0e342f'];

// ---------- the creek, the fishing camp, and the orange stream ----------
function creek() {
  reseed(203);
  const root = new T.Group();
  root.add(put(haze(['#f3eea6', '#c3d98c', '#7dba86', '#3d8a74']), 0, -6, -22));
  root.add(put(trunks(28, 13, 44, 10, '#5f9f83', { r: 26, ferns: 14, greens: ['#5f9f83', '#73ae84'] }), 0, -0.2, -15));
  root.add(put(trunks(20, 11, 60, 6, '#35755f', { r: 30, ferns: 16, greens: ['#35755f', '#468a63'] }), 0.6, -0.1, -8));
  root.add(put(card(16, 1.6, 90, (g) => {
    piece(g, 'M-800 20L-800 -70Q-400 -110 0 -84Q420 -58 800 -96L800 20Z', '#6b5a3a', { edge: 5 });
    for (let i = 0; i < 22; i++) fern(g, -760 + i * 72, -70, 50 + rnd() * 40, 6, GREENS);
  }, { cast: false }), 0, -0.35, -4.6));
  const water = (c, light) => [
    [put(swell(12, 1, 80, c, { n: 11, amp: 6, light }), 0, -0.62, -3.6), 0.25, 1],
    [put(swell(10, 1, 90, c, { n: 8, amp: 8, light }), 0, -0.66, -2.2), -0.35, 1],
    [put(swell(9, 1, 100, c, { n: 7, amp: 9, light }), 0, -0.68, -0.8), 0.45, 1],
    [put(swell(8, 1, 110, c, { n: 6, amp: 10, light }), 0, -0.66, 0.5), -0.55, 0],
    [put(swell(7, 1.2, 120, c, { n: 5, amp: 12, light }), 0, -1.0, 1.5), 0.7, 1],
  ];
  const clear = water('#3f9a92', 'rgba(235,255,225,.8)'), foul = water('#ee7d22', 'rgba(255,232,150,.85)');
  root.add(...[...clear, ...foul].map((w) => w[0]));
  reseed(7);
  const shore = put(card(12, 1.3, 110, (g) => {
    piece(g, 'M-600 20L-600 -74Q-300 -92 0 -80Q320 -66 600 -84L600 20Z', '#8a6a42', { edge: 5, fade: [0, -90, 0, 0, 'rgba(255,240,190,.2)', 'rgba(20,5,10,.4)'] });
    for (let i = 0; i < 30; i++) piece(g, disc(-580 + rnd() * 1160, -14 - rnd() * 46, 8 + rnd() * 16, 5 + rnd() * 6), ['#a9a08c', '#6f7f63', '#c2b594'][i % 3], { edge: 3 });
  }, { cast: false }), 0, -0.75, 0.75),
    ground = flat(dirt('#8a6a42', ['#a4824f', '#6f7f43', '#745435', '#4f7a44'], { leaves: 1, n: 340 }), 0.7);
  root.add(shore, ground);
  const croc = put(card(3, 0.9, 200, (g) => {
    piece(g, 'M-130 -8Q-60 -34 10 -30L30 -46Q44 -50 52 -38L64 -40Q76 -44 82 -32L138 -20Q146 -12 138 -4L-130 0Z', '#5d8a4a', { edge: 5, fade: [0, -46, 0, 0, 'rgba(255,255,200,.3)', 'rgba(10,20,10,.6)'] });
    for (let i = 0; i < 9; i++) piece(g, poly([-112 + i * 13, -15 - i], [-106 + i * 13, -27 - i], [-99 + i * 13, -16 - i]), '#4a7340', { edge: 3 });
    for (const x of [42, 74]) (piece(g, disc(x, -40, 6), '#f2c840', { edge: 3 }), piece(g, rect(x - 1, -45, 2.4, 10), INK, { edge: 0 }));
  }), -2.4, -0.02, 0.2),
    jaws = put(card(1.7, 1.3, 260, (g) => {
      piece(g, 'M-70 0Q-50 -50 -10 -62L62 -112Q78 -112 72 -98L10 -40Z', '#5d8a4a', { edge: 6 });
      piece(g, 'M-70 0L-10 -36L74 -40Q82 -30 70 -22L-10 0Z', '#7fa45c', { edge: 6 });
      piece(g, 'M-10 -44L64 -104L6 -34L66 -38L-8 -28Z', '#c23b3a', { edge: 3 });
      for (let i = 0; i < 6; i++) (piece(g, poly([4 + i * 10, -56 - i * 8], [11 + i * 10, -61 - i * 8], [12 + i * 10, -48 - i * 7]), '#fbf3dc', { edge: 2 }), piece(g, poly([8 + i * 10, -36], [17 + i * 10, -37], [13 + i * 10, -48]), '#fbf3dc', { edge: 2 }));
      piece(g, disc(-14, -62, 9), '#f2c840', { edge: 4 });
      piece(g, rect(-16, -70, 3.4, 15), INK, { edge: 0 });
    }), -1.35, -0.12, 0.3),
    splash = put(card(2.2, 1.5, 180, (g) => {
      for (let i = 0; i < 11; i++) {
        const a = -Math.PI * (0.08 + 0.084 * i), l = 60 + rnd() * 70;
        piece(g, `M${-8 + i * 2} 0Q${Math.cos(a) * l * 0.5 - 9} ${Math.sin(a) * l * 0.7} ${Math.cos(a) * l} ${Math.sin(a) * l}Q${Math.cos(a) * l * 0.5 + 9} ${Math.sin(a) * l * 0.5} ${8 + i * 2} 0Z`, i % 2 ? '#fbf3dc' : '#bfe4d4', { edge: 3 });
      }
    }), -1.0, -0.05, 0.42);
  root.add(croc, jaws, splash);
  // the fisherman's camp: a roof of palm leaves, a pot, a net, a boat
  const camp = new T.Group();
  camp.add(put(card(3.6, 2.8, 150, (g) => {
    for (const x of [-120, 118]) piece(g, rect(x - 5, -190, 10, 192), '#7a5a42', { edge: 5 });
    piece(g, 'M-176 -176L-120 -252L124 -256L172 -180Z', '#b0863f', { edge: 6 });
    for (let i = 0; i < 46; i++) leaf(g, -160 + (i % 23) * 14.4, i < 23 ? -246 : -212, 52, 9, 1.35 + rnd() * 0.45, ['#c9a45a', '#b0863f', '#dfbf74'][i % 3], { edge: 3 });
    g.strokeStyle = 'rgba(250,240,205,.85)';
    g.lineWidth = 1.8;
    for (let i = 0; i < 13; i++) (g.beginPath(), g.moveTo(-108 + i * 7, -178), g.quadraticCurveTo(-90 + i * 4, -110, -112 + i * 9, -62), g.moveTo(-112, -170 + i * 9), g.quadraticCurveTo(-70, -150 + i * 9, -20, -174 + i * 9), g.stroke());
  }), 1.7, 0, -1.6), put(card(1.2, 1, 240, (g) => {
    for (const a of [-20, 0, 20]) piece(g, `M${a - 5} 0L${a * 0.3 - 3} -14L${a * 0.3 + 4} -14L${a + 6} 0Z`, '#5b3a22', { edge: 3 });
    piece(g, 'M-20 -40L22 -40L18 -14L-16 -14Z', '#3a3b45', { edge: 5, fade: [-20, 0, 22, 0, 'rgba(255,255,255,.4)', 'rgba(0,0,0,.5)'] });
    piece(g, 'M20 -36L36 -44L38 -39L20 -29Z', '#3a3b45', { edge: 4 });
  }), 0.25, 0, 0.4));
  const steam = new Steam(8, [0.27, 0.45, 0.4, 0.1, 0.05, 0.05], { size: 0.3, rise: 0.3, life: 2, alpha: 0.5, color: '#fff3da' });
  camp.add(steam);
  const boat = put(canoe(3.2, '#a4683d', { band: '#2f7d86' }), -1.0, -0.1, 1.0);
  boat.rotation.z = -0.03;
  root.add(camp, boat);
  root.add(frame(DARK), put(shafts(11, 7, [[-320, 70, -120, 0.34], [-90, 44, -120, 0.26], [130, 90, -150, 0.32], [380, 50, -120, 0.24]]), 0.4, -0.2, -2.0));
  fill(root, '#e8f2c4', '#3e5a3c', 1.0);
  key(root, '#fff0b0', 14, [3.4, 7, 6.4], [0, 0.6, -0.8], { angle: 0.7 });
  return {
    root,
    wide: [0.1, 1.12, 5.9],
    fog: () => ['#a5cb8c', 8, 36],
    tick(dt, t, env) {
      for (const [list, on] of [[clear, !env.orange], [foul, !!env.orange]])
        for (const [m, v, always] of list) {
          swap(m, on && (always || !!env.wade));
          if (m.visible) (slide(m, v, dt), (m.position.y += Math.sin(t * 1.4 + v * 9) * 0.0006));
        }
      swap(shore, !env.wade), swap(ground, !env.wade), swap(camp, !!env.camp), swap(boat, !!env.canoe);
      put(boat, env.canoe === 2 ? 0.75 : -1.9, env.canoe === 2 ? -0.1 : -0.42, env.canoe === 2 ? 0.42 : -1.2);
      swap(croc, !!env.croc), swap(jaws, !!env.bite), swap(splash, !!env.bite);
      croc.position.x = -2.5 + Math.min(1.2, t % 60 * 0) + Math.sin(t * 0.5) * 0.12;
      if (env.bite) (splash.scale.setScalar(0.85 + Math.abs(Math.sin(t * 7)) * 0.3), (jaws.rotation.z = Math.sin(t * 9) * 0.07));
      if (env.camp) steam.tick(dt);
    },
  };
}

// ---------- the ridge ----------
function jaguarCard() {
  return card(2.6, 1.6, 230, (g) => {
    const c = '#e0a03c', e = { edge: 6 };
    piece(g, 'M-96 -84Q-128 -100 -124 -132Q-120 -146 -110 -138Q-112 -112 -84 -100Z', c, e);
    for (const [x, w] of [[-78, 0], [-56, 8], [30, 0], [54, 8]]) piece(g, `M${x - 15} -66Q${x - 12} -34 ${x - 7} -20L${x - 8} -7Q${x - 6} 0 ${x + 17} 0Q${x + 18} -9 ${x + 6} -10L${x + 7} -24Q${x + 15} -40 ${x + 15} -66Z`, w ? '#b87a2c' : c, e);
    piece(g, 'M-98 -98Q-60 -116 0 -106Q50 -112 74 -96L70 -50Q0 -36 -90 -50Q-106 -72 -98 -98Z', c, { ...e, fade: [0, -116, 0, -40, 'rgba(255,250,200,.4)', 'rgba(50,10,0,.6)'] });
    piece(g, 'M52 -104Q50 -134 80 -136Q108 -134 108 -108Q106 -84 82 -80Q56 -82 52 -104Z', c, e);
    for (const x of [58, 98]) piece(g, disc(x, -134, 8), c, { edge: 4 });
    piece(g, 'M70 -96Q82 -106 96 -96Q94 -82 83 -82Q72 -84 70 -96Z', '#fbf3dc', { edge: 3 });
    piece(g, 'M78 -98L90 -98L84 -91Z', INK, { edge: 0 });
    for (const x of [68, 92]) (piece(g, disc(x, -113, 5.4, 4), '#cfe45a', { edge: 3 }), piece(g, disc(x, -113, 1.6, 3), INK, { edge: 0 }));
    for (let i = 0; i < 46; i++) {
      const x = -92 + rnd() * 150, y = -100 + rnd() * 44;
      piece(g, disc(x, y, 5, 3.6, rnd()), '#8a4f1c', { edge: 3 });
    }
    for (const [x, y] of [[-74, -44], [-76, -30], [34, -46], [36, -32], [58, -44], [66, -126], [82, -130], [96, -126]]) piece(g, disc(x, y, 3, 2.4), INK, { edge: 0 });
  });
}
function high() {
  reseed(311);
  const root = new T.Group();
  root.add(put(sky(60, 26, '#3f9db4', '#a9d8bc', '#ffe3a0', [700, 1080, 120]), 0, -7, -26));
  root.add(put(ridge(40, 9, 40, '#7fb0a4', { base: 0.4, repeat: 1 }), 0, -3.4, -23));
  root.add(put(ridge(34, 7, 46, '#4d927c', { base: 0.4, trees: 50, tall: 130, tree: '#4d927c', repeat: 1 }), 0, -3.6, -18));
  // the mine: a hill with its top gone
  root.add(put(card(9, 4, 90, (g) => {
    piece(g, 'M-420 0Q-330 -150 -230 -210L210 -230Q330 -160 430 0Z', '#c58a4e', { edge: 6 });
    for (let i = 0; i < 5; i++) piece(g, `M${-330 + i * 34} ${-40 - i * 34}Q0 ${-66 - i * 34} ${330 - i * 34} ${-46 - i * 34}L${320 - i * 34} ${-30 - i * 34}Q0 ${-48 - i * 34} ${-316 + i * 34} ${-26 - i * 34}Z`, i % 2 ? '#a5673a' : '#e0a766', { edge: 3 });
    piece(g, 'M-60 -60Q10 -100 90 -60Q20 -30 -60 -60Z', '#f07f22', { edge: 4 });
    for (const x of [-150, 120]) (piece(g, `M${x} -200L${x + 70} -262L${x + 76} -256L${x + 12} -190Z`, '#5a4238', { edge: 4 }), piece(g, rect(x + 26, -222, 5, 50), '#5a4238', { edge: 3 }));
  }, { cast: false }), 4.4, -1.5, -14));
  const smoke = new Steam(16, [-4.6, -0.2, -13, 0.3, 0.2, 0.2], { size: 1.3, rise: 0.7, drift: 0.25, life: 5, alpha: 0.5, color: '#4c4038' });
  root.add(smoke);
  root.add(put(ridge(24, 4.4, 60, '#2c6a52', { base: 0.4, trees: 46, tall: 150, tree: '#2f7054', repeat: 1 }), 0, -3.5, -10));
  const trucks = put(card(3.6, 1, 120, (g) => {
    for (let i = 0; i < 3; i++) {
      const x = -130 + i * 112;
      piece(g, `M${x - 40} -10L${x - 40} -40L${x + 6} -40L${x + 12} -58L${x + 34} -58L${x + 46} -34L${x + 46} -10Z`, '#2b2a33', { edge: 5 });
      for (const q of [-24, 26]) piece(g, disc(x + q, -10, 11), '#17110f', { edge: 3 });
    }
  }), 3, -0.72, -7.4);
  root.add(trucks);
  // the path, and a cliff edge
  root.add(put(card(14, 2.4, 100, (g) => {
    piece(g, 'M-700 20L-700 -210Q-500 -236 -330 -214Q-160 -196 0 -214Q260 -236 460 -206L560 -120L620 20Z', '#b9774a', { edge: 6, fade: [0, -230, 0, 0, 'rgba(255,240,190,.2)', 'rgba(40,5,20,.6)'] });
    for (let i = 0; i < 26; i++) {
      const x = -660 + rnd() * 1120, y = -170 + rnd() * 120;
      piece(g, `M${x} ${y}L${x + 30 + rnd() * 40} ${y - 14}L${x + 50 + rnd() * 50} ${y + 10}L${x + 16} ${y + 26}Z`, ['#d59a62', '#96583a', '#c98a55'][i % 3], { edge: 3 });
    }
  }, { cast: false }), 0, -2.1, 0.66));
  const path = flat(dirt('#c4865a', ['#d9a36c', '#a5653f', '#7f8f4c'], { n: 160 }), 0.62);
  path.scale.y = 0.2; // a narrow path: the valley starts right behind it
  root.add(path);
  for (const [x, z, r] of [[-2.9, -0.8, 80], [2.7, -1.0, 70], [-2.5, 0.9, 60]]) root.add(put(card(2.4, 1.4, 150, (g) => fern(g, 0, 0, r, 8, ['#6f9a4c', '#8fb257', '#4f7a44'], { spread: 2.6 })), x, 0, z));
  const cat = put(jaguarCard(), -1.75, 0, -0.35);
  const fire = put(halo(1.3, '#ff5a3a', 0.8), -0.6, 1.12, 0.3), trail = new Steam(18, [-0.6, 1.1, 0.2, 0.5, 0.2, 0.2], { size: 0.6, rise: 0.3, life: 1.6, alpha: 0.6, color: '#ffb08a' });
  root.add(cat, fire, trail);
  const h = fill(root, '#f4f0cc', '#8a5f45', 1.1);
  key(root, '#ffe3a6', 16, [5, 8, 7], [0, 0.6, -0.8], { angle: 0.75, far: 40 });
  const red = lamp(root, '#ff5030', 0, -0.9, 1.2, 1.2, 9);
  return {
    root,
    wide: [0.1, 1.25, 6.4],
    fog: () => ['#cfe0b4', 12, 62],
    tick(dt, t, env) {
      smoke.tick(dt);
      swap(trucks, !!env.trucks);
      trucks.position.x = 3.3 - ((t * 0.12) % 3);
      swap(cat, !!env.jag), swap(fire, !!env.flare), swap(trail, !!env.flare);
      cat.rotation.z = Math.sin(t * 1.3) * 0.012;
      cat.position.x += ((env.flare ? -3.4 : -1.75) - cat.position.x) * Math.min(1, dt * 1.2);
      if (env.flare) (trail.tick(dt), fire.scale.setScalar(1.1 + Math.random() * 0.4));
      red.intensity = env.flare ? 4 + Math.random() * 3 : 0;
    },
  };
}

// ---------- Vargas's logging road ----------
const pickup = (ppm = 200) =>
  card(4.2, 2.3, ppm, (g) => {
    const e = { edge: 5 };
    piece(g, 'M-190 -46L-190 -112L-40 -114L-20 -176Q-14 -186 0 -186L74 -186Q88 -184 96 -172L120 -116L176 -106Q190 -102 192 -84L194 -44Z', '#2b2a33', { ...e, fade: [0, -186, 0, -44, 'rgba(230,240,255,.42)', 'rgba(0,0,0,.4)'] });
    piece(g, 'M-6 -168L42 -170L42 -118L-24 -118Z', '#8fa6a4', { edge: 3 });
    piece(g, 'M50 -170L76 -170L102 -118L50 -118Z', '#8fa6a4', { edge: 3 });
    piece(g, rect(180, -92, 14, 18, 3), '#ffe08a', { edge: 3 });
    for (const x of [-124, 126]) (piece(g, disc(x, -36, 37), '#1d1a1e', e), piece(g, disc(x, -36, 16), '#9b9a92', { edge: 3 }));
  });
function road() {
  reseed(401);
  const root = new T.Group();
  root.add(put(haze(['#5fb0b0', '#d9e0a4', '#f2cf86', '#c99a5a']), 0, -6, -22));
  root.add(put(trunks(28, 12, 44, 13, '#6fa07c', { r: 22, ferns: 10, greens: ['#6fa07c', '#86b07c'] }), 0, -0.3, -15));
  root.add(put(trunks(20, 10, 60, 8, '#3a755a', { r: 24, ferns: 14, greens: ['#3a755a', '#4f8f5c'] }), 0.4, -0.2, -8));
  // what they have cut down
  root.add(put(card(14, 2, 90, (g) => {
    piece(g, 'M-700 10L-700 -40Q0 -76 700 -36L700 10Z', '#a5653f', { edge: 4 });
    for (const [x, r, h] of [[-560, 34, 60], [-380, 26, 44], [310, 30, 50], [470, 40, 66], [600, 24, 40]]) (piece(g, `M${x - r} -36L${x - r * 0.9} ${-36 - h}L${x + r * 0.9} ${-40 - h}L${x + r * 1.1} -36Z`, '#7a5a42', { edge: 5 }), piece(g, disc(x, -38 - h, r * 0.9, r * 0.32), '#d9b07a', { edge: 4 }));
    for (let i = 0; i < 3; i++) (piece(g, rect(60 + i * 8, -78 - i * 24, 190 - i * 30, 25, 12), '#8c6a48', { edge: 5 }), piece(g, disc(250 - i * 22, -66 - i * 24, 9, 12), '#d9b07a', { edge: 4 }));
  }, { cast: false }), 0, 0, -4.2));
  root.add(flat(dirt('#cf7a48', ['#e2975e', '#a5553a', '#b8653f'], { n: 240 }), 4.8));
  const hulk = put(card(4.4, 2.4, 170, (g) => {
    const e = { edge: 6 };
    piece(g, 'M-190 -30L-186 -108L-46 -112L-24 -172L78 -178L112 -112L178 -100L186 -36Z', '#6e4a3a', { ...e, fade: [0, -178, 0, -30, 'rgba(255,200,150,.3)', 'rgba(0,0,0,.8)'] });
    piece(g, 'M-10 -160L36 -162L38 -116L-28 -114Z', '#17110f', { edge: 4 });
    piece(g, 'M46 -162L70 -164L98 -114L46 -116Z', '#17110f', { edge: 4 });
    for (const x of [-124, 126]) piece(g, disc(x, -26, 27), '#17110f', e);
    for (let i = 0; i < 16; i++) piece(g, `M${-170 + rnd() * 330} ${-100 + rnd() * 60}l14 -5l8 9l-12 6Z`, ['#c8602f', '#2a211d'][i % 2], { lift: 0 });
    for (const x of [-170, -90, 60, 150]) fern(g, x, 0, 46 + rnd() * 30, 7, GREENS);
    for (let i = 0; i < 12; i++) leaf(g, -40 + rnd() * 130, -178 + rnd() * 30, 26 + rnd() * 24, 9, rnd() * 6.3, GREENS[i % 4], { edge: 3 });
  }), -1.0, 0, -1.7);
  const truck = put(pickup(), -6, 0, -1.7), ferns = put(card(8, 2, 150, (g) => {
    for (let i = 0; i < 14; i++) fern(g, -370 + i * 57 + rnd() * 20, 0, 78 + rnd() * 34, 8, i % 2 ? ['#2f7a4a', '#4f9a4c'] : ['#1f5f48', '#3a8a4c'], { spread: 2.7 });
  }), 0, -0.1, 0.55), dust = new Steam(18, [-2, 0.2, -1.6, 1.5, 0.2, 0.2], { size: 1, rise: 0.25, life: 2.6, alpha: 0.16, color: '#f0b98a' });
  root.add(hulk, truck, ferns, dust, frame(DARK, 9, 8));
  fill(root, '#f6ecc4', '#8a5a3c', 1.05);
  key(root, '#ffe0a0', 15, [4, 7, 7], [0, 0.6, -0.8], { angle: 0.72 });
  let drive = 0;
  return {
    root,
    wide: [0.1, 1.2, 6.0],
    fog: () => ['#dcc894', 9, 42],
    tick(dt, t, env) {
      swap(hulk, !env.hide && !env.truck && !env.nohulk), swap(ferns, !!env.hide), swap(truck, !!env.truck), swap(dust, env.truck === 1);
      drive = env.truck ? drive + dt : 0;
      if (env.truck) {
        const stop = env.truck === 2 ? 0.7 : 99;
        truck.position.x = env.truck === 2 ? 1.9 : Math.min(stop, -5 + drive * 1.5);
        truck.position.y = env.truck === 2 ? 0 : Math.abs(Math.sin(t * 13)) * 0.02;
        dust.box[0] = truck.position.x - 2;
        dust.tick(dt);
      }
      ferns.rotation.z = Math.sin(t * 1.1) * 0.006;
    },
  };
}

// ---------- the forest at night ----------
function dark() {
  reseed(503);
  const root = new T.Group();
  const night = put(haze(['#0c1830', '#1a2c50', '#33456e', '#5b5a80']), 0, -8, -22),
    burnt = put(haze(['#2a1420', '#6a2a28', '#c8562c', '#f0a040']), 0, -8, -22.1),
    early = put(haze(['#4a6a8c', '#a99aa4', '#eebf98', '#ffd9a0']), 0, -8, -22.2);
  root.add(night, burnt, early);
  const wood = (w, h, ppm, n, c, r, y, z, v) => [put(card(w, h, ppm, (g) => {
    for (let i = 0; i < n; i++) {
      const x = -w * 50 + ((i + 0.5) / n) * w * 100 + (rnd() - 0.5) * 30, q = r * (0.7 + rnd() * 0.6), k = (rnd() - 0.5) * 40;
      piece(g, `M${x - q + k} ${-h * 100}Q${x - q * 0.8} ${-h * 40} ${x - q * 1.1} -60Q${x - q * 1.4} -14 ${x - q * 2.4} 6L${x + q * 2.4} 6Q${x + q * 1.4} -14 ${x + q * 1.1} -60Q${x + q * 0.8} ${-h * 40} ${x + q + k} ${-h * 100}Z`, c, { edge: 5 });
    }
    for (let i = 0; i < n * 2; i++) fern(g, -w * 46 + rnd() * w * 92, 0, 50 + rnd() * 50, 6, [c, '#3b6f66', '#2a5558']);
  }, { repeat: 2, cast: false }), 0, y, z), v];
  const strips = [wood(16, 11, 44, 7, '#4b6a8c', 24, -0.3, -14, 1.3), wood(13, 10, 60, 5, '#2f5268', 28, -0.2, -8.5, 2.6), wood(11, 9, 80, 3, '#24404c', 28, -0.1, -4.8, 5)];
  root.add(...strips.map((s) => s[0]));
  root.add(flat(dirt('#86a394', ['#a3ad7c', '#b0946a', '#6b8f80', '#a87f5c'], { leaves: 1, n: 520 }), 4.6));
  const roof = put(card(5.6, 2.8, 130, (g) => {
    for (const x of [-190, 200]) piece(g, rect(x - 6, -200, 12, 204), '#6b4a35', { edge: 5 });
    piece(g, 'M-268 -178L-200 -262L206 -266L270 -182Z', '#2f6450', { edge: 6 });
    for (let i = 0; i < 48; i++) leaf(g, -256 + (i % 24) * 21.6, i < 24 ? -254 : -216, 66, 17, 1.25 + rnd() * 0.6, ['#3f7a5c', '#2f6450', '#5a9560'][i % 3], { edge: 4 });
  }), 0.05, 0, -0.75);
  const fire = put(new T.Group(), 0.08, 0, 0.75);
  const flames = [put(flame(0.62), 0, 0.06, 0), put(flame(0.42), 0.13, 0.05, 0.03), put(flame(0.4), -0.14, 0.05, 0.03)];
  fire.add(card(1.2, 0.4, 240, (g) => {
    for (const [a, b] of [[-46, 12], [46, -12], [-30, 30]]) piece(g, `M${a} 0L${b} -20L${b + 9} -15L${a + 12} 4Z`, '#5b3a22', { edge: 4 });
  }), ...flames, put(halo(1.8, '#ff9a3c', 0.4), 0, 0.35, -0.05));
  const sparks = new Snow(60, 1.6, 2.4, 1, 0.03);
  sparks.material.color.set('#ffb050');
  sparks.scale.y = -1;
  put(sparks, 0.08, 2.3, 0.7);
  const rain = put(new Rain(700, 12, 6, 6), 0, 0, -0.5);
  root.add(roof, fire, sparks, rain);
  // the search: men with torches between the trees
  const men = new T.Group();
  for (const [x, z, s, f] of [[-3.6, -5.6, 1, 1], [-1.5, -6.6, 1, 1], [1.4, -6.2, 1, -1], [3.7, -5.4, 1, -1], [0.2, -7.6, 1, 1]]) {
    const m = put(new T.Group(), x, 0, z);
    m.add(card(1.6, 2, 110, (g) => folk(g, 0, 0, 176, { torch: 1, f, top: '#3a3b45', leg: '#26242c', hat: '#26242c' })), put(card(5, 2.6, 40, (g) => {
      const q = g.createLinearGradient(0, 0, f * 240, 0);
      q.addColorStop(0, 'rgba(255,240,180,.3)');
      q.addColorStop(1, 'rgba(255,240,180,0)');
      g.fillStyle = q;
      g.fill(poly([0, -4], [f * 250, -84], [f * 250, 70], [0, 4]));
    }, { glow: 1, add: true, ay: 1.3 }), f * 0.45, 1.12, 0.1), put(halo(0.5, '#fff0b8', 1), f * 0.5, 1.12, 0.15));
    m.beam = m.children[1];
    men.add(m);
  }
  root.add(men);
  // his fuel truck, alight
  const blaze = put(new T.Group(), -1.9, 0, -4.4);
  const tank = pickup(120);
  tank.add(put(card(2.4, 1.4, 120, (g) => (piece(g, rect(-100, -110, 190, 96, 44), '#c8402f', { edge: 6 }), piece(g, rect(-60, -72, 110, 22), CREAM, { edge: 3 }))), -0.9, 0.62, 0.01));
  const big = [put(flame(2.6, 90), -0.9, 0.6, 0.1), put(flame(1.9, 90), 0.4, 0.7, 0.12), put(flame(1.7, 90), -1.9, 0.4, 0.12)];
  blaze.add(tank, ...big, put(halo(7, '#ff7a2c', 0.22), -0.6, 1.8, -0.2));
  const smoke = new Steam(26, [-2.6, 3, -4.6, 1.6, 0.4, 0.3], { size: 1.8, rise: 1.1, drift: 0.2, life: 4, alpha: 0.5, color: '#2a1c22' });
  root.add(blaze, smoke);
  const roots = put(card(8, 2, 140, (g) => {
    for (const [d, c] of [['M-400 -200Q-300 -100 -200 -70Q-60 -40 60 -64Q220 -96 400 -60L400 20L-400 20Z', '#3a3040'], ['M-400 -120Q-220 -60 -90 -30Q80 0 400 -20L400 20L-400 20Z', '#54443c']]) piece(g, d, c, { edge: 7 });
    for (let i = 0; i < 12; i++) fern(g, -360 + i * 64, 0, 40 + rnd() * 30, 6, ['#2f6450', '#24504a']);
  }), 0, -0.12, 0.6);
  const pack = put(coolerCard(0.46, 700), 0.72, 0, 0.3);
  root.add(pack, roots, frame(['#10282e', '#16363a', '#0c2028']));
  const h = new T.HemisphereLight('#7f92d8', '#3e5a4c', 0.66);
  root.add(h);
  const moon = key(root, '#a9c0f0', 6, [3.4, 7, 6.4], [0, 0.6, -0.8], { angle: 0.7 });
  const cold = lamp(root, '#7fa6ff', 4, -2.6, 2.6, 2.4, 9), glow = lamp(root, '#ff9440', 0, 0.1, 0.8, 1.5, 8), blast = lamp(root, '#ff7a2c', 0, -1.8, 2.2, -1.2, 14);
  return {
    root,
    wide: [0.1, 1.18, 5.8],
    fog: (e) => (e.burn ? ['#7a3a34', 7, 34] : e.dawn ? ['#a9968c', 7, 34] : ['#2c3a62', 6, 30]),
    roll: (e, t) => (e.run ? Math.sin(t * 5.4) * 0.018 : 0),
    tick(dt, t, env) {
      swap(night, !env.burn && !env.dawn), swap(early, !!env.dawn), swap(burnt, !!env.burn), swap(pack, !!env.box), swap(roof, !!env.shelter), swap(fire, !!env.fire), swap(sparks, !!env.fire), swap(rain, !!env.rain);
      swap(men, !!env.torches), swap(blaze, !!env.burn), swap(smoke, !!env.burn), swap(roots, !!env.hide);
      if (env.run) for (const [m, v] of strips) slide(m, v, dt);
      if (env.rain) rain.tick(dt, -1.6);
      flames.forEach((f, i) => flicker(f, t, i));
      if (env.fire) sparks.tick(dt, t, 0);
      if (env.burn) (big.forEach((f, i) => flicker(f, t * 0.8, i)), smoke.tick(dt));
      if (env.torches) men.children.forEach((m, i) => ((m.beam.rotation.z = Math.sin(t * 0.7 + i * 2) * 0.2), (m.position.y = env.torches === 2 ? Math.abs(Math.sin(t * 6 + i)) * 0.05 : 0)));
      const q = 0.85 + ((Math.floor(t * 11) * 7) % 5) * 0.07;
      glow.intensity = env.fire ? 5.5 * q : 0;
      blast.intensity = env.burn ? 24 * q : 0;
      cold.intensity = env.fire || env.burn ? 1.6 : 4.4;
      moon.color.set(env.dawn ? '#ffd6b0' : '#a9c0f0');
      moon.intensity = env.fire || env.burn ? 4 : env.dawn ? 12 : 9;
      h.color.set(env.dawn ? '#e8d4cc' : '#7f92d8');
      h.intensity = env.burn ? 1.15 : env.dawn ? 0.95 : 0.66;
    },
  };
}

// ---------- the landing ----------
function landing() {
  reseed(607);
  const root = new T.Group();
  const dayS = put(sky(60, 26, '#4c7480', '#c7c79c', '#f2b870'), 0, -6, -26), nightS = put(sky(60, 26, '#0c1732', '#20346a', '#55528a', [-560, 1140, 70]), 0, -6, -26), fireS = put(sky(60, 26, '#3a3444', '#b5603c', '#ffb45c'), 0, -6, -26);
  root.add(dayS, nightS, fireS);
  root.add(put(ridge(30, 6, 50, '#5f9484', { base: 0.4, trees: 46, tall: 120, tree: '#5f9484', repeat: 1 }), 0, -1.2, -19), put(ridge(24, 4.4, 60, '#2f6a56', { base: 0.4, trees: 40, tall: 130, tree: '#326f59', repeat: 1 }), 0, -1.2, -12));
  const rows = [[-9, -0.9, 0.5], [-6, -0.95, -0.7], [-3.4, -1.0, 0.9]].map(([z, y, v]) => [put(swell(14, 1.1, 60, '#b5773f', { n: 9, amp: 11 }), 0, y, z), v]);
  root.add(...rows.map((r) => r[0]));
  // the shed, its lamp, its generator
  root.add(put(card(5.4, 3.6, 120, (g) => {
    for (const x of [-220, 210]) piece(g, rect(x - 7, -60, 14, 64), '#5b3a22', { edge: 4 });
    piece(g, 'M-240 -50L-240 -230L240 -230L240 -50Z', '#7d8a86', { edge: 6 });
    for (let x = -230; x < 240; x += 20) (g.strokeStyle = 'rgba(20,20,30,.55)'), (g.lineWidth = 2.4), g.beginPath(), g.moveTo(x, -50), g.lineTo(x, -230), g.stroke();
    piece(g, 'M-268 -222L-230 -290L250 -300L272 -226Z', '#a4533a', { edge: 6 });
    piece(g, rect(-90, -190, 100, 140), '#17110f', { edge: 5 });
    piece(g, rect(60, -196, 130, 44, 2), CREAM, { edge: 5 });
    g.fillStyle = '#b32f24';
    g.font = "25px 'Alfa Slab One'";
    g.textAlign = 'center';
    g.fillText('VARGAS', 125, -165);
  }), 3.0, -0.1, -3.0), put(halo(1.8, '#ffe39a', 1), 1.2, 2.1, -2.6));
  const quay = put(card(16, 1.5, 100, (g) => {
    piece(g, 'M-800 -104L800 -100L800 -66L-800 -66Z', '#a9794c', { edge: 5 });
    for (let x = -790; x < 800; x += 44) piece(g, rect(x, -102, 40, 34), ['#b98a58', '#9a6a40', '#c79a64'][Math.abs(x) % 3], { edge: 3 });
    for (let x = -760; x < 800; x += 150) piece(g, rect(x, -70, 20, 90), '#5b3a22', { edge: 5 });
  }, { cast: false }), 0, -1.02, 0.7);
  root.add(quay, flat(dirt('#a9794c', ['#8a5c36', '#c79a64'], { n: 120 }), 0.6));
  const front = put(swell(9, 1.0, 100, '#b5773f', { n: 6, amp: 10 }), 0, -1.35, 1.5);
  root.add(front);
  const boats = put(new T.Group(), -3.0, -0.35, -2.2);
  boats.add(canoe(3.0, '#4d7f86', { motor: 1, band: CREAM }), put(canoe(2.6, '#a4683d'), 2.7, -0.05, 0.3));
  root.add(boats);
  // forty people on one chain
  const gang = put(card(5.2, 2.2, 150, (g) => {
    for (let i = 0; i < 7; i++) folk(g, -215 + i * 66, -(i % 2) * 8, [166, 150, 172, 134, 168, 158, 170][i], { chain: 1, top: ['#8a8a72', '#b08a5c', '#7a6a5c', '#c0a070', '#6f7f7a', '#a07a5a', '#8f8468'][i], leg: ['#5a5a50', '#4a4a55'][i % 2], skin: ['#a8714c', '#8a5a3c', '#b87748'][i % 3], hat: i % 3 === 0 ? '#c9a45a' : 0 });
    g.strokeStyle = INK;
    g.lineWidth = 7;
    g.stroke(new Path2D('M-226 -78Q-190 -66 -160 -80Q-120 -64 -90 -80Q-60 -64 -26 -80Q10 -62 42 -80Q76 -64 106 -80Q140 -64 184 -80'));
    g.strokeStyle = '#c3ccd2';
    g.lineWidth = 3;
    g.setLineDash([6, 4]);
    g.stroke(new Path2D('M-226 -78Q-190 -66 -160 -80Q-120 -64 -90 -80Q-60 -64 -26 -80Q10 -62 42 -80Q76 -64 106 -80Q140 -64 184 -80'));
  }), -0.4, 0, -1.7);
  const flee = [0, 1, 2, 3, 4, 5].map((i) => put(card(1.4, 2.1, 130, (g) => folk(g, 0, 0, 150 + (i * 13) % 28, { run: 1, arms: i % 2 ? 'up' : 0, top: ['#8a8a72', '#b08a5c', '#c0a070', '#6f7f7a'][i % 4], skin: ['#a8714c', '#8a5a3c'][i % 2], hat: i % 3 === 0 ? '#c9a45a' : 0 })), -3 + i * 1.1, 0, -1.4 - (i % 3) * 0.5));
  const guards = put(card(4.6, 2.2, 140, (g) => (folk(g, -150, 0, 178, { gun: 1, top: '#3a3b45', leg: '#26242c', hat: '#26242c' }), folk(g, 160, 0, 176, { gun: 1, f: -1, top: '#4a4b56', leg: '#26242c', hair: '#17110f' }))), 0.6, 0, -2.2);
  const post = put(card(0.5, 2.5, 170, (g) => (piece(g, 'M-11 4L-10 -226L10 -230L12 4Z', '#6b4a35', { edge: 6 }), bark(g, -9, -220, 18, 210, 24))), -0.55, 0, -0.1);
  const crates = put(card(2.6, 1.3, 170, (g) => {
    for (const [x, y, w, h] of [[-110, -62, 80, 62], [-26, -54, 70, 54], [-90, -112, 70, 50]]) (piece(g, rect(x, y, w, h), '#b98a4e', { edge: 5 }), piece(g, `M${x + 4} ${y + 4}L${x + w - 4} ${y + h - 4}M${x + w - 4} ${y + 4}L${x + 4} ${y + h - 4}`, '#0000', { edge: 5 }));
  }), 2.55, -0.3, 1.0);
  // the last few feet on the chain, and the last of all: he is about thirteen
  const few = put(card(3.4, 2.1, 160, (g) => { [[-120, 160], [-54, 168], [10, 152]].forEach(([x, h], i) => folk(g, x, 0, h, { chain: 1, top: ['#8a8a72', '#b08a5c', '#6f7f7a'][i], leg: '#5a5a50', skin: ['#a8714c', '#8a5a3c', '#b87748'][i], hat: i === 1 ? '#c9a45a' : 0 })); }), 0.2, 0, -1.3);
  const boy = put(card(1, 1.6, 200, (g) => folk(g, 0, 0, 128, { chain: 1, top: '#c0a070', leg: '#5a5a50', skin: '#a8714c' })), 0.12, 0, -0.12);
  // the shed goes up
  const blaze = put(new T.Group(), 2.8, 0.4, -2.7);
  blaze.fires = [[-1.2, 0, 1.6], [0, 0.5, 2.3], [1.3, 0, 1.8], [0.5, 1.3, 1.7], [-0.6, 1.2, 1.4]].map(([x, y, h], i) => put(flame(h, 90), x, y, i * 0.04));
  blaze.add(...blaze.fires, put(halo(7, '#ff7a2c', 0.5), 0, 1.6, -0.1));
  const soot = new Steam(26, [2.8, 3.0, -3.0, 2, 0.5, 0.3], { size: 2.0, rise: 1.0, drift: -0.4, life: 4, alpha: 0.6, color: '#2a2226' });
  root.add(gang, ...flee, guards, post, crates, few, boy, blaze, soot);
  const hemi = new T.HemisphereLight('#e6e2c0', '#6a5a48', 0.95);
  root.add(hemi);
  const sun = key(root, '#ffd69a', 13, [-5, 7, 7], [0, 0.6, -0.8], { angle: 0.75 }), hot = lamp(root, '#ff7a2c', 0, 2.2, 2.2, -0.8, 14), bulb = lamp(root, '#ffd890', 0, 1.2, 2.1, -1.2, 9);
  return {
    root,
    wide: [0.1, 1.2, 6.2],
    fog: (e) => (e.night ? ['#26345e', 8, 38] : e.burn ? ['#a8583c', 8, 40] : ['#c9bd90', 9, 44]),
    tick(dt, t, env) {
      const night = !!env.night, burn = !!env.burn, q = 0.85 + ((Math.floor(t * 11) * 7) % 5) * 0.07;
      swap(nightS, night), swap(fireS, burn && !night), swap(dayS, !night && !burn), swap(few, !!env.few), swap(boy, !!env.boy), swap(blaze, burn), swap(soot, burn);
      if (burn) (blaze.fires.forEach((f, i) => flicker(f, t * 0.8, i)), soot.tick(dt));
      hot.intensity = burn ? 22 * q : 0;
      bulb.intensity = night ? 6 : 0;
      hemi.intensity = night ? 0.72 : 0.95;
      hemi.color.set(night ? '#93a4e8' : burn ? '#f0c0a0' : '#e6e2c0');
      sun.color.set(night ? '#b9caf6' : '#ffd69a');
      sun.intensity = night ? 7 : burn ? 9 : 13;
      for (const [m, v] of rows) slide(m, v, dt);
      slide(front, -0.8, dt);
      swap(gang, !!env.gang), swap(guards, !!env.guards), swap(post, !!env.post), swap(crates, !!env.crates);
      flee.forEach((m, i) => (swap(m, !!env.flee), (m.position.x = ((((-3 + i * 1.1 - t * (1.5 + i * 0.12)) % 8) + 8) % 8) - 4), (m.position.y = Math.abs(Math.sin(t * 9 + i)) * 0.06), (m.scale.x = -1)));
      boats.position.y = -0.35 + Math.sin(t * 1.1) * 0.03;
    },
  };
}

// ---------- the river ----------
const rockCard = (w, h, c) =>
  card(w + 0.3, h + 0.2, 120, (g) => {
    const W = w * 50, H = h * 100;
    piece(g, `M${-W} 10L${-W * 0.8} ${-H * 0.5}L${-W * 0.3} ${-H * 0.96}L${W * 0.2} ${-H * 0.86}L${W * 0.7} ${-H * 0.5}L${W} 10Z`, c, { edge: 7, fade: [W, -H, -W, 0, 'rgba(255,245,210,.45)', 'rgba(10,5,20,.75)'] });
    piece(g, `M${-W * 0.3} ${-H * 0.94}L${W * 0.16} ${-H * 0.84}L${-W * 0.02} ${-H * 0.4}Z`, '#a89a8a', { edge: 3 });
  });
function river() {
  reseed(701);
  const root = new T.Group();
  const skies = { flood: sky(60, 26, '#5f8f94', '#d3cd9a', '#f4b468', [-560, 1040, 110]), calm: sky(60, 26, '#3f9db4', '#b9dfb8', '#ffe6a0', [600, 1100, 120]), wild: sky(60, 26, '#34505e', '#8a9c84', '#dba25e'), night: sky(60, 26, '#0c1732', '#20346a', '#55528a', [560, 1100, 84]) };
  for (const k in skies) root.add(put(skies[k], 0, -6, -26));
  const banks = [
    [put(ridge(30, 7, 44, '#6fa597', { base: 0.42, trees: 40, tall: 120, tree: '#6fa597', repeat: 2 }), 0, -1.4, -21), 0.25],
    [put(ridge(22, 5, 56, '#38785f', { base: 0.42, trees: 40, tall: 150, tree: '#3b7d62', repeat: 2 }), 0, -1.3, -14), 0.6],
  ];
  root.add(...banks.map((b) => b[0]));
  const water = (c, o) => [[-10.5, -0.62, 1.0, 0.6, 15, 9], [-7.4, -0.68, 1.0, 0.9, 13, 8], [-4.9, -0.72, 1.0, 1.2, 12, 8], [-2.9, -0.72, 1.0, 1.6, 10, 7], [-1.4, -0.66, 1.0, 2.0, 9, 6], [0.85, -0.62, 1.0, 2.8, 8, 5], [1.7, -0.86, 1.1, 3.6, 7, 4]].map(([z, y, h, v, w, n]) => [put(swell(w, h, 80, c, { n, ...o }), 0, y, z), v, z]);
  const seas = { flood: water('#b8763c', { amp: 13 }), calm: water('#d88a40', { amp: 6, cuts: 2, light: 'rgba(255,250,215,.9)' }), rapids: water('#a5673a', { amp: 27, foam: 1 }), clean: water('#8d7a5c', { amp: 6, cuts: 2, light: 'rgba(255,250,215,.8)' }) };
  for (const k in seas) root.add(...seas[k].map((w) => w[0]));
  // the boat we are in: a dugout, or one of Vargas's launches
  const dug = [put(inside(4.4, '#6e4528'), 0, -0.02, -0.4), put(canoe(4.7, '#8a5a34', { band: '#c79a5c' }), 0, -0.14, 0.42)],
    launch = [put(inside(4.4, '#3a5f66'), 0, -0.02, -0.4), put(canoe(4.7, '#4d8a90', { band: CREAM, motor: 1 }), 0, -0.14, 0.42)],
    his = [put(inside(4.6, '#5a2a24'), 0, -0.02, -0.4), put(canoe(4.9, '#2c2a33', { band: RED, motor: 1, name: 'AURELIO' }), 0, -0.14, 0.42)];
  root.add(...dug, ...launch, ...his);
  const box = put(coolerCard(0.5, 700), 1.0, 0.42, 0.24), loose = put(coolerCard(0.6, 700), 1.9, -0.1, 1.0);
  root.add(box, loose);
  // his boat, seen from ours
  const chase = put(new T.Group(), -4, -0.1, -4.2);
  chase.add(card(4.6, 3, 130, (g) => {
    folk(g, -96, -44, 160, { gun: 1, top: '#3a3b45', leg: '#26242c', hat: '#26242c' });
    folk(g, -20, -44, 158, { gun: 1, top: '#4a4b56', leg: '#26242c', hair: '#17110f' });
    folk(g, 84, -46, 168, { top: '#4f8a5c', leg: '#e6dcc0', hair: '#d9d6cf', skin: '#c08a62', sleeve: '#4f8a5c' });
    piece(g, 'M-200 -88Q-176 -20 -140 0L150 0Q196 -40 216 -104Q120 -66 0 -64Q-120 -64 -200 -88Z', '#2c2a33', { edge: 7 });
    piece(g, 'M-190 -74Q-100 -52 0 -52Q130 -54 206 -90L200 -78Q130 -42 0 -42Q-100 -42 -184 -62Z', RED, { edge: 3 });
  }), put(card(2.4, 1.2, 120, (g) => {
    for (let i = 0; i < 8; i++) piece(g, `M0 0Q${20 + i * 8} ${-60 + i * 6} ${50 + i * 9} ${-96 + i * 11}Q${40 + i * 9} ${-40 + i * 4} 14 0Z`, i % 2 ? '#fbf3dc' : '#e2c79a', { edge: 3 });
  }), 1.7, 0, 0.1));
  root.add(chase);
  // the Gull in the river: on her belly, then only her tail
  const swim = put(new T.Group(), 0, 0, 0), swimmer = gull(170), foam = [0, 1, 2].map((i) => put(card(2.4, 0.8, 120, (g) => {
    for (let k = 0; k < 9; k++) piece(g, `M${-100 + k * 22} 4Q${-96 + k * 22} ${-30 - (k % 3) * 14} ${-74 + k * 22} ${-22 - (k % 2) * 16}Q${-78 + k * 22} -6 ${-70 + k * 22} 4Z`, '#fbf3dc', { edge: 3 });
  }), -2.2 + i * 2.2, -0.55, -1.32));
  swim.add(swimmer, ...foam);
  root.add(swim);
  // everybody who will fit: seven people from the chain, between us and behind us
  const extra = put(card(4.6, 1.7, 170, (g) => {
    const L = [[-176, 128, '#8a8a72', 1], [-118, 118, '#b08a5c', 0], [-52, 130, '#6f7f7a', 0], [6, 112, '#c0a070', 1], [66, 126, '#a07a5a', 0], [122, 118, '#8f8468', 1], [172, 124, '#7a6a5c', 0]];
    L.forEach(([x, h, top, hat], i) => folk(g, x, 40, h + 32, { top, skin: ['#a8714c', '#8a5a3c', '#b87748'][i % 3], hat: hat ? '#c9a45a' : 0, f: i % 2 ? 1 : -1 }));
  }), 0, -0.36, -0.3);
  root.add(extra);
  // the rope ferry: six boards, and a rope from one bank to the other
  const ferry = put(new T.Group(), 0, 0, 0);
  ferry.add(put(card(4.8, 1.1, 170, (g) => {
    piece(g, 'M-226 -62L226 -62L214 -36L-214 -36Z', '#a9794c', { edge: 6 });
    for (let x = -220; x < 220; x += 40) piece(g, rect(x, -61, 36, 23), ['#b98a58', '#9a6a40', '#c79a64'][Math.abs(x / 20) % 3], { edge: 3 });
    for (const x of [-170, -60, 60, 168]) piece(g, disc(x, -24, 30, 17), '#4f7a86', { edge: 5 });
  }), 0, -0.6, 0.45), put(card(4.8, 0.5, 120, (g) => piece(g, 'M-226 -30L226 -30L226 0L-226 0Z', '#8a5c36', { edge: 5 }), { cast: false }), 0, -0.28, -0.5));
  const cable = put(card(16, 1, 90, (g) => {
    for (const [c, w] of [[INK, 9], ['#d9b878', 5]]) (g.strokeStyle = c), (g.lineWidth = w), g.stroke(new Path2D('M-800 -54Q-300 -20 0 -24Q300 -20 800 -60'));
  }, { cast: false }), 0, 1.0, 0.34);
  ferry.add(cable);
  root.add(ferry);
  // a light suit in a canoe, a long way off; and torches on a far bank
  const away = put(card(3, 1.6, 170, (g) => {
    folk(g, -8, -26, 118, { top: '#e8dcc0', leg: '#e0d2b2', hair: '#7a4a2c', skin: '#eebd9e', sleeve: '#e8dcc0' });
    piece(g, 'M-124 -52Q-96 -10 -70 0L74 0Q104 -12 128 -56Q70 -34 0 -34Q-70 -34 -124 -52Z', '#a4683d', { edge: 5 });
    piece(g, 'M20 -96L92 14L86 18L12 -92Z', '#6b4a35', { edge: 4 });
  }), 1.6, -0.2, -5.4);
  const shoreMen = put(new T.Group(), 0, -0.1, -8.6);
  for (const [x, f] of [[-3.4, 1], [-1.2, 1], [1.6, -1], [3.8, -1]]) shoreMen.add(put(card(1.6, 2, 110, (g) => folk(g, 0, 0, 176, { torch: 1, f, top: '#3a3b45', leg: '#26242c', hat: '#26242c' })), x, 0, 0), put(halo(1.3, '#fff0b8', 1.1), x + f * 0.45, 1.12, 0.1), put(halo(3.0, '#ffd890', 0.25), x + f * 1.0, 1.0, 0.1));
  root.add(away, shoreMen);
  // flooded trees
  reseed(12);
  const grove = new T.Group();
  for (const [z, n, c, r] of [[-6, 6, '#2f6a58', 26], [-2.2, 4, '#235044', 30]]) grove.add(put(card(14, 8, 70, (g) => {
    for (let i = 0; i < n; i++) {
      const x = -640 + ((i + 0.5) / n) * 1280 + (rnd() - 0.5) * 90;
      piece(g, `M${x - r} 0Q${x - r * 0.6} -400 ${x - r * 0.9} -800L${x + r * 0.8} -800Q${x + r * 0.5} -400 ${x + r * 1.3} 0Z`, c, { edge: 6 });
      vine(g, x, -700, x + 190, -640, 120 + rnd() * 120, 5);
    }
  }, { cast: false }), 0, -0.4, z));
  const boughs = put(card(9, 4, 110, (g) => {
    piece(g, 'M-450 -360Q-200 -300 60 -330Q260 -350 450 -300L450 -320Q240 -384 60 -354Q-200 -330 -450 -390Z', '#4a3a34', { edge: 6 });
    for (let i = 0; i < 80; i++) leaf(g, -440 + rnd() * 880, -350 + (rnd() - 0.4) * 110, 44 + rnd() * 60, 14 + rnd() * 10, 0.4 + rnd() * 2.3, ['#1f5f48', '#2f7a4a', '#174c40', '#4f9a4c'][i % 4], { edge: 4 });
  }), 0, -0.75, 0.9);
  boughs.castShadow = false;
  grove.add(boughs);
  root.add(grove);
  const rocks = [[-3.4, -2.2, 1.3, 1.1], [2.9, -3.6, 1.7, 1.5], [0.2, -6, 1.9, 1.7], [3.3, 0.95, 1.2, 0.7], [-3.2, 1.0, 1, 0.6]].map(([x, z, w, h], i) => put(rockCard(w, h, ['#5b4f58', '#6b5c58'][i % 2]), x, -0.35, z));
  root.add(...rocks);
  const spray = [0, 1, 2].map((i) => put(card(2.2, 1.6, 120, (g) => {
    // a wave that breaks: a white curl, its claws, and the drops it throws
    piece(g, 'M-100 10Q-92 -46 -40 -66Q10 -82 44 -54Q62 -36 50 -18Q40 -34 18 -34Q-14 -32 -22 10Z', '#fbf3dc', { edge: 5 });
    for (const [x, y, q] of [[44, -52, 18], [54, -38, 16], [52, -24, 13], [26, -62, 16], [6, -70, 14]]) piece(g, `M${x - 6} ${y + 4}Q${x + q * 0.4} ${y - q * 0.7} ${x + q} ${y + 2}Q${x + q * 0.4} ${y + 1} ${x - 2} ${y + 9}Z`, '#fbf3dc', { edge: 3 });
    for (let k = 0; k < 3; k++) piece(g, `M${-84 + k * 16} ${4 - k * 2}Q${-70 + k * 16} ${-34 - k * 8} ${-34 + k * 14} ${-48 - k * 4}Q${-60 + k * 14} ${-26 - k * 6} ${-76 + k * 16} 4Z`, '#d99a5a', { edge: 2 });
    for (let k = 0; k < 13; k++) piece(g, disc(-60 + rnd() * 150, -72 - rnd() * 62, 2.5 + rnd() * 5), '#fbf3dc', { edge: 2.4 });
  }), -2 + i * 2.1, -0.3, 0.7));
  root.add(...spray);
  const fish = put(card(2.2, 1.2, 200, (g) => {
    piece(g, 'M-96 -20Q-60 -84 10 -84Q54 -82 70 -60L100 -54Q106 -48 98 -44L68 -44Q30 -26 -50 -22L-92 -2Z', '#f08aa0', { edge: 6, fade: [0, -84, 0, -20, 'rgba(255,245,230,.6)', 'rgba(120,10,50,.5)'] });
    piece(g, 'M-16 -82Q-18 -106 -34 -112Q-40 -94 -42 -76Z', '#e0708a', { edge: 5 });
    piece(g, 'M10 -34Q6 -10 -14 -2Q-16 -20 -8 -34Z', '#e0708a', { edge: 4 });
    piece(g, 'M-90 -14L-116 -34L-110 -8L-120 10L-86 0Z', '#e0708a', { edge: 5 });
    piece(g, disc(54, -58, 3.4), INK, { edge: 0 });
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.stroke(new Path2D('M66 -48L98 -49'));
  }, { ay: 0.6 }), 0, -1, -1.9);
  root.add(fish);
  const wreck = put(new T.Group(), -0.4, -0.2, -1.0);
  wreck.add(put(card(3, 2, 130, (g) => (piece(g, 'M-120 10L-60 -150L-26 -156L-40 -100L-10 -112L-30 -60L10 -66L-10 10Z', '#2c2a33', { edge: 7 }), piece(g, 'M-108 -20L-62 -140L-52 -140L-94 -10Z', RED, { edge: 3 }))), -0.9, 0, 0), put(card(3, 1.6, 130, (g) => (piece(g, 'M-90 10L-60 -50L-30 -40L-10 -74L16 -52L110 -96L130 10Z', '#2c2a33', { edge: 7 }))), 1.3, 0, 0.2), put(card(3, 1.4, 130, (g) => {
    for (let i = 0; i < 12; i++) (g.save(), g.translate(-120 + rnd() * 240, -20 - rnd() * 90), g.rotate(rnd() * 3), piece(g, rect(-22, -4, 44, 8), ['#8a5a34', '#2c2a33', RED][i % 3], { edge: 3 }), g.restore());
  }), 0.1, 0, 0.6));
  root.add(wreck);
  // the bank, for the times we are standing on it
  reseed(33);
  const shore = put(new T.Group(), 0, 0, 0);
  shore.add(flat(dirt('#8a6440', ['#a57c4c', '#6f7f43', '#744f34'], { n: 240, leaves: 1 }), 0.8), put(card(14, 1.3, 100, (g) => {
    piece(g, 'M-700 20L-700 -78Q-300 -92 0 -82Q320 -70 700 -88L700 20Z', '#7a5636', { edge: 6 });
    for (let i = 0; i < 9; i++) fern(g, -640 + i * 160, -60, 34 + rnd() * 20, 7, GREENS);
  }, { cast: false }), 0, -0.76, 0.9));
  const moored = put(canoe(3.4, '#a4683d', { band: '#2f7d86' }), 0.9, -0.42, -1.0);
  shore.add(moored);
  root.add(shore, frame(DARK, 10, 9));
  const leaves = root.children.at(-1);
  const h = new T.HemisphereLight('#f0e8c8', '#8a5f40', 1.05);
  root.add(h);
  const sun = key(root, '#ffdca0', 14, [5, 8, 7], [0, 0.6, -0.8], { angle: 0.8, far: 40 });
  return {
    root,
    wide: [0.1, 0.98, 5.7],
    fog: (e) => (e.night ? ['#26345e', 8, 40] : e.trees ? ['#4f8a6c', 7, 34] : e.rapids || e.chase ? ['#b39c74', 9, 44] : e.calm ? ['#dfe0ae', 12, 60] : ['#d3c08c', 10, 50]),
    roll: (e, t) => (e.shore ? 0 : e.rapids ? Math.sin(t * 2.3) * 0.075 + Math.sin(t * 5) * 0.02 : Math.sin(t * 0.9) * (e.chase ? 0.03 : 0.014)),
    tick(dt, t, env) {
      const sea = env.clean ? 'clean' : env.rapids ? 'rapids' : env.calm || env.trees ? 'calm' : 'flood', wild = env.rapids || env.chase || env.his;
      const night = !!env.night;
      swap(skies.night, night), swap(skies.wild, !night && !!wild), swap(skies.calm, !night && !wild && sea !== 'flood'), swap(skies.flood, !night && !wild && sea === 'flood');
      const speed = env.shore ? 0.35 : env.rapids ? 2 : wild ? 1.7 : env.trees ? 0.15 : env.calm ? 0.35 : 0.9;
      for (const [m, v] of banks) slide(m, env.shore ? 0 : v * speed, dt);
      for (const k in seas)
        for (const [m, v, z] of seas[k]) {
          swap(m, k === sea && !(env.shore && z > 0));
          if (m.visible) (slide(m, v * speed, dt), (m.position.y += Math.cos(t * 1.7 + z * 2) * (env.rapids ? 0.0032 : 0.0007)));
        }
      const mine = !env.shore && !env.his && !env.empty;
      swap(swim, !!env.gull), swap(ferry, !!env.raft), swap(away, !!env.away), swap(shoreMen, !!env.men), swap(extra, mine && !!env.crowded);
      if (env.gull) {
        const skim = env.gull === 'skim';
        put(swimmer, skim ? -0.3 + Math.sin(t * 0.6) * 0.3 : 0.2, skim ? -0.5 + Math.abs(Math.sin(t * 5)) * 0.09 : env.gull === 2 ? -1.9 : -1.22 + Math.sin(t * 1.3) * 0.03, env.gull === 2 ? -3.4 : -1.7);
        swimmer.rotation.z = env.gull === 2 ? -0.62 : skim ? 0.03 + Math.sin(t * 5) * 0.012 : -0.05 + Math.sin(t * 1.1) * 0.02;
        swimmer.scale.setScalar(0.84), (swimmer.prop.scale.y = skim ? 0.95 : 0.02);
        foam.forEach((f, i) => (swap(f, skim), f.scale.setScalar(0.8 + Math.abs(Math.sin(t * 7 + i * 2)) * 0.5)));
      }
      if (env.raft) (ferry.position.y = Math.sin(t * 1.7) * 0.02), (cable.position.y = 1.0 + Math.sin(t * 5) * 0.012);
      if (env.away) put(away, 1.2 + ((t * 0.05) % 1.4), -0.2 + Math.sin(t * 1.4) * 0.03, -5.4);
      dug.forEach((m) => swap(m, mine && !env.boat)), launch.forEach((m) => swap(m, mine && !!env.boat)), his.forEach((m) => swap(m, !!env.his));
      const bob = Math.sin(t * 1.6) * 0.018;
      for (const pair of [dug, launch, his]) (pair[0].position.y = -0.02 + bob), (pair[1].position.y = -0.14 + bob);
      swap(box, mine && !env.nobox), (box.position.y = 0.42 + bob);
      swap(loose, !!env.float);
      if (env.float) put(loose, env.float === 2 ? 1.2 + ((t * 0.12) % 1.4) : 1.5 + Math.sin(t) * 0.1, -0.12 + Math.sin(t * 2.4) * 0.07, env.float === 2 ? -2.2 : 1.05), (loose.rotation.z = Math.sin(t * 1.9) * 0.2);
      swap(chase, !!env.chase);
      if (env.chase) put(chase, (env.chase === 2 ? -1.6 : -4.7) + Math.sin(t * 0.5) * 0.3, -0.12 + Math.abs(Math.sin(t * 3.1)) * 0.09, env.chase === 2 ? -2.6 : -7), (chase.rotation.z = 0.05 + Math.sin(t * 3.1) * 0.03);
      swap(grove, !!env.trees), swap(boughs, !env.his);
      rocks.forEach((r, i) => swap(r, !!env.rocks || (!!env.rapids && i < 5)));
      spray.forEach((s, i) => (swap(s, !!env.rapids || !!env.smash), s.scale.setScalar(0.55 + Math.abs(Math.sin(t * 2.3 + i * 1.9)) * 0.4)));
      swap(fish, !!env.dolphin);
      if (env.dolphin) {
        const q = (t % 3.4) / 2, up = q < 1 ? Math.sin(q * Math.PI) : -0.6;
        put(fish, -1.2 + q * 1.9, -0.55 + up * 1.35, -1.9);
        fish.rotation.z = q < 1 ? 0.75 - q * 1.5 : 0;
      }
      swap(wreck, !!env.smash), (wreck.rotation.z = Math.sin(t * 1.3) * 0.04);
      swap(shore, !!env.shore), swap(moored, !!env.canoe), swap(leaves, !!env.shore || !!env.trees);
      h.intensity = night ? 0.78 : env.trees ? 0.75 : 1.05;
      h.color.set(night ? '#93a4e8' : env.trees ? '#cfeab8' : '#f0e8c8');
      sun.color.set(night ? '#b9caf6' : '#ffdca0');
      sun.intensity = night ? 8 : env.trees ? 9 : wild ? 11 : 15;
    },
  };
}

// ---------- under the river ----------
function under() {
  reseed(809);
  const root = new T.Group();
  root.add(put(haze(['#f2d27c', '#9ab86a', '#3f8a74', '#1c5a60', '#0e2f40'], 40, 20), 0, -8, -16));
  root.add(put(shafts(12, 9, [[-380, 60, 120, 0.5], [-160, 40, 90, 0.42], [40, 90, 130, 0.5], [300, 50, 110, 0.4]], '255,240,170'), 0, -2.4, -4));
  const weeds = put(card(12, 5, 80, (g) => {
    for (let i = 0; i < 26; i++) {
      const x = -580 + i * 46 + rnd() * 20, l = 90 + rnd() * 200;
      piece(g, `M${x - 7} 10Q${x - 30} ${-l * 0.4} ${x} ${-l * 0.7}Q${x + 20} ${-l * 0.86} ${x + 4} ${-l}Q${x + 36} ${-l * 0.8} ${x + 12} ${-l * 0.5}Q${x - 4} ${-l * 0.3} ${x + 9} 10Z`, ['#1f5f48', '#2f7a5a', '#174c50'][i % 3], { edge: 4 });
    }
    for (let i = 0; i < 12; i++) piece(g, disc(-560 + i * 100, 0, 40 + rnd() * 30, 20 + rnd() * 14), '#4a4a44', { edge: 5 });
  }), 0, -1.1, -1.4);
  root.add(weeds);
  const top = put(swell(12, 0.8, 80, '#e8c97c', { n: 9, amp: 10, light: 'rgba(255,255,235,.95)' }), 0, 3.05, -1);
  top.scale.y = -1;
  root.add(top);
  const bubbles = Array.from({ length: 26 }, (_, i) => {
    const m = card(0.2, 0.2, 260, (g) => (piece(g, disc(0, 0, 7), 'rgba(220,245,235,.9)', { edge: 2.4 }), piece(g, disc(-2, -2, 2), '#fff', { edge: 0 })), { ay: 0.1, cast: false });
    m.o = [-1.4 + rnd() * 2.8, rnd() * 3, -0.6 + rnd() * 1.4, 0.4 + rnd() * 0.7];
    m.scale.setScalar(0.4 + rnd() * 1.1);
    root.add(m);
    return m;
  });
  const box = put(coolerCard(0.62, 700), 1.5, 0.3, 0.1);
  root.add(box);
  const fishes = [0, 1, 2, 3].map((i) => {
    const m = card(0.6, 0.3, 200, (g) => (piece(g, 'M-24 -10Q-4 -28 18 -10L28 -18L28 0L18 -7Q-4 10 -24 -10Z', ['#e0532f', '#f2c25a'][i % 2], { edge: 3 }), piece(g, disc(-14, -11, 2), INK, { edge: 0 })), { ay: 0.2 });
    root.add(put(m, 0, 0.3 + i * 0.45, -0.8 - i * 0.2));
    return m;
  });
  fill(root, '#cfeac0', '#1c4a54', 0.95);
  key(root, '#ffeaa8', 12, [1, 9, 4], [0, 0.6, 0], { angle: 0.7 });
  return {
    root,
    wide: [0.2, 1.0, 5.2],
    fog: () => ['#2f7a72', 5, 24],
    roll: (e, t) => Math.sin(t * 0.8) * 0.04,
    tick(dt, t, env) {
      slide(top, 0.8, dt);
      weeds.rotation.z = Math.sin(t * 0.7) * 0.02;
      swap(box, !!env.box);
      put(box, 1.45 + Math.sin(t * 0.8) * 0.12, 0.35 + Math.sin(t * 0.6) * 0.1, 0.1);
      box.rotation.z = 0.5 + Math.sin(t * 0.9) * 0.2;
      bubbles.forEach((b) => put(b, b.o[0] + Math.sin(t * 2 + b.o[1] * 5) * 0.06, ((b.o[1] + t * b.o[3]) % 3.4) - 0.4, b.o[2]));
      fishes.forEach((f, i) => (f.position.x = 3.5 - ((t * (0.35 + i * 0.08) + i * 1.9) % 7)));
    },
  };
}

// ---------- Itai ----------
function hut(g, x, w, h, c, roof, lit) {
  const e = { edge: 6 };
  for (const q of [-0.42, 0.42]) piece(g, rect(x + q * w - 6, -70, 12, 74), '#5b3a22', { edge: 5 });
  piece(g, rect(x - w / 2, -70 - h, w, h + 4), c, { ...e, fade: [x + w / 2, 0, x - w / 2, 0, 'rgba(255,240,200,.25)', 'rgba(20,5,20,.45)'] });
  for (let i = 1; i < 7; i++) (g.strokeStyle = 'rgba(20,10,15,.4)'), (g.lineWidth = 2), g.beginPath(), g.moveTo(x - w / 2, -70 - (h * i) / 7), g.lineTo(x + w / 2, -70 - (h * i) / 7), g.stroke();
  piece(g, `M${x - w * 0.62} ${-64 - h}L${x} ${-64 - h - w * 0.42}L${x + w * 0.62} ${-64 - h}Z`, roof, e);
  for (let i = -5; i <= 5; i++) (g.strokeStyle = 'rgba(40,20,10,.5)'), (g.lineWidth = 2.4), g.beginPath(), g.moveTo(x + i * w * 0.02, -68 - h - w * 0.36), g.lineTo(x + i * w * 0.1, -66 - h), g.stroke();
  piece(g, rect(x - w * 0.34, -70 - h * 0.78, w * 0.26, h * 0.78), '#2a211d', { edge: 4 });
  piece(g, rect(x + w * 0.1, -70 - h * 0.72, w * 0.26, h * 0.36), lit ? '#ffd873' : '#26414e', { edge: 4 });
  piece(g, `M${x - w * 0.5} -72L${x - w * 0.62} 0L${x - w * 0.56} 0L${x - w * 0.42} -72Z`, '#7a5a42', { edge: 4 });
}
function village() {
  reseed(911);
  const root = new T.Group();
  const skies = { eve: sky(60, 26, '#35618a', '#e59a6a', '#ffcf7a', [420, 900, 130]), night: sky(60, 26, '#0e1a38', '#22386a', '#5a5a8c', [-620, 1220, 70]), day: sky(60, 26, '#3f9db4', '#a9dcc0', '#ffe9ac', [640, 1160, 110]), dawn: sky(60, 26, '#5a7fa0', '#e8b9a0', '#ffd9a0') };
  for (const k in skies) root.add(put(skies[k], 0, -6, -26));
  root.add(put(ridge(30, 6, 50, '#5f9484', { base: 0.4, trees: 46, tall: 130, tree: '#5f9484', repeat: 1 }), 0, -0.9, -19));
  const foul = [[-13, -0.95, 0.4], [-10.6, -1.0, -0.6]].map(([z, y, v]) => [put(swell(16, 1.1, 50, '#e88a3a', { n: 11, amp: 8 }), 0, y, z), v]);
  root.add(...foul.map((r) => r[0]));
  const lit = [], unlit = [];
  for (const on of [0, 1]) {
    reseed(5);
    (on ? lit : unlit).push(put(card(16, 5, 80, (g) => {
      hut(g, -560, 210, 130, '#c98a55', '#b0863f', on);
      hut(g, 470, 230, 140, '#a9b07a', '#c9a45a', on);
    }, { cast: false }), 0, -0.2, -8), put(card(9, 4.4, 110, (g) => {
      hut(g, -250, 230, 140, '#4a8fae', '#c9a45a', on); // the blue one
      hut(g, 280, 220, 130, '#d9a35c', '#a4703a', on);
    }), 0.1, -0.1, -4.4));
  }
  root.add(...lit, ...unlit);
  for (const [x, z, h, l] of [[-4.6, -3.6, 380, 40], [4.6, -3.8, 400, -50], [1.0, -7, 360, 30]]) root.add(put(card(4.4, 5.8, 100, (g) => palm(g, 0, 0, h, l, 125, ['#2f7a4a', '#3f8f4d', '#1f5f48'])), x, 0, z));
  root.add(flat(dirt('#c98a55', ['#dba56c', '#a5673f', '#8f8a4c'], { n: 240 }), 4.6));
  const jars = put(card(2, 1, 170, (g) => {
    for (const [x, r, c] of [[-50, 24, '#b9572f'], [0, 30, '#c96a3a'], [52, 20, '#a44c2c']]) piece(g, `M${x - r * 0.4} ${-r * 2.3}L${x + r * 0.4} ${-r * 2.3}Q${x + r * 1.3} ${-r * 1.4} ${x + r * 0.6} 0L${x - r * 0.6} 0Q${x - r * 1.3} ${-r * 1.4} ${x - r * 0.4} ${-r * 2.3}Z`, c, { edge: 5 });
  }), -2.75, 0, -0.9);
  root.add(jars);
  // the line for the needle, and the table it leads to
  const line = put(card(5.4, 2.2, 150, (g) => {
    const L = [[-230, 160, { skirt: '#c8402f', top: '#f0d9a0', long: 1 }], [-176, 104, { top: '#4f9a8c', skin: '#8a5a3c' }], [-120, 166, { top: '#d9a35c', hat: '#c9a45a' }], [-60, 156, { skirt: '#2f7d86', top: '#e8a0a0', long: 1, hair: '#8d898a' }], [-10, 92, { top: '#c8402f' }], [44, 168, { top: '#8fb6d0' }], [100, 118, { skirt: '#e0b03e', top: '#e0b03e', long: 1 }], [156, 162, { top: '#a9b07a', hair: '#d9d6cf' }]];
    L.forEach(([x, h, o], i) => folk(g, x, -(i % 2) * 7, h, { skin: ['#a8714c', '#8a5a3c', '#b87748'][i % 3], ...o }));
  }), -0.7, 0, -1.7);
  const table = put(card(1.8, 1.1, 190, (g) => {
    for (const x of [-58, 54]) piece(g, rect(x, -66, 9, 68), '#5b3a22', { edge: 4 });
    piece(g, rect(-74, -74, 148, 12), '#8c6a48', { edge: 5 });
  }), 1.75, 0, 0.5);
  table.add(put(coolerCard(0.42, 700), -0.2, 0.74, 0.02));
  const crowd = put(card(6.4, 2.2, 140, (g) => {
    for (let i = 0; i < 8; i++) folk(g, -270 + i * 78, -(i % 2) * 6, [150, 164, 112, 158, 166, 100, 160, 154][i], { skin: ['#a8714c', '#8a5a3c', '#b87748'][i % 3], top: ['#c8402f', '#d9a35c', '#4f9a8c', '#e8a0a0', '#8fb6d0', '#e0b03e', '#a9b07a', '#f0d9a0'][i], skirt: i % 3 === 0 ? '#2f7d86' : 0, long: i % 3 === 0, hat: i === 1 ? '#c9a45a' : 0, f: i < 4 ? 1 : -1 });
  }), 0, 0, -2.3);
  const fire = put(new T.Group(), 0.05, 0, 0.8), flames = [put(flame(0.7), 0, 0.06, 0), put(flame(0.46), 0.16, 0.05, 0.03), put(flame(0.44), -0.16, 0.05, 0.03)];
  fire.add(card(1.4, 0.4, 220, (g) => {
    for (const [a, b] of [[-54, 12], [54, -12], [-30, 34]]) piece(g, `M${a} 0L${b} -22L${b + 9} -16L${a + 12} 4Z`, '#5b3a22', { edge: 4 });
  }), ...flames, put(halo(2, '#ff9a3c', 0.4), 0, 0.35, -0.05));
  const hammock = put(card(3.2, 1.9, 170, (g) => {
    for (const x of [-140, 138]) piece(g, rect(x - 8, -170, 16, 174), '#6b4a35', { edge: 6 });
    piece(g, 'M-134 -138Q-70 -52 0 -50Q70 -52 132 -138Q70 -76 0 -78Q-70 -76 -134 -138Z', '#c8402f', { edge: 6 });
    for (let i = -4; i <= 4; i++) piece(g, `M${i * 22 - 4} ${-54 - i * i * 1.9}L${i * 22 + 4} ${-54 - i * i * 1.9}L${i * 22 + 4} ${-76 - i * i * 1.6}L${i * 22 - 4} ${-76 - i * i * 1.6}Z`, '#f2c25a', { edge: 2 });
  }), 0, 0, -0.2);
  // the blue one, close to: a door, a lamp and one step
  const home = put(card(4.6, 3.6, 170, (g) => {
    piece(g, rect(-190, -236, 380, 214), '#4a8fae', { edge: 6, fade: [190, 0, -190, 0, 'rgba(235,250,255,.3)', 'rgba(10,10,40,.45)'] });
    for (let y = -214; y < -30; y += 21) (g.strokeStyle = 'rgba(10,20,45,.4)'), (g.lineWidth = 2), g.beginPath(), g.moveTo(-190, y), g.lineTo(190, y), g.stroke();
    piece(g, 'M-226 -226L-150 -318L160 -322L228 -230Z', '#c9a45a', { edge: 6 });
    for (let i = 0; i < 26; i++) leaf(g, -196 + i * 15.6, -300 + (i % 3) * 14, 70, 10, 1.35 + rnd() * 0.45, ['#c9a45a', '#b0863f', '#dfbf74'][i % 3], { edge: 3 });
    piece(g, rect(-36, -186, 84, 164), '#2a211d', { edge: 6 });
    piece(g, rect(-164, -170, 84, 66), '#ffd873', { edge: 6 }), piece(g, rect(-124, -170, 5, 66), '#7a4f32', { edge: 2 });
    piece(g, rect(92, -166, 70, 60), '#ffd873', { edge: 6 });
    piece(g, rect(-62, -24, 136, 14, 2), '#a4703f', { edge: 5 }), piece(g, rect(-74, -12, 160, 16, 2), '#8a5a34', { edge: 5 });
  }), 0.4, 0, -1.3);
  root.add(home);
  // our boat on the beach, and the police launch that comes later
  const boat = put(canoe(3.4, '#8a5a34', { band: '#c79a5c' }), -1.6, -0.12, 1.05);
  boat.rotation.z = 0.05;
  const law = put(new T.Group(), 3.1, -0.05, -2.6);
  law.add(canoe(3.4, '#e6e2d2', { band: '#27506a', motor: 1, name: 'POLICÍA' }), put(halo(1.3, '#4f8fff', 1.2), 0.2, 1.0, 0.1));
  root.add(line, table, crowd, fire, hammock, boat, law);
  const flies = new Snow(50, 8, 3, 3, 0.05);
  flies.material.color.set('#e8ff9a');
  root.add(flies);
  const h = new T.HemisphereLight('#ffe9c0', '#7a5a3a', 1);
  root.add(h);
  const sun = key(root, '#ffc98a', 13, [5, 7, 7], [0, 0.7, -0.6], { angle: 0.75 }), glow = lamp(root, '#ff9440', 0, 0.1, 0.9, 1.7, 9), blue = lamp(root, '#5a8cff', 0, 3, 1.6, -1.2, 8);
  return {
    root,
    wide: [0.1, 1.2, 6.0],
    fog: (e) => (e.night ? ['#33406c', 8, 36] : e.day ? ['#d9e0b0', 11, 56] : e.dawn ? ['#e0b8a0', 9, 44] : ['#d99a74', 10, 48]),
    tick(dt, t, env) {
      const k = env.night ? 'night' : env.day ? 'day' : env.dawn ? 'dawn' : 'eve', dark = k === 'night' || k === 'eve';
      for (const q in skies) swap(skies[q], q === k);
      lit.forEach((m) => swap(m, dark)), unlit.forEach((m) => swap(m, !dark));
      for (const [m, v] of foul) slide(m, v, dt);
      swap(home, !!env.home), swap(line, !!env.line), swap(table, !!env.line), swap(crowd, !!env.crowd), swap(fire, !!env.fire), swap(hammock, !!env.hammock), swap(boat, !!env.beach), put(boat, env.beach === 2 ? 2.1 : -1.6, env.beach === 2 ? -0.05 : -0.12, env.beach === 2 ? -1.5 : 1.05), swap(law, !!env.police), swap(flies, k === 'night'), swap(jars, !env.hammock);
      flames.forEach((f, i) => flicker(f, t, i));
      if (k === 'night') flies.tick(dt * 0.25, t, 0);
      const q = 0.85 + ((Math.floor(t * 11) * 7) % 5) * 0.07;
      glow.intensity = env.fire ? 5.5 * q : 0;
      if (env.home) (glow.intensity = dark ? 3.4 : 1.6), glow.position.set(0.4, 1.4, 0.2);
      else glow.position.set(0.1, 0.9, 1.7);
      blue.intensity = env.police ? (Math.sin(t * 7) > 0 ? 9 : 2) : 0;
      h.intensity = k === 'night' ? 0.85 : k === 'day' ? 1.2 : 0.95;
      h.color.set(k === 'night' ? '#a4b0e4' : k === 'dawn' ? '#f0d8d0' : '#ffe9c0');
      sun.color.set(k === 'night' ? '#d0d8f4' : k === 'eve' ? '#ffb070' : k === 'dawn' ? '#ffcfb0' : '#ffe9b4');
      sun.intensity = k === 'night' ? 8.5 : k === 'day' ? 16 : 12;
    },
  };
}

// ---------- the tower at Puerto Lume ----------
function tower() {
  reseed(1009);
  const root = new T.Group();
  const fair = put(sky(30, 14, '#4aa3a8', '#ffd48a', '#ff9a5a', [-300, 640, 60]), 0, -3, -12), wet = put(sky(30, 14, '#26333f', '#465c62', '#7a8f86'), 0, -3, -12);
  const late = put(sky(30, 14, '#0c1732', '#20346a', '#55528a', [-260, 640, 34]), 0, -3, -12);
  root.add(late);
  root.add(fair, wet, put(ridge(20, 4, 60, '#3f7d62', { base: 0.3, trees: 36, tall: 100, tree: '#3f7d62', repeat: 1 }), 0, -1, -9));
  root.add(put(card(18, 1.6, 60, (g) => (piece(g, 'M-900 10L-900 -110L900 -110L900 10Z', '#d98a4e', { edge: 4 }), piece(g, 'M-900 -70L900 -60L900 -50L-900 -58Z', '#a5573a', { lift: 0 }))), 0, -0.6, -7));
  const rain = put(new Rain(420, 9, 5, 2), 0, -0.4, -3);
  root.add(rain);
  root.add(put(card(7.4, 3.4, 170, (g) => {
    const hole = 'M-250 -230L-250 -96L-20 -96L-20 -230ZM0 -230L0 -96L230 -96L230 -230Z';
    piece(g, new Path2D('M-370 -330L370 -330L370 10L-370 10Z' + hole), '#6f9a8c', { lift: 0, gouge: 0 });
    g.lineWidth = 11;
    g.strokeStyle = '#8a5a34';
    g.stroke(new Path2D(hole));
    g.lineWidth = 2;
    g.strokeStyle = INK;
    g.stroke(new Path2D(hole));
    piece(g, 'M-370 -86L370 -86L370 10L-370 10Z', '#4a6f68', { edge: 4 });
    piece(g, rect(262, -226, 74, 92, 2), '#f3ead0', { edge: 4 });
    for (let i = 0; i < 5; i++) piece(g, rect(270, -214 + i * 15, 58 - (i % 3) * 12, 4), '#7a6a5c', { lift: 0 });
    piece(g, rect(-338, -220, 60, 76, 2), '#e8b25a', { edge: 4 });
    piece(g, disc(-308, -184, 17), '#c8402f', { edge: 3 });
    piece(g, rect(-344, -300, 700, 12), '#8a5a34', { edge: 4 });
  }), 0, 0, -1.2));
  const fan = put(card(0.9, 0.9, 200, (g) => {
    for (let i = 0; i < 4; i++) (g.save(), g.rotate((i * Math.PI) / 2), piece(g, 'M-3 0Q-16 -34 4 -40Q14 -20 3 0Z', '#e8dcc0', { edge: 3 }), g.restore());
    piece(g, disc(0, 0, 5), '#c8402f', { edge: 3 });
  }, { ay: 0.45 }), 1.55, 1.6, -0.5);
  root.add(fan);
  root.add(put(card(4.6, 1.7, 260, (g) => {
    piece(g, 'M-220 0L-220 -78L220 -78L220 0Z', '#7a4f32', { edge: 6, fade: [0, -78, 0, 0, 'rgba(255,230,180,.25)', 'rgba(20,0,10,.6)'] });
    piece(g, rect(-228, -86, 456, 13, 2), '#a4703f', { edge: 5 });
    piece(g, rect(40, -148, 118, 62, 4), '#5b6a62', { edge: 5, fade: [40, 0, 158, 0, 'rgba(255,255,230,.3)', 'rgba(0,0,10,.5)'] });
    for (const [x, r] of [[66, 13], [100, 13]]) (piece(g, disc(x, -122, r), '#f3e6c0', { edge: 4 }), piece(g, `M${x} -122L${x + 8} -130L${x + 2} -120Z`, '#c8402f', { edge: 2 }));
    for (let i = 0; i < 4; i++) piece(g, disc(126 + (i % 2) * 15, -132 + (i >> 1) * 18, 5), ['#c8402f', '#e0b03e'][i % 2], { edge: 3 });
    for (let i = 0; i < 6; i++) piece(g, rect(54 + i * 9, -102, 6, 9), '#17110f', { edge: 0 });
    piece(g, 'M10 -86L16 -128L22 -127L18 -86Z', '#2c2a30', { edge: 4 });
    piece(g, disc(19, -132, 9, 11), '#2c2a30', { edge: 5 });
    for (const [x, a] of [[-170, -0.05], [-150, 0.08]]) (g.save(), g.translate(x, -88), g.rotate(a), piece(g, rect(-26, -6, 60, 7), '#f3ead0', { edge: 3 }), g.restore());
    piece(g, 'M-96 -86L-98 -110L-74 -110L-76 -86Z', '#c8402f', { edge: 4 });
    piece(g, disc(-70, -99, 6), '#0000', { edge: 4 });
  }), 0, 0, 0.42));
  const tell = put(halo(0.35, '#ff5a3a', 1.6), 1.41, 1.33, 0.5);
  root.add(tell);
  fill(root, '#f0e4c4', '#5a4a3c', 0.85);
  const sun = key(root, '#ffd59a', 13, [-3, 5, 6], [0, 1, -0.4], { angle: 0.6 }), desk = lamp(root, '#ffb060', 3, 1.2, 1.7, 1.2, 5);
  return {
    root,
    wide: [0.05, 1.18, 4.9],
    fog: (e) => (e.night ? ['#26345e', 8, 34] : e.rain ? ['#667a78', 8, 34] : ['#f2bd84', 9, 40]),
    tick(dt, t, env) {
      swap(late, !!env.night), swap(fair, !env.rain && !env.night), swap(wet, !!env.rain), swap(rain, !!env.rain);
      if (env.rain) rain.tick(dt, -1.2);
      fan.rotation.z = t * 6;
      tell.material.opacity = Math.sin(t * 3) > 0 ? 1 : 0.15;
      sun.color.set(env.night ? '#b9caf6' : env.rain ? '#b4c8c8' : '#ffd59a');
      sun.intensity = env.night ? 5 : env.rain ? 8 : 13;
      desk.intensity = env.night ? 9 : env.rain ? 6 : 3;
    },
  };
}
export const SETS = { creek, high, road, dark, landing, river, under, village, tower };
export { folk, swell, canoe, inside, flat, dirt, slide, flame, flicker, frame, pickup, hut, rockCard, DARK };
