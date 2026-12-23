'use strict';
// CANOPY: the whole story as data. The engine walks these nodes; nothing here knows about screens or sockets.
//
// A node: { ch?, amb, shot, fx?(s), lines: [...], then one of: next | choice | search | action | end }
//   amb    ambience bed (sound.js), shot: picture shown until a line names another (shots.js). Both may be functions of s.
//   lines  [speaker, text, shot?, sfx?]. Speaker "LUZ@" is a radio voice, "ROSA~" a thought. The speaker may be a function.
//          A line may itself be a function of s returning a line, a list of lines, or nothing.
//   choice { ask, map?, options: [{ t, if?, fx?, note?, after, to }] }  "after" is the line this decision earns in the ending.
//   search { ask, picks, leave, spots: [{ id, t, if?, fx?, lines }], then }
//   action { kind: mash|hold|tap|swipe|still, label, ms, need, ok, fail, okFx?, failFx?, okNote?, failNote?, after? }
// State s: { hours, danger, bond: {sam, teo, grant}, injury: {rosa, teo, sam, grant}, items: {}, f: {flags}, log }.

const ch6 = require('./ch6');
const files = [require('./ch1'), require('./ch2'), require('./ch3'), require('./ch4'), require('./ch5'), ch6.nodes];
const { alive } = ch6.helpers;

const chapters = [
  { title: 'Puerto Lume', when: 'Day 1 · 6:40 AM', where: 'Puerto Lume airstrip', goal: 'Fly the vaccine to Itai.', cost: 0 },
  { title: 'The Crash', when: 'Day 1 · 11:20 AM', where: 'Somewhere above the Serpa', goal: 'Get everyone down alive.', cost: 5 },
  { title: 'The Green', when: 'Day 2 · 6:00 AM', where: 'The Serpa forest', goal: 'Reach the river. Itai is downstream.', cost: 19 },
  { title: 'Night', when: 'Day 2 · 9:00 PM', where: 'A clearing above the river', goal: 'Survive until morning.', cost: 13 },
  { title: 'The River', when: 'Day 3 · 5:30 AM', where: 'The Serpa, in flood', goal: 'Get downriver before the box warms.', cost: 8 },
  { title: 'Itai', when: 'Day 3 · 5:40 PM', where: 'Itai village', goal: 'Deliver the vaccine.', cost: 8 },
];

const cast = {
  ROSA: { name: 'Rosa', color: '#f2a65a' },
  TEO: { name: 'Teo', color: '#6fd08c' },
  SAM: { name: 'Sam', color: '#7cc6fe' },
  GRANT: { name: 'Grant', color: '#e8d27a' },
  VARGAS: { name: 'Vargas', color: '#e5625e' },
  BRITO: { name: 'Brito', color: '#c9776b' },
  LUZ: { name: 'Luz', color: '#c7a6ff' },
  ANA: { name: 'Ana', color: '#f7b2c4' },
};

const nodes = {};
files.forEach((file, i) => {
  for (const [id, node] of Object.entries(file)) {
    if (nodes[id]) throw new Error('Duplicate node ' + id);
    nodes[id] = Object.assign({ id, ch: i }, node, { ch: i });
  }
});

const initial = () => ({
  hours: 72,
  danger: 0,
  bond: { sam: 0, teo: 0, grant: 0 },
  injury: { rosa: 0, teo: 0, sam: 1, grant: 0 },
  items: {},
  f: {},
});

const at = (v, s) => (typeof v === 'function' ? v(s) : v);

// Flatten a node's lines for this state into [{who, text, shot, sfx, radio, thought}], carrying the shot forward.
const DIRECTION = require('../direction');
const { voiceKey } = require('./key');

function lines(list, s, shot) {
  const out = [];
  let cur = at(shot, s);
  const add = (l) => {
    if (!l) return;
    if (typeof l === 'function') return add(l(s));
    if (Array.isArray(l) && Array.isArray(l[0])) return l.forEach(add);
    if (Array.isArray(l) && typeof l[0] === 'function' && l.length > 1 && typeof l[1] === 'string') l = [l[0](s), ...l.slice(1)];
    const [raw, text, pic, sfx] = l;
    if (!raw || !text) throw new Error('Bad line: ' + JSON.stringify(l));
    if (pic) cur = pic;
    const who = raw.replace(/[@~]$/, '');
    if (!cast[who]) throw new Error('Unknown speaker ' + raw);
    const line = { who, text, shot: cur, sfx: sfx || null, radio: raw.endsWith('@'), thought: raw.endsWith('~') };
    // a directed line shows its own shot; the scene's older picture stays as the fallback until the new one is painted
    const d = DIRECTION.forKey(voiceKey(line));
    if (d) (line.alt = cur), (line.shot = d.shot);
    out.push(line);
  };
  (list || []).forEach(add);
  return out;
}

// ---------- endings ----------
// Ten ways the jungle story can end, each in three versions for what became of Itai: 30 endings.
const OUTCOMES = [
  ['fallen', 'Rosa did not come home', (s) => s.f.rosaDead],
  ['teo', 'Teo did not come home', (s) => s.f.teoDead],
  ['sam', 'Sam did not come home', (s) => s.f.samDead],
  ['thief', 'Grant ran with the ledger', (s) => s.f.grantFled],
  ['sacrifice', 'Grant gave his life', (s) => s.f.sacrifice],
  ['judas', 'You gave Grant to Vargas', (s) => s.f.handed && s.f.grantDead],
  ['fire', 'Vargas is dead', (s) => s.f.vargasDead],
  ['uprising', 'The workers spoke', (s) => s.f.freed && s.f.final !== 'sell'],
  ['justice', 'The ledger was published', (s) => s.f.final === 'journalist'],
  ['silence', 'Vargas is still out there', () => true],
];
const TIERS = { saved: 'Itai was saved', late: 'Help came too late for some', lost: 'The vaccine never arrived' };

const E = (id, outcome, tier, title, who, epilogue) => ({ id, outcome, tier, title, who, epilogue });
const endings = [
  E('last_delivery', 'fallen', 'saved', 'The Last Delivery', 'LUZ', [
    'Lume tower, closing the file on the Gull. Pilot, Rosa Vega. She did not come home.',
    'But the box did. Every child in Itai got their shot, and the fever stopped at the riverbank.',
    'Thirty years I talked her down onto that strip. Rest now, Rosa. You made your delivery.',
  ]),
  E('too_late_goodbye', 'fallen', 'late', 'Too Late to Say Goodbye', 'LUZ', [
    'Lume tower. They tell me the vaccine reached Itai warm. Some doses worked. Not enough of them.',
    'And Rosa never came home to hear about it.',
    'I keep her frequency open. Silly, I know. Old women are allowed to be silly.',
  ]),
  E('gull_come_in', 'fallen', 'lost', 'Gull, Come In', 'LUZ', [
    'Gull, this is Lume. Gull, come in.',
    'The search boats found a cooler in the reeds, empty, and a flight jacket with her name stitched inside.',
    'Gull, this is Lume. Rosa. Please come in.',
  ]),
  E('boy_who_flew', 'teo', 'saved', 'The Boy Who Flew', 'ROSA', [
    'Itai is alive. The children are running in the water again. Teo did that.',
    'His mother gave me his jaguar tooth. I hang it from the Gull\'s mirror now.',
    'Every time I take off, I leave the right seat empty. It is his.',
  ]),
  E('right_seat_empty', 'teo', 'late', 'The Right Seat', 'ROSA', [
    'The vaccine saved most of Itai. Most. I count the others at night, and Teo is always the first name.',
    'He gave everything for a box that came half a day too late.',
    'I still talk to the plane. Now I talk to him too.',
  ]),
  E('nothing_home', 'teo', 'lost', 'Nothing to Bring Home', 'ROSA', [
    'We lost the box. Then we lost Teo.',
    'I walked into Itai with empty hands and told his mother both things, one after the other.',
    'She did not scream. She just took my hand and held it until the sun came up.',
  ]),
  E('now_the_truck', 'sam', 'saved', 'So Now I Am the Truck', 'ROSA', [
    'Sam once told me he became the truck because nobody brought one for his daughter.',
    'This time, the truck arrived. Every dose, every name, every child in Itai. Just not the driver.',
    'His clinic in Lume has a new sign now. It says Adaeze House.',
  ]),
  E('doctors_notebook', 'sam', 'late', "The Doctor's Notebook", 'ROSA', [
    'We got to Itai too late for some of them, and without the one man who knew what to do.',
    'I did my best with what Sam left behind. My best saved forty-one people. Not forty-nine.',
    'I keep doing the math. He would tell me to stop doing the math.',
  ]),
  E('expensive_water', 'sam', 'lost', 'Expensive Water', 'ROSA', [
    'Seventy-two hours, he said. After that, it is just expensive water.',
    'We lost the vaccine, and we lost Sam. The fever went down the river like he said it would.',
    'I fly medicine up the Serpa every week now. For free. It does not bring anyone back. I fly anyway.',
  ]),
  E('gone_by_morning', 'thief', 'saved', 'Gone by Morning', 'ROSA', [
    'Itai was saved. That part, at least, we did right.',
    'Grant was gone by morning, with the ledger and every dollar. No goodbye.',
    'Somewhere in Ohio, a girl named Emily has a very rich father who builds bridges. Good luck to her.',
  ]),
  E('man_in_cream', 'thief', 'late', 'The Man in the Cream Suit', 'ROSA', [
    'The vaccine came late. People in Itai still say we were slow because we carried a liar.',
    'Grant vanished downriver with the ledger the night we arrived.',
    'Sometimes I see a man in a cream suit in an airport and my heart stops. It is never him.',
  ]),
  E('every_man', 'thief', 'lost', 'Every Man for Himself', 'ROSA', [
    'The vaccine is at the bottom of the Serpa. Grant is somewhere with all the money and the only proof.',
    'And Vargas is still digging, still poisoning the river.',
    'We all walked out of that jungle. I am not sure any of us won.',
  ]),
  E('a_good_bridge', 'sacrifice', 'saved', 'A Good Bridge', 'ROSA', [
    'Itai is safe. The box held, all the way down the river.',
    'Grant Holloway is the reason we made it. A thief, a liar, and the bravest man I ever flew.',
    'I wrote to his daughter. I told her he built bridges. I told her the last one held.',
  ]),
  E('what_grant_built', 'sacrifice', 'late', 'What Grant Built', 'ROSA', [
    'We were late. Some of the children in Itai did not wake up from the fever.',
    'But we would not have arrived at all without Grant. He bought us that river with his life.',
    'Funny. The man who counted money for six years died without asking for a cent.',
  ]),
  E('last_honest_thing', 'sacrifice', 'lost', 'The Last Honest Thing', 'ROSA', [
    'We lost the vaccine anyway. Grant died for a box that ended up in the river.',
    'He did it without hesitating. I think it was the first honest thing he had done in years.',
    'It should have been enough. In stories it is always enough.',
  ]),
  E('thirty_pieces', 'judas', 'saved', 'Thirty Pieces', 'ROSA', [
    'Itai was saved. Vargas kept his word. Men like him always keep the deals that cost them nothing.',
    'Grant was found in the river a week later. Nobody claimed him.',
    'Everyone in Itai calls me a hero. Teo is the only one who will not look at me.',
  ]),
  E('face_in_water', 'judas', 'late', 'His Face in the Water', 'ROSA', [
    'I traded a man for a safe walk, and we still arrived too late for some.',
    'I see his face sometimes, in the river, when the water is still.',
    'I told myself I chose the village. I am not sure the village would have chosen it.',
  ]),
  E('nobody_wins', 'judas', 'lost', 'Nobody Wins', 'ROSA', [
    'I gave Vargas the man he wanted. I lost the vaccine anyway.',
    'So that is the whole story. A dead accountant, a dying village, and a pilot who made a bad trade.',
    'Vargas sends me a bottle of wine every Christmas. I pour it in the river.',
  ]),
  E('jungle_kept_him', 'fire', 'saved', 'The Jungle Kept Him', 'ROSA', [
    'Itai was saved. And Aurelio Vargas is somewhere at the bottom of the Serpa.',
    'Without him, the mine fell apart in a month. The river is running brown again. Not orange. Brown.',
    'I should feel something about it. Mostly I feel like a pilot who finally slept.',
  ]),
  E('smoke_serpa', 'fire', 'late', 'Smoke on the Serpa', 'ROSA', [
    'Vargas is dead. His mine burned to the ground the week after. The workers walked home.',
    'But we were late to Itai. The fever took some of them before we arrived.',
    'You can win a war and still lose the people you fought it for.',
  ]),
  E('ashes_water', 'fire', 'lost', 'Ashes and Water', 'ROSA', [
    'Vargas is gone. The vaccine is gone. The river took them both.',
    'The village buried its dead, then burned the mine to the ground with their own hands.',
    'I helped them carry the fuel. It was the only thing left I could carry.',
  ]),
  E('forty_witnesses', 'uprising', 'saved', 'Forty Witnesses', 'ROSA', [
    'Itai was saved. And forty people walked out of that mine alive, and every one of them talked.',
    'Vargas could buy a judge. He could not buy forty witnesses. He went to prison in the spring.',
    'They named the new school in Itai after the workers. Not after me. That is the right name.',
  ]),
  E('broken_chains', 'uprising', 'late', 'Broken Chains', 'ROSA', [
    'The vaccine came late, and Itai lost some of its children.',
    'But the workers we freed told the world what Vargas was. The mine is closed. He is in a cell.',
    'Some days that feels like enough. Some days it does not.',
  ]),
  E('river_remembers', 'uprising', 'lost', 'The River Remembers', 'ROSA', [
    'We lost the vaccine. Itai lost too many people.',
    'But the workers from the landing came to the funerals. All forty of them. Then they went to the capital and testified.',
    'Vargas is in prison. The river remembers the rest.',
  ]),
  E('clear_water', 'justice', 'saved', 'Clear Water', 'ROSA', [
    'Itai was saved. And Marisol Pena printed every page of that ledger. Judges, captains, a governor.',
    'Vargas was arrested on his own landing, in his own poncho, in front of his own workers.',
    'The Serpa is running clear again near Itai. Teo sends me pictures of it every week.',
  ]),
  E('front_page', 'justice', 'late', 'Front Page', 'ROSA', [
    'The ledger made the front page. Vargas and half the police in the province went to prison.',
    'But the vaccine reached Itai late, and the papers did not print the names of those children.',
    'I do. I say them out loud every year, on the day we landed.',
  ]),
  E('paper_victory', 'justice', 'lost', 'Paper Victory', 'ROSA', [
    'We lost the vaccine. The fever spread down the river, just like Sam said it would.',
    'And the ledger brought down Vargas, and twenty men like him.',
    'A paper victory. People keep shaking my hand. I keep wondering if it was worth it.',
  ]),
  E('price_of_quiet', 'silence', 'saved', 'The Price of Quiet', 'ROSA', [
    'Itai was saved. Every child got their shot. That is the part I tell people.',
    'The part I do not tell them is that Vargas is still out there, and the river is still orange.',
    'We saved a village from one poison and left it drinking another.',
  ]),
  E('business_as_usual', 'silence', 'late', 'Business as Usual', 'ROSA', [
    'We got to Itai late. Some of the children did not make it.',
    'Vargas still runs the mine. He waves at my plane when I fly over. I wave back. That is how it works up here.',
    'Business as usual on the Serpa.',
  ]),
  E('orange_river', 'silence', 'lost', 'Orange River', 'ROSA', [
    'We lost the vaccine. We lost the ledger. We lost everything except our lives.',
    'Vargas is still digging. The river is still orange. The fever comes back every rainy season.',
    'I do not fly the Serpa anymore. I tell people it is the weather.',
  ]),
];
for (const outcome of OUTCOMES)
  for (const t of Object.keys(TIERS))
    if (!endings.some((e) => e.outcome === outcome[0] && e.tier === t)) throw new Error('Missing ending ' + outcome[0] + '/' + t);

function fates(s) {
  const f = s.f;
  const rosa = f.rosaDead
    ? 'Lost in the Serpa flood.'
    : f.sold
      ? 'Rich. She never flew the Serpa again.'
      : f.cash
        ? "Paid off the Gull's debt with Grant's money."
        : 'Still flying the Gull, still broke.';
  const teo = f.teoDead
    ? 'Died on the river, a few minutes from home.'
    : f.promise && !f.rosaDead
      ? "Learning to fly, in the Gull's right seat."
      : f.teoBite || f.teoArm
        ? 'Scarred, home, and with his mother.'
        : 'Home in Itai, with his mother.';
  const sam = f.samDead
    ? f.samLeft
      ? 'Found at the wreck by the search team, too late.'
      : f.samAbandoned
        ? "Killed at Vargas's landing."
        : 'Died of his wounds on the way.'
    : f.samFoundAlive
      ? 'Found alive at the wreck three days later.'
      : 'Back at his clinic in Puerto Lume.';
  const grant = f.grantFled
    ? 'Vanished with the money and the ledger.'
    : f.sacrifice
      ? 'Gave his life on the river.'
      : f.handed && f.grantDead
        ? 'Handed to Vargas. Found in the river a week later.'
        : f.grantDead
          ? 'Died of his wounds.'
          : f.final === 'journalist'
            ? 'Testified against Vargas. Lives under a new name.'
            : 'Alive, and looking over his shoulder.';
  const vargas = f.vargasDead
    ? 'Dead. Taken by the river he poisoned.'
    : f.final === 'journalist' || (f.freed && f.final !== 'sell')
      ? 'In prison.'
      : 'Free, and still digging.';
  const itai = TIERS[f.tier || 'lost'];
  return [
    ['ROSA', rosa],
    ['TEO', teo],
    ['SAM', sam],
    ['GRANT', grant],
    ['VARGAS', vargas],
    ['ITAI', itai],
  ];
}

function ending(s, log) {
  const outcome = OUTCOMES.find((o) => o[2](s))[0];
  const tier = s.f.tier || 'lost';
  const e = endings.find((x) => x.outcome === outcome && x.tier === tier);
  return {
    id: e.id,
    title: e.title,
    outcome: OUTCOMES.find((o) => o[0] === outcome)[1],
    tierText: TIERS[tier],
    tier,
    shot: 'end_' + e.id,
    who: e.who,
    epilogue: e.epilogue,
    fates: fates(s),
    because: log.map((d) => d.after(s)).filter(Boolean),
  };
}

module.exports = { chapters, cast, nodes, start: 'c1_open', initial, lines, endings, ending, at, alive, OUTCOMES, TIERS };
