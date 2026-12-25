// quick balance read-out: bots against bots. usage: node test/bal.js chase 40 [teamSize] [manor house]
const RP = require('../public/js/core.js');
for (const f of ['chase', 'manor', 'orchard', 'parade', 'maze', 'comet', 'dig', 'titan']) { try { require('../public/js/' + f + '.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } }
const id = process.argv[2] || 'chase', N = +process.argv[3] || 30;
for (const size of process.argv[4] ? [+process.argv[4]] : [1, 2, 3]) {
  const w = { solo: 0, team: 0, foes: 0 }, why = {}; let dur = 0, best = 0;
  for (let seed = 1; seed <= N; seed++) {
    const g = RP.GAMES[id].create({ seed, map: process.argv[5], solo: { id: 's', name: 'S', bot: true }, team: Array.from({ length: size }, (_, i) => ({ id: 't' + i, name: 'T', bot: true })) });
    let n = 0; while (!g.over && n++ < 60 * 600) g.step(1 / 60);
    if (!g.over) { why.stuck = (why.stuck || 0) + 1; continue; }
    w[g.over.winner]++; why[g.over.reason] = (why[g.over.reason] || 0) + 1; dur += n / 60; best += (g.over.stats && g.over.stats.best) || 0;
  }
  console.log(id, 'team of', size, JSON.stringify(w), JSON.stringify(why), 'avg', Math.round(dur / N) + 's', best ? 'haul ' + Math.round(best / N) : '');
}
