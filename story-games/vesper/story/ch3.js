'use strict';
// Chapter 3: The Extra Carriage. What Ada carried, the only list of names, and whether Pia is told her mother is alive.
module.exports = {
  c3_open: {
    ch: 2,
    set: 'compartment',
    amb: 'train_in',
    env: { roll: 1, dim: 1 },
    on: { PIA: { x: -1.15, f: 1, pose: 'rest', mood: 'calm', sit: 1 }, ADA: { x: 0.0, f: 1, pose: 'rest', mood: 'sad' }, EMIL: { x: 0.9, f: -1, pose: 'rest', mood: 'angry' } },
    lines: [
      ['EMIL', 'Thirty-one babies, stolen from women in prison. And you drove them away from their mothers.', { cam: 'two:ADA,EMIL', mood: 'angry' }],
      ['ADA', 'They said orphans. I half believed it. The other half of me kept a list.', { cam: 'cu:ADA', mood: 'sad' }],
      ['EMIL', 'What list?', { cam: 'cu:EMIL', mood: 'shock' }],
      ['ADA', "Every baby came with a paper tag. I copied them all. Mother's name, baby's name, and the family that took it.", { cam: 'med:ADA', mood: 'sad' }],
      ['EMIL', 'Ada, that is proof. The only proof there is. Where is it?', { cam: 'cu:EMIL', mood: 'worry', pose: 'plead' }],
      ['ADA', 'Where nobody ever looks. The same carriage. It is still on the back of this train.', { cam: 'cu:ADA', mood: 'tired' }],
      (s) => (s.f.hid === 'linen' ? ['PIA', "I'm coming with you. I'm not staying in the dark again.", { cam: 'cu:PIA', mood: 'stern' }] : ['PIA', "I'm coming too. You need someone who notices things.", { cam: 'cu:PIA', mood: 'calm' }]),
    ],
    next: 'c3_van',
  },
  c3_van: {
    set: 'van',
    amb: 'train',
    env: { roll: 1 },
    on: { ADA: { x: -0.7, f: 1, pose: 'lamp', mood: 'worry' }, PIA: { x: 0.25, f: 1, pose: 'rest', mood: 'calm' }, EMIL: { x: 1.2, f: -1, pose: 'rest', mood: 'sad' } },
    lines: [
      ['EMIL', 'This is just the baggage car.', { cam: 'wide', mood: 'worry', fx: 'door' }],
      ['ADA', 'It is now. Look at the walls.', { cam: 'med:ADA', mood: 'sad' }],
      ['PIA', "There are hooks. Little ones, in pairs. What hung on them?", { cam: 'detail:hooks', mood: 'calm' }],
      ['ADA', 'Baskets.', { cam: 'cu:ADA', mood: 'sad', fx: 'lullaby' }],
      ['ADA', 'Hold the lamp, Emil. The list is behind the last board. Look around, both of you. I never dared to.', { cam: 'two:ADA,EMIL', mood: 'tired' }],
    ],
    look: {
      ask: 'Eight years of dust. What did they leave behind?',
      spots: [
        { id: 'count', t: 'The hooks on the wall', clue: 'Thirty-two pairs of hooks, not thirty-one. The last pair is bent, as if someone pulled a basket down in a hurry. That one was held, not hung.' },
        { id: 'glove', t: 'Under the bench', clue: "A man's grey glove, stiff with age. Inside the cuff, two letters in blue thread: V.D. Inspector Dahl's first name is Viktor. He was in this carriage." },
        { id: 'tag', t: 'A torn paper tag', clue: 'Half of a baby’s tag: "Mother: M. Lorne. Not to be told." Whoever wrote it pressed so hard that the pen went through.' },
        { id: 'crate', t: 'A crate marked OFFICE', clue: 'Tonight’s mail for the border post. The top sheet has orders for Corporal Janek: “If the child is found, the corporal signs the report alone.” They mean to blame him.' },
        { id: 'chalk', t: 'Chalk marks by the door', clue: 'A snow warning, chalked by the last crew: “Drift at Halm cutting. Do not stop. Do not ram with a cold boiler.”' },
      ],
      then: 'c3_list',
    },
  },
  c3_list: {
    lines: [
      ['ADA', "Here. Thirty-one names. Number nineteen: Pia, daughter of Marta Lorne.", { cam: 'detail:list', mood: 'sad', fx: 'paper' }],
      ['EMIL', 'Marta. That is her. Give me a printing press and one morning, and the whole world will read this.', { cam: 'cu:EMIL', mood: 'worry' }],
      ['ADA', 'And if they catch you with it? They will know which mothers are still asking. They will go and shut them up.', { cam: 'cu:ADA', mood: 'stern' }],
    ],
    choice: {
      ask: 'It is the only copy. What happens to the list?',
      options: [
        { t: 'Give it to Emil. He can print it.', fx: (s) => ((s.f.list = 'emil'), s.bond.emil++), note: 'He folds it into his shirt, next to his skin.', after: 'You trusted your brother with the only list of names.', to: 'c3_give' },
        { t: 'Sew it back into your coat. It stays with you.', fx: (s) => (s.f.list = 'ada'), note: 'Eight years in a wall. One more night in a coat.', after: 'You sewed the list into your own coat.', to: 'c3_keep' },
        { t: 'Burn it, so nobody can hunt those mothers.', fx: (s) => ((s.f.list = 'burned'), (s.bond.emil -= 1)), note: 'It takes four seconds. Thirty-one names.', after: 'You burned the only list of names to protect the mothers on it.', to: 'c3_burn' },
      ],
    },
  },
  c3_give: { lines: [['EMIL', "You're trusting me?", { cam: 'cu:EMIL', mood: 'shock' }], ['ADA', "Don't make me say it twice.", { cam: 'cu:ADA', mood: 'warm' }]], next: 'c3_asks' },
  c3_keep: { lines: [['EMIL', 'You still think I will lose it.', { cam: 'cu:EMIL', mood: 'sad' }], ['ADA', 'I think I started this. I will carry it.', { cam: 'cu:ADA', mood: 'stern' }]], next: 'c3_asks' },
  c3_burn: { lines: [['EMIL', 'No! Ada, that was all of them!', { cam: 'cu:EMIL', mood: 'angry', fx: 'steam' }], ['ADA', 'It was thirty-one doors for the Office to kick in.', { cam: 'cu:ADA', mood: 'sad' }]], next: 'c3_asks' },
  c3_asks: {
    lines: [
      ['PIA', "You said number nineteen has my name.", { cam: 'cu:PIA', mood: 'calm' }],
      ['ADA', 'Pia. I thought you were looking at the hooks.', { cam: 'cu:ADA', mood: 'shock' }],
      ['PIA', 'I can do both. Papa said my mother died. Did she?', { cam: 'cu:PIA', mood: 'worry' }],
    ],
    choice: {
      ask: 'Her mother is alive, and waiting for her. What do you say?',
      options: [
        { t: '“She is alive. She never stopped looking for you.”', fx: (s) => ((s.f.told = true), s.bond.pia++), note: 'She counts something on her fingers, and does not say what.', after: 'You told Pia that her mother is alive.', to: 'c3_told' },
        { t: '“That is for your father to answer. Ask him.”', fx: (s) => ((s.f.askPapa = true), s.bond.dahl++), note: 'She nods. It is a fair answer, and a hard one.', after: 'You left it to Dahl to tell Pia about her mother.', to: 'c3_papa' },
        { t: '“I don’t know, Pia.”', fx: (s) => ((s.f.shrugged = true), (s.bond.pia -= 1)), note: 'You blinked twice.', after: 'You told Pia you did not know whether her mother was alive.', to: 'c3_shrug' },
      ],
    },
  },
  c3_told: {
    lines: [
      ['PIA', 'Then Papa lied for eight years.', { cam: 'cu:PIA', mood: 'sad' }],
      ['ADA', 'Yes. So did I.', { cam: 'cu:ADA', mood: 'sad' }],
      ['PIA', 'You stopped, though.', { cam: 'two:ADA,PIA', mood: 'calm' }],
    ],
    next: 'c4_open',
  },
  c3_papa: {
    lines: [
      ['PIA', "He'll do his policeman voice.", { cam: 'cu:PIA', mood: 'worry' }],
      ['ADA', 'Then ask him in yours.', { cam: 'cu:ADA', mood: 'warm' }],
    ],
    next: 'c4_open',
  },
  c3_shrug: {
    lines: [
      ['PIA', 'You do know. You just think I am small.', { cam: 'cu:PIA', mood: 'sad' }],
      ['EMIL', 'She noticed, Ada. She always notices.', { cam: 'cu:EMIL', mood: 'sad' }],
    ],
    next: 'c4_open',
  },
};
