// Things held up close, each on its own little table. PROPS[name](...words) gives a group about 1.7 wide and 1.1 high, standing on y = 0.
import { T, felt, wood, paint, metal, glow, ball, cyl, cone, pill, ring, box, tube, plane, group, put, sign, gift, star, canvas, print, rnd, mesh, HAND, DISPLAY, TEXT } from './felt.js';
import { Puppet, bigbook, horse } from './puppets.js';

// ---------- paper ----------
const K = 900; // dots to a unit
const leaf = (w, h, draw, o = {}) => {
  const t = canvas(Math.round(w * K), Math.round(h * K), (g, W, H) => {
    g.fillStyle = o.bg || '#f4e8cb';
    g.fillRect(0, 0, W, H);
    const r = rnd(o.seed || 3);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(120,80,40,${r() * 0.05})`; g.fillRect(r() * W, r() * H, 2 + r() * 16, 1.5); }
    draw(g, W, H);
  });
  return box2(w, h, print(t));
};
const box2 = (w, h, m) => { const o = group(plane(w, h, m, 0, 0, 0.006), box(w, h, 0.008, paint('#d8c9a8', 0.9), 0, 0, 0)); return o; };
const lean = (o, y, s = 1, rz = 0) => { o.position.y = y; o.rotation.set(-0.1, 0, rz); o.scale.setScalar(s); return o; };
// lines of writing, wrapped: returns the y it ended on
function write(g, text, x, y, w, px, o = {}) {
  g.font = `${px}px ${o.font || HAND}`;
  g.fillStyle = o.color || '#3a2a22';
  g.textAlign = o.align || 'left';
  g.textBaseline = 'alphabetic';
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      if (line && g.measureText(line + word).width > w) { g.fillText(line.trim(), o.align === 'center' ? x + w / 2 : x, y); y += px * (o.gap || 1.2); line = ''; }
      line += word + ' ';
    }
    g.fillText(line.trim(), o.align === 'center' ? x + w / 2 : x, y);
    y += px * (o.gap || 1.2);
  }
  return y;
}
// A page of the Naughty List: rules, a red margin, a name, and what they did
const listpage = (name, sub, lines, o = {}) => leaf(1.02, 1.02, (g, W, H) => {
  g.strokeStyle = 'rgba(90,130,170,.35)';
  g.lineWidth = 2;
  for (let y = 250; y < H; y += 74) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = 'rgba(190,60,50,.6)';
  g.beginPath(); g.moveTo(96, 0); g.lineTo(96, H); g.stroke();
  write(g, name, 124, 122, W, 78, { font: DISPLAY, color: '#7a2320' });
  if (sub) write(g, sub, 126, 184, W, 44, { color: '#7a6250' });
  let y = 306;
  for (const l of lines) y = write(g, l, 126, y, W - 180, o.px || 62, { gap: 74 / (o.px || 62) }) + (o.gap || 0);
  o.over?.(g, W, H);
});

// ---------- photographs: real puppets, seen through a white frame ----------
export const baby = () => group(ball(0.13, '#8fb6d8', 0, 0, 0, 1, 1.45, 0.85), ball(0.105, '#eac0a0', 0, 0.2, 0.035), ball(0.108, '#8fb6d8', 0, 0.215, -0.005, 1.08, 1.06, 0.95), ball(0.07, '#eac0a0', 0, 0.2, 0.075), ball(0.012, paint('#1a1216'), -0.032, 0.212, 0.142), ball(0.012, paint('#1a1216'), 0.032, 0.212, 0.142), ball(0.014, '#e08a74', 0, 0.185, 0.146), ball(0.03, '#b4763a', 0, 0.29, 0.085, 1.2, 0.5, 0.7), put(sign('D', 0.12, 0.12, { fg: '#f6ecd2' }), 0, -0.03, 0.118));
const someone = (who, x, y, s, a = {}) => { const p = new Puppet(who); p.place({ x: 0, up: 0, pose: 'stand', worn: '', hold: '', ...a }, true, { lift: () => 0, seat: 0.44, seated: 1 }); p.tick(0.1, 1, true, 0, a.gaze || 0, a.mood || 'warm', a.face || 0); for (let i = 0; i < 9; i++) p.tick(0.1, 1, true, 0, a.gaze || 0, a.mood || 'warm', a.face || 0); p.position.set(x, y, 0); p.scale.setScalar(s); p.traverse((o) => (o.castShadow = false)); return p; };
function photo(w, h, back, kids, note, rz = 0) {
  const hole = new T.Shape(), a = 2.4, y0 = -h / 2, y1 = h / 2;
  hole.moveTo(-w / 2 - 0.05, y0 - (note ? 0.17 : 0.05)).lineTo(w / 2 + 0.05, y0 - (note ? 0.17 : 0.05)).lineTo(w / 2 + 0.05, y1 + 0.05).lineTo(-w / 2 - 0.05, y1 + 0.05).closePath();
  const cut = new T.Path();
  cut.moveTo(-w / 2, y0).lineTo(-w / 2, y1).lineTo(w / 2, y1).lineTo(w / 2, y0).closePath();
  hole.holes.push(cut);
  // the cloth it lies on hides whatever stands outside the frame
  const cloth = new T.Shape(), hid = new T.Path();
  cloth.moveTo(-a, -a).lineTo(a, -a).lineTo(a, a).lineTo(-a, a).closePath();
  hid.moveTo(-w / 2 - 0.02, y0 - 0.02).lineTo(-w / 2 - 0.02, y1 + 0.02).lineTo(w / 2 + 0.02, y1 + 0.02).lineTo(w / 2 + 0.02, y0 - 0.02).closePath();
  cloth.holes.push(hid);
  const f = mesh(new T.ExtrudeGeometry(hole, { depth: 0.012, bevelEnabled: false }), paint('#f7f1e4', 0.6), 0, 0, 0.45), c = mesh(new T.ShapeGeometry(cloth), '#6a2f36', 0, 0, 0.44), b = plane(w * 2.4, h * 2.4, back, 0, 0, -0.62);
  const o = group(b, c, f, ...kids);
  if (note) o.add(put(sign(note, w * 0.9, 0.13, { font: HAND, fg: '#4a3a30' }), 0, y0 - 0.085, 0.47));
  o.rotation.z = rz;
  o.position.y = 0.56;
  o.userData.wide = 1;
  return o;
}
const wallpaper = (a, b) => print(canvas(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; for (let i = 0; i < 9; i++) g.fillRect(i * 30, 0, 12, 256); }));

const news = (title) => lean(leaf(1.3, 1.0, (g, W, H) => {
  write(g, 'THE DAILY RECORD', 0, 96, W, 84, { align: 'center', font: DISPLAY, color: '#2a201c' });
  g.fillStyle = '#2a201c';
  g.fillRect(50, 122, W - 100, 5); g.fillRect(50, 164, W - 100, 3);
  write(g, 'NEW YORK, DECEMBER          SNOW LATER          TWO DOLLARS', 0, 154, W, 26, { align: 'center', font: TEXT });
  let px = 140, end;
  g.font = `${px}px ${DISPLAY}`;
  const words = title.split(' '), cut = Math.ceil(words.length / 2), two = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
  while (Math.max(...two.map((t) => g.measureText(t).width)) > W - 110) g.font = `${(px -= 3)}px ${DISPLAY}`;
  end = write(g, two.join('\n'), 0, 190 + px * 0.9, W, px, { align: 'center', font: DISPLAY, color: '#17110f', gap: 1.05 });
  g.fillStyle = '#b9ad94';
  g.fillRect(60, end - px * 0.5, 470, H);
  g.fillStyle = '#7d7464'; // the picture that goes with it, in grey
  g.beginPath(); g.arc(295, end + 150, 74, 0, 7); g.fill(); g.fillRect(190, end + 225, 210, 400);
  g.beginPath(); g.moveTo(222, end + 100); g.lineTo(300, end - 30); g.lineTo(368, end + 100); g.fill();
  g.fillStyle = 'rgba(42,32,28,.5)';
  for (let y = end - px * 0.4; y < H - 24; y += 27) (g.fillRect(570, y, 250, 9), g.fillRect(860, y, 230 - ((y * 7) % 60), 9));
}, { bg: '#ece2cc' }), 0.55, 1, -0.03);
const letter = (text) => lean(leaf(0.86, 1.02, (g, W) => {
  g.strokeStyle = 'rgba(90,130,170,.3)'; g.lineWidth = 2;
  for (let y = 190; y < 900; y += 92) { g.beginPath(); g.moveTo(40, y); g.lineTo(W - 40, y); g.stroke(); }
  const y = write(g, 'Dear Santa,\n' + text, 70, 176, W - 130, 78, { color: '#3a5a9a', gap: 92 / 78 });
  g.fillStyle = '#d8a02c'; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * 0.628 - 1.571, q = i % 2 ? 26 : 60; g.lineTo(W - 150 + Math.cos(a) * q, y + 60 + Math.sin(a) * q); }
  g.fill();
}, { bg: '#fbf6ea' }), 0.55, 1, 0.03);
const screen = (text) => {
  const [who, what] = text.split(': ');
  const t = canvas(1200, 760, (g, W, H) => {
    g.fillStyle = '#1a0d10'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f7e6c0';
    let px = 150; do g.font = `${(px -= 4)}px ${DISPLAY}`; while (g.measureText(who).width > W - 120);
    g.textAlign = 'center'; g.fillText(who, W / 2, 230);
    g.fillStyle = '#ff7a5a'; g.fillRect(W / 2 - 220, 280, 440, 10);
    write(g, what, 70, 420, W - 140, 122, { align: 'center', color: '#ffd27a', gap: 1.05 });
    g.fillStyle = 'rgba(0,0,0,.28)';
    for (let i = 0; i < W; i += 8) g.fillRect(i, 0, 2, H);
    for (let i = 0; i < H; i += 8) g.fillRect(0, i, W, 2);
  });
  return put(group(box(1.86, 1.2, 0.1, paint('#15161e'), 0, 0, -0.07), plane(1.72, 1.09, new T.MeshBasicMaterial({ map: t, color: new T.Color(1.5, 1.5, 1.5) }), 0, 0, 0)), 0, 0.56, 0, -0.1);
};
const doorlock = (body, extra) => group(box(2.6, 1.9, 0.1, wood('#6e2f28'), 0, 0.55, -0.12), box(0.05, 1.9, 0.14, wood('#4e201c'), 0.75, 0.55, -0.12), box(0.3, 0.72, 0.05, body, 0, 0.52, -0.04), ball(0.12, body, 0, 0.73, 0.08), cyl(0.035, 0.035, 0.1, body, 0, 0.73, 0.0, 1.571), cyl(0.09, 0.09, 0.04, body, 0, 0.36, 0, 1.571), cyl(0.024, 0.024, 0.05, paint('#15100d'), 0, 0.375, 0.01, 1.571), box(0.02, 0.07, 0.05, paint('#15100d'), 0, 0.34, 0.01), extra);
const santaface = (g, x, y, r) => { g.fillStyle = '#e8b8a0'; g.beginPath(); g.arc(x, y, r * 0.72, 0, 7); g.fill(); g.fillStyle = '#f7f3ea'; for (let i = 0; i < 11; i++) { const a = 0.2 + i * 0.275; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.72, y + 0.12 * r + Math.sin(a) * r * 0.8, r * 0.3, 0, 7); g.fill(); } g.fillStyle = '#b32d2b'; g.beginPath(); g.moveTo(x - r * 0.8, y - r * 0.32); g.quadraticCurveTo(x, y - r * 1.7, x + r * 1.15, y - r * 0.7); g.lineTo(x + r * 0.8, y - r * 0.32); g.fill(); g.fillStyle = '#f7f3ea'; g.beginPath(); g.roundRect(x - r * 0.9, y - r * 0.52, r * 1.8, r * 0.3, r * 0.15); g.fill(); g.beginPath(); g.arc(x + r * 1.15, y - r * 0.68, r * 0.17, 0, 7); g.fill(); g.fillStyle = '#1d1512'; g.beginPath(); g.arc(x - r * 0.25, y - r * 0.02, r * 0.07, 0, 7); g.arc(x + r * 0.25, y - r * 0.02, r * 0.07, 0, 7); g.fill(); };

export const PROPS = {
  file: () => lean(listpage('DOYLE, FRANK', 'New York', ['Works on Christmas Day. Every year.', 'Has a son.', 'Doesn’t know.']), 0.54, 1, 0.02),
  krollpage: () => lean(listpage('KROLL, VIVIAN', 'Age six', ['Wrote to Santa for her mother to get well.', 'Got a doll.', 'Cut off its hair.']), 0.54, 1, 0.02),
  tinypage: () => lean(listpage('TINY', 'also: Doyle', ['Took the List.', 'Read it out loud to a taxi driver, a ship’s captain, four hundred people in a line, and a woman who did not ask.', 'Meant well.']), 0.54, 1, 0.02),
  deepage: () => lean(listpage('MORALES, DEE', 'Christmas Eve, eleven years ago', ['Sat outside the school in the cab, crying.', 'Didn’t drive.']), 0.54, 1, -0.02),
  carolpage: () => lean(listpage('DOYLE, CAROL', 'Brooklyn', ['Lies to her friends.', 'Says he’s travelling.', 'Lays a place for him anyway.']), 0.54, 1, 0.02),
  crossed: () => lean(listpage('HAZEL', 'Department of Lists', ['Told Tiny he was tall because of vegetables.'], { over: (g, W) => { g.strokeStyle = '#2f4470'; g.lineWidth = 9; g.lineCap = 'round'; for (const [y, w] of [[288, 780], [362, 250]]) { g.beginPath(); g.moveTo(116, y); g.bezierCurveTo(300, y - 16, 480, y + 14, 116 + w, y - 5); g.stroke(); } } }), 0.54, 1, 0.02),
  rubbing: () => { const p = lean(listpage('DOYLE, FRANK', 'New York', ['Works on Christmas Day.', 'Never rang An'], { over: (g) => { g.fillStyle = 'rgba(244,232,203,.86)'; g.fillRect(330, 330, 400, 66); g.fillStyle = 'rgba(160,140,120,.35)'; for (let i = 0; i < 30; i++) g.fillRect(320 + ((i * 53) % 480), 330 + ((i * 37) % 90), 26, 3); } }), 0.54), e = eraser(0.42); p.add(e); p.userData.live = (t) => { e.position.set(0.02 + Math.sin(t * 7) * 0.16, 0.12 + Math.sin(t * 1.1) * 0.03, 0.08); e.rotation.z = 0.4 + Math.sin(t * 7) * 0.08; }; return p; },
  contract: () => lean(leaf(0.86, 1.08, (g, W, H) => { write(g, 'Page 41', 0, 84, W, 48, { align: 'center', color: '#7a6250' }); g.fillStyle = 'rgba(50,40,36,.45)'; for (let y = 130; y < H - 60; y += 27) if (y < 390 || y > 640) g.fillRect(70, y, W - 140 - ((y * 13) % 120), 8); g.fillStyle = 'rgba(240,190,70,.55)'; g.fillRect(52, 420, W - 104, 196); write(g, '“Everything under the ice.”', 60, 506, W - 120, 82, { align: 'center', color: '#2a1d18' }); }), 0.56, 1, 0.02),
  letter, news, screen,
  noteback: (text) => group(put(horse(), -0.5, 0.1, -0.05, 0.4, 0.86), lean(leaf(0.92, 0.76, (g, W) => write(g, text, 60, 200, W - 110, 96, { color: '#3f7f58', gap: 1.25 }), { bg: '#fbf6ea' }), 0.48, 1, 0.04).translateX(0.44)),
  card: () => lean(leaf(1.36, 0.92, (g, W, H) => { write(g, 'Christmas is on the twenty-seventh this year. We had some catching up to do.', 60, 180, W * 0.52, 82, { color: '#7a2320', gap: 1.25 }); write(g, 'Tiny + Dad', 60, 720, W, 74, { color: '#2f4470' }); santaface(g, W - 260, 400, 150); g.strokeStyle = '#c0a878'; g.lineWidth = 5; g.beginPath(); g.moveTo(W * 0.6, 60); g.lineTo(W * 0.6, H - 60); g.stroke(); }, { bg: '#fbf4e0' }), 0.53, 1, -0.02),
  map: () => { const m = lean(leaf(1.45, 1.02, (g, W, H) => { g.fillStyle = '#a8cbe0'; g.fillRect(0, 0, W, H); g.fillStyle = '#efe0b8'; g.beginPath(); g.moveTo(210, 0); g.lineTo(420, 0); g.lineTo(330, 700); g.lineTo(200, H); g.lineTo(120, H); g.closePath(); g.fill(); g.beginPath(); g.moveTo(560, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(420, H); g.lineTo(480, 400); g.closePath(); g.fill(); g.strokeStyle = '#cdb888'; g.lineWidth = 7; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(560, 60 + i * 80); g.lineTo(W, 130 + i * 80); g.moveTo(600 + i * 66, 0); g.lineTo(540 + i * 70, H); g.stroke(); } write(g, 'MANHATTAN', 212, 330, 200, 34, { font: DISPLAY, color: '#a08a5a' }); write(g, 'BROOKLYN', 640, 170, 500, 92, { font: DISPLAY, color: '#b08a4a' }); write(g, 'number 41', 700, 700, 500, 70, { color: '#7a2320' }); }), 0.55, 1, -0.03); m.add(put(group(box(0.44, 0.16, 0.03, paint('#b8302a', 0.4), 0, 0, 0), sign('DAD', 0.3, 0.13, { fg: '#f6e8c4' }).translateZ(0.022)), 0.3, -0.06, 0.09), cyl(0.012, 0.004, 0.16, metal(), 0.3, -0.16, 0.06)); return m; },
  book: () => lean(put(bigbook(), 0, 0, 0, -0.35, 1.12), 0.54, 1.12, 0).rotateY(-0.35),
  rubber: () => put(eraser(1), 0, 0.42, 0, 0.35),
  lockjam: () => doorlock(metal('#c9a040', 0.3), group(ball(0.075, paint('#e8842c', 0.12), 0, 0.345, 0.035, 1, 1.2, 0.6), pill(0.026, 0.13, paint('#e8842c', 0.12), 0.01, 0.23, 0.02), ball(0.036, paint('#e8842c', 0.12), 0.01, 0.15, 0.03), ball(0.015, paint('#c8601c', 0.2), -0.02, 0.37, 0.075))),
  bellbutton: () => { const f = group(pill(0.12, 0.5, '#3f8a5a', 0, 0, 0.42, 1.571), ball(0.13, '#f4ead2', 0, 0, 0.12, 0.95, 0.95, 1.2)), o = group(box(2.6, 1.9, 0.1, print(canvas(512, 384, (g) => { g.fillStyle = '#8a4a38'; g.fillRect(0, 0, 512, 384); g.fillStyle = '#b89a80'; for (let j = 0; j < 10; j++) { g.fillRect(0, j * 38, 512, 5); for (let i = 0; i < 6; i++) g.fillRect(i * 90 + (j % 2) * 45, j * 38, 5, 38); } })), 0, 0.55, -0.12), box(0.5, 0.86, 0.06, metal('#c9a040'), 0, 0.55, -0.04), still(cyl(0.12, 0.12, 0.05, glow('#ffcf80', 1.6), 0, 0.7, 0.01, 1.571)), put(sign('DOYLE', 0.4, 0.16, { bg: '#f6ecd4', fg: '#3a2a22' }), 0, 0.34, 0.0), f); o.userData.live = (t) => f.position.set(0.05, 0.7, 0.12 + Math.max(0, 0.5 - t * 0.7)); return o; },
  parcel: () => { const w = wood('#a9763f'), o = group(); for (let i = 0; i < 5; i++) o.add(box(1.9, 0.25, 0.08, w, 0, 0.05 + i * 0.27, -0.08)); o.add(lean(leaf(1.16, 0.62, (g, W) => { write(g, 'TO:', 40, 88, W, 56, { color: '#7a2320' }); write(g, 'The Biggest Toy Shop in New York', 40, 200, W - 90, 98, { gap: 1.12, color: '#2f4470' }); write(g, 'FROM: a friend', 40, 500, W, 54, { color: '#7a6250' }); }, { bg: '#f6ecd4' }), 0.58, 1, -0.03).translateZ(0.02), put(sign('FRAGILE', 0.52, 0.16, { fg: '#b8302a' }), -0.6, 1.04, 0.0), ring(0.13, 0.012, '#7a2320', 0.72, 0.95, -0.02)); return o; },
  post: () => group(...[[-0.62, 0, 1], [0.0, -0.15, 1.15], [0.66, 0, 0.95]].map(([x, z, s], i) => put(group(ball(0.32, ['#a8713c', '#b98248', '#96653a'][i], 0, 0.28, 0, 1, 1, 0.8), cyl(0.09, 0.17, 0.2, '#a8713c', 0, 0.62, 0), ring(0.1, 0.02, '#e8dcc4', 0, 0.58, 0, 1.571), i === 1 ? put(sign('NEW YORK', 0.44, 0.13, { fg: '#fbf1d8' }), 0, 0.32, 0.268) : null), x, 0, z, 0, s)), put(gift(0.34, 0.26, 0.3), -0.25, 0, 0.42, 0.3), put(gift(0.26, 0.3, 0.26, '#3f7f58'), 0.36, 0, 0.44, -0.3), put(sign('LAST POST  MIDNIGHT', 1.5, 0.2, { bg: '#2a4a6a', fg: '#f6ecd4' }), 0, 1.02, -0.2)),
  sign: () => put(group(box(1.9, 0.7, 0.1, paint('#2f5a48', 0.4), 0, 0, 0), box(1.98, 0.05, 0.14, metal('#d8b45a'), 0, 0.36, 0), box(1.98, 0.05, 0.14, metal('#d8b45a'), 0, -0.36, 0), put(sign('DOYLE & SON', 1.75, 0.38, { fg: '#f6e8c4' }), 0, 0.1, 0.055), put(sign('BOOKS', 0.8, 0.2, { fg: '#f0c860' }), 0, -0.2, 0.055)), 0, 0.55, 0, 0.08),
  window: () => { const m = paint('#f2f1f4', 0.35), dummy = (x) => put(group(cyl(0.09, 0.13, 0.42, m, 0, 0.52, 0), ball(0.075, m, 0, 0.86, 0, 0.85, 1.15, 0.9), cyl(0.028, 0.028, 0.1, m, 0, 0.76, 0), cyl(0.045, 0.03, 0.34, m, 0, 0.16, 0)), x, 0, -0.2); return group(box(2.1, 1.3, 0.05, paint('#fbfbfd', 0.4), 0, 0.62, -0.5), box(2.1, 0.05, 0.9, paint('#e6e6ec', 0.2), 0, -0.02, 0), dummy(-0.66), dummy(0.7), group(box(0.4, 0.5, 0.2, paint('#e8dcf4', 0.1), 0, 0.27, 0), box(0.14, 0.12, 0.14, metal('#d8b45a'), 0, 0.6, 0), put(sign('mood', 0.32, 0.13, { fg: '#7a5a98' }), 0, 0.26, 0.105)), box(2.24, 0.1, 0.12, metal('#c9a040'), 0, 1.24, 0.2), box(0.1, 1.3, 0.12, metal('#c9a040'), -1.08, 0.6, 0.2), box(0.1, 1.3, 0.12, metal('#c9a040'), 1.08, 0.6, 0.2)); },
  chair: () => group(box(2.1, 1.3, 0.05, '#2a3452', 0, 0.62, -0.5), box(2.1, 0.05, 0.9, wood('#7a4c2a'), 0, -0.02, 0), box(0.5, 0.16, 0.42, '#a8443a', -0.1, 0.24, -0.1), box(0.52, 0.56, 0.12, '#a8443a', -0.1, 0.44, -0.3), box(0.1, 0.24, 0.42, '#a8443a', -0.38, 0.34, -0.1), box(0.1, 0.24, 0.42, '#a8443a', 0.18, 0.34, -0.1), cyl(0.014, 0.014, 0.8, metal('#c9a040'), 0.55, 0.42, -0.2), cone(0.15, 0.17, glow('#ffd48a', 1.3), 0.55, 0.88, -0.2), cyl(0.12, 0.09, 0.3, wood('#8a5a34'), 0.55, 0.14, 0.14), cyl(0.09, 0.05, 0.06, paint('#f4efe4'), 0.55, 0.32, 0.14), cyl(0.08, 0.08, 0.01, paint('#d8782c'), 0.55, 0.352, 0.14), box(2.24, 0.1, 0.12, metal('#c9a040'), 0, 1.24, 0.2), box(0.1, 1.3, 0.12, metal('#c9a040'), -1.08, 0.6, 0.2), box(0.1, 1.3, 0.12, metal('#c9a040'), 1.08, 0.6, 0.2)),
  shelf: () => { const o = group(...[0.02, 0.56].map((y) => box(2.0, 0.05, 0.4, metal('#7c8692', 0.4), 0, y, 0))), c = ['#a8713c', '#c9925a', '#8a5a34']; for (let i = 0; i < 4; i++) o.add(put(group(ball(0.12, c[i % 3], 0, 0.12, 0), ball(0.095, c[i % 3], 0, 0.3, 0), ball(0.035, c[i % 3], -0.07, 0.38, 0), ball(0.035, c[i % 3], 0.07, 0.38, 0), ball(0.012, paint('#1a1216'), -0.035, 0.32, 0.085), ball(0.012, paint('#1a1216'), 0.035, 0.32, 0.085), box(0.13, 0.08, 0.005, paint('#f6ecd4'), 0.08, 0.1, 0.125, 0, 0, 0.2)), -0.72 + i * 0.48, 0.045, 0)); o.add(put(horse(), -0.6, 0.59, 0, 0.3, 0.42), put(gift(0.3, 0.26, 0.24, '#3f7f58'), 0.0, 0.59, 0), put(gift(0.24, 0.2, 0.24), 0.55, 0.59, 0), put(sign('TOY DRIVE  NOVEMBER', 1.4, 0.16, { bg: '#f3e6c8', fg: '#a8302a' }), 0, 0.53, 0.215)); return o; },
  blocks: () => group(...[['D', '#c8322c', -0.5, 0, 0.1], ['A', '#4a78a8', -0.05, 0, -0.12], ['D', '#e0a838', 0.42, 0, 0.12], ['1', '#3f7f58', -0.14, 0.34, 0.2]].map(([t, c, x, y, r]) => put(group(box(0.32, 0.32, 0.32, wood('#e6cfa0'), 0, 0.16, 0), box(0.25, 0.25, 0.33, wood(c), 0, 0.16, 0), put(sign(t, 0.22, 0.22, { fg: '#fbf1d8' }), 0, 0.16, 0.17)), x, y, 0.1, r, 1.05)), put(ball(0.1, '#c8322c', 0, 0.1, 0), 0.82, 0.1, 0.2)),
  scatter: () => { const o = group(box(4, 0.1, 1.8, '#e9eef6', 0, -0.05, 0)), r = rnd(31), c = ['#b8332e', '#3f7f58', '#e0a838', '#4a78a8']; for (let i = 0; i < 8; i++) { const p = put(gift(0.3 + r() * 0.16, 0.2 + r() * 0.14, 0.26, c[i % 4]), -1 + i * 0.29, -0.03 + r() * 0.05, (i % 3) * 0.24 - 0.3, r() * 3); p.rotation.z = (r() - 0.5) * 0.9; o.add(p); } o.add(...Array.from({ length: 7 }, (_, i) => cyl(0.012, 0.016, 0.7, '#c9a860', -1.1 + i * 0.36, 0.3, -0.65, 0, 0, (r() - 0.5) * 0.5)), put(horse(), 0.32, 0.12, 0.5, 0.5, 0.45)); o.children.at(-1).rotation.z = 1.2; return o; },
  photo: () => photo(1.05, 0.84, wallpaper('#d8c088', '#c9ae72'), [someone('YOUNG', -0.23, -0.98, 0.72, { mood: 'joy' }), someone('ANNA', 0.22, -1.04, 0.72, { mood: 'joy' })], 'Tiny’s mum and dad', -0.04),
  photo2: () => photo(1.15, 0.84, wallpaper('#8a2f36', '#7a282f'), [someone('FRANK', -0.24, -0.82, 0.66, { mood: 'warm' }), someone('TINY', 0.25, -0.98, 0.66, { mood: 'joy' })], 'Same time next year', 0.03),
  firstphoto: () => photo(1.05, 0.84, wallpaper('#5c2a30', '#6e343a'), [someone('SANTA', 0, -1.1, 0.82, { pose: 'carry', mood: 'shock' }), put(baby(), 0.06, -0.06, 0.32, -0.1, 0.86)], 'The first morning', -0.03),
  album: () => photo(1.3, 0.84, wallpaper('#8a5a34', '#7c5030'), [[-0.42, 0.24], [-0.08, 0.36], [0.36, 0.54]].map(([x, s], i) => someone('TINY', x, -0.42, s, { mood: ['joy', 'warm', 'joy'][i], pose: i === 1 ? 'up' : 'stand' })), 'Four. Nine. Fifteen. Still too tall for the door', 0.02),
};
const still = (o) => (o.traverse((x) => (x.castShadow = false)), o);
function eraser(s) { return put(group(box(0.86, 0.36, 0.34, felt('#e8909c', 0.5), 0.06, 0, 0), box(0.4, 0.375, 0.355, paint('#3a5a8a', 0.7), 0.3, 0, 0), put(sign('ERASER', 0.34, 0.12, { fg: '#f6ecd4' }), 0.3, 0, 0.183), ball(0.17, felt('#d47e8c', 0.5), -0.36, -0.04, 0, 0.5, 0.95, 0.95)), 0, 0, 0, 0, s); }

// The table they are shown on: one set, whatever the thing is
export function table(name, args) {
  const root = group(box(9, 0.1, 5, wood('#5c3b26'), 0, -0.1, 0), plane(12, 7, '#24493a', 0, 1.6, -1.6));
  const it = PROPS[name](...args), rig = group(it);
  root.add(rig);
  const own = it.userData;
  return { root, bg: '#1c3a2e', wide: [0, 0.53, 3.05], prop: 1, light: { hemi: ['#e8d4b4', '#5c4030', 1.15], key: ['#ffe2b4', 2.3, [2.4, 4.5, 5]], rim: ['#9ab4e8', 0.9, [-4, 3, -1]] }, tick(dt, t) { this.age = (this.age || 0) + dt; if (own.live) own.live(this.age); if (!own.wide) rig.rotation.y = Math.sin(this.age * 0.7) * 0.05; } };
}
