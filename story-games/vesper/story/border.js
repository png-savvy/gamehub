'use strict';
// The last ten minutes. What the players did all night decides which ways across the border are open to them.
const { ADA, EMIL, PIA, DAHL, JANEK, BRUNO, MARTA, ODILE, row, scene, more, is } = require('./say');

const chased = (s) => ['hunt', 'thrown', 'cut'].includes(s.f.dahl);
const walk = (s) => (s.f.taken || chased(s) ? 'z_stand' : is.pal(s) ? 'e_salute' : is.law(s) ? 'z_janek' : 'e_paid');
const LATE = 'The barrier is already down. You are too late to walk.';

// [words, when, tag, note, after, next]. The first ones are the ones they earned, so those are shown first.
const WAYS = [
  ['Turn the train around, and take the list to the capital.', (s) => s.f.list && s.f.crowd && !s.f.taken, 'honest! bold', 'Forty passengers cheer. One of them has a trumpet.', 'You turned the train around.', 'e_turn'],
  ['Full steam. Straight through the barrier.', (s) => (s.f.bruno || s.f.rammed) && !s.f.broken && !s.f.taken, 'bold!', 'Bruno has waited thirty years to hear you say it.', 'You told Bruno not to stop at the border.', 'z_smash'],
  ['Cross the bridge, and blow it up behind us.', (s) => s.f.dyna && !s.f.taken, 'bold! wary', 'Twelve sticks. One match. No running.', 'You carried dynamite onto the bridge.', 'z_blast'],
  ['Hide Pia in the vanishing trunk.', (s) => s.f.trunk && !s.f.taken && !s.f.strand, 'sly trust', 'Madame Odile puts on her best hat.', 'You put Pia into the vanishing trunk.', 'z_trunk'],
  ['Emil puts on the police uniform, and marches her across.', (s) => s.f.uniform && is.emil(s) && !s.f.taken, 'sly bold', 'The trousers are much too short.', 'You sent Emil across, dressed as a policeman.', 'z_march'],
  ['Let Corporal Janek walk her across.', (s) => is.ally(s) && !s.f.taken, 'trust!', 'He combs his hair first.', 'You trusted Corporal Janek with Pia.', 'e_janek'],
  ['Take Dahl with us. All of us cross together.', (s) => is.pal(s) && !s.f.taken, 'heart! trust', 'He looks at his badge for a long time.', 'You asked Dahl to cross the border with you.', 'e_three'],
  ['Let her father take her home.', (s) => s.f.taken || is.pal(s), 'steel careful', 'It is what the papers say. The papers are all in order.', 'You let Dahl take Pia home.', 'e_toast'],
  [(s) => (s.f.taken || chased(s) ? 'Walk onto the bridge, and face Dahl.' : 'Take her hand, and walk across.'), () => true, 'honest bold', 'It is forty steps from one side to the other.', 'You walked out onto the bridge.', walk],
  ['Go down to the river, and cross on the ice.', (s) => !s.f.taken, 'careful wary', 'Nobody guards the river. There is a reason for that.', 'You took Pia across the frozen river.', 'z_ice'],
];
const open = (s) => {
  const all = WAYS.map((w, i) => (w[1](s) ? i : -1)).filter((i) => i >= 0), last = all.filter((i) => i >= 8);
  return new Set([...all.filter((i) => i < 8).slice(0, 5 - last.length), ...last]);
};
const ways = WAYS.map(([t, , tag, note, after, to], i) => ({
  t, tag, note, after, to,
  if: (s) => open(s).has(i),
  no: i === 8 ? (s) => (s.late >= 14 && !s.f.taken && open(s).size > 2 ? LATE : '') : undefined,
  fx: () => {},
}));

module.exports = {
  z_open: scene('corridor', (s) => row(!s.f.taken && 'PIA:calm', 'ADA:worry', is.emil(s) && 'EMIL:worry'), [
    ADA('There it is. The Halm Bridge. Ten minutes to six.', 'wide worry whistle'),
    (s) => s.f.taken ? ADA('Dahl will take Pia off the train any minute now.', 'med afraid')
      : s.f.dahl === 'thrown' ? PIA('Somebody is running along the road. He has no hat.', 'worry')
      : s.f.dahl === 'cut' ? PIA('There is a man behind us, on a little railway cart. He is pumping very hard.', 'worry')
      : is.hunt(s) ? PIA('Papa is standing at the door. He wants to be the first one out.', 'worry')
      : is.pal(s) ? PIA('Papa has put on his good gloves. He does that when he is scared.', 'calm')
      : PIA('I can see somebody on the other side. She has a red coat.', 'warm'),
    (s) => is.emil(s) && EMIL('Whatever we do, Ada, we do it now.', 'worry'),
  ], { do: (s) => (s.time = 1790), choice: { ask: 'This is the border, and Pia’s mother is on the other side. What do you do?', options: ways } }),

  r_snow: scene('woods', (s) => row('PIA:calm', 'ADA:worry:lamp', is.emil(s) && 'EMIL:tired'), [
    PIA('I can hear water. Under the ice.', 'wide calm'),
    ADA('That is the border river. The bridge is on the left. The soldiers are on the bridge.', 'worry'),
    (s) => is.emil(s) && EMIL('And on the right there is only ice, and nobody at all.', 'worry'),
  ], {
    do: (s) => (s.time = 1785),
    choice: {
      ask: 'You are standing by the border river, in the snow. Which way do you go?',
      options: [
        { t: 'Across the ice.', tag: 'careful wary', fx: () => {}, note: 'It looks thick enough. It is dark, so everything does.', after: 'You took Pia across the frozen river.', to: 'z_ice' },
        { t: 'Over the bridge.', tag: 'honest bold', fx: () => {}, note: 'It is forty steps from one side to the other.', after: 'You walked out of the forest, and onto the bridge.', to: walk },
        { t: 'Make a fire, and wait for somebody to find you.', tag: 'trust', fx: () => {}, note: 'It is a very good fire. You can see it for miles.', after: 'You made a fire in the forest.', to: 'e_fire' },
      ],
    },
  }),

  // ---------- through ----------
  z_smash: scene('cab', row('ADA:stern', 'BRUNO:stern'), [BRUNO('Then shovel, Ada! Shovel like you hate it!', 'wide stern whistle')], {
    action: {
      kind: 'pull', label: 'Shovel the coal!', play: 'shovel', ms: 7500, need: 0.6, tail: 3200,
      stakes: ['Too slow', 'Fast enough'],
      okFx: (s) => (s.f.fast = 1), failFx: () => {},
      okNote: 'A hundred and ten. The needle has never been there before.', failNote: 'It is not fast enough. It is much too late to stop.',
      after: (s) => (s.f.fast ? 'You hit the barrier at a hundred and ten.' : 'You hit the barrier, but not fast enough.'),
      ok: 'e_smash', fail: 'e_half',
    },
  }),
  z_blast: scene('bridge', { ADA: { x: -0.5, f: 1, mood: 'afraid', pose: 'reach' }, PIA: { x: 0.95, f: 1, mood: 'worry' } }, [PIA('Is it supposed to make that noise?', 'wide worry'), ADA('Keep walking. Do not look back.', 'afraid')], {
    action: {
      kind: 'still', label: 'Hold the match still!', play: 'fuse', ms: 7000, need: 0.55, tail: 3000,
      stakes: ['Too early', 'Right on time'],
      okFx: (s) => (s.f.boom = 1), failFx: () => {},
      okNote: 'The fuse is burning. You have forty steps, and forty seconds.', failNote: 'The fuse is burning. It is burning much too fast.',
      after: (s) => (s.f.boom ? 'You lit the fuse, and walked away without looking back.' : 'You dropped the match, and the fuse caught early.'),
      ok: 'e_boom', fail: 'e_soon',
    },
  }),
  z_trunk: scene('bridge', { ODILE: { x: -1.75, f: 1, mood: 'calm', z: 0.2 }, ADA: { x: -2.4, f: 1, mood: 'afraid', z: -0.1 }, MARTA: { x: 2.3, f: -1, mood: 'worry' } }, [ODILE('Only my old trunk, officers. Eleven years of dust, and no rabbits.', 'med warm')], {
    action: {
      kind: 'still', label: 'Stay quiet in the trunk!', play: 'roll', ms: 7500, need: (s) => (s.f.fool ? 0.35 : 0.55), tail: 3400,
      stakes: ['The trunk sneezes', 'The trunk is silent'],
      okFx: (s) => (s.f.quiet = 1), failFx: () => {},
      okNote: 'The trunk goes over the line. Nobody stops it.', failNote: 'The trunk says: “Achoo.”',
      after: (s) => (s.f.quiet ? 'You rolled Pia over the border in a magic trunk.' : 'Pia sneezed inside the trunk, in front of nine soldiers.'),
      ok: 'e_vanish', fail: 'e_empty',
    },
  }),
  z_march: scene('bridge', { EMIL: { x: -1.6, f: 1, mood: 'stern' }, PIA: { x: -1.0, f: 1, mood: 'sad' }, ADA: { x: -2.4, f: 1, mood: 'afraid' }, MARTA: { x: 2.3, f: -1, mood: 'worry' } }, [EMIL('Prisoner coming through! Do not salute! I am in a hurry!', 'two:EMIL,PIA stern')], {
    action: {
      kind: 'still', label: 'Keep a straight face!', play: 'march', ms: 7500, need: (s) => (s.f.fool ? 0.35 : 0.6), tail: 3600,
      stakes: ['They look at his shoes', 'They salute'],
      okFx: (s) => (s.f.straight = 1), failFx: () => {},
      okNote: 'Nine soldiers salute. Emil almost salutes back.', failNote: 'One of the soldiers is looking at his shoes. They are dancing shoes.',
      after: (s) => (s.f.straight ? 'Emil marched Pia past nine soldiers, in stolen trousers.' : 'The soldiers noticed Emil’s dancing shoes.'),
      ok: 'e_emil', fail: 'e_shoes',
    },
  }),
  z_ice: scene('river', { ADA: { x: -1.2, f: 1, mood: 'afraid', pose: 'reach' }, PIA: { x: -0.4, f: 1, mood: 'worry' }, MARTA: { x: 2.4, f: -1, mood: 'worry', z: -0.4 } }, [
    PIA('It is singing.', 'med worry'),
    (s) => (s.f.river ? ADA('White ice, not black ice. Odile knew. Walk where I walk.', 'afraid') : ADA('That is the ice. Walk where I walk, and walk softly.', 'afraid')),
  ], {
    action: {
      kind: 'still', label: 'Walk softly!', play: 'ice', ms: 8500, need: (s) => (s.f.river ? 0.35 : 0.6), tail: 5200,
      stakes: ['The ice breaks', 'The ice holds'],
      okFx: (s) => (s.f.ice = 1), failFx: () => {},
      okNote: 'Sixty-one steps. Pia counted.', failNote: 'You push Pia forward with both hands. Then the ice opens.',
      after: (s) => (s.f.ice ? 'You crossed the river without a sound.' : 'The ice broke, and you pushed Pia to the other side.'),
      ok: 'e_ice', fail: 'e_coat',
    },
  }),

  // ---------- face to face ----------
  z_stand: scene('bridge', { ADA: { x: -1.5, f: 1, mood: 'stern' }, PIA: { x: -0.75, f: 1, mood: 'worry' }, DAHL: { x: 0.25, f: -1, mood: 'stern' }, MARTA: { x: 2.1, f: -1, mood: 'afraid' } }, [
    (s) => s.f.dahl === 'thrown' ? DAHL('I have walked nine kilometres without a hat, conductor. That is far enough.', 'wide angry')
      : s.f.dahl === 'cut' ? DAHL('I came on a railway cart, conductor. My arms hurt. That is far enough.', 'wide angry')
      : s.f.taken ? DAHL('Do not make this harder, conductor. She is my daughter.', 'wide stern')
      : DAHL('That is far enough, conductor. Give me my daughter.', 'wide stern'),
    MARTA('Pia! I am here! I am your mother!', 'afraid'),
    (s) => !s.f.button && PIA('She has a red coat. I remember a red coat.', 'shock'),
    DAHL('There are nine rifles behind me. Please.', 'sad'),
  ], {
    choice: {
      ask: 'Dahl is standing between Pia and her mother. What do you do?',
      options: [
        { t: 'Read out the 31 names, as loud as you can.', if: (s) => !!s.f.list, tag: 'honest! bold', fx: () => {}, note: 'The paper is shaking. Your voice is not.', after: 'You read thirty-one names out loud on the border.', to: 'e_names' },
        { t: 'Let Pia decide.', tag: 'heart trust', fx: () => {}, note: 'Everybody stops talking.', after: 'You let Pia decide for herself.', to: (s) => (s.bond.pia >= 1 ? 'e_decides' : 'e_home') },
        { t: 'Grab her, and run.', tag: 'bold!', fx: () => {}, note: 'Forty steps. Go.', after: 'You grabbed Pia, and ran for it.', to: 'z_run' },
        { t: '“Arrest me. Let her go.”', tag: 'heart steel', fx: () => {}, note: 'You hold out both hands.', after: 'You gave yourself up, so that Pia could cross.', to: 'e_ticket' },
      ],
    },
  }),
  z_run: {
    lines: [],
    action: {
      kind: 'pull', label: 'Run!', play: 'dash', ms: 7000, need: (s) => (s.f.hare ? 0.38 : 0.6), tail: 3600,
      stakes: ['One step short', 'Over the line'],
      okFx: (s) => (s.f.ran = 1), failFx: () => {},
      okNote: 'Thirty-eight. Thirty-nine. Forty.', failNote: 'Thirty-eight. Thirty-nine.',
      after: (s) => (s.f.ran ? 'You ran all forty steps.' : 'You ran thirty-nine of the forty steps.'),
      ok: 'e_forty', fail: 'e_short',
    },
  },
  z_janek: scene('bridge', { ADA: { x: -1.5, f: 1, mood: 'stern' }, PIA: { x: -0.75, f: 1, mood: 'worry' }, JANEK: { x: 0.3, f: -1, mood: 'afraid' }, MARTA: { x: 2.1, f: -1, mood: 'afraid' } }, [
    JANEK("Stop! Please stop! I'm the only one left, and I don't know what to do!", 'wide afraid'),
    MARTA('Pia! I am here! I am your mother!', 'afraid'),
  ], {
    choice: {
      ask: 'Corporal Janek is all alone, with a gun and shaking hands. What do you do?',
      options: [
        { t: 'Keep walking, and look him in the eye.', tag: 'bold trust', fx: () => {}, note: 'One step. Another step. He is crying.', after: 'You walked straight towards Janek’s gun.', to: 'e_janek' },
        { t: '“Arrest me. Let her go.”', tag: 'heart steel', fx: () => {}, note: 'You hold out both hands.', after: 'You gave yourself up, so that Pia could cross.', to: 'e_ticket' },
      ],
    },
  }),
};
