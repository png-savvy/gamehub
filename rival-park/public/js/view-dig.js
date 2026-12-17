// Rival Park - SAND SECRETS (pictures). The big screen shows only sand, holes and flares.
// A Lookout's phone also shows what is buried: relics, curses, or (with two Lookouts) just one of the two.
// Look: an archaeologist's field journal. The ruin is a hand-drawn survey map on papyrus (ink lines, hatching,
// watercolour washes); the HUD is luggage tags, wax seals and tally marks lying on the leather desk around it.
(function () {
  'use strict';
  const TAU = Math.PI * 2, G = RP.GAMES.dig, g = G.MAP, K = G.K;
  const CX = 18.5, CY = 10.5, GW = g.w, GH = g.h;
  const GRID_REF = false;                           // lettered survey squares in the map margin (set false to drop them)
  // ---- the palette: papyrus, sepia ink, four watercolours, red ink, signal vermilion
  const INK = '#3b2616', MANILA = '#ead7a6', CARD = '#f1e3bd', LINEN = '#f7f2e3', HELMET = '#f4ead0',
    OCHRE = '#c98a2b', GOLD = '#f2b82e', TERRA = '#b5532f', TURQ = '#5fa39a', LAPIS = '#2f4f93', RED = '#b3261e', SEAL = '#9c1f1f', DESK = '#2a1b12';
  const FL = [{ col: '#ea4a1f', core: '#ffd447', rgb: '234,74,31' }, { col: '#2b59c9', core: '#9be8dc', rgb: '43,89,201' }];
  const TYPE = '"Courier New", Courier, monospace', HAND = 'Georgia, "Times New Roman", serif';

  const mk = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ell = (c, x, y, rx, ry, rot) => { c.beginPath(); c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); };
  // typewriter (default) or pen (o.hand) lettering
  function T(c, str, x, y, px, fill, o) {
    o = o || {};
    c.font = (o.hand ? 'italic ' : '') + 'bold ' + Math.max(1, px).toFixed(1) + 'px ' + (o.hand ? HAND : TYPE);
    c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
    if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.sw || Math.max(2.5, px * 0.22); c.strokeStyle = o.stroke; c.strokeText(str, x, y); }
    c.fillStyle = fill; c.fillText(str, x, y);
  }
  // lettering inside a canvas that is scaled to tile units
  function bT(c, str, x, y, size, fill, o) { c.save(); c.translate(x, y); if (o && o.rot) c.rotate(o.rot); c.scale(size / 40, size / 40); T(c, str, 0, 0, 40, fill, o); c.restore(); }
  // a pen line that wavers a little (added to the current path)
  function wl(c, R, x1, y1, x2, y2, amp) {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(1, Math.round(L / 0.7)), nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
    c.moveTo(x1, y1);
    for (let i = 1; i <= n; i++) { const f = i / n, d = i < n ? (R() - 0.5) * amp : 0; c.lineTo(x1 + (x2 - x1) * f + nx * d, y1 + (y2 - y1) * f + ny * d); }
  }
  function blob(c, R, x, y, r, n, amp) { c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * (1 - amp / 2 + R() * amp); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.92); } c.closePath(); }

  // ================================================================= the papyrus sheet (drawn once per size)
  const inW = (x, y) => x >= 1 && x <= GW - 2 && y >= 1 && y <= GH - 2 && g.solid(x, y);
  function bakeSheet(ts, dpr) {
    const cv = document.createElement('canvas'), k = ts * dpr;
    cv.width = Math.ceil(GW * k); cv.height = Math.ceil(GH * k);
    const c = cv.getContext('2d'), R = mk(7);
    c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round';
    // torn edge
    const pts = [], d = () => 0.1 + R() * 0.15 + (R() < 0.05 ? 0.14 : 0);
    for (let x = 0.3; x < GW - 0.3; x += 0.42) pts.push([x, d()]);
    for (let y = 0.3; y < GH - 0.3; y += 0.42) pts.push([GW - d(), y]);
    for (let x = GW - 0.3; x > 0.3; x -= 0.42) pts.push([x, GH - d()]);
    for (let y = GH - 0.3; y > 0.3; y -= 0.42) pts.push([d(), y]);
    const paper = () => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
    c.save(); c.translate(0.05, 0.09); paper(); c.fillStyle = 'rgba(0,0,0,0.55)'; c.fill(); c.restore();
    c.save(); paper(); c.clip();
    const gr = c.createRadialGradient(GW / 2, GH / 2, 2, GW / 2, GH / 2, GW * 0.62);
    gr.addColorStop(0, '#f0e2bb'); gr.addColorStop(0.65, '#e6d2a1'); gr.addColorStop(1, '#d3b77f');
    c.fillStyle = gr; c.fillRect(0, 0, GW, GH);
    // papyrus is two layers of reed strips laid across each other
    const strip = () => (R() < 0.5 ? 'rgba(120,80,30,' + (0.01 + R() * 0.035) + ')' : 'rgba(255,246,214,' + (0.02 + R() * 0.05) + ')');
    for (let x = 0; x < GW;) { const w = 0.45 + R() * 0.8; c.fillStyle = strip(); c.fillRect(x, 0, w, GH); x += w; }
    for (let y = 0; y < GH;) { const w = 0.45 + R() * 0.8; c.fillStyle = strip(); c.fillRect(0, y, GW, w); y += w; }
    c.lineWidth = 0.02;
    for (let i = 0; i < 3200; i++) {
      const x = R() * GW, y = R() * GH, L = 0.4 + R() * 2.4, hz = i % 3 > 0;
      c.strokeStyle = R() < 0.6 ? 'rgba(110,72,28,' + (0.04 + R() * 0.09) + ')' : 'rgba(255,248,222,' + (0.08 + R() * 0.14) + ')';
      c.beginPath(); c.moveTo(x, y); if (hz) c.lineTo(x + L, y + (R() - 0.5) * 0.06); else c.lineTo(x + (R() - 0.5) * 0.06, y + L * 0.7); c.stroke();
    }
    for (let i = 0; i < 900; i++) { c.fillStyle = 'rgba(95,60,22,' + (0.06 + R() * 0.16) + ')'; c.beginPath(); c.arc(R() * GW, R() * GH, 0.015 + R() * 0.03, 0, TAU); c.fill(); }
    for (let i = 0; i < 5; i++) {                  // tea and lamp-oil stains
      const bx = R() * GW, by = R() * GH;
      for (let j = 0; j < 4; j++) {
        const x = bx + (R() - 0.5) * 3.5, y = by + (R() - 0.5) * 2, r = 1 + R() * 2, s = c.createRadialGradient(x, y, 0, x, y, r);
        s.addColorStop(0, 'rgba(140,92,34,0.07)'); s.addColorStop(0.6, 'rgba(140,92,34,0.05)'); s.addColorStop(1, 'rgba(140,92,34,0)');
        c.fillStyle = s; c.save(); c.translate(x, y); c.scale(1.5, 0.8); c.translate(-x, -y); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore();
      }
    }
    for (const fx of [GW / 3, GW * 2 / 3]) { c.fillStyle = 'rgba(90,55,20,0.10)'; c.fillRect(fx, 0, 0.05, GH); c.fillStyle = 'rgba(255,250,228,0.22)'; c.fillRect(fx + 0.05, 0, 0.05, GH); }
    paper(); c.strokeStyle = 'rgba(120,70,20,0.16)'; c.lineWidth = 0.9; c.stroke(); c.strokeStyle = 'rgba(105,60,18,0.3)'; c.lineWidth = 0.22; c.stroke();

    // ---- survey squares, pencilled in lapis
    const ink = (a) => 'rgba(59,38,22,' + a + ')';
    if (GRID_REF) {
      c.strokeStyle = 'rgba(47,79,147,0.2)'; c.lineWidth = 0.03; c.setLineDash([0.2, 0.16]);
      for (let i = 1; i < 7; i++) { c.beginPath(); c.moveTo(1 + i * 5, 1); c.lineTo(1 + i * 5, GH - 1); c.stroke(); }
      for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(1, 1 + i * 4.75); c.lineTo(GW - 1, 1 + i * 4.75); c.stroke(); }
      c.setLineDash([]);
      for (let i = 0; i < 7; i++) bT(c, 'ABCDEFG'[i], 3.5 + i * 5, 0.56, 0.44, 'rgba(47,79,147,0.85)');
      for (let i = 0; i < 4; i++) { bT(c, String(i + 1), 0.55, 3.4 + i * 4.75, 0.44, 'rgba(47,79,147,0.85)'); bT(c, String(i + 1), GW - 0.55, 3.4 + i * 4.75, 0.44, 'rgba(47,79,147,0.85)'); }
    }
    // ---- dunes: contour arcs with stipple in their lee, and long wind ripples
    for (let i = 0; i < 8; i++) {
      const x = 2 + R() * (GW - 8), y = 1.6 + R() * (GH - 3.2), L = 2.5 + R() * 4, ph = R() * 6;
      c.strokeStyle = ink(0.13 + R() * 0.08); c.lineWidth = 0.028; c.beginPath();
      for (let j = 0; j <= 14; j++) c.lineTo(x + L * j / 14, y + Math.sin(ph + j * 0.7) * 0.1);
      c.stroke();
    }
    const dunes = [];
    for (let i = 0; i < 90 && dunes.length < 9; i++) {
      const x = 2.5 + R() * (GW - 5), y = 2.5 + R() * (GH - 5), rr = 1.3 + R() * 1.7, a0 = Math.PI * (1.05 + R() * 0.35), span = 1.5 + R() * 0.9;
      if (Math.hypot(x - CX, y - CY) < 4.6 || Math.hypot(x - CX, y - CY - 4.2) < 3.6) continue;
      let clash = dunes.some((q) => Math.hypot(q[0] - x, q[1] - y) < 5); for (let yy = Math.floor(y - rr * 0.7); yy <= y + 0.5 && !clash; yy++) for (let xx = Math.floor(x - rr - 0.6); xx <= x + rr + 0.6; xx++) if (inW(xx, yy)) { clash = true; break; }
      if (clash) continue;
      dunes.push([x, y]);
      for (let q = 0; q < 3; q++) {
        const r1 = rr * (1 - q * 0.24), ox = x + q * 0.25, oy = y + q * 0.12;
        c.strokeStyle = ink(0.55 - q * 0.13); c.lineWidth = 0.055 - q * 0.012; c.beginPath();
        for (let j = 0; j <= 16; j++) { const a = a0 + span * j / 16, w = 1 + Math.sin(j * 1.1 + i) * 0.04; c.lineTo(ox + Math.cos(a) * r1 * w, oy + Math.sin(a) * r1 * 0.62 * w); }
        c.stroke();
      }
      for (let j = 0; j < 70; j++) {
        const a = a0 + span * R(), q = Math.pow(R(), 1.8), r1 = rr * (1.03 + q * 0.42);
        c.fillStyle = ink(0.55 * (1 - q)); c.beginPath(); c.arc(x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.62, 0.032, 0, TAU); c.fill();
      }
    }
    // ---- the camp: a wash of faded turquoise inside a dashed ring, tent sketched at its heart
    const cg = c.createRadialGradient(CX, CY, 0.3, CX, CY, K.CAMP);
    cg.addColorStop(0, 'rgba(95,163,154,0.10)'); cg.addColorStop(0.8, 'rgba(95,163,154,0.26)'); cg.addColorStop(1, 'rgba(95,163,154,0.42)');
    c.fillStyle = cg; c.beginPath(); c.arc(CX, CY, K.CAMP, 0, TAU); c.fill();
    c.strokeStyle = '#2f6f68'; c.lineWidth = 0.07; c.setLineDash([0.32, 0.22]); c.beginPath(); c.arc(CX, CY, K.CAMP, 0, TAU); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(47,111,104,0.4)'; c.lineWidth = 0.025; c.beginPath(); c.arc(CX, CY, K.CAMP - 0.14, 0, TAU); c.stroke();
    bT(c, 'CAMP', CX, CY - 1.72, 0.44, '#24544f');
    bT(c, 'safe ground', CX, CY + 1.78, 0.34, '#24544f', { hand: 1 });
    c.save(); c.translate(CX - 0.35, CY + 0.55);
    c.strokeStyle = ink(0.8); c.lineWidth = 0.03; c.beginPath(); c.moveTo(-0.62, -0.02); c.lineTo(-1.0, 0.08); c.moveTo(0.62, -0.02); c.lineTo(1.0, 0.08); c.stroke();
    c.fillStyle = LINEN; c.beginPath(); c.moveTo(-0.66, 0); c.lineTo(0, -0.98); c.lineTo(0, 0); c.closePath(); c.fill();
    c.fillStyle = '#d8c79c'; c.beginPath(); c.moveTo(0.66, 0); c.lineTo(0, -0.98); c.lineTo(0, 0); c.closePath(); c.fill();
    c.fillStyle = TERRA; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(-0.66, 0); c.lineTo(-0.5, 0); c.lineTo(0, -0.76); c.lineTo(0, -0.98); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0.66, 0); c.lineTo(0.5, 0); c.lineTo(0, -0.76); c.lineTo(0, -0.98); c.closePath(); c.fill(); c.globalAlpha = 1;
    c.fillStyle = ink(0.85); c.beginPath(); c.moveTo(0, -0.58); c.lineTo(-0.17, 0); c.lineTo(0.17, 0); c.closePath(); c.fill();
    c.strokeStyle = INK; c.lineWidth = 0.055; c.beginPath(); wl(c, R, -0.7, 0, 0, -1.0, 0.04); wl(c, R, 0, -1.0, 0.7, 0, 0.04); wl(c, R, -0.78, 0.01, 0.78, 0.01, 0.03); c.stroke();
    c.lineWidth = 0.04; c.beginPath(); c.moveTo(0, -1.0); c.lineTo(0, -1.28); c.stroke();
    c.fillStyle = TERRA; c.beginPath(); c.moveTo(0, -1.28); c.lineTo(0.3, -1.19); c.lineTo(0, -1.1); c.closePath(); c.fill(); c.stroke();
    c.restore();
    // ---- compass rose, south of the camp
    c.save(); c.translate(CX, CY + 3.75); c.scale(0.8, 0.8); c.globalAlpha = 0.62;
    c.strokeStyle = INK; c.lineWidth = 0.03; c.beginPath(); c.arc(0, 0, 1.0, 0, TAU); c.stroke(); c.lineWidth = 0.018; c.beginPath(); c.arc(0, 0, 0.86, 0, TAU); c.stroke();
    for (let i = 0; i < 32; i++) { const a = i * TAU / 32; c.beginPath(); c.moveTo(Math.cos(a) * 0.86, Math.sin(a) * 0.86); c.lineTo(Math.cos(a) * (i % 4 ? 0.93 : 1.0), Math.sin(a) * (i % 4 ? 0.93 : 1.0)); c.stroke(); }
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + (pass ? 0 : TAU / 8), L = pass ? 1.12 : 0.6, w = pass ? 0.17 : 0.11;
      c.save(); c.rotate(a);
      c.fillStyle = CARD; c.beginPath(); c.moveTo(0, -L); c.lineTo(w, 0); c.lineTo(0, 0); c.closePath(); c.fill();
      c.fillStyle = pass && i === 0 ? TERRA : pass ? LAPIS : INK; c.beginPath(); c.moveTo(0, -L); c.lineTo(-w, 0); c.lineTo(0, 0); c.closePath(); c.fill();
      c.strokeStyle = INK; c.lineWidth = 0.025; c.beginPath(); c.moveTo(0, -L); c.lineTo(w, 0); c.lineTo(-w, 0); c.closePath(); c.stroke();
      c.restore();
    }
    bT(c, 'N', 0, -1.36, 0.36, INK);
    c.restore();

    // ---- the ruins: plan drawings. A wash per building, diagonal poche hatching, wavering double outline.
    const seen = new Uint8Array(GW * GH), comps = [];
    for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
      if (!inW(x, y) || seen[y * GW + x]) continue;
      const cells = [], st = [[x, y]]; seen[y * GW + x] = 1;
      while (st.length) { const p = st.pop(); cells.push(p); for (const q of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = p[0] + q[0], ny = p[1] + q[1]; if (inW(nx, ny) && !seen[ny * GW + nx]) { seen[ny * GW + nx] = 1; st.push([nx, ny]); } } }
      comps.push(cells);
    }
    comps.forEach((cells, ci) => {
      let mx = 0, my = 0; for (const p of cells) { mx += p[0] + 0.5; my += p[1] + 0.5; } mx /= cells.length; my /= cells.length;
      const ns = my < CY ? 'north' : 'south', ew = mx < CX ? 'west' : 'east';
      let col = OCHRE, name = '';
      if (Math.abs(mx - CX) < 2.5 && Math.abs(my - CY) > 5) { col = LAPIS; name = ns + ' gate'; }
      else if (Math.abs(mx - CX) > 13) { col = OCHRE; name = ew + ' court'; }
      else if (cells.length >= 5) { col = (mx < CX) === (my < CY) ? TERRA : TURQ; name = my < CY ? (mx < CX ? 'granary' : 'shrine') : (mx < CX ? 'bath-house' : 'cistern'); }
      else col = ci % 2 ? TERRA : OCHRE;
      const body = () => { c.beginPath(); for (const p of cells) c.rect(p[0], p[1], 1, 1); };
      // cast shadow: the building's footprint slid down-right, as a flat sepia wash
      c.save(); c.translate(0.2, 0.24); body(); c.fillStyle = 'rgba(70,42,16,0.3)'; c.fill(); c.restore();
      body(); c.fillStyle = '#eee0b9'; c.fill();
      c.globalAlpha = col === LAPIS ? 0.5 : 0.62; c.fillStyle = col; c.fill(); c.globalAlpha = 0.3; c.strokeStyle = col; c.lineWidth = 0.2; c.stroke(); c.globalAlpha = 1;
      c.save(); body(); c.clip();
      for (const p of cells) for (let j = 0; j < 2; j++) { c.fillStyle = j ? 'rgba(255,246,216,0.2)' : 'rgba(60,30,10,0.13)'; blob(c, R, p[0] + R(), p[1] + R(), 0.3 + R() * 0.35, 9, 0.5); c.fill(); }
      c.strokeStyle = ink(0.42); c.lineWidth = 0.028;
      let x0 = 99, y0 = 99, x1 = 0, y1 = 0; for (const p of cells) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0] + 1); y1 = Math.max(y1, p[1] + 1); }
      c.beginPath(); for (let s = x0 - (y1 - y0); s < x1; s += 0.21) { c.moveTo(s, y1); c.lineTo(s + (y1 - y0), y0); } c.stroke();
      c.restore();
      // stone joints
      c.strokeStyle = ink(0.55); c.lineWidth = 0.03; c.beginPath();
      for (const p of cells) { if (inW(p[0] + 1, p[1])) wl(c, R, p[0] + 1, p[1] + 0.12, p[0] + 1, p[1] + 0.88, 0.04); if (inW(p[0], p[1] + 1)) wl(c, R, p[0] + 0.12, p[1] + 1, p[0] + 0.88, p[1] + 1, 0.04); }
      c.stroke();
      if (name) bT(c, name, (x0 + x1) / 2, my < CY ? y0 - 0.36 : y1 + 0.62, 0.36, ink(0.8), { hand: 1 });
    });
    // outlines: merged runs, drawn twice like a pen gone over, overshooting at the corners
    const runs = [];
    for (let y = 1; y < GH; y++) { let s = -1, side = 0; for (let x = 1; x <= GW - 1; x++) { const a = inW(x, y - 1), b = inW(x, y), e = a !== b ? (a ? 1 : 2) : 0; if (e !== side) { if (side) runs.push([s, y, x, y, side === 1]); s = x; side = e; } } }
    for (let x = 1; x < GW; x++) { let s = -1, side = 0; for (let y = 1; y <= GH - 1; y++) { const a = inW(x - 1, y), b = inW(x, y), e = a !== b ? (a ? 1 : 2) : 0; if (e !== side) { if (side) runs.push([x, s, x, y, side === 1]); s = y; side = e; } } }
    for (const r of runs) {
      const hz = r[1] === r[3], o = 0.1;
      c.strokeStyle = INK; c.lineWidth = r[4] ? 0.085 : 0.06; c.beginPath(); wl(c, R, r[0] - (hz ? o : 0), r[1] - (hz ? 0 : o), r[2] + (hz ? o : 0), r[3] + (hz ? 0 : o), 0.05); c.stroke();
      c.strokeStyle = ink(0.55); c.lineWidth = 0.028; c.beginPath(); wl(c, R, r[0] - (hz ? o * 1.6 : 0.03), r[1] - (hz ? 0.03 : o * 1.6), r[2] + (hz ? o * 1.4 : 0.03), r[3] + (hz ? 0.03 : o * 1.4), 0.07); c.stroke();
    }
    // ---- neatline: a checked scale border where the sand ends
    c.fillStyle = 'rgba(70,42,16,0.07)'; c.fillRect(0, 0, GW, 1); c.fillRect(0, GH - 1, GW, 1); c.fillRect(0, 1, 1, GH - 2); c.fillRect(GW - 1, 1, 1, GH - 2);
    c.fillStyle = INK;
    for (let i = 0; i < GW - 2; i += 2) { c.fillRect(1 + i, 0.86, 1, 0.14); c.fillRect(2 + i - (i + 2 > GW - 2 ? 1 : 0), GH - 1, i + 2 > GW - 2 ? 0 : 1, 0.14); }
    for (let i = 0; i < GH - 2; i += 2) { c.fillRect(0.86, 1 + i, 0.14, 1); if (i + 2 <= GH - 2) c.fillRect(GW - 1, 2 + i, 0.14, 1); }
    c.strokeStyle = INK; c.lineWidth = 0.045; c.strokeRect(1, 1, GW - 2, GH - 2); c.lineWidth = 0.05; c.strokeRect(0.86, 0.86, GW - 1.72, GH - 1.72);
    bT(c, 'Plan of the buried ruin, surveyed by lamplight.  Sheet IV', 1.3, GH - 0.5, 0.36, ink(0.85), { hand: 1, align: 'left' });
    c.fillStyle = INK; for (let i = 0; i < 5; i += 2) c.fillRect(GW - 9.5 + i, GH - 0.56, 1, 0.12);
    c.strokeStyle = INK; c.lineWidth = 0.03; c.strokeRect(GW - 9.5, GH - 0.56, 5, 0.12);
    bT(c, '5 paces', GW - 3.1, GH - 0.5, 0.32, ink(0.85), { hand: 1 });
    c.restore();
    return cv;
  }

  // the leather desk the sheet lies on
  function bakeDesk(W, H, dpr) {
    const cv = document.createElement('canvas'); cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr);
    const c = cv.getContext('2d'), R = mk(31); c.scale(dpr, dpr);
    c.fillStyle = DESK; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { c.fillStyle = R() < 0.5 ? 'rgba(0,0,0,' + (0.05 + R() * 0.12) + ')' : 'rgba(190,130,80,' + (0.02 + R() * 0.05) + ')'; const r = 0.6 + R() * 2.2; c.beginPath(); c.ellipse(R() * W, R() * H, r * 1.6, r, R() * 3, 0, TAU); c.fill(); }
    c.lineWidth = 1;
    for (let i = 0; i < 260; i++) { const x = R() * W, y = R() * H, L = 20 + R() * 90, a = R() * TAU; c.strokeStyle = 'rgba(0,0,0,' + (0.04 + R() * 0.08) + ')'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + (R() - 0.5) * 20, y + Math.sin(a) * L * 0.5 + (R() - 0.5) * 20, x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke(); }
    const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.6);
    v.addColorStop(0, 'rgba(120,70,30,0.14)'); v.addColorStop(1, 'rgba(0,0,0,0.5)');
    c.fillStyle = v; c.fillRect(0, 0, W, H);
    return cv;
  }

  // ================================================================= small sketches kept as sprites
  function sprite(ts, dpr, w, h, fn) {
    const cv = document.createElement('canvas'), k = ts * dpr; cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
    const c = cv.getContext('2d'); c.scale(k, k); c.translate(w / 2, h / 2); c.lineCap = 'round'; c.lineJoin = 'round';
    fn(c); cv.tw = w; cv.th = h; return cv;
  }
  const put = (c, sp, x, y, ts, sc) => { const w = sp.tw * ts * (sc || 1), h = sp.th * ts * (sc || 1); c.drawImage(sp, x - w / 2, y - h / 2, w, h); };

  function holeArt(c, seed) {                       // a trial pit seen from above: stippled spoil, inked rim, hatched depth
    const R = mk(seed * 97 + 5), n = 18, P = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 0.9 + R() * 0.2; P.push([Math.cos(a) * 0.42 * k, Math.sin(a) * 0.3 * k]); }
    const path = (sx, sy, k) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0] * k + sx, p[1] * k + sy) : c.moveTo(p[0] * k + sx, p[1] * k + sy))); c.closePath(); };
    for (let i = 0; i < 90; i++) { const a = R() * TAU, r = 1.12 + Math.pow(R(), 1.6) * 0.5; c.fillStyle = 'rgba(59,38,22,' + (0.25 + R() * 0.45) + ')'; c.beginPath(); c.arc(Math.cos(a) * 0.42 * r, Math.sin(a) * 0.3 * r, 0.02 + R() * 0.012, 0, TAU); c.fill(); }
    path(0, 0, 1); c.fillStyle = '#b98f55'; c.fill();
    c.save(); c.clip();
    path(0, 0.1, 1); c.fillStyle = '#3a2412'; c.fill();                        // the far wall in light, the floor in ink
    c.strokeStyle = 'rgba(59,38,22,0.55)'; c.lineWidth = 0.022; c.beginPath(); for (let s = -0.45; s < 0.5; s += 0.13) { c.moveTo(s, -0.4); c.lineTo(s - 0.03, -0.12); } c.stroke();
    c.restore();
    path(0, 0, 1); c.strokeStyle = INK; c.lineWidth = 0.065; c.stroke();
  }
  function relicObj(c, kind) {                      // watercolour specimen sketches, about 0.42 of a tile tall
    const R = mk(kind * 13 + 3), r = 0.42;
    c.strokeStyle = INK; c.lineWidth = 0.055;
    if (kind === 0) {                               // painted jar
      c.fillStyle = TERRA; c.beginPath(); c.moveTo(-r * 0.3, -r * 0.85); c.lineTo(r * 0.3, -r * 0.85); c.lineTo(r * 0.22, -r * 0.45); c.quadraticCurveTo(r * 0.9, 0, r * 0.35, r * 0.8); c.lineTo(-r * 0.35, r * 0.8); c.quadraticCurveTo(-r * 0.9, 0, -r * 0.22, -r * 0.45); c.closePath(); c.fill(); c.stroke();
      c.save(); c.clip(); c.fillStyle = TURQ; c.fillRect(-r, -r * 0.12, r * 2, r * 0.3); c.fillStyle = GOLD; c.fillRect(-r, r * 0.26, r * 2, r * 0.1); c.restore();
      c.lineWidth = 0.035; c.beginPath(); c.arc(-r * 0.5, -r * 0.35, r * 0.22, Math.PI * 0.6, Math.PI * 1.6); c.arc(r * 0.5, -r * 0.35, r * 0.22, Math.PI * 1.4, Math.PI * 0.4); c.stroke();
    } else if (kind === 1) {                        // lapis beetle
      c.lineWidth = 0.035; c.beginPath(); for (const s of [-1, 1]) for (const q of [-0.4, 0.05, 0.5]) { c.moveTo(s * r * 0.4, q * r); c.lineTo(s * r * 0.95, q * r + (q < 0 ? -r * 0.25 : r * 0.25)); } c.stroke();
      c.lineWidth = 0.055; c.fillStyle = LAPIS; ell(c, 0, r * 0.12, r * 0.58, r * 0.72); c.fill(); c.stroke();
      c.fillStyle = GOLD; ell(c, 0, -r * 0.62, r * 0.36, r * 0.26); c.fill(); c.stroke();
      c.lineWidth = 0.03; c.strokeStyle = CARD; c.beginPath(); c.moveTo(0, -r * 0.3); c.lineTo(0, r * 0.8); c.moveTo(-r * 0.5, -r * 0.22); c.quadraticCurveTo(0, -r * 0.02, r * 0.5, -r * 0.22); c.stroke();
    } else if (kind === 2) {                        // gold mask
      c.fillStyle = LAPIS; c.beginPath(); c.moveTo(-r * 0.75, -r * 0.6); c.quadraticCurveTo(0, -r * 1.25, r * 0.75, -r * 0.6); c.lineTo(r * 0.7, r * 0.55); c.lineTo(-r * 0.7, r * 0.55); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = GOLD; c.beginPath(); c.moveTo(-r * 0.45, -r * 0.5); c.quadraticCurveTo(0, -r * 0.85, r * 0.45, -r * 0.5); c.quadraticCurveTo(r * 0.5, r * 0.5, 0, r * 0.9); c.quadraticCurveTo(-r * 0.5, r * 0.5, -r * 0.45, -r * 0.5); c.fill(); c.stroke();
      c.fillStyle = INK; ell(c, -r * 0.2, -r * 0.12, r * 0.12, r * 0.06); c.fill(); ell(c, r * 0.2, -r * 0.12, r * 0.12, r * 0.06); c.fill();
      c.lineWidth = 0.03; c.beginPath(); c.moveTo(-r * 0.12, r * 0.38); c.lineTo(r * 0.12, r * 0.38); c.stroke();
    } else {                                        // collar with a turquoise stone
      c.lineWidth = 0.19; c.strokeStyle = INK; c.beginPath(); c.arc(0, -r * 0.1, r * 0.6, Math.PI * 0.05, Math.PI * 0.95); c.stroke();
      c.lineWidth = 0.11; c.strokeStyle = GOLD; c.beginPath(); c.arc(0, -r * 0.1, r * 0.6, Math.PI * 0.05, Math.PI * 0.95); c.stroke();
      c.lineWidth = 0.03; c.strokeStyle = INK; c.beginPath(); c.arc(0, -r * 0.1, r * 0.6, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
      c.lineWidth = 0.05; c.fillStyle = TURQ; c.beginPath(); c.moveTo(0, r * 0.2); c.lineTo(r * 0.28, r * 0.55); c.lineTo(0, r * 0.95); c.lineTo(-r * 0.28, r * 0.55); c.closePath(); c.fill(); c.stroke();
    }
    c.fillStyle = 'rgba(255,252,235,0.75)'; ell(c, -r * 0.2 + R() * 0.02, r * 0.12, r * 0.07, r * 0.16, 0.4); c.fill();
  }
  function relicArt(c, kind) {
    const R = mk(kind * 31 + 11);
    c.fillStyle = 'rgba(242,184,46,0.2)'; c.beginPath(); c.arc(0, 0, K.DIG_R, 0, TAU); c.fill();
    c.strokeStyle = '#9a5f08'; c.lineWidth = 0.06; c.setLineDash([0.17, 0.13]); c.beginPath(); c.arc(0, 0, K.DIG_R, 0, TAU); c.stroke(); c.setLineDash([]);
    blob(c, R, 0, 0, 0.56, 14, 0.3); c.fillStyle = 'rgba(248,200,70,0.85)'; c.fill(); c.strokeStyle = 'rgba(190,120,20,0.55)'; c.lineWidth = 0.06; c.stroke();
    relicObj(c, kind);
  }
  function curseArt(c) {
    const R = mk(77), r = 0.42;
    c.save(); c.beginPath(); c.arc(0, 0, K.DIG_R, 0, TAU); c.fillStyle = 'rgba(179,38,30,0.10)'; c.fill(); c.clip();
    c.strokeStyle = 'rgba(179,38,30,0.3)'; c.lineWidth = 0.03; c.beginPath(); for (let s = -2.2; s < 1.2; s += 0.2) { c.moveTo(s, 1.1); c.lineTo(s + 2.2, -1.1); } c.stroke(); c.restore();
    c.strokeStyle = RED; c.lineWidth = 0.07; c.setLineDash([0.08, 0.14]); c.beginPath(); c.arc(0, 0, K.DIG_R, 0, TAU); c.stroke(); c.setLineDash([]);
    blob(c, R, 0, 0, 0.55, 14, 0.3); c.fillStyle = 'rgba(236,205,170,0.95)'; c.fill(); c.strokeStyle = 'rgba(179,38,30,0.6)'; c.lineWidth = 0.05; c.stroke();
    c.strokeStyle = RED; c.lineWidth = 0.1; c.beginPath(); c.moveTo(-r * 0.95, -r * 0.8); c.lineTo(r * 0.95, r * 0.9); c.moveTo(r * 0.95, -r * 0.8); c.lineTo(-r * 0.95, r * 0.9); c.stroke();
    c.fillStyle = '#fbf0d8'; c.lineWidth = 0.065;
    c.beginPath(); c.arc(0, -r * 0.15, r * 0.62, Math.PI * 0.85, Math.PI * 0.15); c.lineTo(r * 0.36, r * 0.62); c.lineTo(-r * 0.36, r * 0.62); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = RED; ell(c, -r * 0.25, -r * 0.14, r * 0.17, r * 0.2); c.fill(); ell(c, r * 0.25, -r * 0.14, r * 0.17, r * 0.2); c.fill();
    c.lineWidth = 0.04; c.beginPath(); c.moveTo(-r * 0.14, r * 0.34); c.lineTo(-r * 0.14, r * 0.6); c.moveTo(r * 0.14, r * 0.34); c.lineTo(r * 0.14, r * 0.6); c.moveTo(0, r * 0.12); c.lineTo(0, r * 0.26); c.stroke();
  }
  function glowArt(c, rgb) {                        // a flare stains the paper: two flat washes with pooled edges
    const R = mk(rgb.length * 7 + rgb.charCodeAt(0));
    blob(c, R, 0, 0, 1.45, 22, 0.2); c.fillStyle = 'rgba(' + rgb + ',0.11)'; c.fill(); c.strokeStyle = 'rgba(' + rgb + ',0.5)'; c.lineWidth = 0.035; c.stroke();
    blob(c, R, 0, 0, 0.9, 18, 0.24); c.fillStyle = 'rgba(' + rgb + ',0.16)'; c.fill(); c.strokeStyle = 'rgba(' + rgb + ',0.5)'; c.lineWidth = 0.03; c.stroke();
    blob(c, R, 0, 0, 0.6, 14, 0.2); c.fillStyle = 'rgba(255,225,120,0.55)'; c.fill();
  }

  // ================================================================= one round's view
  function create() {
    let sheet = null, sheetKey = '', desk = null, deskKey = '', SP = null, geo = null, shake = 0, nope = 0;
    const P = [];                                   // ink splashes, paper scraps, pen-written shouts (world units)
    const add = (o) => { if (P.length < 400) P.push(Object.assign({ vx: 0, vy: 0, life: 0.6, age: 0, size: 0.15, col: INK, type: 'dot', drag: 2, rot: Math.random() * 6 }, o)); };
    function burst(x, y, n, o) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (o.v || 4) * (0.35 + Math.random() * 0.65); add(Object.assign({}, o, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: (o.life || 0.6) * (0.6 + Math.random() * 0.6), size: (o.size || 0.15) * (0.6 + Math.random() * 0.7), col: Array.isArray(o.col) ? o.col[i % o.col.length] : o.col })); } }
    const ring = (x, y, col, size, life) => add({ x, y, type: 'ring', col, size: size || 1.5, life: life || 0.45 });
    const say = (x, y, str, col, size, edge) => add({ x, y, type: 'text', str, col, edge: edge || CARD, size: size || 0.7, life: 1.2, vy: -1.3, drag: 1.5, rot: (Math.random() - 0.5) * 0.16 });
    function stepParts(dt) { for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.age += dt; if (p.age >= p.life) { P.splice(i, 1); continue; } const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * (p.type === 'text' ? 0 : 5); } }
    function drawParts(c, ts) {
      c.lineCap = 'round';
      for (const p of P) {
        const f = p.age / p.life, x = p.x * ts, y = p.y * ts;
        c.globalAlpha = Math.min(1, (1 - f) * 2);
        if (p.type === 'ring') { const r = p.size * ts * (0.2 + f * 0.8); c.strokeStyle = p.col; c.lineWidth = ts * 0.1 * (1 - f) + 1; c.setLineDash([ts * 0.22, ts * 0.14]); c.beginPath(); c.arc(x, y, r, f * 2, f * 2 + TAU); c.stroke(); c.setLineDash([]); c.lineWidth = ts * 0.035; c.beginPath(); c.arc(x, y, r * 0.84, 0, TAU); c.stroke(); }
        else if (p.type === 'text') { c.globalAlpha = Math.min(1, (1 - f) * 3); c.save(); c.translate(x, y); c.rotate(p.rot); T(c, p.str, 0, 0, p.size * ts * Math.min(1, 0.5 + p.age * 6), p.col, { hand: 1, stroke: p.edge }); c.restore(); }
        else if (p.type === 'strip') { c.save(); c.translate(x, y); c.rotate(p.rot); c.fillStyle = p.col; c.strokeStyle = INK; c.lineWidth = Math.max(1, ts * 0.03); c.fillRect(-p.size * ts, -p.size * ts * 0.28, p.size * ts * 2, p.size * ts * 0.56); c.strokeRect(-p.size * ts, -p.size * ts * 0.28, p.size * ts * 2, p.size * ts * 0.56); c.restore(); }
        else if (p.type === 'ray') { const L = p.size * ts * (1 - f * 0.4), a = Math.atan2(p.vy, p.vx); c.strokeStyle = p.col; c.lineWidth = Math.max(1.5, ts * 0.07); c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a) * L, y - Math.sin(a) * L); c.stroke(); }
        else if (p.type === 'star') { const r = p.size * ts * (1 - f * 0.4); c.strokeStyle = INK; c.lineWidth = Math.max(2.5, ts * 0.11); c.beginPath(); for (let i = 0; i < 3; i++) { const a = p.rot * 0.3 + i * Math.PI / 3; c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.stroke(); c.strokeStyle = p.col; c.lineWidth = Math.max(1.2, ts * 0.055); c.stroke(); }
        else { c.fillStyle = p.col; c.beginPath(); c.arc(x, y, p.size * ts * (1 - f * 0.6), 0, TAU); c.fill(); }
      }
      c.globalAlpha = 1;
    }

    // a luggage-tag name slip in the player's colour
    function slip(c, x, y, name, col, px, o) {
      o = o || {};
      c.font = 'bold ' + px.toFixed(1) + 'px ' + TYPE;
      const h = px * 1.42, w = c.measureText(name).width + px * 0.7 + h * 0.5;
      c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-w / 2 + h * 0.3, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2 + h * 0.3, h / 2); c.lineTo(-w / 2, h * 0.18); c.lineTo(-w / 2, -h * 0.18); c.closePath();
      c.fillStyle = col; c.fill(); c.strokeStyle = o.edge || INK; c.lineWidth = Math.max(1.5, px * 0.13); c.stroke();
      c.fillStyle = o.edge || INK; c.beginPath(); c.arc(-w / 2 + h * 0.3, 0, h * 0.09, 0, TAU); c.fill();
      T(c, name, h * 0.2, px * 0.06, px, o.ink || '#2a1a0e');
      c.restore();
    }
    // a small ruled gauge
    function gauge(c, x, y, w, h, f, col) {
      c.fillStyle = CARD; c.fillRect(x, y, w, h); c.fillStyle = col; c.fillRect(x, y, w * RP.clamp(f, 0, 1), h);
      c.strokeStyle = INK; c.lineWidth = Math.max(1.2, h * 0.2); c.strokeRect(x, y, w, h);
    }

    function digger(c, x, y, r, o, t) {
      const col = o.col, dk = D.shade(col, -0.5), lt = D.shade(col, 0.6);
      const fx = Math.cos(o.a), fy = Math.sin(o.a), mv = Math.min(1, o.sp || 0), ph = t * 13 + o.seed;
      const bob = mv > 0.1 ? Math.abs(Math.sin(ph)) * r * 0.16 * mv : Math.sin(t * 2.2 + o.seed) * r * 0.03;
      c.save(); c.globalAlpha *= o.alpha; c.lineJoin = 'round'; c.lineCap = 'round';
      c.fillStyle = 'rgba(59,38,22,0.3)'; ell(c, x + r * 0.12, y + r * 0.64, r * 0.92, r * 0.32); c.fill();
      c.translate(x, y);
      const step = Math.sin(ph) * r * 0.28 * mv;
      c.fillStyle = INK; ell(c, -r * 0.34 + fx * step, r * 0.55 + fy * step * 0.6, r * 0.25, r * 0.16); c.fill(); ell(c, r * 0.34 - fx * step, r * 0.55 - fy * step * 0.6, r * 0.25, r * 0.16); c.fill();
      if (o.dig > 0) {                              // the spade at work
        const st = Math.abs(Math.sin(t * 14)) * r * 0.25;
        c.strokeStyle = INK; c.lineWidth = r * 0.2; c.beginPath(); c.moveTo(r * 0.55, -r * 0.5 + st); c.lineTo(r * 0.85, r * 0.45 + st); c.stroke();
        c.strokeStyle = '#b98646'; c.lineWidth = r * 0.1; c.stroke();
        c.fillStyle = '#9aa0a0'; c.strokeStyle = INK; c.lineWidth = r * 0.08; c.beginPath(); c.moveTo(r * 0.68, r * 0.4 + st); c.lineTo(r * 1.06, r * 0.34 + st); c.lineTo(r * 0.98, r * 0.8 + st); c.closePath(); c.fill(); c.stroke();
      }
      const by = r * 0.2 - bob * 0.5;
      c.lineWidth = r * 0.13; c.strokeStyle = INK; c.fillStyle = col; ell(c, 0, by, r * 0.7, r * 0.56); c.fill(); c.stroke();
      c.fillStyle = dk; c.globalAlpha *= 0.35; c.beginPath(); c.ellipse(0, by, r * 0.7, r * 0.56, 0, -0.5, 1.6); c.ellipse(-r * 0.22, by - r * 0.1, r * 0.62, r * 0.5, 0, 1.5, -0.4, true); c.fill(); c.globalAlpha = o.alpha;
      c.lineWidth = r * 0.09; c.beginPath(); c.moveTo(-r * 0.5, by - r * 0.3); c.lineTo(r * 0.36, by + r * 0.3); c.stroke();
      c.fillStyle = '#8a5a2b'; c.lineWidth = r * 0.08; D.rr(c, r * 0.2, by + r * 0.08, r * 0.4, r * 0.34, r * 0.08); c.fill(); c.stroke();
      // head, ears, face
      const hx = fx * r * 0.16, hy = -r * 0.5 - bob + fy * r * 0.08, hr = r * 0.76, kind = o.kind || 'bear';
      c.lineWidth = r * 0.12; c.strokeStyle = INK; c.fillStyle = col;
      for (const s of [-1, 1]) {
        c.beginPath();
        if (kind === 'fox' || kind === 'cat') { const w = kind === 'fox' ? 0.5 : 0.4, h = kind === 'fox' ? 0.8 : 0.58; c.moveTo(hx + s * hr * 0.3, hy - hr * 0.7); c.lineTo(hx + s * hr * (0.3 + w * 1.1), hy - hr * (0.72 + h)); c.lineTo(hx + s * hr * 1.0, hy - hr * 0.2); c.closePath(); }
        else if (kind === 'bunny') c.ellipse(hx + s * hr * 0.5, hy - hr * 1.3, hr * 0.24, hr * 0.66, s * 0.22, 0, TAU);
        else c.arc(hx + s * hr * 0.8, hy - hr * 0.62, hr * 0.36, 0, TAU);
        c.fill(); c.stroke();
      }
      c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.fill(); c.stroke();
      const ox = hx + fx * hr * 0.34, oy = hy + hr * 0.2 + fy * hr * 0.2;
      c.fillStyle = lt; ell(c, ox, oy + hr * 0.26, hr * 0.42, hr * 0.28); c.fill();
      for (const s of [-1, 1]) {
        const ex = ox + s * hr * 0.34, ey = oy - hr * 0.02;
        if (o.dizzy) { c.strokeStyle = INK; c.lineWidth = hr * 0.1; c.beginPath(); for (let i = 0; i < 12; i++) { const aa = i * 0.7 + t * 9, rr = hr * 0.018 * i; c.lineTo(ex + Math.cos(aa) * rr, ey + Math.sin(aa) * rr); } c.stroke(); }
        else { c.fillStyle = INK; ell(c, ex, ey, hr * 0.12, hr * 0.17); c.fill(); }
      }
      c.fillStyle = INK; ell(c, ox, oy + hr * 0.2, hr * 0.1, hr * 0.07); c.fill();
      // pith helmet with a band in the wearer's colour
      const py = hy - hr * 0.26;
      c.strokeStyle = INK; c.lineWidth = r * 0.11; c.fillStyle = HELMET;
      c.beginPath(); c.arc(hx, py, hr * 0.8, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(150,115,60,0.3)'; c.beginPath(); c.arc(hx, py, hr * 0.8, -1.0, 0); c.lineTo(hx + hr * 0.3, py); c.closePath(); c.fill();
      c.fillStyle = dk; c.fillRect(hx - hr * 0.76, py - hr * 0.2, hr * 1.52, hr * 0.17);
      c.fillStyle = HELMET; ell(c, hx + fx * hr * 0.22, py + hr * 0.02, hr * 1.08, hr * 0.2); c.fill(); c.stroke();
      if (o.bot) { c.lineWidth = r * 0.08; c.beginPath(); c.moveTo(hx, py - hr * 0.8); c.lineTo(hx, py - hr * 1.25); c.stroke(); c.fillStyle = Math.sin(t * 5 + o.seed) > 0 ? '#ea4a1f' : '#f3c9b0'; c.beginPath(); c.arc(hx, py - hr * 1.32, hr * 0.14, 0, TAU); c.fill(); c.stroke(); }
      c.restore();
    }
    function bundle(c, x, y, r, col, t) {           // a wrapped-up Digger waiting to be carried back to camp
      c.save(); c.translate(x, y); c.rotate(-0.25 + Math.sin(t * 9) * 0.06); c.lineCap = 'round';
      c.fillStyle = 'rgba(59,38,22,0.28)'; ell(c, 0, r * 0.5, r * 1.1, r * 0.35); c.fill();
      c.fillStyle = LINEN; c.strokeStyle = INK; c.lineWidth = r * 0.14; ell(c, 0, 0, r * 1.05, r * 0.58); c.fill(); c.stroke();
      c.lineWidth = r * 0.07; c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(i * r * 0.27 - r * 0.1, -r * 0.5 * Math.sqrt(Math.max(0, 1 - i * i / 14))); c.lineTo(i * r * 0.27 + r * 0.1, r * 0.5 * Math.sqrt(Math.max(0, 1 - i * i / 14))); } c.stroke();
      c.fillStyle = col; c.lineWidth = r * 0.1; c.beginPath(); c.arc(r * 0.72, -r * 0.05, r * 0.26, 0, TAU); c.fill(); c.stroke();
      c.restore();
    }
    function mummy(c, m, ts, t, name) {
      const x = m.x * ts, y = m.y * ts, r = ts * 0.62, fx = Math.cos(m.a), fy = Math.sin(m.a);
      const bob = m.sp > 0.5 ? Math.abs(Math.sin(t * 9 + x)) * ts * 0.06 : 0, reach = m.ln ? 1 : m.dz ? 0.15 : 0.55;
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      // it walks in its own spilt-ink shadow
      c.fillStyle = 'rgba(48,26,12,0.42)'; ell(c, x, y + r * 0.72, r * 1.15, r * 0.42); c.fill();
      c.strokeStyle = 'rgba(48,26,12,0.5)'; c.lineWidth = Math.max(1, ts * 0.03); c.beginPath();
      for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, k = 1.15 + 0.25 * Math.sin(i * 2.3 + t * 3); c.moveTo(x + Math.cos(a) * r * 1.15, y + r * 0.72 + Math.sin(a) * r * 0.42); c.lineTo(x + Math.cos(a) * r * 1.15 * k, y + r * 0.72 + Math.sin(a) * r * 0.42 * k); }
      c.stroke();
      // loose bandages trail behind
      for (const s of [-1, 1]) {
        c.beginPath(); c.moveTo(x + s * r * 0.4, y - r * 0.2 - bob);
        for (let i = 1; i <= 4; i++) c.lineTo(x + s * r * 0.4 - fx * r * 0.34 * i - fy * s * r * 0.08 * i, y - r * 0.2 - bob - fy * r * 0.3 * i + r * 0.1 * i + Math.sin(t * 7 + i * 1.3 + s) * r * 0.13);
        c.strokeStyle = INK; c.lineWidth = r * 0.26; c.stroke(); c.strokeStyle = LINEN; c.lineWidth = r * 0.15; c.stroke();
      }
      c.translate(x, y - bob); if (m.ln) c.rotate(Math.sin(t * 40) * 0.15);
      for (const s of [-1, 1]) {
        c.beginPath(); c.moveTo(s * r * 0.55, -r * 0.2); c.lineTo(s * r * 0.62 + fx * r * reach, -r * 0.05 + fy * r * reach * 0.7 + Math.sin(t * 6 + s) * r * 0.06);
        c.strokeStyle = INK; c.lineWidth = r * 0.4; c.stroke(); c.strokeStyle = LINEN; c.lineWidth = r * 0.26; c.stroke();
      }
      c.fillStyle = LINEN; c.strokeStyle = INK; c.lineWidth = ts * 0.075;
      D.rr(c, -r * 0.7, -r * 1.08, r * 1.4, r * 1.8, r * 0.6); c.fill(); c.stroke();
      c.save(); c.clip(); c.fillStyle = 'rgba(160,125,70,0.34)'; c.fillRect(r * 0.22, -r * 1.2, r * 0.6, r * 2.1);
      c.strokeStyle = 'rgba(59,38,22,0.75)'; c.lineWidth = ts * 0.032; c.beginPath();
      for (let i = 0; i < 6; i++) { const yy = -r * 0.34 + i * r * 0.21; c.moveTo(-r * 0.72, yy + (i % 2 ? r * 0.1 : -r * 0.04)); c.lineTo(r * 0.72, yy + (i % 2 ? -r * 0.08 : r * 0.08)); }
      c.moveTo(-r * 0.72, -r * 0.92); c.lineTo(r * 0.72, -r * 0.98); c.stroke(); c.restore();
      const ex = fx * r * 0.12;
      c.fillStyle = '#24150c'; D.rr(c, -r * 0.52 + ex * 0.5, -r * 0.84, r * 1.04, r * 0.42, r * 0.16); c.fill();
      for (const s of [-1, 1]) {
        const px = s * r * 0.22 + ex, py = -r * 0.63;
        if (m.dz) { c.strokeStyle = '#c9bda0'; c.lineWidth = r * 0.08; c.beginPath(); c.moveTo(px - r * 0.09, py - r * 0.09); c.lineTo(px + r * 0.09, py + r * 0.09); c.moveTo(px + r * 0.09, py - r * 0.09); c.lineTo(px - r * 0.09, py + r * 0.09); c.stroke(); }
        else { c.fillStyle = 'rgba(90,240,215,0.35)'; c.beginPath(); c.arc(px, py, r * 0.2, 0, TAU); c.fill(); c.fillStyle = '#5af0d7'; c.beginPath(); c.arc(px, py, r * 0.115, 0, TAU); c.fill(); }
      }
      c.restore();
      if (m.dz) { c.strokeStyle = INK; c.lineWidth = Math.max(1.5, ts * 0.05); for (let i = 0; i < 3; i++) { const sx = x + Math.cos(t * 5 + i * 2.1) * ts * 0.55, sy = y - ts * 1.12 + Math.sin(t * 5 + i * 2.1) * ts * 0.14; c.beginPath(); for (let j = 0; j < 9; j++) { const a = j * 0.9 + t * 4, rr = ts * 0.017 * j; c.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } c.stroke(); } }
      if (name) slip(c, x, y - ts * 1.78, name, LINEN, Math.max(9.5, ts * 0.36), { edge: RED, ink: RED, rot: -0.03 });
      if (m.lc > 0 && !m.dz) gauge(c, x - ts * 0.45, y + ts * 0.86, ts * 0.9, ts * 0.13, 1 - m.lc, '#3fb5a4');
    }

    // ---- HUD pieces
    function hudTag(c, x, y, w, h, left, rot, body) {
      const s = left ? -1 : 1, hx = s * (w / 2 - h * 0.4);
      c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot); c.lineJoin = 'round'; c.lineCap = 'round';
      c.strokeStyle = '#b89d68'; c.lineWidth = Math.max(1.5, h * 0.05); c.beginPath(); c.moveTo(hx, 0); c.quadraticCurveTo(hx + s * h * 0.9, -h * 0.5, hx + s * h * 0.5, -h * 1.6); c.moveTo(hx, 0); c.quadraticCurveTo(hx + s * h * 1.2, -h * 0.2, hx + s * h * 1.0, -h * 1.6); c.stroke();
      const path = () => { c.beginPath(); c.moveTo(s * (w / 2 - h * 0.36), -h / 2); c.lineTo(-s * w / 2, -h / 2); c.lineTo(-s * w / 2, h / 2); c.lineTo(s * (w / 2 - h * 0.36), h / 2); c.lineTo(s * w / 2, h * 0.16); c.lineTo(s * w / 2, -h * 0.16); c.closePath(); };
      c.save(); c.translate(2, 3); path(); c.fillStyle = 'rgba(0,0,0,0.45)'; c.fill(); c.restore();
      path(); c.fillStyle = MANILA; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1.5, h * 0.045); c.stroke();
      c.strokeStyle = 'rgba(59,38,22,0.3)'; c.lineWidth = 1; c.strokeRect(Math.min(-s * (w / 2 - h * 0.12), s * (w / 2 - h * 0.78)), -h / 2 + h * 0.1, w - h * 0.9, h * 0.8);
      c.fillStyle = TERRA; c.beginPath(); c.arc(hx, 0, h * 0.2, 0, TAU); c.fill(); c.fillStyle = DESK; c.beginPath(); c.arc(hx, 0, h * 0.1, 0, TAU); c.fill();
      body(c);
      c.restore();
    }
    function seal(c, x, y, r, i) {
      c.fillStyle = SEAL; c.beginPath(); for (let j = 0; j < 10; j++) { const a = j / 10 * TAU + i, k = 1 + 0.05 * Math.sin(j * 2.7 + i * 1.3); c.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); } c.closePath(); c.fill();
      c.strokeStyle = 'rgba(60,5,5,0.6)'; c.lineWidth = Math.max(1, r * 0.16); c.beginPath(); c.arc(x, y, r * 0.58, 0, TAU); c.stroke();
      c.fillStyle = 'rgba(255,190,170,0.55)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.32, r * 0.18, 0, TAU); c.fill();
    }
    function paperCard(c, x, y, w, h, rot, body) {
      c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot || 0);
      c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(-w / 2 + 2, -h / 2 + 3, w, h);
      c.fillStyle = CARD; c.fillRect(-w / 2, -h / 2, w, h);
      c.strokeStyle = INK; c.lineWidth = Math.max(1.2, h * 0.02); c.strokeRect(-w / 2, -h / 2, w, h);
      body(c); c.restore();
    }

    function draw(c, W, H, s, me, t, dt) {
      const dpr = Math.min(2, self.devicePixelRatio || 1);
      stepParts(dt);
      shake = Math.max(0, shake - dt * 2.5); nope = Math.max(0, nope - dt * 3);
      const solo = me.role === 'solo' || me.spy, mine = solo && !me.spy;
      const u = Math.min(W, H) / (me.screen ? 15 : 18), top = u * 1.5, f = D.fit(W, H - top, g.w, g.h), ts = f.ts;
      geo = { ox: f.ox, oy: top + f.oy, ts };
      const dk = W + 'x' + H + 'x' + dpr, sk = ts.toFixed(3) + 'x' + dpr;
      if (deskKey !== dk) { desk = bakeDesk(W, H, dpr); deskKey = dk; }
      if (sheetKey !== sk) {
        sheet = bakeSheet(ts, dpr); sheetKey = sk;
        SP = { hole: [0, 1, 2, 3].map((i) => sprite(ts, dpr, 1.6, 1.2, (q) => holeArt(q, i))), relic: [0, 1, 2, 3].map((i) => sprite(ts, dpr, 2.2, 2.2, (q) => relicArt(q, i))), curse: sprite(ts, dpr, 2.2, 2.2, curseArt), glow: FL.map((F) => sprite(ts, dpr, 3.4, 3.4, (q) => glowArt(q, F.rgb))), icon: sprite(Math.max(ts, u), dpr, 1.1, 1.1, (q) => relicObj(q, 0)) };
      }
      c.drawImage(desk, 0, 0, W, H);
      c.save();
      c.translate(f.ox + (Math.random() - 0.5) * shake * ts, top + f.oy + (Math.random() - 0.5) * shake * ts);
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.drawImage(sheet, 0, 0, g.w * ts, g.h * ts);
      // the camp fire: Diggers are safe inside the ring
      {
        const fx = (CX + 1.05) * ts, fy = (CY + 0.5) * ts, fl = 0.5 + 0.1 * Math.sin(t * 13);
        c.strokeStyle = INK; c.lineWidth = ts * 0.09; c.beginPath(); c.moveTo(fx - ts * 0.26, fy + ts * 0.06); c.lineTo(fx + ts * 0.26, fy - ts * 0.04); c.moveTo(fx - ts * 0.26, fy - ts * 0.04); c.lineTo(fx + ts * 0.26, fy + ts * 0.06); c.stroke();
        c.fillStyle = FL[0].col; c.strokeStyle = INK; c.lineWidth = Math.max(1, ts * 0.04); c.beginPath(); c.moveTo(fx - ts * 0.19, fy); c.quadraticCurveTo(fx - ts * 0.2, fy - ts * 0.3, fx + Math.sin(t * 9) * ts * 0.07, fy - ts * fl); c.quadraticCurveTo(fx + ts * 0.22, fy - ts * 0.26, fx + ts * 0.19, fy); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = FL[0].core; c.beginPath(); c.moveTo(fx - ts * 0.09, fy - ts * 0.02); c.quadraticCurveTo(fx + Math.sin(t * 11) * ts * 0.04, fy - ts * fl * 0.62, fx + ts * 0.09, fy - ts * 0.02); c.closePath(); c.fill();
      }
      for (const h of s.H) put(c, SP.hole[h.id % 4], h.x * ts, h.y * ts, ts);
      // what only a Lookout sees: specimens to dig for, red-ink warnings to keep off
      for (const q of s.Q) {
        put(c, SP.relic[q.id % 4], q.x * ts, q.y * ts, ts);
        const tw = Math.sin(t * 3 + q.id * 1.7); if (tw > 0.55) { const k = (tw - 0.55) / 0.45 * ts * 0.16, gx = q.x * ts + ts * 0.36, gy = q.y * ts - ts * 0.38; c.strokeStyle = '#fffbe6'; c.lineWidth = Math.max(1.5, ts * 0.05); c.beginPath(); c.moveTo(gx - k, gy); c.lineTo(gx + k, gy); c.moveTo(gx, gy - k); c.lineTo(gx, gy + k); c.stroke(); }
      }
      for (const q of s.X) put(c, SP.curse, q.x * ts, q.y * ts, ts);
      // flares: a signal burst everyone can see
      for (const p of s.P) {
        const x = p.x * ts, y = p.y * ts, a = RP.clamp(p.t / 0.6, 0, 1), F = FL[p.by ? 1 : 0], pu = 0.5 + 0.5 * Math.sin(t * 8 + p.id);
        c.globalAlpha = a * (0.8 + 0.2 * pu); c.drawImage(SP.glow[p.by ? 1 : 0], x - ts * 1.7, y - ts * 1.7, ts * 3.4, ts * 3.4);
        c.globalAlpha = a * 0.85; c.beginPath();    // the smoke trail, so it can be found from across the room
        for (let i = 0; i <= 12; i++) c.lineTo(x + Math.sin(t * 3 + i * 0.8 + p.id) * ts * 0.22 * (i / 12), y - i / 12 * ts * 3.2);
        c.strokeStyle = INK; c.lineWidth = ts * 0.14; c.setLineDash([ts * 0.3, ts * 0.22]); c.stroke(); c.strokeStyle = F.col; c.lineWidth = ts * 0.08; c.stroke(); c.setLineDash([]);
        c.globalAlpha = a;
        for (let i = 0; i < 12; i++) {
          const an = i * TAU / 12 + t * 0.5, odd = i % 2, r1 = ts * (0.62 + 0.04 * pu), r2 = ts * (odd ? 0.86 : 1.1 + 0.12 * pu);
          c.strokeStyle = odd ? INK : F.col; c.lineWidth = ts * (odd ? 0.045 : 0.09);
          c.beginPath(); c.moveTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.lineTo(x + Math.cos(an) * r2, y + Math.sin(an) * r2); c.stroke();
        }
        c.fillStyle = F.core; c.strokeStyle = F.col; c.lineWidth = ts * 0.08; D.star(c, x, y, ts * (0.46 + 0.05 * pu), t * 1.2, 8); c.fill(); c.stroke();
        c.strokeStyle = INK; c.lineWidth = ts * 0.07; c.beginPath(); c.moveTo(x - ts * 0.14, y - ts * 0.14); c.lineTo(x + ts * 0.14, y + ts * 0.14); c.moveTo(x + ts * 0.14, y - ts * 0.14); c.lineTo(x - ts * 0.14, y + ts * 0.14); c.stroke();
        c.globalAlpha = 1;
      }
      const tagPx = Math.max(8.5, ts * (me.screen ? .45 : .36));
      const list = s.R.map((r) => ({ r, y: r.y })).concat(s.M.map((m) => ({ m, y: m.y }))).sort((a, b) => a.y - b.y);
      for (const o of list) {
        if (o.m) { const w = me.cast && me.cast.team.find((p) => p.id === o.m.id); mummy(c, o.m, ts, t, w && !w.bot ? (!me.screen && o.m.id === me.pid ? 'YOU' : w.name) : ''); continue; }
        const r = o.r, w = me.who(r.id), x = r.x * ts, y = r.y * ts, you = !me.screen && !solo && r.id === me.pid;
        if (r.o) { bundle(c, x, y, ts * 0.36, w.col, t); continue; }
        if (r.dg > 0) {
          c.strokeStyle = 'rgba(59,38,22,0.28)'; c.lineWidth = ts * 0.15; c.beginPath(); c.arc(x, y, ts * 0.9, 0, TAU); c.stroke();
          c.strokeStyle = INK; c.lineWidth = ts * 0.17; c.beginPath(); c.arc(x, y, ts * 0.9, -Math.PI / 2, -Math.PI / 2 + TAU * r.dg); c.stroke();
          c.strokeStyle = GOLD; c.lineWidth = ts * 0.09; c.stroke();
          if (Math.random() < 0.5) add({ x: r.x + (Math.random() - 0.5) * 0.5, y: r.y + 0.2, col: Math.random() < 0.5 ? '#7a5527' : '#b98646', size: 0.09, life: 0.4, vy: -3, vx: (Math.random() - 0.5) * 4 });
        }
        digger(c, x, y, ts * 0.5, { col: w.col, kind: w.kind, a: r.a, sp: r.sp / 4.6, bot: w.bot, seed: w.slot || 0, dizzy: !!r.st, dig: r.dg, alpha: r.sf && Math.sin(t * 30) > 0 ? 0.5 : 1 }, t);
        slip(c, x, y - ts * 1.72, you ? 'YOU' : w.name, w.col, you ? tagPx * 1.15 : tagPx, { rot: ((w.slot || 0) % 3 - 1) * 0.035 });
        if (r.st) { c.save(); c.translate(x, y - ts * 2.45); c.rotate(-0.08); T(c, 'CURSED!', 0, 0, ts * 0.36, RED, { hand: 1, stroke: CARD }); c.restore(); }
      }
      drawParts(c, ts);
      c.restore();

      // ---- HUD: luggage tags, a timetable card and wax seals on the desk above the sheet
      const h = u * 1.25, wide = W > u * 26, hot = s.time <= 10;
      const lw = wide ? u * 9.4 : Math.min(u * 6.3, (W - u * 3.7) / 2 - u * 0.5), rw = Math.min(u * 6.3, (W - u * 3.7) / 2 - u * 0.5);
      hudTag(c, u * 0.45, u * 0.3, lw, h, true, -0.012, (q) => {
        let x = -lw / 2 + h * 0.72;
        q.drawImage(SP.icon, x - h * 0.06, -h * 0.47, h * 0.94, h * 0.94); x += h * 0.86;
        const big = s.got + '/' + s.need; T(q, big, x, h * 0.03, h * 0.62, INK, { align: 'left' }); x += q.measureText(big).width + h * 0.14;
        T(q, 'RELICS', x, h * 0.06, h * 0.33, '#6b4a2b', { align: 'left' }); x += q.measureText('RELICS').width + h * 0.3;
        if (wide) {                                 // ruled tally: one stroke per relic, a slash through every fifth
          const sp = h * 0.13;
          for (let i = 0; i < s.need; i++) {
            const g0 = x + Math.floor(i / 5) * sp * 6.2, done = i < s.got;
            q.strokeStyle = done ? INK : 'rgba(59,38,22,0.28)'; q.lineWidth = Math.max(1.5, h * (done ? 0.06 : 0.04)); q.beginPath();
            if (i % 5 === 4) { q.moveTo(g0 - sp * 0.6, h * 0.2); q.lineTo(g0 + sp * 3.6, -h * 0.2); } else { q.moveTo(g0 + (i % 5) * sp, -h * 0.24); q.lineTo(g0 + (i % 5) * sp + h * 0.02, h * 0.24); }
            q.stroke();
          }
        }
      });
      hudTag(c, W - rw - u * 0.45, u * 0.3, rw, h, false, 0.012, (q) => {
        const x = -rw / 2 + h * 0.3, n = Math.min(s.lives, 12), two = n > 6, low = s.lives <= 2;
        T(q, 'LIVES', x, h * 0.06, h * 0.33, '#6b4a2b', { align: 'left' });
        T(q, String(s.lives), x + h * 1.5, h * 0.03, h * 0.72 * (low ? 1 + 0.08 * Math.sin(t * 8) : 1), low ? RED : INK);
        for (let i = 0; i < n; i++) seal(q, x + h * 2.13 + (two ? i % 6 : i) * h * 0.345, two ? (i < 6 ? -h * 0.19 : h * 0.2) : 0, h * (two ? 0.14 : 0.165), i);
      });
      {
        const k = hot ? 1 + 0.1 * Math.abs(Math.sin(t * 6.3)) : 1, w = u * 3.5 * k, hh = u * 1.3 * k;
        paperCard(c, W / 2 - w / 2, u * 0.95 - hh / 2, w, hh, 0, (q) => {
          q.strokeStyle = hot ? RED : INK; q.lineWidth = Math.max(1, hh * (hot ? 0.07 : 0.025)); q.strokeRect(-w / 2 + hh * 0.09, -hh / 2 + hh * 0.09, w - hh * 0.18, hh * 0.82);
          const sx = -w * 0.31, sy = hh * 0.2, sr = hh * 0.21;               // dawn is the deadline: a rising sun
          q.lineCap = 'round'; q.strokeStyle = hot ? RED : INK; q.lineWidth = Math.max(1.2, hh * 0.04);
          q.fillStyle = hot ? RED : OCHRE; q.beginPath(); q.arc(sx, sy, sr, Math.PI, 0); q.closePath(); q.fill(); q.stroke();
          q.beginPath(); q.moveTo(sx - sr * 1.6, sy); q.lineTo(sx + sr * 1.6, sy); for (let i = 1; i < 6; i++) { const a = Math.PI + i * Math.PI / 6; q.moveTo(sx + Math.cos(a) * sr * 1.3, sy + Math.sin(a) * sr * 1.3); q.lineTo(sx + Math.cos(a) * sr * 1.75, sy + Math.sin(a) * sr * 1.75); } q.stroke();
          T(q, D.clock(s.time), w * 0.13, hh * 0.04, hh * 0.68, hot ? RED : INK);
        });
      }
      const note = (str) => {                       // a torn paper slip along the bottom edge
        const px = Math.min(u * 0.48, (W - u) / (str.length * 0.5));
        c.font = 'italic bold ' + px.toFixed(1) + 'px ' + HAND; const w = c.measureText(str).width + px * 1.6, hh = px * 1.75, x = W / 2 - w / 2, y = H - u * 0.2 - hh;
        c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(x + 2, y + 3, w, hh);
        c.fillStyle = CARD; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + hh * 0.06); c.lineTo(x + w - hh * 0.12, y + hh * 0.5); c.lineTo(x + w, y + hh); c.lineTo(x, y + hh * 0.96); c.lineTo(x + hh * 0.12, y + hh * 0.5); c.closePath(); c.fill();
        c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke();
        T(c, str, W / 2, y + hh * 0.52, px, INK, { hand: 1 });
      };
      if (mine) {
        const second = !!(s.two && me.cast && me.cast.solo2 && me.cast.solo2.id === me.pid), F = FL[second ? 1 : 0];
        const bx = u * 0.6 + (nope > 0 ? Math.sin(t * 60) * u * 0.12 : 0), by = u * 1.95;
        for (let i = 0; i < K.PINGS; i++) {                                 // flare cartridges, filling as they reload
          const fl = RP.clamp(s.pg - i, 0, 1), x = bx + i * u * 1.3, w = u * 1.1, hh = u * 0.56;
          c.fillStyle = 'rgba(234,215,166,0.22)'; c.fillRect(x, by, w, hh);
          c.fillStyle = fl >= 1 ? F.col : 'rgba(' + F.rgb + ',0.45)'; c.fillRect(x, by, w * fl, hh);
          if (fl >= 1) { c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(x, by + hh * 0.14, w, hh * 0.16); }
          c.fillStyle = '#c9a24a'; c.fillRect(x + w * 0.8, by - hh * 0.06, w * 0.2, hh * 1.12);
          c.strokeStyle = fl >= 1 ? CARD : 'rgba(243,231,198,0.5)'; c.lineWidth = Math.max(1.5, u * 0.05); c.strokeRect(x, by, w, hh);
        }
        T(c, 'flares: tap the map', bx, by + u * 1.05, u * 0.42, CARD, { hand: 1, align: 'left', stroke: 'rgba(20,10,4,0.85)' });
        const seesQ = !s.two || !second, seesX = !s.two || second;
        const rows = []; if (seesQ) rows.push([SP.relic[0], 'DIG', '#7a4a06']); if (seesX) rows.push([SP.curse, 'CURSE', RED]);
        const key = (x, y, w, hh, flat) => paperCard(c, x, y, w, hh, -0.02, (q) => {
          T(q, "Lookout's key", 0, -hh / 2 + u * 0.5, u * 0.42, INK, { hand: 1 });
          q.strokeStyle = 'rgba(59,38,22,0.5)'; q.lineWidth = 1; q.beginPath(); q.moveTo(-w * 0.4, -hh / 2 + u * 0.85); q.lineTo(w * 0.4, -hh / 2 + u * 0.85); q.stroke();
          rows.forEach((r, i) => {
            const rx = flat ? (i - (rows.length - 1) / 2) * w * 0.46 - w * 0.1 : -w * 0.22, ry = flat ? u * 0.4 : -hh / 2 + u * 1.75 + i * u * 1.6;
            q.drawImage(r[0], rx - u * 0.75, ry - u * 0.75, u * 1.5, u * 1.5); T(q, r[1], rx + u * 0.85, ry, u * 0.42, r[2], { align: 'left' });
          });
          q.save(); q.translate(flat ? w * 0.36 : 0, flat ? -hh / 2 + u * 0.55 : hh / 2 - u * 0.55); q.rotate(-0.1); q.globalAlpha = 0.8; q.strokeStyle = RED; q.lineWidth = Math.max(1.5, u * 0.06); q.strokeRect(-u * 1.15, -u * 0.3, u * 2.3, u * 0.6); T(q, 'SECRET', 0, u * 0.03, u * 0.4, RED); q.restore();
        });
        if (f.ox >= u * 4.4) key(u * 0.5, u * 3.7, f.ox - u * 1.0, u * 2.1 + rows.length * u * 1.6, false);
        else if (f.oy >= u * 5.6) key(W / 2 - Math.min(W - u, u * 11) / 2, top + f.oy - u * 3.6, Math.min(W - u, u * 11), u * 3.0, true);
        note(!s.two ? 'SHOUT!  Gold = dig.  Red = curse.' : s.Q.length ? 'You see the RELICS. Shout where to dig!' : 'You see the CURSES. Shout where NOT to dig!');
      } else if (!solo && !me.screen) note(me.foe ? 'Catch the Diggers! Listen to the Lookout.' : 'Listen to your Lookout. Hold DIG on the spot.');
    }

    function event(e, me) {
      switch (e.k) {
        case 'ping': me.sfx('flare'); ring(e.x, e.y, FL[0].col, 2.2, 0.5); burst(e.x, e.y, 10, { col: [FL[0].col, INK], v: 8, type: 'ray', size: 0.5, life: 0.45 }); break;
        case 'nope': if (me.role === 'solo') { nope = 1; me.sfx('deny'); } break;
        case 'digging': if (e.id === me.pid) me.sfx('sand'); break;
        case 'relic': me.sfx('relic'); ring(e.x, e.y, '#9a5f08', 1.8, 0.6); burst(e.x, e.y, 16, { col: [GOLD, '#fff3c4', OCHRE], v: 7, type: 'star', size: 0.2, life: 0.8 }); burst(e.x, e.y, 10, { col: INK, v: 5, type: 'ray', size: 0.35, life: 0.5 }); say(e.x, e.y - 1, 'RELIC!', GOLD, 0.95, INK); if (e.id === me.pid) me.buzz(120); break;
        case 'curse': me.sfx('curse'); ring(e.x, e.y, RED, 2, 0.6); burst(e.x, e.y, 22, { col: [RED, '#6e120e', RED], v: 6, size: 0.16 }); say(e.x, e.y - 1, 'CURSED!', RED, 0.9); shake = 0.3; if (e.id === me.pid) me.buzz([80, 40, 80, 40, 200]); break;
        case 'empty': me.sfx('thud'); burst(e.x, e.y, 10, { col: ['#7a5527', '#b98646'], v: 3, size: 0.09, life: 0.4 }); say(e.x, e.y - 0.8, 'nothing', INK, 0.5); break;
        case 'lunge': me.sfx('dive'); break;
        case 'wrap': me.sfx('grab'); burst(e.x, e.y, 16, { col: [LINEN, '#e6dcc0'], v: 6, type: 'strip', size: 0.2, life: 0.8 }); say(e.x, e.y - 1, 'WRAPPED!', RED, 0.95); shake = 0.4; if (e.id === me.pid) me.buzz(300); if (e.by === me.pid) me.buzz(80); break;
        case 'back': me.sfx('revive'); ring(e.x, e.y, '#2f6f68', 2, 0.6); break;
        case 'tick': me.sfx('tick', 1, e.n); break;
        case 'timeup': me.sfx('horn'); break;
      }
    }
    // screen point -> map point, for a Lookout's taps
    const tap = (px, py) => (geo ? { x: (px - geo.ox) / geo.ts, y: (py - geo.oy) / geo.ts } : null);
    return { draw, event, tap, music: 'dig' };
  }
  RP.VIEWS.dig = { create };
})();
