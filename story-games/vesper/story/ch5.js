'use strict';
// Chapter 5: Snow on the Line. The Vesper stops three kilometres short of the border.
module.exports = {
  c5_open: {
    ch: 4,
    set: 'snow',
    amb: 'station',
    env: { roll: 0 },
    on: { BRUNO: { x: -0.75, f: 1, pose: 'speak', mood: 'worry' }, ADA: { x: 0.35, f: -1, pose: 'lamp', mood: 'worry' }, EMIL: { x: 1.2, f: -1, pose: 'pockets', mood: 'worry' } },
    lines: [
      ['BRUNO', "That's a drift as tall as my chimney. Three kilometres from Halm. I can see the lights.", { cam: 'wide', mood: 'worry', fx: 'brake' }],
      ['ADA', 'How long to get through?', { cam: 'cu:ADA', mood: 'worry' }],
      ['BRUNO', 'With shovels, an hour. With luck, less. Or I ram it. But then somebody has to stay and hold the valve down, all the way to the bridge.', { cam: 'med:BRUNO', mood: 'stern' }],
      (s) => (s.saw.chalk ? ['ADA', 'The last crew wrote it on the wall: never ram with a cold boiler. Is she hot, Bruno?', { cam: 'cu:ADA', mood: 'stern' }] : null),
      (s) => (s.saw.chalk ? ['BRUNO', 'She will be, now you have said it.', { cam: 'cu:BRUNO', mood: 'warm' }] : null),
      ['EMIL', 'There is a third way. The snow fence broke. If someone climbs up on a rope and cuts the rest, the drift slides off the line by itself.', { cam: 'med:EMIL', mood: 'worry', pose: 'point' }],
      ['BRUNO', 'And whoever is standing on it?', { cam: 'cu:BRUNO', mood: 'afraid' }],
      ['EMIL', 'Would want somebody good on the other end of the rope.', { cam: 'cu:EMIL', mood: 'sad' }],
    ],
    choice: {
      ask: 'The border closes at six. How do you get through the drift?',
      options: [
        { t: 'Everybody digs. First class, third class and the police.', fx: (s) => ((s.f.dug = true), (s.late += 7), s.f.locked || s.bond.dahl++), note: 'Forty people climb down into the snow.', after: 'You made the whole train climb down and dig.', to: 'c5_dig' },
        { t: 'Ram it. Bruno stays on the valve.', fx: (s) => (s.f.bruno = true), note: 'He takes off his cap and gives it to you.', after: 'You let Bruno ram the drift, and he never left the engine.', to: 'c5_ram' },
        { t: 'Send Emil up on the rope.', fx: (s) => (s.f.rope = true), note: 'He ties the knot himself. You check it. You check it again.', after: 'You sent your brother up the drift on a rope.', to: 'c5_rope' },
        { t: 'Let Janek go up. He has offered.', if: (s) => s.f.ally, fx: (s) => ((s.f.janekGone = true), (s.f.ally = false), (s.late += 3)), note: 'He salutes you. Nobody has ever saluted you.', after: 'You let Corporal Janek clear the drift, and lost him at the bridge.', to: 'c5_janek' },
      ],
    },
  },
  c5_dig: {
    on: (s) => ({ ADA: { x: -0.9, f: 1, pose: 'reach', mood: 'tired' }, ODILE: { x: 0.1, f: 1, pose: 'reach', mood: 'stern' }, ...(s.f.locked ? { JANEK: { x: 1.1, f: -1, pose: 'reach', mood: 'worry' } } : { DAHL: { x: 1.1, f: -1, pose: 'reach', mood: 'tired' } }) }),
    lines: [
      ['ODILE', 'I have sawn women in half with less effort than this.', { cam: 'wide', mood: 'sly' }],
      (s) => (s.f.locked ? ['JANEK', 'The inspector is still shouting in the dining car, miss.', { cam: 'cu:JANEK', mood: 'worry' }] : ['DAHL', 'Conductor. Nobody has handed me a shovel in twenty years.', { cam: 'cu:DAHL', mood: 'warm' }]),
    ],
    action: {
      kind: 'pull', label: 'Dig!', ms: 7500, need: 0.6,
      okFx: (s) => ((s.f.dugFast = true), (s.late -= 4)), failFx: () => {},
      okNote: 'Black rail under white snow. You are through.', failNote: 'You get through. It takes far too long.',
      after: (s) => (s.f.dugFast ? 'The passengers dug the Vesper out, faster than anyone thought they could.' : 'The digging was slow, and it cost you minutes you did not have.'),
      ok: 'c5_after', fail: 'c5_after',
    },
  },
  c5_ram: {
    set: 'snow',
    amb: 'rolling',
    env: { roll: 0.5, fire: 1 },
    on: { BRUNO: { x: -0.35, f: 1, pose: 'reach', mood: 'stern' }, ADA: { x: 0.75, f: -1, pose: 'rest', mood: 'sad' } },
    lines: [
      ['ADA', 'You get off at Halm. You hear me? There is soup.', { cam: 'cu:ADA', mood: 'afraid' }],
      ['BRUNO', "It's terrible soup, Ada. Hold on to something.", { cam: 'cu:BRUNO', mood: 'warm', fx: 'whistle' }],
    ],
    action: {
      kind: 'still', label: 'Hold the lever steady.', ms: 8000, need: 0.7,
      okFx: (s) => (s.f.ramOk = true), failFx: (s) => (s.late += 6),
      okNote: 'The drift explodes over the roof like a white wave.', failNote: 'She sticks, backs up, and tries again. Six minutes gone.',
      after: (s) => (s.f.ramOk ? 'You held the lever steady, and the Vesper went through at full steam.' : 'The lever slipped, and the Vesper needed a second run at the drift.'),
      ok: 'c5_after', fail: 'c5_after',
    },
  },
  c5_rope: {
    on: { ADA: { x: -0.6, f: 1, pose: 'reach', mood: 'afraid' }, EMIL: { x: 0.9, f: -1, pose: 'reach', mood: 'afraid', y: 0.35, z: -0.4 } },
    lines: [
      (s) => (s.f.refused ? ['EMIL', 'You were right to say no to me tonight. Let me be useful once.', { cam: 'cu:EMIL', mood: 'sad' }] : ['EMIL', 'If I fall, do not tell people it was the snow. Say it was something heroic.', { cam: 'cu:EMIL', mood: 'warm' }]),
      ['ADA', 'It is moving. Emil, it is moving! Come down!', { cam: 'two:ADA,EMIL', mood: 'afraid', fx: 'boom' }],
    ],
    action: {
      kind: 'pull', label: 'Pull the rope!', ms: 6500,
      need: (s) => (s.bond.emil < 0 ? 0.85 : 0.5), // a brother with something to prove lets go too late
      okFx: (s) => (s.f.emilSafe = true), failFx: (s) => (s.f.emilDead = true),
      okNote: 'He comes out of the snow coughing, and laughing, and alive.', failNote: 'The rope comes back. The knot is still tied.',
      after: (s) => (s.f.emilDead ? 'The drift took Emil, and the rope came back empty.' : 'You pulled your brother out of the snow.'),
      ok: 'c5_safe', fail: 'c5_dead',
    },
  },
  c5_safe: { on: { ADA: { x: -0.4, f: 1, pose: 'rest', mood: 'tired' }, EMIL: { x: 0.45, f: -1, pose: 'rest', mood: 'warm' } }, lines: [['EMIL', 'Twice in one night. You are getting good at that.', { cam: 'two:ADA,EMIL', mood: 'warm' }], ['ADA', "Don't make it three.", { cam: 'cu:ADA', mood: 'warm' }]], next: 'c5_after' },
  c5_dead: {
    amb: 'hush',
    on: { ADA: { x: -0.2, f: 1, pose: 'rest', mood: 'shock' }, BRUNO: { x: 0.8, f: -1, pose: 'rest', mood: 'sad' } },
    lines: [
      ['ADA', 'He was right behind me.', { cam: 'cu:ADA', mood: 'shock' }],
      ['BRUNO', 'Ada. The line is clear. He cleared it.', { cam: 'cu:BRUNO', mood: 'sad' }],
      ['ADA', 'Then we leave on time.', { cam: 'cu:ADA', mood: 'sad', fx: 'lullaby' }],
    ],
    next: 'c5_after',
  },
  c5_janek: {
    on: { JANEK: { x: 0.7, f: -1, pose: 'speak', mood: 'warm', y: 0.3, z: -0.3 }, ADA: { x: -0.6, f: 1, pose: 'rest', mood: 'worry' } },
    lines: [
      ['JANEK', "It's done, miss! It's all sliding! You go on without me, I'll walk back!", { cam: 'two:ADA,JANEK', mood: 'warm' }],
      ['ADA', 'It is eleven kilometres, Corporal!', { cam: 'cu:ADA', mood: 'worry' }],
      ['JANEK', "I know, miss! I'm deserting!", { cam: 'cu:JANEK', mood: 'warm', fx: 'whistle' }],
    ],
    next: 'c5_after',
  },
  c5_after: { lines: [], next: (s) => (s.late >= 14 ? 'c6_stuck' : s.f.trunkNear ? 'c5_trunk' : 'c5_ready') },
  c5_trunk: {
    set: 'compartment',
    amb: 'train_in',
    env: { roll: 1, trunk: 1 },
    on: { ODILE: { x: -0.95, f: 1, pose: 'speak', mood: 'sly' }, PIA: { x: 0.05, f: -1, pose: 'rest', mood: 'worry' }, ADA: { x: 0.95, f: -1, pose: 'rest', mood: 'tired' } },
    lines: [
      ['ODILE', 'At Halm they open every coat and every bag. In thirty years, nobody has opened the back of this trunk.', { cam: 'med:ODILE', mood: 'sly' }],
      ['ADA', 'Why help us, madame?', { cam: 'cu:ADA', mood: 'worry' }],
      ['ODILE', 'The man who vanished every night was my husband. One night the Office was in the audience. After that he really did.', { cam: 'cu:ODILE', mood: 'sad' }],
    ],
    choice: {
      ask: 'One secret fits in the trunk. What do you hide?',
      options: [
        { t: 'Pia. Nobody can grab what they cannot see.', fx: (s) => ((s.f.inTrunk = 'pia'), (s.bond.pia -= s.f.hid === 'linen' ? 2 : 0)), note: 'She looks at the dark inside, and then at you.', after: 'You hid Pia in the trunk to cross the border.', to: 'c5_ready' },
        { t: 'The list of names.', no: (s) => (['burned', 'dahl'].includes(s.f.list) ? 'You do not have the list any more.' : ''), fx: (s) => ((s.f.inTrunk = 'list'), (s.f.list = 'trunk')), note: 'It goes behind the little brass stars.', after: 'You sent the list across the border in a magician’s trunk.', to: 'c5_ready' },
        { t: 'Nothing. No more hiding.', fx: (s) => ((s.f.inTrunk = 'none'), s.bond.pia++), note: 'Pia lets out a breath she has been counting.', after: 'You decided that nobody would hide any more.', to: 'c5_ready' },
      ],
    },
  },
  c5_ready: {
    set: 'compartment',
    amb: 'train_in',
    env: { roll: 1, dim: 1 },
    on: { PIA: { x: -0.4, f: 1, pose: 'rest', mood: 'worry' }, ADA: { x: 0.45, f: -1, pose: 'rest', mood: 'tired' } },
    lines: [
      ['PIA', 'Your coat has nine buttons, and one is mine.', { cam: 'cu:PIA', mood: 'calm' }],
      (s) => (s.f.emilDead ? ['PIA', 'Emil said he would be right behind me.', { cam: 'cu:PIA', mood: 'sad' }] : null),
      ['ADA', 'Hold on to it. We are nearly at the bridge.', { cam: 'cu:ADA', mood: 'warm' }],
    ],
    next: 'c6_open',
  },
};
