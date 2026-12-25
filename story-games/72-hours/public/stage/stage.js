// The press room: one renderer, the sets built when first needed, the actors, and a camera that follows the
// story's directions (wide / med / cu / two / detail). show(scene) is given the whole tableau each time.
import { T } from './paper.js';
import { EffectComposer, ShaderPass, TexturePass, OutputPass } from '../vendor/three.js';
import { SETS as FIRST, dials } from './sets.js';
import { SETS as RIVER } from './river.js';
import { SETS as ROADS } from './roads.js';
import { Puppet } from './puppets.js';

const SETS = { ...FIRST, ...RIVER, ...ROADS };
const FOV = 28,
  TAN = Math.tan((FOV * Math.PI) / 360);
// The press. The lit picture is pulled apart into a few flat inks; where light turns to shadow the line between two inks
// is carved with a gouge, and whatever is darkest prints black. The colour plate sits a hair off the black one.
const Press = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, t: { value: 0 }, fade: { value: 1 }, hot: { value: 0 }, dim: { value: 0 }, near: { value: 0.1 }, far: { value: 90 }, aspect: { value: 1.7 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `
    varying vec2 vUv;uniform sampler2D tDiffuse,tDepth;uniform float t,fade,hot,dim,near,far,aspect;
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float dist(vec2 p){float z=texture2D(tDepth,p).x*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
    void main(){
      vec2 px=vec2(vUv.x*aspect,vUv.y)*720.;                   // the same marks on every screen size
      float beat=floor(t*5.);                                  // the print is pulled again five times a second
      vec2 wob=vec2(n(px*.045+beat*7.3),n(px*.045+beat*3.1+40.))-.5;
      vec2 uv=vUv+wob*.0011;
      vec3 key=texture2D(tDiffuse,uv).rgb,ink=texture2D(tDiffuse,uv+vec2(.0016,-.0014)).rgb;
      float k=max(key.r,max(key.g,key.b)),v=max(ink.r,max(ink.g,ink.b));
      vec3 hue=ink/max(v,.001);
      float g=dot(hue,vec3(.333));hue=clamp(mix(vec3(g),hue,1.28),0.,1.);
      // the gouge: bowed, slightly uneven parallel cuts
      float bow=px.y*.86+px.x*.32+n(px*.012)*46.+n(px*.05+9.)*5.;
      float cut=abs(fract(bow/6.4)-.5)*2.;
      float lv=v*3.6+.25,f=fract(lv),b=floor(lv);
      float w=fwidth(f)*1.2+.08;
      v=(b+smoothstep(cut*.62+.19-w,cut*.62+.19+w,f)+.22)/3.6;
      vec3 c=hue*clamp(v,.2,1.);
      c=mix(c,vec3(.965,.905,.765),smoothstep(.86,1.02,v)*(1.-(max(hue.r,max(hue.g,hue.b))-min(hue.r,min(hue.g,hue.b))))*.75);
      c*=vec3(1.,.972,.90);
      // black: the shadows, with a carved edge, and the outline wherever something stands in front of something else
      float dark=smoothstep(.20+cut*.10,.165+cut*.10,k);
      vec2 e=vec2(1.25/(720.*aspect),1.25/720.);
      float d=dist(uv),o=max(max(dist(uv+e*vec2(1,0)),dist(uv-e*vec2(1,0))),max(dist(uv+e*vec2(0,1)),dist(uv-e*vec2(0,1))));
      dark=max(dark,smoothstep(.10,.16,(o-d)/d)*step(d,16.));
      // wood grain shows through wherever the ink is thick
      float grain=n(vec2(px.x*.018+n(px*.006)*3.,px.y*.55)),speck=n(px*.8+beat);
      vec3 black=vec3(.075,.056,.062)+vec3(.05,.045,.04)*step(.70,grain);
      black=mix(black,vec3(.62,.55,.44),step(.80,grain)*step(.80,speck)*.6);
      c*=1.-.07*step(.62,grain);
      c=mix(c,black,dark);
      c=mix(c,c*vec3(1.12,.62,.5),hot*.42);
      c*=1.-dim*.2;
      // a change of scene is a roller of black ink
      float roll=vUv.x*.74+cut*.13+n(px*.02)*.13;
      c=mix(vec3(.075,.056,.062),c,step(roll,fade*1.02));
      gl_FragColor=vec4(c,1.);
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
    this.press = new ShaderPass(Press);
    this.press.uniforms.tDepth.value = this.rt.depthTexture;
    this.fx.addPass(new TexturePass(this.rt.texture));
    for (const p of [new OutputPass(), this.press]) this.fx.addPass(p);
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
    this.press.uniforms.aspect.value = w / h;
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
    dials.forEach((read) => read(this.env.deg || 4));
    this.scene.fog = new T.Fog(...set.fog(this.env));
    for (const who in cast) {
      const a = this.actor(who),
        enter = fresh || !a.visible;
      a.visible = true;
      a.place(cast[who], enter);
    }
    for (const who in this.actors) if (!cast[who]) this.actors[who].visible = false;
    this.frame(prop ? 'wide' : sc.cam, cast, fresh);
    this.r.shadowMap.needsUpdate = true;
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
      this.aim = { x, y, d };
      this.eye = { ...this.aim };
    } else this.aim = { ...this.aim, x, y, d };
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
      a.tick(dt, this.t, step, me ? level : 0, gaze);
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
    if (this.set.roll) this.cam.rotateZ(this.set.roll(this.env, this.t));
    // questions cover the lower part of the screen, so the picture moves up out of their way
    // and somebody standing beside a page moves over (aside: how far to the right, in screen widths)
    const up = (this.raised ? 0.2 : 0) - (this.up || 0), over = (this.aside || 0) - (this.over || 0);
    if (Math.abs(up) > 0.0005 || Math.abs(over) > 0.0005) {
      this.up = (this.up || 0) + up * Math.min(1, dt * 4);
      this.over = (this.over || 0) + over * (this.fade < 0.1 ? 1 : Math.min(1, dt * 4));
      this.cam.setViewOffset(1000 * this.cam.aspect, 1000, -this.over * 1000 * this.cam.aspect, this.up * 1000, 1000 * this.cam.aspect, 1000);
    }
    const g = this.press.uniforms;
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
    if (this.slow > 3 && this.quality > 0.6) {
      this.quality -= 0.17;
      this.slow = 0;
      this.size();
    }
  }
}
