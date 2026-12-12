// Optional Web Audio integration check. Requires playwright-core and a Chromium binary.
// CHROME=/path/to/chrome node test/audio.js [stereo-f32le-output]
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME });
  try {
    for (const scenario of ['showcase', 'stress', 'musicOff', 'effectsOff', 'muted']) {
      const page = await browser.newPage();
      const capture = scenario === 'showcase' && !!process.argv[2];
      await page.evaluate((demo) => {
        const ctx = window.ctx = new OfflineAudioContext(2, (demo ? 32 : 5) * 48000, 48000);
        // The engine sees a running device while the offline renderer waits for each tick.
        Object.defineProperty(ctx, 'state', { value: 'running' });
        let seed = 12345;
        Math.random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
        window.AudioContext = function () { return ctx; };
        window.setInterval = fn => { window.tick = fn; };
      }, scenario === 'showcase');
      await page.addScriptTag({ path: 'public/js/audio.js' });
      const stats = await page.evaluate(async ({ scenario, capture }) => {
        const a = window.AudioFX, ctx = window.ctx;
        const demo = scenario === 'showcase', stress = scenario === 'stress';
        a.setClock(() => 1000 * ctx.currentTime - 41);
        a.setMusic({ mode: 'day', paused: !demo && !stress });
        if (scenario === 'musicOff') {
          a.setVolumes({ music: 0 });
          a.previewMusic('ember', 'night', false, 60);
        }
        if (scenario === 'effectsOff') a.setVolumes({ sfx: 0 });
        if (scenario === 'muted') a.setMuted(true);
        a.init();
        const barrage = x => {
          for (const name of ['turret', 'smg', 'minigun', 'die', 'structHit', 'shotgun', 'explosion']) a.play(name, x);
        };
        const events = { 25: 'build', 47: 'buy', 94: 'heal', 130: 'structHit', 162: 'nightStart',
          193: 'groan', 230: 'pistol', 234: 'hit', 252: 'shotgun', 256: 'die', 292: 'reload',
          355: 'boss', 403: 'explosion', 460: 'fireLow', 508: 'down', 573: 'revive', 635: 'dawn' };
        let suspended = ctx.suspend(0.04);
        const rendering = ctx.startRendering();
        // Suspend on render quanta to exercise the real lookahead scheduler.
        for (let i = 1; i < ctx.length / 1920; i++) {
          await suspended;
          if (i + 1 < ctx.length / 1920) suspended = ctx.suspend((i + 1) * 0.04);
          if (demo) {
            if (i === 162 || i === 355) a.setMusic({ mode: 'night', intensity: i === 355 ? 1 : 0.38, boss: i === 355 });
            if (i === 635) a.setMusic({ mode: 'day' });
            if (events[i]) a.play(events[i], 960);
            if (i > 310 && i < 610 && i % 25 < 9 && !(i % 3)) {
              a.shot('rifle', 420); a.play('hit', 1620);
            }
            if (i === 448 || i === 478) barrage(i === 448 ? 170 : 1710);
            if (i === 730) a.setMuted(true);
          } else if (stress) {
            if (i < 85) barrage(i % 2 ? 170 : 1710);
            else if (i === 85) a.setMuted(true);
          } else if (scenario !== 'musicOff') a.play('boss');
          window.tick();
          await ctx.resume();
        }
        const result = await rendering;
        const l = result.getChannelData(0), r = result.getChannelData(1);
        let peak = 0, width = 0, tail = 0;
        const pcm = capture && new Float32Array(l.length * 2);
        for (let i = 0; i < l.length; i++) {
          peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
          width += (l[i] - r[i]) ** 2;
          if (i > l.length - 48000) tail = Math.max(tail, Math.abs(l[i]), Math.abs(r[i]));
          if (pcm) { pcm[2 * i] = l[i]; pcm[2 * i + 1] = r[i]; }
        }
        window.pcm = pcm;
        return { peak, width, tail, error: a.debug().dbg.err };
      }, { scenario, capture });
      console.log(scenario, stats);
      assert.equal(stats.error, '');
      assert.ok(stats.tail < 0.00001);
      if (scenario === 'showcase' || scenario === 'stress') {
        assert.ok(stats.peak > 0.2 && stats.peak < 0.9 && stats.width > 1);
      } else assert.equal(stats.peak, 0);
      if (capture) {
        const encoded = await page.evaluate(async () => {
          const reader = new FileReader();
          reader.readAsDataURL(new Blob([window.pcm]));
          await new Promise(resolve => { reader.onload = resolve; });
          return reader.result.split(',')[1];
        });
        fs.writeFileSync(process.argv[2], Buffer.from(encoded, 'base64'));
      }
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
