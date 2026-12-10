// Rival Park - each game's look outside its own canvas: the lobby card art and the colours of the intro/result cards
// and phone controls. Every game has its own art style (see view-<id>.js); these follow it.
(function () {
  const RP = window.RP, TAU = Math.PI * 2;
  const SERIF = 'Georgia, "Times New Roman", serif';

  RP.THEME = {
    chase: { bg: '#f4ead2', edge: '#1f2a44', line: 'dashed', title: '#c4552d', tsh: '#1f2a44', text: '#1f2a44', soft: '#5d6274', chip: '#e7d9b8', btn: '#e3a72b', ink: '#1f2a44', rad: '8px', font: 'Rockwell, "Roboto Slab", "DejaVu Serif", ' + SERIF, stick: '#fffaf0' },
    manor: { bg: '#e8d8b2', edge: '#120d09', line: 'double', title: '#120d09', tsh: 'transparent', text: '#3b2a1a', soft: '#6b5638', chip: '#d6c296', btn: '#ffb23e', ink: '#120d09', rad: '3px', font: 'Baskerville, "Palatino Linotype", Palatino, ' + SERIF, stick: '#e8d8b2' },
    orchard: { bg: '#f7efd9', edge: '#8a5a3a', line: 'solid', title: '#d9482f', tsh: '#f6d76b', text: '#24452c', soft: '#5f7a52', chip: '#eadfbf', btn: '#f6d76b', ink: '#24452c', rad: '12px', font: '"Cooper Black", "Bookman Old Style", ' + SERIF, stick: '#f7efd9' },
    parade: { bg: '#1b0b2b', edge: '#f2cf73', line: 'solid', title: '#f2cf73', tsh: '#7a1f52', text: '#f6e7c3', soft: '#d9b8c9', chip: '#34143f', btn: '#ffb52e', ink: '#3a1445', rad: '16px', font: SERIF, stick: '#f6e7c3' },
    maze: { bg: '#3a3431', edge: '#e8b93c', line: 'solid', title: '#fbe28a', tsh: '#8a5f0c', text: '#f1deb0', soft: '#c4a26b', chip: '#5a514b', btn: '#e8b93c', ink: '#2a2522', rad: '4px', font: '"Palatino Linotype", Palatino, "Book Antiqua", ' + SERIF, stick: '#f1deb0' },
    comet: { bg: '#f3e8cc', edge: '#1b2960', line: 'solid', title: '#ff5a38', tsh: '#2fb8a2', text: '#1b2960', soft: '#4a568a', chip: '#e4d7b4', btn: '#ff5a38', ink: '#f3e8cc', rad: '0px', font: '"Arial Narrow", "Helvetica Neue", Arial, sans-serif', stick: '#f3e8cc' },
    dig: { bg: '#f0e2bb', edge: '#3b2616', line: 'solid', title: '#b3261e', tsh: 'transparent', text: '#3b2616', soft: '#7a5c3a', chip: '#e0cc9a', btn: '#f2b82e', ink: '#3b2616', rad: '3px', font: '"Courier New", Courier, monospace', stick: '#f0e2bb' },
    titan: { bg: '#08264f', edge: '#eef6ff', line: 'double', title: '#ffd21f', tsh: '#061229', text: '#eef6ff', soft: '#9fd8f5', chip: '#0f3f7a', btn: '#ff6a13', ink: '#061229', rad: '0px', font: '"Courier New", Courier, monospace', stick: '#eef6ff' }
  };
  RP.applyTheme = function (id) {
    const th = RP.THEME[id], st = document.body.style;
    if (!th) return;
    document.body.dataset.game = id;
    for (const k of ['bg', 'edge', 'line', 'title', 'tsh', 'text', 'soft', 'chip', 'btn', 'ink', 'rad', 'font']) st.setProperty('--t-' + k, th[k]);
  };

  // ---- small helpers
  const rnd = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  function blob(x, cx, cy, r, n, wob, seed, rot) {
    x.beginPath();
    for (let i = 0; i <= n; i++) { const a = (i / n) * TAU + (rot || 0), rr = r * (1 + (rnd(seed + (i % n)) - 0.5) * wob); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    x.closePath();
  }
  function burst(x, cx, cy, r1, r2, n, rot) {
    x.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU + (rot || 0), r = i % 2 ? r2 : r1; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    x.closePath();
  }
  function hatch(x, x0, y0, w, h, gap, col, lw) {
    x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); x.strokeStyle = col; x.lineWidth = lw || 1; x.beginPath();
    for (let i = -h; i < w; i += gap) { x.moveTo(x0 + i, y0 + h); x.lineTo(x0 + i + h, y0); }
    x.stroke(); x.restore();
  }
  function dots(x, x0, y0, w, h, gap, r, col) {
    x.fillStyle = col; x.beginPath();
    for (let j = 0, yy = y0; yy < y0 + h; yy += gap * 0.5, j++) for (let xx = x0 + (j % 2) * gap * 0.5; xx < x0 + w; xx += gap) { x.moveTo(xx + r, yy); x.arc(xx, yy, r, 0, TAU); }
    x.fill();
  }

  const T = {};

  // Dash Bandit: cut-paper collage
  T.chase = function (x, w, h, t) {
    x.fillStyle = '#f4ead2'; x.fillRect(0, 0, w, h);
    const sheet = (col, pts) => {
      x.save(); x.translate(4, 5); x.fillStyle = 'rgba(31,42,68,0.22)'; x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.fill(); x.restore();
      x.fillStyle = '#fffaf0'; x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1] - 3)); x.fill();
      x.fillStyle = col; x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.fill();
    };
    const tear = []; for (let i = 0; i <= 12; i++) tear.push([i * 40, 60 + rnd(i) * 16]);
    sheet('#efc6ad', [[0, 0]].concat(tear.map((p) => [p[0], 150 - p[1] * 0.6 - p[0] * 0.16])).concat([[w, 0]]));
    sheet('#f2da8e', [[0, h]].concat(tear.map((p) => [p[0], 190 + p[1] * 0.4])).concat([[w, h]]));
    sheet('#465a29', [[300, 40], [455, 30], [462, 128], [296, 136]]);
    sheet('#71883a', [[306, 34], [450, 26], [456, 116], [302, 124]]);
    for (let k = 0; k < 3; k++) { x.save(); x.translate(3, 4); x.fillStyle = 'rgba(31,42,68,0.25)'; burst(x, 378, 76, 46 - k * 13, 34 - k * 10, 8, k * 0.3); x.fill(); x.restore(); x.fillStyle = ['#8f3a1e', '#c4552d', '#e3a72b'][k]; burst(x, 378, 76, 46 - k * 13, 34 - k * 10, 8, k * 0.3); x.fill(); }
    // ranger hat peeking over the hedge
    x.fillStyle = '#1f2a44'; x.beginPath(); x.ellipse(335, 134, 30, 7, 0, 0, TAU); x.fill(); x.fillRect(319, 112, 32, 22);
    // paw prints
    x.fillStyle = '#1f2a44';
    for (let i = 0; i < 4; i++) { const px = 60 + i * 52, py = 205 + (i % 2) * 22; x.globalAlpha = 0.35 + i * 0.18; x.beginPath(); x.ellipse(px, py, 9, 7, 0, 0, TAU); for (let k = -1; k <= 1; k++) { x.moveTo(px + 12 + 3, py + k * 8); x.arc(px + 12, py + k * 8, 3.4, 0, TAU); } x.fill(); }
    x.globalAlpha = 1;
    // the Bandit puppet
    const bx = 300 + Math.sin(t * 1.4) * 10, by = 200, sw = Math.sin(t * 9) * 0.5;
    const body = () => {
      x.beginPath(); x.ellipse(bx - 40, by + 4, 26, 11, -0.3, 0, TAU); x.fill();
      for (const s of [-1, 1]) { x.save(); x.translate(bx + s * 10, by + 22); x.rotate(s * sw); x.beginPath(); x.ellipse(0, 12, 8, 14, 0, 0, TAU); x.fill(); x.restore(); }
      x.beginPath(); x.ellipse(bx, by, 26, 30, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(bx + 12, by - 32, 22, 0, TAU); x.fill();
      x.beginPath(); x.moveTo(bx - 4, by - 46); x.lineTo(bx + 2, by - 64); x.lineTo(bx + 12, by - 48); x.fill(); x.beginPath(); x.moveTo(bx + 16, by - 50); x.lineTo(bx + 28, by - 64); x.lineTo(bx + 30, by - 44); x.fill();
    };
    x.save(); x.translate(5, 6); x.fillStyle = 'rgba(31,42,68,0.25)'; body(); x.restore();
    x.fillStyle = '#fffaf0'; x.save(); x.translate(bx, by); x.scale(1.09, 1.07); x.translate(-bx, -by); body(); x.restore();
    x.fillStyle = '#c4552d'; body();
    x.fillStyle = '#1f2a44'; for (let i = 0; i < 2; i++) { x.beginPath(); x.ellipse(bx - 36 - i * 14, by + 1 + i * 6, 4, 10, -0.3, 0, TAU); x.fill(); }
    x.beginPath(); x.ellipse(bx + 16, by - 34, 20, 8, 0, 0, TAU); x.fill();
    x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(bx + 9, by - 34, 3.5, 0, TAU); x.arc(bx + 24, by - 34, 3.5, 0, TAU); x.fill();
    x.fillStyle = '#c7a06b'; x.beginPath(); x.arc(bx - 20, by - 6, 15, 0, TAU); x.fill();
    for (let i = 0; i < 9; i++) { const k = (t * 0.9 + i * 0.37) % 1; x.fillStyle = ['#e3a72b', '#c4552d', '#71883a', '#1f2a44'][i % 4]; x.save(); x.translate(bx - 60 - k * 90, by - 30 + rnd(i) * 60 + k * 14); x.rotate(i + k * 4); x.fillRect(-5, -2.5, 10, 5); x.restore(); }
  };

  // Phantom Manor: pen and ink, with a lantern lifting the wash
  T.manor = function (x, w, h, t) {
    const plate = (lit) => {
      x.fillStyle = lit ? '#e8d8b2' : '#3a3f4a'; x.fillRect(0, 0, w, h);
      x.strokeStyle = lit ? '#3b2a1a' : '#15171d'; x.lineWidth = 1.5; x.beginPath();
      for (let y = 78; y < h; y += 32) { x.moveTo(0, y); x.lineTo(w, y); for (let k = 0; k < 6; k++) { const px = (k * 97 + y * 3) % w; x.moveTo(px, y); x.lineTo(px, y + 32); } }
      x.stroke();
      x.fillStyle = lit ? '#8a7350' : '#22252d'; x.fillRect(0, 0, w, 70);
      hatch(x, 0, 0, w, 70, 7, lit ? '#120d09' : '#0c0d11', 1.2); hatch(x, 0, 44, w, 26, 4, lit ? '#120d09' : '#0c0d11', 1);
      x.strokeStyle = lit ? '#120d09' : '#0c0d11'; x.lineWidth = 3; x.strokeRect(0, 70, w, 0.1);
    };
    plate(false);
    const a = Math.sin(t * 0.8) * 0.16, ox = 120, oy = 190;
    x.save(); x.beginPath(); x.moveTo(ox, oy); x.arc(ox, oy, 420, a - 0.3, a + 0.3); x.closePath(); x.arc(ox, oy, 46, 0, TAU); x.clip();
    plate(true); x.fillStyle = 'rgba(255,178,62,0.22)'; x.fillRect(0, 0, w, h); x.restore();
    x.save(); x.beginPath(); x.moveTo(ox, oy); x.arc(ox, oy, 420, a - 0.36, a - 0.3); x.closePath(); x.moveTo(ox, oy); x.arc(ox, oy, 420, a + 0.3, a + 0.36); x.closePath(); x.clip();
    x.fillStyle = '#e8d8b2'; x.fillRect(0, 0, w, h); hatch(x, 0, 0, w, h, 5, '#120d09', 2.2); x.restore();
    // the Phantom
    const px = 385, py = 150 + Math.sin(t * 2) * 5, lit = Math.abs(a) < 0.1;
    x.fillStyle = 'rgba(223,233,227,0.25)'; x.beginPath(); x.ellipse(px, py + 6, 46, 72, 0, 0, TAU); x.fill();
    x.fillStyle = '#dfe9e3'; x.beginPath(); x.moveTo(px - 30, py + 62);
    x.bezierCurveTo(px - 38, py - 20, px - 22, py - 70, px, py - 70); x.bezierCurveTo(px + 22, py - 70, px + 38, py - 20, px + 30, py + 62);
    for (let i = 0; i < 5; i++) x.lineTo(px + 30 - (i + 0.5) * 12, py + 62 + (i % 2 ? 0 : 16 + Math.sin(t * 3 + i) * 4));
    x.closePath(); x.fill(); x.strokeStyle = '#120d09'; x.lineWidth = 2.5; x.setLineDash([14, 5]); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#120d09'; x.beginPath(); x.ellipse(px, py - 36, 17, 22, 0, 0, TAU); x.fill();
    x.fillStyle = lit ? '#ffb23e' : '#dfe9e3'; x.beginPath(); x.arc(px - 6, py - 36, 2.6, 0, TAU); x.arc(px + 6, py - 36, 2.6, 0, TAU); x.fill();
    x.strokeStyle = '#b81f27'; x.lineWidth = 4; x.setLineDash([30, 10]); x.lineDashOffset = -t * 30; x.beginPath(); x.arc(ox, oy, 62 + Math.sin(t * 4) * 3, 0, TAU); x.stroke(); x.setLineDash([]);
    // the Seeker
    x.fillStyle = '#120d09'; x.beginPath(); x.moveTo(ox - 30, oy + 44); x.quadraticCurveTo(ox, oy - 40, ox + 30, oy + 44); x.closePath(); x.fill();
    x.fillStyle = '#35c46a'; x.beginPath(); x.moveTo(ox - 24, oy + 40); x.quadraticCurveTo(ox, oy - 30, ox + 24, oy + 40); x.closePath(); x.fill(); hatch(x, ox, oy - 20, 26, 62, 5, '#120d09', 1);
    x.fillStyle = '#f5ebd0'; x.strokeStyle = '#120d09'; x.lineWidth = 2.5; x.beginPath(); x.arc(ox, oy - 22, 15, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#120d09'; x.fillRect(ox - 13, oy - 60, 26, 26); x.fillRect(ox - 21, oy - 36, 42, 5);
    x.fillStyle = '#ffb23e'; x.fillRect(ox + 24, oy - 4, 12, 14); x.strokeRect(ox + 24, oy - 4, 12, 14);
    x.strokeStyle = '#e8d8b2'; x.lineWidth = 2; x.strokeRect(7, 7, w - 14, h - 14); x.lineWidth = 1; x.strokeRect(12, 12, w - 24, h - 24);
  };

  // Orchard Raid: gouache storybook, no outlines
  T.orchard = function (x, w, h, t) {
    x.fillStyle = '#a5ca5c'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#bcd971'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(i * 130 - 80, h); x.lineTo(i * 130 - 30, h); x.lineTo(i * 130 + 70, 0); x.lineTo(i * 130 + 20, 0); x.fill(); }
    x.strokeStyle = '#74a244'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i < 26; i++) { const gx = rnd(i) * w, gy = rnd(i + 50) * h; x.moveTo(gx, gy); x.lineTo(gx - 4, gy - 10); x.moveTo(gx + 5, gy); x.lineTo(gx + 8, gy - 9); } x.stroke();
    x.fillStyle = '#f7efd9'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(rnd(i + 9) * w, 150 + rnd(i + 20) * 110, 4, 0, TAU); x.fill(); }
    // hedge at right with a Keeper peeking
    x.fillStyle = '#2f6b3b'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(350 + i * 30, 214 + (i % 2) * 6, 30, 0, TAU); x.fill(); }
    const kx = 400, ky = 150 + Math.abs(Math.sin(t * 1.4)) * -10;
    x.fillStyle = '#b86a2c'; x.beginPath(); x.arc(kx + 3, ky + 3, 28, 0, TAU); x.fill(); x.fillStyle = '#e39a52'; x.beginPath(); x.arc(kx, ky, 28, 0, TAU); x.fill();
    x.fillStyle = '#5e3b26'; x.beginPath(); x.arc(kx - 9, ky + 2, 3.5, 0, TAU); x.arc(kx + 9, ky + 2, 3.5, 0, TAU); x.ellipse(kx, ky + 12, 5, 3.5, 0, 0, TAU); x.fill();
    x.fillStyle = '#d1a53a'; x.beginPath(); x.ellipse(kx + 2, ky - 16, 46, 12, 0, 0, TAU); x.fill(); x.fillStyle = '#f6d76b'; x.beginPath(); x.ellipse(kx, ky - 18, 46, 12, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(kx, ky - 28, 22, 14, 0, 0, TAU); x.fill();
    x.fillStyle = '#ff8a3d'; x.fillRect(kx - 22, ky - 24, 44, 6);
    x.fillStyle = '#4f9a47'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(346 + i * 30, 208 + (i % 2) * 6, 30, 0, TAU); x.fill(); }
    x.fillStyle = '#83c157'; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse(336 + rnd(i) * 130, 196 + rnd(i + 3) * 40, 8, 4, -0.6, 0, TAU); x.fill(); }
    // the tree
    x.fillStyle = '#74a244'; x.beginPath(); x.ellipse(150, 232, 100, 24, 0, 0, TAU); x.fill();
    x.fillStyle = '#5e3b26'; x.fillRect(138, 150, 30, 84); x.fillStyle = '#8a5a3a'; x.fillRect(134, 150, 26, 82);
    const lob = [[150, 100, 70], [96, 120, 46], [204, 118, 48], [130, 62, 46], [182, 66, 44]];
    x.fillStyle = '#2f6b3b'; for (const l of lob) { x.beginPath(); x.arc(l[0] + 6, l[1] + 7, l[2], 0, TAU); x.fill(); }
    x.fillStyle = '#4f9a47'; for (const l of lob) { x.beginPath(); x.arc(l[0], l[1], l[2], 0, TAU); x.fill(); }
    x.fillStyle = '#83c157'; for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse(80 + rnd(i + 30) * 130, 40 + rnd(i + 60) * 90, 10, 5, -0.7, 0, TAU); x.fill(); }
    x.fillStyle = '#b4d868'; for (let i = 0; i < 10; i++) { x.beginPath(); x.ellipse(80 + rnd(i + 80) * 90, 34 + rnd(i + 90) * 60, 8, 4, -0.7, 0, TAU); x.fill(); }
    for (let i = 0; i < 7; i++) {
      const fx = 92 + (i % 4) * 38 + rnd(i) * 10, fy = 72 + Math.floor(i / 4) * 46 + rnd(i + 5) * 14 + Math.sin(t * 2 + i) * 1.5, c = [['#d9482f', '#9c2f1e'], ['#f2a62e', '#b97414'], ['#f08f86', '#c5625a']][i % 3];
      x.fillStyle = c[1]; x.beginPath(); x.arc(fx + 2, fy + 2, 12, 0, TAU); x.fill(); x.fillStyle = c[0]; x.beginPath(); x.arc(fx, fy, 12, 0, TAU); x.fill();
      x.strokeStyle = '#f7efd9'; x.lineWidth = 3; x.beginPath(); x.arc(fx, fy, 7, 3.5, 4.5); x.stroke();
    }
    // a Raider with a sack
    const rx = 268 + Math.sin(t * 1.5) * 8, ry = 210;
    x.fillStyle = '#eadfbf'; x.beginPath(); x.arc(rx - 26, ry - 4, 19, 0, TAU); x.fill(); x.fillStyle = '#d9482f'; x.beginPath(); x.arc(rx - 30, ry - 18, 7, 0, TAU); x.fill();
    x.fillStyle = '#7a4bd0'; x.beginPath(); x.ellipse(rx + 2, ry + 3, 22, 26, 0, 0, TAU); x.arc(rx + 6, ry - 26, 19, 0, TAU); x.fill();
    x.fillStyle = '#a77bff'; x.beginPath(); x.ellipse(rx, ry, 22, 26, 0, 0, TAU); x.arc(rx + 4, ry - 28, 19, 0, TAU); x.fill();
    x.beginPath(); x.moveTo(rx - 10, ry - 40); x.lineTo(rx - 6, ry - 56); x.lineTo(rx + 2, ry - 44); x.moveTo(rx + 8, ry - 44); x.lineTo(rx + 16, ry - 56); x.lineTo(rx + 20, ry - 38); x.fill();
    x.fillStyle = '#f7efd9'; x.fillRect(rx - 20, ry - 6, 40, 6); x.fillRect(rx - 21, ry + 8, 42, 6);
    x.fillStyle = '#24452c'; x.beginPath(); x.arc(rx + 2, ry - 28, 3, 0, TAU); x.arc(rx + 14, ry - 28, 3, 0, TAU); x.fill();
  };

  // Copycat Carnival: lantern-lit masquerade
  T.parade = function (x, w, h, t) {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0f0a26'); g.addColorStop(1, '#34143f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { x.fillStyle = (i + j) % 2 ? '#2b2364' : '#241d56'; x.fillRect(i * 56 - 10, 168 + j * 36, 54, 34); }
    const pool = x.createRadialGradient(240, 220, 10, 240, 220, 230); pool.addColorStop(0, 'rgba(255,196,107,0.5)'); pool.addColorStop(1, 'rgba(255,196,107,0)'); x.fillStyle = pool; x.fillRect(0, 120, w, 150);
    const sag = (px) => 34 + Math.sin((px / w) * Math.PI) * 34;
    x.strokeStyle = '#a9792b'; x.lineWidth = 2; x.beginPath(); for (let px = 0; px <= w; px += 12) x[px ? 'lineTo' : 'moveTo'](px, sag(px)); x.stroke();
    for (let i = 0; i < 9; i++) {
      const px = 28 + i * 53, py = sag(px);
      if (i % 2) { x.fillStyle = ['#dd3a86', '#19b3a6', '#ffb52e', '#22a86b'][(i >> 1) % 4]; x.beginPath(); x.moveTo(px - 11, py); x.lineTo(px + 11, py); x.lineTo(px, py + 24); x.fill(); continue; }
      const gl = x.createRadialGradient(px, py + 22, 2, px, py + 22, 46); gl.addColorStop(0, 'rgba(255,196,107,' + (0.5 + 0.12 * Math.sin(t * 3 + i)) + ')'); gl.addColorStop(1, 'rgba(255,138,60,0)'); x.fillStyle = gl; x.fillRect(px - 46, py - 24, 92, 92);
      x.fillStyle = '#ff8a3c'; x.beginPath(); x.ellipse(px, py + 22, 15, 18, 0, 0, TAU); x.fill(); x.fillStyle = '#ffc46b'; x.beginPath(); x.ellipse(px - 2, py + 21, 9, 14, 0, 0, TAU); x.fill();
      x.fillStyle = '#a9792b'; x.fillRect(px - 7, py + 2, 14, 4); x.fillRect(px - 7, py + 38, 14, 4);
    }
    for (let i = 0; i < 4; i++) {
      const dx = 80 + i * 106, dy = 214 + (i % 2) * 8, sw = Math.sin(t * 2.4) * 4, K = '#1b0b2b';
      x.fillStyle = 'rgba(15,10,38,0.5)'; x.beginPath(); x.ellipse(dx, dy + 36, 30, 8, 0, 0, TAU); x.fill();
      if (i === 2) { x.beginPath(); x.moveTo(dx - 16, dy + 30); x.lineTo(dx - 24, dy + 14); x.lineTo(dx - 8, dy + 26); x.moveTo(dx + 16, dy + 30); x.lineTo(dx + 24, dy + 14); x.lineTo(dx + 8, dy + 26); x.fill(); }
      x.save(); x.translate(dx + sw, dy);
      x.fillStyle = K; x.beginPath(); x.moveTo(-34, 38); x.quadraticCurveTo(0, -44, 34, 38); x.closePath(); x.fill();
      x.fillStyle = '#dd3a86'; x.beginPath(); x.moveTo(-29, 34); x.quadraticCurveTo(-4, -30, 0, -30); x.lineTo(0, 34); x.fill();
      x.fillStyle = '#19b3a6'; x.beginPath(); x.moveTo(29, 34); x.quadraticCurveTo(4, -30, 0, -30); x.lineTo(0, 34); x.fill();
      x.fillStyle = '#ffb52e'; x.fillRect(-29, 28, 58, 6);
      x.fillStyle = K; x.beginPath(); x.arc(0, -36, 21, 0, TAU); x.fill();
      x.fillStyle = '#f6e7c3'; x.beginPath(); x.ellipse(0, -36, 16, 11, 0, 0, TAU); x.fill();
      x.fillStyle = K; x.beginPath(); x.ellipse(-6, -36, 4, 2.4, 0.3, 0, TAU); x.ellipse(6, -36, 4, 2.4, -0.3, 0, TAU); x.fill();
      x.strokeStyle = '#ffb52e'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(10, -52); x.quadraticCurveTo(26, -76, 14, -84); x.stroke();
      x.restore();
    }
    x.fillStyle = '#f2cf73'; x.font = 'italic bold 50px ' + SERIF; x.textAlign = 'center'; x.fillText('?', 80 + (Math.floor(t / 1.5) % 4) * 106, 128);
    x.strokeStyle = '#f2cf73'; x.lineWidth = 2; x.strokeRect(6, 6, w - 12, h - 12);
  };

  // Maze Warden: carved temple relief
  T.maze = function (x, w, h, t) {
    x.fillStyle = '#5c5247'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#3b3531'; x.lineWidth = 2; x.beginPath(); for (let i = 1; i < 8; i++) { x.moveTo(i * 60, 0); x.lineTo(i * 60, h); } for (let j = 1; j < 5; j++) { x.moveTo(0, j * 60 - 30); x.lineTo(w, j * 60 - 30); } x.stroke();
    x.fillStyle = '#1c6d68'; x.fillRect(180, 90, 120, 120); x.strokeStyle = '#e8b93c'; x.lineWidth = 3; x.strokeRect(184, 94, 112, 112);
    x.fillStyle = '#e8b93c'; burst(x, 240, 150, 50, 20, 8, t * 0.15); x.fill(); x.fillStyle = '#1c6d68'; x.beginPath(); x.arc(240, 150, 22, 0, TAU); x.fill();
    x.fillStyle = '#fbe28a'; burst(x, 240, 150, 16, 7, 8, -t * 0.4); x.fill(); x.fillStyle = '#3fd9c8'; burst(x, 240, 150, 7, 7, 2, 0); x.fill();
    const block = (bx, by, bw, bh) => {
      x.fillStyle = 'rgba(11,14,20,0.45)'; x.fillRect(bx + 8, by + 8, bw, bh);
      x.fillStyle = '#c4a26b'; x.fillRect(bx, by, bw, bh);
      x.fillStyle = '#f1deb0'; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + bw, by); x.lineTo(bx + bw - 8, by + 8); x.lineTo(bx + 8, by + 8); x.lineTo(bx + 8, by + bh - 8); x.lineTo(bx, by + bh); x.fill();
      x.fillStyle = '#6b5130'; x.beginPath(); x.moveTo(bx + bw, by + bh); x.lineTo(bx, by + bh); x.lineTo(bx + 8, by + bh - 8); x.lineTo(bx + bw - 8, by + bh - 8); x.lineTo(bx + bw - 8, by + 8); x.lineTo(bx + bw, by); x.fill();
    };
    block(0, 0, w, 44); block(0, 226, w, 44); block(0, 44, 44, 182); block(436, 44, 44, 182); block(120, 44, 44, 96); block(316, 130, 44, 96);
    x.strokeStyle = '#6b5130'; x.lineWidth = 3; for (let i = 0; i < 7; i++) { const gx = 30 + i * 66, gy = 12; x.beginPath(); x.moveTo(gx, gy + 20); x.lineTo(gx, gy); x.lineTo(gx + 20, gy); x.lineTo(gx + 20, gy + 14); x.lineTo(gx + 8, gy + 14); x.lineTo(gx + 8, gy + 7); x.stroke(); }
    x.fillStyle = '#7d9a4c'; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(124 + rnd(i) * 40, 138 + rnd(i + 4) * 6, 5, 0, TAU); x.fill(); }
    // gate slab sliding
    const up = Math.abs(Math.sin(t * 1.1)) * 46;
    x.fillStyle = '#211d1b'; x.fillRect(166, 60, 12, 74); x.fillStyle = '#4a423d'; x.fillRect(160, 56 + up * 0.0, 24, 78 - up); x.fillStyle = '#3fd9c8'; burst(x, 172, 84, 7, 7, 2, 0); x.fill();
    // torch glow and Runner
    const rx = 96, ry = 186; const gl = x.createRadialGradient(rx, ry, 8, rx, ry, 110); gl.addColorStop(0, 'rgba(255,170,70,0.55)'); gl.addColorStop(1, 'rgba(255,144,48,0)'); x.fillStyle = gl; x.fillRect(0, 60, 230, 210);
    x.fillStyle = '#0b0e14'; x.beginPath(); x.moveTo(rx - 22, ry + 32); x.lineTo(rx, ry - 38); x.lineTo(rx + 22, ry + 32); x.fill();
    x.fillStyle = '#ffc928'; x.beginPath(); x.moveTo(rx - 18, ry + 29); x.lineTo(rx, ry - 32); x.lineTo(rx + 18, ry + 29); x.fill();
    x.fillStyle = '#f7efd9'; x.fillRect(rx - 9, ry - 10, 18, 14); x.fillStyle = '#0b0e14'; x.fillRect(rx - 6, ry - 5, 4, 4); x.fillRect(rx + 2, ry - 5, 4, 4);
    x.strokeStyle = '#8a5a3a'; x.lineWidth = 4; x.beginPath(); x.moveTo(rx + 24, ry + 20); x.lineTo(rx + 28, ry - 12); x.stroke();
    x.fillStyle = '#ff9030'; x.beginPath(); x.moveTo(rx + 21, ry - 12); x.quadraticCurveTo(rx + 28, ry - 36 - Math.sin(t * 9) * 5, rx + 35, ry - 12); x.fill(); x.fillStyle = '#ffe07a'; x.beginPath(); x.arc(rx + 28, ry - 14, 4, 0, TAU); x.fill();
    // Golem
    const gx = 390, gy = 176 + Math.sin(t * 2) * 2;
    x.fillStyle = 'rgba(226,71,43,0.25)'; x.beginPath(); x.ellipse(gx, gy + 40, 44, 12, 0, 0, TAU); x.fill();
    x.fillStyle = '#2a2522'; x.fillRect(gx - 34, gy - 30, 68, 70); x.fillRect(gx - 24, gy - 48, 48, 20);
    x.fillStyle = '#5a514b'; x.fillRect(gx - 30, gy - 26, 60, 60); x.fillRect(gx - 20, gy - 44, 40, 18); x.fillStyle = '#8d8073'; x.fillRect(gx - 30, gy - 26, 60, 5); x.fillRect(gx - 30, gy - 26, 5, 60);
    x.fillStyle = '#e2472b'; x.fillRect(gx - 20, gy - 14, 14, 10); x.fillRect(gx + 6, gy - 14, 14, 10); x.fillStyle = '#ff8a5a'; x.fillRect(gx - 17, gy - 12, 5, 4); x.fillRect(gx + 9, gy - 12, 5, 4);
    x.fillStyle = '#e8b93c'; x.fillRect(gx - 30, gy + 12, 60, 6); for (let i = 0; i < 4; i++) x.fillRect(gx - 16 + i * 9, gy + 1, 5, 7);
    const v = x.createRadialGradient(240, 135, 120, 240, 135, 300); v.addColorStop(0, 'rgba(11,14,20,0)'); v.addColorStop(1, 'rgba(11,14,20,0.75)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
  };

  // Comet Crash: space-age screenprint
  T.comet = function (x, w, h, t) {
    x.fillStyle = '#f3e8cc'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2fb8a2'; x.fillRect(46, 16, w - 54, h - 26); x.fillStyle = '#1b2960'; x.fillRect(40, 10, w - 54, h - 26);
    x.save(); x.beginPath(); x.rect(40, 10, w - 54, h - 26); x.clip();
    dots(x, 40, 150, w, 110, 12, 2.2, 'rgba(47,184,162,0.55)');
    x.strokeStyle = '#2fb8a2'; x.lineWidth = 2; for (let r = 70; r < 420; r += 70) { x.beginPath(); x.arc(110, 250, r, 0, TAU); x.stroke(); }
    x.fillStyle = '#f3e8cc'; for (let i = 0; i < 16; i++) x.fillRect(50 + rnd(i) * 400, 18 + rnd(i + 7) * 120, 3, 3);
    const k = (t * 0.55) % 1, cx = 430 - k * 190, cy = 10 + k * 190, tx = 240, ty = 200;
    x.strokeStyle = '#ff5a38'; x.lineWidth = 5; x.setLineDash([12, 8]); x.beginPath(); x.arc(tx, ty, 44, 0, TAU); x.stroke(); x.setLineDash([]);
    x.lineWidth = 3; x.beginPath(); x.arc(tx, ty, 26, 0, TAU); x.moveTo(tx - 58, ty); x.lineTo(tx + 58, ty); x.moveTo(tx, ty - 58); x.lineTo(tx, ty + 58); x.stroke();
    for (const o of [[6, 6, '#2fb8a2'], [0, 0, '#ff5a38']]) {
      x.fillStyle = o[2]; x.beginPath(); x.moveTo(cx + o[0] - 14, cy + o[1] - 14); x.lineTo(cx + o[0] + 110, cy + o[1] - 130); x.lineTo(cx + o[0] + 14, cy + o[1] + 14); x.fill();
      x.beginPath(); x.arc(cx + o[0], cy + o[1], 22, 0, TAU); x.fill();
    }
    dots(x, cx + 60, cy - 150, 90, 100, 10, 2.6, '#1b2960');
    x.fillStyle = '#f3e8cc'; x.beginPath(); x.arc(cx - 3, cy + 3, 10, 0, TAU); x.fill();
    // shard
    x.fillStyle = '#0b1234'; x.beginPath(); x.arc(390, 206, 26, 0, TAU); x.fill(); x.fillStyle = '#2fb8a2'; burst(x, 392, 208, 20, 6, 4, t * 0.6); x.fill(); x.fillStyle = '#f3e8cc'; burst(x, 390, 206, 20, 6, 4, t * 0.6); x.fill();
    // astronomer
    const ax = 120, ay = 196;
    x.fillStyle = '#0b1234'; x.beginPath(); x.moveTo(ax - 24, ay + 40); x.quadraticCurveTo(ax + 4, ay - 30, ax + 32, ay + 40); x.fill();
    x.fillStyle = '#35c46a'; x.beginPath(); x.moveTo(ax - 28, ay + 36); x.quadraticCurveTo(ax, ay - 34, ax + 28, ay + 36); x.fill(); x.beginPath(); x.arc(ax, ay - 20, 20, 0, TAU); x.fill();
    x.fillStyle = '#f3e8cc'; x.beginPath(); x.ellipse(ax + 3, ay - 20, 13, 9, 0, 0, TAU); x.fill(); x.fillStyle = '#0b1234'; x.beginPath(); x.arc(ax - 1, ay - 20, 2.5, 0, TAU); x.arc(ax + 8, ay - 20, 2.5, 0, TAU); x.fill();
    x.strokeStyle = '#f3e8cc'; x.lineWidth = 7; x.beginPath(); x.moveTo(ax + 16, ay + 4); x.lineTo(ax + 46, ay - 18); x.stroke();
    x.restore();
    x.save(); x.translate(26, h - 14); x.rotate(-Math.PI / 2); x.fillStyle = '#1b2960'; x.font = 'bold 15px "Arial Narrow", Arial, sans-serif'; x.textAlign = 'left'; x.fillText('STAR SHARD SURVEY  ★  FIELD CHART', 0, 0); x.restore();
    ['#1b2960', '#ff5a38', '#2fb8a2'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(14, 20 + i * 18, 6, 0, TAU); x.fill(); });
  };

  // Sand Secrets: expedition map on papyrus
  T.dig = function (x, w, h, t) {
    x.fillStyle = '#2a1b12'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f0e2bb'; x.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40, e = 8 + rnd(i) * 7; const p = k < 0.25 ? [k * 4 * w, e] : k < 0.5 ? [w - e, (k - 0.25) * 4 * h] : k < 0.75 ? [w - (k - 0.5) * 4 * w, h - e] : [e, h - (k - 0.75) * 4 * h]; x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } x.fill();
    x.strokeStyle = 'rgba(211,183,127,0.7)'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < 60; i++) { const fx = 20 + rnd(i) * 440, fy = 20 + rnd(i + 99) * 230; x.moveTo(fx, fy); x.lineTo(fx + 26, fy + (rnd(i + 5) - 0.5) * 3); } x.stroke();
    const INK = '#3b2616';
    x.strokeStyle = INK; x.lineWidth = 1.6; for (let d = 0; d < 3; d++) { const dx = [70, 300, 190][d], dy = [70, 60, 236][d]; for (let k = 0; k < 2; k++) { x.beginPath(); x.moveTo(dx, dy + k * 9); x.quadraticCurveTo(dx + 50, dy - 22 + k * 9, dx + 110 - k * 22, dy + k * 9); x.stroke(); } x.fillStyle = INK; for (let i = 0; i < 14; i++) x.fillRect(dx + rnd(i + d * 9) * 100, dy + 6 + rnd(i + d) * 12, 1.6, 1.6); }
    // ruin plan
    const ruin = [[250, 110], [370, 110], [370, 200], [326, 200], [326, 152], [250, 152]];
    x.fillStyle = 'rgba(59,38,22,0.18)'; x.beginPath(); ruin.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0] + 6, p[1] + 6)); x.fill();
    x.fillStyle = 'rgba(181,83,47,0.6)'; x.beginPath(); ruin.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.fill();
    x.save(); x.clip(); hatch(x, 240, 100, 140, 110, 9, 'rgba(59,38,22,0.5)', 1); x.restore();
    x.strokeStyle = INK; x.lineWidth = 2.4; for (let i = 0; i < ruin.length; i++) { const a = ruin[i], b = ruin[(i + 1) % ruin.length], ux = Math.sign(b[0] - a[0]) * 5, uy = Math.sign(b[1] - a[1]) * 5; x.beginPath(); x.moveTo(a[0] - ux, a[1] - uy); x.lineTo(b[0] + ux, b[1] + uy); x.stroke(); }
    x.fillStyle = INK; x.font = 'italic 13px ' + SERIF; x.textAlign = 'center'; x.fillText('granary', 300, 222);
    // relic ring and curse mark
    x.fillStyle = 'rgba(242,184,46,0.55)'; blob(x, 150, 150, 26, 14, 0.25, 3); x.fill();
    x.strokeStyle = '#c98a2b'; x.lineWidth = 2.5; x.setLineDash([7, 5]); x.lineDashOffset = -t * 8; x.beginPath(); x.arc(150, 150, 36, 0, TAU); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#b5532f'; x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.moveTo(141, 138); x.lineTo(159, 138); x.quadraticCurveTo(170, 156, 158, 168); x.lineTo(142, 168); x.quadraticCurveTo(130, 156, 141, 138); x.fill(); x.stroke(); x.fillStyle = '#5fa39a'; x.fillRect(137, 150, 26, 5); x.strokeRect(143, 132, 14, 6);
    x.strokeStyle = '#b3261e'; x.lineWidth = 3; x.beginPath(); x.arc(220, 70, 20, 0, TAU); x.moveTo(206, 56); x.lineTo(234, 84); x.moveTo(234, 56); x.lineTo(206, 84); x.stroke();
    // flare
    const fx = 420, fy = 60; x.fillStyle = 'rgba(234,74,31,0.25)'; blob(x, fx, fy, 40, 12, 0.3, 8); x.fill();
    x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + t * 0.6; x.moveTo(fx + Math.cos(a) * 20, fy + Math.sin(a) * 20); x.lineTo(fx + Math.cos(a) * 34, fy + Math.sin(a) * 34); } x.stroke();
    x.fillStyle = '#ea4a1f'; burst(x, fx, fy, 18, 8, 8, t); x.fill(); x.fillStyle = '#ffd447'; x.beginPath(); x.arc(fx, fy, 6, 0, TAU); x.fill();
    // Mummy
    const mx = 420 + Math.sin(t * 1.4) * 10, my = 196;
    x.fillStyle = 'rgba(59,38,22,0.35)'; blob(x, mx, my + 44, 30, 12, 0.4, 21); x.fill();
    x.fillStyle = '#f7f2e3'; x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(mx - 24, my + 44); x.quadraticCurveTo(mx - 30, my - 50, mx, my - 52); x.quadraticCurveTo(mx + 30, my - 50, mx + 24, my + 44); x.closePath(); x.fill(); x.stroke();
    x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i < 7; i++) { x.moveTo(mx - 25, my - 34 + i * 12); x.lineTo(mx + 25, my - 40 + i * 12 + (i % 2) * 8); } x.stroke();
    x.fillStyle = INK; x.fillRect(mx - 18, my - 34, 36, 12); x.fillStyle = '#5af0d7'; x.beginPath(); x.arc(mx - 8, my - 28, 3.6, 0, TAU); x.arc(mx + 8, my - 28, 3.6, 0, TAU); x.fill();
    x.strokeStyle = INK; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(mx - 22, my - 6); x.lineTo(mx - 50, my - 12 + Math.sin(t * 3) * 4); x.stroke(); x.strokeStyle = '#f7f2e3'; x.lineWidth = 3; x.stroke();
    // Digger with pith helmet
    const px = 84, py = 204;
    x.fillStyle = '#ffc928'; x.strokeStyle = INK; x.lineWidth = 2.5; x.beginPath(); x.ellipse(px, py + 10, 20, 24, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(px, py - 20, 17, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#f7f2e3'; x.beginPath(); x.ellipse(px, py - 30, 25, 7, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(px, py - 32, 15, Math.PI, 0); x.fill(); x.stroke();
    x.fillStyle = INK; x.beginPath(); x.arc(px - 6, py - 18, 2.5, 0, TAU); x.arc(px + 6, py - 18, 2.5, 0, TAU); x.fill();
  };

  // Titan Trouble: blueprint
  T.titan = function (x, w, h, t) {
    x.fillStyle = '#0f3f7a'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(159,216,245,0.16)'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < w; i += 24) { x.moveTo(i, 0); x.lineTo(i, h); } for (let j = 0; j < h; j += 24) { x.moveTo(0, j); x.lineTo(w, j); } x.stroke();
    x.strokeStyle = 'rgba(159,216,245,0.35)'; x.beginPath(); for (let i = 0; i < w; i += 120) { x.moveTo(i, 0); x.lineTo(i, h); } for (let j = 0; j < h; j += 120) { x.moveTo(0, j); x.lineTo(w, j); } x.stroke();
    hatch(x, 0, 0, w, 12, 7, '#9fd8f5', 1); hatch(x, 0, h - 12, w, 12, 7, '#9fd8f5', 1); x.strokeStyle = '#eef6ff'; x.lineWidth = 2; x.strokeRect(0, 12, w, h - 24);
    const cx = 300, cy = 132 + Math.sin(t * 2) * 2, W = '#eef6ff';
    x.strokeStyle = '#9fd8f5'; x.lineWidth = 1.5; x.setLineDash([10, 7]); x.beginPath(); x.arc(cx, cy, 116, 0, TAU); x.stroke(); x.setLineDash([18, 5, 3, 5]); x.beginPath(); x.moveTo(cx - 150, cy); x.lineTo(cx + 150, cy); x.moveTo(cx, cy - 122); x.lineTo(cx, cy + 122); x.stroke(); x.setLineDash([]);
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, fx = cx + Math.cos(a) * 80, fy = cy + Math.sin(a) * 80; x.save(); x.translate(fx, fy); x.rotate(a); x.fillStyle = '#ffd21f'; x.fillRect(-16, -20, 34, 40); x.save(); x.beginPath(); x.rect(-16, -20, 34, 40); x.clip(); x.strokeStyle = '#061229'; x.lineWidth = 6; x.beginPath(); for (let k = -40; k < 50; k += 16) { x.moveTo(k, 22); x.lineTo(k + 40, -22); } x.stroke(); x.restore(); x.strokeStyle = W; x.lineWidth = 2; x.strokeRect(-16, -20, 34, 40); x.restore(); }
    x.fillStyle = '#0a2a57'; x.strokeStyle = W; x.lineWidth = 3; burst(x, cx, cy, 74, 64, 18, t * 0.3); x.fill(); x.stroke();
    x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 54, 0, TAU); x.stroke(); x.save(); x.beginPath(); x.arc(cx, cy, 54, 0, TAU); x.arc(cx, cy, 34, 0, TAU, true); x.clip(); hatch(x, cx - 60, cy - 60, 120, 120, 6, 'rgba(159,216,245,0.6)', 1); x.restore();
    burst(x, cx, cy, 34, 28, 10, -t * 0.5); x.stroke();
    x.fillStyle = W; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; x.beginPath(); x.arc(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60, 2.2, 0, TAU); x.fill(); }
    x.fillStyle = '#ff6a13'; x.beginPath(); x.arc(cx, cy, 20, 0, TAU); x.fill(); x.stroke(); x.strokeStyle = '#061229'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t; x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14); } x.stroke();
    const sa = Math.PI + Math.sin(t * 0.8) * 0.5;
    x.strokeStyle = '#9fd8f5'; x.lineWidth = 12; x.beginPath(); x.arc(cx, cy, 96, sa - 0.7, sa + 0.7); x.stroke(); x.strokeStyle = '#0f3f7a'; x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i <= 14; i++) { const a = sa - 0.7 + i * 0.1; x.moveTo(cx + Math.cos(a) * 91, cy + Math.sin(a) * 91); x.lineTo(cx + Math.cos(a) * 101, cy + Math.sin(a) * 101); } x.stroke();
    x.strokeStyle = W; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx + 54, cy - 52); x.lineTo(cx + 96, cy - 96); x.lineTo(cx + 172, cy - 96); x.stroke(); x.fillStyle = W; x.font = 'bold 13px "Courier New", monospace'; x.textAlign = 'left'; x.fillText('TITAN MK-IV', cx + 98, cy - 101);
    x.save(); x.translate(60, 52); x.rotate(-0.14); x.strokeStyle = '#ff6a13'; x.lineWidth = 2.5; x.strokeRect(-36, -14, 72, 28); x.fillStyle = '#ff6a13'; x.textAlign = 'center'; x.font = 'bold 16px "Courier New", monospace'; x.fillText('REV A', 0, 6); x.restore();
    // a Hero, drawn in marker on top
    const hx = 84, hy = 196 + Math.sin(t * 6) * 2;
    x.strokeStyle = '#35c46a'; x.lineWidth = 2; x.setLineDash([6, 5]); x.beginPath(); x.ellipse(hx, hy + 34, 30, 9, 0, 0, TAU); x.stroke(); x.setLineDash([]);
    x.fillStyle = W; x.beginPath(); x.ellipse(hx, hy + 8, 25, 28, 0, 0, TAU); x.arc(hx, hy - 24, 22, 0, TAU); x.fill();
    x.fillStyle = '#35c46a'; x.strokeStyle = '#061229'; x.lineWidth = 3; x.beginPath(); x.ellipse(hx, hy + 8, 20, 23, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(hx, hy - 24, 17, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = W; x.beginPath(); x.ellipse(hx + 3, hy - 26, 12, 6, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#f0353d'; x.fillRect(hx - 16, hy - 10, 32, 6);
    const k = (t * 1.2) % 1; x.strokeStyle = '#ffd21f'; x.lineWidth = 2; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(hx + 26, hy - 14); x.lineTo(hx + 26 + k * 110, hy - 14 - k * 34); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#ffd21f'; burst(x, hx + 26 + k * 110, hy - 14 - k * 34, 9, 8, 3, t * 5); x.fill();
  };

  RP.THUMBS = T;
})();
