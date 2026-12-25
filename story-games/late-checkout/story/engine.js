// Walks the story. Shared by the page and the tests: no pictures, no sound, just what happens and what it means.
// What you still have: bag the last clean water, page the inspector's page one, kit one blood test, know how long it lasts (page two).
// Who is still with you (1 or 0): toby, marcus, vane; how they were lost: tc and mc, 1 taken back by the one you said no to, 2 blamed, 3 took the door.
// mcold, tcold, dcold: drank it tonight. ros: 1 she has told you, 2 found out at the door, 3 gone already. fed: she ate the soup. cm, ct: tested, and clear.
// hal: 1 you let him in, 2 you made him show his hands, 3 you turned out the lights, 4 he held the door. od, op: Dennis and Mrs. Pruitt were told no.
// kid: 1 borrowed, 2 taken, 3 they finished the story, 4 given back. left: she was left in 408.
// read: you read page one. used, traded: what became of what you took from 412. late: after the spa. world: 1 they woke up, 2 burned, but the bottles were stopped, 3 burned, and it got out, 4 only you. dead: how you lost.
export const fresh = () => ({ bag: 1, page: 0, kit: 0, know: 0, read: 0, used: 0, traded: 0, late: 0, toby: 1, tc: 0, marcus: 1, mc: 0, vane: 1, mcold: 0, tcold: 0, dcold: 0, ros: 0, fed: 0, cm: 0, ct: 0, hal: 0, od: 0, op: 0, kid: 0, left: 0, world: 0, dead: 0 });
const SUMS = {
  have: (s) => !!(s.page || s.kit), mout: (s) => !!s.marcus && !s.mcold, tout: (s) => !!s.toby && !s.tcold, // something from 412; Marcus and Toby, still here and still warm
  driver: (s) => SUMS.mout(s) || SUMS.tout(s), stayer: (s) => !!s.ros || SUMS.m_waits(s) || (!!s.toby && !!s.tcold), m_waits: (s) => !!s.marcus && !!s.mcold, // somebody who is staying behind anyway
  wrong: (s) => s.tc === 2 || s.mc === 2, alone: (s) => !SUMS.driver(s) && s.kid !== 3,
};
// 'keys', '!keys', 'tc==2', 'call!=1', joined with && : all the grammar there is
export function holds(cond, s) {
  if (!cond) return true;
  return cond.split('&&').every((c) => { c = c.trim(); const m = /^(\w+)(==|!=|>)(\d+)$/.exec(c); if (m) { if (!(m[1] in s)) throw new Error('unknown: ' + c); return m[2] === '==' ? s[m[1]] === +m[3] : m[2] === '>' ? s[m[1]] > +m[3] : s[m[1]] !== +m[3]; } const no = c[0] === '!', k = no ? c.slice(1) : c; if (SUMS[k]) return no ? !SUMS[k](s) : SUMS[k](s); if (!(k in s)) throw new Error('unknown: ' + c); return no ? !s[k] : !!s[k]; });
}
// what a place does to the night: a number is set, '+1' and '-1' are added (never below nothing)
const change = (s, fx) => { const o = { ...s }; for (const [k, v] of Object.entries(fx || {})) { if (!(k in s)) throw new Error('unknown: ' + k); o[k] = typeof v === 'string' ? Math.max(0, s[k] + +v) : v; } return o; };
export const enter = (story, name, s) => { const n = story.nodes[name]; if (!n) throw new Error('no such place: ' + name); return { name, node: n, state: change(s, n.fx), beats: n.beats.filter((b) => holds(b.if, s)) }; };
export const answers = (node, s) => node.ask.a.filter((a) => holds(a.if, s));
export const onward = (node, s) => (typeof node.go === 'string' ? node.go : node.go?.find(([c]) => holds(c, s))?.[1]);
// What became of everybody who was part of this night. Somebody you never met is left out.
export const fates = (story, s) => story.fates.map((f) => { const o = f.of.find((q) => holds(q.if, s)); return o && { id: f.id, name: f.name, ok: !!o.ok, t: o.t }; }).filter(Boolean);
