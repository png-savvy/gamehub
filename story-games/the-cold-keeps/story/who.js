'use strict';
// Small helpers for a crew that changes from night to night.
const up = (s, w) => !s.dead[w] && (w !== 'HALLORAN' || !!s.f.doctor);
const human = (s, w) => up(s, w) && s.taken !== w;
// The first of these who is here and still themselves; Nell when nobody is.
const any = (s, ...order) => order.find((w) => human(s, w)) || 'NELL';
const kill = (s, w) => { s.dead[w] = 1; if (s.taken === w) s.taken = ''; };
const mate = (s) => ['TAM', 'IDRIS', 'HALLORAN'].find((w) => human(s, w));
const NAME = { IDRIS: 'Idris', TAM: 'Tam', HALLORAN: 'Dr Halloran', NELL: 'Nell' };
module.exports = { up, human, any, kill, mate, NAME };
