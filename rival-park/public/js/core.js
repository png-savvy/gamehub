// Rival Park - shared core (runs on the server and in every page).
// Maps are tile grids, positions are in tiles (floats). Nothing here touches the DOM.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RP = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const RP = { GAMES: {}, VIEWS: {} };
  const TAU = Math.PI * 2;
  RP.TAU = TAU;
  RP.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  RP.lerp = (a, b, f) => a + (b - a) * f;
  RP.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  RP.angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  RP.angLerp = (a, b, f) => a + RP.angDiff(a, b) * f;
  RP.rng = function (seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // ---------------------------------------------------------------- grid
  // cells: 0 floor, 1 wall. `tag` holds a per-cell decoration code a game may use (mud, rug...).
  RP.makeGrid = function (w, h) {
    const g = { w, h, c: new Uint8Array(w * h), tag: new Uint8Array(w * h) };
    g.solid = (x, y) => x < 0 || y < 0 || x >= w || y >= h || g.c[y * w + x] === 1;
    g.rect = (x, y, rw, rh, v) => { for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) if (i >= 0 && j >= 0 && i < w && j < h) g.c[j * w + i] = v; };
    g.tagRect = (x, y, rw, rh, v) => { for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) if (i >= 0 && j >= 0 && i < w && j < h) g.tag[j * w + i] = v; };
    g.tagAt = (x, y) => { const cx = Math.floor(x), cy = Math.floor(y); return cx < 0 || cy < 0 || cx >= w || cy >= h ? 0 : g.tag[cy * w + cx]; };
    g.border = () => { g.rect(0, 0, w, 1, 1); g.rect(0, h - 1, w, 1, 1); g.rect(0, 0, 1, h, 1); g.rect(w - 1, 0, 1, h, 1); };
    return g;
  };

  // push a circle out of the walls around it
  function resolve(g, e, r) {
    for (let pass = 0; pass < 2; pass++) {
      const x0 = Math.floor(e.x - r), x1 = Math.floor(e.x + r), y0 = Math.floor(e.y - r), y1 = Math.floor(e.y + r);
      for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
        if (!g.solid(cx, cy)) continue;
        const nx = RP.clamp(e.x, cx, cx + 1), ny = RP.clamp(e.y, cy, cy + 1);
        const dx = e.x - nx, dy = e.y - ny, d2 = dx * dx + dy * dy;
        if (d2 >= r * r) continue;
        if (d2 > 1e-9) { const d = Math.sqrt(d2); e.x = nx + dx / d * r; e.y = ny + dy / d * r; }
        else {                                   // centre inside a wall tile: leave by the nearest side
          const l = e.x - cx, rr = cx + 1 - e.x, t = e.y - cy, b = cy + 1 - e.y, m = Math.min(l, rr, t, b);
          if (m === l) e.x = cx - r; else if (m === rr) e.x = cx + 1 + r; else if (m === t) e.y = cy - r; else e.y = cy + 1 + r;
        }
      }
    }
  }
  RP.resolve = resolve;
  RP.move = function (g, e, dx, dy, r) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (r * 0.5)));
    for (let i = 0; i < n; i++) { e.x += dx / n; e.y += dy / n; resolve(g, e, r); }
  };
  // Stick input -> smoothed velocity -> move. Facing follows the stick.
  RP.drive = function (g, e, mx, my, speed, dt, r, accel) {
    let m = Math.hypot(mx, my);
    if (m > 1) { mx /= m; my /= m; m = 1; }
    if (m < 0.12) { mx = 0; my = 0; m = 0; }
    const k = Math.min(1, (accel || 14) * dt);
    e.vx += (mx * speed - e.vx) * k; e.vy += (my * speed - e.vy) * k;
    const ox = e.x, oy = e.y;
    RP.move(g, e, e.vx * dt, e.vy * dt, r);
    if (m > 0) e.a = RP.angLerp(e.a, Math.atan2(my, mx), Math.min(1, 16 * dt));
    e.sp = Math.hypot(e.x - ox, e.y - oy) / dt;
    return e.sp * dt;
  };

  // distance a ray travels before a wall (dx,dy must be a unit vector)
  RP.ray = function (g, x, y, dx, dy, max) {
    let cx = Math.floor(x), cy = Math.floor(y);
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
    const tdx = dx !== 0 ? Math.abs(1 / dx) : 1e9, tdy = dy !== 0 ? Math.abs(1 / dy) : 1e9;
    let tx = dx !== 0 ? (dx > 0 ? cx + 1 - x : x - cx) * tdx : 1e9;
    let ty = dy !== 0 ? (dy > 0 ? cy + 1 - y : y - cy) * tdy : 1e9;
    let t = 0;
    for (let i = 0; i < 200 && t < max; i++) {
      if (tx < ty) { t = tx; tx += tdx; cx += sx; } else { t = ty; ty += tdy; cy += sy; }
      if (g.solid(cx, cy)) return Math.min(t, max);
    }
    return max;
  };
  RP.los = function (g, x0, y0, x1, y1) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    if (d < 1e-6) return true;
    return RP.ray(g, x0, y0, (x1 - x0) / d, (y1 - y0) / d, d) >= d - 1e-6;
  };
  // visibility fan: points of what can be seen from (x,y), between angles a0..a1
  RP.fan = function (g, x, y, a0, a1, radius, n, out) {
    out = out || [];
    out.length = 0;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, dx = Math.cos(a), dy = Math.sin(a);
      const d = RP.ray(g, x, y, dx, dy, radius);
      out.push(x + dx * d, y + dy * d);
    }
    return out;
  };

  // ---------------------------------------------------------------- pathing
  // steps-to-source for every floor cell (4-way flood). sources: [[cx,cy],...]
  RP.field = function (g, sources, out) {
    const n = g.w * g.h;
    out = out && out.length === n ? out : new Int16Array(n);
    out.fill(-1);
    const q = RP._q && RP._q.length >= n ? RP._q : (RP._q = new Int32Array(n));
    let head = 0, tail = 0;
    for (const s of sources) {
      const cx = RP.clamp(Math.floor(s[0]), 0, g.w - 1), cy = RP.clamp(Math.floor(s[1]), 0, g.h - 1), i = cy * g.w + cx;
      if (g.c[i] === 1 || out[i] === 0) continue;
      out[i] = 0; q[tail++] = i;
    }
    while (head < tail) {
      const i = q[head++], d = out[i] + 1, x = i % g.w;
      if (x > 0 && g.c[i - 1] !== 1 && out[i - 1] < 0) { out[i - 1] = d; q[tail++] = i - 1; }
      if (x < g.w - 1 && g.c[i + 1] !== 1 && out[i + 1] < 0) { out[i + 1] = d; q[tail++] = i + 1; }
      if (i >= g.w && g.c[i - g.w] !== 1 && out[i - g.w] < 0) { out[i - g.w] = d; q[tail++] = i - g.w; }
      if (i < n - g.w && g.c[i + g.w] !== 1 && out[i + g.w] < 0) { out[i + g.w] = d; q[tail++] = i + g.w; }
    }
    return out;
  };
  RP.fieldAt = (g, f, x, y) => { const cx = Math.floor(x), cy = Math.floor(y); return cx < 0 || cy < 0 || cx >= g.w || cy >= g.h ? -1 : f[cy * g.w + cx]; };
  const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  // unit vector that walks downhill (sign=1) or uphill (sign=-1) on a field from (x,y)
  RP.steer = function (g, f, x, y, sign) {
    const cx = Math.floor(x), cy = Math.floor(y);
    sign = sign || 1;
    const here = RP.fieldAt(g, f, x, y);
    let best = here < 0 ? 1e9 * sign : here, bx = -1, by = -1;
    for (const [dx, dy] of N8) {
      const nx = cx + dx, ny = cy + dy;
      if (g.solid(nx, ny)) continue;
      if (dx && dy && (g.solid(cx + dx, cy) || g.solid(cx, cy + dy))) continue;      // no cutting corners
      const v = f[ny * g.w + nx];
      if (v < 0) continue;
      if (sign > 0 ? v < best : v > best) { best = v; bx = nx; by = ny; }
    }
    if (bx < 0) return null;
    const tx = bx + 0.5 - x, ty = by + 0.5 - y, m = Math.hypot(tx, ty) || 1;
    return { x: tx / m, y: ty / m };
  };
  // a bot walking to a point: straight when the way is clear, along the flood otherwise
  RP.goTo = function (g, bot, tx, ty, now) {
    const d = Math.hypot(tx - bot.x, ty - bot.y);
    if (d < 0.15) return { x: 0, y: 0 };
    const ux = (tx - bot.x) / d, uy = (ty - bot.y) / d, px = -uy * 0.36, py = ux * 0.36;
    if (RP.los(g, bot.x + px, bot.y + py, tx + px, ty + py) && RP.los(g, bot.x - px, bot.y - py, tx - px, ty - py)) return { x: ux, y: uy };
    const key = Math.floor(tx) + ',' + Math.floor(ty) + (g.nav ? 'n' : '');
    if (!bot._f || bot._fk !== key) { bot._f = RP.field(g, [[tx, ty]], bot._f); bot._fk = key; }
    return RP.steer(g, bot._f, bot.x, bot.y, 1) || { x: ux, y: uy };
  };
  // Run away: among the cells I can reach before any threat does, head for the one furthest from them.
  RP.fleeTo = function (g, me, threats, reach, prev, margin, tg, ratio) {
    ratio = ratio || 1;
    margin = margin || 0;
    const tf = RP.field(tg || g, threats.map((t) => [t.x, t.y]), RP._tf);
    RP._tf = tf;
    const mf = RP.field(g, [[me.x, me.y]], RP._mf);
    RP._mf = mf;
    if (!g.open) {                                // how roomy each cell is: corners and dead ends are traps
      g.open = new Uint8Array(g.w * g.h);
      for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { let n = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (!g.solid(x + i, y + j)) n++; g.open[y * g.w + x] = n; }
    }
    const own = RP.fieldAt(g, tf, me.x, me.y);
    margin = Math.max(0, Math.min(margin, (own < 0 ? 99 : own) - 1));     // never ask for more room than there is
    let best = -1e9, bi = -1;
    for (let i = 0; i < mf.length; i++) {
      const m = mf[i];
      if (m < 0 || m > reach) continue;
      const t = tf[i] < 0 ? 99 : tf[i];
      if (m * ratio + margin >= t) continue;     // they would get there first
      let v = Math.min(t, 14) - m * 0.3 + g.open[i] * 0.14;
      if (prev && Math.abs((i % g.w) + 0.5 - prev.x) + Math.abs(Math.floor(i / g.w) + 0.5 - prev.y) < 3) v += 1.5;     // stick with a plan
      if (v > best) { best = v; bi = i; }
    }
    if (bi < 0) return null;
    return { x: (bi % g.w) + 0.5, y: Math.floor(bi / g.w) + 0.5 };
  };
  // Smarter running away: try each spot a few steps off and keep the one that leaves me the most ground I can
  // reach before any chaser does. ratio = their speed / mine.
  RP.evade = function (g, me, threats, ratio, prev) {
    const n = g.w * g.h;
    const tf = RP.field(g, threats.map((t) => [t.x, t.y]), RP._tf); RP._tf = tf;
    const mf = RP.field(g, [[me.x, me.y]], RP._mf); RP._mf = mf;
    let best = -1e9, bi = -1;
    for (let i = 0; i < n; i++) {
      const m = mf[i];
      if (m < 0 || m > 3 || m === 1) continue;
      const t = tf[i] < 0 ? 99 : tf[i];
      if (m > 0 && m * ratio + 1 >= t) continue;
      const ef = RP.field(g, [[i % g.w, Math.floor(i / g.w)]], RP._ef); RP._ef = ef;
      let region = 0;
      for (let j = 0; j < n; j++) { const e = ef[j]; if (e >= 0 && (e + m) * ratio + 1 < (tf[j] < 0 ? 99 : tf[j])) region++; }
      let v = region + Math.min(t, 8) * 2;
      if (prev && Math.abs((i % g.w) + 0.5 - prev.x) + Math.abs(Math.floor(i / g.w) + 0.5 - prev.y) < 2.5) v += 6 + region * 0.05;
      if (v > best) { best = v; bi = i; }
    }
    if (bi < 0) return null;
    return { x: (bi % g.w) + 0.5, y: Math.floor(bi / g.w) + 0.5 };
  };
  RP.randFloor = function (g, rnd, ok) {
    for (let i = 0; i < 400; i++) {
      const x = 1 + Math.floor(rnd() * (g.w - 2)), y = 1 + Math.floor(rnd() * (g.h - 2));
      if (!g.solid(x, y) && (!ok || ok(x + 0.5, y + 0.5))) return { x: x + 0.5, y: y + 0.5 };
    }
    return { x: g.w / 2, y: g.h / 2 };
  };

  // ---------------------------------------------------------------- snapshots
  // Blend two snapshots for smooth drawing: numbers named x / y slide, `a` turns the short way,
  // lists are matched by id. Everything else comes from the newer one.
  RP.mix = function (a, b, f) {
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return b;
    if (Array.isArray(b)) {
      if (!Array.isArray(a)) return b;
      let byId = null;
      if (b.length && b[0] && typeof b[0] === 'object' && b[0].id !== undefined) { byId = new Map(); for (const o of a) if (o && o.id !== undefined) byId.set(o.id, o); }
      return b.map((o, i) => { const p = byId ? byId.get(o.id) : a[i]; return p === undefined ? o : RP.mix(p, o, f); });
    }
    const out = {};
    for (const k in b) {
      const va = a[k], vb = b[k];
      if (typeof vb === 'number' && typeof va === 'number') {
        if (k === 'x' || k === 'y') out[k] = Math.abs(vb - va) > 4 ? vb : va + (vb - va) * f;       // a big jump is a teleport
        else if (k === 'a') out[k] = RP.angLerp(va, vb, f);
        else out[k] = vb;
      } else if (vb && typeof vb === 'object') out[k] = va === undefined ? vb : RP.mix(va, vb, f);
      else out[k] = vb;
    }
    return out;
  };

  // Somebody who comes in the middle of a round takes over a character as it stands: a robot's, or that of a player who left.
  // Every game offers this as swap(from, to) for its team; to is { id, name }.
  RP.swap = (list, byId) => (from, to) => {
    const e = list.find((o) => o.id === from); if (!e) return false;
    Object.assign(e, { id: to.id, name: to.name, bot: null, inp: { mx: 0, my: 0, a: false } });
    if (byId) { byId.delete(from); byId.set(to.id, e); }
    return true;
  };
  RP.PLAYER_COLORS = ['#3d9bff', '#ffc531', '#48d06a', '#ff6fae', '#b58cff', '#ff8a3d'];
  RP.BOT_NAMES = ['Bolt', 'Widget', 'Sprocket', 'Gizmo', 'Cog', 'Pixel', 'Rivet', 'Zap'];
  RP.round1 = (v) => Math.round(v * 100) / 100;
  return RP;
});
