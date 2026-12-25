'use strict';
// Road B, the other half: "Hide him, and wait out the storm."

module.exports = {
  // ---------- the hangar ----------
  b2: {
    b2_hide: {
      amb: 'rain',
      shot: 'hangar_rain',
      lines: [
        ['ROSA', 'We wait. Get the box under the roof.', 'hangar_rain', 'rain_start', 'stern'],
        ['TEO', 'Lie down there. This goes on top. | You are a spare wing.', 'tarp', '', 'stern'],
        ['GRANT', 'What if I sneeze?', 'tarp', '', 'afraid'],
        ['TEO', "Then you're a wing with a cold.", 'tarp', '', 'sly'],
        ['SAM', 'And the case?', 'sam_rain', '', 'worry'],
        ['ROSA', 'On his chest. He can hug it. | Teo, stop looking at the tarpaulin.', 'rosa_rain', 'truck', 'stern'],
      ],
      next: 'b2_brito',
    },
    b2_brito: {
      card: { title: 'The Hangar', when: 'Day 1, 8:40 in the morning', where: 'Puerto Lume, in the rain', goal: 'Get rid of him', cost: 2 },
      here: 'ROSA TEO SAM',
      amb: 'rain',
      shot: 'brito_window',
      lines: [
        ['BRITO', "Good morning. I'm looking for an American. Light suit, silver case. He's a friend.", 'brito_window', 'steps', 'calm'],
        ['ROSA', "I fly medicine. That's all I've seen today.", 'rosa_lies', '', 'calm'],
        ['BRITO', 'Señor Vargas worries about him. He would pay a lot to stop worrying.', 'brito_window', '', 'sly'],
        ['BRITO', 'It is raining very hard. | Do you mind?', 'brito_window', '', 'calm'],
      ],
      choice: {
        ask: 'Brito wants to come in out of the rain.',
        options: [
          { t: 'Offer him coffee.', fx: (s) => (s.f.coffee = true), note: 'It has been on the stove since Tuesday.', after: 'You gave Brito coffee, two steps away from the man he was looking for.', to: 'b2_coffee' },
          { t: 'Let him stand there.', note: 'He does not stand there. He walks round the plane.', after: 'You let Brito walk around the hangar, touching things.', to: 'b2_walks' },
        ],
      },
    },
    b2_coffee: {
      amb: 'rain',
      shot: 'brito_window',
      lines: [
        ['BRITO', 'This is terrible.', 'brito_window', '', 'shock'],
        ['ROSA', 'Yes.', 'rosa_lies', '', 'calm'],
        ['BRITO', 'At the mine there is very good coffee. Every day, at eight. | Nobody ever finishes it.', 'brito_window', '', 'calm'],
        ['SAM', 'Why not?', 'sam_brito', '', 'worry'],
        ['BRITO', 'He asks them questions.', 'brito_window', '', 'sly'],
      ],
      next: 'b2_wing',
    },
    b2_walks: {
      amb: 'rain',
      shot: 'brito_window',
      lines: [
        ['BRITO', 'Three strips of tape. On the fuel line.', 'brito_window', 'steps', 'worry'],
        ['TEO', "It was two last week.", 'teo_brito', '', 'afraid'],
        ['BRITO', 'You are all very brave.', 'brito_window', '', 'calm'],
      ],
      next: 'b2_wing',
    },
    b2_wing: {
      amb: 'rain',
      shot: 'tarp_brito',
      lines: [
        ['BRITO', 'And what is under the cover?', 'tarp_brito', '', 'calm'],
        ['TEO', 'A wing. | It fell off.', 'teo_brito', '', 'afraid'],
        ['BRITO', '...It fell off?', 'brito_window', '', 'shock'],
        ['ROSA', "It's a very old plane.", 'rosa_lies', '', 'calm'],
        ['ROSA~', 'His foot is showing. | One brown shoe. Look at me. Keep looking at me.', 'tarp_brito', '', 'afraid'],
        ['BRITO', 'Captain Vega. I will ask you once more, because I am a polite man.', 'brito_window', '', 'stern'],
      ],
      choice: {
        ask: 'Brito asks if you have seen a man in a light suit.',
        options: [
          { t: 'Lie to him.', note: 'He looks at you for as long as it takes to count to ten.', after: "You lied to Brito's face, and he did not believe you.", to: 'b2a_lie' },
          { t: 'Give him the case.', note: 'The shoe under the tarpaulin goes very still.', after: 'You gave Brito the case, and hoped that it would be enough.', to: 'b2b_case' },
        ],
      },
    },
  },

  // ---------- lie ----------
  b2a: {
    b2a_lie: {
      amb: 'rain',
      shot: 'rosa_lies',
      lines: [
        ['ROSA', 'There was a man on the bus. | He had a hat.', 'rosa_lies', '', 'calm'],
        ['BRITO', 'A hat.', 'brito_window', '', 'sly'],
        ['BRITO', "That's a nice old plane. | Be careful in it.", 'truck_leaves', 'truck', 'calm'],
        ['TEO', "There's no bus today.", 'teo_brito_gone', '', 'worry'],
        ['ROSA', 'I know there\'s no bus today.', 'rosa_rain', '', 'tired'],
        ['TEO', "He knows there's no bus today!", 'teo_brito_gone', '', 'afraid'],
      ],
      next: 'b2a_dusk',
    },
    b2a_dusk: {
      card: { title: 'After Dark', when: 'Day 1, 6:30 in the evening', where: 'Puerto Lume', goal: 'Fly the vaccine to Itai', cost: 10 },
      here: 'ROSA TEO SAM GRANT',
      amb: 'airstrip_wind',
      shot: 'strip_evening',
      lines: [
        ['LUZ@', "That's the last of it going over. | It sat on us all day, Rosa. I'm sorry.", 'strip_evening', 'radio', 'tired'],
        ['SAM', 'Eleven children on Sunday. It will be more than eleven now.', 'sam_evening', '', 'sad'],
        ['TEO', "There's no lights at Itai. Nobody's ever landed there in the dark.", 'teo_evening', '', 'worry'],
        ['ROSA', 'Nobody ever asked me to.', 'rosa_evening', '', 'stern'],
        ['LUZ@', "That man in the glasses rang the tower. Twice. He asked what time you were leaving. | I said Thursday.", 'strip_evening', 'radio', 'sly'],
        ['GRANT', "He'll wait on the road. He once waited two days for a man, in a car, without the radio on.", 'grant_evening', '', 'afraid'],
      ],
      choice: {
        ask: 'Does Grant still come with you?',
        options: [
          { t: 'He comes with us.', fx: (s) => (s.f.grantFlies = true), note: 'He has the seat by the door, and he does not like it.', after: 'You took Grant along, into the dark.', to: 'b2a_comes' },
          { t: 'He hides in the tower, with Luz.', note: 'There is a cupboard, and a kettle.', after: 'You left Grant in the tower, in the cupboard where Luz keeps the kettle.', to: 'b2a_stays' },
        ],
      },
    },
    b2a_comes: {
      amb: 'airstrip_wind',
      shot: 'grant_evening',
      lines: [
        ['ROSA', 'You sit by the door, and you hold the box.', 'rosa_evening', '', 'stern'],
        ['GRANT', 'You trust me with the box?', 'grant_evening', '', 'shock'],
        ['ROSA', "I trust the straps.", 'rosa_evening', '', 'sly'],
      ],
      next: 'b2a_book',
    },
    b2a_stays: {
      amb: 'airstrip_wind',
      shot: 'grant_evening',
      lines: [
        ['LUZ@', "Is he tidy?", 'strip_evening', 'radio', 'worry'],
        ['GRANT', "I'm an accountant.", 'grant_evening', '', 'calm'],
        ['LUZ@', 'Send him up.', 'strip_evening', 'radio', 'warm'],
      ],
      next: 'b2a_book',
    },
    b2a_book: {
      amb: 'airstrip_wind',
      shot: 'strip_evening',
      lines: [
        ['GRANT', 'And this? | Whoever has this is the one he comes for.', 'grant_book', '', 'worry'],
        ['LUZ@', "I've got a telephone. I've got a cousin at El Correo, and nothing to do all night. | How many pages is it?", 'strip_evening', 'radio', 'calm'],
        ['GRANT', 'Two hundred and twelve.', 'grant_evening', '', 'sad'],
        ['SAM', 'And if Brito goes up those stairs, and finds her reading it?', 'sam_evening', '', 'worry'],
        ['LUZ@', "Then he'll have to wait until I've finished the page.", 'strip_evening', 'radio', 'stern'],
      ],
      choice: {
        ask: 'Where does the ledger go?',
        options: [
          { t: 'Leave it with Luz.', note: 'She is already looking for a pen.', after: 'You left the ledger with Luz, and she read it down a telephone all night.', fx: (s) => !s.f.grantFlies && (s.here = ['ROSA', 'TEO', 'SAM']), to: 'b2a1_night' },
          { t: 'Keep it with you.', note: 'Then he will come after you, and not after her.', after: 'You kept the ledger in the plane, so that Vargas would come after you and not after Luz.', fx: (s) => !s.f.grantFlies && (s.here = ['ROSA', 'TEO', 'SAM']), to: 'b2a2_night' },
        ],
      },
    },
  },

  // ---------- Luz reads ----------
  b2a1: {
    b2a1_night: {
      card: { title: 'Lights Out', when: 'Day 1, 8:00 in the evening', where: 'Four hundred meters above the Serpa', goal: 'Find Itai in the dark', cost: 2 },
      amb: 'cockpit',
      shot: 'plane_night',
      lines: [
        ['ROSA', "Come on. You've done this four thousand times. | Not like this. But four thousand times.", 'plane_night', 'engine_start', 'warm'],
        ['TEO', "I can't see the river.", 'teo_window+night', '', 'worry'],
        ['ROSA', "You don't look for it. You look for the place with no trees in it.", 'rosa_flying+night', '', 'calm'],
        ['LUZ', "Hello? It's Luz. Get a pen. | No. Get three pens.", 'luz_phone', '', 'stern'],
        ['LUZ', 'Judge Morán. Forty thousand. M, O, R. | No, I have not been drinking.', 'luz_phone', 'paper', 'sly'],
        ['TEO', "Rosa. The panel. The lights on the dials just went out.", 'teo_window+night', 'static', 'afraid'],
        ['ROSA', "Then somebody has to hold a torch on them. All the way. | And not shake.", 'rosa_flying+night', '', 'stern'],
      ],
      choice: {
        ask: 'Who holds the torch on the dials?',
        options: [
          { t: 'Sam. He has a surgeon\'s hands.', fx: (s) => (s.f.samTorch = true), note: 'It does not move at all. Neither does he.', after: 'Sam held the torch, and it did not move for two hours.', to: 'b2a1_sam' },
          { t: 'Teo. He knows which dial is lying.', fx: (s) => (s.f.teoTorch = true), note: 'It shakes. But it is always on the right dial.', after: 'Teo held the torch, and told you which of the dials were lying.', to: 'b2a1_teo' },
        ],
      },
    },
    b2a1_sam: {
      amb: 'cockpit',
      shot: 'sam_copilot+night',
      lines: [
        ['SAM', 'I once held a lamp for six hours, while somebody else did the difficult part. | It was the best thing I ever did.', 'sam_copilot+night', '', 'calm'],
        ['ROSA', 'Did they live?', 'rosa_flying+night', '', 'worry'],
        ['SAM', "She's a dentist now.", 'sam_copilot+night', '', 'warm'],
      ],
      next: 'b2a1_names',
    },
    b2a1_teo: {
      amb: 'cockpit',
      shot: 'teo_rosa_night',
      lines: [
        ['TEO', "That one's right. That one's right. That one says we're underground.", 'teo_rosa_night', '', 'calm'],
        ['ROSA', 'Ignore that one.', 'rosa_flying+night', '', 'sly'],
        ['TEO', 'I ignore it every day. I hit it, and it goes back to sixty.', 'teo_rosa_night', 'metal', 'sly'],
      ],
      next: 'b2a1_names',
    },
    b2a1_names: {
      amb: 'cockpit',
      shot: 'cabin_wide+night',
      lines: [
        ['LUZ@', "Page twelve, Rosa. I've just read him page twelve. | My cousin wants to know if I've locked the door.", 'cabin_wide+night', 'radio', 'calm'],
        ['ROSA', 'Have you locked the door?', 'rosa_flying+night', '', 'worry'],
        (s) => (s.f.grantFlies ? ['LUZ@', "I've put the filing cabinet in front of it. | Page thirteen.", 'cabin_wide+night', 'radio', 'stern'] : ['LUZ@', "Your accountant's put the filing cabinet in front of it. Then he put it in order. | Page thirteen.", 'cabin_wide+night', 'radio', 'sly']),
        ['SAM', 'He says you were the best they had. And then one day you stopped.', 'sam_copilot+night', '', 'warm'],
        ['ROSA', "It was a night like this. There was a flood on the coast. A girl on a roof. | I had her by the wrist, and the winch jammed.", 'rosa_flying+night', '', 'sad'],
        ['ROSA', 'She had a little yellow watch. It glowed. | That was the last thing I saw go.', 'rosa_memory', '', 'sad'],
        ['SAM', "You're flying at night again.", 'sam_copilot+night', '', 'calm'],
        ['ROSA', "Yes. | Don't point it out.", 'rosa_flying+night', '', 'stern'],
        ['TEO', "That's the bend. That's Itai. It should be right there. | Rosa, there's nothing there.", 'plane_night', '', 'worry'],
        ['SAM', "Nobody has the strength to light a lamp. | They're all lying down.", 'sam_copilot+night', '', 'sad'],
        ['ROSA', "There's a field in there somewhere. Three hundred meters, with trees at both ends.", 'rosa_flying+night', '', 'worry'],
        ['TEO', "There's a gravel bar round the bend. It shines a bit. We could sit there until it's light. | It's four hours on foot.", 'teo_window+night', '', 'worry'],
      ],
      choice: {
        ask: 'Itai is down there, without a single light.',
        options: [
          { t: 'Land in the dark.', note: 'She goes round again, very low, over the roofs.', after: 'You landed at Itai in the dark.', to: 'b2a1a_wake' },
          { t: 'Wait for dawn on the river.', note: 'Everybody lives. Everybody in the plane.', after: 'You put the Gull down on the river, and waited for light.', to: 'b2a1b_bar' },
        ],
      },
    },
  },
  b2a1a: {
    b2a1a_wake: {
      amb: 'village_night',
      shot: 'ana_dark',
      lines: [
        ['ANA', "That's an engine. | That's the Gull. That's my son, up there in the dark!", 'ana_dark', 'engine_cough', 'shock'],
        ['ANA', 'Up! Everybody up! Torches, lamps, anything that burns! Down to the grass!', 'ana_dark', '', 'stern'],
        ['ANA', "Two lines! Two straight lines! | You've all seen her do it. Two lines!", 'torch_lines', 'fire_start', 'stern'],
      ],
      next: 'b2a1a_low',
    },
    b2a1a_low: {
      amb: 'cockpit',
      shot: 'torches_below',
      lines: [
        ['TEO', "There's a light. There's two. | Rosa, there's... look at that. Look at them all.", 'torches_below', '', 'shock'],
        ['SAM', "Those people can't stand up. | And they're standing up.", 'sam_copilot+night', '', 'warm'],
        ['ROSA', "Two lines. She's made me two lines. | All right. Everybody, tight belts.", 'rosa_flying+night', '', 'stern'],
        ['TEO', 'You said there are trees at both ends!', 'teo_window+night', '', 'afraid'],
        ['ROSA', "I said it so you wouldn't be surprised.", 'rosa_flying+night', 'alarm', 'stern'],
      ],
      action: {
        kind: 'still',
        label: 'Hold it straight!',
        shot: 'torches_below',
        ms: 6000,
        stakes: ['You run out of grass', 'She is down'],
        need: 0.65,
        ok: 'b2a1ay_down',
        fail: 'b2a1an_trees',
        okNote: 'Grass. Beautiful, bumpy grass.',
        failNote: 'She is down. She is not stopping.',
        after: (s) => (s.f.coolerLost ? 'You landed between the torches, and ran out of grass.' : 'You landed the Gull between two lines of torches.'),
      },
    },
  },
  b2a1ay: {
    b2a1ay_down: {
      amb: 'village_night',
      shot: 'gull_field',
      lines: [
        ['TEO', "We're down. We're down, and nothing fell off!", 'gull_field', 'engine_cough', 'shock'],
        ['ROSA', "Check the box. | Then tell me nothing fell off.", 'field_rosa', '', 'tired'],
        ['SAM', "Four degrees. | It's still four degrees!", 'cooler_itai', 'latch', 'shock'],
        ['ANA', "You're late. | The doctor told us lunch.", 'field_ana', '', 'sly'],
        ['TEO', "Mama! We've got it. Look, we've got it!", 'field_teo', '', 'warm'],
        ['ANA', "I know. I saw you. The whole village saw you. | I burned my good broom.", 'field_ana', '', 'warm'],
        (s) =>
          s.f.motherFirst
            ? ['ROSA', 'The first one is hers. I promised him on the runway.', 'field_rosa', '', 'stern']
            : ['ROSA', "Children first, like we said. | There's enough for her too.", 'field_rosa', '', 'warm'],
        ['SAM', "Children first, then the old ones, then everybody else. One line, please. | You are good at lines.", 'field_sam', '', 'warm'],
        (s) =>
          s.f.grantFlies
            ? ['GRANT', "Did we land? | You can tell me now. I had my eyes shut.", 'field_grant', '', 'afraid']
            : null,
        ['LUZ@', "Gull? Rosa? | Page two hundred and twelve. That's the end. He says they're holding the front page.", 'item_radio', 'radio', 'tired'],
        ['ROSA', "We're down, Luz. Go to bed.", 'item_radio', '', 'warm'],
        ['LUZ@', "There's somebody on the stairs. | It's all right. It's too late for him now.", 'item_radio', 'static', 'calm'],
      ],
      next: 'end_25',
    },
    end_25: {
      amb: 'airstrip',
      shot: 'strip_three',
      here: 'ROSA TEO SAM',
      lines: [
        ['TEO', 'Page one! They put him on page one!', 'paper_front', 'paper', 'warm'],
        ['SAM', 'And page two, and page three. | Who is this policeman on page twelve?', 'strip_sam', '', 'sly'],
      ],
      end: {
        n: 25,
        title: 'Page One',
        text: (s) =>
          `They printed all of it. Vargas was arrested on his own landing, with his coffee still warm. By the next rains the Serpa ran clear at Itai, and Teo’s mother went down and washed her face in it. ${s.f.grantFlies ? 'Luz never told anybody what she said to the man on the stairs.' : 'The man on the stairs met an accountant with a kettle. He still has the mark.'}`,
        fates: (s) => ({
          ROSA: s.f.toldTeo ? 'Kept the Gull. Half the province paid the bank.' : 'Kept the Gull. Teo showed the letter to half the province, and they paid it.',
          TEO: 'Learning to fly, from the seat on the right.',
          SAM: s.f.samTorch ? 'Back at work. His hand was stiff for a week.' : 'Back at work.',
          GRANT: 'Told a court everything, and changed his name.',
          VARGAS: 'In prison.',
        }),
      },
    },
  },
  b2a1an: {
    b2a1an_trees: {
      amb: 'village_night',
      shot: 'gull_field_trees',
      fx: (s) => (s.f.coolerLost = true),
      lines: [
        ['ROSA', 'Stop. Stop, stop, stop. Stop!', 'gull_field_trees', 'crash_wood', 'afraid'],
        ['TEO', "I'm all right. Sam's all right. | Rosa? What are you looking at?", 'field_teo_trees', '', 'worry'],
        ['ROSA', 'The tree came in on the right. | Where the box was.', 'field_rosa_trees', '', 'sad'],
        ['SAM', "Don't touch it, it's all glass. | It's all just glass.", 'field_sam_trees', '', 'sad'],
        ['ANA', "You're alive. Teo. You're alive. | Why is nobody saying anything?", 'field_ana_trees', '', 'worry'],
        ['TEO', "Forty meters, Mama. | We needed forty more meters.", 'field_teo_trees', '', 'sad'],
        ['ANA', 'I should have made the lines longer.', 'field_ana_trees', '', 'sad'],
        ['ROSA', "No. | No, Ana. They were perfect lines.", 'field_rosa_trees', '', 'sad'],
        ['LUZ@', "Gull? Rosa? | Page two hundred and twelve. That's the end. He says they're holding the front page.", 'item_radio', 'radio', 'tired'],
        ['LUZ@', 'Rosa? | Say something.', 'item_radio', 'static', 'worry'],
      ],
      next: 'end_27',
    },
    end_27: {
      amb: 'airstrip',
      shot: 'strip_three',
      here: 'ROSA TEO SAM',
      lines: [
        ['TEO', 'People keep shaking my hand.', 'strip_teo_three', '', 'sad'],
        ['SAM', "Let them. | It's for them. It isn't for you.", 'strip_sam', '', 'sad'],
      ],
      end: {
        n: 27,
        title: 'A Paper Victory',
        text: () =>
          'You were forty meters short. Vargas went to prison, and twenty men like him, and the newspaper sold out before noon. The fever went down the river, the way Sam had said it would. In Itai they still keep two lines of stones in the grass, a long way past the trees. People cross the street to say congratulations.',
        fates: () => ({
          ROSA: 'Flying a secondhand plane. She does not read the paper.',
          TEO: 'Home, with his mother. She got better by herself.',
          SAM: 'Stayed in Itai until the fever had passed.',
          GRANT: 'Told a court everything, and changed his name.',
          VARGAS: 'In prison.',
        }),
      },
    },
  },
  b2a1b: {
    b2a1b_bar: {
      card: { title: 'The Gravel Bar', when: 'Day 1, 10:30 at night', where: 'One bend above Itai', goal: 'Wait for light', cost: 2 },
      amb: 'river_calm',
      shot: 'gull_bar+night',
      lines: [
        ['TEO', "That was the best landing you've ever done, and nobody saw it.", 'bar_teo+night', 'engine_cough', 'sad'],
        ['ROSA', 'You saw it.', 'bar_rosa+night', '', 'warm'],
        ['TEO', "I can walk it. I can take the box, and walk.", 'bar_teo+night', '', 'worry'],
        ['SAM', 'In the dark, with that water? You would drop it, or you would drown. | I would go myself if I thought it was possible.', 'bar_sam+night', '', 'sad'],
        ['TEO', "That's smoke. That's my mother's stove. I can smell my mother's stove!", 'bar_teo+night', '', 'angry'],
      ],
      choice: {
        ask: 'It is seven hours until light. What does Rosa say to Teo?',
        options: [
          { t: '"I would rather be late than dead."', fx: (s) => (s.f.saidLate = true), note: 'He walks to the other end of the gravel.', after: 'You told Teo that you would rather be late than dead.', to: 'b2a1b_late' },
          { t: 'Nothing. Sit with him.', fx: (s) => (s.f.satTeo = true), note: 'He moves over, a little.', after: 'You sat with Teo on the gravel until it was light.', to: 'b2a1b_sit' },
        ],
      },
    },
    b2a1b_late: {
      amb: 'river_calm',
      shot: 'gull_bar+night',
      lines: [
        ['ROSA', "I'd rather be late than dead, Teo. If I hit those trees, there's no box at all.", 'bar_rosa+night', '', 'stern'],
        ['TEO', 'Say that to the ones who are late.', 'bar_teo+night', '', 'angry'],
      ],
      next: 'b2a1b_dawn',
    },
    b2a1b_sit: {
      amb: 'river_calm',
      shot: 'gull_bar+night',
      lines: [
        ['TEO', "She sings when she cooks. You can't hear it. | I keep thinking I can hear it.", 'bar_teo+night', '', 'sad'],
        ['ROSA', 'What does she sing?', 'bar_rosa+night', '', 'warm'],
        ['TEO', "It's about a fish. It's got thirty verses. | He never gets caught.", 'bar_teo+night', '', 'warm'],
      ],
      next: 'b2a1b_dawn',
    },
    b2a1b_dawn: {
      card: { title: 'Itai', when: 'Day 2, 5:50 in the morning', where: 'A village on the river', goal: 'Save who you can', cost: 8 },
      amb: 'village_day',
      shot: 'itai_landed',
      lines: [
        ['TEO', "Mama! We've got it. Look, we've got it!", 'teo_ana', '', 'warm'],
        ['ANA', 'We heard you. Last night. | We heard you go round, and we heard you go away.', 'ana_close', '', 'tired'],
        ['ROSA', "There wasn't any light, Ana.", 'rosa_itai', '', 'worry'],
        ['ANA', 'Nobody told us that you wanted one.', 'ana_close', '', 'sad'],
        ['SAM', 'How many?', 'sam_itai', '', 'afraid'],
        ['ANA', 'Three. In the night. | The last one was at four o\'clock.', 'ana_close', '', 'sad'],
        ['SAM', 'Children first, then the old ones, then everybody else. One line, please.', 'clinic_line', '', 'sad'],
        (s) => s.f.motherFirst && ['ANA', "I'm not going first. I don't care who promised it.", 'ana_close', '', 'stern'],
        ['ANA', 'Nico. Lucia. Davi, stop crying. | ...No. Davi, you can cry.', 'clinic_line', '', 'sad'],
        ['LUZ@', "Rosa! It's in the paper. It's all in the paper, every name! | Rosa? Isn't that good?", 'item_radio', 'radio', 'warm'],
      ],
      next: 'end_26',
    },
    end_26: {
      amb: 'airstrip',
      shot: 'strip_three',
      here: 'ROSA TEO SAM',
      lines: [
        ['ROSA', "They got the judges. They got the governor. | They didn't print the children.", 'paper_front', 'paper', 'sad'],
        ['SAM', 'Give me a pen.', 'strip_sam', '', 'stern'],
      ],
      end: {
        n: 26,
        title: 'Not in the Paper',
        text: (s) =>
          `It ran to sixteen pages, and half the province went to prison. Three children died that night, while you waited for the light, and they were not in the paper. Every year somebody in Itai reads their names out loud. ${s.f.satTeo ? 'Teo and Rosa go together, and stand at the back.' : 'Teo goes. He does not tell Rosa which day it is. She knows.'}`,
        fates: () => ({
          ROSA: 'Kept the Gull. She painted two white lines at Itai herself.',
          TEO: 'Home, with his mother.',
          SAM: 'Wrote three names on the front page, and framed it.',
          GRANT: 'Told a court everything, and changed his name.',
          VARGAS: 'In prison.',
        }),
      },
    },
  },

  // ---------- take the ledger along ----------
  b2a2: {
    b2a2_night: {
      card: { title: 'He Is Already There', when: 'Day 1, 8:00 in the evening', where: 'Four hundred meters above the Serpa', goal: 'Land at Itai', cost: 2 },
      amb: 'cockpit',
      shot: 'plane_night',
      lines: [
        ['ROSA', "Come on. You've done this four thousand times. | Not like this. But four thousand times.", 'plane_night', 'engine_start', 'warm'],
        ['LUZ@', "Rosa, listen. That man never went back to the road. | The boy at the dock says he took a boat. A fast one.", 'cabin_wide+night', 'radio', 'worry'],
        ['ROSA', 'When?', 'rosa_flying+night', '', 'stern'],
        ['LUZ@', 'This morning. Straight after he left you.', 'cabin_wide+night', 'radio', 'afraid'],
        (s) => (s.f.grantFlies ? ['GRANT', "He's not following us. | He's never followed anybody. He goes where they're going, and he sits down.", 'grant_nervous_seat+night', '', 'afraid'] : ['SAM', "He is not following us, then. | He knows where we are going. We told him ourselves. Medicine.", 'sam_copilot+night', '', 'worry']),
        ['TEO', "There's lights! There's lights at Itai. They've lit the field for us!", 'torches_below', '', 'warm'],
        ['SAM', "Who told them we were coming?", 'sam_copilot+night', '', 'worry'],
        ['TEO', '...Nobody did.', 'teo_window+night', '', 'afraid'],
        ['VARGAS@', 'Good evening, Captain Vega. This is Aurelio Vargas. | I have put the lamps out for you. Land, and give me my book, and nobody in this village will be disturbed.', 'cabin_wide+night', 'radio', 'warm'],
      ],
      choice: {
        ask: 'Vargas is standing on the only field at Itai.',
        options: [
          { t: 'Go over him first, very low.', fx: (s) => (s.f.wavedOff = true), note: 'His hat comes off. He picks it up.', after: 'You flew over Vargas once, so low that his hat came off.', to: 'b2a2_low' },
          { t: 'Straight in.', note: 'There is enough fuel for one try.', after: 'You flew straight at Vargas, and did not warn him.', to: 'b2a2_in' },
        ],
      },
    },
    b2a2_low: {
      amb: 'cockpit',
      shot: 'vargas_field',
      lines: [
        ['VARGAS', 'She is only trying to frighten us. | Stay where you are. All of you, stay.', 'vargas_field', 'engine_start', 'calm'],
        ['VARGAS', 'People stop. I hold up my hand, and they stop. | It has always been enough.', 'vargas_hand', '', 'calm'],
      ],
      next: 'b2a2_hit',
    },
    b2a2_in: {
      amb: 'cockpit',
      shot: 'vargas_field',
      lines: [
        ['VARGAS', 'Here she comes. You see? I told you that she was sensible.', 'vargas_field', '', 'warm'],
        ['VARGAS', 'That is close enough, Captain. | I said that is close enough.', 'vargas_hand', '', 'stern'],
      ],
      next: 'b2a2_hit',
    },
    b2a2_hit: {
      amb: 'storm',
      shot: 'torches_below',
      lines: [
        ['TEO', "He's not moving. He's got his hand up. Rosa, he's not moving!", 'torches_below', '', 'afraid'],
        ['ROSA', "I've got eleven children down there, and three hundred meters of grass. | He's got two legs.", 'rosa_flying+night', '', 'stern'],
        ['SAM', 'Rosa...', 'sam_copilot+night', '', 'afraid'],
        ['VARGAS', 'Captain!', 'vargas_hand', 'plane_crash', 'shock'],
      ],
      next: 'b2a2_clinic',
    },
    b2a2_clinic: {
      amb: 'village_night',
      shot: 'gull_clinic',
      lines: [
        ['TEO', "Is everybody... | Is that the clinic? Are we in the clinic?", 'clinic_wreck_teo', 'creak_big', 'shock'],
        ['ROSA', "I couldn't hold her. She went left when she hit him. | She just went left.", 'clinic_wreck_rosa', '', 'sad'],
        ['ANA', "There's nine of them in there! In the beds! The door won't open, the wing's across the door!", 'clinic_wreck_ana', '', 'afraid'],
        ['ROSA', "Teo, you're the smallest. You can get in through the nose.", 'clinic_wreck_rosa', '', 'stern'],
      ],
      choice: {
        ask: 'Sam is stuck behind the seats. So is the box. Teo can only pull one of them out at a time.',
        options: [
          { t: 'Sam first. He can work.', fx: (s) => (s.f.samFirst = true), note: 'He comes out shouting instructions.', after: 'You had Teo pull Sam out before the box.', to: 'b2a2_sam' },
          { t: 'The box first. It is still cold.', fx: (s) => (s.f.boxFirst = true), note: 'He passes it out over his head.', after: 'You had Teo pull the box out before Sam.', to: 'b2a2_box' },
        ],
      },
    },
    b2a2_sam: {
      amb: 'village_night',
      shot: 'gull_clinic',
      lines: [
        ['SAM', "I'm out. I have two arms. Lift the wing! Everybody under the wing, and lift!", 'clinic_wreck_sam', 'metal', 'stern'],
        ['TEO', "The box is under the engine. It's all right, I can touch it. | I can't move it. But I can touch it.", 'clinic_wreck_teo', '', 'afraid'],
      ],
      next: 'b2a2_morning',
    },
    b2a2_box: {
      amb: 'village_night',
      shot: 'gull_clinic',
      lines: [
        ['TEO', "Here's the box! It's fine! It's four degrees!", 'clinic_wreck_teo', 'grab', 'afraid'],
        ['ROSA', 'And who knows what to do with it?', 'clinic_wreck_rosa', '', 'worry'],
        ['SAM', 'I do! | I am under a seat! Talk to me through the window!', 'clinic_wreck_wide', '', 'stern'],
      ],
      next: 'b2a2_morning',
    },
    b2a2_morning: {
      card: { title: 'The Clinic Door', when: 'Day 2, 5:30 in the morning', where: 'Itai', goal: 'Get the propeller out of the wall', cost: 9 },
      amb: 'village_day',
      shot: 'gull_clinic+dawn',
      lines: [
        ['SAM', "That's the door. That's the last of it. | Everybody has had one. Everybody who is here.", 'clinic_wreck_sam+dawn', '', 'tired'],
        ['ROSA', 'Who is not here?', 'clinic_wreck_rosa+dawn', '', 'afraid'],
        ['ANA', "Two of them. About three o'clock. | We could hear them through the wall, and then we couldn't.", 'clinic_wreck_ana+dawn', '', 'sad'],
        (s) => s.f.motherFirst && ['ANA', 'And you can keep my place in the line. | Give it to somebody who needs it.', 'clinic_wreck_ana+dawn', '', 'tired'],
        ['ROSA', 'I flew it into the wall, Ana.', 'clinic_wreck_rosa+dawn', '', 'sad'],
        ['ANA', 'And he put himself in the way. I was there. | I saw all of it. I will know it for both of you.', 'clinic_wreck_ana+dawn', '', 'sad'],
        ['TEO', "They found his hat. | They put it on the fence. Nobody wants to touch it.", 'clinic_wreck_teo+dawn', '', 'tired'],
      ],
      next: 'end_20',
    },
    end_20: {
      amb: 'village_day',
      shot: 'itai_day_three',
      here: 'ROSA TEO',
      lines: [
        ['TEO', "Mama, there's people on the road. Hundreds. They've still got the chains on.", 'teo_three', '', 'shock'],
        ['ANA', 'Then get the big pot.', 'ana_three', '', 'stern'],
      ],
      end: {
        n: 20,
        title: 'The Big Pot',
        text: (s) =>
          `With Vargas dead, nobody at the mine knew who to be afraid of, and they walked home. Itai had lost two of its own that night. It fed four hundred strangers. ${s.f.wavedOff ? 'You had given him one warning. Rosa counts that, some nights, and some nights she does not.' : 'You had not warned him. Nobody in Itai has ever asked.'}`,
        fates: () => ({
          ROSA: 'Built the new clinic. It took her a year. She put in two doors.',
          TEO: 'Home, with his mother, and a very big pot.',
          SAM: 'Back at work.',
          GRANT: 'Gave the book to a newspaper, and changed his name.',
          VARGAS: 'Held up his hand.',
        }),
      },
    },
  },

  // ---------- give him the case ----------
  b2b: {
    b2b_case: {
      amb: 'rain',
      shot: 'brito_window',
      lines: [
        ['ROSA', 'He left this. | A man left it. I never opened it.', 'rosa_lies', '', 'calm'],
        ['BRITO', "Ah. | And here is the book. He'll be so pleased.", 'case_open', 'latch', 'warm'],
        ['BRITO', 'And the man who was holding it?', 'brito_window', '', 'calm'],
      ],
      choice: {
        ask: 'Brito wants to know where the man is.',
        options: [
          { t: 'Say that he ran.', note: 'It is nearly true. He would like to.', after: 'You told Brito that Grant had run away.', to: 'b2b_ran' },
          { t: 'Say his name, and look at the tarpaulin.', fx: (s) => ((s.f.namedGrant = true)), note: 'You do not have to point.', after: 'You looked at the tarpaulin, and Brito saw you look.', to: 'b2b_name' },
        ],
      },
    },
    b2b_ran: {
      amb: 'rain',
      shot: 'rosa_lies',
      lines: [
        ['ROSA', 'He saw your truck, and he ran.', 'rosa_lies', '', 'calm'],
        ['BRITO', 'Yes. They do that.', 'brito_window', '', 'tired'],
      ],
      next: 'b2b_white',
    },
    b2b_name: {
      amb: 'rain',
      shot: 'tarp_brito',
      lines: [
        ['BRITO', 'Mr. Holloway. | Your shoe is showing.', 'tarp_brito', '', 'calm'],
        ['GRANT', '...I know. I felt the draft.', 'tarp_brito', '', 'afraid'],
        ['BRITO', 'Sit in the truck, please. It is open.', 'brito_window', 'car_door', 'calm'],
      ],
      next: 'b2b_white',
    },
    b2b_white: {
      amb: 'rain',
      shot: 'brito_window',
      lines: [
        ['BRITO', 'And that one. The white one.', 'cooler_brito', '', 'calm'],
        ['SAM', 'That one is medicine.', 'sam_brito', '', 'stern'],
        ['BRITO', 'A silver case that was not a case of rocks. A wing that is not a wing. | I would like to look in the white box.', 'brito_window', '', 'calm'],
        ['SAM', 'If you open it, it gets warm. There are eleven children in Itai who need it cold.', 'sam_front', '', 'stern'],
        ['TEO', 'Doctor. | Doctor, let him look.', 'teo_brito', '', 'afraid'],
        ['SAM', "No. I have moved out of the way before. | I'm not going to move.", 'sam_front', '', 'calm'],
        ['BRITO', 'Two seconds, Doctor.', 'brito_gun', '', 'stern'],
        ['SAM', "Then you'll have to...", 'sam_front', 'shot', 'stern'],
      ],
      next: 'b2b_sam',
    },
    b2b_sam: {
      amb: 'rain',
      shot: 'sam_down_strip',
      lines: [
        ['BRITO', '...It is medicine. | It really is only medicine.', 'brito_gun', '', 'shock'],
        ['TEO', "He's going. He's getting in the truck. | Rosa, he's just going!", 'truck_leaves', 'truck', 'afraid'],
        ['SAM', 'Is it still cold? | Rosa. Look at the number.', 'sam_down_strip', '', 'tired'],
        ['TEO~', "There's a hole in the lid. | It goes all the way through.", 'cooler_shot', '', 'afraid'],
        ['ROSA', "Four degrees, Sam.", 'sam_down_close', '', 'sad'],
        ['SAM', 'Two straps?', 'sam_down_close', '', 'tired'],
        ['ROSA', 'Two straps. | We\'re leaving in a minute. You\'ll be there for lunch.', 'sam_down_close', '', 'sad'],
        ['SAM', 'Good. | That\'s good.', 'sam_down_close', '', 'warm'],
        ['TEO', 'You told him it was cold.', 'teo_sam_down', '', 'sad'],
        ['ROSA', 'It was the only thing he asked me.', 'teo_sam_down', '', 'sad'],
        ['LUZ@', "Gull, it's clearing over the river. You can go now. | Gull? You can go.", 'item_radio', 'radio', 'warm'],
      ],
      fx: (s) => ((s.f.coolerLost = true), (s.f.samDead = true)),
      next: 'end_9',
    },
    end_9: {
      amb: 'airstrip',
      shot: 'strip_two',
      here: 'ROSA TEO',
      lines: [
        ['TEO', "That's four flights this week, and nobody's paying you.", 'strip_teo', '', 'worry'],
        ['ROSA', 'Is the box in?', 'strip_rosa', '', 'calm'],
        ['TEO', 'Two straps. | Four degrees.', 'cooler_strap_end', 'click', 'warm'],
      ],
      end: {
        n: 9,
        title: 'Two Straps',
        text: (s) =>
          `The Gull did not leave the ground that day. The fever went down the river, the way Sam had said it would. Rosa flies medicine up it every week now. ${s.f.namedGrant ? 'You had given Brito everything he asked for. He could always ask for one more thing.' : 'Grant walked out that night in his socks, and told the first honest policeman he could find. It took him a week.'}`,
        fates: (s) => ({
          ROSA: 'Still flying. Never sends a bill.',
          TEO: 'Checks the temperature every ten minutes.',
          SAM: 'Shot in the hangar, in front of the box.',
          GRANT: s.f.namedGrant ? 'Given to Vargas. Found a week later.' : 'Told a court everything, and changed his name.',
          VARGAS: s.f.namedGrant ? 'Still having his coffee at eight.' : 'In prison. Brito has the cell next door.',
        }),
      },
    },
  },
};
