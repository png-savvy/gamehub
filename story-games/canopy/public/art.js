'use strict';
// The picture: one painted shot at a time, crossfaded, drifting slowly like a camera, with weather on top.
// Shots and the list of finished images come from art.json. A shot without an image yet is drawn as a
// stand-in card showing what the picture will be, so the scene still reads.
window.ART = (() => {
  let data = { shots: {}, have: [] };
  let base = './';
  const have = new Set();
  const layers = [];
  let front = 0,
    shown = null,
    currentInfo = { shotId: null, imgId: null, mode: 'none' };
  const PALETTE = {
    strip: ['#3b2a1a', '#c8783c', '#f3c27a'],
    hangar: ['#1b2228', '#3d4a52', '#7d8b91'],
    cabin: ['#1d2b2a', '#4f7a5b', '#c9d7a8'],
    storm: ['#07090f', '#1d2a3c', '#5c7391'],
    sky: ['#203b2a', '#4f8a4f', '#b8d8a0'],
    canopy: ['#0f2416', '#2f6b3a', '#a9d18e'],
    forest: ['#0d1f13', '#2a5a33', '#8fbf73'],
    forest_night: ['#04070d', '#0f1e2e', '#2e4a63'],
    creek: ['#14200f', '#4b5a2a', '#a6a35a'],
    ridge: ['#16241a', '#4d6e4a', '#c3d4b0'],
    road: ['#2b170d', '#8a4a26', '#e2a86b'],
    stream: ['#1a1a0c', '#7a5a1e', '#d99a3a'],
    camp: ['#05080f', '#13223a', '#30486b'],
    fire: ['#120704', '#6e2c10', '#f09a3e'],
    river: ['#1d1a14', '#6b5a3c', '#c8b38a'],
    landing: ['#1a1712', '#5a4d3a', '#a4927a'],
    rapids: ['#0f1a1f', '#4c6e78', '#e6f2f2'],
    calm: ['#16241f', '#5d8a78', '#d7e8de'],
    village: ['#2a1508', '#b8602a', '#f7c77a'],
    village_night: ['#08060a', '#3a1f14', '#d9853a'],
    dawn: ['#1c1a2c', '#a8707a', '#f6cf9a'],
  };
  // the bible's set names, drawn with the nearest palette above
  Object.assign(PALETTE, {
    airstrip: PALETTE.strip, tower: PALETTE.hangar, kapok: PALETTE.canopy, vargas_night: PALETTE.camp, flooded_forest: PALETTE.forest,
    chase: PALETTE.river, itai: PALETTE.village, clinic: PALETTE.village_night, itai_night: PALETTE.village_night, itai_dawn: PALETTE.dawn,
    town: PALETTE.road, capital: PALETTE.hangar,
  });

  let heroCuts = {};
  // Immediate 2K fallbacks for Chapter 1 heroes not yet painted (auto-replaced once painted at 2K)
  const EARLY_FALLBACKS = {
    c1_sam_01: { hero: 'c1_open_case_05', origin: '72% 36%', zoom: 1.24, move: 'pull' },
    c1_sam_est: { hero: 'c1_open_case_07', origin: '50% 40%', zoom: 1.04, move: 'pull' },
    c1_luz_01: { hero: 'c1_open_01', origin: '32% 32%', zoom: 1.36, move: 'push' },
  };

  async function load(b) {
    base = b;
    try {
      const [artRes, cutsRes] = await Promise.all([
        fetch(base + 'art.json'),
        fetch(base + 'hero-cuts.json').catch(() => null),
      ]);
      data = await artRes.json();
      data.have.forEach((id) => have.add(id));
      if (cutsRes && cutsRes.ok) heroCuts = await cutsRes.json();
    } catch {}
  }
  function mount(root) {
    for (let i = 0; i < 2; i++) {
      const el = document.createElement('div');
      el.className = 'shot';
      root.appendChild(el);
      layers.push(el);
    }
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  function standIn(el, id) {
    const s = data.shots[id] || { place: 'forest', desc: id, cast: [] };
    const [a, b, c] = PALETTE[s.place] || PALETTE.forest;
    el.style.backgroundImage = `radial-gradient(ellipse at 50% 35%, ${c}55, transparent 60%), linear-gradient(170deg, ${b} 0%, ${a} 70%)`;
    el.innerHTML = `<figure class="stand"><figcaption>${esc(s.desc)}</figcaption>${s.cast.length ? `<small>${s.cast.map(esc).join(' · ')}</small>` : ''}</figure>`;
  }
  function resolveCut(id) {
    if (have.has(id)) return { imgId: id, framing: null };
    const cut = heroCuts[id] || EARLY_FALLBACKS[id];
    if (cut) {
      if (have.has(cut.hero)) return { imgId: cut.hero, framing: cut };
      const fb = EARLY_FALLBACKS[cut.hero];
      if (fb && have.has(fb.hero)) return { imgId: fb.hero, framing: { ...cut, hero: fb.hero } };
    }
    return { imgId: id, framing: null };
  }

  // A new shot crossfades in; the same shot keeps drifting. Approach 1 uses full-game 2K hero crops from hero-cuts.json.
  function show(id, { cut = false, alt = null } = {}) {
    if (!id || !layers.length) return;
    let { imgId, framing } = resolveCut(id);
    if (!have.has(imgId) && alt && have.has(alt)) {
      imgId = alt;
      framing = null;
    }
    const key = framing ? `${id}@${imgId}` : imgId;
    if (key === shown) return;
    shown = key;
    currentInfo = { shotId: id, imgId, mode: framing ? '2k-crop' : have.has(imgId) ? 'direct' : 'stand-in' };
    const next = layers[1 - front],
      prev = layers[front];
    next.innerHTML = '';
    next.style.backgroundImage = '';
    next.style.transformOrigin = framing ? framing.origin : '50% 50%';
    next.style.setProperty('--z', framing ? String(framing.zoom) : '1');
    if (have.has(imgId)) next.style.backgroundImage = `url("${base}art/${imgId}.webp")`;
    else standIn(next, id);
    const moves = ['push', 'pull', 'left', 'right', 'rise'];
    next.dataset.move = (framing && framing.move) || data.shots[id]?.move || moves[[...id].reduce((h, ch) => h + ch.charCodeAt(0), 0) % moves.length];
    next.classList.remove('on');
    void next.offsetWidth;
    next.style.transitionDuration = cut ? '0.25s' : framing ? '0.55s' : '';
    next.classList.add('on');
    prev.classList.remove('on');
    front = 1 - front;
  }
  function preload(id, alt) {
    if (!id) return;
    let { imgId } = resolveCut(id);
    if (!have.has(imgId)) imgId = alt;
    if (imgId && have.has(imgId)) new Image().src = `${base}art/${imgId}.webp`;
  }

  // ---------- weather ----------
  let canvas, g2, weather = 'none', drops = [], raf;
  const WEATHER = {
    rain: 'rain', airstrip_wind: 'wind', storm: 'storm', night_rain: 'rain', night_dogs: 'fireflies', night_jungle: 'fireflies',
    campfire: 'embers', fire_big: 'embers', village_night: 'embers', jungle_morning: 'mist', canopy: 'motes', jungle_day: 'motes',
    river_flood: 'mist', river_calm: 'mist', rapids: 'spray', village_dawn: 'mist', flooded_trees: 'mist', creek: 'motes', underwater: 'bubbles',
    night_chase: 'rain', night_quiet: 'fireflies', stream: 'motes', jungle_high: 'mist', wind_high: 'wind',
  };
  function weatherFor(amb) {
    const w = WEATHER[amb] || 'none';
    if (w === weather) return;
    weather = w;
    drops = [];
  }
  function sky(c) {
    canvas = c;
    g2 = c.getContext('2d');
    const size = () => ((c.width = innerWidth * devicePixelRatio), (c.height = innerHeight * devicePixelRatio));
    size();
    addEventListener('resize', size);
    cancelAnimationFrame(raf);
    const frame = () => {
      draw();
      raf = requestAnimationFrame(frame);
    };
    frame();
  }
  function spawn() {
    const W = canvas.width,
      H = canvas.height,
      r = Math.random;
    if (weather === 'rain' || weather === 'storm') return { x: r() * W * 1.2, y: -20, v: 18 + r() * 14, l: 14 + r() * 18 };
    if (weather === 'fireflies') return { x: r() * W, y: H * (0.3 + r() * 0.7), t: r() * 6, s: 1.5 + r() * 2.5 };
    if (weather === 'embers') return { x: W * (0.3 + r() * 0.4), y: H + 10, v: 0.6 + r() * 1.4, t: r() * 6, s: 1 + r() * 2.5 };
    if (weather === 'mist') return { x: r() * W, y: H * (0.4 + r() * 0.6), v: 0.15 + r() * 0.3, s: 120 + r() * 260, a: 0.03 + r() * 0.05 };
    if (weather === 'motes') return { x: r() * W, y: r() * H, v: 0.1 + r() * 0.3, t: r() * 6, s: 0.8 + r() * 1.8 };
    if (weather === 'spray') return { x: r() * W, y: H * (0.6 + r() * 0.4), vx: (r() - 0.5) * 6, vy: -4 - r() * 6, s: 1 + r() * 3 };
    if (weather === 'wind') return { x: -40, y: r() * H, v: 6 + r() * 8, l: 40 + r() * 60 };
    if (weather === 'bubbles') return { x: r() * W, y: H + 10, v: 1 + r() * 2, s: 2 + r() * 5 };
    return null;
  }
  const COUNT = { rain: 260, storm: 420, fireflies: 40, embers: 50, mist: 18, motes: 60, spray: 120, wind: 50, bubbles: 40 };
  function draw() {
    if (!g2) return;
    const W = canvas.width,
      H = canvas.height;
    g2.clearRect(0, 0, W, H);
    const n = COUNT[weather] || 0;
    while (drops.length < n) {
      const d = spawn();
      if (!d) break;
      if (weather !== 'rain' && weather !== 'storm' && weather !== 'embers' && weather !== 'spray' && weather !== 'bubbles' && weather !== 'wind') d.y = d.y;
      drops.push(d);
    }
    drops.length = Math.min(drops.length, n);
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      if (weather === 'rain' || weather === 'storm') {
        g2.strokeStyle = 'rgba(190,210,230,0.35)';
        g2.lineWidth = devicePixelRatio;
        g2.beginPath();
        g2.moveTo(d.x, d.y);
        g2.lineTo(d.x - d.l * 0.25, d.y + d.l);
        g2.stroke();
        d.y += d.v;
        d.x -= d.v * 0.25;
        if (d.y > H) drops[i] = spawn();
      } else if (weather === 'fireflies' || weather === 'motes') {
        d.t += 0.02;
        const glow = weather === 'fireflies' ? 0.5 + 0.5 * Math.sin(d.t * 2) : 0.35;
        g2.fillStyle = weather === 'fireflies' ? `rgba(220,255,140,${glow})` : `rgba(255,250,220,${glow * 0.6})`;
        g2.beginPath();
        g2.arc(d.x + Math.sin(d.t) * 10, d.y + Math.cos(d.t * 0.7) * 8, d.s * devicePixelRatio, 0, 7);
        g2.fill();
        if (weather === 'motes') d.y -= d.v;
        if (d.y < 0) d.y = H;
      } else if (weather === 'embers') {
        d.t += 0.05;
        d.y -= d.v;
        g2.fillStyle = `rgba(255,${140 + Math.sin(d.t) * 60},60,${Math.min(1, d.y / H)})`;
        g2.beginPath();
        g2.arc(d.x + Math.sin(d.t) * 12, d.y, d.s * devicePixelRatio, 0, 7);
        g2.fill();
        if (d.y < H * 0.2) drops[i] = spawn();
      } else if (weather === 'mist') {
        const grd = g2.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.s * devicePixelRatio);
        grd.addColorStop(0, `rgba(230,240,235,${d.a})`);
        grd.addColorStop(1, 'rgba(230,240,235,0)');
        g2.fillStyle = grd;
        g2.fillRect(d.x - d.s * 2, d.y - d.s * 2, d.s * 4, d.s * 4);
        d.x += d.v;
        if (d.x - d.s > W) d.x = -d.s;
      } else if (weather === 'spray') {
        d.x += d.vx;
        d.y += d.vy;
        d.vy += 0.3;
        g2.fillStyle = 'rgba(240,250,255,0.6)';
        g2.fillRect(d.x, d.y, d.s, d.s);
        if (d.y > H) drops[i] = spawn();
      } else if (weather === 'wind') {
        g2.strokeStyle = 'rgba(255,255,255,0.08)';
        g2.beginPath();
        g2.moveTo(d.x, d.y);
        g2.lineTo(d.x + d.l, d.y + 2);
        g2.stroke();
        d.x += d.v;
        if (d.x > W) drops[i] = spawn();
      } else if (weather === 'bubbles') {
        d.y -= d.v;
        g2.strokeStyle = 'rgba(220,240,255,0.4)';
        g2.beginPath();
        g2.arc(d.x, d.y, d.s, 0, 7);
        g2.stroke();
        if (d.y < 0) drops[i] = spawn();
      }
    }
    if (weather === 'storm' && Math.random() < 0.004) flash();
  }
  function flash() {
    document.body.classList.remove('flash');
    void document.body.offsetWidth;
    document.body.classList.add('flash');
  }
  const SHAKE = new Set(['thunder', 'plane_crash', 'explosion', 'shots', 'crash_wood', 'fall_crash', 'creak_big', 'engine_cough', 'struggle', 'dive']);
  function hit(sfx) {
    if (sfx === 'thunder' || sfx === 'explosion' || sfx === 'flare') flash();
    if (!SHAKE.has(sfx)) return;
    document.body.classList.remove('shake');
    void document.body.offsetWidth;
    document.body.classList.add('shake');
  }

  return { load, mount, show, preload, sky, weatherFor, hit, flash, current: () => currentInfo, get shots() {
    return data.shots;
  } };
})();
