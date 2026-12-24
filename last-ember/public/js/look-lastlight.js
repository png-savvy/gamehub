// Last Ember - "Last Light": the game as a real-time 3D scene (drawn by ll-gl.js). This file is the scene: how every body moves,
// what falls off it, what burns, and which lights are on. Falls back to the Ember look when a device has no WebGL2.
(function (root) {
  'use strict';
  const RC = root.Renderer; if (!RC || !root.LLGL) return;
  const GD = root.GD, { CELL, W, H } = GD, FIRE = root.SIM.FIRE, TAU = Math.PI * 2, K = root.LLGL.K, MB = root.LLGL.MAXB;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[(Math.random() * a.length) | 0], lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const angd = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  const lin = (hex) => { const n = parseInt(hex.slice(1), 16); return [((n >> 16) / 255) ** 2.2, (((n >> 8) & 255) / 255) ** 2.2, ((n & 255) / 255) ** 2.2]; };
  const ART = 'fa7c923ab1';        // fingerprint of public/ll, written by tools/lastlight/stamp.py: the art is cached for good until it changes
  const BASE = () => (root.LE_BASE || '') + '/ll/', V = '?v=' + ART;
  const Q = { hi: true, lvl: 0 };        // lvl: how far the page's frame-rate governor has stepped down (0 = full quality)

  // ---------------------------------------------------------------- loading
  let files = null;
  const SMALL = Math.max(screen.width, screen.height) * (root.devicePixelRatio || 1) < 1900 || (root.matchMedia && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700);      // phones take the skins at half size
  const img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i)); i.onerror = no; i.src = BASE() + u + V; });
  const load = () => files || (files = Promise.all([fetch(BASE() + 'models.bin' + V).then((r) => { if (!r.ok) throw new Error('models ' + r.status); return r.arrayBuffer(); }), fetch(BASE() + 'models.json' + V).then((r) => r.json()), img('ground.webp'), img('ground-n.webp'), img('detail.webp'), img('icons.webp').catch(() => null), ...['skin', 'skin-n', 'skin-x'].map((n) => img(n + (SMALL ? '-s' : '') + '.webp').catch(() => null))]).catch((e) => { files = null; throw e; }));

  // ---------------------------------------------------------------- posing: 3x4 matrices, a rotation per bone about its joint
  const rx = new Float32Array(MB), ry = new Float32Array(MB), rz = new Float32Array(MB), sc = new Float32Array(MB), tx = new Float32Array(MB), ty = new Float32Array(MB), tz = new Float32Array(MB), M = new Float32Array(MB * 12), OUT = new Float32Array(MB * 12), B = new Float32Array(12), Lm = new Float32Array(12);
  const clear = () => { rx.fill(0); ry.fill(0); rz.fill(0); sc.fill(1); tx.fill(0); ty.fill(0); tz.fill(0); };
  function mul(o, oi, a, ai, b, bi) { for (let r = 0; r < 3; r++) { const p = a[ai + r * 4], q = a[ai + r * 4 + 1], s = a[ai + r * 4 + 2], t = a[ai + r * 4 + 3]; for (let c = 0; c < 4; c++) o[oi + r * 4 + c] = p * b[bi + c] + q * b[bi + 4 + c] + s * b[bi + 8 + c] + (c === 3 ? t : 0); } }
  function place(x, y, z, ang, s, pitch, roll) { const c = Math.cos(ang), n = Math.sin(ang); B[0] = c * s; B[1] = n * s; B[2] = 0; B[3] = x; B[4] = n * s; B[5] = -c * s; B[6] = 0; B[7] = y; B[8] = 0; B[9] = 0; B[10] = s; B[11] = z; if (pitch || roll) { const cp = Math.cos(pitch || 0), sp = Math.sin(pitch || 0), cr = Math.cos(roll || 0), sr = Math.sin(roll || 0); Lm[0] = cp; Lm[1] = sp * sr; Lm[2] = sp * cr; Lm[3] = 0; Lm[4] = 0; Lm[5] = cr; Lm[6] = -sr; Lm[7] = 0; Lm[8] = -sp; Lm[9] = cp * sr; Lm[10] = cp * cr; Lm[11] = 0; const t = B.slice(); mul(B, 0, t, 0, Lm, 0); } return B; }
  function chain(m) {                                   // local pose -> model space (M)
    const J = m.j;
    for (let i = 0; i < J.length; i++) {
      const j = J[i], cx = Math.cos(rx[i]), sx = Math.sin(rx[i]), cy = Math.cos(ry[i]), sy = Math.sin(ry[i]), cz = Math.cos(rz[i]), sz = Math.sin(rz[i]), s = sc[i];
      Lm[0] = cz * cy * s; Lm[1] = (cz * sy * sx - sz * cx) * s; Lm[2] = (cz * sy * cx + sz * sx) * s; Lm[4] = sz * cy * s; Lm[5] = (sz * sy * sx + cz * cx) * s; Lm[6] = (sz * sy * cx - cz * sx) * s; Lm[8] = -sy * s; Lm[9] = cy * sx * s; Lm[10] = cy * cx * s;
      Lm[3] = j[0] - (Lm[0] * j[0] + Lm[1] * j[1] + Lm[2] * j[2]) + tx[i]; Lm[7] = j[1] - (Lm[4] * j[0] + Lm[5] * j[1] + Lm[6] * j[2]) + ty[i]; Lm[11] = j[2] - (Lm[8] * j[0] + Lm[9] * j[1] + Lm[10] * j[2]) + tz[i];
      if (m.pa[i] < 0) M.set(Lm, i * 12); else mul(M, i * 12, M, m.pa[i] * 12, Lm, 0);
    }
  }
  function finish(m) { for (let i = 0; i < m.j.length; i++) mul(OUT, i * 12, B, 0, M, i * 12); return OUT; }
  const at = (m, b, p) => { const o = m.bi[b] * 12; return [M[o] * p[0] + M[o + 1] * p[1] + M[o + 2] * p[2] + M[o + 3], M[o + 4] * p[0] + M[o + 5] * p[1] + M[o + 6] * p[2] + M[o + 7], M[o + 8] * p[0] + M[o + 9] * p[1] + M[o + 10] * p[2] + M[o + 11]]; };
  const outAt = (m, b) => { const i = m.bi[b], o = i * 12, p = m.j[i]; return [OUT[o] * p[0] + OUT[o + 1] * p[1] + OUT[o + 2] * p[2] + OUT[o + 3], OUT[o + 4] * p[0] + OUT[o + 5] * p[1] + OUT[o + 6] * p[2] + OUT[o + 7], OUT[o + 8] * p[0] + OUT[o + 9] * p[1] + OUT[o + 10] * p[2] + OUT[o + 11]]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = (a) => Math.hypot(a[0], a[1], a[2]), nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // bone i turned so that its rest direction a points along b, with its joint at p (model space)
  function aimBone(m, i, a, b, p) { a = nrm(a); b = nrm(b); const v = crs(a, b), c = dot(a, b), k = 1 / Math.max(0.02, 1 + c), o = i * 12, j = m.j[i]; M[o] = c + v[0] * v[0] * k; M[o + 1] = v[0] * v[1] * k - v[2]; M[o + 2] = v[0] * v[2] * k + v[1]; M[o + 4] = v[1] * v[0] * k + v[2]; M[o + 5] = c + v[1] * v[1] * k; M[o + 6] = v[1] * v[2] * k - v[0]; M[o + 8] = v[2] * v[0] * k - v[1]; M[o + 9] = v[2] * v[1] * k + v[0]; M[o + 10] = c + v[2] * v[2] * k; M[o + 3] = p[0] - (M[o] * j[0] + M[o + 1] * j[1] + M[o + 2] * j[2]); M[o + 7] = p[1] - (M[o + 4] * j[0] + M[o + 5] * j[1] + M[o + 6] * j[2]); M[o + 11] = p[2] - (M[o + 8] * j[0] + M[o + 9] * j[1] + M[o + 10] * j[2]); }
  function reach(m, s, target, bend) {                  // two-bone arm: shoulder stays, hand goes to target, elbow drops towards bend
    const ia = m.bi['arm' + s], jf = m.bi['fore' + s], ih = m.bi['hand' + s], a = m.j[ia], f = m.j[jf], h = m.j[ih], S0 = at(m, 'chest', a), la = len(sub(f, a)), lb = len(sub(h, f)); let d = sub(target, S0), D = Math.min(len(d), (la + lb) * 0.995); d = nrm(d);
    const ca = clamp((la * la + D * D - lb * lb) / (2 * la * D), -1, 1), x = la * ca, y = la * Math.sqrt(1 - ca * ca); let u = sub(bend, d.map((v) => v * dot(bend, d))); u = nrm(u); const E = [S0[0] + d[0] * x + u[0] * y, S0[1] + d[1] * x + u[1] * y, S0[2] + d[2] * x + u[2] * y], T = [S0[0] + d[0] * D, S0[1] + d[1] * D, S0[2] + d[2] * D];
    aimBone(m, ia, sub(f, a), sub(E, S0), S0); aimBone(m, jf, sub(h, f), sub(T, E), E); aimBone(m, ih, sub(h, f), sub(T, E), T);
  }

  // ---------------------------------------------------------------- how each kind moves. st: stride length in px, leg: swing, arms: style
  const GAIT = {
    walker: { st: 30, leg: 0.5, arms: 'reach', a: 1.05, bob: 1.1, sway: 0.11, lean: 0.14 }, runner: { st: 62, leg: 1.05, arms: 'run', a: 1, bob: 3.4, sway: 0.1, lean: 0.5 }, brute: { st: 48, leg: 0.5, arms: 'swing', a: 0.5, bob: 1.8, sway: 0.13, lean: 0.12 }, bloater: { st: 26, leg: 0.42, arms: 'hang', a: 0.25, bob: 1.6, sway: 0.2, lean: -0.05 },
    screamer: { st: 34, leg: 0.42, arms: 'claw', a: 0.8, bob: 0.8, sway: 0.08, lean: 0.12 }, ironhide: { st: 32, leg: 0.42, arms: 'swing', a: 0.42, bob: 1, sway: 0.1, lean: 0.06 }, splitter: { st: 30, leg: 0.45, arms: 'reach', a: 0.6, bob: 1.4, sway: 0.16, lean: 0.12 }, splitling: { st: 30, leg: 1.1, arms: 'claw', a: 1.2, bob: 2.4, sway: 0.16, lean: 0.4 },
    tarborn: { st: 34, leg: 0.4, arms: 'hang', a: 0.5, bob: 1.2, sway: 0.15, lean: 0.16 }, smoker: { st: 30, leg: 0.42, arms: 'hang', a: 0.4, bob: 1.2, sway: 0.13, lean: 0.12 }, disruptor: { st: 34, leg: 0.48, arms: 'reach', a: 0.7, bob: 1, sway: 0.09, lean: 0.12 }, gravecaller: { st: 40, leg: 0, arms: 'staff', a: 0.6, bob: 1.6, sway: 0.05, lean: 0.08 },
    juggernaut: { st: 62, leg: 0.62, arms: 'swing', a: 0.5, bob: 2.6, sway: 0.12, lean: 0.1 }, boss: { st: 78, leg: 0.5, arms: 'swing', a: 0.42, bob: 3.4, sway: 0.12, lean: 0.06 }, colossus: { st: 92, leg: 0.44, arms: 'swing', a: 0.3, bob: 4, sway: 0.09, lean: 0.03 }, leaper: { st: 58, leg: 0.7, arms: 'four', a: 0.7, bob: 3, sway: 0.08, lean: 0 },
  };
  const SCALE = { walker: 1.14, runner: 1.12, crawler: 1.16, brute: 1.1, boss: 1.12, colossus: 1.04, screamer: 1.14, bloater: 1.1, leaper: 1.12, ironhide: 1.12, splitter: 1.12, splitling: 1.12, tarborn: 1.1, smoker: 1.12, disruptor: 1.12, gravecaller: 1.12, juggernaut: 1.08, broodmother: 1.06 };       // a little larger than life: the detail has to be seen from up here
  const TINTS = ['#6d7f8c', '#8c6f58', '#7c4a44', '#5d6b52', '#9a8f78', '#4e5566', '#86704a', '#6a5a70'].map(lin);
  const kind = (z) => (z.type === 'walker' ? 'walker' + ['', 2, 4, 3, 5, 6][z.id % 6] : z.type);
  const FLESH = { bloater: 1, splitter: 0, broodmother: 1 };
  // poses model m into M. s = visual state { ph: gait phase, mv: 0..1 moving, at: attack 0..1, hit, air, seed, t }
  function poseBody(m, type, s) {
    clear(); const b = m.bi, g = GAIT[type], ph = s.ph, t = s.t + s.seed * 9, sn = Math.sin(ph), cs = Math.cos(ph), mv = s.mv, at1 = s.at;
    if (g) {
      const lim = 1 - (type === 'walker' ? 0.45 * hash(s.seed * 31) : 0), lg = g.leg * (0.18 + 0.82 * mv), R = b.root;
      if (b.thighL !== undefined && g.leg) { ry[b.thighL] = -lg * sn - 0.05; ry[b.thighR] = lg * sn * lim - 0.05; ry[b.shinL] = lg * 1.5 * Math.max(0, Math.sin(ph - 1.1)) + 0.08; ry[b.shinR] = lg * 1.5 * lim * Math.max(0, -Math.sin(ph - 1.1)) + 0.08; ry[b.footL] = -ry[b.thighL] * 0.5 - ry[b.shinL] * 0.6; ry[b.footR] = -ry[b.thighR] * 0.5 - ry[b.shinR] * 0.6; }
      tz[R] = -Math.abs(cs) * g.bob * mv + g.bob * 0.4; rx[R] = cs * g.sway * 0.5 * mv; rz[R] = sn * 0.09 * mv; ry[R] = 0;
      ry[b.spine] = g.lean * 0.5 + 0.03 * Math.sin(t * 1.3); rx[b.spine] = -cs * g.sway * mv + 0.04 * Math.sin(t * 0.9); rz[b.spine] = -sn * 0.12 * mv; ry[b.chest] = g.lean * 0.5 + 0.04 * Math.sin(t * 1.3 + 0.6);
      if (g.leg && type !== 'leaper' && (ry[b.thighL] || 1)) { ry[b.thighL] -= g.lean * 0.1; ry[b.thighR] -= g.lean * 0.1; }
      ry[b.head] = -g.lean * 0.75 - 0.32 + 0.06 * Math.sin(t * 1.7); rx[b.head] = 0.16 * Math.sin(t * 0.8 + s.seed * 5) + (hash(s.seed * 77) - 0.5) * 0.5 * (type === 'walker' ? 1 : 0.3); rz[b.head] = 0.16 * Math.sin(t * 1.1); ry[b.jaw] = 0.12 + 0.12 * Math.sin(t * 2.3) + at1 * 0.35;
      const A = g.a, wob = 0.12 * Math.sin(t * 2.1), wb2 = 0.12 * Math.sin(t * 1.8 + 2);
      if (g.arms === 'reach') { const one = hash(s.seed * 13) > 0.6 ? 0.45 : 1; ry[b.armL] = -A + wob + sn * 0.1; ry[b.armR] = -A * one + wb2 - sn * 0.12; rx[b.armL] = -0.42; rx[b.armR] = 0.42; ry[b.foreL] = -0.35 + wob; ry[b.foreR] = -0.35 * one + wb2; ry[b.handL] = 0.5; ry[b.handR] = 0.5; }
      else if (g.arms === 'run') { ry[b.armL] = sn * 1.05 + 0.25; ry[b.armR] = -sn * 1.05 + 0.25; ry[b.foreL] = -1.15 + sn * 0.3; ry[b.foreR] = -1.15 - sn * 0.3; rx[b.armL] = -0.25; rx[b.armR] = 0.25; if (!mv) { ry[b.armL] = ry[b.armR] = -0.3; } }
      else if (g.arms === 'swing') { ry[b.armL] = sn * A - 0.22; ry[b.armR] = -sn * A - 0.22; ry[b.foreL] = -0.32 + sn * 0.12; ry[b.foreR] = -0.32 - sn * 0.12; }
      else if (g.arms === 'hang') { ry[b.armL] = sn * A - 0.3; ry[b.armR] = -sn * A - 0.3; ry[b.foreL] = -0.5 + wob; ry[b.foreR] = -0.5 + wb2; }
      else if (g.arms === 'claw') { ry[b.armL] = -A + wob; ry[b.armR] = -A + wb2; ry[b.foreL] = -0.9 + wb2; ry[b.foreR] = -0.9 + wob; ry[b.handL] = 0.9; ry[b.handR] = 0.9; rx[b.armL] = 0.25; rx[b.armR] = -0.25; }
      else if (g.arms === 'staff') { ry[b.armR] = -0.75 + 0.05 * Math.sin(t); ry[b.foreR] = 0.1; ry[b.handR] = 0.62; rx[b.armR] = 0.25; ry[b.armL] = -0.9 + wob; ry[b.foreL] = -0.5; ry[b.handL] = -0.4 + wob; tz[R] = 1.5 * Math.sin(t * 1.6); if (s.cast > 0) { ry[b.armR] -= s.cast * 1.1; ry[b.armL] -= s.cast * 1.2; ry[b.chest] -= s.cast * 0.3; } }
      else if (g.arms === 'four') { ry[R] = 0.1 * sn * mv; tz[R] = -1 + 2.6 * Math.abs(sn) * mv; ry[b.thighL] = -0.75 * sn * mv; ry[b.thighR] = -0.75 * Math.sin(ph + 0.7) * mv; ry[b.shinL] = 0.55 * Math.max(0, cs) * mv; ry[b.shinR] = 0.55 * Math.max(0, Math.cos(ph + 0.7)) * mv; ry[b.armL] = 0.7 * Math.sin(ph + 2.6) * mv; ry[b.armR] = 0.7 * Math.sin(ph + 3.2) * mv; ry[b.foreL] = -0.3 * Math.max(0, cs) * mv; ry[b.foreR] = ry[b.foreL]; rx[b.spine] = 0.05 * sn; if (s.air > 0) { const k = Math.min(1, s.air * 2); ry[R] = -0.35 * k; ry[b.armL] = ry[b.armR] = -1.2 * k; ry[b.foreL] = ry[b.foreR] = -0.5 * k; ry[b.thighL] = ry[b.thighR] = 0.9 * k; ry[b.shinL] = ry[b.shinR] = 0.4 * k; ry[b.jaw] = 0.7; } }
      if (type === 'screamer' && s.cast > 0) { const k = s.cast; ry[b.head] = -0.55 * k; ry[b.chest] -= 0.35 * k; ry[b.jaw] = 0.7 * k; ry[b.armL] = lerp(ry[b.armL], 0.35, k); ry[b.armR] = lerp(ry[b.armR], 0.35, k); rx[b.armL] = 1.1 * k; rx[b.armR] = -1.1 * k; }
      if (type === 'boss') {                      // the ribs breathe and gape, the heart beats, the dead in it claw at the air
        const gape = Math.max(at1, s.wind || 0), beat = Math.pow(Math.max(0, Math.sin(t * (s.hp < 40 ? 7 : 4.2))), 6), br = 0.5 + 0.5 * Math.sin(t * 1.7), op = 0.05 + 0.12 * br + 0.62 * gape; rx[b.x5] = -op; rx[b.x6] = op; sc[b.x7] = 1 + 0.13 * beat + 0.3 * gape; tz[b.x7] = 3 * gape;
        rz[b.x8] = 0.3 * Math.sin(t * 1.3 + 1) + 0.05 * Math.sin(t * 17); ry[b.x8] = 0.12 * Math.sin(t * 2.1) - 0.3 * gape; rx[b.x8] = 0.15 * Math.sin(t * 0.9); ry[b.x9] = 0.12 + 0.2 * Math.abs(Math.sin(t * 2.7)) + 0.4 * gape;
        rx[b.x1] = 0.22 * Math.sin(t * 1.9) + 0.3 * gape; ry[b.x1] = 0.3 * Math.sin(t * 1.4 + 2); rz[b.x2] = 0.5 * Math.sin(t * 2.3); ry[b.x2] = 0.35 * Math.sin(t * 3.1); rx[b.x3] = -0.2 * Math.sin(t * 2.2 + 1) - 0.3 * gape; ry[b.x3] = 0.3 * Math.sin(t * 1.6); rz[b.x4] = 0.5 * Math.sin(t * 2.6 + 2); ry[b.x4] = 0.4 * Math.sin(t * 2.9);
        rz[b.x13] = 0.35 * Math.sin(t * 1.8); ry[b.x13] = 0.25 * Math.sin(t * 2.5) - 0.4 * gape; rz[b.x14] = 0.4 * Math.sin(t * 3.3 + 1); ry[b.x14] = -0.3 + 0.35 * Math.sin(t * 2.2);
        ry[b.x10] = 0.3 * Math.sin(ph - 0.7) * mv; rx[b.x10] = 0.22 * Math.sin(ph * 0.5 + t) ; ry[b.x11] = 0.45 * Math.sin(ph - 1.5) * mv; rx[b.x11] = 0.3 * Math.sin(ph * 0.5 + t - 0.8); ry[b.x12] = -ry[b.foreL] - ry[b.armL] + 0.35 * Math.sin(ph - 1) * mv; rx[b.x12] = 0.2 * Math.sin(t * 2);
      }
      if (s.charge) { ry[b.spine] += 0.35; ry[b.head] += 0.3; ry[b.armL] = ry[b.armR] = 0.7; ry[b.foreL] = ry[b.foreR] = -0.7; }
      if (s.rage) { ry[b.armL] -= 0.25; ry[b.armR] -= 0.25; ry[b.jaw] += 0.25; ry[b.head] += 0.1 * Math.sin(t * 21); }
      if (s.wind > 0) { const w = smooth(0, 1, s.wind); ry[b.armL] = lerp(ry[b.armL], -2.5, w); ry[b.armR] = lerp(ry[b.armR], -2.2, w); ry[b.foreL] = lerp(ry[b.foreL], -0.5, w); ry[b.foreR] = lerp(ry[b.foreR], -0.3, w); ry[b.chest] -= 0.28 * w; ry[b.head] -= 0.35 * w; ry[b.jaw] += 0.5 * w; tz[R] += 3 * w; rz[b.chest] += 0.03 * w * Math.sin(t * 47); }
      if (at1 > 0 && b.armL !== undefined) { const k = at1, wind = smooth(1, 0.55, k), sl = k > 0.5 ? -2.3 * wind : -2.3 + 2 * (1 - k * 2), hv = m.hi3[2] > 70 ? 1 : 0.8; if (hash(s.seed + Math.floor(s.t)) > 0.5 || hv === 1) ry[b.armL] = lerp(ry[b.armL], sl * hv, 0.9); ry[b.armR] = lerp(ry[b.armR], sl * hv, 0.9); ry[b.chest] += k > 0.5 ? -0.2 * wind : 0.35 * k * 2; }
      if (s.hit > 0) { ry[b.chest] -= 0.4 * s.hit; ry[b.head] -= 0.5 * s.hit; rz[b.chest] += (hash(s.hs) - 0.5) * 1.1 * s.hit; }
      if (s.burn > 0) { ry[b.armL] += Math.sin(t * 13) * 0.55; ry[b.armR] += Math.sin(t * 11 + 1) * 0.55; rx[b.spine] += Math.sin(t * 9) * 0.12; }
    } else if (type === 'crawler') {
      const k = mv * 0.9 + 0.1; ry[b.armL] = -0.6 * sn * k; ry[b.armR] = 0.6 * sn * k; rz[b.armL] = -0.35 * cs * k; rz[b.armR] = -0.35 * cs * k; ry[b.foreL] = 0.5 * Math.max(0, cs) * k; ry[b.foreR] = 0.5 * Math.max(0, -cs) * k; rx[b.chest] = 0.22 * sn * k; rz[b.chest] = 0.16 * cs * k; rz[b.root] = -0.14 * cs * k; rz[b.x1] = -0.3 * Math.sin(ph - 0.8) * k; rz[b.x2] = -0.4 * Math.sin(ph - 1.6) * k; ry[b.head] = -0.25 + 0.12 * Math.sin(t * 2); rz[b.head] = 0.2 * Math.sin(t * 1.4); ry[b.jaw] = 0.2 + 0.2 * Math.sin(t * 3) + at1 * 0.4; tz[b.chest] = 1.2 * Math.abs(sn) * k; if (at1 > 0) { ry[b.head] -= at1 * 0.4; ry[b.armR] -= at1 * 1.1; }
    } else if (type === 'broodmother') {
      for (let i = 0; i < 3; i++) for (const q of ['L', 'R']) { const p = ph + (i % 2 ? Math.PI : 0) + (q === 'L' ? 0 : Math.PI), l = b['leg' + i + q], w = b['low' + i + q], d = q === 'L' ? 1 : -1; rz[l] = 0.32 * Math.sin(p) * mv; rx[l] = d * 0.28 * Math.max(0, Math.cos(p)) * mv; rx[w] = -d * 0.2 * Math.max(0, Math.cos(p)) * mv; }
      sc[b.x1] = 1 + 0.035 * Math.sin(t * 2.4); rz[b.x1] = 0.09 * sn * mv; tz[b.root] = 1.2 * Math.sin(ph * 2) * mv; ry[b.chest] = 0.1 + 0.06 * Math.sin(t * 1.4) - at1 * 0.3; ry[b.armL] = -0.35 + 0.2 * Math.sin(t * 1.9) - at1 * 1; ry[b.armR] = -0.35 + 0.2 * Math.sin(t * 2.3 + 1) - at1 * 0.7; ry[b.head] = 0.15 * Math.sin(t * 1.2); rz[b.head] = 0.25 * Math.sin(t * 0.9); ry[b.jaw] = 0.2 + 0.15 * Math.sin(t * 2.6) + at1 * 0.4;
    } else if (type === 'wyrm' || type === 'gorewyrm') { ry[b.jaw] = 0.2 + 0.18 * Math.sin(t * 5) + at1 * 0.35; rz[b.x1] = 0.3 * Math.sin(t * 6); rz[b.x2] = -0.3 * Math.sin(t * 6); rz[b.head] = 0.16 * Math.sin(t * 2.4); tz[b.root] = Math.sin(t * 4) * 1.2; ry[b.head] = 0.08 * Math.sin(t * 3.1); }
    else if (type === 'wyrmseg' || type === 'goreseg') { const p = s.t * 9 + s.id * 0.9; rz[b.x1] = 0.4 * Math.sin(p); rz[b.x2] = -0.4 * Math.sin(p + 0.6); rx[b.x1] = 0.2 * Math.max(0, Math.cos(p)); rx[b.x2] = -0.2 * Math.max(0, Math.cos(p + 0.6)); tz[b.root] = 1.4 * Math.sin(p * 0.5); }
    else if (type === 'gorefly') { const f = Math.sin(s.t * 70 + s.seed * 50) * 0.75; rx[b.x1] = 0.2 + f; rx[b.x2] = -0.2 - f; ry[b.root] = 0.22; tz[b.root] = 3 * Math.sin(t * 5); rz[b.head] = 0.2 * Math.sin(t * 7); }
    if (s.lost) for (const n of s.lost) { const i = b[n]; if (i !== undefined) sc[i] = 0; }
    chain(m);
  }

  // ---------------------------------------------------------------- guns in hand (grip, fore-grip and muzzle along the barrel)
  const GUN = { pistol: [2, 12, 0], smg: [9, 19, 0], shotgun: [13, 27, 0], rifle: [14, 29, 0], sniper: [15, 38, 0], flamer: [13, 27, 1], cryo: [12, 25, 1], launcher: [12, 25, 1], saw: [12, 24, 1], minigun: [11, 31, 2], arc: [12, 26, 1], rail: [14, 38, 1] };
  function poseSurvivor(m, s) {                          // s: ph mv legs(yaw of the feet against the aim) down gun kick reload t
    clear(); const b = m.bi, sn = Math.sin(s.ph), cs = Math.cos(s.ph), lg = 0.78 * s.mv, back = s.back ? -1 : 1;
    if (s.down) { const t = s.t; tz[b.root] = -18; ry[b.root] = -1.25; rx[b.root] = 0.2; ry[b.chest] = 0.5; ry[b.head] = 0.35 + 0.1 * Math.sin(t * 2); ry[b.thighL] = -0.9 + 0.12 * Math.sin(t * 2.2); ry[b.shinL] = 1.2; ry[b.thighR] = -0.25; ry[b.shinR] = 0.25; rx[b.armL] = 0.6; ry[b.armL] = -0.9 + 0.3 * Math.sin(t * 1.7); ry[b.armR] = 0.4; rx[b.armR] = -0.5; chain(m); return; }
    rz[b.root] = -s.legs; rz[b.spine] = s.legs * 0.55; rz[b.chest] = s.legs * 0.45; ry[b.thighL] = -lg * sn * back - 0.08; ry[b.thighR] = lg * sn * back - 0.08; ry[b.shinL] = lg * 1.25 * Math.max(0, Math.sin(s.ph * back - 1.1)) + 0.14; ry[b.shinR] = lg * 1.25 * Math.max(0, -Math.sin(s.ph * back - 1.1)) + 0.14; ry[b.footL] = -ry[b.thighL] * 0.5 - ry[b.shinL] * 0.6; ry[b.footR] = -ry[b.thighR] * 0.5 - ry[b.shinR] * 0.6;
    tz[b.root] = -Math.abs(cs) * 1.7 * s.mv + 0.35 * Math.sin(s.t * 1.9) - 0.7; rx[b.root] = cs * 0.05 * s.mv; ry[b.spine] = 0.1 + 0.1 * s.mv - s.kick * 0.1; ry[b.chest] = 0.05 - s.kick * 0.08; ry[b.head] = -0.12 + 0.02 * Math.sin(s.t * 1.3) + (s.rel > 0 ? 0.3 : 0); chain(m);
    const G = s.gp, d = GUN[s.gun] || GUN.rifle; if (s.build) { reach(m, 'R', [13, -6, G[2] - 3], [0, -1, -0.6]); reach(m, 'L', [14, 6, G[2] - 2], [0, 1, -0.6]); return; }
    const off = s.rel > 0 ? [d[0] - 3 - 5 * Math.sin(s.rel * 9), 4 * Math.sin(s.rel * 9), -5] : [d[0], 0.6, -0.4]; reach(m, 'R', [G[0] - 0.4, G[1] - 0.6, G[2] - 0.6], [-0.35, -1, -0.8]); if (d[0] > 4 || s.rel > 0) reach(m, 'L', [G[0] + off[0], G[1] + off[1], G[2] + off[2]], [0.1, 1, -0.9]); else reach(m, 'L', [G[0] + 0.4, G[1] + 1.4, G[2] - 0.6], [0, 1, -0.7]);
  }

  // ---------------------------------------------------------------- the scene
  class Scene {
    constructor(G, R) {
      this.G = G; this.R = R; this.t = 0; this.zs = new Map(); this.ps = new Map(); this.ss = new Map(); this.dead = []; this.bits = []; this.P = []; this.np = 0; this.queue = []; this.ground = false; this.fade = 0; this.fadeAcc = 0; this.wasPhase = ''; this.light = new Float32Array(16 * 220); this.nl = 0; this.fx = new Float32Array(16 * 5200); this.nf = 0; this.fl = new Float32Array(8 * 260); this.nfl = 0; this.bl = new Float32Array(12 * 420); this.nb = 0; this.dy = new Float32Array(12 * 420); this.nd = 0; this.st = new Float32Array(12 * 500); this.ghosts = []; this.icons = {}; this.spots = 0; this.fireShake = 0; this.wind = 0; this.leafT = 0; this.F = { nLights: 0 }; this.pl = new Float32Array(24 * 4);
      this.paths = this.makePaths(); this.props = null;
    }
    // ---- ground
    makePaths() { const o = [], P = (pts) => { for (let i = 0; i + 1 < pts.length; i++) o.push(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); }, f = [FIRE.x, FIRE.y]; P([[-40, 610], [260, 540], [560, 585], [800, 560], f]); P([[2000, 500], [1700, 560], [1400, 530], [1160, 560], f]); P([[900, -40], [930, 180], [1010, 340], f]); P([[1010, 1120], [1060, 900], [960, 740], f]); P([[330, -40], [470, 160], [700, 330], [860, 440]]); P([[1760, 1120], [1560, 900], [1300, 760], [1120, 640]]); return new Float32Array(o); }
    makeProps() {
      let sd = 4242; const r = () => ((sd = Math.imul(sd, 1664525) + 1013904223 >>> 0) / 4294967296), rr = (a, b) => a + r() * (b - a), out = [], has = (n) => this.G.models[n];
      const put = (n, x, y, s, a, z, tilt) => { if (has(n)) out.push([n, x, y, z || 0, a === undefined ? rr(0, TAU) : a, s, tilt || 0, 0.8 + 0.4 * r()]); }, df = (x, y) => Math.hypot(x - FIRE.x, y - FIRE.y);
      for (let i = 0; i < 84; i++) { const e = i % 4, u = r(); const o = i > 40, x = e === 0 ? (o ? rr(-140, -40) : rr(-30, 30)) : e === 1 ? W + (o ? rr(40, 140) : rr(-30, 30)) : u * W, y = e === 2 ? rr(-40, 30) : e === 3 ? H + rr(34, 110) : u * H + 40; put(pick2(['pine', 'pine2', 'deadtree', 'pine'], r), x, y, rr(0.75, 1.15)); }
      for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H; if (df(x, y) < 210) continue; put(pick2(['rock', 'rock2', 'rock3'], r), x, y, rr(0.16, 0.42) * (r() < 0.12 ? 1.9 : 1), undefined, -1); }
      for (let i = 0; i < 26; i++) { const e = r() < 0.5; const x = e ? (r() < 0.5 ? rr(10, 130) : rr(W - 130, W - 10)) : r() * W, y = e ? r() * H : (r() < 0.5 ? rr(14, 90) : rr(H - 60, H)); put(pick2(['rock', 'rock2', 'rock3', 'stump', 'log'], r), x, y, rr(0.6, 1.05), undefined, -2); }
      for (let i = 0; i < 2600; i++) { const x = r() * W, y = r() * H, d = df(x, y); if (d < 230 + rr(0, 160)) continue; const nn = Math.sin(x * 0.011 + 3) + Math.sin(y * 0.013 + x * 0.004) + Math.sin((x + y) * 0.006); if (nn < rr(-0.6, 1.6)) continue; put('tuft', x, y, rr(0.6, 1.25)); }
      for (let i = 0; i < 130; i++) { const x = r() * W, y = r() * H; if (df(x, y) < 300 || Math.min(x, W - x, y, H - y) > rr(60, 330)) continue; put('fern', x, y, rr(0.6, 1.1)); }
      return out;
    }
    paintGround() {
      const G = this.G, R = this.R, s = clamp((R.scale || 1) * 1.1, 1, R.viewH ? 1.6 : 2); G.ground([-150, -80, W + 300, H + 160], s); G.paintGround(this.paths, [FIRE.x, FIRE.y]); this.props = this.props || this.makeProps();
      for (let i = 0; i < this.props.length; i += 900) { G.begin(); for (const p of this.props.slice(i, i + 900)) { place(p[1], p[2], p[3], p[4], p[5], p[6]); const k = p[7]; G.add('env', p[0], G.pose(B), k, k, k, 0, 0, 0, 1); } G.bake('env'); } this.ground = true;
    }
    // ---- marks
    mark(type, x, y, size, rot, c, alpha, gloss, st) { if (this.queue.length < 1200) this.queue.push([x, y, size, rot, type, Math.random(), alpha, st || 1, c[0], c[1], c[2], gloss]); }
    flushMarks() { if (!this.queue.length) return; const n = Math.min(this.queue.length, 500); for (let i = 0; i < n; i++) this.st.set(this.queue[i], i * 12); this.queue.splice(0, n); this.G.stamp(this.st, n); }
    // ---- particles
    part(o) { if (this.P.length > 3600) return; o.max = o.life; this.P.push(o); }
    // ---- blood. pw: how hard, dir: along the shot
    bleed(x, y, z, dir, n, pw, bile) {
      const g = this.R.gore; if (!g) return; n = Math.round(n * (g === 1 ? 0.35 : 1)); const c = bile ? BILE : BLOOD;
      for (let i = 0; i < n; i++) { const a = dir + rand(-1, 1) * rand(0, 0.75), v = pw * rand(0.25, 1.15), k = pick(c); this.part({ k: 4, x, y, z: z + rand(-5, 5), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rand(10, 130) * (0.5 + pw / 500), life: 1.4, s0: rand(0.5, 1.7), s1: 0, r: k[0] * 1.25, g: k[1] * 1.25, b: k[2] * 1.25, a: 1, lit: 1, grav: 420, drag: 0.6, land: 'blood', bile, str: 1 }); }
      if (pw > 120) for (let i = 0; i < 2; i++) { const a = dir + rand(-0.4, 0.4), k = c[0]; this.part({ k: 2, x, y, z, vx: Math.cos(a) * pw * 0.3, vy: Math.sin(a) * pw * 0.3, vz: 14, life: rand(0.2, 0.4), s0: 4, s1: 15, r: k[0] * 2.2, g: k[1] * 2.2, b: k[2] * 2.2, a: 0.34, lit: 1, drag: 4, rot: rand(0, 6) }); }
    }
    sparks(x, y, z, n, pw, c, dir, spread) { for (let i = 0; i < n; i++) { const a = dir === undefined ? rand(0, TAU) : dir + rand(-1, 1) * spread, v = pw * rand(0.3, 1); this.part({ k: 1, x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rand(0, pw * 0.55), life: rand(0.12, 0.42), s0: rand(0.5, 1.1), s1: 0.2, r: c[0], g: c[1], b: c[2], a: 1, add: 1, grav: 380, drag: 1.4, str: 1, bounce: 1 }); } }
    smoke(x, y, z, n, sp, s0, s1, life, c, al, up) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = sp * rand(0.2, 1); this.part({ k: 2, x: x + Math.cos(a) * v * 0.05, y: y + Math.sin(a) * v * 0.05, z: z + rand(0, 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: (up || 12) * rand(0.5, 1.3), life: life * rand(0.6, 1.2), s0: s0 * rand(0.7, 1.3), s1: s1 * rand(0.7, 1.3), r: c[0], g: c[1], b: c[2], a: al, lit: 1, drag: 2.2, rot: rand(0, TAU), vr: rand(-0.6, 0.6) }); } }
    fire(x, y, z, n, sp, s0, s1, life, col) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = sp * rand(0.1, 1); this.part({ k: 3, x, y, z: z + rand(0, 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rand(6, 60), life: life * rand(0.5, 1.2), s0: s0 * rand(0.6, 1.2), s1: s1 * rand(0.8, 1.2), r: col ? col[0] : 1, g: col ? col[1] : 1, b: col ? col[2] : 1, a: 0.9, add: 0.75, drag: 3.4, rot: rand(0, TAU), vr: rand(-1, 1) }); } }
    chunks(x, y, z, n, pw, c, s) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = pw * rand(0.2, 1), k = rand(0.6, 1.3); this.part({ k: 7, x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rand(40, 190), life: rand(0.5, 1.1), s0: s * rand(0.5, 1.4), s1: s * 0.4, r: c[0] * k, g: c[1] * k, b: c[2] * k, a: 1, lit: 1, grav: 460, drag: 0.8, rot: rand(0, TAU), vr: rand(-9, 9), bounce: 1, st: rand(0.8, 2.2) }); } }

    // ---- game events
    near(x, y, type) { let b = null, d = 3600; for (const s of this.zs.values()) { if (type && s.type !== type) continue; const q = (s.x - x) ** 2 + (s.y - y) ** 2; if (q < d) { d = q; b = s; } } return b; }
    event(e, sim) {
      const R = this.R;
      switch (e.type) {
        case 'shot': {
          const w = e.wid; if (w === 'flamer' || w === 'arc') break; const c = w === 'cryo' ? [0.5, 1.6, 3] : w === 'rail' ? [1, 1.6, 4] : [3.4, 1.9, 0.7], big = w === 'shotgun' || w === 'sniper' || w === 'launcher' || w === 'cannon' || w === 'rail' ? 1.5 : 1, z = e.turret ? 24 : 29;
          this.part({ k: 6, x: e.x, y: e.y, z, vx: 0, vy: 0, vz: 0, life: 0.055, s0: 13 * big, s1: 9 * big, r: c[0], g: c[1], b: c[2], a: 1, add: 1, rot: rand(0, TAU) }); this.part({ k: 1, x: e.x + Math.cos(e.ang) * 12 * big, y: e.y + Math.sin(e.ang) * 12 * big, z, vx: 0, vy: 0, vz: 0, life: 0.05, s0: 3.4 * big, s1: 2, r: c[0], g: c[1], b: c[2], a: 1, add: 1, rot: e.ang, st: 4.5 });
          if (w !== 'cryo') this.sparks(e.x, e.y, z, big > 1 ? 6 : 2, 330, [3, 1.6, 0.5], e.ang, 0.4); this.smoke(e.x, e.y, z, big > 1 ? 2 : Math.random() < 0.25 ? 1 : 0, 26, 3, big > 1 ? 15 : 9, 0.5, [0.3, 0.29, 0.28], 0.13);
          if (!e.turret && w !== 'saw' && w !== 'rail' && w !== 'launcher' && e.px !== undefined) { const a = e.ang + 1.5 + rand(-0.3, 0.3); this.part({ k: 7, x: e.px, y: e.py, z: 30, vx: Math.cos(a) * rand(40, 90), vy: Math.sin(a) * rand(40, 90), vz: rand(50, 110), life: 1.1, s0: 1, s1: 0.9, r: 0.9, g: 0.55, b: 0.15, a: 1, lit: 1, grav: 420, drag: 0.5, rot: rand(0, 6), vr: 14, bounce: 1, st: 1.9 }); }
          break;
        }
        case 'hit': {
          const s = this.near(e.x, e.y, e.ztype), bile = e.ztype === 'bloater' || e.ztype === 'broodmother', a = e.ang; if (s) { s.hit = 1; s.hs = Math.random() * 99; s.ha = a; }
          const h = s ? Math.min(34, s.h * 0.55) : 24; if (e.ztype === 'ironhide' || e.ztype === 'colossus') { this.sparks(e.x, e.y, h, 5, 240, [3, 1.8, 0.7], a + Math.PI, 0.9); this.chunks(e.x, e.y, h, 1, 80, [0.12, 0.11, 0.1], 1.4); } else if (e.ztype === 'tarborn') this.bleed(e.x, e.y, h, a, 4, 150, 'tar'); else this.bleed(e.x, e.y, h, a, 7, 210, bile);
          if (s && R.gore === 2 && s.hp < 50 && !s.lost && Math.random() < 0.22 && s.m.bi.foreL !== undefined && GAIT[s.type] && s.type !== 'colossus') { const arm = Math.random() < 0.5 ? 'L' : 'R', part = Math.random() < 0.55 ? 'fore' : 'arm'; this.tear(s, part + arm, a, 150); this.bleed(e.x, e.y, h, a, 14, 260, bile); }
          break;
        }
        case 'die': this.die(e); break;
        case 'explosion': {
          const ac = e.look === 'acid', r = e.r || 80, k = clamp(r / 90, 0.6, 2.4); if (ac) { this.bleed(e.x, e.y, 20, 0, 0, 0); for (let i = 0; i < 40; i++) { const a = rand(0, TAU), v = rand(40, 330) * k; this.part({ k: 4, x: e.x, y: e.y, z: 16, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rand(40, 220), life: 1.3, s0: rand(1, 3.4), s1: 0, r: 0.10, g: 0.13, b: 0.02, a: 1, lit: 0.9, grav: 440, drag: 0.8, land: 'blood', bile: true, str: 1 }); } this.smoke(e.x, e.y, 10, 14, 90, 14, 46, 1, [0.15, 0.17, 0.05], 0.36); this.mark(0, e.x, e.y, r * 0.75, rand(0, 6), [0.09, 0.12, 0.015], 0.85, 0.85); break; }
          this.part({ k: 0, x: e.x, y: e.y, z: 26, vx: 0, vy: 0, vz: 0, life: 0.16, s0: r * 1.1, s1: r * 1.6, r: 5, g: 3.2, b: 1.5, a: 1, add: 1 }); this.fire(e.x, e.y, 8, Math.round(16 * k), r * 2.6, r * 0.24, r * 0.5, 0.55); this.sparks(e.x, e.y, 14, Math.round(26 * k), 560, [4, 2, 0.6]); this.smoke(e.x, e.y, 14, Math.round(12 * k), r * 0.9, r * 0.2, r * 0.62, 1.5, [0.085, 0.075, 0.07], 0.5, 46); this.chunks(e.x, e.y, 4, Math.round(14 * k), 300, [0.1, 0.075, 0.05], 2.4); this.mark(2, e.x, e.y, r * 0.95, rand(0, 6), [0.008, 0.007, 0.006], 0.85, 0.12); break;
        }
        case 'napalm': this.fire(e.x, e.y, 4, 18, e.r * 3, 12, 30, 0.6); this.mark(2, e.x, e.y, e.r * 1.15, 0, [0.01, 0.008, 0.006], 0.8, 0.3); break;
        case 'structHit': { const s = this.nearS(e.x, e.y); if (s) s.shake = 1; if (e.gore) { this.bleed(e.x, e.y, 14, rand(0, 6), 6, 130); break; } const id = s ? s.id : ''; const wood = /wood|gate|sandbag|ward|lure/.test(id); this.chunks(e.x, e.y, 18, e.big ? 9 : 3, e.big ? 220 : 120, wood ? [0.2, 0.13, 0.07] : [0.16, 0.16, 0.17], e.big ? 3 : 1.7); if (!wood) this.sparks(e.x, e.y, 20, e.big ? 8 : 3, 200, [2.6, 1.5, 0.5]); this.smoke(e.x, e.y, 10, e.big ? 4 : 1, 40, 6, 18, 0.6, [0.3, 0.26, 0.2], 0.25); break; }
        case 'structDie': { const wood = /wood|gate|sandbag|ward|lure|torch/.test(e.id); this.chunks(e.x, e.y, 14, 26, 230, wood ? [0.2, 0.13, 0.07] : [0.17, 0.17, 0.18], 3.4); this.smoke(e.x, e.y, 8, 9, 70, 10, 34, 1.1, [0.3, 0.26, 0.2], 0.42); if (!wood) this.sparks(e.x, e.y, 16, 14, 280, [3, 1.8, 0.6]); this.mark(0, e.x, e.y, 25, rand(0, 6), wood ? [0.05, 0.034, 0.02] : [0.04, 0.04, 0.042], 0.7, 0.15); break; }
        case 'build': case 'lift': this.smoke(e.x, e.y, 2, 9, 95, 6, 20, 0.6, [0.4, 0.34, 0.26], 0.34); break;
        case 'spikes': this.sparks(e.x, e.y, 8, 7, 170, [2, 2, 2.2]); this.bleed(e.x, e.y, 12, rand(0, 6), 12, 120); { const s = this.nearS(e.x, e.y); if (s) s.act = 1; } break;
        case 'ricochet': this.sparks(e.x, e.y, 24, 6, 240, [3, 2, 0.9]); break;
        case 'shrug': this.sparks(e.x, e.y, 30, 10, 260, [0.8, 2, 4]); break;
        case 'hurt': { this.bleed(e.x, e.y, 26, rand(0, 6), 9, 170); const p = this.ps.get(e.pid); if (p) p.hurt = 1; break; }
        case 'down': this.bleed(e.x, e.y, 14, 0, 16, 120); this.mark(3, e.x, e.y + 4, 21, rand(0, 6), BLOOD[1], 0.85, 0.93); break;
        case 'acid': this.bleed(e.x, e.y, 12, 0, 12, 130, true); this.mark(0, e.x, e.y, 28, rand(0, 6), [0.1, 0.13, 0.015], 0.8, 0.9); break;
        case 'stomp': case 'slam': this.smoke(e.x, e.y, 3, 26, e.r * 2.2, 14, 44, 1, [0.34, 0.28, 0.2], 0.42, 8); this.chunks(e.x, e.y, 2, 30, 260, [0.12, 0.09, 0.06], 3); this.mark(2, e.x, e.y, e.r * 0.5, 0, [0.03, 0.024, 0.018], 0.5, 0.12); { const s = this.near(e.x, e.y); if (s) { s.at = 1; if (e.type === 'slam') { s.slam = this.t; s.wind = 0; this.sparks(e.x, e.y, 8, 70, 620, [5, 1.7, 0.4]); this.smoke(e.x, e.y, 6, 22, e.r * 3, 18, 60, 1.3, [0.24, 0.2, 0.16], 0.4, 14); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + rand(-0.2, 0.2), d = e.r * rand(0.35, 0.95); this.mark(3, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, rand(5, 13), rand(0, 6), [0.02, 0.014, 0.01], 0.7, 0.2, rand(1.5, 3)); } } } } break;
        case 'scream': { const s = this.near(e.x, e.y, 'screamer'); if (s) s.cast = 1.2; break; }
        case 'raise': { const s = this.near(e.x, e.y, 'gravecaller'); if (s) s.cast = 1.2; for (const p of e.pts || []) { this.smoke(p[0], p[1], 2, 8, 50, 8, 26, 1.2, [0.22, 0.12, 0.42], 0.5, 30); this.chunks(p[0], p[1], 2, 10, 90, [0.1, 0.075, 0.05], 2); for (let i = 0; i < 8; i++) this.part({ k: 0, x: p[0] + rand(-14, 14), y: p[1] + rand(-10, 10), z: rand(0, 20), vx: 0, vy: 0, vz: rand(20, 60), life: rand(0.5, 1), s0: 2.4, s1: 0.5, r: 1.6, g: 0.7, b: 3.4, a: 1, add: 1 }); } break; }
        case 'emp': this.sparks(e.x, e.y, 40, 26, 420, [0.7, 2.2, 4]); break;
        case 'leap': case 'land': this.smoke(e.x, e.y, 2, 6, 70, 6, 18, 0.5, [0.32, 0.27, 0.2], 0.3); break;
        case 'charge': case 'surface': this.smoke(e.x, e.y, 4, 14, 110, 10, 32, 0.9, [0.3, 0.25, 0.18], 0.4); this.chunks(e.x, e.y, 2, 12, 170, [0.1, 0.075, 0.05], 2.6); break;
        case 'sever': this.bleed(e.x, e.y, 14, rand(0, 6), e.gore ? 90 : 46, 330); this.chunks(e.x, e.y, 14, e.gore ? 22 : 12, 260, e.gore ? [0.2, 0.05, 0.035] : [0.5, 0.42, 0.28], 3.4); this.mark(0, e.x, e.y, e.gore ? 66 : 40, rand(0, 6), BLOOD[1], 0.95, 0.92); break;
        case 'wyrmDie': this.bleed(e.x, e.y, 16, 0, e.gore ? 130 : 70, 420); this.chunks(e.x, e.y, 16, 34, 360, [0.5, 0.42, 0.28], 4); this.mark(0, e.x, e.y, e.gore ? 110 : 64, rand(0, 6), BLOOD[1], 0.95, 0.92); break;
        case 'split': this.bleed(e.x, e.y, 20, 0, 34, 280); this.mark(0, e.x, e.y, 34, rand(0, 6), BLOOD[0], 0.9, 0.9); break;
        case 'brood': this.bleed(e.x, e.y, 12, rand(0, 6), 12, 130, true); this.mark(0, e.x, e.y, 20, rand(0, 6), [0.08, 0.1, 0.02], 0.7, 0.9); break;
        case 'fireHit': this.fireShake = 1; for (let i = 0; i < (e.big ? 40 : 14); i++) this.part({ k: 0, x: FIRE.x + rand(-8, 8), y: FIRE.y + rand(-6, 6), z: rand(6, 26), vx: rand(-90, 90), vy: rand(-90, 90), vz: rand(40, 190), life: rand(0.4, 1.2), s0: rand(1.2, 2.4), s1: 0.3, r: 4, g: 1.5, b: 0.3, a: 1, add: 1, grav: 130, drag: 1 }); break;
        case 'fireOut': this.smoke(FIRE.x, FIRE.y, 10, 30, 40, 14, 60, 2.6, [0.3, 0.28, 0.27], 0.5, 50); break;
        case 'nova': this.sparks(e.x, e.y, 30, 90, 800, [5, 2.6, 0.7]); break;
        case 'cash': this.sparks(e.x, e.y, 10, 8, 120, [2.6, 2, 0.6]); break;
        case 'revive': case 'heal': for (let i = 0; i < 16; i++) this.part({ k: 0, x: e.x + rand(-13, 13), y: e.y + rand(-9, 9), z: rand(2, 30), vx: 0, vy: 0, vz: rand(20, 55), life: rand(0.5, 1), s0: 2.3, s1: 0.4, r: 0.5, g: 2.6, b: 1, a: 1, add: 1 }); break;
        case 'dawn': this.fade = 5; break;
      }
    }
    // a limb comes off: a copy of the body with everything else shrunk away flies free
    tear(s, bone, dir, pw, keepOn) {
      const m = s.m, b = m.bi[bone]; if (b === undefined || this.bits.length > 150) return; const keep = new Set([b]); for (let i = 0; i < m.pa.length; i++) if (keep.has(m.pa[i])) keep.add(i); if (!keepOn) (s.lost || (s.lost = [])).push(bone);
      const j = m.j[b], a = dir + rand(-0.7, 0.7), v = pw * rand(0.5, 1.1), c = Math.cos(s.ang), n = Math.sin(s.ang), sc1 = s.sc || 1;
      this.bits.push({ m, name: s.name, b, keep, j, x: s.x + (c * j[0] + n * j[1]) * sc1, y: s.y + (n * j[0] - c * j[1]) * sc1, z: j[2] * sc1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rand(70, 190), ang: s.ang, p: 0, r: 0, vp: rand(-9, 9), vr: rand(-9, 9), t: 0, sc: sc1, tint: s.tint, burn: s.char || 0, bile: s.bile, rest: Math.max(1.5, 2.2 * sc1) });
    }
    die(e) {
      let s = this.near(e.x, e.y, e.ztype); const R = this.R, big = e.r > 20, bile = e.ztype === 'bloater' || e.ztype === 'broodmother', tar = e.ztype === 'tarborn', dir = e.ang === undefined ? rand(0, TAU) : s && s.hit > 0 && s.ha !== undefined ? s.ha : e.ang + Math.PI;
      if (!s || s.gone) { this.bleed(e.x, e.y, 18, dir, 20, 200, bile); return; } s.gone = true; this.zs.delete(s.id); if (R.gore === 0) { this.smoke(e.x, e.y, 10, 9, 60, 9, 28, 0.9, [0.3, 0.28, 0.25], 0.5); return; }
      const c = tar ? [0.006, 0.006, 0.008] : bile ? pick(BILE) : pick(BLOOD), r = e.r, seg = /wyrm|seg/.test(e.ztype);
      if (!e.burn) { this.bleed(e.x, e.y, Math.min(30, s.h * 0.5), dir, big ? 60 : 16, big ? 330 : 230, tar ? 'tar' : bile); this.mark(3, e.x + Math.cos(dir) * 5, e.y + Math.sin(dir) * 5, r * (big ? 1.5 : 1.25), rand(0, 6), c, 0.97, 0.78); } this.mark(0, e.x + rand(-6, 6), e.y + rand(-6, 6), r * (big ? 2.2 : 1.9), rand(0, 6), c, 0.9, 0.7);
      if (seg) { this.chunks(e.x, e.y, 14, 9, 200, /gore/.test(e.ztype) ? [0.25, 0.06, 0.04] : [0.5, 0.42, 0.28], 3); return; }
      if (e.ztype === 'boss') {                         // the furnace goes up
        this.sparks(e.x, e.y, 80, 160, 760, [6, 2.2, 0.5]); this.smoke(e.x, e.y, 60, 30, 200, 26, 90, 2.4, [0.1, 0.08, 0.075], 0.6, 40); this.chunks(e.x, e.y, 70, 46, 380, [0.22, 0.035, 0.025], 5); this.bleed(e.x, e.y, 70, dir, 90, 460); for (let i = 0; i < 11; i++) { const a = i * 2.4, d = i * 8.5; this.mark(i % 3 ? 0 : 3, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.8, rand(26, 52), rand(0, 6), pick(BLOOD), 0.95, 0.82); } this.mark(2, e.x, e.y, 150, 0, [0.02, 0.014, 0.01], 0.7, 0.15);
        for (let i = 0; i < 26; i++) this.part({ k: 3, x: e.x + rand(-26, 26), y: e.y + rand(-16, 16), z: rand(40, 100), vx: rand(-120, 120), vy: rand(-90, 90), vz: rand(40, 190), life: rand(0.5, 1.2), s0: rand(10, 18), s1: rand(26, 48), r: 1, g: 1, b: 1, a: 0.9, add: 0.8, rot: rand(0, 6), vr: rand(-2, 2) });
        R.flashes.push({ x: e.x, y: e.y, r: 260, life: 0.6, max: 0.6, c: '255,130,50' }); R.shake = Math.max(R.shake, 16); if (R.gore === 2 && this.bits.length < 120) for (const q of ['x2', 'x4', 'x14', 'x8', 'x5']) if (s.m.bi[q] !== undefined) this.tear(s, q, rand(0, TAU), 330);
      }
      if (e.ztype === 'colossus') { this.chunks(e.x, e.y, 40, 46, 330, [0.2, 0.19, 0.17], 7); this.smoke(e.x, e.y, 10, 34, 190, 20, 70, 1.9, [0.34, 0.31, 0.27], 0.55); }
      s.char = e.burn ? 1 : s.burn ? 0.8 : 0; s.bile = bile;
      const torn = this.bits.length < 120 && (e.gib || e.ztype === 'bloater' || e.ztype === 'splitter') && R.gore === 2 && s.m.bi.head !== undefined;
      if (torn && s.m.bi.armL !== undefined) { const pw = e.gib ? 270 : 210; for (const q of ['head', 'armL', 'armR', 'thighL', 'thighR', 'spine']) if (s.m.bi[q] !== undefined && !(s.lost && s.lost.indexOf(q) >= 0)) { if (q === 'spine') { const o = s.lost; s.lost = null; this.tear(s, q, dir, pw * 0.4, true); const p = this.bits[this.bits.length - 1]; if (p) for (const n of ['head', 'armL', 'armR']) { const i = s.m.bi[n]; const kill = new Set([i]); for (let k = 0; k < s.m.pa.length; k++) if (kill.has(s.m.pa[k])) kill.add(k); kill.forEach((k) => p.keep.delete(k)); } s.lost = o; } else this.tear(s, q, dir + rand(-2.4, 2.4), pw, true); }
        this.bleed(e.x, e.y, 20, dir, 40, 380, bile); this.chunks(e.x, e.y, 20, 12, 260, bile ? [0.16, 0.17, 0.04] : [0.2, 0.03, 0.025], 2.4); this.mark(0, e.x, e.y, r * 3, rand(0, 6), c, 0.9, 0.85); return; }
      if (R.gore === 2 && !s.lost && !big && Math.random() < 0.3 && s.m.bi.head !== undefined && s.m.bi.armL !== undefined) { this.tear(s, Math.random() < 0.6 ? 'head' : pick(['armL', 'armR']), dir, 190); this.bleed(e.x, e.y, 38, dir, 16, 190, bile); }
      const front = Math.cos(angd(s.ang, dir)) > 0; Object.assign(s, { dt: 0, face: front ? 1 : -1, vx: Math.cos(dir) * (big ? 30 : 95), vy: Math.sin(dir) * (big ? 30 : 95), k: [rand(-1, 1), rand(-1, 1), rand(-1, 1), rand(-1, 1), rand(-0.5, 0.5)], len: big ? 0.95 : 0.5 }); this.dead.push(s); if (this.dead.length > 60) this.dead[0].dt = 9;
    }
    poseDead(s) {
      const m = s.m, b = m.bi, k = Math.min(1, s.dt / s.len), f = k * k, sag = k < 1 ? 0 : 0.05 * Math.exp(-(s.dt - s.len) * 9) * Math.cos((s.dt - s.len) * 26), q = s.k, ph = s.ph; poseBody(m, s.type, Object.assign(DS, s, { mv: (1 - k) * 0.6, at: 0, hit: 1 - k, burn: 0, cast: 0, charge: 0, rage: 0, air: 0 })); clear();
      if (b.armL !== undefined && b.root !== undefined) { const hip = m.j[b.root][2], up = s.type !== 'crawler' && s.type !== 'broodmother'; if (up) { ry[b.root] = s.face * (1.5 * f - sag); tz[b.root] = -(hip - Math.max(4, m.hi3[0] * 0.42)) * f; rx[b.root] = q[4] * f * 0.4; } else rx[b.root] = 0.25 * f;
        rx[b.armL] = q[0] * 0.9 * f; rx[b.armR] = q[1] * 0.9 * f; ry[b.armL] = (-0.9 + q[2] * 0.9) * f * (s.face > 0 ? 1.6 : 0.6); ry[b.armR] = (-0.4 + q[3] * 0.9) * f * (s.face > 0 ? 1.6 : 0.6); ry[b.foreL] = -0.5 * f + 0.4 * q[3] * f; ry[b.foreR] = -0.5 * f + 0.4 * q[2] * f; if (b.thighL !== undefined) { ry[b.thighL] = -0.5 * Math.max(0, q[2]) * f; ry[b.shinL] = 0.9 * Math.max(0, q[2]) * f; ry[b.thighR] = -0.5 * Math.max(0, q[3]) * f; ry[b.shinR] = 0.9 * Math.max(0, q[3]) * f; rx[b.thighL] = 0.25 * f * Math.abs(q[0]); rx[b.thighR] = -0.25 * f * Math.abs(q[1]); }
        rz[b.head] = q[0] * 0.8 * f; ry[b.head] = -q[1] * 0.4 * f; ry[b.jaw] = 0.45 * f; rz[b.chest] = q[4] * 0.6 * f; } else if (b.x1 !== undefined) { rx[b.root] = 2.7 * f; tz[b.root] = -s.air0 * f; }
      if (s.lost) for (const n of s.lost) if (b[n] !== undefined) sc[b[n]] = 0; chain(m);
    }

    // ---- per tick
    tick(dt) {
      const R = this.R, sim = R.simRef; this.t += dt; if (!sim) return; const t = this.t; this.fireShake = Math.max(0, this.fireShake - dt * 3);
      if (sim.phase !== this.wasPhase) { if (this.wasPhase === 'night' && sim.phase === 'day') this.fade = Math.max(this.fade, 5); this.wasPhase = sim.phase; }
      // particles
      const P = this.P; let n = 0; for (let i = 0; i < P.length; i++) {
        const p = P[i]; p.life -= dt; if (p.life <= 0) continue; const f = Math.exp(-(p.drag || 0) * dt); p.vx *= f; p.vy *= f; if (p.grav) p.vz -= p.grav * dt; else p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.vr) p.rot += p.vr * dt;
        if (p.z < 0) { if (p.land) { const c = p.bile === 'tar' ? [0.006, 0.006, 0.008] : pick(p.bile ? BILE : BLOOD), v = Math.hypot(p.vx, p.vy); this.mark(v > 60 ? 1 : 0, p.x, p.y, p.s0 * (v > 60 ? 1.8 : 3.2), Math.atan2(p.vy, p.vx), c, 0.95, 0.75, v > 60 ? 1.6 + v * 0.007 : 1); continue; } p.z = 0; if (p.bounce) { p.vz *= -0.35; p.vx *= 0.55; p.vy *= 0.55; if (p.vr) p.vr *= 0.5; if (Math.abs(p.vz) < 14) { p.vz = 0; p.vr = 0; } } }
        P[n++] = p;
      } P.length = n;
      // the falling dead, then into the ground for good
      n = 0; for (const s of this.dead) { s.dt += dt; const f = Math.exp(-5 * dt); s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= f; s.vy *= f; if (s.dt < s.len + 0.7) this.dead[n++] = s; else (this.settle || (this.settle = [])).push(s); } this.dead.length = n;
      n = 0; for (const q of this.bits) { q.t += dt; q.vz -= 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.p += q.vp * dt; q.r += q.vr * dt; if (q.z < q.rest) { q.z = q.rest; if (q.vz < -60 && R.gore) this.mark(0, q.x, q.y, 7 * q.sc, rand(0, 6), pick(q.bile ? BILE : BLOOD), 0.85, 0.9); q.vz *= -0.3; q.vx *= 0.6; q.vy *= 0.6; q.vp *= 0.45; q.vr *= 0.45; } else if (Math.random() < dt * 40 && R.gore) this.bleed(q.x, q.y, q.z, 0, 1, 20, q.bile); if (q.t < 1.5) this.bits[n++] = q; else (this.settleB || (this.settleB = [])).push(q); } this.bits.length = n;
      this.zombies(sim, dt); this.players(sim, dt);
      // things that keep giving off smoke, sparks and flame
      const night = R.dark > 0.3;
      if (sim.phase !== 'over' || sim.fireHp > 0) { if (Math.random() < dt * 16) this.part({ k: 0, x: FIRE.x + rand(-9, 9), y: FIRE.y + rand(-6, 6), z: rand(14, 40), vx: rand(-14, 20), vy: rand(-14, 6), vz: rand(34, 100), life: rand(1, 2.8), s0: rand(0.7, 1.7), s1: 0.2, r: 4, g: 1.35, b: 0.25, a: 1, add: 1, drag: 0.25, swirl: 1 }); if (Math.random() < dt * 3) this.smoke(FIRE.x, FIRE.y, 54, 1, 8, 9, 40, 3.2, [0.2, 0.18, 0.17], 0.13, 34); }
      for (const p of R.pools) if (Math.random() < dt * 9) this.part({ k: 0, x: p.x + rand(-p.r, p.r) * 0.7, y: p.y + rand(-p.r, p.r) * 0.6, z: 6, vx: rand(-12, 12), vy: 0, vz: rand(40, 90), life: rand(0.5, 1.2), s0: 1.3, s1: 0.2, r: 4, g: 1.4, b: 0.3, a: 1, add: 1 });
      for (const b of sim.bullets) { if (b.kind === 'flame') { if (Math.random() < 0.55) this.part({ k: 3, x: b.x, y: b.y, z: 24 - 10 * (1 - b.life / b.max), vx: b.vx * 0.25, vy: b.vy * 0.25, vz: rand(0, 26), life: rand(0.16, 0.34), s0: b.r * 0.55, s1: b.r * 1.55, r: 1, g: 1, b: 1, a: 0.85, add: 0.8, drag: 1, rot: rand(0, TAU), vr: rand(-2, 2) }); } else if (b.kind === 'grenade' || b.kind === 'shell') { if (Math.random() < 0.7) this.smoke(b.x, b.y, 26 + this.arcZ(b), 1, 3, 3, 9, 0.7, [0.4, 0.38, 0.36], 0.24, 3); } else if (b.wid === 'cryo' && Math.random() < 0.3) this.part({ k: 2, x: b.x, y: b.y, z: 26, vx: b.vx * 0.05, vy: b.vy * 0.05, vz: 0, life: 0.4, s0: 3, s1: 9, r: 0.5, g: 0.75, b: 0.95, a: 0.25, lit: 0.6, rot: rand(0, 6) }); }
      if (!night && Math.random() < dt * 1.4) this.part({ k: 11, x: rand(-40, W), y: rand(-60, H), z: rand(60, 120), vx: rand(12, 40), vy: rand(4, 18), vz: rand(-17, -9), life: 8, s0: rand(1.5, 2.6), s1: 1.6, r: 0.42, g: 0.24, b: 0.07, a: 0.9, lit: 1, rot: rand(0, 6), vr: rand(-2.4, 2.4), st: 1.7, flut: 1 });
      if (night && Math.random() < dt * 5) this.part({ k: 0, x: rand(0, W), y: rand(0, H), z: rand(8, 60), vx: rand(6, 26), vy: rand(-8, 8), vz: rand(-3, 6), life: rand(3, 6), s0: rand(0.5, 1), s1: 0.4, r: 0.32, g: 0.34, b: 0.4, a: 0.7, add: 1, lit: 1 });
      if (sim.structs) for (const s of sim.structs) if (s.id === 'hellmouth' && s.fire) for (let i = 0; i < 5; i++) { const d = rand(40, GD.STRUCTS.hellmouth.reach), a = (s.ang || 0) + rand(-0.17, 0.17); this.part({ k: 3, x: s.x + Math.cos(a) * d, y: s.y + Math.sin(a) * d, z: 18, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, vz: rand(10, 80), life: rand(0.25, 0.55), s0: 12 + d * 0.03, s1: 34 + d * 0.06, r: 1.2, g: 1.1, b: 1, a: 0.95, add: 0.8, drag: 1.5, rot: rand(0, 6) }); }
    }
    arcZ(b) { return b.kind === 'shell' ? Math.sin(Math.PI * clamp(1 - b.life / b.max, 0, 1)) * 90 : Math.sin(Math.PI * clamp(1 - b.life / (b.max || 1), 0, 1)) * 14; }
    zombies(sim, dt) {
      const seen = new Set(), G = this.G;
      for (const z of sim.zombies) {
        if (z.dead) continue; seen.add(z.id); let s = this.zs.get(z.id); const name = kind(z);
        if (!s) { const m = G.models[name] || G.models.walker; if (!m) continue; const h = hash(z.id * 1.37); s = { id: z.id, type: z.type, name: G.models[name] ? name : 'walker', m, x: z.x, y: z.y, px: z.x, py: z.y, ph: h * TAU, seed: h, t: this.t, mv: 0, v: 0, at: 0, hit: 0, burn: 0, chill: 0, air: 0, air0: 0, cast: 0, ang: z.ang || 0, h: m.hi3[2], sc: (SCALE[z.type] || 1) * (z.r > 20 ? 1 : 0.95 + 0.12 * hash(z.id * 3.1)), tint: z.type === 'crawler' || z.type === 'runner' || name.startsWith('walker') ? TINTS[(z.id * 7) % TINTS.length] : WHITE, rise: z.raised ? 1 : 0 }; this.zs.set(z.id, s); }
        const dx = z.x - s.px, dy = z.y - s.py, d = Math.hypot(dx, dy); s.px = z.x; s.py = z.y; const v = dt > 0 && d < 60 ? d / dt : 0; s.v += (v - s.v) * Math.min(1, dt * 9); s.mv += (clamp(s.v / 24, 0, 1) - s.mv) * Math.min(1, dt * 7); const g = GAIT[z.type]; s.ph += (d < 60 ? d : 0) / (g ? g.st : z.type === 'crawler' ? 22 : 46) * TAU * 0.5 * (g ? 1 : 1) + dt * 0.4; if (s.ph > 1e4) s.ph -= 1e4 - (1e4 % TAU);
        s.x = z.x; s.y = z.y; s.ang += angd(s.ang, z.ang || 0) * Math.min(1, dt * 12); s.t = this.t; s.hp = z.maxhp ? z.hp / z.maxhp * 100 : 100; s.hit = Math.max(0, s.hit - dt * 6); if (z.hitT > 0 && s.hit < 0.4) s.hit = 0.6; s.flash = z.hitT > 0 ? 1 : Math.max(0, (s.flash || 0) - dt * 12); s.at = Math.max(0, s.at - dt * 2.4); if (z.lunge > 0.5 && s.at < 0.2) s.at = 1; s.burn += ((z.burn > 0 ? 1 : 0) - s.burn) * Math.min(1, dt * 5); s.char = Math.min(0.85, (s.char || 0) + (z.burn > 0 ? dt * 0.35 : 0)); s.chill += ((z.chill > 0 ? 1 : 0) - s.chill) * Math.min(1, dt * 4); s.air = z.air || 0; s.air0 = z.type === 'gorefly' ? 26 : 0; s.cast = Math.max(0, s.cast - dt); s.charge = z.charge; s.rage = z.rage > 0; s.lit = z.vis === undefined ? 1 : z.vis; s.rise = Math.max(0, s.rise - dt * 1.2); s.champ = z.champ; s.burrowed = z.burrowed; s.r = z.r;
        if (z.burn > 0 && Math.random() < dt * 9) this.part({ k: 3, x: z.x + rand(-z.r, z.r) * 0.6, y: z.y + rand(-4, 4), z: rand(10, s.h * 0.7), vx: rand(-8, 8), vy: 0, vz: rand(30, 80), life: rand(0.25, 0.5), s0: z.r * 0.4, s1: z.r * 0.75, r: 1, g: 1, b: 1, a: 0.8, add: 0.8, rot: rand(0, 6), vr: rand(-2, 2) });
        if (this.R.gore && s.hp < 45 && Math.random() < dt * 3) this.mark(0, z.x + rand(-4, 4), z.y + rand(-4, 4), rand(2.5, 6), rand(0, 6), pick(FLESH[z.type] ? BILE : BLOOD), 0.8, 0.9);
        if (z.type === 'tarborn' && Math.random() < dt * 8) this.mark(3, z.x + rand(-8, 8), z.y + rand(-8, 8), rand(4, 11), rand(0, 6), [0.006, 0.006, 0.008], 0.9, 0.96);
        if (z.type === 'smoker' && Math.random() < dt * 10) this.smoke(z.x - Math.cos(z.ang) * 8, z.y - Math.sin(z.ang) * 8, 58, 1, 10, 5, 26, 1.8, [0.07, 0.065, 0.065], 0.5, 34);
        if (z.type === 'disruptor' && Math.random() < dt * 7) this.sparks(z.x - Math.cos(z.ang) * 8, z.y - Math.sin(z.ang) * 8, 62, 2, 110, [0.8, 2.4, 4.4]);
        if (z.type === 'gorewyrm' && Math.random() < dt * 9 && this.R.gore) this.mark(0, z.x, z.y, rand(8, 18), rand(0, 6), BLOOD[1], 0.8, 0.9);
        if ((z.type === 'juggernaut' || z.type === 'boss' || z.type === 'colossus') && s.mv > 0.4) { const k = Math.floor(s.ph / Math.PI); if (k !== s.foot) { s.foot = k; this.smoke(z.x + rand(-9, 9), z.y + 6, 2, 3, 46, 7, 22, 0.7, [0.32, 0.27, 0.2], 0.3); this.mark(2, z.x + rand(-9, 9), z.y + rand(-4, 8), 12, 0, [0.03, 0.024, 0.017], 0.4, 0.15); if (z.type === 'boss') this.smoke(z.x, z.y + 6, 2, 4, 60, 9, 30, 0.9, [0.3, 0.25, 0.2], 0.3); if (z.type !== 'juggernaut') this.R.shake = Math.max(this.R.shake, 2.5); } }
        if (z.type === 'boss') this.fury(z, s, sim, dt);
      }
      for (const [id, s] of this.zs) if (!seen.has(id)) { s.miss = (s.miss || 0) + dt; if (s.miss > 0.12) this.zs.delete(id); } else s.miss = 0;
    }
    // the Abomination: a furnace on legs. It smoulders, drips and burns hotter as it is cut down, and rears up before it slams (the sim lets
    // it slam 4.5 s after the last one, as soon as somebody is within 170)
    fury(z, s, sim, dt) {
      const t = this.t, hurt = 1 - clamp((z.hp || 0) / (z.maxhp || 1), 0, 1), c = Math.cos(s.ang), n = Math.sin(s.ang), k = s.sc, x = z.x - c * 6 * k, y = z.y - n * 6 * k, wh = 92 * k; let near = 1e9; for (const p of sim.players) if (!p.dead && !p.down) near = Math.min(near, Math.hypot(p.x - z.x, p.y - z.y));
      if (s.slam === undefined) s.slam = t - 0.5; s.wind = clamp((s.wind || 0) + (near < 235 && t - s.slam > 3.55 ? dt / 0.75 : -dt * 3), 0, 1); s.hurt = hurt; const w = s.wind;
      if (Math.random() < dt * (7 + 16 * hurt + 40 * w)) this.part({ k: 1, x: x + rand(-9, 9), y: y + rand(-7, 7), z: wh + rand(0, 8), vx: rand(-26, 26), vy: rand(-26, 26), vz: rand(30, 95), life: rand(0.5, 1.3), s0: rand(0.7, 1.4), s1: 0.2, r: 5, g: 1.7, b: 0.35, a: 1, add: 1, grav: -14, drag: 0.8, str: 1 });
      if (Math.random() < dt * (3.5 + 4 * hurt)) this.smoke(x, y, wh + 6, 1, 9, 6, 26, 1.7, [0.09, 0.07, 0.065], 0.42, 34);
      if (this.R.gore) { if (s.mv > 0.2 && Math.random() < dt * 5) this.mark(0, z.x + rand(-26, 26), z.y + rand(-14, 14), rand(4, 12), rand(0, 6), pick(BLOOD), 0.85, 0.9); if (Math.random() < dt * (2 + 9 * hurt)) this.bleed(z.x + rand(-24, 24), z.y + rand(-10, 10), rand(30, 70), rand(0, 6), 1, 24); }
    }
    players(sim, dt) {
      const G = this.G; let i = 0; const seen = new Set();
      for (const p of sim.players) {
        if (p.away) continue; seen.add(p.id); let s = this.ps.get(p.id); if (!s) { s = { px: p.x, py: p.y, ph: 0, mv: 0, v: 0, legs: 0, kick: 0, t: 0, hurt: 0, idx: i, col: lin(p.color || '#ffffff') }; this.ps.set(p.id, s); } s.idx = i++; if (s.hex !== p.color) { s.hex = p.color; s.col = lin(p.color || '#ffffff').map((v) => v * 0.8 + 0.03); }
        const dx = p.x - s.px, dy = p.y - s.py, d = Math.hypot(dx, dy); s.px = p.x; s.py = p.y; const v = d < 80 && dt > 0 ? d / dt : 0; s.v += (v - s.v) * Math.min(1, dt * 12); s.mv += (clamp(s.v / 90, 0, 1) - s.mv) * Math.min(1, dt * 10); s.ph += (d < 80 ? d : 0) / 58 * TAU * 0.5; if (d > 0.2) s.md = Math.atan2(dy, dx); let lg = s.mv > 0.1 && s.md !== undefined ? angd(p.aim, s.md) : 0; s.back = Math.abs(lg) > 1.75; if (s.back) lg = angd(Math.PI, lg); s.legs += (clamp(lg, -1.2, 1.2) - s.legs) * Math.min(1, dt * 10); s.kick = Math.max(0, s.kick - dt * 9); if (p.flash > 0) s.kick = 1; s.hurt = Math.max(0, s.hurt - dt * 3); s.t = this.t; s.x = p.x; s.y = p.y;
        if (p.down && Math.random() < dt * 1.5 && this.R.gore) this.mark(0, p.x + rand(-8, 8), p.y + rand(-6, 6), rand(4, 9), rand(0, 6), BLOOD[1], 0.7, 0.9);
      }
      for (const id of [...this.ps.keys()]) if (!seen.has(id)) this.ps.delete(id);
    }
    nearS(x, y) { let b = null, d = 900; for (const s of this.ss.values()) { const q = (s.x - x) ** 2 + (s.y - y) ** 2; if (q < d) { d = q; b = s; } } return b; }

    // ---- building one frame
    lamp(x, y, z, r, c, k, o) { if (this.nl >= 219) return; const L = this.light, i = this.nl++ * 16; o = o || 0; L[i] = x; L[i + 1] = y; L[i + 2] = z; L[i + 3] = r; L[i + 4] = c[0] * k; L[i + 5] = c[1] * k; L[i + 6] = c[2] * k; L[i + 7] = o.sh === undefined ? -1 : o.sh; const d = o.dir; L[i + 8] = d ? d[0] : 0; L[i + 9] = d ? d[1] : 0; L[i + 10] = d ? d[2] : 0; L[i + 11] = d ? o.out : -2; L[i + 12] = d ? o.inn : 0; L[i + 13] = o.fog === undefined ? 0.5 : o.fog; L[i + 14] = o.core || r * 0.3; L[i + 15] = o.wrap === undefined ? 0.25 : o.wrap; }
    quad(k, x, y, z, s, rot, st, seed, r, g, b, a, age, lit, add) { if (this.nf >= 5199) return; const f = this.fx, i = this.nf++ * 16; f[i] = x; f[i + 1] = y; f[i + 2] = z; f[i + 3] = s; f[i + 4] = rot; f[i + 5] = st; f[i + 6] = k; f[i + 7] = seed; f[i + 8] = r; f[i + 9] = g; f[i + 10] = b; f[i + 11] = a; f[i + 12] = age; f[i + 13] = lit; f[i + 14] = add; f[i + 15] = 0; }
    seg(ax, ay, bx, by, z, w, r, g, b, a) { const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) / 2 || 1; this.quad(8, (ax + bx) / 2, (ay + by) / 2, z, w, Math.atan2(dy, dx), l / w, 0, r, g, b, a, 0, 0, 1); }
    flame(x, y, z, s, tall, seed, k, sp) { if (this.nfl >= 259) return; this.fl.set([x, y, z, s, tall, seed, k, sp || 1], this.nfl++ * 8); }
    blob(x, y, s, a, st) { if (this.nb >= 419) return; this.bl.set([x, y, s, 0, 4, 0, a, st || 1, 0, 0, 0, 0], this.nb++ * 12); }
    dyn(type, x, y, s, rot, c, a, gl, st, seed) { if (this.nd >= 419) return; this.dy.set([x, y, s, rot, type, seed || 0, a, st || 1, c[0], c[1], c[2], gl], this.nd++ * 12); }
    model(name, row, t, flash, burn, frost, glow, cast) { this.G.add('main', name, row, t[0], t[1], t[2], flash || 0, burn || 0, frost || 0, glow === undefined ? 1 : glow); if (cast !== false) this.G.add('cast', name, row, 1, 1, 1, 0, 0, 0, 1); }
    simple(name, x, y, z, ang, s, t, flash, burn, frost, glow, cast, pitch, roll) { const m = this.G.models[name]; if (!m) return false; place(x, y, z, ang, s || 1, pitch, roll); this.model(name, this.G.pose(B), t || WHITE, flash, burn, frost, glow, cast); return true; }

    draw(sim, shx, shy) {
      const G = this.G, R = this.R, F = this.F, t = this.t, dark = R.dark, n = clamp((dark - 0.06) / 0.7, 0, 1), fc = sim.phase === 'night' ? sim.forecast : null, blood = !!(fc && fc.blood), pitch = !!(fc && fc.dark);
      Q.lvl = R.ar && !R.sharp ? R.ar.lvl : 0; { const k = [1, 1, 1, 1, 0.78, 0.6][Q.lvl] || 1; G.size(Math.round(R.canvas.width * k), Math.round(R.canvas.height * k)); } Q.hi = Q.lvl < 2; G.soft = Q.lvl < 1; if (!this.ground) this.paintGround();
      const V0 = R.camX - R.ox / R.scale, V1 = R.camY - R.oy / R.scale, vw = R.canvas.width / R.scale, vh = R.canvas.height / R.scale, view = [V0 - shx / R.scale, V1 - shy / R.scale, vw, vh], see = (x, y, m) => x > view[0] - m && x < view[0] + vw + m && y > view[1] - m && y < view[1] + vh + m + 40;
      if (this.coat === undefined && (this.fade > 0 || this.fadeAcc > 7)) { if (this.fade > 0) { this.fade -= 0.14; this.coatK = 0.095; } else this.coatK = 0.02; this.fadeAcc = 0; this.coat = 0; } if (this.coat !== undefined) { G.paintGround(this.paths, [FIRE.x, FIRE.y], this.coatK, [this.coat / 8, 1 / 8]); if (++this.coat >= 8) this.coat = undefined; } this.fadeAcc += 1 / 60;      // a strip a frame: the whole map at once is a hitch
      // whoever has finished falling becomes part of the ground
      if ((this.settle && this.settle.length) || (this.settleB && this.settleB.length)) { G.begin(); for (const s of this.settle || []) { this.poseDead(s); place(s.x, s.y, 0, s.ang, s.sc); G.add('env', s.name, G.pose(finish(s.m), s.m.j.length), s.tint[0], s.tint[1], s.tint[2], 0, s.char || 0, 0, 0); } for (const q of this.settleB || []) { this.poseBit(q); G.add('env', q.name, G.pose(finish(q.m), q.m.j.length), q.tint[0], q.tint[1], q.tint[2], 0, q.burn, 0, 0); } G.bake('env'); this.settle = null; this.settleB = null; }
      this.flushMarks();
      G.begin(); this.nl = this.nf = this.nfl = this.nb = this.nd = 0; this.spots = 0;
      // ---- weather of the light
      const day = clamp(1 - n * 2, 0, 1), nt = clamp(n * 2 - 1, 0, 1); F.sunDir = nt > 0 ? MOON : SUN; const mc = blood ? [1.5, 0.16, 0.1] : [0.34, 0.52, 0.95]; F.sunCol = nt > 0 ? mc.map((v) => v * nt * (pitch ? 0 : 0.42)) : [4.3 * day, 2.75 * day, 1.5 * day]; F.sunShadow = (nt > 0 ? !pitch : day > 0) && (nt === 0 || Q.hi); const nk = n; const sk = pitch ? [0.022, 0.026, 0.036] : blood ? [0.16, 0.05, 0.055] : [0.062, 0.088, 0.155]; F.sky = [lerp(0.42, sk[0], nk), lerp(0.52, sk[1], nk), lerp(0.70, sk[2], nk)]; F.gnd = [lerp(0.16, sk[0] * 0.4, nk), lerp(0.14, sk[1] * 0.4, nk), lerp(0.12, sk[2] * 0.4, nk)];
      F.exposure = lerp(0.98, 1.06, nk); F.bloom = lerp(0.2, 0.42, nk); F.bloomTh = 1.15; F.sat = lerp(1.0, 1.06, nk); F.vig = lerp(0.42, 0.72, nk); F.tint = blood ? [1.08, 0.94, 0.93] : [lerp(1.02, 0.99, nk), 1, lerp(0.96, 1.03, nk)]; F.red = 0; const fgc = pitch ? 0.5 : 1; F.fog = [lerp(0.30, blood ? 0.055 : 0.028, nk) * fgc, lerp(0.29, blood ? 0.018 : 0.042, nk) * fgc, lerp(0.27, blood ? 0.022 : 0.078, nk) * fgc, lerp(0.10, 0.42, nk)]; F.fogLight = lerp(0.05, 0.3, nk);
      // ---- the campfire
      const fk = sim.fireMax ? clamp(sim.fireHp / sim.fireMax, 0, 1) : 1, out = sim.phase === 'over' && fk <= 0, fs = out ? 0 : 0.5 + 0.5 * fk, fl = 1 + 0.07 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 7.1 + 1) + 0.04 * Math.sin(t * 23) - this.fireShake * 0.35; const fx = FIRE.x + 1.6 * Math.sin(t * 9.1), fy = FIRE.y + 1.3 * Math.cos(t * 7.7), dayK = lerp(0.24, 1, nk);
      if (fs > 0) { this.lamp(fx, fy, 38 + 2 * Math.sin(t * 6), 660, [1, 0.43, 0.125], 9.5 * fs * fl * dayK, { sh: 0, core: 92, fog: 0.085 }); G.fireShadow([fx, fy, 38], 700); this.flame(FIRE.x - 2, FIRE.y - 3, 3, 30 * fs, 3.0 * (0.94 + 0.08 * fl), 0.13, 1.15, 1.25); this.flame(FIRE.x + 6, FIRE.y + 3, 3, 19 * fs, 2.5, 0.51, 1.05, 1.5); this.flame(FIRE.x - 8, FIRE.y + 4, 3, 16 * fs, 2.2, 0.77, 1, 1.4); this.quad(0, FIRE.x, FIRE.y, 24, 86 * fs, 0, 1, 0, 1, 0.3, 0.05, 0.15 * fl * dayK, 0, 0, 1); }
      F.fireOn = fs > 0; F.haze = fs > 0 ? [FIRE.x, FIRE.y - 74, 34, 60] : [0, 0, -1, -1]; this.simple('campfire', FIRE.x, FIRE.y, 0, 0.3, 1, WHITE, 0, 0, 0, fs * (0.75 + 0.25 * fl)); this.blob(FIRE.x, FIRE.y, 40, 0.5);
      this.structs(sim, t, see, nk, dayK); this.drawPlayers(sim, t, see, nk, dayK); this.drawZombies(sim, t, see, nk, pitch, blood); this.effects(sim, t, see, nk);
      // ---- hand over
      F.t = t % 3600; F.cam = [2 / vw, -2 / vh, -1 - 2 * view[0] / vw, 1 + 2 * view[1] / vh]; F.view = view; F.lights = this.light; F.nLights = this.nl; F.nSpots = this.spots; F.dyn = this.dy; F.nDyn = this.nd; F.blobs = this.bl; F.nBlob = this.nb; F.fx = this.fx; F.nFx = this.nf; F.flames = this.fl; F.nFlame = this.nfl;
      // the few strongest lights also light smoke and blood in the air
      const best = []; for (let i = 0; i < this.nl; i++) { const o = i * 16, L = this.light; best.push([(L[o + 4] + L[o + 5]) * L[o + 3] * (L[o + 11] > -1.5 ? 0.25 : 1), o]); } best.sort((a, b) => b[0] - a[0]); const np = Math.min(12, best.length); for (let i = 0; i < np; i++) { const o = best[i][1], L = this.light, q = L[o + 11] > -1.5 ? 0.3 : 0.62; this.pl.set([L[o], L[o + 1], L[o + 2], L[o + 3], L[o + 4] * q, L[o + 5] * q, L[o + 6] * q, L[o + 14]], i * 8); } F.pl = this.pl; F.nPl = np; F.fxAmb = [F.sky[0] + F.sunCol[0] * 0.3, F.sky[1] + F.sunCol[1] * 0.3, F.sky[2] + F.sunCol[2] * 0.3];
      if (R.time - (R.fireHitAt === undefined ? -9 : R.fireHitAt) < 1.2) F.red = 0.5 * (1 - (R.time - R.fireHitAt) / 1.2);
      if (!this.warmed) { this.warmed = true; G.warm(F); return this.draw(sim, shx, shy); }
      G.frame(F);
    }
    poseBit(q) { const m = q.m; clear(); for (let i = 0; i < m.j.length; i++) if (!q.keep.has(i)) sc[i] = 0; chain(m); const o = q.b * 12, j = q.j; /* collapse everything that is not part of the piece onto its joint */ for (let i = 0; i < m.j.length; i++) { const k = i * 12; if (q.keep.has(i)) { M.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], k); } else M.set([0, 0, 0, j[0], 0, 0, 0, j[1], 0, 0, 0, j[2]], k); } place(q.x, q.y, q.z, q.ang, q.sc, q.p, q.r); const t = [B[0] * -j[0] + B[1] * -j[1] + B[2] * -j[2], B[4] * -j[0] + B[5] * -j[1] + B[6] * -j[2], B[8] * -j[0] + B[9] * -j[1] + B[10] * -j[2]]; B[3] += t[0]; B[7] += t[1]; B[11] += t[2]; }
    drawZombies(sim, t, see, nk, pitch, blood) {
      const G = this.G;
      for (const s of this.zs.values()) {
        const m = s.m; if (!see(s.x, s.y, 150)) continue; if (s.burrowed) { this.simple('rock2', s.x, s.y, -4, s.ang, 0.5, [0.5, 0.42, 0.3]); continue; }
        poseBody(m, s.type, s); const z = (s.air || 0) * (s.type === 'gorefly' ? 58 : 46) - s.rise * s.h * 0.95; place(s.x, s.y, z, s.ang, s.sc); const row = G.pose(finish(m), m.j.length), glow = pitch ? s.lit : 1; let tn = s.tint; const ch = s.champ; if (ch) tn = ch === 'armored' ? [0.9, 0.95, 1.1] : ch === 'swift' ? [1.2, 1.1, 0.5] : [0.6, 1.2, 0.6];
        this.model(s.name, row, tn, s.flash * 0.2, s.burn > 0.05 ? Math.max(s.char || 0, 0.12) : (s.char || 0) * 0.8, s.chill, glow * (s.rage ? 1.7 : 1) * (0.9 + 0.1 * Math.sin(t * 7 + s.seed * 40)) * (s.type === 'boss' ? 0.8 + 0.9 * (s.hurt || 0) + 1.6 * (s.wind || 0) + 0.5 * Math.pow(Math.max(0, Math.sin((t + s.seed * 9) * (s.hp < 40 ? 7 : 4.2))), 6) : 1)); const r = s.r || 13; this.blob(s.x, s.y + 1, r * 1.75, z > 6 ? 0.35 : 0.72);
        if (s.type === 'boss') {
          const w = s.wind || 0, hu = s.hurt || 0, c = Math.cos(s.ang) * s.sc, n = Math.sin(s.ang) * s.sc, bx = s.x - c * 6, by = s.y - n * 6, zz = 100 * s.sc; this.lamp(bx, by, zz + 12, 200 + 120 * w, [1, 0.36, 0.09], glow * (1.35 + 1.5 * hu + 5 * w) * (0.88 + 0.12 * Math.sin(t * 11)), { core: 46, fog: 0.22 }); this.quad(0, bx, by, zz, 30 + 26 * w, 0, 1, 0, 2.2, 0.6, 0.12, glow * (0.2 + 0.15 * hu + 0.4 * w), 0, 0, 1);
          if (hu > 0.35 || w > 0.1) { const f = Math.max(w, (hu - 0.35) * 1.3); for (let i = 0; i < 3; i++) this.flame(bx + Math.cos(i * 2.1 + s.ang) * 9, by + Math.sin(i * 2.1 + s.ang) * 6, zz - 12, 7 + 9 * f, 2.3, hash(i + s.seed), 0.55 + 0.6 * f, 1.6); }
          if (w > 0) { const g = smooth(0, 1, w); this.quad(12, s.x, s.y, 0.2, 170, 0, 1, 0, 0.9, 0.1, 0.03, 0.05 + 0.09 * g, 0, 0, 1); this.quad(5, s.x, s.y, 0.2, 170 * (1.35 - 0.35 * g), 0, 1, 0.02, 2.2, 0.36, 0.09, 0.7 * g, t, 0, 1); }      // where the blow will land
        }
        const L = GLOWS[s.type]; if (L) this.lamp(s.x + Math.cos(s.ang) * L[4], s.y + Math.sin(s.ang) * L[4], L[5] || 30, L[3], [L[0], L[1], L[2]], glow * (0.85 + 0.15 * Math.sin(t * 9 + s.seed * 9)) * (s.cast > 0 ? 2.4 : 1), { fog: 0.12 });
        if (s.burn > 0.1) { this.flame(s.x, s.y + 2, 4, r * 1.15, 2.6, s.seed, 0.9 * s.burn, 1.7); if (this.nl < 120) this.lamp(s.x, s.y, 34, 120, [1, 0.42, 0.11], 3.4 * s.burn * (0.8 + 0.2 * Math.sin(t * 17 + s.seed * 30)), { core: 40, fog: 0.25 }); }
        if (ch) this.quad(5, s.x, s.y, 1, r * 1.75, 0, 1, 0.14, ch === 'armored' ? 0.4 : ch === 'swift' ? 1.2 : 0.25, ch === 'armored' ? 0.7 : 1, ch === 'armored' ? 1.4 : 0.3, 0.55, 0, 0, 1);
        if (s.rage) this.lamp(s.x, s.y, 40, 60, [1, 0.12, 0.08], 1.3, { fog: 0.1 });
      }
      for (const s of this.dead) { if (!see(s.x, s.y, 120)) continue; this.poseDead(s); place(s.x, s.y, 0, s.ang, s.sc); this.model(s.name, G.pose(finish(s.m), s.m.j.length), s.tint, 0, s.char || 0, 0, Math.max(0, 1 - s.dt * 2.2)); this.blob(s.x, s.y + 1, (s.r || 13) * 1.8, 0.6); }
      for (const q of this.bits) { this.poseBit(q); this.model(q.name, G.pose(finish(q.m), q.m.j.length), q.tint, 0, q.burn, 0, 0); }
    }
    drawPlayers(sim, t, see, nk, dayK) {
      const G = this.G; let sp = 0;
      for (const p of sim.players) {
        if (p.away) continue; const s = this.ps.get(p.id); if (!s) continue; const name = 'surv' + (s.idx % 4), m = G.models[name]; if (!m) continue; const gun = p.cur, D = GUN[gun] || GUN.rifle, c = Math.cos(p.aim), q = Math.sin(p.aim);
        const lowr = D[2] === 2 ? 25 : 29.5; s.gp = [D[0] < 4 ? 14 : D[2] ? 5.5 : 7, -4.4, lowr + 0.3 * Math.sin(t * 1.9)]; s.gp[0] -= s.kick * (D[2] ? 2 : 1.6); s.down = p.down; s.gun = gun; s.rel = p.reloadT > 0 ? 1 - p.reloadT / (GD.WEAPONS[gun].reload || 1) : 0; s.build = !!p.build && !p.down; if (s.rel === 0) s.rel = 0; const sh = see(p.x, p.y, 120);
        if (sh) { poseSurvivor(m, s); place(p.x, p.y, 0, p.aim, 1); const row = G.pose(finish(m), m.j.length); this.model(name, row, s.col, s.hurt * 0.8, 0, 0, p.down ? 0.15 : 1);
          if (!p.down && !s.build) { const g = s.gp, spin = gun === 'minigun' ? t * (p.flash > 0 || s.kick > 0.2 ? 30 : 0) : 0; place(p.x + c * g[0] + q * g[1], p.y + q * g[0] - c * g[1], g[2], p.aim, 1, s.rel > 0 ? -0.35 : 0.0 - s.kick * 0.05, 0); this.model('g_' + gun, G.pose(B), WHITE, 0, 0, 0, 1); }
          this.blob(p.x, p.y + 1, 25, 0.72); this.quad(5, p.x, p.y, 0.5, 21, 0, 1, 0.13, s.col[0] * 1.5, s.col[1] * 1.5, s.col[2] * 1.5, 0.62, 0, 0, 1); if (p.carry) this.build1(Object.assign(CARRY, p.carry, { x: p.x + c * 26, y: p.y + q * 26, uid: 0 }), t, 0.8, 16); }
        if (p.down) { this.lamp(p.x, p.y, 30, 80, [1, 0.3, 0.2], 1.1 * dayK); continue; }
        // the torch under the barrel, and enough spill to see your own hands
        const di = [c * 0.995, q * 0.995, -0.085], lx = p.x + c * 24 + q * -3, ly = p.y + q * 24 - c * -3; let idx = -1; if (sp < 8 && nk > 0.12) { idx = 4 + sp; G.spotShadow(sp, [lx, ly, 32], di, 0.82, 760); sp++; } const fl = 1 - s.hurt * 0.4 * Math.abs(Math.sin(t * 40)); if (nk > 0.05) this.lamp(lx, ly, 32, 740, [1, 0.88, 0.68], 4.6 * nk * fl, { sh: idx, dir: di, out: 0.835, inn: 0.965, core: 330, fog: 0.13, wrap: 0.12 }); this.lamp(p.x + c * 6, p.y + q * 6, 44, 135, [1, 0.8, 0.56], 1.15 * nk, { fog: 0.06, core: 60 });
        if (p.flash > 0) { const mx = p.x + c * (s.gp[0] + D[1]) + q * -4, my = p.y + q * (s.gp[0] + D[1]) - c * -4; this.lamp(mx, my, 32, 260, gun === 'arc' || gun === 'cryo' || gun === 'rail' ? [0.45, 0.8, 1] : [1, 0.66, 0.3], rand(3.6, 5.6) * lerp(0.35, 1, nk), { core: 85, fog: 0.22 }); if (gun === 'flamer') this.flame(mx, my + 4, 26, 6, 1.6, 0.4, 1, 3); }
      } this.spots = sp;
    }
    // ---- what the players built. ghost: 0 solid, else how see-through (a preview, or something being carried)
    build1(s, t, ghost, lift) {
      const id = s.id, def = GD.STRUCTS[id]; if (!def) return; const st = this.ss.get(s.uid) || NOSTATE, x = s.x + (st.shake > 0 ? Math.sin(t * 70) * 1.6 * st.shake : 0), y = s.y, hp = s.maxhp ? clamp(s.hp / s.maxhp, 0, 1) : 1, dk = ghost ? 1 : 0.62 + 0.38 * hp, tn = ghost ? [0.45, 0.85, 1] : [dk, dk, dk], fl = ghost ? 0 : s.hitT > 0 ? 0.55 : 0, g = ghost ? -(0.35 + 0.5 * ghost) : (1 - hp) * 0.25, z = (lift || 0) + (st.drop > 0 ? st.drop * st.drop * 70 : 0), on = s.emp ? 0 : 1, sd = (s.uid || 0) * 2.399, tilt = hp < 0.5 && !ghost ? (0.5 - hp) * 0.16 : 0;
      const P = (n, dz, ang, sc2, glow, px, py) => this.simple(n, x + (px || 0), y + (py || 0), z + (dz || 0), ang === undefined ? 0 : ang, sc2 || 1, tn, fl, g, 0, glow === undefined ? on : glow, !ghost, tilt * Math.cos(sd), tilt * Math.sin(sd)), a = s.ang || 0, kick = s.flash > 0 ? -3 : 0, kx = Math.cos(a) * kick, ky = Math.sin(a) * kick, q = Math.floor(hash(s.uid || 3) * 4) * Math.PI / 2;
      switch (id) {
        case 'wood': case 'steel': case 'bunker': case 'sandbag': P(id, 0, q); break;
        case 'gate': P(id, 0, st.vert ? Math.PI / 2 : 0); break;
        case 'fence': P(id, 0, 0, 1, on * (0.75 + 0.25 * Math.sin(t * 23 + sd) * Math.sin(t * 7 + sd))); break;
        case 'wire': P(id, 0, st.vert ? Math.PI / 2 : 0); break;
        case 'mud': case 'trail': case 'beartrap': case 'mine': P(id, 0, id === 'mine' ? sd : q, 1, id === 'mine' ? (Math.sin(t * 6 + sd) > 0.4 ? 1.4 : 0.1) : 1); break;
        case 'spikes': { const m = this.G.models.spikes; if (!m) break; clear(); tz[1] = -3 + 6 * (st.act || 0); chain(m); place(x, y, z, 0, 1); this.model('spikes', this.G.pose(finish(m), 2), tn, fl, g, 0, 1, !ghost); break; }
        case 'camp': P('campfire', 0, sd, 0.62); break;
        case 'husk': { const m = this.G.models.wyrmseg; if (!m) break; clear(); rx[m.bi.x1] = 0.9; rx[m.bi.x2] = -0.7; chain(m); place(x, y, -3, sd, 1.05, 0.25, 0.8); this.model('wyrmseg', this.G.pose(finish(m), m.j.length), [dk * 0.8, dk * 0.75, dk * 0.7], fl, 0.12, 0, 0); break; }
        case 'turret': P('tbase'); P('h_turret', 21, a, 1.05, on, kx, ky); break;
        case 'cannon': P('tbase'); P('h_cannon', 20, a, 1, on, kx * 1.6, ky * 1.6); break;
        case 'napalm': P('tbase'); P('h_napalm', 20, a, 1, on, kx, ky); break;
        case 'leviathan': { const r = s.flash > 0 ? -9 * s.flash / 0.25 : 0; P('b_heavy'); P('h_leviathan', 19, a, 1, on, Math.cos(a) * r, Math.sin(a) * r); break; }
        case 'hellmouth': P('b_heavy'); P('h_hellmouth', 17, a, 1, s.fire ? 1.8 : 0.25 + 0.9 * (s.chargeK || 0)); break;
        case 'phoenix': P(id, 0, 0.6, 1, 0.5 + 0.6 * (s.chargeK || 0)); break;
        case 'gravity': P(id); for (let i = 0; i < 2; i++) this.simple('gravring', x, y, z + 30 + Math.sin(t * 1.7), t * (i ? -1.6 : 1.3), i ? 0.72 : 1.05, tn, fl, g, 0, on, !ghost, 0.9 * Math.sin(t * 1.1 + i * 2), 0.9 * Math.cos(t * 0.9 + i)); break;
        case 'lamp': case 'lure': case 'medic': case 'tesla': case 'sunlance': case 'torch': case 'ward': P(id, 0, id === 'ward' || id === 'medic' ? 1.1 : id === 'lure' ? q : 0.4, 1, id === 'lure' ? (Math.sin(t * 8) > 0 ? 1.3 : 0.2) : on); break;
        default: if (def.gun) { const gun = s.gun || def.gun, spin = 0; P('tbase'); P('g_' + gun, 26, a, gun === 'pistol' ? 2.3 : gun === 'smg' ? 1.8 : gun === 'sniper' || gun === 'rail' ? 1.35 : 1.6, on, kx - Math.cos(a) * 7, ky - Math.sin(a) * 7); } else P(id);
      }
    }
    structs(sim, t, see, nk, dayK) {
      const seen = new Set(), first = !this.hadStructs; this.hadStructs = true; const dt = Math.min(0.05, t - (this.lastS || t)); this.lastS = t;
      for (const s of sim.structs) {
        if (s.dead) continue; seen.add(s.uid); let st = this.ss.get(s.uid); if (!st || st.cx !== s.cx || st.cy !== s.cy) { st = { id: s.id, x: s.x, y: s.y, cx: s.cx, cy: s.cy, shake: 0, act: 0, drop: first ? 0 : 1 }; this.ss.set(s.uid, st); }
        st.shake = Math.max(0, st.shake - dt * 5); st.act = Math.max(0, st.act - dt * 2.6); st.drop = Math.max(0, st.drop - dt * 6);
        if (s.id === 'gate' || s.id === 'wire') { const so = (x, y) => { const q = sim.structAt(x, y); return !!q && (GD.STRUCTS[q.id].block || q.id === s.id); }; st.vert = (so(s.cx, s.cy - 1) || so(s.cx, s.cy + 1)) && !(so(s.cx - 1, s.cy) || so(s.cx + 1, s.cy)); }
        const lx = see(s.x, s.y, 330); if (!lx) continue; if (see(s.x, s.y, 60)) { this.build1(s, t, 0, 0); if (GD.STRUCTS[s.id].block) this.blob(s.x, s.y + 1, 31, 0.62); }
        const x = s.x, y = s.y, d = GD.STRUCTS[s.id], sd = s.uid || 0; if (s.emp) { if (Math.random() < 0.4) this.sparks(x + rand(-14, 14), y + rand(-14, 14), 26, 1, 90, [0.8, 2.6, 4.4]); continue; }
        switch (s.id) {
          case 'lamp': this.lamp(x, y, 62, d.light * 1.9, [1, 0.9, 0.7], 5.4 * nk, { core: d.light * 0.5, fog: 0.13 }); this.quad(0, x, y, 45, 26, 0, 1, 0, 1.6, 1.35, 0.9, 0.5 * nk, 0, 0, 1); break;
          case 'torch': this.flame(x, y, 38, 6.4, 2.7, hash(sd), 1.05, 1.7); this.lamp(x, y, 50, d.glow * 2.1, [1, 0.47, 0.15], 4.4 * dayK * (0.92 + 0.08 * Math.sin(t * 13 + sd) + 0.05 * Math.sin(t * 29 + sd)), { core: d.glow * 0.45, fog: 0.16 }); break;
          case 'camp': { const k = 0.55 + 0.45 * clamp(s.hp / (s.maxhp || 1), 0, 1); this.flame(x - 1, y - 2, 2, 18 * k, 2.8, hash(sd), 1.1, 1.4); this.flame(x + 4, y + 3, 2, 11 * k, 2.3, hash(sd + 1), 1, 1.6); this.lamp(x, y, 34, d.glow * 2.3, [1, 0.44, 0.13], 6 * k * dayK * (0.93 + 0.07 * Math.sin(t * 11 + sd)), { core: d.glow * 0.45, fog: 0.13 }); break; }
          case 'lure': this.lamp(x, y, 50, 90, [1, 0.14, 0.08], Math.sin(t * 8) > 0 ? 2.2 * dayK : 0.2, { fog: 0.3 }); { const u = (t * 0.8 + sd) % 1; this.quad(5, x, y, 30, 18 + u * 74, 0, 1, 0.05, 1, 0.72, 0.3, 0.32 * (1 - u), t, 0, 1); } break;
          case 'medic': this.lamp(x, y, 50, 190, [0.25, 1, 0.5], 1.5 * dayK * (0.85 + 0.15 * Math.sin(t * 2)), { fog: 0.15 }); break;
          case 'tesla': this.lamp(x, y, 56, s.flash > 0 ? 330 : 140, [0.4, 0.75, 1], s.flash > 0 ? 9 : 1.5 * dayK, { fog: 0.3 }); this.quad(0, x, y, 50, s.flash > 0 ? 26 : 12, 0, 1, 0, 0.9, 2, 3.4, 0.7, 0, 0, 1); if (Math.random() < 0.12) this.sparks(x, y, 50, 1, 80, [1, 2.6, 4.4]); break;
          case 'fence': if (nk > 0.05 && this.nl < 130) this.lamp(x, y, 30, 84, [0.3, 0.7, 1], 1 * nk, { fog: 0.12 }); break;
          case 'gate': if (nk > 0.05 && this.nl < 130) this.lamp(x, y, 42, 60, [0.3, 1, 0.45], 0.7 * nk, { fog: 0.05 }); break;
          case 'ward': this.lamp(x, y, 34, 130, [1, 0.6, 0.25], 1.5 * dayK * (0.9 + 0.1 * Math.sin(t * 9 + sd)), { fog: 0.12 }); break;
          case 'phoenix': { const k = s.chargeK || 0; this.flame(x, y, 24, 9 + 8 * k, 2.2 + 0.9 * k, hash(sd), 0.9 + 0.5 * k, 1.5); if (k >= 1) this.quad(0, x, y, 44, 60, 0, 1, 0, 1.6, 0.9, 0.25, 0.4 + 0.12 * Math.sin(t * 6), 0, 0, 1); this.lamp(x, y, 60, 170 + 170 * k, [1, 0.52, 0.16], (2 + 5 * k) * dayK, { fog: 0.18 }); break; }
          case 'gravity': this.quad(10, x, y, 2, 58, 0, 1, 0, 0.9, 0.5, 2.2, 0.5, 0, 0, 1); this.lamp(x, y, 36, 210, [0.52, 0.3, 1], 3 * dayK, { fog: 0.25 }); this.quad(5, x, y, 2, d.range * (1 - (t * 0.45) % 1), 0, 1, 0.03, 0.5, 0.3, 1.2, 0.35 * ((t * 0.45) % 1), t, 0, 1); break;
          case 'sunlance': this.lamp(x, y, 56, 150, [1, 0.8, 0.4], 2 * dayK, { fog: 0.2 }); if (s.beam && s.bx !== undefined) { const r = d.beamR; for (let i = 0; i < 3; i++) { const w = r * [0.62, 0.3, 0.12][i]; this.quad(13, s.bx, s.by - 118, 4, w, Math.PI / 2, 124 / w, i * 0.3, [0.5, 0.9, 1.8][i], [0.3, 0.62, 1.4][i], [0.09, 0.25, 0.85][i], 0.6, 0, 0, 1); } this.quad(0, s.bx, s.by, 4, r * 1.1, 0, 1, 0, 1.6, 1.05, 0.4, 0.7, 0, 0, 1); this.quad(5, s.bx, s.by, 2, r * (1 + 0.08 * Math.sin(t * 9)), 0, 1, 0.12, 3, 2, 0.7, 0.8, t, 0, 1); this.lamp(s.bx, s.by, 70, 560, [1, 0.8, 0.42], 6.5, { core: r * 0.9, fog: 0.1 }); if (Math.random() < 0.6) this.sparks(s.bx + rand(-r, r) * 0.5, s.by + rand(-r, r) * 0.5, 3, 2, 220, [4, 2.6, 0.9]); if (Math.random() < 0.3) this.mark(2, s.bx + rand(-9, 9), s.by + rand(-9, 9), r * 0.7, rand(0, 6), [0.01, 0.008, 0.006], 0.4, 0.2); } break;
          case 'hellmouth': { const c = Math.cos(s.ang || 0), n = Math.sin(s.ang || 0), k = s.fire ? 1 : s.chargeK || 0; this.lamp(x + c * 26, y + n * 26, 30, 150 + 120 * k, [1, 0.36, 0.08], (1 + 4 * k) * dayK, { fog: 0.25 }); if (s.fire) for (let i = 1; i < 6; i++) this.lamp(x + c * d.reach * i / 6, y + n * d.reach * i / 6, 40, 240, [1, 0.46, 0.12], 3.4 * (0.9 + 0.1 * Math.sin(t * 21 + i)), { fog: 0.08 }); break; }
        }
        if ((d.gun || s.id === 'turret' || s.id === 'cannon' || s.id === 'napalm' || s.id === 'leviathan') && nk > 0.05) { const c = Math.cos(s.ang || 0), n = Math.sin(s.ang || 0); if (this.nl < 170) this.lamp(x + c * 14, y + n * 14, 34, 330, [1, 0.86, 0.62], 2.6 * nk, { dir: [c * 0.99, n * 0.99, -0.12], out: 0.9, inn: 0.98, core: 110, fog: 0.07 }); if (s.flash > 0) this.lamp(x + c * 32, y + n * 32, 32, 210, d.gun === 'arc' || d.gun === 'rail' || d.gun === 'cryo' ? [0.45, 0.75, 1] : [1, 0.62, 0.28], 6 * dayK, { fog: 0.2, core: 50 }); if (d.gun === 'flamer' && s.flash > 0) this.flame(x + c * 32, y + n * 32 + 3, 24, 6, 1.6, 0.4, 1, 3); }
      }
      for (const id of [...this.ss.keys()]) if (!seen.has(id)) this.ss.delete(id);
      for (const [s, a] of this.ghosts) this.build1(s, t, a, 0); this.ghosts.length = 0;
      for (const p of this.trees || (this.trees = (this.props || []).filter((p) => TALL[p[0]]))) if (see(p[1], p[2], 260)) { place(p[1], p[2], p[3], p[4], p[5], p[6]); this.G.add('cast', p[0], this.G.pose(B), 1, 1, 1, 0, 0, 0, 1); }
    }
    effects(sim, t, see, nk) {
      const R = this.R, P = this.P, dk = lerp(0.4, 1, nk);
      for (const f of R.flashes) { const k = f.life / f.max, c = (f.c || '255,210,130').split(',').map((v) => (v / 255) ** 1.6); this.lamp(f.x, f.y, f.r > 200 ? 60 : 34, f.r * 2.3, c, (f.r > 150 ? 6 : 2.6) * k * k * dk, { core: f.r * 0.4, fog: 0.1 }); }
      for (const p of R.pools) { const k = Math.min(1, p.life / 0.8); this.lamp(p.x, p.y, 24, p.r * 3.4, [1, 0.4, 0.1], 5 * k * dk * (0.86 + 0.14 * Math.sin(t * 12 + p.seed)), { core: p.r * 0.9, fog: 0.3 }); const nn = Math.max(3, Math.round(p.r / 11)); for (let i = 0; i < nn; i++) { const a = i / nn * TAU + p.seed, d = p.r * (0.2 + 0.62 * hash(i * 7.7 + p.seed)); this.flame(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.9, 1, p.r * (0.17 + 0.1 * hash(i + p.seed)) * k, 2.1, hash(i * 3 + p.seed), 0.95, 1.6); } this.dyn(2, p.x, p.y, p.r * 1.1, 0, [0.35, 0.09, 0.015], 0.55 * k, 0.2); }
      if (sim.tar) for (const q of sim.tar) { const a = Math.min(1, q.t / 2), sd = q.seed !== undefined ? q.seed : (q.id * 7.13) % 6.28; this.dyn(3, q.x, q.y, q.r * 1.35, sd, [0.005, 0.005, 0.008], 0.95 * a, 0.97, 1.05, hash(sd)); if (q.fire > 0) { this.flame(q.x + 3, q.y, 1, q.r * 0.42, 2.3, hash(sd), 1, 1.6); this.flame(q.x - q.r * 0.4, q.y + 4, 1, q.r * 0.3, 2, hash(sd + 1), 1, 1.8); } }
      if (sim.smoke) for (const c of sim.smoke) { const mx = c.max || 7, ag = 1 - c.t / mx, a = Math.min(1, c.t / 1.5) * Math.min(1, ag * 4 + 0.3), sd = c.seed !== undefined ? c.seed : (c.id * 3.7) % 6.28; for (let i = 0; i < 4; i++) { const an = sd + i * 1.57 + t * 0.15, o = c.r * 0.35; this.quad(2, c.x + Math.cos(an) * o + ag * 18, c.y + Math.sin(an) * o, 26 + i * 6 + ag * 16, c.r * 0.85 * (0.75 + 0.35 * ag), an, 1, hash(sd + i), 0.1, 0.095, 0.1, 0.62 * a, ag, 1, 0); } }
      for (const b of sim.bullets) {
        const sp = Math.hypot(b.vx, b.vy) || 1, a = Math.atan2(b.vy, b.vx), ux = b.vx / sp, uy = b.vy / sp;
        if (b.kind === 'flame') { if ((b.x * 7 | 0) % 3 === 0) this.lamp(b.x, b.y, 26, 110, [1, 0.42, 0.1], 0.55 * dk, { core: 34, fog: 0.06 }); continue; }
        if (b.kind === 'grenade' || b.kind === 'shell') { const z = 26 + this.arcZ(b); this.simple('grenade', b.x, b.y, z, a, b.kind === 'shell' ? 1.7 : 1, WHITE, 0, 0, 0, 1, true, t * 12); this.quad(0, b.x, b.y, z, 5, 0, 1, 0, 3, 1.1, 0.2, 0.8, 0, 0, 1); this.blob(b.x, b.y, 9, 0.5); continue; }
        if (b.kind === 'acid') { this.quad(4, b.x, b.y, 26, 5, 0, 1, 0, 0.6, 1, 0.12, 1, 0, 0.3, 0); this.lamp(b.x, b.y, 26, 70, [0.6, 1, 0.15], 1.4, { fog: 0.2 }); continue; }
        if (b.wid === 'saw') { this.simple('sawblade', b.x, b.y, 24, t * 34, 1, WHITE, 0, 0, 0, 1); this.quad(5, b.x, b.y, 24, 11, 0, 1, 0.4, 1.4, 1.2, 0.9, 0.4, 0, 0, 1); continue; }
        if (b.wid === 'rail') { this.seg(b.x, b.y, b.x - ux * 420, b.y - uy * 420, 28, 5, 0.8, 1.5, 4.4, 0.9); this.lamp(b.x, b.y, 28, 260, [0.4, 0.65, 1], 7, { fog: 0.4 }); continue; }
        const c = b.wid === 'cryo' ? [0.7, 2.2, 3.6] : b.wid === 'sniper' ? [2.6, 2.6, 2.6] : b.wid === 'shotgun' ? [3.4, 1.7, 0.5] : [3.4, 2, 0.75], ln = b.wid === 'sniper' ? 70 : b.wid === 'shotgun' ? 16 : 25; this.quad(1, b.x - ux * ln * 0.5, b.y - uy * ln * 0.5, 27, b.wid === 'sniper' ? 1.8 : 1.35, a, ln / 2.2, 0, c[0], c[1], c[2], 0.95, 0, 0, 1); if (this.nl < 110) this.lamp(b.x, b.y, 27, 46, [1, 0.7, 0.35], 0.8 * dk, { fog: 0 });
      }
      for (const a of R.arcs) { const k = a.life / a.max, c = (a.c || '90,170,255').split(',').map((v) => v / 255 * 3.4); for (let i = 0; i + 1 < a.segs.length; i++) { const p = a.segs[i], q = a.segs[i + 1]; this.seg(p.x, p.y, q.x, q.y, 27, 3.4, c[0], c[1], c[2], k); this.seg(p.x, p.y, q.x, q.y, 27, 10, c[0] * 0.25, c[1] * 0.25, c[2] * 0.25, k * 0.7); } const m = a.segs[a.segs.length >> 1]; this.lamp(m.x, m.y, 34, 170, c.map((v) => v / 3.4), 5 * k, { fog: 0.4 }); }
      for (const r of R.rings) { const k = r.life / r.max, c = String(r.c || '255,200,120').split(',').map((v) => (v / 255) ** 1.8 * 1.5); this.quad(5, r.x, r.y, 2, r.r * (1.02 - k * 0.8), 0, 1, 0.035 + 0.05 * k, c[0], c[1], c[2], k * k * 0.6, t, 0, 1); }
      if (R.marks) for (const m of R.marks) { const k = 1 - m.life / m.max; this.quad(12, m.x, m.y, 1, m.r, 0, 1, 0, 1.5, 0.12, 0.06, 0.22 + 0.4 * k * (0.7 + 0.3 * Math.sin(t * 18)), 0, 0, 1); this.quad(5, m.x, m.y, 1, m.r * (1.6 - 0.6 * k), 0, 1, 0.05, 2.4, 0.25, 0.1, 0.8, t, 0, 1); }
      if (R.novas) for (const nv of R.novas) { const rr = nv.t * nv.speed; this.quad(9, nv.x, nv.y, 12, rr * 1.12, 0, 1, 0.3, 5, 2.1, 0.45, 0.9, 0, 0, 1); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; this.lamp(nv.x + Math.cos(a) * rr, nv.y + Math.sin(a) * rr, 40, 260, [1, 0.5, 0.14], 5, { fog: 0.2 }); if (nv.t < 1.4) this.flame(nv.x + Math.cos(a + nv.t) * rr, nv.y + Math.sin(a + nv.t) * rr, 1, 40, 2.4, i / 18, 1, 1.6); } }
      if (sim.cash) for (const c of sim.cash) { if (c.old && Math.sin(R.time * 14) < 0) continue; const bob = 4 + Math.sin(t * 4 + c.id) * 1.4; this.simple('cash', c.x, c.y, bob, t * 1.1 + c.id, c.v >= 200 ? 1.5 : 1.1, WHITE, 0, 0, 0, 1); this.quad(0, c.x, c.y, bob + 3, 17, 0, 1, 0, 1.3, 0.95, 0.22, 0.34 + 0.12 * Math.sin(t * 5 + c.id), 0, 0, 1); this.lamp(c.x, c.y, 18, 46, [1, 0.8, 0.3], 0.9 * dk, { fog: 0 }); }
      const cr = R.crate; if (cr) { const k = Math.min(1, cr.t / 2.2), z = (1 - k) * (1 - k) * 260 + (1 - k) * 18, x = cr.x + Math.sin(cr.t * 2.2) * 14 * (1 - k); this.simple('crate', x, cr.y, z, 0.4 + (1 - k) * 0.5, 1, WHITE); if (k < 1) this.simple('chute', x, cr.y, z + 30, cr.t * 0.4, 1, WHITE); this.blob(cr.x, cr.y, 34, 0.3 + 0.4 * k); if (k >= 1) this.lamp(cr.x, cr.y, 34, 130, [1, 0.72, 0.25], 1.6 * (0.7 + 0.3 * Math.sin(t * 4))); }
      for (const p of P) { if (!see(p.x, p.y, 60)) continue; const u = 1 - p.life / p.max, s = lerp(p.s0, p.s1, p.k === 2 ? Math.sqrt(u) : u); let rot = p.rot || 0, st = p.st || 1; if (p.str) { const vy = p.vy - K * p.vz, v = Math.hypot(p.vx, vy); rot = Math.atan2(vy, p.vx); st = 1 + v * (p.k === 1 ? 0.02 : 0.011); } let a = p.a; if (p.k === 2) a *= Math.min(1, u * 9) * (1 - u); else if (p.k === 0) a *= Math.min(1, u * 6) * (1 - u * u); else if (p.k === 7) a *= Math.min(1, p.life * 5); if (p.flut) st *= 0.35 + 0.65 * Math.abs(Math.sin(t * 3 + p.rot)); const wx = p.swirl ? Math.sin(t * 3 + p.life * 5) * 5 : 0; this.quad(p.k, p.x + wx, p.y, p.z, s, rot, st, p.seed === undefined ? (p.seed = Math.random()) : p.seed, p.r, p.g, p.b, a, u, p.lit || 0, p.add || 0); }
    }
    clear() { this.P.length = 0; this.dead.length = 0; this.bits.length = 0; this.zs.clear(); this.queue.length = 0; this.settle = this.settleB = null; this.ground = false; this.fade = 0; }
  }
  const pick2 = (a, r) => a[(r() * a.length) | 0], WHITE = [1, 1, 1], TALL = { pine: 1, pine2: 1, deadtree: 1, rock: 0, stump: 1, log: 1 }, NOSTATE = { shake: 0, act: 0, drop: 0 }, DS = {}, CARRY = {}, BLOOD = [[0.052, 0.0028, 0.0022], [0.034, 0.0018, 0.0016], [0.074, 0.0036, 0.0026]], BILE = [[0.05, 0.058, 0.007], [0.032, 0.04, 0.006], [0.07, 0.07, 0.012]];
  const nv = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, SUN = nv([-0.78, 0.2, 0.5]), MOON = nv([0.5, -0.62, 0.72]);
  // light given off by the bodies themselves: r, g, b, radius, forward offset, height
  const GLOWS = { bloater: [0.55, 0.6, 0.08, 74, 4, 30], smoker: [1.3, 0.42, 0.08, 80, -8, 50], disruptor: [0.45, 1.1, 1.7, 120, -8, 56], gravecaller: [0.75, 0.4, 1.8, 130, 14, 62], juggernaut: [1.9, 0.5, 0.08, 120, 14, 44], broodmother: [0.6, 0.75, 0.15, 120, -18, 40], colossus: [1.9, 0.6, 0.12, 170, 16, 80], screamer: [0.9, 0.16, 0.24, 50, 8, 40], wyrm: [1.5, 0.5, 0.1, 90, 14, 20], gorewyrm: [1.7, 0.6, 0.1, 120, 20, 26], splitter: [0.5, 0.35, 0.05, 50, 4, 30] };

  // ---------------------------------------------------------------- the look, as render.js sees it
  let G = null, S = null, cv = null, failed = false, ready = false, owner = null, sheet = null;
  function begin(R) {
    if (G || failed || !root.document) return; cv = document.createElement('canvas');
    try { G = root.LLGL.create(cv); } catch (e) { console.warn('Last Light:', e); G = null; } if (!G) { failed = true; return; }
    cv.classList.add('rlayer'); Object.assign(cv.style, { position: 'fixed', left: '0px', top: '0px', pointerEvents: 'none', background: '#050505' }); cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ready = false; }); cv.addEventListener('webglcontextrestored', () => { const o = S; cv.remove(); G = null; S = null; begin(R); if (o && owner) attach(owner); });
    const settled = () => new Promise((ok) => { const t0 = performance.now(), f = () => (G.compiled() || performance.now() - t0 > 20000 ? ok() : setTimeout(f, 40)); f(); });
    load().then((a) => settled().then(() => a)).then(([bin, list, g, gn, det, ic, ...sk]) => { sheet = ic; G.addModels(bin, list); if (sk.every(Boolean)) G.loadSkin(...sk); G.loadStrip('ground', g); G.loadStrip('groundN', gn); G.loadStrip('detail', det); extras(G); S = new Scene(G, R); if (Scene.wire) Scene.wire(S); ready = true; R.sprites = {}; if (root.dispatchEvent) root.dispatchEvent(new Event('le-look')); }).catch((e) => { console.warn('Last Light:', e); failed = true; detach(R); if (owner) owner.applyStyle(); });
  }
  function attach(R) { owner = R; begin(R); if (failed || !cv) return; if (S) S.R = R; const par = R.canvas.parentNode; if (par && cv.parentNode !== par) par.insertBefore(cv, R.ground.parentNode === par ? R.ground : R.canvas); cv.style.width = R.canvas.style.width; cv.style.height = R.canvas.style.height; }
  function detach() { if (cv && cv.parentNode) cv.remove(); owner = null; }
  // small meshes that are simpler to write than to sculpt: grass, ferns
  function extras(G) {
    const V = (list, I) => { const b = new ArrayBuffer(list.length * 24), d = new DataView(b); list.forEach((v, i) => { const o = i * 24; for (let k = 0; k < 3; k++) d.setInt16(o + k * 2, Math.round(v.p[k] * 64), true); d.setUint8(o + 6, 40); d.setUint8(o + 7, 0); const l = Math.hypot(...v.n) || 1; for (let k = 0; k < 3; k++) d.setInt8(o + 8 + k, Math.round(v.n[k] / l * 127)); d.setUint8(o + 11, 8); for (let k = 0; k < 3; k++) d.setUint8(o + 12 + k, v.c[k]); d.setUint8(o + 15, v.ao); d.setUint8(o + 18, 255); }); return [new Uint8Array(b), new Uint16Array(I)]; };
    let sd = 7; const r = () => ((sd = Math.imul(sd, 1664525) + 1013904223 >>> 0) / 4294967296); { const v = [], I = []; for (let k = 0; k < 13; k++) { const a = r() * TAU, l = 6 + r() * 9, w = 0.75, ox = Math.cos(a) * r() * 3, oy = Math.sin(a) * r() * 3, dx = Math.cos(a), dy = Math.sin(a), dry = r() < 0.4, c0 = dry ? [70, 56, 32] : [38, 46, 22], c1 = dry ? [138, 116, 72] : [84, 98, 46], b = v.length, h = l * (0.75 + r() * 0.4); for (let i = 0; i < 3; i++) { const u = i / 2, q = w * (1 - u * 0.9), bend = u * u * l * 0.55, z = h * u; const c = c0.map((x, j) => Math.round(x + (c1[j] - x) * u)); for (const s of [-1, 1]) v.push({ p: [ox + dx * bend - dy * q * s, oy + dy * bend + dx * q * s, z], n: [dx * 0.4, dy * 0.4, 0.9], c, ao: 110 + 145 * u }); } I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4, b + 3, b + 5, b + 4); } G.addMesh('tuft', ...V(v, I)); }
    { const v = [], I = []; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + r() * 0.4, L = 15 + r() * 6, dx = Math.cos(a), dy = Math.sin(a); for (let i = 1; i < 8; i++) { const u = i / 8, x = L * u, z = 9 * Math.sin(u * 2.4) * (1 - u * 0.35) + 1, w = 5 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.1)) + 0.6; for (const s of [-1, 1]) { const b = v.length, c = [50 + u * 46 | 0, 58 + u * 38 | 0, 26 + u * 12 | 0]; v.push({ p: [dx * x, dy * x, z], n: [dx * 0.2 - dy * s * 0.4, dy * 0.2 + dx * s * 0.4, 0.9], c, ao: 150 + 90 * u }, { p: [dx * (x + 2.4), dy * (x + 2.4), z], n: [0, 0, 1], c, ao: 200 }, { p: [dx * (x + 1.8) - dy * w * s, dy * (x + 1.8) + dx * w * s, z - 1.8], n: [-dy * s * 0.5, dx * s * 0.5, 0.8], c, ao: 235 }); I.push(b, b + 1, b + 2); } } } G.addMesh('fern', ...V(v, I)); }
  }
  const E = RC.LOOKS.ember || {};
  const Look = Object.assign({}, E, {
    // name over a head: no box, just type with a dark edge
    nameplate(c, p) { c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(4,5,8,0.85)'; c.font = '700 13px Barlow, "Segoe UI", sans-serif'; c.strokeText(p.name, p.x, p.y - 28 - (p.down ? 0 : (ready && !failed ? Look.labelLift : 0))); },
    hudFont: E.hudFont, titleFont: E.titleFont, gl: true, aimLift: 26 * K, labelLift: 24,
    active: () => ready && !failed,
    // shop pictures: rendered from the same models ahead of time (tools/lastlight/icons.js)
    sprite(R, id) { const i = GD.STRUCT_ORDER.indexOf(id); if (!ready || failed || !sheet || i < 0) return E.sprite ? E.sprite(R, id) : null; const n = 128, c = root.document.createElement('canvas'), w = Math.floor(sheet.width / n); c.width = c.height = n; c.getContext('2d').drawImage(sheet, (i % w) * n, Math.floor(i / w) * n, n, n, 0, 0, n, n); return c; },
    // what the classic look writes on the ground around builds: owners, ranges, firing arcs, what each turret holds
    labels(R, c, sim) {
      c.textAlign = 'center'; const day = sim.phase === 'day', say = (s, x, y, col, f) => { c.font = f; c.lineWidth = 3; c.strokeStyle = 'rgba(4,5,8,0.85)'; c.lineJoin = 'round'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
      for (const s of sim.structs) { const d = GD.STRUCTS[s.id]; if (!d || s.dead) continue;
        if (s.id === 'leviathan' || s.id === 'hellmouth') { const lev = s.id === 'leviathan'; if (s.aiming) { R.drawArc(c, s.x, s.y, s.ang || 0, d, 0.95); say(lev ? 'AIMING: point where it should fire, click to lock' : 'AIMING: point where it should breathe fire, click to lock', s.x, s.y - 46, '#ffcf9a', '600 14px Barlow, "Segoe UI", sans-serif'); } else if (s.face !== undefined) R.drawArc(c, s.x, s.y, s.face, d, day ? 0.4 : 0.1); if (!lev && !s.fire && day === false) { const k = s.chargeK || 0; c.lineWidth = 3; c.strokeStyle = `rgba(255,${90 + 100 * k | 0},30,0.8)`; c.beginPath(); c.arc(s.x, s.y, 25, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); } }
        if (!day) continue; if (s.id === 'ward' || s.id === 'medic') { c.strokeStyle = s.id === 'ward' ? 'rgba(232,224,204,0.25)' : 'rgba(80,220,130,0.22)'; c.lineWidth = 1.5; c.setLineDash([4, 8]); c.beginPath(); c.arc(s.x, s.y, s.id === 'ward' ? d.wardR * CELL : d.range, 0, TAU); c.stroke(); c.setLineDash([]); }
        if (d.gun) say(d.name.replace(' Turret', ''), s.x, s.y + 30, '#e6d3b0', '600 11px Barlow, "Segoe UI", sans-serif'); if (s.owner) { c.fillStyle = 'rgba(4,5,8,0.7)'; c.fillRect(s.cx * CELL + 1, s.cy * CELL + 32, 7, 7); c.fillStyle = R.ownerColor(s.owner); c.fillRect(s.cx * CELL + 2, s.cy * CELL + 33, 5, 5); } } c.globalAlpha = 1;
    },
    zombieLift: (z) => { const s = S && S.zs.get(z.id); return s ? Math.max(0, s.h * K - z.r * 0.6) : 0; }, attach, detach, scene(R, sim, sx, sy) { if (!ready || failed || !S || G.lost()) return false; S.R = R; if (cv.style.width !== R.canvas.style.width || cv.style.height !== R.canvas.style.height) { cv.style.width = R.canvas.style.width; cv.style.height = R.canvas.style.height; } try { S.draw(sim, sx, sy); } catch (e) { console.warn('Last Light:', e); R.diag.errors.push('lastlight: ' + (e && e.stack || e)); if ((Look.bad = (Look.bad || 0) + 1) > 20) { failed = true; detach(); R.applyStyle(); } } return true; },
    tick(R, dt) { if (ready && S) S.tick(dt); else if (failed && E.tick) E.tick(R, dt); }, event(R, e, sim) { if (ready && S) S.event(e, sim); else if (failed && E.event) E.event(R, e, sim); }, reset(R) { if (S) S.clear(); if (failed && E.reset) E.reset(R); }, resetGore(R) { if (S) S.ground = false; if (failed && E.resetGore) E.resetGore(R); },
    // previews of what is being built, handed over by the 2D overlay; menu icons come from a sheet (sprite)
    struct(R, c, s, alpha, noBase) { if (!ready || failed) return E.struct ? E.struct(R, c, s, alpha, noBase) : false; if (!noBase && S && c === R.fctx) S.ghosts.push([Object.assign({}, s, { uid: 0, hp: 1, maxhp: 1, hitT: 0 }), alpha === undefined ? 1 : alpha]); return true; }, Scene, quality(hi) { Q.hi = hi; if (G) G.soft = hi; }, int: { place, clear, chain, finish, poseBody, B, M, OUT, rx, ry, rz, sc, tx, ty, tz, hash, clamp, lerp, rand, smooth, angd, lin, WHITE, GUN, FIRE, TAU, K } });
  const nothing = () => {};
  Object.defineProperties(Look, { scene3d: { get: () => S }, canvas: { get: () => cv }, splat: { get: () => (ready && !failed ? nothing : E.splat) }, fleck: { get: () => (ready && !failed ? nothing : E.fleck) } });
  RC.LOOKS.lastlight = Look;
})(window);
