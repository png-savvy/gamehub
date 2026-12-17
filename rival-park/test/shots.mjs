// Screenshots of the big screen and a phone. usage: node test/shots.mjs <outDir> <game|lobby> [seconds] [phones] [solo=1|0]
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright-core'); } catch (e) { pw = require(process.env.PLAYWRIGHT_CORE || '../../crossroads_zombie_defense/tools/node_modules/playwright-core'); }
const [out, game = 'lobby', secs = '4', phones = '2'] = process.argv.slice(2);
const URL = process.env.URL || 'http://127.0.0.1:4611';
fs.mkdirSync(out, { recursive: true });
const exe = process.env.CHROME || process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const b = await pw.chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox', '--use-gl=swiftshader', '--disable-features=CanvasOopRasterization'] });
const errs = [];
const open = async (path, vp, touch) => {
  const cx = await b.newContext({ viewport: vp, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: touch ? 2 : 1 });
  const p = await cx.newPage();
  p.on('pageerror', (e) => errs.push(path + ': ' + String(e).slice(0, 300)));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(path + ': ' + m.text().slice(0, 300)); });
  await p.goto(URL + path);
  return p;
};
const scr = await open('/screen?id=shotscreen1', { width: 1600, height: 900 });
const pads = [];
for (let i = 0; i < +phones; i++) pads.push(await open('/pad?auto=1&name=' + ['Remy', 'Mira', 'Otis', 'June', 'Nico', 'Pip', 'Ash', 'Lou'][i] + '&id=shotpad00' + i, i === 1 && process.env.PORTRAIT ? { width: 390, height: 844 } : { width: 844, height: 390 }, true));
await scr.waitForTimeout(700);
if (process.env.KEYS) { await scr.keyboard.press('KeyW'); await scr.waitForTimeout(200); }
if (game !== 'lobby') {
  await scr.evaluate((g) => { window.__rp.act('game', g); }, game);
  if (process.env.BOTS === '0') await scr.evaluate(() => window.__rp.act('opt', { k: 'bots', v: false }));
  await scr.waitForTimeout(300);
  if (process.env.LOBBY) { await scr.screenshot({ path: `${out}/lobby-screen.png` }); if (pads[0]) await pads[0].screenshot({ path: `${out}/lobby-pad.png` }); }
  await scr.evaluate(() => window.__rp.act('start'));
  await scr.waitForTimeout(900);
  if (process.env.INTRO) { await scr.screenshot({ path: `${out}/${game}-intro-screen.png` }); if (pads[0]) await pads[0].screenshot({ path: `${out}/${game}-intro-pad.png` }); }
  await scr.waitForFunction(() => window.__rp.L && window.__rp.L.phase !== 'intro', null, { timeout: 15000 });
  if (process.env.MOVE) { const ks = process.env.MOVE.split(','); for (let i = 0; i < ks.length; i++) if (ks[i] && pads[i]) for (const k of ks[i].split('+')) await pads[i].keyboard.down(k); }
  if (process.env.SMOVE) for (const k of process.env.SMOVE.split('+')) await scr.keyboard.down(k);
  if (process.env.RESULT) await scr.waitForFunction(() => window.__rp.L.phase === 'result', null, { timeout: 400000 });
  await scr.waitForTimeout(+secs * 1000);
}
const tag = process.env.TAG || game;
await scr.screenshot({ path: `${out}/${tag}-screen.png` });
for (let i = 0; i < pads.length; i++) await pads[i].screenshot({ path: `${out}/${tag}-pad${i}.png` });
console.log('done', tag, [...new Set(errs)].join(' | ') || 'no errors');
await scr.evaluate(() => window.__rp.act('menu'));
await b.close();
