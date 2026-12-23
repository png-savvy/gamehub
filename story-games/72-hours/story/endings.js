'use strict';
// The 30 endings: ten ways the story can go, each in three versions for what became of Itai. One short last scene is
// played (only by people who are certain to be alive), and then the words under the title are read, not spoken.
const OUTCOMES = [
  ['fallen', (s) => s.f.rosaDead],
  ['teo', (s) => s.f.teoDead],
  ['sam', (s) => s.f.samDead],
  ['thief', (s) => s.f.grantFled],
  ['bridge', (s) => s.f.sacrifice],
  ['judas', (s) => s.f.handed && s.f.grantDead],
  ['river', (s) => s.f.vargasDead],
  ['witness', (s) => s.f.freed && s.f.final !== 'sell'],
  ['press', (s) => s.f.final === 'press'],
  ['quiet', () => true],
];
const TIERS = ['saved', 'late', 'lost'];
const ITAI = { saved: 'Itai was saved', late: 'You came too late for some', lost: 'The vaccine never arrived' };
// Where the ledger, or the truth, ended up when nothing came of it.
const HOW = {
  police: 'Captain Ruiz lost the ledger within a week, and was promoted within a month.',
  burn: 'The ledger was ash by midnight, and every name in it slept well.',
  sell: 'Vargas paid in cash, and he paid all of it.',
  truth: 'Itai knows what is in its water now. It does not have any other water.',
  quiet: 'Nobody in Itai was ever told why the river is orange.',
};
const list = {};
const e = (outcome, tier, title, amb, shot, lines, text) => (list[`e_${outcome}_${tier}`] = { amb, shot, lines, end: { n: OUTCOMES.findIndex(([k]) => k === outcome) * 3 + TIERS.indexOf(tier) + 1, title, kicker: ITAI[tier], text } });

// ---------- Rosa did not come home ----------
e('fallen', 'saved', 'The Last Delivery', 'tower', 'tower', [
  ['LUZ', "Itai keeps asking who brought the box. I told them. | I told them twice.", 'luz_close', 'radio_off', 'sad'],
  ['LUZ', "Gull, this is Lume. The runway's clear, Rosa. | Any time you like.", 'tower', 'radio', 'sad'],
], 'Every child in Itai got a dose, and the fever stopped at the riverbank. The tower at Puerto Lume still keeps the Gull’s frequency open. Nobody has asked Luz to close it.');
e('fallen', 'late', 'Time of Arrival', 'tower', 'tower', [
  ['LUZ', "There's a form. It wants to know what time the Gull arrived.", 'tower', 'paper', 'tired'],
  ['LUZ', "Late. | I'm just going to write late.", 'luz_close', '', 'sad'],
], 'Some of the doses were still good. Not enough of them. The form had one line for the pilot’s name, so Luz turned it over and used the back as well.');
e('fallen', 'lost', 'Gull, Come In', 'tower_rain', 'tower_rain', [
  ['LUZ', 'Gull, this is Lume. Come in.', 'tower_rain', 'radio', 'calm'],
  ['LUZ', "Rosa. It's raining here. | Come in.", 'luz_rain', 'static', 'sad'],
], (s) => `${s.f.coolerLost === 'warm' ? 'The box got to Itai too warm to use.' : 'The search boats found a white box in the reeds, open and empty.'} ${s.f.rosaDied ? 'They buried Rosa above the landing, in her flight jacket.' : 'A day later the river gave back a flight jacket, with a name sewn in the collar.'} The fever went on down the river, the way Sam had said it would.`);

// ---------- Teo did not come home ----------
e('teo', 'saved', 'The Boy Who Carried It', 'village_day', 'itai_day_two', [
  ['ANA', "It's a jaguar's tooth. He told everybody he killed it himself.", 'tooth', '', 'warm'],
  ['ROSA', 'He told me he found it.', 'rosa_day', '', 'sad'],
  ['ANA', '...He found it.', 'ana_day', '', 'sad'],
], (s) => `The children of Itai are back in the water. The tooth hangs in the window of a secondhand plane, and nobody is allowed to sit on the right.${s.f.promise ? ' On the tail, in very careful letters, it says The Catfish.' : ''}`);
e('teo', 'late', 'Number Nine', 'village_day', 'itai_day_two', [
  ['ROSA', 'It worked for most of them.', 'rosa_day', '', 'sad'],
  ['ANA', "I know which ones, Rosa. | I know all of them. Sit down.", 'ana_day', '', 'tired'],
], 'Teo carried the box for three days, and it was half a day too late. His mother washed the red shirt with the nine on it, folded it, and gave it to the first boy it would fit.');
e('teo', 'lost', 'Empty Hands', 'village_day', 'itai_dawn_two', [
  ['ROSA', "I haven't got anything to give you.", 'rosa_dawn', '', 'sad'],
  ['ANA', "No. | Come and sit with me anyway.", 'itai_dawn_two', '', 'sad'],
], 'The medicine was lost, and then Teo was, and Rosa told his mother both things. They sat on the landing until it was light, and neither of them said anything else.');

// ---------- Sam did not come home ----------
e('sam', 'saved', 'The Truck', 'airstrip', 'strip_two', [
  ['TEO', 'They want to put his name on the clinic.', 'strip_teo', '', 'calm'],
  ['ROSA', "He'd hate that.", 'strip_rosa', '', 'warm'],
  ['TEO', "That's what I told them. | So they're using his daughter's.", 'strip_teo', '', 'warm'],
  (s) => (s.f.talkSam ? ['ROSA', "The king's daughter.", 'strip_rosa', '', 'sad'] : ['ROSA', '...He had a daughter?', 'strip_rosa', '', 'shock']),
], 'Every dose reached Itai, and every name on the list has a line through it. The new sign in Puerto Lume says Adaeze House. There is always a truck outside with the keys in it, and anybody who needs it can take it.');
e('sam', 'late', 'Forty', 'village_day', 'itai_day_teo', [
  ['ROSA', 'Forty. | I keep counting, and it keeps being forty.', 'rosa_day_teo', '', 'tired'],
  ['TEO', "He'd tell you to stop counting.", 'teo_day', '', 'sad'],
  ['ROSA', "He'd tell me to eat something.", 'rosa_day_teo', '', 'warm'],
], 'Nobody left in the boat knew what Sam knew. They did what they could with a box of half-warm medicine, and it saved forty people out of sixty. Rosa learned to give an injection that winter. Properly, this time.');
e('sam', 'lost', 'Two Straps', 'airstrip', 'strip_two', [
  ['TEO', "That's four flights this week, and nobody's paying you.", 'strip_teo', '', 'worry'],
  ['ROSA', 'Is the box in?', 'strip_rosa', '', 'calm'],
  ['TEO', 'Two straps. | Four degrees.', 'cooler_strap_end', 'click', 'warm'],
], 'The fever went down the river, the way Sam had said it would. Rosa flies medicine up the Serpa every week now, and never sends a bill. Teo checks the temperature every ten minutes.');

// ---------- Grant ran ----------
e('thief', 'saved', 'Sorry About the Canoe', 'village_day', 'itai_day_teo', [
  ['TEO', 'He left his tie. There was a note under it.', 'tie', '', 'calm'],
  ['ROSA', 'What does it say?', 'rosa_day_teo', '', 'worry'],
  ['TEO', "It says, sorry about the canoe.", 'teo_day', 'paper', 'sly'],
], 'Itai was saved, and that part was done right. Somewhere in Ohio, a nine-year-old has a father who is home all the time now, and never answers the door.');
e('thief', 'late', 'The Man in the Light Suit', 'airstrip', 'strip_two', [
  ['ROSA', 'That man at the gate. In the light suit.', 'strip_rosa', '', 'shock'],
  ['TEO', "It's not him. | It's never him.", 'strip_teo', '', 'tired'],
], 'The vaccine came late, and some people in Itai say it was because you slowed down for a liar. The liar was gone before anybody could ask him. Rosa still turns round for light-colored suits.');
e('thief', 'lost', 'Every Man for Himself', 'village_day', 'itai_dawn_teo', [
  ['TEO', "So he's got a boat, and a head start.", 'teo_dawn', '', 'angry'],
  ['ROSA', "And we've got each other.", 'rosa_dawn_teo', '', 'warm'],
  ['TEO', "I'd rather have the boat.", 'teo_dawn', '', 'sly'],
], 'There is nothing in Itai but fever and orange water, and the one man who could explain it is a long way downstream. Everybody walked out of the forest alive. It is hard to say that anybody won.');

// ---------- Grant gave his life ----------
e('bridge', 'saved', 'A Good Bridge', 'airstrip', 'strip_two', [
  ['ROSA', 'Dear Emily. | I flew your father for a while.', 'letter_emily', 'paper', 'sad'],
  ['TEO', 'Tell her about the bridge.', 'strip_teo', '', 'warm'],
  ['ROSA', 'It only had to hold once. | It held.', 'letter_emily', '', 'warm'],
], 'Itai is safe. Grant Holloway was a thief and a liar, and he is the reason that anybody got there. The letter reached Ohio in March. It is on a bedroom wall, next to a drawing of a bridge with four people on it.');
e('bridge', 'late', 'The Right-Hand Column', 'village_day', 'itai_day_two', [
  ['ANA', 'Which one was he? The one in the suit?', 'ana_day', '', 'calm'],
  ['ROSA', 'The accountant.', 'rosa_day', '', 'sad'],
  ['ANA', 'Then write it down for him. | Forty.', 'ana_day', '', 'stern'],
], 'You were late, and there was not enough for everybody. Without Grant there would have been none at all. In Itai there is a page with his name on it, and in the right-hand column, one number.');
e('bridge', 'lost', 'The Last Honest Thing', 'river_calm', 'bank_two', [
  ['TEO', "The medicine was already gone. | He knew that.", 'bank_teo', '', 'worry'],
  ['ROSA', 'He knew.', 'bank_rosa', '', 'sad'],
  ['TEO', 'So who was it for?', 'bank_teo', '', 'sad'],
  ['ROSA', "Us, I think. | I don't think he'd done that before.", 'bank_rosa', '', 'sad'],
], 'There was nothing left worth dying for when Grant Holloway went into the river. In six years of keeping very careful books, it is the only thing he never wrote down.');

// ---------- you gave Grant away ----------
e('judas', 'saved', 'Thirty Pieces', 'village_day', 'itai_day_three', [
  ['ANA', "They're calling you a hero. So why won't my son look at you?", 'ana_three', '', 'worry'],
  ['TEO', 'Ask her who paid for it.', 'teo_three', '', 'angry'],
], (s) => `${s.f.hidLedger ? 'Vargas never got his book. He got Grant.' : 'Vargas kept his word. Men like him always keep the promises that cost them nothing.'} They found Grant in the river a week later, and nobody came to claim him.`);
e('judas', 'late', 'When the Water Is Flat', 'river_calm', 'bank_two', [
  ['ROSA', 'I see him sometimes. When the water is flat.', 'bank_rosa', '', 'sad'],
  ['TEO', 'What does he say?', 'bank_teo', '', 'worry'],
  ['ROSA', "He says he'd understand.", 'bank_rosa', '', 'sad'],
], 'One man, for a safe walk to Itai, and you were still too late for some of them. Rosa has done the sum many times. She was never any good with numbers. He was.');
e('judas', 'lost', 'With Thanks', 'airstrip', 'strip_two', [
  (s) => s.f.hidLedger ? [
    ['TEO', 'They found Grant, down at the bend. | They need a name for the stone.', 'strip_teo', '', 'sad'],
    ['ROSA', "Holloway. | Two L's.", 'strip_rosa', '', 'sad'],
  ] : [
    ['TEO', 'There was a bottle of wine on your seat. The card says, with thanks. A. V.', 'wine', '', 'angry'],
    ['ROSA', 'Give it to me. | The river can have it.', 'strip_rosa', '', 'stern'],
  ],
], (s) => s.f.hidLedger ? 'You gave Vargas the man he wanted, and lied to him about the book, and Itai got nothing for any of it. Rosa paid for the stone. It has a bridge on it.' : 'You gave Vargas the man he wanted, and Itai got nothing. He sends a bottle every Christmas. It is probably very good wine.');

// ---------- the river took Vargas ----------
e('river', 'saved', 'Brown', 'river_calm', 'bank_clean', [
  ['TEO', "It's brown.", 'bank_clean_teo', '', 'shock'],
  ['ROSA', "It's a river. They're brown.", 'bank_clean_rosa', '', 'sly'],
  ['TEO', "Not this one. | Not since I was seven.", 'bank_clean_teo', '', 'warm'],
], 'Nobody wanted to run the mine after Aurelio Vargas, and in a month it was only a hole. The first fish came back before the rains. Nobody in Itai has eaten one. They just like to look at them.');
e('river', 'late', 'The Big Pot', 'village_day', 'itai_day_three', [
  ['TEO', "Mama, there's people on the road. Hundreds. They've still got the chains on.", 'teo_three', '', 'shock'],
  ['ANA', 'Then get the big pot.', 'ana_three', '', 'stern'],
], 'With Vargas dead, nobody at the mine could remember who they were supposed to be afraid of, and they walked home. Itai had lost some of its own that week. It fed four hundred strangers.');
e('river', 'lost', 'Ashes and Water', 'village_day', 'itai_dawn_teo', [
  ['TEO', "We're going up to the mine tonight. We need people to carry the fuel.", 'teo_dawn', '', 'stern'],
  ['ROSA', 'How much fuel?', 'rosa_dawn_teo', '', 'calm'],
  ['TEO', 'All of it.', 'teo_dawn', '', 'angry'],
], 'The river had taken Vargas, and the medicine was gone too. The village buried its dead, and then it walked up the road to the mine, very quietly, in one long line. Rosa carried two cans.');

// ---------- the workers spoke ----------
e('witness', 'saved', 'Forty Witnesses', 'airstrip', 'strip_two', [
  ['TEO', "The judge asked if anybody from the landing would like to speak.", 'paper_front', 'paper', 'calm'],
  ['ROSA', 'And?', 'strip_rosa', '', 'worry'],
  ['TEO', 'They all stood up.', 'strip_teo', '', 'warm'],
], 'Vargas could buy a judge. He could not buy forty people who remembered his voice. The new school in Itai has their names over the door. All forty, so the letters are very small.');
e('witness', 'late', 'The Swing', 'village_day', 'itai_day_teo', [
  ['TEO', "One of the men from the landing brought this. It's his chain.", 'chain', 'chains', 'calm'],
  ['ROSA', 'What does he want us to do with it?', 'rosa_day_teo', '', 'worry'],
  ['TEO', "He says it's strong. | He says, make a swing.", 'teo_day', '', 'warm'],
], 'Some of the children it was meant for are gone. The mine is shut, and Vargas is in a cell with a very small window. In Itai there is a swing that will hold anybody.');
e('witness', 'lost', 'The River Remembers', 'village_day', 'itai_day_three', [
  ['ANA', 'Who are all those people? They never even met us.', 'ana_three', '', 'shock'],
  ['ROSA', "They're from the landing. They've come for the funerals.", 'rosa_three', '', 'sad'],
], 'All forty of them came. They carried what needed carrying. Then they walked to the capital, and stood in front of a judge, and began with the names from Itai.');

// ---------- the newspapers ----------
e('press', 'saved', 'Page One', 'airstrip', 'strip_three', [
  ['TEO', "Page one! They put him on page one!", 'paper_front', 'paper', 'warm'],
  (s) => (s.f.pictures ? ['SAM', "That's my thumb, in the corner. | I was never any good with a camera.", 'strip_sam', '', 'sly'] : ['SAM', 'And page two, and page three. | Who is this policeman on page twelve?', 'strip_sam', '', 'sly']),
], 'They printed all of it. Vargas was arrested on his own landing, in front of his own men. By the next rains the Serpa ran clear at Itai, and Teo’s mother went down to it and washed her face.');
e('press', 'late', 'Not in the Paper', 'airstrip', 'strip_three', [
  ['ROSA', "They got the judges. They got the governor. | They didn't print the children.", 'paper_front', 'paper', 'sad'],
  ['SAM', 'Give me a pen.', 'strip_sam', '', 'stern'],
], 'It ran to sixteen pages, and half the province went to prison. The children who were too late for the box were not in it. Every year, on the same morning, somebody in Itai reads their names out loud.');
e('press', 'lost', 'A Paper Victory', 'airstrip', 'strip_three', [
  ['TEO', 'People keep shaking my hand.', 'strip_teo_three', '', 'sad'],
  ['SAM', "Let them. | It's for them. It isn't for you.", 'strip_sam', '', 'sad'],
], 'Vargas went to prison, and twenty men like him. The fever went down the river, the way Sam had said it would. People cross the street to say congratulations.');

// ---------- nobody said anything ----------
e('quiet', 'saved', 'The Price of Quiet', 'river_calm', 'bank_two', [
  ['TEO', 'The little ones are swimming again.', 'bank_teo', '', 'warm'],
  ['ROSA', 'In that?', 'bank_rosa', '', 'worry'],
  ['TEO', "It's the only river we've got.", 'bank_teo', '', 'sad'],
], (s) => `${HOW[s.f.final]} Every child in Itai got a dose, and that is the part everybody tells. The mine is still open, and the river is still that color. You saved a village from one poison, and left it drinking another.`);
e('quiet', 'late', 'Business as Usual', 'airstrip', 'strip_brito', [
  ['BRITO', 'Good morning. Señor Vargas would like to know what you have seen from the air.', 'strip_brito_close', 'car_door', 'calm'],
  ['ROSA', "I fly medicine. | That's all I've seen.", 'strip_brito_rosa', '', 'tired'],
], (s) => `${HOW[s.f.final]} Some of the children did not live. The mine is open. Once a month a man in dark glasses comes to ask Rosa a question, and once a month she gives him the same answer.`);
e('quiet', 'lost', 'The Weather', 'airstrip', 'strip_sam_two', [
  ['ROSA', "I don't fly the Serpa any more.", 'strip_rosa_sam', '', 'tired'],
  ['SAM', 'Because of the weather?', 'strip_sam_two', '', 'sad'],
  ['ROSA', "That's what I tell people.", 'strip_rosa_sam', '', 'sad'],
], (s) => `The medicine was lost. ${HOW[s.f.final]} The fever comes back every rainy season. So does Vargas. He has bought a second truck.`);

const pick = (s) => `e_${OUTCOMES.find(([, is]) => is(s))[0]}_${s.f.tier || 'lost'}`;

// What became of everybody, for the last screen.
function fates(s) {
  const f = s.f;
  const jailed = !f.vargasDead && (f.final === 'press' || (f.freed && f.final !== 'sell'));
  return [
    ['ROSA', f.rosaDied ? 'Died in the boat, in sight of Itai.' : f.rosaDead ? 'Lost in the Serpa.' : f.sold ? 'Rich. She has not flown since.' : f.cash ? "Paid the bank with Grant's money." : 'Still flying. Still broke.'],
    ['TEO', f.teoDead ? 'Died within sight of home.' : f.promise && !f.rosaDead ? 'Learning to fly, from the seat on the right.' : f.teoBite || f.teoArm ? 'Home, with a scar he shows to everybody.' : 'Home, with his mother.'],
    ['SAM', f.samDead ? (f.samAbandoned || f.samShot || f.samTaken ? "Killed by Vargas's men." : f.samLeft ? 'Found at the wreck, too late.' : 'Died of his wounds in Itai.') : f.samFoundAlive ? 'Found alive at the wreck, three days later.' : 'Back at work.'],
    ['GRANT', f.grantFled ? 'Gone. Nobody has heard from him.' : f.sacrifice ? 'Went into the river, and stayed there.' : f.handed ? 'Given to Vargas. Found a week later.' : f.grantDead ? 'Died of his wounds in Itai.' : jailed ? 'Told a court everything, and changed his name.' : 'Alive, and always looking behind him.'],
    ['VARGAS', f.vargasDead ? 'Taken by the river.' : jailed ? 'In prison.' : 'Still having his coffee at eight.'],
  ];
}
module.exports = { nodes: list, pick, fates, OUTCOMES };
