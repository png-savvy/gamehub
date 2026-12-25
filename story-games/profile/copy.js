'use strict';
// Puts profile.mjs (what is known about people), who.js and who.css (how it is shown), ../override/override.mjs (who may force an answer)
// and ../lead/remote.js (what player one's phone can do), ../late/late.js (coming in when the story has begun) ../heart/heart.js (the heartbeat while they choose)
// and ../marks/marks.js (the line on the bar of an action moment; Late Checkout has none)
// in every story game: node profile/copy.js
// --check only says whether the copies are the same.
const fs = require('node:fs'), path = require('node:path');
let stale = 0;
for (const [file, to, games] of [['profile/profile.mjs', 'story/profile.mjs'], ['profile/who.js', 'public/who.js'], ['profile/who.css', 'public/who.css'], ['override/override.mjs', 'story/override.mjs'], ['lead/remote.js', 'public/remote.js'], ['late/late.js', 'public/late.js'], ['heart/heart.js', 'public/heart.js'], ['marks/marks.js', 'public/marks.js', ['canopy', 'vesper', 'the-cold-keeps', '72-hours', 'naughty-list']]]) {
  const note = `A copy. Edit story-games/${file}, then run: node story-games/profile/copy.js`;
  const src = (file.endsWith('css') ? `/* ${note} */\n` : `// ${note}\n`) + fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  for (const g of games || ['canopy', 'vesper', 'the-cold-keeps', '72-hours', 'naughty-list', 'late-checkout']) {
    const out = path.join(__dirname, '..', g, to);
    if (fs.existsSync(out) && fs.readFileSync(out, 'utf8') === src) continue;
    if (process.argv.includes('--check')) (stale++, console.error(`${g} has an old ${file}`));
    else (fs.writeFileSync(out, src), console.log(`wrote ${g}/${to}`));
  }
}
process.exitCode = stale ? 1 : 0;
