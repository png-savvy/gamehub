'use strict';
// Dynamic Facial Expression Portrait Rig for Canopy.
// Static, grounded painted portraits with situation-driven facial expressions
// (brows, smile/frown, eye intensity, mood lighting, subtle blinking) — NO lip-sync or head bobbing.
window.FACE_RIG = (() => {
  // Exact normalized landmarks measured on public/refs/*_face.webp (y=0 top, y=1 bottom)
  // crop: [x0, y0, size] crops out any ref-sheet side-profile edge cleanly
  const RIGS = {
    ROSA: { le: [0.40, 0.405], re: [0.575, 0.405], eyeR: 0.048, lb: [0.40, 0.345], rb: [0.575, 0.345], mouth: [0.49, 0.595], mouthW: 0.095, crop: [0.08, 0.02, 0.84], sunglasses: 0 },
    TEO: { le: [0.445, 0.455], re: [0.64, 0.455], eyeR: 0.052, lb: [0.445, 0.39], rb: [0.64, 0.39], mouth: [0.545, 0.645], mouthW: 0.095, crop: [0.12, 0.04, 0.84], sunglasses: 0 },
    SAM: { le: [0.415, 0.355], re: [0.585, 0.355], eyeR: 0.045, lb: [0.415, 0.295], rb: [0.585, 0.295], mouth: [0.505, 0.545], mouthW: 0.105, crop: [0.09, 0.02, 0.84], sunglasses: 0 },
    GRANT: { le: [0.38, 0.38], re: [0.555, 0.38], eyeR: 0.046, lb: [0.38, 0.32], rb: [0.555, 0.32], mouth: [0.465, 0.56], mouthW: 0.09, crop: [0.09, 0.02, 0.82], sunglasses: 0 },
    VARGAS: { le: [0.46, 0.385], re: [0.645, 0.385], eyeR: 0.045, lb: [0.46, 0.325], rb: [0.645, 0.325], mouth: [0.555, 0.57], mouthW: 0.095, crop: [0.13, 0.02, 0.84], sunglasses: 0 },
    BRITO: { le: [0.375, 0.41], re: [0.56, 0.41], eyeR: 0.05, lb: [0.375, 0.325], rb: [0.56, 0.325], mouth: [0.465, 0.595], mouthW: 0.1, crop: [0.16, 0.02, 0.8], sunglasses: 1 },
    LUZ: { le: [0.455, 0.455], re: [0.645, 0.455], eyeR: 0.046, lb: [0.455, 0.39], rb: [0.645, 0.39], mouth: [0.555, 0.625], mouthW: 0.095, crop: [0.15, 0.02, 0.82], sunglasses: 0 },
    ANA: { le: [0.42, 0.395], re: [0.6, 0.395], eyeR: 0.046, lb: [0.42, 0.33], rb: [0.6, 0.33], mouth: [0.51, 0.58], mouthW: 0.095, crop: [0.06, 0.02, 0.88], sunglasses: 0 },
  };

  function presetFor(emotion) {
    const e = String(emotion || '').toLowerCase();
    if (/teas|amus|play|smirk|grin|joke|sly/.test(e)) {
      return { smile: 0.85, browInner: -0.08, browOuter: 0.65, squint: 0.25, asym: 0.35, blinkRate: 1.0, tint: [1.05, 1.01, 0.94] };
    }
    if (/warm|affect|gentl|tender|reliev|hopef|fond|smile|kind/.test(e)) {
      return { smile: 0.72, browInner: 0.25, browOuter: 0.25, squint: 0.18, asym: 0.05, blinkRate: 0.9, tint: [1.06, 1.02, 0.94] };
    }
    if (/shock|alarm|panic|urg|fear|scar|terr|frant|gasp/.test(e)) {
      return { smile: -0.25, browInner: 0.82, browOuter: 0.72, squint: -0.28, asym: 0.0, blinkRate: 1.35, tint: [1.04, 0.95, 0.92] };
    }
    if (/angr|fierc|sharp|tens|stern|bark|snap|furi|hard|warn|threat|defian/.test(e)) {
      return { smile: -0.58, browInner: -0.9, browOuter: 0.18, squint: 0.45, asym: 0.12, blinkRate: 0.8, tint: [1.02, 0.96, 0.95] };
    }
    if (/sad|haunt|guilt|tire|quiet|worr|sorrow|hurt|broken|regret|soft|low|plead|grief/.test(e)) {
      return { smile: -0.45, browInner: 0.78, browOuter: -0.48, squint: 0.2, asym: 0.0, blinkRate: 0.65, tint: [0.93, 0.96, 1.04] };
    }
    if (/cold|guard|flat|suspic|dry|skept|wary|cool|calcul|calm|deadpan/.test(e)) {
      return { smile: -0.18, browInner: -0.35, browOuter: 0.32, squint: 0.34, asym: 0.4, blinkRate: 0.7, tint: [0.95, 0.98, 1.03] };
    }
    if (/determin|stead|firm|focus|resolv|serious|grav/.test(e)) {
      return { smile: -0.08, browInner: -0.35, browOuter: -0.08, squint: 0.18, asym: 0.0, blinkRate: 0.85, tint: [1.0, 1.0, 0.99] };
    }
    return { smile: 0.06, browInner: 0.0, browOuter: 0.05, squint: 0.04, asym: 0.0, blinkRate: 0.9, tint: [1.0, 1.0, 1.0] };
  }

  const VS = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FS = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uTex;
    uniform vec3 uCrop;
    uniform vec2 uLE;
    uniform vec2 uRE;
    uniform float uEyeR;
    uniform vec2 uLB;
    uniform vec2 uRB;
    uniform vec2 uMouth;
    uniform float uMouthW;
    uniform float uSunglasses;

    uniform float uSmile;
    uniform float uBrowInner;
    uniform float uBrowOuter;
    uniform float uAsym;
    uniform float uSquint;
    uniform float uBlink;
    uniform float uRadio;
    uniform float uTime;
    uniform vec3 uTint;

    float gauss(vec2 d, vec2 r) {
      vec2 q = d / r;
      return exp(-dot(q, q));
    }

    void main() {
      // Static, steady portrait framing (no bobbing, no zoom drift)
      vec2 p = uCrop.xy + vUv * uCrop.z;
      vec2 uv = p;
      float furrowShade = 0.0;

      // 1. EYEBROWS (inner + outer kernels; negative dy on UV moves texture DOWN on screen)
      vec2 midB = 0.5 * (uLB + uRB);
      vec2 lIn = mix(uLB, midB, 0.42);
      vec2 rIn = mix(uRB, midB, 0.42);
      vec2 lOut = uLB + vec2(-0.042, 0.004);
      vec2 rOut = uRB + vec2(0.042, 0.004);

      float gLIn = gauss(p - lIn, vec2(0.042, 0.028));
      float gRIn = gauss(p - rIn, vec2(0.042, 0.028));
      float gLOut = gauss(p - lOut, vec2(0.044, 0.028));
      float gROut = gauss(p - rOut, vec2(0.044, 0.028));

      uv.y += (gLIn + gRIn) * uBrowInner * 0.022;
      uv.y += gLOut * (uBrowOuter - uAsym * 0.35) * 0.018;
      uv.y += gROut * (uBrowOuter + uAsym * 0.45) * 0.020;

      float furrow = max(0.0, -uBrowInner);
      uv.x += (gLIn - gRIn) * furrow * 0.007;
      furrowShade = gauss(p - (midB + vec2(0.0, 0.012)), vec2(0.022, 0.018)) * furrow * 0.12;

      // 2. EYES: squint / wide-eyed intensity
      if (uSunglasses < 0.5) {
        vec2 dL = p - uLE;
        vec2 dR = p - uRE;
        float sL = gauss(dL, vec2(uEyeR * 1.15, uEyeR * 0.65));
        float sR = gauss(dR, vec2(uEyeR * 1.15, uEyeR * 0.65));
        uv.y += (dL.y * sL + dR.y * sR) * uSquint * 0.42;
      }

      // 3. SMILE / FROWN + subtle cheek lift (closed mouth, zero lip-sync)
      vec2 mL = uMouth + vec2(-uMouthW * 0.88, 0.0);
      vec2 mR = uMouth + vec2(uMouthW * 0.88, 0.0);
      float gML = gauss(p - mL, vec2(0.048, 0.040));
      float gMR = gauss(p - mR, vec2(0.048, 0.040));

      uv.y += (gML + gMR) * uSmile * 0.022;
      uv.x += (gML - gMR) * uSmile * 0.010;

      float posSmile = max(0.0, uSmile);
      float gCheekL = gauss(p - vec2(uLE.x - 0.01, uLE.y + 0.085), vec2(0.06, 0.045));
      float gCheekR = gauss(p - vec2(uRE.x + 0.01, uRE.y + 0.085), vec2(0.06, 0.045));
      uv.y += (gCheekL + gCheekR) * posSmile * 0.011;

      vec4 col = texture2D(uTex, clamp(uv, 0.002, 0.998));
      col.rgb *= (1.0 - furrowShade);

      // 4. NATURAL EYELID BLINK (uses portrait's own upper-eyelid skin tone)
      if (uSunglasses < 0.5 && uBlink > 0.01) {
        for (int i = 0; i < 2; i++) {
          vec2 ec = (i == 0) ? uLE : uRE;
          vec2 ed = p - ec;
          float rx = uEyeR * 1.02;
          float ry = uEyeR * 0.48;
          float ex = ed.x / rx;
          if (abs(ex) < 1.15) {
            float topY = ec.y - ry * sqrt(max(0.0, 1.0 - ex * ex * 0.88));
            float botY = ec.y + ry * 0.85 * sqrt(max(0.0, 1.0 - ex * ex * 0.88));
            float lidY = mix(topY - 0.004, botY + 0.003, uBlink);
            float inEye = smoothstep(topY - 0.006, topY + 0.004, p.y) * smoothstep(botY + 0.006, botY - 0.002, p.y) * (1.0 - smoothstep(0.88, 1.08, abs(ex)));
            float covered = (1.0 - smoothstep(lidY - 0.005, lidY + 0.004, p.y)) * inEye;
            if (covered > 0.001) {
              vec3 lidSkin = texture2D(uTex, clamp(vec2(p.x, topY - 0.016), 0.002, 0.998)).rgb * 0.94;
              float lash = exp(-pow((p.y - lidY) / 0.0045, 2.0)) * inEye * uBlink;
              col.rgb = mix(col.rgb, lidSkin, covered * 0.95);
              col.rgb *= (1.0 - lash * 0.52);
            }
          }
        }
      }

      // 5. Mood lighting tint + radio scanlines if speaking over radio
      col.rgb *= uTint;
      if (uRadio > 0.5) {
        float lum = dot(col.rgb, vec3(0.299, 0.587, 0.114));
        col.rgb = mix(col.rgb, vec3(lum * 0.82, lum * 1.04, lum * 0.86), 0.45);
        float scan = 0.92 + 0.08 * sin(vUv.y * 160.0 + uTime * 8.0);
        col.rgb *= scan;
      }

      // Soft cinematic portrait edge vignette
      float vig = smoothstep(0.95, 0.42, length((vUv - 0.5) * vec2(1.12, 1.12)));
      col.rgb *= (0.76 + 0.24 * vig);

      gl_FragColor = vec4(col.rgb, 1.0);
    }
  `;

  let canvas = null,
    gl = null,
    prog = null,
    uni = {};
  const textures = new Map();
  let currentWho = null,
    targetPreset = presetFor(''),
    isRadio = false;

  const cur = { smile: 0, browInner: 0, browOuter: 0, asym: 0, squint: 0, tint: [1, 1, 1] };
  let blink = 0,
    blinkTimer = 2.6,
    blinkPhase = -1;
  let lastT = performance.now(),
    running = false;

  function initWebGL(el) {
    canvas = el;
    gl = el.getContext('webgl', { alpha: false, antialias: true, preserveDrawingBuffer: false });
    if (!gl) return false;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn('FACE_RIG shader:', gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VS);
    const fs = compile(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return (gl = null, false);
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return (gl = null, false);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    [
      'uTex', 'uCrop', 'uLE', 'uRE', 'uEyeR', 'uLB', 'uRB', 'uMouth', 'uMouthW', 'uSunglasses',
      'uSmile', 'uBrowInner', 'uBrowOuter', 'uAsym', 'uSquint', 'uBlink', 'uRadio', 'uTime', 'uTint',
    ].forEach((n) => (uni[n] = gl.getUniformLocation(prog, n)));
    return true;
  }

  function loadTex(base, who) {
    if (textures.has(who)) return textures.get(who);
    const rec = { tex: null, ready: false, img: new Image() };
    textures.set(who, rec);
    rec.img.crossOrigin = 'anonymous';
    rec.img.onload = () => {
      if (!gl) return;
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, rec.img);
      rec.tex = t;
      rec.ready = true;
    };
    rec.img.src = base + 'refs/' + who + '_face.webp';
    return rec;
  }

  function mount(el) {
    if (!el) return;
    if (canvas === el && gl) return;
    initWebGL(el);
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  }

  function set(base, who, emotion, opts = {}) {
    if (!who || !RIGS[who]) {
      currentWho = null;
      return false;
    }
    const changed = currentWho !== who;
    currentWho = who;
    isRadio = !!opts.radio;
    targetPreset = presetFor(emotion);
    loadTex(base, who);
    if (changed) {
      cur.smile = targetPreset.smile;
      cur.browInner = targetPreset.browInner;
      cur.browOuter = targetPreset.browOuter;
      cur.asym = targetPreset.asym;
      cur.squint = targetPreset.squint;
      cur.tint = targetPreset.tint.slice();
      blink = 0;
      blinkPhase = -1;
      blinkTimer = 2.2 + Math.random() * 2.6;
    }
    return true;
  }

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (!gl || !currentWho) return;
    const rec = textures.get(currentWho);
    const rig = RIGS[currentWho];
    if (!rec || !rec.ready || !rig) return;

    // Smoothly transition between situation-driven expressions
    const k = Math.min(1, dt * 6.5);
    cur.smile += (targetPreset.smile - cur.smile) * k;
    cur.browInner += (targetPreset.browInner - cur.browInner) * k;
    cur.browOuter += (targetPreset.browOuter - cur.browOuter) * k;
    cur.asym += (targetPreset.asym - cur.asym) * k;
    cur.squint += (targetPreset.squint - cur.squint) * k;
    for (let i = 0; i < 3; i++) cur.tint[i] += (targetPreset.tint[i] - cur.tint[i]) * k;

    // Subtle occasional blink
    if (blinkPhase < 0) {
      blinkTimer -= dt * (targetPreset.blinkRate || 1);
      if (blinkTimer <= 0) {
        blinkPhase = 0;
        blinkTimer = 2.8 + Math.random() * 3.4;
      }
      blink = 0;
    } else {
      blinkPhase += dt;
      if (blinkPhase < 0.065) blink = blinkPhase / 0.065;
      else if (blinkPhase < 0.095) blink = 1;
      else if (blinkPhase < 0.21) blink = 1 - (blinkPhase - 0.095) / 0.115;
      else {
        blink = 0;
        blinkPhase = -1;
      }
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, rec.tex);
    gl.uniform1i(uni.uTex, 0);
    gl.uniform3fv(uni.uCrop, rig.crop);
    gl.uniform2fv(uni.uLE, rig.le);
    gl.uniform2fv(uni.uRE, rig.re);
    gl.uniform1f(uni.uEyeR, rig.eyeR);
    gl.uniform2fv(uni.uLB, rig.lb);
    gl.uniform2fv(uni.uRB, rig.rb);
    gl.uniform2fv(uni.uMouth, rig.mouth);
    gl.uniform1f(uni.uMouthW, rig.mouthW);
    gl.uniform1f(uni.uSunglasses, rig.sunglasses);

    gl.uniform1f(uni.uSmile, cur.smile);
    gl.uniform1f(uni.uBrowInner, cur.browInner);
    gl.uniform1f(uni.uBrowOuter, cur.browOuter);
    gl.uniform1f(uni.uAsym, cur.asym);
    gl.uniform1f(uni.uSquint, cur.squint);
    gl.uniform1f(uni.uBlink, blink);
    gl.uniform1f(uni.uRadio, isRadio ? 1 : 0);
    gl.uniform1f(uni.uTime, now * 0.001);
    gl.uniform3fv(uni.uTint, cur.tint);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  return { mount, set, has: (who) => !!RIGS[who] };
})();
