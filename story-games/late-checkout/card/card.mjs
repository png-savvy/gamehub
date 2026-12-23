import { createRequire } from 'module';
const { chromium } = createRequire('/home/savvy/claude/embroidery/')('playwright');
const b = await chromium.launch({ executablePath: '/home/savvy/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.goto('file://' + process.cwd() + '/card.html'); await p.evaluate(() => document.fonts.ready);
const snap = f => p.screenshot({ path: f, omitBackground: true }), tags = '[...document.querySelectorAll(".t")]';
for (let n = 0; n <= 3; n++) { await p.evaluate(`${tags}.forEach((t,i)=>t.style.visibility=i<${n}?"visible":"hidden")`); await snap(`q${n}.png`); }
await p.evaluate(`${tags}[2].classList.add("on")`); await snap('q4.png');
await p.evaluate('e.style.display="block"'); await snap('end.png'); await b.close();
