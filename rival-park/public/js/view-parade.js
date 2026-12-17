// Rival Park - COPYCAT CARNIVAL (pictures). Everybody sees the same plaza and the same identical dancers.
// Only the Copycat's phone rings its own dancer, and shows how close the Guards' reach is.
// Look: a night festival of paper lanterns. Indigo mosaic plaza, pools of warm lantern light, masked dancers in
// jewel tones, gold-foil ornament, and a HUD made of festival tickets and lantern tags.
// Every dancer is drawn by the same function from the same snapshot fields (x, y, a, sp, o): nothing else.
(function () {
  'use strict';
  const TAU = Math.PI * 2, G = RP.GAMES.parade, g = G.MAP, K = G.K;
  const TS = 64;
  const P = {
    night: '#0f0a26', plumDk: '#1b0b2b', plum: '#34143f', wine: '#7a1f52',
    magenta: '#dd3a86', teal: '#19b3a6', saffron: '#ffb52e', emerald: '#22a86b',
    gold: '#f2cf73', goldDk: '#a9792b', foil: '#fff1b8', ochre: '#b08a3e',
    paper: '#f6e7c3', paperDk: '#dcc48d', ink: '#3a1445', ivory: '#fbf0d8',
    lamp: '#ffc46b', lampHot: '#ff8a3c', red: '#ef4b3f',
  };
  const JEWEL = [P.magenta, P.teal, P.saffron, P.emerald];
  const GEMS = ['#ff4d6d', '#3dd6ff', '#5fe36a', '#ffd23d', '#ff8af0', '#ffffff'];
  const SERIF = 'Georgia, "Palatino Linotype", "Book Antiqua", "Times New Roman", serif';
  const FCX = 15.5, FCY = 9.5;                                   // the fountain's middle

  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
  const glows = new Map();
  function glow(col) {                                           // a soft round light, made once per colour
    let cv = glows.get(col);
    if (!cv) {
      cv = document.createElement('canvas'); cv.width = cv.height = 96;
      const x = cv.getContext('2d'), gr = x.createRadialGradient(48, 48, 0, 48, 48, 48);
      gr.addColorStop(0, rgba(col, 0.9)); gr.addColorStop(0.3, rgba(col, 0.4)); gr.addColorStop(0.65, rgba(col, 0.1)); gr.addColorStop(1, rgba(col, 0));
      x.fillStyle = gr; x.fillRect(0, 0, 96, 96); glows.set(col, cv);
    }
    return cv;
  }
  function putGlow(c, col, x, y, r, a) { c.globalAlpha = a; c.drawImage(glow(col), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }
  function txt(c, str, x, y, px, fill, o) {
    o = o || {};
    c.font = (o.it ? 'italic ' : '') + 'bold ' + Math.round(px) + 'px ' + SERIF;
    c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
    if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.sw || Math.max(3, px * 0.24); c.strokeStyle = o.stroke; c.strokeText(str, x, y); }
    c.fillStyle = fill; c.fillText(str, x, y);
  }
  function diamond(c, x, y, rx, ry) { c.beginPath(); c.moveTo(x, y - ry); c.lineTo(x + rx, y); c.lineTo(x, y + ry); c.lineTo(x - rx, y); c.closePath(); }
  function spark(c, x, y, r, col) {                              // a four-point sparkler glint
    c.fillStyle = col; c.beginPath();
    c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
  }

  // ------------------------------------------------------------------ the lamps that light the plaza
  const LAMPS = [];
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const tag = g.tag[y * g.w + x], edge = x === 0 || y === 0 || x === g.w - 1 || y === g.h - 1;
    if (tag === 1) LAMPS.push({ x: x + 0.5, y: y + 0.26, r: 0.29, pool: 3.9, k: LAMPS.length });
    else if (edge && ((y === 0 || y === g.h - 1) ? x % 6 === 3 : y % 6 === 3)) LAMPS.push({ x: x + 0.5, y: y + 0.46, r: 0.25, pool: 3, k: LAMPS.length, rim: 1 });
  }

  function paperLantern(c, x, y, r, hot) {                        // a round paper lantern, seen a little from above
    c.fillStyle = P.goldDk; c.fillRect(x - r * 0.32, y - r * 1.02, r * 0.64, r * 0.2); c.fillRect(x - r * 0.26, y + r * 0.8, r * 0.52, r * 0.18);
    const gr = c.createRadialGradient(x, y - r * 0.1, r * 0.1, x, y, r);
    gr.addColorStop(0, '#fff6cf'); gr.addColorStop(0.45, hot ? '#ffb347' : '#ffcf6e'); gr.addColorStop(1, hot ? '#e8492f' : '#f08a2c');
    c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, r, r * 0.88, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(150,40,20,0.32)'; c.lineWidth = Math.max(1, r * 0.06);
    for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.ellipse(x, y + k * r * 0.2, r * Math.sqrt(1 - k * k * 0.9), r * 0.88 * Math.abs(k) + r * 0.04, 0, 0, Math.PI); c.stroke(); }
    c.fillStyle = P.gold; c.fillRect(x - r * 0.32, y - r * 1.02, r * 0.64, r * 0.08);
    c.fillStyle = P.red; c.fillRect(x - r * 0.05, y + r * 0.98, r * 0.1, r * 0.34);
  }

  // ------------------------------------------------------------------ the plaza, painted once
  function bakeMap() {
    const ts = TS, cv = document.createElement('canvas'); cv.width = g.w * ts; cv.height = g.h * ts;
    const c = cv.getContext('2d'), Wp = cv.width, Hp = cv.height, cx = FCX * ts, cy = FCY * ts;
    c.fillStyle = '#151033'; c.fillRect(0, 0, Wp, Hp);
    // mosaic tiles
    for (let y = 1; y < g.h - 1; y++) for (let x = 1; x < g.w - 1; x++) {
      const X = x * ts, Y = y * ts, odd = (x + y) % 2, j = (D.hash(x * 7 + 1, y * 13 + 5) - 0.5) * 6;
      const b = odd ? [43, 35, 100] : [36, 29, 86];
      c.fillStyle = 'rgb(' + Math.round(b[0] + j) + ',' + Math.round(b[1] + j) + ',' + Math.round(b[2] + j * 1.4) + ')';
      c.fillRect(X + 1.5, Y + 1.5, ts - 3, ts - 3);
      if (odd) { c.fillStyle = 'rgba(96,58,150,0.2)'; const m = ts / 2, q = ts * 0.34; c.beginPath(); c.moveTo(X + m, Y + m - q); c.quadraticCurveTo(X + m, Y + m, X + m + q, Y + m); c.quadraticCurveTo(X + m, Y + m, X + m, Y + m + q); c.quadraticCurveTo(X + m, Y + m, X + m - q, Y + m); c.quadraticCurveTo(X + m, Y + m, X + m, Y + m - q); c.fill(); }
    }
    for (let y = 1; y < g.h; y++) for (let x = 1; x < g.w; x++) { c.fillStyle = (x + y) % 2 ? 'rgba(176,138,62,0.45)' : 'rgba(60,150,160,0.35)'; diamond(c, x * ts, y * ts, ts * 0.07, ts * 0.07); c.fill(); }
    // the great rosette round the fountain
    c.save(); c.translate(cx, cy);
    c.fillStyle = 'rgba(40,22,80,0.9)'; c.beginPath(); c.arc(0, 0, ts * 4.3, 0, TAU); c.fill();
    const N = 24;
    for (let i = 0; i < N; i++) {
      const a0 = i / N * TAU, a1 = (i + 1) / N * TAU, am = (a0 + a1) / 2, r1 = ts * 2.05, r2 = ts * 3.95;
      c.fillStyle = i % 2 ? '#4d2a7e' : '#5e2466';
      c.beginPath(); c.moveTo(Math.cos(a0) * r1, Math.sin(a0) * r1); c.quadraticCurveTo(Math.cos(a0) * r2 * 0.8, Math.sin(a0) * r2 * 0.8, Math.cos(am) * r2, Math.sin(am) * r2); c.quadraticCurveTo(Math.cos(a1) * r2 * 0.8, Math.sin(a1) * r2 * 0.8, Math.cos(a1) * r1, Math.sin(a1) * r1); c.closePath(); c.fill();
      c.fillStyle = 'rgba(176,138,62,0.7)'; diamond(c, Math.cos(a0) * ts * 3.75, Math.sin(a0) * ts * 3.75, ts * 0.07, ts * 0.07); c.fill();
    }
    c.strokeStyle = '#1f6e7a'; c.lineWidth = ts * 0.3; c.beginPath(); c.arc(0, 0, ts * 1.85, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(176,138,62,0.85)'; c.lineWidth = ts * 0.05;
    for (const r of [2.05, 4.12, 4.3]) { c.beginPath(); c.arc(0, 0, ts * r, 0, TAU); c.stroke(); }
    c.restore();
    // a star medallion under each pedestal
    for (const p of G.PEDS) {
      const mx = (p[0] + 0.5) * ts, my = (p[1] + 0.5) * ts;
      c.fillStyle = 'rgba(52,30,104,0.92)'; c.beginPath(); c.arc(mx, my, ts * 1.22, 0, TAU); c.fill();
      c.fillStyle = '#56297a'; c.beginPath();
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = ts * (i % 2 ? 0.62 : 1.12); c.lineTo(mx + Math.cos(a) * r, my + Math.sin(a) * r); }
      c.closePath(); c.fill();
      c.strokeStyle = 'rgba(176,138,62,0.85)'; c.lineWidth = ts * 0.045; c.beginPath(); c.arc(mx, my, ts * 1.22, 0, TAU); c.stroke();
    }
    // spilt confetti
    for (let i = 0; i < 220; i++) {
      const x = (1.1 + D.hash(i, 3) * (g.w - 2.2)) * ts, y = (1.1 + D.hash(i, 11) * (g.h - 2.2)) * ts;
      c.save(); c.translate(x, y); c.rotate(D.hash(i, 29) * TAU); c.globalAlpha = 0.38;
      c.fillStyle = i % 5 === 4 ? P.ivory : JEWEL[i % 4]; c.fillRect(-ts * 0.05, -ts * 0.022, ts * 0.1, ts * 0.045); c.restore();
    }
    // pools of lantern light, and the cool glimmer of the water
    for (const mode of ['source-over', 'lighter']) for (const L of LAMPS) {
      const r = L.pool * ts, lx = L.x * ts, ly = L.y * ts + ts * 0.3, gr = c.createRadialGradient(lx, ly, 0, lx, ly, r), k = (L.rim ? 0.7 : 1) * (mode === 'lighter' ? 0.24 : 0.3);
      c.globalCompositeOperation = mode;
      gr.addColorStop(0, mode === 'lighter' ? 'rgba(255,130,40,' + k + ')' : 'rgba(255,180,100,' + k + ')'); gr.addColorStop(0.4, mode === 'lighter' ? 'rgba(255,120,40,' + k * 0.38 + ')' : 'rgba(255,170,100,' + k * 0.38 + ')'); gr.addColorStop(1, 'rgba(255,150,70,0)');
      c.fillStyle = gr; c.fillRect(lx - r, ly - r, r * 2, r * 2);
    }
    c.globalCompositeOperation = 'lighter';
    { const r = ts * 3.4, gr = c.createRadialGradient(cx, cy, ts, cx, cy, r); gr.addColorStop(0, 'rgba(40,190,190,0.3)'); gr.addColorStop(1, 'rgba(40,190,190,0)'); c.fillStyle = gr; c.fillRect(cx - r, cy - r, r * 2, r * 2); }
    c.globalCompositeOperation = 'source-over';
    { const gr = c.createRadialGradient(Wp / 2, Hp / 2, Hp * 0.45, Wp / 2, Hp / 2, Wp * 0.62); gr.addColorStop(0, 'rgba(8,4,26,0)'); gr.addColorStop(1, 'rgba(8,4,26,0.42)'); c.fillStyle = gr; c.fillRect(0, 0, Wp, Hp); }

    // the border: a plum band with gold-foil lines, pennants and a lantern on every third post
    c.fillStyle = '#2a0f38'; c.fillRect(0, 0, Wp, ts); c.fillRect(0, Hp - ts, Wp, ts); c.fillRect(0, 0, ts, Hp); c.fillRect(Wp - ts, 0, ts, Hp);
    for (let i = 0; i < (g.w - 2) * 2; i++) {                    // bunting draped along the top and bottom rails
      const x0 = ts + i * ts / 2, sag = (q) => ts * 0.16 * 4 * q * (1 - q), seg = Math.floor(i / 6), q = ((i % 6) + 0.5) / 6;
      for (const d of [1]) {
        const y = ts * 0.98 + sag(q);
        c.fillStyle = JEWEL[(i + seg + (d > 0 ? 0 : 2)) % 4]; c.globalAlpha = 0.9; c.beginPath(); c.moveTo(x0 + ts * 0.07, y); c.lineTo(x0 + ts * 0.43, y); c.lineTo(x0 + ts * 0.25, y + d * ts * 0.3); c.closePath(); c.fill(); c.globalAlpha = 1;
      }
    }
    c.fillStyle = P.goldDk;
    for (let i = 0; i < (g.w - 2) * 3; i++) { c.beginPath(); c.arc(ts + (i + 0.5) * ts / 3, Hp - ts * 0.98, ts * 0.13, Math.PI, TAU); c.fill(); }
    for (let i = 0; i < (g.h - 2) * 3; i++) for (const d of [1, -1]) { c.beginPath(); c.arc(d > 0 ? ts * 0.98 : Wp - ts * 0.98, ts + (i + 0.5) * ts / 3, ts * 0.13, -Math.PI / 2, Math.PI / 2, d < 0); c.fill(); }
    c.strokeStyle = P.gold; c.lineWidth = ts * 0.05; c.strokeRect(ts * 0.98, ts * 0.98, Wp - ts * 1.96, Hp - ts * 1.96);
    c.strokeStyle = P.goldDk; c.lineWidth = ts * 0.04; c.strokeRect(ts * 0.14, ts * 0.14, Wp - ts * 0.28, Hp - ts * 0.28);
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (!(x === 0 || y === 0 || x === g.w - 1 || y === g.h - 1)) continue;
      const X = (x + 0.5) * ts, Y = (y + 0.5) * ts;
      if (LAMPS.some((L) => L.rim && L.x === x + 0.5 && L.y === y + 0.5)) continue;
      if ((x + y) % 3 === 1) { c.fillStyle = P.goldDk; diamond(c, X, Y, ts * 0.17, ts * 0.17); c.fill(); c.fillStyle = '#2a0f38'; diamond(c, X, Y, ts * 0.09, ts * 0.09); c.fill(); }
      else { c.fillStyle = P.goldDk; c.beginPath(); c.arc(X, Y, ts * 0.05, 0, TAU); c.fill(); }
    }
    // things that stand on the floor
    for (let y = 1; y < g.h - 1; y++) for (let x = 1; x < g.w - 1; x++) {
      if (!g.solid(x, y)) continue;
      const tag = g.tag[y * g.w + x], X = x * ts, Y = y * ts;
      if (tag === 1) {                                           // a stone lantern stand
        const l = !g.solid(x - 1, y) || g.tag[y * g.w + x - 1] !== 1, r = !g.solid(x + 1, y) || g.tag[y * g.w + x + 1] !== 1;
        c.fillStyle = 'rgba(6,3,20,0.45)'; c.fillRect(X - (l ? ts * 0.06 : 0), Y + ts * 0.5, ts + (l ? ts * 0.06 : 0) + (r ? ts * 0.06 : 0), ts * 0.62);
        c.fillStyle = '#241640'; c.fillRect(X, Y + ts * 0.62, ts, ts * 0.38);
        c.fillStyle = '#4a3578'; c.fillRect(X, Y + ts * 0.04, ts, ts * 0.6);
        c.fillStyle = '#5c4590'; c.fillRect(X, Y + ts * 0.04, ts, ts * 0.07);
        c.fillStyle = P.ochre; c.fillRect(X, Y + ts * 0.6, ts, ts * 0.045);
        if (l) { c.fillStyle = '#5c4590'; c.fillRect(X, Y + ts * 0.04, ts * 0.06, ts * 0.6); }
        if (r) { c.fillStyle = '#35245c'; c.fillRect(X + ts * 0.94, Y + ts * 0.04, ts * 0.06, ts * 0.6); }
        c.fillStyle = P.ochre; diamond(c, X + ts / 2, Y + ts * 0.82, ts * 0.07, ts * 0.07); c.fill();
      } else if (tag === 2) {                                    // a pedestal with a velvet cushion
        c.fillStyle = 'rgba(6,3,20,0.5)'; c.beginPath(); c.ellipse(X + ts / 2, Y + ts * 0.9, ts * 0.5, ts * 0.2, 0, 0, TAU); c.fill();
        c.fillStyle = '#9584c4'; c.fillRect(X + ts * 0.22, Y + ts * 0.3, ts * 0.56, ts * 0.6);
        c.fillStyle = '#5d4d92'; c.fillRect(X + ts * 0.54, Y + ts * 0.3, ts * 0.24, ts * 0.6); c.fillStyle = '#c3b6e6'; c.fillRect(X + ts * 0.22, Y + ts * 0.3, ts * 0.08, ts * 0.6);
        c.fillStyle = P.goldDk; c.fillRect(X + ts * 0.12, Y + ts * 0.84, ts * 0.76, ts * 0.12);
        c.fillStyle = P.gold; c.fillRect(X + ts * 0.12, Y + ts * 0.84, ts * 0.76, ts * 0.04);
        c.fillStyle = P.goldDk; c.beginPath(); c.ellipse(X + ts / 2, Y + ts * 0.3, ts * 0.42, ts * 0.2, 0, 0, TAU); c.fill();
        c.fillStyle = P.gold; c.beginPath(); c.ellipse(X + ts / 2, Y + ts * 0.27, ts * 0.42, ts * 0.2, 0, 0, TAU); c.fill();
        c.fillStyle = P.wine; c.beginPath(); c.ellipse(X + ts / 2, Y + ts * 0.24, ts * 0.33, ts * 0.14, 0, 0, TAU); c.fill();
        c.fillStyle = '#a52b6c'; c.beginPath(); c.ellipse(X + ts * 0.46, Y + ts * 0.22, ts * 0.2, ts * 0.07, 0, 0, TAU); c.fill();
      }
    }
    for (const L of LAMPS) paperLantern(c, L.x * ts, L.y * ts, L.r * ts, (L.k % 2) === 0);
    // the fountain
    c.fillStyle = 'rgba(6,3,20,0.5)'; c.beginPath(); c.ellipse(cx, cy + ts * 0.22, ts * 1.52, ts * 1.42, 0, 0, TAU); c.fill();
    c.fillStyle = '#3a2a66'; c.beginPath(); c.arc(cx, cy + ts * 0.1, ts * 1.44, 0, TAU); c.fill();
    c.fillStyle = '#6a58a0'; c.beginPath(); c.arc(cx, cy, ts * 1.44, 0, TAU); c.fill();
    c.strokeStyle = P.gold; c.lineWidth = ts * 0.05; c.beginPath(); c.arc(cx, cy, ts * 1.4, 0, TAU); c.stroke();
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.fillStyle = i % 2 ? P.teal : P.magenta; diamond(c, cx + Math.cos(a) * ts * 1.28, cy + Math.sin(a) * ts * 1.28, ts * 0.07, ts * 0.07); c.fill(); }
    { const gr = c.createRadialGradient(cx, cy, ts * 0.2, cx, cy, ts * 1.14); gr.addColorStop(0, '#2bb5ac'); gr.addColorStop(0.6, '#12707a'); gr.addColorStop(1, '#0b3f58'); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, ts * 1.14, 0, TAU); c.fill(); }
    c.strokeStyle = P.goldDk; c.lineWidth = ts * 0.04; c.beginPath(); c.arc(cx, cy, ts * 1.14, 0, TAU); c.stroke();
    c.save(); c.beginPath(); c.arc(cx, cy, ts * 1.14, 0, TAU); c.clip(); c.strokeStyle = 'rgba(4,10,40,0.55)'; c.lineWidth = ts * 0.34; c.beginPath(); c.arc(cx, cy + ts * 0.16, ts * 1.2, 0, TAU); c.stroke(); c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = ts * 0.05; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, ts * 1.33, Math.PI * 1.1, Math.PI * 1.55); c.stroke(); c.lineCap = 'butt';
    c.strokeStyle = 'rgba(190,255,240,0.35)'; c.lineWidth = ts * 0.07; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, ts * 0.86, Math.PI * 0.15, Math.PI * 0.6); c.stroke(); c.beginPath(); c.arc(cx, cy, ts * 0.62, Math.PI * 0.75, Math.PI * 0.95); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = 'rgba(4,10,40,0.4)'; c.beginPath(); c.ellipse(cx, cy + ts * 0.12, ts * 0.36, ts * 0.3, 0, 0, TAU); c.fill();
    c.fillStyle = '#4d3d86'; c.beginPath(); c.arc(cx, cy + ts * 0.05, ts * 0.32, 0, TAU); c.fill();
    c.fillStyle = '#8d7cc0'; c.beginPath(); c.arc(cx, cy - ts * 0.02, ts * 0.32, 0, TAU); c.fill();
    c.fillStyle = '#1c8c8c'; c.beginPath(); c.arc(cx, cy - ts * 0.02, ts * 0.22, 0, TAU); c.fill();
    c.fillStyle = P.gold; c.beginPath(); c.arc(cx, cy - ts * 0.06, ts * 0.1, 0, TAU); c.fill();
    return cv;
  }

  // ------------------------------------------------------------------ the night behind the plaza (per canvas size)
  function bakeBg(W, H, sc, u, mx, my, mw, mh) {
    const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(W * sc)); cv.height = Math.max(1, Math.round(H * sc));
    const c = cv.getContext('2d'); c.scale(sc, sc);
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0d0922'); gr.addColorStop(0.55, '#1a1038'); gr.addColorStop(1, '#2c123e');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 70; i++) {                               // far lanterns, out of focus
      const x = D.hash(i, 71) * W, y = D.hash(i, 37) * H, r = u * (0.25 + D.hash(i, 5) * 0.7);
      putGlow(c, [P.lampHot, P.lamp, P.magenta, P.teal][i % 4], x, y, r, 0.1 + D.hash(i, 9) * 0.16);
    }
    putGlow(c, P.lampHot, mx + mw / 2, my + mh / 2, Math.max(mw, mh) * 0.8, 0.22);
    c.globalCompositeOperation = 'source-over';
    // strings of lanterns and pennants
    const rows = Math.max(3, Math.round(H / (u * 5)));
    for (let k = 0; k < rows; k++) {
      const y0 = k === 0 ? -u * 0.2 : (k / rows) * H + u * 0.6, sag = u * (0.9 + D.hash(k, 3) * 0.6), n = Math.max(6, Math.round(W / (u * 1.7)));
      const at = (q) => ({ x: q * W, y: y0 + sag * 4 * q * (1 - q) });
      c.strokeStyle = 'rgba(242,207,115,0.5)'; c.lineWidth = Math.max(1, u * 0.04); c.beginPath();
      for (let i = 0; i <= 40; i++) { const p = at(i / 40); c.lineTo(p.x, p.y); } c.stroke();
      for (let i = 0; i < n; i++) {
        const p = at((i + 0.5 + (k % 2) * 0.5) / n);
        if (i % 2) { c.fillStyle = JEWEL[(i + k) % 4]; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(p.x - u * 0.2, p.y); c.lineTo(p.x + u * 0.2, p.y); c.lineTo(p.x, p.y + u * 0.42); c.closePath(); c.fill(); c.globalAlpha = 1; }
        else { c.globalCompositeOperation = 'lighter'; putGlow(c, P.lampHot, p.x, p.y + u * 0.36, u * 1.1, 0.5); c.globalCompositeOperation = 'source-over'; paperLantern(c, p.x, p.y + u * 0.36, u * 0.27, (i + k) % 4 === 0); }
      }
    }
    c.fillStyle = 'rgba(4,2,14,0.55)'; c.fillRect(mx - u * 0.1, my + u * 0.1, mw + u * 0.2, mh + u * 0.14);
    c.strokeStyle = P.gold; c.lineWidth = Math.max(1.5, u * 0.07); c.strokeRect(mx - u * 0.03, my - u * 0.03, mw + u * 0.06, mh + u * 0.06);
    return cv;
  }

  // ------------------------------------------------------------------ characters
  // One masked dancer. Everything is a function of (x, y, a, sp, t, mode): mode 0 = masked (every dancer),
  // 1 = an innocent who has just been unmasked, 2 = the Copycat shown once the round is over.
  function dancer(c, x, y, r, a, sp, t, mode) {
    const walk = Math.min(1, sp), beat = t * (3.2 + walk * 6);
    const sw = Math.sin(beat) * (0.06 + 0.09 * walk), bob = Math.abs(Math.sin(beat)) * r * 0.09 * walk;
    const lx = Math.cos(a), ly = Math.sin(a);
    const A = mode === 2 ? '#ff7a3d' : mode === 1 ? '#9a8bb0' : P.magenta, B = mode === 2 ? '#c2341c' : mode === 1 ? '#74678c' : P.teal;
    const trim = mode === 1 ? '#cfc6ad' : mode === 2 ? P.gold : P.saffron;
    c.save();
    if (mode === 1) c.globalAlpha = 0.78;
    c.fillStyle = 'rgba(6,3,20,0.5)'; c.beginPath(); c.ellipse(x, y + r * 0.32, r * 0.85, r * 0.28, 0, 0, TAU); c.fill();
    c.translate(x, y - bob);
    if (mode === 1) c.rotate(Math.sin(t * 9) * 0.12);
    const hs = sw * r * 1.2, hx = -sw * r * 0.3, hy = -r * 1.0;
    const gown = () => {
      c.beginPath(); c.moveTo(-r * 0.3, -r * 0.72); c.lineTo(r * 0.3, -r * 0.72);
      c.quadraticCurveTo(r * 0.42, -r * 0.05, r * 0.9 + hs, r * 0.28); c.quadraticCurveTo(hs, r * 0.6, -r * 0.9 + hs, r * 0.28); c.quadraticCurveTo(-r * 0.42, -r * 0.05, -r * 0.3, -r * 0.72); c.closePath();
    };
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = P.plumDk; c.lineWidth = r * 0.2; gown(); c.stroke();
    c.fillStyle = P.plumDk; for (const k of [-1, 1]) { c.beginPath(); c.arc(k * r * 0.4, -r * 0.56, r * 0.31, 0, TAU); c.fill(); }
    c.fillStyle = A; gown(); c.fill();
    c.fillStyle = B; c.beginPath(); c.moveTo(0, -r * 0.72); c.lineTo(r * 0.3, -r * 0.72); c.quadraticCurveTo(r * 0.42, -r * 0.05, r * 0.9 + hs, r * 0.28); c.quadraticCurveTo(r * 0.45 + hs, r * 0.44, hs, r * 0.44); c.closePath(); c.fill();
    for (const k of [-1, 1]) { c.fillStyle = k < 0 ? B : A; c.beginPath(); c.arc(k * r * 0.4, -r * 0.56, r * 0.21, 0, TAU); c.fill(); }
    c.strokeStyle = trim; c.lineWidth = r * 0.11;
    c.beginPath(); c.moveTo(-r * 0.82 + hs, r * 0.26); c.quadraticCurveTo(hs, r * 0.54, r * 0.82 + hs, r * 0.26); c.stroke();
    // head: a dark hood, a pale mask, a plume
    c.fillStyle = P.plumDk; c.beginPath(); c.arc(hx, hy, r * 0.56, 0, TAU); c.fill();
    if (mode === 0) {                                            // a saffron feather, trailing behind
      const bx = hx, by = hy - r * 0.4, px = hx - lx * r * 0.5 - sw * r, py = hy - r * 1.12, mx = (bx + px) / 2, my = (by + py) / 2 - r * 0.1;
      const leaf = (w) => { c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(mx - w, my, px, py); c.quadraticCurveTo(mx + w, my, bx, by); c.closePath(); };
      c.strokeStyle = P.plumDk; c.lineWidth = r * 0.14; leaf(r * 0.34); c.stroke(); c.fillStyle = P.saffron; leaf(r * 0.34); c.fill();
      c.fillStyle = P.emerald; c.beginPath(); c.arc(bx, by - r * 0.04, r * 0.11, 0, TAU); c.fill();
    }
    if (mode === 2) { c.fillStyle = P.plumDk; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(hx + k * r * 0.54, hy - r * 0.1); c.lineTo(hx + k * r * 0.5, hy - r * 0.92); c.lineTo(hx + k * r * 0.06, hy - r * 0.44); c.closePath(); c.fill(); } }
    const fx = hx + lx * r * 0.07, fy = hy + r * 0.03 + ly * r * 0.05;
    if (mode === 1) {
      c.fillStyle = '#efcfb2'; c.beginPath(); c.arc(hx, hy + r * 0.03, r * 0.43, 0, TAU); c.fill();
      c.strokeStyle = P.ink; c.lineWidth = r * 0.08;
      for (const k of [-1, 1]) { const ex = hx + k * r * 0.18, ey = hy; c.beginPath(); c.moveTo(ex - r * 0.08, ey - r * 0.08); c.lineTo(ex + r * 0.08, ey + r * 0.08); c.moveTo(ex + r * 0.08, ey - r * 0.08); c.lineTo(ex - r * 0.08, ey + r * 0.08); c.stroke(); }
    } else {
      c.fillStyle = '#e8b78e'; c.beginPath(); c.ellipse(fx, fy, r * 0.45, r * 0.42, 0, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.ellipse(fx, fy, r * 0.45, r * 0.42, 0, 0, TAU); c.clip();   // the half mask
      c.fillStyle = mode === 2 ? '#3a1445' : P.ivory; c.beginPath(); c.moveTo(fx - r * 0.5, fy - r * 0.5); c.lineTo(fx + r * 0.5, fy - r * 0.5); c.lineTo(fx + r * 0.5, fy + r * 0.1);
      c.quadraticCurveTo(fx + r * 0.25, fy + r * 0.3, fx, fy + r * 0.12); c.quadraticCurveTo(fx - r * 0.25, fy + r * 0.3, fx - r * 0.5, fy + r * 0.1); c.closePath(); c.fill(); c.restore();
      c.fillStyle = mode === 2 ? P.gold : P.plumDk;
      for (const k of [-1, 1]) { c.beginPath(); c.ellipse(fx + k * r * 0.19 + lx * r * 0.06, fy - r * 0.03 + ly * r * 0.04, r * 0.12, r * 0.075, -k * 0.38, 0, TAU); c.fill(); }
      if (mode === 0) { c.fillStyle = P.goldDk; diamond(c, fx + lx * r * 0.04, fy - r * 0.27, r * 0.07, r * 0.09); c.fill(); }
    }
    c.restore();
  }

  // A Guard: a festival warden in a team-colour coat and broad hat, carrying a lantern on a pole.
  function guard(c, x, y, r, w, k, t) {
    const walk = Math.min(1, k.sp / 4.5), beat = t * 11, bob = Math.abs(Math.sin(beat)) * r * 0.1 * walk;
    const lx = Math.cos(k.a), ly = Math.sin(k.a), side = lx >= 0 ? 1 : -1;
    const col = w.col, dk = D.shade(col, -0.32), dk2 = D.shade(col, -0.55);
    c.fillStyle = 'rgba(6,3,20,0.5)'; c.beginPath(); c.ellipse(x, y + r * 0.32, r * 0.85, r * 0.3, 0, 0, TAU); c.fill();
    c.strokeStyle = col; c.lineWidth = r * 0.11; c.beginPath(); c.ellipse(x, y + r * 0.32, r * 1.02, r * 0.42, 0, 0, TAU); c.stroke();
    c.save(); c.translate(x, y - bob);
    if (k.st) c.rotate(Math.sin(t * 10) * 0.16);
    // the lantern pole
    const px = side * r * 0.82, top = -r * 1.75;
    c.strokeStyle = P.plumDk; c.lineWidth = r * 0.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, r * 0.1); c.lineTo(px, top); c.stroke();
    c.strokeStyle = P.ochre; c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(px, r * 0.1); c.lineTo(px, top); c.stroke();
    c.fillStyle = P.plumDk; c.beginPath(); c.ellipse(px, top, r * 0.36, r * 0.4, 0, 0, TAU); c.fill();
    c.fillStyle = k.st ? '#8d7f9c' : '#ff9d3c'; c.beginPath(); c.ellipse(px, top, r * 0.27, r * 0.3, 0, 0, TAU); c.fill();
    c.fillStyle = k.st ? '#b3a8bf' : '#fff1c0'; c.beginPath(); c.ellipse(px, top + r * 0.02, r * 0.14, r * 0.2, 0, 0, TAU); c.fill();
    c.fillStyle = P.gold; c.fillRect(px - r * 0.14, top - r * 0.36, r * 0.28, r * 0.1); c.fillRect(px - r * 0.12, top + r * 0.26, r * 0.24, r * 0.09);
    // coat
    const coat = () => { c.beginPath(); c.moveTo(-r * 0.5, -r * 0.8); c.lineTo(r * 0.5, -r * 0.8); c.quadraticCurveTo(r * 0.7, -r * 0.2, r * 0.74, r * 0.3); c.quadraticCurveTo(0, r * 0.5, -r * 0.74, r * 0.3); c.quadraticCurveTo(-r * 0.7, -r * 0.2, -r * 0.5, -r * 0.8); c.closePath(); };
    c.lineJoin = 'round'; c.strokeStyle = P.plumDk; c.lineWidth = r * 0.2; coat(); c.stroke();
    c.fillStyle = col; coat(); c.fill();
    c.fillStyle = dk; c.beginPath(); c.moveTo(r * 0.2, -r * 0.8); c.lineTo(r * 0.5, -r * 0.8); c.quadraticCurveTo(r * 0.7, -r * 0.2, r * 0.74, r * 0.3); c.quadraticCurveTo(r * 0.5, r * 0.4, r * 0.3, r * 0.42); c.closePath(); c.fill();
    c.fillStyle = dk2; c.fillRect(-r * 0.62, -r * 0.2, r * 1.26, r * 0.14);
    c.fillStyle = P.gold; c.fillRect(-r * 0.1, -r * 0.24, r * 0.2, r * 0.22);
    // head and hat
    const hy = -r * 1.16;
    c.fillStyle = P.plumDk; c.beginPath(); c.arc(0, hy, r * 0.52, 0, TAU); c.fill();
    c.fillStyle = '#f6dcc0'; c.beginPath(); c.arc(lx * r * 0.06, hy + r * 0.04 + ly * r * 0.05, r * 0.4, 0, TAU); c.fill();
    c.fillStyle = P.plumDk;
    if (k.st) { c.strokeStyle = P.plumDk; c.lineWidth = r * 0.08; for (const q of [-1, 1]) { const ex = q * r * 0.16, ey = hy + r * 0.08; c.beginPath(); c.moveTo(ex - r * 0.07, ey - r * 0.07); c.lineTo(ex + r * 0.07, ey + r * 0.07); c.moveTo(ex + r * 0.07, ey - r * 0.07); c.lineTo(ex - r * 0.07, ey + r * 0.07); c.stroke(); } }
    else for (const q of [-1, 1]) { c.beginPath(); c.arc(q * r * 0.16 + lx * r * 0.12, hy + r * 0.1 + ly * r * 0.08, r * 0.07, 0, TAU); c.fill(); }
    c.fillStyle = P.plumDk; c.beginPath(); c.ellipse(0, hy - r * 0.26, r * 0.86, r * 0.27, 0, 0, TAU); c.fill();
    c.fillStyle = dk; c.beginPath(); c.ellipse(0, hy - r * 0.28, r * 0.76, r * 0.2, 0, 0, TAU); c.fill();
    c.fillStyle = col; c.beginPath(); c.ellipse(0, hy - r * 0.42, r * 0.42, r * 0.3, 0, Math.PI, TAU); c.fill();
    c.fillStyle = P.gold; c.fillRect(-r * 0.42, hy - r * 0.46, r * 0.84, r * 0.09);
    if (w.bot) {                                                 // stand-in robots wear an antenna
      c.strokeStyle = '#cfd3e6'; c.lineWidth = r * 0.08; c.beginPath(); c.moveTo(0, hy - r * 0.7); c.lineTo(0, hy - r * 1.05); c.stroke();
      c.fillStyle = P.red; c.beginPath(); c.arc(0, hy - r * 1.1, r * 0.11, 0, TAU); c.fill();
    }
    c.restore();
  }

  function gem(c, x, y, r, col, t, i) {
    const b = Math.sin(t * 2.5 + i) * r * 0.12;
    c.save(); c.translate(x, y + b);
    c.lineJoin = 'round'; c.strokeStyle = P.plumDk; c.lineWidth = r * 0.3;
    const cut = () => { c.beginPath(); c.moveTo(-r * 0.5, -r * 0.85); c.lineTo(r * 0.5, -r * 0.85); c.lineTo(r * 0.9, -r * 0.3); c.lineTo(0, r); c.lineTo(-r * 0.9, -r * 0.3); c.closePath(); };
    cut(); c.stroke(); c.fillStyle = col; cut(); c.fill();
    c.fillStyle = 'rgba(20,6,40,0.28)'; c.beginPath(); c.moveTo(r * 0.9, -r * 0.3); c.lineTo(0, r); c.lineTo(r * 0.2, -r * 0.3); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(-r * 0.5, -r * 0.85); c.lineTo(r * 0.5, -r * 0.85); c.lineTo(r * 0.2, -r * 0.3); c.lineTo(-r * 0.9, -r * 0.3); c.closePath(); c.fill();
    c.fillStyle = col; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(-r * 0.2, -r * 0.85); c.lineTo(r * 0.5, -r * 0.85); c.lineTo(r * 0.2, -r * 0.3); c.lineTo(-r * 0.35, -r * 0.3); c.closePath(); c.fill();
    c.restore();
  }

  // ------------------------------------------------------------------ HUD: tickets and lantern tags
  function ticketPath(c, x, y, w, h) {
    const n = h * 0.17, r = h * 0.14;
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r);
    c.lineTo(x + w, y + h / 2 - n); c.arc(x + w, y + h / 2, n, -Math.PI / 2, Math.PI / 2, true); c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r);
    c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r); c.lineTo(x, y + h / 2 + n); c.arc(x, y + h / 2, n, Math.PI / 2, -Math.PI / 2, true); c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath();
  }
  function ticket(c, x, y, w, h, accent, s0, s1) {             // cream paper with a coloured stub between s0 and s1
    c.save(); c.translate(0, h * 0.08); c.fillStyle = 'rgba(4,2,14,0.5)'; ticketPath(c, x, y, w, h); c.fill(); c.restore();
    c.fillStyle = P.paper; ticketPath(c, x, y, w, h); c.fill();
    c.save(); ticketPath(c, x, y, w, h); c.clip();
    c.fillStyle = accent; c.fillRect(s0, y, s1 - s0, h);
    c.fillStyle = P.paperDk; c.fillRect(x, y + h * 0.93, w, h * 0.07);
    c.restore();
    const p0 = s0 > x + 1 ? s0 : s1, e0 = s0 > x + 1 ? x : s1, e1 = s0 > x + 1 ? s0 : x + w;
    c.strokeStyle = P.goldDk; c.lineWidth = Math.max(1, h * 0.035); D.rr(c, e0 + h * 0.2, y + h * 0.16, e1 - e0 - h * 0.36, h * 0.68, h * 0.08); c.stroke();
    c.strokeStyle = P.paper; c.lineWidth = Math.max(1, h * 0.05); c.setLineDash([h * 0.08, h * 0.08]); c.beginPath(); c.moveTo(p0, y + h * 0.06); c.lineTo(p0, y + h * 0.94); c.stroke(); c.setLineDash([]);
  }
  function maskIcon(c, x, y, s, used) {
    c.fillStyle = used ? P.red : 'rgba(58,20,69,0.4)';
    c.beginPath(); c.moveTo(x - s, y - s * 0.3); c.quadraticCurveTo(x - s * 0.5, y - s * 0.62, x, y - s * 0.3); c.quadraticCurveTo(x + s * 0.5, y - s * 0.62, x + s, y - s * 0.3);
    c.quadraticCurveTo(x + s * 1.02, y + s * 0.5, x + s * 0.4, y + s * 0.5); c.quadraticCurveTo(x, y + s * 0.5, x, y + s * 0.2); c.quadraticCurveTo(x, y + s * 0.5, x - s * 0.4, y + s * 0.5); c.quadraticCurveTo(x - s * 1.02, y + s * 0.5, x - s, y - s * 0.3); c.fill();
    c.fillStyle = P.paper; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * s * 0.47, y + s * 0.05, s * 0.22, s * 0.14, k * 0.3, 0, TAU); c.fill(); }
    if (used) { c.strokeStyle = P.ink; c.lineWidth = s * 0.26; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s * 0.75, y - s * 0.75); c.lineTo(x + s * 0.75, y + s * 0.75); c.moveTo(x + s * 0.75, y - s * 0.75); c.lineTo(x - s * 0.75, y + s * 0.75); c.stroke(); }
  }
  function plaque(c, x, y, w, h) { const k = h * 0.3; c.beginPath(); c.moveTo(x - w / 2 + k, y - h / 2); c.lineTo(x + w / 2 - k, y - h / 2); c.lineTo(x + w / 2, y - h / 2 + k); c.lineTo(x + w / 2, y + h / 2 - k); c.lineTo(x + w / 2 - k, y + h / 2); c.lineTo(x - w / 2 + k, y + h / 2); c.lineTo(x - w / 2, y + h / 2 - k); c.lineTo(x - w / 2, y - h / 2 + k); c.closePath(); }
  function clock(c, x, y, secs, u, t) {                          // the round clock: a glowing lantern tag on two cords
    const hot = secs <= 10, k = hot ? 1 + 0.1 * Math.abs(Math.sin(t * 6.3)) : 1, w = u * 3.4 * k, h = u * 1.3 * k;
    c.strokeStyle = P.goldDk; c.lineWidth = Math.max(1, u * 0.05); c.beginPath(); c.moveTo(x - w * 0.3, 0); c.lineTo(x - w * 0.3, y - h / 2); c.moveTo(x + w * 0.3, 0); c.lineTo(x + w * 0.3, y - h / 2); c.stroke();
    c.globalCompositeOperation = 'lighter'; putGlow(c, hot ? P.red : P.lampHot, x, y, w * 0.85, hot ? 0.7 : 0.5); c.globalCompositeOperation = 'source-over';
    c.fillStyle = P.plumDk; plaque(c, x, y, w + u * 0.16, h + u * 0.16); c.fill();
    c.fillStyle = hot ? P.red : '#ffcf6e'; plaque(c, x, y, w, h); c.fill();
    c.fillStyle = hot ? '#ff7a5c' : '#ffe9a6'; plaque(c, x, y, w * 0.8, h * 0.62); c.fill();
    c.strokeStyle = hot ? P.foil : P.goldDk; c.lineWidth = Math.max(1, u * 0.05); plaque(c, x, y, w - u * 0.22, h - u * 0.22); c.stroke();
    txt(c, D.clock(secs), x, y + h * 0.04, h * 0.7, hot ? '#fff' : P.ink);
  }
  function nameTag(c, x, y, name, col, px) {                     // a paper tag in the player's colour
    c.font = 'bold ' + Math.round(px) + 'px ' + SERIF;
    const w = c.measureText(name).width + px * 0.9, h = px * 1.42;
    c.fillStyle = P.plumDk; plaque(c, x, y, w + px * 0.3, h + px * 0.3); c.fill();
    c.fillStyle = col; plaque(c, x, y, w, h); c.fill();
    txt(c, name, x, y + px * 0.05, px, P.plumDk);
  }

  function create() {
    let map = null, bg = null, bgKey = '';
    const parts = new D.Parts(), says = [];
    let shake = 0, alarm = 0, alarmAt = null, lastBuzz = 0;
    const say = (x, y, str, col, size) => says.push({ x, y, str, col, size, age: 0 });

    // Camera follows the recorded actors, pulling out to show the distance between
    // the two dancers before closing in on the real Copycat.
    let lastAge = -1;
    function camera(c, W, H, s, me, f, top) {
      const r = s.replay, a = r.age, k = K.REPLAY;
      const ease = v => { v = RP.clamp(v, 0, 1); return v * v * (3 - 2 * v); };
      const pick = s.M.find(m => m.id === r.pick), guard = s.G.find(o => o.id === r.guard);
      const thief = s.M.find(m => m.id === s.me);
      const travel = thief && !r.correct ? ease((a - k.expose) / 1.4) : 0;
      const push = ease(a / k.freeze), pull = Math.sin(travel * Math.PI);
      const x = pick.x + (guard.x - pick.x) * .4 * (1 - push) + ((thief || pick).x - pick.x) * travel;
      const y = pick.y + (guard.y - pick.y) * .4 * (1 - push) + ((thief || pick).y - pick.y) * travel;
      const size = Math.min(H, W * .92);
      const scale = (size * (.105 + .22 * push) * (1 - .88 * pull)) / f.ts;
      const unit = f.ts * scale;
      c.save();
      c.fillStyle = P.night; c.fillRect(0, 0, W, H);
      c.translate(W / 2, H / 2 + unit * .37);
      c.scale(scale, scale);
      c.translate(-f.ox - x * f.ts, -top - f.oy - y * f.ts);
      const cue = at => lastAge < at && a >= at;
      if (cue(0)) me.sfx('lastGuess');
      if (cue(k.verdict)) {
        if (r.correct) me.sfx('catch'); else me.sfx('deny');
        me.buzz(130);
      }
      if (cue(k.expose + 1.2) && !r.correct) me.sfx('relic');
      lastAge = a;
      return { pick, thief, travel, pull, unit, size, x, y, guard };
    }

    function spotlight(c, W, H, r, shot, me) {
      const { pick, thief, travel, pull, unit, size, x, y, guard } = shot;
      const a = r.age, k = K.REPLAY, revealed = r.correct !== undefined;
      const real = travel > .5, subject = real ? thief : pick;
      const cx = W / 2 + (subject.x - x) * unit, cy = H / 2 + (subject.y - y) * unit;
      const accent = revealed && !real && !r.correct ? '#ff947b' : P.gold;
      const shade = c.createRadialGradient(cx, cy, size * .07, cx, cy, size * .64);
      shade.addColorStop(0, 'rgba(10,3,28,.13)'); shade.addColorStop(1, 'rgba(10,3,28,.94)');
      c.fillStyle = shade; c.fillRect(0, 0, W, H);
      // Keep the destination visible when both dancers shrink to map scale.
      if (thief && pull > .1) {
        const tx = W / 2 + (thief.x - x) * unit, ty = H / 2 + (thief.y - y) * unit;
        c.save();
        if (!real) dancer(c, tx, ty + unit * .37, unit * .47, thief.a, thief.sp / 2.6, k.freeze * .5, 2);
        c.globalAlpha = pull;
        c.strokeStyle = P.gold; c.lineWidth = size * .006;
        c.beginPath(); c.arc(tx, ty, unit * .82 + size * .024, 0, TAU); c.stroke();
        c.fillStyle = P.foil; diamond(c, tx, ty - unit * .82 - size * .065, size * .018, size * .03); c.fill();
        c.restore();
      }
      const burst = a - (real ? k.expose + 1.25 : k.verdict);
      c.save();
      c.globalAlpha = 1 - pull;
      c.fillStyle = 'rgba(255,218,130,.12)';
      c.beginPath(); c.moveTo(cx - unit * .25, 0); c.lineTo(cx + unit * .25, 0);
      c.lineTo(cx + unit * .72, cy + unit * .51); c.lineTo(cx - unit * .72, cy + unit * .51); c.fill();
      c.strokeStyle = accent; c.lineWidth = size * .005;
      c.beginPath(); c.ellipse(cx, cy + unit * .5, unit * .72, unit * .19, 0, 0, TAU); c.stroke();
      c.restore();
      // Lift the subject above other dancers even in a tightly packed crowd.
      const mode = !revealed ? 0 : real || r.correct ? 2 : 1;
      dancer(c, cx, cy + unit * .37, unit * .47, subject.a, subject.sp / 2.6, Math.min(a, k.freeze) * .5, mode);
      if (burst >= 0 && burst < 1.55) {
        c.save();
        c.globalAlpha = 1 - burst / 1.55;
        for (let i = 0; i < 26; i++) {
          const angle = i * 2.4, radius = size * (.12 + (.25 + i % 5 * .055) * Math.sqrt(burst));
          spark(c, cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius + size * .16 * burst * burst, size * (.008 + i % 3 * .005), i % 2 ? accent : P.ivory);
        }
        c.translate(cx + burst * size * .43, cy + size * (-.11 - burst * .8 + burst * burst));
        c.rotate(burst * 6); maskIcon(c, 0, 0, size * .09, false);
        c.restore();
      }
      const bar = H * .117;
      c.fillStyle = '#100923'; c.fillRect(0, 0, W, bar); c.fillRect(0, H - bar, W, bar);
      c.fillStyle = accent; c.fillRect(0, bar, W, 2); c.fillRect(0, H - bar, W, 2);
      const title = real ? 'THE REAL COPYCAT' : !revealed ? 'FINAL GUESS' : r.correct ? 'COPYCAT CAUGHT!' : 'INNOCENT!';
      const caption = real ? me.cast.solo.name + ' fooled the Guards' : !revealed
        ? me.who(guard.id).name + ' chose this dancer' : r.correct ? me.cast.solo.name + ' was the Copycat' : 'Where was the Copycat?';
      const label = (str, yy, px, col) => {
        c.font = 'bold ' + px + 'px ' + SERIF;
        txt(c, str, W / 2, yy, Math.min(px, px * W * .88 / c.measureText(str).width), col);
      };
      label(title, bar * .54, size * .073, accent);
      label(caption, H - bar * .47, size * .051, P.ivory);
      if (!revealed) {
        c.fillStyle = P.gold; c.fillRect(0, H - bar - size * .008, W * a / k.verdict, size * .008);
        txt(c, '◀◀  REPLAY', W / 2, bar + size * .052, size * .033, P.foil, { stroke: P.plumDk });
      }
    }

    function draw(c, W, H, s, me, t, dt) {
      if (!map) map = bakeMap();
      parts.step(dt);
      for (let i = says.length - 1; i >= 0; i--) { says[i].age += dt; if (says[i].age > 1.2) says.splice(i, 1); }
      shake = Math.max(0, shake - dt * 2.5); alarm = Math.max(0, alarm - dt * 0.7);
      const solo = !s.replay && (me.role === 'solo' || me.spy), mine = solo && !me.spy;
      const u = Math.min(W, H) / (me.screen ? 15 : 18), top = u * 1.5, f = D.fit(W, H - top, g.w, g.h), ts = f.ts;
      const sc = c.getTransform ? c.getTransform().a : 1, key = W + ':' + H + ':' + sc;
      if (key !== bgKey) { bgKey = key; bg = bakeBg(W, H, sc, u, f.ox, top + f.oy, g.w * ts, g.h * ts); }
      const shot = s.replay && camera(c, W, H, s, me, f, top);
      if (shot) { t = Math.min(s.replay.age, K.REPLAY.freeze) * .5; shake = alarm = 0; }
      c.drawImage(bg, 0, 0, W, H);
      c.save();
      c.translate(f.ox + (Math.random() - 0.5) * shake * ts, top + f.oy + (Math.random() - 0.5) * shake * ts);
      c.drawImage(map, 0, 0, g.w * ts, g.h * ts);
      // the lanterns breathe, the water glitters, the Guards carry their own light
      c.globalCompositeOperation = 'lighter';
      for (const L of LAMPS) putGlow(c, P.lampHot, L.x * ts, L.y * ts, ts * (L.rim ? 1.3 : 1.5), 0.16 + 0.08 * Math.sin(t * (2.3 + (L.k % 5) * 0.6) + L.k * 1.9));
      for (const k of s.G) if (!k.st) putGlow(c, P.lamp, k.x * ts, k.y * ts, ts * 1.7, 0.3);
      for (let i = 0; i < 3; i++) { const a = t * 0.35 + i * TAU / 3, fx = (FCX + Math.cos(a) * 0.68) * ts, fy = (FCY + Math.sin(a) * 0.62) * ts; putGlow(c, P.lamp, fx, fy, ts * 0.5, 0.75); }
      c.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 3; i++) {
        const a = t * 0.35 + i * TAU / 3, fx = (FCX + Math.cos(a) * 0.68) * ts, fy = (FCY + Math.sin(a) * 0.62) * ts;
        c.fillStyle = '#fff3c4'; c.beginPath(); c.ellipse(fx, fy, ts * 0.1, ts * 0.075, 0, 0, TAU); c.fill();
        const q = (t * 0.5 + i / 3) % 1; c.strokeStyle = 'rgba(190,255,245,' + (0.4 * (1 - q)) + ')'; c.lineWidth = Math.max(1, ts * 0.03); c.beginPath(); c.arc(FCX * ts, FCY * ts, ts * (0.3 + q * 0.8), 0, TAU); c.stroke();
      }
      // gems, and the empty cushions where gems used to be
      for (let i = 0; i < G.PEDS.length; i++) {
        const x = (G.PEDS[i][0] + 0.5) * ts, y = (G.PEDS[i][1] + 0.1) * ts;
        if (s.gems[i]) {
          c.globalCompositeOperation = 'lighter'; putGlow(c, GEMS[i], x, y - ts * 0.15, ts * 1.05, 0.5 + 0.12 * Math.sin(t * 2.5 + i)); c.globalCompositeOperation = 'source-over';
          gem(c, x, y - ts * 0.15, ts * 0.3, GEMS[i], t, i);
          const tw = Math.pow(Math.max(0, Math.sin(t * 1.6 + i * 2.2)), 10); if (tw > 0.05) spark(c, x + ts * 0.2, y - ts * 0.38, ts * 0.26 * tw, '#fff');
        } else { c.strokeStyle = 'rgba(251,240,216,0.55)'; c.lineWidth = Math.max(1, ts * 0.05); c.setLineDash([ts * 0.08, ts * 0.09]); c.beginPath(); c.ellipse(x, y + ts * 0.14, ts * 0.26, ts * 0.11, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
        if (solo && s.gems[i]) {                          // the Copycat sees where to stand
          c.save(); c.globalAlpha = 0.4 + (s.at === i ? 0.4 : 0); c.strokeStyle = P.foil; c.lineWidth = ts * 0.06; c.setLineDash([ts * 0.2, ts * 0.16]);
          c.beginPath(); c.arc((G.PEDS[i][0] + 0.5) * ts, (G.PEDS[i][1] + 0.5) * ts, K.STEAL_R * ts, 0, TAU); c.stroke(); c.restore();
          if (s.at === i && s.pr > 0) {
            c.lineCap = 'round'; c.strokeStyle = P.plumDk; c.lineWidth = ts * 0.24; c.beginPath(); c.arc(x, y - ts * 0.15, ts * 0.58, -Math.PI / 2, -Math.PI / 2 + TAU * s.pr); c.stroke();
            c.strokeStyle = P.gold; c.lineWidth = ts * 0.14; c.beginPath(); c.arc(x, y - ts * 0.15, ts * 0.58, -Math.PI / 2, -Math.PI / 2 + TAU * s.pr); c.stroke();
            const ea = -Math.PI / 2 + TAU * s.pr; spark(c, x + Math.cos(ea) * ts * 0.58, y - ts * 0.15 + Math.sin(ea) * ts * 0.58, ts * 0.3, '#fff');
          }
        }
      }
      if (alarm > 0 && alarmAt) {
        c.save(); c.globalAlpha = alarm * (0.5 + 0.5 * Math.sin(t * 22)); c.strokeStyle = P.red; c.lineWidth = ts * 0.14; c.beginPath(); c.arc(alarmAt.x * ts, alarmAt.y * ts, ts * (K.STEAL_R + 0.3), 0, TAU); c.stroke();
        c.lineWidth = ts * 0.05; c.beginPath(); c.arc(alarmAt.x * ts, alarmAt.y * ts, ts * (K.STEAL_R + 0.55), 0, TAU); c.stroke(); c.restore();
      }
      const self = solo ? s.M.find((m) => m.id === s.me) : null;
      if (self) {
        if (mine) for (const k of s.G) if (!k.st) {
          c.save(); c.globalAlpha = 0.24; c.fillStyle = P.red; c.beginPath(); c.arc(k.x * ts, k.y * ts, K.REACH * ts, 0, TAU); c.fill();
          c.globalAlpha = 0.7; c.strokeStyle = P.red; c.lineWidth = Math.max(1, ts * 0.045); c.setLineDash([ts * 0.12, ts * 0.12]); c.stroke(); c.restore();
        }
        c.save(); c.strokeStyle = P.foil; c.lineWidth = ts * 0.09; c.globalAlpha = 0.7 + 0.3 * Math.sin(t * 6);
        c.beginPath(); c.ellipse(self.x * ts, self.y * ts + ts * 0.15, ts * 0.58, ts * 0.26, 0, 0, TAU); c.stroke(); c.restore();
      }
      // everybody, back to front
      const list = s.M.map((m) => ({ m, y: m.y })).concat(s.G.map((k) => ({ k, y: k.y }))).sort((a, b) => a.y - b.y);
      for (const o of list) {
        if (o.m) {
          const m = o.m, show = m.o || (s.me && m.id === s.me && me.cast && !mine && !solo);     // unmasked: the mask comes off
          const thief = show && m.id === s.me;
          if (shot && m.id === (shot.travel > .5 ? shot.thief : shot.pick).id) continue;
          const innocent = m.o || (shot && m.id === shot.pick.id && s.replay.correct === false);
          dancer(c, m.x * ts, m.y * ts, ts * 0.47, m.a, m.sp / 2.6, t, thief ? 2 : innocent ? 1 : 0);
        } else {
          const k = o.k, w = me.who(k.id);
          guard(c, k.x * ts, k.y * ts, ts * 0.47, w, k, t);
          if (k.st) for (let i = 0; i < 3; i++) { c.fillStyle = P.gold; D.star(c, k.x * ts + Math.cos(t * 5 + i * 2.1) * ts * 0.5, k.y * ts - ts * 1.05 + Math.sin(t * 5 + i * 2.1) * ts * 0.14, ts * 0.13, t * 4); c.fill(); }
        }
      }
      if (shot) {
        c.restore(); // plaza
        c.restore(); // camera
        spotlight(c, W, H, s.replay, shot, me);
        return;
      }
      for (const k of s.G) { const w = me.who(k.id); nameTag(c, k.x * ts, k.y * ts - ts * 1.5, !me.screen && !solo && k.id === me.pid ? 'YOU' : w.name, w.col, Math.max(11, ts * (me.screen ? .4 : .3))); }
      if (self && mine) nameTag(c, self.x * ts, self.y * ts - ts * 1.45, 'YOU', P.foil, Math.max(11, ts * 0.32));
      parts.draw(c, ts);
      for (const q of says) { const k = Math.min(1, 0.5 + q.age * 6); c.globalAlpha = Math.min(1, (1.2 - q.age) * 3); txt(c, q.str, q.x * ts, (q.y - q.age * 0.9) * ts, q.size * ts * k, q.col, { stroke: P.plumDk, it: true }); }
      c.globalAlpha = 1;
      c.restore();

      // ---- HUD
      const need = s.need, pw = u * 6.2, ph = u * 1.25, hx = u * 0.5, hy = u * 0.32;
      ticket(c, hx, hy, pw, ph, P.wine, hx + pw - u * 2.3, hx + pw);
      for (let i = 0; i < need; i++) {
        const gx = hx + (need > 4 ? u * 0.66 + i * u * 0.68 : u * 0.75 + i * u * 0.82), gy = hy + ph / 2;
        if (i < s.stolen) { gem(c, gx, gy + u * 0.03, u * 0.3, P.magenta, 0, -i); spark(c, gx + u * 0.16, gy - u * 0.2, u * 0.16, '#fff'); }
        else { c.strokeStyle = 'rgba(58,20,69,0.7)'; c.lineWidth = Math.max(1, u * 0.05); c.setLineDash([u * 0.08, u * 0.07]); diamond(c, gx, gy, u * 0.22, u * 0.28); c.stroke(); c.setLineDash([]); }
      }
      txt(c, 'STOLEN', hx + pw - u * 1.2, hy + ph / 2 + u * 0.02, u * 0.44, P.foil);
      const rx = W - pw - u * 0.5;
      ticket(c, rx, hy, pw, ph, '#0f6f78', rx, rx + u * 2.3);
      txt(c, 'WRONG', rx + u * 1.2, hy + ph / 2 + u * 0.02, u * 0.44, P.foil);
      for (let i = 0; i < K.STRIKES; i++) maskIcon(c, rx + u * 3.25 + i * u * 1.05, hy + ph / 2, u * 0.36, i < s.wrong);
      clock(c, W / 2, u * 1.0, s.time, u, t);
      if (alarm > 0.35) {
        const k = 1 + 0.05 * Math.sin(t * 20), bw = Math.min(u * 9.6, W - u) * k, bh = u * 1.3 * k, by = mine && W < u * 22 ? u * 3.7 : u * 2.7;
        c.fillStyle = P.plumDk; plaque(c, W / 2, by, bw + u * 0.2, bh + u * 0.2); c.fill();
        c.fillStyle = P.red; plaque(c, W / 2, by, bw, bh); c.fill();
        c.strokeStyle = P.foil; c.lineWidth = Math.max(1, u * 0.05); plaque(c, W / 2, by, bw - u * 0.26, bh - u * 0.26); c.stroke();
        txt(c, 'A GEM IS GONE!', W / 2, by + u * 0.03, u * 0.82 * k, P.foil);
      }
      if (mine) {
        const bw = u * 4.6, bh = u * 0.86, bx = u * 0.6, by = u * 1.95, ready = s.wc <= 0, steal = s.at >= 0;
        c.save(); c.translate(0, bh * 0.08); c.fillStyle = 'rgba(4,2,14,0.5)'; ticketPath(c, bx, by, bw, bh); c.fill(); c.restore();
        c.fillStyle = '#b3a58c'; ticketPath(c, bx, by, bw, bh); c.fill();
        c.save(); ticketPath(c, bx, by, bw, bh); c.clip(); c.fillStyle = steal ? P.gold : ready ? '#8fe0a8' : P.paper; c.fillRect(bx, by, bw * (1 - s.wc), bh); c.restore();
        c.strokeStyle = P.ink; c.globalAlpha = 0.5; c.lineWidth = Math.max(1, u * 0.035); D.rr(c, bx + bh * 0.24, by + bh * 0.16, bw - bh * 0.48, bh * 0.68, bh * 0.08); c.stroke(); c.globalAlpha = 1;
        txt(c, steal ? 'HOLD TO STEAL' : s.wc > 0 ? '. . .' : 'WHISTLE!', bx + bw / 2, by + bh / 2 + u * 0.02, u * 0.44, P.ink);
        if (s.dg < 2.6) {                                  // a Guard is within arm's reach: the phone thumps
          const v = RP.clamp(1 - (s.dg - K.REACH) / 1.3, 0.2, 1);
          const gr = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.7);
          gr.addColorStop(0, 'rgba(255,40,60,0)'); gr.addColorStop(1, 'rgba(255,40,60,' + (0.3 * v * (0.7 + 0.3 * Math.sin(t * 12))) + ')');
          c.fillStyle = gr; c.fillRect(0, 0, W, H);
          if (t - lastBuzz > 0.75 - v * 0.45) { lastBuzz = t; me.buzz(30 + v * 50); }
        }
      }
    }

    const confetti = (x, y, n, v) => parts.burst(x, y, n, { col: [P.magenta, P.teal, P.saffron, P.emerald, P.ivory], v, size: 0.13, life: 1.1, type: 'leaf', g: 5, drag: 1.6 });
    function event(e, me) {
      switch (e.k) {
        case 'steal': me.sfx('alarm'); alarm = 1; alarmAt = { x: e.x, y: e.y }; parts.ring(e.x, e.y, P.red, 3, 0.8); parts.burst(e.x, e.y - 0.5, 16, { col: [P.gold, '#fff', P.foil], v: 4, type: 'star', size: 0.14, life: 0.6 }); shake = 0.2; if (me.role === 'solo') me.buzz(90); break;
        case 'spook': say(e.x, e.y - 1, '!', P.red, 0.9); parts.burst(e.x, e.y, 5, { col: [P.saffron, P.ivory], v: 3, size: 0.1, life: 0.4, type: 'leaf' }); break;
        case 'whistle': me.sfx('whistle'); break;
        case 'swipe': me.sfx('dive'); parts.burst(e.x, e.y, 5, { col: P.foil, v: 2, size: 0.1, life: 0.3, type: 'star' }); break;
        case 'wrong': me.sfx('thud'); me.sfx('deny'); say(e.x, e.y - 1, 'INNOCENT!', P.ivory, 0.8); parts.burst(e.x, e.y, 16, { col: [P.ivory, P.magenta, P.saffron], v: 5, size: 0.14, type: 'leaf' }); shake = 0.3; if (e.id === me.pid) me.buzz(250); break;
        case 'unmask': me.sfx('catch'); parts.burst(e.x, e.y, 30, { col: [P.gold, '#fff', '#ff6a3d'], v: 9, size: 0.22, life: 1, type: 'star' }); confetti(e.x, e.y, 40, 10); parts.ring(e.x, e.y, P.foil, 3, 0.6); say(e.x, e.y - 1, 'UNMASKED!', P.gold, 1.1); shake = 0.5; me.buzz(200); break;
        case 'tick': me.sfx('tick', 1, e.n); break;
        case 'timeup': me.sfx('horn'); break;
      }
    }
    return { draw, event, music: 'parade' };
  }
  RP.VIEWS.parade = { create };
})();
