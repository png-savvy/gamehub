// Rival Park - ORCHARD RAID (pictures). A sunny gouache storybook: flat opaque shapes, dry-brush streaks,
// slightly off-register edges, no black outlines (darker shapes of the same hue do that job).
// Raiders get close split-screen panes; the Keepers' phone auto-zooms and shows no arrows to anyone off screen.
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const TS = 64;                                   // baked map: pixels per tile
  const SP = 96;                                   // tree sprites: pixels per tile
  const KEEPER = ['#ff8a3d', '#19c3b1', '#b178ff'];
  // ---------------------------------------------------------------- the paint box
  const P = {
    paper: '#f7efd9', paper2: '#eadfbf', paperDk: '#cdb98a',
    grass: '#a5ca5c', grassLt: '#bcd971', grassMd: '#93bd50', grassSh: '#74a244', tuft: '#5d9140',
    hedge: '#478f45', leaf: '#4f9a47', leafLt: '#83c157', leafHi: '#b4d868', leafDk: '#2f6b3b', pine: '#24452c',
    sage: '#8fba8f', sageLt: '#b3d3ab', sageDk: '#5f9672',
    butter: '#f6d76b', butterDk: '#d1a53a', sand: '#dccb8b',
    red: '#d9482f', redDk: '#9c2f1e', redLt: '#ee7a5c',
    sky: '#77bedb', skyLt: '#a3d6e6', skyDk: '#4b93b6',
    wood: '#c9925a', woodDk: '#8a5a3a', woodDp: '#5e3b26', woodLt: '#e0b47e',
    earth: '#bd9566', earthLt: '#cfab7c', sackLt: '#f0e2b6', sack: '#dcc48c', sackDk: '#a8824c', eye: '#3a2a20',
  };
  const SHADOW = 'rgba(52,96,50,0.5)';
  const FRUIT = [[P.red, P.redDk], ['#f2a62e', '#c2731a'], ['#f08f86', '#c25a58']];
  const FONT = '"Cooper Black", "Bookman Old Style", Rockwell, Georgia, "DejaVu Serif", "Noto Serif", serif';
  const font = (px) => '900 ' + Math.max(6, Math.round(px)) + 'px ' + FONT;

  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const el = (c, x, y, rx, ry, rot) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); c.fill(); };
  // lettering: every letter set by hand (a little up, a little down, a little turned), one flat colour with a
  // second, slightly misprinted colour underneath when asked
  const wcache = new Map();
  function ink(c, str, x, y, px, col, o) {
    o = o || {};
    const f = font(px); c.font = f; c.textAlign = 'left'; c.textBaseline = 'middle';
    const ws = []; let w = 0;
    for (let i = 0; i < str.length; i++) {
      const key = f + str[i]; let cw = wcache.get(key);
      if (cw === undefined) { if (wcache.size > 5000) wcache.clear(); cw = c.measureText(str[i]).width; wcache.set(key, cw); }
      ws.push(cw); w += cw;
    }
    let cx = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch !== ' ') {
        const dy = (D.hash(i * 7 + 3, str.length) - 0.5) * px * 0.13, rot = (D.hash(str.length + 5, i * 3 + 1) - 0.5) * 0.11;
        c.save(); c.translate(cx + ws[i] / 2, y + dy); c.rotate(rot);
        if (o.under) { c.fillStyle = o.under; c.fillText(ch, -ws[i] / 2 + px * 0.07, px * 0.09); }
        c.fillStyle = col; c.fillText(ch, -ws[i] / 2, 0);
        c.restore();
      }
      cx += ws[i];
    }
  }
  // a wobbly hand-cut blob
  function blob(c, x, y, rx, ry, rnd, j) {
    const n = 10, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + (rnd() - 0.5) * (j || 0.3); pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
    c.beginPath();
    c.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    c.closePath();
  }
  // a hand-cut card: four corners nudged out of true
  function rough(c, x, y, w, h, j, seed) {
    const q = (k) => (D.hash(seed + k, k * 3 + 1) - 0.5) * 2 * j;
    c.beginPath();
    c.moveTo(x + q(1), y + q(2)); c.lineTo(x + w * 0.5, y + q(3) * 0.6); c.lineTo(x + w + q(4), y + q(5));
    c.lineTo(x + w + q(6), y + h + q(7)); c.lineTo(x + w * 0.5, y + h + q(8) * 0.6); c.lineTo(x + q(9), y + h + q(10));
    c.closePath();
  }
  // one pull of a nearly dry brush: a bundle of broken bristle lines
  function dry(c, x, y, len, wid, ang, col, rnd, alpha) {
    c.save(); c.translate(x, y); c.rotate(ang); c.strokeStyle = col; c.lineCap = 'round';
    const n = Math.max(3, Math.round(wid / 2.4)); c.lineWidth = Math.max(1, wid / n * 1.2);
    for (let i = 0; i < n; i++) {
      if (rnd() < 0.2) continue;
      const yy = (i / (n - 1) - 0.5) * wid, x0 = -len / 2 + rnd() * len * 0.25, x1 = len / 2 - rnd() * len * 0.3;
      c.globalAlpha = (alpha || 1) * (0.45 + rnd() * 0.55);
      c.beginPath();
      if (rnd() < 0.45) { const xm = x0 + (x1 - x0) * (0.3 + rnd() * 0.4), gp = len * 0.05; c.moveTo(x0, yy); c.lineTo(xm - gp, yy); c.moveTo(xm + gp, yy); c.lineTo(x1, yy); }
      else { c.moveTo(x0, yy); c.lineTo(x1, yy); }
      c.stroke();
    }
    c.restore();
  }
  // paper tooth: tiny light and dark specks over whatever is already painted
  function tooth(c, w, h, rnd, n, atop) {
    c.save(); if (atop) c.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < n; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(255,250,230,0.10)' : 'rgba(40,60,30,0.07)'; const s = 1 + rnd() * 2.2; c.fillRect(rnd() * w, rnd() * h, s * (1 + rnd() * 3), s); }
    c.restore();
  }

  // ---------------------------------------------------------------- the orchard floor, painted once
  function bake(G) {
    const g = G.MAP;
    const cv = document.createElement('canvas');
    cv.width = g.w * TS; cv.height = g.h * TS;
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, rnd = rng(77);
    const tag = (x, y) => g.tag[y * g.w + x];
    const inb = (x, y) => x >= 0 && y >= 0 && x < g.w && y < g.h;
    const hedge = (x, y) => !inb(x, y) || (g.solid(x, y) && tag(x, y) !== 2 && tag(x, y) !== 3);
    const pond = (x, y) => inb(x, y) && tag(x, y) === 2;
    const open = (px, py) => { const x = Math.floor(px / TS), y = Math.floor(py / TS); return inb(x, y) && !g.solid(x, y); };
    // lawn: flat ground colour, big soft patches, then streaks of a drying brush
    c.fillStyle = P.grass; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 150; i++) {
      c.fillStyle = ['#accf62', '#9ec458', '#a9cc5e', '#b2d367', '#a0c65a'][i % 5];
      blob(c, rnd() * W, rnd() * H, TS * (1.2 + rnd() * 3), TS * (0.7 + rnd() * 1.6), rnd, 0.5); c.fill();
    }
    // mown bands on the slant give the page its big shapes
    c.save(); c.rotate(-0.22);
    for (let k = -2; k < 16; k++) {
      const y0 = k * TS * 5.2;
      c.globalAlpha = 0.42; c.fillStyle = '#bcdc70'; c.fillRect(-W * 0.3, y0, W * 1.6, TS * 2.6);
      for (let i = 0; i < 46; i++) dry(c, -W * 0.3 + rnd() * W * 1.6, y0 + (rnd() < 0.5 ? 0 : TS * 2.6) + (rnd() - 0.5) * TS * 0.3, TS * (1.5 + rnd() * 3), TS * 0.3, (rnd() - 0.5) * 0.06, rnd() < 0.5 ? '#b9da6e' : P.grass, rnd, 0.6);
    }
    c.restore();
    c.globalAlpha = 0.5; c.fillStyle = '#8fba4c';
    for (let i = 0; i < 46; i++) { blob(c, rnd() * W, rnd() * H, TS * (0.5 + rnd() * 0.9), TS * (0.3 + rnd() * 0.5), rnd, 0.6); c.fill(); }
    c.globalAlpha = 1;
    for (let i = 0; i < 700; i++) dry(c, rnd() * W, rnd() * H, TS * (0.8 + rnd() * 2.4), TS * (0.12 + rnd() * 0.3), (rnd() - 0.5) * 0.35, rnd() < 0.5 ? P.grassLt : P.grassMd, rnd, 0.5);
    // worn butter-coloured ground where the Raiders stand to shake a tree
    for (const tr of G.TREES) for (const p of tr.pads) {
      c.fillStyle = P.grassSh; blob(c, p.x * TS + TS * 0.04, p.y * TS + TS * 0.12, TS * 0.98, TS * 0.72, rnd, 0.35); c.fill();
      c.fillStyle = P.earth; blob(c, p.x * TS, p.y * TS + TS * 0.06, TS * 0.9, TS * 0.64, rnd, 0.35); c.fill();
      c.fillStyle = P.earthLt; blob(c, p.x * TS - TS * 0.08, p.y * TS, TS * 0.66, TS * 0.44, rnd, 0.35); c.fill();
      for (let i = 0; i < 4; i++) dry(c, p.x * TS + (rnd() - 0.5) * TS, p.y * TS + (rnd() - 0.5) * TS * 0.7, TS * 0.7, TS * 0.12, (rnd() - 0.5) * 0.4, P.woodDk, rnd, 0.3);
    }
    // dappled shade under every tree: a pool of darker green shot through with sun spots and loose leaf shapes
    for (const tr of G.TREES) {
      const R = TS * (0.95 + tr.need * 0.17), cx = tr.x * TS + R * 0.18, cy = tr.y * TS + TS * 0.42;
      const pool = (k, ox, oy) => { c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + tr.i, lx = cx + ox + Math.cos(a) * R * 0.62 * k, ly = cy + oy + Math.sin(a) * R * 0.27 * k, lr = R * (0.36 + D.hash(tr.i * 3 + i, i) * 0.14) * k; c.moveTo(lx + lr, ly); c.ellipse(lx, ly, lr, lr * 0.62, 0, 0, TAU); } c.fill(); };
      c.fillStyle = P.grassSh; pool(1, 0, 0);
      for (let i = 0; i < 16; i++) { const a = rnd() * TAU, d = 1.02 + rnd() * 0.22; el(c, cx + Math.cos(a) * R * d, cy + Math.sin(a) * R * 0.5 * d, TS * (0.07 + rnd() * 0.07), TS * (0.045 + rnd() * 0.04), rnd() * 3); }
      c.fillStyle = '#83ae48'; pool(0.62, -R * 0.08, 0);
      c.fillStyle = P.grassLt;
      for (let i = 0; i < 12; i++) { const a = rnd() * TAU, d = 0.2 + rnd() * 0.65; el(c, cx + Math.cos(a) * R * d, cy + Math.sin(a) * R * 0.42 * d, TS * (0.07 + rnd() * 0.08), TS * (0.04 + rnd() * 0.04), -0.4 + rnd() * 0.5); }
    }
    // tufts and small flowers (white and butter only: red is kept for fruit)
    c.lineCap = 'round';
    for (let i = 0; i < 620; i++) {
      const x = rnd() * W, y = rnd() * H; if (!open(x, y)) continue;
      // tufts come in clumps and in three sizes so they never read as a stamp
      const nn = rnd() < 0.3 ? 3 : 1;
      for (let q = 0; q < nn; q++) {
        const tx = x + (q ? (rnd() - 0.5) * TS * 0.9 : 0), ty = y + (q ? (rnd() - 0.5) * TS * 0.5 : 0), k = TS * (0.6 + rnd() * 0.9), lean = (rnd() - 0.5) * 0.12;
        c.strokeStyle = rnd() < 0.7 ? P.tuft : P.leafHi; c.lineWidth = TS * 0.045; c.globalAlpha = 0.85;
        c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx - k * 0.02, ty - k * 0.1, tx - k * (0.09 - lean), ty - k * 0.16); c.moveTo(tx + k * 0.03, ty); c.lineTo(tx + k * (0.02 + lean), ty - k * 0.21);
        if (rnd() < 0.7) { c.moveTo(tx + k * 0.06, ty); c.quadraticCurveTo(tx + k * 0.08, ty - k * 0.08, tx + k * (0.15 + lean), ty - k * 0.13); }
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 260; i++) {
      const x = rnd() * W, y = rnd() * H; if (!open(x, y)) continue;
      const white = rnd() < 0.55, r = TS * (0.05 + rnd() * 0.025);
      c.fillStyle = P.tuft; el(c, x + r * 0.5, y + r * 0.9, r * 1.5, r * 0.8);
      c.fillStyle = white ? P.paper : P.butter;
      for (let k = 0; k < 5; k++) el(c, x + Math.cos(k * 1.257 + i) * r * 1.1, y + Math.sin(k * 1.257 + i) * r * 1.1, r * 0.75, r * 0.55, k * 1.257 + i);
      c.fillStyle = white ? P.butter : P.butterDk; el(c, x, y, r * 0.55, r * 0.55);
    }
    // ---- ponds: sandy bank, darker rim of water, a lighter sheet printed a little off
    const pondPass = (r, ox, oy) => {
      for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
        if (!pond(x, y)) continue;
        const cx = (x + 0.5) * TS + ox, cy = (y + 0.5) * TS + oy;
        el(c, cx, cy, r * (0.97 + D.hash(x, y) * 0.08), r * (0.97 + D.hash(y, x) * 0.08));
        if (pond(x + 1, y)) c.fillRect(cx, cy - r, TS, r * 2);
        if (pond(x, y + 1)) c.fillRect(cx - r, cy, r * 2, TS);
      }
    };
    c.fillStyle = P.grassSh; pondPass(TS * 0.92, TS * 0.05, TS * 0.1);
    c.fillStyle = P.sand; pondPass(TS * 0.88, 0, 0);
    c.fillStyle = P.skyDk; pondPass(TS * 0.73, 0, 0);
    c.fillStyle = P.sky; pondPass(TS * 0.68, TS * 0.03, TS * 0.07);
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (!pond(x, y)) continue;
      const X = x * TS, Y = y * TS, h = D.hash(x, y);
      dry(c, X + TS * (0.2 + h * 0.6), Y + TS * (0.25 + D.hash(y, x) * 0.5), TS * (0.4 + D.hash(x * 2, y) * 0.7), TS * 0.16, -0.05, P.skyLt, rnd, 0.9);
      dry(c, X + TS * (0.6 - h * 0.3), Y + TS * (0.75 - h * 0.2), TS * 0.4, TS * 0.07, 0.05, P.paper, rnd, 0.9);
      if (h > 0.5) {                               // a lily pad with a butter flower
        const lx = X + TS * (0.3 + D.hash(x * 3, y * 7) * 0.45), ly = Y + TS * (0.3 + D.hash(y * 5, x * 2) * 0.45), lr = TS * (0.13 + h * 0.07);
        c.fillStyle = P.leafDk; c.beginPath(); c.moveTo(lx + 2, ly + 3); c.arc(lx + 2, ly + 3, lr, 0.5, TAU - 0.1); c.fill();
        c.fillStyle = P.leafLt; c.beginPath(); c.moveTo(lx, ly); c.arc(lx, ly, lr, 0.5, TAU - 0.1); c.fill();
        if (h > 0.78) { c.fillStyle = P.paper; for (let k = 0; k < 5; k++) el(c, lx + Math.cos(k * 1.257) * lr * 0.4, ly - lr * 0.2 + Math.sin(k * 1.257) * lr * 0.4, lr * 0.3, lr * 0.2, k * 1.257); c.fillStyle = P.butter; el(c, lx, ly - lr * 0.2, lr * 0.2, lr * 0.2); }
      }
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1]]) {      // a few painted stones along the bank
        if (pond(x + dx, y + dy) || D.hash(x * 4 + dx, y * 6 + dy) < 0.45) continue;
        const sx = X + TS * (0.5 + dx * 0.72 + (D.hash(x, y * 3 + dx) - 0.5) * 0.5), sy = Y + TS * (0.5 + dy * 0.72 + (D.hash(x * 3 + dy, y) - 0.5) * 0.5), sr = TS * (0.09 + D.hash(x + dx, y + dy) * 0.06);
        c.fillStyle = P.sageDk; el(c, sx + sr * 0.2, sy + sr * 0.25, sr * 1.25, sr * 0.9);
        c.fillStyle = '#d6cfb4'; el(c, sx, sy, sr * 1.2, sr * 0.82);
        c.fillStyle = P.paper2; el(c, sx - sr * 0.3, sy - sr * 0.25, sr * 0.5, sr * 0.25, -0.3);
      }
      if (!pond(x - 1, y) && h < 0.6) {            // reeds on the bank
        c.strokeStyle = P.leafDk; c.lineWidth = TS * 0.05;
        for (let k = 0; k < 3; k++) { const rx = X + TS * (0.02 + k * 0.09), ry = Y + TS * (0.75 - k * 0.12); c.beginPath(); c.moveTo(rx, ry); c.quadraticCurveTo(rx - TS * 0.04, ry - TS * 0.25, rx + TS * (0.04 * k - 0.06), ry - TS * 0.5); c.stroke(); c.fillStyle = P.woodDk; el(c, rx + TS * (0.04 * k - 0.06), ry - TS * 0.5, TS * 0.04, TS * 0.1, 0.2); }
      }
    }
    // ---- hedges: one lumpy mass per pass so that neighbouring cells join up
    const mass = (x, y, ox, oy, grow) => {
      const X = x * TS + ox, Y = y * TS + oy, s = TS * 0.2;
      const L = !hedge(x - 1, y), R = !hedge(x + 1, y), U = !hedge(x, y - 1), Dn = !hedge(x, y + 1);
      const x0 = X + (L ? s : -1), y0 = Y + (U ? s : -1), x1 = X + TS - (R ? s : -1), y1 = Y + TS - (Dn ? s : -1);
      c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0);
      const circ = (cx, cy, k) => { const r = TS * (0.24 + D.hash(x * 7 + k, y * 13 + k) * 0.13) + grow; c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, TAU); };
      if (U) { circ(X + TS * 0.27, Y + s + TS * 0.04, 1); circ(X + TS * 0.73, Y + s + TS * 0.04, 2); }
      if (Dn) { circ(X + TS * 0.27, Y + TS - s - TS * 0.04, 3); circ(X + TS * 0.73, Y + TS - s - TS * 0.04, 4); }
      if (L) { circ(X + s + TS * 0.04, Y + TS * 0.27, 5); circ(X + s + TS * 0.04, Y + TS * 0.73, 6); }
      if (R) { circ(X + TS - s - TS * 0.04, Y + TS * 0.27, 7); circ(X + TS - s - TS * 0.04, Y + TS * 0.73, 8); }
      c.fill();
    };
    const each = (fn) => { for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (hedge(x, y)) fn(x, y); };
    const lift = TS * 0.24;
    c.fillStyle = P.grassSh; each((x, y) => mass(x, y, TS * 0.14, TS * 0.26, 0));
    c.fillStyle = P.leafDk; each((x, y) => mass(x, y, 0, 0, TS * 0.01));
    c.fillStyle = P.hedge; each((x, y) => mass(x, y, -TS * 0.02, -lift, -TS * 0.015));
    each((x, y) => {
      const X = x * TS, Y = y * TS - lift, rim = x === 0 || y === 0 || x === g.w - 1 || y === g.h - 1;
      for (let i = 0; i < 9; i++) {
        const h = D.hash(x * 5 + i, y * 3 + i * 7), px = X + TS * (0.12 + D.hash(x + i * 3, y) * 0.76), py = Y + TS * (0.1 + D.hash(x, y + i * 3) * 0.7);
        c.fillStyle = h > 0.8 ? P.leafHi : h > 0.45 ? P.leafLt : h > 0.2 ? P.leaf : P.leafDk; c.globalAlpha = rim ? 0.75 : 1;
        el(c, px, py, TS * (0.09 + h * 0.07), TS * (0.05 + h * 0.03), -0.5 + h * 1.6);
      }
      c.globalAlpha = 1;
      if (D.hash(x * 3, y * 11) > 0.55) dry(c, X + TS * 0.5, Y + TS * 0.3, TS * 0.8, TS * 0.18, -0.2, P.leafLt, rnd, 0.6);
      if (!rim && D.hash(x * 9, y * 5) > 0.8) { c.fillStyle = P.paper; for (let k = 0; k < 4; k++) el(c, X + TS * 0.5 + Math.cos(k * 1.57) * TS * 0.05, Y + TS * 0.45 + Math.sin(k * 1.57) * TS * 0.05, TS * 0.045, TS * 0.045); c.fillStyle = P.butter; el(c, X + TS * 0.5, Y + TS * 0.45, TS * 0.03, TS * 0.03); }
    });
    tooth(c, W, H, rnd, 9000);
    return cv;
  }

  // ---------------------------------------------------------------- trees (pre-painted, one per size and state)
  const treeCache = {};
  function treeSprite(need, ripe) {
    const key = need + (ripe ? 'r' : 'u');
    if (treeCache[key]) return treeCache[key];
    const R = SP * (0.95 + need * 0.17), w = Math.ceil(R * 2.7), top = SP * 0.75 + R * 1.75, h = Math.ceil(top + SP * 0.6);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const c = cv.getContext('2d'), rnd = rng(need * 31 + (ripe ? 5 : 9));
    const x = w / 2, y = top, cy = y - SP * 0.75 - R * 0.55;
    // trunk: a tapered slab, a dark side and one light pull of the brush
    const tw = SP * (0.2 + need * 0.035);
    c.fillStyle = P.woodDp; c.beginPath(); c.moveTo(x - tw * 0.9 + 4, y - SP * 0.9); c.lineTo(x + tw * 0.9 + 4, y - SP * 0.9); c.lineTo(x + tw * 1.5 + 4, y + SP * 0.42); c.lineTo(x - tw * 1.4 + 4, y + SP * 0.44); c.fill();
    c.fillStyle = P.woodDk; c.beginPath(); c.moveTo(x - tw * 0.9, y - SP * 0.9); c.lineTo(x + tw * 0.75, y - SP * 0.9); c.lineTo(x + tw * 1.2, y + SP * 0.4); c.lineTo(x - tw * 1.5, y + SP * 0.4); c.fill();
    dry(c, x - tw * 0.4, y - SP * 0.2, SP * 0.9, tw * 0.5, Math.PI / 2 + 0.05, P.wood, rnd, 0.9);
    // canopy: a dark shape printed low and right, the leaf colour on top, then visible dabs
    const lobes = (ox, oy, k) => { c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3, lx = x + ox + Math.cos(a) * R * 0.52, ly = cy + oy + Math.sin(a) * R * 0.42; c.moveTo(lx + R * 0.55 * k, ly); c.arc(lx, ly, R * 0.55 * k, 0, TAU); } c.fill(); };
    const dk = ripe ? P.leafDk : P.sageDk, md = ripe ? P.leaf : P.sage, lt = ripe ? P.leafLt : P.sageLt, hi = ripe ? P.leafHi : '#cfe3c2';
    c.fillStyle = dk; lobes(R * 0.05, R * 0.09, 1.0);
    c.fillStyle = md; lobes(-R * 0.02, -R * 0.02, 0.96);
    const n = 70 + need * 22;
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * 0.92, px = x + Math.cos(a) * R * d, py = cy + Math.sin(a) * R * 0.86 * d;
      const lit = (-(px - x) * 0.6 - (py - cy)) / R + (rnd() - 0.5) * 0.5;      // light from the upper left
      c.fillStyle = lit > 0.5 ? hi : lit > 0.0 ? lt : lit > -0.45 ? md : dk;
      el(c, px, py, R * (0.07 + rnd() * 0.07), R * (0.035 + rnd() * 0.03), a + Math.PI / 2 + (rnd() - 0.5));
    }
    dry(c, x - R * 0.3, cy - R * 0.45, R * 0.8, R * 0.2, -0.35, hi, rnd, 0.7);
    dry(c, x + R * 0.35, cy + R * 0.5, R * 0.7, R * 0.16, -0.3, dk, rnd, 0.6);
    tooth(c, w, h, rnd, 500, true);
    return (treeCache[key] = { cv, ox: x / SP, oy: y / SP, w: w / SP, h: h / SP });
  }

  // ---------------------------------------------------------------- small painted things
  function fruit(c, x, y, r, kind, ground) {
    const f = FRUIT[kind % 3];
    if (ground) { c.fillStyle = SHADOW; el(c, x + r * 0.2, y + r * 0.85, r * 0.95, r * 0.35); }
    c.fillStyle = f[1]; el(c, x + r * 0.12, y + r * 0.14, r * 1.06, r);
    c.fillStyle = f[0]; el(c, x, y, r * 1.02, r * 0.94);
    c.strokeStyle = P.paper; c.lineWidth = r * 0.2; c.lineCap = 'round';
    c.beginPath(); c.arc(x, y, r * 0.6, Math.PI * 1.05, Math.PI * 1.42); c.stroke();
    c.strokeStyle = P.woodDp; c.lineWidth = r * 0.18; c.beginPath(); c.moveTo(x, y - r * 0.8); c.lineTo(x + r * 0.18, y - r * 1.3); c.stroke();
    c.fillStyle = P.leafLt; el(c, x + r * 0.55, y - r * 1.18, r * 0.4, r * 0.19, -0.5);
  }
  // seed-packet name label: cream card, colour band, dark green lettering
  function label(c, x, y, name, col, px) {
    c.font = font(px);
    const tw = c.measureText(name).width, w = tw + px * 1.9, h = px * 1.5, x0 = x - w / 2, y0 = y - h / 2;
    c.save(); c.translate(x, y); c.rotate((D.hash(name.length * 7, name.charCodeAt(0) || 1) - 0.5) * 0.09); c.translate(-x, -y);
    c.fillStyle = D.shade(col, -0.4); c.fillRect(x0 + px * 0.1, y0 + px * 0.14, w, h);
    c.fillStyle = P.paper; c.fillRect(x0, y0, w, h);
    c.fillStyle = col; c.fillRect(x0, y0, px * 0.62, h); c.fillRect(x0 - px * 0.04, y0 + h - px * 0.16, w + px * 0.04, px * 0.16);
    ink(c, name, x + px * 0.32, y - px * 0.02, px, P.pine);
    c.restore();
  }
  // HUD boards are painted once per size and kept
  const cache = new Map();
  function board(c, kind, x, y, w, h, col) {
    w = Math.max(4, Math.round(w)); h = Math.max(4, Math.round(h));
    const key = kind + '|' + w + '|' + h + '|' + (col || '');
    let s = cache.get(key);
    if (!s) {
      if (cache.size > 80) cache.clear();
      const dpr = Math.min(2, self.devicePixelRatio || 1), pad = Math.ceil(h * 0.14) + 4;
      const cv = document.createElement('canvas'); cv.width = Math.ceil((w + pad * 2) * dpr); cv.height = Math.ceil((h + pad * 2) * dpr);
      const cc = cv.getContext('2d'); cc.scale(dpr, dpr); cc.translate(pad, pad);
      paintBoard(cc, kind, w, h, col);
      s = { cv, pad }; cache.set(key, s);
    }
    c.drawImage(s.cv, x - s.pad, y - s.pad, w + s.pad * 2, h + s.pad * 2);
  }
  function paintBoard(c, kind, w, h, col) {
    const rnd = rng(w * 13 + h * 7 + kind.length), j = Math.min(5, h * 0.05), o = Math.min(6, Math.max(2, h * 0.07)), seed = w + h;
    if (kind === 'wood') {                         // a market sign: plank, grain, cream panel painted on it
      c.fillStyle = P.woodDp; rough(c, o, o, w, h, j, seed); c.fill();
      c.fillStyle = P.wood; rough(c, 0, 0, w, h, j, seed); c.fill();
      c.save(); rough(c, 0, 0, w, h, j, seed); c.clip();
      for (let i = 0; i < 12 + h / 12; i++) dry(c, rnd() * w, rnd() * h, w * (0.3 + rnd() * 0.5), Math.min(14, h * 0.14), (rnd() - 0.5) * 0.04, rnd() < 0.5 ? P.woodLt : P.woodDk, rnd, 0.55);
      c.restore();
      const m = Math.min(22, h * 0.13);
      c.fillStyle = P.paperDk; rough(c, m + 1.5, m + 1.5, w - m * 2, h - m * 2, j * 0.6, seed + 3); c.fill();
      c.fillStyle = P.paper; rough(c, m, m, w - m * 2, h - m * 2, j * 0.6, seed + 3); c.fill();
      for (let i = 0; i < 4; i++) dry(c, m + rnd() * (w - m * 2), m + rnd() * (h - m * 2), w * 0.3, h * 0.1, 0, P.paper2, rnd, 0.7);
      c.fillStyle = P.woodDp; el(c, m * 0.5, h / 2, m * 0.2, m * 0.2); el(c, w - m * 0.5, h / 2, m * 0.2, m * 0.2);
    } else if (kind === 'packet') {                // a seed packet: cream card with a tomato band and a scalloped flap
      c.fillStyle = P.paperDk; rough(c, o, o, w, h, j, seed); c.fill();
      c.fillStyle = '#f8e29a'; rough(c, 0, 0, w, h, j, seed); c.fill();
      c.save(); rough(c, 0, 0, w, h, j, seed); c.clip();
      c.fillStyle = P.red; c.fillRect(-2, -2, w + 4, h * 0.2 + 2);
      const nb = Math.max(4, Math.round(w / (h * 0.22)));
      for (let i = 0; i < nb; i++) el(c, (i + 0.5) * w / nb, h * 0.2, w / nb * 0.5, h * 0.07);
      c.fillStyle = P.leaf; c.fillRect(-2, h * 0.9, w + 4, h * 0.12);
      dry(c, w * 0.5, h * 0.09, w * 0.8, h * 0.08, 0, P.redLt, rnd, 0.7);
      for (let i = 0; i < 4; i++) dry(c, rnd() * w, h * (0.35 + rnd() * 0.5), w * 0.4, h * 0.1, 0, P.butter, rnd, 0.6);
      c.restore();
    } else if (kind === 'red') {
      c.fillStyle = P.redDk; rough(c, o, o, w, h, j, seed); c.fill();
      c.fillStyle = P.red; rough(c, 0, 0, w, h, j, seed); c.fill();
      c.save(); rough(c, 0, 0, w, h, j, seed); c.clip();
      for (let i = 0; i < 7; i++) dry(c, rnd() * w, rnd() * h, w * 0.5, h * 0.12, 0, P.redLt, rnd, 0.5);
      c.restore();
    } else if (kind === 'page') {                  // the cream page behind the Raiders' windows
      c.fillStyle = P.paper2; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) dry(c, rnd() * w, rnd() * h, w * (0.08 + rnd() * 0.2), 10 + rnd() * 16, (rnd() - 0.5) * 0.1, rnd() < 0.6 ? P.paper : '#e0d2ab', rnd, 0.5);
      tooth(c, w, h, rnd, 1500);
    } else {                                       // 'card': a cream card, with a colour band when one is given
      c.fillStyle = col ? D.shade(col, -0.4) : P.paperDk; rough(c, o, o, w, h, j, seed); c.fill();
      c.fillStyle = P.paper; rough(c, 0, 0, w, h, j, seed); c.fill();
      c.save(); rough(c, 0, 0, w, h, j, seed); c.clip();
      for (let i = 0; i < 4; i++) dry(c, rnd() * w, rnd() * h, w * 0.4, h * 0.12, 0, P.paper2, rnd, 0.7);
      if (col) { c.fillStyle = col; c.fillRect(-2, -2, h * 0.5 + 2, h + 4); c.fillRect(-2, h * 0.86, w + 4, h * 0.2); }
      c.restore();
    }
    tooth(c, w + 8, h + 8, rnd, Math.min(1500, w * h / 60), true);
  }

  // ---------------------------------------------------------------- the cast
  // A Raider: a plump animal in a striped jersey, lugging a burlap sack that swells with every fruit.
  function raider(c, x, y, r, o, t) {
    const col = o.col, dark = D.shade(col, -0.5), lite = D.shade(col, 0.55), kind = o.kind || 'bear';
    const fx = Math.cos(o.a || 0), fy = Math.sin(o.a || 0), mv = Math.min(1, o.sp || 0), ph = t * 13 + (o.seed || 0);
    const bob = mv > 0.1 ? Math.abs(Math.sin(ph)) * r * 0.16 * mv : Math.sin(t * 2.2 + (o.seed || 0)) * r * 0.03;
    c.save();
    if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
    c.translate(x, y); c.scale(o.scale || 1, o.scale || 1);
    c.fillStyle = SHADOW; el(c, r * 0.14, r * 0.66, r * 0.98, r * 0.34);
    const hx = fx * r * 0.16, hy = -r * 0.52 - bob + fy * r * 0.08, hr = r * 0.8, by = r * 0.18 - bob * 0.5;
    const ears = (gr) => {
      for (const sx of [-1, 1]) {
        c.beginPath();
        if (kind === 'fox' || kind === 'cat') { const w = kind === 'fox' ? 0.44 : 0.36, h = kind === 'fox' ? 0.72 : 0.5; c.moveTo(hx + sx * hr * 0.15, hy - hr * 0.6); c.lineTo(hx + sx * (hr * (0.25 + w * 1.1) + gr), hy - hr * (0.75 + h) - gr); c.lineTo(hx + sx * (hr * 0.98 + gr), hy - hr * 0.15); c.closePath(); }
        else if (kind === 'bunny') c.ellipse(hx + sx * hr * 0.42, hy - hr * 1.25, hr * 0.24 + gr, hr * 0.62 + gr, sx * 0.18, 0, TAU);
        else c.arc(hx + sx * hr * 0.68, hy - hr * 0.68, hr * 0.34 + gr, 0, TAU);
        c.fill();
      }
    };
    // the darker shape underneath, printed a little low and right: it does the work of an outline
    c.fillStyle = dark;
    c.save(); c.translate(r * 0.06, r * 0.08);
    el(c, 0, by, r * 0.8, r * 0.68); ears(r * 0.09); el(c, hx, hy, hr + r * 0.09, hr + r * 0.09);
    c.restore();
    const step = Math.sin(ph) * r * 0.28 * mv;
    el(c, -r * 0.36 + fx * step, r * 0.56 + fy * step * 0.6, r * 0.27, r * 0.17);
    el(c, r * 0.36 - fx * step, r * 0.56 - fy * step * 0.6, r * 0.27, r * 0.17);
    // jersey
    c.fillStyle = col; el(c, 0, by, r * 0.72, r * 0.6);
    c.save(); c.beginPath(); c.ellipse(0, by, r * 0.72, r * 0.6, 0, 0, TAU); c.clip();
    c.strokeStyle = P.paper; c.lineWidth = r * 0.13;
    c.beginPath(); c.ellipse(0, by - r * 0.9, r * 1.2, r * 1.08, 0, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
    c.beginPath(); c.ellipse(0, by - r * 0.9, r * 1.2, r * 1.36, 0, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
    c.restore();
    // the sack
    if (o.n > 0) {
      const sr = r * (0.42 + Math.min(14, o.n) * 0.016), sd = Math.abs(fx) < 0.3 ? -1 : -Math.sign(fx), sx = sd * r * 0.72, sy = by - r * 0.1;
      c.fillStyle = P.sackDk; el(c, sx + r * 0.06, sy + r * 0.08, sr * 1.08, sr * 1.14);
      c.fillStyle = FRUIT[1][0]; el(c, sx + sr * 0.3, sy - sr * 0.95, sr * 0.32, sr * 0.3);
      c.fillStyle = FRUIT[0][0]; el(c, sx - sr * 0.22, sy - sr * 1.02, sr * 0.36, sr * 0.34);
      c.fillStyle = P.sackLt; el(c, sx, sy, sr, sr * 1.04);
      c.fillStyle = P.sack; el(c, sx + sr * 0.2, sy + sr * 0.28, sr * 0.7, sr * 0.62);
      c.fillStyle = P.red; c.fillRect(sx - sr * 0.5, sy - sr * 0.3, sr * 0.42, sr * 0.36);
      c.strokeStyle = P.sackDk; c.lineWidth = sr * 0.16; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx - sr * 0.55, sy - sr * 0.74); c.quadraticCurveTo(sx, sy - sr * 0.52, sx + sr * 0.55, sy - sr * 0.74); c.stroke();
    }
    // head
    c.fillStyle = col; ears(0); el(c, hx, hy, hr, hr);
    if (kind !== 'bear') { c.fillStyle = lite; for (const sx of [-1, 1]) { if (kind === 'bunny') el(c, hx + sx * hr * 0.42, hy - hr * 1.22, hr * 0.1, hr * 0.4, sx * 0.18); else el(c, hx + sx * hr * 0.62, hy - hr * 0.92, hr * 0.12, hr * 0.14); } }
    c.lineCap = 'round';
    c.strokeStyle = D.shade(col, -0.2); c.lineWidth = hr * 0.16; c.beginPath(); c.arc(hx, hy, hr * 0.86, Math.PI * 0.08, Math.PI * 0.5); c.stroke();
    c.strokeStyle = lite; c.lineWidth = hr * 0.11;
    c.beginPath(); c.arc(hx, hy, hr * 0.74, Math.PI * 1.08, Math.PI * 1.4); c.stroke();
    const ox = hx + fx * hr * 0.34, oy = hy + hr * 0.12 + fy * hr * 0.26;
    c.fillStyle = P.paper; el(c, ox, oy + hr * 0.27, hr * 0.42, hr * 0.3);
    c.fillStyle = P.redLt; el(c, ox - hr * 0.56, oy + hr * 0.2, hr * 0.14, hr * 0.1); el(c, ox + hr * 0.56, oy + hr * 0.2, hr * 0.14, hr * 0.1);
    const blink = (Math.sin(t * 0.9 + (o.seed || 0) * 7) > 0.985) ? 0.15 : 1;
    c.fillStyle = P.eye;
    el(c, ox - hr * 0.34, oy - hr * 0.08, hr * 0.12, hr * 0.18 * blink); el(c, ox + hr * 0.34, oy - hr * 0.08, hr * 0.12, hr * 0.18 * blink);
    el(c, ox, oy + hr * 0.2, hr * 0.11, hr * 0.075);
    if (o.bot) {                                   // stand-in robots wear an antenna
      c.strokeStyle = dark; c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(hx, hy - hr); c.lineTo(hx, hy - hr * 1.45); c.stroke();
      c.fillStyle = dark; el(c, hx + r * 0.03, hy - hr * 1.47, hr * 0.19, hr * 0.19);
      c.fillStyle = (Math.sin(t * 5 + (o.seed || 0)) > 0) ? P.red : P.paper; el(c, hx, hy - hr * 1.5, hr * 0.15, hr * 0.15);
    }
    c.restore();
  }
  // A Keeper: a big orchard dog in dungarees and a wide straw hat with a band of its own colour.
  function keeper(c, x, y, r, o, t) {
    const col = o.col, dark = D.shade(col, -0.45), lite = D.shade(col, 0.5);
    const fx = Math.cos(o.a || 0), fy = Math.sin(o.a || 0), mv = Math.min(1, o.sp || 0), ph = t * 13 + (o.seed || 0);
    const bob = mv > 0.1 ? Math.abs(Math.sin(ph)) * r * 0.16 * mv : Math.sin(t * 2.2 + (o.seed || 0)) * r * 0.03;
    c.save(); c.translate(x, y);
    c.fillStyle = SHADOW; el(c, r * 0.14, r * 0.66 + (o.hop || 0), r * 1.0, r * 0.34);
    const hx = fx * r * 0.16, hy = -r * 0.52 - bob + fy * r * 0.08, hr = r * 0.8, by = r * 0.18 - bob * 0.5;
    c.fillStyle = dark;
    c.save(); c.translate(r * 0.06, r * 0.08); el(c, 0, by, r * 0.8, r * 0.68); el(c, hx, hy, hr + r * 0.07, hr + r * 0.07); c.restore();
    const step = Math.sin(ph) * r * 0.28 * mv;
    c.fillStyle = P.woodDp;
    el(c, -r * 0.36 + fx * step, r * 0.58 + fy * step * 0.6, r * 0.29, r * 0.18); el(c, r * 0.36 - fx * step, r * 0.58 - fy * step * 0.6, r * 0.29, r * 0.18);
    c.fillStyle = col; el(c, 0, by, r * 0.74, r * 0.62);
    c.fillStyle = dark; c.beginPath(); c.moveTo(-r * 0.3, by - r * 0.12); c.lineTo(r * 0.3, by - r * 0.12); c.lineTo(r * 0.42, by + r * 0.46); c.lineTo(-r * 0.42, by + r * 0.46); c.fill();   // dungaree bib
    c.fillStyle = P.butter; el(c, -r * 0.2, by + r * 0.02, r * 0.07, r * 0.07); el(c, r * 0.2, by + r * 0.02, r * 0.07, r * 0.07);
    // droopy ears, head
    c.fillStyle = dark; el(c, hx - hr * 0.92, hy + hr * 0.05, hr * 0.3, hr * 0.58, 0.25); el(c, hx + hr * 0.92, hy + hr * 0.05, hr * 0.3, hr * 0.58, -0.25);
    c.fillStyle = col; el(c, hx, hy, hr, hr);
    const ox = hx + fx * hr * 0.34, oy = hy + hr * 0.2 + fy * hr * 0.22;
    c.fillStyle = P.paper; el(c, ox, oy + hr * 0.26, hr * 0.46, hr * 0.33);
    c.fillStyle = P.eye;
    el(c, ox - hr * 0.34, oy - hr * 0.06, hr * 0.12, hr * 0.17); el(c, ox + hr * 0.34, oy - hr * 0.06, hr * 0.12, hr * 0.17);
    el(c, ox, oy + hr * 0.17, hr * 0.16, hr * 0.11);
    // straw hat
    const bx = hx + fx * hr * 0.1, byy = hy - hr * 0.5 + fy * hr * 0.1;
    c.fillStyle = P.butterDk; el(c, bx + r * 0.05, byy + r * 0.07, hr * 1.42, hr * 0.46);
    c.fillStyle = P.butter; el(c, bx, byy, hr * 1.4, hr * 0.44);
    c.fillStyle = P.butterDk; el(c, bx + r * 0.03, byy - hr * 0.2, hr * 0.74, hr * 0.5);
    c.fillStyle = '#fbe591'; c.beginPath(); c.ellipse(bx, byy - hr * 0.12, hr * 0.72, hr * 0.62, 0, Math.PI, TAU); c.fill();
    c.fillStyle = dark; c.beginPath(); c.ellipse(bx, byy - hr * 0.08, hr * 0.73, hr * 0.24, 0, 0, Math.PI); c.ellipse(bx, byy - hr * 0.22, hr * 0.73, hr * 0.2, 0, Math.PI, 0, true); c.fill();
    c.fillStyle = col; c.beginPath(); c.ellipse(bx, byy - hr * 0.1, hr * 0.73, hr * 0.2, 0, 0, Math.PI); c.ellipse(bx, byy - hr * 0.2, hr * 0.73, hr * 0.18, 0, Math.PI, 0, true); c.fill();
    c.strokeStyle = P.butterDk; c.lineWidth = hr * 0.06; c.lineCap = 'round';
    c.beginPath(); c.moveTo(bx - hr * 1.1, byy + hr * 0.05); c.lineTo(bx - hr * 0.8, byy + hr * 0.2); c.moveTo(bx + hr * 0.7, byy + hr * 0.24); c.lineTo(bx + hr * 1.05, byy + hr * 0.1); c.moveTo(bx - hr * 0.2, byy + hr * 0.32); c.lineTo(bx + hr * 0.2, byy + hr * 0.33); c.stroke();
    c.strokeStyle = P.paper; c.lineWidth = hr * 0.08; c.beginPath(); c.ellipse(bx, byy - hr * 0.12, hr * 0.5, hr * 0.44, 0, Math.PI * 1.15, Math.PI * 1.45); c.stroke();
    c.restore();
    void lite;
  }

  function create(cast) {
    const G = RP.GAMES.orchard.layout(cast?.size || 4);
    const g = G.MAP, K = G.K;
    let map = null;
    let shake = 0, bump = 0, lastHeld = 0;
    const wob = G.TREES.map(() => 0);
    // ---- particles, in tiles: leaves, dabs, flicks of the brush, dry rings and lettering
    const parts = [];
    const add = (o) => { if (parts.length < 400) parts.push(Object.assign({ vx: 0, vy: 0, life: 0.6, age: 0, size: 0.15, col: P.paper, type: 'dab', g: 0, drag: 2, rot: Math.random() * 6 }, o)); };
    const burst = (x, y, n, o) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (o.v || 4) * (0.35 + Math.random() * 0.65); add(Object.assign({}, o, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: (o.life || 0.6) * (0.6 + Math.random() * 0.6), size: (o.size || 0.15) * (0.6 + Math.random() * 0.7), col: Array.isArray(o.col) ? o.col[i % o.col.length] : o.col })); } };
    const ring = (x, y, col, size, life) => add({ x, y, type: 'ring', col, size: size || 1.5, life: life || 0.45 });
    function stepParts(dt) {
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.age += dt;
        if (p.age >= p.life) { parts.splice(i, 1); continue; }
        p.vy += p.g * dt; p.vx *= Math.max(0, 1 - p.drag * dt); p.vy *= Math.max(0, 1 - p.drag * dt);
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * (p.type === 'leaf' ? 4 : 0);
      }
    }
    function drawParts(c, ts) {
      c.lineCap = 'round';
      for (const p of parts) {
        const f = p.age / p.life, x = p.x * ts, y = p.y * ts;
        c.globalAlpha = Math.min(1, (1 - f) * 2.5);
        if (p.type === 'ring') {                   // a ring pulled with a dry brush: broken arcs
          const r = p.size * ts * (0.2 + f * 0.8);
          c.strokeStyle = p.col; c.lineWidth = ts * 0.16 * (1 - f) + 1;
          for (let k = 0; k < 7; k++) { const a = k * 0.9 + p.rot; c.beginPath(); c.arc(x, y, r, a, a + 0.55 + (k % 3) * 0.12); c.stroke(); }
        } else if (p.type === 'text') {
          const px = p.size * ts * Math.min(1, 0.5 + p.age * 6);
          c.save(); c.translate(x, y); c.rotate(-0.06); ink(c, p.str, 0, 0, px, P.paper, { under: p.col }); ink(c, p.str, -px * 0.03, -px * 0.04, px, p.col, { under: P.paper }); c.restore();
        } else if (p.type === 'flick') {           // a short stroke along the way it is flying
          const a = Math.atan2(p.vy, p.vx), l = p.size * ts * (1.6 - f);
          c.strokeStyle = p.col; c.lineWidth = p.size * ts * 0.6 * (1 - f * 0.6);
          c.beginPath(); c.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
        } else if (p.type === 'leaf') {
          const s = p.size * ts;
          c.fillStyle = P.leafDk; el(c, x + s * 0.15, y + s * 0.15, s, s * 0.45, p.rot);
          c.fillStyle = p.col; el(c, x, y, s, s * 0.42, p.rot);
        } else { c.fillStyle = p.col; el(c, x, y, p.size * ts * (1 - f * 0.5), p.size * ts * (1 - f * 0.5) * 0.8, p.rot); }
      }
      c.globalAlpha = 1;
    }

    function tree(c, tr, st, ts, t, i) {
      const w = wob[i] > 0 ? Math.sin(t * 50) * wob[i] * ts * 0.12 : 0;
      const x = tr.x * ts + w, y = tr.y * ts, big = 0.95 + tr.need * 0.17, R = ts * big;
      const ripe = st.cd <= 0, sp = treeSprite(tr.need, ripe);
      c.drawImage(sp.cv, x - sp.ox * ts, y - sp.oy * ts, sp.w * ts, sp.h * ts);
      const cy = y - ts * 0.75 - R * 0.55;
      if (ripe) {
        const n = tr.yield;
        for (let k = 0; k < n; k++) { const a = k * 2.4 + i, rr = R * (0.25 + 0.6 * ((k * 0.618) % 1)); fruit(c, x + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8 + ts * 0.06, ts * 0.155, k + i); }
      } else {                                     // growing back: a cream brush ring that closes as the fruit returns
        c.lineCap = 'round';
        c.strokeStyle = P.sageDk; c.lineWidth = ts * 0.15; c.beginPath(); c.arc(x, cy, R * 0.4, 0, TAU); c.stroke();
        c.strokeStyle = P.paper; c.lineWidth = ts * 0.11; c.beginPath(); c.arc(x, cy, R * 0.4, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - st.cd)); c.stroke();
        const a = -Math.PI / 2 + TAU * (1 - st.cd);
        c.fillStyle = P.butter; el(c, x + Math.cos(a) * R * 0.4, cy + Math.sin(a) * R * 0.4, ts * 0.1, ts * 0.1);
      }
    }

    // everything in the orchard, drawn at ts pixels per tile (the caller has already moved to the map's corner)
    function world(c, s, me, t, ts, solo) {
      c.drawImage(map, 0, 0, g.w * ts, g.h * ts);
      G.TREES.forEach((tr, i) => {
        const st = s.T[i];
        for (let k = 0; k < st.need; k++) {
          const p = tr.pads[k], on = st.on[k], ripe = st.cd <= 0, x = p.x * ts, y = p.y * ts, r = ts * 0.52;
          c.strokeStyle = 'rgba(247,239,217,0.8)'; c.setLineDash([ts * 0.14, ts * 0.2]); c.lineWidth = Math.max(2, ts * 0.07); c.lineCap = 'round';
          c.beginPath(); c.moveTo(x, y); c.lineTo(tr.x * ts, tr.y * ts); c.stroke(); c.setLineDash([]);
          // a painted stepping board: brown under-shape, a rim of the darker hue, the bright top printed a touch high
          const top = !ripe ? '#c9c5a6' : on ? P.butter : P.red, rim = !ripe ? '#9a9879' : on ? P.butterDk : P.redDk, dy = on ? ts * 0.05 : -ts * 0.03;
          c.fillStyle = P.woodDp; el(c, x + ts * 0.03, y + ts * 0.1, r, r * 0.72);
          c.fillStyle = rim; el(c, x, y + dy + ts * 0.02, r * 0.9, r * 0.63);
          c.fillStyle = top; el(c, x - ts * 0.015, y + dy - ts * 0.02, r * 0.82, r * 0.55);
          c.strokeStyle = P.paper; c.lineWidth = ts * 0.06; c.beginPath(); c.ellipse(x, y + dy - ts * 0.02, r * 0.6, r * 0.38, 0, Math.PI * 1.08, Math.PI * 1.4); c.stroke();
          if (ripe && st.need > 1 && !on) ink(c, String(st.need), x, y + dy, ts * 0.4, P.paper, { under: P.redDk });
        }
      });
      for (const fr of s.F) {
        const k = fr.air > 0 ? 1 - Math.min(1, fr.air / 0.45) : 1;
        const x = RP.lerp(fr.ox, fr.x, k), y = RP.lerp(fr.oy, fr.y, k) - Math.sin(k * Math.PI) * 1.6;
        fruit(c, x * ts, y * ts + Math.sin(t * 4 + fr.id) * ts * 0.02, ts * 0.2, fr.c, true);
      }
      const list = [];
      G.TREES.forEach((tr, i) => list.push({ y: tr.y + 0.6, tr, i }));
      for (const r of s.R) if (!r.out) list.push({ y: r.y, r });
      s.G.forEach((k, i) => list.push({ y: k.y, k, i }));
      list.sort((a, b) => a.y - b.y);
      for (const o of list) {
        if (o.tr) tree(c, o.tr, s.T[o.i], ts, t, o.i);
        else if (o.r) {
          const r = o.r, w = me.who(r.id), fat = 1 + Math.min(14, r.n) * 0.035;
          raider(c, r.x * ts, r.y * ts, ts * 0.42, { col: w.col, kind: w.kind, a: r.a, sp: r.sp / 4.5, bot: w.bot, seed: w.slot, scale: fat, n: r.n, alpha: r.inv && Math.sin(t * 30) > 0 ? 0.45 : 1 }, t);
        } else {
          const k = o.k, hop = k.gl ? Math.abs(Math.sin(t * 14)) * ts * 0.25 : 0;
          keeper(c, k.x * ts, k.y * ts - hop, ts * 0.5, { col: KEEPER[o.i], a: k.a, sp: k.sp / 4.5, seed: 9 + o.i, hop }, t);
        }
      }
      for (const r of s.R) {
        if (r.out) continue;
        const w = me.who(r.id), x = r.x * ts, y = r.y * ts, fat = 1 + Math.min(14, r.n) * 0.035;
        label(c, x, y - ts * (1.35 * fat + 0.1), w.name, w.col, Math.max(11, ts * (me.screen ? .4 : .3)));
        if (r.n > 0) {                             // a price tag with the haul on it
          const bx = x + ts * 0.58 * fat, by = y - ts * 0.75 * fat;
          c.fillStyle = P.redDk; el(c, bx + ts * 0.03, by + ts * 0.04, ts * 0.31, ts * 0.31);
          c.fillStyle = P.paper; el(c, bx, by, ts * 0.29, ts * 0.29);
          ink(c, String(r.n), bx, by + ts * 0.02, ts * 0.36, P.red);
        }
      }
      s.G.forEach((k, i) => {
        if (solo) label(c, k.x * ts, k.y * ts - ts * 1.75, ['LEFT', 'RIGHT', 'BOT'][i], KEEPER[i], Math.max(11, ts * 0.3));
        if (k.gl) ink(c, 'TAG!', k.x * ts, k.y * ts - ts * 2.0 - (solo ? ts * 0.45 : 0), ts * 0.55, P.paper, { under: P.redDk });
      });
      // butterflies: two cream wings and a butter one, wandering on slow loops
      for (let i = 0; i < 9; i++) {
        const bx = (4 + D.hash(i, 3) * (g.w - 8) + Math.sin(t * 0.31 + i * 2.1) * 2.6 + Math.sin(t * 0.83 + i) * 0.8) * ts, by = (3 + D.hash(7, i) * (g.h - 6) + Math.cos(t * 0.27 + i * 1.3) * 1.8 + Math.sin(t * 1.9 + i) * 0.25) * ts;
        const fl = Math.abs(Math.sin(t * 9 + i * 1.7)), q = ts * 0.19;
        c.fillStyle = SHADOW; el(c, bx + q * 0.4, by + ts * 0.3, q * 0.7, q * 0.25);
        c.fillStyle = P.butterDk; el(c, bx - q * 0.5 * fl + q * 0.1, by + q * 0.15, q * 0.6 * fl + q * 0.12, q * 0.75, -0.3); el(c, bx + q * 0.6 * fl + q * 0.2, by + q * 0.15, q * 0.6 * fl + q * 0.12, q * 0.75, 0.3);
        c.fillStyle = i % 3 ? P.paper : P.butter;
        el(c, bx - q * 0.55 * fl - q * 0.1, by, q * 0.6 * fl + q * 0.12, q * 0.75, -0.3); el(c, bx + q * 0.55 * fl + q * 0.1, by, q * 0.6 * fl + q * 0.12, q * 0.75, 0.3);
        c.fillStyle = P.woodDp; el(c, bx, by, q * 0.13, q * 0.5);
      }
      drawParts(c, ts);
    }
    // keep a view inside the map where the map is bigger than the view
    const clampCam = (v, span, size) => (span >= size ? size / 2 : RP.clamp(v, span / 2, size - span / 2));

    // one Raider's window: a close camera, so the Keepers arrive without warning
    const last = {};
    function pane(c, x, y, w, h, s, me, t, id) {
      const r = s.R.find((o) => o.id === id) || s.R[0], who = me.who(r.id);
      const ts = Math.max(w / 19, h / 12) * (me.screen ? 1.18 : 1);
      if (!r.out) last[r.id] = { x: r.x, y: r.y };
      const at = last[r.id] || r;
      const u = Math.min(w, h) / 12, bw = Math.max(4, u * 0.22);
      // the frame: a dark shape of the player's colour printed off-register under a flat band of it
      c.save();
      c.beginPath(); c.rect(x, y, w, h); c.clip();
      c.fillStyle = P.pine; c.fillRect(x, y, w, h);
      const cx = clampCam(at.x, w / ts, g.w), cy = clampCam(at.y, h / ts, g.h);
      c.translate(Math.round(x + w / 2 - cx * ts + (Math.random() - 0.5) * shake * ts), Math.round(y + h / 2 - cy * ts + (Math.random() - 0.5) * shake * ts));
      world(c, s, me, t, ts, false);
      c.restore();
      c.save();
      c.beginPath(); c.rect(x, y, w, h); c.clip();
      if (r.out) {
        c.fillStyle = 'rgba(247,239,217,0.72)'; c.fillRect(x, y, w, h);
        c.save(); c.translate(x + w / 2, y + h / 2 - u * 0.6); c.rotate(-0.05);
        board(c, 'red', -u * 4.4, -u * 1.05, u * 8.8, u * 2.1);
        ink(c, 'TAGGED!', 0, u * 0.05, u * 1.5, P.paper, { under: P.redDk });
        c.restore();
        ink(c, 'Back in a moment...', x + w / 2, y + h / 2 + u * 1.3, u * 0.62, P.pine);
      }
      // the frame: a flat band of the player's colour, a darker line of it printed off-register, a cream mount
      c.lineJoin = 'miter';
      c.strokeStyle = who.col; c.lineWidth = bw; c.strokeRect(x + bw / 2, y + bw / 2, w - bw, h - bw);
      c.strokeStyle = D.shade(who.col, -0.42); c.lineWidth = bw * 0.3; c.strokeRect(x + bw * 1.1, y + bw * 1.15, w - bw * 2.0, h - bw * 2.0);
      c.strokeStyle = P.paper; c.lineWidth = bw * 0.3; c.strokeRect(x + bw * 1.15, y + bw * 1.15, w - bw * 2.3, h - bw * 2.3);
      // whose window this is
      c.font = font(u * 0.66);
      const nw = c.measureText(who.name).width + u * 1.5;
      board(c, 'card', x + u * 0.5, y + h - u * 1.6, nw, u * 1.15, who.col);
      ink(c, who.name, x + u * 0.5 + u * 0.58 + (nw - u * 0.58) / 2, y + h - u * 1.08, u * 0.66, P.pine);
      // what this Raider is carrying, and how much it is slowing them
      const slow = Math.max(K.MIN, 1 - K.SLOW * r.n), pw = u * 6.0, px = x + w - pw - u * 0.5, py = y + h - u * 1.7, ph = u * 1.3;
      board(c, slow < 0.7 ? 'red' : 'wood', px, py, pw, ph);
      if (slow < 0.7) { c.fillStyle = P.paper; c.fillRect(px + u * 0.2, py + u * 0.2, u * 3.3, ph - u * 0.4); }
      fruit(c, px + u * 0.72, py + ph * 0.56, u * 0.3, 0);
      ink(c, 'x ' + r.n, px + u * 1.2, py + ph * 0.5, u * 0.72, P.pine, { align: 'left' });
      ink(c, slow < 0.55 ? 'CRAWL' : slow < 0.7 ? 'SLOW' : slow < 0.9 ? 'heavy' : 'fast', px + pw - u * 0.42, py + ph * 0.5, u * 0.46, slow < 0.7 ? P.paper : slow < 0.9 ? P.redDk : P.leafDk, { align: 'right' });
      if (r.n > 0 && slow < 0.7) {
        const str = 'Too heavy? Press A to drop'; c.font = font(u * 0.5);
        const tw = c.measureText(str).width + u * 1.1;
        board(c, 'card', x + w / 2 - tw / 2, y + u * 0.4, tw, u * 1.0);
        ink(c, str, x + w / 2, y + u * 0.9, u * 0.5, P.redDk);
      }
      c.restore();
    }
    function hud(c, W, hy, ts, s, solo, t) {
      // the clock: a seed packet that turns tomato red and thumps in the last ten seconds
      const hot = s.time <= 10, tk = hot ? 1 + 0.1 * Math.abs(Math.sin(t * 6.3)) : 1, tw = ts * 2.7, th = ts * 1.04;
      c.save(); c.translate(W / 2, hy); c.rotate(-0.025); c.scale(tk, tk);
      board(c, hot ? 'red' : 'packet', -tw / 2, -th / 2, tw, th);
      ink(c, D.clock(s.time), 0, th * (hot ? 0.03 : 0.1), th * 0.6, hot ? P.paper : P.pine, hot ? { under: P.redDk } : null);
      c.restore();
      // the haul: a market sign with a painted stripe that fills up
      const k = 1 + bump * 0.18, bw = Math.min(ts * 7.2, W * 0.34), bx = W / 2 - ts * 2.1 - bw, bh = ts * 0.9;
      c.save(); c.translate(bx + bw / 2, hy); c.rotate(0.012); c.scale(k, k);
      board(c, 'wood', -bw / 2, -bh / 2, bw, bh);
      fruit(c, -bw / 2 + ts * 0.52, ts * 0.05, ts * 0.2, 0);
      c.font = font(ts * 0.42);
      const numW = c.measureText(s.target + ' / ' + s.target).width, x0 = -bw / 2 + ts * 0.98, x1 = bw / 2 - ts * 0.78 - numW, f = Math.min(1, s.held / s.target);
      if (x1 - x0 > ts * 0.6) {
        c.lineCap = 'round';
        c.strokeStyle = P.paperDk; c.lineWidth = ts * 0.3; c.beginPath(); c.moveTo(x0, ts * 0.02); c.lineTo(x1, ts * 0.02); c.stroke();
        if (f > 0.01) {
          const xe = x0 + (x1 - x0) * f, ripe = f > 0.75;
          c.strokeStyle = ripe ? P.butterDk : P.redDk; c.lineWidth = ts * 0.3; c.beginPath(); c.moveTo(x0, ts * 0.03); c.lineTo(xe, ts * 0.03); c.stroke();
          c.strokeStyle = ripe ? P.butter : P.red; c.lineWidth = ts * 0.24; c.beginPath(); c.moveTo(x0, 0); c.lineTo(xe, 0); c.stroke();
          c.strokeStyle = ripe ? '#fbe9a4' : P.redLt; c.lineWidth = ts * 0.05; c.beginPath(); c.moveTo(x0, -ts * 0.06); c.lineTo(Math.max(x0, xe - ts * 0.12), -ts * 0.06); c.stroke();
        }
      }
      ink(c, s.held + ' / ' + s.target, bw / 2 - ts * 0.32, ts * 0.03, ts * 0.42, P.pine, { align: 'right' });
      c.restore();
      // tags: three luggage labels; each one a Keeper earns gets a tomato cross
      const sx = W / 2 + ts * 2.1, sw = Math.min(ts * 5.3, W * 0.34);
      c.save(); c.translate(sx + sw / 2, hy); c.rotate(-0.012);
      board(c, 'wood', -sw / 2, -bh / 2, sw, bh);
      if (sw > ts * 4.6) ink(c, 'TAGS', -sw / 2 + ts * 0.38, ts * 0.03, ts * 0.38, P.pine, { align: 'left' });
      for (let i = 0; i < K.STRIKES; i++) {
        const x = sw / 2 - ts * 0.78 - (K.STRIKES - 1 - i) * ts * 0.98, hit = i < s.strikes;
        const q = ts * 0.3, yy = ts * 0.06;      // a Keeper's straw hat: a pale stencil until it is earned
        if (hit) { c.fillStyle = P.redDk; el(c, x + q * 0.08, yy + q * 0.12, q * 1.3, q * 0.42); }
        c.fillStyle = hit ? P.butter : P.paperDk; el(c, x, yy, q * 1.3, q * 0.4);
        c.fillStyle = hit ? '#fbe591' : P.paper2; c.beginPath(); c.ellipse(x, yy - q * 0.1, q * 0.68, q * 0.72, 0, Math.PI, TAU); c.fill();
        if (hit) { c.fillStyle = P.red; c.beginPath(); c.ellipse(x, yy - q * 0.06, q * 0.68, q * 0.2, 0, 0, Math.PI); c.ellipse(x, yy - q * 0.22, q * 0.68, q * 0.16, 0, Math.PI, 0, true); c.fill(); }
      }
      c.restore();
    }

    const cam = { x: g.w / 2, y: g.h / 2, ts: 0 };
    function draw(c, W, H, s, me, t, dt) {
      if (!map) map = bake(G);
      stepParts(dt);
      shake = Math.max(0, shake - dt * 2.5); bump = Math.max(0, bump - dt * 3);
      for (let i = 0; i < wob.length; i++) wob[i] = Math.max(0, wob[i] - dt * 2);
      if (s.held !== lastHeld) { if (s.held > lastHeld) bump = 1; lastHeld = s.held; }
      G.TREES.forEach((tr, i) => { const st = s.T[i]; if (st.pr > 0 && st.cd <= 0) wob[i] = Math.max(wob[i], st.pr * 0.6); });
      const solo = me.role === 'solo' || me.spy;
      const U = Math.max(22, Math.min(W, H) / (me.screen ? 13 : 15));
      if (solo) {
        // ---------------- the Keepers' phone: the camera frames both of them, pulling back as they split up
        const a = s.G[0], b = s.G[1];
        const fit = Math.min(W / g.w, H / g.h), close = Math.min(W / 20, H / 11);
        const want = RP.clamp(Math.min(W / (Math.abs(a.x - b.x) + 15), H / (Math.abs(a.y - b.y) + 9.5)), fit, close);
        if (!cam.ts) { cam.ts = want; cam.x = (a.x + b.x) / 2; cam.y = (a.y + b.y) / 2; }
        const k = Math.min(1, dt * 3.5);
        cam.ts += (want - cam.ts) * k; cam.x += ((a.x + b.x) / 2 - cam.x) * k; cam.y += ((a.y + b.y) / 2 - cam.y) * k;
        const ts = cam.ts, cx = clampCam(cam.x, W / ts, g.w), cy = clampCam(cam.y, H / ts, g.h);
        c.fillStyle = P.pine; c.fillRect(0, 0, W, H);
        c.save();
        c.translate(W / 2 - cx * ts + (Math.random() - 0.5) * shake * ts, H / 2 - cy * ts + (Math.random() - 0.5) * shake * ts);
        world(c, s, me, t, ts, true);
        c.restore();
        // (no arrows to Raiders outside the picture: the Keepers have to go and look)
        hud(c, W, U * 0.72, U, s, true, t);
        const str = 'Three tags save the orchard'; c.font = font(U * 0.4);
        const tw = c.measureText(str).width + U * 1.0;
        board(c, 'card', W / 2 - tw / 2, H - U * 0.95, tw, U * 0.74);
        ink(c, str, W / 2, H - U * 0.57, U * 0.4, P.pine);
      } else {
        // ---------------- the Raiders: one close window each, laid on a cream page
        board(c, 'page', 0, 0, W, H);
        const ids = me.screen ? me.views : [me.pid];
        const n = ids.length, gap = Math.round(U * 0.25), top = Math.round(U * 1.3);
        if (n === 1) pane(c, gap, top, W - gap * 2, H - top - gap, s, me, t, ids[0]);
        else if (n === 2) { const w = (W - gap * 3) / 2; pane(c, gap, top, w, H - top - gap, s, me, t, ids[0]); pane(c, gap * 2 + w, top, w, H - top - gap, s, me, t, ids[1]); }
        else {
          const cols = n <= 4 ? 2 : n <= 6 ? 3 : 4;                     // up to eight windows: 2x2, 3x2 or 4x2
          const w = (W - gap * (cols + 1)) / cols, h = (H - top - gap * 2) / 2;
          for (let i = 0; i < Math.min(8, n); i++) pane(c, gap + (i % cols) * (w + gap), top + Math.floor(i / cols) * (h + gap), w, h, s, me, t, ids[i]);
          if (n === 3) {                          // the fourth corner: the plan, as a market poster
            const x = gap * 2 + w, y = top + h + gap, u = Math.min(w, h) / 12;
            board(c, 'wood', x, y, w, h - 2);
            fruit(c, x + w / 2 - u * 1.5, y + h * 0.17, u * 0.5, 0); fruit(c, x + w / 2, y + h * 0.16, u * 0.55, 1); fruit(c, x + w / 2 + u * 1.5, y + h * 0.17, u * 0.5, 2);
            ink(c, 'RAID THE ORCHARD', x + w / 2, y + h * 0.31, u * 1.05, P.red, { under: P.butter });
            ink(c, 'Hold ' + s.target + ' fruit between you', x + w / 2, y + h * 0.47, u * 0.7, P.pine);
            ink(c, 'Big trees need 2 or 3 of you on the buttons', x + w / 2, y + h * 0.62, u * 0.5, P.leafDk);
            ink(c, 'The Keepers could be anywhere. Shout!', x + w / 2, y + h * 0.74, u * 0.5, P.leafDk);
          }
        }
        hud(c, W, top / 2, U, s, false, t);
      }
    }

    function event(e, me) {
      switch (e.k) {
        case 'shake': wob[e.i] = 1; me.sfx('shake'); burst(e.x, e.y - 1.4, 26, { col: [P.leaf, P.leafLt, P.leafHi, P.butter], v: 6, type: 'leaf', size: 0.2, life: 1, g: 6 }); break;
        case 'got': me.sfx('pick', 1, e.n); burst(e.x, e.y, 5, { col: P.paper, v: 2.5, size: 0.1, life: 0.3 }); if (e.id === me.pid) me.buzz(15); break;
        case 'drop': me.sfx('drop'); break;
        case 'caught': me.sfx('whistle'); burst(e.x, e.y, 30, { col: [P.butter, P.paper, P.red], v: 8, type: 'flick', size: 0.2, life: 0.9 }); ring(e.x, e.y, P.paper, 3, 0.6); add({ x: e.x, y: e.y - 1.2, type: 'text', str: 'TAGGED!', col: P.red, size: 1, life: 1.1, vy: -1.4, drag: 1.5 }); shake = 0.5; me.buzz(e.id === me.pid ? 500 : 120); break;
        case 'back': ring(e.x, e.y, P.paper, 1.6, 0.5); me.sfx('revive'); break;
        case 'ripe': { const tr = G.TREES[e.i]; burst(tr.x, tr.y - 1.4, 8, { col: [P.butter, P.paper], v: 2, type: 'flick', size: 0.12 }); me.sfx('ripe', 0.4); break; }
        case 'feast': me.sfx('power'); break;
        case 'tick': me.sfx('tick', 1, e.n); break;
        case 'timeup': me.sfx('horn'); break;
      }
    }
    return { draw, event, music: 'orchard' };
  }
  RP.VIEWS.orchard = { create, KEEPER };
})();
