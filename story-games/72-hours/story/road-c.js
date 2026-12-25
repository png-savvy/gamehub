'use strict';
// Road C: "Leave him on the airstrip."

module.exports = {
  // ---------- three aboard ----------
  c: {
    c_leave: {
      here: 'ROSA TEO SAM GRANT',
      amb: 'airstrip',
      shot: 'grant_road',
      lines: [
        ['ROSA', "No. | I'm sorry. There's a bus on Thursday.", 'rosa_wary', '', 'stern'],
        ['GRANT', "I won't be here on Thursday.", 'grant_road', '', 'afraid'],
        ['SAM', 'What are you running from, Mr. Holloway?', 'sam_serious', '', 'worry'],
        ['GRANT', "A man who's very polite. | You should go. If you're not taking me, you should really go.", 'grant_road', '', 'sad'],
        ['ROSA', 'Everybody in. Teo, is the propeller clear?', 'rosa_cockpit_start', '', 'stern'],
        ['TEO', 'Clear!', 'teo_prop', '', 'stern'],
      ],
      next: 'c_air',
    },
    c_air: {
      card: { title: 'The Man on the Strip', when: 'Day 1, 9:10 in the morning', where: 'Two hundred meters above Puerto Lume', goal: 'Fly the vaccine to Itai', cost: 1 },
      here: 'ROSA TEO SAM',
      amb: 'cockpit',
      shot: 'takeoff',
      lines: [
        ['ROSA', "Come on. You've done this four thousand times.", 'takeoff', 'engine_start', 'warm'],
        ['TEO', "She's light. She hasn't gone up like that since they stole the other door.", 'teo_window', '', 'warm'],
        ['SAM', 'He is still standing there. | He has put his case down.', 'strip_below', '', 'worry'],
        ['TEO', "There's a truck. A black one, on the road. It's going really fast.", 'strip_below', '', 'worry'],
        ['TEO~', "He's running. | He's running after us. We're in the air, and he's running after us.", 'strip_below_run', '', 'afraid'],
      ],
      choice: {
        ask: 'Teo is the only one who can see it.',
        options: [
          { t: 'Say it out loud.', fx: (s) => (s.f.saidIt = true), note: 'Rosa does not turn her head. But she heard.', after: 'You said out loud what you could see from the window.', to: 'c_said' },
          { t: 'Keep quiet, and keep looking.', note: 'Sam looks where you are looking.', after: 'You kept quiet about what was happening on the airstrip, until Sam saw it too.', to: 'c_quiet' },
        ],
      },
    },
    c_said: {
      amb: 'cockpit',
      shot: 'strip_below_run',
      lines: [
        ['TEO', "They've got him. Rosa, they've got him by the coat!", 'strip_below_run', '', 'afraid'],
        ['ROSA', 'Who has?', 'rosa_flying', '', 'stern'],
        ['TEO', 'The man in the glasses. The one who smiles.', 'teo_window', '', 'afraid'],
      ],
      next: 'c_fork',
    },
    c_quiet: {
      amb: 'cockpit',
      shot: 'teo_window',
      lines: [
        ['SAM', 'Teo? What is it?', 'cabin_wide', '', 'worry'],
        ['SAM', '...Oh. | Rosa. They have him.', 'strip_below_run', '', 'sad'],
        ['TEO', "I saw it before. | I didn't know how to say it.", 'teo_window', '', 'sad'],
      ],
      next: 'c_fork',
    },
    c_fork: {
      amb: 'cockpit',
      shot: 'rosa_flying',
      lines: [
        ['ROSA', 'How many of them?', 'rosa_flying', '', 'worry'],
        ['TEO', 'Two. And the truck.', 'teo_window', '', 'afraid'],
        ['SAM', 'You told him no. That was a fair thing to say, to a man who wanted a seat. | It is a different thing now.', 'sam_copilot', '', 'worry'],
        ['ROSA', "There's eleven children on the other side of that storm, Sam.", 'rosa_flying', '', 'stern'],
        ['SAM', 'I know how many there are.', 'sam_copilot', '', 'sad'],
      ],
      choice: {
        ask: 'They have Grant.',
        options: [
          { t: 'Fly on. The box is the job.', note: 'The airstrip goes behind a hill.', after: 'You saw them take Grant, and you flew on.', to: 'c1_on' },
          { t: 'Turn back for him.', note: 'She has already started to turn.', after: 'You turned the plane round for a man you had refused to carry.', to: 'c2_turn' },
        ],
      },
    },
  },

  // ---------- fly on ----------
  c1: {
    c1_on: {
      card: { title: 'With His Compliments', when: 'Day 1, 10:20 in the morning', where: 'Above the Serpa', goal: 'Get ahead of the storm', cost: 2 },
      amb: 'cockpit',
      shot: 'cabin_wide',
      lines: [
        ['TEO', "Nobody's saying anything.", 'teo_window', '', 'sad'],
        ['SAM', 'Teo tells me you flew rescue helicopters. In the Air Force.', 'sam_copilot', '', 'warm'],
        ['ROSA', 'Teo tells everybody everything.', 'rosa_flying', '', 'stern'],
        ['ROSA', 'There was a flood on the coast. A girl on a roof. I had her by the wrist, and the winch jammed.', 'rosa_memory', '', 'sad'],
        ['ROSA', 'Eleven minutes. She had a little yellow watch. | I kept looking at it.', 'rosa_memory', '', 'sad'],
        ['ROSA', "You're going to ask if that's the same thing. | It isn't. I tried, with her.", 'rosa_flying', '', 'sad'],
        ['TEO', 'Rosa. The sky.', 'storm_cockpit', 'thunder_far', 'afraid'],
        ['ROSA', "I see it. It's closed right across. Both sides of the river.", 'rosa_yoke', '', 'worry'],
        ['VARGAS@', 'Good morning, Captain Vega. This is Aurelio Vargas. | I wanted to say thank you.', 'radio_panel', 'radio', 'warm'],
        ['TEO', "How's he on our radio?", 'teo_low_cabin', '', 'afraid'],
        ['VARGAS@', 'You left something of mine on the airstrip. A less sensible person would have tried to help him.', 'radio_panel', 'radio', 'calm'],
        ['VARGAS@', 'You have bad weather in front of you. I have a dry runway, with lights, eight kilometers north. | You are welcome to it.', 'radio_panel', 'radio', 'warm'],
      ],
      choice: {
        ask: 'Vargas is waiting for an answer.',
        options: [
          { t: 'Answer him.', fx: (s) => (s.f.answered = true), note: 'He has a very good memory for voices.', after: 'You answered Vargas on the radio, and asked him where Grant was.', to: 'c1_answer' },
          { t: 'Say nothing.', note: 'The radio stays on. He is still listening.', after: 'You let Vargas talk, and did not answer him.', to: 'c1_silent' },
        ],
      },
    },
    c1_answer: {
      amb: 'storm',
      shot: 'rosa_mayday',
      lines: [
        ['ROSA', 'Where is he?', 'rosa_mayday', 'radio', 'stern'],
        ['VARGAS@', 'Mr. Holloway? He is coming home by road. | He is a little upset.', 'radio_panel', 'radio', 'calm'],
      ],
      next: 'c1_fork',
    },
    c1_silent: {
      amb: 'storm',
      shot: 'radio_panel',
      lines: [
        ['VARGAS@', 'I will leave the lights on. | People do usually come, in the end.', 'radio_panel', 'radio', 'calm'],
      ],
      next: 'c1_fork',
    },
    c1_fork: {
      amb: 'storm',
      shot: 'storm_cockpit',
      lines: [
        ['TEO', "That's one strip of tape gone. On the fuel line. | There's two left.", 'teo_low_cabin', 'creak', 'worry'],
        ['SAM', 'A dry runway. The box would be safe on the ground, at least.', 'sam_copilot', '', 'worry'],
        ['TEO', "It's his runway!", 'teo_window', '', 'angry'],
        ['ROSA', "It's one hour through that, if she holds together. | It's four minutes to his lights.", 'rosa_yoke', 'thunder', 'worry'],
      ],
      choice: {
        ask: 'The storm is right in front of you.',
        options: [
          { t: 'Land at the mine.', note: 'He was telling the truth about the lights.', after: 'You landed at the mine, because Vargas asked you nicely.', to: 'c1a_land' },
          { t: 'Push through the storm.', note: 'Everybody pulls their belt tight.', after: 'You flew into the storm rather than land for Vargas.', to: 'c1b_in' },
        ],
      },
    },
  },

  // ---------- the mine ----------
  c1a: {
    c1a_land: {
      amb: 'rain',
      shot: 'mine_strip_rain',
      lines: [
        ['BRITO', 'Welcome. Watch the mud. | We will keep the box dry for you.', 'mine_brito', 'steps', 'calm'],
        ['SAM', 'The box stays with me.', 'mine_sam', '', 'stern'],
        ['BRITO', 'Of course. | Señor Vargas will see you at eight.', 'mine_brito', '', 'calm'],
        ['ROSA', "It's eleven in the morning.", 'mine_rosa', '', 'stern'],
        ['BRITO', 'He has his coffee at eight.', 'mine_brito', '', 'sly'],
      ],
      next: 'c1a_coffee',
    },
    c1a_coffee: {
      card: { title: 'Coffee at Eight', when: 'Day 1, 8:00 in the evening', where: 'The mine', goal: 'Get back in the air', cost: 9 },
      amb: 'tower_rain',
      shot: 'office_wide',
      lines: [
        ['VARGAS', 'Sit, please. The green chair is the good one. | I am so sorry about the wait.', 'office_vargas', 'clink', 'warm'],
        ['TEO~', 'The cups are so clean. | I can hear the generator, and somebody shouting numbers. And the cups are so clean.', 'office_cups', '', 'afraid'],
        ['VARGAS', 'You were going to Itai. That is very kind of you. | They should not have drunk the water. I put up a sign.', 'office_vargas', '', 'calm'],
        ['SAM', 'Can they read it?', 'office_sam', '', 'stern'],
        ['VARGAS', 'I did wonder about that, afterwards.', 'office_vargas', '', 'calm'],
        ['TEO', "Rosa. Out the window. | He's tied to the post.", 'office_window', '', 'shock'],
        ['VARGAS', 'Mr. Holloway is thinking about something. He thinks better outdoors.', 'office_vargas', '', 'calm'],
        ['VARGAS', 'Please. It is getting cold.', 'office_cups', 'clink', 'warm'],
      ],
      choice: {
        ask: 'Vargas has poured you a cup of coffee.',
        options: [
          { t: 'Drink it.', fx: (s) => (s.f.drank = true), note: 'It is the best coffee you have ever had. That makes it worse.', after: 'You drank the coffee, and it was very good.', to: 'c1a_drink' },
          { t: 'Leave it on the table.', note: 'He notices. He moves it one centimeter closer.', after: 'You let the coffee go cold in front of him.', to: 'c1a_leave' },
        ],
      },
    },
    c1a_drink: {
      amb: 'tower_rain',
      shot: 'office_rosa',
      lines: [
        ['VARGAS', 'You see? | It grows on the hill. Nothing else does, any more.', 'office_vargas', '', 'warm'],
        ['TEO', "Rosa. He's looking at us. Grant is. | He can see you drinking it.", 'office_window', '', 'sad'],
      ],
      next: 'c1a_sam',
    },
    c1a_leave: {
      amb: 'tower_rain',
      shot: 'office_rosa',
      lines: [
        ['ROSA', "I don't drink it after dark.", 'office_rosa', '', 'stern'],
        ['VARGAS', 'Very wise. | One lies there, doesn\'t one, and goes over things.', 'office_vargas', '', 'calm'],
      ],
      next: 'c1a_sam',
    },
    c1a_sam: {
      amb: 'tower_rain',
      shot: 'office_sam',
      lines: [
        ['VARGAS', 'And you are the doctor. They tell me that you write things down.', 'office_vargas', '', 'calm'],
        ['SAM', 'Temperatures, mostly.', 'office_sam', '', 'calm'],
        ['VARGAS', 'And will you write about the water?', 'office_vargas', '', 'sly'],
      ],
      choice: {
        ask: 'What does Sam say to him?',
        options: [
          { t: '"Yes. Every word."', fx: (s) => (s.f.samTruth = true), note: 'Vargas puts his cup down. It makes no noise at all.', after: 'Sam told Vargas to his face that he would write about the water.', to: 'c1a_truth' },
          { t: '"I only do fevers."', note: 'Sam looks at the floor after he says it.', after: 'Sam told Vargas that he only did fevers, and hated the sound of it.', to: 'c1a_fever' },
        ],
      },
    },
    c1a_truth: {
      amb: 'tower_rain',
      shot: 'office_vargas',
      lines: [
        ['SAM', 'Yes. Every word.', 'office_sam', '', 'stern'],
        ['VARGAS', 'Thank you. | You would be surprised how few people just say so.', 'office_vargas', '', 'calm'],
      ],
      next: 'c1a_fork',
    },
    c1a_fever: {
      amb: 'tower_rain',
      shot: 'office_vargas',
      lines: [
        ['SAM', 'I only do fevers.', 'office_sam', '', 'sad'],
        ['VARGAS', 'Good. | It is a good thing for a man to know where his work ends.', 'office_vargas', '', 'warm'],
      ],
      next: 'c1a_fork',
    },
    c1a_fork: {
      amb: 'tower_rain',
      shot: 'office_wide',
      lines: [
        ['VARGAS', 'The storm will be gone by morning. You will sleep here, dry, and at six o\'clock you will fly to Itai. | You have my word.', 'office_vargas', '', 'warm'],
        ['TEO~', "It's stopped raining. | It's already stopped. I can see stars.", 'office_window_clear', '', 'worry'],
        ['VARGAS', 'I have to make a telephone call. Please, finish the pot.', 'office_vargas', 'steps', 'calm'],
        ['TEO', "He left the door open. | Rosa, he just left the door open.", 'office_teo', '', 'shock'],
        ['ROSA', 'He\'s never had to close one.', 'office_rosa_clear', '', 'stern'],
        ['SAM', 'I can carry the box to the plane. I would look like a doctor carrying a box.', 'office_sam_clear', '', 'worry'],
      ],
      choice: {
        ask: 'The door is open. Grant is outside. The plane is on the far side of the yard.',
        options: [
          { t: 'Sit down, and wait for morning.', note: 'He did give you his word.', after: 'You sat down in the good chair, and took Vargas at his word.', to: 'c1a1_night' },
          { t: 'Cut Grant loose, and run for the plane.', note: 'Teo is already out of his seat.', after: 'You went out into the yard for the man you had left behind.', to: 'c1a2_yard' },
        ],
      },
    },
  },
  c1a1: {
    c1a1_night: {
      amb: 'night_quiet',
      shot: 'office_night',
      lines: [
        ['BRITO', 'I will put the box in the kitchen. There is a refrigerator. | It is better for it.', 'mine_brito_office', '', 'calm'],
        ['SAM', 'I would like to see the refrigerator.', 'office_sam_late', '', 'worry'],
        ['BRITO', 'In the morning, Doctor. The cook is asleep.', 'mine_brito_office', '', 'calm'],
        ['TEO', "The post's empty. | Rosa. There's nobody on the post any more.", 'office_window_empty', '', 'afraid'],
        ['ROSA', 'Go to sleep, Teo.', 'office_rosa_late', '', 'sad'],
      ],
      next: 'c1a1_morning',
    },
    c1a1_morning: {
      card: { title: 'Six O’Clock', when: 'Day 2, 6:00 in the morning', where: 'The mine', goal: 'Fly to Itai', cost: 10 },
      amb: 'airstrip',
      shot: 'mine_strip_dawn',
      fx: (s) => (s.f.coolerLost = 'warm'),
      lines: [
        ['VARGAS', "Good morning. You see? Blue sky. | I had them wash your windows.", 'mine_vargas', '', 'warm'],
        ['SAM', 'Rosa. | Somebody has opened the box.', 'cooler_warm', 'latch', 'afraid'],
        ['VARGAS', 'Ah. My men had to look inside. I hope they closed it again.', 'mine_vargas', '', 'calm'],
        ['SAM', "Nineteen degrees. It's been open all night. | It has been standing next to the stove.", 'mine_sam_dawn', '', 'sad'],
        ['VARGAS', 'Then I am very sorry. | That is a terrible thing to happen.', 'mine_vargas', '', 'calm'],
        ['ROSA', 'You gave me your word.', 'mine_rosa_dawn', '', 'angry'],
        ['VARGAS', 'That you would fly at six. It is six, Captain. | The runway is clear.', 'mine_vargas', '', 'warm'],
        (s) =>
          s.f.samTruth
            ? ['VARGAS', "Your doctor was going to write about the water. A doctor who saves a village is listened to. | One who arrives with a warm box is not.", 'mine_vargas', '', 'calm']
            : ['VARGAS', 'If the children live, somebody comes to ask why they were ill. | If they do not, it was the fever. It is only arithmetic.', 'mine_vargas', '', 'calm'],
        ['TEO', "My mother's there.", 'mine_teo', '', 'sad'],
        ['VARGAS', 'Then you should go to her. | I would not keep a boy from his mother.', 'mine_vargas', '', 'calm'],
      ],
      next: 'end_18',
    },
    end_18: {
      amb: 'airstrip',
      shot: 'strip_two',
      here: 'ROSA TEO',
      lines: [
        ['TEO', 'There was a bottle of wine on your seat. The card says, with thanks. A. V.', 'wine', '', 'angry'],
        ['ROSA', 'Give it to me. | The river can have it.', 'strip_rosa', '', 'stern'],
      ],
      end: {
        n: 18,
        title: 'With Thanks',
        text: (s) =>
          `Vargas kept his word exactly. You took off at six, with clean windows and a warm box. They found Grant in the river a week later. The fever went down after him. Vargas sends a bottle every Christmas. ${s.f.drank ? 'Rosa cannot drink coffee any more.' : 'It is probably very good wine.'}`,
        fates: (s) => ({
          ROSA: 'Still flying. She never lands for anybody now.',
          TEO: 'Home. His mother got better by herself. His cousin did not.',
          SAM: s.f.samTruth ? 'Wrote about the water. Nobody printed it.' : 'Wrote about the water in the end. He sent it to eleven newspapers.',
          GRANT: 'Taken from the post in the night. Found a week later.',
          VARGAS: 'Still having his coffee at eight.',
        }),
      },
    },
  },
  c1a2: {
    c1a2_yard: {
      card: { title: 'The Lit Runway', when: 'Day 1, 8:40 in the evening', where: 'The mine', goal: 'Everybody on the plane', cost: 1 },
      here: 'ROSA TEO SAM GRANT',
      amb: 'night_quiet',
      shot: 'yard_wide',
      lines: [
        ['ROSA', "Teo, start her up. Don't run. Walk like you've been sent. | Sam, the box.", 'yard_rosa', '', 'stern'],
        ['SAM', 'Good evening. Medicine. | Good evening. Just medicine.', 'yard_sam', 'steps', 'afraid'],
        ['GRANT', 'You left me.', 'yard_grant', '', 'tired'],
        ['ROSA', 'I know. Hold still.', 'yard_rosa', '', 'stern'],
        ['GRANT', 'I heard you go over. I thought, good. | I thought, at least somebody has the sense.', 'yard_grant', '', 'sad'],
        ['ROSA', 'It took me until eight o\'clock to stop having it.', 'yard_rosa', '', 'sly'],
        ['TEO', 'Clear! | I mean... clear!', 'yard_plane', 'engine_start', 'afraid'],
        ['BRITO', 'Señor? The plane is... | Señor!', 'yard_brito', 'dogs', 'shock'],
        ['GRANT', "They're turning off the runway lights. That's the first one. | They do it from the far end.", 'yard_lights', 'click', 'afraid'],
      ],
      action: {
        kind: 'pull',
        label: 'Cut him loose!',
        shot: 'yard_cut',
        ms: 7000,
        stakes: ['They reach the plane first', 'You get him free'],
        need: 0.55,
        ok: 'c1a2y_run',
        fail: 'c1a2n_late',
        okNote: 'The rope drops. You run.',
        failNote: 'The rope drops. The truck is already in the yard.',
        after: (s) => (s.f.rosaDead ? 'You got Grant loose too late, and never reached the plane.' : 'You cut Grant loose, and ran with him for the plane.'),
      },
    },
  },
  c1a2y: {
    c1a2y_run: {
      amb: 'night_chase',
      shot: 'yard_gate',
      lines: [
        ['TEO', 'Come on! Come on, come on, there\'s only half the lights!', 'yard_plane', '', 'afraid'],
        ['ROSA', "The gate! They're coming through the gate!", 'yard_gate', 'truck', 'afraid'],
        ['GRANT', "The bolt's broken. It's been broken for six years. | I kept asking him for the money to fix it.", 'yard_grant_stops', '', 'worry'],
        ['ROSA', 'Grant. The plane is that way!', 'yard_rosa_run', '', 'afraid'],
        ['GRANT', "Somebody has to hold it shut. | It's all right. I know exactly how heavy it is. It's in the book.", 'yard_grant_stops', '', 'calm'],
        ['ROSA', "I didn't come back for you so that you could...", 'yard_rosa_run', '', 'angry'],
        ['GRANT', "You came back. | That's the only thing on that side of the page. Go on. Go!", 'yard_grant_gate', '', 'warm'],
        ['GRANT', 'Hello, Brito. | No. No, I don\'t think I will.', 'yard_grant_gate', 'metal', 'stern'],
        ['TEO', "He's holding it. Two trucks, and he's just holding it!", 'yard_gate_far', 'shots', 'shock'],
      ],
      next: 'c1a2y_air',
    },
    c1a2y_air: {
      here: 'ROSA TEO SAM',
      amb: 'cockpit',
      shot: 'plane_night',
      lines: [
        ['SAM', "One of those came through the door. | It came through the box as well.", 'sam_copilot+night', '', 'sad'],
        ['TEO', 'How many bottles?', 'teo_window+night', '', 'afraid'],
        ['SAM', "Enough for forty people. | I'll count them again. It will still be forty.", 'sam_copilot+night', '', 'sad'],
        ['ROSA', "There's sixty of them sick.", 'rosa_flying+night', '', 'sad'],
        ['SAM', 'Yes.', 'sam_copilot+night', '', 'sad'],
      ],
      next: 'c1a2y_itai',
    },
    c1a2y_itai: {
      card: { title: 'Forty', when: 'Day 2, 5:45 in the morning', where: 'Itai', goal: 'Save who you can', cost: 9 },
      amb: 'village_day',
      shot: 'itai_landed',
      fx: (s) => (s.f.coolerCracked = true),
      lines: [
        ['ROSA', "I had to wait for the light, Ana. I couldn't see the field.", 'rosa_itai', '', 'tired'],
        ['ANA', 'You are here now. | Come and drink something.', 'ana_close', '', 'warm'],
        ['SAM', 'Children first, then the old ones, then... | Children first.', 'sam_itai', '', 'sad'],
        (s) =>
          s.f.motherFirst
            ? ['ANA', "Teo says the first one is mine. | I have had mine. I had a very nice life. Give it to Lucia.", 'ana_close', '', 'warm']
            : ['ANA', "I can count, Doctor. | I'll stand at the back.", 'ana_close', '', 'calm'],
        ['TEO', 'Mama, no.', 'teo_ana', '', 'sad'],
        ['ANA', "I'm not dying, Teo. I'm standing at the back. | It's a completely different thing.", 'ana_close', '', 'stern'],
      ],
      next: 'end_14',
    },
    end_14: {
      amb: 'village_day',
      shot: 'itai_day_two',
      here: 'ROSA',
      lines: [
        ['ANA', 'Teo says a man held a gate. Who was he?', 'ana_day', '', 'calm'],
        ['ROSA', 'The accountant.', 'rosa_day', '', 'sad'],
        ['ANA', 'Then write it down for him. | Forty.', 'ana_day', '', 'stern'],
      ],
      end: {
        n: 14,
        title: 'The Right-Hand Column',
        text: (s) =>
          `There was not enough for everybody. Without Grant there would have been none. He held a gate with a broken bolt for as long as it takes an old plane to leave the ground. In Itai there is a page with his name on it, and in the right-hand column, one number. ${s.f.answered ? 'Vargas still calls on the radio. Rosa lets him talk to nobody.' : 'Rosa has written the time of a bus on the other side.'}`,
        fates: () => ({
          ROSA: 'Still flying. There is always one seat empty.',
          TEO: 'Home, with his mother. She stood at the back, and she lived.',
          SAM: 'Stayed in Itai until the fever had passed.',
          GRANT: 'Held the gate.',
          VARGAS: 'Had the bolt fixed.',
        }),
      },
    },
  },
  c1a2n: {
    c1a2n_late: {
      amb: 'night_chase',
      shot: 'yard_truck',
      fx: (s) => (s.f.rosaDead = true),
      lines: [
        ['GRANT', "They're in front of the plane. We can't... | Rosa, we can't get past that.", 'yard_grant_block', 'truck', 'afraid'],
        ['ROSA', "No. | But they've left the office open.", 'yard_rosa_block', '', 'stern'],
        ['TEO', "Where is she? Sam, where is she? I can't see her!", 'yard_plane', '', 'afraid'],
        ['ROSA@', "Teo. It's me. I'm on his radio.", 'radio_panel+night', 'radio', 'calm'],
        ['TEO', "Where are you? We're waiting! The lights are going out!", 'teo_yoke', '', 'afraid'],
        ['ROSA@', "I'm right behind you. Don't look round. | Is Sam in? Is the box in?", 'radio_panel+night', '', 'calm'],
        ['TEO', "Two straps. | Rosa, I'm in your seat.", 'teo_yoke', '', 'afraid'],
        ['ROSA@', "I know you are. Push the black lever. All the way. | You've watched me do it four thousand times.", 'radio_panel+night', 'engine_start', 'warm'],
      ],
      next: 'c1a2n_up',
    },
    c1a2n_up: {
      here: 'TEO SAM',
      amb: 'cockpit',
      shot: 'teo_yoke',
      lines: [
        ['ROSA@', "What does the dial say?", 'radio_panel+night', 'radio', 'calm'],
        ['TEO', "Forty. Fifty. It says fifty!", 'teo_yoke', '', 'afraid'],
        ['ROSA@', "That one lies. Hit it.", 'radio_panel+night', '', 'sly'],
        ['TEO', 'Sixty!', 'teo_yoke', 'metal', 'shock'],
        ['ROSA@', 'Now pull. Gently. Like you\'re taking something from a baby.', 'radio_panel+night', '', 'warm'],
        ['TEO', "...I'm up. Rosa, I'm up. I did it! | Did you see?", 'plane_night', '', 'warm'],
        ['ROSA@', "I saw. | It was beautiful.", 'radio_panel+night', 'radio', 'warm'],
        ['ROSA@', 'Follow the river. Land when you can see the grass, and not before. | Somebody\'s at the door, Teo. I have to go.', 'radio_panel+night', 'radio', 'calm'],
        ['TEO', 'Rosa? | Rosa?', 'teo_yoke', 'static', 'afraid'],
      ],
      next: 'c1a2n_itai',
    },
    c1a2n_itai: {
      card: { title: 'When You Can See the Grass', when: 'Day 2, 6:10 in the morning', where: 'Above Itai', goal: 'Land it', cost: 9 },
      amb: 'cockpit',
      shot: 'teo_yoke+dawn',
      lines: [
        ['SAM', 'We have been round nine times. | It is light enough now, Teo.', 'sam_copilot', '', 'calm'],
        ['TEO', 'She said not before.', 'teo_yoke+dawn', '', 'afraid'],
        ['SAM', 'It is not before.', 'sam_copilot', '', 'warm'],
        ['TEO', "Not the nose first. Not the nose first. Not the nose...", 'teo_yoke+dawn', 'crash_soft', 'afraid'],
        ['ANA', "That was a terrible landing. What's the matter with Rosa? | ...Teo? Why are you getting out on that side?", 'ana_close', '', 'worry'],
        ['TEO', "She said she was right behind me.", 'teo_ana', '', 'sad'],
        ['SAM', 'How many, Ana?', 'sam_itai', '', 'sad'],
        ['ANA', 'Three, in the night. | We heard you going round. We thought it was a dream.', 'ana_close', '', 'sad'],
        (s) => s.f.motherFirst && ['TEO', "Rosa said the first one's yours. | It's an order. It's her plane.", 'teo_ana', '', 'sad'],
      ],
      next: 'end_2',
    },
    end_2: {
      amb: 'tower',
      shot: 'tower',
      here: '',
      lines: [
        ['LUZ', "There's a form. It wants to know what time the Gull arrived.", 'tower', 'paper', 'tired'],
        ['LUZ', "Late. | I'm just going to write late.", 'luz_close', '', 'sad'],
      ],
      end: {
        n: 2,
        title: 'Time of Arrival',
        text: () =>
          'Teo flew round in the dark for nine hours, because she had told him not to land until he could see the grass. It was too late for three of them, and in time for everybody else. The form had one line for the pilot’s name. Luz thought about that for a long time, and then she wrote both.',
        fates: () => ({
          ROSA: 'Talked him all the way up. She never came out of the mine.',
          TEO: 'Flies the Gull. He still hits the dial.',
          SAM: 'Back at work. He sits on the right, and holds the map.',
          GRANT: 'Was with her. That is all anybody knows.',
          VARGAS: 'Still having his coffee at eight.',
        }),
      },
    },
  },

  // ---------- through the storm ----------
  c1b: {
    c1b_in: {
      card: { title: 'Through It', when: 'Day 1, 10:50 in the morning', where: 'Inside the storm', goal: 'One hour', cost: 1 },
      amb: 'storm',
      shot: 'storm_cockpit',
      lines: [
        ['ROSA', 'Nobody talk to me unless something falls off.', 'rosa_yoke', 'thunder', 'stern'],
        ['TEO', 'Something fell off!', 'teo_window', 'metal', 'afraid'],
        ['ROSA', 'Something we need?', 'rosa_yoke', '', 'worry'],
        ['VARGAS@', 'I can hear your engine, Captain. It does not sound happy. | The lights are still on.', 'radio_panel', 'radio', 'warm'],
      ],
      choice: {
        ask: 'Vargas is still talking.',
        options: [
          { t: 'Turn the radio off.', fx: (s) => (s.f.radioOff = true), note: 'Luz cannot hear you now either.', after: 'You turned the radio off, and with it the only person who knew where you were.', to: 'c1b_off' },
          { t: 'Let him talk.', note: 'It gives everybody something to hate.', after: 'You left the radio on, and let Vargas keep you company through the storm.', to: 'c1b_talk' },
        ],
      },
    },
    c1b_off: {
      amb: 'storm',
      shot: 'radio_panel',
      lines: [
        ['ROSA', 'There. | Now it\'s only the weather that wants to kill us.', 'rosa_yoke', 'radio_off', 'sly'],
        ['TEO', "And Luz? How's Luz going to find us?", 'teo_low_cabin', '', 'worry'],
      ],
      next: 'c1b_weight',
    },
    c1b_talk: {
      amb: 'storm',
      shot: 'radio_panel',
      lines: [
        ['VARGAS@', 'I once knew a pilot who flew through one of these. I sent flowers.', 'radio_panel', 'radio', 'calm'],
        ['TEO', "I'm going to land on his house.", 'teo_window', '', 'angry'],
      ],
      next: 'c1b_weight',
    },
    c1b_weight: {
      amb: 'storm',
      shot: 'storm_cockpit',
      lines: [
        ['TEO', "That's two strips of tape. | There's one. There's just the one.", 'teo_low_cabin', 'creak', 'afraid'],
        ['ROSA', "She's going down. I'm pulling up, and she's going down. We're too heavy.", 'rosa_yoke', 'alarm', 'worry'],
        ['SAM', 'There are only three of us!', 'sam_copilot', '', 'afraid'],
        ['TEO', "There's my tools. All my tools. And there's the spare fuel.", 'teo_low_cabin', '', 'worry'],
      ],
      choice: {
        ask: 'What goes out of the door?',
        options: [
          { t: "Teo's tools.", fx: (s) => (s.f.toolsGone = true), note: 'He throws them himself. He says goodbye to one of them.', after: "You threw Teo's tools out into the storm.", to: 'c1b_tools' },
          { t: 'The spare fuel.', fx: (s) => (s.f.fuelGone = true), note: 'There is no going round again now.', after: 'You threw out the spare fuel, and with it any second try.', to: 'c1b_fuel' },
        ],
      },
    },
    c1b_tools: {
      amb: 'storm',
      shot: 'teo_low_cabin',
      lines: [
        ['TEO', "That was my good wrench. | My uncle Beto gave me that wrench.", 'teo_low_cabin', 'metal', 'sad'],
        ['ROSA', 'The one the catfish ate?', 'rosa_yoke', '', 'worry'],
        ['TEO', "He gave it to me before.", 'teo_low_cabin', '', 'sad'],
      ],
      next: 'c1b_down',
    },
    c1b_fuel: {
      amb: 'storm',
      shot: 'teo_low_cabin',
      lines: [
        ['SAM', "That was how we were getting home, wasn't it?", 'sam_copilot', 'metal', 'worry'],
        ['ROSA', "One thing at a time.", 'rosa_yoke', '', 'stern'],
      ],
      next: 'c1b_down',
    },
    c1b_down: {
      amb: 'storm',
      shot: 'engine_smoke',
      lines: [
        ['TEO', "Rosa, the engine. That's smoke!", 'engine_smoke', 'engine_cough', 'afraid'],
        ['ROSA', "That's the last of the tape. | Look for something flat. Anything flat!", 'rosa_yoke', 'alarm', 'stern'],
        ['SAM', 'There! In the river. That is stones. A long, thin island of stones!', 'bar_below', '', 'afraid'],
        ['TEO', "I've got the box. I've got it. I've got my arms right round it.", 'teo_holds_cooler', '', 'afraid'],
      ],
      action: {
        kind: 'pull',
        label: 'Pull up!',
        shot: 'rosa_yoke',
        ms: 6000,
        stakes: ['The right side hits first', 'She comes down flat'],
        need: 0.55,
        ok: 'c1b1_bar',
        fail: 'c1b2_bar',
        okNote: 'Flat. Stones, and noise, and then no noise.',
        failNote: 'The right wing goes into the stones.',
        after: (s) => (s.f.teoDead ? 'The right side of the plane hit first, and Teo was sitting on the right.' : 'You brought the Gull down flat on an island of stones.'),
      },
    },
  },
  c1b1: {
    c1b1_bar: {
      amb: 'river_flood',
      shot: 'gull_bar_rain',
      lines: [
        ['ROSA', 'Teo?', 'bar_rosa', 'crash_soft', 'afraid'],
        ['TEO', "Here. | The box is here. I'm here.", 'bar_teo', '', 'tired'],
        ['SAM', 'I am also here. If anybody would like to know.', 'bar_sam', '', 'sly'],
        ['ROSA', "She isn't going anywhere. That's the end of the engine. | Four bends down to Itai.", 'bar_rosa', '', 'worry'],
        ['TEO', 'Five. You always forget the small one.', 'bar_teo', '', 'worry'],
        ['SAM', 'The river is all over the forest. We cannot walk through that until it goes down.', 'bar_sam', '', 'sad'],
        ['ROSA', 'Then we walk when it goes down.', 'bar_rosa', '', 'stern'],
      ],
      next: 'c1b1_itai',
    },
    c1b1_itai: {
      card: { title: 'Five Bends', when: 'Day 3, 9:30 in the morning', where: 'Itai', goal: 'Save who you can', cost: 47 },
      amb: 'village_day',
      shot: 'itai_landed',
      lines: [
        ['TEO', "Mama! We've got it. Look, we've got it!", 'teo_ana', '', 'warm'],
        ['ANA', "They said on Sunday that you were coming. We listened for you. | We listened all of Monday.", 'ana_close', '', 'tired'],
        ['SAM', "Four degrees. We carried it over our heads, and it's still four degrees.", 'cooler_itai', 'latch', 'tired'],
        ['ANA', 'Then you had better be quick. | There were eleven children. There are seven.', 'ana_close', '', 'sad'],
        ['SAM', 'Children first, then the old ones, then everybody else. One line, please.', 'clinic_line', '', 'sad'],
        (s) => s.f.motherFirst && ['ANA', "I'm not going first. I don't care who promised it.", 'ana_close', '', 'stern'],
        ['ANA', 'Was it just the three of you?', 'ana_close', '', 'calm'],
        ['ROSA', '...Yes. | Just the three of us.', 'rosa_itai', '', 'sad'],
      ],
      next: 'end_29',
    },
    end_29: {
      amb: 'airstrip',
      shot: 'strip_brito',
      here: 'ROSA',
      lines: [
        ['BRITO', 'Good morning. There was a man here once, in a light suit. Señor Vargas would like to know if you ever saw him.', 'strip_brito_close', 'car_door', 'calm'],
        ['ROSA', "I fly medicine. | That's all I've seen.", 'strip_brito_rosa', '', 'tired'],
      ],
      end: {
        n: 29,
        title: 'Business as Usual',
        text: (s) =>
          `Four of the children did not live. The mine is open. Nobody ever found the man in the light suit. The only people who ask are the ones who know. Once a month Brito comes to hear Rosa say that she never saw him. ${s.f.saidIt ? 'Teo said it out loud, once. He has not said it since.' : 'She says it better every time.'}`,
        fates: (s) => ({
          ROSA: s.f.fuelGone ? 'Still flying. She carries twice the fuel now.' : 'Still flying. Still broke.',
          TEO: s.f.toolsGone ? 'Home, with his mother. Rosa bought him a new wrench. It is not the same.' : 'Home, with his mother.',
          SAM: 'Back at work. He asks Rosa how she is, and waits for the answer.',
          GRANT: 'Left on the airstrip.',
          VARGAS: 'Still having his coffee at eight.',
        }),
      },
    },
  },
  c1b2: {
    c1b2_bar: {
      amb: 'river_flood',
      shot: 'gull_bar_broken',
      fx: (s) => (s.f.teoDead = true),
      lines: [
        ['ROSA', 'Teo?', 'bar_rosa', 'crash_hard', 'afraid'],
        ['TEO', "The box is fine. | I had it the whole time.", 'bar_teo_down', '', 'tired'],
        ['SAM', "Don't move him. Rosa. Come round here, and hold his hand.", 'bar_sam_down', '', 'sad'],
        ['TEO', 'Is it bad? Sam?', 'bar_teo_down', '', 'afraid'],
        ['SAM', 'You did everything right.', 'bar_sam_down', '', 'sad'],
        ['TEO', "That's not what I asked.", 'bar_teo_down', '', 'sly'],
        (s) =>
          s.f.toldTeo
            ? ['TEO', "Don't let the bank have her. | She only needs a wing.", 'bar_teo_down', '', 'tired']
            : ['TEO', 'I read the letter from the bank, you know. | You\'re really bad at hiding things.', 'bar_teo_down', '', 'tired'],
        ['ROSA', "I'm going to fix her, and you're going to tell me I'm doing it wrong.", 'bar_rosa_down', '', 'sad'],
        ['TEO', "You always forget the small bend. | It's five. It's not four.", 'bar_teo_down', '', 'tired'],
        ['ROSA', 'Five.', 'bar_rosa_down', '', 'sad'],
        ['ROSA', 'Teo?', 'bar_rosa_down', '', 'afraid'],
      ],
      next: 'c1b2_itai',
    },
    c1b2_itai: {
      card: { title: 'Five Bends', when: 'Day 3, 9:30 in the morning', where: 'Itai', goal: 'Save who you can', cost: 47 },
      here: 'ROSA SAM',
      amb: 'village_day',
      shot: 'itai_landed',
      lines: [
        ['ANA', "I can see two. | I can see two of you.", 'ana_close', '', 'afraid'],
        ['ROSA', 'Ana.', 'rosa_itai', '', 'sad'],
        ['ANA', "He's behind you. He's tying up the boat. | He's always the last one, he's always...", 'ana_close', '', 'sad'],
        ['ROSA', "He had the seat on the right. He had the box in his arms. | It hasn't got a scratch on it.", 'rosa_itai', '', 'sad'],
        ['ANA', 'Then give it to the doctor. | There are people waiting.', 'ana_close', '', 'sad'],
        ['SAM', 'Children first, then the old ones, then everybody else. One line, please.', 'clinic_line', '', 'sad'],
      ],
      next: 'end_5',
    },
    end_5: {
      amb: 'village_day',
      shot: 'itai_day_two',
      here: 'ROSA',
      lines: [
        ['ROSA', 'It worked for most of them.', 'rosa_day', '', 'sad'],
        ['ANA', "I know which ones, Rosa. | I know all of them. Sit down.", 'ana_day', '', 'tired'],
      ],
      end: {
        n: 5,
        title: 'Number Nine',
        text: () =>
          'It came two days late, and there was not a scratch on the box. Teo had held it the whole way down. His mother washed the red shirt with the nine on it, folded it, and gave it to the first boy it would fit. He is seven. He says that he is going to be a pilot.',
        fates: () => ({
          ROSA: 'Never asks anybody to sit on the right.',
          TEO: 'Died on the stones, five bends from home.',
          SAM: 'Stayed in Itai until the fever had passed.',
          GRANT: 'Left on the airstrip.',
          VARGAS: 'Still having his coffee at eight.',
        }),
      },
    },
  },

  // ---------- turn back ----------
  c2: {
    c2_turn: {
      card: { title: 'One Pass', when: 'Day 1, 9:20 in the morning', where: 'Coming back to Puerto Lume', goal: 'Get him, and do not stop', cost: 1 },
      amb: 'cockpit',
      shot: 'plane_turns',
      lines: [
        ['ROSA', "I'm not stopping. If I stop, they've got four of us and a box. | I'll put the wheels down, and I'll keep rolling.", 'rosa_flying', 'engine_cough', 'stern'],
        ['TEO', "Like the winch. | Only sideways.", 'teo_window', '', 'worry'],
        ['ROSA', '...Yes. Like the winch.', 'rosa_flying', '', 'sad'],
        ['SAM', 'He has got away from them! He is running down the middle of the runway!', 'strip_below_run', '', 'shock'],
        ['ROSA', 'Then somebody has to be at that door.', 'rosa_flying', '', 'stern'],
      ],
      choice: {
        ask: 'Somebody has to lean out, and catch him.',
        options: [
          { t: 'Sam. He is the strongest.', fx: (s) => (s.f.samDoor = true), note: 'He takes his glasses off, and gives them to Teo.', after: 'You put Sam at the open door.', to: 'c2_sam' },
          { t: 'Teo. He is the quickest.', fx: (s) => (s.f.teoDoor = true), note: 'Sam holds on to his belt with both hands.', after: 'You put Teo at the open door, with Sam holding his belt.', to: 'c2_teo' },
        ],
      },
    },
    c2_sam: {
      amb: 'cockpit',
      shot: 'door_sam',
      lines: [
        ['SAM', 'Hold these. If I drop them, I cannot read the labels.', 'door_sam', '', 'worry'],
        ['TEO', 'Lean out more! He\'s on your left. Your other left!', 'door_teo', '', 'afraid'],
      ],
      next: 'c2_pass',
    },
    c2_teo: {
      amb: 'cockpit',
      shot: 'door_teo',
      lines: [
        ['TEO', "Don't let go of my belt. | It's a very old belt.", 'door_teo', '', 'afraid'],
        ['SAM', 'I have you. I have delivered bigger babies than you.', 'door_sam', '', 'stern'],
      ],
      next: 'c2_pass',
    },
    c2_pass: {
      amb: 'airstrip_wind',
      shot: 'pass_wide',
      lines: [
        ['ROSA', "Wheels down. Rolling. | I can give you ten seconds!", 'rosa_flying', 'truck', 'stern'],
        ['GRANT', "You came back! Why did you come back?", 'pass_grant', '', 'shock'],
        ['TEO', 'Run now! Talk later!', 'door_teo', '', 'angry'],
        ['BRITO', 'Stop the plane, please! | Please!', 'pass_brito', 'shots', 'stern'],
        ['GRANT', "Take the case! Take the... I can't reach!", 'pass_grant', '', 'afraid'],
      ],
      action: {
        kind: 'pull',
        label: 'Pull him in!',
        shot: 'pass_reach',
        ms: 6500,
        stakes: ['His hand slips', 'You have him'],
        need: 0.55,
        ok: 'c2a_in',
        fail: 'c2b_slip',
        okNote: 'You have him by the collar.',
        failNote: 'You have his sleeve. Only his sleeve.',
        after: (s) => (s.f.grantDead ? 'You had Grant by the sleeve, and he slipped.' : 'You pulled Grant into a moving plane by his collar.'),
      },
    },
  },
  c2a: {
    c2a_in: {
      here: 'ROSA TEO SAM GRANT',
      amb: 'cockpit',
      shot: 'cabin_wide',
      lines: [
        ['TEO', "We got him! Rosa, go, go, we got him!", 'cabin_wide', 'engine_start', 'shock'],
        ['GRANT', 'I still have the case. | I don\'t know why I still have the case.', 'grant_nervous_seat', '', 'tired'],
        ['ROSA', 'You owe me for a ticket, Mr. Holloway.', 'rosa_flying', '', 'warm'],
        ['TEO', "He was never going to make it, and then he... | Sam? Why are you sitting on the floor?", 'teo_window', '', 'worry'],
      ],
      next: 'c2a_nothing',
    },
    c2a_nothing: {
      card: { title: 'Sam Says It Is Nothing', when: 'Day 1, 9:40 in the morning', where: 'Above the Serpa', goal: 'Look at him', cost: 1 },
      amb: 'cockpit',
      shot: 'sam_floor',
      lines: [
        ['SAM', "It's nothing. | Fly the plane.", 'sam_floor', '', 'calm'],
        ['TEO', "That's not nothing. That's your whole shirt.", 'teo_sam_floor', '', 'afraid'],
        ['SAM', 'It went through me, and then it went through the lid. | I am more worried about the lid.', 'sam_floor', '', 'tired'],
        ['TEO~', "Six degrees. | It was four when we took off.", 'cooler_shot_six', '', 'afraid'],
      ],
      choice: {
        ask: 'What do you ask him?',
        options: [
          { t: '"How bad is it? The truth."', fx: (s) => (s.f.askedTruth = true), note: 'He gives you a doctor\'s answer. It has a number in it.', after: 'You asked Sam for the truth, and he gave you a number.', to: 'c2a_truth' },
          { t: '"What can we do for you?"', fx: (s) => (s.f.askedHelp = true), note: 'He thinks about it. He asks for a pencil.', after: 'You asked Sam what he needed, and he asked for a pencil.', to: 'c2a_help' },
        ],
      },
    },
    c2a_truth: {
      amb: 'cockpit',
      shot: 'sam_floor',
      lines: [
        ['ROSA', 'How bad is it, Sam? The truth.', 'rosa_flying', '', 'stern'],
        ['SAM', 'In a hospital, inside an hour? I will be very boring about it for the rest of my life. | Anywhere else, about three.', 'sam_floor', '', 'calm'],
        ['TEO', 'Three what?', 'teo_sam_floor', '', 'worry'],
        ['SAM', 'Three hours, Teo.', 'sam_floor', '', 'sad'],
      ],
      next: 'c2a_sorry',
    },
    c2a_help: {
      amb: 'cockpit',
      shot: 'sam_floor',
      lines: [
        ['ROSA', 'What can we do for you, Sam?', 'rosa_flying', '', 'worry'],
        ['SAM', 'Find me a pencil. I have to write down the doses. | The small ones get half.', 'sam_floor', '', 'calm'],
        ['TEO', 'Why do you have to write it down? You know it.', 'teo_sam_floor', '', 'afraid'],
        ['SAM', 'Yes. | I know it.', 'sam_floor', '', 'sad'],
      ],
      next: 'c2a_sorry',
    },
    c2a_sorry: {
      amb: 'cockpit',
      shot: 'grant_nervous_seat',
      lines: [
        ['GRANT~', "That was for me. He was standing in the door because of me. | Say something. Say anything.", 'grant_nervous_seat', '', 'sad'],
      ],
      choice: {
        ask: 'What does Grant do?',
        options: [
          { t: 'Say sorry.', fx: (s) => (s.f.saidSorry = true), note: 'Sam has heard it said a lot worse.', after: 'You had Grant say sorry to Sam, and mean it.', to: 'c2a_said' },
          { t: 'Hold the hole shut.', fx: (s) => (s.f.heldLid = true), note: 'His good jacket goes round the lid. He keeps both hands on it.', after: 'You had Grant say nothing, and hold the hole in the box shut with both hands.', to: 'c2a_held' },
        ],
      },
    },
    c2a_said: {
      amb: 'cockpit',
      shot: 'grant_sam_floor',
      lines: [
        ['GRANT', "I'm sorry. I'm so sorry. | I'm not even a geologist.", 'grant_sam_floor', '', 'sad'],
        ['SAM', "Nobody thought you were a geologist.", 'sam_floor', '', 'sly'],
      ],
      next: 'c2a_fork',
    },
    c2a_held: {
      amb: 'cockpit',
      shot: 'grant_sam_floor',
      lines: [
        ['SAM', "That's good. Both hands. | You would have made a decent nurse, Mr. Holloway.", 'sam_floor', '', 'warm'],
        ['GRANT', 'It would have been cheaper.', 'grant_sam_floor', '', 'sad'],
      ],
      next: 'c2a_fork',
    },
    c2a_fork: {
      amb: 'cockpit',
      shot: 'rosa_flying',
      lines: [
        ['ROSA', "Santa Rita has a hospital. Fifty minutes, back the way we came. | Itai's two hours, and there's nobody there but him.", 'rosa_flying', '', 'worry'],
        ['SAM', 'And the box loses a degree every half an hour. | It is not a hard sum, Rosa. Fly on.', 'sam_floor', '', 'stern'],
        ['TEO', "We don't know how to do it! If you're... | We don't know how to do it without you.", 'teo_sam_floor', '', 'afraid'],
        ['SAM', 'You have two hours. I will teach you.', 'sam_floor', '', 'warm'],
        ['ROSA~', "I had her by the wrist. | I've got him now, and I've still got to let go of one of them.", 'rosa_flying', '', 'sad'],
      ],
      choice: {
        ask: 'You cannot reach both of them in time.',
        options: [
          { t: 'Turn for the hospital.', note: 'Sam says your name once. Then he stops.', after: 'You turned for the hospital, and saved Sam instead of the box.', to: 'c2a1_hospital' },
          { t: 'Do what he says. Fly on to Itai.', note: 'He holds up a needle. "This end," he says.', after: 'You did what Sam asked you to do, and flew on.', to: 'c2a2_teach' },
        ],
      },
    },
  },
  c2a1: {
    c2a1_hospital: {
      amb: 'cockpit',
      shot: 'sam_floor',
      lines: [
        ['SAM', 'Rosa. | Turn it round.', 'sam_floor', '', 'stern'],
        ['ROSA', "It's my plane.", 'rosa_flying', '', 'stern'],
        ['SAM', "There are eleven of them!", 'sam_floor', '', 'angry'],
        ['ROSA', "And there's one of you, and you're here. | Shut up, Sam. Please.", 'rosa_flying', '', 'sad'],
      ],
      next: 'c2a1_corridor',
    },
    c2a1_corridor: {
      card: { title: 'Santa Rita', when: 'Day 1, 7:00 in the evening', where: 'A hospital corridor', goal: 'Wait', cost: 9 },
      here: 'ROSA TEO GRANT',
      amb: 'tower_rain',
      shot: 'corridor_wide',
      fx: (s) => (s.f.coolerLost = 'warm'),
      lines: [
        ['TEO', 'They said they have a refrigerator. They said they\'d look for the key.', 'corridor_teo', '', 'worry'],
        ['ROSA', 'When was that?', 'corridor_rosa', '', 'tired'],
        ['TEO', 'Twelve o\'clock.', 'corridor_teo', '', 'sad'],
        ['GRANT', "Nineteen. | It says nineteen now.", 'cooler_corridor', '', 'sad'],
        ['ROSA', 'The storm closed the river at eleven. Nobody could have flown back. | I keep telling myself that.', 'corridor_rosa', '', 'sad'],
        ['GRANT', 'Is it true?', 'corridor_grant', '', 'worry'],
        ['ROSA', "It's true. | It doesn't help.", 'corridor_rosa', '', 'sad'],
        ['TEO', "They're coming out. She's smiling. Rosa, the doctor's smiling. | He's alive. Sam's alive!", 'corridor_teo', 'steps', 'shock'],
        ['TEO', "...Who's going to tell him?", 'corridor_teo', '', 'sad'],
      ],
      next: 'end_30',
    },
    end_30: {
      amb: 'airstrip',
      shot: 'strip_sam_two',
      here: 'ROSA SAM',
      lines: [
        ['ROSA', "I don't fly the Serpa any more.", 'strip_rosa_sam', '', 'tired'],
        ['SAM', 'Because of the weather?', 'strip_sam_two', '', 'sad'],
        ['ROSA', "That's what I tell people.", 'strip_rosa_sam', '', 'sad'],
      ],
      end: {
        n: 30,
        title: 'The Weather',
        text: (s) =>
          `Sam lived, and the vaccine did not. He has never said that Rosa chose wrong. He has never said that she chose right, either. ${s.f.askedHelp ? 'He still has the piece of paper with the doses on it. The small ones get half.' : 'He is very boring about it, just as he promised.'} The fever comes back every rainy season. So does Vargas. He has bought a second truck.`,
        fates: (s) => ({
          ROSA: 'Flies tourists along the coast.',
          TEO: 'Walked home from Santa Rita. It took him six days.',
          SAM: 'Alive. Back at work in Itai.',
          GRANT: s.f.saidSorry ? 'Gave the ledger to a policeman, who lost it. Writes to Sam every month.' : 'Gave the ledger to a policeman, who lost it. Carries boxes at the hospital.',
          VARGAS: 'Still having his coffee at eight.',
        }),
      },
    },
  },
  c2a2: {
    c2a2_teach: {
      card: { title: 'This End', when: 'Day 1, 10:15 in the morning', where: 'Above the Serpa', goal: 'Learn it before he stops', cost: 1 },
      amb: 'cockpit',
      shot: 'teo_sam_floor',
      lines: [
        ['SAM', 'You hold it like a pencil. Not like a knife. Nobody has done anything wrong.', 'sam_floor', '', 'warm'],
        ['TEO', 'Like a pencil.', 'teo_sam_floor', '', 'afraid'],
        ['SAM', 'The arm, here. In, and slowly, and out. Then you tell them that they were brave. | That part is not optional.', 'sam_floor', '', 'calm'],
        ['GRANT', "I'm writing it down. Children under ten, half. | What if they cry?", 'grant_sam_floor', '', 'worry'],
        ['SAM', 'Then you say something stupid. I usually sneeze.', 'sam_floor', '', 'sly'],
        ['ROSA', "Edge of the storm. I'm going right underneath it. | Sam? Keep talking.", 'rosa_flying', 'thunder', 'worry'],
        ['SAM', 'I had a daughter. Did I ever say? Adaeze. | It was this same fever. The truck with the medicine never came.', 'sam_floor', '', 'tired'],
        ['ROSA', "You're on the truck, Sam. | You're the truck.", 'rosa_flying', '', 'sad'],
        ['SAM', "Oh. | That's very good. I had not thought of that.", 'sam_floor', '', 'warm'],
        ['TEO', 'Say the part about the elbow again. | Sam? Say it again.', 'teo_sam_floor', '', 'afraid'],
      ],
      next: 'c2a2_itai',
    },
    c2a2_itai: {
      card: { title: 'Itai', when: 'Day 1, 12:20 at noon', where: 'A village on the river', goal: 'Do it the way he said', cost: 2 },
      here: 'ROSA TEO GRANT',
      amb: 'village_day',
      shot: 'itai_landed',
      fx: (s) => ((s.f.coolerCracked = true), (s.f.samDead = true)),
      lines: [
        ['ANA', 'Where is the doctor?', 'ana_close', '', 'worry'],
        ['ROSA', "In the plane. | He's in the plane, Ana. He got here.", 'rosa_itai', '', 'sad'],
        ['TEO', 'Nine degrees. He said nine is the end of it. | He said to go fast, and not to stop and count.', 'cooler_late', 'latch', 'afraid'],
        (s) =>
          s.f.motherFirst
            ? ['ANA', "I'll go first. You need somebody to practice on. | That's the only reason.", 'ana_close', '', 'stern']
            : ['ANA', 'Do me first. You need somebody to practice on. | I\'ve had worse from chickens.', 'ana_close', '', 'stern'],
        ['TEO', 'Like a pencil. In, and slowly, and out. | You were brave.', 'teo_ana', '', 'sad'],
        ['ANA', 'So were you.', 'ana_close', '', 'sad'],
        ['GRANT', 'Achoo. | ...I\'m sorry. He said it helps.', 'grant_itai', '', 'sad'],
      ],
      next: 'end_8',
    },
    end_8: {
      amb: 'village_day',
      shot: 'itai_day_teo',
      here: 'ROSA TEO',
      lines: [
        ['ROSA', 'Forty. | I keep counting, and it keeps being forty.', 'rosa_day_teo', '', 'tired'],
        ['TEO', "He'd tell you to stop counting.", 'teo_day', '', 'sad'],
        ['ROSA', "He'd tell me to eat something.", 'rosa_day_teo', '', 'warm'],
      ],
      end: {
        n: 8,
        title: 'Forty',
        text: (s) =>
          `Sam died before the wheels touched the grass. The box went warm in the middle of the afternoon, and by then a pilot, a boy and an accountant had saved forty people out of sixty. ${s.f.askedTruth ? 'He had said three hours. He had been generous.' : 'They used a piece of paper with his handwriting on it, and it is in a frame now.'} Children in Itai still sneeze when they see a needle.`,
        fates: () => ({
          ROSA: 'Learned to give an injection properly.',
          TEO: 'Training to be a nurse. He holds it like a pencil.',
          SAM: 'Died in the plane, still teaching.',
          GRANT: 'Told a court everything, and changed his name. To Samuel.',
          VARGAS: 'In prison.',
        }),
      },
    },
  },
  c2b: {
    c2b_slip: {
      amb: 'airstrip_wind',
      shot: 'pass_reach',
      fx: (s) => (s.f.grantDead = true),
      lines: [
        ['GRANT', "I can't. I can't, I can't...", 'pass_reach', 'fall_crash', 'afraid'],
        ['TEO', "He's on the wing! He's holding on to the wing! Rosa, don't...", 'pass_wing', '', 'afraid'],
        ['BRITO', 'I have him. | Let them go. I have him.', 'pass_taken', '', 'calm'],
        ['ROSA', 'Do you have him? Sam! Do you have him?', 'rosa_flying', '', 'stern'],
        ['SAM', "I have his sleeve. | Rosa, I only have his sleeve.", 'door_sam', '', 'sad'],
        ['TEO', "That's fuel. That's fuel, all down the side. They hit the tank!", 'teo_window', 'shots', 'afraid'],
      ],
      choice: {
        ask: 'The trees are coming. Rosa has one second to turn her head.',
        options: [
          { t: 'Look back.', fx: (s) => (s.f.lookedBack = true), note: 'He is standing between two men. He is not waving.', after: 'You looked back at Grant, and saw him looking at you.', to: 'c2b_look' },
          { t: 'Do not look back.', note: 'You see it anyway. You will see it for years.', after: 'You did not look back at Grant.', to: 'c2b_nolook' },
        ],
      },
    },
    c2b_look: {
      amb: 'cockpit',
      shot: 'strip_below_taken',
      lines: [
        ['ROSA', 'He nodded. | Why did he nod?', 'strip_below_taken', '', 'sad'],
        ['SAM', "I think he was saying it was all right.", 'sam_copilot', '', 'sad'],
        ['ROSA', "It wasn't.", 'rosa_flying', '', 'sad'],
      ],
      next: 'c2b_river',
    },
    c2b_nolook: {
      amb: 'cockpit',
      shot: 'rosa_flying',
      lines: [
        ['TEO', "Don't you want to know?", 'teo_window', '', 'worry'],
        ['ROSA', "I know. | I had her by the wrist, and I looked. I'm not looking again.", 'rosa_flying', '', 'sad'],
      ],
      next: 'c2b_river',
    },
    c2b_river: {
      card: { title: 'Half a Tank', when: 'Day 1, 11:30 in the morning', where: 'A gravel bar on the Serpa', goal: 'Close the hole', cost: 3 },
      amb: 'river_calm',
      shot: 'gull_bar_rain',
      lines: [
        ['TEO', "I can close it. I've got rubber, I've got wire. | I can't do it fast.", 'bar_teo', 'metal', 'worry'],
        ['ROSA', 'How long is not fast?', 'bar_rosa', '', 'worry'],
        ['TEO', 'Dark. It\'ll be dark. | And then you can\'t see to take off.', 'bar_teo', '', 'sad'],
        ['SAM', 'If we had not gone back, we would be there now.', 'bar_sam', '', 'sad'],
        ['ROSA', 'Are you saying we shouldn\'t have?', 'bar_rosa', '', 'stern'],
        ['SAM', "No. | I'm only saying it. Somebody had to say it, and now it's been said.", 'bar_sam', '', 'sad'],
      ],
      next: 'c2b_itai',
    },
    c2b_itai: {
      card: { title: 'Itai', when: 'Day 2, 6:20 in the morning', where: 'A village on the river', goal: 'Save who you can', cost: 19 },
      amb: 'village_day',
      shot: 'itai_landed',
      lines: [
        ['ANA', "That's the worst I've ever heard that engine.", 'ana_close', 'engine_cough', 'tired'],
        ['TEO', "It's mostly wire, Mama. | Are you all right? Who's all right?", 'teo_ana', '', 'worry'],
        ['ANA', 'Most of us. | Not the Morales twins.', 'ana_close', '', 'sad'],
        ['SAM', "Four degrees. | It's still four degrees.", 'cooler_itai', 'latch', 'sad'],
        ['SAM', 'Children first, then the old ones, then everybody else. One line, please.', 'clinic_line', '', 'sad'],
        (s) => s.f.motherFirst && ['ANA', "I'm not going first. I don't care who promised it.", 'ana_close', '', 'stern'],
        ['ANA', 'What kept you, Rosa?', 'ana_close', '', 'calm'],
        ['ROSA', 'A man wanted a seat.', 'rosa_itai', '', 'sad'],
      ],
      next: 'end_17',
    },
    end_17: {
      amb: 'river_calm',
      shot: 'bank_two',
      here: 'ROSA TEO',
      lines: [
        ['ROSA', 'I see him sometimes. When the water is flat.', 'bank_rosa', '', 'sad'],
        ['TEO', 'What does he say?', 'bank_teo', '', 'worry'],
        ['ROSA', "He says he'd understand.", 'bank_rosa', '', 'sad'],
      ],
      end: {
        n: 17,
        title: 'When the Water Is Flat',
        text: (s) =>
          `You went back for a stranger, and it cost you a day, and you did not even get him. Two children died in the night. Rosa has done the sum many times. She was never any good with numbers. He was. ${s.f.lookedBack ? 'She remembers that he nodded.' : 'She never asked Sam what he saw from the door, and Sam has never offered.'}`,
        fates: (s) => ({
          ROSA: 'Still flying. She keeps a fourth seat bolted in.',
          TEO: 'Home, with his mother.',
          SAM: s.f.samDoor ? 'Back at work. He kept the sleeve.' : 'Back at work.',
          GRANT: 'Pulled off the wing. Found a week later.',
          VARGAS: 'Still having his coffee at eight.',
        }),
      },
    },
  },
};
