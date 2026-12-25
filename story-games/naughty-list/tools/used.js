'use strict';
// What the script asks of the stage and the mixer: node tools/used.js
const S = require('../story');
const use = { sets: new Set(), who: new Set(), poses: new Set(), hold: new Set(), props: new Set(), acts: new Set(), fx: new Set() };
for (const n of Object.values(S.nodes))
  for (const i of n.items)
    for (const [w, ...rest] of i.pic || []) {
      if (w === 'prop') use.props.add(rest[0]);
      else if (w === 'act') use.acts.add(rest[0]);
      else if (w === 'fx') use.fx.add(rest[0]);
      else if (/^[A-Z]/.test(w)) (use.who.add(w), rest.forEach((r) => (r.startsWith('hold:') ? use.hold.add(r.slice(5)) : /^[a-z]+$/.test(r) && use.poses.add(r))));
      else if (!/^(-|cu$|two$|med$|wide$)/.test(w)) use.sets.add(w);
    }
module.exports = use;
if (require.main === module) for (const k in use) console.log(k.padEnd(6), [...use[k]].sort().join(' '));
