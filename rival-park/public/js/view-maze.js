// Rival Park - MAZE WARDEN (pictures). A carved temple seen from above: sandstone blocks in relief over basalt
// flagstones, gold and turquoise inlay. The big screen is dark except for the Runners' torches and the shrine.
// The Warden's phone shows the whole maze, every Golem and key, and a hand that picks gates to slam.
(function () {
  'use strict';
  const TAU = Math.PI * 2, G = RP.GAMES.maze, g = G.MAP, K = G.K;
  const TS = 48, HX = 15.5, HY = 9.5;
  const home = (x, y) => x >= 13 && x <= 17 && y >= 7 && y <= 11;
  const SERIF = '"Palatino Linotype", Palatino, "Book Antiqua", "Times New Roman", Times, serif';
  // one palette for everything: sandstone, basalt, gold, turquoise, cinnabar, moss, torch
  const P = {
    ink: '#14100d', night: '#0b0e14', grout: '#1f1a16',
    flag: ['#5c5247', '#63584b', '#554c42', '#685d4f'], thresh: ['#3b3531', '#403934'],
    teal: ['#1c6d68', '#207872', '#19635f'],
    sand: ['#c4a26b', '#cdab73', '#bb9962', '#d2b27c'], sandHi: '#f1deb0', sandLf: '#e0c68d', sandRt: '#8f6f43', sandDk: '#6b5130',
    bas: '#3a3431', basHi: '#8d8073', basLf: '#6d6258', basRt: '#28231f', basDk: '#191513',
    gold: '#e8b93c', goldHi: '#fbe28a', goldDk: '#8a5f0c', cream: '#f0e2bd',
    turq: '#3fd9c8', turqHi: '#a5f3e7', turqDk: '#0f5f5a',
    cin: '#e2472b', cinHi: '#ff8a5a', cinDk: '#7a1d10',
    moss: ['#5f7f3d', '#7d9a4c', '#4a6a34'], fire: '#ff9030', fireHi: '#ffe07a',
  };
  const poly = (c, pts) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); };
  const diamond = (c, x, y, r) => poly(c, [x, y - r, x + r, y, x, y + r, x - r, y]);
  // chiselled glyphs: eight marks made of straight cuts only
  function glyph(c, x, y, s, n) {
    c.beginPath();
    switch (((n % 8) + 8) % 8) {
      case 0: c.moveTo(x - s, y + s); c.lineTo(x - s, y - s); c.lineTo(x + s, y - s); c.lineTo(x + s, y + s * 0.45); c.lineTo(x - s * 0.3, y + s * 0.45); c.lineTo(x - s * 0.3, y - s * 0.3); c.lineTo(x + s * 0.35, y - s * 0.3); break;
      case 1: c.moveTo(x, y - s); c.lineTo(x + s, y); c.lineTo(x, y + s); c.lineTo(x - s, y); c.closePath(); c.moveTo(x - s * 0.3, y); c.lineTo(x + s * 0.3, y); break;
      case 2: c.moveTo(x - s, y + s); c.lineTo(x - s, y + s * 0.2); c.lineTo(x - s * 0.4, y + s * 0.2); c.lineTo(x - s * 0.4, y - s * 0.6); c.lineTo(x + s * 0.4, y - s * 0.6); c.lineTo(x + s * 0.4, y + s * 0.2); c.lineTo(x + s, y + s * 0.2); c.lineTo(x + s, y + s); break;
      case 3: for (let i = -1; i <= 1; i++) { c.moveTo(x - s, y + i * s * 0.75); c.lineTo(x + s, y + i * s * 0.75); } break;
      case 4: c.moveTo(x - s, y + s * 0.6); c.lineTo(x - s * 0.5, y - s * 0.6); c.lineTo(x, y + s * 0.6); c.lineTo(x + s * 0.5, y - s * 0.6); c.lineTo(x + s, y + s * 0.6); break;
      case 5: c.moveTo(x - s, y); c.lineTo(x, y - s * 0.7); c.lineTo(x + s, y); c.lineTo(x, y + s * 0.7); c.closePath(); c.moveTo(x, y - s * 0.25); c.lineTo(x, y + s * 0.25); break;
      case 6: c.moveTo(x - s, y - s); c.lineTo(x + s, y - s); c.moveTo(x, y - s); c.lineTo(x, y + s); c.moveTo(x - s * 0.6, y + s); c.lineTo(x + s * 0.6, y + s); c.moveTo(x, y); c.lineTo(x + s * 0.6, y); break;
      default: c.moveTo(x - s, y - s); c.lineTo(x - s, y + s); c.lineTo(x + s, y + s); c.lineTo(x + s, y - s); c.moveTo(x, y - s * 0.9); c.lineTo(x, y + s * 0.3);
    }
    c.stroke();
  }
  // a cut in stone, lit from the top left: dark groove, light on its lower lip
  function incise(c, x, y, s, n, lw, dark, light) {
    c.lineWidth = lw; c.lineCap = 'square'; c.lineJoin = 'miter';
    c.strokeStyle = light; glyph(c, x + lw * 0.55, y + lw * 0.55, s, n);
    c.strokeStyle = dark; glyph(c, x, y, s, n);
  }
  // four mitred bevel strips round a block; ex = [top, right, bottom, left] says which sides are raised edges
  function bevel(c, X, Y, w, h, b, ex, hi, rt, dk, lf) {
    const t = ex[0] ? b : 0, r = ex[1] ? b : 0, bo = ex[2] ? b : 0, l = ex[3] ? b : 0;
    if (ex[0]) { c.fillStyle = hi; poly(c, [X, Y, X + w, Y, X + w - r, Y + b, X + l, Y + b]); c.fill(); }
    if (ex[3]) { c.fillStyle = lf; poly(c, [X, Y, X + b, Y + t, X + b, Y + h - bo, X, Y + h]); c.fill(); }
    if (ex[2]) { c.fillStyle = dk; poly(c, [X, Y + h, X + w, Y + h, X + w - r, Y + h - b, X + l, Y + h - b]); c.fill(); }
    if (ex[1]) { c.fillStyle = rt; poly(c, [X + w, Y, X + w, Y + h, X + w - b, Y + h - bo, X + w - b, Y + t]); c.fill(); }
  }
  function sprite(rgb, mid) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d'), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + rgb + ',0.9)'); gr.addColorStop(0.35, 'rgba(' + rgb + ',' + (mid || 0.35) + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
    return cv;
  }
  let GLOW = null;
  const glow = (c, spr, x, y, r, a) => { const o = c.globalAlpha; c.globalAlpha = o * a; c.drawImage(spr, x - r, y - r, r * 2, r * 2); c.globalAlpha = o; };

  function bakeMap() {
    const ts = TS, cv = document.createElement('canvas'); cv.width = g.w * ts; cv.height = g.h * ts;
    const c = cv.getContext('2d'), H = D.hash;
    c.fillStyle = P.grout; c.fillRect(0, 0, cv.width, cv.height);
    // ---- the floor: basalt flagstones, glyph bands on every threshold, a turquoise mosaic in the shrine
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (g.solid(x, y)) continue;
      const X = x * ts, Y = y * ts, h = H(x * 3, y * 7), h2 = H(x * 13 + 5, y * 17 + 3), hm = home(x, y), thr = x % 3 === 0 || y % 3 === 0, k = Math.floor(h * 97);
      const tones = hm ? P.teal : thr ? P.thresh : P.flag;
      const slab = (sx, sy, sw, sh, n) => {
        c.fillStyle = tones[n % tones.length]; c.fillRect(sx + 1, sy + 1, sw - 2, sh - 2);
        c.fillStyle = 'rgba(255,236,196,0.14)'; c.fillRect(sx + 1, sy + 1, sw - 2, 1.5); c.fillRect(sx + 1, sy + 1, 1.5, sh - 2);
        c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(sx + 1, sy + sh - 2.5, sw - 2, 1.5); c.fillRect(sx + sw - 2.5, sy + 1, 1.5, sh - 2);
      };
      if (!thr && !hm && h2 > 0.84) { if (h > 0.5) { slab(X, Y, ts / 2, ts, k); slab(X + ts / 2, Y, ts / 2, ts, k + 1); } else { slab(X, Y, ts, ts / 2, k); slab(X, Y + ts / 2, ts, ts / 2, k + 2); } }
      else slab(X, Y, ts, ts, hm ? x + y * 2 : k);
      for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,0.18)' : 'rgba(255,240,210,0.1)'; c.fillRect(X + 4 + H(x * 7 + i, y * 5) * (ts - 10), Y + 4 + H(x * 3, y * 11 + i) * (ts - 10), 2, 2); }
      if (hm) {
        if ((x + y) % 2) { c.fillStyle = P.turqDk; diamond(c, X + ts / 2, Y + ts / 2, ts * 0.2); c.fill(); c.strokeStyle = 'rgba(232,185,60,0.55)'; c.lineWidth = 1.5; c.stroke(); }
      } else if (thr) {
        const vert = x % 3 === 0;
        if (g.tag[y * g.w + x] === 2) {                 // a gate's track: a dark channel with turquoise studs either side
          c.fillStyle = '#0d0a09'; if (vert) c.fillRect(X + ts * 0.39, Y, ts * 0.22, ts); else c.fillRect(X, Y + ts * 0.39, ts, ts * 0.22);
          c.fillStyle = 'rgba(214,186,130,0.35)'; if (vert) c.fillRect(X + ts * 0.61, Y, 1.5, ts); else c.fillRect(X, Y + ts * 0.61, ts, 1.5);
          for (const s of [0.2, 0.8]) { const px = vert ? X + ts * s : X + ts / 2, py = vert ? Y + ts / 2 : Y + ts * s; c.fillStyle = P.turqDk; diamond(c, px, py, ts * 0.11); c.fill(); c.fillStyle = P.turq; diamond(c, px, py, ts * 0.055); c.fill(); }
        } else incise(c, X + ts / 2, Y + ts / 2, ts * 0.2, k, ts * 0.06, 'rgba(0,0,0,0.6)', 'rgba(214,186,130,0.3)');
      } else if (h > 0.82) {
        c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X + ts * 0.15, Y + ts * h2); c.lineTo(X + ts * 0.45, Y + ts * 0.5); c.lineTo(X + ts * 0.6, Y + ts * (1 - h2) * 0.8 + ts * 0.1); c.lineTo(X + ts * 0.9, Y + ts * 0.6); c.stroke();
      }
    }
    // ---- the shrine's sun: rays and rings of gold set into the mosaic
    c.save(); c.beginPath(); c.rect(13 * ts, 7 * ts, 5 * ts, 5 * ts); c.clip();
    const cx = HX * ts, cy = HY * ts;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, w = TAU / 64, r0 = ts * 1.45, r1 = ts * (i % 2 ? 1.95 : 2.35);
      c.fillStyle = i % 2 ? '#d9c79a' : '#c99a2e';
      poly(c, [cx + Math.cos(a - w) * r0, cy + Math.sin(a - w) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a + w) * r0, cy + Math.sin(a + w) * r0]); c.fill();
    }
    c.strokeStyle = '#0c3d3a'; c.lineWidth = ts * 0.42; c.beginPath(); c.arc(cx, cy, ts * 1.1, 0, TAU); c.stroke();
    c.strokeStyle = '#c99a2e'; c.lineWidth = ts * 0.05; c.beginPath(); c.arc(cx, cy, ts * 1.33, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, ts * 0.87, 0, TAU); c.stroke();
    c.strokeStyle = '#0c3d3a'; c.lineWidth = 5; c.strokeRect(13 * ts + 5, 7 * ts + 5, 5 * ts - 10, 5 * ts - 10);
    c.strokeStyle = P.gold; c.lineWidth = 2; c.strokeRect(13 * ts + 5, 7 * ts + 5, 5 * ts - 10, 5 * ts - 10);
    c.restore();
    // ---- hard shadows the blocks throw (light from the top left)
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (g.solid(x, y)) continue;
      const X = x * ts, Y = y * ts, n = g.solid(x, y - 1), w = g.solid(x - 1, y);
      if (n) { c.fillStyle = 'rgba(8,6,10,0.42)'; c.fillRect(X, Y, ts, ts * 0.26); c.fillStyle = 'rgba(8,6,10,0.18)'; c.fillRect(X, Y + ts * 0.26, ts, ts * 0.2); }
      if (w) { c.fillStyle = 'rgba(8,6,10,0.36)'; c.fillRect(X, Y + (n ? ts * 0.26 : 0), ts * 0.2, ts * (n ? 0.74 : 1)); }
      if (!n && !w && g.solid(x - 1, y - 1)) { c.fillStyle = 'rgba(8,6,10,0.36)'; poly(c, [X, Y, X + ts * 0.2, Y, X + ts * 0.2, Y + ts * 0.26, X, Y + ts * 0.26]); c.fill(); }
    }
    // ---- the walls: sandstone blocks in relief
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (!g.solid(x, y)) continue;
      const X = x * ts, Y = y * ts, h = H(x * 5, y * 11), h2 = H(x * 9 + 1, y * 4 + 7), k = Math.floor(h2 * 89);
      const ex = [!g.solid(x, y - 1), !g.solid(x + 1, y), !g.solid(x, y + 1), !g.solid(x - 1, y)];
      const edge = x === 0 || y === 0 || x === g.w - 1 || y === g.h - 1, altar = x === 15 && y === 9, b = ts * 0.17;
      if (altar) {
        c.fillStyle = P.bas; c.fillRect(X, Y, ts, ts);
        bevel(c, X, Y, ts, ts, b, [1, 1, 1, 1], P.basHi, P.basRt, P.basDk, P.basLf);
        c.strokeStyle = P.gold; c.lineWidth = 2; c.strokeRect(X + b + 2, Y + b + 2, ts - b * 2 - 4, ts - b * 2 - 4);
        c.fillStyle = '#0c3d3a'; c.beginPath(); c.arc(X + ts / 2, Y + ts / 2, ts * 0.2, 0, TAU); c.fill();
        continue;
      }
      c.fillStyle = edge ? P.sand[2] : P.sand[Math.floor(h * 4)]; c.fillRect(X, Y, ts + 0.5, ts + 0.5);
      c.fillStyle = 'rgba(84,54,18,0.55)'; if (!ex[1]) c.fillRect(X + ts - 1.5, Y, 1.5, ts); if (!ex[2]) c.fillRect(X, Y + ts - 1.5, ts, 1.5);
      c.fillStyle = 'rgba(255,242,206,0.4)'; if (!ex[3]) c.fillRect(X, Y, 1.5, ts); if (!ex[0]) c.fillRect(X, Y, ts, 1.5);
      bevel(c, X, Y, ts, ts, b, ex, P.sandHi, P.sandRt, P.sandDk, P.sandLf);
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? 'rgba(90,58,20,0.3)' : 'rgba(255,246,220,0.3)'; c.fillRect(X + b + H(x * 7 + i, y * 3) * (ts - b * 2 - 2), Y + b + H(x * 2, y * 13 + i) * (ts - b * 2 - 2), 2, 2); }
      if (edge) { const cn = (x === 0 || x === g.w - 1) && (y === 0 || y === g.h - 1); if (cn || (x + y) % 3 === 0) incise(c, X + ts / 2, Y + ts / 2, ts * 0.2, cn ? 1 : 0, ts * 0.07, 'rgba(92,60,22,0.7)', 'rgba(255,244,214,0.6)'); else { c.fillStyle = 'rgba(92,60,22,0.5)'; c.fillRect(X + ts * 0.3, Y + ts * 0.47, ts * 0.4, ts * 0.06); c.fillStyle = 'rgba(255,244,214,0.5)'; c.fillRect(X + ts * 0.3, Y + ts * 0.53, ts * 0.4, 1.5); } }     // a fret runs round the outer wall
      else if (h2 > 0.66) incise(c, X + ts / 2, Y + ts / 2, ts * 0.19, k, ts * 0.07, 'rgba(92,60,22,0.75)', 'rgba(255,244,214,0.65)');
      else if (h > 0.8) { c.strokeStyle = 'rgba(70,44,14,0.55)'; c.lineWidth = 1.5; c.beginPath(); if (h2 > 0.33) { c.moveTo(X + ts * (0.2 + h2), Y); c.lineTo(X + ts * 0.45, Y + ts * 0.4); c.lineTo(X + ts * 0.6, Y + ts * 0.55); c.lineTo(X + ts * (0.4 + h2), Y + ts); } else { c.moveTo(X, Y + ts * (0.3 + h2)); c.lineTo(X + ts * 0.35, Y + ts * 0.5); c.lineTo(X + ts * 0.5, Y + ts * 0.42); c.lineTo(X + ts, Y + ts * (0.75 - h2)); } c.stroke(); }
      else if (h < 0.2 && !edge) { c.strokeStyle = 'rgba(92,60,22,0.4)'; c.lineWidth = 1.5; c.strokeRect(X + b + 4, Y + b + 4, ts - b * 2 - 8, ts - b * 2 - 8); c.strokeStyle = 'rgba(255,244,214,0.35)'; c.beginPath(); c.moveTo(X + b + 5.5, Y + ts - b - 2.5); c.lineTo(X + ts - b - 2.5, Y + ts - b - 2.5); c.lineTo(X + ts - b - 2.5, Y + b + 5.5); c.stroke(); }
      if (h > 0.55 && !edge) for (let i = 0; i < 7; i++) {            // moss settles on the shadow side
        const s = 3 + H(x + i, y * 3) * 5;
        c.fillStyle = P.moss[i % 3]; c.fillRect(X + ts * (0.5 + H(x * 3 + i, y) * 0.5) - s / 2, Y + ts * (0.72 + H(x, y * 5 + i) * 0.3) - s / 2, s, s * 0.8);
      }
    }
    return cv;
  }

  function create() {
    let map = null, dark = null, dctx = null, lintel = null;
    const lg = RP.makeGrid(g.w, g.h), fan = [], fx = [], slide = {};
    let shake = 0, nope = 0, geo = null;

    // ---- stone chips, sparks and carved words (world units)
    const add = (o) => { if (fx.length < 400) fx.push(Object.assign({ vx: 0, vy: 0, life: 0.6, age: 0, size: 0.15, col: '#fff', type: 'chip', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 }, o)); };
    const burst = (x, y, n, o) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (o.v || 4) * (0.35 + Math.random() * 0.65), col = Array.isArray(o.col) ? o.col[i % o.col.length] : o.col; add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: (o.life || 0.6) * (0.6 + Math.random() * 0.6), size: (o.size || 0.15) * (0.6 + Math.random() * 0.7), col, type: o.type || 'chip' }); } };
    const say = (x, y, str, col, size) => add({ x, y, type: 'text', str, col, size: size || 0.7, life: 1.1, vy: -1.4 });
    function stepFx(dt) {
      for (let i = fx.length - 1; i >= 0; i--) {
        const p = fx[i]; p.age += dt;
        if (p.age >= p.life) { fx.splice(i, 1); continue; }
        const d = Math.max(0, 1 - (p.type === 'text' ? 1.5 : 2.4) * dt); p.vx *= d; p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      }
    }
    function drawFx(c, ts) {
      for (const p of fx) {
        const f = p.age / p.life, x = p.x * ts, y = p.y * ts;
        c.globalAlpha = Math.min(1, (1 - f) * 2);
        if (p.type === 'ring') { c.strokeStyle = p.col; c.lineWidth = ts * 0.13 * (1 - f); diamond(c, x, y, p.size * ts * (0.2 + f * 0.8)); c.stroke(); }
        else if (p.type === 'text') { c.globalAlpha = Math.min(1, (1 - f) * 3); carve(c, p.str, x, y, p.size * ts * Math.min(1, 0.5 + p.age * 6), p.col, { stroke: P.ink }); }
        else if (p.type === 'spark') { c.fillStyle = p.col; D.star(c, x, y, p.size * ts * (1 - f * 0.5), p.rot, 4); c.fill(); }
        else if (p.type === 'dust') { c.globalAlpha = 0.35 * (1 - f); c.fillStyle = p.col; const s = p.size * ts * (1 + f * 2); c.fillRect(x - s / 2, y - s / 2, s, s); }
        else { const s = p.size * ts * (1 - f * 0.5), co = Math.cos(p.rot) * s, si = Math.sin(p.rot) * s; c.fillStyle = p.col; poly(c, [x + co, y + si, x - si * 0.7, y + co * 0.7, x - co, y - si, x + si * 0.5, y - co * 0.5]); c.fill(); }
      }
      c.globalAlpha = 1;
    }

    // ---- lettering cut into stone
    function carve(c, str, x, y, px, fill, o) {
      o = o || {};
      c.font = 'bold ' + Math.max(6, Math.round(px)) + 'px ' + SERIF;
      if (o.max) { const w = c.measureText(str).width; if (w > o.max) { px *= o.max / w; c.font = 'bold ' + Math.max(6, Math.round(px)) + 'px ' + SERIF; } }
      c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
      const d = Math.max(1, px * 0.07);
      if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = Math.max(3, px * 0.2); c.strokeStyle = o.stroke; c.strokeText(str, x, y); }
      else { c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillText(str, x + d, y + d); }
      c.fillStyle = fill; c.fillText(str, x, y);
    }
    // a chamfered basalt tablet with an inlaid line
    function tablet(c, x, y, w, h, inlay, fill) {
      const k = h * 0.22, path = (X, Y, W2, H2, q) => poly(c, [X + q, Y, X + W2 - q, Y, X + W2, Y + q, X + W2, Y + H2 - q, X + W2 - q, Y + H2, X + q, Y + H2, X, Y + H2 - q, X, Y + q]);
      c.fillStyle = 'rgba(0,0,0,0.55)'; path(x + h * 0.06, y + h * 0.1, w, h, k); c.fill();
      c.fillStyle = fill || P.bas; path(x, y, w, h, k); c.fill();
      const b = Math.max(2, h * 0.09);
      c.fillStyle = P.basHi; poly(c, [x + k, y, x + w - k, y, x + w - k - b * 0.4, y + b, x + k + b * 0.4, y + b]); c.fill();
      c.fillStyle = P.basLf; poly(c, [x, y + k, x + k, y, x + k + b * 0.4, y + b, x + b, y + k + b * 0.4, x + b, y + h - k - b * 0.4, x, y + h - k]); c.fill();
      c.fillStyle = P.basDk; poly(c, [x + k, y + h, x + w - k, y + h, x + w, y + h - k, x + w, y + k, x + w - b, y + k + b * 0.4, x + w - b, y + h - k - b * 0.4, x + w - k - b * 0.4, y + h - b, x + k + b * 0.4, y + h - b]); c.fill();
      const i = b * 1.9; c.strokeStyle = inlay; c.lineWidth = Math.max(1.5, h * 0.045); path(x + i, y + i, w - i * 2, h - i * 2, k * 0.6); c.stroke();
    }
    function plaque(c, x, y, name, col, px) {
      c.font = 'bold ' + Math.round(px) + 'px ' + SERIF;
      const w = c.measureText(name).width + px * 0.9, h = px * 1.4, X = x - w / 2, Y = y - h / 2, k = h * 0.25;
      c.fillStyle = 'rgba(16,12,10,0.86)'; poly(c, [X + k, Y, X + w - k, Y, X + w, Y + k, X + w, Y + h - k, X + w - k, Y + h, X + k, Y + h, X, Y + h - k, X, Y + k]); c.fill();
      c.strokeStyle = col; c.lineWidth = Math.max(1.5, px * 0.14); c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.cream; c.fillText(name, x, y + px * 0.06);
    }
    function flame(c, x, y, s, t, seed, outer, inner) {
      const f1 = Math.sin(t * 17 + seed * 3), f2 = Math.sin(t * 11.3 + seed * 5);
      c.fillStyle = outer; poly(c, [x + f2 * s * 0.2, y - s * (1.7 + f1 * 0.25), x + s * 0.55, y - s * 0.35, x + s * 0.32, y + s * 0.3, x - s * 0.32, y + s * 0.3, x - s * 0.55, y - s * 0.35]); c.fill();
      c.fillStyle = inner; poly(c, [x - f2 * s * 0.1, y - s * (0.9 + f2 * 0.2), x + s * 0.26, y - s * 0.1, x, y + s * 0.25, x - s * 0.26, y - s * 0.1]); c.fill();
    }

    function sunKey(c, x, y, r, t, i, still) {
      c.save(); c.translate(x, y + (still ? 0 : Math.sin(t * 3 + i) * r * 0.15));
      if (!still) glow(c, GLOW.gold, 0, -r * 0.2, r * 2.1, 0.55 + 0.2 * Math.sin(t * 4 + i));
      c.lineJoin = 'miter'; c.strokeStyle = '#3a2606'; c.lineWidth = Math.max(1, r * 0.14); c.fillStyle = P.gold;
      poly(c, [-r * 0.12, 0, r * 0.12, 0, r * 0.12, r * 0.2, r * 0.38, r * 0.2, r * 0.38, r * 0.38, r * 0.12, r * 0.38, r * 0.12, r * 0.52, r * 0.44, r * 0.52, r * 0.44, r * 0.72, r * 0.12, r * 0.72, r * 0.12, r * 0.88, -r * 0.12, r * 0.88]); c.stroke(); c.fill();
      D.star(c, 0, -r * 0.35, r * 0.7, still ? 0 : t * 0.8 + i, 8); c.stroke(); c.fill();
      c.fillStyle = P.goldHi; c.beginPath(); c.arc(0, -r * 0.35, r * 0.34, 0, TAU); c.fill();
      c.fillStyle = P.turqDk; diamond(c, 0, -r * 0.35, r * 0.24); c.fill(); c.fillStyle = P.turq; diamond(c, 0, -r * 0.35, r * 0.14); c.fill();
      c.restore();
    }
    // a Runner: a hooded torch bearer in the team colour with a pale mask
    function runner(c, x, y, r, w, e, t) {
      const col = w.col, fxn = Math.cos(e.a), fyn = Math.sin(e.a), mv = Math.min(1, e.sp / 4.4), ph = t * 13 + w.slot;
      const bob = mv > 0.1 ? Math.abs(Math.sin(ph)) * r * 0.16 * mv : Math.sin(t * 2.2 + w.slot) * r * 0.03, step = Math.sin(ph) * r * 0.24 * mv;
      const side = fxn >= 0 ? 1 : -1, lw = Math.max(1.5, r * 0.13);
      c.save(); c.translate(x, y);
      if (e.sf && Math.sin(t * 30) > 0) c.globalAlpha = 0.5;
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, r * 0.74, r * 0.9, r * 0.28, 0, 0, TAU); c.fill();
      c.fillStyle = P.ink; c.fillRect(-r * 0.46 + step, r * 0.5, r * 0.34, r * 0.24); c.fillRect(r * 0.12 - step, r * 0.5, r * 0.34, r * 0.24);
      c.lineJoin = 'miter'; c.strokeStyle = P.ink; c.lineWidth = lw;
      // the torch (behind the cloak on the far side)
      const tx = side * r * 0.98, ty = -r * 0.62 - bob;
      c.strokeStyle = P.ink; c.lineWidth = lw * 1.9; c.beginPath(); c.moveTo(side * r * 0.72, r * 0.2 - bob); c.lineTo(tx, ty); c.stroke();
      c.strokeStyle = '#9a6a35'; c.lineWidth = lw * 0.9; c.beginPath(); c.moveTo(side * r * 0.72, r * 0.2 - bob); c.lineTo(tx, ty); c.stroke();
      glow(c, GLOW.fire, tx, ty - r * 0.3, r * 1.3, 0.7 + 0.2 * Math.sin(t * 19 + w.slot));
      flame(c, tx, ty - r * 0.12, r * 0.5, t, w.slot, P.fire, P.fireHi);
      // cloak
      c.strokeStyle = P.ink; c.lineWidth = lw; c.fillStyle = col;
      poly(c, [-r * 0.46, -r * 0.4 - bob, r * 0.46, -r * 0.4 - bob, r * 0.8, r * 0.6, -r * 0.8, r * 0.6]); c.stroke(); c.fill();
      c.fillStyle = D.shade(col, 0.4); poly(c, [-r * 0.46, -r * 0.4 - bob, -r * 0.12, -r * 0.4 - bob, -r * 0.42, r * 0.6, -r * 0.8, r * 0.6]); c.fill();
      c.fillStyle = D.shade(col, -0.4); poly(c, [-r * 0.74, r * 0.42, r * 0.74, r * 0.42, r * 0.8, r * 0.6, -r * 0.8, r * 0.6]); c.fill();
      // hood and mask
      const hx = fxn * r * 0.12, hy = -r * 0.82 - bob, hr = r * 0.66;
      c.fillStyle = D.shade(col, -0.18); poly(c, [hx - hr, hy + hr * 0.75, hx - hr, hy - hr * 0.35, hx - hr * 0.45, hy - hr, hx + hr * 0.45, hy - hr, hx + hr, hy - hr * 0.35, hx + hr, hy + hr * 0.75]); c.stroke(); c.fill();
      c.fillStyle = D.shade(col, 0.35); poly(c, [hx - hr, hy - hr * 0.35, hx - hr * 0.45, hy - hr, hx + hr * 0.45, hy - hr, hx + hr * 0.2, hy - hr * 0.62, hx - hr * 0.55, hy - hr * 0.62]); c.fill();
      if (fyn > -0.75) {
        const mx = hx + fxn * hr * 0.3, my = hy + hr * 0.16 + fyn * hr * 0.12, mw = hr * 0.66, mh = hr * 0.56;
        c.fillStyle = P.cream; c.lineWidth = lw * 0.7; poly(c, [mx - mw, my - mh, mx + mw, my - mh, mx + mw, my + mh * 0.3, mx, my + mh, mx - mw, my + mh * 0.3]); c.stroke(); c.fill();
        c.fillStyle = P.ink; c.fillRect(mx - mw * 0.62, my - mh * 0.4, mw * 0.42, mh * 0.42); c.fillRect(mx + mw * 0.2, my - mh * 0.4, mw * 0.42, mh * 0.42);
      }
      if (w.bot) { c.fillStyle = P.turqDk; diamond(c, hx, hy - hr * 1.1, hr * 0.3); c.fill(); c.fillStyle = P.turq; diamond(c, hx, hy - hr * 1.1, hr * 0.17); c.fill(); }      // stand-in robots wear a jewel
      c.restore();
    }
    // a Golem: a stepped basalt idol with cinnabar eyes and a gold belt
    function golem(c, m, ts, t) {
      const x = m.x * ts, y = m.y * ts, r = ts * 0.58, st = m.sp > 0.5 ? Math.sin(t * 7 + m.id) : 0, up = Math.abs(st) * ts * 0.05;
      const ex = Math.cos(m.a) * r * 0.1, ey = Math.sin(m.a) * r * 0.06, lw = Math.max(1.5, ts * 0.06);
      c.save(); c.translate(x, y);
      if (!m.dz) glow(c, GLOW.cin, 0, r * 0.3, r * 2.3, 0.45 + 0.12 * Math.sin(t * 3 + m.id));
      c.fillStyle = 'rgba(0,0,0,0.5)'; poly(c, [-r, r * 0.55, r * 1.05, r * 0.55, r * 1.2, r * 0.95, -r * 0.85, r * 0.95]); c.fill();
      c.lineJoin = 'miter'; c.strokeStyle = P.ink; c.lineWidth = lw;
      for (const s of [-1, 1]) { const ly = (s * st > 0 ? -Math.abs(st) * r * 0.14 : 0); c.fillStyle = '#4b433e'; c.fillRect(s * r * 0.42 - r * 0.3, r * 0.4 + ly, r * 0.6, r * 0.42); c.strokeRect(s * r * 0.42 - r * 0.3, r * 0.4 + ly, r * 0.6, r * 0.42); }
      c.translate(0, -up);
      const body = [-r * 0.95, r * 0.5, -r * 0.95, -r * 0.3, -r * 0.66, -r * 0.3, -r * 0.66, -r * 1.2, r * 0.66, -r * 1.2, r * 0.66, -r * 0.3, r * 0.95, -r * 0.3, r * 0.95, r * 0.5];
      c.fillStyle = '#5a514b'; poly(c, body); c.stroke(); c.fill();
      c.fillStyle = '#a2978a'; c.fillRect(-r * 0.66, -r * 1.2, r * 1.32, r * 0.14); c.fillRect(-r * 0.95, -r * 0.3, r * 0.29, r * 0.12); c.fillRect(r * 0.66, -r * 0.3, r * 0.29, r * 0.12);
      c.fillStyle = '#7d736a'; c.fillRect(-r * 0.66, -r * 1.06, r * 0.13, r * 0.76); c.fillRect(-r * 0.95, -r * 0.18, r * 0.12, r * 0.68);
      c.fillStyle = '#2d2724'; c.fillRect(r * 0.53, -r * 1.06, r * 0.13, r * 0.76); c.fillRect(r * 0.83, -r * 0.18, r * 0.12, r * 0.68); c.fillRect(-r * 0.83, r * 0.38, r * 1.66, r * 0.12);
      c.fillStyle = P.goldDk; c.fillRect(-r * 0.83, -r * 0.02, r * 1.66, r * 0.2); c.fillStyle = P.gold; c.fillRect(-r * 0.83, r * 0.02, r * 1.66, r * 0.11);
      c.fillStyle = m.dz ? '#2d2724' : P.cin; diamond(c, 0, r * 0.08, r * 0.2); c.fill(); c.strokeStyle = P.ink; c.lineWidth = lw * 0.6; c.stroke();
      c.fillStyle = '#231e1b'; c.fillRect(-r * 0.56, -r * 0.98, r * 1.12, r * 0.13);                                      // brow
      for (const s of [-1, 1]) {
        const qx = s * r * 0.29 - r * 0.17 + ex, qy = -r * 0.82 + ey;
        if (m.dz) { c.fillStyle = '#231e1b'; c.fillRect(qx, qy + r * 0.08, r * 0.34, r * 0.09); }
        else { glow(c, GLOW.cin, qx + r * 0.17, qy + r * 0.12, r * 0.5, 0.9); c.fillStyle = P.cin; c.fillRect(qx, qy, r * 0.34, r * 0.25); c.fillStyle = '#ffd9a0'; c.fillRect(qx + r * 0.1, qy + r * 0.07, r * 0.14, r * 0.11); }
      }
      c.fillStyle = '#231e1b'; c.fillRect(-r * 0.36, -r * 0.5, r * 0.72, r * 0.14);
      c.fillStyle = P.gold; for (let i = 0; i < 4; i++) c.fillRect(-r * 0.33 + i * r * 0.175, -r * 0.5, r * 0.11, r * 0.09);     // teeth
      c.fillStyle = P.moss[0]; c.fillRect(-r * 0.92, -r * 0.34, r * 0.3, r * 0.1); c.fillStyle = P.moss[1]; c.fillRect(-r * 0.8, -r * 0.27, r * 0.14, r * 0.1); c.fillRect(r * 0.3, -r * 1.24, r * 0.3, r * 0.09);
      c.restore();
      if (m.dz) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1, px = x + Math.cos(a) * ts * 0.5, py = y - ts * 0.98 + Math.sin(a) * ts * 0.14; c.fillStyle = P.ink; diamond(c, px, py, ts * 0.13); c.fill(); c.fillStyle = P.goldHi; diamond(c, px, py, ts * 0.08); c.fill(); }
    }
    // a gate: a basalt slab that slides along its track, its rune fading as it gets ready to lift
    function gate(c, q, e, ts, solo, sel, t, dt) {
      const want = q.c > 0 ? 1 : 0, cur = slide[q.id] || 0, a = slide[q.id] = want > cur ? Math.min(1, cur + dt * 9) : Math.max(0, cur - dt * 6);
      const X = e.cells[0][0] * ts, Y = e.cells[0][1] * ts, vert = !e.horiz;
      if (a > 0.03) {
        const w = vert ? ts : ts * 2 * a, h = vert ? ts * 2 * a : ts, b = ts * 0.15;
        c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(X + ts * 0.1, Y + ts * 0.14, w, h);
        c.fillStyle = '#4c443e'; c.fillRect(X, Y, w, h);
        bevel(c, X, Y, w, h, Math.min(b, w / 2, h / 2), [1, 1, 1, 1], P.basHi, P.basRt, P.basDk, P.basLf);
        if (a > 0.9) {
          const lit = 0.35 + 0.65 * q.c;
          c.fillStyle = P.goldDk; if (vert) c.fillRect(X + b, Y + ts - 1.5, ts - b * 2, 3); else c.fillRect(X + ts - 1.5, Y + b, 3, ts - b * 2);
          for (const cell of e.cells) {
            const gx = cell[0] * ts + ts / 2, gy = cell[1] * ts + ts / 2;
            c.lineCap = 'square'; c.lineJoin = 'miter'; c.lineWidth = ts * 0.1; c.strokeStyle = '#0d0a09'; glyph(c, gx, gy, ts * 0.19, q.id + cell[0] + cell[1]);
            c.globalAlpha = lit; c.lineWidth = ts * 0.055; c.strokeStyle = P.turq; glyph(c, gx, gy, ts * 0.19, q.id + cell[0] + cell[1]); c.globalAlpha = 1;
          }
          // how long until it lifts: a turquoise inlay that drains
          const L = ts * 2 - b * 2 - 4;
          c.fillStyle = '#0d0a09'; if (vert) c.fillRect(X + ts - b - ts * 0.13, Y + b + 2, ts * 0.1, L); else c.fillRect(X + b + 2, Y + ts - b - ts * 0.13, L, ts * 0.1);
          c.fillStyle = q.c < 0.25 && Math.sin(t * 16) > 0 ? P.turqHi : P.turq; if (vert) c.fillRect(X + ts - b - ts * 0.13, Y + b + 2 + L * (1 - q.c), ts * 0.1, L * q.c); else c.fillRect(X + b + 2, Y + ts - b - ts * 0.13, L * q.c, ts * 0.1);
        }
      } else if (solo) {
        const cx = (e.cells[0][0] + e.cells[1][0] + 1) / 2 * ts, cy = (e.cells[0][1] + e.cells[1][1] + 1) / 2 * ts, hw = (vert ? 0.5 : 1) * ts - ts * 0.1, hh = (vert ? 1 : 0.5) * ts - ts * 0.1;
        const col = q.cd ? 'rgba(150,140,128,0.75)' : sel ? P.gold : P.turq, k = ts * (sel ? 0.22 : 0.14);
        if (sel && !q.cd) { c.globalAlpha = 0.4 + 0.2 * Math.sin(t * 9); c.fillStyle = col; c.fillRect(cx - hw, cy - hh, hw * 2, hh * 2); c.globalAlpha = 1; }
        c.strokeStyle = sel || q.cd ? col : '#1fa79b'; c.lineWidth = ts * (sel ? 0.1 : 0.05); c.lineCap = 'square'; c.lineJoin = 'miter';
        c.beginPath();
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) { c.moveTo(cx + sx * hw, cy + sy * (hh - k)); c.lineTo(cx + sx * hw, cy + sy * hh); c.lineTo(cx + sx * (hw - k), cy + sy * hh); }
        c.stroke();
        for (const cell of e.cells) { const gx = cell[0] * ts + ts / 2, gy = cell[1] * ts + ts / 2; if (q.cd) { c.lineWidth = ts * 0.05; diamond(c, gx, gy, ts * 0.13); c.stroke(); } else { c.fillStyle = col; diamond(c, gx, gy, ts * (sel ? 0.22 : 0.17)); c.fill(); } }
      }
    }
    function darkness(s, ts, t) {
      const w = Math.ceil(g.w * ts / 2), h = Math.ceil(g.h * ts / 2), q = ts / 2;
      if (!dark || dark.width !== w || dark.height !== h) { dark = document.createElement('canvas'); dark.width = w; dark.height = h; dctx = dark.getContext('2d'); }
      const c = dctx;
      c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h);
      c.fillStyle = 'rgba(8,13,26,0.895)'; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'destination-out';
      let gr = c.createRadialGradient(HX * q, HY * q, 0, HX * q, HY * q, 4.2 * q); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr; c.beginPath(); c.arc(HX * q, HY * q, 4.2 * q, 0, TAU); c.fill();
      for (const r of s.R) {
        if (r.o) continue;
        RP.fan(lg, r.x, r.y, 0, TAU, K.VIEW, 90, fan);
        gr = c.createRadialGradient(r.x * q, r.y * q, 0, r.x * q, r.y * q, K.VIEW * q); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.65, 'rgba(0,0,0,0.95)'); gr.addColorStop(1, 'rgba(0,0,0,0.1)');
        c.fillStyle = gr; c.beginPath(); for (let i = 0; i < fan.length; i += 2) c.lineTo(fan[i] * q, fan[i + 1] * q); c.closePath(); c.fill();
        gr = c.createRadialGradient(r.x * q, r.y * q, 0, r.x * q, r.y * q, 1.5 * q); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = gr; c.beginPath(); c.arc(r.x * q, r.y * q, 1.5 * q, 0, TAU); c.fill();       // walls right beside you glow a little
      }
      // colour the light itself (drawn under the dark, so it only shows where the dark was cut away): warm torches, a cool shrine
      c.globalCompositeOperation = 'destination-over';
      for (let i = 0; i < s.R.length; i++) {
        const r = s.R[i];
        if (r.o) continue;
        const fl = 0.85 + 0.15 * Math.sin(t * 13 + i * 1.7) * Math.sin(t * 7.1 + i);
        gr = c.createRadialGradient(r.x * q, r.y * q, 0, r.x * q, r.y * q, K.VIEW * q);
        gr.addColorStop(0, 'rgba(255,214,140,' + (0.1 * fl) + ')'); gr.addColorStop(0.55, 'rgba(255,160,70,' + (0.08 * fl) + ')'); gr.addColorStop(1, 'rgba(140,60,20,0.16)');
        c.fillStyle = gr; c.fillRect((r.x - K.VIEW) * q, (r.y - K.VIEW) * q, K.VIEW * 2 * q, K.VIEW * 2 * q);
      }
      gr = c.createRadialGradient(HX * q, HY * q, 0, HX * q, HY * q, 4.2 * q); gr.addColorStop(0, 'rgba(150,255,240,0.1)'); gr.addColorStop(1, 'rgba(10,70,80,0.2)');
      c.fillStyle = gr; c.fillRect((HX - 4.2) * q, (HY - 4.2) * q, 8.4 * q, 8.4 * q);
      c.globalCompositeOperation = 'source-over';
      return dark;
    }
    // the lintel the tablets hang on
    function bakeLintel(W, top, u) {
      const cv = document.createElement('canvas'); cv.width = Math.ceil(W); cv.height = Math.ceil(top);
      const c = cv.getContext('2d');
      c.fillStyle = '#1b1816'; c.fillRect(0, 0, W, top);
      const s = u * 0.17, n = Math.max(4, Math.floor(W / (u * 1.6))), gap = W / n;
      for (let i = 0; i < n; i++) incise(c, gap * (i + 0.5), top * 0.48, s, i % 2 ? 1 : 0, Math.max(1.5, u * 0.045), 'rgba(0,0,0,0.6)', 'rgba(141,128,115,0.16)');
      c.fillStyle = '#2b2623'; c.fillRect(0, 0, W, Math.max(2, u * 0.07));
      c.fillStyle = '#070606'; c.fillRect(0, top - u * 0.14, W, u * 0.14);
      c.fillStyle = P.goldDk; c.fillRect(0, top - u * 0.1, W, Math.max(1.5, u * 0.04));
      return cv;
    }

    function draw(c, W, H, s, me, t, dt) {
      if (!map) { map = bakeMap(); GLOW = GLOW || { gold: sprite('255,200,70'), fire: sprite('255,150,50', 0.4), cin: sprite('255,70,30', 0.3), turq: sprite('80,235,215', 0.4) }; }
      stepFx(dt);
      shake = Math.max(0, shake - dt * 2.5); nope = Math.max(0, nope - dt * 3);
      const solo = me.role === 'solo' || me.spy, mine = solo && !me.spy;
      const u = Math.min(W, H) / (me.screen ? 15 : 18), top = u * 1.5, f = D.fit(W, H - top, g.w, g.h), ts = f.ts;
      geo = { ox: f.ox, oy: top + f.oy, ts };
      lg.c.set(g.c);
      for (const q of s.gt) if (q.c > 0) for (const cell of G.GATES[q.id - 1].cells) lg.c[cell[1] * g.w + cell[0]] = 1;
      c.fillStyle = P.night; c.fillRect(0, 0, W, H);
      if (f.ox > u || f.oy > u) {                              // big dark courses of masonry behind the maze
        const bh = u * 2.2, bw = u * 4.6;
        for (let j = 0, y = top; y < H; j++, y += bh) { c.fillStyle = '#05070b'; c.fillRect(0, y, W, 2); c.fillStyle = '#141a26'; c.fillRect(0, y + 2, W, 1.5); for (let x = (j % 2) * bw * 0.5; x < W; x += bw) { c.fillStyle = '#05070b'; c.fillRect(x, y, 2, bh); c.fillStyle = '#141a26'; c.fillRect(x + 2, y + 2, 1.5, bh - 2); } }
      }
      c.save();
      c.translate(f.ox + (Math.random() - 0.5) * shake * ts, top + f.oy + (Math.random() - 0.5) * shake * ts);
      c.drawImage(map, 0, 0, g.w * ts, g.h * ts);
      // the shrine: a ring of sockets round an altar with a cold flame
      for (let i = 0; i < s.need; i++) {
        const a = i / s.need * TAU - Math.PI / 2, x = (HX + Math.cos(a) * 1.1) * ts, y = (HY + Math.sin(a) * 1.1) * ts;
        if (i < s.got) sunKey(c, x, y + ts * 0.06, ts * 0.27, t, i, true);
        else { c.fillStyle = '#062624'; diamond(c, x, y, ts * 0.13); c.fill(); c.strokeStyle = 'rgba(232,185,60,0.6)'; c.lineWidth = 1.2; c.stroke(); }
      }
      glow(c, GLOW.turq, HX * ts, HY * ts - ts * 0.2, ts * (1.2 + 0.1 * Math.sin(t * 5)), 0.75);
      flame(c, HX * ts, HY * ts - ts * 0.08, ts * 0.34, t, 9, P.turq, P.turqHi);
      if (solo) for (const r of s.R) if (!r.o) {              // what each torch can see
        const w = me.who(r.id); RP.fan(lg, r.x, r.y, 0, TAU, K.VIEW, 60, fan);
        c.save(); c.beginPath(); for (let i = 0; i < fan.length; i += 2) c.lineTo(fan[i] * ts, fan[i + 1] * ts); c.closePath(); c.fillStyle = 'rgba(255,196,110,0.13)'; c.fill(); c.globalAlpha = 0.12; c.fillStyle = w.col; c.fill(); c.globalAlpha = 0.6; c.strokeStyle = w.col; c.lineWidth = Math.max(1.2, ts * 0.035); c.lineJoin = 'bevel'; c.stroke(); c.restore();
      }
      for (const q of s.gt) gate(c, q, G.GATES[q.id - 1], ts, solo, q.id === s.sel, t, dt);
      for (const k of s.K) sunKey(c, k.x * ts, k.y * ts, ts * 0.44, t, k.id);
      const list = s.R.filter((r) => !r.o).map((r) => ({ r, y: r.y })).concat(s.B.map((m) => ({ m, y: m.y }))).sort((a, b) => a.y - b.y);
      for (const o of list) {
        if (o.m) { golem(c, o.m, ts, t); continue; }
        const r = o.r, w = me.who(r.id), x = r.x * ts, y = r.y * ts;
        runner(c, x, y, ts * 0.5, w, r, t);
        if (r.k) sunKey(c, x, y - ts * 1.3, ts * 0.3, t, w.slot);
        if (r.hv) carve(c, 'HEAVE!', x, y - ts * 1.75, ts * 0.36, P.turqHi, { stroke: P.ink });
      }
      if (!solo) { drawFx(c, ts); c.drawImage(darkness(s, ts, t), 0, 0, g.w * ts, g.h * ts); }
      for (const r of s.R) if (!r.o) { const w = me.who(r.id); plaque(c, r.x * ts, r.y * ts - ts * (r.k ? 2.0 : 1.6), !me.screen && !solo && r.id === me.pid ? 'YOU' : w.name, w.col, Math.max(11, ts * (me.screen ? .4 : .3))); }
      if (solo) {
        drawFx(c, ts);
        if (s.hand) {                                       // the Warden's hand: a gold seal that hovers over the maze
          const x = s.hand.x * ts, y = s.hand.y * ts, sel = s.sel ? G.GATES[s.sel - 1] : null, col = nope > 0 ? P.cin : P.goldHi;
          if (sel) { c.strokeStyle = 'rgba(251,226,138,0.85)'; c.lineWidth = ts * 0.07; c.setLineDash([ts * 0.18, ts * 0.14]); c.beginPath(); c.moveTo(x, y); c.lineTo(sel.x * ts, sel.y * ts); c.stroke(); c.setLineDash([]); }
          c.save(); c.translate(x + (nope > 0 ? Math.sin(t * 60) * ts * 0.12 : 0), y); c.lineJoin = 'miter'; c.lineCap = 'butt';
          for (const pass of [0, 1]) {
            c.strokeStyle = pass ? col : P.ink; c.lineWidth = ts * (pass ? 0.09 : 0.19);
            diamond(c, 0, 0, ts * 0.46); c.stroke();
            c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4 + Math.sin(t * 1.5) * 0.25; c.moveTo(Math.cos(a) * ts * 0.44, Math.sin(a) * ts * 0.44); c.lineTo(Math.cos(a) * ts * 0.7, Math.sin(a) * ts * 0.7); } c.stroke();
          }
          c.fillStyle = col; diamond(c, 0, 0, ts * 0.1); c.fill();
          c.restore();
        }
      }
      c.strokeStyle = P.goldDk; c.lineWidth = Math.max(1.5, ts * 0.05); c.strokeRect(0, 0, g.w * ts, g.h * ts);
      c.restore();

      // ---- HUD: basalt tablets on a carved lintel, lettering in gold
      if (!lintel || lintel.width !== Math.ceil(W) || lintel.height !== Math.ceil(top)) lintel = bakeLintel(W, top, u);
      c.drawImage(lintel, 0, 0);
      const pw = u * 6.6, ph = u * 1.14, py = u * 0.14, my = py + ph / 2;
      tablet(c, u * 0.4, py, pw, ph, P.gold);
      sunKey(c, u * 1.15, my + u * 0.03, u * 0.34, 0, 0, true);
      carve(c, s.got + ' / ' + s.need + ' KEYS HOME', u * 0.4 + pw / 2 + u * 0.45, my + u * 0.03, u * 0.52, P.goldHi, { max: pw - u * 2.1 });
      const lx = W - pw - u * 0.4, low = s.lives <= 2;
      tablet(c, lx, py, pw, ph, P.cin);
      carve(c, 'LIVES', lx + u * 1.3, my + u * 0.03, u * 0.42, P.cinHi);
      carve(c, String(s.lives), lx + u * 2.75, my + u * 0.03, u * 0.82, low ? (Math.sin(t * 8) > 0 ? P.cinHi : '#fff') : P.cream);
      for (let i = 0; i < Math.min(s.lives, 7); i++) { const gx = lx + u * 3.65 + i * u * 0.4; c.fillStyle = P.cinDk; diamond(c, gx, my, u * 0.19); c.fill(); c.fillStyle = P.cin; diamond(c, gx, my, u * 0.14); c.fill(); c.fillStyle = P.cinHi; poly(c, [gx, my - u * 0.14, gx + u * 0.14, my, gx, my - u * 0.03]); c.fill(); }
      const hot = s.time <= 10, kz = hot ? 1 + 0.1 * Math.abs(Math.sin(t * 6.3)) : 1, tw = u * 3.5 * kz, th = u * 1.3 * kz;
      tablet(c, W / 2 - tw / 2, u * 0.75 - th / 2, tw, th, hot ? P.cream : P.goldHi, hot ? P.cin : '#463e39');
      carve(c, D.clock(s.time), W / 2, u * 0.78, th * 0.68, hot ? '#fff' : P.goldHi);
      if (mine) {
        const bx = u * 0.92, by = u * 2.2, sw = u * 1.2, sh = u * 0.62;
        tablet(c, u * 0.4, u * 1.78, u * 4.9, u * 1.95, s.en >= 1 ? P.turq : '#6d6258');
        for (let i = 0; i < K.ENERGY; i++) {
          const fl = RP.clamp(s.en - i, 0, 1), x = bx + i * u * 1.33, full = fl >= 1;
          c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(x + 2, by + 3, sw, sh);
          c.fillStyle = P.bas; c.fillRect(x, by, sw, sh);
          bevel(c, x, by, sw, sh, sh * 0.16, [1, 1, 1, 1], P.basHi, P.basRt, P.basDk, P.basLf);
          const ix = x + sh * 0.24, iy = by + sh * 0.24, iw = sw - sh * 0.48, ih = sh * 0.52;
          c.fillStyle = '#0d0a09'; c.fillRect(ix, iy, iw, ih);
          if (fl > 0.01) { c.fillStyle = full ? P.turq : P.turqDk; c.fillRect(ix, iy, iw * fl, ih); }
          if (full) { c.fillStyle = P.turqHi; c.fillRect(ix, iy, iw, ih * 0.25); c.strokeStyle = P.turqDk; c.lineWidth = Math.max(1.2, ih * 0.14); c.lineCap = 'square'; c.lineJoin = 'miter'; glyph(c, ix + iw / 2, iy + ih / 2, ih * 0.3, i + 1); }
        }
        carve(c, s.en >= 1 ? 'TAP A GATE' : 'CHARGING', u * 2.85, by + u * 1.06, u * 0.36, s.en >= 1 ? P.turqHi : '#b5a999');
      }
    }

    function event(e, me) {
      switch (e.k) {
        case 'slam': me.sfx('gate'); burst(e.x, e.y, 12, { col: ['#8d8073', '#4c443e', '#c4a26b'], v: 5, size: 0.15, life: 0.55 }); burst(e.x, e.y, 6, { col: '#c9b592', v: 1.6, size: 0.3, life: 0.7, type: 'dust' }); say(e.x, e.y - 0.6, 'SLAM!', P.goldHi, 0.7); shake = 0.3; if (me.role !== 'solo') me.buzz(60); break;
        case 'open': me.sfx('open'); burst(e.x, e.y, 5, { col: '#c9b592', v: 1.4, size: 0.26, life: 0.5, type: 'dust' }); break;
        case 'nope': nope = 1; me.sfx('deny'); break;
        case 'pick': me.sfx('chime'); burst(e.x, e.y, 12, { col: [P.gold, P.goldHi], v: 4, type: 'spark', size: 0.16, life: 0.5 }); break;
        case 'key': me.sfx('power'); burst(e.x, e.y, 26, { col: [P.gold, P.turqHi, P.goldHi], v: 7, type: 'spark', size: 0.2, life: 0.8 }); add({ x: e.x, y: e.y, type: 'ring', col: P.turq, size: 2.2, life: 0.6 }); say(e.x, e.y - 1, 'KEY HOME!', P.goldHi, 0.9); break;
        case 'caught': me.sfx('grab'); burst(e.x, e.y, 22, { col: [P.cin, '#5a514b', P.cinHi], v: 6, size: 0.18 }); say(e.x, e.y - 1, 'CAUGHT!', P.cinHi, 0.9); shake = 0.4; if (e.id === me.pid) me.buzz(300); break;
        case 'back': me.sfx('revive'); add({ x: e.x, y: e.y, type: 'ring', col: P.turqHi, size: 2, life: 0.6 }); break;
        case 'tick': me.sfx('tick', 1, e.n); break;
        case 'timeup': me.sfx('horn'); break;
      }
    }
    // screen point -> maze point, for the Warden's taps
    const tap = (px, py) => (geo ? { x: (px - geo.ox) / geo.ts, y: (py - geo.oy) / geo.ts } : null);
    return { draw, event, tap, music: 'maze' };
  }
  RP.VIEWS.maze = { create };
})();
