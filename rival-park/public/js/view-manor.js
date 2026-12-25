// Rival Park - PHANTOM MANOR (pictures). One dark floor plan for everybody; only the Phantom's phone shows the Phantom.
// Drawn as a Victorian pen-and-ink engraving: the manor is an inked plate on parchment, the dark is a cold ink wash
// laid over it, and lantern light lifts the wash to show the drawing underneath.
(function () {
  'use strict';
  const TAU = Math.PI * 2, G = RP.GAMES.manor, K = G.K;
  const LIFT = 0.34;
  const INK = '#120d09', SEPIA = '#3b2a1a', PAPER = '#e8d8b2', PAPER_HI = '#f5ebd0', PAPER_LO = '#c9b386', WALL = '#8a7350',
    AMBER = '#ffb23e', AMBER_HI = '#ffe2a0', BLOOD = '#b81f27', BLOOD_HI = '#e8362f', GHOST = '#dfe9e3', WASH = '#464e5e', NIGHT = '#09080a';
  const SERIF = 'Baskerville, "Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Times New Roman", serif';

  // ------------------------------------------------------------------ lettering and plates
  function T(c, str, x, y, px, fill, o) {
    o = o || {};
    c.font = (o.it ? 'italic ' : '') + (o.w || 700) + ' ' + Math.max(6, Math.round(px)) + 'px ' + SERIF;
    c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
    if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.sw || Math.max(2.5, px * 0.2); c.strokeStyle = o.stroke; c.strokeText(str, x, y); }
    c.fillStyle = fill; c.fillText(str, x, y);
  }
  // a bookplate: parchment card with scooped corners, an ink edge and a hairline inside it
  function plate(c, x, y, w, h, fill, line) {
    const r = Math.min(h * 0.22, w * 0.2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arc(x + w, y, r, Math.PI, Math.PI / 2, true);
    c.lineTo(x + w, y + h - r); c.arc(x + w, y + h, r, -Math.PI / 2, Math.PI, true);
    c.lineTo(x + r, y + h); c.arc(x, y + h, r, 0, -Math.PI / 2, true);
    c.lineTo(x, y + r); c.arc(x, y, r, Math.PI / 2, 0, true); c.closePath();
    c.fillStyle = fill; c.fill();
    c.strokeStyle = line || INK; c.lineWidth = Math.max(1.5, h * 0.07); c.stroke();
    const i = Math.max(2.5, h * 0.13);
    c.strokeStyle = 'rgba(18,13,9,0.45)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x + r + i, y + i); c.lineTo(x + w - r - i, y + i); c.moveTo(x + r + i, y + h - i); c.lineTo(x + w - r - i, y + h - i); c.stroke();
  }
  // an engraved scale: ink groove, coloured fill, graduation ticks
  function gauge(c, x, y, w, h, f, col, frame, ticks) {
    c.fillStyle = INK; c.fillRect(x, y, w, h);
    const p = Math.max(1, h * 0.16);
    if (f > 0.005) { c.fillStyle = col; c.fillRect(x + p, y + p, (w - p * 2) * Math.min(1, f), h - p * 2); }
    if (ticks) {
      c.strokeStyle = 'rgba(18,13,9,0.6)'; c.lineWidth = 1; c.beginPath();
      for (let i = 1; i < ticks; i++) { const tx = Math.round(x + w * i / ticks) + 0.5; c.moveTo(tx, y + p); c.lineTo(tx, y + h * (i * 2 === ticks ? 0.86 : 0.5)); }
      c.stroke();
    }
    c.strokeStyle = frame || PAPER_LO; c.lineWidth = Math.max(1, h * 0.1); c.strokeRect(x, y, w, h);
  }
  // a calling card over a Seeker's head
  function card(c, x, y, name, col, px) {
    c.font = '700 ' + Math.round(px) + 'px ' + SERIF;
    const tw = c.measureText(name).width, h = px * 1.5, sr = px * 0.36, w = tw + px * 1.0 + sr * 2.4;
    c.fillStyle = INK; c.fillRect(x - w / 2 - 1.5, y - h / 2 - 1.5, w + 3, h + 3);
    c.fillStyle = PAPER_HI; c.fillRect(x - w / 2, y - h / 2, w, h);
    c.fillStyle = col; c.fillRect(x - w / 2, y + h / 2 - Math.max(2, px * 0.2), w, Math.max(2, px * 0.2));
    c.strokeStyle = INK; c.lineWidth = Math.max(1, px * 0.09);
    c.beginPath(); c.arc(x - w / 2 + px * 0.4 + sr, y - px * 0.08, sr, 0, TAU); c.fill(); c.stroke();
    T(c, name, x - w / 2 + px * 0.65 + sr * 2, y - px * 0.04, px, INK, { align: 'left' });
  }

  // ------------------------------------------------------------------ the plate itself (baked once per size)
  function hatchAll(c, W, H, gap, dir, lw, col, rnd) {
    c.strokeStyle = col; c.lineCap = 'butt';
    for (let i = -H; i < W; i += gap) {
      c.lineWidth = lw * (0.7 + rnd() * 0.7);
      const j = (rnd() - 0.5) * gap * 0.3;
      c.beginPath();
      if (dir > 0) { c.moveTo(i + j, H); c.lineTo(i + j + H, 0); } else { c.moveTo(i + j, 0); c.lineTo(i + j + H, H); }
      c.stroke();
    }
  }
  function furniture(c, kind, X, Y, s, rnd) {
    const ln = Math.max(1, s * 0.05);
    c.save(); c.translate(X, Y);
    c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = ln;
    // a hatched cast shadow to the right and below
    c.save(); c.strokeStyle = 'rgba(18,13,9,0.6)'; c.lineWidth = Math.max(1, s * 0.03); c.beginPath();
    for (let k = 0; k < 9; k++) { const a = s * (0.12 + k * 0.1); c.moveTo(a, s * 1.0); c.lineTo(a + s * 0.14, s * 0.86); }
    for (let k = 0; k < 7; k++) { const a = s * (0.2 + k * 0.1); c.moveTo(s * 0.93, a + s * 0.1); c.lineTo(s * 1.06, a - s * 0.03); }
    c.stroke(); c.restore();
    const box = (x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x * s, y * s, w * s, h * s); c.strokeRect(x * s, y * s, w * s, h * s); };
    const vhatch = (x, y, w, h, n, a) => { c.save(); c.strokeStyle = 'rgba(18,13,9,' + a + ')'; c.lineWidth = Math.max(1, s * 0.025); c.beginPath(); for (let k = 1; k < n; k++) { c.moveTo((x + w * k / n) * s, y * s); c.lineTo((x + w * k / n) * s, (y + h) * s); } c.stroke(); c.restore(); };
    if (kind === 0) {                                  // a travelling trunk
      box(0.07, 0.4, 0.86, 0.45, '#a48556'); vhatch(0.07, 0.4, 0.86, 0.45, 12, 0.4);
      box(0.07, -0.14, 0.86, 0.54, '#dcc592');
      c.fillStyle = '#5e4930';
      for (const bx of [0.2, 0.68]) { c.fillRect(bx * s, -0.14 * s, 0.11 * s, 0.99 * s); c.strokeRect(bx * s, -0.14 * s, 0.11 * s, 0.99 * s); }
      box(0.43, 0.42, 0.14, 0.15, AMBER_HI);
      c.fillStyle = INK; c.beginPath(); c.arc(0.5 * s, 0.49 * s, s * 0.03, 0, TAU); c.fill();
    } else if (kind === 1) {                           // a buttoned wing chair
      c.fillStyle = '#8f7248'; D.rr(c, 0.12 * s, -0.3 * s, 0.76 * s, 0.75 * s, 0.24 * s); c.fill(); c.stroke();
      c.fillStyle = INK; for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) { c.beginPath(); c.arc((0.3 + q * 0.2 + r * 0.0) * s, (-0.12 + r * 0.2) * s, s * 0.025, 0, TAU); c.fill(); }
      vhatch(0.62, -0.2, 0.2, 0.5, 5, 0.45);
      box(0.24, 0.3, 0.52, 0.34, '#e2cd9c');
      box(0.24, 0.64, 0.52, 0.2, '#a48556'); vhatch(0.24, 0.64, 0.52, 0.2, 9, 0.4);
      for (const ax of [0.05, 0.74]) { c.fillStyle = '#bfa272'; D.rr(c, ax * s, 0.18 * s, 0.21 * s, 0.68 * s, 0.09 * s); c.fill(); c.stroke(); }
    } else if (kind === 2) {                           // a draped table with a candlestick
      c.fillStyle = '#a98a5a'; c.beginPath(); c.moveTo(0.08 * s, 0.14 * s); c.lineTo(0.1 * s, 0.8 * s);
      for (let k = 0; k < 4; k++) c.quadraticCurveTo((0.2 + k * 0.2) * s, 0.94 * s, (0.3 + k * 0.2) * s, 0.8 * s);
      c.lineTo(0.92 * s, 0.14 * s); c.closePath(); c.fill(); c.stroke();
      c.save(); c.strokeStyle = 'rgba(18,13,9,0.5)'; c.lineWidth = Math.max(1, s * 0.025); c.beginPath();
      for (let k = 0; k < 7; k++) { const fx = (0.16 + k * 0.115) * s; c.moveTo(fx, 0.34 * s); c.lineTo(fx + (k - 3) * s * 0.008, (0.72 + (k % 2) * 0.08) * s); }
      c.stroke(); c.restore();
      c.fillStyle = '#e6d3a4'; c.beginPath(); c.ellipse(0.5 * s, 0.14 * s, 0.42 * s, 0.24 * s, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#5e4930'; c.beginPath(); c.ellipse(0.5 * s, 0.14 * s, 0.11 * s, 0.05 * s, 0, 0, TAU); c.fill(); c.stroke();
      c.fillRect(0.475 * s, -0.12 * s, 0.05 * s, 0.26 * s);
      c.fillStyle = PAPER_HI; c.fillRect(0.465 * s, -0.3 * s, 0.07 * s, 0.2 * s); c.strokeRect(0.465 * s, -0.3 * s, 0.07 * s, 0.2 * s);
      c.beginPath(); c.moveTo(0.5 * s, -0.3 * s); c.lineTo(0.5 * s, -0.37 * s); c.stroke();
    } else if (kind === 4) {                           // a stone tomb with a cross cut in the lid
      box(0.05, 0.42, 0.9, 0.46, '#8b8168'); vhatch(0.05, 0.42, 0.9, 0.46, 14, 0.45);
      box(0.0, -0.16, 1.0, 0.6, '#d3c8a6');
      c.save(); c.lineWidth = Math.max(1, s * 0.025); c.strokeRect(0.08 * s, -0.09 * s, 0.84 * s, 0.46 * s); c.restore();
      c.fillStyle = '#6f664f'; c.fillRect(0.2 * s, 0.1 * s, 0.6 * s, 0.09 * s); c.fillRect(0.58 * s, -0.04 * s, 0.09 * s, 0.37 * s);
    } else if (kind === 5) {                           // a palm in a tub
      c.fillStyle = '#a48556'; c.beginPath(); c.moveTo(0.18 * s, 0.36 * s); c.lineTo(0.82 * s, 0.36 * s); c.lineTo(0.72 * s, 0.88 * s); c.lineTo(0.28 * s, 0.88 * s); c.closePath(); c.fill(); c.stroke();
      vhatch(0.52, 0.38, 0.24, 0.48, 6, 0.45);
      c.fillStyle = '#5e4930'; c.beginPath(); c.ellipse(0.5 * s, 0.36 * s, 0.32 * s, 0.09 * s, 0, 0, TAU); c.fill(); c.stroke();
      for (let k = 0; k < 9; k++) {
        const a = -Math.PI * (0.04 + k * 0.115) + (rnd() - 0.5) * 0.12, len = s * (0.55 + rnd() * 0.16), ex = 0.5 * s + Math.cos(a) * len, ey = 0.3 * s + Math.sin(a) * len * 0.85 + Math.abs(Math.cos(a)) * s * 0.18;
        const mx = 0.5 * s + Math.cos(a) * len * 0.5, my = 0.3 * s + Math.sin(a) * len * 0.95, w = s * 0.1;
        c.fillStyle = k % 2 ? '#7d8a5a' : '#a3aa74';
        c.beginPath(); c.moveTo(0.5 * s, 0.32 * s); c.quadraticCurveTo(mx - Math.sin(a) * w, my + Math.cos(a) * w, ex, ey); c.quadraticCurveTo(mx + Math.sin(a) * w, my - Math.cos(a) * w, 0.5 * s, 0.32 * s); c.fill(); c.stroke();
      }
    } else if (kind === 6) {                           // a three-tile fountain
      const el = (y, a, b, fill) => { c.fillStyle = fill; c.beginPath(); c.ellipse(1.5 * s, y * s, a * s, b * s, 0, 0, TAU); c.fill(); c.stroke(); };
      box(0.02, 0.02, 2.96, 2.86, '#cdbd90');
      c.save(); c.lineWidth = Math.max(1, s * 0.025); c.strokeRect(0.14 * s, 0.14 * s, 2.72 * s, 2.62 * s); c.restore();
      el(1.55, 1.3, 1.16, '#8b8168'); el(1.48, 1.2, 1.06, '#8fa9a4');
      c.save(); c.strokeStyle = 'rgba(18,13,9,0.45)'; c.lineWidth = Math.max(1, s * 0.025); c.setLineDash([s * 0.3, s * 0.12]);
      for (const k of [0.55, 0.75, 0.92]) { c.beginPath(); c.ellipse(1.5 * s, 1.48 * s, 1.2 * k * s, 1.06 * k * s, 0, 0, TAU); c.stroke(); }
      c.restore();
      c.fillStyle = '#d3c8a6'; c.beginPath(); c.moveTo(1.36 * s, 0.7 * s); c.lineTo(1.64 * s, 0.7 * s); c.lineTo(1.74 * s, 1.6 * s); c.lineTo(1.26 * s, 1.6 * s); c.closePath(); c.fill(); c.stroke();
      vhatch(1.5, 0.75, 0.18, 0.8, 5, 0.5);
      el(0.72, 0.56, 0.2, '#e6d9b4'); el(0.68, 0.44, 0.13, '#8fa9a4');
      c.fillStyle = '#e6d9b4'; c.beginPath(); c.arc(1.5 * s, 0.46 * s, 0.15 * s, 0, TAU); c.fill(); c.stroke();
    } else {                                           // a cabinet of books
      box(0.07, -0.26, 0.86, 0.24, '#dcc592');
      box(0.07, -0.02, 0.86, 0.87, '#8f7248');
      for (let r = 0; r < 2; r++) {
        const sy = 0.06 + r * 0.4;
        box(0.14, sy, 0.72, 0.32, '#2a1e12');
        let bx = 0.16;
        while (bx < 0.8) {
          const bw = 0.05 + rnd() * 0.05, bh = 0.2 + rnd() * 0.1;
          c.fillStyle = rnd() < 0.5 ? '#d6c191' : (rnd() < 0.5 ? '#a98a5a' : '#6b5335');
          c.fillRect(bx * s, (sy + 0.32 - bh) * s, bw * s, bh * s);
          bx += bw + 0.012;
        }
      }
    }
    c.restore();
  }
  // the outline of a cracked wall: a jagged rift through one wall tile, from one side of the wall to the other
  function rift(c, g, x, y, ts) {
    const X = x * ts, Y = (y - LIFT) * ts, across = g.solid(x - 1, y) && g.solid(x + 1, y), n = 7, len = across ? ts * (1 + LIFT) : ts;
    const at = (k, side) => { const f = k / n, w = ts * (0.13 + 0.09 * D.hash(x + k, y * 3 + side)), mid = ts * (0.5 + (k % 2 ? 0.08 : -0.08)); return across ? [X + mid + side * w, Y + f * len] : [X + f * len, Y + mid + side * w]; };
    c.beginPath(); for (let k = 0; k <= n; k++) c.lineTo(...at(k, -1)); for (let k = n; k >= 0; k--) c.lineTo(...at(k, 1)); c.closePath();
    return { at, across, n };
  }
  function bake(ts, plan) {
    const g = plan.MAP, W = g.w * ts, H = g.h * ts, L = ts * LIFT, rnd = RP.rng(11);
    const lit = document.createElement('canvas'); lit.width = W; lit.height = H;
    const c = lit.getContext('2d');
    const tagAt = (x, y) => (x < 0 || y < 0 || x >= g.w || y >= g.h) ? 0 : g.tag[y * g.w + x];
    const wall = (x, y) => (x < 0 || y < 0 || x >= g.w || y >= g.h) ? true : (g.solid(x, y) && tagAt(x, y) !== 3 && tagAt(x, y) !== 4);
    const lw = (k) => Math.max(1, ts * k);
    const ink = (a) => 'rgba(18,13,9,' + a + ')', sep = (a) => 'rgba(59,42,26,' + a + ')';
    // paper
    c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      const x = rnd() * W, y = rnd() * H, r = ts * (1 + rnd() * 4), a = 0.05 + rnd() * 0.08;
      const gr = c.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rnd() < 0.6 ? 'rgba(128,92,48,' + a + ')' : 'rgba(255,250,232,' + (a * 1.4) + ')'); gr.addColorStop(1, 'rgba(128,92,48,0)');
      c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // floors
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (wall(x, y)) continue;
      const X = x * ts, Y = y * ts, tag = tagAt(x, y);
      if (tag === 2) { c.fillStyle = 'rgba(140,84,52,0.3)'; c.fillRect(X, Y, ts, ts); continue; }
      if (plan.floor === 'slab') {                     // worn flagstones, one course shifted against the next
        const off = (y % 2) * 0.5, h = D.hash(Math.floor(x + off), y * 5);
        c.fillStyle = 'rgba(92,82,62,' + (0.12 + h * 0.2) + ')'; c.fillRect(X, Y, ts, ts);
        c.strokeStyle = ink(0.6); c.lineWidth = lw(0.035); c.beginPath(); c.moveTo(X, Y + 0.5); c.lineTo(X + ts, Y + 0.5);
        const jx = X + (off ? 0.5 : 0) * ts; c.moveTo(jx, Y); c.lineTo(jx, Y + ts); c.stroke();
        c.strokeStyle = sep(0.5); c.lineWidth = 1; c.beginPath();
        for (let k = 0; k < 4; k++) { const gx = X + D.hash(x * 9 + k, y * 11) * ts * 0.85, gy = Y + D.hash(x * 5, y * 7 + k) * ts * 0.9; c.moveTo(gx, gy); c.lineTo(gx + ts * 0.09, gy + ts * 0.04 * (k - 1)); }
        if (h > 0.6) { c.moveTo(X + ts * 0.2, Y + ts); c.lineTo(X + ts * 0.42, Y + ts * 0.55); c.lineTo(X + ts * 0.36, Y + ts * 0.3); c.lineTo(X + ts * 0.6, Y); }
        c.stroke(); continue;
      }
      if (plan.floor === 'tile') {                     // a chequered garden floor laid corner to corner
        c.fillStyle = 'rgba(96,110,84,0.16)'; c.fillRect(X, Y, ts, ts);
        c.fillStyle = 'rgba(72,84,64,0.4)'; c.beginPath(); c.moveTo(X + ts / 2, Y); c.lineTo(X + ts, Y + ts / 2); c.lineTo(X + ts / 2, Y + ts); c.lineTo(X, Y + ts / 2); c.fill();
        c.strokeStyle = ink(0.5); c.lineWidth = lw(0.025); c.stroke();
        continue;
      }
      for (let i = 0; i < 3; i++) {                    // floorboards
        const h = D.hash(x * 3 + i, y * 5 + i), py = Y + i * ts / 3;
        c.fillStyle = 'rgba(112,80,40,' + (0.04 + h * 0.17) + ')'; c.fillRect(X, py, ts, ts / 3);
        c.strokeStyle = ink(0.62); c.lineWidth = lw(0.028); c.beginPath(); c.moveTo(X, py + 0.5); c.lineTo(X + ts, py + 0.5); c.stroke();
        const jx = X + ((x * 7 + y * 3 + i * 5) % 5 + 0.5) / 5 * ts;
        if (D.hash(x + i * 7, y) > 0.35) {
          c.beginPath(); c.moveTo(jx, py); c.lineTo(jx, py + ts / 3); c.stroke();
          c.fillStyle = ink(0.7); c.fillRect(jx - ts * 0.07, py + ts * 0.14, lw(0.03), lw(0.03)); c.fillRect(jx + ts * 0.05, py + ts * 0.14, lw(0.03), lw(0.03));
        }
        c.strokeStyle = sep(0.38); c.lineWidth = 1; c.beginPath();
        for (let k = 0; k < 2; k++) {                  // grain
          const gx = X + D.hash(x * 11 + k, y * 13 + i) * ts * 0.7, gy = py + ts / 3 * (0.3 + 0.4 * D.hash(x + k * 3, y * 7 + i));
          c.moveTo(gx, gy); c.quadraticCurveTo(gx + ts * 0.12, gy - ts * 0.03, gx + ts * (0.2 + 0.15 * h), gy + ts * 0.01);
        }
        c.stroke();
      }
    }
    // hall runner: a lattice, a double rule along its edges
    c.save(); c.beginPath();
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (tagAt(x, y) === 2) c.rect(x * ts, y * ts, ts, ts);
    c.clip();
    hatchAll(c, W, H, ts * 0.5, 1, lw(0.025), sep(0.36), () => 0.5);
    hatchAll(c, W, H, ts * 0.5, -1, lw(0.025), sep(0.36), () => 0.5);
    c.restore();
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (tagAt(x, y) !== 2) continue;
      const X = x * ts, Y = y * ts, t2 = (xx, yy) => tagAt(xx, yy) === 2;
      c.fillStyle = sep(0.75);
      for (const [dx, dy] of [[0.5, 0.25], [0, 0.75], [0.5, 0.75], [0, 0.25]]) { const d = ts * (dy === 0.25 ? 0.05 : 0.035); c.beginPath(); c.moveTo(X + dx * ts, Y + dy * ts - d); c.lineTo(X + dx * ts + d, Y + dy * ts); c.lineTo(X + dx * ts, Y + dy * ts + d); c.lineTo(X + dx * ts - d, Y + dy * ts); c.fill(); }
      c.fillStyle = INK;
      const sBot = wall(x, y + 1) ? 0.3 : 0;
      if (!t2(x, y - 1)) { c.fillStyle = PAPER_LO; c.fillRect(X, Y, ts, ts * 0.2); c.fillStyle = INK; c.fillRect(X, Y + ts * 0.08, ts, lw(0.05)); c.fillRect(X, Y + ts * 0.19, ts, lw(0.02)); }
      if (!t2(x, y + 1)) { const b = Y + ts * (1 - sBot); c.fillStyle = PAPER_LO; c.fillRect(X, b - ts * 0.2, ts, ts * 0.2); c.fillStyle = INK; c.fillRect(X, b - ts * 0.13, ts, lw(0.05)); c.fillRect(X, b - ts * 0.21, ts, lw(0.02)); }
      if (!t2(x - 1, y)) { c.fillRect(X + ts * 0.1, Y, lw(0.05), ts); c.fillRect(X + ts * 0.2, Y, lw(0.02), ts); }
      if (!t2(x + 1, y)) { c.fillRect(X + ts * 0.86, Y, lw(0.05), ts); c.fillRect(X + ts * 0.79, Y, lw(0.02), ts); }
    }
    // rugs, no two rooms furnished alike
    plan.RUGS.forEach((q, n) => {
      const X = q[0] * ts, Y = q[1] * ts, kind = q[2], a = ts * (1.5 + (n % 3) * 0.2), b = ts * (kind === 2 ? 0.95 : 0.8 + (n % 2) * 0.15);
      const shape = (k) => { c.beginPath(); if (kind === 1) c.rect(X - a * k, Y - b * k, a * 2 * k, b * 2 * k); else if (kind === 2) c.ellipse(X, Y, b * 1.25 * k, b * k, 0, 0, TAU); else c.ellipse(X, Y, a * k, b * k, 0, 0, TAU); };
      c.fillStyle = 'rgba(140,84,52,0.24)'; shape(1); c.fill();
      c.strokeStyle = ink(0.8); c.lineWidth = lw(0.045); c.stroke();
      c.lineWidth = lw(0.02); shape(0.9); c.stroke();
      c.strokeStyle = sep(0.65); shape(0.68); c.stroke(); shape(0.3); c.stroke();
      c.save(); shape(0.9); c.clip(); c.beginPath();
      const rx = kind === 2 ? b * 1.25 : a;
      if (kind === 1) { for (let k = -6; k <= 6; k++) { c.moveTo(X + k * a / 6 - b * 0.2, Y - b * 0.88); c.lineTo(X + k * a / 6 + b * 0.2, Y - b * 0.68); c.moveTo(X + k * a / 6 - b * 0.2, Y + b * 0.68); c.lineTo(X + k * a / 6 + b * 0.2, Y + b * 0.88); } }
      else for (let k = 0; k < 32; k++) { const an = k / 32 * TAU, ca = Math.cos(an), sa = Math.sin(an); c.moveTo(X + ca * rx * 0.69, Y + sa * b * 0.69); c.lineTo(X + Math.cos(an + 0.1) * rx * 0.89, Y + Math.sin(an + 0.1) * b * 0.89); }
      c.stroke(); c.restore();
      for (let k = 0; k < (kind === 2 ? 6 : 8); k++) { const an = k / (kind === 2 ? 6 : 8) * TAU; c.beginPath(); c.ellipse(X + Math.cos(an) * rx * 0.49, Y + Math.sin(an) * b * 0.49, ts * 0.15, ts * 0.06, an, 0, TAU); c.stroke(); }
      if (kind === 1) { c.strokeStyle = ink(0.7); c.lineWidth = lw(0.025); c.beginPath(); for (let k = 0; k <= 10; k++) { const fy = Y - b + k * b / 5; c.moveTo(X - a, fy); c.lineTo(X - a - ts * 0.14, fy); c.moveTo(X + a, fy); c.lineTo(X + a + ts * 0.14, fy); } c.stroke(); }
    });
    // shadows are hatched, never smudged
    const band = (fn) => { c.beginPath(); for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (!wall(x, y)) fn(x, y); };
    c.save(); band((x, y) => { if (wall(x, y - 1)) c.rect(x * ts, y * ts, ts, ts * 0.62); if (wall(x - 1, y)) c.rect(x * ts, y * ts, ts * 0.34, ts); }); c.clip();
    hatchAll(c, W, H, ts * 0.11, 1, lw(0.026), ink(0.62), rnd); c.restore();
    c.save(); band((x, y) => { if (wall(x, y - 1)) c.rect(x * ts, y * ts, ts, ts * 0.3); if (wall(x - 1, y)) c.rect(x * ts, y * ts, ts * 0.15, ts); }); c.clip();
    hatchAll(c, W, H, ts * 0.11, -1, lw(0.026), ink(0.62), rnd); c.restore();
    // walls: a papered face where the room is in front, a cross-hatched top
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (!wall(x, y)) continue;
      const X = x * ts, Y = y * ts, open = !wall(x, y + 1);
      if (open) {
        const fy = Y + ts - L;
        c.fillStyle = '#d6bf8e'; c.fillRect(X, fy, ts + 0.5, L);
        c.fillStyle = sep(0.3); for (let k = 0; k < 4; k++) c.fillRect(X + (k + 0.25) * ts / 4, fy, ts / 8, L * 0.62);
        c.fillStyle = '#7a623f'; c.fillRect(X, fy + L * 0.66, ts + 0.5, L * 0.34);
        c.fillStyle = INK; c.fillRect(X, fy + L * 0.62, ts + 0.5, lw(0.025));
      }
      c.fillStyle = WALL; c.fillRect(X, Y - L, ts + 0.5, ts + (open ? 0 : L) + 0.5);
    }
    c.save(); c.beginPath();
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (wall(x, y)) c.rect(x * ts, y * ts - L, ts, ts + (wall(x, y + 1) ? L : 0));
    c.clip();
    hatchAll(c, W, H, ts * 0.085, 1, lw(0.03), ink(0.7), rnd);
    hatchAll(c, W, H, ts * 0.12, -1, lw(0.026), ink(0.5), rnd);
    c.restore();
    c.fillStyle = INK;
    const e = lw(0.065);
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (!wall(x, y)) continue;
      const X = x * ts, Y = y * ts, open = !wall(x, y + 1), y0 = Y - L;
      if (!wall(x, y - 1)) { c.fillRect(X, y0, ts, e); c.fillStyle = 'rgba(245,235,208,0.5)'; c.fillRect(X, y0 + e, ts, lw(0.03)); c.fillStyle = INK; }
      if (!wall(x - 1, y)) c.fillRect(X, y0, e, ts);
      if (!wall(x + 1, y)) c.fillRect(X + ts - e, y0, e, ts);
      if (open) { c.fillRect(X, Y + ts - L - e / 2, ts, e); c.fillRect(X, Y + ts - e * 0.8, ts, e * 0.8); if (!wall(x - 1, y) || wall(x - 1, y + 1)) c.fillRect(X, Y + ts - L, e, L); if (!wall(x + 1, y) || wall(x + 1, y + 1)) c.fillRect(X + ts - e, Y + ts - L, e, L); }
    }
    // furniture
    for (const p of plan.CRATES.slice().sort((a, b) => a[1] - b[1])) furniture(c, p[2], p[0] * ts, p[1] * ts, ts, rnd);
    // glass: iron frames with the floor showing through
    const glass = (x, y) => tagAt(x, y) === 4;
    for (const [x, y] of plan.GLASS) {
      const X = x * ts, Y = y * ts, open = !glass(x, y + 1), y0 = Y - L;
      c.fillStyle = 'rgba(178,214,208,0.5)'; c.fillRect(X, y0, ts, ts + (open ? 0 : L));
      if (open) { c.fillStyle = 'rgba(214,236,228,0.72)'; c.fillRect(X, Y + ts - L, ts, L); }
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = lw(0.05); c.beginPath();
      c.moveTo(X + ts * 0.2, y0 + ts * 0.62); c.lineTo(X + ts * 0.56, y0 + ts * 0.26); c.moveTo(X + ts * 0.44, y0 + ts * 0.7); c.lineTo(X + ts * 0.74, y0 + ts * 0.4); c.stroke();
      c.fillStyle = INK;
      if (!glass(x, y - 1)) c.fillRect(X, y0, ts, lw(0.07));
      if (!glass(x - 1, y)) c.fillRect(X, y0, lw(0.07), ts + (open ? L : 0));
      if (!glass(x + 1, y)) c.fillRect(X + ts - lw(0.07), y0, lw(0.07), ts + (open ? L : 0));
      if (open) { c.fillRect(X, Y + ts - L, ts, lw(0.05)); c.fillRect(X, Y + ts - lw(0.07), ts, lw(0.07)); c.fillRect(X + ts * 0.5, Y + ts - L, lw(0.04), L); }
      else c.fillRect(X, Y + ts - L, ts, lw(0.04));
    }
    // cracked walls: a black rift from one side to the other
    for (const [x, y] of plan.CRACKS) {
      const { at, across, n } = rift(c, g, x, y, ts);
      c.fillStyle = INK; c.fill(); c.strokeStyle = PAPER_HI; c.lineWidth = lw(0.05); c.stroke();
      c.strokeStyle = INK; c.lineWidth = lw(0.035); c.beginPath();
      for (const k of [2, 4, 5]) for (const side of [-1, 1]) { const [px, py] = at(k, side), o = ts * 0.2 * side; c.moveTo(px, py); if (across) c.lineTo(px + o, py + ts * 0.1); else c.lineTo(px + ts * 0.1, py + o); }
      c.stroke();
    }
    // foxing
    for (let i = 0; i < 260; i++) { c.fillStyle = sep(0.1 + rnd() * 0.2); c.beginPath(); c.arc(rnd() * W, rnd() * H, ts * (0.01 + rnd() * 0.035), 0, TAU); c.fill(); }

    // the same plate under a cold ink wash, brushed on in long uneven strokes
    const dark = document.createElement('canvas'); dark.width = W; dark.height = H;
    const d = dark.getContext('2d');
    d.drawImage(lit, 0, 0);
    d.globalCompositeOperation = 'multiply'; d.fillStyle = WASH; d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 70; i++) {
      const y = rnd() * H, h = ts * (0.5 + rnd() * 1.6), x = rnd() * W - ts * 4, w = ts * (6 + rnd() * 16), a = 0.1 + rnd() * 0.22;
      const gr = d.createLinearGradient(0, y - h, 0, y + h);
      gr.addColorStop(0, 'rgba(6,7,12,0)'); gr.addColorStop(0.35 + rnd() * 0.2, 'rgba(6,7,12,' + a + ')'); gr.addColorStop(0.9, 'rgba(6,7,12,' + a * 0.8 + ')'); gr.addColorStop(1, 'rgba(6,7,12,0)');
      d.fillStyle = gr; d.beginPath(); d.ellipse(x + w / 2, y, w / 2, h, (rnd() - 0.5) * 0.06, 0, TAU); d.fill();
    }
    for (let i = 0; i < 30; i++) {                     // pools where the brush rested
      const x = rnd() * W, y = rnd() * H, r = ts * (2 + rnd() * 4);
      const gr = d.createRadialGradient(x, y, r * 0.2, x, y, r);
      gr.addColorStop(0, 'rgba(5,5,9,' + (0.12 + rnd() * 0.2) + ')'); gr.addColorStop(0.85, 'rgba(5,5,9,0.05)'); gr.addColorStop(1, 'rgba(5,5,9,0)');
      d.fillStyle = gr; d.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // a ruled frame round the plate, on both states
    for (const cx of [c, d]) {
      cx.strokeStyle = cx === c ? 'rgba(245,235,208,0.75)' : 'rgba(201,179,134,0.5)';
      cx.lineWidth = lw(0.05); cx.strokeRect(ts * 0.16, ts * 0.16, W - ts * 0.32, H - ts * 0.32);
      cx.lineWidth = lw(0.02); cx.strokeRect(ts * 0.28, ts * 0.28, W - ts * 0.56, H - ts * 0.56);
      cx.fillStyle = cx.strokeStyle;
      for (const [fx, fy] of [[0.22, 0.22], [g.w - 0.22, 0.22], [0.22, g.h - 0.22], [g.w - 0.22, g.h - 0.22]]) { cx.beginPath(); cx.moveTo(fx * ts, fy * ts - ts * 0.16); cx.lineTo(fx * ts + ts * 0.16, fy * ts); cx.lineTo(fx * ts, fy * ts + ts * 0.16); cx.lineTo(fx * ts - ts * 0.16, fy * ts); cx.fill(); }
    }
    // hatch tiles: light falls off in engraver's steps (open paper, single hatch, cross hatch, dark)
    const tile = (k) => {
      const n = Math.max(5, Math.round(ts * 0.14)), cv = document.createElement('canvas'); cv.width = cv.height = n;
      const x = cv.getContext('2d'); x.strokeStyle = '#000'; x.lineWidth = n * k;
      x.beginPath(); for (let q = 0; q <= 2; q++) { x.moveTo(-1, q * n + 1); x.lineTo(q * n + 1, -1); }
      x.stroke(); return cv;
    };
    return { ts, lit, dark, h1: tile(0.3), h2: tile(0.5) };
  }

  // ------------------------------------------------------------------ figures
  // A Seeker: a little caped figure in a hat, coat washed in the team colour, carrying a bull's-eye lantern.
  function seeker(c, x, y, r, o, t) {
    const fx = Math.cos(o.a || 0), fy = Math.sin(o.a || 0), mv = Math.min(1, o.sp || 0), ph = t * 13 + o.seed;
    const ln = Math.max(1.2, r * 0.11);
    c.save(); c.translate(x, y); c.globalAlpha = o.alpha;
    // hatched shadow
    c.strokeStyle = 'rgba(18,13,9,0.55)'; c.lineWidth = Math.max(1, r * 0.07); c.beginPath();
    for (let k = -3; k <= 3; k++) { const hw = r * 0.26 * Math.sqrt(1 - (k / 4) * (k / 4)); c.moveTo(k * r * 0.24 - hw * 0.5, r * 0.82 + hw); c.lineTo(k * r * 0.24 + hw * 0.5, r * 0.82 - hw); }
    c.stroke();
    if (o.lying) { c.translate(0, r * 0.45); c.rotate(o.lying); c.translate(0, -r * 0.1); }
    const bob = o.lying ? 0 : mv > 0.1 ? -Math.abs(Math.sin(ph)) * r * 0.14 * mv : Math.sin(t * 2.2 + o.seed) * r * 0.03;
    c.translate(o.dizzy ? Math.sin(t * 40) * r * 0.08 : 0, bob);
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = ln;
    // boots
    if (!o.lying) { const st = Math.sin(ph) * r * 0.2 * mv; c.fillStyle = INK; c.beginPath(); c.ellipse(-r * 0.28 + fx * st, r * 0.8 - bob + fy * st * 0.5, r * 0.2, r * 0.12, 0, 0, TAU); c.ellipse(r * 0.28 - fx * st, r * 0.8 - bob - fy * st * 0.5, r * 0.2, r * 0.12, 0, 0, TAU); c.fill(); }
    const lamp = () => {
      const lx = fx * r * 0.82, ly = r * 0.22 + fy * r * 0.3;
      c.fillStyle = INK; c.fillRect(lx - r * 0.17, ly - r * 0.2, r * 0.34, r * 0.4);
      c.beginPath(); c.arc(lx, ly - r * 0.2, r * 0.14, Math.PI, 0); c.stroke();
      c.fillStyle = o.on ? AMBER_HI : '#6b5335'; c.beginPath(); c.arc(lx + fx * r * 0.05, ly + fy * r * 0.04, r * 0.11, 0, TAU); c.fill();
      if (o.on) { c.fillStyle = 'rgba(255,178,62,0.35)'; c.beginPath(); c.arc(lx + fx * r * 0.1, ly, r * 0.32, 0, TAU); c.fill(); }
    };
    if (fy < -0.2) lamp();
    // coat: a flat wash of the team colour, a shaded side, hatching over the shade
    const coat = () => { c.beginPath(); c.moveTo(-r * 0.4, -r * 0.42); c.quadraticCurveTo(-r * 0.9, r * 0.2, -r * 0.86, r * 0.7); c.quadraticCurveTo(-r * 0.45, r * 0.98, 0, r * 0.84); c.quadraticCurveTo(r * 0.45, r * 0.98, r * 0.86, r * 0.7); c.quadraticCurveTo(r * 0.9, r * 0.2, r * 0.4, -r * 0.42); c.closePath(); };
    c.fillStyle = o.col; coat(); c.fill();
    c.save(); coat(); c.clip();
    c.fillStyle = D.shade(o.col, -0.34); c.beginPath(); c.moveTo(r * 0.16, -r * 0.5); c.quadraticCurveTo(r * 0.5, r * 0.3, r * 0.2, r * 1.0); c.lineTo(r, r); c.lineTo(r, -r * 0.5); c.fill();
    c.fillStyle = 'rgba(255,250,232,0.4)'; c.fillRect(-r * 0.72, -r * 0.3, r * 0.16, r * 1.2);
    c.strokeStyle = 'rgba(18,13,9,0.7)'; c.lineWidth = Math.max(1, r * 0.055); c.beginPath();
    for (let k = 0; k < 6; k++) { c.moveTo(r * (0.24 + k * 0.12), r * 1.0); c.lineTo(r * (0.5 + k * 0.12), r * 0.0); }
    c.moveTo(-r * 0.3, r * 0.95); c.lineTo(-r * 0.36, r * 0.4); c.moveTo(r * 0.02, r * 0.95); c.lineTo(r * 0.0, r * 0.5);
    c.stroke(); c.restore();
    c.strokeStyle = INK; c.lineWidth = ln; coat(); c.stroke();
    // a short cape over the shoulders
    c.fillStyle = D.shade(o.col, 0.22); c.beginPath(); c.moveTo(-r * 0.4, -r * 0.44); c.quadraticCurveTo(-r * 0.78, -r * 0.1, -r * 0.66, r * 0.14); c.quadraticCurveTo(0, r * 0.4, r * 0.66, r * 0.14); c.quadraticCurveTo(r * 0.78, -r * 0.1, r * 0.4, -r * 0.44); c.closePath(); c.fill(); c.stroke();
    if (fy > -0.4) { c.fillStyle = INK; for (let k = 0; k < 2; k++) { c.beginPath(); c.arc(fx * r * 0.3, r * (0.42 + k * 0.22), r * 0.055, 0, TAU); c.fill(); } }
    if (o.bot) {                                      // clockwork stand-ins wear a winding key
      const kx = fx > 0.2 ? -1 : 1;
      c.beginPath(); c.moveTo(kx * r * 0.7, r * 0.0); c.lineTo(kx * r * 1.0, r * 0.0); c.stroke();
      c.fillStyle = AMBER; c.beginPath(); c.ellipse(kx * r * 1.12, r * 0.0, r * 0.12, r * 0.2, 0, 0, TAU); c.fill(); c.stroke();
    }
    // head
    const hr = r * 0.52, hx = fx * r * 0.14, hy = -r * 0.72 + fy * r * 0.06;
    c.fillStyle = PAPER_HI; c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.fill(); c.stroke();
    if (fy > -0.75) {
      const ex = hx + fx * hr * 0.42, ey = hy + hr * 0.12 + fy * hr * 0.2;
      c.fillStyle = INK;
      if (o.lying) { c.lineWidth = Math.max(1, r * 0.07); c.beginPath(); for (const sx of [-1, 1]) { const px = ex + sx * hr * 0.34; c.moveTo(px - hr * 0.14, ey - hr * 0.14); c.lineTo(px + hr * 0.14, ey + hr * 0.14); c.moveTo(px + hr * 0.14, ey - hr * 0.14); c.lineTo(px - hr * 0.14, ey + hr * 0.14); } c.stroke(); c.lineWidth = ln; }
      else { c.fillRect(ex - hr * 0.4, ey - hr * 0.13, hr * 0.15, hr * 0.3); c.fillRect(ex + hr * 0.25, ey - hr * 0.13, hr * 0.15, hr * 0.3); c.lineWidth = Math.max(1, r * 0.05); c.beginPath(); for (let k = 0; k < 3; k++) { c.moveTo(hx + hr * (0.5 + k * 0.16), hy + hr * (0.8 - k * 0.16)); c.lineTo(hx + hr * (0.72 + k * 0.1), hy + hr * (0.25 - k * 0.2)); } c.stroke(); c.lineWidth = ln; }
    }
    // hat: black felt with a band in the team colour
    const hat = o.hat, ty = hy - hr * 0.55;
    c.fillStyle = INK;
    if (hat === 0) {                                   // top hat
      c.beginPath(); c.ellipse(hx, ty, hr * 1.25, hr * 0.36, 0, 0, TAU); c.fill();
      c.fillRect(hx - hr * 0.72, ty - hr * 1.15, hr * 1.44, hr * 1.15);
      c.beginPath(); c.ellipse(hx, ty - hr * 1.15, hr * 0.72, hr * 0.2, 0, 0, TAU); c.fill();
      c.fillStyle = o.col; c.fillRect(hx - hr * 0.72, ty - hr * 0.42, hr * 1.44, hr * 0.3);
    } else if (hat === 1) {                            // a wide bonnet with a plume
      c.beginPath(); c.ellipse(hx, ty + hr * 0.05, hr * 1.5, hr * 0.5, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(hx, ty - hr * 0.2, hr * 0.8, hr * 0.55, 0, Math.PI, 0); c.fill();
      c.fillStyle = o.col; c.fillRect(hx - hr * 0.8, ty - hr * 0.3, hr * 1.6, hr * 0.26);
      c.strokeStyle = o.col; c.lineWidth = hr * 0.3; c.beginPath(); c.moveTo(hx + hr * 0.4, ty - hr * 0.5); c.quadraticCurveTo(hx + hr * 1.3, ty - hr * 1.5, hx + hr * 1.7, ty - hr * 0.5); c.stroke();
      c.strokeStyle = INK; c.lineWidth = ln;
    } else if (hat === 2) {                            // bowler
      c.beginPath(); c.ellipse(hx, ty + hr * 0.05, hr * 1.2, hr * 0.3, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(hx, ty, hr * 0.85, hr * 0.95, 0, Math.PI, 0); c.fill();
      c.fillStyle = o.col; c.fillRect(hx - hr * 0.84, ty - hr * 0.32, hr * 1.68, hr * 0.28);
    } else {                                           // a peaked travelling cap
      c.beginPath(); c.ellipse(hx, ty + hr * 0.02, hr * 1.02, hr * 0.62, 0, Math.PI, 0); c.fill();
      c.beginPath(); c.ellipse(hx + fx * hr * 0.75, ty + hr * 0.08, hr * 0.62, hr * 0.24, 0, 0, TAU); c.fill();
      c.fillStyle = o.col; c.fillRect(hx - hr * 0.98, ty - hr * 0.2, hr * 1.96, hr * 0.24);
      c.beginPath(); c.arc(hx, ty - hr * 0.62, hr * 0.14, 0, TAU); c.fill();
    }
    if (fy >= -0.2) lamp();
    c.restore();
  }

  // The Phantom: a tall pale shroud laid in as a wash that blooms past its own outline, a black hood with two
  // pin eyes, tatters running off the hem like wet ink.
  function phantom(c, x, y, r, o, t) {
    const fx = Math.cos(o.a || 0), fy = Math.sin(o.a || 0);
    c.save();
    c.translate(x + (o.shake ? Math.sin(t * 71) * r * 0.07 : 0), y - r * 0.1 + Math.sin(t * 2.6) * r * 0.1);
    c.globalAlpha = o.alpha;
    const gr = c.createRadialGradient(0, -r * 0.3, r * 0.3, 0, -r * 0.3, r * 2.2);
    gr.addColorStop(0, o.lit ? 'rgba(255,214,140,0.45)' : 'rgba(205,226,220,0.34)'); gr.addColorStop(1, 'rgba(205,226,220,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(0, -r * 0.3, r * 2.2, 0, TAU); c.fill();
    const sway = Math.sin(t * 2.1) * r * 0.12, pale = o.lit ? '#fff0cf' : GHOST;
    const TOP = -r * 1.7, HEM = r * 0.2, HW = r * 0.86;
    const body = () => {
      c.beginPath(); c.moveTo(0, TOP);
      c.bezierCurveTo(r * 0.62, TOP, r * 0.8, -r * 0.9, HW, HEM);
      for (let i = 0; i < 5; i++) {
        const x1 = HW - (i + 0.5) * HW * 0.4, x2 = HW - (i + 1) * HW * 0.4;
        const dl = r * (0.35 + 0.6 * D.hash(i, 3) + 0.14 * Math.sin(t * 3 + i * 1.7));
        c.quadraticCurveTo(x1 + r * 0.1 + sway * 0.3, HEM + dl * 0.3, x1 + sway, HEM + dl);
        c.quadraticCurveTo(x1 - r * 0.1 + sway * 0.3, HEM + dl * 0.3, x2, HEM + r * 0.02);
      }
      c.bezierCurveTo(-r * 0.8, -r * 0.9, -r * 0.62, TOP, 0, TOP);
      c.closePath();
    };
    c.lineCap = 'round'; c.lineJoin = 'round';
    // the wash blooms past the line
    c.fillStyle = o.lit ? 'rgba(255,226,160,0.3)' : 'rgba(223,233,227,0.3)';
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.4, br = r * (0.26 + 0.2 * D.hash(i, 9)); c.beginPath(); c.arc(Math.cos(a) * r * 0.62, -r * 0.6 + Math.sin(a) * r * 0.95, br, 0, TAU); c.fill(); }
    if (o.arms) {                                     // reaching arms
      const px = -fy, py = fx;
      for (const sd of [-1, 1]) {
        const sx = sd * r * 0.5, sy = -r * 0.7, ex = fx * r * 1.3 + px * sd * r * 0.4, ey = -r * 0.3 + fy * r * 1.0 + py * sd * r * 0.4;
        c.strokeStyle = INK; c.lineWidth = r * 0.3; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx * 1.9, sy - r * 0.5, ex, ey); c.stroke();
        c.strokeStyle = pale; c.lineWidth = r * 0.19; c.stroke();
        c.lineWidth = r * 0.07; c.beginPath(); for (let k = -1; k <= 1; k++) { c.moveTo(ex, ey); c.lineTo(ex + fx * r * 0.34 + px * k * r * 0.18, ey + fy * r * 0.34 + py * k * r * 0.18); } c.stroke();
      }
    }
    c.fillStyle = pale; body(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-r * 0.22, -r * 0.45, r * 0.26, r * 0.75, 0.08, 0, TAU); c.fill();
    c.strokeStyle = o.lit ? '#8a3d10' : INK; c.lineWidth = Math.max(1.2, r * 0.065); c.setLineDash([r * 0.7, r * 0.1, r * 0.25, r * 0.14]); c.stroke(); c.setLineDash([]);
    // folds, long and nearly straight, closer together on the shade side
    c.strokeStyle = 'rgba(18,13,9,0.5)'; c.lineWidth = Math.max(1, r * 0.045); c.beginPath();
    for (const k of [-0.42, -0.1, 0.16, 0.34, 0.48]) { c.moveTo(k * r * 0.7, -r * 0.75); c.quadraticCurveTo(k * r * 1.1 + sway * 0.4, -r * 0.2, k * r * 1.25 + sway, HEM + r * 0.12); }
    c.stroke();
    if (o.lit) {                                      // the light eats holes in it
      c.fillStyle = '#8a3d10';
      for (let i = 0; i < 4; i++) { const a = i * 1.7 + Math.floor(t * 6) * 0.9; c.beginPath(); c.ellipse(Math.cos(a) * r * 0.45, -r * 0.5 + Math.sin(a) * r * 0.7, r * 0.11, r * 0.16, a, 0, TAU); c.fill(); }
    }
    // the hood
    const hx = fx * r * 0.14, hy = -r * 1.12 + fy * r * 0.08;
    c.fillStyle = INK; c.beginPath(); c.ellipse(hx, hy, r * 0.44, r * 0.48, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(18,13,9,0.6)'; c.lineWidth = Math.max(1, r * 0.05); c.beginPath();      // ink running from the hood
    for (const sx of [-0.2, 0.06, 0.24]) { const dl = r * (0.35 + 0.3 * Math.sin(t * 1.7 + sx * 19)); c.moveTo(hx + sx * r, hy + r * 0.38); c.lineTo(hx + sx * r, hy + r * 0.5 + dl); }
    c.stroke();
    const ey = hy - r * 0.04 + fy * r * 0.1, ex = hx + fx * r * 0.1;
    c.fillStyle = o.arms ? BLOOD_HI : o.lit ? AMBER : PAPER_HI;
    const eh = o.lit || o.hurt ? 0.05 : 0.11;
    c.beginPath(); c.ellipse(ex - r * 0.17, ey, r * 0.1, r * eh, 0.3, 0, TAU); c.ellipse(ex + r * 0.17, ey, r * 0.1, r * eh, -0.3, 0, TAU); c.fill();
    if (o.arms || o.hurt) { c.strokeStyle = o.arms ? BLOOD_HI : PAPER_HI; c.lineWidth = Math.max(1, r * 0.045); c.beginPath(); c.ellipse(ex, ey + r * 0.22, r * 0.07, r * 0.1, 0, 0, TAU); c.stroke(); }
    c.restore();
  }

  // ------------------------------------------------------------------ blots, embers and captions
  function Parts() { this.p = []; }
  Parts.prototype.add = function (o) { if (this.p.length < 400) this.p.push(Object.assign({ vx: 0, vy: 0, life: 0.6, age: 0, size: 0.15, col: PAPER, type: 'blot', drag: 2, rot: Math.random() * 6 }, o)); };
  Parts.prototype.burst = function (x, y, n, o) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = (o.v || 4) * (0.35 + Math.random() * 0.65);
      this.add(Object.assign({}, o, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: (o.life || 0.6) * (0.6 + Math.random() * 0.6), size: (o.size || 0.15) * (0.6 + Math.random() * 0.7), col: Array.isArray(o.col) ? o.col[i % o.col.length] : o.col }));
    }
  };
  Parts.prototype.ring = function (x, y, col, size, life) { this.add({ x, y, type: 'ring', col, size: size || 1.5, life: life || 0.45 }); };
  Parts.prototype.say = function (x, y, str, col, size) { this.add({ x, y, type: 'text', str, col, size: size || 0.7, life: 1.2, vy: -1.2, drag: 1.5 }); };
  Parts.prototype.step = function (dt) {
    const P = this.p;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.age += dt;
      if (p.age >= p.life) { P.splice(i, 1); continue; }
      const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt;
    }
  };
  Parts.prototype.draw = function (c, ts) {
    for (const p of this.p) {
      const f = p.age / p.life, x = p.x * ts, y = p.y * ts, s = p.size * ts;
      c.globalAlpha = Math.min(1, (1 - f) * 2);
      if (p.type === 'ring') {                         // a rough double ring, as if struck with a pen
        const rr = s * (0.2 + f * 0.8);
        c.strokeStyle = p.col; c.lineWidth = ts * 0.1 * (1 - f) + 1; c.setLineDash([rr * 0.9, rr * 0.12, rr * 0.3, rr * 0.1]);
        c.beginPath(); c.arc(x, y, rr, p.rot, p.rot + TAU); c.stroke();
        c.lineWidth = 1; c.beginPath(); c.arc(x, y, rr * 1.12, -p.rot, -p.rot + TAU); c.stroke(); c.setLineDash([]);
      } else if (p.type === 'text') {
        c.globalAlpha = Math.min(1, (1 - f) * 3);
        T(c, p.str, x, y, s * Math.min(1, 0.5 + p.age * 6), p.col, { it: true, w: 900, stroke: INK });
      } else if (p.type === 'star') {                  // a four-point glint
        const a = s * (1 - f * 0.5);
        c.fillStyle = p.col; c.beginPath(); c.moveTo(x, y - a); c.quadraticCurveTo(x, y, x + a, y); c.quadraticCurveTo(x, y, x, y + a); c.quadraticCurveTo(x, y, x - a, y); c.quadraticCurveTo(x, y, x, y - a); c.fill();
      } else if (p.type === 'ember') {
        const a = s * (1 - f * 0.6);
        c.fillStyle = p.col; c.beginPath(); c.moveTo(x, y - a * 1.4); c.lineTo(x + a * 0.7, y); c.lineTo(x, y + a); c.lineTo(x - a * 0.7, y); c.fill();
      } else {                                         // spatter: a drop drawn out along its flight, one satellite
        const a = s * (1 - f * 0.5), v = Math.hypot(p.vx, p.vy), an = Math.atan2(p.vy, p.vx);
        c.fillStyle = p.col; c.beginPath(); c.ellipse(x, y, a * (1 + Math.min(1.6, v * 0.25)), a * 0.8, an, 0, TAU);
        c.moveTo(x + Math.cos(p.rot) * a * 2, y + Math.sin(p.rot) * a * 2); c.arc(x + Math.cos(p.rot) * a * 2, y + Math.sin(p.rot) * a * 2, a * 0.3, 0, TAU);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  };

  function create(cast) {
    const plan = G.layout(cast?.map), g = plan.MAP;
    let maps = null, lc = null, lctx = null, pats = null;
    const parts = new Parts();
    let shake = 0, flash = 0, lastBeat = 0;
    const fans = [];

    function conePath(c, h, fan, ts) {
      c.beginPath(); c.moveTo(h.x * ts, h.y * ts);
      for (let i = 0; i < fan.length; i += 2) c.lineTo(fan[i] * ts, fan[i + 1] * ts);
      c.closePath();
    }
    // The lit plate, cut to wherever there is light. Drawn over the washed plate. The edge of every light is
    // hatched in two steps instead of blurred.
    function light(s, ts, w, h, solo) {
      if (!lc || lc.width !== w || lc.height !== h) { lc = document.createElement('canvas'); lc.width = w; lc.height = h; lctx = lc.getContext('2d'); pats = null; }
      const c = lctx;
      if (!pats || pats.ts !== maps.ts) pats = { ts: maps.ts, h1: c.createPattern(maps.h1, 'repeat'), h2: c.createPattern(maps.h2, 'repeat') };
      c.globalCompositeOperation = 'source-over';
      c.clearRect(0, 0, w, h);
      const disc = (x, y, r) => { c.beginPath(); c.arc(x * ts, y * ts, r * ts, 0, TAU); c.fill(); };
      const beam = (o, i, k) => { c.save(); c.beginPath(); c.arc(o.x * ts, o.y * ts, K.RANGE * k * ts, 0, TAU); c.clip(); conePath(c, o, fans[i], ts); c.fill(); c.restore(); };
      const punch = (p) => { c.globalCompositeOperation = 'destination-out'; c.fillStyle = p; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; };
      c.fillStyle = '#000';
      s.H.forEach((o, i) => { disc(o.x, o.y, o.dn ? 1.45 : 2.05); if (o.on) beam(o, i, 1); });
      for (const b of s.B) disc(b.x, b.y, 1.0);
      if (solo) for (const p of [s.P, s.P2]) if (p) disc(p.x, p.y, 2.5);
      punch(pats.h2);
      s.H.forEach((o, i) => { disc(o.x, o.y, o.dn ? 1.0 : 1.6); if (o.on) beam(o, i, 0.88); });
      for (const b of s.B) disc(b.x, b.y, 0.62);
      punch(pats.h1);
      s.H.forEach((o, i) => { if (!o.dn) disc(o.x, o.y, 1.15); if (o.on) beam(o, i, 0.74); });
      const base = Math.min(1, (solo ? 0.2 : 0) + flash * 0.85);
      if (base > 0) { c.globalCompositeOperation = 'destination-over'; c.fillStyle = 'rgba(0,0,0,' + base + ')'; c.fillRect(0, 0, w, h); }
      c.globalCompositeOperation = 'source-in';
      c.drawImage(maps.lit, 0, 0, w, h);
      c.globalCompositeOperation = 'source-atop';       // candle amber, strongest at the lantern
      s.H.forEach((o, i) => {
        if (!o.on) return;
        const gr = c.createRadialGradient(o.x * ts, o.y * ts, 0, o.x * ts, o.y * ts, K.RANGE * ts);
        gr.addColorStop(0, 'rgba(255,196,84,0.55)'); gr.addColorStop(0.5, 'rgba(255,180,72,0.32)'); gr.addColorStop(1, 'rgba(250,160,64,0.2)');
        c.fillStyle = gr; conePath(c, o, fans[i], ts); c.fill();
      });
      if (flash > 0.01) { c.fillStyle = 'rgba(190,205,235,' + flash * 0.4 + ')'; c.fillRect(0, 0, w, h); }
      return lc;
    }

    function draw(c, W, H, s, me, t, dt) {
      parts.step(dt);
      shake = Math.max(0, shake - dt * 2.5); flash = Math.max(0, flash - dt * 1.6);
      const solo = me.role === 'solo' || me.spy;
      // "it is close": a Seeker's own phone buzzes and thumps; the TV rings every Seeker (iPhones cannot vibrate)
      const feel = (o) => (!solo && !o.dn && (me.screen || o.id === me.pid) ? o.rum : 0);
      const f = D.fit(W, H, g.w, g.h), ts = f.ts;
      const bts = Math.max(12, Math.min(72, Math.round(ts)));
      if (!maps || maps.ts !== bts) maps = bake(bts, plan);
      const mw = Math.max(8, Math.round(g.w * ts)), mh = Math.max(8, Math.round(g.h * ts));
      s.H.forEach((o, i) => { if (o.on) fans[i] = RP.fan(plan.LIGHT, o.x, o.y, o.a - K.HALF, o.a + K.HALF, K.RANGE, 22, fans[i] || []); });
      c.fillStyle = NIGHT; c.fillRect(0, 0, W, H);
      c.save();
      c.translate(f.ox + (Math.random() - 0.5) * shake * ts, f.oy + (Math.random() - 0.5) * shake * ts);
      c.drawImage(maps.dark, 0, 0, g.w * ts, g.h * ts);
      c.drawImage(light(s, ts, mw, mh, solo), 0, 0, g.w * ts, g.h * ts);
      // the ways only a Phantom can go, marked for both sides
      c.lineJoin = 'round'; c.fillStyle = NIGHT; c.lineWidth = Math.max(1.5, ts * 0.055); c.strokeStyle = 'rgba(223,233,227,' + (0.6 + 0.2 * Math.sin(t * 2)) + ')';
      for (const [x, y] of plan.CRACKS) { rift(c, g, x, y, ts); c.fill(); c.stroke(); }
      // engraved rays in the beams
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,214,140,0.16)'; c.lineWidth = Math.max(1, ts * 0.025); c.beginPath();
      s.H.forEach((o, i) => {
        if (!o.on) return;
        const fan = fans[i];
        for (let k = 2; k < fan.length - 2; k += 4) { const dx = fan[k] - o.x, dy = fan[k + 1] - o.y, d = Math.hypot(dx, dy) || 1; c.moveTo((o.x + dx / d * 0.7) * ts, (o.y + dy / d * 0.7) * ts); c.lineTo((o.x + dx * 0.96) * ts, (o.y + dy * 0.96) * ts); }
      });
      c.stroke(); c.restore();
      if (solo) { c.strokeStyle = 'rgba(255,190,84,0.85)'; c.lineWidth = Math.max(1.5, ts * 0.04); c.lineJoin = 'round'; s.H.forEach((o, i) => { if (o.on) { conePath(c, o, fans[i], ts); c.stroke(); } }); }
      // batteries: a little Leyden jar, brass and glass, with a live spark
      for (const b of s.B) {
        const x = b.x * ts, y = b.y * ts + Math.sin(t * 3 + b.id) * ts * 0.05, u = ts;
        const jar = () => { c.beginPath(); c.moveTo(x - u * 0.1, y - u * 0.22); c.lineTo(x + u * 0.1, y - u * 0.22); c.quadraticCurveTo(x + u * 0.26, y - u * 0.16, x + u * 0.24, y + u * 0.0); c.lineTo(x + u * 0.2, y + u * 0.34); c.lineTo(x - u * 0.2, y + u * 0.34); c.lineTo(x - u * 0.24, y + u * 0.0); c.quadraticCurveTo(x - u * 0.26, y - u * 0.16, x - u * 0.1, y - u * 0.22); c.closePath(); };
        c.lineJoin = 'round'; c.strokeStyle = PAPER_HI; c.lineWidth = Math.max(3, u * 0.13); jar(); c.stroke();
        c.fillStyle = GHOST; c.fill();
        c.save(); jar(); c.clip(); c.fillStyle = AMBER; c.fillRect(x - u * 0.3, y + u * 0.04, u * 0.6, u * 0.34); c.fillStyle = 'rgba(18,13,9,0.55)'; for (let k = 0; k < 4; k++) c.fillRect(x + u * (0.02 + k * 0.06), y + u * 0.04, Math.max(1, u * 0.02), u * 0.3); c.restore();
        c.strokeStyle = INK; c.lineWidth = Math.max(1.2, u * 0.05); jar(); c.stroke();
        c.beginPath(); c.moveTo(x - u * 0.23, y + u * 0.04); c.lineTo(x + u * 0.23, y + u * 0.04); c.stroke();
        c.fillStyle = '#5e4930'; c.fillRect(x - u * 0.1, y - u * 0.29, u * 0.2, u * 0.08); c.strokeRect(x - u * 0.1, y - u * 0.29, u * 0.2, u * 0.08);
        c.beginPath(); c.moveTo(x, y - u * 0.29); c.lineTo(x, y - u * 0.4); c.stroke();
        c.fillStyle = AMBER_HI; c.beginPath(); c.arc(x, y - u * 0.46, u * 0.085, 0, TAU); c.fill(); c.stroke();
        const sp = Math.floor(t * 9 + b.id * 3);
        c.strokeStyle = AMBER_HI; c.lineWidth = Math.max(1, u * 0.035); c.beginPath();
        for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (k - 1) * 0.9 + (D.hash(sp, k) - 0.5) * 0.5, r0 = u * 0.14, r1 = u * (0.22 + D.hash(sp + 5, k) * 0.12); c.moveTo(x + Math.cos(a) * r0, y - u * 0.46 + Math.sin(a) * r0); c.lineTo(x + Math.cos(a + 0.25) * (r0 + r1) / 2, y - u * 0.46 + Math.sin(a + 0.25) * (r0 + r1) / 2); c.lineTo(x + Math.cos(a) * r1, y - u * 0.46 + Math.sin(a) * r1); }
        c.stroke();
      }
      // seekers
      const hs = s.H.slice().sort((a, b) => a.y - b.y);
      for (const o of hs) {
        const w = me.who(o.id);
        const fr = feel(o), jx = Math.sin(t * 61 + w.slot) * fr * ts * 0.07, jy = Math.cos(t * 53) * fr * ts * 0.05;
        seeker(c, o.x * ts + jx, o.y * ts + jy, ts * 0.46, { col: w.col, hat: w.slot % 4, a: o.a, sp: o.sp / 4, bot: w.bot, seed: w.slot, on: !!o.on, lying: o.dn ? (w.slot % 2 ? -1.4 : 1.4) : 0, dizzy: !!o.held, alpha: o.imm && Math.sin(t * 30) > 0 ? 0.5 : 1 }, t);
      }
      // the Phantom
      const P = s.P;
      for (const P of [s.P2, s.P]) if (P) {
        const a = solo ? (P.vis || P.lit ? 1 : 0.86) : 0.97;
        phantom(c, P.x * ts, P.y * ts, ts * 0.6, { a: P.a, lit: !!P.lit, hurt: !!P.lit || !!P.st, arms: !!P.gr, shake: !!P.lit || !!P.st, alpha: a }, t);
        if (solo && s.duo) T(c, P === s.P ? 'YOU' : 'ALLY', P.x * ts, (P.y - 1.12) * ts, ts * 0.44, P === s.P ? AMBER_HI : GHOST, { stroke: INK });
        if (P.gr) { c.strokeStyle = INK; c.lineWidth = ts * 0.17; c.lineCap = 'butt'; c.beginPath(); c.arc(P.x * ts, P.y * ts - ts * 0.2, ts * 0.98, 0, TAU); c.stroke(); c.strokeStyle = BLOOD_HI; c.lineWidth = ts * 0.11; c.beginPath(); c.arc(P.x * ts, P.y * ts - ts * 0.2, ts * 0.98, -Math.PI / 2, -Math.PI / 2 + TAU * P.gt); c.stroke(); }
        if (solo && !P.vis && !P.st) { c.setLineDash([ts * 0.12, ts * 0.12]); c.strokeStyle = 'rgba(223,233,227,0.55)'; c.lineWidth = Math.max(1.5, ts * 0.04); c.beginPath(); c.arc(P.x * ts, P.y * ts, K.GRAB_R * ts, 0, TAU); c.stroke(); c.setLineDash([]); }
        if (P.da && Math.random() < 0.7) parts.add({ x: P.x + (Math.random() - 0.5) * 0.5, y: P.y + (Math.random() - 0.5) * 0.5, col: Math.random() < 0.5 ? GHOST : 'rgba(223,233,227,0.5)', size: 0.14, life: 0.4 });
        if (P.lit && Math.random() < 0.8) parts.add({ x: P.x + (Math.random() - 0.5) * 0.6, y: P.y - Math.random() * 0.6, col: Math.random() < 0.5 ? AMBER : AMBER_HI, type: 'ember', size: 0.12, life: 0.55, vy: -2.2, vx: (Math.random() - 0.5) * 2 });
        if (!P.lit && Math.random() < 0.12) parts.add({ x: P.x + (Math.random() - 0.5) * 0.7, y: P.y + 0.3, col: INK, size: 0.07, life: 0.9, vy: 0.8, drag: 0.5 });
      }
      // markers for seekers
      for (const o of hs) {
        const w = me.who(o.id), x = o.x * ts, y = o.y * ts;
        if (o.dn) {
          c.strokeStyle = PAPER_HI; c.lineWidth = Math.max(1.2, ts * 0.04); c.beginPath();
          for (let i = 0; i < 3; i++) { const sx = x + Math.cos(t * 4 + i * 2.1) * ts * 0.45, sy = y - ts * 0.6 + Math.sin(t * 4 + i * 2.1) * ts * 0.12, a = ts * 0.1; for (let k = 0; k < 3; k++) { const an = k * Math.PI / 3 + t * 2; c.moveTo(sx - Math.cos(an) * a, sy - Math.sin(an) * a); c.lineTo(sx + Math.cos(an) * a, sy + Math.sin(an) * a); } }
          c.stroke();
          if (o.rv > 0) { c.strokeStyle = INK; c.lineWidth = ts * 0.16; c.lineCap = 'butt'; c.beginPath(); c.arc(x, y, ts * 0.74, 0, TAU); c.stroke(); c.strokeStyle = AMBER_HI; c.lineWidth = ts * 0.1; c.beginPath(); c.arc(x, y, ts * 0.74, -Math.PI / 2, -Math.PI / 2 + TAU * o.rv); c.stroke(); }
          T(c, 'HELP!', x, y - ts * 1.1, ts * 0.4, BLOOD_HI, { it: true, w: 900, stroke: PAPER_HI, sw: Math.max(2.5, ts * 0.09) });
          continue;
        }
        const fr = feel(o);
        if (fr > 0.02) {                               // red warning rings: blood-red pen strokes, tightening as it nears
          c.lineCap = 'butt';
          for (let i = 0; i < 2; i++) {
            const rr = ts * (0.82 + i * 0.36 + Math.sin(t * (10 + fr * 22) + i) * 0.08 * (1 + fr * 2)), rot = t * (i ? -0.9 : 0.7) + w.slot, lwd = ts * (0.07 + fr * 0.1);
            c.setLineDash([rr * 2.2, rr * 0.22, rr * 0.7, rr * 0.22]);
            c.strokeStyle = 'rgba(18,13,9,' + (0.5 + fr * 0.4) + ')'; c.lineWidth = lwd + Math.max(2, ts * 0.06); c.beginPath(); c.arc(x, y - ts * 0.1, rr, rot, rot + TAU); c.stroke();
            c.strokeStyle = 'rgba(236,48,42,' + (0.6 + fr * 0.4) + ')'; c.lineWidth = lwd; c.beginPath(); c.arc(x, y - ts * 0.1, rr, rot, rot + TAU); c.stroke();
          }
          c.setLineDash([]);
        }
        card(c, x, y - ts * 1.62, w.name, w.col, Math.max(10, ts * (me.screen ? .38 : .28)));
        gauge(c, x - ts * 0.5, y + ts * 0.74, ts, Math.max(4, ts * 0.17), o.b / 100, o.b < 25 ? BLOOD_HI : AMBER, PAPER_HI);
        if (fr > 0) me.rumble(o.id, fr);
      }
      parts.draw(c, ts);
      c.restore();
      if (flash > 0) { c.fillStyle = 'rgba(214,224,245,' + flash * 0.3 + ')'; c.fillRect(0, 0, W, H); }

      // ---- HUD: bookplates and calling cards along the top and bottom walls
      // Enlarge the bookplates into the side margins without cropping the floor.
      const zoom = me.screen ? Math.min(1.32, W / (26 * ts)) : 1;
      c.save();
      c.translate(W / 2, f.oy);
      c.scale(zoom, zoom);
      c.translate(-W / 2, -f.oy);
      const hy = f.oy + ts * 0.5, u = ts * 0.62;
      const hot = s.time <= 10, k = hot ? 1 + 0.1 * Math.abs(Math.sin(t * 6.3)) : 1;
      const tw = u * 3.4 * k, th = u * 1.3 * k;
      plate(c, W / 2 - tw / 2, hy - th / 2, tw, th, hot ? BLOOD : PAPER, INK);
      T(c, D.clock(s.time), W / 2, hy + th * 0.04, th * 0.74, hot ? PAPER_HI : INK, { w: 700 });
      c.fillStyle = hot ? PAPER_HI : SEPIA;
      for (const sx of [-1, 1]) { const dx = W / 2 + sx * tw * 0.37, d = th * 0.09; c.beginPath(); c.moveTo(dx, hy - d); c.lineTo(dx + d, hy); c.lineTo(dx, hy + d); c.lineTo(dx - d, hy); c.fill(); }
      const bw = ts * 7.5, bx = W / 2 - ts * 2.2 - bw, php = ts * 0.76;
      plate(c, bx - ts * 2.75, hy - php / 2, bw + ts * 3.0, php, PAPER, INK);
      T(c, s.duo ? 'SHARED' : 'PHANTOM', bx - ts * 0.25, hy + ts * 0.02, ts * 0.4, INK, { align: 'right' });
      gauge(c, bx, hy - ts * 0.19, bw, ts * 0.38, s.hp / K.HP, s.hp < 30 ? BLOOD_HI : GHOST, SEPIA, 20);
      const hint = plan.hint ? plan.hint[solo ? 'solo' : 'team'] : solo ? 'Survive the light. Grab them all.' : me.screen ? 'Red rings: it is close. Shout!' : 'Buzzing or red glow: it is close!';
      c.font = 'italic 600 ' + Math.max(6, Math.round(ts * 0.38)) + 'px ' + SERIF;
      plate(c, W / 2 + ts * 2.2, hy - php / 2, c.measureText(hint).width + ts * 0.9, php, PAPER, INK);
      T(c, hint, W / 2 + ts * 2.65, hy + ts * 0.02, ts * 0.38, INK, { align: 'left', it: true, w: 600 });
      c.restore();
      const n = s.H.length, cw = Math.min(ts * 6.5, (g.w * ts - ts) / n), y0 = f.oy + (g.h - 0.82) * ts;
      s.H.forEach((o, i) => {
        const w = me.who(o.id), x = W / 2 + (i - (n - 1) / 2) * cw - cw / 2 + ts * 0.15;
        const j = Math.sin(t * 60 + i) * feel(o) * ts * 0.06, ph = ts * 0.64, pw = cw - ts * 0.3;
        plate(c, x + j, y0, pw, ph, o.dn ? '#d99c8c' : PAPER, INK);
        c.fillStyle = w.col; c.strokeStyle = INK; c.lineWidth = Math.max(1, ts * 0.035);       // a wax seal in the team colour
        c.beginPath(); c.arc(x + j + ph * 0.52, y0 + ph / 2, ph * 0.27, 0, TAU); c.fill(); c.stroke();
        c.save(); c.beginPath(); c.rect(x + j, y0, o.dn ? pw : cw * 0.45, ph); c.clip();
        T(c, w.name, x + ph * 0.95 + j, y0 + ph * 0.54, ts * 0.36, INK, { align: 'left' });
        c.restore();
        if (o.dn) T(c, 'FAINTED', x + pw - ts * 0.35 + j, y0 + ph * 0.54, ts * 0.3, BLOOD, { align: 'right', it: true, w: 900 });
        else gauge(c, x + cw * 0.46 + j, y0 + ts * 0.19, cw * 0.42, ts * 0.26, o.b / 100, o.b < 25 ? BLOOD_HI : AMBER, SEPIA, 10);
      });
      if (solo && P) {
        const dy = f.oy + (g.h - 1.58) * ts;
        plate(c, W / 2 - ts * 3.55, dy - ts * 0.3, ts * 5.8, ts * 0.6, PAPER, INK);
        T(c, 'DASH', W / 2 - ts * 2.2, dy + ts * 0.02, ts * 0.32, INK, { align: 'right' });
        gauge(c, W / 2 - ts * 2, dy - ts * 0.14, ts * 4, ts * 0.28, P.stam, GHOST, SEPIA, 8);
        if (P.lit) T(c, 'IT BURNS! GET OUT OF THE LIGHT!', W / 2, f.oy + ts * 1.9, ts * 0.62, AMBER, { it: true, w: 900, stroke: INK });
        else if (P.st) T(c, 'NO GRABS · ' + P.st.toFixed(1) + 's', W / 2, f.oy + ts * 1.9, ts * 0.62, AMBER_HI, { it: true, w: 900, stroke: INK });
      }
      // heartbeat when the Phantom is close to me (phone seekers)
      const mine = s.H.find((o) => o.id === me.pid), near = mine ? feel(mine) : 0;
      if (near > 0.03) {                           // also shown on the phone itself, for phones that cannot vibrate
        const beat = 0.5 + 0.5 * Math.sin(t * (5 + near * 20));
        const gr = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.62);
        gr.addColorStop(0, 'rgba(200,24,34,0)'); gr.addColorStop(1, 'rgba(200,24,34,' + (near * (0.35 + 0.4 * beat)) + ')');
        c.fillStyle = gr; c.fillRect(0, 0, W, H);
        // and hatched in from the edges in blood-red pen strokes
        const m = Math.min(W, H), gap = Math.max(5, m * 0.016), band = me.screen ? 0 : m * (0.015 + near * 0.05) * (0.7 + 0.3 * beat);
        c.save(); c.beginPath(); c.rect(0, 0, W, H); c.rect(band, band, W - band * 2, H - band * 2); c.clip('evenodd');
        c.strokeStyle = 'rgba(214,34,38,' + Math.min(0.9, 0.3 + near * 0.55) + ')'; c.lineWidth = gap * 0.36; c.beginPath();
        if (band > 0) for (let i = -H; i < W; i += gap) { c.moveTo(i, H); c.lineTo(i + H, 0); }
        c.stroke(); c.restore();
        if (near > 0.15 && t - lastBeat > 1.1 - near * 0.8) { lastBeat = t; me.sfx('beat', 0.3 + near * 0.7); }
      }
    }

    function event(e, me) {
      switch (e.k) {
        case 'bolt': flash = 1; me.sfx('thunder'); break;
        case 'burn': me.sfx('sizzle'); if (me.role === 'solo') me.buzz(80); break;
        case 'grab': me.sfx('grab'); parts.ring(e.x, e.y, BLOOD_HI, 2, 0.5); if (e.id === me.pid) me.buzz([100, 60, 100, 60, 200]); break;
        case 'saved': me.sfx('saved'); parts.burst(e.x, e.y, 16, { col: [AMBER, AMBER_HI], v: 6, type: 'star', size: 0.2 }); parts.say(e.x, e.y - 1, 'SAVED!', AMBER_HI, 0.7); break;
        case 'faint': me.sfx('faint'); parts.burst(e.x, e.y, 22, { col: [GHOST, INK, GHOST], v: 6, size: 0.1, life: 0.8 }); parts.say(e.x, e.y - 1.9, 'GOT YOU!', GHOST, 0.8); shake = 0.4; if (e.id === me.pid) me.buzz(500); break;
        case 'revive': me.sfx('revive'); parts.burst(e.x, e.y, 16, { col: [AMBER_HI, PAPER_HI], v: 5, type: 'star', size: 0.19 }); parts.say(e.x, e.y - 1, 'BACK UP!', AMBER_HI, 0.7); break;
        case 'batt': me.sfx('pick'); parts.burst(e.x, e.y, 10, { col: [AMBER, AMBER_HI], v: 4, type: 'star', size: 0.15 }); break;
        case 'dead': me.sfx('deny'); parts.say(e.x, e.y - 1, 'NO BATTERY!', BLOOD_HI, 0.6); break;
        case 'banish': me.sfx('banish'); parts.burst(e.x, e.y, 40, { col: [GHOST, INK, PAPER_HI], v: 11, size: 0.14, life: 1.3 }); parts.burst(e.x, e.y, 20, { col: [AMBER, AMBER_HI], v: 8, type: 'ember', size: 0.18, life: 1.1 }); parts.ring(e.x, e.y, PAPER_HI, 4, 0.8); shake = 0.6; flash = 0.8; break;
        case 'tick': me.sfx('tick', 1, e.n); break;
        case 'timeup': me.sfx('horn'); flash = 1; break;
      }
    }
    return { draw, event, music: 'manor' };
  }
  RP.VIEWS.manor = { create };
})();
