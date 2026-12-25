// A copy. Edit story-games/lead/remote.js, then run: node story-games/profile/copy.js
// Player one's phone: whatever the big screen can do, from the couch. (Anybody's phone can pause.) Player one is the first phone that is still here.
// A game says how its buttons look and are named; what they do is the game's own business.
const css = `.boss{display:flex;gap:.5rem;margin:0 0 .9rem;flex:none}.boss button{flex:1 1 auto;white-space:nowrap;min-height:2.9rem;padding:.3rem .4rem;font:600 1rem/1.1 inherit;font-family:inherit;color:inherit;text-align:center;background:#0005;border:.1rem solid;border-color:color-mix(in srgb,currentColor 40%,#0000);border-radius:.6rem;opacity:1;letter-spacing:0;text-transform:none}
.boss button:active{background:#fff3}.boss.one{justify-content:flex-end}.boss.one button{flex:none;min-height:2.6rem;padding:.3rem 1.1rem}.desk .tell{margin:0}.desk .seg{display:grid!important;grid-auto-flow:column;grid-auto-columns:1fr;gap:.4rem;width:100%}.desk .seg>span{grid-column:1/-1;grid-row:1;width:auto!important;white-space:nowrap}.desk .seg button{grid-row:2;min-height:2.7rem;padding:.3rem .2rem;text-align:center;margin:0}
.desk .guests{display:flex;flex-wrap:wrap;gap:.5rem}.desk .out{display:inline-flex;align-items:center;gap:.5em;min-height:2.6rem;padding:0 .8em;margin:0}.desk .out b{font-size:1.3em;line-height:1;opacity:.8}.steer{flex:none!important;display:grid!important;gap:.7rem;margin-top:1.2rem}.steer button{width:100%;margin:0;text-align:center}.steer .two{display:flex;gap:.7rem}
/* the pages after the ending fit on one screen: the big button, and the quiet ones two in a row under it */
.steer:has([data-turn]){grid-template-columns:1fr 1fr;gap:.45rem .7rem;margin-top:.9rem}.steer:has([data-turn])>:first-child,.steer:has([data-turn])>:last-child:nth-child(even){grid-column:1/-1}.steer:has([data-turn]) button{min-height:2.7rem;padding-block:.35rem}.wait:has(+.steer [data-turn]) h2{margin-top:max(1rem,7vh)!important}@media(max-height:690px){.wait:has(+.steer [data-turn])>p{display:none}}.steer+[popovertarget]{display:block;margin:.3rem auto 0;min-height:2.5rem}`;
const sheet = new CSSStyleSheet();
sheet.replaceSync(css);
document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

// go: the class of the big button, link: of a quiet one, act: the data attribute the game listens to
export const remote = ({ go, link, act = 'do' }) => {
  const b = (what, text, cls = '') => `<button class="${cls}" data-${act}="${what}">${text}</button>`,
    turn = (d, text, cls) => `<button class="${cls}" data-turn="${d}">${text}</button>`;
  return {
    // along the top of every screen; during a test of quick hands there is nothing to press by accident. Everybody can pause,
    // and go on again; the rest is for player one
    bar(s, first = true) {
      if (s.stage === 'action') return '';
      const still = ['lobby', 'end', 'ending'].includes(s.stage);
      if (!first) return still || s.paused ? '' : `<nav class="boss one">${b('pause', 'Pause')}</nav>`;
      return `<nav class="boss">${still || s.paused ? '' : b('pause', 'Pause')}${s.paused || !['scene', 'title', 'beat', 'result', 'actionDone'].includes(s.stage) ? '' : b('next', 'Next')}${b('mute', s.muted ? 'Sound on' : 'Mute')}${window.GameHub?.lead ? b('games', 'All games') : ''}</nav>`;
    },
    paused: (away) => `<section class="wait"><h2>Paused</h2><div class="steer">${b('pause', 'Keep going', go)}${away ? b('lobby', away, link) : ''}</div></section>`,
    // turning the pages after the ending: a is the album, w what the buttons say
    leaf(a, w) {
      const over = b('start', w.again, a?.page && a.page === a.last ? go : link) + b('lobby', w.lobby, link);
      if (!a) return `<div class="steer">${over}</div>`;
      if (!a.page) return `<div class="steer">${turn(1, w.first, go)}${over}</div>`;
      return `<div class="steer">${a.page === a.last ? over : turn(1, a.page < a.count ? 'Next' : 'Everybody together', go)}${turn(-1, 'Back', link)}</div>`;
    },
  };
};

// Browsers let a page make sound by itself only after somebody has touched it. Whether this one may, without starting anything.
export async function free() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return false;
  const ac = new Audio();
  for (let i = 0; i < 8 && ac.state !== 'running'; i++) await new Promise((r) => setTimeout(r, 60));
  const ok = ac.state === 'running';
  ac.close().catch(() => {});
  return ok;
}
