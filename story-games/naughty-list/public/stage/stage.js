// The stage: one renderer, miniature sets built when first needed, the puppets on them, and a camera with a very short depth of field, so that
// everything looks the size it is. Puppets and things move twelve times a second, the camera smoothly. show(picture) is given the whole tableau each time.
import { T } from './felt.js';
import { EffectComposer, ShaderPass, TexturePass, OutputPass, UnrealBloomPass } from '../vendor/three.js';
import { SETS } from './sets.js';
import { table } from './props.js';
import { ACTS, Bits } from './acts.js';
import { Puppet, isPerson } from './puppets.js';
import { make } from './things.js';

const FOV = 28, TAN = Math.tan((FOV * Math.PI) / 360), LAMPS = 5;
const VERT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// What is not at the distance of the faces goes soft, as it does when you photograph something small.
const Lens = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, focus: { value: 7 }, soft: { value: 1 }, near: { value: 0.1 }, far: { value: 70 }, aspect: { value: 1.7 } },
  vertexShader: VERT,
  fragmentShader: `varying vec2 vUv;uniform sampler2D tDiffuse,tDepth;uniform float focus,soft,near,far,aspect;
    float dist(vec2 p){float z=texture2D(tDepth,p).x*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
    float coc(float d){return clamp((abs(d-focus)-focus*.07)/max(d,.5)*2.1,0.,1.);}
    void main(){
      float d=dist(vUv),c=coc(d);vec3 sum=texture2D(tDiffuse,vUv).rgb;float w=1.;
      float a=fract(sin(dot(vUv,vec2(12.9898,78.233)))*43758.5453)*6.283;
      for(int i=1;i<=22;i++){
        float r=sqrt(float(i)/22.);a+=2.39996;
        vec2 o=vec2(cos(a)/aspect,sin(a))*r*.0125*soft;
        float e=dist(vUv+o),k=coc(e);
        // sharp things do not bleed into the blur behind them; blurred ones in front do spread over what is sharp
        float use=e<d-.15?k:min(k,c);
        use=smoothstep(r-.25,r+.25,max(use,c*step(d-.15,e)*c));
        sum+=min(texture2D(tDiffuse,vUv+o).rgb,vec3(6.))*use;w+=use;
      }
      gl_FragColor=vec4(sum/w,1.);
    }`,
};
const Finish = {
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, fade: { value: 1 }, hot: { value: 0 }, dim: { value: 0 }, aspect: { value: 1.7 } },
  vertexShader: VERT,
  fragmentShader: `varying vec2 vUv;uniform sampler2D tDiffuse;uniform float t,fade,hot,dim,aspect;
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    void main(){
      vec3 c=texture2D(tDiffuse,vUv).rgb;vec2 p=vUv-.5;
      float g=dot(c,vec3(.3,.59,.11));
      c=mix(vec3(g),c,1.1);
      c=mix(c,c*vec3(1.05,1.,.93)+vec3(.012,.004,.0),1.);
      c*=1.-dot(p,p)*.72;
      c=mix(c,c*vec3(1.14,.8,.7),hot*.4*smoothstep(.1,.7,length(p)));
      c*=1.-dim*.26;
      c+=(h(vUv*900.+floor(t*12.))-.5)*.028;
      // a change of scene is a circle of dark felt that closes, with a stitched hem
      vec2 q=vec2(p.x*aspect,p.y);float r=length(q),e=fade*(.5*sqrt(aspect*aspect+1.)+.08),a=atan(q.y,q.x);
      vec3 cloth=vec3(.055,.10,.082)+(h(floor(vUv*vec2(aspect,1.)*420.))-.5)*.022;
      float hem=smoothstep(.012,.004,abs(r-e-.028))*step(.42,fract(a*18.))*step(.02,e);
      cloth=mix(cloth,vec3(.92,.80,.55),hem);
      c=mix(c,cloth,smoothstep(e-.003,e+.003,r)*step(fade,.999));
      gl_FragColor=vec4(c,1.);
    }`,
};
const flake = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), l = g.createRadialGradient(16, 16, 0, 16, 16, 15); l.addColorStop(0, '#fff'); l.addColorStop(0.5, 'rgba(255,255,255,.85)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); };
const nameOf = (sc) => (sc.prop ? 'prop|' + sc.prop.join('|') : [sc.set, ...(sc.env || [])].join('+'));

export class Stage {
  constructor(el) {
    const r = (this.r = new T.WebGLRenderer({ canvas: el, antialias: false, powerPreference: 'high-performance' }));
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    r.shadowMap.autoUpdate = false;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.12;
    this.scene = new T.Scene();
    this.scene.background = new T.Color('#0e1a15');
    this.scene.fog = new T.Fog('#0e1a15', 14, 46);
    this.cam = new T.PerspectiveCamera(FOV, 16 / 9, 0.1, 70);
    this.hemi = new T.HemisphereLight('#fff', '#888', 1);
    this.sun = new T.DirectionalLight('#fff', 2);
    this.rim = new T.DirectionalLight('#fff', 1);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.025;
    this.sun.shadow.radius = 5;
    Object.assign(this.sun.shadow.camera, { left: -6.5, right: 6.5, top: 6, bottom: -4, near: 0.5, far: 24 });
    // the number of lamps never changes, so no material has to be compiled again when the scene does
    this.lamps = Array.from({ length: LAMPS }, () => new T.PointLight('#fff', 0, 8, 1.6));
    this.scene.add(this.hemi, this.sun, this.rim, this.sun.target, ...this.lamps);
    this.rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 });
    this.rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
    this.fx = new EffectComposer(r);
    this.lens = new ShaderPass(Lens);
    this.lens.uniforms.tDepth.value = this.rt.depthTexture;
    this.finish = new ShaderPass(Finish);
    for (const p of [new TexturePass(this.rt.texture), this.lens, new UnrealBloomPass(new T.Vector2(4, 4), 0.42, 0.55, 1.0), new OutputPass(), this.finish]) this.fx.addPass(p);
    const n = 700, at = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) at.set([(Math.random() - 0.5) * 15, Math.random() * 7, 3.4 - Math.random() * 12], i * 3);
    this.flakes = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(at, 3)), new T.PointsMaterial({ map: flake(), size: 0.062, transparent: true, depthWrite: false, color: '#ffffff', fog: false }));
    this.flakes.frustumCulled = false;
    this.scene.add(this.flakes);
    this.bits = new Bits(this.scene);
    Object.assign(this, { sets: {}, actors: {}, cast: {}, set: null, t: 0, beat: 0, eye: { x: 0, y: 1.3, d: 7, f: 7 }, talk: { who: null, level: () => 0 }, quality: 1, fade: 0, slow: 0, shake: 0, roll: 0, warm: 1, flash: null, acts: [], extras: [], undo: [], moods: {} });
    this.aim = { ...this.eye };
    addEventListener('resize', () => this.size());
    this.size();
  }
  size() {
    const w = innerWidth, h = innerHeight, p = Math.min(devicePixelRatio || 1, 2) * this.quality, k = p * Math.min(1, 1440 / (h * p)); // never more than about 1440 lines
    this.r.setPixelRatio(k);
    this.r.setSize(w, h, false);
    this.fx.setPixelRatio(k);
    this.fx.setSize(w, h);
    this.rt.setSize(Math.round(w * k), Math.round(h * k));
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    this.lens.uniforms.aspect.value = this.finish.uniforms.aspect.value = w / h;
  }
  // name: "roof+night", as the story sends it
  build(name) {
    if (!this.sets[name]) {
      const [kind, ...env] = name.split('+'), s = (this.sets[name] = name.startsWith('prop|') ? table(...((a) => [a[1], a.slice(2)])(name.split('|'))) : SETS[kind](env));
      s.root.updateMatrixWorld(true);
      s.lamps = [];
      s.root.traverse((o) => { if (o.isPointLight) (s.lamps.push({ at: o.getWorldPosition(new T.Vector3()), color: o.color, k: o.intensity, far: o.distance }), (o.visible = false)); });
      s.lamps.sort((a, b) => b.k - a.k).splice(LAMPS);
      if (s.sky) s.sky.userData.sky = 1;
      s.root.visible = false;
      this.scene.add(s.root);
    }
    return this.sets[name];
  }
  actor(who) {
    if (!this.actors[who]) {
      this.scene.add((this.actors[who] = isPerson(who) ? new Puppet(who) : make(who)));
      this.actors[who].visible = false; // so apply() treats this as an entrance and puts them straight on their mark
    }
    return this.actors[who];
  }
  on(who) { return this.cast[who] ? this.actors[who] : null; }
  extra(o) { this.scene.add(o); this.extras.push(o); return o; }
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
    this.undo.splice(0).forEach((f) => f());
    this.extras.splice(0).forEach((o) => this.scene.remove(o));
    this.acts = [];
    this.bits.clear();
    Object.assign(this, { roll: 0, warm: 1, flash: null });
    for (const a of Object.values(this.actors)) ((a.running = a.sing = 0), a.rig && (a.rig.rotation.z = 0));
  }
  apply(fresh, back) {
    const { sc, name, cast } = this.next, set = this.build(name), prop = name.startsWith('prop|');
    for (const k in this.sets) this.sets[k].root.visible = k === name;
    if (fresh) this.light(set);
    this.set = set;
    set.cast = cast;
    this.cast = cast;
    for (const o of [...this.extras, this.bits.root]) o.visible = !prop;
    for (const who in cast) {
      const a = this.actor(who), enter = !a.visible && !(back && a.stood);
      a.visible = a.stood = true;
      if (set.x) cast[who] = { ...cast[who], x: set.x(cast[who], who) };
      a.place(cast[who], enter, set);
    }
    for (const who in this.actors) if (!cast[who]) ((this.actors[who].visible = false), prop || (this.actors[who].stood = false));
    if (sc.who && sc.mood) this.moods[sc.who] = sc.mood;
    this.frame(prop || sc.cover ? 'wide' : sc.cam, cast, fresh);
    if (this.acting) this.act(this.acting);
    this.acting = null;
    this.r.shadowMap.needsUpdate = true;
  }
  act(name) {
    this.set.acts?.[name]?.(this.set);
    const f = ACTS[name]?.(this);
    // one thing at a time for whoever is moving: the new one takes over
    this.acts = this.acts.filter((a) => ['pagesnow', 'fade', 'crowd', 'burn'].includes(a.name));
    if (f) this.acts.push({ name, f, t: 0 });
  }
  light(set) {
    const { hemi, key, rim } = set.light;
    this.hemi.color.set(hemi[0]);
    this.hemi.groundColor.set(hemi[1]);
    this.hemi.intensity = hemi[2];
    this.sun.color.set(key[0]);
    this.sun.intensity = key[1];
    this.sun.position.set(...key[2]);
    this.rim.color.set(rim[0]);
    this.rim.intensity = rim[1];
    this.rim.position.set(...rim[2]);
    this.lamps.forEach((l, i) => { const s = set.lamps[i]; l.userData.k = s ? s.k : 0; l.intensity = l.userData.k; if (s) (l.position.copy(s.at), l.color.copy(s.color), (l.distance = s.far)); });
    this.scene.background.set(set.bg);
    this.scene.fog.color.set(set.bg);
    this.scene.fog.near = set.sky ? 12 : 16;
    this.flakes.visible = !!set.snow;
    this.flakes.geometry.setDrawRange(0, Math.round(700 * (set.snow || 0)));
  }
  frame(shot = 'wide', cast, fresh) {
    const [kind, names = ''] = shot.split(':'), who = names.split(',').filter((n) => cast[n]), [wx, wy, wd] = this.set.wide, all = Object.keys(cast);
    let x = wx, y = wy, d = wd, f = wd;
    const wideAt = (list, room) => { const xs = list.map((n) => this.actors[n].goal.x); return [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...xs) - Math.min(...xs) + room) / this.cam.aspect / (2 * TAN)]; };
    if (!who.length && all.length && !this.set.prop) {
      // everybody, and no more empty floor than there has to be
      const [mx, need] = wideAt(all.filter((n) => n !== 'CROWD'), 1.9);
      if (Number.isFinite(mx)) {
        d = Math.min(wd * 1.25, Math.max(wd * 0.86, need));
        x = wx * 0.4 + mx * 0.6;
        f = d;
      }
      const top = Math.max(...all.map((n) => this.actors[n].eye));
      if (top > 2.4) y += (top - 2.4) * 0.45;
      y += Math.max(0, top + 0.62 - (y + d * TAN)); // nobody loses the top of their head
    } else if (who.length) {
      const ps = who.map((n) => this.actors[n]), gz = ps.reduce((s, p) => s + p.goal.z, 0) / ps.length, eyes = ps.map((p) => p.eye);
      if (kind === 'two' && ps.length > 1) {
        const [mx, need] = wideAt(who, 1.25), gap = Math.max(...eyes) - Math.min(...eyes);
        d = Math.max(need, 3.1, (gap + 1.05) / (2 * TAN)) + gz;
        x = mx;
        y = (Math.max(...eyes) + Math.min(...eyes)) / 2 - 0.22;
      } else {
        const big = who[0] === 'KEVIN' || !ps[0].person ? 1.7 : kind === 'cu' ? 0.95 : 1.45;
        d = big / (2 * TAN) + gz;
        x = ps[0].goal.x + (this.facing(who[0]) || 0) * (kind === 'cu' ? 0.12 : 0.2);
        y = eyes[0] - (kind === 'cu' ? 0.1 : 0.3);
      }
      f = d - gz;
    }
    if (this.raised && all.length) {
      // the picture sits higher, to leave room for words: step back, and keep the hats on
      d *= 1.12; f *= 1.12;
      const tops = (who.length ? who : all).map((n) => this.actors[n].eye);
      y = Math.max(y, Math.max(...tops) + 0.7 - f * TAN * 0.66);
    }
    if (this.poster && all.length) {
      // the last picture: everybody stands to the right of the words
      const [mx, need] = wideAt(all.filter((n) => n !== 'CROWD'), 1.6);
      if (Number.isFinite(mx)) { x = mx; d = f = Math.min(wd * 1.7, Math.max(d, need / 0.5)); }
    }
    const id = (this.raised ? 'up ' : this.poster ? 'end ' : '') + shot + '|' + who.map((n) => cast[n].x).join() + '|' + this.name;
    this.aim = { x, y, d, f };
    if (id !== this.shot || fresh) {
      this.shot = id;
      this.shotT = 0;
      this.side = -(this.side || 1);
      this.eye = { ...this.aim };
    }
    this.close = kind === 'cu' || kind === 'med';
  }
  // Who somebody is turned towards: whoever is talking, or the nearest person. -1 left, 1 right, 0 out front
  partner(who) {
    const me = this.actors[who], sp = this.talk.who !== who && this.on(this.talk.who);
    if (sp) return sp;
    return Object.keys(this.cast).filter((k) => k !== who && !['CROWD', 'CAB', 'TRUCK', 'VAN', 'SLEIGH'].includes(k)).map((k) => this.actors[k]).sort((p, q) => Math.abs(p.goal.x - me.goal.x) - Math.abs(q.goal.x - me.goal.x))[0];
  }
  facing(who) { const p = this.partner(who); return p ? Math.sign(p.goal.x - this.actors[who].goal.x) : 0; }
  tick(dt) {
    dt = Math.min(dt, 0.1);
    this.t += dt;
    this.beat += dt;
    const step = this.beat > 1 / 12;
    if (step) this.beat %= 1 / 12;
    if (this.leaving) {
      this.fade -= dt * 2.6;
      if (this.fade <= 0) ((this.fade = 0), this.swap());
    } else this.fade = Math.min(1, this.fade + dt * 1.7);
    if (!this.set) return;
    this.set.tick?.(dt, this.t);
    const level = this.talk.level();
    for (const n in this.cast) {
      const a = this.actors[n], me = n === this.talk.who, side = this.facing(n), p = this.partner(n);
      const up = p ? Math.max(-0.25, Math.min(0.25, (a.eye - p.eye) * 0.25)) : 0;
      if (a.person) (a.tick(dt, this.t, step, me ? level : 0, side ? side * 0.7 : 0.15, this.moods[n] || 'calm', side * (this.close ? 0.42 : 0.6)), step && (a.head.rotation.x += up));
      else a.tick(dt, this.t, step);
    }
    if (!this.set.prop) {
      if (this.fade > 0.05) this.acts = this.acts.filter((a) => ((a.t += dt), a.f(a.t) !== false));
      this.bits.tick(dt);
    }
    if (step) this.r.shadowMap.needsUpdate = true;
    // lamps are fires and bulbs, never quite steady
    this.lamps.forEach((l, i) => (l.intensity = l.userData.k * (1 + Math.sin(Math.floor(this.t * 12) * (1.3 + i) + i) * 0.035) * (i === 0 ? this.warm : 1)));
    if (this.flash) { const l = this.lamps[LAMPS - 1]; l.color.set(this.flash[0]); l.position.set(this.flash[1], 2.2, 2.4); l.distance = 12; l.intensity = 34; }
    if (this.flakes.visible) {
      const p = this.flakes.geometry.attributes.position, w = this.set.wind ? 3.4 : 0.18, ahead = this.set.seated && !this.set.sky ? -1.1 : 3.4; // no snow inside a car
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i) + dt * (Math.sin(this.t * 0.7 + i) * 0.16 - w), y = p.getY(i) - dt * (0.42 + (i % 7) * 0.07);
        if (y < 0) y += 7;
        if (x < -7.5) x += 15;
        p.setXY(i, x, y);
        if (p.getZ(i) > ahead) p.setZ(i, ahead - Math.random() * 8);
        else if (ahead > 0 && i % 5 === 0 && p.getZ(i) < -1.2) p.setZ(i, Math.random() * 3);
      }
      p.needsUpdate = true;
    }
    // camera: a slow push or slide on every shot, and a hand that is never quite still
    this.shotT += dt;
    const e = this.eye, a = this.aim, k = Math.min(1, dt * 2.2);
    for (const q of ['x', 'y', 'd', 'f']) e[q] += (a[q] - e[q]) * k;
    const s = this.shotT, push = 1 - 0.05 * (1 - Math.exp(-s / 9)), slide = this.side * (0.04 + 0.022 * e.d) * (Math.min(s, 14) / 14 - 0.4);
    this.shake *= Math.exp(-dt * 3);
    const j = this.shake * 0.05, hx = Math.sin(this.t * 0.63) * 0.003 * e.d + (Math.random() - 0.5) * j, hy = Math.sin(this.t * 0.81 + 2) * 0.002 * e.d + (Math.random() - 0.5) * j;
    this.cam.position.set(e.x + slide + hx, e.y + 0.05 + e.d * 0.035 + hy, Math.max(0.6, e.d * push));
    this.cam.lookAt(e.x + slide * 0.25 + hx * 0.5, e.y + hy * 0.5, 0);
    if (this.roll) this.cam.rotateZ(this.roll);
    this.lens.uniforms.focus.value = Math.max(0.6, e.f * push);
    this.lens.uniforms.soft.value = this.set.prop ? 0.55 : 1;
    // questions cover the lower part of the screen, so the picture moves up out of their way
    // and somebody standing beside a page moves over (aside: how far to the right, in screen widths)
    const up = (this.raised ? 0.17 : 0) - (this.up || 0), over = (this.aside || 0) - (this.over || 0);
    if (Math.abs(up) > 0.0005 || Math.abs(over) > 0.0005) {
      this.up = (this.up || 0) + up * Math.min(1, dt * 4);
      this.over = (this.over || 0) + over * (this.fade < 0.1 ? 1 : Math.min(1, dt * 4));
      this.cam.setViewOffset(1000 * this.cam.aspect, 1000, -this.over * 1000 * this.cam.aspect, this.up * 1000, 1000 * this.cam.aspect, 1000);
    }
    const g = this.finish.uniforms;
    g.t.value = this.t % 10;
    g.fade.value = this.fade;
    for (const q of ['hot', 'dim']) g[q].value += ((this[q] || 0) - g[q].value) * Math.min(1, dt * 4);
    this.r.setRenderTarget(this.rt);
    this.r.render(this.scene, this.cam);
    this.r.setRenderTarget(null);
    this.fx.render(dt);
    this.pace(dt);
  }
  // Slower machines get fewer pixels rather than fewer frames.
  pace(dt) {
    if (this.fixed) return;
    this.slow = dt > 1 / 32 ? this.slow + dt : Math.max(0, this.slow - dt * 0.5);
    if (this.slow > 3 && this.quality > 0.5) ((this.quality -= 0.17), (this.slow = 0), this.size());
  }
}
