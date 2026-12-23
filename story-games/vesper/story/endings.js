'use strict';
// The 36 last scenes: 12 outcomes, each told, kept or lost. The words under the title are read, not spoken.
const room = (on) => ({ set: 'room', amb: 'train_in', env: { roll: 0 }, on });
const p = (x, f, mood = 'calm', o = {}) => ({ x, f, mood, pose: 'rest', ...o });
const list = {};
const e = (n, v, title, stage, lines, text) => (list[`e${n}_${v}`] = { ...stage, lines, end: { n: (n - 1) * 3 + ['told', 'kept', 'lost'].indexOf(v) + 1, title, text } });
const home = room({ MARTA: p(-0.9, 1, 'warm', { sit: 1 }), PIA: p(0.05, -1, 'warm'), ADA: p(0.95, -1, 'warm') });
const two = (a, b) => room({ [a]: p(-0.5, 1), [b]: p(0.55, -1) });
const line = (on) => ({ set: 'bridge', amb: 'station', env: { roll: 0, dawn: 1 }, on });
const plat = (on) => ({ set: 'platform', amb: 'station', env: { roll: 0 }, on });
const seven = (on) => ({ set: 'compartment', amb: 'train_in', env: { roll: 1 }, on });

e(1, 'told', 'Thirty-One', home, [
  ['PIA', "There's another lady at the door. That's nineteen this week.", { cam: 'cu:PIA', mood: 'calm', fx: 'knock' }],
  ['MARTA', 'Is she looking for one of the names?', { cam: 'cu:MARTA', mood: 'warm' }],
  ['PIA', 'No. She is one of the names.', { cam: 'detail:news', mood: 'warm' }],
], 'The list was in every newspaper by spring. Twenty-six of the thirty-one children have found the door they came from. Ada answers the letters.');
e(1, 'kept', 'Room at the Table', home, [
  ['MARTA', 'You still have that list in your coat.', { cam: 'cu:MARTA', mood: 'worry' }],
  ['ADA', 'I will know when. Not yet. They are all still sleeping.', { cam: 'cu:ADA', mood: 'calm' }],
  ['PIA', 'Your soup is getting cold. Mama counted the spoons.', { cam: 'wide', mood: 'warm' }],
], 'Pia is home, and nobody paid for it with their life. Thirty names are still waiting in the lining of a coat, for someone brave enough to unpick it.');
e(1, 'lost', 'Only One', home, [
  ['PIA', 'What about the other thirty?', { cam: 'cu:PIA', mood: 'sad' }],
  ['ADA', 'I remember eleven of them. I say them every night.', { cam: 'cu:ADA', mood: 'sad' }],
  ['MARTA', 'Then we begin with eleven.', { cam: 'cu:MARTA', mood: 'stern' }],
], 'One child came home. The proof that there were others is gone, except for what Ada can remember in the dark.');

e(2, 'told', 'The Good Name', two('ADA', 'PIA'), [
  ['PIA', 'They printed his picture. He looks surprised.', { cam: 'detail:news', mood: 'calm', fx: 'paper' }],
  ['ADA', 'He always looked surprised when he did something right.', { cam: 'cu:ADA', mood: 'warm' }],
], 'Emil went to prison the day the names were printed. He is the most famous prisoner in the country, which is the only reason he is still alive.');
e(2, 'kept', 'Letters to a Cell', two('ADA', 'PIA'), [
  ['PIA', 'Dear Emil. We had snow again. Ada cut her hair, and it is not good.', { cam: 'cu:PIA', mood: 'warm' }],
  ['ADA', 'Tell him we are still holding the door.', { cam: 'cu:ADA', mood: 'sad' }],
], 'Emil got twelve years. The letters reach him with half the words blacked out. Pia has started hiding jokes in the other half.');
e(2, 'lost', 'The Other Brandt', two('ADA', 'MARTA'), [
  ['MARTA', 'They say there is no such prisoner.', { cam: 'cu:MARTA', mood: 'angry' }],
  ['ADA', 'I once told them I had no brother. They wrote it down.', { cam: 'cu:ADA', mood: 'sad' }],
], 'Without the list there was no story, and without a story there was no Emil Brandt. Ada goes to the barrier every Sunday and asks for him by name.');

e(3, 'told', 'Halm, by Morning', two('ADA', 'MARTA'), [
  ['MARTA', 'It is on the front page. They spelled his name right.', { cam: 'detail:news', mood: 'sad', fx: 'paper' }],
  ['ADA', 'It is a good name. He said so.', { cam: 'cu:ADA', mood: 'sad' }],
], 'Emil Brandt was found when the snow melted, a few steps from the line. The story he died for ran on every front page he had ever been turned away from.');
e(3, 'kept', 'An Empty Seat', two('ADA', 'PIA'), [
  ['PIA', 'You laid five places. We are four.', { cam: 'cu:PIA', mood: 'calm' }],
  ['ADA', 'I know how many we are.', { cam: 'cu:ADA', mood: 'sad' }],
], 'Pia is home. Ada keeps the list, and sets one place too many, and does not explain either of them.');
e(3, 'lost', 'Right Behind You', line({ ADA: p(-0.4, 1, 'sad'), PIA: p(0.45, -1, 'sad') }), [
  ['PIA', 'Can we wait a little longer?', { cam: 'cu:PIA', mood: 'sad' }],
  ['ADA', 'We can wait until the lamp goes out.', { cam: 'two:ADA,PIA', mood: 'sad', fx: 'lullaby' }],
], 'The snow kept Emil, and the names with him. Every winter, on the last night of the timetable, two people stand at the bridge and leave a lamp.');

e(4, 'told', 'The Conductor’s Statement', two('ADA', 'JANEK'), [
  ['JANEK', 'Miss, the judge asked if you have anything to add.', { cam: 'cu:JANEK', mood: 'worry' }],
  ['ADA', 'Yes. There were fourteen doors, and I closed every one of them. Write that down.', { cam: 'cu:ADA', mood: 'stern' }],
], 'Ada’s trial was meant to be secret. By the second day there were eleven mothers in the gallery. She got nine years, and every one of the names was read into the record.');
e(4, 'kept', 'Nine Buttons', two('PIA', 'MARTA'), [
  ['MARTA', "That coat is much too big for you.", { cam: 'cu:MARTA', mood: 'warm' }],
  ['PIA', 'She put it on me before they took her. There is something sewn inside. I can feel it.', { cam: 'cu:PIA', mood: 'shock', fx: 'paper' }],
], 'Ada went back over the bridge in her shirtsleeves. Pia grew into the coat the year she turned sixteen, and that was the year she unpicked the lining.');
e(4, 'lost', 'Three Days', two('PIA', 'MARTA'), [
  ['PIA', 'Last time they kept her for three days. It has been sixty-one.', { cam: 'cu:PIA', mood: 'worry' }],
  ['MARTA', 'Then today we count it together.', { cam: 'cu:MARTA', mood: 'sad' }],
], 'Ada confessed to a crime there was no longer any proof of. The Office found that very funny, and kept her anyway.');

e(5, 'told', 'Full Steam', two('ADA', 'PIA'), [
  ['PIA', 'They named an engine after him.', { cam: 'cu:PIA', mood: 'warm' }],
  ['ADA', 'He would have hated the colour.', { cam: 'cu:ADA', mood: 'sad' }],
], 'Bruno took the Vesper round the bend with the valve still in his fist, far enough that nobody else was hurt. The boiler was heard in three towns. The names were heard further.');
e(5, 'kept', 'Terrible Soup', room({ BRUNO: p(-0.75, 1, 'tired', { sit: 1 }), ADA: p(0.6, -1, 'shock') }), [
  ['BRUNO', 'Eleven days, on foot. And she still makes it with turnips.', { cam: 'cu:BRUNO', mood: 'warm' }],
  ['ADA', 'You had no eyebrows when you left?', { cam: 'cu:ADA', mood: 'shock' }],
  ['BRUNO', 'I jumped, Ada. A bit late.', { cam: 'two:BRUNO,ADA', mood: 'warm' }],
], 'Bruno jumped. He walked into Halm eleven days later with no eyebrows and no train. He says the soup is terrible. He has had three bowls.');
e(5, 'lost', 'The Last Fire', line({ ADA: p(-0.35, 1, 'sad', { pose: 'lamp' }), PIA: p(0.5, -1, 'sad') }), [
  ['ADA', 'Eleven years, and he never once asked me what was in the extra carriage.', { cam: 'cu:ADA', mood: 'sad' }],
  ['PIA', 'Maybe he knew.', { cam: 'cu:PIA', mood: 'sad' }],
], 'They found the engine in the river, with its fire still warm. They never found Bruno, or anything that proved why he had done it.');

e(6, 'told', 'An Inspector Resigns', room({ DAHL: p(-0.3, 1, 'calm', { sit: 1 }), JANEK: p(0.75, -1, 'worry') }), [
  ['JANEK', 'Sir, the newspapers are outside. They have the list. Your name is on it.', { cam: 'cu:JANEK', mood: 'worry' }],
  ['DAHL', 'Good. Let them in, Corporal. I have twenty years of second questions to answer.', { cam: 'cu:DAHL', mood: 'calm' }],
], 'Viktor Dahl opened his front door and talked for six days. Nobody from the Office had ever done that. By the summer there was no Office.');
e(6, 'kept', 'Toast in Triangles', two('MARTA', 'PIA'), [
  ['MARTA', 'What is wrong with the toast?', { cam: 'cu:MARTA', mood: 'worry' }],
  ['PIA', 'Nothing. It is just square.', { cam: 'cu:PIA', mood: 'sad' }],
  ['MARTA', 'Show me how he did it.', { cam: 'two:MARTA,PIA', mood: 'warm', fx: 'lullaby' }],
], 'He let her go, and he kept his word, and he did not look. On her birthday a parcel comes from the other side of the border. There is never a name on it.');
e(6, 'lost', 'Little Bird', room({ DAHL: p(0, 1, 'sad', { sit: 1 }) }), [
  ['DAHL', 'Ninety-eight. Ninety-nine. A hundred. Coming, ready or not.', { cam: 'med:DAHL', mood: 'sad' }],
], 'He told the Office she had died in the snow, and they believed him. He is the only man in the country who knows it is a lie. He still sits outside her door.');

e(7, 'told', 'Both Their Names', room({ DAHL: p(-0.95, 1, 'worry', { sit: 1 }), PIA: p(0, 1, 'warm'), MARTA: p(0.95, -1, 'stern') }), [
  ['MARTA', 'You will tell the court everything? With your own name on it?', { cam: 'cu:MARTA', mood: 'stern' }],
  ['DAHL', 'Mine first. It is at the top of the page.', { cam: 'cu:DAHL', mood: 'sad' }],
  ['PIA', 'Then I want both names too. Pia Lorne Dahl. I have practised it.', { cam: 'cu:PIA', mood: 'warm' }],
], 'He was the first witness, and the first to be sentenced. Pia visits on Thursdays. Marta drives her there, and waits in the car. Last week she came in.');
e(7, 'kept', 'Two Coats in the Hall', room({ DAHL: p(-0.95, 1, 'worry'), PIA: p(0, 1, 'warm'), MARTA: p(0.95, -1, 'stern') }), [
  ['MARTA', 'You may sleep in the kitchen. I have not forgiven you.', { cam: 'cu:MARTA', mood: 'stern' }],
  ['DAHL', 'I know. Thank you for the blanket.', { cam: 'cu:DAHL', mood: 'sad' }],
  ['PIA', 'There are two coats in the hall. I counted them twice.', { cam: 'cu:PIA', mood: 'warm' }],
], 'It is not a family. It is a kitchen floor, a locked bedroom door, and a girl who eats breakfast with both of them. It is a beginning.');
e(7, 'lost', 'What He Never Said', room({ DAHL: p(-0.55, 1, 'sad'), MARTA: p(0.6, -1, 'stern') }), [
  ['MARTA', 'How many others were there?', { cam: 'cu:MARTA', mood: 'stern' }],
  ['DAHL', 'I do not know.', { cam: 'cu:DAHL', mood: 'worry' }],
  ['MARTA', 'You blinked twice, Mr Dahl.', { cam: 'cu:MARTA', mood: 'angry' }],
], 'He gave up everything to stay near her. But he knows the names are gone, and that nobody can prove he is hiding it. Pia can tell. She is waiting for him to say it.');

e(8, 'told', 'She Reads the Paper', room({ PIA: p(-0.5, 1, 'sad'), DAHL: p(0.6, -1, 'worry') }), [
  ['PIA', 'Number nineteen. That is me. You knew.', { cam: 'detail:news', mood: 'sad', fx: 'paper' }],
  ['DAHL', 'I was going to tell you.', { cam: 'cu:DAHL', mood: 'sad' }],
  ['PIA', 'When? I would like the exact date, please.', { cam: 'cu:PIA', mood: 'stern' }],
], 'She went home with the father she knew. A week later his lie was printed on the front page, and she read it to him out loud at breakfast.');
e(8, 'kept', 'The Locked Study', room({ PIA: p(-0.5, 1, 'calm'), DAHL: p(0.6, -1, 'calm') }), [
  ['PIA', 'Why is the study locked again?', { cam: 'cu:PIA', mood: 'calm' }],
  ['DAHL', 'It is only work, little bird.', { cam: 'cu:DAHL', mood: 'sad' }],
], 'She is loved, and warm, and lied to. Somewhere there is a coat with her name in it. She has noticed that he keeps the key in his left shoe.');
e(8, 'lost', 'A Quiet House', room({ DAHL: p(0.35, -1, 'warm', { sit: 1 }), PIA: p(-0.5, 1, 'calm') }), [
  ['DAHL', 'Did you have a good holiday?', { cam: 'cu:DAHL', mood: 'warm' }],
  ['PIA', 'There was a lady on a bridge. She had my nose.', { cam: 'cu:PIA', mood: 'sad' }],
], 'Nobody ever spoke about that night again. Across the border, Marta Lorne still meets every train, although there are no more trains.');

e(9, 'told', 'He Cannot Look at Her', room({ PIA: p(-0.6, 1, 'angry', { sit: 1 }), DAHL: p(0.7, 1, 'sad') }), [
  ['PIA', 'Say her name. My mother. It is in all the newspapers.', { cam: 'cu:PIA', mood: 'angry' }],
  ['DAHL', 'Eat your breakfast.', { cam: 'med:DAHL', mood: 'sad' }],
], 'He got her back, and he lost her on the same night. The whole country knows what he did. There are photographers at the gate, and he has stopped going outside.');
e(9, 'kept', 'The Button in the Drawer', room({ DAHL: p(-0.45, 1, 'stern'), PIA: p(0.6, -1, 'afraid') }), [
  ['DAHL', 'That is not a toy. Give it to me.', { cam: 'detail:button', mood: 'stern' }],
  ['PIA', 'It is not yours either.', { cam: 'cu:PIA', mood: 'sad' }],
], 'He locked the button in his desk. She found the key in eleven days. She is only waiting for the snow to melt.');
e(9, 'lost', 'Dragged', line({ MARTA: p(0.5, -1, 'sad', { pose: 'plead' }) }), [
  ['MARTA', 'Pia? Little one? I am still here. I am not going anywhere.', { cam: 'cu:MARTA', mood: 'sad' }],
], 'The barrier closed at six. There is a mark in the snow where two small shoes would not walk. By seven, it had snowed over that too.');

e(10, 'told', 'Compartment Seven', seven({ PIA: p(-1.15, 1, 'warm', { sit: 1 }), ADA: p(0.3, -1, 'warm') }), [
  ['PIA', 'Papa on Mondays. My mother on Fridays. That leaves five days for the train.', { cam: 'cu:PIA', mood: 'calm' }],
  ['ADA', 'And school?', { cam: 'cu:ADA', mood: 'stern' }],
  ['PIA', 'I have done the timetable. I am never late.', { cam: 'wide', mood: 'warm' }],
], 'With the names in every paper, nobody dared to take her from the only person she had chosen. The new timetable is in her handwriting.');
e(10, 'kept', 'The Girl Who Counts', plat({ ADA: p(-0.55, 1, 'warm', { pose: 'lamp' }), PIA: p(0.4, -1, 'calm') }), [
  ['PIA', 'Fourteen doors. All shut.', { cam: 'cu:PIA', mood: 'calm' }],
  ['ADA', 'Who taught you to check twice?', { cam: 'cu:ADA', mood: 'warm' }],
  ['PIA', 'You did. You just never noticed me noticing.', { cam: 'two:ADA,PIA', mood: 'warm', fx: 'whistle' }],
], 'She belongs to no country, no office and no paper. She belongs to a train. In the lining of the conductor’s coat, thirty names are waiting for her to be old enough.');
e(10, 'lost', 'Off the Books', seven({ ADA: p(0.35, -1, 'worry'), PIA: p(-1.15, 1, 'calm', { sit: 1 }) }), [
  ['ADA', 'If anyone asks, you are not here.', { cam: 'cu:ADA', mood: 'worry' }],
  ['PIA', 'I know. I have never been anywhere.', { cam: 'cu:PIA', mood: 'sad' }],
], 'There is no list, no logbook line, and no proof that she exists. It keeps her safe. Some nights she says her own name out loud, just to hear it.');

e(11, 'told', 'Everybody Was Lying', line({ MARTA: p(-0.5, 1, 'worry'), ADA: p(0.5, -1, 'sad') }), [
  ['MARTA', 'All of those names, and she would not even tell me hers.', { cam: 'cu:MARTA', mood: 'sad' }],
  ['ADA', 'She will read it. She reads everything. Then she will know which of us to come back to.', { cam: 'cu:ADA', mood: 'sad' }],
], 'She walked away with the whole truth printed behind her. A baker in the next valley sells a loaf each week to a girl who counts her change twice.');
e(11, 'kept', 'Sixty-One Seconds', line({ ADA: p(0, 1, 'afraid', { pose: 'lamp' }) }), [
  ['ADA', 'Fifty-nine. Sixty. Sixty-one.', { cam: 'cu:ADA', mood: 'worry' }],
  ['ADA', 'Pia?', { cam: 'wide', mood: 'sad', fx: 'lullaby' }],
], 'Ada counted, as she had promised. The footprints went as far as the trees. There, on a branch, hung one brass button.');
e(11, 'lost', 'The Empty Trunk', room({ ODILE: p(-0.6, 1, 'sad', { sit: 1 }), ADA: p(0.6, -1, 'sad') }), [
  ['ODILE', 'I did that trick for thirty years, dear. I never once liked the part where they are gone.', { cam: 'cu:ODILE', mood: 'sad' }],
  ['ADA', 'How did you bring him back?', { cam: 'cu:ADA', mood: 'sad' }],
  ['ODILE', 'He had to want to.', { cam: 'cu:ODILE', mood: 'sad' }],
], 'No list, no girl, no witness. As far as the world is concerned, nobody called Pia ever took the Vesper.');

e(12, 'told', 'Found by the Snowploughs', { set: 'snow', amb: 'station', env: { roll: 0, dawn: 1 }, on: { ADA: p(-0.6, 1, 'tired'), PIA: p(0.4, -1, 'calm') } }, [
  ['PIA', 'There are lights coming. They have cameras, not guns.', { cam: 'cu:PIA', mood: 'shock' }],
  ['ADA', 'Then somebody got through on foot.', { cam: 'cu:ADA', mood: 'warm', fx: 'whistle' }],
], 'The train never reached Halm, but the list did. When the ploughs broke through, half the world was standing behind them. Nobody could make a child disappear in front of that many cameras.');
e(12, 'kept', 'Fourteen Doors', seven({ PIA: p(-1.15, 1, 'calm', { sit: 1 }), ADA: p(0.2, -1, 'worry') }), [
  ['ADA', 'I have locked all fourteen from the inside.', { cam: 'cu:ADA', mood: 'stern' }],
  ['PIA', 'How long can we stay?', { cam: 'cu:PIA', mood: 'worry' }],
  ['ADA', 'As long as there is coal.', { cam: 'wide', mood: 'tired' }],
], 'Forty people and one little girl held a train in the snow for nine days. On the tenth, the Office gave up. It was the first time it ever had.');
e(12, 'lost', 'Five Past Six', { set: 'snow', amb: 'hush', env: { roll: 0, dawn: 1 }, on: { ADA: p(-0.6, 1, 'sad'), DAHL: p(0.6, -1, 'sad') } }, [
  ['DAHL', 'She is asleep on the seat. I will carry her. I will not wake her.', { cam: 'cu:DAHL', mood: 'sad' }],
  ['ADA', 'Five minutes, Inspector. We missed it by five minutes.', { cam: 'cu:ADA', mood: 'sad' }],
], 'Across the gorge a woman stood at a closed barrier until the lamps were put out. Eleven years without a late train, and then this one.');
module.exports = list;
