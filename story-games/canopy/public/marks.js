// A copy. Edit story-games/marks/marks.js, then run: node story-games/profile/copy.js
// The bar of an action moment: fill it and you did it. It is full exactly where the outcome changes, so nobody has to know about need.
// need: the score that is enough (0 to 1). stakes: [not full, full], in words, from the story.
const css = `.rope,.meter{position:relative;overflow:hidden}
.act .rope,#pad .meter{height:2.1em}.phone .hands .rope{height:2.4rem}
.rope>i,.meter>b{transition:width .12s linear}
.rope .goal,.meter .goal{all:unset;position:absolute;inset:0 0 0 auto;display:grid;place-items:center;width:2.2em;font:800 1em/1 system-ui,sans-serif;color:#fff;background:#0009;box-shadow:-.12em 0 0 #fff}
.rope[data-need]>i,.meter[data-need]>b{background:#f0b35a}.rope[data-need].full>i,.meter[data-need].full>b{background:#5fc873}.rope.full .goal,.meter.full .goal{background:#1f7a35}
.rope[data-need].lost>i,.meter[data-need].lost>b{background:#e0573f}
.todo{font-weight:800;font-size:2em!important;line-height:1.15;margin:0;text-shadow:0 0 .4em #000,0 .06em .2em #000}
.todo kbd{font:inherit;color:#111;background:#fff;border-radius:.2em;padding:0 .35em;text-shadow:none;box-shadow:0 .12em 0 #999}
.todo .secs{display:inline-block;min-width:2.3em;margin-left:.5em;padding:0 .3em;border-radius:.25em;background:#000b;color:#fff;font-variant-numeric:tabular-nums;animation:secs var(--ms) steps(var(--n)) forwards;counter-reset:s var(--secs)}
.todo .secs::after{content:counter(s) 's'}@keyframes secs{from{--secs:var(--n)}to{--secs:0}}
.stakes{display:flex;flex-wrap:wrap;justify-content:center;gap:.2em 1.6em;margin:0 auto;font-weight:700;font-size:1.35em;line-height:1.25;text-align:center;text-shadow:0 0 .4em #000,0 .06em .2em #000}
#pad .stakes{width:auto;margin-top:.5rem}.stakes .win{color:#b5f0bd}.stakes .lose{color:#ffb3a3}
.phone .todo{font-size:1.4rem!important;text-align:center}.phone .stakes{font-size:1.05rem}`;
try {
  CSS.registerProperty({ name: '--secs', syntax: '<integer>', inherits: false, initialValue: '0' });
} catch {} // already there, or a browser too old for it: it shows no seconds
const sheet = new CSSStyleSheet();
sheet.replaceSync(css);
document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Attributes for the bar, the tick at the end of it, what to do (html) with the seconds left, and the words under it.
export const mark = (need) => `data-need="${need}"`;
export const goal = '<s class="goal">✓</s>';
export const todo = (html, ms) => `<p class="todo">${html}<span class="secs" style="--ms:${ms}ms;--n:${Math.ceil(ms / 1000)}"></span></p>`;
export const stakes = ([short, over]) => `<div class="stakes"><span class="win">✓ Full: ${esc(over)}</span><span class="lose">✗ Not full: ${esc(short)}</span></div>`;
// How full the bar is (0 to 1) for a score, and drawing it. full and lost change its colour.
export const share = (v, need) => (v >= need ? 1 : v / need);
export function fill(bar, v, lost = false) {
  const f = share(v, +bar.dataset.need);
  bar.firstElementChild.style.width = f === 1 ? '100%' : `calc((100% - 2.2em) * ${f})`; // short of the tick until it is done
  bar.classList.toggle('full', f === 1 && !lost);
  bar.classList.toggle('lost', lost);
}
