// Rival Park - COMET CRASH (pictures). The big screen shows a comet's target only just before it lands.
// The Caller's phone shows every target from the moment it is tapped, plus the charges and the Big One meter.
// Look: a 1960s science-fair screenprint. Four flat inks on cream paper (midnight blue, a double hit of it for the key,
// coral, teal), halftone dots instead of gradients, second inks printed slightly out of register, condensed poster type.
// Coral is kept for danger: comets, hot craters, lives.
(function () {
  'use strict';
  const TAU = Math.PI * 2, G = RP.GAMES.comet, g = G.MAP, K = G.K;
  const TS = 48;
  const INK = { navy: '#1b2960', key: '#0b1234', coral: '#ff5a38', cream: '#f3e8cc', teal: '#2fb8a2' };
  const FONT = '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif', SQ = 0.74;
  const clamp = RP.clamp;

  // condensed poster lettering: a heavy grotesque squeezed sideways (the same on every device, no font files)
  function setFont(c, px) { c.font = '900 ' + Math.max(6, Math.round(px)) + 'px ' + FONT; }
  function typeW(c, str, px, sq) { setFont(c, px); return c.measureText(str).width * (sq || SQ); }
  function type(c, str, x, y, px, fill, align, sq) {
    c.save(); c.translate(x, y); c.scale(sq || SQ, 1); setFont(c, px);
    c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(str, 0, 0); c.restore();
  }
  function type2(c, str, x, y, px, fill, under, align, sq) {      // two inks, out of register
    type(c, str, x + px * 0.05, y + px * 0.045, px, under, align, sq); type(c, str, x, y, px, fill, align, sq);
  }
  function burstPath(c, x, y, R, n, inner, rot) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, rr = i % 2 ? R * inner : R; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }
  function disc(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }

  // halftone screens as repeating patterns (45 degree dot screen)
  const screens = {};
  function screen(c, col, ts, heavy) {
    const key = col + (heavy ? 'h' : '');
    let s = screens[key];
    if (!s) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 10;
      const x = cv.getContext('2d'); x.fillStyle = col;
      for (const p of [[2.5, 2.5], [7.5, 7.5], [-2.5, 7.5], [12.5, -2.5], [7.5, -2.5], [-2.5, 12.5]]) disc(x, p[0], p[1], heavy ? 2.9 : 2.1);
      s = screens[key] = { p: c.createPattern(cv, 'repeat') };
    }
    if (s.p.setTransform && typeof DOMMatrix === 'function') { const k = ts / 34; s.p.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0])); }
    return s.p;
  }
  // hand-set halftone: dots on a 45 degree grid whose size follows tone(x, y) in 0..1
  function halftone(c, x0, y0, x1, y1, pitch, col, tone) {
    c.fillStyle = col;
    const sx = pitch * 1.4142, sy = pitch * 0.7071;
    let j = 0;
    for (let y = y0; y <= y1; y += sy, j++) for (let x = x0 + (j % 2) * sx * 0.5; x <= x1; x += sx) {
      const v = tone(x, y); if (v <= 0.004) continue;
      c.beginPath(); c.arc(x, y, pitch * 0.62 * Math.sqrt(Math.min(1, v)), 0, TAU); c.fill();
    }
  }

  // ---------------------------------------------------------------- the printed field (baked once)
  function wallRects() {
    const seen = new Set(), out = [];
    for (let y = 1; y < g.h - 1; y++) for (let x = 1; x < g.w - 1; x++) {
      if (!g.solid(x, y) || seen.has(y * g.w + x)) continue;
      let w = 1, h = 1;
      while (x + w < g.w - 1 && g.solid(x + w, y)) w++;
      for (;;) { let ok = y + h < g.h - 1; for (let i = 0; ok && i < w; i++) ok = g.solid(x + i, y + h); if (!ok) break; h++; }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) seen.add((y + j) * g.w + x + i);
      out.push({ x, y, w, h });
    }
    return out;
  }
  function octPath(c, X, Y, Wd, Hd, ch) {
    c.beginPath(); c.moveTo(X + ch, Y); c.lineTo(X + Wd - ch, Y); c.lineTo(X + Wd, Y + ch); c.lineTo(X + Wd, Y + Hd - ch);
    c.lineTo(X + Wd - ch, Y + Hd); c.lineTo(X + ch, Y + Hd); c.lineTo(X, Y + Hd - ch); c.lineTo(X, Y + ch); c.closePath();
  }
  function bakeMap() {
    const cv = document.createElement('canvas'); cv.width = g.w * TS; cv.height = g.h * TS;
    const c = cv.getContext('2d'), ts = TS, IW = (g.w - 2) * ts, IH = (g.h - 2) * ts, cx = 15.5 * ts, cy = 9.5 * ts;
    c.fillStyle = INK.key; c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = INK.navy; c.fillRect(ts, ts, IW, IH);
    c.save(); c.beginPath(); c.rect(ts, ts, IW, IH); c.clip();
    // moon craters: a key crescent in the bowl, teal halftone on the lit wall
    const CR = [[4, 3.6, 1.25], [10.2, 7.4, 0.8], [20.4, 4.3, 1.0], [9.4, 16.2, 0.9], [21.8, 11.8, 1.3], [27.2, 15.6, 1.0], [3.2, 14.4, 0.75], [27.8, 3.4, 0.7], [17.8, 15.9, 0.5]];
    for (const q of CR) {
      const x = q[0] * ts, y = q[1] * ts, r = q[2] * ts;
      c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
      c.fillStyle = INK.key; c.fillRect(x - r, y - r, r * 2, r * 2);
      c.fillStyle = INK.navy; disc(c, x + r * 0.2, y + r * 0.2, r * 0.95);
      c.restore();
    }
    halftone(c, ts, ts, ts + IW, ts + IH, ts * 0.17, INK.teal, (x, y) => {
      let v = 0.1 * Math.pow(Math.max(0, Math.sin(x / ts * 0.42 + y / ts * 0.31) * Math.sin(x / ts * 0.13 - y / ts * 0.57 + 2)), 4);
      for (const q of CR) {
        const dx = x / ts - q[0], dy = y / ts - q[1], d = Math.hypot(dx, dy) / q[2];
        if (d < 1) v = Math.max(0, (dx + dy) / q[2] - 0.45) * 0.5;                    // lit inner wall
        else if (d < 1.35) v = Math.max(v, Math.max(0, -(dx + dy) / q[2] / d) * (1.3 - d) * 0.9);   // lit outer rim
      }
      return v;
    });
    // a star chart drawn round the observatory: range rings and bearing ticks
    c.strokeStyle = INK.teal; c.lineCap = 'butt';
    [3.6, 6.6, 9.6, 12.6, 15.6].forEach((r, i) => {
      c.lineWidth = ts * (i % 2 ? 0.03 : 0.04); c.setLineDash(i % 2 ? [ts * 0.12, ts * 0.2] : []);
      c.beginPath(); c.arc(cx, cy, r * ts, 0, TAU); c.stroke();
    });
    c.setLineDash([]); c.lineWidth = ts * 0.05;
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24, co = Math.cos(a), si = Math.sin(a), long = i % 6 === 0;
      for (const r of [6.6, 12.6]) { c.beginPath(); c.moveTo(cx + co * (r - (long ? 0.45 : 0.2)) * ts, cy + si * (r - (long ? 0.45 : 0.2)) * ts); c.lineTo(cx + co * (r + (long ? 0.45 : 0.2)) * ts, cy + si * (r + (long ? 0.45 : 0.2)) * ts); c.stroke(); }
    }
    // plotted stars: little teal crosses
    for (let i = 0; i < 16; i++) {
      const x = (1.6 + D.hash(i, 91) * (g.w - 3.2)) * ts, y = (1.6 + D.hash(i, 37) * (g.h - 3.2)) * ts, r = ts * (0.09 + D.hash(i, 5) * 0.08);
      c.lineWidth = ts * 0.045; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke();
    }
    c.restore();

    // the frame: a chart border with a cream key line, ruler ticks and grid letters
    c.strokeStyle = INK.cream; c.lineWidth = ts * 0.06; c.strokeRect(ts * 0.86, ts * 0.86, IW + ts * 0.28, IH + ts * 0.28);
    c.strokeStyle = INK.teal; c.lineWidth = ts * 0.05; c.strokeRect(ts * 0.2, ts * 0.2, cv.width - ts * 0.4, cv.height - ts * 0.4);
    c.strokeStyle = INK.cream; c.lineWidth = ts * 0.05;
    for (let i = 2; i < (g.w - 2) * 2 - 1; i++) { const x = ts + i * ts / 2 + ts * 0.5 - ts * 0.5, L = i % 2 ? 0.12 : 0.22; for (const y of [ts * 0.86, cv.height - ts * 0.86]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + (y < ts ? -1 : 1) * ts * L); c.stroke(); } }
    for (let i = 2; i < (g.h - 2) * 2 - 1; i++) { const y = ts + i * ts / 2, L = i % 2 ? 0.12 : 0.22; for (const x of [ts * 0.86, cv.width - ts * 0.86]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x < ts ? -1 : 1) * ts * L, y); c.stroke(); } }
    for (let i = 0; i < 6; i++) { const x = (3 + i * 5) * ts; type(c, 'ABCDEF'[i], x, ts * 0.42, ts * 0.36, INK.cream); type(c, 'ABCDEF'[i], x, cv.height - ts * 0.4, ts * 0.36, INK.cream); }
    for (let i = 0; i < 4; i++) { const y = (2.5 + i * 4.67) * ts; type(c, String(i + 1), ts * 0.42, y, ts * 0.36, INK.cream); type(c, String(i + 1), cv.width - ts * 0.42, y, ts * 0.36, INK.cream); }

    // rocks and instruments: flat teal masses, a hard key shadow, halftone on the far corner, a cream line out of register
    for (const r of wallRects()) {
      const X = r.x * ts + ts * 0.04, Y = r.y * ts + ts * 0.04, Wd = r.w * ts - ts * 0.08, Hd = r.h * ts - ts * 0.08, ch = ts * 0.2;
      c.fillStyle = INK.key; octPath(c, X + ts * 0.17, Y + ts * 0.2, Wd, Hd, ch); c.fill();
      c.fillStyle = INK.teal; octPath(c, X, Y, Wd, Hd, ch); c.fill();
      c.save(); octPath(c, X, Y, Wd, Hd, ch); c.clip();
      halftone(c, X, Y, X + Wd, Y + Hd, ts * 0.15, INK.key, (x, y) => clamp(((x - X) / Wd + (y - Y) / Hd - 0.95) * 0.95, 0, 0.8));
      c.restore();
      const mx = X + Wd / 2, my = Y + Hd / 2;
      if (r.w >= 3 && r.h >= 3) {                 // the observatory dome, its slit turned to where the comets come from
        const R = ts * 1.16;
        c.fillStyle = INK.key; disc(c, mx + ts * 0.1, my + ts * 0.12, R);
        c.fillStyle = INK.cream; disc(c, mx, my, R);
        c.save(); c.beginPath(); c.arc(mx, my, R, 0, TAU); c.clip();
        halftone(c, mx - R, my - R, mx + R, my + R, ts * 0.13, INK.navy, (x, y) => clamp(((x - mx) + (y - my)) / R * 0.6 + 0.05, 0, 0.85));
        c.translate(mx, my); c.rotate(-1.14);
        c.fillStyle = INK.key; c.fillRect(-ts * 0.1, -ts * 0.17, R * 1.2, ts * 0.34);
        c.fillStyle = INK.teal; c.fillRect(ts * 0.06, -ts * 0.06, R * 0.5, ts * 0.12);
        c.restore();
        c.strokeStyle = INK.key; c.lineWidth = ts * 0.07; c.beginPath(); c.arc(mx, my, R, 0, TAU); c.stroke();
        c.fillStyle = INK.key; disc(c, mx, my, ts * 0.2); c.fillStyle = INK.cream; disc(c, mx - ts * 0.03, my - ts * 0.03, ts * 0.1);
      } else if (r.w === 2 && r.h === 2) {        // a listening dish
        c.strokeStyle = INK.key; c.lineWidth = ts * 0.08;
        c.beginPath(); c.arc(mx, my, ts * 0.62, 0, TAU); c.stroke(); c.beginPath(); c.arc(mx, my, ts * 0.34, 0, TAU); c.stroke();
        c.fillStyle = INK.cream; disc(c, mx, my, ts * 0.13);
        c.strokeStyle = INK.cream; c.lineWidth = ts * 0.06; c.beginPath(); c.arc(mx - ts * 0.04, my - ts * 0.04, ts * 0.62, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
      } else {                                    // a slab: stencilled chevrons
        c.save(); octPath(c, X, Y, Wd, Hd, ch); c.clip(); c.strokeStyle = INK.key; c.lineWidth = ts * 0.1;
        const vert = r.h > r.w, n = 3;
        for (let i = 0; i < n; i++) {
          const k = (i + 0.5) / n; c.beginPath();
          if (vert) { const y = Y + Hd * k; c.moveTo(X + Wd * 0.18, y + ts * 0.12); c.lineTo(mx, y - ts * 0.12); c.lineTo(X + Wd * 0.82, y + ts * 0.12); }
          else { const x = X + Wd * k; c.moveTo(x - ts * 0.12, Y + Hd * 0.18); c.lineTo(x + ts * 0.12, my); c.lineTo(x - ts * 0.12, Y + Hd * 0.82); }
          c.stroke();
        }
        c.restore();
      }
      c.strokeStyle = INK.cream; c.lineWidth = ts * 0.05; c.lineJoin = 'miter';
      octPath(c, X - ts * 0.05, Y - ts * 0.05, Wd, Hd, ch); c.stroke();
    }
    return cv;
  }

  // the sheet of paper everything is printed on (per canvas size)
  function bakePaper(W, H, u, top, f) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    c.fillStyle = INK.cream; c.fillRect(0, 0, W, H);
    const far = Math.max(W, H) * 0.95;
    halftone(c, 0, top + u * 0.3, W, H, Math.max(5, u * 0.2), INK.teal, (x, y) => { const d = 1 - Math.hypot(W - x, top - y) / far, e = Math.min(x, W - x, H - y) / (u * 1.1); return d > 0 && (f.ox <= u * 2.4 || e < 1) ? d * d * 0.5 * (f.ox > u * 2.4 ? 1 - e : d * 0.6) : 0; });
    const mw = g.w * f.ts, mh = g.h * f.ts;
    if (f.ox > u * 2.4) {                         // side margins: the title runs up the right-hand one
      const px = Math.min(f.ox * 0.62, (H - top) * 0.115), x = W - f.ox / 2, y = top + (H - top) * 0.47;
      c.save(); c.translate(x, y); c.rotate(-Math.PI / 2);
      type2(c, 'COMET CRASH', 0, 0, px, INK.navy, INK.coral, 'center', 0.7);
      c.restore();
      // printer's colour bar and a credit line in the left one
      const bx = f.ox / 2, by = H - u * 1.0, r = Math.min(u * 0.34, f.ox * 0.1);
      [INK.navy, INK.coral, INK.teal, INK.key].forEach((k, i) => { c.fillStyle = k; disc(c, bx + (i - 1.5) * r * 2.5, by, r); });
      c.save(); c.translate(bx, top + (H - top) * 0.55); c.rotate(-Math.PI / 2);
      type(c, 'STAR SHARD SURVEY  ★  FIELD CHART No. 6', 0, 0, Math.min(u * 0.42, f.ox * 0.2), INK.navy, 'center', 0.8);
      c.restore();
    } else if (f.oy > u * 3) {                    // tall paper: the title sits under the chart
      const px = Math.min(W * 0.17, f.oy * 0.36), y = top + f.oy + mh + f.oy * 0.36;
      type2(c, 'COMET CRASH', W / 2, y, px, INK.navy, INK.coral, 'center', 0.7);
      c.fillStyle = INK.navy; c.fillRect(W * 0.12, y - px * 0.72, W * 0.76, Math.max(2, px * 0.05)); c.fillRect(W * 0.12, y + px * 0.62, W * 0.76, Math.max(2, px * 0.05));
      type(c, 'STAR SHARD SURVEY  ★  FIELD CHART No. 6', W / 2, y + px * 0.95, px * 0.2, INK.navy, 'center', 0.85);
    }
    // the chart's second ink, printed a touch low and right
    c.fillStyle = INK.teal; c.fillRect(f.ox + f.ts * 0.14, top + f.oy + f.ts * 0.14, mw, mh);
    return cv;
  }

  function create() {
    let map = null, paper = null, paperKey = '', geo = null, shake = 0, nope = 0, flash = 0;
    const fx = [], hot = new Map(), scars = [];
    const add = (o) => { if (fx.length < 420) fx.push(Object.assign({ k: 'bit', age: 0, life: 0.5, vx: 0, vy: 0, drag: 2, size: 0.15, sh: 'dot', col: INK.cream, rot: Math.random() * TAU }, o)); };
    function spray(x, y, n, o) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU, v = (o.v || 4) * (0.35 + Math.random() * 0.65);
        add(Object.assign({}, o, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: (o.life || 0.6) * (0.6 + Math.random() * 0.6), size: (o.size || 0.15) * (0.6 + Math.random() * 0.7), col: Array.isArray(o.col) ? o.col[i % o.col.length] : o.col }));
      }
    }
    function stepFx(dt) {
      for (let i = fx.length - 1; i >= 0; i--) {
        const p = fx[i]; p.age += dt;
        if (p.age >= p.life) { fx.splice(i, 1); continue; }
        const d = Math.max(0, 1 - p.drag * dt); p.vx *= d; p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt;
      }
    }
    function drawFx(c, ts) {                        // everything is flat ink: things shrink or thin out, they do not fade
      for (const p of fx) {
        const f = p.age / p.life, x = p.x * ts, y = p.y * ts;
        if (p.k === 'bit') {
          const s = p.size * ts * (1 - f * f); c.fillStyle = p.col;
          if (p.sh === 'tri') { c.beginPath(); for (let i = 0; i < 3; i++) c.lineTo(x + Math.cos(p.rot + i * 2.094) * s * 1.3, y + Math.sin(p.rot + i * 2.094) * s * 1.3); c.fill(); }
          else if (p.sh === 'star') { D.star(c, x, y, s * 1.4, p.rot, 4); c.fill(); }
          else disc(c, x, y, s);
        } else if (p.k === 'rings') {
          const e = 1 - (1 - f) * (1 - f); c.strokeStyle = p.col;
          for (let i = 0; i < 2; i++) { const R = p.size * ts * (0.2 + 0.8 * e) * (1 - i * 0.3); c.lineWidth = Math.max(ts * 0.05, ts * (0.2 - i * 0.07) * (1 - f)); c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); }
        } else if (p.k === 'burst') {               // the impact: a starburst that opens, then is eaten from the middle
          const e = Math.min(1, f / 0.22), R = p.size * ts * (0.35 + 0.65 * (1 - (1 - e) * (1 - e))), n = p.big ? 18 : 12, flip = Math.floor(p.age * 14) % 2 ? Math.PI / n : 0;
          const hole = f > 0.4 ? R * 0.92 * (f - 0.4) / 0.6 : 0;
          const lay = (col, k, off, rot) => {
            c.fillStyle = col; burstPath(c, x + off, y + off, R * k, n, 0.62, p.rot + rot);
            if (hole > 0 && hole < R * k * 0.6) { c.moveTo(x + off + hole, y + off); c.arc(x + off, y + off, hole, 0, TAU, true); }
            c.fill('evenodd');
          };
          if (hole < R * 0.55) { lay(INK.teal, 1.0, ts * 0.13, flip); lay(INK.coral, 1.0, 0, flip); lay(INK.cream, 0.7, 0, flip + Math.PI / n); }
          else { c.fillStyle = INK.coral; for (let i = 0; i < n; i++) { const a = p.rot + i * TAU / n; disc(c, x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.86, ts * 0.16 * (1 - f) * 2.2); } }
        } else if (p.k === 'word') {                // a printed shout on a cream starburst
          const pop = Math.min(1, p.age * 9), out = f > 0.8 ? (1 - f) / 0.2 : 1, s = p.size * ts * (pop < 1 ? pop * 1.15 : 1) * out;
          c.save(); c.translate(x, y - Math.min(1, p.age * 3) * ts * 0.9); c.rotate(-0.14);
          const w = typeW(c, p.str, s) * 0.5 + s * 0.6;
          c.save(); c.scale(w / s, 1); c.fillStyle = INK.key; burstPath(c, s * 0.08, s * 0.1, s, 11, 0.74, 0.2); c.fill(); c.fillStyle = INK.cream; burstPath(c, 0, 0, s, 11, 0.74, 0.2); c.fill(); c.restore();
          type2(c, p.str, 0, s * 0.04, s, p.col, INK.key);
          c.restore();
        }
      }
    }

    // a Stargazer: a little astronomer in a team-colour suit and helmet, cream visor, brass-less cream telescope
    function gazer(c, x, y, r, o, t) {
      const col = o.col, dark = D.shade(col, -0.36), a = o.a || 0, ax = Math.cos(a), ay = Math.sin(a);
      const mv = o.lying ? 0 : Math.min(1, o.sp || 0), ph = t * 13 + (o.seed || 0), bob = mv > 0.1 ? Math.abs(Math.sin(ph)) * r * 0.14 * mv : 0;
      c.save();
      if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
      c.fillStyle = INK.key; c.beginPath(); c.ellipse(x + r * 0.14, y + r * 0.68, r * (o.lying ? 1.1 : 0.82), r * 0.3, 0, 0, TAU); c.fill();
      c.translate(x, y);
      if (o.lying) { c.translate(0, r * 0.25); c.rotate(o.lying); c.translate(0, r * 0.2); }
      const coat = (dx, dy) => { c.beginPath(); c.moveTo(-r * 0.4 + dx, -r * 0.2 - bob + dy); c.lineTo(r * 0.4 + dx, -r * 0.2 - bob + dy); c.lineTo(r * 0.74 + dx, r * 0.52 + dy); c.quadraticCurveTo(dx, r * 0.86 + dy, -r * 0.74 + dx, r * 0.52 + dy); c.closePath(); };
      // boots
      c.fillStyle = INK.key;
      for (const s of [-1, 1]) { const st = Math.sin(ph + (s > 0 ? Math.PI : 0)) * r * 0.16 * mv; c.beginPath(); c.ellipse(s * r * 0.34 + ax * st, r * 0.68 + ay * st * 0.6, r * 0.25, r * 0.16, 0, 0, TAU); c.fill(); }
      const scope = () => {
        const x0 = ax * r * 0.25, y0 = r * 0.12 - bob + ay * r * 0.1, x1 = ax * r * 1.3, y1 = r * 0.02 - bob + ay * r * 0.9;
        c.lineCap = 'butt'; c.strokeStyle = INK.key; c.lineWidth = r * 0.44; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 + ax * r * 0.06, y1 + ay * r * 0.04); c.stroke();
        c.strokeStyle = INK.cream; c.lineWidth = r * 0.22; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        c.lineWidth = r * 0.34; c.beginPath(); c.moveTo(x0 + (x1 - x0) * 0.72, y0 + (y1 - y0) * 0.72); c.lineTo(x1, y1); c.stroke();
      };
      if (!o.lying && ay < 0.15) scope();
      c.fillStyle = INK.cream; coat(-r * 0.08, -r * 0.08); c.fill(); disc(c, ax * r * 0.08 - r * 0.08, -r * 0.68 - bob - r * 0.08, r * 0.64);
      c.fillStyle = INK.key; coat(r * 0.09, r * 0.09); c.fill();
      c.fillStyle = col; coat(0, 0); c.fill();
      c.fillStyle = dark; c.beginPath(); c.moveTo(r * 0.14, -r * 0.2 - bob); c.lineTo(r * 0.4, -r * 0.2 - bob); c.lineTo(r * 0.74, r * 0.52); c.quadraticCurveTo(r * 0.5, r * 0.66, r * 0.3, r * 0.7); c.closePath(); c.fill();
      c.fillStyle = INK.cream; c.fillRect(-r * 0.3, r * 0.08 - bob * 0.5, r * 0.3, r * 0.1);          // chest stripe
      if (!o.lying && ay >= 0.15) scope();
      // helmet
      const hr = r * 0.64, hx = ax * r * 0.08, hy = -r * 0.68 - bob;
      if (o.bot) {                                  // stand-in robots wear an aerial
        c.strokeStyle = INK.key; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(hx, hy - hr * 0.8); c.lineTo(hx, hy - hr * 1.55); c.stroke();
        c.fillStyle = INK.key; disc(c, hx + r * 0.04, hy - hr * 1.56, hr * 0.24);
        c.fillStyle = Math.sin(t * 5 + (o.seed || 0)) > 0 ? INK.cream : INK.teal; disc(c, hx, hy - hr * 1.6, hr * 0.2);
      }
      c.fillStyle = INK.key; disc(c, hx + r * 0.09, hy + r * 0.09, hr);
      c.fillStyle = col; disc(c, hx, hy, hr);
      c.fillStyle = dark; c.beginPath(); c.arc(hx, hy, hr, -0.9, 1.5); c.arc(hx - hr * 0.42, hy - hr * 0.3, hr * 1.02, 1.05, -0.45, true); c.closePath(); c.fill();
      const vx = hx + ax * hr * 0.26, vy = hy + hr * 0.1 + ay * hr * 0.24;
      c.fillStyle = INK.key; c.beginPath(); c.ellipse(vx + hr * 0.05, vy + hr * 0.06, hr * 0.68, hr * 0.5, 0, 0, TAU); c.fill();
      c.fillStyle = INK.cream; c.beginPath(); c.ellipse(vx, vy, hr * 0.66, hr * 0.48, 0, 0, TAU); c.fill();
      c.fillStyle = INK.key; c.strokeStyle = INK.key; c.lineWidth = hr * 0.12; c.lineCap = 'round';
      for (const s of [-1, 1]) {
        const ex = vx + s * hr * 0.27 + ax * hr * 0.08, ey = vy + ay * hr * 0.06;
        if (o.lying) { const q = hr * 0.13; c.beginPath(); c.moveTo(ex - q, ey - q); c.lineTo(ex + q, ey + q); c.moveTo(ex + q, ey - q); c.lineTo(ex - q, ey + q); c.stroke(); }
        else { c.beginPath(); c.ellipse(ex, ey, hr * 0.11, hr * (Math.sin(t * 0.9 + (o.seed || 0) * 7) > 0.985 ? 0.03 : 0.17), 0, 0, TAU); c.fill(); }
      }
      c.restore();
    }
    function tag(c, x, y, name, col, px) {          // a printed label slip in the player's colour
      const w = typeW(c, name, px, 0.8) + px * 0.8, h = px * 1.36;
      c.fillStyle = INK.key; c.fillRect(x - w / 2 + px * 0.14, y - h / 2 + px * 0.14, w, h);
      c.beginPath(); c.moveTo(x - px * 0.3 + px * 0.14, y + h / 2); c.lineTo(x + px * 0.44, y + h / 2); c.lineTo(x + px * 0.1, y + h / 2 + px * 0.5); c.fill();
      c.fillStyle = col; c.fillRect(x - w / 2, y - h / 2, w, h);
      c.beginPath(); c.moveTo(x - px * 0.3, y + h / 2 - 1); c.lineTo(x + px * 0.3, y + h / 2 - 1); c.lineTo(x, y + h / 2 + px * 0.36); c.fill();
      type(c, name, x, y + px * 0.06, px, INK.key, 'center', 0.8);
    }
    function shard(c, x, y, r, t, i) {
      const tick = Math.floor(t * 2.5 + i * 0.37) % 2, rot = Math.PI / 4 + Math.sin(t * 2 + i) * 0.22;
      c.fillStyle = INK.key; disc(c, x, y, r * 1.75);
      c.strokeStyle = INK.teal; c.lineWidth = Math.max(1, r * 0.09); c.beginPath(); c.arc(x, y, r * 1.75, 0, TAU); c.stroke();
      y += Math.sin(t * 3 + i) * r * 0.1;
      c.strokeStyle = INK.cream; c.lineWidth = Math.max(1, r * 0.11); c.lineCap = 'butt';
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + (tick ? Math.PI / 4 : 0), r0 = r * (tick ? 1.0 : 1.3), r1 = r * (tick ? 1.32 : 1.62); c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); c.stroke(); }
      c.fillStyle = INK.teal; D.star(c, x + r * 0.17, y + r * 0.17, r * 1.08, rot - Math.PI / 4, 4); c.fill();
      c.fillStyle = INK.cream; D.star(c, x, y, r * 1.08, rot - Math.PI / 4, 4); c.fill();
      c.fillStyle = INK.teal; D.star(c, x, y, r * 0.36, rot, 4); c.fill();
    }
    function mark(c, m, ts, t, solo) {              // a comet's target on the ground
      const x = m.x * ts, y = m.y * ts, R = m.r * ts, shown = m.f <= m.w, k = clamp(1 - m.f / m.w, 0, 1);
      if (!shown) {                                 // (Caller only) pencilled in: the team cannot see it yet
        if (!solo) return;
        const total = m.big ? K.BIG_FUSE : K.FUSE;
        c.strokeStyle = INK.cream; c.lineWidth = ts * 0.07; c.lineCap = 'butt';
        c.setLineDash([ts * 0.22, ts * 0.16]); c.lineDashOffset = -t * ts * 0.6; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
        c.lineWidth = ts * 0.05; c.beginPath(); c.moveTo(x - R * 0.2, y); c.lineTo(x + R * 0.2, y); c.moveTo(x, y - R * 0.2); c.lineTo(x, y + R * 0.2); c.stroke();
        c.lineWidth = ts * 0.12; c.beginPath(); c.arc(x, y, R * 0.5, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(m.f / total, 0, 1)); c.stroke();
        return;
      }
      const blink = Math.sin(t * 20) > 0, gr = R * (0.4 + 0.6 * k);
      c.fillStyle = INK.key; disc(c, x, y, gr);
      c.fillStyle = screen(c, INK.coral, ts, k > 0.55); disc(c, x, y, gr);
      c.strokeStyle = INK.coral; c.lineCap = 'butt'; c.lineWidth = ts * 0.05;
      for (const q of m.big ? [0.2, 0.4, 0.6, 0.8] : [0.36, 0.68]) { c.beginPath(); c.arc(x, y, R * q, 0, TAU); c.stroke(); }
      c.strokeStyle = INK.teal; c.lineWidth = ts * 0.12; c.beginPath(); c.arc(x + ts * 0.07, y + ts * 0.07, R, 0, TAU); c.stroke();
      c.strokeStyle = blink ? INK.cream : INK.coral; c.lineWidth = ts * 0.13; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke();
      const n = m.big ? 8 : 4; c.lineWidth = ts * 0.11;
      for (let i = 0; i < n; i++) { const a = i * TAU / n + (m.big ? t * 0.8 : 0), co = Math.cos(a), si = Math.sin(a); c.beginPath(); c.moveTo(x + co * R * 0.86, y + si * R * 0.86); c.lineTo(x + co * (R + ts * 0.3), y + si * (R + ts * 0.3)); c.stroke(); }
      if (solo) { const total = m.big ? K.BIG_FUSE : K.FUSE; c.strokeStyle = INK.cream; c.lineWidth = ts * 0.12; c.beginPath(); c.arc(x, y, R * 0.5, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(m.f / total, 0, 1)); c.stroke(); }
    }
    function falling(c, m, ts) {                    // the comet itself: a coral wedge streaking in from the top right, its tail breaking into halftone
      if (m.f > m.w) return;
      const k = m.f / m.w, hgt = ts * 13 * k, x = m.x * ts + hgt * 0.45, y = m.y * ts - hgt, r = ts * (m.big ? 1.0 : 0.52);
      const ux = 0.419, uy = -0.908, px = 0.908, py = 0.419, len = r * 7.5;
      const wedge = (o, L) => { c.beginPath(); c.moveTo(x + px * r + o, y + py * r + o); c.lineTo(x + ux * len * L + o, y + uy * len * L + o); c.lineTo(x - px * r + o, y - py * r + o); c.closePath(); c.fill(); };
      c.fillStyle = INK.teal; wedge(r * 0.3, 0.62);
      c.fillStyle = INK.coral; wedge(0, 0.56);
      for (let i = 0; i < 11; i++) {
        const d = len * (0.2 + 0.8 * i / 10), w = r * (1 - 0.55 * i / 10), rr = r * (0.3 * (1 - i / 10.5) + 0.03);
        for (const j of i % 2 ? [-0.55, 0.55] : [-1.1, 0, 1.1]) disc(c, x + ux * d + px * j * w * 0.62, y + uy * d + py * j * w * 0.62, rr);
      }
      c.strokeStyle = INK.cream; c.lineWidth = Math.max(1, r * 0.12); c.lineCap = 'butt';
      for (const j of [-1.45, 1.45]) { c.beginPath(); c.moveTo(x + px * j * r + ux * r * 0.6, y + py * j * r + uy * r * 0.6); c.lineTo(x + px * j * r + ux * r * 3.2, y + py * j * r + uy * r * 3.2); c.stroke(); }
      c.fillStyle = INK.key; disc(c, x + r * 0.16, y + r * 0.16, r * 1.08);
      c.fillStyle = INK.coral; disc(c, x, y, r * 1.08);
      c.fillStyle = INK.cream; disc(c, x - ux * r * 0.26, y - uy * r * 0.26, r * 0.6);
      c.fillStyle = INK.coral; disc(c, x - ux * r * 0.4, y - uy * r * 0.4, r * 0.22);
    }
    function crater(c, q, ts, t) {                  // hot: flat coral with a printed dot ring
      const x = q.x * ts, y = q.y * ts, R = q.r * ts, a = clamp(q.t / 0.6, 0, 1), flip = Math.floor(t * 7 + q.id) % 2;
      c.fillStyle = INK.key; disc(c, x, y, R * 1.16);
      c.fillStyle = INK.teal; burstPath(c, x + ts * 0.08, y + ts * 0.08, R * (0.3 + 0.7 * a), 14, 0.86, flip * 0.224 + q.id); c.fill();
      c.fillStyle = INK.coral; burstPath(c, x, y, R * (0.3 + 0.7 * a), 14, 0.86, flip * 0.224 + q.id); c.fill();
      c.fillStyle = INK.key;
      for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + (flip ? 0.26 : 0); disc(c, x + Math.cos(an) * R * 0.72 * a, y + Math.sin(an) * R * 0.72 * a, R * 0.075 * a); }
      c.fillStyle = INK.cream; burstPath(c, x, y, R * 0.42 * a, 8, 0.55, flip ? 0.39 : 0); c.fill();
      c.fillStyle = INK.coral; disc(c, x, y, R * 0.13 * a);
      c.strokeStyle = INK.coral; c.lineWidth = ts * 0.06; c.setLineDash([ts * 0.14, ts * 0.12]); c.beginPath(); c.arc(x, y, R * 1.02, 0, TAU); c.stroke(); c.setLineDash([]);
    }
    function scar(c, q, ts, t) {                    // where one landed: a dot ring left in the print, wearing away
      const x = q.x * ts, y = q.y * ts, R = q.r * ts, f = clamp((t - q.t0) / 26, 0, 1), s = 1 - f * f;
      c.fillStyle = INK.teal; const n = Math.max(12, Math.round(q.r * 16));
      for (let i = 0; i < n; i++) { const an = i * TAU / n; disc(c, x + Math.cos(an) * R, y + Math.sin(an) * R, ts * 0.055 * s); }
      for (let i = 0; i < n / 2; i++) { const an = (i + 0.5) * TAU / (n / 2); disc(c, x + Math.cos(an) * R * 0.6, y + Math.sin(an) * R * 0.6, ts * 0.04 * s); }
    }

    function draw(c, W, H, s, me, t, dt) {
      if (!map) map = bakeMap();
      stepFx(dt);
      shake = Math.max(0, shake - dt * 2.5); nope = Math.max(0, nope - dt * 3); flash = Math.max(0, flash - dt * 3);
      const solo = me.role === 'solo' || me.spy, mine = solo && !me.spy;
      const u = Math.min(W, H) / (me.screen ? 15 : 18), top = u * 1.5, f = D.fit(W, H - top, g.w, g.h), ts = f.ts;
      geo = { ox: f.ox, oy: top + f.oy, ts };
      const key = W + 'x' + H;
      if (key !== paperKey) { paper = bakePaper(W, H, u, top, f); paperKey = key; }
      c.drawImage(paper, 0, 0);
      c.save();
      c.translate(f.ox + (Math.random() - 0.5) * shake * ts, top + f.oy + (Math.random() - 0.5) * shake * ts);
      c.drawImage(map, 0, 0, g.w * ts, g.h * ts);
      // craters: remember the ones that have cooled so they leave a mark
      for (const q of s.C) hot.set(q.id, { id: q.id, x: q.x, y: q.y, r: q.r, seen: t });
      for (const [id, q] of hot) if (q.seen !== t) { hot.delete(id); q.t0 = t; scars.push(q); if (scars.length > 16) scars.shift(); }
      while (scars.length && t - scars[0].t0 > 26) scars.shift();
      c.save(); c.beginPath(); c.rect(ts, ts, (g.w - 2) * ts, (g.h - 2) * ts); c.clip();
      for (const q of scars) scar(c, q, ts, t);
      c.restore();
      for (const q of s.C) {
        crater(c, q, ts, t);
        if (Math.random() < 0.22) add({ x: q.x + (Math.random() - 0.5) * q.r, y: q.y + (Math.random() - 0.5) * q.r, col: Math.random() < 0.5 ? INK.coral : INK.cream, sh: 'tri', size: 0.11, life: 0.6, vy: -1.8, vx: 0.8 });
      }
      for (const m of s.M) mark(c, m, ts, t, solo);
      for (const q of s.S) shard(c, q.x * ts, q.y * ts, ts * 0.42, t, q.id);
      for (const r of s.R.slice().sort((a, b) => a.y - b.y)) {
        const w = me.who(r.id), x = r.x * ts, y = r.y * ts, you = !me.screen && !solo && r.id === me.pid;
        if (r.rl && Math.random() < 0.8) add({ x: r.x, y: r.y, col: w.col, size: 0.2, life: 0.3, sh: 'tri' });
        gazer(c, x, y, ts * 0.54, { col: w.col, a: r.a, sp: r.sp / 4.7, bot: w.bot, seed: w.slot, lying: r.o ? 1.2 + w.slot : false, alpha: (r.sf && !r.o && Math.sin(t * 30) > 0) || r.rl ? 0.55 : 1 }, t);
        if (r.o) { for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? INK.coral : INK.cream; D.star(c, x + Math.cos(t * 4 + i * 2.1) * ts * 0.5, y - ts * 0.6 + Math.sin(t * 4 + i * 2.1) * ts * 0.14, ts * 0.15, 0.4, 4); c.fill(); } continue; }
        tag(c, x, y - ts * 1.8, you ? 'YOU' : w.name, w.col, Math.max(13, ts * 0.46));
        if (r.rc > 0) {                               // dive coming back
          const bw = ts * 1.0, bh = Math.max(3, ts * 0.14), bx = x - bw / 2, by = y + ts * 0.86, o = Math.max(1.5, ts * 0.04);
          c.fillStyle = INK.key; c.fillRect(bx - o, by - o, bw + o * 2, bh + o * 2); c.fillStyle = INK.teal; c.fillRect(bx, by, bw * (1 - r.rc), bh);
        }
      }
      for (const m of s.M) falling(c, m, ts);
      drawFx(c, ts);
      c.restore();
      if (flash > 0.02) { c.fillStyle = 'rgba(243,232,204,' + (flash * 0.28).toFixed(3) + ')'; c.fillRect(0, 0, W, H); }

      // ---- HUD: a masthead in poster lettering
      c.fillStyle = INK.cream; c.fillRect(0, 0, W, top);
      c.fillStyle = INK.navy; c.fillRect(0, top - u * 0.07, W, u * 0.07);
      const my = u * 0.72;
      // shards (left)
      c.fillStyle = INK.coral; burstPath(c, u * 1.2 + u * 0.05, my + u * 0.05, u * 0.62, 12, 0.7, t * 0.3); c.fill();
      c.fillStyle = INK.navy; burstPath(c, u * 1.2, my, u * 0.62, 12, 0.7, t * 0.3); c.fill();
      c.fillStyle = INK.cream; D.star(c, u * 1.2, my, u * 0.42, 0, 4); c.fill();
      const gs = String(s.got), gw = typeW(c, gs, u * 1.2);
      type2(c, gs, u * 2.05, my + u * 0.04, u * 1.2, INK.navy, INK.teal, 'left');
      type(c, 'STAR SHARDS', u * 2.25 + gw, u * 0.36, u * 0.4, INK.navy, 'left', 0.82);
      type(c, 'OF ' + s.need, u * 2.25 + gw, u * 0.88, u * 0.56, INK.navy, 'left');
      const lx = u * 2.25 + gw, lw = Math.min(u * 3.4, W * 0.5 - u * 2.1 - lx);
      if (lw > u) { c.fillStyle = INK.navy; c.fillRect(lx, u * 1.2, lw, u * 0.06); c.fillStyle = INK.teal; c.fillRect(lx, u * 1.12, lw * clamp(s.got / s.need, 0, 1), u * 0.22); c.fillStyle = INK.navy; c.fillRect(lx + lw * clamp(s.got / s.need, 0, 1) - u * 0.04, u * 1.06, u * 0.08, u * 0.34); }
      // lives (right)
      const low = s.lives <= 2, ls = String(s.lives), lvw = typeW(c, ls, u * 1.2), maxL = Math.max(s.lives, K.LIVES[Math.min(8, s.R.length)] || 0);
      type2(c, ls, W - u * 0.6, my + u * 0.04, u * 1.2 * (low ? 1 + 0.06 * Math.abs(Math.sin(t * 5)) : 1), low ? INK.coral : INK.navy, low ? INK.navy : INK.coral, 'right');
      const rx = W - u * 0.85 - lvw;
      type(c, 'LIVES', rx, u * 0.36, u * 0.4, INK.navy, 'right', 0.82);
      for (let i = 0; i < maxL; i++) {
        const px = rx - u * 0.2 - i * u * 0.5, py = u * 0.95, on = maxL - 1 - i < s.lives;
        if (on) { c.fillStyle = INK.navy; disc(c, px + u * 0.04, py + u * 0.04, u * 0.19); c.fillStyle = INK.coral; disc(c, px, py, u * 0.19); c.fillStyle = INK.cream; disc(c, px, py, u * 0.07); }
        else { c.strokeStyle = INK.navy; c.lineWidth = Math.max(1, u * 0.05); c.beginPath(); c.arc(px, py, u * 0.16, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(px - u * 0.1, py - u * 0.1); c.lineTo(px + u * 0.1, py + u * 0.1); c.stroke(); }
      }
      // the clock (middle): a ticket slab
      const hotT = s.time <= 10, tk = hotT ? 1 + 0.1 * Math.abs(Math.sin(t * 6.3)) : 1, tw = u * 3.1 * tk, th = u * 1.14 * tk, tx = W / 2, nt = u * 0.16;
      const slab = (o) => { c.beginPath(); c.moveTo(tx - tw / 2 + o, my - th / 2 + o); c.lineTo(tx + tw / 2 + o, my - th / 2 + o); c.lineTo(tx + tw / 2 + o, my - nt + o); c.lineTo(tx + tw / 2 - nt + o, my + o); c.lineTo(tx + tw / 2 + o, my + nt + o); c.lineTo(tx + tw / 2 + o, my + th / 2 + o); c.lineTo(tx - tw / 2 + o, my + th / 2 + o); c.lineTo(tx - tw / 2 + o, my + nt + o); c.lineTo(tx - tw / 2 + nt + o, my + o); c.lineTo(tx - tw / 2 + o, my - nt + o); c.closePath(); c.fill(); };
      c.fillStyle = hotT ? INK.navy : INK.teal; slab(u * 0.08);
      c.fillStyle = hotT ? INK.coral : INK.navy; slab(0);
      type(c, D.clock(s.time), tx, my + th * 0.05, th * 0.86, INK.cream, 'center', 0.8);
      // rules with a starburst between the blocks
      for (const sd of [-1, 1]) {
        const x0 = tx + sd * (tw / 2 + u * 0.3), x1 = sd < 0 ? lx + lw + u * 0.3 : rx - Math.max(typeW(c, 'LIVES', u * 0.4, 0.82), maxL * u * 0.5) - u * 0.4;
        if ((x0 - x1) * sd < -u * 1.2 || (x1 - x0) * sd > u * 1.2) {
          const a = Math.min(x0, x1), b = Math.max(x0, x1), m = (a + b) / 2;
          c.fillStyle = INK.navy; c.fillRect(a, my - u * 0.09, b - a, u * 0.07); c.fillRect(a, my + u * 0.05, b - a, u * 0.03);
          c.fillStyle = INK.cream; disc(c, m, my, u * 0.34); c.fillStyle = INK.navy; burstPath(c, m, my, u * 0.3, 8, 0.42, 0); c.fill();
        }
      }
      if (s.fz && s.time > 0) {                      // the storm banner
        const px = u * 0.62, bw = typeW(c, 'COMET STORM!', px) + u * 1.5, bh = u * 0.95, by = u * 2.2 + Math.sin(t * 5) * u * 0.04, sw = Math.floor(t * 4) % 2;
        const ban = (o) => { c.beginPath(); c.moveTo(tx - bw / 2 + o, by - bh / 2 + o); c.lineTo(tx + bw / 2 + o, by - bh / 2 + o); c.lineTo(tx + bw / 2 - bh * 0.3 + o, by + o); c.lineTo(tx + bw / 2 + o, by + bh / 2 + o); c.lineTo(tx - bw / 2 + o, by + bh / 2 + o); c.lineTo(tx - bw / 2 + bh * 0.3 + o, by + o); c.closePath(); c.fill(); };
        c.fillStyle = sw ? INK.key : INK.coral; ban(u * 0.09); c.fillStyle = sw ? INK.coral : INK.navy; ban(0);
        type(c, 'COMET STORM!', tx, by + px * 0.06, px, INK.cream);
      }
      if (mine) {                                    // the Caller's card: comets in hand and the Big One
        const bx = u * 0.6 + (nope > 0 ? Math.sin(t * 60) * u * 0.12 : 0), by = u * 1.9, cw = u * 4.95, chh = u * 2.5;
        c.fillStyle = INK.key; c.fillRect(bx - u * 0.2 + u * 0.1, by - u * 0.18 + u * 0.1, cw, chh);
        c.fillStyle = INK.cream; c.fillRect(bx - u * 0.2, by - u * 0.18, cw, chh);
        c.strokeStyle = nope > 0 ? INK.coral : INK.navy; c.lineWidth = Math.max(1.5, u * 0.06); c.strokeRect(bx - u * 0.2, by - u * 0.18, cw, chh);
        type(c, 'COMETS', bx, by + u * 0.12, u * 0.34, INK.navy, 'left', 0.85);
        for (let i = 0; i < K.ENERGY; i++) {
          const fl = clamp(s.en - i, 0, 1), px = bx + u * 0.5 + i * u * 1.18, py = by + u * 0.82, r = u * 0.42;
          c.strokeStyle = INK.navy; c.lineWidth = Math.max(1, u * 0.06); c.beginPath(); c.arc(px, py, r, 0, TAU); c.stroke();
          if (fl >= 1) { c.fillStyle = INK.navy; disc(c, px + u * 0.05, py + u * 0.05, r); c.fillStyle = INK.coral; disc(c, px, py, r); c.fillStyle = INK.cream; disc(c, px - r * 0.12, py + r * 0.12, r * 0.45); }
          else if (fl > 0.02) { c.fillStyle = INK.navy; c.beginPath(); c.moveTo(px, py); c.arc(px, py, r * 0.72, -Math.PI / 2, -Math.PI / 2 + TAU * fl); c.closePath(); c.fill(); }
        }
        const ready = s.big >= 1, yy = by + u * 1.42, bw = cw - u * 0.4, bh = u * 0.42, on = Math.sin(t * 10) > 0;
        c.fillStyle = INK.cream; c.fillRect(bx, yy, bw, bh);
        c.fillStyle = ready ? (on ? INK.coral : INK.navy) : screen(c, INK.coral, u * 0.7, true); c.fillRect(bx, yy, bw * clamp(s.big, 0, 1), bh);
        if (!ready) { c.fillStyle = INK.coral; c.fillRect(bx + bw * clamp(s.big, 0, 1) - u * 0.06, yy, u * 0.06, bh); }
        c.strokeStyle = INK.navy; c.lineWidth = Math.max(1, u * 0.06); c.strokeRect(bx, yy, bw, bh);
        type(c, ready ? 'BIG ONE READY: TAP!' : 'THE BIG ONE', bx, yy + bh + u * 0.26, u * 0.36, ready && on ? INK.coral : INK.navy, 'left', 0.85);
      } else if (!solo && !me.screen) {
        const r = s.R.find((o) => o.id === me.pid);
        if (r && !r.o) {
          const rdy = r.rc <= 0, str = rdy ? 'DIVE READY' : 'DIVE RECHARGING', px = u * 0.42, w = typeW(c, str, px, 0.85) + u * 0.5, x = u * 0.5, y = u * 2.2, h = u * 0.8;
          c.fillStyle = INK.key; c.fillRect(x + u * 0.08, y - h / 2 + u * 0.08, w, h);
          c.fillStyle = rdy ? INK.teal : INK.cream; c.fillRect(x, y - h / 2, w, h);
          if (!rdy) { c.fillStyle = INK.teal; c.fillRect(x, y - h / 2, w * (1 - r.rc), h); }
          c.strokeStyle = INK.navy; c.lineWidth = Math.max(1, u * 0.05); c.strokeRect(x, y - h / 2, w, h);
          type(c, str, x + u * 0.25, y + px * 0.06, px, INK.key, 'left', 0.85);
        }
      }
    }

    function event(e, me) {
      switch (e.k) {
        case 'cast': if (me.role === 'solo') me.sfx('zap'); break;
        case 'nope': if (me.role === 'solo') { nope = 1; me.sfx('deny'); } break;
        case 'shadow': me.sfx(e.big ? 'bigFall' : 'fall'); break;
        case 'boom': me.sfx(e.big ? 'crash' : 'impact'); shake = e.big ? 0.7 : 0.3; flash = e.big ? 1 : 0.35;
          add({ k: 'burst', x: e.x, y: e.y, size: e.r * 1.35, life: e.big ? 0.6 : 0.45, big: e.big, rot: Math.random() });
          add({ k: 'rings', x: e.x, y: e.y, size: e.r * 2, life: 0.5, col: INK.cream });
          spray(e.x, e.y, e.big ? 40 : 16, { col: [INK.coral, INK.cream, INK.teal], sh: 'tri', v: e.big ? 12 : 8, size: 0.22, life: 0.7 });
          if (me.role !== 'solo') me.buzz(e.big ? 120 : 40); break;
        case 'hit': me.sfx('grab'); add({ k: 'word', x: e.x, y: e.y - 0.6, str: 'SPLAT!', col: INK.coral, size: 0.8, life: 1.0 }); spray(e.x, e.y, 12, { col: INK.cream, v: 5, sh: 'star', size: 0.15 }); if (e.id === me.pid) me.buzz(300); break;
        case 'roll': me.sfx('drop'); break;
        case 'shard': me.sfx('shard'); spray(e.x, e.y, 10, { col: [INK.cream, INK.teal], v: 5, sh: 'star', size: 0.15, life: 0.5 }); add({ k: 'rings', x: e.x, y: e.y, size: 1.1, life: 0.35, col: INK.cream }); break;
        case 'back': me.sfx('revive'); add({ k: 'rings', x: e.x, y: e.y, size: 2, life: 0.6, col: INK.teal }); break;
        case 'frenzy': me.sfx('frenzy'); break;
        case 'tick': me.sfx('tick', 1, e.n); break;
        case 'timeup': me.sfx('horn'); break;
      }
    }
    // screen point -> map point, for the Caller's taps
    const tap = (px, py) => (geo ? { x: (px - geo.ox) / geo.ts, y: (py - geo.oy) / geo.ts } : null);
    return { draw, event, tap, music: 'comet' };
  }
  RP.VIEWS.comet = { create };
})();
