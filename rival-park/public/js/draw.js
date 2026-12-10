// Rival Park - shared drawing kit: text, characters, baked maps, particles. Everything is drawn by hand on canvas.
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const D = {};
  D.FONT = '"Baloo 2", ui-rounded, "Arial Rounded MT Bold", "Varela Round", "Trebuchet MS", system-ui, sans-serif';
  D.font = (px, w) => (w || 800) + ' ' + Math.round(px) + 'px ' + D.FONT;
  D.TEAM = ['#3d9bff', '#ffc531', '#48d06a', '#ff6fae', '#b58cff', '#ff8a3d', '#35d6c8', '#f2f2f7'];
  D.KINDS = ['fox', 'bear', 'bunny', 'cat', 'bear', 'fox', 'cat', 'bunny'];

  const shadeCache = new Map();
  D.shade = function (hex, amt) {                 // amt -1..1: darker..lighter
    const key = hex + amt;
    let v = shadeCache.get(key);
    if (v) return v;
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
    v = 'rgb(' + r + ',' + g + ',' + b + ')';
    shadeCache.set(key, v);
    return v;
  };
  D.rr = function (c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  };
  D.text = function (c, str, x, y, px, fill, o) {
    o = o || {};
    c.font = D.font(px, o.w);
    c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
    if (o.stroke !== null) { c.lineJoin = 'round'; c.lineWidth = o.sw || Math.max(3, px * 0.22); c.strokeStyle = o.stroke || 'rgba(20,14,48,0.9)'; c.strokeText(str, x, y); }
    c.fillStyle = fill || '#fff'; c.fillText(str, x, y);
  };
  D.pill = function (c, x, y, w, h, fill, stroke) {
    D.rr(c, x, y, w, h, h / 2); c.fillStyle = fill; c.fill();
    if (stroke) { c.lineWidth = Math.max(2, h * 0.07); c.strokeStyle = stroke; c.stroke(); }
  };
  D.clock = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  // the round clock: a chunky pill that turns red and thumps in the last ten seconds
  D.timer = function (c, x, y, secs, u, t) {
    const hot = secs <= 10, k = hot ? 1 + 0.1 * Math.abs(Math.sin(t * 6.3)) : 1;
    const w = u * 3.4 * k, h = u * 1.3 * k;
    D.pill(c, x - w / 2, y - h / 2, w, h, hot ? '#ff3b4e' : 'rgba(20,14,48,0.82)', '#fff');
    D.text(c, D.clock(secs), x, y + h * 0.04, h * 0.72, '#fff', { stroke: null });
  };
  D.bar = function (c, x, y, w, h, f, col, back) {
    D.rr(c, x, y, w, h, h / 2); c.fillStyle = back || 'rgba(10,8,30,0.7)'; c.fill();
    if (f > 0.01) { D.rr(c, x + h * 0.14, y + h * 0.14, Math.max(h * 0.72, (w - h * 0.28) * Math.min(1, f)), h * 0.72, h / 2); c.fillStyle = col; c.fill(); }
  };
  D.star = function (c, x, y, r, rot, n) {
    n = n || 5;
    c.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  };

  // ---------------------------------------------------------------- characters
  // A chunky little animal seen from slightly above. (x,y) is where it stands; r is roughly its body radius in px.
  // o: { col, kind, a (facing), sp (speed 0..1), mask, hat, bot, lying, alpha, scale, dizzy, glow, look }
  D.critter = function (c, x, y, r, o, t) {
    const col = o.col || '#3d9bff', dark = D.shade(col, -0.45), lite = D.shade(col, 0.55);
    const a = o.a || 0, fx = Math.cos(a), fy = Math.sin(a);
    const mv = Math.min(1, o.sp || 0);
    const ph = t * 13 + (o.seed || 0);
    const bob = mv > 0.1 ? Math.abs(Math.sin(ph)) * r * 0.16 * mv : Math.sin(t * 2.2 + (o.seed || 0)) * r * 0.03;
    c.save();
    if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
    // shadow
    c.fillStyle = 'rgba(10,10,30,0.28)';
    c.beginPath(); c.ellipse(x, y + r * 0.62, r * 0.9, r * 0.36, 0, 0, TAU); c.fill();
    if (o.lying) {                                // knocked flat: a squashed body with X eyes
      c.translate(x, y + r * 0.2); c.rotate(o.lying === true ? 1.3 : o.lying);
      c.fillStyle = col; c.strokeStyle = dark; c.lineWidth = r * 0.14;
      c.beginPath(); c.ellipse(0, 0, r * 1.0, r * 0.72, 0, 0, TAU); c.fill(); c.stroke();
      c.lineWidth = r * 0.12; c.lineCap = 'round'; c.strokeStyle = dark;
      for (const s of [-1, 1]) { const ex = r * 0.38, ey = s * r * 0.26; c.beginPath(); c.moveTo(ex - r * 0.12, ey - r * 0.12); c.lineTo(ex + r * 0.12, ey + r * 0.12); c.moveTo(ex + r * 0.12, ey - r * 0.12); c.lineTo(ex - r * 0.12, ey + r * 0.12); c.stroke(); }
      c.restore(); return;
    }
    const sc = o.scale || 1;
    c.translate(x, y); c.scale(sc, sc);
    if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = r * 0.9; }
    // feet
    c.fillStyle = dark;
    const step = Math.sin(ph) * r * 0.28 * mv;
    c.beginPath(); c.ellipse(-r * 0.36 + fx * step, r * 0.52 + fy * step * 0.6, r * 0.26, r * 0.17, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(r * 0.36 - fx * step, r * 0.52 - fy * step * 0.6, r * 0.26, r * 0.17, 0, 0, TAU); c.fill();
    // body
    c.lineWidth = r * 0.13; c.strokeStyle = dark; c.fillStyle = col;
    c.beginPath(); c.ellipse(0, r * 0.18 - bob * 0.5, r * 0.7, r * 0.58, 0, 0, TAU); c.fill(); c.stroke();
    c.shadowBlur = 0;
    if (o.pack) { c.fillStyle = o.pack; c.beginPath(); c.ellipse(-fx * r * 0.5, r * 0.15 - bob * 0.5 - fy * r * 0.2, r * 0.36, r * 0.4, 0, 0, TAU); c.fill(); c.stroke(); }
    // head
    const hx = fx * r * 0.16, hy = -r * 0.52 - bob + fy * r * 0.08, hr = r * 0.8;
    const kind = o.kind || 'bear';
    c.fillStyle = col;
    const ear = (sx) => {
      c.beginPath();
      if (kind === 'fox' || kind === 'cat') { const w = kind === 'fox' ? 0.44 : 0.36, h = kind === 'fox' ? 0.72 : 0.5; c.moveTo(hx + sx * hr * 0.25, hy - hr * 0.7); c.lineTo(hx + sx * hr * (0.25 + w * 1.1), hy - hr * (0.75 + h)); c.lineTo(hx + sx * hr * 0.95, hy - hr * 0.3); c.closePath(); }
      else if (kind === 'bunny') c.ellipse(hx + sx * hr * 0.42, hy - hr * 1.25, hr * 0.24, hr * 0.62, sx * 0.18, 0, TAU);
      else if (kind === 'dog') c.ellipse(hx + sx * hr * 0.92, hy - hr * 0.1, hr * 0.3, hr * 0.55, sx * -0.25, 0, TAU);
      else c.arc(hx + sx * hr * 0.68, hy - hr * 0.68, hr * 0.34, 0, TAU);
      c.fill(); c.stroke();
    };
    if (kind === 'dog') c.fillStyle = dark;
    ear(-1); ear(1);
    c.fillStyle = col;
    c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.fill(); c.stroke();
    if (kind === 'bunny' || kind === 'fox' || kind === 'cat') {       // inner ears
      c.fillStyle = lite;
      for (const sx of [-1, 1]) { c.beginPath(); if (kind === 'bunny') c.ellipse(hx + sx * hr * 0.42, hy - hr * 1.22, hr * 0.1, hr * 0.4, sx * 0.18, 0, TAU); else c.arc(hx + sx * hr * 0.62, hy - hr * 0.92, hr * 0.12, 0, TAU); c.fill(); }
    }
    // face slides toward where it is going
    const ox = hx + fx * hr * 0.34, oy = hy + hr * 0.12 + fy * hr * 0.26;
    c.fillStyle = lite;
    c.beginPath(); c.ellipse(ox, oy + hr * 0.26, hr * 0.42, hr * 0.3, 0, 0, TAU); c.fill();
    if (o.mask) { c.fillStyle = 'rgba(25,20,45,0.92)'; D.rr(c, ox - hr * 0.72, oy - hr * 0.3, hr * 1.44, hr * 0.44, hr * 0.2); c.fill(); }
    const blink = (Math.sin(t * 0.9 + (o.seed || 0) * 7) > 0.985) ? 0.15 : 1;
    for (const sx of [-1, 1]) {
      const ex = ox + sx * hr * 0.34, ey = oy - hr * 0.08;
      if (o.dizzy) {
        c.strokeStyle = o.mask ? '#fff' : '#1b1433'; c.lineWidth = hr * 0.1; c.beginPath();
        for (let i = 0; i < 14; i++) { const aa = i * 0.6 + t * 9, rr = hr * 0.015 * i; c.lineTo(ex + Math.cos(aa) * rr, ey + Math.sin(aa) * rr); }
        c.stroke(); c.strokeStyle = dark; c.lineWidth = r * 0.13;
      } else {
        c.fillStyle = o.mask ? '#fff' : '#1b1433';
        c.beginPath(); c.ellipse(ex, ey, hr * 0.13, hr * 0.19 * blink, 0, 0, TAU); c.fill();
        if (!o.mask) { c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + hr * 0.04, ey - hr * 0.07, hr * 0.05, 0, TAU); c.fill(); }
        else { c.fillStyle = '#1b1433'; c.beginPath(); c.arc(ex + fx * hr * 0.04, ey + fy * hr * 0.04, hr * 0.07, 0, TAU); c.fill(); }
      }
    }
    c.fillStyle = '#1b1433';
    c.beginPath(); c.ellipse(ox, oy + hr * 0.2, hr * 0.1, hr * 0.07, 0, 0, TAU); c.fill();
    if (o.hat) {                                  // cap
      c.fillStyle = o.hat; c.strokeStyle = D.shade(o.hat, -0.45);
      c.beginPath(); c.arc(hx, hy - hr * 0.18, hr * 0.92, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(hx + fx * hr * 0.55, hy - hr * 0.36 + fy * hr * 0.2, hr * 0.5, hr * 0.17, 0, 0, TAU); c.fill(); c.stroke();
    }
    if (o.bot) {                                  // stand-in robots wear an antenna
      c.strokeStyle = dark; c.lineWidth = r * 0.1;
      c.beginPath(); c.moveTo(hx, hy - hr); c.lineTo(hx, hy - hr * 1.45); c.stroke();
      c.fillStyle = (Math.sin(t * 5 + (o.seed || 0)) > 0) ? '#ff5d6c' : '#ffd0d4';
      c.beginPath(); c.arc(hx, hy - hr * 1.5, hr * 0.15, 0, TAU); c.fill(); c.stroke();
    }
    c.restore();
  };
  // The Phantom: a hooded wisp with a ragged hem and lantern eyes.
  D.phantom = function (c, x, y, r, o, t) {
    const a = o.a || 0, fx = Math.cos(a), fy = Math.sin(a);
    c.save();
    c.globalAlpha *= o.alpha === undefined ? 1 : o.alpha;
    const hover = Math.sin(t * 3) * r * 0.1;
    c.fillStyle = 'rgba(0,0,10,0.25)';
    c.beginPath(); c.ellipse(x, y + r * 0.8, r * 0.7, r * 0.25, 0, 0, TAU); c.fill();
    c.translate(x, y - r * 0.3 + hover);
    if (o.shake) c.translate(Math.sin(t * 70) * r * 0.08, Math.cos(t * 63) * r * 0.06);
    const body = o.lit ? '#fff2c9' : '#b9a6ff', edge = o.lit ? '#ff9d2e' : '#5a3fd6';
    c.shadowColor = o.lit ? '#ffb347' : '#8f6bff'; c.shadowBlur = r * 1.1;
    c.fillStyle = body; c.strokeStyle = edge; c.lineWidth = r * 0.13; c.lineJoin = 'round';
    const w = r * 1.05, top = -r * 1.05, bot = r * 0.95;
    c.beginPath(); c.moveTo(-w, bot * 0.5);
    c.bezierCurveTo(-w * 1.05, top * 0.6, -w * 0.6, top, 0, top);
    c.bezierCurveTo(w * 0.6, top, w * 1.05, top * 0.6, w, bot * 0.5);
    for (let i = 0; i <= 6; i++) { const px = w - (2 * w) * i / 6, py = bot + (i % 2 ? -r * 0.32 : 0) + Math.sin(t * 6 + i * 1.3) * r * 0.1; c.lineTo(px, py); }
    c.closePath(); c.fill(); c.stroke();
    c.shadowBlur = 0;
    if (o.arms) {                                 // reaching out mid-grab
      c.lineCap = 'round'; c.lineWidth = r * 0.3; c.strokeStyle = edge;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * w * 0.8, 0); c.quadraticCurveTo(s * w * 1.5 + fx * r * 0.6, -r * 0.5 + fy * r * 0.5, s * w * 0.9 + fx * r * 1.1, r * 0.1 + fy * r * 0.9); c.stroke(); }
      c.lineWidth = r * 0.17; c.strokeStyle = body;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * w * 0.8, 0); c.quadraticCurveTo(s * w * 1.5 + fx * r * 0.6, -r * 0.5 + fy * r * 0.5, s * w * 0.9 + fx * r * 1.1, r * 0.1 + fy * r * 0.9); c.stroke(); }
    }
    const ex = fx * r * 0.3, ey = -r * 0.25 + fy * r * 0.2;
    c.fillStyle = o.lit ? '#7a2b00' : '#1a0f3d';
    for (const s of [-1, 1]) {
      c.beginPath();
      if (o.hurt) { c.ellipse(ex + s * r * 0.34, ey, r * 0.2, r * 0.08, s * 0.5, 0, TAU); }
      else c.ellipse(ex + s * r * 0.34, ey, r * 0.17, r * 0.26, s * -0.2, 0, TAU);
      c.fill();
    }
    if (!o.hurt) { c.fillStyle = '#ffe66b'; for (const s of [-1, 1]) { c.beginPath(); c.arc(ex + s * r * 0.34 + fx * r * 0.05, ey + fy * r * 0.06, r * 0.07, 0, TAU); c.fill(); } }
    c.fillStyle = o.lit ? '#7a2b00' : '#1a0f3d';
    c.beginPath(); c.ellipse(ex, ey + r * 0.5, r * (o.arms || o.hurt ? 0.24 : 0.14), r * (o.arms || o.hurt ? 0.26 : 0.1), 0, 0, TAU); c.fill();
    c.restore();
  };
  // name tag above a character
  D.tag = function (c, x, y, name, col, px) {
    c.font = D.font(px, 800);
    const w = c.measureText(name).width + px * 0.9;
    D.pill(c, x - w / 2, y - px * 0.72, w, px * 1.44, 'rgba(18,12,44,0.78)', col);
    D.text(c, name, x, y + px * 0.05, px, '#fff', { stroke: null });
  };
  const FRUIT = [['#ff4d5e', '#b3122a'], ['#ffa62b', '#c46200'], ['#a55cff', '#5a1fb0']];
  D.fruit = function (c, x, y, r, kind) {
    const f = FRUIT[kind % 3];
    c.fillStyle = 'rgba(10,30,10,0.25)'; c.beginPath(); c.ellipse(x, y + r * 0.8, r * 0.8, r * 0.3, 0, 0, TAU); c.fill();
    c.fillStyle = f[0]; c.strokeStyle = f[1]; c.lineWidth = r * 0.22;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.38, r * 0.25, r * 0.16, -0.6, 0, TAU); c.fill();
    c.strokeStyle = '#4a2c12'; c.lineWidth = r * 0.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - r * 0.85); c.lineTo(x + r * 0.2, y - r * 1.4); c.stroke();
    c.fillStyle = '#3fb950'; c.beginPath(); c.ellipse(x + r * 0.55, y - r * 1.25, r * 0.42, r * 0.2, -0.5, 0, TAU); c.fill();
  };

  // ---------------------------------------------------------------- baked maps
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  D.hash = hash;
  // Draw the floor and walls of a grid once, at ts pixels per tile. style: { floor(c,x,y,ts,tag), wall(c,x,y,ts,tag,g), lift }
  D.bake = function (g, ts, style) {
    const cv = document.createElement('canvas');
    cv.width = g.w * ts; cv.height = g.h * ts;
    const c = cv.getContext('2d');
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) style.floor(c, x, y, ts, g.tag[y * g.w + x], g);
    // soft shadows the walls throw on the floor
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (g.solid(x, y)) continue;
      if (g.solid(x, y - 1) && !(style.flat && style.flat(g.tag[(y - 1) * g.w + x]))) { const gr = c.createLinearGradient(0, y * ts, 0, y * ts + ts * 0.55); gr.addColorStop(0, 'rgba(10,10,40,0.34)'); gr.addColorStop(1, 'rgba(10,10,40,0)'); c.fillStyle = gr; c.fillRect(x * ts, y * ts, ts, ts * 0.55); }
      if (g.solid(x - 1, y) && !(style.flat && style.flat(g.tag[y * g.w + x - 1]))) { const gr = c.createLinearGradient(x * ts, 0, x * ts + ts * 0.3, 0); gr.addColorStop(0, 'rgba(10,10,40,0.2)'); gr.addColorStop(1, 'rgba(10,10,40,0)'); c.fillStyle = gr; c.fillRect(x * ts, y * ts, ts * 0.3, ts); }
    }
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.solid(x, y)) style.wall(c, x, y, ts, g.tag[y * g.w + x], g);
    return cv;
  };
  // a raised block: lighter top, darker front face where the tile below is open
  D.block = function (c, g, x, y, ts, top, face, lift, edge) {
    const L = ts * lift, X = x * ts, Y = y * ts;
    const open = !g.solid(x, y + 1);
    c.fillStyle = face; c.fillRect(X, Y + ts - L - 0.5, ts, open ? L + 0.5 : 0);
    c.fillStyle = top; c.fillRect(X, Y - L, ts + 0.5, ts + (open ? 0 : L) + 0.5);
    if (edge) {
      c.fillStyle = edge;
      if (!g.solid(x, y - 1)) c.fillRect(X, Y - L, ts, ts * 0.09);
      if (!g.solid(x - 1, y)) c.fillRect(X, Y - L, ts * 0.07, ts);
      if (!g.solid(x + 1, y)) c.fillRect(X + ts * 0.93, Y - L, ts * 0.07, ts);
    }
  };

  // ---------------------------------------------------------------- particles (world units)
  D.Parts = function () { this.p = []; };
  D.Parts.prototype.add = function (o) { if (this.p.length < 500) this.p.push(Object.assign({ vx: 0, vy: 0, life: 0.6, age: 0, size: 0.15, col: '#fff', type: 'dot', g: 0, drag: 2, rot: Math.random() * 6 }, o)); };
  D.Parts.prototype.burst = function (x, y, n, o) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = (o.v || 4) * (0.35 + Math.random() * 0.65);
      this.add(Object.assign({}, o, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: (o.life || 0.6) * (0.6 + Math.random() * 0.6), size: (o.size || 0.15) * (0.6 + Math.random() * 0.7), col: Array.isArray(o.col) ? o.col[i % o.col.length] : o.col }));
    }
  };
  D.Parts.prototype.ring = function (x, y, col, size, life) { this.add({ x, y, type: 'ring', col, size: size || 1.5, life: life || 0.45 }); };
  D.Parts.prototype.say = function (x, y, str, col, size) { this.add({ x, y, type: 'text', str, col: col || '#fff', size: size || 0.7, life: 1.1, vy: -1.4, drag: 1.5 }); };
  D.Parts.prototype.step = function (dt) {
    const P = this.p;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.age += dt;
      if (p.age >= p.life) { P.splice(i, 1); continue; }
      p.vy += p.g * dt; p.vx *= Math.max(0, 1 - p.drag * dt); p.vy *= Math.max(0, 1 - p.drag * dt);
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 5;
    }
  };
  D.Parts.prototype.draw = function (c, ts) {
    for (const p of this.p) {
      const f = p.age / p.life, x = p.x * ts, y = p.y * ts;
      c.globalAlpha = Math.min(1, (1 - f) * 2);
      if (p.type === 'ring') { c.strokeStyle = p.col; c.lineWidth = ts * 0.14 * (1 - f); c.beginPath(); c.arc(x, y, p.size * ts * (0.2 + f * 0.8), 0, TAU); c.stroke(); }
      else if (p.type === 'text') { c.globalAlpha = Math.min(1, (1 - f) * 3); D.text(c, p.str, x, y, p.size * ts * Math.min(1, 0.5 + p.age * 6), p.col); }
      else if (p.type === 'star') { c.fillStyle = p.col; D.star(c, x, y, p.size * ts * (1 - f * 0.5), p.rot); c.fill(); }
      else if (p.type === 'leaf') { c.fillStyle = p.col; c.beginPath(); c.ellipse(x, y, p.size * ts, p.size * ts * 0.45, p.rot, 0, TAU); c.fill(); }
      else { c.fillStyle = p.col; c.beginPath(); c.arc(x, y, p.size * ts * (1 - f * 0.6), 0, TAU); c.fill(); }
    }
    c.globalAlpha = 1;
  };

  // fit a w x h world into a box: returns { ts, ox, oy }
  D.fit = function (bw, bh, w, h, pad) {
    const ts = Math.min(bw / w, bh / h) * (pad || 1);
    return { ts, ox: (bw - w * ts) / 2, oy: (bh - h * ts) / 2 };
  };
  self.D = D;
})();
