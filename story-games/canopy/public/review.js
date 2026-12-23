'use strict';
(async function () {
  const esc = (s) => String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const [data, heroCuts] = await Promise.all([
    fetch('review-data.json?t=' + Date.now()).then((r) => r.json()),
    fetch('hero-cuts.json?t=' + Date.now()).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
  ]);
  const EARLY_FB = {
    c1_sam_01: { hero: 'c1_open_case_05', origin: '72% 36%', zoom: 1.24 },
    c1_sam_est: { hero: 'c1_open_case_07', origin: '50% 40%', zoom: 1.04 },
    c1_luz_01: { hero: 'c1_open_01', origin: '32% 32%', zoom: 1.36 },
  };
  function resolveShot(l) {
    if (l.artQuality === 'gemini' && l.art) return { src: l.art, mode: 'hero', origin: '50% 50%', zoom: 1, label: '★ 2K HERO' };
    const cut = heroCuts[l.shot] || EARLY_FB[l.shot];
    if (cut) {
      const fb = EARLY_FB[cut.hero];
      const target = fb ? fb.hero : cut.hero;
      return { src: `art/${target}.webp`, mode: 'crop', origin: cut.origin || '50% 50%', zoom: cut.zoom || 1.2, label: `★ 2K CROP (${target})` };
    }
    return { src: l.art || 'refs/GULL.webp', mode: 'local', origin: '50% 50%', zoom: 1, label: 'STAND-IN' };
  }

  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.panel-view').forEach((v) => v.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('view-' + btn.dataset.tab).classList.add('active');
    });
  });

  // Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  lb.addEventListener('click', () => lb.classList.remove('open'));
  document.addEventListener('click', (e) => {
    const z = e.target.closest('[data-zoom]');
    if (!z) return;
    lbImg.src = z.dataset.zoom;
    lb.classList.add('open');
  });

  // Stats strip
  document.getElementById('stats').innerHTML = `
    <div class="stat"><b>${data.stats.refSheetsReady} / 10</b><span>2K Nano Banana Character &amp; Prop Reference Sheets</span></div>
    <div class="stat"><b>25 / 121 Heroes</b><span>Approach 1 Master Plan (cuts 755 shots → 121 2K heroes + 604 smart crops!)</span></div>
    <div class="stat"><b>48 / 48 Opening 2K</b><span>100% of opening 2.5 minutes rendered in 2K (native heroes + smart crops)</span></div>
    <div class="stat"><b>8 Cast · 3 Beats Each</b><span>Side-by-side faces, acting notes &amp; consistent voices</span></div>
  `;

  // Tab 1: Cast & Voices Side-by-Side
  document.getElementById('view-cast').innerHTML = '<div class="cast-list">' + data.cast.map((c) => `
    <article class="cast-card">
      <div class="cast-visual">
        <div class="ref-frame" data-zoom="${esc(c.refSheet)}">
          <img src="${esc(c.refSheet)}" alt="${esc(c.name)} reference sheet" loading="lazy">
          <span class="ref-badge">Nano Banana Reference Sheet · Click to Zoom</span>
        </div>
        <div class="cast-id-row">
          <img class="face-thumb" src="${esc(c.portrait)}" alt="${esc(c.name)}">
          <div>
            <h2>${esc(c.name)}</h2>
            <div class="role">${esc(c.role)}</div>
          </div>
        </div>
        <p class="look-note"><b>Visual continuity:</b> ${esc(c.look)}</p>
        <p class="look-note"><b>Personality:</b> ${esc(c.personality)}</p>
      </div>
      <div class="cast-voice">
        <div class="voice-meta">
          <div class="voice-pills">
            <span class="pill gold">Gemini Cast: ${esc(c.voice.gemini)}</span>
            <span class="pill">Alts: ${esc((c.voice.candidates || []).filter((x) => x !== c.voice.gemini).join(', '))}</span>
            <span class="pill green">Accent: ${esc(c.voice.accent)}</span>
          </div>
          <div><b>Voice &amp; Register:</b> ${esc(c.voice.register)}</div>
          <div style="margin-top:4px"><b>Speaking Style:</b> ${esc(c.voice.style)}</div>
          <div style="margin-top:4px;color:var(--muted)"><b>Why this cast:</b> ${esc(c.voice.why)}</div>
          <div style="margin-top:4px;color:#d6948c"><b>Avoid:</b> ${esc(c.voice.avoid)}</div>
        </div>
        ${c.samples.map((s) => `
          <div class="sample-card">
            <div class="voice-pills">
              <span class="pill gold">${esc(s.emotion || 'in character')}</span>
              <span class="pill muted">pace: ${esc(s.pace)}</span>
              <span class="pill muted">vol: ${esc(s.volume)}</span>
              ${s.radio ? '<span class="pill rose">RADIO FILTER</span>' : ''}
              ${s.thought ? '<span class="pill">THOUGHT</span>' : ''}
            </div>
            <p class="sample-quote">“${esc(s.text)}”</p>
            <p class="sample-dir"><b>Acting Direction:</b> ${esc(s.delivery)}</p>
            <audio controls preload="none" src="voice/${esc(s.key)}.mp3?v=2"></audio>
          </div>
        `).join('')}
      </div>
    </article>
  `).join('') + '</div>';

  // Tab 2: Opening 2 Minutes Animatic + Storyboard
  const byScene = Object.fromEntries(data.scenes.map((s) => [s.id, s]));
  function buildReel(b1, b2, b3) {
    const seq = ['c1_open', b1, 'c1_letter', b2, 'c1_sam', b3, 'c1_luz'];
    const items = [];
    for (const sid of seq) {
      const sc = byScene[sid];
      if (!sc) continue;
      for (const l of sc.lines) items.push({ ...l, sceneId: sid, sceneSet: sc.set });
    }
    return items;
  }

  let reel = buildReel('c1_strap_check', 'c1_letter_truth', 'c1_promise');
  let idx = 0;
  let playing = false;
  const player = new Audio();

  const openingEl = document.getElementById('view-opening');
  openingEl.innerHTML = `
    <div class="animatic-box">
      <div class="stage-wrap">
        <img id="stage-img" src="" alt="">
        <div class="stage-hud-top">
          <span class="pill gold" id="stage-meta"></span>
          <span class="pill" id="stage-quality"></span>
        </div>
        <div class="stage-subs">
          <img id="stage-face" src="" alt="">
          <div>
            <div class="sub-who" id="stage-who"></div>
            <p class="sub-text" id="stage-text"></p>
            <p class="sub-dir" id="stage-dir"></p>
          </div>
        </div>
      </div>
      <div class="animatic-controls">
        <div class="ctrl-group">
          <button class="btn primary" id="btn-play">▶ Play Opening 2-Minute Animatic</button>
          <button class="btn" id="btn-prev">◀ Prev</button>
          <button class="btn" id="btn-next">Next ▶</button>
          <span id="stage-pos" style="font-size:12.5px;color:var(--muted);margin-left:6px"></span>
        </div>
        <div class="ctrl-group">
          <label style="font-size:12px;color:var(--muted)">Branch:</label>
          <select class="branch-pick" id="pick-b1">
            <option value="c1_strap_check">Choice 1: Check Straps (2K shots)</option>
            <option value="c1_strap_trust">Choice 1: Trust Teo</option>
          </select>
          <select class="branch-pick" id="pick-b2">
            <option value="c1_letter_truth">Choice 2: Tell Teo Truth</option>
            <option value="c1_letter_hide">Choice 2: Hide Bank Letter</option>
          </select>
          <select class="branch-pick" id="pick-b3">
            <option value="c1_promise">Choice 3: Promise Teo’s Mother</option>
            <option value="c1_children">Choice 3: Children First</option>
          </select>
        </div>
      </div>
    </div>
    <div id="storyboard-list"></div>
  `;

  function showSlide(i, autoPlay) {
    idx = Math.max(0, Math.min(reel.length - 1, i));
    const it = reel[idx];
    const rs = resolveShot(it);
    const img = document.getElementById('stage-img');
    img.src = rs.src;
    img.style.transformOrigin = rs.origin;
    img.style.transform = `scale(${rs.zoom})`;
    document.getElementById('stage-face').src = it.portrait || 'refs/ROSA_face.webp';
    document.getElementById('stage-who').textContent = `${it.whoName}${it.radio ? ' · RADIO' : ''}${it.thought ? ' · THOUGHT' : ''}`;
    document.getElementById('stage-text').textContent = it.text;
    const vd = it.voiceDir || {};
    document.getElementById('stage-dir').textContent = `Direction: [${vd.emotion || 'natural'} · ${vd.pace || 'normal'} · ${vd.volume || 'normal'}] ${vd.delivery || ''}`;
    document.getElementById('stage-meta').textContent = `${it.sceneId} · ${it.shot} · ${it.camera?.size || ''} · ${it.camera?.lens || ''}`;
    const qEl = document.getElementById('stage-quality');
    qEl.textContent = rs.label;
    qEl.className = rs.mode === 'hero' ? 'pill gold' : rs.mode === 'crop' ? 'pill' : 'pill muted';
    document.getElementById('stage-pos').textContent = `Line ${idx + 1} / ${reel.length}`;
    if (autoPlay) {
      player.src = it.audio;
      player.play().catch(() => {});
    }
  }

  player.addEventListener('ended', () => {
    if (!playing) return;
    if (idx + 1 < reel.length) setTimeout(() => playing && showSlide(idx + 1, true), 420);
    else {
      playing = false;
      document.getElementById('btn-play').textContent = '▶ Replay Opening Animatic';
    }
  });

  document.getElementById('btn-play').addEventListener('click', () => {
    playing = !playing;
    document.getElementById('btn-play').textContent = playing ? '❚❚ Pause Animatic' : '▶ Play Opening 2-Minute Animatic';
    if (playing) showSlide(idx, true);
    else player.pause();
  });
  document.getElementById('btn-prev').addEventListener('click', () => showSlide(idx - 1, playing));
  document.getElementById('btn-next').addEventListener('click', () => showSlide(idx + 1, playing));
  ['pick-b1', 'pick-b2', 'pick-b3'].forEach((id) => {
    document.getElementById(id).addEventListener('change', () => {
      playing = false;
      player.pause();
      document.getElementById('btn-play').textContent = '▶ Play Opening 2-Minute Animatic';
      reel = buildReel(
        document.getElementById('pick-b1').value,
        document.getElementById('pick-b2').value,
        document.getElementById('pick-b3').value,
      );
      showSlide(0, false);
    });
  });
  showSlide(0, false);

  // Storyboard cards for all 10 opening nodes
  document.getElementById('storyboard-list').innerHTML = data.scenes.map((sc) => `
    <div class="scene-block">
      <div class="scene-head">
        <div>
          <h3>${esc(sc.id)} — ${esc(sc.set)}</h3>
          <small><b>Light:</b> ${esc(sc.light)} &nbsp;·&nbsp; <b>Mood:</b> ${esc(sc.mood)}</small>
        </div>
        <span class="pill">${sc.lines.length} directed shots</span>
      </div>
      <div class="shot-grid">
        ${sc.lines.map((l) => {
          const rs = resolveShot(l);
          return `
          <div class="shot-card ${rs.mode !== 'local' ? 'is-2k' : ''}">
            <div class="shot-media" data-zoom="${esc(rs.src)}" style="overflow:hidden">
              <img src="${esc(rs.src)}" alt="${esc(l.shot)}" loading="lazy" style="transform-origin:${esc(rs.origin)};transform:scale(${rs.zoom})">
              <span class="q-badge ${rs.mode === 'hero' ? 'q-2k' : 'q-local'}">${esc(rs.label)}</span>
            </div>
            <div class="shot-body">
              <div class="shot-speaker">
                ${l.portrait ? `<img src="${esc(l.portrait)}" alt="${esc(l.whoName)}">` : ''}
                <div>
                  <b>${esc(l.whoName)}</b>
                  <span>${esc(l.shot)} · ${esc(l.camera?.size || '')} · ${esc(l.camera?.angle || '')} · ${esc(l.camera?.lens || '')} · ${esc(l.camera?.move || '')}</span>
                </div>
              </div>
              <p class="shot-line">“${esc(l.text)}”</p>
              <p class="sample-dir"><b>Emotion (${esc(l.voiceDir?.emotion || 'natural')}):</b> ${esc(l.voiceDir?.delivery || '')} <span style="color:var(--muted)">[${esc(l.voiceDir?.pace || 'normal')} / ${esc(l.voiceDir?.volume || 'normal')}]</span></p>
              <p class="shot-frame-desc"><b>Frame:</b> ${esc(l.frame)}</p>
              <audio controls preload="none" src="${esc(l.audio)}?v=2"></audio>
            </div>
          </div>`;
        }).join('')}
      </div>
      ${sc.choices.length ? `<div class="choice-banner"><b>DECISION:</b> ${esc(sc.ask)} → ${sc.choices.map((c) => `<code>${esc(c.label)}</code>`).join(' &nbsp;|&nbsp; ')}</div>` : ''}
    </div>
  `).join('');

  // Tab 3: Props & Aircraft
  document.getElementById('view-props').innerHTML = '<div class="props-grid">' + data.props.map((p) => `
    <div class="prop-card">
      <div class="ref-frame" data-zoom="${esc(p.refSheet)}">
        <img src="${esc(p.refSheet)}" alt="${esc(p.name)}">
        <span class="ref-badge">Nano Banana Reference Sheet · Click to Zoom</span>
      </div>
      <h2>${esc(p.name)}</h2>
      <p>${esc(p.desc)}</p>
    </div>
  `).join('') + '</div>';
})();
