// The stage: a printed picture that moves. The place is painted once for each camera; the people and whatever moves are painted over it twelve times a
// second, as in a cut-paper film; the camera drifts smoothly. show(picture) is given the whole tableau each time.
import { K, Ink, canvas, rnd } from './ink.js';
import { SETS } from './sets.js';
import { prop } from './props.js';
import { ACTS, LASTING, Bits } from './acts.js';
import { Person, isPerson } from './people.js';
import { Thing, DEER } from './things.js';

const FPS = 12, ROOM = 1.12; // the layers are this much bigger than the screen, for the camera to drift in
const LOW = new Set(['kneel', 'lie', 'sneak', 'up', 'hug', 'reach', 'cover', 'give', 'carry', 'bike']); // done in front of the table
const BIG = ['CAB', 'VAN', 'TRUCK', 'SLEIGH'];
const nameOf = (sc) => (sc.prop ? ['prop', ...sc.prop].join('|') : [sc.set, ...(sc.env || [])].join('+'));

export class Stage {
  constructor(el) {
    this.el = el;
    this.g = el.getContext('2d', { alpha: false });
    this.layers = ['back', 'mid', 'front'].map(() => canvas(4, 4));
    this.inks = this.layers.map((c) => new Ink(c.getContext('2d')));
    this.bits = new Bits();
    const r = rnd(5);
    this.flakes = Array.from({ length: 150 }, () => [r(), r(), 0.35 + r() * 0.65, r() * 6]);
    Object.assign(this, { sets: {}, actors: {}, cast: {}, set: null, t: 0, beat: 0, shotT: 0, eye: { x: 0, y: 1, h: 2.8 }, talk: { who: null, level: () => 0 }, fade: 0, shake: 0, roll: 0, acts: [], extras: [], moods: {}, dim: 0, dimmed: 0, hot: 0, aside: 0 });
    addEventListener('resize', () => this.size());
    this.size();
  }
  size() {
    const w = innerWidth || 1280, h = innerHeight || 720, k = Math.min(devicePixelRatio || 1, 2, 1300 / h);
    this.w = this.el.width = Math.round(w * k);
    this.h = this.el.height = Math.round(h * k);
    for (const c of this.layers) ((c.width = Math.ceil(this.w * ROOM)), (c.height = Math.ceil(this.h * ROOM)));
    for (const p of this.inks) p.dot = Math.max(1, this.h / 760);
    // the paper: grain, and the streaks a dry roller leaves
    const p = (this.paper = canvas(this.w, this.h)), g = p.getContext('2d'), n = canvas(256, 256), q = n.getContext('2d'), im = q.createImageData(256, 256), r = rnd(9);
    for (let i = 0; i < 65536; i++) { const v = r(); im.data.set(v < 0.5 ? [20, 16, 10, v * 50] : [255, 244, 214, (v - 0.5) * 30], i * 4); }
    q.putImageData(im, 0, 0);
    g.scale(this.inks[0].dot, this.inks[0].dot);
    g.fillStyle = g.createPattern(n, 'repeat');
    g.fillRect(0, 0, this.w, this.h);
    g.fillStyle = 'rgba(255,244,214,.05)';
    for (let i = 0; i < 260; i++) g.fillRect(r() * 1500 - 100, r() * 800, 60 + r() * 260, 0.8 + r() * 0.9);
    if (this.set) { this.reframe(); this.print(); }
  }
  // name: "roof+night", as the story sends it
  build(name) {
    if (!this.sets[name]) {
      const [kind, ...env] = name.split('+');
      this.sets[name] = name.startsWith('prop|') ? prop(...((a) => [a[1], a.slice(2)])(name.split('|'))) : { kind, ...SETS[kind](env) };
    }
    return this.sets[name];
  }
  actor(who) { return (this.actors[who] ||= isPerson(who) ? new Person(who) : new Thing(who)); }
  on(who) { return this.cast[who] ? this.actors[who] : null; }
  // A change of place goes through the closing circle; a close-up of a thing, and back, is a cut.
  show(sc, o = {}) {
    const name = nameOf(sc);
    this.next = { sc, name, cast: sc.prop || sc.cover ? {} : sc.on || {} };
    this.acting = o.act ? sc.act : null;
    if (name !== this.key) {
      const cut = name.startsWith('prop|') || (this.key || '').startsWith('prop|');
      this.key = name;
      this.build(name);
      if (o.now || cut || !this.name) {
        this.swap();
        this.fade = o.now || !this.name ? 0 : 1;
      } else this.leaving = true;
    } else if (!this.leaving) this.apply(false);
  }
  swap() {
    this.leaving = false;
    // going back from a close-up to the place it was in: nobody has moved, and nothing that was going on has stopped
    const back = this.next.name === this.place;
    this.name = this.next.name;
    if (!this.name.startsWith('prop|')) {
      if (!back) this.clear();
      this.place = this.name;
    }
    this.apply(true, back);
  }
  clear() {
    this.extras = [];
    this.acts = [];
    this.bits.clear();
    this.sky = null;
    this.roll = 0;
    for (const a of Object.values(this.actors)) Object.assign(a, { running: 0, sing: 0, rot: 0, dx: 0, dy: 0, alpha: 1, turned: 0 });
    if (this.sets[this.next.name] && !this.next.name.startsWith('prop|')) { delete this.sets[this.next.name]; this.build(this.next.name); } // its drawers are shut again
  }
  apply(fresh, back) {
    const { sc, name, cast } = this.next, set = this.build(name), was = this.shot;
    this.set = set;
    set.cast = cast;
    this.cast = cast;
    for (const who in cast) {
      const a = this.actor(who), enter = !a.visible && !(back && a.stood);
      a.visible = a.stood = true;
      if (enter) Object.assign(a, { dx: 0, dy: 0, alpha: 1, rot: 0 });
      a.place(cast[who], enter, set);
    }
    for (const who in this.actors) if (!cast[who]) ((this.actors[who].visible = false), set.prop || (this.actors[who].stood = false));
    if (sc.who && sc.mood) this.moods[sc.who] = sc.mood;
    if (fresh) this.age = 0;
    this.shotArgs = [set.prop || sc.cover ? 'wide' : sc.cam, cast, fresh];
    this.frame(...this.shotArgs);
    if (this.acting) this.act(this.acting);
    this.acting = null;
    if (this.shot !== was || fresh) this.paint();
    this.draw(0);
  }
  act(name) {
    this.set.acts?.[name]?.(this.set);
    const f = ACTS[name]?.(this);
    // one thing at a time for whoever is moving: the new one takes over
    this.acts = this.acts.filter((a) => LASTING.includes(a.name));
    if (f) this.acts.push({ name, f, t: 0 });
  }
  reframe() { this.shot = null; this.frame(...this.shotArgs); this.paint(); this.draw(0); }
  print() { this.paint(); this.draw(0); }
  // Where the camera is: the middle of the picture and how many metres high it is
  frame(shot = 'wide', cast, fresh) {
    const [kind, names = ''] = shot.split(':'), who = names.split(',').filter((n) => cast[n]), all = Object.keys(cast), set = this.set, asp = this.w / this.h;
    let h = set.h || 2.7, x = 0, y;
    const reach = (n) => ({ CROWD: 1.3, SLEIGH: 1.3, VAN: 1.5, CAB: 1.5, TRUCK: 1.5, KEVIN: 0.85 }[n] || 0.55), top = (list) => Math.max(...list.map((n) => this.actors[n].eye + (this.actors[n].person ? this.actors[n].c.hh * 0.0075 + (cast[n].pose === 'up' ? 0.2 : 0.08) : 0.5)));
    const span = (list) => { const a = Math.min(...list.map((n) => cast[n].x - reach(n))), b = Math.max(...list.map((n) => cast[n].x + reach(n))); return [(a + b) / 2, b - a]; };
    if (who.length && !set.prop) {
      const ps = who.map((n) => this.actors[n]), eyes = ps.map((p) => p.eye), hh = ps[0].person ? ps[0].c.hh / 100 : 0.62;
      if (kind === 'two' && ps.length > 1) {
        const [mx, w] = span(who), hi = top(who), lo = Math.min(...eyes) - 0.55;
        h = Math.max(1.7, w / asp / 0.94, (hi - lo) / 0.8);
        x = mx;
        y = Math.max(hi - h * 0.46, h * 0.33); // no deep empty floor under two people far apart
      } else {
        h = ps[0].person ? hh * (kind === 'cu' ? 2.25 : 3.3) : 2;
        x = cast[who[0]].x + (this.facing(who[0]) || 0) * h * 0.1;
        y = eyes[0] - h * (kind === 'cu' ? 0.09 : 0.12);
      }
    } else if (all.length && !set.prop) {
      const [mx, w] = span(all);
      h = Math.max(h, w / asp / 0.96);
      if (!set.moving && !set.tight) x = mx * 0.6;
      if (Math.abs(x) * 2 + w > h * asp * 1.02) x = mx;
      y = set.cy ?? h * 0.33;
      const over = top(all) + 0.05 - (y + h / 2);
      if (over > 0) ((h += over), (y += over / 2));
    }
    y ??= set.cy ?? h * 0.33;
    if (this.raised && all.length && !set.prop) {
      // room for words at the bottom: everybody higher, and a little smaller
      const list = who.length ? who : all, hi = top(list);
      h *= 1.08;
      y = Math.min(y, hi + 0.08 - h / 2);
    }
    if (this.poster && all.length) {
      // the last picture: everybody stands to the right of the words
      const list = all.filter((n) => n !== 'CROWD'), [mx, w] = span(list.length ? list : all);
      h = Math.max(h, 2.9, w / asp / 0.49);
      x = mx - h * asp * 0.245;
      y = h * 0.36;
    }
    x -= this.aside && !this.poster ? this.aside * h * asp : 0;
    const id = [this.raised, this.poster, this.aside, shot, who.map((n) => cast[n].x), this.name].join('|'), e = this.eye;
    // nearly the same picture as before is the same picture: no jump for a step to the left
    if (id === this.shot && !fresh) { if (who.length || (h <= e.h * 1.02 && Math.abs(x - e.x) < 0.3)) return; }
    this.shot = id + (id === this.shot ? '+' : '');
    this.shotT = 0;
    this.side = -(this.side || 1);
    this.eye = { x, y, h };
  }
  // Who somebody is turned towards: whoever is talking, or the nearest person. -1 left, 1 right, 0 out front
  partner(who) {
    const me = this.actors[who], sp = this.talk.who !== who && this.on(this.talk.who);
    if (sp) return sp;
    return Object.keys(this.cast).filter((k) => k !== who && !['CROWD', ...BIG].includes(k)).map((k) => this.actors[k]).sort((p, q) => Math.abs(p.goal.x - me.goal.x) - Math.abs(q.goal.x - me.goal.x))[0];
  }
  facing(who) { const p = this.partner(who); return p ? Math.sign(p.goal.x - this.actors[who].goal.x) : 0; }

  // ---------- painting ----------
  lens(p) {
    const { x, y, h } = this.eye, z = this.h / h / 100, c = p.g.canvas;
    p.g.setTransform(1, 0, 0, 1, 0, 0);
    p.g.clearRect(0, 0, c.width, c.height);
    p.g.setTransform(z, 0, 0, z, c.width / 2 - x * 100 * z, c.height / 2 + y * 100 * z);
  }
  paint() {
    const [back, , front] = this.inks;
    this.lens(back);
    this.set.back(back);
    this.lens(front);
    this.set.front?.(front);
  }
  draw(dt) {
    const mid = this.inks[1], set = this.set, level = this.talk.level(), cast = Object.keys(this.cast);
    this.age = (this.age || 0) + dt;
    this.lens(mid);
    if (this.sky) this.sky(mid);
    set.live?.(mid, set.prop ? this.age : this.t, set);
    if (set.door) {
      // the set draws the door; shut unless somebody has just come in
      set.paintDoor(mid, set.door, set.open || 0);
    }
    if (set.prop) return;
    for (const n of cast) {
      const a = this.actors[n], me = n === this.talk.who, p = this.partner(n), side = a.turned ? 0 : this.facing(n), up = p ? Math.max(-1, Math.min(1, (a.eye - p.eye) * 1.3)) : 0;
      a.tick(dt, this.t, { talk: me ? level : 0, side, mood: this.moods[n] || 'calm', gx: (side || a.face) * 0.75, gy: p && !a.turned ? up : 0 });
    }
    for (const f of this.extras) f(mid);
    const big = cast.filter((n) => BIG.includes(n)), has = (n) => cast.includes(n), rides = (n) => this.cast[n].pose === 'fly' && (big.length || has('KEVIN')) && n !== 'KEVIN';
    // a sleigh in the sky is always pulled by somebody
    if (set.kind === 'sky' && has('SLEIGH') && !has('KEVIN')) { const a = this.actors.SLEIGH; for (const i of [1, 0]) mid.at((a.x + a.dx + 1.75 + i * 1.15) * 100, -(a.y + a.dy) * 100 - 14 + Math.sin(this.t * 3 + i) * 4, () => DEER(mid, { t: this.t + i * 0.4, pose: 'fly', walk: 0, nod: 0, look: 1 })); mid.line(`M${(a.x + a.dx) * 100 + 90} ${-(a.y + a.dy) * 100 - 48}L${(a.x + a.dx) * 100 + 290} ${-(a.y + a.dy) * 100 - 88}`, 2.4, K.must); }
    for (const n of big) this.actors[n].low(mid);
    const order = (n) => ['CROWD', 'KEVIN', 'PENGUIN'].indexOf(n) >= 0 ? -1 : 0, rest = cast.filter((n) => !big.includes(n) && !rides(n)).sort((a, b) => order(a) - order(b) || this.actors[b].eye - this.actors[a].eye);
    const front = (n) => (set.front && !set.moving ? (set.low ? this.cast[n].pose !== 'lie' : LOW.has(this.cast[n].pose) || (this.cast[n].pose === 'stand' && this.actors[n].eye < 0.9) || (set.kind === 'office' && n !== 'TINY')) && !(set.kind === 'cell' && this.cast[n].pose === 'sit' && n === 'TINY') : false);
    for (const n of cast) this.actors[n].boxed = has('VAN') && rides(n);
    if (big.length) { const g = mid.g; g.save(); if (has('VAN')) { g.beginPath(); g.rect(-2000, -700, 4000, 640); g.clip(); } for (const n of cast.filter(rides)) this.actors[n].draw(mid); g.restore(); }
    for (const n of big) this.actors[n].draw(mid);
    for (const n of rest) if (!front(n)) this.actors[n].draw(mid);
    if (!big.length) for (const n of cast.filter(rides)) this.actors[n].draw(mid);
    if (set.front) { const g = mid.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.layers[2], 0, 0); g.restore(); }
    for (const n of rest) if (front(n)) this.actors[n].draw(mid);
    this.bits.draw(mid);
  }
  tick(dt) {
    dt = Math.min(dt, 0.1);
    this.t += dt;
    this.beat += dt;
    this.shotT += dt;
    if (this.leaving) {
      this.fade -= dt * 3.4;
      if (this.fade <= 0) ((this.fade = 0), this.swap());
    } else this.fade = Math.min(1, this.fade + dt * 2.4);
    if (!this.set) return;
    if (this.beat >= 1 / FPS) {
      const step = Math.min(this.beat, 0.2);
      this.beat = 0;
      if (!this.set.prop) {
        if (this.fade > 0.05) this.acts = this.acts.filter((a) => { a.t += step; const on = a.f(a.t) !== false; if (!on) for (const n in this.cast) { const w = this.actors[n]; w.dx = w.dy = 0; } return on; });
        this.bits.tick(step);
      }
      this.draw(step);
    }
    this.shake = Math.max(0, this.shake - dt * 1.5);
    this.dimmed += ((this.dim ? 1 : 0) - this.dimmed) * Math.min(1, dt * 5);
    this.compose();
  }
  compose() {
    const { g, w, h, t } = this, push = this.fixed ? 0 : Math.min(1, this.shotT / 9), k = 1 + push * 0.045, a = this.fixed ? 0 : 1, j = this.shake * h * 0.012, cw = this.layers[0].width, ch = this.layers[0].height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = K.dark;
    g.fillRect(0, 0, w, h);
    g.translate(w / 2 + a * Math.sin(t * 0.23) * w * 0.006 + (Math.random() - 0.5) * j + this.side * push * w * 0.008, h / 2 + a * Math.sin(t * 0.31) * h * 0.004 + (Math.random() - 0.5) * j);
    g.rotate(this.roll);
    g.scale(k, k);
    g.drawImage(this.layers[0], -cw / 2, -ch / 2);
    g.drawImage(this.layers[1], -cw / 2, -ch / 2);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (this.set.snow) this.snowfall(this.set.snow, this.set.wind);
    if (this.dimmed > 0.01) { g.fillStyle = `rgba(20,29,37,${0.34 * this.dimmed})`; g.fillRect(0, 0, w, h); }
    if (this.hot) { const r = g.createRadialGradient(w / 2, h / 2, h * 0.45, w / 2, h / 2, w * 0.62); r.addColorStop(0, 'rgba(216,67,46,0)'); r.addColorStop(1, `rgba(216,67,46,${0.5 + Math.sin(t * 5) * 0.1})`); g.fillStyle = r; g.fillRect(0, 0, w, h); }
    g.drawImage(this.paper, 0, 0);
    if (this.fade < 1) this.iris(this.fade);
  }
  snowfall(n, wind) {
    const { g, w, h, t } = this, z = Math.min(1.6, 2.9 / this.eye.h);
    g.fillStyle = '#fff6de';
    g.beginPath();
    for (let i = 0; i < this.flakes.length * n; i++) { const [a, b, s, q] = this.flakes[i], x = ((((a + (wind ? -t * 0.22 * s : Math.sin(t * 0.5 + q) * 0.012)) % 1) + 1) % 1) * w, y = ((b + t * 0.07 * s) % 1) * (h + 20) - 10, r = s * h * 0.0042 * z; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); }
    g.fill();
  }
  // the scene closes and opens through a star
  iris(f) {
    const { g, w, h } = this, r = Math.pow(f, 1.4) * Math.hypot(w, h) * 0.92, a = (1 - f) * 0.7;
    g.fillStyle = K.dark;
    g.beginPath();
    g.rect(0, 0, w, h);
    for (let i = 0; i <= 16; i++) { const q = a + (i * Math.PI) / 8, d = i % 2 ? r * 0.62 : r; g[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(q) * d, h * 0.46 + Math.sin(q) * d); }
    g.closePath();
    g.fill('evenodd');
  }
}
