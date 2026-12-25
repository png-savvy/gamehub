// Action, acted out. The story names a move (`play`), the engine says how it is going, and this file moves the puppets:
//   go    while the players pull or hold still: M.u is how far they have got (0..1), so the stage answers every tap
//   ok / fail   what comes of it. A beat only has `go`, and runs by the clock.
// M.t is seconds since the move began, M.p seconds since its phase began, M.k = M.t against the time it has.
import { T, card, piece, rect, disc, halo } from './paper.js';
import { suitcase } from './puppets.js';
import { magicTrunk, loco, carriage } from './sets.js';

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)),
  mix = (a, b, k) => a + (b - a) * k,
  RIDE = 2.4; // how fast the platform slides away behind a leaving train

// flying snow, or steam: thrown once and left to fall
class Puffs extends T.Group {
  constructor() {
    super();
    const map = halo(1, '#fff').material.map;
    for (let i = 0; i < 90; i++) {
      const s = new T.Sprite(new T.SpriteMaterial({ map, color: '#eef3ff', transparent: true, depthWrite: false, opacity: 0 }));
      s.life = 0;
      this.add(s);
    }
    this.i = 0;
  }
  throw(n, x, y, z, vx, vy, spread = 1, size = 0.5) {
    while (n--) {
      const s = this.children[this.i++ % this.children.length],
        r = () => Math.random() - 0.5;
      s.position.set(x + r() * spread, y + r() * spread * 0.6, z + r() * 0.4);
      Object.assign(s, { life: 1, vx: vx + r() * 3 * spread, vy: vy + r() * 2.4 * spread });
      s.scale.setScalar(size * (0.5 + Math.random()));
    }
  }
  tick(dt) {
    for (const s of this.children) {
      if (s.life <= 0) continue;
      s.life -= dt * 0.75;
      s.vy -= dt * 5;
      s.position.x += s.vx * dt;
      s.position.y += s.vy * dt;
      s.scale.multiplyScalar(1 + dt * 0.7);
      s.material.opacity = Math.max(0, s.life) * 0.85;
    }
  }
}
const officer = () =>
  card(0.8, 1.95, 420, (g) => {
    piece(g, rect(-13, -40, 11, 40, 2), '#161b30', { edge: 2 });
    piece(g, rect(3, -40, 11, 40, 2), '#161b30', { edge: 2 });
    piece(g, 'M-20 -146Q0 -156 20 -146L25 -34L-25 -34Z', '#2f3a63', { edge: 3 });
    piece(g, 'M8 -140L20 -138L38 -100L32 -92L10 -112Z', '#28325a', { edge: 2 });
    piece(g, rect(-23, -96, 46, 6), '#11152a', { lift: 0.6 });
    for (const y of [-132, -118, -104]) piece(g, disc(0, y, 2), '#d9a94e', { lift: 0.4 });
    piece(g, disc(0, -162, 11, 13), '#d9a27e', { edge: 2 });
    piece(g, 'M-14 -168L15 -168L18 -163L-13 -163Z', '#11152a', { edge: 2 });
    piece(g, 'M-16 -170Q0 -188 17 -170Z', '#2f3a63', { edge: 2 });
  });
const door = () =>
  card(1.35, 2.25, 300, (g) => {
    piece(g, rect(0, -224, 132, 224), '#7f3f2a', { edge: 4, edgeColor: 'rgba(255,200,130,.6)' });
    piece(g, rect(18, -206, 96, 100, 5), '#a2583a', { edge: 3 });
    piece(g, rect(24, -200, 84, 88, 3), '#ffc77a', { lift: 0 });
    piece(g, rect(18, -88, 96, 70, 4), '#6d3324', { edge: 3 });
    piece(g, rect(116, -112, 8, 22, 2), '#e0b45c', { lift: 1 });
  }, { ax: 0, puff: 0.6 });
const line = () => {
  const m = card(1, 0.05, 300, (g) => piece(g, rect(-50, -4, 100, 3), '#c9a56a', { edge: 1 }), { ax: 0.5, ay: 0.03, cast: false });
  return m;
};
const engine = () => {
  const e = new T.Group();
  e.add(...loco(150));
  const l = halo(3, '#ffd890', 1);
  l.position.set(3.15, 1.7, 0.1);
  e.add(l);
  return e;
};
const v3 = new T.Vector3();

export class Move {
  constructor(stage, play) {
    Object.assign(this, { stage, name: play.name, id: play.id, ms: play.ms, t: 0, p: 0, u: 0, phase: 'go', done: {}, bits: {}, from: {} });
    this.puffs = new Puffs();
    stage.scene.add(this.puffs);
    this.mark();
  }
  // everybody's place when a phase begins, for walk() to start from
  mark() {
    for (const [n, a] of Object.entries(this.stage.actors)) this.from[n] = a.position.clone();
  }
  turn(phase) {
    if (phase === this.phase) return;
    this.phase = phase;
    this.p = 0;
    this.mark();
  }
  tick(dt) {
    this.dt = dt;
    this.t += dt;
    this.p += dt;
    this.k = Math.min(1, this.t / (this.ms / 1000));
    const was = this.u;
    this.u += ((this.phase === 'go' ? this.stage.effort || 0 : this.u) - this.u) * Math.min(1, dt * 7);
    this.slack = this.u > was + dt * 0.02 ? 0 : Math.min(1, (this.slack || 0) + dt * 1.4); // nobody is pulling
    this.puffs.tick(dt);
    this.w = this.ms / 1000;
    MOVES[this.name]?.(this, this.stage.set);
    this.first = true;
  }
  end() {
    this.stage.scene.remove(this.puffs, ...Object.values(this.bits));
    for (const a of Object.values(this.stage.actors)) a.rotation.z = 0; // whoever was falling stands up again
    this.reset?.();
  }
  // ---- words the moves are written in
  has(who) {
    return this.stage.actors[who]?.visible;
  }
  act(who, o) {
    if (this.has(who)) this.stage.actors[who].act(o);
  }
  at(who, x, y = 0, z = 0) {
    const a = this.stage.actors[who];
    if (a?.visible) (a.position.set(x, y, z), (a.goal = { x, y, z }));
  }
  // through these marks, [seconds, x, y, z, hop], from wherever they stood when the phase began
  walk(who, marks, p = this.p) {
    const f = this.from[who];
    if (!f || !this.has(who)) return;
    let a = [0, f.x, f.y, f.z];
    for (const b of marks) {
      if (p <= b[0]) {
        const k = b[4] ? Math.max(0, (p - a[0]) / (b[0] - a[0])) : ease((p - a[0]) / (b[0] - a[0]));
        return this.at(who, mix(a[1], b[1], k), mix(a[2], b[2], k) + (b[4] || 0) * 4 * k * (1 - k), mix(a[3], b[3], k));
      }
      a = b;
    }
    this.at(who, a[1], a[2], a[3]);
  }
  bit(name, make) {
    if (!this.bits[name]) this.stage.scene.add((this.bits[name] = make()));
    return this.bits[name];
  }
  once(name, when, f) {
    if (when && !this.done[name]) ((this.done[name] = true), f());
  }
  hit(sound, shake = 1) {
    this.stage.sound?.(sound);
    this.stage.shake = Math.max(this.stage.shake, shake);
  }
  every(name, sec, f) {
    const n = Math.floor(this.t / sec);
    if (n !== this.done[name]) ((this.done[name] = n), f());
  }
  cam(x, y, d, tight = 0.3) {
    const s = this.stage;
    Object.assign(s.aim, { x, y, d, focus: d, tight });
    if (!this.first) (Object.assign(s.eye, s.aim), (s.shotT = 0));
  }
  hand(who, far) {
    const a = this.stage.actors[who];
    return (far ? a.far : a.near).fore.hand.getWorldPosition(v3).clone();
  }
  rope(a, b) {
    const r = this.bit('rope', line);
    r.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, Math.max(a.z, b.z) + 0.05);
    r.rotation.z = Math.atan2(b.y - a.y, b.x - a.x);
    r.scale.x = Math.hypot(b.x - a.x, b.y - a.y);
  }
}

// Emil runs beside the train. Every pull brings him nearer the door; when it slackens, he falls behind.
const chase = (M) => {
  const x = mix(-3.0, -1.85, M.u) - M.slack * 0.12 + Math.sin(M.t * 5) * 0.05;
  M.act('EMIL', { run: 1, f: 1, pose: 'reach', mood: 'afraid' });
  M.at('EMIL', x, Math.abs(Math.sin(M.t * 11)) * 0.05, -0.35);
  M.act('ADA', { f: -1, pose: 'reach', mood: 'afraid' });
  M.at('ADA', -0.95 - M.u * 0.12, 0.28, -0.75);
  M.cam(-1.55, 1.12, 4.7 - M.u * 0.7);
  M.stage.shake = Math.max(M.stage.shake, 0.12);
};
// The snow line's own pieces go back where they were when the move is over.
const snowline = (M, set) => {
  const { train, drifts, fence } = set.parts;
  if (!M.reset) {
    const was = [train, fence, ...drifts].map((o) => [o, o.position.clone(), o.rotation.z]);
    M.reset = () => was.forEach(([o, p, r]) => (o.position.copy(p), (o.rotation.z = r), o.scale.set(1, 1, 1)));
    M.x0 = train.position.x;
  }
  return { train, drifts, fence };
};
const sink = (parts, k, slide = 0) => {
  parts.drifts.forEach((d, i) => ((d.scale.y = Math.max(0.05, 1 - k)), (d.position.x = [5.0, 4.4][i] + slide * k)));
  parts.fence.position.y = 2.9 - k * 3;
  parts.fence.rotation.z = -k * 0.9;
};

const MOVES = {
  haul: (M) => {
    if (M.phase === 'go') return chase(M);
    const lost = M.phase === 'fail';
    M.cam(-1.2, 1.2, 3.9);
    M.walk('EMIL', [[0.3, -1.9, 0, -0.35], [0.85, -0.95, 0.28, -0.7, 0.45], [1.2, -0.85, 0.28, -0.7]]);
    M.walk('ADA', [[0.5, -0.8, 0.28, -0.75], [1.1, -0.2, 0.28, -0.78]]);
    M.act('EMIL', { f: 1, run: M.p < 0.85, pose: M.p < 0.9 ? 'reach' : lost ? 'plead' : 'rest', mood: M.p < 1.3 ? 'afraid' : lost ? 'shock' : 'warm', carry: !lost });
    M.act('ADA', { f: -1, pose: M.p < 1.1 ? 'reach' : 'rest', mood: M.p < 1.3 ? 'afraid' : 'tired' });
    M.once('land', M.p > 0.85, () => M.hit('thud', 0.8));
    if (!lost) return;
    // the case hits the edge of the step, and the platform takes it away
    const c = M.bit('case', suitcase), t = Math.max(0, M.p - 0.35);
    c.visible = M.p > 0.35;
    c.position.set(-1.6 - t * 0.5 - Math.max(0, t - 0.45) * RIDE, Math.max(0.02, 0.75 + t * 1.1 - t * t * 5), 0.05);
    c.rotation.z = t < 0.62 ? t * 5 : 3.1;
    if (M.p > 1.4 && M.p < 3.4) M.cam(-2.1, 0.9, 4.6);
  },
  toss: (M) => {
    if (M.phase === 'go') return chase(M);
    const got = M.phase === 'ok', c = M.bit('case', suitcase), p = M.p;
    M.act('ADA', { f: -1, pose: p < 2.2 ? 'reach' : 'rest', mood: p < 1 ? 'afraid' : 'shock' });
    // the case first
    if (got) {
      const k = ease(p / 0.7);
      c.position.set(mix(M.from.EMIL.x + 0.5, -1.25, k), mix(0.75, 1.0, k) + 1.4 * k * (1 - k), -0.3);
      c.rotation.z = Math.sin(k * 3.1) * 0.5;
      M.once('got', p > 0.65, () => M.hit('thud', 0.4));
    } else {
      const t = p;
      c.position.set(M.from.EMIL.x + 0.6 + Math.min(t, 0.5) * 0.6 - Math.max(0, t - 0.5) * RIDE, Math.max(0.02, 0.8 + t * 1.4 - t * t * 5), 0);
      c.rotation.z = Math.min(t, 0.6) * 5.2;
      M.once('lost', p > 0.6, () => M.hit('thud', 0.8));
    }
    // then him: he stops running, and the train does not
    const x = M.from.EMIL.x - Math.max(0, p - 0.8) * 0.62;
    // the platform lamp he is caught under
    const l = M.bit('light', () => new T.PointLight('#ffbf7a', 9, 7, 1.2));
    l.position.set(x + 0.4, 2.3, 1.5);
    M.act('EMIL', { f: 1, run: p < 0.9, pose: p < 1.6 ? 'reach' : 'rest', mood: p < 2.2 ? 'afraid' : 'sad', carry: false });
    M.at('EMIL', x, 0, -0.35);
    for (const [i, s] of [-1, 1].entries()) {
      const o = M.bit('police' + i, officer), near = ease((p - 1.2 - i * 0.25) / 1.3);
      o.position.set(x + s * 0.36 - (1 - near) * 3.4, Math.abs(Math.sin(p * 10 + i)) * 0.05 * (1 - near), -0.42 + i * 0.16);
      o.scale.x = -s;
    }
    M.once('hands', p > 2.4, () => M.hit('thud', 0.35));
    const back = ease((p - 1.1) / 1.6);
    M.cam(mix(-1.55, x + 0.35, back), 1.15, mix(4.2, 4.0 + Math.max(0, p - 3) * 0.7, back));
  },
  leap: (M) => {
    const run = (who, t0, land) => {
      const t = M.t - t0, on = t > 2.1;
      M.act(who, { f: 1, run: !on, pose: on ? 'rest' : 'reach', mood: on ? 'tired' : 'stern' });
      M.walk(who, [[t0 + 1.5, -2.2, 0, -0.3], [t0 + 2.1, land, 0.28, -0.75, 0.5]], M.t);
      M.once(who, on, () => M.hit('thud', 0.7));
    };
    run('DAHL', 0, -0.75);
    run('JANEK', 1.0, -1.35);
    if (M.t > 2.2 && M.t < 3.3) M.act('DAHL', { f: -1, pose: 'reach', mood: 'stern' }); // he holds out a hand to the corporal
    M.cam(mix(-2.6, -1.3, ease(M.t / 2)), 1.2, 5.1 - M.t * 0.2);
  },
  hush: (M) => {
    // he walks along the other side of the wall, stops right behind her, and listens
    const T0 = M.ms / 1000, caught = M.phase === 'fail';
    let x = M.t < T0 * 0.35 ? mix(2.2, 0.62, ease(M.t / (T0 * 0.35))) : 0.62;
    if (M.phase === 'ok') x = mix(0.62, 2.6, ease((M.p - 0.3) / 2.6));
    if (caught) x = mix(0.62, 0.5, ease(M.p));
    const walking = M.phase === 'ok' ? M.p > 0.3 && M.p < 2.8 : M.phase === 'go' && M.t < T0 * 0.35;
    M.at('DAHL', x, walking ? Math.abs(Math.sin(M.t * 4)) * 0.03 : 0, -1.45);
    M.act('DAHL', { f: M.phase === 'ok' && M.p > 0.3 ? 1 : -1, pose: 'behind', mood: 'stern' });
    if (walking) M.every('step', 0.75, () => M.hit('step', 0));
    const shiver = M.phase === 'go' ? 0.004 + M.slack * 0.02 : caught ? 0.012 : 0;
    M.at('PIA', Math.sin(M.t * 31) * shiver, 0, 0);
    M.act('PIA', { pose: M.phase === 'ok' && M.p > 1.6 ? 'rest' : 'ears', mood: caught ? 'shock' : M.phase === 'ok' && M.p > 1.6 ? 'tired' : 'afraid' });
    M.once('bump', caught, () => M.hit('knock', 0.6));
    M.cam(0.12, 1.0, caught ? 1.75 : 2.5 - Math.min(0.6, M.t * 0.07), 0.5);
  },
  brace: (M) => {
    const d = M.bit('door', door), fail = M.phase === 'fail';
    // 0 shut, 1 flung open. He throws himself at it every second or so
    const shove = Math.max(0, Math.sin(M.t * 4.2)) ** 3;
    let open = M.phase === 'go' ? Math.max(0.05, 0.62 - M.u * 0.55 + shove * 0.16 + M.slack * 0.08) : fail ? mix(0.6, 1.3, ease(M.p / 0.35)) : mix(0.3, 0, ease(M.p / 0.18)) + (M.p > 0.6 && M.p < 3 ? shove * 0.03 : 0);
    d.position.set(0.25, 0, -0.85);
    d.rotation.y = -Math.PI / 2 - open * 0.95;
    const edge = 0.25 - Math.sin(open * 0.95) * 1.2;
    if (M.phase === 'go') {
      M.every('shove', 1.5, () => M.hit('knock', 0.5));
      M.act('ADA', { f: 1, pose: 'reach', mood: 'afraid' });
      M.at('ADA', edge - 0.62, 0, 0.12);
      M.act('DAHL', { f: -1, pose: 'reach', mood: 'angry' });
      M.at('DAHL', 0.92 - open * 0.35, 0, -0.2);
    } else if (fail) {
      M.once('burst', true, () => M.hit('boom', 1));
      M.act('ADA', { f: 1, pose: M.p < 0.8 ? 'ears' : 'rest', mood: 'afraid' });
      M.walk('ADA', [[0.5, -1.5, 0, 0.2]]);
      M.act('DAHL', { f: -1, pose: M.p < 0.7 ? 'reach' : 'behind', mood: 'stern' });
      M.walk('DAHL', [[0.8, 0.8, 0, 0.1], [2.4, 0.15, 0, 0.25]]);
    } else {
      M.once('shut', M.p > 0.15, () => M.hit('door', 1));
      M.once('again', M.p > 1.5, () => M.hit('knock', 0.6));
      M.once('more', M.p > 2.8, () => M.hit('knock', 0.4));
      M.act('ADA', { f: 1, pose: M.p < 1.1 ? 'reach' : 'rest', mood: M.p < 1.6 ? 'afraid' : 'tired' });
      M.walk('ADA', [[0.2, -0.35, 0, 0.12], [1.1, -0.35, 0, 0.12], [2.2, -0.85, 0, 0.15]]);
      M.at('DAHL', 0.95, 0, -0.3);
    }
    M.cam(-0.25, 1.2, 4.4 - M.u * 0.4);
  },
  dig: (M, set) => {
    const parts = snowline(M, set), go = M.phase === 'go',
      k = go ? M.u * 0.7 : M.phase === 'ok' ? mix(0.6, 0.97, ease(M.p / 1.2)) : mix(M.u * 0.7, 0.9, ease(M.p / 4));
    sink(parts, k);
    const busy = go || M.phase === 'fail' || M.p < 0.9, speed = go ? 5 + (1 - M.slack) * 5 : 6;
    for (const [i, who] of ['ADA', 'ODILE', 'JANEK', 'DAHL'].entries()) {
      if (!M.has(who)) continue;
      const s = Math.sin(M.t * speed + i * 1.9);
      M.act(who, { f: 1, pose: busy ? (s > 0 ? 'reach' : 'lamp') : 'raise', mood: busy ? 'tired' : 'warm' });
      const h = [-0.75, 0.25, 1.35, 1.35][i];
      M.at(who, h + (busy ? s * 0.07 : 0), 0, i === 1 ? 0.25 : 0);
      if (busy && (!go || M.slack < 0.6)) M.every('dig' + who, 6.28 / speed, () => M.puffs.throw(5, h + 0.75, 0.6, 0.1, -1.2, 2.8, 0.35, 0.32));
    }
    M.once('through', M.phase === 'ok' && M.p > 1, () => (M.hit('whistle', 0.4), M.puffs.throw(40, 3.2, 1.4, -0.6, 0, 2, 2.4, 0.8)));
    if (!go) parts.train.position.x = M.x0 + ease((M.p - (M.phase === 'ok' ? 1.4 : 3)) / 3) * 2.4;
    M.cam(go ? 0.9 : 1.5, 1.35, go ? 5.6 : 6.3, 0.1);
  },
  ram: (M, set) => {
    const parts = snowline(M, set), tr = parts.train.position, go = M.phase === 'go';
    if (go) {
      // she backs up and builds steam: the steadier the hand, the more of it
      tr.x = M.x0 - ease(M.k * 1.2) * 2.2 + Math.sin(M.t * 23) * 0.012 * (1 + M.u * 3);
      M.act('BRUNO', { f: 1, pose: 'reach', mood: 'stern' });
      M.act('ADA', { f: 1, pose: 'rest', mood: 'afraid' });
      M.at('BRUNO', -0.55 + Math.sin(M.t * 27) * M.slack * 0.02, 0, 0.3);
      M.at('ADA', -1.35, 0, 0.1);
      if (M.u > 0.1) M.every('steam', Math.max(0.12, 0.5 - M.u * 0.4), () => M.puffs.throw(3, tr.x + 2.3, 3.1, -1.6, -0.6, 2.6, 0.4, 0.6));
      M.stage.shake = Math.max(M.stage.shake, M.u * 0.22 + M.slack * 0.12);
      return M.cam(0.2, 1.45, 6.4 - M.u * 0.7, 0.1);
    }
    // the picture leaves the cab: from here it is one engine and one wall of snow
    for (const n of ['ADA', 'BRUNO']) if (M.has(n)) M.stage.actors[n].visible = false;
    const crash = (at) => (M.hit('boom', 1.6), M.puffs.throw(80, at, 1.6, -0.9, 2, 4.4, 3, 1.1));
    if (M.phase === 'ok') {
      tr.x = M.x0 - 2.2 + ease(M.p / 0.5) * 0.6 + Math.max(0, M.p - 0.35) ** 2 * 5.5;
      M.once('go', true, () => M.hit('whistle', 0.3));
      M.once('crash', M.p > 1.1, () => crash(2.9));
      M.once('crash2', M.p > 1.5, () => M.puffs.throw(60, 5, 1.8, -0.6, 3, 4, 3, 1.2));
      sink(parts, ease((M.p - 1.05) / 0.5) * 0.96, 2);
    } else {
      // once, and stuck; back; and again
      const p = M.p;
      const x = p < 1 ? mix(-2.2, 1.1, (p) ** 2) : p < 1.7 ? 1.1 : p < 2.9 ? mix(1.1, -2, ease((p - 1.7) / 1.2)) : -2 + (p - 2.9) ** 2 * 5;
      tr.x = M.x0 + x;
      M.once('one', p > 0.95, () => crash(2.6));
      M.once('two', p > 3.75, () => crash(3));
      sink(parts, p < 0.95 ? 0 : p < 3.7 ? 0.3 : 0.3 + ease((p - 3.7) / 0.5) * 0.66, 1.5);
    }
    M.cam(mix(0.8, 2.2, ease(M.p / 2)), 1.7, 7.6, 0);
  },
  rope: (M, set) => {
    const parts = snowline(M, set), go = M.phase === 'go';
    M.act('ADA', { f: 1, pose: 'reach', mood: 'afraid' });
    if (go) {
      // the drift is going under him, and the rope is the only thing that is not
      const slip = M.k * 0.75 + Math.sin(M.t * 9) * 0.02;
      sink(parts, slip * 0.3, 1.2);
      M.at('ADA', -0.75 - M.u * 0.45 + Math.sin(M.t * 8) * 0.02, 0, 0.1);
      M.act('EMIL', { f: -1, pose: 'reach', mood: 'afraid' });
      M.at('EMIL', 2.6 - M.u * 1.15, 1.35 - slip * 0.75 + M.u * 0.1, -0.75);
      M.every('fall', 0.45, () => M.puffs.throw(4, 2.6 + Math.random() * 1.6, 1.7, -0.6, 0.4, 0.4, 0.8, 0.5));
      M.stage.shake = Math.max(M.stage.shake, 0.1 + M.k * 0.2);
    } else {
      M.once('slide', true, () => (M.hit('boom', 1.6), M.puffs.throw(80, 3, 1.6, -0.5, 1, 2.6, 3, 1.1)));
      sink(parts, ease(M.p / 0.9) * 0.93, 2.4);
      if (M.phase === 'ok') {
        M.walk('EMIL', [[0.7, 0.75, 0, 0.1, 0.35], [1.2, 0.55, 0, 0.1]]);
        M.walk('ADA', [[0.6, -1.1, 0, 0.1], [1.6, -0.25, 0, 0.1]]);
        M.act('EMIL', { f: -1, pose: M.p < 1.8 ? 'reach' : 'rest', mood: M.p < 1.8 ? 'afraid' : 'warm' });
        M.act('ADA', { f: 1, pose: M.p < 2 ? 'reach' : 'rest', mood: M.p < 2 ? 'afraid' : 'warm' });
        M.once('land', M.p > 0.7, () => (M.hit('thud', 0.7), M.puffs.throw(20, 0.8, 0.2, 0.2, 0, 1.8, 0.8, 0.4)));
      } else {
        M.walk('EMIL', [[0.9, 3.2, -2.4, -0.95]]);
        M.walk('ADA', [[1.6, -0.75, 0, 0.1], [4, 0.1, 0, 0.1]]);
        M.act('ADA', { f: 1, pose: M.p < 3 ? 'reach' : 'rest', mood: M.p < 1.5 ? 'afraid' : 'shock' });
        if (M.p > 0.95) M.stage.actors.EMIL.visible = false;
      }
    }
    // the rope: tight while there is somebody on it, and then only lying on the snow
    if (M.has('EMIL')) M.rope(M.hand('ADA'), M.hand('EMIL', true));
    else {
      const h = M.hand('ADA');
      M.rope(h, { x: h.x + mix(2.4, 0.9, ease((M.p - 1) / 2.4)), y: 0.06, z: h.z });
    }
    if (M.phase === 'ok' && M.p > 2) M.bits.rope.visible = false;
    M.cam(go ? 0.85 : M.phase === 'ok' ? 0.4 : 0.8, go ? 1.68 : 1.4, go ? 6.3 - M.u * 0.5 : 5.4, 0.1);
  },
  climb: (M, set) => {
    const parts = snowline(M, set), t = M.t, off = t > 3;
    M.act('JANEK', { f: off ? -1 : 1, pose: off ? (t > 3.8 ? 'raise' : 'rest') : Math.sin(t * 9) > 0 ? 'raise' : 'reach', mood: off ? 'warm' : 'afraid' });
    M.at('JANEK', mix(0.6, 2.1, ease(t / 1.6)), mix(0, 1.3, ease(t / 1.6)) * (1 - ease((t - 3) / 0.7)), -0.75);
    M.act('ADA', { f: 1, pose: off ? 'rest' : 'ears', mood: 'worry' });
    if (t > 1.6 && !off) M.every('cut', 0.7, () => (M.hit('knock', 0.3), M.puffs.throw(6, 2.6, 2, -0.6, 0, 1.6, 0.6, 0.4)));
    M.once('slide', off, () => (M.hit('boom', 1.5), M.puffs.throw(80, 3.6, 1.6, -0.5, 2, 2.6, 3, 1.1)));
    sink(parts, ease((t - 3) / 1) * 0.93, 2.6);
    M.cam(1.0, off ? 1.4 : 1.75, off ? 5.6 : 6.6, 0.1);
  },
  dash: (M) => {
    // forty steps. Every tap is a step; when it slackens, he gets nearer
    const go = M.phase === 'go', x = go ? mix(-1.6, 0.55, M.u) : M.phase === 'ok' ? mix(0.55, 1.5, ease(M.p / 0.7)) : mix(M.x ?? 0, 0.75, ease(M.p / 0.6)), run = go || M.p < 0.7, bob = run ? Math.abs(Math.sin(M.t * 9)) * 0.06 : 0;
    if (go) M.x = x;
    M.act('ADA', { f: 1, run, pose: run ? 'reach' : 'rest', mood: 'afraid' });
    M.at('ADA', x - (M.phase === 'fail' ? 0.4 : 0), bob, 0.1);
    M.act('PIA', { f: 1, run, pose: run ? 'plead' : 'rest', mood: 'afraid' });
    M.at('PIA', x + 0.4, bob, 0.16);
    M.act('DAHL', { f: 1, run, pose: 'reach', mood: 'angry' });
    M.at('DAHL', M.phase === 'fail' ? mix(x - 1.2, x - 0.85, ease(M.p / 0.5)) : x - 1.0 - M.u * 0.5 + M.slack * 0.25, bob * 0.8, -0.15);
    M.act('MARTA', { f: -1, pose: 'reach', mood: 'afraid' });
    if (run) M.every('feet', 0.35, () => M.hit('step', 0.12));
    M.once('grab', M.phase === 'fail' && M.p > 0.5, () => M.hit('thud', 1));
    M.cam(x + 0.5, 1.15, 4.7 - M.u * 0.4, 0.3);
  },
  roll: (M) => {
    const tr = M.bit('trunk', magicTrunk), k = M.phase === 'go' ? (M.r = ease(M.u) * 0.72) : M.phase === 'ok' ? mix(M.r || 0, 1, ease(M.p / 2)) : M.r || 0, still = M.phase === 'fail';
    tr.position.set(mix(-0.9, 1.5, k), still ? Math.max(0, Math.sin(M.p * 16)) * 0.09 * Math.max(0, 1 - M.p) : Math.abs(Math.sin(M.t * 6)) * 0.012, 0.35);
    tr.rotation.z = Math.sin(M.t * (still ? 30 : 6)) * (still ? 0.05 * Math.max(0, 1 - M.p) : 0.012 + M.slack * 0.012);
    M.act('ODILE', { f: 1, pose: still && M.p > 0.4 ? 'ears' : 'reach', mood: still ? 'shock' : 'calm' });
    M.at('ODILE', mix(-1.75, 0.65, k), 0, 0.2);
    M.act('ADA', { f: 1, pose: 'rest', mood: still ? 'shock' : 'afraid' });
    M.act('MARTA', { f: -1, pose: 'rest', mood: 'worry' });
    if (!still) M.every('squeak', 1.05, () => M.hit('squeak', 0));
    M.once('achoo', still, () => M.hit('knock', 0.8));
    M.cam(mix(-0.7, 0.9, k), 1.05, 4.5, 0.3);
  },
  // the last steps, and somebody at the end of them
  cross: (M) => {
    const m = M.from.MARTA, x0 = M.from.PIA?.x ?? 0, end = m ? m.x - 0.36 : 1;
    if (!m) return;
    const k = ease((M.t - 0.5) / 2.1), there = M.t > 2.5;
    M.act('PIA', { f: 1, run: M.t > 0.5 && !there, pose: M.t > 1.7 ? 'reach' : 'rest', mood: there ? 'warm' : 'worry' });
    M.at('PIA', mix(x0, end, k), there ? 0.06 : Math.abs(Math.sin(M.t * 9)) * 0.03 * (M.t > 0.5), 0.12);
    M.act('MARTA', { f: -1, pose: 'reach', mood: there ? 'warm' : 'sad' });
    M.at('MARTA', m.x, -0.3 * ease((M.t - 1.2) / 1), 0); // down on her knees
    M.once('held', there, () => M.hit('lullaby', 0));
    M.cam(mix((x0 + m.x) / 2, end + 0.15, k), mix(1.2, 1.0, k), mix(4.2, 2.7, ease((M.t - 0.5) / 4)) + 1.1 * ease((M.t - 6.2) / 5), 0.5);
  },
  drag: (M) => {
    const t = M.t, k = ease((t - 0.6) / 4), tug = Math.sin(t * 5) * 0.05;
    M.act('DAHL', { f: t < 0.6 ? 1 : -1, pose: 'reach', mood: 'stern' });
    M.at('DAHL', mix(M.from.DAHL?.x ?? -0.5, -2.7, k), 0, 0);
    M.act('PIA', { f: 1, pose: 'reach', mood: 'afraid' }); // still facing the other way
    M.at('PIA', mix(M.from.PIA?.x ?? 0.1, -2.2, k) + tug, 0, 0.12);
    M.act('MARTA', { f: -1, pose: 'reach', mood: 'afraid' });
    M.walk('MARTA', [[1.2, 0.95, 0, 0], [1.5, 1.05, 0, 0]], t);
    M.once('barrier', t > 1.2, () => M.hit('thud', 0.9));
    M.cam(mix(0.3, -0.5, k), 1.2, mix(4.2, 5.8, k), 0.2);
  },
  engine: (M) => {
    // Bruno takes her past them and away from the bridge before she goes
    const e = M.bit('engine', engine), t = M.t;
    e.scale.setScalar(0.72);
    e.position.set(-9 + t * t * 1.35, 0.02 + Math.sin(t * 20) * 0.015, -1.05);
    M.every('steam', 0.09, () => t < 4.6 && M.puffs.throw(2, e.position.x + 1.7, 2.6, -1, -2, 1.6, 0.3, 0.8));
    M.act('ADA', { f: 1, pose: t < 3.8 ? 'raise' : 'ears', mood: t < 3.8 ? 'afraid' : 'shock' });
    M.act('PIA', { f: 1, pose: t < 3.9 ? 'rest' : 'ears', mood: 'sad' });
    M.stage.shake = Math.max(M.stage.shake, Math.min(0.5, t * 0.12));
    M.once('whistle', t > 0.4, () => M.hit('whistle', 0.2));
    const f = M.bit('flash', () => halo(9, '#ff9a4a', 1.6));
    f.position.set(5, 1.6, -4);
    f.material.opacity = t < 4.4 ? 0 : Math.exp(-(t - 4.4) * 1.6);
    M.once('boom', t > 4.4, () => M.hit('boom', 2));
    M.cam(mix(0, 0.9, ease((t - 2.5) / 2)), 1.5, 6.4, 0);
  },

  // ---------- the rest of a very long night ----------
  shove: (M) => {
    const go = M.phase === 'go', wob = Math.sin(M.t * 7);
    if (go) {
      M.act('ADA', { f: 1, pose: 'reach', mood: 'angry' });
      M.at('ADA', -0.62 + M.u * 0.28 + wob * 0.02, 0, 0.1);
      M.act('DAHL', { f: -1, pose: 'reach', mood: M.u > 0.5 ? 'afraid' : 'shock' });
      M.at('DAHL', 0.18 + M.u * 0.62 - M.slack * 0.1, 0, 0.14);
      M.stage.actors.DAHL.rotation.z = -M.u * 0.3 + wob * 0.03;
    } else if (M.phase === 'ok') {
      const t = M.p, d = M.stage.actors.DAHL;
      M.act('DAHL', { f: -1, pose: 'raise', mood: 'shock' });
      M.at('DAHL', 0.8 - t * 0.6 - t * t * 0.7, 0.15 + t * 1.5 - t * t * 1.55, 0.6);
      d.rotation.z = -0.3 - t * 1.9;
      if (t > 1.9) d.visible = false;
      M.once('snow', t > 1.6, () => (M.hit('thud', 1), M.puffs.throw(60, -2.0, -0.7, 1.0, -4, 3.4, 1.6, 0.6)));
      M.act('ADA', { f: t > 1.2 ? -1 : 1, pose: t < 0.7 ? 'reach' : 'rest', mood: t < 2.4 ? 'shock' : 'sly' });
    } else {
      M.act('DAHL', { f: -1, pose: M.p < 0.9 ? 'raise' : 'point', mood: 'angry' });
      M.walk('DAHL', [[0.5, 0.75, 0, 0.14], [1.2, 0.15, 0, 0.14]]);
      M.stage.actors.DAHL.rotation.z = -0.3 * Math.max(0, 1 - M.p / 0.6);
      M.act('ADA', { f: 1, pose: 'rest', mood: 'afraid' });
      M.walk('ADA', [[1.2, -0.75, 0, 0.1]]);
      M.once('grab', M.p > 0.4, () => M.hit('knock', 0.8));
    }
    M.cam(go ? 0.0 : M.phase === 'ok' ? mix(0, -0.7, ease(M.p)) : -0.2, 1.05, go ? 4.7 - M.u * 0.4 : 5.4, 0.3);
  },
  // the tunnel comes for them. Flat on the roof, there is just enough room
  duck: (M, set) => {
    const { tunnel } = set.parts, go = M.phase === 'go';
    tunnel.visible = true;
    M.reset = () => ((tunnel.visible = false), (tunnel.position.x = 14));
    tunnel.position.x = go ? (M.x = mix(10, 2.5, Math.max(M.k, M.u) ** 1.6)) : (M.x ?? 2.5) - M.p * 7;
    const gone = !go && M.p > 0.5, out = !go && M.p > 2.7;
    if (!go) M.stage.fade = M.p < 0.45 ? 1 : M.p < 2.5 ? 0.16 : Math.min(1, 0.16 + (M.p - 2.5) * 2);
    for (const [i, who] of ['ADA', 'PIA', 'EMIL'].entries()) {
      if (!M.has(who)) continue;
      const a = M.stage.actors[who], down = go ? Math.min(1, ease(M.t / 0.9)) : 1, up = out ? ease((M.p - 2.7) / 0.8) * (M.phase === 'ok' ? 1 : 0.4) : 0, lift = go ? M.slack * 0.16 : 0;
      a.f = 1;
      a.rotation.z = -1.45 * (down - up) + lift;
      M.at(who, [-0.9, -0.1, -2.5][i], 0.14 * (down - up) + lift * 0.2, [0.1, 0.3, 0.0][i]);
      M.act(who, { pose: 'reach', mood: out && M.phase === 'ok' ? 'tired' : 'afraid' });
    }
    M.once('in', gone, () => M.hit('boom', 1.3));
    M.once('out', out, () => (M.hit('whistle', 0.4), M.puffs.throw(50, 0, 1, 0, -5, 1, 4, 0.7)));
    M.stage.shake = Math.max(M.stage.shake, go ? 0.1 + M.k * 0.3 : gone && !out ? 0.4 : 0);
    M.cam(go ? 0.5 : 0, go ? 1.15 : 0.8, 7.2 - (go ? M.u * 0.6 : 0), 0.1);
  },
  vault: (M) => {
    const go = M.phase === 'go', ok = M.phase === 'ok', far = { ADA: 0, PIA: 0.45, EMIL: -0.8 };
    for (const who of ['ADA', 'PIA', 'EMIL']) {
      if (!M.has(who)) continue;
      const o = far[who];
      if (go) (M.act(who, { f: 1, run: 1, carry: false, pose: 'reach', mood: 'afraid' }), M.at(who, -1.9 + o + M.u * 1.7, Math.abs(Math.sin(M.t * 9 + o)) * 0.06, who === 'PIA' ? 0.3 : 0.1));
      else {
        const p = M.p - (who === 'EMIL' ? 0.25 : 0);
        M.act(who, { f: 1, run: p < 0.3, carry: false, pose: p < 1.3 ? 'reach' : 'rest', mood: p < 1.6 ? 'afraid' : ok ? 'warm' : 'shock' });
        M.walk(who, ok || who === 'PIA' ? [[1.0, 2.0 + o, 0, 0.1, 0.75], [1.4, 2.1 + o, 0, 0.1]] : [[0.8, 1.2 + o, 0, 0.1, 0.5], [1.4, 1.35 + o, -0.75, 0.55]], Math.max(0, p));
      }
    }
    M.once('jump', !go, () => M.hit('whistle', 0.2));
    M.once('land', !go && M.p > 1, () => (M.hit('thud', 1), M.puffs.throw(26, ok ? 2 : 1.3, 0.2, 0.3, 0, 2, 1, 0.4)));
    M.cam(go ? -0.4 + M.u : 1.1, 0.95, 5.6, 0.2);
  },
  // she does not blink. A drop of sweat, an ace, and a man who is looking straight at her
  cards: (M) => {
    const go = M.phase === 'go', fan = (n, c) => () => card(0.5, 0.4, 700, (g) => { for (let i = 0; i < n; i++) { g.save(); g.translate(0, 4); g.rotate((i - (n - 1) / 2) * 0.26); piece(g, rect(-6, -32, 12, 20, 1.5), c, { edge: 2 }); if (c[1] > 'e') piece(g, 'M0 -26L3 -21L0 -17L-3 -21Z', '#b5382f', { lift: 0 }); g.restore(); } });
    const a = M.bit('mine', fan(4, '#f6efdc')), b = M.bit('his', fan(5, '#8a2f38')), ace = M.bit('ace', fan(1, '#f6efdc'));
    const ha = M.hand('ADA'), hb = M.hand('DAHL');
    M.act('ADA', { f: 1, pose: 'speak', mood: go ? (M.slack > 0.5 ? 'worry' : 'calm') : M.phase === 'ok' ? 'sly' : 'shock' });
    M.act('DAHL', { f: -1, pose: 'speak', mood: go ? 'stern' : M.phase === 'ok' ? 'shock' : 'angry' });
    a.position.set(ha.x + 0.03, ha.y + 0.02, 0.35); b.position.set(hb.x - 0.03, hb.y + 0.02, 0.35);
    const slip = go ? M.slack : 0;
    ace.position.set(ha.x - 0.14 - slip * 0.02, ha.y - 0.07 - slip * 0.1 + Math.sin(M.t * 12) * 0.004, 0.3);
    if (!go) {
      const k = ease(M.p / 0.6);
      a.position.set(mix(ha.x, 0, k), mix(ha.y, 0.84, k), 0.4);
      if (M.phase === 'ok') ace.visible = false; else { const t = M.p; ace.position.set(ha.x - 0.1 + t * 0.12, Math.max(0.84, ha.y + 0.1 - t * 0.5), 0.45); ace.rotation.z = t < 1 ? t * 5 : 0.4; }
    }
    M.once('deal', !go && M.p > 0.4, () => M.hit(M.phase === 'ok' ? 'paper' : 'thud', 0.6));
    M.cam(go ? mix(0, -0.35, ease(M.k * 1.6)) : 0, 1.18, go ? 3.9 - M.k * 1.1 : 3.8, 0.5);
  },
  soup: (M) => {
    const go = M.phase === 'go', bowl = () => card(0.5, 0.3, 600, (g) => { piece(g, 'M-19 -18Q-16 0 0 0Q16 0 19 -18Z', '#dfe6ee', { edge: 2 }); piece(g, disc(0, -18, 19, 4), '#c9713a', { lift: 0 }); });
    const a = M.bit('one', bowl), b = M.bit('two', bowl), n = go ? M.t * 1.5 : 0, x = Math.cos(n) * 0.36;
    if (go && M.puffs) M.every('steam', 0.5, () => M.puffs.throw(1, 0, 1.05, 0.3, 0, 1.6, 0.3, 0.12));
    a.position.set(-x, 0.84, 0.36 + Math.sin(n) * 0.09); b.position.set(x, 0.84, 0.36 - Math.sin(n) * 0.09);
    M.act('ADA', { f: 1, pose: go || M.p < 1.4 ? 'reach' : 'rest', mood: go ? 'sly' : M.phase === 'ok' ? 'sly' : 'worry' });
    if (go) M.act('DAHL', { f: M.slack > 0.6 ? -1 : 1, pose: 'behind', mood: 'calm' }); // he looks out of the window, unless somebody rattles a bowl
    else {
      const who = M.phase === 'ok' ? 'DAHL' : 'ADA', s = who === 'DAHL' ? 1 : -1, k = ease((M.p - 1.8) / 1.1);
      M.act('DAHL', { f: -1, pose: M.p < 1.4 ? 'speak' : 'rest', mood: who === 'DAHL' && M.p > 1.2 ? 'tired' : 'calm' });
      M.act(who, { mood: 'tired' });
      M.stage.actors[who].rotation.z = s * k * 0.62;
      M.once('nap', M.p > 2.6, () => M.hit('thud', 0.6));
    }
    M.cam(0, 1.1, go ? 3.9 : 4.1, 0.4);
  },
  nap: (M) => {
    const k = ease((M.t - 1.2) / 1.4);
    M.act('ADA', { f: 1, mood: M.t < 1 ? 'warm' : 'tired', pose: 'rest' });
    M.stage.actors.ADA.rotation.z = Math.sin(M.t * 2) * 0.05 * (1 - k) - k * 1.1;
    M.at('ADA', M.from.ADA.x, -0.1 * k, 0.1);
    M.once('down', M.t > 2.4, () => M.hit('thud', 0.7));
    M.cam(0, 1.1, 4.4, 0.4);
  },
  // into the trunk, one, two, three, and gone
  vanish: (M, set) => {
    const tr = set.parts?.trunk, who = ['DAHL', 'JANEK', 'ADA', 'PIA'].find((w) => M.has(w) && Math.abs(M.from[w].x) < 0.3) || 'PIA', a = M.stage.actors[who], t = M.t;
    M.reset = () => tr && ((tr.rotation.z = 0), (tr.position.y = 0));
    M.act('ODILE', { f: 1, pose: t < 4.8 ? 'point' : 'show', mood: 'warm' });
    M.act(who, { mood: t < 1.4 ? 'worry' : 'shock', pose: t > 1 && t < 2 ? 'raise' : 'rest' });
    if (a && t < 2.3) M.at(who, 0, -ease((t - 1.0) / 1.2) * 1.75, 0.2);
    if (a && t >= 2.3) a.visible = false;
    M.once('lid', t > 2.2, () => M.hit('thud', 0.6));
    for (const [i, at] of [3, 3.6, 4.2].entries()) M.once('knock' + i, t > at, () => M.hit('knock', 0.3));
    if (tr) (tr.rotation.z = t > 2.2 && t < 4.8 ? Math.sin(t * 22) * 0.02 : 0), (tr.position.y = t > 2.9 && t < 4.6 ? Math.abs(Math.sin(t * 5.2)) * 0.05 : 0);
    M.once('gone', t > 4.8, () => (M.hit('boom', 0.6), M.puffs.throw(46, 0, 1.0, 0.6, 0, 2.6, 1.0, 0.36)));
    M.cam(0, 1.1, mix(4.7, 3.9, ease(t / 5)), 0.3);
  },
  opentrunk: (M) => {
    const tr = M.bit('trunk', magicTrunk), t = M.t;
    tr.position.set(0.35, 0, 0.35);
    tr.rotation.z = t > 1 ? 0.18 * Math.sin(Math.min(1, (t - 1) * 3) * 3.1) : 0;
    M.once('open', t > 1, () => (M.hit('squeak', 0.3), M.puffs.throw(26, 0.35, 0.9, 0.5, 0, 2.4, 0.8, 0.3)));
    M.act('ODILE', { f: 1, pose: t > 1.4 ? 'show' : 'reach', mood: 'sly' });
    M.cam(0, 1.05, 4.3, 0.3);
  },
  // the pin comes up a little with every pull. Then one half of the train goes on, and the other half does not
  uncouple: (M, set) => {
    const { back, front, pin, bolt } = set.parts, go = M.phase === 'go';
    if (!M.reset) { const was = [back, front, pin, bolt].map((o) => [o, o.position.clone(), o.rotation.z]); M.reset = () => was.forEach(([o, p, r]) => (o.position.copy(p), (o.rotation.z = r))); M.was = was; }
    const home = (i) => M.was[i][1];
    if (go) {
      bolt.position.y = home(3).y + M.u * 0.5 + Math.sin(M.t * 30) * 0.006;
      M.act('ADA', { f: -1, pose: 'reach', mood: 'angry' });
      M.at('ADA', 0.62, -0.06 + Math.sin(M.t * 6) * 0.02, 0.1);
      M.stage.actors.ADA.rotation.z = 0.22 - M.u * 0.12;
      M.stage.shake = Math.max(M.stage.shake, 0.12);
      return M.cam(0.2, 0.75, 4.6, 0.2);
    }
    const k = Math.max(0, M.p - 0.5), run = k * k * 0.75, wrong = M.phase === 'fail';
    bolt.position.set(home(3).x + M.p * 0.5, home(3).y + 0.5 + M.p * 1.6 - M.p * M.p * 3, 0.5); bolt.rotation.z = M.p * 7;
    M.stage.actors.ADA.rotation.z = 0;
    if (wrong) M.walk('ADA', [[0.45, -0.95, -0.06, 0.1, 0.3]]);
    M.act('ADA', { f: wrong ? 1 : -1, pose: M.p > 1.4 ? (wrong ? 'reach' : 'raise') : 'rest', mood: wrong ? 'shock' : M.p > 1.4 ? 'warm' : 'worry' });
    (wrong ? front : back).position.x = home(wrong ? 1 : 0).x + (wrong ? run : -run);
    M.once('clank', true, () => M.hit('knock', 1));
    M.once('go', M.p > 0.5, () => M.hit('squeak', 0.5));
    M.once('bye', wrong && M.p > 1.8, () => M.hit('whistle', 0));
    M.cam(wrong ? -0.4 : 0.2, 1.0, 5.4 + Math.min(1.2, k * 0.4), 0.1);
  },
  sneak: (M) => {
    const go = M.phase === 'go', x = go ? mix(-1.6, -0.35, ease(M.u)) : null, snore = Math.sin(M.t * 1.6);
    M.act('DAHL', { f: -1, pose: M.phase === 'fail' && M.p > 0.5 ? 'point' : 'rest', mood: M.phase === 'fail' && M.p > 0.4 ? 'angry' : 'tired' });
    M.stage.actors.DAHL.rotation.z = M.phase === 'fail' && M.p > 0.4 ? 0 : 0.16 + snore * 0.02 - (go ? M.slack * 0.1 : 0);
    if (go) {
      M.act('ADA', { f: 1, pose: 'reach', mood: 'afraid' });
      M.at('ADA', x, Math.abs(Math.sin(M.t * 2.6)) * 0.05, 0.25);
      M.act('PIA', { f: -1, pose: M.u > 0.6 ? 'reach' : 'rest', mood: 'shock' });
    } else if (M.phase === 'ok') {
      M.act('ADA', { f: -1, pose: 'rest', mood: 'afraid' });
      M.act('PIA', { f: -1, pose: 'reach', mood: 'warm' });
      M.walk('ADA', [[0.6, -0.35, 0, 0.25], [3.6, -2.9, 0, 0.25]]);
      M.walk('PIA', [[0.6, 0.15, 0, 0.3], [3.6, -2.3, 0, 0.3]]);
    } else {
      M.once('creak', true, () => M.hit('squeak', 0.4));
      M.once('up', M.p > 0.5, () => M.hit('thud', 0.8));
      M.act('ADA', { f: 1, pose: 'raise', mood: 'shock' });
    }
    M.cam(go ? mix(-0.5, 0.1, M.u) : 0, 1.12, go ? 4.4 - M.u * 0.5 : 4.6, 0.4);
  },
  shovel: (M, set) => {
    const go = M.phase === 'go', s = Math.sin(M.t * (3 + (1 - M.slack) * 6)), sh = M.bit('shovel', () => card(1.1, 0.4, 300, (g) => { piece(g, rect(-50, -14, 74, 5, 2), '#8a5a3a', { edge: 2 }); piece(g, 'M20 -20L46 -22L52 -11L46 0L20 -3Z', '#6d6580', { edge: 3 }); }));
    set.hot = go ? M.u : M.phase === 'ok' ? 1.3 : 0.4;
    M.reset = () => (set.hot = 0);
    M.act('ADA', { f: 1, pose: s > 0 ? 'reach' : 'lamp', mood: go ? 'angry' : M.phase === 'ok' ? 'shock' : 'afraid' });
    M.at('ADA', -1.1 + s * 0.12, 0, 0.35);
    M.act('BRUNO', { f: -1, pose: 'reach', mood: go ? 'stern' : M.phase === 'ok' ? 'warm' : 'afraid' });
    M.at('BRUNO', 1.25, 0, 0.05);
    const h = M.hand('ADA');
    sh.position.set(h.x + 0.2, h.y - 0.02 + s * 0.05, 0.5); sh.rotation.z = s * 0.35;
    if (go && M.slack < 0.6) M.every('coal', 0.7, () => (M.hit('step', 0.2), M.puffs.throw(4, -0.2, 0.7, -0.4, 1, 1.6, 0.4, 0.25)));
    M.once('w', !go && M.phase === 'ok', () => M.hit('whistle', 0.5));
    M.stage.shake = Math.max(M.stage.shake, 0.08 + M.u * 0.3);
    M.cam(0, 1.15, 5.2 - M.u * 0.6, 0.1);
  },
  fuse: (M) => {
    const go = M.phase === 'go', box = M.bit('box', () => card(0.8, 0.5, 400, (g) => { piece(g, rect(-34, -30, 68, 30, 2), '#7a5236', { edge: 3 }); for (let i = 0; i < 6; i++) piece(g, rect(-29 + i * 10, -42, 8, 18, 2), '#b5382f', { edge: 1.6 }); }));
    box.position.set(-0.05, 0, 0.35);
    const h = M.hand('ADA'), fl = M.bit('flame', () => halo(0.55, '#ffb24d', 1.6)), sp = M.bit('spark', () => halo(0.7, '#ffe08a', 2));
    fl.visible = go; fl.position.set(h.x + 0.04, h.y + 0.05 + Math.sin(M.t * 17) * 0.008, 0.45); fl.scale.setScalar(0.4 + M.u * 0.35 - M.slack * 0.18 + Math.sin(M.t * 13) * 0.04);
    sp.visible = !go; sp.position.set(mix(-0.35, -0.05, Math.min(1, M.p / (M.phase === 'ok' ? 6 : 1.8))), 0.42, 0.5); sp.scale.setScalar(0.5 + Math.random() * 0.4);
    M.stage.actors.ADA.rotation.z = go ? -0.12 : 0;
    M.act('ADA', { f: 1, pose: go ? 'reach' : 'rest', mood: go ? 'afraid' : M.phase === 'ok' ? 'stern' : 'shock' });
    M.act('PIA', { f: go ? -1 : 1, pose: M.phase === 'fail' ? 'ears' : 'rest', mood: 'worry' });
    if (M.phase === 'ok') (M.walk('ADA', [[0.8, -0.3, 0, 0.1], [3.4, 1.5, 0, 0.1]]), M.walk('PIA', [[0.5, 0.5, 0, 0.1], [3.2, 2.1, 0, 0.1]]));
    if (M.phase === 'fail') (M.walk('ADA', [[0.3, -0.6, 0, 0.1], [1.6, -2.4, 0, 0.1]]), M.act('ADA', { f: -1, run: M.p > 0.3, pose: 'reach' }), M.walk('PIA', [[0.3, 0.2, 0, 0.2], [1.6, -1.7, 0, 0.2]]), M.act('PIA', { f: -1, run: M.p > 0.3 }));
    M.cam(go ? -0.1 : 0.2, go ? 0.95 : 1.1, go ? 3.9 - M.k * 0.6 : 5.0, 0.4);
  },
  march: (M) => {
    const go = M.phase === 'go', x = go ? (M.x = mix(-1.6, 0.35, M.u)) : M.phase === 'ok' ? mix(M.x ?? 0.35, 1.5, ease(M.p / 2)) : M.x ?? 0.35, step = go || (M.phase === 'ok' && M.p < 2) ? Math.abs(Math.sin(M.t * 5)) * 0.05 : 0;
    for (const [i, gx] of [-0.75, 0.15, 1.05].entries()) { const o = M.bit('guard' + i, officer); o.position.set(gx, 0, -0.72); o.scale.x = -1; o.rotation.z = M.phase === 'fail' && M.p > 0.3 ? -0.1 : 0; }
    M.act('EMIL', { f: M.phase === 'fail' && M.p > 0.6 ? -1 : 1, pose: 'behind', mood: go ? (M.slack > 0.5 ? 'worry' : 'stern') : M.phase === 'ok' ? 'sly' : 'shock' });
    M.at('EMIL', x, step, 0.15);
    M.act('PIA', { f: 1, pose: 'rest', mood: 'sad' });
    M.at('PIA', x + 0.55, step * 0.7, 0.25);
    if (step > 0) M.every('boot', 0.62, () => M.hit('step', 0.05));
    if (M.phase === 'fail') M.once('oops', M.p > 0.3, () => M.hit('knock', 0.4));
    M.cam(x + 0.2, M.phase === 'fail' && M.p < 2 ? 0.9 : 1.1, M.phase === 'fail' ? 4.5 : 4.8, 0.3);
  },
  ice: (M, set) => {
    const { hole, cracks } = set.parts, go = M.phase === 'go', fail = M.phase === 'fail';
    set.busy = true;
    M.reset = () => ((set.busy = false), cracks.position.setX(0), hole.position.setX(0));
    const x = go ? (M.x = mix(-1.3, 0.3, M.u)) : M.phase === 'ok' ? mix(M.x ?? 0.3, 1.1, ease(M.p / 3)) : M.x ?? 0.3, soft = Math.abs(Math.sin(M.t * 2.4)) * 0.03;
    // the longer they are clumsy, the further the cracks run
    M.crack = Math.min(1, (M.crack || 0) + (go ? M.slack * M.dt * 0.35 : 0));
    cracks.visible = M.crack > 0.03 || fail; cracks.position.x = x; cracks.scale.setScalar(fail ? 1.3 : 0.25 + M.crack);
    hole.visible = fail && M.p > 0.9; hole.position.x = x - 0.15; hole.scale.setScalar(ease((M.p - 0.9) / 0.4) || 0.01);
    M.act('ADA', { f: 1, pose: 'reach', mood: M.phase === 'ok' ? 'tired' : 'afraid' });
    M.act('PIA', { f: 1, pose: fail && M.p > 0.5 ? 'reach' : 'rest', mood: fail ? 'shock' : 'worry', run: fail && M.p < 1 });
    if (!fail) (M.at('ADA', x - 0.35, soft, 0.1), M.at('PIA', x + 0.4, soft, 0.2));
    else {
      M.walk('PIA', [[0.35, x + 0.4, 0, 0.2], [1.0, 1.7, 0, 0.1, 0.25]]);
      M.walk('ADA', [[0.35, x - 0.15, 0, 0.1], [0.9, x - 0.2, 0, 0.1], [1.7, x - 0.2, -1.9, 0.1]]);
      if (M.p > 1.75) M.stage.actors.ADA.visible = false;
      if (M.p > 1.6) M.act('PIA', { f: -1, run: 0 });
      M.once('break', M.p > 0.9, () => (M.hit('boom', 1.4), M.puffs.throw(50, x - 0.15, 0.1, 0.4, 0, 4, 1.4, 0.4)));
    }
    if (go) M.every('sing', 2.2, () => M.crack > 0.1 && M.hit('squeak', 0.15));
    M.cam(x + 0.2, fail ? 0.9 : 1.02, go ? 5.0 - M.u * 0.4 : 5.4, 0.3);
  },
  digging: (M, set) => {
    // the same as dig, with nobody to hurry them
    const f = { u: Math.min(1, M.t / 3.6), slack: 0, phase: M.t < 3.6 ? 'go' : 'ok', p: Math.max(0, M.t - 3.6) }, as = Object.create(M, Object.fromEntries(Object.entries(f).map(([k, value]) => [k, { value, writable: true }])));
    MOVES.dig(as, set);
    if (as.x0 !== undefined && M.x0 === undefined) (M.x0 = as.x0, M.reset = as.reset);
  },

  // ---------- endings ----------
  tunnel: (M, set) => {
    const { tunnel } = set.parts;
    tunnel.visible = true;
    M.reset = () => ((tunnel.visible = false), (tunnel.position.x = 14));
    tunnel.position.x = mix(9, 0.75, Math.min(1, M.t / 3.4) ** 1.5);
    M.act('ADA', { f: 1, pose: M.t > 2.6 ? 'ears' : 'behind', mood: M.t > 2.3 ? 'shock' : 'stern' });
    if (M.t > 3.35) M.stage.fade = 0.0;
    M.once('bonk', M.t > 3.4, () => M.hit('thud', 2));
    M.cam(0.7, 1.25, 7.4 - M.t * 0.4, 0.1);
  },
  bang: (M) => {
    const f = M.bit('flash', () => halo(8, '#ff9a4a', 1.8)), roofs = M.bit('bits', () => { const g = new T.Group(); for (let i = 0; i < 14; i++) g.add(card(0.3, 0.3, 200, (c) => piece(c, i % 3 ? rect(-11, -20, 22, 9) : 'M-12 -24L-6 -24L0 -8L6 -24L12 -24L3 0L-3 0Z', i % 3 ? '#7a3a2c' : '#e2b565', { edge: 2 }))); return g; }), t = M.t - 1.6;
    f.position.set(-1.6, 0.6, -4); f.material.opacity = t < 0 ? 0 : Math.exp(-t * 1.5);
    roofs.children.forEach((c, i) => { const a = i * 0.45 + 0.2, v = 2 + (i % 5) * 0.6; c.visible = t > 0; c.position.set(-1.6 + Math.cos(a) * v * t, 0.4 + Math.sin(a) * v * t * 1.3 - t * t * 1.1, -3.6); c.rotation.z = t * (i % 2 ? 4 : -5); });
    M.once('boom', t > 0, () => (M.hit('boom', 2), M.puffs.throw(80, -1.6, 0.6, -3.6, 0, 3, 3, 0.9)));
    M.cam(0, 0.95, 9.0, 0);
  },
  steamout: (M, set) => {
    const { lever } = set.parts;
    M.reset = () => (lever.rotation.z = 0);
    lever.rotation.z = -ease(M.t / 0.6) * 0.8;
    M.once('hiss', M.t > 0.4, () => M.hit('steam', 1));
    if (M.t > 0.4) M.every('puff', 0.07, () => M.puffs.throw(3, 0, 1.6, 0.3, (Math.random() - 0.5) * 7, 1.6, 2, 0.8));
    M.act('ADA', { pose: 'ears', mood: 'shock' }); M.act('BRUNO', { pose: 'ears', mood: 'angry' });
    M.cam(0, 1.2, 5.2, 0.1);
  },
  smash: (M, set) => {
    const e = M.bit('engine', engine), { barrier } = set.parts, t = M.t, x = -8 + t * 1.6 + t * t * 0.95;
    M.reset = () => (barrier.position.set(0.92, 0, -0.75), (barrier.rotation.z = 0));
    e.scale.setScalar(0.85); e.position.set(x, 0.02 + Math.sin(t * 22) * 0.02, -0.35);
    const c = M.bit('car', () => carriage(12, 110)); c.scale.setScalar(0.85); c.position.set(x - 8.6, 0.02, -0.36);
    const hit = t - 1.88;
    if (hit > 0) (barrier.position.set(0.92 + hit * 5.5, hit * 5 - hit * hit * 3.4, 0.6), (barrier.rotation.z = -hit * 9));
    M.every('steam', 0.08, () => M.puffs.throw(2, x + 1.9, 2.9, -0.4, -3, 1.6, 0.3, 0.8));
    M.once('w', true, () => M.hit('whistle', 0.2));
    M.once('hit', hit > 0, () => (M.hit('boom', 2), M.puffs.throw(80, 0.9, 1, 0.2, 5, 3.6, 2.4, 0.7)));
    M.stage.shake = Math.max(M.stage.shake, Math.min(0.5, t * 0.16));
    M.cam(mix(0, 0.9, ease((t - 1.6) / 1.4)), 1.45, 6.6, 0);
  },
  stuck: (M, set) => {
    const e = M.bit('engine', engine), { barrier } = set.parts, t = Math.min(M.t, 3.1), x = -9.5 + 9.2 * (1 - (1 - t / 3.1) ** 2.2), still = M.t > 3.1;
    M.reset = () => (barrier.rotation.z = 0);
    e.scale.setScalar(0.85); e.position.set(x, 0.02, -0.35); e.rotation.z = still ? -0.035 * (1 - Math.exp(-(M.t - 3.1) * 3)) + Math.sin(M.t * 1.7) * 0.006 : 0;
    barrier.rotation.z = -ease((M.t - 2.0) / 0.5) * 1.1;
    M.once('brake', M.t > 0.8, () => M.hit('brake', 0.6)); M.once('hit', M.t > 2.1, () => M.hit('boom', 1.2)); M.once('creak', M.t > 3.6, () => M.hit('squeak', 0.4));
    M.every('steam', 0.16, () => M.puffs.throw(2, x + 1.9, 2.9, -0.4, still ? 0.3 : -2, 1.4, 0.3, 0.7));
    M.cam(mix(-0.4, 0.8, ease(M.t / 3)), 1.45, 6.7, 0);
  },
  blast: (M, set) => {
    const { truss } = set.parts, fall = Math.max(0, M.t - 1.9);
    M.reset = () => (truss.position.set(0, 0, -1.3), (truss.rotation.z = 0));
    truss.position.y = -fall * fall * 1.6; truss.rotation.z = fall * 0.12;
    const f = M.bit('flash', () => halo(11, '#ff9a4a', 1.9)), t = M.t - 1.8, sp = M.bit('beams', () => { const g = new T.Group(); for (let i = 0; i < 12; i++) g.add(card(1.4, 0.3, 120, (c) => piece(c, rect(-60, -18, 120, 12), '#4a3f63', { edge: 3 }))); return g; });
    f.position.set(-1.2, 1.4, -2.2); f.material.opacity = t < 0 ? 0 : Math.exp(-t * 1.2);
    sp.children.forEach((c, i) => { const a = 0.4 + i * 0.21, v = 3 + (i % 4); c.visible = t > 0; c.position.set(-1.2 + Math.cos(a) * v * t, 1 + Math.sin(a) * v * t - t * t * 2.4, -1.6 + (i % 3) * 0.5); c.rotation.z = t * (i % 2 ? 3 : -4) + i; });
    for (const who of ['ADA', 'PIA']) M.act(who, { f: 1, pose: t > 0 || who === 'PIA' ? 'ears' : 'rest', mood: t > 0 ? 'shock' : 'stern' });
    M.once('boom', t > 0, () => (M.hit('boom', 2.4), M.puffs.throw(90, -1.2, 1, -1.4, 0, 4, 4, 1.2)));
    M.cam(0, 1.3, 6.2 - Math.min(0.6, M.t * 0.15), 0);
  },
  jig: (M) => {
    const s = Math.sin(M.t * 6);
    for (const [i, gx] of [-1.5, 1.35, 2.2].entries()) { const o = M.bit('guard' + i, officer); o.position.set(gx, 0, -0.6); o.scale.x = i ? -1 : 1; o.rotation.z = Math.sin(M.t * 3 + i) * 0.03; }
    M.act('EMIL', { f: Math.floor(M.t / 1.05) % 2 ? 1 : -1, pose: s > 0 ? 'show' : 'point', mood: 'warm' });
    M.at('EMIL', Math.sin(M.t * 3) * 0.3, Math.abs(s) * 0.16, 0.2);
    M.stage.actors.EMIL.rotation.z = s * 0.1;
    M.every('tap', 0.26, () => M.hit('step', 0.05));
    M.once('tune', true, () => M.hit('lullaby', 0));
    M.cam(0, 1.1, 4.8, 0.2);
  },
  leave: (M) => {
    const k = ease((M.t - 0.6) / 4.2), b = M.t > 0.6 ? Math.abs(Math.sin(M.t * 4)) * 0.03 : 0;
    M.act('DAHL', { f: -1, pose: 'rest', mood: 'sad' }); M.act('PIA', { f: -1, pose: 'reach', mood: 'sad' });
    M.at('DAHL', M.from.DAHL.x - k * 2.6, b, 0); M.at('PIA', M.from.PIA.x - k * 2.6, b, 0.12);
    M.act('MARTA', { f: -1, pose: M.t < 3 ? 'reach' : 'rest', mood: 'sad' });
    M.cam(mix(0.6, 0.2, k), 1.2, mix(4.6, 6.0, k), 0.2);
  },
};
