// Rival Park - TITAN TROUBLE (pictures). An engineer's blueprint come to life: the arena is a cyanotype sheet, the Titan
// a plan-view technical drawing, the Heroes marker doodles inked on top of it.
// The big screen shows the Titan with plain cannon domes. A crew phone also shows every barrel and where it is aiming,
// with that phone's own station picked out.
(function () {
  'use strict';
  const TAU = Math.PI * 2, G = RP.GAMES.titan, g = G.MAP, K = G.K;
  // the whole palette: Prussian blues, drafting white, two warning inks and one red marker
  const DESK = '#051630', SHEET = '#0f3f7a', BAND = '#0a2c5a', PANEL = '#08264f', LINE = '#eef6ff', CYAN = '#9fd8f5';
  const ORANGE = '#ff6a13', YELLOW = '#ffd21f', RED = '#f0353d', INK = '#061229', BURN = '#1a0c05', HULL = '#0a2a57';
  const GUNC = ['#ff8a2a', '#8dff7a', '#ff7ab8', '#ffe14d', '#c79bff', '#ffffff'];
  const MONO = '"Courier New", "Liberation Mono", "DejaVu Sans Mono", ui-monospace, monospace';
  const STEN = 'Impact, Haettenschweiler, "Arial Narrow Bold", "Roboto Condensed", "DejaVu Sans Condensed", "Arial Narrow", sans-serif';
  const la = (a) => 'rgba(200,230,255,' + a + ')';
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };
  const mono = (c, str, x, y, px, fill, align, base) => { c.font = '700 ' + Math.max(5, Math.round(px)) + 'px ' + MONO; c.textAlign = align || 'center'; c.textBaseline = base || 'middle'; c.fillStyle = fill; c.fillText(str, x, y); };
  // stencil lettering: heavy condensed capitals with a bridge cut through every letter
  function sten(c, str, x, y, px, fill, bg, align) {
    c.font = '900 ' + Math.round(px) + 'px ' + STEN; c.textBaseline = 'middle'; c.textAlign = 'left';
    const w = c.measureText(str).width, x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    c.fillStyle = fill; c.fillText(str, x0, y);
    if (bg) {
      c.fillStyle = bg; let cx = x0; const sw = Math.max(1, px * 0.055);
      for (const ch of str) { const cw = c.measureText(ch).width; if (' .:/-!='.indexOf(ch) < 0 && cw > px * 0.34) c.fillRect(cx + cw * 0.36 - sw / 2, y - px * 0.62, sw, px * 1.24); cx += cw; }
    }
    return w;
  }
  const arrow = (c, x, y, a, s) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a - 0.3) * s, y - Math.sin(a - 0.3) * s); c.lineTo(x - Math.cos(a + 0.3) * s, y - Math.sin(a + 0.3) * s); c.closePath(); c.fill(); };
  const blob = (c, x, y, r, seed, n) => {
    const P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * (0.7 + 0.5 * D.hash(seed + i * 7, i * 3 + 1)); P.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.beginPath(); c.moveTo((P[0] + P[2 * n - 2]) / 2, (P[1] + P[2 * n - 1]) / 2);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; c.quadraticCurveTo(P[2 * i], P[2 * i + 1], (P[2 * i] + P[2 * j]) / 2, (P[2 * i + 1] + P[2 * j + 1]) / 2); }
    c.closePath();
  };
  function gear(c, r0, r1, n, rot) {
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = rot + i / n * TAU, w = TAU / n;
      c.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a + w * 0.18) * r1, Math.sin(a + w * 0.18) * r1);
      c.lineTo(Math.cos(a + w * 0.5) * r1, Math.sin(a + w * 0.5) * r1); c.lineTo(Math.cos(a + w * 0.68) * r0, Math.sin(a + w * 0.68) * r0);
    }
    c.closePath();
  }
  function hatch(c, x, y, w, h, gap) { c.beginPath(); for (let d = -h; d < w; d += gap) { c.moveTo(x + d, y + h); c.lineTo(x + d + h, y); } c.stroke(); }
  function plate(c, x, y, w, h, fill, edge, lw) {                 // a title-block box: heavy frame, hairline inside
    c.fillStyle = fill; c.fillRect(x, y, w, h);
    c.strokeStyle = edge; c.lineWidth = lw; c.strokeRect(x, y, w, h);
    c.strokeStyle = la(0.4); c.lineWidth = 1; c.strokeRect(x + lw * 1.6, y + lw * 1.6, w - lw * 3.2, h - lw * 3.2);
  }

  // ---------------------------------------------------------------- the sheet (drawn once per size)
  function bakeSheet(ts) {
    const w = g.w * ts, h = g.h * ts, cv = mk(w, h), c = cv.getContext('2d');
    c.fillStyle = SHEET; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {                                // uneven cyanotype wash
      const x = D.hash(i, 11) * w, y = D.hash(i, 23) * h, r = ts * (1.5 + D.hash(i, 37) * 4.5), gr = c.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, D.hash(i, 41) > 0.5 ? 'rgba(70,140,220,0.10)' : 'rgba(3,18,48,0.13)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    const vg = c.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.62);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,12,36,0.5)'); c.fillStyle = vg; c.fillRect(0, 0, w, h);
    // grid
    for (let x = 1; x < g.w; x++) { c.strokeStyle = la((x - 1) % 5 === 0 ? 0.2 : 0.075); c.lineWidth = 1; c.beginPath(); c.moveTo(Math.round(x * ts) + 0.5, ts); c.lineTo(Math.round(x * ts) + 0.5, h - ts); c.stroke(); }
    for (let y = 1; y < g.h; y++) { c.strokeStyle = la((y - 1) % 5 === 0 ? 0.2 : 0.075); c.lineWidth = 1; c.beginPath(); c.moveTo(ts, Math.round(y * ts) + 0.5); c.lineTo(w - ts, Math.round(y * ts) + 0.5); c.stroke(); }
    // fold creases
    for (const fx of [w / 3, w * 2 / 3]) { c.fillStyle = 'rgba(160,210,255,0.07)'; c.fillRect(fx, 0, 2, h); c.fillStyle = 'rgba(0,10,30,0.18)'; c.fillRect(fx + 2, 0, 2, h); }
    c.fillStyle = 'rgba(160,210,255,0.07)'; c.fillRect(0, h / 2, w, 2); c.fillStyle = 'rgba(0,10,30,0.18)'; c.fillRect(0, h / 2 + 2, w, 2);
    // centre lines of the sheet
    c.strokeStyle = la(0.22); c.lineWidth = 1; c.setLineDash([ts * 0.7, ts * 0.14, ts * 0.1, ts * 0.14]);
    c.beginPath(); c.moveTo(ts, h / 2); c.lineTo(w - ts, h / 2); c.moveTo(w / 2, ts); c.lineTo(w / 2, h - ts); c.stroke(); c.setLineDash([]);
    // construction circles round the assembly point
    c.strokeStyle = la(0.1); for (const r of [3.5, 7]) { c.beginPath(); c.arc(w / 2, h / 2, r * ts, 0, TAU); c.stroke(); }
    // the four datum points (where Heroes are put back on the sheet)
    [[3, 3, 'A'], [g.w - 3, 3, 'B'], [3, g.h - 3, 'C'], [g.w - 3, g.h - 3, 'D']].forEach((q) => {
      const x = q[0] * ts, y = q[1] * ts;
      c.strokeStyle = la(0.4); c.lineWidth = Math.max(1, ts * 0.03); c.setLineDash([ts * 0.16, ts * 0.12]); c.beginPath(); c.arc(x, y, ts * 0.8, 0, TAU); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(x - ts * 1.1, y); c.lineTo(x + ts * 1.1, y); c.moveTo(x, y - ts * 1.1); c.lineTo(x, y + ts * 1.1); c.stroke();
      c.fillStyle = la(0.4); c.beginPath(); c.moveTo(x, y); c.arc(x, y, ts * 0.3, 0, Math.PI / 2); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x, y); c.arc(x, y, ts * 0.3, Math.PI, Math.PI * 1.5); c.closePath(); c.fill();
      mono(c, 'DATUM ' + q[2], x + (q[0] > g.w / 2 ? -1 : 1) * ts * 0.95, y - ts * 0.95, ts * 0.3, la(0.5), q[0] > g.w / 2 ? 'right' : 'left');
    });
    // north arrow
    { const x = 7.5 * ts, y = 3 * ts; c.strokeStyle = la(0.35); c.lineWidth = 1; c.beginPath(); c.arc(x, y, ts * 0.6, 0, TAU); c.stroke(); c.fillStyle = la(0.4); c.beginPath(); c.moveTo(x, y - ts * 0.85); c.lineTo(x + ts * 0.22, y + ts * 0.4); c.lineTo(x, y + ts * 0.2); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x, y - ts * 0.85); c.lineTo(x - ts * 0.22, y + ts * 0.4); c.lineTo(x, y + ts * 0.2); c.closePath(); c.stroke(); mono(c, 'N', x, y - ts * 1.1, ts * 0.32, la(0.5)); }
    // drafting notes
    mono(c, 'ARENA FLOOR - GENERAL ARRANGEMENT', 9.2 * ts, 2.7 * ts, ts * 0.3, la(0.42), 'left');
    mono(c, 'ALL DIMENSIONS IN STRIDES. DO NOT SCALE.', 9.2 * ts, 3.15 * ts, ts * 0.24, la(0.34), 'left');
    mono(c, 'NOTE 1: KEEP CLEAR OF STOMP RADIUS', 2 * ts, (g.h - 1.5) * ts, ts * 0.24, la(0.34), 'left');
    // title block
    { const x = 17.2 * ts, y = 15.6 * ts, bw = 8.6 * ts, bh = 2.1 * ts, a = 0.36;
      c.strokeStyle = la(a); c.lineWidth = Math.max(1.5, ts * 0.05); c.strokeRect(x, y, bw, bh);
      c.lineWidth = 1; c.beginPath(); c.moveTo(x + bw * 0.52, y); c.lineTo(x + bw * 0.52, y + bh); c.moveTo(x + bw * 0.52, y + bh / 3); c.lineTo(x + bw, y + bh / 3); c.moveTo(x + bw * 0.52, y + bh * 2 / 3); c.lineTo(x + bw, y + bh * 2 / 3); c.moveTo(x + bw * 0.76, y + bh / 3); c.lineTo(x + bw * 0.76, y + bh); c.stroke();
      sten(c, 'TITAN MK-IV', x + bw * 0.26, y + bh * 0.4, ts * 0.72, la(a + 0.06), null);
      mono(c, 'WALKING SIEGE ENGINE', x + bw * 0.26, y + bh * 0.8, ts * 0.24, la(a + 0.06));
      mono(c, 'PLAN VIEW - AS BUILT', x + bw * 0.76, y + bh / 6, ts * 0.24, la(a + 0.06));
      mono(c, 'DWG RP-07', x + bw * 0.64, y + bh / 2, ts * 0.22, la(a + 0.06)); mono(c, 'SCALE 1:48', x + bw * 0.88, y + bh / 2, ts * 0.22, la(a + 0.06));
      mono(c, 'DRN: CREW', x + bw * 0.64, y + bh * 5 / 6, ts * 0.22, la(a + 0.06)); mono(c, 'SHEET 1/1', x + bw * 0.88, y + bh * 5 / 6, ts * 0.22, la(a + 0.06)); }
    // the wall: a hatched section cut all the way round
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.rect(ts, ts, w - 2 * ts, h - 2 * ts); c.clip('evenodd');
    c.fillStyle = BAND; c.fillRect(0, 0, w, h);
    c.strokeStyle = la(0.3); c.lineWidth = Math.max(1, ts * 0.035); hatch(c, 0, 0, w, h, ts * 0.26);
    c.restore();
    c.strokeStyle = LINE; c.lineWidth = Math.max(2, ts * 0.09); c.strokeRect(ts, ts, w - 2 * ts, h - 2 * ts);
    c.strokeStyle = la(0.6); c.lineWidth = 1; c.strokeRect(ts * 0.8, ts * 0.8, w - 1.6 * ts, h - 1.6 * ts);
    c.strokeStyle = la(0.75); c.lineWidth = Math.max(1.5, ts * 0.05); c.strokeRect(ts * 0.06, ts * 0.06, w - ts * 0.12, h - ts * 0.12);
    // dimension marks along the top and left edges
    c.strokeStyle = LINE; c.lineWidth = Math.max(1, ts * 0.03);
    for (let x = 1; x <= g.w - 1; x++) { const big = (x - 1) % 5 === 0; c.beginPath(); c.moveTo(x * ts, ts); c.lineTo(x * ts, ts * (big ? 0.42 : 0.74)); c.stroke(); if (big && x > 1 && x < g.w - 1) { c.fillStyle = BAND; c.fillRect(x * ts + ts * 0.08, ts * 0.2, ts * 0.72, ts * 0.46); mono(c, String(x - 1), x * ts + ts * 0.44, ts * 0.45, ts * 0.36, CYAN); } }
    for (let y = 1; y <= g.h - 1; y++) { const big = (y - 1) % 5 === 0; c.beginPath(); c.moveTo(ts, y * ts); c.lineTo(ts * (big ? 0.42 : 0.74), y * ts); c.stroke(); if (big && y > 1 && y < g.h - 1) { c.fillStyle = BAND; c.fillRect(ts * 0.14, y * ts + ts * 0.08, ts * 0.6, ts * 0.46); mono(c, String(y - 1), ts * 0.44, y * ts + ts * 0.33, ts * 0.36, CYAN); } }
    return cv;
  }
  function bakeDesk(W, H, u, f, top, notes) {
    const cv = mk(W, H), c = cv.getContext('2d');
    c.fillStyle = DESK; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(120,180,255,0.06)'; c.lineWidth = 1; c.beginPath();
    for (let x = (W / 2) % u; x < W; x += u) { c.moveTo(Math.round(x) + 0.5, 0); c.lineTo(Math.round(x) + 0.5, H); }
    for (let y = 0; y < H; y += u) { c.moveTo(0, Math.round(y) + 0.5); c.lineTo(W, Math.round(y) + 0.5); }
    c.stroke();
    // crop marks and register targets round the sheet
    const ts = f.ts, x0 = f.ox, y0 = top + f.oy, x1 = x0 + g.w * ts, y1 = y0 + g.h * ts, m = Math.min(u * 0.9, Math.max(f.ox, f.oy) * 0.6), gp = u * 0.12;
    c.strokeStyle = la(0.5); c.lineWidth = Math.max(1, u * 0.03); c.beginPath();
    for (const q of [[x0, y0, -1, -1], [x1, y0, 1, -1], [x0, y1, -1, 1], [x1, y1, 1, 1]]) { c.moveTo(q[0] + q[2] * gp, q[1]); c.lineTo(q[0] + q[2] * (gp + m), q[1]); c.moveTo(q[0], q[1] + q[3] * gp); c.lineTo(q[0], q[1] + q[3] * (gp + m)); }
    c.stroke();
    const reg = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.moveTo(x - r * 1.7, y); c.lineTo(x + r * 1.7, y); c.moveTo(x, y - r * 1.7); c.lineTo(x, y + r * 1.7); c.stroke(); };
    c.strokeStyle = la(0.3);
    if (!notes && f.ox > u * 1.6) { reg(x0 / 2, (y0 + y1) / 2, u * 0.3); reg((x1 + W) / 2, (y0 + y1) / 2, u * 0.3); }
    if (f.oy > u * 1.6) { reg(W / 2, y1 + (H - y1) / 2, u * 0.3); }
    if (notes && f.ox > u * 1.6) {                 // the big screen's margins: the drawing number up the side
      c.save(); c.translate(x0 / 2, y1 - u * 0.6); c.rotate(-Math.PI / 2); mono(c, 'DWG RP-07 / TITAN TROUBLE / GENERAL ARRANGEMENT', 0, 0, Math.min(u * 0.36, f.ox * 0.2), la(0.3), 'left'); c.restore();
      c.save(); c.translate((x1 + W) / 2, y0 + u * 0.6); c.rotate(Math.PI / 2); mono(c, 'SHEET 1 OF 1 / DO NOT FOLD / CREW EYES ONLY', 0, 0, Math.min(u * 0.36, f.ox * 0.2), la(0.3), 'left'); c.restore();
    }
    return cv;
  }
  // the Titan's fixed plates: hull, rivets, hatched section cuts, access panels
  function bakeTitan(ts) {
    const R = K.TR * ts, S = R * 2.1, cv = mk(S, S), c = cv.getContext('2d'), lw = Math.max(1.5, ts * 0.055);
    c.translate(cv.width / 2, cv.height / 2); c.lineJoin = 'round';
    c.fillStyle = HULL; c.strokeStyle = LINE; c.lineWidth = lw; c.beginPath(); c.arc(0, 0, R * 0.86, 0, TAU); c.fill(); c.stroke();
    // four hatched section cuts between the struts
    for (let i = 0; i < 4; i++) {
      const a0 = i * Math.PI / 2 + 0.16, a1 = (i + 1) * Math.PI / 2 - 0.16;
      c.save(); c.beginPath(); c.arc(0, 0, R * 0.72, a0, a1); c.arc(0, 0, R * 0.5, a1, a0, true); c.closePath();
      c.fillStyle = '#1b56a6'; c.fill(); c.clip(); c.strokeStyle = la(0.75); c.lineWidth = Math.max(1, ts * 0.03); hatch(c, -R, -R, 2 * R, 2 * R, ts * 0.15); c.restore();
      c.beginPath(); c.arc(0, 0, R * 0.72, a0, a1); c.arc(0, 0, R * 0.5, a1, a0, true); c.closePath(); c.strokeStyle = LINE; c.lineWidth = lw; c.stroke();
      // strut between cuts, with a slotted access panel
      const sa = i * Math.PI / 2; c.save(); c.rotate(sa); c.strokeStyle = la(0.85); c.lineWidth = 1; c.strokeRect(R * 0.5, -R * 0.07, R * 0.34, R * 0.14); c.beginPath(); c.moveTo(R * 0.56, 0); c.lineTo(R * 0.78, 0); c.stroke(); c.restore();
    }
    // rivets
    for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU, x = Math.cos(a) * R * 0.79, y = Math.sin(a) * R * 0.79; c.fillStyle = LINE; c.beginPath(); c.arc(x, y, Math.max(1.4, ts * 0.055), 0, TAU); c.fill(); }
    // reactor well
    c.fillStyle = INK; c.strokeStyle = LINE; c.lineWidth = lw; c.beginPath(); c.arc(0, 0, R * 0.4, 0, TAU); c.fill(); c.stroke();
    return cv;
  }
  let hatchPat = null, hatchTs = 0;
  function dangerHatch(c, ts) {
    if (hatchPat && hatchTs === ts) return hatchPat;
    const n = Math.max(8, Math.round(ts * 0.36)), cv = mk(n, n), p = cv.getContext('2d');
    p.strokeStyle = ORANGE; p.lineWidth = Math.max(1.5, n * 0.2); p.lineCap = 'square';
    p.beginPath(); p.moveTo(-n * 0.5, n * 0.5); p.lineTo(n * 0.5, -n * 0.5); p.moveTo(0, n); p.lineTo(n, 0); p.moveTo(n * 0.5, n * 1.5); p.lineTo(n * 1.5, n * 0.5); p.stroke();
    hatchPat = c.createPattern(cv, 'repeat'); hatchTs = ts; return hatchPat;
  }

  // ---------------------------------------------------------------- a Hero: a marker doodle on a white sticker edge
  function hero(c, x, y, r, col, o, t) {
    const fx = Math.cos(o.a), fy = Math.sin(o.a), mv = Math.min(1, o.sp), ph = t * 14 + o.seed * 2.1, side = fx >= 0 ? 1 : -1;
    const fr = Math.floor(t * 7) + o.seed * 13, j = (n) => (D.hash(fr, n) - 0.5) * r * 0.09;      // the ink line "boils"
    const dark = D.shade(col, -0.38), lite = D.shade(col, 0.5);
    const step = Math.sin(ph) * r * 0.34 * mv, bob = Math.abs(Math.sin(ph)) * r * 0.14 * mv;
    const bx = j(3), by = -r * 0.98 - bob, hx = fx * r * 0.16 + j(1), hy = -r * 1.98 - bob + j(2), hr = r * 0.68;
    const ax = bx + fx * r * 1.05, ay = by - r * 0.35 + fy * r * 0.45;
    c.save(); c.translate(x, y); c.globalAlpha = o.alpha; c.lineCap = 'round'; c.lineJoin = 'round';
    if (o.lying) { c.rotate(Math.sin(o.seed * 2.3) * 0.5); c.scale(1.45, 0.42); c.translate(0, r * 0.9); }
    for (let pass = 0; pass < 2; pass++) {
      const halo = pass === 0;
      const paint = (f) => { if (halo) { c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = r * 0.5; } else { c.fillStyle = f; c.strokeStyle = INK; c.lineWidth = r * 0.17; } c.fill(); c.stroke(); };
      // scarf
      const fl = Math.sin(ph * 0.6) * r * 0.2;
      c.beginPath(); c.moveTo(bx - side * r * 0.1, by - r * 0.62); c.quadraticCurveTo(bx - side * r * (0.9 + 0.3 * mv), by - r * 0.5 + fl, bx - side * r * (1.15 + 0.35 * mv), by + r * 0.25 - fl); c.lineTo(bx - side * r * (0.7 + 0.2 * mv), by + r * 0.1 + fl * 0.5); c.quadraticCurveTo(bx - side * r * 0.6, by - r * 0.2, bx - side * r * 0.1, by - r * 0.25); c.closePath(); paint(dark);
      // legs
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.26, -r * 0.5 - bob); c.lineTo(s * r * 0.32 + s * step * 0.6 * side, -Math.max(0, s * step) * 0.4); if (halo) { c.strokeStyle = '#fff'; c.lineWidth = r * 0.72; } else { c.strokeStyle = INK; c.lineWidth = r * 0.34; } c.stroke(); }
      // body
      c.beginPath(); c.ellipse(bx, by, r * 0.68, r * 0.64, 0, 0, TAU); paint(col);
      // throwing arm
      c.beginPath(); c.moveTo(bx + side * r * 0.4, by - r * 0.15); c.lineTo(ax, ay); if (halo) { c.strokeStyle = '#fff'; c.lineWidth = r * 0.66; } else { c.strokeStyle = INK; c.lineWidth = r * 0.3; } c.stroke();
      // head
      c.beginPath(); c.arc(hx, hy, hr, 0, TAU); paint(lite);
    }
    // marker shading on the body
    c.strokeStyle = dark; c.lineWidth = r * 0.11; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(bx - r * 0.35 + i * r * 0.26, by + r * 0.38); c.lineTo(bx - r * 0.12 + i * r * 0.26, by + r * 0.02); } c.stroke();
    // a second, looser ink line
    c.strokeStyle = INK; c.lineWidth = Math.max(1, r * 0.05); c.beginPath(); c.arc(hx + j(5) * 1.4, hy + j(6) * 1.4, hr * 1.04, 0.4, 4.6); c.stroke();
    // goggles
    const gx = hx + fx * hr * 0.3, gy = hy + hr * 0.08 + fy * hr * 0.22;
    c.fillStyle = INK; c.beginPath(); c.ellipse(gx, gy, hr * 0.7, hr * 0.34, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(gx + s * hr * 0.3, gy, hr * (o.lying ? 0.08 : 0.17), 0, TAU); c.fill(); }
    // the bolt in hand
    c.fillStyle = YELLOW; c.strokeStyle = INK; c.lineWidth = r * 0.1; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(ax + Math.cos(i / 6 * TAU) * r * 0.26, ay + Math.sin(i / 6 * TAU) * r * 0.26); c.closePath(); c.fill(); c.stroke();
    if (o.bot) { c.strokeStyle = INK; c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(hx, hy - hr); c.lineTo(hx + j(7), hy - hr * 1.5); c.stroke(); c.fillStyle = YELLOW; c.beginPath(); c.arc(hx + j(7), hy - hr * 1.6, r * 0.13, 0, TAU); c.fill(); c.stroke(); }
    c.restore();
  }
  function tag(c, x, y, name, col, px, you) {
    c.font = '700 ' + Math.round(px) + 'px ' + MONO;
    const w = c.measureText(name).width + px * 0.9, h = px * 1.5;
    c.strokeStyle = col; c.lineWidth = Math.max(1.5, px * 0.12); c.beginPath(); c.moveTo(x, y + h / 2); c.lineTo(x, y + h * 0.95); c.stroke();
    c.fillStyle = you ? YELLOW : INK; c.fillRect(x - w / 2, y - h / 2, w, h); c.lineWidth = Math.max(2, px * 0.16); c.strokeRect(x - w / 2, y - h / 2, w, h);
    mono(c, name, x, y + px * 0.06, px, you ? INK : '#fff');
  }

  function create() {
    let sheet = null, sheetTs = 0, desk = null, deskKey = '', body = null, bodyTs = 0;
    let shake = 0, flash = 0, walk = 0, lx = null, ly = 0, mvx = 0, mvy = 1, moving = 0, curlAt = 0;
    const parts = new D.Parts(), fx = [], scorch = [], trail = new Map(), last = { x: g.w / 2, y: g.h / 2 };
    const add = (o) => { if (fx.length < 80) fx.push(Object.assign({ age: 0, life: 0.6, seed: (Math.random() * 1e4) | 0 }, o)); };

    function drawFx(c, ts, under) {
      for (const p of fx) {
        if ((p.k === 'burn' || p.k === 'ghost') !== under) continue;
        const f = p.age / p.life, x = p.x * ts, y = p.y * ts;
        if (p.k === 'burn') {                       // scorched paper where a cannonball landed
          c.globalAlpha = Math.min(1, (p.life - p.age) / 2) * 0.8;
          blob(c, x, y, p.s * ts * 1.5, p.seed + 9, 11); c.fillStyle = 'rgba(214,160,90,0.3)'; c.fill();
          blob(c, x, y, p.s * ts, p.seed, 11); c.fillStyle = DESK; c.fill();
          c.strokeStyle = p.age < 1 ? ORANGE : '#a8672c'; c.lineWidth = ts * 0.06; c.stroke();
          c.strokeStyle = la(0.7); c.lineWidth = Math.max(1, ts * 0.03); c.beginPath(); c.moveTo(x - ts * 0.6, y); c.lineTo(x + ts * 0.6, y); c.moveTo(x, y - ts * 0.6); c.lineTo(x, y + ts * 0.6); c.stroke();
        } else if (p.k === 'ghost') {               // the pencil circle a stomp leaves behind
          c.globalAlpha = (1 - f) * 0.5; c.strokeStyle = LINE; c.lineWidth = Math.max(1, ts * 0.04); c.setLineDash([ts * 0.1, ts * 0.14]);
          c.beginPath(); c.arc(x, y, K.STOMP_R * ts, 0, TAU); c.stroke(); c.setLineDash([]);
        } else if (p.k === 'rings') {               // stomp: dimensioned circles running outwards
          for (let i = 0; i < 4; i++) {
            const ff = f * 1.25 - i * 0.12; if (ff <= 0 || ff >= 1) continue;
            const r = K.STOMP_R * ts * (0.25 + ff * 1.1);
            c.globalAlpha = (1 - ff); c.strokeStyle = i % 2 ? YELLOW : LINE; c.lineWidth = ts * 0.13 * (1 - ff) + 1; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
            c.lineWidth = Math.max(1, ts * 0.04); c.beginPath(); for (let q = 0; q < 24; q++) { const a = q / 24 * TAU + i * 0.13; c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + ts * 0.25), y + Math.sin(a) * (r + ts * 0.25)); } c.stroke();
          }
        } else if (p.k === 'splat') {               // ink strokes flying off a hit
          c.globalAlpha = 1 - f; c.strokeStyle = p.col; c.lineWidth = ts * 0.09 * (1 - f) + 1; c.lineCap = 'round'; c.beginPath();
          for (let i = 0; i < p.n; i++) { const a = i / p.n * TAU + D.hash(p.seed, i) * 0.7, r0 = ts * p.s * (0.25 + f * 0.75), r1 = r0 + ts * p.s * (0.2 + 0.5 * D.hash(p.seed + 3, i)) * (1 - f * 0.6); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); }
          c.stroke();
        } else if (p.k === 'blot') {
          c.globalAlpha = 1 - f * f; blob(c, x, y, ts * p.s * (0.5 + f * 0.6), p.seed, 10); c.fillStyle = p.col; c.fill();
        } else if (p.k === 'compass') {             // a bolt turned away by the shield: a compass swings an arc
          const a = p.a, r = ts * (0.5 + f * 0.9);
          c.globalAlpha = 1 - f; c.strokeStyle = CYAN; c.lineWidth = ts * 0.1 * (1 - f) + 1; c.beginPath(); c.arc(x, y, r, a - 1.1, a + 1.1); c.stroke();
          c.strokeStyle = LINE; c.lineWidth = Math.max(1, ts * 0.04); c.beginPath(); c.moveTo(x - ts * 0.14, y - ts * 0.14); c.lineTo(x + ts * 0.14, y + ts * 0.14); c.moveTo(x + ts * 0.14, y - ts * 0.14); c.lineTo(x - ts * 0.14, y + ts * 0.14); c.stroke();
        } else if (p.k === 'datum') {               // a Hero is put back on the sheet
          const r = ts * (2.2 - f * 1.5);
          c.globalAlpha = 1 - f; c.strokeStyle = LINE; c.lineWidth = Math.max(1.5, ts * 0.06); c.beginPath(); c.arc(x, y, r, 0, TAU); c.moveTo(x - r * 1.3, y); c.lineTo(x + r * 1.3, y); c.moveTo(x, y - r * 1.3); c.lineTo(x, y + r * 1.3); c.stroke();
        } else if (p.k === 'curl') {                // pencil smoke off a failing reactor
          c.globalAlpha = (1 - f) * 0.7; c.strokeStyle = LINE; c.lineWidth = Math.max(1, ts * 0.045); c.beginPath(); c.arc(x + Math.sin(p.age * 3 + p.seed) * ts * 0.2, y - p.age * ts * 1.1, ts * (0.12 + p.age * 0.22), p.seed, p.seed + 4.6); c.stroke();
        } else if (p.k === 'stamp') {               // a rubber stamp
          const k = Math.min(1, p.age * 9), sc = 1.7 - 0.7 * k, px = ts * p.s;
          c.save(); c.translate(x, y); c.rotate(p.rot); c.scale(sc, sc); c.globalAlpha = Math.min(1, (1 - f) * 3) * (0.35 + 0.65 * k);
          c.font = '900 ' + Math.round(px) + 'px ' + STEN; const w = c.measureText(p.str).width + px * 0.7, h = px * 1.5;
          c.fillStyle = 'rgba(6,18,41,0.72)'; c.fillRect(-w / 2, -h / 2, w, h);
          c.strokeStyle = p.col; c.lineWidth = px * 0.13; c.strokeRect(-w / 2, -h / 2, w, h); c.lineWidth = Math.max(1, px * 0.04); c.strokeRect(-w / 2 + px * 0.16, -h / 2 + px * 0.16, w - px * 0.32, h - px * 0.32);
          sten(c, p.str, 0, px * 0.05, px, p.col, null); c.restore();
        }
      }
      c.globalAlpha = 1;
    }

    function titan(c, s, me, ts, t, crewView) {
      const T = s.T, x = T.x * ts, y = T.y * ts, R = K.TR * ts, SR = K.STOMP_R * ts, k = T.hp / T.max, lw = Math.max(1.5, ts * 0.055);
      const gunAt = (u) => { const a0 = u.ti / s.guns * TAU - Math.PI / 2; return s.guns <= 1 ? [0, 0] : [Math.cos(a0) * R * 0.62, Math.sin(a0) * R * 0.62]; };
      // ---- the stomp: a dimensioned circle; it fills with warning hatch as the foot comes down
      if (T.st) {
        c.fillStyle = dangerHatch(c, ts); c.globalAlpha = 0.35 + 0.6 * T.st; c.beginPath(); c.arc(x, y, SR, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,106,19,0.22)'; c.beginPath(); c.arc(x, y, SR * T.st, 0, TAU); c.fill(); c.globalAlpha = 1;
        c.strokeStyle = YELLOW; c.lineWidth = ts * 0.07; for (let i = 1; i <= 3; i++) { c.beginPath(); c.arc(x, y, SR * T.st * i / 3, 0, TAU); c.stroke(); }
        c.strokeStyle = Math.sin(t * 40) > 0 ? RED : YELLOW; c.lineWidth = ts * 0.14; c.setLineDash([ts * 0.4, ts * 0.22]); c.lineDashOffset = -t * ts * 3; c.beginPath(); c.arc(x, y, SR, 0, TAU); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
        c.strokeStyle = YELLOW; c.lineWidth = Math.max(1.5, ts * 0.05); c.beginPath(); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, l = ts * (i % 3 ? 0.16 : 0.34); c.moveTo(x + Math.cos(a) * SR, y + Math.sin(a) * SR); c.lineTo(x + Math.cos(a) * (SR + l), y + Math.sin(a) * (SR + l)); } c.stroke();
      } else {
        c.strokeStyle = la(0.42); c.lineWidth = Math.max(1, ts * 0.035); c.setLineDash([ts * 0.3, ts * 0.16]); c.beginPath(); c.arc(x, y, SR, 0, TAU); c.stroke(); c.setLineDash([]);
        const da = Math.atan2(T.y < 5 ? -0.62 : 0.62, T.x > g.w - 8.5 ? 0.78 : -0.78), ex = x + Math.cos(da) * SR, ey = y + Math.sin(da) * SR;      // radius dimension
        c.beginPath(); c.moveTo(x + Math.cos(da) * R * 1.15, y + Math.sin(da) * R * 1.15); c.lineTo(ex, ey); c.stroke(); c.fillStyle = la(0.6); arrow(c, ex, ey, da, ts * 0.3);
        const mx = x + Math.cos(da) * (R * 1.15 + SR) / 2, my = y + Math.sin(da) * (R * 1.15 + SR) / 2; c.fillStyle = SHEET; c.fillRect(mx - ts * 0.55, my - ts * 0.2, ts * 1.1, ts * 0.4); mono(c, 'R' + K.STOMP_R, mx, my, ts * 0.32, la(0.75));
      }
      // ---- aim lines: for the crew's eyes only
      if (crewView) { c.save(); c.beginPath(); c.rect(ts, ts, (g.w - 2) * ts, (g.h - 2) * ts); c.clip(); }
      if (crewView) for (const u of s.U) {
        if (u.ti < 0) continue;
        const p = gunAt(u), gx = x + p[0], gy = y + p[1], mine = u.id === me.pid && !me.spy, ca = Math.cos(u.a), sa = Math.sin(u.a), L = ts * 9;
        c.strokeStyle = GUNC[u.ti % GUNC.length]; c.fillStyle = c.strokeStyle; c.globalAlpha = mine ? 0.95 : 0.4; c.lineWidth = ts * (mine ? 0.08 : 0.04); c.setLineDash([ts * 0.5, ts * 0.12, ts * 0.08, ts * 0.12]);
        c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + ca * L, gy + sa * L); c.stroke(); c.setLineDash([]);
        c.lineWidth = Math.max(1, ts * 0.04); c.beginPath(); for (let i = 2; i <= 8; i += 2) { const px = gx + ca * ts * i, py = gy + sa * ts * i, l = ts * (mine ? 0.2 : 0.12); c.moveTo(px - sa * l, py + ca * l); c.lineTo(px + sa * l, py - ca * l); } c.stroke();
        arrow(c, gx + ca * (L + ts * 0.3), gy + sa * (L + ts * 0.3), u.a, ts * (mine ? 0.5 : 0.32));
        c.globalAlpha = 1;
      }
      if (crewView) c.restore();
      // ---- feet (they stride, and splay before a stomp)
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + i * Math.PI / 2, sg = i % 2 ? 1 : -1, st = Math.sin(walk * 2.2) * R * 0.13 * sg * moving, d = R * (0.97 + 0.2 * T.st);
        const fxx = x + Math.cos(a) * d + mvx * st, fyy = y + Math.sin(a) * d + mvy * st, fl = R * 0.5 * (1 + 0.25 * T.st), fw = R * 0.5 * (1 + 0.25 * T.st);
        c.strokeStyle = LINE; c.lineWidth = ts * 0.2; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.5); c.lineTo(fxx, fyy); c.stroke();
        c.strokeStyle = HULL; c.lineWidth = ts * 0.1; c.stroke();
        c.save(); c.translate(fxx, fyy); c.rotate(a);
        c.beginPath(); c.rect(-fl / 2, -fw / 2, fl, fw); c.fillStyle = T.st ? ORANGE : YELLOW; c.fill();
        c.save(); c.clip(); c.strokeStyle = INK; c.lineWidth = fl * 0.16; c.beginPath(); for (let q = -2; q < 4; q++) { c.moveTo(-fl / 2 + q * fl * 0.34, fw / 2); c.lineTo(-fl / 2 + q * fl * 0.34 + fw, -fw / 2); } c.stroke(); c.restore();
        c.strokeStyle = LINE; c.lineWidth = lw * 1.3; c.strokeRect(-fl / 2, -fw / 2, fl, fw);
        c.restore();
      }
      // ---- the hull
      c.save(); c.translate(x, y);
      gear(c, R * 0.88, R, 18, walk * 0.35 + t * 0.12); c.fillStyle = HULL; c.fill(); c.strokeStyle = LINE; c.lineWidth = lw * 1.7; c.stroke();
      c.drawImage(body, -body.width / 2, -body.height / 2);
      gear(c, R * 0.4, R * 0.47, 14, -walk * 0.6 - t * 0.5); c.strokeStyle = la(0.9); c.lineWidth = Math.max(1, ts * 0.035); c.stroke();
      // the reactor: the live part
      const crit = k <= 0.25, pulse = 0.5 + 0.5 * Math.sin(t * (crit ? 16 : 4));
      c.fillStyle = k > 0.5 ? ORANGE : k > 0.25 ? YELLOW : (pulse > 0.5 ? RED : YELLOW);
      c.beginPath(); c.arc(0, 0, R * 0.27, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 1.4; c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = lw; c.beginPath(); c.arc(0, 0, R * (0.31 + 0.02 * pulse), 0, TAU); c.stroke();
      c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.8; c.moveTo(Math.cos(a) * R * 0.1, Math.sin(a) * R * 0.1); c.lineTo(Math.cos(a) * R * 0.21, Math.sin(a) * R * 0.21); } c.stroke();
      // ---- damage: torn and scorched paper, parts scribbled out
      const tears = [[2.2, 0.66, 11], [5.5, 0.4, 23], [0.5, 0.2, 37]];
      for (const q of tears) {
        if (k > q[1]) continue;
        const A = q[0], wd = 0.24;
        c.beginPath(); c.moveTo(Math.cos(A - wd) * R * 1.03, Math.sin(A - wd) * R * 1.03);
        for (let i = 1; i < 6; i++) { const a = A - wd + i / 6 * wd * 2, rr = R * (i % 2 ? 0.7 + 0.08 * D.hash(q[2], i) : 0.86 + 0.08 * D.hash(q[2] + 2, i)); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        c.lineTo(Math.cos(A + wd) * R * 1.03, Math.sin(A + wd) * R * 1.03); c.arc(0, 0, R * 1.03, A + wd, A - wd, true); c.closePath();
        c.fillStyle = BURN; c.fill(); c.strokeStyle = Math.sin(t * 9 + q[2]) > 0 ? ORANGE : '#c2410c'; c.lineWidth = lw * 1.2; c.stroke();
      }
      for (const q of scorch) { blob(c, q.x * ts, q.y * ts, q.s * ts, q.seed, 8); c.fillStyle = BURN; c.fill(); c.strokeStyle = q.age < 0.6 ? YELLOW : '#c2410c'; c.lineWidth = lw; c.stroke(); }
      const scr = [[3.7, 0.5, 3], [1.15, 0.25, 9]];
      c.strokeStyle = RED; c.lineWidth = ts * 0.06; c.lineCap = 'round'; c.lineJoin = 'round';
      for (const q of scr) {
        if (k > q[1]) continue;
        const cx = Math.cos(q[0]) * R * 0.66, cy = Math.sin(q[0]) * R * 0.66, sz = R * 0.2;
        c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(cx - sz + i / 7 * sz * 2, cy + (i % 2 ? -1 : 1) * sz * (0.5 + 0.4 * D.hash(q[2], i))); c.stroke();
      }
      if (T.hurt) { c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(0, 0, R * 0.9, 0, TAU); c.fill(); }
      // ---- cannons: plain domes on the big screen, barrels on a crew phone
      const maxCd = K.GUN_CD * (1 + K.GUN_MORE * (s.guns - 1));
      for (const u of s.U) {
        if (u.ti < 0) continue;
        const p = gunAt(u), gx = p[0], gy = p[1], col = GUNC[u.ti % GUNC.length], mine = u.id === me.pid && !me.spy && crewView, dr = ts * 0.29;
        if (crewView) {
          const rec = u.cd > maxCd - 0.18 ? 0.8 : 1, bl = ts * 0.7 * rec, bw = ts * 0.11;
          c.save(); c.translate(gx, gy); c.rotate(u.a);
          c.fillStyle = INK; c.strokeStyle = LINE; c.lineWidth = lw; c.beginPath(); c.rect(0, -bw, bl, bw * 2); c.fill(); c.stroke();
          c.beginPath(); c.rect(bl - ts * 0.08, -bw * 1.45, ts * 0.12, bw * 2.9); c.fillStyle = col; c.fill(); c.stroke();
          c.restore();
          if (u.cd > 0) { c.strokeStyle = col; c.lineWidth = ts * 0.07; c.beginPath(); c.arc(gx, gy, dr + ts * 0.13, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - u.cd / maxCd)); c.stroke(); }
        }
        c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = lw * 1.5; c.beginPath(); c.arc(gx, gy, dr, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = mine ? '#fff' : INK; c.lineWidth = mine ? lw * 1.6 : 1; c.beginPath(); c.arc(gx, gy, dr * (mine ? 1.28 : 0.62), 0, TAU); c.stroke();
        mono(c, String(u.ti + 1), gx, gy + dr * 0.08, dr * 1.15, INK);
      }
      // centre lines, as on any proper drawing
      c.strokeStyle = la(0.55); c.lineWidth = 1; c.setLineDash([ts * 0.4, ts * 0.1, ts * 0.07, ts * 0.1]);
      c.beginPath(); c.moveTo(-R * 1.3, 0); c.lineTo(-R * 0.33, 0); c.moveTo(R * 0.33, 0); c.lineTo(R * 1.3, 0); c.moveTo(0, -R * 1.3); c.lineTo(0, -R * 0.33); c.moveTo(0, R * 0.33); c.lineTo(0, R * 1.3); c.stroke(); c.setLineDash([]);
      c.restore();
      // ---- the shield: a protractor swung round the hull (everyone can see which side it covers)
      if (T.sh) {
        const full = !!T.sh.full, a0 = full ? 0 : T.sh.a - K.ARC, a1 = full ? TAU : T.sh.a + K.ARC, r0 = R + ts * 0.14, r1 = R + ts * 0.5;
        c.beginPath(); c.arc(x, y, r1, a0, a1); c.arc(x, y, r0, a1, a0, true); c.closePath();
        c.fillStyle = full ? 'rgba(255,255,255,' + (0.55 + 0.25 * Math.sin(t * 30)) + ')' : 'rgba(159,216,245,0.88)'; c.fill();
        c.strokeStyle = full ? '#fff' : CYAN; c.lineWidth = ts * 0.1; c.lineCap = 'butt'; c.beginPath(); c.arc(x, y, r1, a0, a1); c.stroke();
        c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, ts * 0.04); c.beginPath(); c.arc(x, y, r0, a0, a1); c.stroke();
        const n = full ? 48 : 12; c.strokeStyle = INK; c.lineWidth = Math.max(1, ts * 0.045); c.beginPath();
        for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, l = i % 3 ? 0.14 : 0.26; c.moveTo(x + Math.cos(a) * (r1 - ts * 0.05), y + Math.sin(a) * (r1 - ts * 0.05)); c.lineTo(x + Math.cos(a) * (r1 - ts * l), y + Math.sin(a) * (r1 - ts * l)); } c.stroke();
        if (!full) {
          c.strokeStyle = CYAN; c.lineWidth = Math.max(1.5, ts * 0.05); c.beginPath();
          for (const a of [a0, a1]) { c.moveTo(x + Math.cos(a) * R * 0.95, y + Math.sin(a) * R * 0.95); c.lineTo(x + Math.cos(a) * (r1 + ts * 0.45), y + Math.sin(a) * (r1 + ts * 0.45)); } c.stroke();
          c.fillStyle = CYAN; arrow(c, x + Math.cos(T.sh.a) * (r1 + ts * 0.42), y + Math.sin(T.sh.a) * (r1 + ts * 0.42), T.sh.a, ts * 0.34);
        }
      }
      // ---- call-out
      const sx = T.x > g.w - 8.5 ? -1 : 1, sy = T.y < 5 ? 1 : -1, ca = Math.atan2(sy * 0.62, sx * 0.78);
      const p1x = x + Math.cos(ca) * R * 0.8, p1y = y + Math.sin(ca) * R * 0.8, p2x = x + Math.cos(ca) * (R + ts * 1.5), p2y = y + Math.sin(ca) * (R + ts * 1.5), p3x = p2x + sx * ts * 3.3;
      c.strokeStyle = LINE; c.fillStyle = LINE; c.lineWidth = Math.max(1, ts * 0.035); c.beginPath(); c.moveTo(p1x, p1y); c.lineTo(p2x, p2y); c.lineTo(p3x, p2y); c.stroke();
      c.beginPath(); c.arc(p1x, p1y, ts * 0.08, 0, TAU); c.fill();
      mono(c, 'TITAN MK-IV', (p2x + p3x) / 2, p2y - ts * 0.26, ts * 0.36, LINE);
      mono(c, 'HULL ' + T.hp + '/' + T.max, (p2x + p3x) / 2, p2y + ts * 0.3, ts * 0.32, k <= 0.25 ? YELLOW : CYAN);
    }

    function dial(c, cx, cy, r, f, ready) {
      const a0 = Math.PI * 5 / 6, a1 = Math.PI * 13 / 6, lw = Math.max(1.5, r * 0.04);
      c.fillStyle = PANEL; c.strokeStyle = LINE; c.lineWidth = lw * 1.6; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); c.stroke();
      c.lineWidth = 1; c.strokeStyle = la(0.5); c.beginPath(); c.arc(cx, cy, r * 0.92, 0, TAU); c.stroke();
      c.strokeStyle = YELLOW; c.lineWidth = r * 0.1; c.beginPath(); c.arc(cx, cy, r * 0.8, a1 - 0.3, a1); c.stroke();
      c.strokeStyle = LINE; c.lineWidth = lw; c.beginPath(); c.arc(cx, cy, r * 0.75, a0, a1); c.stroke();
      c.beginPath(); for (let i = 0; i <= 20; i++) { const a = a0 + (a1 - a0) * i / 20, l = i % 5 ? 0.1 : 0.2; c.moveTo(cx + Math.cos(a) * r * 0.75, cy + Math.sin(a) * r * 0.75); c.lineTo(cx + Math.cos(a) * r * (0.75 - l), cy + Math.sin(a) * r * (0.75 - l)); } c.stroke();
      const a = a0 + (a1 - a0) * Math.max(0, Math.min(1, f));
      c.strokeStyle = ready ? YELLOW : ORANGE; c.lineWidth = r * 0.09; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - Math.cos(a) * r * 0.15, cy - Math.sin(a) * r * 0.15); c.lineTo(cx + Math.cos(a) * r * 0.68, cy + Math.sin(a) * r * 0.68); c.stroke(); c.lineCap = 'butt';
      c.fillStyle = LINE; c.beginPath(); c.arc(cx, cy, r * 0.1, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(cx, cy, r * 0.04, 0, TAU); c.fill();
    }
    function wrap(c, str, maxW) { const out = []; let line = ''; for (const w of str.split(' ')) { const tr = line ? line + ' ' + w : w; if (line && c.measureText(tr).width > maxW) { out.push(line); line = w; } else line = tr; } if (line) out.push(line); return out; }

    // my station, and what my button is doing: an instrument panel in the sheet's own margin
    function station(c, W, H, u, top, f, s, me, t) {
      const my = s.U.find((q) => q.id === me.pid); if (!my) return;
      const T = s.T, col = my.ti >= 0 ? GUNC[my.ti % GUNC.length] : my.k === 'shield' ? CYAN : YELLOW;
      const maxCd = K.GUN_CD * (1 + K.GUN_MORE * (s.guns - 1));
      const ready = my.k === 'pilot' ? 1 - T.sc : my.k === 'shield' ? 1 - T.sh.cd : 1 - Math.min(1, my.cd / maxCd), ok = ready >= 0.999;
      const job = G.JOBS[my.k], cut = job.indexOf(':'), name = job.slice(0, cut).toUpperCase(), how = job.slice(cut + 1).trim().toUpperCase();
      const act = G.KEYS[my.k].toUpperCase(), idx = s.U.indexOf(my) + 1, lw = Math.max(2, u * 0.07);
      if (f.ox >= u * 4.2) {                          // wide margins (a phone held sideways): a panel each side
        const pw = f.ox - u * 0.6, lx0 = u * 0.3, y0 = top + u * 0.35, cxL = lx0 + pw / 2;
        let ph = u * 3.3;
        c.font = '700 ' + Math.round(u * 0.46) + 'px ' + MONO; const lines = wrap(c, how, pw - u * 0.5); ph += lines.length * u * 0.56;
        const rows = Math.min(s.U.length, Math.max(0, Math.floor((H - u * 6.9 - (y0 + ph)) / (u * 0.6)))), mh = rows > 1 ? u * 0.95 + rows * u * 0.6 : 0;
        plate(c, lx0, y0, pw, ph + mh, PANEL, LINE, lw);
        mono(c, 'STATION ' + String(idx).padStart(2, '0'), cxL, y0 + u * 0.55, u * 0.4, CYAN);
        c.strokeStyle = la(0.5); c.lineWidth = 1; c.beginPath(); c.moveTo(lx0 + lw * 2, y0 + u * 0.95); c.lineTo(lx0 + pw - lw * 2, y0 + u * 0.95); c.stroke();
        c.font = '900 ' + Math.round(u * 1.25) + 'px ' + STEN; const nw = c.measureText(name).width, npx = u * 1.25 * Math.min(1, (pw - u * 0.6) / nw);
        sten(c, name, cxL, y0 + u * 1.8, npx, col, PANEL);
        c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(lx0 + u * 0.35, y0 + u * 2.6); c.lineTo(lx0 + pw - u * 0.35, y0 + u * 2.6); c.stroke();
        lines.forEach((ln, i) => mono(c, ln, cxL, y0 + u * 3.15 + i * u * 0.56, u * 0.46, LINE));
        if (mh) {                                     // crew manifest
          const my0 = y0 + ph; c.strokeStyle = la(0.5); c.lineWidth = 1; c.beginPath(); c.moveTo(lx0 + lw * 2, my0); c.lineTo(lx0 + pw - lw * 2, my0); c.stroke();
          mono(c, 'CREW MANIFEST', cxL, my0 + u * 0.4, u * 0.34, CYAN);
          for (let i = 0; i < rows; i++) {
            const q = s.U[i], yy = my0 + u * 0.75 + i * u * 0.6 + u * 0.26, mine = q === my, qc = q.ti >= 0 ? GUNC[q.ti % GUNC.length] : q.k === 'shield' ? CYAN : YELLOW;
            if (mine) { c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(lx0 + lw * 2, yy - u * 0.28, pw - lw * 4, u * 0.56); }
            c.fillStyle = qc; c.fillRect(lx0 + u * 0.3, yy - u * 0.16, u * 0.32, u * 0.32);
            c.save(); c.beginPath(); c.rect(lx0, yy - u * 0.3, pw - u * 0.2, u * 0.6); c.clip();
            mono(c, (q.k === 'gunner' ? 'GUN ' + (q.ti + 1) : q.k.toUpperCase()) + ' ' + String(me.who(q.id).name).toUpperCase(), lx0 + u * 0.8, yy + u * 0.02, u * 0.4, mine ? '#fff' : la(0.8), 'left'); c.restore();
          }
        }
        // right: the gauge for my button
        const rx0 = W - f.ox + u * 0.3, cxR = rx0 + pw / 2, gr = Math.min(pw * 0.4, u * 2.1), gh = gr * 2 + u * 3.3;
        plate(c, rx0, y0, pw, gh, PANEL, LINE, lw);
        mono(c, 'GAUGE ' + String(idx).padStart(2, '0') + ' - ' + act, cxR, y0 + u * 0.55, Math.min(u * 0.4, pw / (act.length + 11) * 1.6), CYAN);
        c.strokeStyle = la(0.5); c.lineWidth = 1; c.beginPath(); c.moveTo(rx0 + lw * 2, y0 + u * 0.95); c.lineTo(rx0 + pw - lw * 2, y0 + u * 0.95); c.stroke();
        dial(c, cxR, y0 + u * 1.3 + gr, gr, ready, ok);
        mono(c, Math.round(ready * 100) + '%', cxR, y0 + u * 1.3 + gr * 1.55, gr * 0.3, LINE);
        const ly = y0 + u * 1.75 + gr * 2, lh = u * 1.2, blink = ok && Math.sin(t * 8) > 0;
        c.fillStyle = ok ? YELLOW : INK; c.fillRect(rx0 + u * 0.35, ly, pw - u * 0.7, lh); c.strokeStyle = ok ? (blink ? '#fff' : ORANGE) : la(0.5); c.lineWidth = lw * (ok ? 1.6 : 1); c.strokeRect(rx0 + u * 0.35, ly, pw - u * 0.7, lh);
        sten(c, ok ? 'READY' : my.k === 'gunner' || my.k === 'captain' ? 'RELOAD' : 'CHARGING', cxR, ly + lh * 0.54, u * 0.8, ok ? INK : la(0.6), ok ? YELLOW : INK);
      } else {                                        // narrow margins: one strip under the sheet
        const sheetBot = top + f.oy + g.h * f.ts, bh = u * 2.1, by = Math.min(H - bh - u * 0.2, Math.max(sheetBot + u * 0.4, H - bh - u * 0.2 - Math.max(0, (H - sheetBot - bh) * 0.6)));
        const bw = Math.min(W - u * 0.6, u * 17), bx = (W - bw) / 2;
        plate(c, bx, by, bw, bh, PANEL, LINE, lw);
        dial(c, bx + bh * 0.5 + u * 0.1, by + bh / 2, bh * 0.42, ready, ok);
        const tx = bx + bh + u * 0.3;
        sten(c, name, tx, by + u * 0.72, u * 0.95, col, PANEL, 'left');
        c.font = '700 ' + Math.round(u * 0.42) + 'px ' + MONO; const hw = bw - bh - u * 3.6; let ln = how; while (ln.length > 4 && c.measureText(ln).width > hw) ln = ln.slice(0, -1);
        mono(c, ln, tx, by + u * 1.55, u * 0.42, LINE, 'left');
        const lx1 = bx + bw - u * 3.1; c.fillStyle = ok ? YELLOW : INK; c.fillRect(lx1, by + u * 0.3, u * 2.8, u * 0.9); c.strokeStyle = ok ? '#fff' : la(0.5); c.lineWidth = lw; c.strokeRect(lx1, by + u * 0.3, u * 2.8, u * 0.9);
        sten(c, ok ? 'READY' : 'WAIT', lx1 + u * 1.4, by + u * 0.78, u * 0.66, ok ? INK : la(0.6), ok ? YELLOW : INK);
      }
    }

    function hud(c, W, H, u, s, t) {
      const T = s.T, k = T.hp / T.max, kk = Math.min(1, (W - u * 1.4) / (u * 19.4)), su = u * kk, y0 = u * 0.2, bh = u * 1.12, lw = Math.max(2, u * 0.07), mid = y0 + bh / 2;
      // hull integrity
      const pw = su * 8.4, px0 = u * 0.4, low = k <= 0.25, hc = low ? (Math.sin(t * 12) > 0 ? RED : YELLOW) : k <= 0.5 ? YELLOW : ORANGE;
      plate(c, px0, y0, pw, bh, PANEL, LINE, lw);
      sten(c, 'TITAN', px0 + su * 1.25, mid + u * 0.03, su * 0.72, LINE, PANEL);
      const nx = px0 + pw - su * 1.9; c.strokeStyle = LINE; c.lineWidth = 1; c.beginPath(); c.moveTo(px0 + su * 2.4, y0); c.lineTo(px0 + su * 2.4, y0 + bh); c.moveTo(nx, y0); c.lineTo(nx, y0 + bh); c.stroke();
      const bx = px0 + su * 2.7, bw = nx - bx - su * 0.3, bby = y0 + bh * 0.46, bbh = bh * 0.34;
      mono(c, 'HULL INTEGRITY', bx, y0 + bh * 0.27, su * 0.3, CYAN, 'left');
      c.fillStyle = INK; c.fillRect(bx, bby, bw, bbh); c.fillStyle = hc; c.fillRect(bx, bby, bw * Math.max(0, Math.min(1, k)), bbh);
      c.fillStyle = PANEL; for (let i = 1; i < 10; i++) c.fillRect(bx + bw * i / 10 - 1, bby, 2, bbh);
      c.strokeStyle = LINE; c.lineWidth = Math.max(1, u * 0.04); c.strokeRect(bx, bby, bw, bbh);
      c.beginPath(); for (let i = 0; i <= 10; i++) { c.moveTo(bx + bw * i / 10, bby + bbh); c.lineTo(bx + bw * i / 10, bby + bbh + bh * (i % 5 ? 0.07 : 0.13)); } c.stroke();
      sten(c, String(T.hp), nx + su * 0.95, mid + u * 0.03, su * 0.8, low ? hc : '#fff', PANEL);
      // revision stamp
      { const str = k > 0.5 ? 'REV A' : k > 0.25 ? 'REV B - DAMAGED' : 'REV C - CRITICAL', col = k > 0.5 ? CYAN : k > 0.25 ? ORANGE : RED, px = su * 0.34;
        c.save(); c.translate(px0 + su * 1.25, y0 + bh + px * 0.25); c.rotate(-0.07); c.font = '700 ' + Math.round(px) + 'px ' + MONO; const w = c.measureText(str).width + px;
        c.fillStyle = DESK; c.fillRect(-w / 2, -px * 0.7, w, px * 1.4); c.strokeStyle = col; c.lineWidth = Math.max(1.5, px * 0.14); c.strokeRect(-w / 2, -px * 0.7, w, px * 1.4); mono(c, str, 0, px * 0.05, px, col); c.restore(); }
      // hero lives
      const lw2 = su * 6.4, lx = W - lw2 - u * 0.4, red = s.lives <= 2;
      plate(c, lx, y0, lw2, bh, PANEL, YELLOW, lw);
      sten(c, 'HERO LIVES', lx + su * 2.35, mid + u * 0.03, su * 0.66, YELLOW, PANEL);
      c.strokeStyle = YELLOW; c.lineWidth = 1; c.beginPath(); c.moveTo(lx + su * 4.6, y0); c.lineTo(lx + su * 4.6, y0 + bh); c.stroke();
      if (red) { c.fillStyle = RED; c.fillRect(lx + su * 4.6, y0 + lw / 2, lw2 - su * 4.6 - lw / 2, bh - lw); }
      sten(c, String(s.lives), lx + su * 5.5, mid + u * 0.03, su * 0.9, '#fff', red ? RED : PANEL);
      // the clock: a dial and stencilled digits
      const hot = s.time <= 10, z = hot ? 1 + 0.1 * Math.abs(Math.sin(t * 6.3)) : 1, tw = su * 3.9 * z, th = bh * z;
      let tx = W / 2; if (tx - tw / 2 < px0 + pw + u * 0.2 || tx + tw / 2 > lx - u * 0.2) tx = (px0 + pw + lx) / 2;
      const bg = hot ? RED : PANEL;
      plate(c, tx - tw / 2, mid - th / 2, tw, th, bg, LINE, lw);
      const dr = th * 0.3, dx = tx - tw / 2 + th * 0.5, fr = Math.max(0, Math.min(1, s.time / (s.total || K.TIME)));
      c.fillStyle = INK; c.beginPath(); c.arc(dx, mid, dr, 0, TAU); c.fill();
      c.fillStyle = hot ? '#fff' : CYAN; c.beginPath(); c.moveTo(dx, mid); c.arc(dx, mid, dr, -Math.PI / 2, -Math.PI / 2 + TAU * fr); c.closePath(); c.fill();
      c.strokeStyle = LINE; c.lineWidth = Math.max(1.5, u * 0.05); c.beginPath(); c.arc(dx, mid, dr, 0, TAU); c.stroke();
      c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.moveTo(dx + Math.cos(a) * dr, mid + Math.sin(a) * dr); c.lineTo(dx + Math.cos(a) * dr * 1.22, mid + Math.sin(a) * dr * 1.22); } c.lineWidth = 1; c.stroke();
      sten(c, D.clock(s.time), tx + th * 0.38, mid + u * 0.03, th * 0.74, '#fff', bg);
    }

    function draw(c, W, H, s, me, t, dt) {
      const crewView = me.role === 'solo' || me.spy;
      const u = Math.min(W, H) / (me.screen ? 15 : 18), top = u * 1.5, f = D.fit(W, H - top, g.w, g.h), ts = f.ts, T = s.T;
      if (!sheet || sheetTs !== ts) { sheet = bakeSheet(ts); sheetTs = ts; }
      if (!body || bodyTs !== ts) { body = bakeTitan(ts); bodyTs = ts; }
      if (!desk || deskKey !== W + 'x' + H + me.screen) { desk = bakeDesk(W, H, u, f, top, !!me.screen); deskKey = W + 'x' + H + me.screen; }
      // ---- bookkeeping
      parts.step(dt);
      shake = Math.max(0, shake - dt * 2.5); flash = Math.max(0, flash - dt * 3);
      for (let i = fx.length - 1; i >= 0; i--) { fx[i].age += dt; if (fx[i].age >= fx[i].life) fx.splice(i, 1); }
      for (const q of scorch) q.age += dt;
      if (lx !== null) { const dx = T.x - lx, dy = T.y - ly, d = Math.hypot(dx, dy); if (d < 2) { walk += d; if (d > 0.002) { mvx += (dx / d - mvx) * 0.2; mvy += (dy / d - mvy) * 0.2; } moving += ((d > 0.004 ? 1 : 0) - moving) * Math.min(1, dt * 8); } }
      lx = T.x; ly = T.y; last.x = T.x; last.y = T.y;
      if (T.hp / T.max <= 0.25 && t > curlAt) { curlAt = t + 0.22; add({ k: 'curl', x: T.x + (Math.random() - 0.5) * 1.6, y: T.y - 0.4, life: 1.3 }); }

      c.drawImage(desk, 0, 0);
      c.save();
      c.translate(f.ox + (Math.random() - 0.5) * shake * ts, top + f.oy + (Math.random() - 0.5) * shake * ts);
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(ts * 0.14, ts * 0.14, g.w * ts, g.h * ts);
      c.drawImage(sheet, 0, 0);
      drawFx(c, ts, true);
      titan(c, s, me, ts, t, crewView);
      // cannonballs: an orange shot on a plotted dashed trajectory
      const seen = new Set();
      for (const q of s.B) {
        seen.add(q.id); let tr = trail.get(q.id); if (!tr) { tr = { x: q.x, y: q.y }; trail.set(q.id, tr); }
        const x = q.x * ts, y = q.y * ts, dx = q.x - tr.x, dy = q.y - tr.y, d = Math.hypot(dx, dy) || 1, L = Math.min(d, 4.5);
        c.strokeStyle = ORANGE; c.lineWidth = Math.max(1.5, ts * 0.06); c.setLineDash([ts * 0.26, ts * 0.18]); c.beginPath(); c.moveTo(x - dx / d * L * ts, y - dy / d * L * ts); c.lineTo(x, y); c.stroke(); c.setLineDash([]);
        c.strokeStyle = 'rgba(255,106,19,0.55)'; c.lineWidth = Math.max(1, ts * 0.035); c.beginPath(); c.arc(x, y, K.BALL_R * ts, 0, TAU); c.stroke();
        c.fillStyle = ORANGE; c.strokeStyle = INK; c.lineWidth = ts * 0.08; c.beginPath(); c.arc(x, y, ts * 0.32, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, ts * 0.04); c.beginPath(); c.arc(x, y, ts * 0.39, 0, TAU); c.stroke();
        c.strokeStyle = INK; c.lineWidth = Math.max(1, ts * 0.05); c.beginPath(); c.moveTo(x - ts * 0.2, y); c.lineTo(x + ts * 0.2, y); c.moveTo(x, y - ts * 0.2); c.lineTo(x, y + ts * 0.2); c.stroke();
      }
      for (const id of trail.keys()) if (!seen.has(id)) trail.delete(id);
      // bolts: a hex bolt on a dashed line, with the compass arc it was thrown on
      for (const q of s.Z) {
        const x = q.x * ts, y = q.y * ts, a = Math.atan2(T.y - q.y, T.x - q.x), ca = Math.cos(a), sa = Math.sin(a);
        c.strokeStyle = LINE; c.lineWidth = Math.max(1.5, ts * 0.05); c.setLineDash([ts * 0.16, ts * 0.13]); c.beginPath(); c.moveTo(x - ca * ts * 1.5, y - sa * ts * 1.5); c.lineTo(x, y); c.stroke(); c.setLineDash([]);
        c.beginPath(); c.arc(x - ca * ts * 1.1, y - sa * ts * 1.1, ts * 0.8, a - 0.55, a + 0.55); c.stroke();
        c.strokeStyle = INK; c.lineWidth = ts * 0.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + ca * ts * 0.42, y + sa * ts * 0.42); c.stroke();
        c.strokeStyle = '#fff'; c.lineWidth = ts * 0.1; c.stroke(); c.lineCap = 'butt';
        c.fillStyle = YELLOW; c.strokeStyle = INK; c.lineWidth = ts * 0.06; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos(t * 10 + i / 6 * TAU) * ts * 0.22, y + Math.sin(t * 10 + i / 6 * TAU) * ts * 0.22); c.closePath(); c.fill(); c.stroke();
      }
      for (const h of s.H.slice().sort((a, b) => a.y - b.y)) {
        const w = me.who(h.id), x = h.x * ts, y = h.y * ts, you = !me.screen && h.id === me.pid;
        // the ring of colour each Hero stands in
        if (!h.o) {
          c.fillStyle = w.col; c.globalAlpha = 0.28; c.beginPath(); c.ellipse(x, y, ts * 0.62, ts * 0.4, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
          c.strokeStyle = w.col; c.lineWidth = ts * 0.07; if (h.sf) c.setLineDash([ts * 0.14, ts * 0.1]); c.beginPath(); c.ellipse(x, y, ts * 0.62, ts * 0.4, 0, 0, TAU); c.stroke(); c.setLineDash([]);
        }
        hero(c, x, y + ts * 0.12, ts * 0.42, w.col, { a: h.a, sp: h.sp / 5, bot: w.bot, seed: w.slot, lying: !!h.o, alpha: h.sf && !h.o && Math.sin(t * 30) > 0 ? 0.5 : 1 }, t);
        if (h.o) {                                    // scribbled out
          c.strokeStyle = RED; c.lineWidth = ts * 0.09; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
          for (let i = 0; i < 7; i++) c.lineTo(x - ts * 0.7 + i / 6 * ts * 1.4, y - ts * 0.15 + (i % 2 ? -1 : 1) * ts * (0.25 + 0.15 * D.hash(w.slot + 3, i)));
          c.stroke(); c.lineCap = 'butt';
          for (let i = 0; i < 3; i++) { const sx = x + Math.cos(t * 4 + i * 2.1) * ts * 0.6, sy = y - ts * 0.75 + Math.sin(t * 4 + i * 2.1) * ts * 0.14; c.strokeStyle = YELLOW; c.lineWidth = ts * 0.06; c.beginPath(); for (let q = 0; q < 3; q++) { const a = q / 3 * Math.PI + t * 3; c.moveTo(sx - Math.cos(a) * ts * 0.12, sy - Math.sin(a) * ts * 0.12); c.lineTo(sx + Math.cos(a) * ts * 0.12, sy + Math.sin(a) * ts * 0.12); } c.stroke(); }
          continue;
        }
        tag(c, x, y - ts * 1.62, you ? 'YOU' : w.name, w.col, Math.max(11, ts * (me.screen ? .42 : .32)), you);
      }
      parts.draw(c, ts);
      drawFx(c, ts, false);
      c.restore();
      if (flash > 0) { c.fillStyle = 'rgba(255,255,255,' + flash * 0.25 + ')'; c.fillRect(0, 0, W, H); }

      // ---- HUD
      hud(c, W, H, u, s, t);
      if (me.role === 'solo' && !me.spy) station(c, W, H, u, top, f, s, me, t);
      else if (!me.screen) {
        const str = 'NOTE: GET ROUND THE SHIELD. A THROWS AT THE TITAN.', px = Math.min(u * 0.44, W / str.length * 1.5);
        c.font = '700 ' + Math.round(px) + 'px ' + MONO; const w = c.measureText(str).width + px * 1.4;
        plate(c, W / 2 - w / 2, H - u * 0.6 - px * 0.9, w, px * 1.8, PANEL, LINE, Math.max(1.5, u * 0.05)); mono(c, str, W / 2, H - u * 0.6 + px * 0.05, px, LINE);
      }
    }

    function event(e, me) {
      switch (e.k) {
        case 'fire': me.sfx('fire'); add({ k: 'splat', x: e.x, y: e.y, col: ORANGE, n: 7, s: 0.9, life: 0.28 }); break;
        case 'boom': me.sfx('impact'); add({ k: 'burn', x: e.x, y: e.y, s: 0.24, life: 4 }); add({ k: 'blot', x: e.x, y: e.y, col: ORANGE, s: 0.7, life: 0.3 }); add({ k: 'splat', x: e.x, y: e.y, col: YELLOW, n: 10, s: 1.3, life: 0.4 }); parts.burst(e.x, e.y, 8, { col: [INK, ORANGE], v: 5, size: 0.1, life: 0.4 }); break;
        case 'throw': if (e.id === me.pid || me.screen) me.sfx('bolt'); break;
        case 'clank': me.sfx('clank'); add({ k: 'splat', x: e.x, y: e.y, col: '#fff', n: 9, s: 1.1, life: 0.32 }); parts.burst(e.x, e.y, 6, { col: [YELLOW, '#fff'], v: 5, size: 0.09, life: 0.35 });
          { const sa = Math.atan2(e.y - last.y, e.x - last.x), sd = K.TR * (0.5 + Math.random() * 0.22); scorch.push({ x: Math.cos(sa) * sd, y: Math.sin(sa) * sd, s: 0.09 + Math.random() * 0.06, seed: (Math.random() * 1e4) | 0, age: 0 }); if (scorch.length > 7) scorch.shift(); }
          shake = Math.max(shake, 0.12); if (me.role === 'solo') me.buzz(30); break;
        case 'block': me.sfx('block'); add({ k: 'compass', x: e.x, y: e.y, a: Math.atan2(e.y - last.y, e.x - last.x), life: 0.35 }); break;
        case 'full': me.sfx('power'); break;
        case 'windup': me.sfx('windup'); break;
        case 'stomp': me.sfx('stomp'); shake = 0.6; flash = 1; add({ k: 'rings', x: e.x, y: e.y, life: 0.7 }); add({ k: 'ghost', x: e.x, y: e.y, life: 4 }); me.buzz(120); break;
        case 'out': me.sfx('grab'); add({ k: 'stamp', x: e.x, y: e.y - 1.2, str: 'FLATTENED!', col: RED, s: 0.8, rot: -0.12 + Math.random() * 0.24, life: 1.2 }); add({ k: 'splat', x: e.x, y: e.y, col: RED, n: 12, s: 1.5, life: 0.45 }); if (e.id === me.pid) me.buzz(300); break;
        case 'back': me.sfx('revive'); add({ k: 'datum', x: e.x, y: e.y, life: 0.6 }); break;
        case 'tick': me.sfx('tick', 1, e.n); break;
        case 'timeup': me.sfx('horn'); break;
      }
    }
    return { draw, event, music: 'titan' };
  }
  RP.VIEWS.titan = { create };
})();
