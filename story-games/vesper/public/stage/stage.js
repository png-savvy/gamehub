// The theatre itself: one renderer, the sets built when first needed, the actors, and a camera that follows the
// story's directions (wide / med / cu / two / detail). show(scene) is given the whole tableau each time.
import { T } from './paper.js';
import { EffectComposer, ShaderPass, UnrealBloomPass, OutputPass } from '../vendor/three.js';
import { SETS as FIRST } from './sets.js';
import { MORE } from './sets2.js';
import { WILD, crowd } from './sets3.js';
import { Puppet } from './puppets.js';
import { Move } from './moves.js';

const SETS = { ...FIRST, ...MORE, ...WILD };
const FOV = 28,
  TAN = Math.tan((FOV * Math.PI) / 360);
// Depth of field: blur by distance from the focal plane; sharp things in front never smear into the background.
const Lens = {
  uniforms: { tDiffuse: { value: null }, tScene: { value: null }, tDepth: { value: null }, focus: { value: 5 }, amount: { value: 1 }, near: { value: 0.1 }, far: { value: 90 }, aspect: { value: 1.7 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `
    varying vec2 vUv;uniform sampler2D tScene,tDepth;uniform float focus,amount,near,far,aspect;
    float dist(vec2 p){float z=texture2D(tDepth,p).x*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
    float coc(float d){return clamp((abs(d-focus)-.35)/d*amount,0.,1.);}
    void main(){
      float d0=dist(vUv),c0=coc(d0);vec3 sum=texture2D(tScene,vUv).rgb;float w=1.;
      float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283;
      for(int i=1;i<=26;i++){
        float r=sqrt(float(i)/26.),t=float(i)*2.39996+a;
        vec2 p=vUv+vec2(cos(t)/aspect,sin(t))*r*.0135;
        float d=dist(p),c=coc(d);
        float k=d>d0-.12?min(c,c0):c;
        k=smoothstep(r-.25,r+.1,k);
        sum+=min(texture2D(tScene,p).rgb,vec3(6.))*k;w+=k;
      }
      gl_FragColor=vec4(sum/w,1.);
    }`,
};
const Grade = {
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, fade: { value: 1 }, hot: { value: 0 }, dim: { value: 0 } },
  vertexShader: Lens.vertexShader,
  fragmentShader: `
    varying vec2 vUv;uniform sampler2D tDiffuse;uniform float t,fade,hot,dim;
    float n(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031+t*.37);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    void main(){
      vec2 q=vUv-.5;float r=dot(q,q);
      vec3 c=texture2D(tDiffuse,vUv).rgb;
      c.r=mix(c.r,texture2D(tDiffuse,vUv-q*.0022).r,.7);c.b=mix(c.b,texture2D(tDiffuse,vUv+q*.0022).b,.7);
      float l=dot(c,vec3(.3,.59,.11));
      c=mix(vec3(l),c,1.12);
      c=mix(c,c*vec3(.90,.97,1.14)+vec3(.0,.004,.018),1.-smoothstep(0.,.45,l));
      c=mix(c,c*vec3(1.05,1.,.93),smoothstep(.45,1.,l));
      c*=1.-r*(.95+hot*.9);
      c+=(n(gl_FragCoord.xy)-.5)*.032;
      c=mix(c,c*vec3(1.1,.72,.66),hot*.45);
      c*=1.-dim*.22;
      gl_FragColor=vec4(c*fade,1.);
    }`,
};

export class Stage {
  constructor(el) {
    const r = (this.r = new T.WebGLRenderer({ canvas: el, antialias: false, powerPreference: 'high-performance' }));
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    r.shadowMap.autoUpdate = false;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(FOV, 16 / 9, 0.1, 90);
    this.rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 });
    this.rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
    this.fx = new EffectComposer(r);
    this.lens = new ShaderPass(Lens);
    this.lens.uniforms.tScene.value = this.rt.texture;
    this.lens.uniforms.tDepth.value = this.rt.depthTexture;
    this.bloom = new UnrealBloomPass(new T.Vector2(4, 4), 0.42, 0.7, 0.86);
    this.grade = new ShaderPass(Grade);
    for (const p of [this.lens, this.bloom, new OutputPass(), this.grade]) this.fx.addPass(p);
    this.sets = {};
    this.actors = {};
    this.set = null;
    this.t = 0;
    this.beat = 0;
    this.eye = { x: 0, y: 1.3, d: 7 };
    this.aim = { ...this.eye };
    this.talk = { who: null, level: () => 0 };
    this.quality = 1;
    this.fade = 0;
    this.slow = 0;
    this.shake = 0;
    addEventListener('resize', () => this.size());
    this.size();
  }
  size() {
    const w = innerWidth,
      h = innerHeight,
      p = Math.min(devicePixelRatio || 1, 2) * this.quality;
    const cap = Math.min(1, 1440 / (h * p)); // never more than about 1440 lines
    this.r.setPixelRatio(p * cap);
    this.r.setSize(w, h, false);
    this.fx.setPixelRatio(p * cap);
    this.fx.setSize(w, h);
    this.rt.setSize(Math.round(w * p * cap), Math.round(h * p * cap));
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    this.lens.uniforms.aspect.value = w / h;
  }
  build(name) {
    if (!this.sets[name]) {
      this.sets[name] = SETS[name]();
      this.sets[name].root.visible = false;
      this.scene.add(this.sets[name].root);
    }
    return this.sets[name];
  }
  actor(who) {
    if (!this.actors[who]) {
      this.scene.add((this.actors[who] = new Puppet(who)));
      this.actors[who].visible = false; // so apply() treats this as an entrance and puts them straight on their mark
    }
    return this.actors[who];
  }
  // sc: { set, env, on, cam }. A change of set goes through black; a change of shot is a cut.
  show(sc, o = {}) {
    const m = /^detail:(.+)$/.exec(sc.cam || ''),
      name = m ? 'detail' : sc.set,
      key = JSON.stringify([name, m && m[1]]);
    this.next = { sc, name, prop: m && m[1], cast: m ? {} : sc.on || {} };
    if (key !== this.key) {
      const cutaway = this.name === 'detail' || name === 'detail';
      this.key = key;
      this.build(name);
      if (o.now || cutaway || !this.name) {
        this.swap();
        this.fade = o.now || !this.name ? 0 : 1;
      } else this.leaving = true;
    } else if (!this.leaving) this.apply(false);
  }
  swap() {
    this.leaving = false;
    this.name = this.next.name;
    this.apply(true);
  }
  apply(fresh) {
    const { sc, name, prop, cast } = this.next;
    const set = this.build(name);
    for (const k in this.sets) this.sets[k].root.visible = k === name;
    if (prop) set.show(prop);
    this.set = set;
    this.env = sc.env || {};
    if (this.env.crowd && !this.crowd) this.scene.add((this.crowd = crowd()));
    if (this.crowd) (this.crowd.visible = !!this.env.crowd && !prop), (this.crowd.position.z = name === 'platform' ? 0.7 : 0);
    this.scene.fog = new T.Fog(set.fog[0], set.fog[1], set.fog[2]);
    for (const who in cast) {
      const a = this.actor(who),
        enter = fresh || !a.visible;
      a.visible = true;
      a.place(cast[who], enter);
    }
    for (const who in this.actors) if (!cast[who]) this.actors[who].visible = false;
    this.frame(prop ? 'wide' : sc.cam, cast, fresh);
    this.cue(sc.play);
    this.r.shadowMap.needsUpdate = true;
  }
  // what is being acted out right now, if anything (moves.js). `effort` is how the players are doing at it, 0..1
  cue(play) {
    if (this.move && (!play || play.id !== this.move.id)) (this.move.end(), (this.move = null));
    if (!play) return;
    if (!this.move) ((this.effort = 0), (this.move = new Move(this, play)));
    this.move.turn(play.phase);
  }
  frame(shot = 'wide', cast, fresh) {
    const [kind, names = ''] = shot.split(':'),
      who = names.split(',').filter((n) => cast[n]);
    const [wx, wy, wd] = this.set.wide;
    let x = wx,
      y = wy,
      d = wd,
      focus = null;
    if (who.length && kind !== 'wide') {
      const ps = who.map((n) => this.actors[n]),
        gx = ps.map((p) => p.goal.x),
        gz = ps.reduce((s, p) => s + p.goal.z, 0) / ps.length,
        eyes = ps.map((p) => p.goal.y + (p.s.h * p.k) / 100 - 0.13);
      const f = ps[0].f;
      if (kind === 'two' && ps.length > 1) {
        const span = Math.max(...gx) - Math.min(...gx);
        d = Math.max((span + 1.15) / this.cam.aspect / (2 * TAN), 2.7) + gz;
        x = (Math.max(...gx) + Math.min(...gx)) / 2;
        y = (Math.max(...eyes) + Math.min(...eyes)) / 2 - 0.2 - (Math.max(...eyes) - Math.min(...eyes)) * 0.12;
      } else {
        const tall = kind === 'cu' ? 0.8 : 1.4;
        d = tall / (2 * TAN) + gz;
        x = gx[0] + f * (kind === 'cu' ? 0.17 : 0.3);
        y = eyes[0] - (kind === 'cu' ? 0.09 : 0.32);
      }
      focus = d - gz;
    }
    const shot2 = shot + '|' + who.map((n) => cast[n].x).join();
    if (shot2 !== this.shot || fresh) {
      this.shot = shot2;
      this.shotT = 0;
      this.side = -(this.side || 1);
      this.aim = { x, y, d, focus: focus || d, tight: kind === 'cu' ? 1 : kind === 'wide' ? 0 : 0.55 };
      this.eye = { ...this.aim };
    } else this.aim = { ...this.aim, x, y, d, focus: focus || d };
  }
  tick(dt) {
    dt = Math.min(dt, 0.1);
    this.t += dt;
    this.beat += dt;
    const step = this.beat > 1 / 12;
    if (step) this.beat %= 1 / 12;
    if (this.leaving) {
      this.fade -= dt * 3.2;
      if (this.fade <= 0) ((this.fade = 0), this.swap());
    } else this.fade = Math.min(1, this.fade + dt * 1.9);
    if (!this.set) return;
    this.set.tick(dt, this.t, this.env);
    if (!this.leaving && !this.still) this.move?.tick(dt);
    const names = Object.keys(this.actors).filter((n) => this.actors[n].visible),
      level = this.talk.level(),
      sp = this.actors[this.talk.who];
    for (const n of names) {
      const a = this.actors[n],
        me = n === this.talk.who;
      // listeners look at whoever is talking; the speaker looks at the nearest listener
      let to = me ? null : sp && sp.visible ? sp : null;
      if (!to) to = names.map((k) => this.actors[k]).filter((k) => k !== a).sort((p, q) => Math.abs(p.position.x - a.position.x) - Math.abs(q.position.x - a.position.x))[0];
      const gaze = to ? ((to.position.x - a.position.x) * a.f > 0 ? 0.7 : -0.8) : 0.2;
      a.tick(dt, this.t, step, me ? level : 0, this.env.holes ? Math.sin(this.t * 0.9) * 0.8 : gaze);
    }
    if (step) this.r.shadowMap.needsUpdate = true;
    // camera: a slow push or slide on every shot, and a hand that is never quite still
    this.shotT += dt;
    const e = this.eye,
      a = this.aim,
      k = Math.min(1, dt * 2.4);
    for (const q of ['x', 'y', 'd', 'focus']) e[q] += (a[q] - e[q]) * k;
    const s = this.shotT,
      push = 1 - 0.055 * (1 - Math.exp(-s / 9)),
      slide = this.side * (0.05 + 0.02 * e.d) * (Math.min(s, 14) / 14 - 0.4);
    this.shake *= Math.exp(-dt * 3);
    const j = this.shake,
      hx = Math.sin(this.t * 0.63) * 0.006 * e.d * 0.5 + (Math.random() - 0.5) * j * 0.05,
      hy = Math.sin(this.t * 0.81 + 2) * 0.004 * e.d * 0.5 + (Math.random() - 0.5) * j * 0.05;
    this.cam.position.set(e.x + slide + hx, e.y + 0.02 + hy, Math.max(0.6, e.d * push));
    this.cam.lookAt(e.x + slide * 0.25 + hx * 0.5, e.y + hy * 0.5, 0);
    // questions cover the lower part of the screen, so the picture moves up out of their way
    // and somebody standing beside a page moves over (aside: how far to the right, in screen widths)
    const up = (this.raised ? 0.2 : 0) - (this.up || 0), over = (this.aside || 0) - (this.over || 0);
    if (Math.abs(up) > 0.0005 || Math.abs(over) > 0.0005) {
      this.up = (this.up || 0) + up * Math.min(1, dt * 4);
      this.over = (this.over || 0) + over * (this.fade < 0.1 ? 1 : Math.min(1, dt * 4));
      this.cam.setViewOffset(1000 * this.cam.aspect, 1000, -this.over * 1000 * this.cam.aspect, this.up * 1000, 1000 * this.cam.aspect, 1000);
    }
    this.lens.uniforms.focus.value = e.focus * push;
    this.lens.uniforms.amount.value = this.name === 'exterior' ? 0 : 0.7 + a.tight * 1.5;
    const g = this.grade.uniforms;
    g.t.value = this.t % 10;
    g.fade.value = this.fade;
    for (const q of ['hot', 'dim']) g[q].value += ((this[q] || 0) - g[q].value) * Math.min(1, dt * 4);
    this.r.setRenderTarget(this.rt);
    this.r.render(this.scene, this.cam);
    this.r.setRenderTarget(null);
    this.fx.render(dt);
    // a poster of what is on the stage right now has to be taken before the browser clears the picture
    if (this.photo && this.fade === 1) (this.photo(this.r.domElement), (this.photo = null));
    this.pace(dt);
  }
  // Slower machines get fewer pixels rather than fewer frames.
  pace(dt) {
    if (this.fixed) return;
    this.slow = dt > 1 / 32 ? this.slow + dt : Math.max(0, this.slow - dt * 0.5);
    if (this.slow > 3 && this.quality > 0.6) {
      this.quality -= 0.17;
      this.slow = 0;
      this.size();
    }
  }
}
