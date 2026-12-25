'use strict';
// Road B: "Make him open the case." This file: the ledger, and everything after "Fly. Now, over the mine."

module.exports = {
  b: {
    b_case: {
      amb: 'airstrip',
      shot: 'grant_case',
      lines: [
        ['ROSA', 'Open the case.', 'rosa_wary', '', 'stern'],
        ['GRANT', "It's personal.", 'grant_case', '', 'shock'],
        ['ROSA', 'So is my plane. Open it, or wait for the bus.', 'rosa_wary', '', 'stern'],
        ['GRANT', '...All right.', 'case_open', 'latch', 'sad'],
        ['SAM', 'I have worked for thirty years. I have never seen that much money in one place.', 'case_open', '', 'shock'],
        ['GRANT', "It's my savings. The book is only field notes. I just want to go home.", 'grant_case', '', 'afraid'],
      ],
      choice: {
        ask: 'There is a black book under the money. Who reads it?',
        options: [
          { t: 'Sam.', fx: (s) => (s.f.samRead = true), note: 'He puts on his glasses first.', after: "You let Sam read Grant's book, and he found the river in it.", to: 'b_sam' },
          { t: 'Rosa.', note: 'She opens it in the middle, the way she reads everything.', after: "You read Grant's book yourself, and found a policeman you knew.", to: 'b_rosa' },
        ],
      },
    },
    b_sam: {
      amb: 'airstrip',
      shot: 'ledger_strip',
      lines: [
        ['SAM', 'Judge Morán, forty thousand. | That is a very expensive field.', 'ledger_strip', 'paper', 'sly'],
        ['SAM', 'North camp. Mercury, sixty liters. | Every month. For six years.', 'ledger_strip', '', 'shock'],
        ['ROSA', 'What does that do?', 'rosa_wary', '', 'worry'],
        ['SAM', 'It gets the gold out. Then they pour it away. | Rosa. They pour it in the Serpa.', 'sam_book', '', 'angry'],
      ],
      next: 'b_truth',
    },
    b_rosa: {
      amb: 'airstrip',
      shot: 'ledger_strip',
      lines: [
        ['ROSA', "Captain Ruiz. Twelve thousand five hundred. | He's the man who inspects my plane.", 'ledger_strip', 'paper', 'shock'],
        ['ROSA', 'Twice a year he tells me what an honest face I have.', 'rosa_wary', '', 'angry'],
        ['SAM', 'Turn the page. | Mercury, sixty liters. Every month.', 'ledger_strip', '', 'worry'],
        ['SAM', "That's what is wrong with the river. I have been writing letters about it for four years. | To the police.", 'sam_book', '', 'angry'],
      ],
      next: 'b_truth',
    },
    b_truth: {
      amb: 'airstrip_wind',
      shot: 'grant_case',
      lines: [
        ['GRANT', "I'm not a geologist.", 'grant_case', '', 'sad'],
        ['TEO', 'No. Really?', 'teo_stare', '', 'sly'],
        ['GRANT', "I keep the books for Aurelio Vargas. I've done it for six years.", 'grant_case', '', 'sad'],
        ['GRANT', "Page twelve is all police. So please don't call the police.", 'grant_hands', '', 'afraid'],
        ['TEO', 'What does it say about the river?', 'teo_stare', '', 'worry'],
      ],
      choice: {
        ask: 'Teo asks what the book says about the river.',
        options: [
          { t: 'Tell him. All of it.', fx: (s) => (s.f.teoKnows = true), note: 'He goes very quiet, and very straight.', after: 'You told Teo what was in the water his mother drinks.', to: 'b_tell' },
          { t: 'Not now. Later.', note: 'He can see it in your face.', after: 'You told Teo that you would explain about the river later.', to: 'b_later' },
        ],
      },
    },
    b_tell: {
      amb: 'airstrip_wind',
      shot: 'teo_stare',
      lines: [
        ['ROSA', "It's poison, Teo. From his mine. It's been going down to Itai since you were seven.", 'rosa_wary', '', 'sad'],
        ['TEO', "She boils it. | She thinks if she boils it, it's clean.", 'teo_stare', '', 'sad'],
        ['GRANT', 'I wrote it down as cleaning supplies.', 'grant_case', '', 'sad'],
        ['TEO', "Don't talk to me.", 'teo_stare', '', 'angry'],
      ],
      next: 'b_truck',
    },
    b_later: {
      amb: 'airstrip_wind',
      shot: 'teo_stare',
      lines: [
        ['ROSA', "I'll tell you when we're in the air.", 'rosa_wary', '', 'worry'],
        ['TEO', "You do that with your mouth. When it's bad. | You did it about the bank.", 'teo_stare', '', 'worry'],
      ],
      next: 'b_truck',
    },
    b_truck: {
      amb: 'airstrip_wind',
      shot: 'storm_hills',
      lines: [
        ['LUZ@', "Rosa, it's moving faster than they said. I can see lightning over the Serpa.", 'storm_hills', 'thunder_far', 'worry'],
        ['TEO', "That black truck. That's the third time it's gone past.", 'black_truck_dry', 'truck', 'worry'],
        ['GRANT', "I'm not here. Please. You haven't seen me.", 'grant_road', '', 'afraid'],
        ['ROSA', 'Is that for you?', 'rosa_wary_wind', '', 'stern'],
        ['GRANT', "That's Brito. He walks people down to the water. | He comes back by himself.", 'grant_road', '', 'afraid'],
        ['SAM', 'We have a storm in the west and a truck in the east. I would like somebody to decide something.', 'sam_wind', '', 'worry'],
      ],
      choice: {
        ask: 'The truck is coming. What now?',
        options: [
          { t: 'Fly. Now, over the mine.', note: 'It is the only way round the storm.', after: 'You took off in front of the truck, and flew over the mine.', to: 'b1_go' },
          { t: 'Hide him, and wait out the storm.', note: 'There is a tarpaulin in the hangar, and it is mostly clean.', after: 'You hid Grant in the hangar, and waited.', to: 'b2_hide' },
        ],
      },
    },
  },

  // ---------- over the mine ----------
  b1: {
    b1_go: {
      amb: 'airstrip_wind',
      shot: 'rosa_cockpit_start',
      lines: [
        ['ROSA', 'Then we go now. Everybody in. Teo, is the propeller clear?', 'rosa_cockpit_start', '', 'stern'],
        ['TEO', 'Clear!', 'teo_prop', '', 'stern'],
        ['GRANT', 'You said over the mine. You did not say that. Did you say that?', 'grant_road', '', 'afraid'],
        ['ROSA', "The storm's on the river. The valley's open. | It's that, or him.", 'rosa_cockpit_start', '', 'stern'],
      ],
      next: 'b1_air',
    },
    b1_air: {
      card: { title: 'Over the Mine', when: 'Day 1, 8:20 in the morning', where: 'A valley with no name on the map', goal: 'Fly the vaccine to Itai', cost: 2 },
      amb: 'cockpit',
      shot: 'takeoff',
      lines: [
        ['ROSA', "Come on. You've done this four thousand times.", 'takeoff', 'engine_start', 'warm'],
        (s) =>
          s.f.teoKnows
            ? ['TEO', 'My uncle Beto ate fish from that bend every day of his life. | We thought it was the drinking.', 'teo_window', '', 'sad']
            : [
                ['TEO', "We're in the air. | So tell me.", 'teo_window', '', 'stern'],
                ['ROSA', "It's poison. It's from his mine. It goes all the way down to Itai.", 'rosa_flying', '', 'sad'],
                ['TEO', '...She boils it. | She thinks that helps.', 'teo_window', '', 'sad'],
              ],
        ['SAM', 'Teo tells me you flew rescue helicopters. In the Air Force.', 'sam_copilot', '', 'warm'],
        ['ROSA', 'Teo tells everybody everything.', 'rosa_flying', '', 'stern'],
        ['SAM', 'He says you were the best they had. And then one day you stopped.', 'sam_copilot', '', 'warm'],
        ['ROSA', 'There was a flood on the coast. A girl on a roof. I had her by the wrist, and the winch jammed.', 'rosa_memory', '', 'sad'],
        ['ROSA', 'Eleven minutes. She had a little yellow watch. | I kept looking at it.', 'rosa_memory', '', 'sad'],
        ['SAM', 'Did you ever learn her name?', 'sam_copilot', '', 'sad'],
        ['GRANT', "This is it. After this hill. | Please don't look at the people.", 'grant_nervous_seat', '', 'sad'],
        ['SAM', "Look at the river. | It's orange.", 'mine_aerial', '', 'shock'],
        ['TEO', 'It was a hill. When I was little, that was a hill.', 'teo_window', '', 'shock'],
        ['SAM', 'Hold her steady, Rosa. I want pictures of this.', 'sam_camera', 'camera', 'stern'],
        ['GRANT', "They're pointing at us. Can you go higher? Please go higher.", 'mine_men_point', '', 'afraid'],
        ['SAM', "It's too far. It looks like mud. | They will say it was mud.", 'sam_camera', '', 'worry'],
      ],
      choice: {
        ask: 'Sam wants one more pass, lower down.',
        options: [
          { t: 'Go round again. Lower.', fx: (s) => (s.f.closeup = true), note: 'You can see their faces now. They can see yours.', after: 'You flew over the mine twice, and Sam got their faces.', to: 'b1_again' },
          { t: 'No. Keep going.', note: 'One picture of some mud.', after: 'You flew over the mine once, and did not look back.', to: 'b1_past' },
        ],
      },
    },
    b1_again: {
      amb: 'cockpit',
      shot: 'mine_aerial',
      lines: [
        ['ROSA', 'Hold on to something.', 'rosa_flying', '', 'stern'],
        ['SAM', "I have them. I have their faces. | Rosa, they're tied to each other.", 'sam_camera', 'camera', 'shock'],
        ['TEO', "Those aren't cameras they're pointing!", 'teo_window', 'shots', 'afraid'],
      ],
      next: 'b1_hit',
    },
    b1_past: {
      amb: 'cockpit',
      shot: 'mine_aerial',
      lines: [
        ['ROSA', "I've got a box to deliver, Sam. One thing at a time.", 'rosa_flying', '', 'stern'],
        ['GRANT', "Thank you. Thank you. | What's that man doing?", 'grant_sweat', '', 'worry'],
        ['TEO', "He's got a rifle. He's got a rifle!", 'teo_window', 'shots', 'afraid'],
      ],
      next: 'b1_hit',
    },
    b1_hit: {
      amb: 'storm',
      shot: 'engine_smoke_day',
      lines: [
        ['TEO', "Rosa, the engine. That's smoke!", 'engine_smoke_day', 'engine_cough', 'afraid'],
        ['ROSA', 'I know. I know it is. Come on, come on.', 'rosa_yoke_day', '', 'afraid'],
        ['GRANT', "There's nowhere to land. There's nowhere!", 'grant_panic_day', '', 'afraid'],
        ['ROSA', "There's the river. It's flat, and it's wet.", 'rosa_yoke_day', 'alarm', 'stern'],
        ['GRANT', "That's his landing down there. | Rosa, that's HIS landing!", 'grant_panic_day', '', 'afraid'],
        ['ROSA', 'Teo, get on top of the box. Everybody, heads down!', 'gull_skims', '', 'stern'],
      ],
      action: {
        kind: 'still',
        label: 'Hold her level!',
        shot: 'gull_skims',
        ms: 6000,
        stakes: ['She hits hard', 'She skims'],
        need: 0.6,
        ok: 'b1_down',
        fail: 'b1_down',
        failFx: (s) => ((s.f.hardDitch = true), (s.hours -= 2)),
        okNote: 'She skips twice, like a stone, and stops.',
        failNote: 'She hits like a brick. The box loses two hours.',
        after: (s) => (s.f.hardDitch ? 'You put the Gull down hard on the river, and the box lost two hours.' : 'You put the Gull down on the river, like a stone that skips.'),
      },
    },
    b1_down: {
      amb: 'landing',
      shot: 'gull_floats',
      lines: [
        ['TEO', "She floats. | Rosa, she floats!", 'gull_floats', 'splash', 'shock'],
        ['ROSA', "She's sinking slowly, Teo. That's different.", 'gull_floats', '', 'tired'],
        (s) => s.f.hardDitch && ['GRANT', "I think I broke my arm. | I'm not complaining. I'm reporting it.", 'gull_floats_grant', '', 'shock'],
        ['SAM', 'Box, bag, camera. Everybody take one thing, and get out.', 'gull_floats', '', 'stern'],
      ],
      choice: {
        ask: 'The Gull is going under. What does Rosa grab?',
        options: [
          { t: 'The bolt cutters', fx: (s) => (s.f.cutters = true), note: 'For a door that always stuck.', after: 'You took the bolt cutters out of the sinking plane.', to: 'b1_cutters' },
          { t: 'The flare gun', fx: (s) => (s.f.flare = true), note: 'One shell.', after: 'You took the flare gun out of the sinking plane.', to: 'b1_flare' },
          { t: 'The radio', fx: (s) => (s.f.radio = true), note: 'It is wet, and there is a light on.', after: 'You took the radio out of the sinking plane.', to: 'b1_radio' },
        ],
      },
    },
    b1_cutters: { amb: 'landing', shot: 'gull_floats', lines: [['ROSA', 'The bolt cutters. | That door has annoyed me for nine years.', 'item_cutters', 'metal', 'stern']], next: 'b1_sinks' },
    b1_flare: { amb: 'landing', shot: 'gull_floats', lines: [['ROSA', "The flare gun. There's one shell, so we get one try.", 'item_flare', 'click', 'calm']], next: 'b1_sinks' },
    b1_radio: {
      amb: 'landing',
      shot: 'gull_floats',
      lines: [
        ['ROSA', "Lume, this is Gull. We're down, on the river, at Vargas's landing. | Four alive.", 'item_radio', 'radio_on', 'stern'],
        ['LUZ@', "Say that last part again. | Rosa. Say the last part again.", 'item_radio', 'radio', 'afraid'],
        ['ROSA', 'Four alive, Luz.', 'item_radio', '', 'warm'],
      ],
      next: 'b1_sinks',
    },
    b1_sinks: {
      amb: 'landing',
      shot: 'gull_sinks',
      lines: [
        ['ROSA~', 'Nine years. | Go on, then. Down you go.', 'gull_sinks', 'splash', 'sad'],
        ['TEO', 'I painted that tail in April.', 'gull_sinks', '', 'sad'],
        ['ROSA', "Keep down. That's it.", 'mine_landing', '', 'stern'],
        ['TEO', "Look at their feet. | They're chained together.", 'workers_chains', 'chains', 'shock'],
        ['ROSA', "That one's younger than you.", 'workers_chains', '', 'angry'],
        ['GRANT', "I know all their names. | I wrote down what they owe.", 'grant_landing', '', 'sad'],
        ['SAM', 'The guards are running upriver, to where we came down. They will be back in five minutes.', 'mine_landing', '', 'stern'],
        ['ROSA', "There's two boats at the end. | We could just go.", 'mine_landing', '', 'worry'],
      ],
      choice: {
        ask: 'Two boats, five minutes, and forty men in chains.',
        options: [
          { t: 'Free the workers.', note: 'Teo is already on his feet.', after: 'You opened the chains at the landing.', to: 'b1a_key' },
          { t: 'Take a boat, and slip away.', note: 'Forty men watch you do it.', after: 'You took a boat from the landing, and left forty men in chains.', to: 'b1b_slip' },
        ],
      },
    },
  },

  // ---------- forty men ----------
  b1a: {
    b1a_key: {
      card: { title: 'Forty Men', when: 'Day 1, 9:15 in the morning', where: "Vargas's landing", goal: 'Open the chain', cost: 1 },
      amb: 'landing',
      shot: 'mine_landing',
      lines: [
        ['GRANT', "There's one key. It's on Osvaldo's belt. He's the fat one, by the crates.", 'grant_landing', 'chains', 'worry'],
        (s) => s.f.cutters && ['ROSA', "These will do the small links. It'll take all morning. | We need the key.", 'item_cutters', '', 'stern'],
      ],
      choice: {
        ask: 'Who goes for the key?',
        options: [
          { t: 'Teo. He is quick.', fx: (s) => (s.f.teoKey = true), note: 'No shoes, dirty shirt. He looks like one of them.', after: 'You sent Teo for the key, and nobody looked at him twice.', to: 'b1a_teo' },
          { t: 'Grant. They know him.', fx: (s) => (s.f.grantKey = true), note: 'He buttons his jacket first.', after: 'You sent Grant for the key, and he simply asked for it.', to: 'b1a_grant' },
        ],
      },
    },
    b1a_teo: {
      amb: 'landing',
      shot: 'teo_quay',
      lines: [
        ['TEO', 'I just walked up to him. He told me to pick up a crate. | So I picked up a crate.', 'teo_quay', 'keys', 'calm'],
        ['TEO', "He thought I was one of them. | He didn't even look at my face.", 'teo_quay', '', 'angry'],
      ],
      next: 'b1a_run',
    },
    b1a_grant: {
      amb: 'landing',
      shot: 'grant_quay',
      lines: [
        ['GRANT', "Osvaldo, good morning. Señor Vargas wants the key. | Yes, the key. Do you want to call him, and ask him why?", 'grant_quay', 'steps', 'stern'],
        ['GRANT', '...Thank you, Osvaldo.', 'grant_quay', 'keys', 'calm'],
        ['TEO', "He gave it to you. | He said sorry for making you wait!", 'teo_landing', '', 'shock'],
        ['GRANT', "Six years. They're all more scared of the book than I was.", 'grant_quay', '', 'afraid'],
      ],
      next: 'b1a_run',
    },
    b1a_run: {
      amb: 'landing',
      shot: 'free_workers',
      lines: [
        ['TEO', 'Go! Everybody, into the trees! Go!', 'free_workers', 'chains_drop', 'stern'],
        ['BRITO', 'Stop them! Shoot somebody!', 'brito_landing', 'shots', 'angry'],
        (s) =>
          s.f.flare && [
            ['ROSA', 'Teo, get your head down! | That shed is full of fuel.', 'flare_landing', 'flare', 'stern'],
            ['TEO', "It's going up. It's all going up!", 'landing_burns', 'explosion', 'shock'],
          ],
        ['SAM', 'How many are still on the chain?', 'sam_quay', '', 'worry'],
        ['TEO', 'Half. More than half. The lock on the second one is stuck.', 'teo_landing', '', 'afraid'],
        ['ROSA', 'And how many go in that boat?', 'rosa_landing', '', 'worry'],
        ['GRANT', 'It says five. | It says five on the side.', 'grant_quay', '', 'afraid'],
      ],
      choice: {
        ask: 'The guards are coming back. Half the men are still chained.',
        options: [
          { t: 'Go now, with everybody who fits.', note: 'Eleven people, in a boat for five.', after: 'You left the landing with everybody who would fit in the boat.', to: 'b1a1_boat' },
          { t: 'Stay until the last one is free.', note: 'Rosa sits down in front of the second lock.', after: 'You stayed at the landing until the last chain was off.', to: 'b1a2_stay' },
        ],
      },
    },
  },
  b1a1: {
    b1a1_boat: {
      card: { title: 'A Full Boat', when: 'Day 1, 10:00 in the morning', where: 'The Serpa, going down', goal: 'Get the box to Itai', cost: 1 },
      amb: 'river_flood',
      shot: 'full_boat',
      fx: (s) => (s.f.boat = s.f.crowded = true),
      lines: [
        ['TEO', "Eleven. There's eleven of us in this.", 'full_teo', 'motor', 'worry'],
        ['GRANT', "There's water coming over the side. When somebody breathes in, there's water coming over the side.", 'full_grant', '', 'afraid'],
        ['ROSA', "We're too heavy. Something goes over. Now.", 'full_rosa', '', 'stern'],
      ],
      choice: {
        ask: 'The boat is too heavy. What goes over the side?',
        options: [
          { t: "Grant's money.", fx: (s) => (s.f.moneyGone = true), note: 'It floats for quite a long time.', after: "You threw all of Grant's money in the river.", to: 'b1a1_money' },
          { t: 'The spare fuel.', fx: (s) => (s.f.fuelGone = true), note: 'There are paddles. There are twenty-two hands.', after: 'You threw the spare fuel in the river, and eleven people had to row.', to: 'b1a1_fuel' },
        ],
      },
    },
    b1a1_money: {
      amb: 'river_flood',
      shot: 'full_boat',
      lines: [
        ['GRANT', "That's two hundred thousand dollars.", 'full_grant', 'splash', 'shock'],
        ['ROSA', 'How heavy is it?', 'full_rosa', '', 'calm'],
        ['GRANT', '...Quite heavy.', 'full_grant', '', 'sad'],
        ['TEO', "The fish aren't even looking at it.", 'full_teo', '', 'sly'],
      ],
      next: 'b1a1_quiet',
    },
    b1a1_fuel: {
      amb: 'river_flood',
      shot: 'full_boat',
      lines: [
        ['TEO', "Then the motor stops in an hour.", 'full_teo', 'splash', 'worry'],
        ['ROSA', "Then we row. There's eleven of us.", 'full_rosa', '', 'stern'],
        ['GRANT', "You could have thrown out the money. | I'm only saying that you could have.", 'full_grant', '', 'worry'],
      ],
      next: 'b1a1_quiet',
    },
    b1a1_quiet: {
      amb: 'river_calm',
      shot: 'full_boat',
      lines: [
        ['SAM', "This one hasn't said a word. He has my sleeve, and he won't give it back.", 'full_sam', '', 'warm'],
        ['TEO', 'Do you think they got away? The others?', 'full_teo', '', 'worry'],
        ['ROSA', 'Half of them were a lot faster than we were.', 'full_rosa', '', 'calm'],
        ['TEO', 'And the other half?', 'full_teo', '', 'sad'],
        ['GRANT', "I've got their names. All forty. What they earned, and what he took. | It's the only thing I ever wrote that might be any use.", 'full_grant', '', 'sad'],
        ['TEO', 'Can you hear that?', 'full_boat', 'rapids_far', 'worry'],
        ['TEO', "Rapids! It's all white!", 'rapids_ahead', 'wave', 'afraid'],
        ['ROSA', 'Everybody who has a paddle, paddle! Everybody else, hold somebody!', 'full_rapids', '', 'stern'],
      ],
      action: {
        kind: 'dodge',
        label: 'Steer!',
        ms: 7600,
        stakes: ['The boat goes over', 'You get through'],
        need: 0.5,
        ok: 'b1a1y_out',
        fail: 'b1a1n_over',
        okNote: 'Twenty-two hands, and not one of them lets go.',
        failNote: 'The boat turns over, slowly, with everybody in it.',
        after: (s) => (s.f.overboard ? 'The boat went over in the rapids. Everybody was pulled out, and the box was not.' : 'You steered eleven people through the rapids.'),
      },
    },
  },
  b1a1y: {
    b1a1y_out: {
      amb: 'river_flood',
      shot: 'full_boat',
      lines: [
        ['TEO', 'Ha! Did you see that? | Did anybody see that?', 'full_teo', '', 'warm'],
        ['SAM', 'Ten people saw it, Teo. | The quiet one is laughing.', 'full_sam', '', 'warm'],
      ],
      next: 'b1a1y_itai',
    },
    b1a1y_itai: {
      card: { title: 'Itai', when: 'Day 1, 4:00 in the afternoon', where: 'A village on the river', goal: 'Finish it', cost: 6 },
      amb: 'village_evening',
      shot: 'itai_arrival',
      lines: [
        ['TEO', "There. The blue one. | That's my house.", 'itai_arrival', '', 'warm'],
        ['ROSA', "I said you'd be here for lunch, Sam.", 'rosa_arrival', '', 'sly'],
        ['SAM', "Four degrees. | It's still four degrees!", 'cooler_itai', 'latch', 'shock'],
        ['TEO', "Mama! We've got it. Look, we've got it!", 'teo_ana', '', 'warm'],
        (s) =>
          s.f.motherFirst
            ? [
                ['ROSA', 'The first one is hers. I promised him on the runway.', 'rosa_itai', '', 'stern'],
                ['TEO', 'You remembered.', 'teo_ana', '', 'warm'],
              ]
            : ['ROSA', "Children first, like we said. | There's enough for her too.", 'rosa_itai', '', 'warm'],
        ['SAM', 'Children first, then the old ones, then everybody else. One line, please.', 'clinic_line', '', 'stern'],
        ['ANA', "Teo. Who are these people? | Why is there iron on their feet?", 'ana_close', '', 'shock'],
        ['TEO', "They're from the mine, Mama. There's more of them. | There's a lot more of them.", 'teo_ana', '', 'sad'],
        ['ANA', 'Somebody get a hammer.', 'ana_close', '', 'angry'],
      ],
      next: 'b1a1y_fire',
    },
    b1a1y_fire: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        ['ROSA', 'This morning, all I had to worry about was a letter.', 'village_fire', '', 'tired'],
        ['GRANT', "They've asked me to read out what they're owed. | It's four hundred thousand dollars. I checked it twice.", 'grant_village', 'paper', 'sad'],
        ['ANA', 'And who is going to pay it?', 'ana_village', '', 'stern'],
        ['SAM', 'There are a few honest judges left. They are the ones who are not in the book.', 'sam_village', '', 'sly'],
        ['TEO', 'The quiet one told me his name. | He said it twice. As if he was trying it on.', 'teo_village', '', 'warm'],
      ],
      next: 'end_22',
    },
    end_22: {
      amb: 'airstrip',
      shot: 'strip_two',
      here: 'ROSA TEO',
      lines: [
        ['TEO', 'The judge asked if anybody from the landing would like to speak.', 'paper_front', 'paper', 'calm'],
        ['ROSA', 'And?', 'strip_rosa', '', 'worry'],
        ['TEO', 'They all stood up.', 'strip_teo', '', 'warm'],
      ],
      end: {
        n: 22,
        title: 'Forty Witnesses',
        text: (s) =>
          `The ones who came down the river went back up it with a judge, and fetched the rest. Vargas could buy a judge. He could not buy forty people who remembered his voice. The new school in Itai has their names over the door. All forty of them.${s.f.closeup ? " Sam's photograph hangs inside." : ''}`,
        fates: (s) => ({
          ROSA: s.f.moneyGone ? 'Flying a borrowed plane. Still broke.' : 'Flying a secondhand plane. A former accountant paid for it.',
          TEO: 'Learning to fly, from the seat on the right.',
          SAM: 'Back at work. He got his sleeve back in June.',
          GRANT: 'Read out forty names in court, and what each was owed.',
          VARGAS: 'In prison.',
        }),
      },
    },
  },
  b1a1n: {
    b1a1n_over: {
      amb: 'rapids',
      shot: 'box_overboard',
      fx: (s) => ((s.f.overboard = true), (s.f.crowded = false)),
      lines: [
        ['TEO', "The box! It's in the water!", 'box_overboard', 'splash', 'afraid'],
        ['SAM', "Rosa! The quiet one can't swim! He's going under!", 'box_overboard', '', 'afraid'],
        ['ROSA', 'The boy! Leave the box! Get the boy!', 'box_overboard', 'dive_in', 'stern'],
      ],
      next: 'b1a1n_drift',
    },
    b1a1n_drift: {
      amb: 'river_flood',
      shot: 'box_drifts',
      fx: (s) => (s.f.coolerLost = true),
      lines: [
        ['TEO', "No. Go back. Go back! That's my mother's!", 'box_drifts', '', 'afraid'],
        ['ROSA', 'Eight. Nine. Ten. | Where are you, where are you. Eleven.', 'rosa_boat', '', 'afraid'],
        ['ROSA', "Eleven. | That's everybody. That's everybody, Teo.", 'rosa_boat', '', 'tired'],
        ['TEO', 'I know. | I know it is.', 'teo_boat', '', 'sad'],
        ['SAM', "He's breathing. He's got my sleeve again.", 'sam_boat', '', 'sad'],
      ],
      next: 'b1a1n_itai',
    },
    b1a1n_itai: {
      card: { title: 'Itai', when: 'Day 1, 4:00 in the afternoon', where: 'A village on the river', goal: 'Tell them', cost: 6 },
      amb: 'village_evening',
      shot: 'itai_landed',
      lines: [
        ['ANA', "Where's the box, Teo?", 'ana_close', '', 'worry'],
        ['TEO', "It's in the river, Mama. | We had it, and we lost it.", 'teo_ana', '', 'sad'],
        ['ANA', 'And who are they?', 'ana_close', '', 'worry'],
        ['ROSA', "I had one second. There was the box, and there was him. | I'd like to say I thought about it.", 'rosa_itai', '', 'sad'],
        ['ANA', 'How old is he?', 'ana_close', '', 'sad'],
        ['SAM', 'Twelve. Perhaps.', 'sam_itai', '', 'sad'],
        ['ANA', "Then give him something to eat. | I'm not angry with him. Give me one night to be angry with you.", 'ana_close', '', 'sad'],
      ],
      next: 'end_24',
    },
    end_24: {
      amb: 'village_day',
      shot: 'itai_day_three',
      here: 'ROSA TEO',
      lines: [
        ['ANA', 'Who are all those people? They never even met us.', 'ana_three', '', 'shock'],
        ['ROSA', "They're from the landing. They've come for the funerals.", 'rosa_three', '', 'sad'],
      ],
      end: {
        n: 24,
        title: 'The River Remembers',
        text: () =>
          'You had one second, and you used it on a boy whose name you did not know. All forty of them came, in the end, the ones from the boat and the ones from the trees. They carried what needed carrying. Then they walked to the capital, and stood in front of a judge, and began with the names from Itai.',
        fates: (s) => ({
          ROSA: s.f.moneyGone ? 'Still broke. She sleeps better than she did.' : 'Gave the money to Itai, for the funerals.',
          TEO: 'Home, with his mother. She got better by herself.',
          SAM: 'Stayed in Itai until the fever had passed.',
          GRANT: 'Told a court everything, and changed his name.',
          VARGAS: 'In prison.',
        }),
      },
    },
  },
  b1a2: {
    b1a2_stay: {
      card: { title: 'The Last Chain', when: 'Day 1, 5:30 in the evening', where: "Vargas's landing", goal: 'Get everybody off the chain', cost: 8 },
      amb: 'landing',
      shot: 'unchain_last',
      lines: [
        ['ROSA', 'Thirty-one. | Next foot, please.', 'unchain_last', 'chains_drop', 'tired'],
        (s) => s.f.cutters && ['TEO', 'These are the best bolt cutters in the world. I take back everything I said about the door.', 'unchain_teo', 'metal', 'warm'],
        ['TEO', "They've stopped shooting. | Why have they stopped shooting?", 'unchain_teo', '', 'worry'],
        ['GRANT', "I shouted to them. I told them they haven't been paid since May. | They thought it was a mistake.", 'unchain_grant', '', 'calm'],
        ['SAM', 'And was it?', 'unchain_sam', '', 'sly'],
        ['GRANT', "No. I do the payroll. | They're going home, I think. They took the boats.", 'unchain_grant', '', 'sad'],
        ['ROSA', 'Both of them?', 'unchain_last', '', 'worry'],
        ['TEO', "Rosa. This is the last one. | He's... I think he's thirteen.", 'unchain_boy', 'chains', 'sad'],
        ['SAM', 'He cannot walk on that foot. Somebody has to carry him.', 'unchain_sam', '', 'stern'],
      ],
      choice: {
        ask: 'There are no boats. Who carries the boy to Itai?',
        options: [
          { t: 'Rosa.', fx: (s) => (s.f.rosaBoy = true), note: 'He puts his arms around her neck, and says nothing.', after: 'Rosa carried the last boy from the landing on her back.', to: 'b1a2_rosa' },
          { t: 'Grant.', fx: (s) => (s.f.grantBoy = true), note: 'He takes off his jacket first, and puts it around him.', after: 'You asked Grant to carry the last boy, and he carried him all the way.', to: 'b1a2_grant' },
        ],
      },
    },
    b1a2_rosa: {
      amb: 'landing',
      shot: 'unchain_boy',
      lines: [
        ['ROSA', "Up you come. | He's got hold of my wrist.", 'unchain_boy', '', 'sad'],
        ['ROSA~', "It's all right. | You hold on as long as you like.", 'unchain_boy', '', 'warm'],
      ],
      next: 'b1a2_walk',
    },
    b1a2_grant: {
      amb: 'landing',
      shot: 'unchain_grant',
      lines: [
        ['GRANT', "He owes eleven dollars, for boots. | I wrote that down. He hasn't got any boots.", 'unchain_grant', '', 'sad'],
        ['TEO', 'Then carry him.', 'unchain_teo', '', 'stern'],
        ['GRANT', 'Yes. | Yes, I am.', 'unchain_grant', '', 'sad'],
      ],
      next: 'b1a2_walk',
    },
    b1a2_walk: {
      card: { title: 'Forty-Four People', when: 'Day 2, 2:00 in the afternoon', where: 'The path along the river', goal: 'Walk to Itai, all of them', cost: 21 },
      amb: 'jungle_day',
      shot: 'long_line',
      lines: [
        ['TEO', "I can't see the end of us. | I can hear it. It's singing.", 'long_line', '', 'shock'],
        ['SAM', 'Slowly. Slowly, please. Half of these people have not walked anywhere in a year.', 'line_sam', '', 'worry'],
        ['ROSA', "Who's got the box?", 'line_rosa', '', 'afraid'],
        ['TEO', "They're passing it. Up the line, one to the next. | Nobody's put it down since last night.", 'long_line', '', 'warm'],
        ['ROSA', 'Do they know what it is?', 'line_rosa', '', 'worry'],
        ['TEO', "I told the first one. It's gone all the way to the back, and come up again. | They think it's for a queen.", 'line_teo', '', 'sly'],
        (s) => (s.f.grantBoy ? ['GRANT', 'He asked me what I do. | I said I used to count things.', 'line_grant', '', 'sad'] : ['GRANT', "I know what every one of them owes. I've been telling them. | I say it's nothing. I say it's been paid.", 'line_grant', '', 'sad']),
        ['SAM', 'We are going to be late, Rosa.', 'line_sam', '', 'sad'],
        ['ROSA', 'I know. | Would you leave somebody?', 'line_rosa', '', 'tired'],
        ['SAM', 'No. | Ask me again when we get there.', 'line_sam', '', 'sad'],
      ],
      next: 'b1a2_itai',
    },
    b1a2_itai: {
      card: { title: 'Itai', when: 'Day 4, 1:00 in the morning', where: 'A village on the river', goal: 'Save who you can', cost: 34 },
      amb: 'village_night',
      shot: 'itai_landed+night',
      lines: [
        ['SAM', 'Nine degrees. How long has it been at nine degrees?', 'cooler_late', 'latch', 'worry'],
        ['SAM', "Some of these will still work. | There won't be enough.", 'sam_itai+night', '', 'sad'],
        ['TEO', "Mama. | I'm sorry. We were too slow.", 'teo_ana+night', '', 'sad'],
        ['ANA', 'Four, since Sunday. | Who are all these people?', 'ana_close+night', '', 'sad'],
        ['ROSA', "They're why we're late.", 'rosa_itai+night', '', 'sad'],
        ['ANA', "...Then they'll want to sit down.", 'ana_close+night', '', 'tired'],
        ['SAM', 'Forty good ones. | There are sixty people in this line.', 'clinic_doc+night', '', 'sad'],
        ['TEO', "The ones from the landing won't get in the line. | They're holding the lamps.", 'teo_ana+night', '', 'sad'],
      ],
      next: 'end_23',
    },
    end_23: {
      amb: 'village_day',
      shot: 'itai_day_teo',
      here: 'ROSA TEO',
      lines: [
        ['TEO', "One of the men from the landing brought this. It's his chain.", 'chain', 'chains', 'calm'],
        ['ROSA', 'What does he want us to do with it?', 'rosa_day_teo', '', 'worry'],
        ['TEO', "He says it's strong. | He says, make a swing.", 'teo_day', '', 'warm'],
      ],
      end: {
        n: 23,
        title: 'The Swing',
        text: (s) =>
          `You stopped for forty men, and some of the children it was meant for are gone. The mine is shut. In Itai there is a swing that will hold anybody, and the boy from the end of the chain is always on it. ${s.f.grantBoy ? 'A man in shirtsleeves comes on Sundays to push.' : 'He will only come down if Rosa asks him.'}`,
        fates: (s) => ({
          ROSA: 'Flying a borrowed plane. Still broke.',
          TEO: 'Home, with his mother.',
          SAM: 'Back at work. He has never answered the question.',
          GRANT: s.f.grantBoy ? 'Told a court everything. Then he came back to Itai.' : 'Told a court everything, and changed his name.',
          VARGAS: 'In prison.',
        }),
      },
    },
  },

  // ---------- slip away ----------
  b1b: {
    b1b_slip: {
      card: { title: 'The Fast Boat', when: 'Day 1, 9:20 in the morning', where: 'The Serpa, going down', goal: 'Get the box to Itai', cost: 1 },
      amb: 'river_flood',
      shot: 'slip_past',
      fx: (s) => (s.f.boat = true),
      lines: [
        ['ROSA', "Let the current take us. Don't even breathe.", 'slip_past', 'water_lap', 'afraid'],
        ['GRANT', "They're all looking at us. | None of them is saying anything. Why aren't they shouting?", 'grant_boat_calm', '', 'worry'],
        ['SAM', "Because then the guards would come. | They're letting us go, Grant.", 'sam_boat', '', 'sad'],
        ['TEO', 'There were kids on that chain.', 'teo_boat', '', 'sad'],
      ],
      choice: {
        ask: 'What does Rosa say to Teo?',
        options: [
          { t: '"I can only carry one thing."', fx: (s) => (s.f.saidOne = true), note: 'It is true. It does not help.', after: 'You told Teo that you could only carry one thing.', to: 'b1b_one' },
          { t: '"We come back for them."', fx: (s) => (s.f.promiseBack = true), note: 'Now she has said it out loud.', after: 'You promised Teo that you would come back for the men at the landing.', to: 'b1b_back' },
        ],
      },
    },
    b1b_one: {
      amb: 'river_flood',
      shot: 'rosa_boat',
      lines: [
        ['ROSA', "I can only carry one thing, Teo. | Today it's the box.", 'rosa_boat', '', 'sad'],
        ['TEO', "I know. | I wasn't asking you. I was saying it.", 'teo_boat', '', 'sad'],
      ],
      next: 'b1b_calm',
    },
    b1b_back: {
      amb: 'river_flood',
      shot: 'rosa_boat',
      lines: [
        ['ROSA', 'We come back for them.', 'rosa_boat', '', 'stern'],
        ['TEO', 'When?', 'teo_boat', '', 'stern'],
        ['ROSA', "When this is on dry land. | I mean it.", 'rosa_boat', '', 'stern'],
      ],
      next: 'b1b_calm',
    },
    b1b_calm: {
      amb: 'river_calm',
      shot: 'drift_wide',
      lines: [
        ['ROSA~', "Nobody's shooting at us. It takes a while to notice.", 'drift_wide', '', 'tired'],
        ['TEO', 'My mother used to bring me here to look for the dolphins. The pink ones.', 'teo_boat', '', 'warm'],
        ['ROSA', "There's no such thing.", 'rosa_boat', '', 'sly'],
        ['TEO', 'Okay. | Then what is that?', 'pink_dolphin', 'dolphin', 'sly'],
        ['ROSA', 'Huh.', 'rosa_boat', '', 'shock'],
        ['SAM', 'Thirty years on this river, and nobody told me they were pink.', 'sam_boat', '', 'warm'],
        (s) =>
          s.f.radio && [
            ['LUZ@', "Gull, this is Lume. Itai says the clinic's ready. They've boiled everything. | They've boiled the spoons.", 'rosa_boat', 'radio', 'warm'],
            ['ROSA', 'Tell them three hours, Luz.', 'rosa_boat', '', 'warm'],
          ],
        (s) =>
          s.f.toldTeo
            ? [
                ['TEO', "The bank can't take the Gull now.", 'teo_boat', '', 'sly'],
                ['ROSA', "They're welcome to come and get her.", 'rosa_boat', '', 'sly'],
              ]
            : [
                ['TEO', "The bank was taking her anyway. Wasn't it? | You could've told me.", 'teo_boat', '', 'sad'],
                ['ROSA', "I know. I'm telling you now.", 'rosa_boat', '', 'sad'],
              ],
      ],
      next: 'b1b_him',
    },
    b1b_him: {
      amb: 'boat_chase',
      shot: 'vargas_boat',
      lines: [
        ['TEO', "There's a motor behind us. | It's him.", 'vargas_boat', 'motor', 'afraid'],
        ['VARGAS', 'Captain Vega! You fly over my house. You park in my river. You take my boat. | I am beginning to feel robbed!', 'vargas_bow', '', 'sly'],
        ['ROSA', "He's faster than we are.", 'rosa_boat', '', 'afraid'],
        (s) =>
          s.f.flare && [
            ['ROSA', 'Then look at this!', 'flare_boat', 'flare', 'angry'],
            ['TEO', "It's bounced off him! It bounced off his hat!", 'vargas_boat', '', 'shock'],
          ],
        ['TEO', "He's got a rifle. He's aiming at the box!", 'vargas_rifle', 'shot', 'afraid'],
        ['VARGAS', 'The book, please. And the camera. Then you may keep the boat.', 'vargas_bow', '', 'calm'],
      ],
      choice: {
        ask: 'Vargas is catching up.',
        options: [
          { t: 'Throw him the ledger.', note: 'A black book, turning over in the air.', after: "You threw the ledger and Sam's camera to Vargas, and he stopped for them.", to: 'b1b1_throw' },
          { t: 'Let Grant go to him.', note: 'He is already standing up.', after: 'Grant stood up in the boat, and you let him.', to: 'b1b2_stand' },
          { t: 'Turn round, and ram him.', note: 'Teo sees what she is going to do, and holds on to the box.', after: "You turned the boat round, and drove it at Vargas.", to: 'b1b3_ram' },
        ],
      },
    },
  },
  b1b1: {
    b1b1_throw: {
      amb: 'boat_chase',
      shot: 'ledger_thrown',
      lines: [
        ['ROSA', 'You want it? Go and get it!', 'ledger_thrown', 'splash', 'angry'],
        ['TEO', "He's stopping. | He's actually stopping for it!", 'vargas_boat', '', 'shock'],
        ['VARGAS', 'And the camera, Doctor.', 'vargas_bow', '', 'calm'],
        (s) => (s.f.closeup ? ['SAM', 'It has their faces on it, Rosa. | All of them.', 'sam_boat', '', 'sad'] : ['SAM', 'It was only mud, anyway.', 'sam_boat', 'splash', 'sad']),
        (s) => s.f.closeup && ['ROSA', "Throw it, Sam. | Please.", 'rosa_boat', 'splash', 'sad'],
        ['GRANT', "That was six years. | It floats. I didn't think it would float.", 'grant_boat_calm', '', 'sad'],
      ],
      next: 'b1b1_itai',
    },
    b1b1_itai: {
      card: { title: 'Itai', when: 'Day 1, 2:00 in the afternoon', where: 'A village on the river', goal: 'Finish it', cost: 5 },
      amb: 'village_evening',
      shot: 'itai_arrival',
      lines: [
        ['TEO', "There. The blue one. | That's my house.", 'itai_arrival', '', 'warm'],
        ['SAM', "Four degrees. | It's still four degrees!", 'cooler_itai', 'latch', 'shock'],
        ['SAM', 'Children first, then the old ones, then everybody else. One line, please.', 'clinic_line', '', 'stern'],
        ['ANA', "You heard. One line. Davi, stop crying. It's smaller than a mosquito.", 'clinic_line', '', 'stern'],
        ['SAM', "There's enough. | There's enough for everybody here, and for the next village too.", 'clinic_doc', '', 'warm'],
        ['TEO', 'Your turn, Mama. Give me your arm.', 'teo_ana', '', 'warm'],
        ['ANA', 'I told you. It was only a cold.', 'ana_close', '', 'sly'],
      ],
      next: 'b1b1_fire',
    },
    b1b1_fire: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        ['SAM', "They want to thank us. They're cooking. | They're cooking it in that water, Rosa.", 'sam_village', '', 'sad'],
        ['TEO', "We have to tell them.", 'teo_village', '', 'stern'],
        ['GRANT', 'And say what? The book is gone. The pictures are gone. | It is our word, and his lawyers.', 'grant_village', '', 'sad'],
      ],
      choice: {
        ask: 'Do you tell the village what is in the river?',
        options: [
          { t: 'Tell them tonight.', fx: (s) => (s.f.toldItai = true), note: 'It is very quiet around the fire.', after: 'You told Itai what was in its water.', to: 'b1b1_tell' },
          { t: 'Let them have tonight.', note: 'Somebody has started to sing.', after: 'You let Itai have one good evening, and then never found the right day.', to: 'b1b1_hush' },
        ],
      },
    },
    b1b1_tell: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        ['ROSA', "It's the mine. It's in the water, and it's in the fish. It's called mercury, and Vargas put it there.", 'rosa_village', '', 'stern'],
        ['ANA', 'We know who he is. | Nobody ever told us what he did.', 'ana_village', '', 'angry'],
        ['ANA', 'And what are we supposed to drink?', 'ana_village', '', 'sad'],
      ],
      next: 'end_28',
    },
    b1b1_hush: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        ['ROSA', "Not tonight. They've got enough to carry.", 'rosa_village', '', 'tired'],
        ['TEO', 'Then when?', 'teo_village', '', 'stern'],
      ],
      next: 'end_28',
    },
    end_28: {
      amb: 'river_calm',
      shot: 'bank_two',
      here: 'ROSA TEO',
      lines: [
        ['TEO', 'The little ones are swimming again.', 'bank_teo', '', 'warm'],
        ['ROSA', 'In that?', 'bank_rosa', '', 'worry'],
        ['TEO', "It's the only river we've got.", 'bank_teo', '', 'sad'],
      ],
      end: {
        n: 28,
        title: 'The Price of Quiet',
        text: (s) =>
          `Every child in Itai got a dose. That is the part everybody tells. ${s.f.toldItai ? 'Itai knows what is in its water now. It has no other water.' : 'Nobody in Itai was ever told why the river is orange.'} The mine is still open, and there are still forty men on that chain.${s.f.promiseBack ? ' Teo has never asked Rosa when they are going back.' : ''} You saved them from one poison, and left them drinking another.`,
        fates: () => ({
          ROSA: 'Flying a borrowed plane. Still broke.',
          TEO: 'Home, with his mother.',
          SAM: 'Back at work. He still writes the letters.',
          GRANT: 'Alive, and always looking behind him.',
          VARGAS: 'Still having his coffee at eight.',
        }),
      },
    },
  },
  b1b2: {
    b1b2_stand: {
      amb: 'boat_chase',
      shot: 'grant_stands',
      lines: [
        ['GRANT', "It's me he wants. It's been me the whole time.", 'grant_stands', '', 'calm'],
        ['ROSA', "He wants the book, Grant. Sit down.", 'rosa_boat', '', 'worry'],
        ['GRANT', "He wants the man who can read it. | You keep that book dry. It goes to a newspaper.", 'grant_stands', '', 'stern'],
        ['GRANT', "I've got a daughter in Ohio. Emily. She thinks I build bridges. | Tell her I built one.", 'grant_stands', '', 'warm'],
        ['ROSA', 'Grant, sit down. | Grant!', 'rosa_boat', 'splash', 'shock'],
      ],
      next: 'b1b2_wheel',
    },
    b1b2_wheel: {
      amb: 'boat_chase',
      shot: 'grant_wheel',
      here: 'ROSA TEO SAM',
      lines: [
        ['VARGAS', "There. You see? | He was always a sensible man.", 'vargas_bow', '', 'warm'],
        ['VARGAS', 'Grant? What are you... let go of the wheel!', 'grant_wheel', '', 'afraid'],
        ['TEO', "The rocks. He's driving them at the rocks!", 'boats_smash', 'crash_wood', 'shock'],
        ['SAM', "I can't see anybody. | Rosa, I can't see anybody.", 'sam_boat', '', 'sad'],
      ],
      next: 'b1b2_itai',
    },
    b1b2_itai: {
      card: { title: 'Itai', when: 'Day 1, 2:00 in the afternoon', where: 'A village on the river', goal: 'Finish it', cost: 5 },
      amb: 'village_evening',
      shot: 'itai_landed',
      lines: [
        ['SAM', "Four degrees. | It's still four degrees!", 'cooler_itai', 'latch', 'shock'],
        ['TEO', "Mama! We've got it. Look, we've got it!", 'teo_ana', '', 'warm'],
        ['ANA', 'Four of you left, they said on the radio. | There are three.', 'ana_close', '', 'worry'],
        ['ROSA', 'One of them got off early.', 'rosa_itai', '', 'sad'],
        ['SAM', 'Children first, then the old ones, then everybody else. One line, please.', 'clinic_line', '', 'stern'],
        ['SAM', "There's enough. | There's enough for everybody here, and for the next village too.", 'clinic_doc', '', 'warm'],
        ['TEO', "He was here six years, and I never once saw him laugh. | He was smiling, Rosa. At the end. I saw it.", 'teo_village', '', 'sad'],
        ['ROSA', 'It still floats. | I kept it dry, Grant.', 'ledger_closeup', '', 'sad'],
      ],
      next: 'end_13',
    },
    end_13: {
      amb: 'airstrip',
      shot: 'strip_two',
      here: 'ROSA TEO',
      lines: [
        ['ROSA', 'Dear Emily. | I flew your father for a while.', 'letter_emily', 'paper', 'sad'],
        ['TEO', 'Tell her about the bridge.', 'strip_teo', '', 'warm'],
        ['ROSA', 'It only had to hold once. | It held.', 'letter_emily', '', 'warm'],
      ],
      end: {
        n: 13,
        title: 'A Good Bridge',
        text: (s) =>
          `Itai is safe. Grant Holloway was a thief and a liar, and he is the reason that anybody got there. His letter is on a bedroom wall in Ohio, next to a drawing of a bridge with four people on it.${s.f.promiseBack ? ' In the spring Rosa went back to the landing with a judge and a very large pair of bolt cutters. She had said that she would.' : ' His book was in the newspaper by April, and in May somebody went for the men at the landing.'}`,
        fates: () => ({
          ROSA: 'Flying a secondhand plane. Still broke.',
          TEO: 'Learning to fly, from the seat on the right.',
          SAM: 'Back at work.',
          GRANT: 'Went into the river, and stayed there.',
          VARGAS: 'Taken by the river.',
        }),
      },
    },
  },
  b1b3: {
    b1b3_ram: {
      amb: 'boat_chase',
      shot: 'ram_turn',
      lines: [
        ['TEO', "Rosa. You're turning round. | Why are you turning round?", 'teo_boat', '', 'worry'],
        ['ROSA', 'What did I teach you about old planes, Teo? About the nose?', 'rosa_boat', '', 'stern'],
        ['TEO', "...The nose is the strong end.", 'teo_boat', '', 'afraid'],
        ['ROSA', "Hold on. We're going to hit him.", 'ram_turn', 'motor', 'stern'],
      ],
      action: {
        kind: 'pull',
        label: 'Ram him!',
        ms: 5500,
        stakes: ['Rosa goes over', 'You sink him'],
        need: 0.6,
        ok: 'b1b3y_hit',
        fail: 'b1b3n_over',
        okNote: 'His boat comes apart around him.',
        failNote: 'You hit him wrong. Rosa goes over the side.',
        after: (s) => (s.f.rosaDead ? 'Rosa went into the river, and did not come up.' : 'You broke his boat in half.'),
      },
    },
  },
  b1b3y: {
    b1b3y_hit: {
      amb: 'river_flood',
      shot: 'boats_smash',
      lines: [
        ['VARGAS', 'No, no, no, you stupid...', 'boats_smash', 'crash_wood', 'afraid'],
        ['TEO', "He's in the water. He's not... | I can't see him.", 'boats_smash', '', 'shock'],
        ['TEO', 'My grandmother said she counts what you take.', 'teo_boat', '', 'worry'],
        ['GRANT', "His coffee cup's floating. | He took his coffee cup on a chase.", 'grant_boat_calm', '', 'shock'],
      ],
      next: 'b1b3y_itai',
    },
    b1b3y_itai: {
      card: { title: 'Itai', when: 'Day 1, 2:00 in the afternoon', where: 'A village on the river', goal: 'Finish it', cost: 5 },
      amb: 'village_evening',
      shot: 'itai_arrival',
      lines: [
        ['TEO', "There. The blue one. | That's my house.", 'itai_arrival', '', 'warm'],
        ['SAM', "Four degrees. | It's still four degrees!", 'cooler_itai', 'latch', 'shock'],
        ['TEO', "Mama! We've got it. Look, we've got it!", 'teo_ana', '', 'warm'],
        ['ANA', 'You came down that river? | In that?', 'ana_close', '', 'shock'],
        ['TEO', 'We flew the first part.', 'teo_ana', '', 'sly'],
        (s) =>
          s.f.motherFirst
            ? [
                ['ROSA', 'The first one is hers. I promised him on the runway.', 'rosa_itai', '', 'stern'],
                ['TEO', 'You remembered.', 'teo_ana', '', 'warm'],
              ]
            : ['ROSA', "Children first, like we said. | There's enough for her too.", 'rosa_itai', '', 'warm'],
        ['SAM', 'Children first, then the old ones, then everybody else. One line, please.', 'clinic_line', '', 'stern'],
        ['ANA', 'The front of that boat is broken. | Did you hit something?', 'ana_close', '', 'worry'],
        ['ROSA', 'Yes.', 'rosa_itai', '', 'calm'],
      ],
      next: 'b1b3y_back',
    },
    b1b3y_back: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        ['GRANT', "There's nobody to give orders up there now. | They'll be sitting on that landing, waiting for somebody to shout.", 'grant_village', '', 'worry'],
        (s) => (s.f.promiseBack ? ['TEO', "The box is on dry land, Rosa.", 'teo_village', '', 'stern'] : ['TEO', 'The boat still floats, Rosa.', 'teo_village', '', 'stern']),
        ['ROSA', "I know. | Drink your coffee. We'll go back for them at first light.", 'rosa_village', '', 'warm'],
      ],
      next: 'end_19',
    },
    end_19: {
      amb: 'river_calm',
      shot: 'bank_clean',
      here: 'ROSA TEO',
      lines: [
        ['TEO', "It's brown.", 'bank_clean_teo', '', 'shock'],
        ['ROSA', "It's a river. They're brown.", 'bank_clean_rosa', '', 'sly'],
        ['TEO', 'Not this one. | Not since I was seven.', 'bank_clean_teo', '', 'warm'],
      ],
      end: {
        n: 19,
        title: 'Brown',
        text: () =>
          'You went back for the forty men the next morning, and they were still on the landing, waiting to be told. Nobody wanted to run the mine after Aurelio Vargas, and in a month it was only a hole. The first fish came back before the rains. Nobody in Itai has eaten one. They just like to look at them.',
        fates: () => ({
          ROSA: 'Flying a secondhand plane. Still broke.',
          TEO: 'Learning to fly, from the seat on the right.',
          SAM: 'Back at work. He has a photograph of a fish on the wall.',
          GRANT: 'Gave the book to a newspaper, and changed his name.',
          VARGAS: 'Taken by the river.',
        }),
      },
    },
  },
  b1b3n: {
    b1b3n_over: {
      amb: 'underwater',
      shot: 'rosa_sinks',
      fx: (s) => (s.f.rosaDead = true),
      lines: [
        ['ROSA~', "It's quiet down here. | Teo has the box. I saw him. He has both arms around it.", 'rosa_sinks', 'dive_in', 'calm'],
        ['ROSA~', 'Two straps.', 'rosa_sinks', '', 'warm'],
      ],
      next: 'b1b3n_gone',
    },
    b1b3n_gone: {
      amb: 'river_flood',
      shot: 'teo_boat',
      here: 'TEO SAM GRANT',
      lines: [
        ['TEO', 'Rosa? | Rosa!', 'teo_boat', '', 'afraid'],
        ['TEO', "She went under. | She didn't come up.", 'empty_water', '', 'sad'],
        ['GRANT', "He's turning back. His boat's full of water.", 'vargas_boat', '', 'worry'],
        ['SAM', 'Teo. | Teo, we need somebody at the motor.', 'sam_boat', '', 'sad'],
        ['TEO', "She said it takes an afternoon. | To teach me everything she knows.", 'teo_boat', '', 'sad'],
        ['TEO', "Move over. I'm steering.", 'teo_steers', 'motor', 'stern'],
      ],
      next: 'b1b3n_itai',
    },
    b1b3n_itai: {
      card: { title: 'Itai', when: 'Day 1, 3:00 in the afternoon', where: 'A village on the river', goal: 'Deliver it', cost: 6 },
      amb: 'village_evening',
      shot: 'itai_arrival',
      lines: [
        ['SAM', "Four degrees. | It's still four degrees!", 'cooler_itai', 'latch', 'sad'],
        ['ANA', 'You brought it. You brought it! | Where is Rosa?', 'ana_close', '', 'warm'],
        ['TEO', "She's behind us, Mama.", 'teo_ana', '', 'sad'],
        ['TEO', "She's a long way behind us.", 'teo_ana', '', 'sad'],
        ['SAM', 'Children first, then the old ones, then everybody else. One line, please.', 'clinic_line', '', 'sad'],
        (s) => s.f.motherFirst && ['TEO', 'You go first. Rosa promised. | It was in her plane.', 'teo_ana', '', 'sad'],
        ['SAM', "There's enough. | There's enough for everybody here, and for the next village too.", 'clinic_doc', '', 'sad'],
        ['TEO', "Rosa should be here. | She'd say something rude about the coffee.", 'village_fire', '', 'sad'],
      ],
      next: 'end_1',
    },
    end_1: {
      amb: 'tower',
      shot: 'tower',
      here: 'LUZ',
      lines: [
        ['LUZ', 'Itai keeps asking who brought the box. I told them. | I told them twice.', 'luz_close', 'radio_off', 'sad'],
        ['LUZ', "Gull, this is Lume. The runway's clear, Rosa. | Any time you like.", 'tower', 'radio', 'sad'],
      ],
      end: {
        n: 1,
        title: 'The Last Delivery',
        text: (s) =>
          `Every child in Itai got a dose, and the fever stopped at the riverbank. Luz still keeps the Gull’s frequency open, and nobody has asked her to close it. The book was in the newspaper by April, and the first line of the story was about a pilot.${s.f.promiseBack ? ' Teo went back for the men at the landing. She had said they would.' : ''}`,
        fates: () => ({
          ROSA: 'Lost in the Serpa.',
          TEO: 'Learned to fly. It took a good deal longer than an afternoon.',
          SAM: 'Back at work.',
          GRANT: 'Gave the book to a newspaper, and paid for a stone.',
          VARGAS: 'In prison.',
        }),
      },
    },
  },
};
