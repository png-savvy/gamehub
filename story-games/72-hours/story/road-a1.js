'use strict';
// Road A: "Take the money. No questions." This file: the flight, the crash, and everything after "Grab the vaccine."
// A part never joins another part: it has one way in. A smaller vote inside a part changes lines, wounds and the last words, never the road.

const crash = { title: 'The Crash', when: 'Day 1, 11:20 in the morning', where: 'Somewhere above the Serpa', goal: 'Get everyone down alive', cost: 2 };

module.exports = {
  // ---------- four aboard, into the storm ----------
  a: {
    a_cash: {
      amb: 'airstrip',
      shot: 'grant_cash',
      lines: [
        ['ROSA', 'Count it. And you sit where I put you.', 'rosa_takes_cash', '', 'stern'],
        ['GRANT', 'Anywhere. The floor is fine.', 'grant_relief', '', 'warm'],
        ['TEO', "He never asked where we're going.", 'teo_low', '', 'worry'],
        ['ROSA', "No. | He didn't.", 'rosa_takes_cash', '', 'worry'],
        ['LUZ@', "Rosa, it's moving faster than they said. I can see lightning over the Serpa.", 'storm_hills', 'thunder_far', 'worry'],
        ['ROSA', 'And if I wait?', 'rosa_radio', '', 'worry'],
        ['LUZ@', "Give it an hour and it might pass. Or it sits on top of you all day. | I don't know, Rosa. I'm sorry.", 'cockpit_radio', '', 'worry'],
        ['SAM', "The box doesn't stop counting while we wait.", 'cooler_display', '', 'worry'],
        ['GRANT', "I'd go. I mean, if anybody's asking me. | I'd go now.", 'grant_road', '', 'afraid'],
        ['ROSA', 'Then we go now. Everybody in. Teo, is the propeller clear?', 'rosa_cockpit_start', '', 'stern'],
        ['TEO', 'Clear!', 'teo_prop', '', 'stern'],
      ],
      next: 'a_air',
    },
    a_air: {
      amb: 'cockpit',
      shot: 'takeoff',
      fx: (s) => (s.hours -= 3),
      lines: [
        ['ROSA', "Come on. You've done this four thousand times.", 'takeoff', 'engine_start', 'warm'],
        ['TEO', 'See that bend? My uncle Beto went into the water right there. He said there was a catfish bigger than him.', 'teo_window', '', 'warm'],
        ['SAM', 'Was there?', 'cabin_wide', '', 'sly'],
        ['TEO', 'Nobody ever found him. | So my aunt says yes.', 'teo_window', '', 'sly'],
        ['SAM', 'Teo tells me you flew rescue helicopters. In the Air Force.', 'sam_copilot', '', 'warm'],
        ['ROSA', 'Teo tells everybody everything.', 'rosa_flying', '', 'stern'],
        ['SAM', 'He says you were the best they had. And then one day you stopped.', 'sam_copilot', '', 'warm'],
        ['ROSA', 'There was a flood on the coast. A girl on a roof. I had her by the wrist, and the winch jammed.', 'rosa_memory', '', 'sad'],
        ['ROSA', 'Eleven minutes. She had a little yellow watch. | I kept looking at it.', 'rosa_memory', '', 'sad'],
        ['SAM', 'Did you ever learn her name?', 'sam_copilot', '', 'sad'],
        ['ROSA', "Check your belt, Sam. It's going to get rough.", 'rosa_flying', '', 'stern'],
        ['GRANT', 'Can I ask how old this plane is?', 'grant_nervous_seat', '', 'worry'],
        ['ROSA', 'Which part?', 'rosa_flying', '', 'sly'],
        ['GRANT', 'If you cut north, up this valley, you save forty minutes. I looked at a map.', 'grant_map', '', 'calm'],
        ['ROSA', "That's gold country. They shoot at planes.", 'rosa_flying', '', 'stern'],
        ['GRANT', 'Forty minutes is a lot, though. For the vaccine, I mean.', 'grant_map', '', 'worry'],
        ['SAM', "I don't like who is saying it. But it is a lot.", 'cabin_wide', '', 'worry'],
        ['TEO', 'Rosa. He had that valley circled before he got on.', 'teo_window', '', 'stern'],
      ],
      choice: {
        ask: 'Grant wants to cut north over the valley.',
        options: [
          {
            t: 'Take the shortcut.',
            fx: (s) => ((s.hours += 1), (s.f.overMine = true)),
            note: 'You save an hour. The mine sees you go over.',
            after: 'You took the shortcut, and saw the mine from the air.',
            to: 'a_mine',
          },
          { t: 'Stay on the river route.', note: 'Grant is nervous now.', after: 'You kept to the river route, out of sight of the mine.', to: 'a_river' },
        ],
      },
    },
    a_mine: {
      amb: 'cockpit',
      shot: 'mine_aerial',
      lines: [
        ['SAM', "Look at the river. | It's orange.", 'mine_aerial', '', 'shock'],
        ['TEO', "That's our river. That goes to Itai.", 'teo_window', '', 'sad'],
        ['ROSA', "It's mercury. They wash the gold out with it.", 'rosa_flying', '', 'angry'],
        ['GRANT', "They're pointing at us. Can you go higher? Please go higher.", 'mine_men_point', '', 'afraid'],
        ['ROSA', 'You looked at a map, you said.', 'rosa_flying', '', 'stern'],
      ],
      next: 'a_crash',
    },
    a_river: {
      amb: 'cockpit',
      shot: 'cabin_wide',
      lines: [
        ['ROSA', 'We follow the river. If something breaks, I want water under us.', 'rosa_flying', '', 'stern'],
        ['GRANT', "Sure. Of course. You're the pilot.", 'grant_sweat', '', 'worry'],
        ['TEO', "He keeps looking out the back window. There's nothing back there.", 'teo_low_cabin', '', 'worry'],
      ],
      next: 'a_crash',
    },
    a_crash: {
      amb: 'storm',
      shot: 'storm_cockpit',
      lines: [
        ['LUZ@', "Gull, it's right on top of you. If you can climb, you need to...", 'storm_cockpit', 'static', 'afraid'],
        ['ROSA', 'Hold on! Everybody hold on!', 'storm_cockpit', 'thunder', 'afraid'],
        ['TEO', "Rosa, the engine. That's smoke!", 'engine_smoke', 'engine_cough', 'afraid'],
        ['ROSA', 'I know. I know it is. Come on, come on.', 'rosa_yoke', '', 'afraid'],
        ['ROSA', "Mayday, mayday, mayday. Lume, this is Gull. Engine failure, four on board. We're going into the trees.", 'rosa_mayday', 'alarm', 'stern'],
        ['GRANT', 'No, no, no, no.', 'grant_panic', '', 'afraid'],
        ['TEO', 'Doctor, get your arms around the box! Both arms!', 'teo_holds_cooler', '', 'afraid'],
        ['SAM', 'Rosa, the trees!', 'trees_rush', '', 'afraid'],
      ],
      action: {
        kind: 'still',
        label: 'Pull up!',
        ms: 6000,
        stakes: ['Hard crash', 'Softer landing'],
        need: 0.65,
        ok: 'a_wake',
        okFx: (s) => (s.f.softLanding = true),
        fail: 'a_wake',
        failFx: (s) => ((s.f.hardCrash = true), (s.hours -= 2)),
        okNote: 'You brought her down in one piece. Mostly.',
        failNote: 'A hard crash. The box took a hit: two hours gone.',
        after: (s) => (s.f.softLanding ? 'You pulled the Gull up just enough to land in the treetops.' : 'You hit the trees hard, and the box lost two hours of cold.'),
      },
    },
    a_wake: {
      card: crash,
      amb: 'canopy',
      shot: 'wake_blur',
      lines: [
        ['TEO', "Rosa, wake up. | Don't move your feet.", 'teo_shakes', 'creak', 'afraid'],
        ['ROSA', "I'm here. Are you hurt?", 'wake_blur', '', 'tired'],
        ['TEO', 'I hit my head. Listen to me about your feet.', 'teo_shakes', '', 'worry'],
        ['ROSA', "There's no ground.", 'wreck_tree', '', 'shock'],
        ['TEO', "There is. It's just very far away.", 'wreck_tree', '', 'worry'],
        (s) =>
          s.f.hardCrash
            ? ['SAM', 'My leg is broken. The bone is... | no. Nobody look at it, please.', 'sam_leg', '', 'afraid']
            : ['SAM', "My leg is broken. It's a clean break. I tell my patients that's the good kind.", 'sam_leg', '', 'tired'],
        (s) =>
          s.f.doubleStrap
            ? ['TEO', "One strap's still holding. The box is sliding, Rosa. It's going out the door!", 'cooler_slide', 'scrape', 'afraid']
            : ['TEO', 'The straps are gone. The box is sliding out the door!', 'cooler_slide', 'scrape', 'afraid'],
        ['ROSA', "Grant's stuck under the seat. He's not moving.", 'grant_pinned', '', 'worry'],
        ['SAM', 'The whole plane is moving, Rosa. You can reach one of them. Not both.', 'wreck_tree', 'creak_big', 'stern'],
      ],
      choice: {
        ask: 'The plane is slipping. Who do you save first?',
        options: [
          { t: 'Grab the vaccine.', note: 'The box is safe. Grant is watching his case slide.', after: 'You saved the vaccine first, and Grant watched his case fall.', to: 'a1_box' },
          {
            t: 'Free Grant.',
            fx: (s) => ((s.f.coolerCracked = true), (s.hours -= 8)),
            note: 'Grant owes you his life. The box cracks: eight hours gone.',
            after: 'You saved Grant before the vaccine, and the box cracked open on the ground.',
            to: 'a2_grant',
          },
        ],
      },
    },
  },

  // ---------- the box is safe ----------
  a1: {
    a1_box: {
      amb: 'canopy',
      shot: 'rosa_catches_cooler',
      lines: [
        ['ROSA', 'I have it. I have it!', 'rosa_catches_cooler', 'grab', 'afraid'],
        ['GRANT', 'The case. No, get the case. Get the...', 'case_falls', 'fall_crash', 'afraid'],
        ['ROSA', "It's gone. Give me your hand.", 'rosa_frees_grant', '', 'stern'],
      ],
      next: 'a1_down',
    },
    a1_down: {
      amb: 'jungle_day',
      shot: 'climb_down',
      lines: [
        ['ROSA', 'Slowly. Your good foot first, Sam.', 'climb_down', '', 'calm'],
        ['SAM', 'I have told four hundred mothers this would only hurt for a minute. I would like to apologize to them.', 'sam_lowered', '', 'sly'],
        ['SAM', "Four degrees. | It fell out of the sky, and it's still four degrees.", 'cooler_display_forest', '', 'shock'],
        ['TEO', 'Rosa, come and see this. His case broke open.', 'case_burst', '', 'shock'],
        ['ROSA', "I don't see any rocks.", 'case_burst', '', 'stern'],
        ['TEO', "It's money. And a book. It's all names, and every name has a number next to it.", 'ledger_closeup', '', 'worry'],
        ['ROSA', 'I could have waited. | It was one hour.', 'rosa_sits_roots', '', 'sad'],
        ['TEO', "Everybody's alive. You put a plane in a tree, and everybody's alive.", 'teo_sits_rosa', '', 'warm'],
        ['ROSA', 'I put a plane in a tree, Teo.', 'teo_sits_rosa', '', 'sad'],
        ['TEO', 'My uncle would tell people he did it on purpose.', 'teo_sits_rosa', '', 'sly'],
        ['SAM', "You can be sorry later, Rosa. Right now I need a straight stick, and somebody who doesn't mind screaming.", 'sam_leg_ground', '', 'stern'],
        ['ROSA', "That tree won't hold her long. I can climb up once more. One thing, and then we run.", 'wreck_ground', 'creak', 'stern'],
      ],
      choice: {
        ask: 'What do you take from the wreck?',
        options: [
          { t: 'The first aid kit', fx: (s) => (s.f.medkit = true), note: 'Sam can treat that leg.', after: "You took the first aid kit, for Sam's leg.", to: 'a1_medkit' },
          { t: 'The flare gun', fx: (s) => (s.f.flare = true), note: 'One shell. One chance to be seen.', after: 'You took the flare gun, with its one shell.', to: 'a1_flare' },
          { t: 'The machete', fx: (s) => (s.f.machete = true), note: 'You can cut through anything now.', after: 'You took the machete, and could cut your way through the forest.', to: 'a1_machete' },
        ],
      },
    },
    a1_medkit: { amb: 'jungle_day', shot: 'item_medkit', lines: [['SAM', 'Bandages. Antibiotics. | And somebody has eaten the chocolate.', 'item_medkit', 'zip', 'sly']], next: 'a1_fall' },
    a1_flare: { amb: 'jungle_day', shot: 'item_flare', lines: [['ROSA', "The flare gun. There's one shell, so we get one try.", 'item_flare', 'click', 'calm']], next: 'a1_fall' },
    a1_machete: { amb: 'jungle_day', shot: 'item_machete', lines: [['TEO', 'My machete! You said it was junk.', 'item_machete', 'blade', 'warm']], next: 'a1_fall' },
    a1_fall: {
      amb: 'jungle_day',
      shot: 'plane_falls',
      lines: [
        ['TEO', "She's coming down! Run!", 'plane_falls', 'plane_crash', 'afraid'],
        ['ROSA', "Lume, this is Gull. We're down. Four alive. | Luz, can you hear me?", 'rosa_radio_fallen', 'static', 'worry'],
        ['GRANT', 'How far are we from... anything?', 'grant_shaken', '', 'afraid'],
        ['ROSA', "Itai is sixty kilometers. There's no road. There's the river.", 'rosa_compass', '', 'stern'],
        ['ROSA', 'Tell me about the book, Grant.', 'rosa_compass', '', 'stern'],
        ['GRANT', "I will. But not here. They'll have seen us come down.", 'grant_shaken', '', 'worry'],
        ['TEO', 'Who will? The rescue?', 'teo_arm', '', 'worry'],
        ['GRANT', 'No. | Not the rescue.', 'grant_shaken', '', 'sad'],
        ['SAM', "I can't walk sixty kilometers. I can't walk to that tree.", 'sam_splint', '', 'tired'],
        ['SAM', "Leave me some water. Take the box, and send somebody back. It's the right answer, and you know it.", 'sam_splint', '', 'stern'],
        ['TEO', 'Stop talking, Doctor.', 'teo_arm', '', 'angry'],
      ],
      choice: {
        ask: "Sam can't walk. What do you do?",
        options: [
          { t: 'We carry him. All of us.', note: 'Nobody gets left behind. It will be slow.', after: 'You carried Sam through the jungle, all of you.', to: 'a1a_carry' },
          { t: 'Leave him with supplies. Send help.', note: "Faster. Teo can't believe you did it.", after: 'You left Sam alone at the wreck.', to: 'a1b_leave' },
        ],
      },
    },
  },

  // ---------- carry him: the creek ----------
  a1a: {
    a1a_carry: {
      amb: 'jungle_day',
      shot: 'carry_sam',
      lines: [
        (s) =>
          s.f.machete
            ? [
                ['TEO', 'Two poles, and the seat covers in the middle. My grandfather and I carried a pig like this.', 'build_stretcher', 'chop', 'warm'],
                ['SAM', 'And how did that go for the pig?', 'sam_stretcher', '', 'sly'],
                ['TEO', 'He was very comfortable. | Until we got there.', 'build_stretcher', '', 'sly'],
              ]
            : [
                ['ROSA', 'Teo, take his left side. Grant, the right.', 'carry_sam', '', 'stern'],
                ['GRANT', 'I actually have a bad back.', 'grant_complain', '', 'worry'],
                ['ROSA', 'Not today.', 'carry_sam', '', 'stern'],
                ['SAM', 'This is terrible medicine. | Thank you.', 'sam_smile', '', 'warm'],
              ],
        ['GRANT', 'What is that? Is somebody screaming?', 'roots_night', 'howlers', 'afraid'],
        ['TEO', "Monkeys. They shout so they don't have to fight.", 'teo_night_roots', '', 'calm'],
        ['GRANT', 'Does it work?', 'grant_night_roots', '', 'worry'],
        ['TEO', 'My grandmother says a woman lives in the river. She counts what you take out of the forest.', 'teo_night_roots', '', 'calm'],
        ['TEO', "If it's too much, she takes something back. | She never tells you what.", 'teo_legend', '', 'worry'],
        ['SAM', 'That is the best description of malaria I have ever heard.', 'sam_night_roots', '', 'sly'],
        ['ROSA', "Go to sleep. We walk when there's light.", 'rosa_night_roots', '', 'tired'],
        ['ROSA~', "I told Sam he'd be there for lunch.", 'cooler_night', '', 'sad'],
      ],
      next: 'a1a_creek',
    },
    a1a_creek: {
      card: { title: 'The Creek', when: 'Day 2, 6:00 in the morning', where: 'The jungle, west of the Serpa', goal: 'Reach the river', cost: 19 },
      amb: 'jungle_day',
      shot: 'morning',
      lines: [
        ['TEO', "Grant. Don't put your foot down. | That line on the ground is ants. Bullet ants.", 'teo_points_down', '', 'stern'],
        ['GRANT', 'Why bullet?', 'grant_foot', '', 'worry'],
        ['TEO', "My cousin says he'd rather be shot. | He's had both.", 'teo_morning', '', 'sly'],
        ['ROSA', 'Show me where we are.', 'rosa_morning', '', 'stern'],
        ['TEO', "The river's here. We can go over the ridge. | But not with somebody on our backs.", 'map', 'paper', 'worry'],
        ['SAM', 'You may use my name. I can hear you.', 'sam_morning', '', 'sly'],
        ['TEO', "There's a creek. It's quick. It's also full of caimans.", 'map', '', 'calm'],
        ['ROSA', 'Quick is good.', 'rosa_morning', '', 'stern'],
        ['GRANT', 'I think you missed the second part.', 'grant_foot', '', 'afraid'],
      ],
      choice: {
        ask: 'Somebody has to walk in front. Who?',
        options: [
          { t: 'Teo. He knows this water.', fx: (s) => (s.f.teoFront = true), note: 'He goes in without looking back.', after: 'You sent Teo down the creek in front.', to: 'a1a_teo' },
          { t: 'Rosa. It is her job.', note: 'She does not know this water. She goes anyway.', after: 'Rosa walked in front, into water she did not know.', to: 'a1a_rosa' },
        ],
      },
    },
    a1a_teo: {
      amb: 'creek',
      shot: 'creek_wade',
      lines: [
        ['TEO', "Stay in the middle, and slide your feet. Don't lift them.", 'creek_wade', 'wade', 'stern'],
        ['GRANT', 'What happens if I lift them?', 'grant_wade', '', 'worry'],
        ['TEO', 'You splash. They like a splash.', 'teo_wade', '', 'calm'],
        ['GRANT', "I'd like to hear more about the ridge.", 'grant_wade', '', 'afraid'],
        ['ROSA', 'Teo. Stop walking. | That log has eyes.', 'caiman_eyes', 'swirl', 'afraid'],
      ],
      next: 'a1a_bite',
    },
    a1a_rosa: {
      amb: 'creek',
      shot: 'creek_wade',
      lines: [
        ['ROSA', 'I go first. Everybody steps where I step.', 'creek_wade', 'wade', 'stern'],
        ['TEO', "You don't know this creek.", 'teo_wade', '', 'worry'],
        ['ROSA', "I know what's behind me.", 'rosa_wade', '', 'warm'],
        ['TEO', "Then slide your feet. If you splash, they come and look. | Rosa. You just walked past one.", 'teo_wade', '', 'worry'],
        ['ROSA', 'Teo. Stop walking. | That log has eyes.', 'caiman_eyes', 'swirl', 'afraid'],
      ],
      next: 'a1a_bite',
    },
    a1a_bite: {
      amb: 'creek',
      shot: 'caiman_eyes',
      lines: [],
      action: {
        kind: 'pull',
        label: 'Pull him out!',
        shot: 'creek_pull',
        ms: 5500,
        stakes: ['It has his leg', 'He is out'],
        need: 0.5,
        ok: 'a1a_out',
        fail: 'a1a_bitten',
        failFx: (s) => (s.f.teoBite = true),
        okNote: 'You were quicker than it was.',
        failNote: "It got hold of Teo's leg.",
        after: (s) => (s.f.teoBite ? 'A caiman bit Teo in the creek, and he walked the rest of the way on it.' : 'You pulled Teo out of the mouth of a caiman.'),
      },
    },
    a1a_out: {
      amb: 'creek',
      shot: 'creek_bank',
      lines: [
        ['TEO', "It's got my boot. | It can have my boot.", 'creek_bank', 'splash', 'shock'],
        ['ROSA', 'Count your toes.', 'rosa_teo_creek', '', 'worry'],
        ['TEO', "Nine. No. | Ten. It's ten.", 'rosa_teo_creek', '', 'tired'],
        ['SAM', 'Let me see that foot.', 'sam_creek', '', 'worry'],
        ['TEO', "It's a foot, Doctor. You've seen them before.", 'creek_bank', '', 'sly'],
      ],
      next: 'a1a_water',
    },
    a1a_bitten: {
      amb: 'creek',
      shot: 'creek_bank',
      lines: [
        ['TEO', "My leg! It's got my leg!", 'creek_bank', 'splash', 'afraid'],
        ['ROSA', "It let go. It's gone. Look at me, not at the leg. I need something to tie this with.", 'rosa_teo_creek', '', 'stern'],
        ['GRANT', "Here, my belt. It's crocodile. | I'm so sorry.", 'grant_creek', '', 'worry'],
        (s) => (s.f.medkit ? ['SAM', 'Give me the red bag. This one goes to him, not to me.', 'sam_creek', 'zip', 'stern'] : ['SAM', 'It needs cleaning. With what? | We left all of it in that tree.', 'sam_creek', '', 'worry']),
      ],
      next: 'a1a_water',
    },
    a1a_water: {
      amb: 'stream',
      shot: 'orange_stream',
      lines: [
        ['TEO', "Don't drink that. Look at the color.", 'orange_stream', '', 'stern'],
        (s) =>
          s.f.overMine
            ? ['ROSA', "It's the same orange. We saw it from the air.", 'rosa_stream', '', 'angry']
            : ['ROSA', "I've flown over this for nine years. I thought it was mud.", 'rosa_stream', '', 'shock'],
        ['SAM', "It's mercury, from the mine. One cup won't kill you. | Itai has had ten years of cups.", 'sam_stream', '', 'angry'],
        ['SAM', 'So the fever comes, and it finds everybody already weak.', 'sam_stream', '', 'sad'],
        ['ROSA', 'How much clean water do we have?', 'rosa_stream', '', 'worry'],
        ['TEO', 'Half a bottle.', 'half_bottle', '', 'worry'],
        (s) =>
          s.f.teoBite
            ? ['TEO', "I'm fine. I'm not even thirsty.", 'half_bottle', '', 'tired']
            : ['GRANT', "I haven't had any since the plane. I'm not asking. I'm just saying it out loud.", 'half_bottle', '', 'worry'],
      ],
      choice: {
        ask: 'Half a bottle of clean water. Who drinks it?',
        options: [
          { t: 'Sam. He has a fever.', fx: (s) => (s.f.waterSam = true), note: "Sam's hands stop shaking.", after: 'You gave Sam the last clean water.', to: 'a1a_water_sam' },
          { t: 'Teo.', fx: (s) => (s.f.waterTeo = true), note: 'He pretends it was nothing.', after: 'You gave Teo the last clean water.', to: 'a1a_water_teo' },
          { t: 'Grant.', fx: (s) => (s.f.waterGrant = true), note: 'He did not expect that.', after: 'You gave Grant the last clean water, and he never understood why.', to: 'a1a_water_grant' },
        ],
      },
    },
    a1a_water_sam: {
      amb: 'stream',
      shot: 'orange_stream',
      lines: [
        ['SAM', "You should give this to somebody who's walking.", 'sam_stream', '', 'tired'],
        ['ROSA', "Drink it, or I'll hold your nose.", 'rosa_stream', '', 'warm'],
      ],
      next: 'a1a_book',
    },
    a1a_water_teo: {
      amb: 'stream',
      shot: 'orange_stream',
      lines: [
        ['TEO', 'Give it to somebody old.', 'teo_stream', '', 'sly'],
        ['GRANT', "I'm forty-four.", 'grant_stream', '', 'shock'],
        ['ROSA', 'Drink it, Teo.', 'rosa_stream', '', 'warm'],
      ],
      next: 'a1a_book',
    },
    a1a_water_grant: {
      amb: 'stream',
      shot: 'orange_stream',
      lines: [
        ['GRANT', 'Me? | Are you sure?', 'grant_stream', '', 'shock'],
        ['TEO', "She's sure. Drink it before I say something.", 'teo_stream', '', 'angry'],
      ],
      next: 'a1a_book',
    },
    a1a_book: {
      amb: 'stream',
      shot: 'rest_stream',
      lines: [
        ['ROSA', "That book, Grant. We're sitting down now, and you're going to tell me about it.", 'rest_stream', '', 'stern'],
        ['GRANT', "I'm not a geologist.", 'grant_confess', '', 'sad'],
        ['TEO', 'No. Really?', 'teo_confess', '', 'sly'],
        ['GRANT', "I keep the books for Aurelio Vargas. I've done it for six years.", 'grant_confess', '', 'sad'],
        ['TEO', 'The river. Was that in your book too?', 'teo_confess', '', 'angry'],
        ['GRANT', 'Sixty liters of mercury a month. | I wrote it down as cleaning supplies.', 'grant_confess', '', 'sad'],
        ['TEO', 'My mother washes her face in your cleaning supplies.', 'teo_confess', '', 'angry'],
        ['ROSA', 'Can you carry a man, and be quiet?', 'rosa_confront', '', 'stern'],
        ['GRANT', 'Yes.', 'grant_confess', '', 'sad'],
        ['ROSA', 'Then do that.', 'rosa_confront', '', 'stern'],
      ],
      next: 'a1a_camp',
    },
    a1a_camp: {
      amb: 'creek',
      shot: 'fishing_camp',
      lines: [
        ['TEO', "Somebody fishes here. This coffee's still warm.", 'fishing_camp', '', 'calm'],
        ['GRANT', "And there's a boat. Finally. Some luck.", 'grant_canoe', '', 'warm'],
        ['TEO', "That isn't luck. That's a man's boat.", 'teo_canoe', '', 'stern'],
        ['SAM', 'He feeds his family with it.', 'sam_canoe', '', 'worry'],
        ['GRANT', "He isn't here. We are. And the box is.", 'grant_canoe', '', 'worry'],
      ],
      choice: {
        ask: "There's a fisherman's canoe, and no fisherman.",
        options: [
          { t: 'Take it. We need it more than he does.', note: "You have a boat. Teo won't look at you.", after: "You took a fisherman's canoe.", to: 'a1a1_take' },
          { t: 'Leave it. Somebody needs it.', note: 'No boat. Teo walks a little closer to you.', after: 'You left the fisherman his canoe, and walked.', to: 'a1a2_leave' },
        ],
      },
    },
  },

  // ---------- take the canoe ----------
  a1a1: {
    a1a1_take: {
      amb: 'creek',
      shot: 'push_canoe',
      lines: [
        ['ROSA', 'Teo, take that end.', 'push_canoe', 'scrape', 'stern'],
        ['TEO', "He'll come down here tonight with his net. | And he'll just stand there.", 'teo_canoe', '', 'sad'],
      ],
      choice: {
        ask: 'Do you leave the fisherman something?',
        options: [
          { t: "Leave him Grant's five thousand dollars.", fx: (s) => ((s.f.paidCanoe = true), (s.f.cash = false)), note: 'The bank will have to wait.', after: 'You left the fisherman five thousand dollars under a stone.', to: 'a1a1_pay' },
          { t: 'Nothing. We will bring it back.', note: 'Everybody knows that you will not.', after: 'You left the fisherman a promise that he never heard.', to: 'a1a1_owe' },
        ],
      },
    },
    a1a1_pay: {
      amb: 'creek',
      shot: 'fishing_camp',
      lines: [
        ['ROSA', "All of it. Under the stone, so the rain doesn't get it.", 'cash_stone', 'paper', 'stern'],
        ['GRANT', "That's five thousand dollars. For a canoe.", 'grant_canoe', '', 'shock'],
        ['TEO', "It's not for the canoe. It's for coming back and finding it gone.", 'teo_canoe', '', 'calm'],
      ],
      next: 'a1a1_dusk',
    },
    a1a1_owe: {
      amb: 'creek',
      shot: 'push_canoe',
      lines: [
        ['ROSA', "We'll bring it back.", 'push_canoe', 'scrape', 'stern'],
        ['TEO', 'Tell him that.', 'teo_canoe', '', 'angry'],
      ],
      next: 'a1a1_dusk',
    },
    a1a1_dusk: {
      card: { title: 'The Stolen Canoe', when: 'Day 2, 6:30 in the evening', where: 'The Serpa, going down', goal: 'Get the box to Itai', cost: 12 },
      amb: 'river_calm',
      shot: 'drift_wide+night',
      lines: [
        ['ROSA', 'Sam lies down. Teo, watch the front. Grant, you bail.', 'rosa_boat+night', '', 'stern'],
        ['GRANT', 'With what?', 'grant_boat_calm+night', '', 'worry'],
        ['TEO', "That's a bean tin. | It's his bean tin, too.", 'teo_boat+night', '', 'stern'],
        ['ROSA', "How's the box?", 'rosa_boat+night', '', 'tired'],
        ['SAM', "Four degrees. It's doing better than we are.", 'cooler_night_camp', '', 'calm'],
        (s) =>
          s.f.medkit
            ? ['SAM', 'And I have had my antibiotics. I am an excellent patient, when I am the doctor.', 'sam_boat+night', '', 'sly']
            : ['SAM', "My leg is hot, and the rest of me is cold. That's the wrong way round.", 'sam_boat+night', '', 'tired'],
        (s) => s.f.waterSam && ['SAM', 'That water helped. I only complained out of habit.', 'sam_boat+night', '', 'warm'],
        ['TEO', 'Rosa. | Lights.', 'landing_night', '', 'afraid'],
        ['GRANT', "That's his landing. The boats go up to the mine from there. | Please put something over me.", 'grant_boat_calm+night', '', 'afraid'],
        ['ROSA', 'Everybody flat. Paddles in. | We are a log.', 'landing_night', 'water_lap', 'stern'],
      ],
      action: {
        kind: 'still',
        label: "Don't move",
        shot: 'landing_night',
        ms: 6000,
        stakes: ['They shoot', 'They see a log'],
        need: 0.6,
        ok: 'a1a1_log',
        fail: 'a1a1_holed',
        failFx: (s) => (s.f.holed = true),
        okNote: 'The light goes over you, and does not stop.',
        failNote: 'The light stops on you.',
        after: (s) => (s.f.holed ? "Vargas's men put a hole in the canoe, and Grant bailed until morning." : "You drifted past Vargas's landing, and were taken for a log."),
      },
    },
    a1a1_log: {
      amb: 'river_calm',
      shot: 'brito_night',
      lines: [
        ['BRITO', "There. On the water. | ...No. It's a tree. Put the light out.", 'brito_night', '', 'calm'],
        ['TEO', "I've never been so proud to be a log.", 'teo_boat+night', '', 'sly'],
      ],
      next: 'a1a1_night',
    },
    a1a1_holed: {
      amb: 'river_calm',
      shot: 'brito_night',
      lines: [
        ['BRITO', 'That tree is breathing. Shoot it!', 'brito_night', 'shots', 'angry'],
        ['GRANT', "There's a hole. There's water coming in. There's a lot of water coming in!", 'grant_boat_calm+night', 'splash', 'afraid'],
        ['ROSA', 'Then put your foot on it, and keep bailing!', 'rosa_boat+night', '', 'stern'],
        ['TEO', 'We just got his canoe shot.', 'teo_boat+night', '', 'sad'],
      ],
      next: 'a1a1_night',
    },
    a1a1_night: {
      amb: 'river_calm',
      shot: 'drift_wide+night',
      lines: [
        ['ROSA', 'You could be in a nice hospital, Sam. With a cafeteria.', 'rosa_boat+night', '', 'warm'],
        ['SAM', 'I was, in Lagos. I had a daughter there. Adaeze. She was six, and she had this same fever.', 'sam_boat+night', '', 'calm'],
        ['SAM', 'The vaccine was in a warehouse two hours away. They had the medicine. They had the road. | Nobody had a truck.', 'warehouse', '', 'sad'],
        ['SAM', 'So I became the truck.', 'sam_boat+night', '', 'sad'],
        ['ROSA', 'What does it mean? Adaeze.', 'rosa_boat+night', '', 'warm'],
        ['SAM', "The king's daughter. | She thought I was the king.", 'sam_boat+night', '', 'sad'],
        ['GRANT', 'Mine thinks I build bridges.', 'grant_boat_calm+night', '', 'sad'],
        ['TEO', 'Keep bailing.', 'teo_boat+night', '', 'stern'],
      ],
      next: 'a1a1_dawn',
    },
    a1a1_dawn: {
      amb: 'river_calm',
      shot: 'drift_wide',
      lines: [
        ['ROSA~', "Nobody's shooting at us. It takes a while to notice.", 'drift_wide', '', 'tired'],
        ['TEO', 'My mother used to bring me here to look for the dolphins. The pink ones.', 'teo_boat', '', 'warm'],
        ['ROSA', "There's no such thing.", 'rosa_boat', '', 'sly'],
        ['TEO', 'Okay. | Then what is that?', 'pink_dolphin', 'dolphin', 'sly'],
        ['ROSA', 'Huh.', 'rosa_boat', '', 'shock'],
        ['SAM', 'Adaeze would have jumped in after it.', 'sam_boat', '', 'warm'],
        ['GRANT', 'Six years up here. I never once looked at the river.', 'grant_boat_calm', '', 'sad'],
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
        ['TEO', 'Can you hear that?', 'drift_wide', 'rapids_far', 'worry'],
        ['TEO', "Rapids! It's all white!", 'rapids_ahead', 'wave', 'afraid'],
        ['ROSA', 'Get hold of the box! Get hold of everything!', 'rapids_ride', '', 'stern'],
      ],
      action: {
        kind: 'dodge',
        label: 'Steer!',
        ms: 7600,
        stakes: ['The box goes overboard', 'You get through'],
        need: 0.5,
        ok: 'a1a1y_through',
        fail: 'a1a1n_over',
        okNote: 'Everybody is still in the boat. So is the box.',
        failNote: 'The canoe jumps, and the box goes over the side.',
        after: (s) => (s.f.overboard ? 'The box went overboard in the rapids, and Rosa went after it.' : 'You steered a stolen canoe through the rapids.'),
      },
    },
  },
  a1a1y: {
    a1a1y_through: {
      amb: 'river_flood',
      shot: 'drift_wide',
      lines: [
        ['TEO', 'Ha! Did you see that? | Did anybody see that?', 'teo_boat', '', 'warm'],
        ['GRANT', 'I was holding the box. The whole time. | Did anybody see me holding the box?', 'grant_boat_calm', '', 'shock'],
        ['ROSA', 'I saw you, Grant.', 'rosa_boat', '', 'warm'],
      ],
      next: 'a1a1y_itai',
    },
    a1a1y_itai: {
      card: { title: 'Itai', when: 'Day 3, half past noon', where: 'A village on the river', goal: 'Finish it', cost: 18 },
      amb: 'village_evening',
      shot: 'itai_arrival',
      lines: [
        ['TEO', "There. The blue one. | That's my house.", 'itai_arrival', '', 'warm'],
        ['SAM', "Four degrees. | It's still four degrees!", 'cooler_itai', 'latch', 'shock'],
        ['TEO', "Mama! We've got it. Look, we've got it!", 'teo_ana', '', 'warm'],
        (s) =>
          s.f.motherFirst
            ? [
                ['ROSA', 'The first one is hers. I promised him on the runway.', 'rosa_itai', '', 'stern'],
                ['TEO', 'You remembered.', 'teo_ana', '', 'warm'],
              ]
            : ['ROSA', "Children first, like we said. | There's enough for her too.", 'rosa_itai', '', 'warm'],
        ['ANA', 'You came down that river? | In that?', 'ana_close', '', 'shock'],
        ['TEO', 'We flew the first part.', 'teo_ana', '', 'sly'],
        ['SAM', 'Children first, then the old ones, then everybody else. One line, please.', 'clinic_line', '', 'stern'],
        ['ANA', "You heard. One line. Davi, stop crying. It's smaller than a mosquito.", 'clinic_line', '', 'stern'],
        ['SAM', "There's enough. | There's enough for everybody here, and for the next village too.", 'clinic_doc', '', 'warm'],
        ['TEO', 'Your turn, Mama. Give me your arm.', 'teo_ana', '', 'warm'],
        ['ANA', 'I told you. It was only a cold.', 'ana_close', '', 'sly'],
      ],
      next: 'a1a1y_fire',
    },
    a1a1y_fire: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        ['ROSA', 'Three days ago, all I had to worry about was a letter.', 'village_fire', '', 'tired'],
        ['TEO', 'And now?', 'teo_village', '', 'calm'],
        ['ROSA', "Now I've lost the letter.", 'rosa_village', '', 'sly'],
        ['GRANT', "I don't know what I'm doing tomorrow. For six years, I've always known what I was doing tomorrow.", 'grant_village', '', 'worry'],
        ['GRANT', 'What would you do? If you were me.', 'grant_village', '', 'worry'],
      ],
      choice: {
        ask: 'Grant asks what he should do now.',
        options: [
          { t: 'Send that book to somebody honest.', fx: (s) => (s.f.bookSent = true), note: 'He looks at the fire for a long time.', after: 'You told Grant to send the book to somebody honest, and he did.', to: 'a1a1y_book' },
          { t: 'Go home to your daughter.', note: 'He did not expect to be told that.', after: 'You told Grant to go home, and he went that same night.', to: 'a1a1y_home' },
        ],
      },
    },
    a1a1y_book: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        ['GRANT', "I don't know anybody honest. | I know you four hours a day, and it's tiring.", 'grant_village', '', 'sly'],
        ['SAM', 'Then send it to a stranger. It is easier to be honest with strangers.', 'sam_village', '', 'warm'],
      ],
      next: 'a1a1y_gone',
    },
    a1a1y_home: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        ['GRANT', "She'll ask me about the bridges.", 'grant_village', '', 'worry'],
        ['ROSA', 'Then build one. How hard can it be?', 'rosa_village', '', 'warm'],
      ],
      next: 'a1a1y_gone',
    },
    a1a1y_gone: {
      amb: 'village_night',
      shot: 'empty_hammock',
      here: 'ROSA TEO SAM',
      lines: [
        ['ROSA', "Where's Grant? | His hammock's empty.", 'empty_hammock', '', 'worry'],
        ['TEO', "There's a canoe gone. | He didn't even wake anybody up.", 'empty_hammock', '', 'angry'],
        ['ROSA', 'Which canoe?', 'rosa_village', '', 'worry'],
        ['TEO', "You know which canoe.", 'teo_village', '', 'angry'],
      ],
      next: 'end_10',
    },
    end_10: {
      amb: 'village_day',
      shot: 'itai_day_teo',
      here: 'ROSA TEO',
      lines: [
        ['TEO', 'He left his tie. There was a note under it.', 'tie', '', 'calm'],
        ['ROSA', 'What does it say?', 'rosa_day_teo', '', 'worry'],
        ['TEO', 'It says, sorry about the canoe.', 'teo_day', 'paper', 'sly'],
      ],
      end: {
        n: 10,
        title: 'Sorry About the Canoe',
        text: (s) =>
          `Itai was saved. ${s.f.bookSent ? 'In May a black book came to a newspaper, in a plain envelope, with no name on it.' : 'The book went with him, and so did every name in it.'} Somewhere in Ohio, a nine-year-old has a father who is home all the time now, and never answers the door. ${s.f.paidCanoe ? 'The fisherman bought a boat with a motor. He called it Grant.' : 'The fisherman still walks down to the water every evening, and stands there.'}`,
        fates: (s) => ({
          ROSA: s.f.paidCanoe ? 'Still flying. Still broke.' : "Paid the bank with Grant's money.",
          TEO: s.f.teoBite ? 'Home, with a scar he shows to everybody.' : 'Home, with his mother.',
          SAM: 'Back at work, on two legs.',
          GRANT: 'Gone. Nobody has heard from him.',
          VARGAS: s.f.bookSent ? 'In prison.' : 'Still having his coffee at eight.',
        }),
      },
    },
  },
  a1a1n: {
    a1a1n_over: {
      amb: 'rapids',
      shot: 'box_overboard',
      fx: (s) => (s.f.overboard = true),
      lines: [
        ['TEO', "The box! It's in the water!", 'box_overboard', 'splash', 'afraid'],
        ['ROSA', 'Hold the boat!', 'box_overboard', 'dive_in', 'stern'],
      ],
      next: 'a1a1n_under',
    },
    a1a1n_under: {
      amb: 'underwater',
      shot: 'rosa_under',
      fx: (s) => (s.f.coolerLost = true),
      lines: [
        ['ROSA~', "There you are. | I've got you by the strap.", 'rosa_under', '', 'calm'],
        ['ROSA~', 'I had her by the wrist. Eleven minutes. | I let go.', 'rosa_under', '', 'sad'],
        ['ROSA~', "I'm not letting go of this one.", 'rosa_sinks_box', '', 'stern'],
      ],
      next: 'a1a1n_empty',
    },
    a1a1n_empty: {
      amb: 'river_flood',
      shot: 'teo_boat',
      here: 'TEO SAM GRANT',
      lines: [
        ['TEO', 'Rosa? | Rosa!', 'teo_boat', '', 'afraid'],
        ['SAM', "Turn us round. Grant, paddle. Turn us round!", 'sam_boat', '', 'afraid'],
        ['GRANT', "I'm turning. I'm turning! | Where do I turn to?", 'grant_boat_calm', '', 'afraid'],
        ['TEO', "She went under. | She didn't come up.", 'empty_water', '', 'sad'],
      ],
      next: 'a1a1n_itai',
    },
    a1a1n_itai: {
      card: { title: 'Itai', when: 'Day 3, half past noon', where: 'A village on the river', goal: 'Tell them', cost: 18 },
      amb: 'village_evening',
      shot: 'itai_landed',
      lines: [
        ['ANA', "Where's the box, Teo?", 'ana_close', '', 'worry'],
        ['TEO', "It's in the river, Mama. | We had it, and we lost it.", 'teo_ana', '', 'sad'],
        ['TEO', "Rosa went in after it. | I think she's still holding it.", 'teo_ana', '', 'sad'],
        ['ANA', 'First the river took the fish. Then it took the old men. | Now you tell me this.', 'ana_close', '', 'sad'],
        ['SAM', "Then tell us what needs carrying. We'll stay, and we'll carry it.", 'sam_itai', '', 'stern'],
        ['TEO', "Rosa should be here. | She'd say something rude about the coffee.", 'village_fire', '', 'sad'],
        ['GRANT', "She dived in for it. Nobody asked her to. | I've never seen anybody do that for anything.", 'grant_village', '', 'sad'],
        ['SAM', "My mother used to say, a river doesn't ask you who is right. | It asks you who can swim.", 'sam_village', '', 'tired'],
      ],
      next: 'end_3',
    },
    end_3: {
      amb: 'tower_rain',
      shot: 'tower_rain',
      here: 'LUZ',
      lines: [
        ['LUZ', 'Gull, this is Lume. Come in.', 'tower_rain', 'radio', 'calm'],
        ['LUZ', "Rosa. It's raining here. | Come in.", 'luz_rain', 'static', 'sad'],
      ],
      end: {
        n: 3,
        title: 'Gull, Come In',
        text: (s) =>
          `A day later the river gave back a white box, and a flight jacket with a name sewn in the collar. The strap was still wound twice around the sleeve. The fever went on down the river, the way Sam had said it would.${s.f.paidCanoe ? ' The fisherman heard who had left the money. He goes out every Sunday, and looks for her.' : ''}`,
        fates: (s) => ({
          ROSA: 'Lost in the Serpa. She did not let go.',
          TEO: s.f.teoBite ? 'Home, with a scar he never talks about.' : 'Home, with his mother.',
          SAM: 'Stayed in Itai until the fever had passed.',
          GRANT: 'Carried water for a month. Nobody had asked him to.',
          VARGAS: 'Still having his coffee at eight.',
        }),
      },
    },
  },

  // ---------- leave the canoe ----------
  a1a2: {
    a1a2_leave: {
      amb: 'creek',
      shot: 'fishing_camp',
      lines: [
        ['ROSA', 'Leave it. We walk.', 'rosa_canoe', '', 'tired'],
        ['TEO', 'Thank you.', 'teo_canoe', '', 'warm'],
        ['GRANT', 'Could somebody explain that to my feet?', 'grant_canoe', '', 'tired'],
      ],
      next: 'a1a2_bank',
    },
    a1a2_bank: {
      card: { title: 'Teo Goes Ahead', when: 'Day 2, 6:30 in the evening', where: 'The bank of the Serpa', goal: 'Get the box to Itai', cost: 12 },
      amb: 'night_jungle',
      shot: 'flood_dawn+night',
      lines: [
        ['ROSA', 'How far is Itai?', 'rosa_bank+night', '', 'stern'],
        ['TEO', 'Like this? Carrying him? | Two days.', 'teo_bank+night', '', 'worry'],
        ['SAM', 'The box has a day and a half.', 'sam_bank+night', '', 'sad'],
        ['TEO', "There's a path along the bank. I ran it every Sunday, for football. | I can do it in a night.", 'teo_bank+night', '', 'calm'],
        ['ROSA', 'No.', 'rosa_bank+night', '', 'stern'],
        ['TEO', 'It takes two people to carry the doctor. It takes one to carry the box.', 'teo_bank+night', '', 'stern'],
        (s) =>
          s.f.teoBite
            ? ['SAM', 'That leg is not running anywhere, Teo.', 'sam_bank+night', '', 'worry']
            : ['SAM', "You've been limping since the creek. Take off your sock.", 'sam_bank+night', '', 'worry'],
        ['TEO', "It's fine. | Rosa. She was holding on to the wall.", 'teo_bank+night', '', 'worry'],
      ],
      choice: {
        ask: 'Teo is going to run on alone. What does Rosa give him?',
        options: [
          { t: 'A promise. She will teach him to fly.', fx: (s) => (s.f.promise = true), note: 'He has wanted to ask for two years.', after: 'You promised Teo you would teach him to fly.', to: 'a1a2_promise' },
          { t: 'Her flight jacket. No speeches.', fx: (s) => (s.f.jacket = true), note: 'It is too big for him.', after: 'You gave Teo your flight jacket, and he ran in it.', to: 'a1a2_jacket' },
        ],
      },
    },
    a1a2_promise: {
      amb: 'night_jungle',
      shot: 'rosa_teo_bank+night',
      lines: [
        ['ROSA', "When we get out of this, you sit on the right. I'll teach you everything I know. | It'll take an afternoon.", 'rosa_teo_bank+night', '', 'warm'],
        ['TEO', 'You promise?', 'teo_bank+night', '', 'worry'],
        ['ROSA', 'I promise.', 'rosa_teo_bank+night', '', 'warm'],
        ['TEO', 'Can I name the next plane?', 'teo_bank+night', '', 'warm'],
        ['ROSA', 'What would you call it?', 'rosa_teo_bank+night', '', 'calm'],
        ['TEO', 'The Catfish.', 'teo_bank+night', '', 'sly'],
        ['ROSA', 'Go. Before I change my mind.', 'rosa_bank+night', '', 'sad'],
      ],
      next: 'a1a2_run',
    },
    a1a2_jacket: {
      amb: 'night_jungle',
      shot: 'rosa_teo_bank+night',
      lines: [
        ['ROSA', "Put this on. It's got pockets.", 'rosa_teo_bank+night', 'zip', 'stern'],
        ['TEO', "That's your flying jacket.", 'teo_bank+night', '', 'shock'],
        ['ROSA', "You're only borrowing it.", 'rosa_bank+night', '', 'stern'],
        ['TEO', "There's a name in the collar.", 'teo_bank+night', '', 'sly'],
        ['ROSA', 'So people know where to send you back.', 'rosa_bank+night', '', 'sad'],
      ],
      next: 'a1a2_run',
    },
    a1a2_run: {
      amb: 'night_jungle',
      shot: 'teo_runs',
      here: 'TEO',
      lines: [
        ['TEO', "Okay, Mama. It's only you and me now. | And a box.", 'teo_runs', '', 'calm'],
        (s) =>
          s.f.teoBite
            ? ['TEO', "I told Rosa the leg was better. | It isn't better, Mama.", 'teo_runs_close', '', 'tired']
            : ['TEO', 'I told Rosa it only got the boot. | It got a bit more than the boot.', 'teo_runs_close', '', 'tired'],
        (s) => s.f.waterTeo && ['TEO', 'She gave me the last of the water, too. I should have said thank you properly.', 'teo_runs_close', '', 'sad'],
        ['TEO', "Four degrees. | See? I check it every ten minutes.", 'cooler_night', '', 'calm'],
        ['TEO', "Everything's going round a bit. | That's normal. That's just trees.", 'teo_runs_close', '', 'tired'],
      ],
      choice: {
        ask: 'Teo is alone, with half the night still to go.',
        options: [
          { t: 'Sit down. Only for ten minutes.', fx: (s) => ((s.f.rested = true), (s.hours -= 1)), note: 'His leg stops shouting at him.', after: 'You let Teo sit down in the dark, and an hour went by.', to: 'a1a2_rest' },
          { t: 'Keep running.', note: 'If he stops, he will not start again.', after: 'You kept Teo running all night.', to: 'a1a2_on' },
        ],
      },
    },
    a1a2_rest: {
      amb: 'night_jungle',
      shot: 'teo_sits_night',
      lines: [
        ['TEO', 'Do you remember when I broke the good plate? You said, a plate is only a plate.', 'teo_sits_night', '', 'warm'],
        ['TEO', 'And then you glued it for two days.', 'teo_sits_night', '', 'sly'],
        ['TEO', "That wasn't ten minutes. | Get up. Get up, get up, get up.", 'teo_sits_night', 'howlers', 'afraid'],
      ],
      next: 'a1a2_last',
    },
    a1a2_on: {
      amb: 'night_jungle',
      shot: 'teo_runs',
      lines: [
        ['TEO', 'Left foot. Right foot. | That was the left one again.', 'teo_runs', '', 'tired'],
        ['TEO', "I scored from here once. Not from here. From a field. | It was a very good goal, Mama. You were looking the other way.", 'teo_runs_close', '', 'sly'],
      ],
      next: 'a1a2_last',
    },
    a1a2_last: {
      amb: 'night_jungle',
      shot: 'teo_runs+dawn',
      lines: [['TEO', "It's getting light. That's the big tree. That's the last corner!", 'teo_runs+dawn', '', 'afraid']],
      action: {
        kind: 'dodge',
        label: 'Run!',
        ms: 7600,
        stakes: ['He falls', 'He stays on his feet'],
        need: 0.5,
        ok: 'a1a2_itai',
        fail: 'a1a2_fell',
        failFx: (s) => (s.f.teoFell = true),
        okNote: 'He does not even slow down for the ditch.',
        failNote: 'He falls, and holds the box up in the air.',
        after: (s) => (s.f.teoFell ? 'Teo fell on the last corner, and held the box over his head.' : 'Teo ran the last corner as if somebody was watching.'),
      },
    },
    a1a2_fell: {
      amb: 'night_jungle',
      shot: 'teo_down_night',
      lines: [['TEO', "The box is fine. | I landed on me.", 'teo_down_night', 'splash', 'tired']],
      next: 'a1a2_itai',
    },
    a1a2_itai: {
      card: { title: 'Itai', when: 'Day 3, 6:00 in the morning', where: 'A village on the river', goal: 'Put it in her hands', cost: 11 },
      amb: 'village_day',
      shot: 'teo_home',
      lines: [
        ['TEO', "There. The blue one. | That's my house.", 'teo_home', '', 'tired'],
        ['ANA', "Teo? | Where are your shoes?", 'ana_home', '', 'shock'],
        ['TEO', 'I ran, Mama. The whole way.', 'teo_ana_home', '', 'tired'],
        ['TEO', 'Four degrees. Look at it. | Look at the number.', 'cooler_itai', 'latch', 'warm'],
        ['ANA', "You're burning. Sit down. Show me that leg.", 'ana_home', '', 'afraid'],
        ['TEO', 'After. The small ones get half. The doctor said it so many times. | In the arm.', 'teo_ana_home', '', 'stern'],
        (s) => (s.f.motherFirst ? ['TEO', 'And you go first. Rosa promised me. | It was in her plane.', 'teo_ana_home', '', 'warm'] : ['TEO', "Children first. I know. | I know, Mama. I agreed.", 'teo_ana_home', '', 'tired']),
        ['ANA', "All right. All right, I'm doing it. | Sit there, where I can see you.", 'ana_home', '', 'worry'],
        ['TEO', "I'm just going to sit here for ten minutes.", 'teo_step', '', 'tired'],
      ],
      next: 'a1a2_late',
    },
    a1a2_late: {
      amb: 'village_evening',
      shot: 'itai_landed',
      here: 'ROSA SAM GRANT',
      lines: [
        ['ROSA', 'Ana. | Did he get here?', 'rosa_itai', '', 'worry'],
        ['ANA', 'Every child in this village has a small red mark on the arm. Every one.', 'ana_close', '', 'calm'],
        ['ROSA', 'Where is he?', 'rosa_itai', '', 'afraid'],
        ['ANA', 'He sat down on the step. | He said ten minutes.', 'ana_close', '', 'sad'],
        ['SAM', 'He told me it was fine. | I let him tell me it was fine.', 'sam_itai', '', 'sad'],
      ],
      next: 'end_4',
    },
    end_4: {
      amb: 'village_day',
      shot: 'itai_day_two',
      here: 'ROSA',
      lines: [
        ['ANA', "It's a jaguar's tooth. He told everybody he killed it himself.", 'tooth', '', 'warm'],
        ['ROSA', 'He told me he found it.', 'rosa_day', '', 'sad'],
        ['ANA', '...He found it.', 'ana_day', '', 'sad'],
      ],
      end: {
        n: 4,
        title: 'The Boy Who Carried It',
        text: (s) =>
          `The children of Itai are back in the water. The tooth hangs in the window of a secondhand plane, and nobody is allowed to sit on the right.${s.f.promise ? ' On the tail, in very careful letters, it says The Catfish.' : ' Rosa flies in an old jacket that came back to her washed and folded, with a second name sewn into the collar.'}`,
        fates: () => ({
          ROSA: 'Still flying. The seat on the right is empty.',
          TEO: 'Ran sixty kilometers in one night. Sat down on the step.',
          SAM: 'Back at work. He looks at every foot now.',
          GRANT: 'Told a court everything, and changed his name.',
          VARGAS: 'In prison.',
        }),
      },
    },
  },
};
