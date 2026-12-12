// Exercise the actual Web Audio graph at accelerated speed. Optional argument writes stereo s16le, 44.1 kHz.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, appendFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
const out = process.argv[2];
try {
  const page = await browser.newPage();
  const js = new URL('../public/js/', import.meta.url);
  const read = name => readFileSync(new URL(name, js), 'utf8');
  const names = new Set();
  for (const file of readdirSync(js).filter(f => f.startsWith('view-') || f === 'app.js')) {
    for (const match of read(file).matchAll(/(?:SFX\.play|me\.sfx)\(([^)]*)\)/g))
      for (const [, name] of match[1].matchAll(/'([^']+)'/g)) names.add(name);
  }
  await page.addScriptTag({ content: read('score.js') });
  await page.addScriptTag({ content: read('audio.js') });
  if (out) writeFileSync(out, '');
  await page.exposeFunction('save', data => appendFileSync(out, Buffer.from(data, 'base64')));
  const stats = await page.evaluate(async ({ names, exportMix }) => {
    const rate = 44100;
    const scenes = {
      lobby: [[1, 'join'], [3, 'ui']], chase: [[1, 'dash'], [2, 'chime'], [3, 'power'], [5, 'catch']],
      orchard: [[1, 'shake'], [1.6, 'pick', 1], [1.83, 'pick', 3], [2.1, 'pick', 5], [4, 'whistle']],
      parade: [[1, 'whistle'], [2.8, 'alarm']], maze: [[1.3, 'gate'], [3, 'open'], [5, 'power']],
      dig: [[1, 'flare'], [2, 'sand'], [2.6, 'relic'], [5, 'curse']],
      manor: [[2, 'thunder'], [4, 'beat'], [4.8, 'beat'], [5.4, 'beat'], [5.8, 'beat'], [6.2, 'grab'], [7, 'saved']],
      comet: [[1, 'fall'], [1.62, 'impact'], [2.5, 'shard'], [3.5, 'bigFall'], [4.55, 'crash']],
      titan: [[1, 'fire'], [1.3, 'block'], [2, 'clank'], [3, 'windup'], [3.6, 'stomp'], [4, 'tick', 2], [5, 'tick', 1]]
    };
    const stats = {};
    let clock = 0, pump, sources = 0;
    const offsets = [];
    for (const [id, events] of Object.entries(scenes)) {
      const s = ParkScore.songs[id];
      for (const line of [...s.hook, s.bass]) if (line.length !== s.steps) throw Error(id + ' bar length');
      for (let i = 0; i < 32 * s.steps; i++) {
        ParkScore.arrange(id, i, i * .13, .13, i >= 28 * s.steps, {
          note(voice, ...args) { if (!args.every(Number.isFinite)) throw Error(id + ' invalid note'); },
          drum() {}
        });
      }
      const end = clock + 4 * s.steps * 15 / s.bpm;
      offsets.push({ id, events, start: clock, end });
      clock = end + .28;
    }
    const render = new OfflineAudioContext(2, Math.ceil((clock + 7 + names.length * .5) * rate), rate);
    clock = 0;
    // Advance only the scheduler clock. Chromium renders the resulting automation and DSP.
    window.setInterval = fn => { pump = fn; };
    window.AudioContext = function () {
      return new Proxy(render, { get(target, prop) {
        if (prop === 'currentTime') return clock;
        if (prop === 'state') return 'running';
        if (prop === 'createOscillator' || prop === 'createBufferSource') return () => { sources++; return target[prop](); };
        const value = target[prop];
        return typeof value === 'function' ? value.bind(target) : value;
      } });
    };
    SFX.unlock();
    // Keep a bounded scheduling window. Thousands of future nodes slow offline rendering.
    let rendering, boundary = 1;
    async function advance(until) {
      while (clock + .04 < until) {
        if (clock >= boundary + .08) {
          const paused = render.suspend(boundary++);
          if (!rendering) rendering = render.startRendering();
          else render.resume();
          await paused;
        }
        clock += .04;
        pump();
      }
      clock = until;
      pump();
    }
    for (const { id, events, start, end } of offsets) {
      await advance(start);
      SFX.music(id);
      for (const [at, name, n] of events) {
        await advance(start + at);
        SFX.play(name, 1, n);
      }
      await advance(end);
      SFX.music(null);
    }
    SFX.play('win');
    await advance(clock + 2.6);
    const frames = Math.floor(clock * rate);
    for (const name of names) {
      const before = sources;
      SFX.play(name);
      if (sources === before) throw Error('Silent cue ' + name);
      const once = sources;
      SFX.play(name);
      if (sources !== once) throw Error('Unbounded duplicate ' + name);
      await advance(clock + .5);
    }
    // A busy Titan fight, with several players acting on the same snapshot.
    SFX.music('titan');
    for (let i = 0; i < 24; i++) {
      for (const cue of ['bolt', 'fire', 'block', 'clank', 'impact']) SFX.play(cue);
      if (i === 8) SFX.play('stomp');
      if (i % 10 === 0) SFX.play('tick', 1, 3 - Math.floor(i / 10));
      await advance(clock + .1);
    }
    SFX.music(null);
    render.resume();
    const buffer = await rendering;
    const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
    for (const { id, start, end } of offsets) {
      let energy = 0, peak = 0;
      for (let i = Math.floor(start * rate); i < end * rate; i++) {
        energy += left[i] ** 2;
        peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
      }
      stats[id] = { rms: Math.sqrt(energy / ((end - start) * rate)), peak };
    }
    for (const channel of [left, right]) {
      if (!channel.every(x => Number.isFinite(x) && Math.abs(x) < 1)) throw Error('Clipped or invalid output');
    }
    if (exportMix) {
      for (let i = 0; i < frames; i += 8192) {
        const pcm = new Int16Array(Math.min(8192, frames - i) * 2);
        for (let j = 0; j < pcm.length / 2; j++) {
          pcm[2 * j] = left[i + j] * 32767;
          pcm[2 * j + 1] = right[i + j] * 32767;
        }
        await save(btoa(String.fromCharCode(...new Uint8Array(pcm.buffer))));
      }
    }
    return stats;
  }, { names: [...names], exportMix: !!out });
  console.table(stats);
  for (const { rms } of Object.values(stats)) assert(rms > .01 && rms < .25);
  console.log(names.size, 'cues checked');
} finally {
  await browser.close();
}
