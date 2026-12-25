// A copy. Edit story-games/late/late.js, then run: node story-games/profile/copy.js
// Coming in late. The way in stays on the big screen for the whole story, and whoever comes in the middle is told what they missed.
// A game says where the QR picture, the code and the address are; when to show them is decided here.
const css = `.way{position:absolute;z-index:3;top:3.9em;right:1.3em;display:grid;justify-items:center;gap:.15em;padding:.55em .6em .45em;background:#f3ead2;color:#17110f;border-radius:.3em;text-align:center;line-height:1.1;transition:opacity .4s;pointer-events:none}
.way img,.way svg,.entry img,.entry svg{display:block;width:8em;height:8em;image-rendering:pixelated}.way b{font-size:1.5em;letter-spacing:.1em}.way small{font-size:.85em}
.idle .way.shy{opacity:0}.paused .way{display:none}.paused .ask{visibility:hidden}
.entry{display:flex;align-items:center;gap:1.2em;margin-top:1em;padding:.8em 1.4em .8em .8em;background:#f3ead2;color:#17110f;border-radius:.3em;text-align:left;font-size:1.05em;line-height:1.4}.entry img,.entry svg{width:10em;height:10em;flex:none}.entry p{margin:0;max-width:19em;overflow-wrap:anywhere}.entry b{letter-spacing:.06em}
.missed{margin-top:1.2rem;padding:.9rem 1.1rem;border-radius:.5rem;background:#0005;text-align:left;font-size:1rem;line-height:1.35}.missed b{display:block}.missed ul{margin:.4rem 0 0;padding-left:1.1rem}.missed li{margin:.25rem 0;list-style:disc}
.bring{margin:.6rem 0 0;text-align:center;opacity:.8;font-size:1rem}.bring b{letter-spacing:.12em}`;
const sheet = new CSSStyleSheet();
sheet.replaceSync(css);
document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const bare = (url) => esc(String(url).replace(/^https?:\/\//, ''));

// In the corner of the big screen. shy: only while the mouse moves, so a scene is left alone, and so is somebody who plays alone.
export const way = ({ img, code, shy }) => (code ? `<aside class="way ${shy ? 'shy' : ''}">${img}<b>${esc(code)}</b><small>Join any time</small></aside>` : '');
// The same on the pause screen, with the address written out.
export const still = ({ img, code, url }) => (code ? `<div class="entry">${img}<p>Anybody can still join. Scan this, or go to <b>${bare(url)}</b> and enter <b>${esc(code)}</b></p></div>` : '');
// On the phone of somebody who came in the middle: the last things that happened. Nothing for anybody else.
export const missed = (list) => (list?.length ? `<div class="missed"><b>What you missed</b><ul>${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : '');
// On every phone while there is nothing to do: the code, to read out to a friend.
export const bring = (code) => `<p class="bring">A friend can still join: <b>${esc(code)}</b></p>`;
