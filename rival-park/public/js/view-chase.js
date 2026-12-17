// Rival Park - DASH BANDIT (pictures). The big screen is split: one window per Ranger, each with its own fog.
// The Bandit's phone shows the whole maze and what every Ranger can see.
// Look: a cut-paper collage of an autumn park. Everything is a sheet of construction paper with a shadow under it:
// torn floor sheets, scissor-cut hedges, paper-puppet animals with a white sticker edge, ink-stamp paw prints,
// confetti scraps, and labels that are taped or stitched on. The fog is a sheet of vellum with a hole cut in it.
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  // the paper drawer: rust, mustard, cream, moss and one inky navy
  const INK = '#1f2a44', DESK = '#18213a', CREAM = '#f4ead2', WHITE = '#fffaf0', KRAFT = '#c7a06b';
  const RUST = '#c4552d', RUSTD = '#8f3a1e', RED = '#d4432c', MUST = '#e3a72b', MOSS = '#71883a', MOSSD = '#465a29', MOSSL = '#a9b85c', SLATE = '#b4c5d2';
  const SHADOW = 'rgba(20,26,44,0.3)';
  const ZFLOOR = ['#f4ead2', '#efc6ad', '#b9cad6', '#f2da8e', '#cbd5a2'];       // plaza, red, blue, yellow, green
  const ZCOL = ['#f4ead2', '#c4552d', '#3f5f8a', '#e3a72b', '#71883a'];
  const ZTREE = [['#a8763a', '#d9b36a', '#f0dcae'], ['#8f3a1e', '#c4552d', '#e58256'], ['#27364f', '#3f5f8a', '#7d9cc0'], ['#b87f14', '#e3a72b', '#f5d272'], ['#465a29', '#7d9440', '#b7c66c']];
  const BANDIT = '#ff6a3d', BCOL = '#d65a2a';
  const TS = 64;
  const FONT = 'Rockwell, "Roboto Slab", "Rockwell Nova", "DejaVu Serif", Georgia, "Times New Roman", serif';
  const font = (px) => '700 ' + Math.max(6, Math.round(px)) + 'px ' + FONT;
  const hash = D.hash;

  function mul(seed) { let a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // ---------------------------------------------------------------- paper shapes (each only makes a path)
  function torn(c, x, y, w, h, seed, step, amp) {
    const r = mul(seed), E = [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]];
    c.beginPath();
    for (const e of E) {
      const len = Math.hypot(e[2] - e[0], e[3] - e[1]), n = Math.max(2, Math.round(len / step)), nx = -(e[3] - e[1]) / len, ny = (e[2] - e[0]) / len;
      for (let i = 0; i < n; i++) { const f = i / n, j = i ? (r() - 0.5) * 2 * amp : 0; c.lineTo(e[0] + (e[2] - e[0]) * f + nx * j, e[1] + (e[3] - e[1]) * f + ny * j); }
    }
    c.closePath();
  }
  function cut(c, x, y, w, h, seed, j) {
    const r = mul(seed);
    c.beginPath(); c.moveTo(x + (r() - 0.5) * j, y + (r() - 0.5) * j); c.lineTo(x + w + (r() - 0.5) * j, y + (r() - 0.5) * j);
    c.lineTo(x + w + (r() - 0.5) * j, y + h + (r() - 0.5) * j); c.lineTo(x + (r() - 0.5) * j, y + h + (r() - 0.5) * j); c.closePath();
  }
  function scallop(c, x, y, r, n, rot, d) {
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const a1 = rot + i * TAU / n, am = a1 - TAU / n / 2, r0 = r * (1 - d), r1 = r * (1 + d * 1.6);
      if (!i) c.moveTo(x + Math.cos(a1) * r0, y + Math.sin(a1) * r0);
      else c.quadraticCurveTo(x + Math.cos(am) * r1, y + Math.sin(am) * r1, x + Math.cos(a1) * r0, y + Math.sin(a1) * r0);
    }
    c.closePath();
  }
  function burst(c, x, y, r, n, rot, k) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath();
  }
  function leaf(c, x, y, s, rot) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    c.beginPath(); c.moveTo(x - cs * s, y - sn * s);
    c.quadraticCurveTo(x + sn * s * 0.75, y - cs * s * 0.75, x + cs * s, y + sn * s);
    c.quadraticCurveTo(x - sn * s * 0.75, y + cs * s * 0.75, x - cs * s, y - sn * s); c.closePath();
  }
  // fill the current path twice: a hard shadow, then the paper
  function lay(c, fill, dx, dy, sh) { c.save(); c.translate(dx, dy); c.fillStyle = sh || SHADOW; c.fill(); c.restore(); c.fillStyle = fill; c.fill(); }

  // ---------------------------------------------------------------- paper grain (made once, used as patterns)
  let grainCv = null, hatchCv = null;
  function makeGrain() {
    const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const c = cv.getContext('2d'), r = mul(77);
    for (let i = 0; i < 900; i++) {
      const x = r() * n, y = r() * n, a = r() * TAU, l = 2 + r() * 9, lt = r() > 0.5;
      c.strokeStyle = lt ? 'rgba(255,252,240,' + (0.04 + r() * 0.08) + ')' : 'rgba(70,50,30,' + (0.04 + r() * 0.07) + ')';
      c.lineWidth = 0.6 + r() * 0.7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 3, y + Math.sin(a) * l * 0.5 + (r() - 0.5) * 3, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
    for (let i = 0; i < 700; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255,252,240,0.09)' : 'rgba(60,40,20,0.07)'; c.fillRect(r() * n, r() * n, 1.2, 1.2); }
    return cv;
  }
  function makeHatch() {
    const n = 14, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const c = cv.getContext('2d'); c.strokeStyle = 'rgba(31,42,68,0.1)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(-2, n + 2); c.lineTo(n + 2, -2); c.moveTo(-2, 2); c.lineTo(2, -2); c.moveTo(n - 2, n + 2); c.lineTo(n + 2, n - 2); c.stroke();
    return cv;
  }

  // ---------------------------------------------------------------- the park, baked once
  function bakePark(ts, G) {
    const g = G.MAP;
    const cv = document.createElement('canvas'); cv.width = g.w * ts; cv.height = g.h * ts;
    const c = cv.getContext('2d'), Wp = cv.width, Hp = cv.height, mx = g.w / 2 * ts, my = g.h / 2 * ts, o = ts;
    c.fillStyle = ZFLOOR[0]; c.fillRect(0, 0, Wp, Hp);
    // four big sheets of patterned craft paper, torn by hand and overlapped
    const sheets = [[4, mx, my, Wp + o - mx, Hp + o - my], [3, -o, my, mx + o, Hp + o - my], [2, mx, -o, Wp + o - mx, my + o], [1, -o, -o, mx + o, my + o]];
    for (const s of sheets) {
      const z = s[0];
      c.save(); c.shadowColor = 'rgba(40,30,20,0.35)'; c.shadowBlur = ts * 0.14; c.shadowOffsetX = ts * 0.05; c.shadowOffsetY = ts * 0.09;
      torn(c, s[1] - ts * 0.09, s[2] - ts * 0.09, s[3] + ts * 0.18, s[4] + ts * 0.18, z * 31, ts * 0.22, ts * 0.07); c.fillStyle = WHITE; c.fill(); c.restore();
      torn(c, s[1], s[2], s[3], s[4], z * 57, ts * 0.3, ts * 0.06); c.fillStyle = ZFLOOR[z]; c.fill();
      c.save(); c.clip(); c.strokeStyle = c.fillStyle = 'rgba(255,252,240,0.24)'; c.lineWidth = ts * 0.05;
      if (z === 1) { c.beginPath(); for (let d = -Hp; d < Wp; d += ts * 0.5) { c.moveTo(s[1] + d, s[2]); c.lineTo(s[1] + d + Hp, s[2] + Hp); } c.stroke(); }
      else if (z === 2) { for (let y = 0; y < s[4]; y += ts * 0.5) for (let x = (y / (ts * 0.5)) % 2 ? ts * 0.25 : 0; x < s[3]; x += ts * 0.5) { c.beginPath(); c.arc(s[1] + x, s[2] + y, ts * 0.065, 0, TAU); c.fill(); } }
      else if (z === 3) { c.beginPath(); for (let y = 0; y < s[4]; y += ts * 0.5) { c.moveTo(s[1], s[2] + y); c.lineTo(s[1] + s[3], s[2] + y); } for (let x = 0; x < s[3]; x += ts * 0.5) { c.moveTo(s[1] + x, s[2]); c.lineTo(s[1] + x, s[2] + s[4]); } c.globalAlpha = 0.7; c.stroke(); }
      else { c.beginPath(); for (let y = 0, r = 0; y < s[4]; y += ts * 0.5, r++) for (let x = r % 2 ? ts * 0.3 : 0; x < s[3]; x += ts * 0.6) { c.moveTo(s[1] + x + ts * 0.1, s[2] + y); c.arc(s[1] + x, s[2] + y, ts * 0.1, 0, TAU); } c.stroke(); }
      c.restore();
    }
    // the plaza: a cream sheet on top, inlaid with paving squares and a paper rosette
    c.save(); c.shadowColor = 'rgba(40,30,20,0.38)'; c.shadowBlur = ts * 0.16; c.shadowOffsetX = ts * 0.05; c.shadowOffsetY = ts * 0.1;
    const left = (g.w - 9) / 2, top = (g.h - 7) / 2;
    torn(c, left * ts, top * ts, 9 * ts, 7 * ts, 91, ts * 0.22, ts * 0.07); c.fillStyle = WHITE; c.fill(); c.restore();
    torn(c, (left + 0.1) * ts, (top + 0.1) * ts, 8.8 * ts, 6.8 * ts, 92, ts * 0.3, ts * 0.05); c.fillStyle = ZFLOOR[0]; c.fill();
    for (let y = top; y < top + 7; y++) for (let x = left; x < left + 9; x++) {
      cut(c, (x + 0.1) * ts, (y + 0.1) * ts, ts * 0.8, ts * 0.8, x * 40 + y, ts * 0.09);
      c.fillStyle = (x + y) % 2 ? '#eadcb9' : '#e4d3ab'; c.fill();
    }
    scallop(c, mx, my, ts * 1.25, 14, 0, 0.07); lay(c, '#ecd49a', ts * 0.03, ts * 0.05, 'rgba(60,40,20,0.22)');
    scallop(c, mx, my, ts * 0.85, 10, 0.3, 0.08); lay(c, '#e2b866', ts * 0.03, ts * 0.05, 'rgba(60,40,20,0.22)');
    c.fillStyle = '#f0dcae'; D.star(c, mx, my, ts * 0.5, -Math.PI / 2, 8); c.fill();
    // fallen leaves
    const LC = [RUST, MUST, RUSTD, '#b8792a', MOSS];
    for (let y = 1; y < g.h - 1; y++) for (let x = 1; x < g.w - 1; x++) {
      if (g.solid(x, y) || g.tag[y * g.w + x]) continue;
      for (let i = 0; i < 2; i++) {
        if (hash(x * 3 + i * 17, y * 7 + i) < 0.8) continue;
        leaf(c, (x + 0.15 + hash(x + i, y * 5) * 0.7) * ts, (y + 0.15 + hash(x * 5, y + i + 3) * 0.7) * ts, ts * (0.09 + hash(x, y + i) * 0.06), hash(x * 9 + i, y * 2) * TAU);
        lay(c, LC[(hash(x * 13 + i, y * 11) * LC.length) | 0], ts * 0.02, ts * 0.035, 'rgba(60,40,20,0.25)');
      }
    }
    // mud: torn scraps of corrugated card
    const seen = new Uint8Array(g.w * g.h);
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (g.tag[y * g.w + x] !== 1 || seen[y * g.w + x]) continue;
      let w = 0, h = 0; while (x + w < g.w && g.tag[y * g.w + x + w] === 1) w++; while (y + h < g.h && g.tag[(y + h) * g.w + x] === 1) h++;
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) seen[yy * g.w + xx] = 1;
      const X = x * ts, Y = y * ts, Wm = w * ts, Hm = h * ts;
      c.save(); c.shadowColor = 'rgba(40,30,20,0.4)'; c.shadowBlur = ts * 0.1; c.shadowOffsetX = ts * 0.04; c.shadowOffsetY = ts * 0.08;
      torn(c, X - ts * 0.1, Y - ts * 0.1, Wm + ts * 0.2, Hm + ts * 0.2, x * 7 + y, ts * 0.2, ts * 0.07); c.fillStyle = '#e9d6b0'; c.fill(); c.restore();
      torn(c, X - ts * 0.02, Y - ts * 0.02, Wm + ts * 0.04, Hm + ts * 0.04, x * 9 + y, ts * 0.24, ts * 0.06); c.fillStyle = '#8c5d39'; c.fill();
      c.save(); c.clip(); c.strokeStyle = 'rgba(60,34,16,0.4)'; c.lineWidth = ts * 0.07;
      c.beginPath(); for (let yy = Y + ts * 0.1; yy < Y + Hm; yy += ts * 0.2) { c.moveTo(X - ts, yy); c.lineTo(X + Wm + ts, yy); } c.stroke();
      const r = mul(x * 3 + y);
      for (let i = 0; i < w * h; i++) { torn(c, X + r() * (Wm - ts * 0.7), Y + r() * (Hm - ts * 0.5), ts * (0.4 + r() * 0.4), ts * (0.25 + r() * 0.25), i + x, ts * 0.12, ts * 0.04); c.fillStyle = 'rgba(84,50,26,0.75)'; c.fill(); }
      c.restore();
    }
    // hedges: scissor-cut moss paper, two layers, then leaf clumps and trees stacked on top
    const jx = (x, y) => (hash(x * 7 + 1, y * 13 + 5) - 0.5) * ts * 0.16, jy = (x, y) => (hash(x * 11 + 3, y * 5 + 9) - 0.5) * ts * 0.16;
    const mh = (x, y) => (hash(x * 3 + 11, y * 5 + 2) - 0.5) * ts * 0.12, mv = (x, y) => (hash(x * 5 + 7, y * 3 + 19) - 0.5) * ts * 0.12;
    const isRim = (x, y) => x === 0 || y === 0 || x === g.w - 1 || y === g.h - 1;
    function hedgePath(rim) {
      c.beginPath();
      for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
        if (!g.solid(x, y) || (rim !== null && isRim(x, y) !== rim)) continue;
        c.moveTo(x * ts + jx(x, y), y * ts + jy(x, y)); c.lineTo((x + 0.5) * ts, y * ts + mh(x, y));
        c.lineTo((x + 1) * ts + jx(x + 1, y), y * ts + jy(x + 1, y)); c.lineTo((x + 1) * ts + mv(x + 1, y), (y + 0.5) * ts);
        c.lineTo((x + 1) * ts + jx(x + 1, y + 1), (y + 1) * ts + jy(x + 1, y + 1)); c.lineTo((x + 0.5) * ts, (y + 1) * ts + mh(x, y + 1));
        c.lineTo(x * ts + jx(x, y + 1), (y + 1) * ts + jy(x, y + 1)); c.lineTo(x * ts + mv(x, y), (y + 0.5) * ts); c.closePath();
      }
    }
    const lift = ts * 0.26;
    c.save(); c.shadowColor = 'rgba(31,42,68,0.42)'; c.shadowBlur = ts * 0.14; c.shadowOffsetX = ts * 0.09; c.shadowOffsetY = ts * 0.18;
    hedgePath(null); c.fillStyle = '#3c4f24'; c.fill(); c.restore();
    c.save(); c.translate(0, -lift);
    c.save(); c.shadowColor = 'rgba(20,30,16,0.45)'; c.shadowBlur = ts * 0.06; c.shadowOffsetX = ts * 0.03; c.shadowOffsetY = ts * 0.07;
    hedgePath(true); c.fillStyle = '#5b7232'; c.fill(); hedgePath(false); c.fillStyle = MOSS; c.fill(); c.restore();
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {           // snipped leaf shapes glued on the hedge tops
      if (!g.solid(x, y)) continue;
      for (let i = 0; i < 3; i++) { leaf(c, (x + 0.12 + hash(x * 3 + i, y * 5 + 1) * 0.76) * ts, (y + 0.12 + hash(x * 7 + 2, y * 3 + i) * 0.76) * ts, ts * (0.1 + hash(x + i * 5, y * 2) * 0.07), hash(x * 2 + i, y * 9) * TAU); c.fillStyle = hash(x + i, y + 7) > 0.5 ? 'rgba(160,180,90,0.55)' : 'rgba(60,80,36,0.4)'; c.fill(); }
    }
    const used = new Uint8Array(g.w * g.h);
    const zOf = (x, y) => G.zoneAt(RP.clamp(x, 1, g.w - 2) + 0.5, RP.clamp(y, 1, g.h - 2) + 0.5);
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (!g.solid(x, y)) continue;
      const rim = isRim(x, y), z = zOf(x, y), h1 = hash(x * 11, y * 13), T = ZTREE[z];
      if (!rim && !used[y * g.w + x] && g.solid(x + 1, y) && g.solid(x, y + 1) && g.solid(x + 1, y + 1) && !isRim(x + 1, y + 1) && !used[y * g.w + x + 1] && hash(x * 5 + 2, y * 3 + 1) > 0.3) {
        used[y * g.w + x] = used[y * g.w + x + 1] = used[(y + 1) * g.w + x] = used[(y + 1) * g.w + x + 1] = 1;
        const cx = (x + 1) * ts, cy = (y + 1) * ts, rot = h1 * 3;
        c.save(); c.shadowColor = 'rgba(20,26,30,0.45)'; c.shadowBlur = ts * 0.1; c.shadowOffsetX = ts * 0.06; c.shadowOffsetY = ts * 0.11;
        const v = (hash(x * 9 + 4, y * 7 + 1) * 3) | 0, R0 = ts * (0.78 + hash(x * 2 + 5, y * 3) * 0.12);
        if (v === 0) {                               // a round rosette
          scallop(c, cx, cy, R0, 11, rot, 0.07); c.fillStyle = T[0]; c.fill();
          c.shadowBlur = ts * 0.07; c.shadowOffsetX = ts * 0.04; c.shadowOffsetY = ts * 0.07;
          scallop(c, cx - ts * 0.07, cy - ts * 0.1, R0 * 0.68, 9, rot + 0.4, 0.08); c.fillStyle = T[1]; c.fill();
          scallop(c, cx - ts * 0.13, cy - ts * 0.19, R0 * 0.36, 7, rot + 0.9, 0.09); c.fillStyle = T[2]; c.fill();
        } else if (v === 1) {                        // a spiky maple crown
          burst(c, cx, cy, R0 * 1.08, 9, rot, 0.7); c.fillStyle = T[0]; c.fill();
          c.shadowBlur = ts * 0.07; c.shadowOffsetX = ts * 0.04; c.shadowOffsetY = ts * 0.07;
          burst(c, cx - ts * 0.06, cy - ts * 0.09, R0 * 0.74, 7, rot + 0.5, 0.66); c.fillStyle = T[1]; c.fill();
          burst(c, cx - ts * 0.11, cy - ts * 0.16, R0 * 0.38, 5, rot + 1.1, 0.6); c.fillStyle = T[2]; c.fill();
        } else {                                     // three clumps, overlapped
          scallop(c, cx + ts * 0.2, cy + ts * 0.18, R0 * 0.66, 8, rot, 0.08); c.fillStyle = T[0]; c.fill();
          c.shadowBlur = ts * 0.07; c.shadowOffsetX = ts * 0.04; c.shadowOffsetY = ts * 0.07;
          scallop(c, cx - ts * 0.26, cy + ts * 0.04, R0 * 0.62, 8, rot + 0.5, 0.08); c.fillStyle = T[1]; c.fill();
          scallop(c, cx + ts * 0.08, cy - ts * 0.3, R0 * 0.52, 7, rot + 1, 0.09); c.fillStyle = T[2]; c.fill();
          leaf(c, cx + ts * 0.08, cy - ts * 0.3, R0 * 0.26, rot); c.shadowColor = 'transparent'; c.fillStyle = T[1]; c.fill();
        }
        c.restore();
        continue;
      }
      if (used[y * g.w + x]) continue;
      if (h1 < (rim ? 0.45 : 0.15)) continue;
      const acc = hash(x * 4 + 9, y * 6) > (rim ? 0.6 : 0.5);
      scallop(c, (x + 0.5 + (hash(x, y * 4) - 0.5) * 0.24) * ts, (y + 0.5 + (hash(x * 4, y) - 0.5) * 0.24) * ts, ts * (0.26 + hash(x * 2, y * 9) * 0.14), 7, h1 * 5, 0.1);
      lay(c, acc ? T[1] : rim ? MOSS : '#8a9f45', ts * 0.03, ts * 0.06, 'rgba(20,30,16,0.35)');
      if (acc) { leaf(c, (x + 0.5 + (hash(x, y * 4) - 0.5) * 0.24) * ts, (y + 0.5 + (hash(x * 4, y) - 0.5) * 0.24) * ts, ts * 0.13, h1 * 9); c.fillStyle = T[2]; c.fill(); }
    }
    c.restore();
    c.fillStyle = c.createPattern(grainCv, 'repeat'); c.fillRect(0, 0, Wp, Hp);
    return cv;
  }

  // ---------------------------------------------------------------- labels and lettering
  function ink(c, str, x, y, px, fill, back, align) {
    c.font = font(px); c.textAlign = align || 'center'; c.textBaseline = 'middle';
    if (back) { c.lineJoin = 'round'; c.lineWidth = px * 0.24; c.strokeStyle = back; c.strokeText(str, x, y); c.strokeText(str, x + px * 0.05, y + px * 0.08); }
    c.fillStyle = fill; c.fillText(str, x, y);
  }
  // a cut piece of paper lying on the picture. o: { seed, j, rim (white sticker edge), stitch (colour), rot, tape }
  function paper(c, x, y, w, h, fill, o) {
    o = o || {};
    const m = Math.min(w, h), j = o.j != null ? o.j : m * 0.09, sd = m * 0.08, seed = o.seed || 7, rim = o.rim || 0;
    c.save();
    if (o.rot) { c.translate(x + w / 2, y + h / 2); c.rotate(o.rot); c.translate(-x - w / 2, -y - h / 2); }
    cut(c, x - rim, y - rim, w + rim * 2, h + rim * 2, seed + 1, j); c.translate(sd * 0.6, sd); c.fillStyle = SHADOW; c.fill(); c.translate(-sd * 0.6, -sd);
    if (rim) { c.fillStyle = WHITE; c.fill(); }
    cut(c, x, y, w, h, seed, j); c.fillStyle = fill; c.fill();
    if (o.stitch) { const q = m * 0.13; c.strokeStyle = o.stitch; c.lineWidth = Math.max(1, m * 0.04); c.setLineDash([q * 1.1, q * 0.8]); c.strokeRect(x + q, y + q, w - q * 2, h - q * 2); c.setLineDash([]); }
    if (o.tape) { tape(c, x + m * 0.1, y, m * 0.62, -0.5); tape(c, x + w - m * 0.1, y, m * 0.62, 0.5); }
    c.restore();
  }
  function tape(c, x, y, len, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = 'rgba(20,26,44,0.18)'; c.fillRect(-len / 2 + 1, -len * 0.17 + 2, len, len * 0.36);
    c.fillStyle = 'rgba(248,226,160,0.9)'; c.fillRect(-len / 2, -len * 0.18, len, len * 0.36);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-len / 2, -len * 0.18, len, len * 0.1);
    c.restore();
  }
  function label(c, str, cx, cy, px, bg, fg, o) {
    c.font = font(px);
    const w = c.measureText(str).width + px * 1.1, h = px * 1.55;
    paper(c, cx - w / 2, cy - h / 2, w, h, bg, o);
    c.save(); if (o && o.rot) { c.translate(cx, cy); c.rotate(o.rot); c.translate(-cx, -cy); }
    ink(c, str, cx, cy + px * 0.06, px, fg); c.restore();
    return w;
  }
  const onCol = (hex) => (hex === MUST || hex === CREAM || hex === ZCOL[0] || hex === SLATE || hex === MOSSL ? INK : WHITE);
  // name tag above a character: team-colour paper with a sticker edge
  function nameTag(c, x, y, name, col, px) {
    c.font = font(px);
    const w = c.measureText(name).width + px * 0.9, h = px * 1.4;
    paper(c, x - w / 2, y - h / 2, w, h, col, { rim: Math.max(1.5, px * 0.13), seed: name.length * 5 + 3, j: px * 0.14 });
    ink(c, name, x, y + px * 0.06, px, INK);
  }
  // the round clock: an admission ticket; it turns red and thumps in the last ten seconds
  function ticket(c, x, y, secs, u, t) {
    const hot = secs <= 10, k = hot ? 1 + 0.1 * Math.abs(Math.sin(t * 6.3)) : 1, w = u * 3.7 * k, h = u * 1.4 * k, r = h * 0.2;
    c.save(); c.translate(x, y); c.rotate(-0.025);
    const path = () => { c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, -r); c.arc(w / 2, 0, r, -Math.PI / 2, Math.PI / 2, true); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2, h / 2); c.lineTo(-w / 2, r); c.arc(-w / 2, 0, r, Math.PI / 2, -Math.PI / 2, true); c.closePath(); };
    path(); lay(c, hot ? RED : CREAM, h * 0.06, h * 0.1, 'rgba(10,14,28,0.45)');
    c.strokeStyle = hot ? 'rgba(255,250,240,0.8)' : 'rgba(31,42,68,0.45)'; c.lineWidth = Math.max(1, h * 0.035); c.setLineDash([h * 0.13, h * 0.1]);
    c.strokeRect(-w / 2 + r * 1.5, -h / 2 + h * 0.13, w - r * 3, h * 0.74); c.setLineDash([]);
    ink(c, D.clock(secs), 0, h * 0.05, h * 0.68, hot ? WHITE : INK);
    c.restore();
  }
  // a cooldown strip: a paper ticket that colours in
  function strip(c, x, y, w, h, f, ready, str) {
    paper(c, x, y, w, h, CREAM, { seed: 11, j: h * 0.12 });
    const m = h * 0.15; f = RP.clamp(f, 0, 1);
    if (f > 0.02) { c.fillStyle = ready ? MOSSL : SLATE; c.fillRect(x + m, y + m, (w - m * 2) * f, h - m * 2); }
    c.strokeStyle = 'rgba(31,42,68,0.5)'; c.lineWidth = Math.max(1, h * 0.05); c.setLineDash([h * 0.16, h * 0.12]); c.strokeRect(x + m, y + m, w - m * 2, h - m * 2); c.setLineDash([]);
    ink(c, str, x + w / 2, y + h * 0.55, h * 0.56, INK);
  }

  // ---------------------------------------------------------------- paper puppets
  // Shapes are listed once; pass 1 traces them all (grown a little) as one outline for the shadow and the sticker
  // edge, pass 2 colours them in. Units: body radius = 1, feet at y = 0, up is negative.
  let PC = null, OUT = false, GR = 0;
  function E(cx, cy, rx, ry, rot, col) {
    if (OUT) { const a = rx + GR; PC.moveTo(cx + Math.cos(rot) * a, cy + Math.sin(rot) * a); PC.ellipse(cx, cy, a, ry + GR, rot, 0, TAU); }
    else { PC.fillStyle = col; PC.beginPath(); PC.ellipse(cx, cy, rx, ry, rot, 0, TAU); PC.fill(); }
  }
  function L(px, py, ang, len, wid, col) { E(px - Math.sin(ang) * len, py + Math.cos(ang) * len, wid, len + wid * 0.4, ang, col); }   // a limb hanging from a pin
  function T(x1, y1, x2, y2, x3, y3, col) {
    if ((x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1) < 0) { let q = x2; x2 = x3; x3 = q; q = y2; y2 = y3; y3 = q; }
    if (OUT) {
      const mx = (x1 + x2 + x3) / 3, my = (y1 + y2 + y3) / 3, k = 1 + GR * 3.2;
      PC.moveTo(mx + (x1 - mx) * k, my + (y1 - my) * k); PC.lineTo(mx + (x2 - mx) * k, my + (y2 - my) * k); PC.lineTo(mx + (x3 - mx) * k, my + (y3 - my) * k); PC.closePath();
    } else { PC.fillStyle = col; PC.beginPath(); PC.moveTo(x1, y1); PC.lineTo(x2, y2); PC.lineTo(x3, y3); PC.closePath(); PC.fill(); }
  }
  function shapes(o, sw, bob) {
    const col = o.col, dk = o.dk, kind = o.kind, hy = -2.0 + bob;
    if (o.bandit) {                                 // ringed tail and a loot sack
      const ta = -0.85 + sw * 0.25, tx = -0.82, ty = -0.72;
      E(tx, ty, 0.3, 0.74, ta, col);
      if (!OUT) for (let i = -1; i <= 1; i++) { const q = i * 0.46 + 0.1; E(tx - Math.sin(ta) * q * 0.74, ty + Math.cos(ta) * q * 0.74, 0.3 * Math.sqrt(1 - q * q) + 0.01, 0.1, ta, INK); }
      E(-0.6, -1.3 + bob, 0.44, 0.48, 0, KRAFT);
      if (!OUT) { E(-0.6, -1.74 + bob, 0.2, 0.09, 0, '#9a7444'); E(-0.72, -1.2 + bob, 0.12, 0.16, 0.3, '#d8b888'); }
    } else if (kind === 'fox') { E(-0.74, -0.62, 0.25, 0.56, -0.95 + sw * 0.25, dk); if (!OUT) E(-1.08, -0.86 - sw * 0.1, 0.17, 0.2, -0.95, CREAM); }
    else if (kind === 'cat') E(-0.78, -0.75, 0.12, 0.56, -0.55 + sw * 0.3, dk);
    else if (kind === 'bunny') E(-0.66, -0.5, 0.22, 0.22, 0, CREAM);
    else E(-0.64, -0.5, 0.17, 0.17, 0, dk);
    const dive = o.dive;
    L(-0.3, -0.45, dive ? 0.25 : sw * 0.8, 0.22, 0.2, dk); L(0.3, -0.45, dive ? -0.25 : -sw * 0.8, 0.22, 0.2, dk);
    E(0, -0.98 + bob, 0.66, 0.7, 0, col);
    if (!OUT) E(0.08, -0.88 + bob, 0.38, 0.44, 0, o.bandit ? '#f0c9a0' : o.lt);
    L(-0.58, -1.34 + bob, dive ? 2.7 : 0.45 - sw * 0.9, 0.3, 0.16, dk); L(0.58, -1.34 + bob, dive ? -2.7 : -0.45 - sw * 0.9, 0.3, 0.16, dk);
    if (!OUT) { E(-0.58, -1.34 + bob, 0.07, 0.07, 0, MUST); E(0.58, -1.34 + bob, 0.07, 0.07, 0, MUST); }      // brass split pins
    // ears
    if (o.bandit) { T(-0.78, hy - 0.3, -0.62, hy - 0.98, -0.18, hy - 0.62, col); T(0.78, hy - 0.3, 0.62, hy - 0.98, 0.18, hy - 0.62, col); if (!OUT) { T(-0.7, hy - 0.62, -0.62, hy - 0.98, -0.4, hy - 0.78, INK); T(0.7, hy - 0.62, 0.62, hy - 0.98, 0.4, hy - 0.78, INK); } }
    else if (kind === 'fox') { T(-0.8, hy - 0.2, -0.7, hy - 1.08, -0.2, hy - 0.6, dk); T(0.8, hy - 0.2, 0.7, hy - 1.08, 0.2, hy - 0.6, dk); }
    else if (kind === 'cat') { T(-0.8, hy - 0.25, -0.66, hy - 0.95, -0.25, hy - 0.6, dk); T(0.8, hy - 0.25, 0.66, hy - 0.95, 0.25, hy - 0.6, dk); }
    else if (kind === 'bunny') { E(-0.34, hy - 1.0, 0.17, 0.52, -0.16, col); E(0.34, hy - 1.0, 0.17, 0.52, 0.16, col); if (!OUT) { E(-0.34, hy - 1.0, 0.07, 0.36, -0.16, '#f6c9c0'); E(0.34, hy - 1.0, 0.07, 0.36, 0.16, '#f6c9c0'); } }
    else { E(-0.64, hy - 0.56, 0.26, 0.26, 0, dk); E(0.64, hy - 0.56, 0.26, 0.26, 0, dk); }
    E(0, hy, 0.82, 0.72, 0, col);
    if (!o.bandit) { E(0, hy - 0.5, 0.94, 0.2, 0, INK); E(0, hy - 0.72, 0.5, 0.36, 0, INK); }               // ranger hat
    if (o.bot && OUT) E(0.3, hy - 1.42, 0.1, 0.1, 0, RUST);
    if (OUT) return;
    const c = PC;
    if (!o.bandit) { c.fillStyle = CREAM; c.fillRect(-0.5, hy - 0.72, 1.0, 0.1); E(0, hy - 0.86, 0.11, 0.11, 0, MUST); }
    if (o.bot) { c.strokeStyle = INK; c.lineWidth = 0.07; c.beginPath(); c.moveTo(0.3, hy - 0.95); c.lineTo(0.3, hy - 1.4); c.stroke(); E(0.3, hy - 1.42, 0.1, 0.1, 0, RUST); }
    // face, pushed a little towards where the puppet is heading
    const fx = 0.12, ey = hy - 0.04;
    E(fx, hy + 0.24, 0.4, 0.27, 0, o.bandit ? WHITE : CREAM);
    E(fx + 0.02, hy + 0.14, 0.1, 0.07, 0, INK);
    if (o.bandit) { E(fx - 0.3, ey, 0.3, 0.2, 0.25, INK); E(fx + 0.3, ey, 0.3, 0.2, -0.25, INK); c.fillStyle = INK; c.fillRect(fx - 0.3, ey - 0.11, 0.6, 0.2); }
    if (o.dizzy) {
      c.strokeStyle = o.bandit ? WHITE : INK; c.lineWidth = 0.08; c.lineCap = 'round'; c.beginPath();
      for (const s of [-1, 1]) { const x = fx + s * 0.3; c.moveTo(x - 0.1, ey - 0.1); c.lineTo(x + 0.1, ey + 0.1); c.moveTo(x + 0.1, ey - 0.1); c.lineTo(x - 0.1, ey + 0.1); }
      c.stroke();
    } else if (o.bandit) { E(fx - 0.28, ey, 0.11, 0.11, 0, WHITE); E(fx + 0.3, ey, 0.11, 0.11, 0, WHITE); E(fx - 0.25, ey, 0.055, 0.055, 0, INK); E(fx + 0.33, ey, 0.055, 0.055, 0, INK); }
    else { E(fx - 0.28, ey, 0.09, 0.1, 0, INK); E(fx + 0.3, ey, 0.09, 0.1, 0, INK); }
  }
  const PO = { col: '', dk: '', lt: '', kind: '', bandit: false, bot: false, dizzy: false, dive: false };
  // o: { col, kind, a, sp, bandit, bot, lying (angle or false), dive, dizzy, ghost }
  function puppet(c, x, y, r, o, t) {
    PO.col = o.col; PO.dk = D.shade(o.col, -0.26); PO.lt = D.shade(o.col, 0.3); PO.kind = o.kind; PO.bandit = !!o.bandit; PO.bot = !!o.bot; PO.dizzy = !!o.dizzy; PO.dive = !!o.dive;
    const lying = o.lying !== false && o.lying != null, f = Math.cos(o.a) >= 0 ? 1 : -1, sp = Math.min(1, o.sp || 0);
    const ph = t * 13 + (o.seed || 0) * 1.7, sw = lying ? 0 : Math.sin(ph) * 0.75 * sp, bob = lying ? 0 : -Math.abs(Math.sin(ph)) * 0.09 * sp + Math.sin(t * 2.4 + (o.seed || 0)) * 0.02;
    PC = c;
    const place = (dx, dy) => { c.save(); c.translate(x + dx, y + dy); if (lying) { c.rotate(o.lying + Math.PI / 2); c.scale(r, r); c.translate(0, 1.25); } else c.scale(f * r, r); };
    if (!o.ghost) { place(r * 0.13, r * 0.17); OUT = true; GR = 0.14; c.beginPath(); shapes(PO, sw, bob); c.fillStyle = SHADOW; c.fill(); c.restore(); }
    place(0, 0);
    OUT = true; GR = 0.14; c.beginPath(); shapes(PO, sw, bob); c.fillStyle = WHITE; c.fill();
    if (o.ghost) { GR = 0; c.beginPath(); shapes(PO, sw, bob); c.fillStyle = o.col; c.fill(); if (!o.bandit) { OUT = false; E(0, -2.5 + bob, 0.94, 0.2, 0, INK); E(0, -2.72 + bob, 0.5, 0.36, 0, INK); } }
    else { OUT = false; shapes(PO, sw, bob); }
    c.restore();
  }

  function create(cast) {
    const G = RP.GAMES.chase.layout(cast?.size || 4);
    const g = G.MAP, K = G.K;
    let map = null, grain = null, hatch = null;
    const parts = new D.Parts();
    let shake = 0, spotFlash = 0, wasSeen = false, charmSay = 0;
    const fanBuf = [];
    const DUST = [CREAM, KRAFT, MOSSL, MUST], PARTY = [MUST, CREAM, RUST, INK, MOSSL];

    function fanPath(c, e, ts, n, reuse) {
      if (!reuse) RP.fan(g, e.x, e.y, 0, TAU, K.VIEW, n || 120, fanBuf);
      c.beginPath();
      for (let i = 0; i < fanBuf.length; i += 2) c.lineTo(fanBuf[i] * ts, fanBuf[i + 1] * ts);
      c.closePath();
    }
    // the Thunder Charm: a mustard bolt on an ink seal, on a turning paper sunburst
    function drawItem(c, it, ts, t) {
      const x = it.x * ts, y = it.y * ts + Math.sin(t * 4) * ts * 0.05, r = ts * 0.42;
      c.save();
      c.strokeStyle = MUST; c.lineWidth = ts * 0.07; c.setLineDash([ts * 0.2, ts * 0.14]); c.globalAlpha = 0.9;
      c.beginPath(); c.arc(x, y, r * (1.75 + 0.2 * Math.sin(t * 5)), t, t + TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
      D.star(c, x, y, r * 1.45, t * 0.9, 12); lay(c, WHITE, ts * 0.04, ts * 0.07);
      D.star(c, x, y, r * 1.18, -t * 0.6, 12); c.fillStyle = MUST; c.fill();
      c.beginPath(); c.arc(x, y, r * 0.86, 0, TAU); lay(c, INK, ts * 0.03, ts * 0.05);
      c.beginPath();
      c.moveTo(x + r * 0.2, y - r * 0.72); c.lineTo(x - r * 0.42, y + r * 0.1); c.lineTo(x - r * 0.04, y + r * 0.1);
      c.lineTo(x - r * 0.2, y + r * 0.72); c.lineTo(x + r * 0.42, y - r * 0.12); c.lineTo(x + r * 0.04, y - r * 0.12); c.closePath();
      c.fillStyle = '#ffd04a'; c.fill();
      c.restore();
    }
    // paw prints: rubber-stamp ink
    function drawPrints(c, s, ts, strong) {
      if (!s.pr) return;
      c.save(); c.fillStyle = INK;
      for (const p of s.pr) {
        c.globalAlpha = (1 - p.g) * (strong ? 0.85 : 0.45);
        const side = p.id % 2 ? 1 : -1, px = p.x * ts - Math.sin(p.a) * side * ts * 0.14, py = p.y * ts + Math.cos(p.a) * side * ts * 0.14;
        const a = p.a + (hash(p.id, 3) - 0.5) * 0.5, skip = (hash(p.id, 9) * 9) | 0;
        c.beginPath(); c.ellipse(px, py, ts * 0.125, ts * 0.105, a, 0, TAU); c.fill();
        for (let i = 0; i < 4; i++) { if (i === skip) continue; const q = a + (i - 1.5) * 0.52; c.beginPath(); c.ellipse(px + Math.cos(q) * ts * 0.215, py + Math.sin(q) * ts * 0.215, ts * 0.055, ts * 0.042, q, 0, TAU); c.fill(); }
      }
      c.restore();
    }
    function scraps(c, x, y, a, ts, t, col) {          // strips of paper flying off behind a dash or a dive
      c.save(); c.translate(x, y); c.rotate(a);
      for (let i = -1; i <= 1; i++) {
        const l = ts * (0.75 + 0.3 * Math.sin(t * 30 + i * 2)), yy = i * ts * 0.24;
        c.fillStyle = SHADOW; c.beginPath(); c.moveTo(-ts * 0.5, yy + ts * 0.04); c.lineTo(-ts * 0.5 - l, yy + ts * 0.07); c.lineTo(-ts * 0.5, yy + ts * 0.14); c.fill();
        c.fillStyle = i ? WHITE : col; c.beginPath(); c.moveTo(-ts * 0.5, yy - ts * 0.06); c.lineTo(-ts * 0.5 - l, yy); c.lineTo(-ts * 0.5, yy + ts * 0.06); c.fill();
      }
      c.restore();
    }
    function drawActors(c, s, me, ts, t, showR) {
      const list = s.C.map((k) => ({ k, y: k.y }));
      if (s.R && showR) list.push({ r: s.R, y: s.R.y });
      list.sort((a, b) => a.y - b.y);
      const pr = ts * 0.46;
      for (const o of list) {
        if (o.r) {
          const R = o.r, x = R.x * ts, y = R.y * ts;
          if (R.ch > 0) { c.save(); D.star(c, x, y - ts * 0.4, ts * (1.05 + 0.1 * Math.sin(t * 20)), t * 3, 10); lay(c, WHITE, ts * 0.04, ts * 0.07); D.star(c, x, y - ts * 0.4, ts * 0.86, -t * 2, 10); c.fillStyle = MUST; c.fill(); c.restore(); }
          if (R.ds) scraps(c, x, y - ts * 0.3, R.a, ts, t, MUST);
          puppet(c, x, y + ts * 0.3, pr, { col: BCOL, kind: 'fox', a: R.a, sp: R.sp / 5, bandit: true, seed: 3 }, t);
        } else {
          const k = o.k, w = me.who(k.id), x = k.x * ts, y = k.y * ts;
          if (k.l) scraps(c, x, y, k.a, ts, t, w.col);                                  // mid-dive
          puppet(c, x, y + (k.l || k.rc ? 0 : ts * 0.3), pr, { col: w.col, kind: w.kind, a: k.a, sp: k.sp / 5, bot: w.bot, seed: w.slot, lying: k.rc || k.l ? k.a : false, dive: !!k.l, dizzy: !!k.st }, t);
          if (k.st) for (let i = 0; i < 3; i++) { D.star(c, x + Math.cos(t * 5 + i * 2.1) * ts * 0.5, y - ts * 1.05 + Math.sin(t * 5 + i * 2.1) * ts * 0.14, ts * 0.15, t * 4); lay(c, MUST, ts * 0.02, ts * 0.04); }
        }
      }
    }
    function tags(c, s, me, ts, skip) {
      for (const k of s.C) { if (k.id === skip) continue; const w = me.who(k.id); nameTag(c, k.x * ts, k.y * ts - ts * 1.62, w.name, w.col, Math.max(11, ts * (me.screen ? .4 : .3))); }
    }
    function quad(c, x, y, sz, hh, rot) {            // a tumbling scrap as a bare four-point path (no save / rotate)
      const cs = Math.cos(rot), sn = Math.sin(rot), ax = cs * sz, ay = sn * sz, bx = -sn * hh, by = cs * hh;
      c.moveTo(x - ax - bx, y - ay - by); c.lineTo(x + ax - bx, y + ay - by); c.lineTo(x + ax + bx, y + ay + by); c.lineTo(x - ax + bx, y - ay + by); c.closePath();
    }
    function starPath(c, x, y, r, rot) { for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); } c.closePath(); }
    function drawParts(c, ts) {
      const P = parts.p; if (!P.length) return;
      c.beginPath();                                  // every scrap's shadow in one fill
      for (const p of P) {
        const f = p.age / p.life; if (f > 0.6 || p.type === 'ring' || p.type === 'text') continue;
        const x = p.x * ts + ts * 0.025, y = p.y * ts + ts * 0.045;
        if (p.type === 'star') starPath(c, x, y, p.size * ts * (1 - f * 0.4), p.rot);
        else quad(c, x, y, p.size * ts, p.size * ts * 0.6 * Math.cos(p.rot * 1.9 + p.size * 40), p.rot * 0.6);
      }
      c.fillStyle = SHADOW; c.fill();
      for (const p of P) {
        const f = p.age / p.life, x = p.x * ts, y = p.y * ts;
        c.globalAlpha = Math.min(1, (1 - f) * 2.5);
        if (p.type === 'ring') { c.strokeStyle = p.col; c.lineWidth = ts * 0.09; c.setLineDash([ts * 0.24, ts * 0.17]); c.beginPath(); c.arc(x, y, p.size * ts * (0.2 + f * 0.8), p.rot * 0.2, p.rot * 0.2 + TAU); c.stroke(); c.setLineDash([]); }
        else if (p.type === 'text') { c.globalAlpha = Math.min(1, (1 - f) * 3); label(c, p.str, x, y, p.size * ts * 0.6 * Math.min(1, 0.5 + p.age * 6), p.col, onCol(p.col), { rot: (p.str.length % 3 - 1) * 0.06, rim: ts * 0.05, seed: p.str.length }); }
        else {
          c.beginPath();
          if (p.type === 'star') starPath(c, x, y, p.size * ts * (1 - f * 0.4), p.rot);
          else quad(c, x, y, p.size * ts, p.size * ts * 0.6 * Math.cos(p.rot * 1.9 + p.size * 40), p.rot * 0.6);
          c.fillStyle = p.col; c.fill();
        }
      }
      c.globalAlpha = 1;
    }

    // one Ranger's window
    function ranger(c, x, y, w, h, s, me, t, dt, id, big) {
      const k = s.C.find((o) => o.id === id) || s.C[0], who = me.who(k.id);
      const ts = Math.max(w / 17.5, h / 11) * (me.screen ? 1.18 : 1);
      const u = Math.min(w, h) / 12, fw = Math.max(5, u * 0.3);
      c.fillStyle = 'rgba(6,9,20,0.5)'; c.fillRect(x + fw * 0.35, y + fw * 0.55, w, h);          // the window's own shadow on the desk
      c.save();
      c.beginPath(); c.rect(x, y, w, h); c.clip();
      c.fillStyle = '#5b7232'; c.fillRect(x, y, w, h);
      const cx = RP.clamp(k.x, w / ts / 2 - 1.5, g.w - w / ts / 2 + 1.5), cy = RP.clamp(k.y, h / ts / 2 - 1.5, g.h - h / ts / 2 + 1.5);
      c.translate(Math.round(x + w / 2 - cx * ts + (Math.random() - 0.5) * shake * ts), Math.round(y + h / 2 - cy * ts + (Math.random() - 0.5) * shake * ts));
      c.drawImage(map, 0, 0, g.w * ts, g.h * ts);
      const closed = s.ph === 'head';
      // what is out of sight lies under a sheet of hatched vellum
      c.fillStyle = closed ? 'rgba(238,229,208,0.96)' : 'rgba(66,80,110,0.56)';
      c.fillRect(-ts * 2, -ts * 2, (g.w + 4) * ts, (g.h + 4) * ts);
      if (closed) { c.fillStyle = hatch; c.fillRect(-ts * 2, -ts * 2, (g.w + 4) * ts, (g.h + 4) * ts); }
      if (!closed) {
        c.save();
        fanPath(c, k, ts); c.clip();                 // ... with a hole cut in it
        c.drawImage(map, 0, 0, g.w * ts, g.h * ts);
        drawPrints(c, s, ts, true);
        if (s.it) drawItem(c, s.it, ts, t);
        drawActors(c, s, me, ts, t, true);
        c.translate(ts * 0.05, ts * 0.1); fanPath(c, k, ts, 0, true); c.lineJoin = 'round'; c.lineWidth = ts * 0.36; c.strokeStyle = 'rgba(20,26,44,0.2)'; c.stroke();
        c.restore();
        fanPath(c, k, ts, 0, true); c.lineJoin = 'round'; c.lineWidth = Math.max(1.5, ts * 0.05); c.strokeStyle = WHITE; c.stroke();
        // whoever stands in plain sight is drawn whole, not sliced by the edge of the hole
        const inView = (o) => o === k || RP.dist(o, k) < K.VIEW && RP.los(g, k.x, k.y, o.x, o.y);
        drawActors(c, { C: s.C.filter(inView), R: s.R && inView(s.R) ? s.R : null }, me, ts, t, true);
        // team-mates and the charm show through the vellum as flat cut-outs, so the pack can coordinate
        c.save(); c.globalAlpha = 0.55;
        for (const o of s.C) if (o.id !== k.id && !(RP.dist(o, k) < K.VIEW && RP.los(g, k.x, k.y, o.x, o.y))) { const ww = me.who(o.id); puppet(c, o.x * ts, o.y * ts + ts * 0.3, ts * 0.46, { col: ww.col, kind: ww.kind, a: o.a, sp: o.sp / 5, bot: ww.bot, seed: ww.slot, ghost: true }, t); }
        if (s.it && !(RP.dist(s.it, k) < K.VIEW && RP.los(g, k.x, k.y, s.it.x, s.it.y))) drawItem(c, s.it, ts, t);
        c.restore();
        tags(c, s, me, ts, k.id);
      } else drawActors(c, { C: [k], R: null }, me, ts, t, false);
      drawParts(c, ts);
      c.restore();
      // ---- this Ranger's HUD
      c.save();
      c.fillStyle = 'rgba(20,26,44,0.2)'; c.fillRect(x + fw, y + fw, w - fw * 2, fw * 0.5); c.fillRect(x + fw, y + fw, fw * 0.35, h - fw * 2);      // the mat's shadow on the picture
      c.lineWidth = fw; c.strokeStyle = who.col; c.strokeRect(x + fw / 2, y + fw / 2, w - fw, h - fw);
      c.lineWidth = Math.max(1.5, fw * 0.16); c.strokeStyle = 'rgba(31,42,68,0.55)'; c.setLineDash([fw * 0.9, fw * 0.7]); c.strokeRect(x + fw / 2, y + fw / 2, w - fw, h - fw); c.setLineDash([]);
      // luggage tag with the Ranger's name
      c.font = font(u * 0.66);
      const nw = c.measureText(who.name).width + u * 1.7, nx = x + u * 0.7, ny = y + u * 0.5, nh = u * 1.15;
      paper(c, nx, ny, nw, nh, who.col, { rim: u * 0.09, seed: 5, rot: -0.03, j: u * 0.1 });
      c.fillStyle = WHITE; c.beginPath(); c.arc(nx + u * 0.5, ny + nh / 2, u * 0.24, 0, TAU); c.fill();
      c.fillStyle = INK; c.beginPath(); c.arc(nx + u * 0.5, ny + nh / 2, u * 0.11, 0, TAU); c.fill();
      ink(c, who.name, nx + u * 0.95, ny + nh * 0.55, u * 0.66, INK, null, 'left');
      if (closed && me.intro) { /* the intro card is up */ }
      else if (closed) {
        ink(c, 'NO PEEKING!', x + w / 2, y + h * 0.2, u * 1.25, INK);
        ink(c, 'The Bandit is getting away...', x + w / 2, y + h * 0.2 + u * 1.2, u * 0.6, RUSTD);
        ink(c, String(Math.ceil(s.head)), x + w / 2, y + h * 0.78, u * 2.4 * (1 + 0.15 * (1 - (s.head % 1))), RUST, WHITE);
      } else {
        // distance meter: the heart of the hunt
        const m = k.d, heat = RP.clamp(1 - m / 44, 0, 1);
        const col = heat > 0.75 ? RED : heat > 0.5 ? '#e17a2c' : heat > 0.25 ? MUST : SLATE, fg = heat > 0.5 ? WHITE : INK;
        const pw = u * 5.0, phh = u * 1.6, px = x + w / 2 - pw / 2, py = y + h - phh - u * 0.55;
        const pulse = heat > 0.5 ? 1 + 0.06 * Math.sin(t * (6 + heat * 14)) : 1;
        c.save(); c.translate(px + pw / 2, py + phh / 2); c.scale(pulse, pulse); c.rotate(0.012);
        paper(c, -pw / 2, -phh / 2, pw, phh, col, { rim: u * 0.1, seed: 21, j: u * 0.12, stitch: heat > 0.5 ? 'rgba(255,250,240,0.7)' : 'rgba(31,42,68,0.45)', tape: true });
        c.strokeStyle = fg; c.lineWidth = u * 0.12; c.lineCap = 'round';
        for (let i = 1; i <= 3; i++) { c.globalAlpha = 0.4 + i * 0.2; c.beginPath(); c.arc(-pw / 2 + u * 0.95, 0, u * 0.17 * i, -0.9, 0.9); c.stroke(); }
        c.globalAlpha = 1;
        ink(c, m + ' m', u * 0.7, u * 0.07, u * 1.0, fg);
        c.restore();
        const z = G.zoneAt(k.x, k.y);
        const zn = G.ZONES[z].toUpperCase() + (z ? ' ZONE' : '');
        c.font = font(u * 0.55); const zw = c.measureText(zn).width + u * 1.2;
        const zy = big && w < h ? u * 1.5 : 0;        // a tall phone: the clock sits top centre, so the zone drops a row
        paper(c, x + w - zw - u * 0.7, y + u * 0.5 + zy, zw, u * 1.1, ZCOL[z], { rim: u * 0.08, seed: 31 + z, rot: 0.02, j: u * 0.1, stitch: z === 3 || z === 0 ? 'rgba(31,42,68,0.45)' : 'rgba(255,250,240,0.7)' });
        ink(c, zn, x + w - zw / 2 - u * 0.7, y + u * 1.09 + zy, u * 0.55, z === 3 || z === 0 ? INK : WHITE);
        // dive button state
        strip(c, x + u * 0.6, y + h - u * 1.4, u * 2.4, u * 0.8, 1 - k.cd, !(k.cd > 0), k.cd > 0 ? '...' : 'DIVE!');
        if (k.st) label(c, 'ZAPPED!', x + w / 2, y + h / 2 - u * 2.2, u * 1.1, MUST, INK, { rim: u * 0.1, rot: -0.05, seed: 3 });
        if (s.R && s.R.ch > 0) label(c, 'RUN! The Bandit is charged!', x + w / 2, y + u * 2.5, u * 0.6, MUST, INK, { rim: u * 0.07, rot: 0.015, seed: 9 });
      }
      c.restore();
    }
    function infoPanel(c, x, y, w, h, s, me, t) {
      const u = Math.min(w, h) / 12;
      c.save();
      paper(c, x, y, w, h, KRAFT, { seed: 4, j: u * 0.2 });
      const f = D.fit(w - u * 1.6, h * 0.6, g.w, g.h);
      c.save(); c.translate(x + u * 0.8 + f.ox, y + h * 0.34 + f.oy);
      c.fillStyle = SHADOW; c.fillRect(u * 0.1, u * 0.16, g.w * f.ts, g.h * f.ts);
      c.drawImage(map, 0, 0, g.w * f.ts, g.h * f.ts);
      for (const k of s.C) { const who = me.who(k.id); c.beginPath(); c.arc(k.x * f.ts, k.y * f.ts, f.ts * 0.75, 0, TAU); lay(c, WHITE, f.ts * 0.1, f.ts * 0.16); c.fillStyle = who.col; c.beginPath(); c.arc(k.x * f.ts, k.y * f.ts, f.ts * 0.55, 0, TAU); c.fill(); }
      if (s.it) drawItem(c, s.it, f.ts * 1.6, t);
      tape(c, 0, 0, u * 1.3, -0.7); tape(c, g.w * f.ts, 0, u * 1.3, 0.7); tape(c, 0, g.h * f.ts, u * 1.3, 0.7); tape(c, g.w * f.ts, g.h * f.ts, u * 1.3, -0.7);
      c.restore();
      ink(c, 'WHERE IS THE BANDIT?', x + w / 2, y + u * 1.4, u * 0.85, INK);
      ink(c, s.it ? 'Thunder Charm is out: smash it first!' : 'Call out colours. Close the net.', x + w / 2, y + u * 2.6, u * 0.5, RUSTD);
      c.restore();
    }

    function draw(c, W, H, s, me, t, dt) {
      if (!grainCv) { grainCv = makeGrain(); hatchCv = makeHatch(); }
      if (!map) { map = bakePark(TS, G); grain = c.createPattern(grainCv, 'repeat'); hatch = c.createPattern(hatchCv, 'repeat'); }
      shake = Math.max(0, shake - dt * 2.5);
      parts.step(dt);
      if (s.seen && !wasSeen) spotFlash = 1;
      wasSeen = s.seen; spotFlash = Math.max(0, spotFlash - dt);
      if (s.R && s.R.ch > 0 && Math.random() < 0.5) parts.add({ x: s.R.x + (Math.random() - 0.5) * 0.7, y: s.R.y - Math.random() * 0.8, type: 'star', col: MUST, size: 0.14, life: 0.4, vy: -1 });
      if (s.R && s.R.ds && Math.random() < 0.7) parts.add({ x: s.R.x + (Math.random() - 0.5) * 0.5, y: s.R.y + (Math.random() - 0.5) * 0.5, col: PARTY[(Math.random() * PARTY.length) | 0], size: 0.1, life: 0.6, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2 });
      const u = Math.min(W, H) / (me.screen ? 15 : 18);
      let tY = u * 1.0;
      const solo = me.role === 'solo';
      c.fillStyle = DESK; c.fillRect(0, 0, W, H);
      if (solo || me.spy) {
        // ---------------- the Bandit's private screen: everything
        const f = D.fit(W, H, g.w, g.h);
        c.save();
        c.translate(f.ox + (Math.random() - 0.5) * shake * f.ts, f.oy + (Math.random() - 0.5) * shake * f.ts);
        c.fillStyle = 'rgba(6,9,20,0.5)'; c.fillRect(f.ts * 0.12, f.ts * 0.2, g.w * f.ts, g.h * f.ts);
        c.drawImage(map, 0, 0, g.w * f.ts, g.h * f.ts);
        if (s.ph !== 'head') {                      // what the Rangers can see right now: sheets of tinted tissue
          for (const k of s.C) { const who = me.who(k.id); c.save(); c.globalAlpha = 0.24; c.fillStyle = who.col; fanPath(c, k, f.ts, 72); c.fill(); c.globalAlpha = 0.9; c.lineWidth = Math.max(1.5, f.ts * 0.07); c.strokeStyle = who.col; c.setLineDash([f.ts * 0.28, f.ts * 0.2]); c.stroke(); c.restore(); }
        }
        drawPrints(c, s, f.ts, false);
        if (s.it) drawItem(c, s.it, f.ts, t);
        drawActors(c, s, me, f.ts, t, true);
        tags(c, s, me, f.ts, null);
        if (s.R) nameTag(c, s.R.x * f.ts, Math.max(f.ts * 0.5, s.R.y * f.ts - f.ts * 1.6), solo ? 'YOU' : me.who(me.cast.solo.id).name, '#f08a55', Math.max(11, f.ts * 0.32));
        drawParts(c, f.ts);
        c.restore();
        if (s.seen && s.ph === 'play') {
          const a = 0.55 + 0.3 * Math.sin(t * 10), b = u * 0.55;
          c.save(); c.globalAlpha = a; c.strokeStyle = RED; c.lineWidth = b; c.strokeRect(b / 2, b / 2, W - b, H - b);
          c.strokeStyle = WHITE; c.lineWidth = Math.max(1.5, b * 0.14); c.setLineDash([b * 0.7, b * 0.5]); c.strokeRect(b / 2, b / 2, W - b, H - b); c.restore();
          const k = 1 + spotFlash * 0.4;                                   // a rubber stamp
          c.save(); c.translate(W / 2, H - u * 1.5); c.rotate(-0.05); c.scale(k, k);
          paper(c, -u * 3.4, -u * 0.9, u * 6.8, u * 1.8, CREAM, { seed: 41, j: u * 0.15 });
          c.strokeStyle = RED; c.lineWidth = u * 0.12; c.strokeRect(-u * 3.1, -u * 0.65, u * 6.2, u * 1.3);
          ink(c, 'SPOTTED!', 0, u * 0.07, u * 1.0, RED);
          c.restore();
        }
        if (s.ph === 'head' && !me.intro) { ink(c, 'HIDE!', W / 2, H * 0.3, u * 2.2, MUST, INK); ink(c, 'They open their eyes in ' + Math.ceil(s.head), W / 2, H * 0.3 + u * 1.8, u * 0.8, WHITE, INK); }
        if (solo && s.ph === 'play') strip(c, u * 0.6, u * 0.55, u * 4.2, u * 0.9, 1 - s.dc, !(s.dc > 0), s.dc > 0 ? '...' : 'DASH!');
        if (s.it) label(c, 'Thunder Charm! Grab it before they smash it', W / 2, u * 2.5, u * 0.58, MUST, INK, { rim: u * 0.07, rot: -0.01, seed: 13 });
        if (s.R && s.R.ch > 0) { strip(c, W / 2 - u * 3, u * 2.0, u * 6, u * 0.75, s.R.ch / K.CHARM_T, true, ''); c.fillStyle = MUST; const m = u * 0.11; c.fillRect(W / 2 - u * 3 + m, u * 2.0 + m, (u * 6 - m * 2) * RP.clamp(s.R.ch / K.CHARM_T, 0, 1), u * 0.75 - m * 2); label(c, 'CHARGED! Bowl them over', W / 2, u * 3.5, u * 0.58, MUST, INK, { rim: u * 0.07, rot: 0.01, seed: 15 }); }
      } else {
        // ---------------- the Rangers: one window each
        const ids = me.screen ? me.views : [me.pid];
        const n = ids.length, gap = Math.round(u * 0.3);
        if (n === 1) ranger(c, gap, gap, W - gap * 2, H - gap * 2, s, me, t, dt, ids[0], true);
        else if (n === 2) { const top = Math.round(u * 1.9), w = (W - gap * 3) / 2; ranger(c, gap, top, w, H - top - gap, s, me, t, dt, ids[0]); ranger(c, gap * 2 + w, top, w, H - top - gap, s, me, t, dt, ids[1]); tY = u * 0.95; }
        else {
          const cols = n <= 4 ? 2 : n <= 6 ? 3 : 4;                     // up to eight windows: 2x2, 3x2 or 4x2
          const w = (W - gap * (cols + 1)) / cols, h = (H - gap * 3) / 2;
          for (let i = 0; i < Math.min(8, n); i++) ranger(c, gap + (i % cols) * (w + gap), gap + Math.floor(i / cols) * (h + gap), w, h, s, me, t, dt, ids[i]);
          if (n === 3) infoPanel(c, gap * 2 + w, gap * 2 + h, w, h, s, me, t);
          tY = H / 2;
        }
        if (spotFlash > 0 && s.ph === 'play') {
          c.save(); c.globalAlpha = Math.min(1, spotFlash * 2.5);
          label(c, 'BANDIT SPOTTED!', W / 2, n === 1 ? H * 0.24 : tY > H / 3 ? tY - u * 1.9 : H * 0.31, u * 0.82 * (1 + (1 - spotFlash) * 0.15), RED, WHITE, { rim: u * 0.12, rot: -0.03, seed: 17, stitch: 'rgba(255,250,240,0.7)' });
          c.restore();
        }
      }
      if (s.ph === 'play') ticket(c, W / 2, tY, s.time, u, t);
      c.fillStyle = grain; c.fillRect(0, 0, W, H);                       // one sheet of fibre over everything
      if (charmSay > 0) { charmSay -= dt; }
    }

    function event(e, me) {
      switch (e.k) {
        case 'go': me.sfx('go'); break;
        case 'lunge': me.sfx('dive'); parts.burst(e.x, e.y, 8, { col: DUST, v: 3, size: 0.13, life: 0.45 }); break;
        case 'miss': me.sfx('thud'); parts.burst(e.x, e.y, 12, { col: DUST, v: 4, size: 0.14, life: 0.55 }); shake = 0.15; if (e.near) { parts.say(e.x, e.y - 1, 'SO CLOSE!', CREAM, 0.8); if (me.role === 'solo') me.buzz(60); } break;
        case 'dash': me.sfx('dash'); parts.burst(e.x, e.y, 14, { col: PARTY, v: 4.5, size: 0.13, life: 0.6 }); break;
        case 'catch': me.sfx('catch'); parts.burst(e.x, e.y, 30, { col: PARTY, v: 9, size: 0.16, life: 1.1 }); parts.burst(e.x, e.y, 14, { col: [MUST, WHITE, RUST], v: 7, size: 0.22, life: 1, type: 'star' }); parts.ring(e.x, e.y, WHITE, 3, 0.6); parts.say(e.x, e.y - 1, 'GOTCHA!', MUST, 1.0); shake = 0.5; me.buzz(200); break;
        case 'charmSpawn': me.sfx('chime'); parts.ring(e.x, e.y, MUST, 4, 0.9); break;
        case 'charmGet': me.sfx('power'); parts.burst(e.x, e.y, 30, { col: [MUST, WHITE], v: 8, type: 'star', size: 0.2, life: 0.8 }); parts.say(e.x, e.y - 1, 'CHARGED!', MUST, 0.85); if (me.role === 'solo') me.buzz(120); break;
        case 'charmDeny': me.sfx('deny'); parts.burst(e.x, e.y, 20, { col: [MUST, INK, KRAFT], v: 6, size: 0.14 }); parts.say(e.x, e.y - 1, 'SMASHED!', CREAM, 0.75); break;
        case 'charmEnd': me.sfx('deny'); break;
        case 'zap': me.sfx('zap'); parts.burst(e.x, e.y, 18, { col: [MUST, WHITE], v: 7, type: 'star', size: 0.18 }); shake = 0.3; if (e.id === me.pid) me.buzz(300); break;
        case 'tick': me.sfx('tick', 1, e.n); break;
        case 'timeup': me.sfx('horn'); break;
      }
    }
    return { draw, event, music: 'chase' };
  }
  RP.VIEWS.chase = { create, BANDIT };
})();
