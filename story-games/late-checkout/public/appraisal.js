// The annual appraisal: reads the answers back and says who gave them. Nothing here is sent to be kept anywhere.
import { answers } from './engine.js';
import { Book, read } from './profile.mjs';
import { page, room } from './who.js';
import { WHO } from './look.js';
import * as CHARACTER from './character.js';

const speak = (who, text) => ({ name: CHARACTER.cast[who].name, text });
// Every answer in the trail that is still in the story, with whoever gave it. from(m): [[who, to, ms, times they changed it]]
function write(story, trail, from) {
  const book = new Book();
  for (const m of trail) {
    const node = story.nodes[m.name], list = node?.ask ? answers(node, m.s) : [], at = (to) => list.findIndex((a) => a.to === to), by = from(m).filter(([who, to]) => who && at(to) >= 0);
    if (at(m.to) < 0 || !by.length) continue; // the story has changed since that night
    book.ask(m.name, node.ask.q, list.map((a) => a.t), list.map((a) => CHARACTER.tags[a.to]), null, 0);
    for (const [who, to, ms, turns] of by) (book.hand(who, at(to), ms), (book.now.by.get(who).turns = turns || 0));
    book.settle(at(m.to), m.key?.who || null);
    for (const who of m.forced || []) if (who) book.forced(who);
  }
  return book;
}
// One player. trail: the page's own list of answers, { name, s, to, ms, pct }
export function appraise(story, trail) {
  const you = {}, timed = trail.every((m) => m.ms >= 0); // a night begun before answers were timed has no times to speak of
  const card = read(write(story, trail, (m) => [[you, m.to, timed ? m.ms : NaN]]), [{ who: you, name: 'Dee' }], CHARACTER, { speak }).pages[0];
  const rare = trail.filter((m) => m.pct > 0 && m.pct <= 35).sort((a, b) => a.pct - b.pct)[0];
  if (rare && card.facts) card.facts = [{ n: rare.pct + '%', t: `Of guests also said “${rare.t.replace(/^“|[.”]+$/g, '')}”` }, ...card.facts].slice(0, 4);
  return card;
}
// A room. people: [{ id, name }]; an answer in the trail carries by: [[id, to, ms, turns]] key, the id that broke a tie,
// and forced: the ids of those who overrode the vote.
export function appraiseAll(story, trail, people) {
  const of = new Map(people.map((p) => [p.id, p]));
  const book = write(story, trail.map((m) => ({ ...m, key: { who: of.get(m.key) }, forced: m.forced?.map((id) => of.get(id)) })), (m) => (m.by || []).map(([id, ...x]) => [of.get(id), ...x]));
  return read(book, people.map((who) => ({ who, name: who.name })), CHARACTER, { speak });
}
const foot = (buttons) => `<div class="foot">${buttons.map(([c, t]) => `<button class="tag ${c}">${t}</button>`).join('')}</div>`;
export const sheet = (card) => `<div class="after one">${page({ ...card, seat: 0 }, WHO)}${foot([['bill', 'Back to your bill'], ['anew', 'Check in again']])}</div>`;
// one page of the room's: album.see() for the big screen
export const leaf = (v) => `<div class="after">${v.card ? page(v.card, WHO) : room(v.all, WHO)}${foot([['prev', 'Back'], v.page === v.last ? ['anew', 'Check in again'] : ['next', v.page < v.count ? 'Next' : 'Everybody together']])}</div>`;
