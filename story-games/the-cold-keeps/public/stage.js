// The stage. Each picture was rendered twice: as it lies in the dark, and as a torch shows it. This adds the two back together
// with a moving beam, so the light in the room is really yours. Breath, snow and dust are drawn over it.
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;varying vec2 v;
uniform sampler2D c0,t0,d0,c1,t1,d1;uniform vec2 beam,drift,size;uniform float mixv,power,time,cover,shade0,shade1,dim,hurt;
vec3 lin(vec3 y){vec3 a=pow(y,vec3(2.2));return a/max(1.-a,.004);}
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec2 fit(vec2 u){float a=size.x/size.y,b=16./9.;vec2 s=a>b?vec2(1.,b/a):vec2(a/b,1.);return (u-.5)*s*.965+.5;}
vec3 view(sampler2D c,sampler2D t,sampler2D d,vec2 u,float shade){
 float z=texture2D(d,u).r;vec2 q=u+drift*(z-.35);
 vec2 e=(v-beam)*vec2(size.x/size.y,1.);float r=length(e);
 float m=smoothstep(.62,.10,r)*(.86+.14*smoothstep(.05,.13,r))+.10*smoothstep(.30,.27,r);
 vec3 cold=lin(texture2D(c,q).rgb),torch=lin(texture2D(t,q).rgb);
 vec3 x=cold*1.45*(1.-.25*cover)+torch*3.0*power*(m*1.1+.13);
 if(shade>.5){float g=dot(x,vec3(.3,.5,.2));x=mix(vec3(g)*vec3(.55,.7,.9),x,.04)*.30;}
 return x;}
void main(){vec2 u=fit(v);
 vec3 a=view(c0,t0,d0,u,shade0),b=view(c1,t1,d1,u,shade1);vec3 x=mix(a,b,mixv)*dim;
 float w=length((v-.5)*vec2(1.1,1.));x*=1.-.55*smoothstep(.35,.85,w);
 x=aces(x);x=mix(x,x*vec3(1.05,.32,.28)+vec3(.05,0.,0.)*w,hurt*smoothstep(.1,.8,w));
 x=pow(x,vec3(1./2.2));x+=(hash(gl_FragCoord.xy+fract(time)*91.)-.5)*.038;gl_FragColor=vec4(x,1.);}`;
// Pictures that "shadows only" keeps in silhouette.
export const GORE = new Set('cook remains lungs handcut handburn handfreeze handsalt burst taken nest comes fingers burnt iced salted drawn gas frozen boatcrush window passenger hand handhome plate mess doctordead store player ring'.split(' '));
const SNOW = new Set('sea jetty ladder launches tide prints horn door shed genhut ring launch painted rowing window boatcrush IDRIS_out TAM_out HALLORAN_out'.split(' '));

export class Stage {
  constructor(canvas, over, base) {
    Object.assign(this, { canvas, over, base, shots: {}, tex: new Map(), cur: null, next: null, mix: 0, beam: [0.5, 0.5], aim: [0.5, 0.5], hand: 0, power: 1, want: 1, dim: 1, shake: 0, hurt: 0, hurting: 0, t: 0, gore: 0, level: () => 0, who: '', puffs: [], flakes: [], still: matchMedia('(prefers-reduced-motion:reduce)').matches });
    const gl = (this.gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }));
    if (!gl) throw new Error('no WebGL');
    const pr = (this.pr = gl.createProgram());
    for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const sh = gl.createShader(k);
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(pr, sh);
    }
    gl.linkProgram(pr);
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(pr, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
    this.u = new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(pr, k)) });
    ['c0', 't0', 'd0', 'c1', 't1', 'd1'].forEach((n, i) => gl.uniform1i(this.u[n], i));
    this.ctx = over.getContext('2d');
    this.resize();
    addEventListener('resize', () => this.resize());
    addEventListener('pointermove', (e) => ((this.aim = [e.clientX / innerWidth, e.clientY / innerHeight]), (this.hand = 4)));
    this.ready = fetch(base + 'shots/shots.json').then((r) => r.json()).then((j) => (this.shots = j));
  }
  resize() {
    const k = Math.min(devicePixelRatio || 1, 1920 / innerWidth);
    for (const c of [this.canvas, this.over]) ((c.width = Math.round(innerWidth * Math.max(k, 0.5))), (c.height = Math.round(innerHeight * Math.max(k, 0.5))));
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }
  // Three textures to a picture. Only the last few stay on the graphics card.
  load(name) {
    let p = this.tex.get(name);
    if (p) this.tex.delete(name);
    else {
      const gl = this.gl;
      const one = async (k) => {
        const r = await fetch(`${this.base}shots/${name}.${k}.webp`);
        if (!r.ok) throw new Error(name + '.' + k);
        const im = await createImageBitmap(await r.blob()), t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE7);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
        im.close();
        return t;
      };
      p = Promise.all(['c', 't', 'd'].map(one)).then((t) => ({ name, t })).catch((e) => (console.error(e), this.tex.delete(name), null));
    }
    this.tex.set(name, p);
    for (const [k, old] of this.tex) {
      if (this.tex.size <= 9) break;
      if ([this.cur?.name, this.next?.name, this.asked, name].includes(k)) continue;
      this.tex.delete(k);
      old.then((o) => o && o.t.forEach((x) => this.gl.deleteTexture(x)));
    }
    return p;
  }
  // slow: a dissolve; otherwise a quick cut, as when a torch swings round.
  show(name, slow) {
    if (!name || name === this.asked) return;
    this.asked = name;
    this.load(name).then((s) => {
      if (!s || this.asked !== name) return;
      if (this.next) this.cur = this.next;
      if (!this.cur) return void (this.cur = s);
      if (this.cur === s) return void (this.next = null);
      Object.assign(this, { next: s, mix: 0, rate: slow ? 0.9 : 3.4 });
      this.puffs = [];
      if (!slow) this.dip = 1;
    });
  }
  tick(dt) {
    if (!this.cur) return;
    dt = Math.min(dt, 0.1);
    const gl = this.gl, t = (this.t += dt);
    if (this.next && (this.mix += dt * this.rate) >= 1) ((this.cur = this.next), (this.next = null), (this.mix = 0));
    const now = this.next || this.cur, mouth = this.shots[now.name]?.[this.who || Object.keys(this.shots[now.name] || {})[0]];
    this.hand -= dt;
    // Unless somebody is holding it, the beam wanders round whatever matters in the picture.
    const at = this.hand > 0 ? this.aim : mouth ? [mouth[0] + 0.05 * Math.sin(t * 0.43), mouth[1] - 0.02 + 0.04 * Math.sin(t * 0.61)] : [0.5 + 0.15 * Math.sin(t * 0.27) + 0.05 * Math.sin(t * 0.71), 0.52 + 0.08 * Math.sin(t * 0.37 + 1)];
    const k = 1 - Math.exp(-dt * (this.hand > 0 ? 9 : 1.6));
    for (const i of [0, 1]) this.beam[i] += (at[i] - this.beam[i]) * k;
    this.shake = Math.max(0, this.shake - dt * 1.3);
    const sh = this.still ? 0 : this.shake;
    this.dip = Math.max(0, (this.dip || 0) - dt * 3);
    this.power += (this.want - this.power) * (1 - Math.exp(-dt * 5));
    this.dim += (this.dimTo ?? 1) * (1 - Math.exp(-dt * 4)) - this.dim * (1 - Math.exp(-dt * 4));
    this.hurt += (this.hurting - this.hurt) * (1 - Math.exp(-dt * 1.6));
    const flick = this.still ? 1 : 1 - 0.05 * Math.sin(t * 13) * Math.sin(t * 7.3) - (Math.sin(t * 0.9) > 0.995 ? 0.5 * Math.random() : 0);
    const u = this.u;
    [this.cur, this.next || this.cur].forEach((s, n) => s.t.forEach((x, i) => (gl.activeTexture(gl.TEXTURE0 + n * 3 + i), gl.bindTexture(gl.TEXTURE_2D, x))));
    const jx = sh * 0.012 * Math.sin(t * 71), jy = sh * 0.012 * Math.sin(t * 57 + 1);
    gl.uniform2f(u.beam, this.beam[0] + jx * 4, this.beam[1] + jy * 4);
    gl.uniform2f(u.drift, (this.still ? 0 : 0.007 * Math.sin(t * 0.31)) + (this.beam[0] - 0.5) * 0.016 + jx, (this.still ? 0 : 0.004 * Math.sin(t * 0.47)) + (this.beam[1] - 0.5) * 0.012 + jy);
    gl.uniform2f(u.size, this.canvas.width, this.canvas.height);
    const m = this.mix * this.mix * (3 - 2 * this.mix);
    for (const [n, v] of Object.entries({ mixv: this.next ? m : 0, power: this.power * flick * (1 - 0.35 * this.dip), time: t, cover: this.want < 0.5 ? 1 : 0, dim: this.dim, hurt: this.hurt, shade0: this.gore && GORE.has(this.cur.name) ? 1 : 0, shade1: this.gore && GORE.has(now.name) ? 1 : 0 })) gl.uniform1f(u[n], v);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.air(dt, now.name, mouth);
  }
  // Breath belongs to the living. Everybody has it here, except somebody who has stopped needing it.
  air(dt, name, mouth) {
    const g = this.ctx, W = this.over.width, H = this.over.height;
    g.clearRect(0, 0, W, H);
    if (this.who && mouth && !this.next) {
      const lv = this.level();
      this.breath = (this.breath || 0) + dt * (lv > 0.12 ? 9 : Math.sin(this.t * 1.9) > 0.55 ? 6 : 0);
      while (this.breath > 1) {
        this.breath--;
        const a = W / H, b = 16 / 9, sx = (a > b ? 1 : a / b) * 0.965, sy = (a > b ? b / a : 1) * 0.965;
        this.puffs.push({ x: ((mouth[0] - 0.5) / sx + 0.5) * W, y: ((mouth[1] - 0.5) / sy + 0.5) * H, vx: (0.16 + Math.random() * 0.16) * H, vy: (-0.01 - Math.random() * 0.035) * H, r: 0.012 * H, a: 0, life: 0, max: 1.6 + Math.random() * 1.6 });
      }
    }
    g.globalCompositeOperation = 'screen';
    this.puffs = this.puffs.filter((p) => (p.life += dt) < p.max);
    for (const p of this.puffs) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 0.9; p.r += H * 0.075 * dt;
      const k = p.life / p.max, al = 0.13 * Math.sin(Math.PI * k ** 0.7), gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      gr.addColorStop(0, `rgba(205,222,235,${al * this.dim})`);
      gr.addColorStop(1, 'rgba(205,222,235,0)');
      g.fillStyle = gr;
      g.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    const out = SNOW.has(name), want = this.still ? 0 : out ? 150 : 34;
    while (this.flakes.length < want) this.flakes.push({ x: Math.random(), y: Math.random(), z: 0.3 + Math.random() });
    this.flakes.length = Math.min(this.flakes.length, want);
    for (const f of this.flakes) {
      f.x += dt * f.z * (out ? 0.10 : 0.004) * (1 + 0.5 * Math.sin(this.t * 0.7 + f.z * 9)); f.y += dt * f.z * (out ? 0.11 : 0.005);
      if (f.x > 1) f.x -= 1;
      if (f.y > 1) f.y -= 1;
      const near = Math.max(0, 1 - Math.hypot((f.x - this.beam[0]) * W / H, f.y - this.beam[1]) / 0.55), al = (out ? 0.16 : 0) + near * (out ? 0.5 : 0.30) * this.power;
      if (al > 0.01) ((g.fillStyle = `rgba(222,232,240,${al * this.dim})`), g.beginPath(), g.arc(f.x * W, f.y * H, f.z * H * (out ? 0.0021 : 0.0011), 0, 7), g.fill());
    }
    g.globalCompositeOperation = 'source-over';
  }
}
