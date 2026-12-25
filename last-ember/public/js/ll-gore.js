// Last Ember - "Last Light", the bodies' half: what happens to flesh. Ragdolls (points and sticks, solved by position), torn-off pieces,
// guts on a string, chunks that tumble and come to rest, wounds that sit where the bullet went in. Pure looks: the rules never see any of it.
// look-lastlight.js owns the scene and calls in here; ll-gl.js draws what comes out.
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, GRAV = 620, EXT = (root.LLGL && root.LLGL.EXT || 8) * 4, MAXW = EXT / 4 - 1;
  const rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[(Math.random() * a.length) | 0], clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  // ---------------------------------------------------------------- what a body is made of, read from its mesh once
  // T.pts: a point per moving joint, plus the far end of heads, hands, feet and tails; T.edge: the sticks; T.how: how each bone finds its turn
  const KIN = new Map();
  function learn(bin, list) {
    for (const e of list) {
      if (e.b.length < 4) continue; const n = e.b.length, dv = new DataView(bin, e.hi[0], e.hi[1] * 24), nv = e.hi[1], J = e.j, kids = J.map(() => []); for (let i = 0; i < n; i++) if (e.pa[i] >= 0) kids[e.pa[i]].push(i);
      const V = J.map(() => []), all = []; for (let k = 0; k < nv; k++) { const o = k * 24, p = [dv.getInt16(o, true) / 64, dv.getInt16(o + 2, true) / 64, dv.getInt16(o + 4, true) / 64], w = dv.getUint8(o + 18), b = w > 127 ? dv.getUint8(o + 16) : dv.getUint8(o + 17); if (b >= n) continue; V[b].push(p); all.push({ b, p, n: nrm([dv.getInt8(o + 8), dv.getInt8(o + 9), dv.getInt8(o + 10)]) }); }
      const cen = V.map((v, i) => (v.length ? v.reduce((a, p) => [a[0] + p[0] / v.length, a[1] + p[1] / v.length, a[2] + p[2] / v.length], [0, 0, 0]) : J[i].slice()));
      const T = { n, pts: [], of: new Int16Array(n).fill(-1), tip: new Int16Array(n).fill(-1), edge: [], bend: [], how: [], kids, rad: [], cut: [], dir: [], at: [], pa: e.pa };
      const loose = (i) => e.b[i] === 'jaw' || (!kids[i].length && Math.max(0, ...V[i].map((p) => dist(p, J[i]))) < 7) || (/^x/.test(e.b[i]) && !kids[i].length && n > 20);      // moves with its parent
      const solid = J.map((_, i) => i === 0 || !loose(i));
      for (let i = 0; i < n; i++) {
        const far = kids[i].filter((k) => solid[k]), end = far.length ? J[far[0]] : null; let ax = end ? sub(end, J[i]) : sub(cen[i], J[i]); if (Math.hypot(...ax) < 0.5) ax = [0, 0, 1]; const a = nrm(ax);
        const pr = V[i].map((p) => { const d = sub(p, J[i]), t = d[0] * a[0] + d[1] * a[1] + d[2] * a[2]; return [t, Math.sqrt(Math.max(0, d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - t * t))]; }), mean = (q) => (q.length ? q.reduce((s, x) => s + x[1], 0) / q.length : 0);
        T.rad[i] = clamp(mean(pr) || 2, 1.2, 16); const near = pr.filter((q) => q[0] < Math.max(2.5, T.rad[i])); T.cut[i] = clamp((mean(near) || T.rad[i]) * 1.02, 1, 12); T.dir[i] = a; T.at[i] = cen[i];
        if (solid[i]) { T.of[i] = T.pts.length; T.pts.push({ b: i, p: J[i], r: T.rad[i] }); if (!far.length) { const L = Math.max(...pr.map((q) => q[0]), 4) * 0.82; T.tip[i] = T.pts.length; T.pts.push({ b: i, p: [J[i][0] + a[0] * L, J[i][1] + a[1] * L, J[i][2] + a[2] * L], r: Math.max(1.2, T.rad[i] * 0.8), tip: 1 }); } }
      }
      const E = (i, j, lo, hi, k) => { if (i >= 0 && j >= 0 && i !== j) T.edge.push([i, j, dist(T.pts[i].p, T.pts[j].p), lo, hi, k]); }, core = { root: 1, spine: 1, chest: 1, head: 1 };
      for (let i = 0; i < n; i++) {
        const c = T.of[i]; if (c < 0) continue; if (T.tip[i] >= 0) E(c, T.tip[i], 1, 1, 1); const p = e.pa[i]; if (p < 0) continue; E(c, T.of[p], 1, 1, 1); const g = e.pa[p], sp = core[e.b[i]] && core[e.b[p]];
        if (T.tip[i] >= 0) E(T.tip[i], T.of[p], sp ? 0.82 : 0.5, 1.02, 0.8); if (g >= 0) E(c, T.of[g], sp ? 0.9 : 0.42, 1.01, sp ? 1 : 0.8);
        const sib = kids[p].filter((k) => k > i && solid[k]); for (const k of sib) { const legs = /thigh/.test(e.b[i]) && /thigh/.test(e.b[k]), arms = /arm/.test(e.b[i]) && /arm/.test(e.b[k]), st = legs || arms || core[e.b[i]] || core[e.b[k]]; E(c, T.of[k], st ? 0.94 : 0.8, st ? 1.06 : 1.2, st ? 1 : 0.5); if (T.tip[i] >= 0 && core[e.b[i]]) E(T.tip[i], T.of[k], 0.62, 1.25, 0.7); }
      }
      { const b = {}; e.b.forEach((q, i) => { b[q] = i; }); for (const s of ['L', 'R']) { if (b['thigh' + s] !== undefined && b['arm' + s] !== undefined) E(T.of[b['thigh' + s]], T.of[b['arm' + s]], 0.72, 1.06, 0.7); if (b['shin' + s] !== undefined) E(T.of[b['shin' + s]], T.of[b['thigh' + (s === 'L' ? 'R' : 'L')]], 0.7, 1.7, 0.4); if (b['fore' + s] !== undefined && b.spine !== undefined) E(T.of[b['fore' + s]], T.of[b.spine], 0.6, 1.9, 0.4); } if (b.shinL !== undefined && b.shinR !== undefined) E(T.of[b.shinL], T.of[b.shinR], 0.62, 2.6, 0.5); if (b.footL !== undefined && b.footR !== undefined) E(T.of[b.footL], T.of[b.footR], 0.5, 3, 0.4); }
      for (let i = 0; i < n; i++) { if (T.of[i] < 0) { T.how.push([0]); continue; } const k = kids[i].filter((q) => solid[q]); const pair = k.slice(-2), up = k[0] === pair[0] ? null : k[0], ok = k.length > 1 && Math.hypot(...crs(nrm(sub(J[up === null ? pair[0] : up], J[i])), nrm(sub(J[pair[0]], J[pair[1]])))) > 0.3; if (ok) { T.how.push(up !== null ? [2, T.of[i], T.of[up], T.of[pair[0]], T.of[pair[1]]] : [2, T.of[i], T.of[pair[0]], T.of[pair[0]], T.of[pair[1]]]); } else T.how.push([1, T.of[i], k.length ? T.of[k[0]] : T.tip[i]]); }
      const stp = Math.max(1, Math.floor(all.length / 170)); T.skin = all.filter((_, i) => i % stp === 0); T.name = {}; e.b.forEach((q, i) => { T.name[q] = i; }); KIN.set(e.n, T);
    }
  }

  // ---------------------------------------------------------------- small maths on 3x3 turns (row major) and 3x4 bone matrices
  const TMP = new Float32Array(9), Rw = new Float32Array(9);
  // the smallest turn that brings a to b, put in front of R (o may be R itself)
  function minrot(o, oi, R, ri, a, b) { const v = crs(a, b), c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], k = 1 / Math.max(0.02, 1 + c), q = Rw; q[0] = c + v[0] * v[0] * k; q[1] = v[0] * v[1] * k - v[2]; q[2] = v[0] * v[2] * k + v[1]; q[3] = v[1] * v[0] * k + v[2]; q[4] = c + v[1] * v[1] * k; q[5] = v[1] * v[2] * k - v[0]; q[6] = v[2] * v[0] * k - v[1]; q[7] = v[2] * v[1] * k + v[0]; q[8] = c + v[2] * v[2] * k; for (let r = 0; r < 3; r++) for (let s = 0; s < 3; s++) TMP[r * 3 + s] = q[r * 3] * R[ri + s] + q[r * 3 + 1] * R[ri + 3 + s] + q[r * 3 + 2] * R[ri + 6 + s]; o.set(TMP, oi); }
  const turn = (R, i, v) => [R[i] * v[0] + R[i + 1] * v[1] + R[i + 2] * v[2], R[i + 3] * v[0] + R[i + 4] * v[1] + R[i + 5] * v[2], R[i + 6] * v[0] + R[i + 7] * v[1] + R[i + 8] * v[2]];
  const spot = (O, b, p) => { const o = b * 12; return [O[o] * p[0] + O[o + 1] * p[1] + O[o + 2] * p[2] + O[o + 3], O[o + 4] * p[0] + O[o + 5] * p[1] + O[o + 6] * p[2] + O[o + 7], O[o + 8] * p[0] + O[o + 9] * p[1] + O[o + 10] * p[2] + O[o + 11]]; };
  const way = (O, b, v) => { const o = b * 12; return nrm([O[o] * v[0] + O[o + 1] * v[1] + O[o + 2] * v[2], O[o + 4] * v[0] + O[o + 5] * v[1] + O[o + 6] * v[2], O[o + 8] * v[0] + O[o + 9] * v[1] + O[o + 10] * v[2]]); };
  // a matrix that stands a mesh (z up, unit size) at p, pointing along z
  function stand(out, p, z, sx, sz, spin) { const h = Math.abs(z[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]; let x = nrm(crs(h, z)), y = crs(z, x); if (spin) { const c = Math.cos(spin), s = Math.sin(spin), x2 = [x[0] * c + y[0] * s, x[1] * c + y[1] * s, x[2] * c + y[2] * s]; y = crs(z, x2); x = x2; } for (let r = 0; r < 3; r++) { out[r * 4] = x[r] * sx; out[r * 4 + 1] = y[r] * sx; out[r * 4 + 2] = z[r] * sz; out[r * 4 + 3] = p[r]; } return out; }

  // how hard each gun throws a body (px/s), how wide its holes are, how often it takes a piece off
  const GUNS = { pistol: [90, 1.25, 0.05], smg: [70, 1.1, 0.04], rifle: [120, 1.4, 0.10], minigun: [110, 1.3, 0.12], shotgun: [300, 1.9, 0.5], sniper: [360, 2.0, 0.7], rail: [430, 2.4, 0.9], launcher: [260, 2.2, 0.6], saw: [130, 2.0, 0.85], cannon: [420, 2.6, 0.8], cryo: [40, 0, 0], flamer: [20, 0, 0], arc: [120, 0.8, 0.05] };
  const NOGUN = [105, 1.3, 0.08];

  class Gore {
    // S: the scene; A: the posing tools of look-lastlight.js
    constructor(S, A) { this.S = S; this.A = A; this.rags = []; this.junk = []; this.ropes = []; this.jets = []; this.blasts = []; this.cap = new Float32Array(12); this.mt = new Float32Array(12); this.wet = new Float32Array(120 * 70); this.solidAt = null; this.done = []; }
    get full() { return this.S.R.gore === 2; }
    lvl() { return this.S.quality(); }
    clear() { this.rags.length = this.junk.length = this.ropes.length = this.jets.length = this.blasts.length = this.done.length = 0; this.wet.fill(0); }
    room() { return this.junk.length < (this.lvl() > 2 ? 60 : 160); }

    // ---- wounds: ext = [how many, how bloody, any piece missing, bile, then (x, y, z, size) ...] in the body's own rest space
    extOf(s) { return s.ext || (s.ext = new Float32Array(EXT)); }
    pain(s, p, r) { const e = this.extOf(s); let n = e[0]; if (n >= MAXW) { let k = 0, lo = 1e9; for (let i = 0; i < MAXW; i++) if (Math.abs(e[4 + i * 4 + 3]) < lo) { lo = Math.abs(e[4 + i * 4 + 3]); k = i; } if (Math.abs(r) < lo) return; n = k; } else e[0] = n + 1; e.set([p[0], p[1], p[2], r], 4 + n * 4); if (r >= 100) e[2] = 1; }
    now(s) { const A = this.A; A.poseBody(s.m, s.type, s); A.place(s.x, s.y, s.z0 || 0, s.ang, s.sc); return A.finish(s.m); }
    // the place on the body nearest to where a shot along dir (height z) would touch it
    touch(s, O, T, z, dir, side) { const dx = Math.cos(dir), dy = Math.sin(dir), tx = s.x - dx * 9 - dy * side, ty = s.y - dy * 9 + dx * side; let best = null, bd = 1e9; for (const q of T.skin) { if (s.lost && s.lostSet && s.lostSet.has(q.b)) continue; const p = spot(O, q.b, q.p), nn = way(O, q.b, q.n), f = -(nn[0] * dx + nn[1] * dy), d = (p[0] - tx) ** 2 + (p[1] - ty) ** 2 + (p[2] - z) ** 2 * 1.4 + (f < 0.1 ? 260 : 0); if (d < bd) { bd = d; best = q; } } return best && { b: best.b, p: best.p, n: best.n, w: spot(O, best.b, best.p) }; }
    // a shot lands on somebody still standing
    hit(s, dir, wid) {
      const T = KIN.get(s.name); if (!T || !s.m) return null; const G = GUNS[wid] || NOGUN, O = this.now(s), h = s.h * s.sc, big = h > 75 ? 1.5 : 1; s.hw = wid; const w = this.touch(s, O, T, h * (0.38 + 0.5 * Math.random() ** 1.3), dir, rand(-5, 5)); if (!w) return null; s.lastHit = w; if (!this.full) return w;
      const e = this.extOf(s); e[1] = Math.min(0.42, e[1] + 0.022); if (s.bile) e[3] = 1; if (G[1]) { const n = wid === 'shotgun' ? 3 : 1; this.pain(s, w.p, G[1] * big * rand(0.8, 1.25)); for (let i = 1; i < n; i++) { const o = this.touch(s, O, T, w.w[2] + rand(-8, 8), dir, rand(-8, 8)); if (o) this.pain(s, o.p, G[1] * big * rand(0.6, 1)); }
        if (Math.random() < G[2] * 0.4 && s.hp < 75 && e[2] < 2 && (s.bites || 0) < 2) { s.bites = (s.bites || 0) + 1; this.pain(s, w.p, 100 + G[1] * big * rand(1.5, 2.1)); this.scatter(w.w, dir, 3, 170, s.bile, 1); } }
      return w;
    }
    // a limb comes off somebody still standing (or the dying): it flies, the stump spurts
    sever(s, bone, dir, pw) {
      const T = KIN.get(s.name); if (!T) return false; const b = T.name[bone]; if (b === undefined || T.of[b] < 0 || (s.lostSet && s.lostSet.has(b))) return false; const O = this.now(s).slice(0, s.m.j.length * 12), sub = this.below(T, b); this.piece(s, T, O, sub, b, dir, pw);
      (s.lost || (s.lost = [])).push(bone); s.lostSet = s.lostSet || new Set(); for (const k of sub) s.lostSet.add(k); this.jets.push({ s, b, t: rand(1.6, 3), k: 1 }); return true;
    }
    below(T, b) { const o = new Set([b]), go = (i) => { for (const k of T.kids[i]) { o.add(k); go(k); } }; go(b); return o; }

    // ---- ragdolls. keep: which bones this one owns; top: the bone it was cut off at (or -1: it has the root)
    rag(s, T, O, keep, top) {
      const m = s.m, n = T.pts.length, q = { m, name: s.name, T, sc: s.sc, keep, top, x: new Float32Array(n * 3), o: new Float32Array(n * 3), R: new Float32Array(T.n * 9), out: new Float32Array(T.n * 12), on: new Uint8Array(n), stiff: [], tint: s.tint, char: s.char || 0, frost: s.chill > 0.4 ? s.chill : 0, bile: s.bile, tar: s.type === 'tarborn', ext: s.ext ? s.ext.slice() : new Float32Array(EXT), t: 0, still: 0, caps: [], big: s.h > 75, r: s.r || 13, fire: 0, ooze: 0 };
      for (let i = 0; i < n; i++) { const p = T.pts[i]; if (!keep.has(p.b)) continue; q.on[i] = 1; q.x.set(spot(O, p.b, p.p), i * 3); }
      for (let b = 0; b < T.n; b++) { const o = b * 12, k = 1 / s.sc; q.R.set([O[o] * k, -O[o + 1] * k, O[o + 2] * k, O[o + 4] * k, -O[o + 5] * k, O[o + 6] * k, O[o + 8] * k, -O[o + 9] * k, O[o + 10] * k], b * 9); }      // bone = turn x diag(s, -s, s)
      q.sticks = T.edge.filter((e) => q.on[e[0]] && q.on[e[1]]); for (const e of q.sticks) if (e[3] < 1) { const a = e[0] * 3, b = e[1] * 3; q.stiff.push([e[0], e[1], Math.hypot(q.x[a] - q.x[b], q.x[a + 1] - q.x[b + 1], q.x[a + 2] - q.x[b + 2])]); }
      if (top >= 0) q.caps.push([top, top, -1]); for (const b of keep) for (const k of T.kids[b]) if (!keep.has(k) && T.of[k] >= 0) q.caps.push([b, k, 1]);
      this.rags.push(q); return q;
    }
    push(q, f) { const dt = 1 / 60; for (let i = 0; i < q.on.length; i++) if (q.on[i]) { const j = i * 3, v = f(q.x[j], q.x[j + 1], q.x[j + 2], i); q.o[j] = q.x[j] - v[0] * dt; q.o[j + 1] = q.x[j + 1] - v[1] * dt; q.o[j + 2] = q.x[j + 2] - v[2] * dt; } q.still = 0; q.nap = false; }
    shove(q, f) { const dt = 1 / 60; let any = false; for (let i = 0; i < q.on.length; i++) if (q.on[i]) { const j = i * 3, v = f(q.x[j], q.x[j + 1], q.x[j + 2], i); if (!v) continue; any = true; q.o[j] -= v[0] * dt; q.o[j + 1] -= v[1] * dt; q.o[j + 2] -= v[2] * dt; } if (any) { q.still = 0; q.nap = false; } }
    piece(s, T, O, keep, top, dir, pw) {
      const q = this.rag(s, T, O, keep, top), a = dir + rand(-0.6, 0.6), v = pw * rand(0.6, 1.15), up = rand(60, 190), w = [rand(-7, 7), rand(-7, 7), rand(-7, 7)], j = T.of[top] * 3, c = [q.x[j], q.x[j + 1], q.x[j + 2]]; q.bit = true;
      this.push(q, (x, y, z) => { const d = [x - c[0], y - c[1], z - c[2]], u = crs(w, d); return [Math.cos(a) * v + u[0], Math.sin(a) * v + u[1], up + u[2]]; }); this.jets.push({ q, b: top, t: rand(0.8, 1.6), k: 0.5, own: 1 }); return q;
    }
    // somebody dies. how: { dir, wid, gib, burn, blast: {x, y, r, k} }
    kill(s, how) {
      const T = KIN.get(s.name); if (!T) return false; const S = this.S, G = GUNS[how.wid] || NOGUN, big = s.r > 20, O = this.now(s).slice(0, s.m.j.length * 12), N = T.name, lost = s.lostSet || new Set(), has = (b) => N[b] !== undefined && T.of[N[b]] >= 0 && !lost.has(N[b]), ice = s.chill > 0.45 && !how.burn, full = this.full;
      const all = new Set(); for (let i = 0; i < T.n; i++) if (!lost.has(i)) all.add(i); const P = (how.gib ? Math.max(G[0], 260) : G[0]) * (big ? 0.3 : 1) * rand(0.8, 1.2), dx = Math.cos(how.dir), dy = Math.sin(how.dir), v0 = [Math.cos(s.ang) * (s.v || 0) * 0.8, Math.sin(s.ang) * (s.v || 0) * 0.8], hp = s.lastHit ? s.lastHit.w : [s.x, s.y, s.h * s.sc * 0.65], B = how.blast;
      const throwIt = (k) => (x, y, z) => { const d = Math.hypot(x - hp[0], y - hp[1], z - hp[2]), f = Math.exp(-((d / 17) ** 2)); let u = [v0[0] + dx * P * (0.3 + 1.1 * f) * k, v0[1] + dy * P * (0.3 + 1.1 * f) * k, P * 0.22 * (0.3 + f) * k]; if (B) { const bx = x - B.x, by = y - B.y, l = Math.hypot(bx, by) || 1, e = B.k * (big ? 0.35 : 1) * (1 - 0.5 * Math.min(1, l / B.r)); u = [u[0] * 0.3 + bx / l * e + rand(-20, 20), u[1] * 0.3 + by / l * e + rand(-20, 20), e * rand(0.55, 0.8)]; } return u; };
      const cut = (names) => { const o = []; for (const b of names) if (has(b) && all.has(N[b])) { const sub = new Set([...this.below(T, N[b])].filter((k) => all.has(k))); for (const k of sub) all.delete(k); o.push([N[b], sub]); } return o; };
      let off = []; const crowd = this.rags.length > (this.lvl() > 2 ? 8 : 22); const c = [s.x, s.y, s.h * s.sc * 0.6];
      if (full && N.chest !== undefined && s.type !== 'colossus') {
        if (how.gib || s.type === 'bloater' || s.type === 'splitter' || ice) { off = cut(big ? ['head', 'foreL', 'armR', 'shinL'] : ['head', 'foreL', 'armL', 'foreR', 'armR', 'shinL', 'thighL', 'shinR', 'thighR'].filter((b) => (!/fore|shin/.test(b) || Math.random() < 0.5) && (!crowd || Math.random() < 0.45))); if (!big && N.spine !== undefined && all.has(N.spine) && all.size > 3) { const up = new Set([...this.below(T, N.spine)].filter((k) => all.has(k))); for (const k of up) all.delete(k); off.push([N.spine, up, 0.45]); } }
        else if (!how.burn || Math.random() < 0.3) { const p = G[2] * (big ? 0.35 : 1), hs = s.lastHit && s.lastHit.b === N.head; if (hs && Math.random() < p * 1.1 + 0.12) off = cut(['head']); else if (s.lastHit && Math.random() < p + 0.1 && !big) { const n = Object.keys(N)[s.lastHit.b]; if (/arm|fore|thigh|shin|hand|foot/.test(n)) off = cut([n.replace('hand', 'fore').replace('foot', 'shin')]); else if (Math.random() < 0.35) off = cut([Math.random() < 0.4 ? 'head' : pick(['armL', 'armR', 'foreL', 'foreR'])]); }
          if (!off.length && !big && N.spine !== undefined && /shotgun|sniper|rail|saw|cannon/.test(how.wid) && Math.random() < 0.3) { const up = new Set([...this.below(T, N.spine)].filter((k) => all.has(k))); for (const k of up) all.delete(k); off.push([N.spine, up, 0.7]); s.half = true; } }
      }
      if (full && !ice && !how.burn) { const e = this.extOf(s); e[1] = Math.min(0.62, e[1] + 0.12); if (s.bile) e[3] = 1; if (s.lastHit && G[2] > 0.3 && s.lastHit.b !== N.head) { this.pain(s, s.lastHit.p, 100 + G[1] * (big ? 2.2 : 1.7) * rand(1, 1.3)); } if (how.gib && N.chest !== undefined) for (let i = 0; i < 3; i++) { const q = pick(T.skin); this.pain(s, q.p, 100 + rand(2.6, 4.2) * (big ? 1.6 : 1)); } }
      const main = this.rag(s, T, O, all, -1); main.fire = how.burn && full ? rand(1.6, 3.4) : 0; main.ooze = ice || how.burn ? 0.15 : 1; this.push(main, throwIt(off.length > 3 ? 0.6 : 1));
      for (const [b, sub, k] of off) { if (!sub.size) continue; const q = this.piece(s, T, O, sub, b, how.dir + (off.length > 2 ? rand(-2.2, 2.2) : rand(-0.5, 0.5)), k ? P * k : how.gib || ice ? rand(130, 330) : rand(110, 220)); if (B) this.push(q, ((f) => (x, y, z, i) => f(x, y, z, i).map((v) => v * rand(0.85, 1.35)))(throwIt(1.2))); if (k) { q.ooze = 0.7; q.bit = false; } main.jet = 1; this.jets.push({ q: main, b, t: rand(1.5, 3.2), k: b === N.head ? 1.5 : 1 }); }
      if (ice) { this.shards(c, big ? 46 : 22); return true; }
      if (full) {
        const torn = off.length > 3, up = s.half || torn; if (up && this.lvl() < 4) for (let i = 0; i < (torn ? 2 : 1) + (big ? 1 : 0); i++) this.gut([c[0] + rand(-3, 3), c[1] + rand(-3, 3), c[2] - 6], how.dir + rand(-1.4, 1.4), torn ? 170 : 60, Math.random() < 0.6 ? main : null, s.bile, big ? 1.6 : 1);
        if (torn) this.scatter(c, how.dir, big ? 26 : 13, 250, s.bile, big ? 1.7 : 1, true); else if (off.length) { const p = T.pts[Math.max(0, T.of[off[0][0]])]; this.scatter(spot(O, p.b, p.p), how.dir, off[0][0] === N.head ? 6 : 4, 160, s.bile, 0.8, off[0][0] === N.head ? 'skull' : false); }
      }
      return true;
    }
    // ---- loose things: meat, bone, splinters, casings. They tumble, bounce off walls, smear, lie still, and then belong to the ground
    toss(name, x, y, z, vx, vy, vz, sc, o) { if (this.junk.length >= 320) return; this.junk.push(Object.assign({ name, x, y, z, vx, vy, vz, a: rand(0, TAU), p: rand(0, TAU), r: rand(0, TAU), va: rand(-9, 9), vp: rand(-11, 11), vr: rand(-11, 11), sc, t: 0, rest: 0, h: sc * 0.55, drip: 0 }, o)); }
    scatter(p, dir, n, pw, bile, k, rich) {
      if (!this.full) return; if (!this.room()) n = Math.min(n, 3); for (let i = 0; i < n; i++) { const a = rich === true ? rand(0, TAU) : dir + rand(-0.8, 0.8), v = pw * rand(0.25, 1.1), u = Math.random(); const name = bile && u < 0.7 ? 'meatg' : rich === 'skull' ? (u < 0.5 ? 'skull' : u < 0.62 ? 'eye' : 'meat2') : u < 0.36 ? 'meat' : u < 0.68 ? 'meat2' : u < 0.84 ? 'shardb' : rich && u < 0.9 ? 'ribs' : rich && u < 0.96 ? 'organ' : 'meat'; const s = (name === 'ribs' ? 3.4 : name === 'organ' ? 2.4 : name === 'eye' ? 0.75 : rand(0.8, 2.1)) * k; this.toss(name, p[0] + rand(-3, 3), p[1] + rand(-3, 3), p[2] + rand(-4, 4), Math.cos(a) * v, Math.sin(a) * v, rand(50, 220), s, { wet: bile ? 2 : 1, drip: Math.random() < 0.6 ? 1 : 0 }); }
    }
    shards(p, n) { for (let i = 0; i < n && this.junk.length < 300; i++) { const a = rand(0, TAU), v = rand(30, 260); this.toss('ice', p[0] + rand(-5, 5), p[1] + rand(-5, 5), p[2] * rand(0.2, 1.4), Math.cos(a) * v, Math.sin(a) * v, rand(30, 200), rand(0.8, 2.4), { ice: 1 }); } }
    debris(name, x, y, z, n, pw, sc) { if (this.lvl() > 3) n = Math.ceil(n / 3); for (let i = 0; i < n && this.junk.length < 180; i++) { const a = rand(0, TAU), v = pw * rand(0.2, 1); this.toss(name, x + rand(-6, 6), y + rand(-6, 6), z + rand(0, 8), Math.cos(a) * v, Math.sin(a) * v, rand(40, 200), sc * rand(0.6, 1.5)); } }
    casing(x, y, z, a, k) { if (this.junk.length < 120 && this.lvl() < 4) { const v = rand(50, 100); this.toss('casing', x, y, z, Math.cos(a) * v, Math.sin(a) * v, rand(70, 130), k, { va: rand(-20, 20), vp: rand(-25, 25), vr: 0, brass: 1 }); } }
    // ---- guts: a string of points, one end may still be inside somebody
    gut(p, dir, pw, q, bile, k) { if (this.ropes.length > 14) return; const n = 13, L = 2.7 * k, x = new Float32Array(n * 3), o = new Float32Array(n * 3), c = Math.cos(dir), s = Math.sin(dir); for (let i = 0; i < n; i++) { const j = i * 3, u = i / n; x[j] = p[0] + c * i * 0.7 + rand(-1, 1); x[j + 1] = p[1] + s * i * 0.7 + rand(-1, 1); x[j + 2] = p[2] + rand(-1, 1); o[j] = x[j] - (c * pw * u + rand(-40, 40)) / 60; o[j + 1] = x[j + 1] - (s * pw * u + rand(-40, 40)) / 60; o[j + 2] = x[j + 2] - rand(20, 110) * u / 60; } let pin = -1; if (q) { let bd = 1e9; for (let i = 0; i < q.on.length; i++) if (q.on[i]) { const d = Math.hypot(q.x[i * 3] - p[0], q.x[i * 3 + 1] - p[1], q.x[i * 3 + 2] - p[2]); if (d < bd) { bd = d; pin = i; } } } this.ropes.push({ n, L, x, o, q: pin >= 0 ? q : null, pin, t: 0, r: 1.25 * k, bile, sd: Math.random() }); }

    blast(x, y, r, k) {                                  // everything lying about is thrown again
      this.blasts.push({ x, y, r: r * 1.25, k, t: 0 }); const f = (px, py, pz) => { const dx = px - x, dy = py - y, l = Math.hypot(dx, dy); if (l > r * 1.4) return null; const e = k * (1 - l / (r * 1.4)); return [dx / (l || 1) * e, dy / (l || 1) * e, e * 0.75]; };
      for (const q of this.rags) this.shove(q, (px, py, pz) => { const v = f(px, py, pz); return v && (q.big ? v.map((u) => u * 0.3) : v); }); for (const g of this.junk) { const v = f(g.x, g.y, g.z); if (v) { g.vx += v[0]; g.vy += v[1]; g.vz += v[2]; g.vp += rand(-9, 9); g.rest = 0; } }
      for (const g of this.ropes) for (let i = 0; i < g.n; i++) { const v = f(g.x[i * 3], g.x[i * 3 + 1], 0); if (v) { for (let c = 0; c < 3; c++) g.o[i * 3 + c] -= v[c] / 60; g.nap = false; } }
      this.S.wave(x, y, r * 1.1, Math.min(26, k * 0.06));
    }

    // ---- one tick
    wall(x, y, z, r, px, py, out) {                      // out of the walls again: true if it was in one
      const C = this.A.CELL, h = this.S.solid(Math.floor(x / C), Math.floor(y / C)); if (!h || z > h + r) return 0; if (z > h - 7) { out[2] = h + r; return 2; } const cx = Math.floor(x / C) * C, cy = Math.floor(y / C) * C, l = x - cx, t = y - cy, R = C - l, b = C - t; const free = (ax, ay) => !this.S.solid(Math.floor(x / C) + ax, Math.floor(y / C) + ay); let best = 1e9, ox = x, oy = y; if (l < best && free(-1, 0)) { best = l; ox = cx - 0.2; oy = y; } if (R < best && free(1, 0)) { best = R; ox = cx + C + 0.2; oy = y; } if (t < best && free(0, -1)) { best = t; ox = x; oy = cy - 0.2; } if (b < best && free(0, 1)) { best = b; ox = x; oy = cy + C + 0.2; } if (best > 1e8) { out[2] = h + r; return 2; } out[0] = ox; out[1] = oy; return 1;
    }
    tick(dt) {
      const S = this.S; dt = Math.min(dt, 1 / 30); const low = this.lvl() > 2, cap = low ? 18 : 40, most = low ? 8 : 20; let awake = 0; this.n = (this.n || 0) + 1; const W = this.w3 || (this.w3 = [0, 0, 0]);
      for (let i = 0; i < this.wet.length; i++) this.wet[i] *= 1 - dt * 0.03;
      let n = 0; for (const q of this.rags) {
        q.t += dt; if (q.fire > 0) { q.fire -= dt; q.char = Math.min(1, q.char + dt * 0.03); } else if (q.char > 0.5) q.char = Math.min(1, q.char + dt * 0.05); if (!q.nap && (q.t < 0.9 || awake < most || (n + this.n) % 3 === 0)) { this.solve(q, dt, W); awake++; }      // the fresh ones always, the settling ones as time allows
        const clean = S.fade > 0, hold = clean ? 0 : q.bit ? 7 : 16;      // at dawn the dead go to the ground at once, so the clean-up takes them too
        if ((q.nap && (q.t > hold || this.rags.length > cap)) || q.t > 40 || (clean && S.fade < 2)) { this.done.push(q); continue; } this.rags[n++] = q;
      } this.rags.length = n; for (let i = 0; i < n - cap - 8; i++) if (this.rags[i].t > 0.7) this.rags[i].t = 99;
      // the trampled: heavy feet push the dead about
      if (this.n % 5 === 0 && this.rags.length) for (const z of S.zs.values()) if (z.mv > 0.3) { const heavy = z.r > 20, R = z.r * (heavy ? 1 : 0.7), k = heavy ? 90 : 26; for (const q of this.rags) { if (q.t < 0.5 || Math.abs(q.x[q.k0 || 0] - z.x) > 70 || Math.abs(q.x[(q.k0 || 0) + 1] - z.y) > 70) continue; if (heavy || !q.nap) this.shove(q, (x, y, h) => { const dx = x - z.x, dy = y - z.y, l = Math.hypot(dx, dy); return l < R && h < 12 ? [dx / (l || 1) * k, dy / (l || 1) * k, 0] : null; }); } }
      // chunks
      n = 0; for (const g of this.junk) {
        g.t += dt; if (g.rest < 0.35) {
          g.vz -= GRAV * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; g.a += g.va * dt; g.p += g.vp * dt; g.r += g.vr * dt; if (g.drip && S.R.gore && Math.random() < dt * 34) S.bleed(g.x, g.y, g.z, 0, 1, 16, g.wet === 2);
          const px = g.x, py = g.y; W[0] = g.x; W[1] = g.y; W[2] = g.z; const w = this.wall(g.x, g.y, g.z, g.h, 0, 0, W); if (w === 1) { if (W[0] !== px) g.vx *= -0.35; else g.vy *= -0.35; if (g.wet && S.R.gore && Math.hypot(g.vx, g.vy) > 30) S.splash(g.x, g.y, g.z, g.sc * 1.7, g.wet === 2); g.x = W[0]; g.y = W[1]; }
          const fl = w === 2 ? W[2] : g.h; if (g.z < fl) { g.z = fl; const v = Math.hypot(g.vx, g.vy); if (g.wet && g.vz < -70 && S.R.gore) S.mark(0, g.x, g.y, g.sc * 3.2, rand(0, 6), S.ink(g.wet === 2), 0.85, 0.85); else if (g.wet && v > 45 && S.R.gore && Math.random() < 0.5) S.mark(6, g.x - g.vx * 0.03, g.y - g.vy * 0.03, g.sc * 1.1, Math.atan2(g.vy, g.vx), S.ink(g.wet === 2), 0.8, 0.85, 1.6 + v * 0.018); if (g.brass && g.vz < -60) g.va = rand(-20, 20); const b = g.wet ? 0.18 : g.brass ? 0.42 : 0.3; g.vz = g.vz < -30 ? -g.vz * b : 0; const f = g.wet ? 0.62 : 0.72; g.vx *= f; g.vy *= f; g.va *= 0.6; g.vp *= 0.45; g.vr *= 0.45; if (g.vz === 0 && v < 9) g.rest += dt * 4; }
        }
        if (g.rest >= 0.35 && g.t > (g.ice ? 4 : 1.4)) { if (g.ice) { g.sc -= dt * 0.8; if (g.sc < 0.2) continue; } else { this.done.push(g); continue; } } if (g.t > 12) continue; this.junk[n++] = g;
      } this.junk.length = n;
      n = 0; for (const g of this.ropes) { g.t += dt; if (!g.nap) this.string(g, dt, W); if ((g.nap || g.t > 9) && (g.t > 5 || S.fade > 0)) { this.done.push(g); continue; } this.ropes[n++] = g; } this.ropes.length = n;
      n = 0; for (const b of this.blasts) { b.t += dt; if (b.t < 0.2) this.blasts[n++] = b; } this.blasts.length = n;
      // stumps pump until there is nothing left
      n = 0; for (const j of this.jets) { j.t -= dt; const live = j.s ? !j.s.gone && !j.s.miss : j.q; if (j.t <= 0 || !live || !S.R.gore) continue; this.jets[n++] = j; const O = j.q ? j.q.out : j.s.last; if (!O || (j.q && (j.q.frost || j.q.char > 0.6))) continue; const T = j.q ? j.q.T : KIN.get(j.s.name), pb = j.own ? j.b : T.pa[j.b], J = (j.q || j.s).m.j[j.b], ax = T.dir[j.b], p = spot(O, pb, J), d = way(O, pb, j.own ? ax.map((v) => -v) : T.pa[j.b] >= 0 && T.of[pb] >= 0 ? nrm(sub(J, (j.q || j.s).m.j[pb])) : ax), beat = Math.max(0, Math.sin(j.t * 15)) ** 2, pw = (30 + 150 * beat) * j.k * Math.min(1, j.t); if (Math.random() < 0.35 + 0.65 * beat) S.jet(p, d, pw, 1 + (beat > 0.5) * 2, (j.q || j.s).bile, (j.q ? j.q.tar : j.s.type === 'tarborn')); } this.jets.length = n;
    }
    solve(q, dt, W) {
      const x = q.x, o = q.o, P = q.T.pts, S = this.S, sc = q.sc, N = q.on.length, k = Math.exp(-dt * (0.5 + Math.min(4, q.t * q.t * 0.4))), g = GRAV * dt * dt; let e = 0, m = 0;
      for (let i = 0; i < N; i++) if (q.on[i]) { const j = i * 3, vx = (x[j] - o[j]) * k, vy = (x[j + 1] - o[j + 1]) * k, vz = (x[j + 2] - o[j + 2]) * k; o[j] = x[j]; o[j + 1] = x[j + 1]; o[j + 2] = x[j + 2]; const l = Math.hypot(vx, vy, vz), c = l > 14 ? 14 / l : 1; x[j] += vx * c; x[j + 1] += vy * c; x[j + 2] += vz * c - g; }
      const st = 0.55 * Math.exp(-q.t * 7) + (q.frost > 0.4 ? 0.5 : 0); for (let it = 0; it < 7; it++) {
        for (const s of q.sticks) { const a = s[0] * 3, b = s[1] * 3, dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-3, L = s[2] * sc, t = l < L * s[3] ? L * s[3] : l > L * s[4] ? L * s[4] : l; if (t === l) continue; const f = (l - t) / l * 0.5 * s[5]; x[a] += dx * f; x[a + 1] += dy * f; x[a + 2] += dz * f; x[b] -= dx * f; x[b + 1] -= dy * f; x[b + 2] -= dz * f; }
        if (st > 0.02 && it < 3) for (const s of q.stiff) { const a = s[0] * 3, b = s[1] * 3, dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-3, f = (l - s[2]) / l * 0.5 * st; x[a] += dx * f; x[a + 1] += dy * f; x[a + 2] += dz * f; x[b] -= dx * f; x[b + 1] -= dy * f; x[b + 2] -= dz * f; }
        if (it < 3 && it !== 0) continue; for (let i = 0; i < N; i++) if (q.on[i]) { const j = i * 3, r = Math.min(P[i].r * sc * 0.8, 9); W[0] = x[j]; W[1] = x[j + 1]; W[2] = x[j + 2]; const w = x[j + 2] < 48 ? this.wall(x[j], x[j + 1], x[j + 2], r, 0, 0, W) : 0; if (w === 1) { if (it === 6 && q.t < 2.5 && S.R.gore && !q.frost && Math.hypot(x[j] - o[j], x[j + 1] - o[j + 1]) > 2.2) S.splash(x[j], x[j + 1], x[j + 2], rand(2, 4.4), q.bile); x[j] = W[0]; x[j + 1] = W[1]; } const fl = w === 2 ? W[2] : r; if (x[j + 2] < fl) { const hard = o[j + 2] - x[j + 2] > 2.6; x[j + 2] = fl; const fr = 0.42; o[j] += (x[j] - o[j]) * fr; o[j + 1] += (x[j + 1] - o[j + 1]) * fr; if (it === 6) { if (hard && S.R.gore && q.ooze > 0.3 && Math.random() < 0.4) S.mark(0, x[j], x[j + 1], rand(4, 9), rand(0, 6), S.ink(q.bile, q.tar), 0.8, 0.85); const v = Math.hypot(x[j] - o[j], x[j + 1] - o[j + 1]) / dt; if (v > 34 && q.ooze > 0.3 && S.R.gore && Math.random() < 0.16) S.mark(6, x[j], x[j + 1], r * 0.8, Math.atan2(x[j + 1] - o[j + 1], x[j] - o[j]), S.ink(q.bile, q.tar), 0.7, 0.85, 2 + v * 0.02); } } }
      }
      for (let i = 0; i < N; i++) if (q.on[i]) { const j = i * 3; e += Math.hypot(x[j] - o[j], x[j + 1] - o[j + 1], x[j + 2] - o[j + 2]); m++; if (q.k0 === undefined) q.k0 = j; } e /= m || 1;
      if (e < (q.bit ? 0.16 : 0.11) + q.t * 0.035) q.still += dt; else q.still = Math.max(0, q.still - dt); if (q.still > (q.bit ? 0.2 : 0.4) && q.t > 0.8) { q.nap = true; } this.shape(q);
      // it bleeds where it lies
      if (S.R.gore && q.ooze > 0.02 && q.t > 0.25 && !q.frost) { q.ooze -= dt * 0.24; const i = q.k0, a = (q.bit ? 0.18 : q.big ? 1 : 0.5) * q.ooze; if (x[i + 2] < 16 && Math.random() < 0.6) S.pour(x[i] + rand(-4, 4), x[i + 1] + rand(-4, 4), q.big ? 20 : q.bit ? 5 : 9, a * dt * 13, q.bile, q.tar); }
    }
    // points -> a matrix per bone
    shape(q) {
      const T = q.T, m = q.m, x = q.x, R = q.R, O = q.out, s = q.sc, P = T.pts; const flip = (v) => [v[0], -v[1], v[2]], at = (i) => [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]];
      for (let b = 0; b < T.n; b++) {
        const o = b * 12, r = b * 9; if (!q.keep.has(b)) continue; const h = T.how[b], pa = T.pa[b], kin = pa >= 0 && q.keep.has(pa);
        if (h[0] === 0) { if (!kin) continue; O.copyWithin(o, pa * 12, pa * 12 + 12); R.copyWithin(r, pa * 9, pa * 9 + 9); continue; }
        if (h[0] === 2 && q.on[h[2]] && q.on[h[3]] && q.on[h[4]]) { const c = at(h[1]), basis = (a, d) => { const u = nrm(a), w = nrm(crs(u, d)), v = crs(w, u); return [u, v, w]; }, A = basis(flip(sub(P[h[2]].p, P[h[1]].p)), flip(sub(P[h[3]].p, P[h[4]].p))), B = basis(sub(at(h[2]), c), sub(at(h[3]), at(h[4]))); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[r + i * 3 + j] = B[0][i] * A[0][j] + B[1][i] * A[1][j] + B[2][i] * A[2][j]; }
        else { let e = h[0] === 1 ? h[2] : -1; if (e < 0 || !q.on[e]) { e = -1; for (let i = 2; i < h.length; i++) if (q.on[h[i]]) { e = h[i]; break; } } if (kin) R.copyWithin(r, pa * 9, pa * 9 + 9); if (e >= 0) { const w0 = turn(R, r, nrm(flip(sub(P[e].p, P[h[1]].p)))); minrot(R, r, R, r, w0, nrm(sub(at(e), at(h[1])))); } }
        const j = m.j[b], c = at(h[1]); for (let i = 0; i < 3; i++) { O[o + i * 4] = R[r + i * 3] * s; O[o + i * 4 + 1] = -R[r + i * 3 + 1] * s; O[o + i * 4 + 2] = R[r + i * 3 + 2] * s; O[o + i * 4 + 3] = c[i] - (O[o + i * 4] * j[0] + O[o + i * 4 + 1] * j[1] + O[o + i * 4 + 2] * j[2]); }
      }
      // whatever is not part of it shrinks into the cut
      for (let b = 0; b < T.n; b++) if (!q.keep.has(b)) { let a = T.pa[b], c = b; while (a >= 0 && !q.keep.has(a)) { c = a; a = T.pa[a]; } const p = a >= 0 ? spot(O, a, m.j[c]) : spot(O, q.top, m.j[q.top]), o = b * 12; O.fill(0, o, o + 12); O[o + 3] = p[0]; O[o + 7] = p[1]; O[o + 11] = p[2]; }
    }
    string(g, dt, W) {
      const x = g.x, o = g.o, n = g.n, k = Math.exp(-dt * 1.2), gr = GRAV * dt * dt; let e = 0; for (let i = 0; i < n; i++) { const j = i * 3; for (let c = 0; c < 3; c++) { const v = clamp((x[j + c] - o[j + c]) * k, -9, 9); o[j + c] = x[j + c]; x[j + c] += v - (c === 2 ? gr : 0); } }
      for (let it = 0; it < 6; it++) { if (g.q) { const p = g.pin * 3; x[0] = g.q.x[p]; x[1] = g.q.x[p + 1]; x[2] = g.q.x[p + 2]; } for (let i = 0; i + 1 < n; i++) { const a = i * 3, b = a + 3, dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], l = Math.hypot(dx, dy, dz) || 1e-3, f = (l - g.L) / l * 0.5; x[a] += dx * f; x[a + 1] += dy * f; x[a + 2] += dz * f; x[b] -= dx * f; x[b + 1] -= dy * f; x[b + 2] -= dz * f; } for (let i = 0; i + 2 < n; i++) { const a = i * 3, b = a + 6, dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], l = Math.hypot(dx, dy, dz) || 1e-3, m = g.L * 1.25; if (l < m) { const f = (l - m) / l * 0.3; x[a] += dx * f; x[a + 1] += dy * f; x[a + 2] += dz * f; x[b] -= dx * f; x[b + 1] -= dy * f; x[b + 2] -= dz * f; } }
        for (let i = 0; i < n; i++) { const j = i * 3; W[0] = x[j]; W[1] = x[j + 1]; W[2] = x[j + 2]; const w = it === 5 ? this.wall(x[j], x[j + 1], x[j + 2], g.r, 0, 0, W) : 0; if (w === 1) { x[j] = W[0]; x[j + 1] = W[1]; } const fl = w === 2 ? W[2] : g.r * 0.9; if (x[j + 2] < fl) { x[j + 2] = fl; o[j] += (x[j] - o[j]) * 0.4; o[j + 1] += (x[j + 1] - o[j + 1]) * 0.4; } } }
      for (let i = 0; i < n * 3; i++) e += Math.abs(x[i] - o[i]); if (e / n < 0.09 && g.t > 1) g.nap = true; if (this.S.R.gore && g.t < 2.5 && Math.random() < dt * 14) { const i = (Math.random() * n | 0) * 3; if (x[i + 2] < 4) this.S.pour(x[i], x[i + 1], 4, 0.16, g.bile); }
    }

    // ---- drawing: put(pass, name, matrix or bones, count, tint, fx..., ext)
    stump(put, O, T, m, pb, b, sg, sc, frost, bile) { const J = m.j[b], p = spot(O, pb, J), pj = T.pa[b] >= 0 ? sub(J, m.j[T.pa[b]]) : T.dir[b]; let d = sg > 0 ? (Math.hypot(...pj) > 1 && !/thigh/.test(m.b[b]) ? nrm(pj) : T.dir[b]) : T.dir[b].map((v) => -v); d = way(O, pb, d); const r = T.cut[b] * sc * 1.04; put(bile ? 'capg' : 'cap', stand(this.cap, [p[0] + d[0] * r * 0.12, p[1] + d[1] * r * 0.12, p[2] + d[2] * r * 0.12], d, r, r, b * 1.7), frost); }
    each(g, put) {      // one loose thing or one string
      if (g.L) { const x = g.x; for (let i = 0; i + 1 < g.n; i++) { const a = i * 3, d = [x[a + 3] - x[a], x[a + 4] - x[a + 1], x[a + 5] - x[a + 2]], l = Math.hypot(...d) || 1, r = g.r * (0.86 + 0.28 * Math.sin(i * 1.9 + g.sd * 9)); put(g.bile ? 'gutg' : 'gut', stand(this.mt, [x[a] + d[0] / 2, x[a + 1] + d[1] / 2, x[a + 2] + d[2] / 2], [d[0] / l, d[1] / l, d[2] / l], r, l * 0.62, i * 0.9 + g.sd), 0); } return; }
      this.A.place(g.x, g.y, g.z, g.a, g.sc, g.p, g.r); put(g.name, this.A.B, g.ice ? 0.7 : 0);
    }
  }
  root.LLGORE = { learn, Gore, KIN, spot, way, stand, GUNS };
})(window);
