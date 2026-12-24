// Walks the story. Shared by the page and the tests: no pictures, no sound, just what happens and what it means.
export const fresh = () => ({ hal: 0, rule: 0, sleeve: 0, cruel: 0, dennis: 0, arm: 0, ride: 0, tobyk: 0, loose: 0, cash: 0, report: 0, later: 0, hid: 0, master: 0, toby: 1, tied: 0, song: 0, groom: 0, suite: 0, soup: 0, bucket: 0, keys: 0, vane: 1, paid: 0, kid: 0, badge: 0, off: 0, basket: 0, call: 0, salt: 0, served: 0 });
const NAMES = { secret: 'cash==2' }, SUMS = { full: (s) => !s.soup && s.toby + s.hal + s.groom + !!s.kid + !!s.dennis >= 4 }; // the van seats six: you, Rosalind, Marcus, and three more
// 'keys', '!keys', 'soup==2', joined with && : all the grammar there is
export function holds(cond, s) {
  if (!cond) return true;
  return cond.split('&&').every((c) => { c = c.trim(); c = NAMES[c] || c; const m = /^(\w+)(==|!=)(\d)$/.exec(c); if (m) return m[2] === '==' ? s[m[1]] === +m[3] : s[m[1]] !== +m[3]; const no = c[0] === '!', k = no ? c.slice(1) : c; if (SUMS[k]) return no ? !SUMS[k](s) : SUMS[k](s); if (!(k in s)) throw new Error('unknown: ' + c); return no ? !s[k] : !!s[k]; });
}
export const enter = (story, name, s) => { const n = story.nodes[name]; if (!n) throw new Error('no such place: ' + name); return { name, node: n, state: { ...s, ...n.fx }, beats: n.beats.filter((b) => holds(b.if, s)) }; };
export const answers = (node, s) => node.ask.a.filter((a) => holds(a.if, s));
export const onward = (node, s) => (typeof node.go === 'string' ? node.go : node.go?.find(([c]) => holds(c, s))?.[1]);
