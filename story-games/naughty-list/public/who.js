// A copy. Edit story-games/profile/who.js, then run: node story-games/profile/copy.js
// The markup of the profile pages, the same in every story game; each game's style.css makes it look like its own.
// t: that game's words { was, moment, like, room }. pic(who): the picture of a character. color(seat): a player's colour.
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const page = (c, { t, pic, color }) => `<article class="who" style="--c:${color(c.seat)}">
  <header><b class="name">${esc(c.name)}</b>${c.award ? `<span class="award">${esc(c.award)}</span>` : ''}</header>
  <div class="is"><small>${esc(t.was)}</small><h2>${esc(c.title)}</h2><p>${esc(c.line)}</p></div>
  ${c.few ? '' : `<ul class="scales">${c.scales.map((s) => `<li class="${s.at > 0.2 ? 'l' : s.at < -0.2 ? 'r' : ''}" style="--at:${50 - s.at * 50}%"><span>${esc(s.a)}</span><i></i><span>${esc(s.b)}</span></li>`).join('')}</ul>
  <figure class="like"><img src="${esc(pic(c.like.who))}" alt=""><figcaption><small>${esc(t.like)} <b>${esc(c.like.name)}</b></small><q>${esc(c.like.text)}</q></figcaption></figure>
  <div class="moment"><small>${esc(t.moment)}</small><p>${esc(c.moment.ask)}</p><q>${esc(c.moment.said)}</q>${c.moment.only || c.moment.lost ? `<em>${c.moment.only ? 'Nobody else said that.' : 'You were outvoted.'}</em>` : ''}</div>
  <ul class="facts">${c.facts.slice(0, 3).map((f) => `<li><b>${esc(f.n)}</b><span>${esc(f.t)}</span></li>`).join('')}</ul>`}
</article>`;

export const room = (a, { t, pic, color }) => `<div class="together"><header><small>${esc(t.room)}</small><h2>${esc(a.title)}</h2><p>${esc(a.line)}</p></header>
  <ul class="crew n${a.cards.length > 8 ? 12 : a.cards.length > 4 ? 8 : 4}">${a.cards.map((c) => `<li style="--c:${color(c.seat)}">${c.like ? `<img src="${esc(pic(c.like.who))}" alt="">` : '<i class="blank"></i>'}<div><b class="name">${esc(c.name)}</b><strong>${esc(c.title)}</strong>${c.award ? `<span class="award">${esc(c.award)}</span>` : ''}</div></li>`).join('')}</ul>
  <ul class="facts">${a.notes.map((f) => `<li><b>${esc(f.n)}</b><span>${esc(f.t)}</span></li>`).join('')}</ul></div>`;

// Everything they did, for whoever wants to read it: a button on the ending, and a sheet over it. The ending itself stays short.
// parts: [[heading, [lines]]], link: the class of a quiet button, more: html at the end.
export const did = (parts, link, more = '') => `<button class="${link}" popovertarget="did">Everything you did</button><div id="did" class="did" popover><div class="cols">${parts.filter(([, l]) => l.length).map(([h, l]) => `<section>${h ? `<h3>${esc(h)}</h3>` : ''}<ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}</div>${more}<button class="${link}" popovertarget="did" popovertargetaction="hide">Close</button></div>`;
