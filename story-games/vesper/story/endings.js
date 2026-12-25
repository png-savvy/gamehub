'use strict';
// Every way the night can end. Each one plays out: a few lines, then wordless shots (the reel), then its title over the last picture.
// tag   the line on its poster. A poster nobody has found yet shows only this, so it has to make people want the rest.
const { ADA, EMIL, PIA, DAHL, JANEK, BRUNO, MARTA, ODILE, row, scene, shot, is } = require('./say');

const nodes = {};
const end = (id, title, tag, text, place, on, lines, reel, o = {}) => (nodes[id] = { ...(place ? scene(place, on, lines) : { lines }), ...o, reel, end: { title, tag, text } });
const meet = (o = {}) => shot('morning', { PIA: { x: -0.6, f: 1, mood: 'worry' }, MARTA: { x: 1.4, f: -1, mood: 'sad', pose: 'reach' } }, 'wide', 6500, { play: 'cross', ...o });
const gone = (ms = 5000, o = {}) => shot('far', {}, 'wide', ms, { fx: 'whistle', ...o });
const alone = (who, mood, place = 'platform', ms = 4500) => shot(place, { [who]: { x: 0, f: 1, mood } }, 'wide', ms);

// ---------- the short nights ----------
end('e_time0', 'Right on Time', 'She was never late. That was the problem.', 'The Vesper reached the border at 5:58, two minutes early. Ada got a medal for it. She keeps it in a drawer, under the socks.',
  'corridor', { ADA: { x: 0, f: 1, mood: 'calm', pose: 'lamp' } }, [ADA('Tickets, please.', 'wide calm'), ADA('Tickets, please.', 'cu sad')],
  [shot('platform', row('EMIL:sad', 'PIA:sad'), 'wide', 4500, { env: { roll: 0, steam: 1 } }), gone()]);
end('e_job0', 'Employee of the Month', 'Somebody has to punch the tickets.', 'Inspector Dahl wrote a very kind letter to the railway. Ada’s picture hung in the station for a month. Nobody would sit next to her at lunch.',
  'corridor', row('ADA:calm', 'DAHL:warm'), [DAHL('An excellent service, conductor. I will write to your office.', 'wide warm'), ADA('Thank you, Inspector. Mind the step.', 'sad')],
  [shot('morning', { MARTA: { x: 0.8, f: -1, mood: 'sad' } }, 'wide', 5000), alone('ADA', 'sad')]);
end('e_tunnel0', 'Low Bridge', 'She stood up for herself. Once.', 'The tunnel was built in 1888, for shorter people. Pia, who was lying down, reached the border with a very good story. Ada woke up in a hospital in June.',
  'roof', row('ADA:stern', 'PIA:shock'), [ADA('I have worked on this line for nineteen years. I know exactly how high that tunnel is.', 'wide stern'), PIA('Ada, duck!', 'shock')],
  [shot('roof', { ADA: { x: 0.2, f: 1, mood: 'stern' } }, 'wide', 5200, { play: 'tunnel' }), gone(4500)]);
end('e_match0', 'Keep Away from Fire', 'The label was very clear.', 'They found the letter V from the side of the train in a village eleven kilometres away. Everybody had jumped out in time, because Pia can read in the dark.',
  'van', row('PIA:shock', 'ADA:calm:lamp'), [ADA('It says: KEEP AWAY FROM...', 'med calm'), PIA('Ada.', 'worry'), ADA('Oh.', 'shock')],
  [shot('far', {}, 'wide', 6000, { play: 'bang' }), shot('woods', row('PIA:tired', 'ADA:shock'), 'wide', 4500)]);
end('e_sleep0', 'Next Stop: Nowhere', 'The border closed at six. She woke up at seven.', 'It was the best sleep Ada had had in eight years. When she opened her eyes, the train was going home, and the seat next to her was empty.',
  'night7', { ADA: { x: 0, f: 1, mood: 'tired' } }, [ADA('Five minutes. I will only close my eyes for five minutes.', 'med tired')],
  [gone(4500), shot('room7', { ADA: { x: 0, f: 1, mood: 'shock' } }, 'cu:ADA', 4500), shot('morning', { MARTA: { x: 0.8, f: -1, mood: 'sad' } }, 'wide', 4500)], { do: (s) => (s.f.taken = 1) });
end('e_lever0', 'The Big Red Lever', 'There was a sign. Nobody read the sign.', 'The sign said: THIS LEVER LETS OUT ALL THE STEAM. The Vesper stood on the mountain for two days. The police came on skis.',
  'cab', row('ADA:shock', 'BRUNO:shock'), [BRUNO('Not that one! Any one but that one!', 'wide shock steam'), ADA('What does it do?', 'worry'), BRUNO('It stops being a train!', 'angry')],
  [shot('cab', row('ADA:shock', 'BRUNO:angry'), 'wide', 4500, { play: 'steamout' }), shot('snow', {}, 'wide', 5000)], { do: (s) => (s.f.taken = 1) });
end('e_soup0', 'The Wrong Soup', 'Two bowls. One mistake.', 'Dahl carried her to her bed, and took her shoes off, because he is a polite man. Then he went to find his daughter. The soup was tomato.',
  'dining', row('ADA:tired', 'DAHL:calm'), [DAHL('You look tired, conductor.', 'wide calm'), ADA('I feel wonderful. Who are all these people? Why is there a horse?', 'warm')],
  [shot('dining', row('ADA:tired', 'DAHL:worry'), 'wide', 5000, { play: 'nap' }), gone()], { do: (s) => (s.f.taken = 1) });
end('e_back0', 'Back Where We Started', 'All the way there. And all the way back.', 'Half a train rolled through the night, uphill and downhill, and stopped at Karrow Station at exactly 11:30. It was the first time that anything had ever arrived there early.',
  'coupling', { ADA: { x: -1.5, f: 1, mood: 'tired' }, PIA: { x: -2.1, f: 1, mood: 'warm' } }, [PIA('This is the fastest train I have ever been on.', 'med warm'), ADA('It is going the wrong way.', 'tired'), PIA('Yes. But so fast.', 'warm')],
  [shot('far', {}, 'wide', 4500, { env: { roll: -2.4, cut: 1 } }), shot('platform', row('ADA:tired', 'PIA:warm'), 'wide', 5000, { fx: 'brake' })], { env: { roll: -1.6, gone: 1 } });
end('e_fire', 'A Very Good Fire', 'You could see it for miles. That was the trouble.', 'Everybody saw the fire: the soldiers, the inspector, and a red coat on the other side of the river. Marta crossed the ice towards the light. She got there first.',
  'woods', row('PIA:warm', 'ADA:tired'), [PIA('It is warm. I like it here.', 'wide warm'), ADA('Somebody will come soon.', 'tired')],
  [shot('woods', { ADA: { x: -1.2, f: 1, mood: 'shock' }, PIA: { x: -0.5, f: 1, mood: 'shock' }, MARTA: { x: 1.6, f: -1, mood: 'afraid', pose: 'reach' } }, 'wide', 6500, { play: 'cross', env: { alone: 1, fire: 1 } })], { env: { alone: 1, fire: 1 } });

// ---------- over the bridge ----------
end('e_smash', 'Straight Through', 'The border was closed. The train was not.', 'The Vesper came into Halm Station with a barrier on its nose and nine soldiers’ hats on its roof. It has never been sent back. It runs a café now.',
  'cab', row('ADA:shock', 'BRUNO:warm', 'PIA:warm'), [BRUNO('Hold on to something! Hold on to anything!', 'wide warm'), PIA('Can I pull the whistle?', 'warm'), ADA('Pull it! Pull it all the way!', 'warm whistle')],
  [shot('bridge', {}, 'wide', 5600, { play: 'smash' }), meet()]);
end('e_half', 'Half a Bridge', 'They were almost across. The front half was.', 'The engine stopped with its nose in one country and its tail in another. Lawyers have been arguing about it ever since. Pia climbed out of the front window.',
  'cab', row('ADA:shock', 'BRUNO:tired', 'PIA:calm'), [BRUNO('We stopped.', 'wide tired brake'), ADA('Which side are we on?', 'shock'), PIA('I am on that side. You are on this side.', 'calm')],
  [shot('bridge', {}, 'wide', 6000, { play: 'stuck' }), meet()], { do: (s) => (s.f.stay = 1) });
end('e_boom', 'The Loudest Goodbye', 'She did not look back. She did not need to.', 'You could hear it in the capital. Nobody has ever built another bridge at Halm. On both sides of the river, people learned to wave.',
  'morning', row('ADA:stern', 'PIA:worry'), [PIA('Thirty-eight. Thirty-nine. Forty.', 'wide worry'), ADA('Now cover your ears.', 'stern')],
  [shot('morning', row('ADA:stern', 'PIA:shock:ears'), 'wide', 6000, { play: 'blast' }), meet({ env: { roll: 0, dawn: 1, broken: 1 } })]);
end('e_soon', 'Too Soon', 'One bridge. One match. One mother on the wrong side.', 'The bridge fell into the river at 5:52, with nobody on it. Pia stood on one side, and Marta stood on the other. They shouted to each other until it was dark, and again the next day, and the next. In spring there was a boat.',
  'bridge', { ADA: { x: -1.2, f: 1, mood: 'shock' }, PIA: { x: -0.5, f: 1, mood: 'shock' }, MARTA: { x: 2.3, f: -1, mood: 'shock' } }, [ADA('Get down!', 'wide shock')],
  [shot('bridge', { ADA: { x: -1.4, f: 1, mood: 'shock' }, PIA: { x: -0.8, f: 1, mood: 'shock', pose: 'ears' } }, 'wide', 5500, { play: 'blast' }), shot('morning', { PIA: { x: -0.4, f: 1, mood: 'sad', pose: 'raise' }, ADA: { x: -1.2, f: 1, mood: 'sad' } }, 'wide', 5000, { env: { roll: 0, dawn: 1, broken: 1 } })], { do: (s) => (s.f.stay = s.f.away = 1) });
end('e_vanish', 'The Vanishing Girl', 'For her last trick, she will need a volunteer.', 'The soldiers opened the trunk on the bridge, and it was empty. They opened it in Halm, and there she was. Madame Odile has never explained it. Not even to Pia.',
  'morning', { ODILE: { x: -0.6, f: 1, mood: 'warm', pose: 'raise' }, MARTA: { x: 1.4, f: -1, mood: 'afraid' } }, [MARTA('Where is she? Where is my daughter?', 'wide afraid'), ODILE('One. Two. Three.', 'warm')],
  [shot('morning', { ODILE: { x: -1.3, f: 1, mood: 'warm', pose: 'raise' }, PIA: { x: -0.3, f: 1, mood: 'warm' }, MARTA: { x: 1.6, f: -1, mood: 'shock' } }, 'wide', 6500, { play: 'cross' })]);
end('e_empty', 'An Empty Box', 'They heard it sneeze. They opened it. It was empty.', 'Nine soldiers looked inside, and saw nothing at all. While they argued about ghosts, a small girl walked past behind them, counting her steps. Odile spent the winter in prison, and taught the guards to juggle.',
  'bridge', { ODILE: { x: -0.7, f: 1, mood: 'shock' }, DAHL: { x: 0.6, f: -1, mood: 'stern' } }, [DAHL('Open the trunk, madame.', 'wide stern'), ODILE('If you insist, darling. But she has already gone.', 'sly')],
  [shot('bridge', { ODILE: { x: -1.0, f: 1, mood: 'sly' } }, 'wide', 4500, { play: 'opentrunk' }), meet()], { on: (s) => ({ ODILE: { x: -0.7, f: 1, mood: 'shock' }, ...(['hunt', 'friend', 'thrown', 'cut'].includes(s.f.dahl) ? { DAHL: { x: 0.6, f: -1, mood: 'stern' } } : { ADA: { x: 0.6, f: -1, mood: 'afraid' } }) }), lines: [(s) => ['hunt', 'friend', 'thrown', 'cut'].includes(s.f.dahl) ? DAHL('Open the trunk, madame.', 'wide stern') : ADA('They want you to open it, Odile.', 'wide afraid'), ODILE('If you insist, darling. But she has already gone.', 'sly')], do: (s) => (s.f.odileJail = 1) });
end('e_emil', 'Corporal Emil', 'He had the hat. He had the walk. He did not have the trousers.', 'Emil wore the uniform for a week, and got free coffee everywhere. The real corporal never asked for it back.',
  'morning', row('EMIL:warm', 'PIA:warm', 'MARTA:shock'), [EMIL('Prisoner delivered, madam. Sign here, please.', 'wide warm'), MARTA('Pia?', 'shock'), PIA('He is not a real policeman. He is Emil.', 'warm')],
  [meet(), shot('morning', { EMIL: { x: -0.3, f: 1, mood: 'warm', pose: 'raise' } }, 'wide', 4500)]);
end('e_shoes', 'Dancing Shoes', 'It was a perfect disguise. From the ankles up.', 'Emil saw them looking at his shoes, so he danced. Nine soldiers watched with their mouths open, and nobody watched Pia. He got two years. He says that it was worth it for the applause.',
  'bridge', { EMIL: { x: -0.4, f: 1, mood: 'worry' }, PIA: { x: 0.5, f: 1, mood: 'worry' } }, [EMIL('Pia? When I start to dance, you start to walk.', 'wide worry'), PIA('Are you any good?', 'worry'), EMIL('I am magnificent.', 'warm')],
  [shot('bridge', { EMIL: { x: 0, f: 1, mood: 'warm', pose: 'raise' } }, 'wide', 5500, { play: 'jig' }), meet()], { do: (s) => (s.f.emil = 'jail') });
end('e_janek', 'The Gardener', 'He was told to stop her. He opened the gate.', 'Corporal Janek put his gun down in the snow, took Pia’s hand, and walked her over himself. He grows roses in Halm now. They are not very good roses. He is very happy.',
  'morning', { ADA: { x: -1.6, f: 1, mood: 'warm' }, PIA: { x: -0.5, f: 1, mood: 'calm' }, JANEK: { x: 0.1, f: 1, mood: 'afraid' }, MARTA: { x: 1.9, f: -1, mood: 'afraid' } }, [JANEK("I'm not going to stop anybody. I'm so tired of stopping people.", 'med sad'), PIA('You can come with me, if you want.', 'warm'), JANEK('Can I? Really?', 'shock')],
  [meet(), shot('morning', { JANEK: { x: 0, f: 1, mood: 'warm' } }, 'med:JANEK', 4000)], { do: (s) => (s.f.janek = 'ally') });
end('e_three', 'Three Coats', 'Two mothers’ worth of love, and one very sorry policeman.', 'There are three coats behind the door in Marta’s kitchen. One of them used to have a badge on it. On Sundays he cuts the toast, and nobody is allowed to help.',
  'morning', { PIA: { x: -0.4, f: 1, mood: 'worry' }, DAHL: { x: -1.2, f: 1, mood: 'afraid' }, MARTA: { x: 1.3, f: -1, mood: 'stern' } }, [DAHL('Madam, I have done you a terrible wrong. I did not know. Then I did not ask.', 'wide sad'), MARTA('Can you cook?', 'stern'), DAHL('Only toast.', 'worry'), MARTA('Then you had better come in.', 'tired')],
  [meet(), shot('home', { PIA: { x: 0, f: 1, mood: 'warm' }, MARTA: { x: -1.0, f: 1, mood: 'warm' }, DAHL: { x: 1.0, f: -1, mood: 'warm' } }, 'wide', 6000)], { do: (s) => (s.f.over = 1) });
end('e_toast', 'Toast in Triangles', 'He loves her. That was never the question.', 'He was a good father. He came to every school play. When Pia was nineteen, she took a train to the border with two brass buttons in her pocket, and she did not come back.',
  'bridge', { DAHL: { x: -0.4, f: -1, mood: 'warm' }, PIA: { x: 0.2, f: 1, mood: 'sad' }, MARTA: { x: 2.1, f: -1, mood: 'afraid', pose: 'reach' } }, [DAHL('Come, Pia. There will be toast, in triangles.', 'med warm'), PIA('Who is that lady, Papa?', 'sad'), DAHL('Nobody.', 'sad')],
  [shot('bridge', { DAHL: { x: -0.5, f: -1, mood: 'stern' }, PIA: { x: 0.1, f: 1, mood: 'sad' }, MARTA: { x: 2.1, f: -1, mood: 'afraid' } }, 'wide', 6000, { play: 'drag' }), shot('morning', { MARTA: { x: 0.6, f: -1, mood: 'sad' } }, 'wide', 4500)], { do: (s) => (s.f.home = 1) });
end('e_salute', 'The Inspector Salutes', 'All he had to do was nothing. It was the hardest thing he ever did.', 'Dahl stood on the bridge until the red coat was out of sight. Then he took off his badge, and dropped it in the river. It made a very small sound.',
  'morning', { ADA: { x: -1.7, f: 1, mood: 'calm' }, DAHL: { x: -1.0, f: 1, mood: 'sad' }, PIA: { x: -0.3, f: 1, mood: 'sad' }, MARTA: { x: 1.9, f: -1, mood: 'worry' } }, [DAHL('She does not like the dark. She will say that she does.', 'med sad'), PIA('You said that you would wave, Papa.', 'sad'), DAHL('I am waving.', 'sad')],
  [meet(), shot('morning', { DAHL: { x: 0, f: 1, mood: 'sad', pose: 'raise' } }, 'wide', 5000)]);
end('e_paid', 'One Child, Paid', 'Nobody left to stop them. Only a ticket to punch.', 'There was no shooting, and there was no running. The soldiers waited for somebody to give an order, and there was nobody left on the train who could. So they held the gate open.',
  'morning', { ADA: { x: -0.7, f: 1, mood: 'warm' }, PIA: { x: 0, f: -1, mood: 'calm' }, MARTA: { x: 1.9, f: -1, mood: 'worry' } }, [ADA('Ticket, please.', 'wide warm'), PIA('I do not have a ticket.', 'worry'), ADA('Yes, you do. One child, one way. It was paid for eight years ago.', 'warm')],
  [meet(), alone('ADA', 'warm', 'morning')]);

// ---------- face to face ----------
end('e_names', 'Thirty-One Names', 'She had kept a list. Now everybody was listening.', 'At the eleventh name, a soldier put down his rifle. He was looking for his sister. By the last name, there was nobody left on the bridge who wanted to stop them.',
  'bridge', { ADA: { x: -1.2, f: 1, mood: 'stern', pose: 'show' }, PIA: { x: -0.4, f: 1, mood: 'calm' }, DAHL: { x: 0.6, f: -1, mood: 'shock' }, MARTA: { x: 2.1, f: -1, mood: 'sad' } }, [ADA('Anna Weiss. Four months old. Mother: Clara Weiss. Josef Adler. Six weeks old.', 'med stern'), DAHL('Stop reading.', 'shock'), ADA('Number fourteen. Pia Sorel. Ten months old. Mother: Marta Sorel.', 'stern')],
  [shot('bridge', { DAHL: { x: 0.4, f: -1, mood: 'sad' }, ADA: { x: -0.9, f: 1, mood: 'stern' } }, 'cu:DAHL', 4500), meet()]);
end('e_decides', 'Pia Decides', 'Everybody wanted her. Nobody had asked her.', 'She gave Dahl one of her mittens, so that he would have to come and bring it back one day. Then she walked across, and she counted the steps out loud.',
  'morning', { ADA: { x: -1.6, f: 1, mood: 'calm' }, DAHL: { x: 0.4, f: -1, mood: 'sad' }, PIA: { x: -0.5, f: 1, mood: 'calm' }, MARTA: { x: 2.1, f: -1, mood: 'afraid' } }, [PIA('You are my Papa. And she is my mother. I can count to two.', 'med calm'), PIA('I am going over there now. You can be sad, but you cannot stop me.', 'stern'), DAHL('No. I do not think I can.', 'sad')],
  [meet(), shot('morning', { DAHL: { x: 0, f: 1, mood: 'sad' } }, 'med:DAHL', 4500)]);
end('e_home', 'She Counted the Lies', 'They let her choose. She remembered everything.', 'Everybody had lied to her that night, she said. Papa only lied about one thing. So she took his hand. She wrote to Marta every month, and one day she got on a train.',
  'bridge', { ADA: { x: -1.5, f: 1, mood: 'worry' }, PIA: { x: -0.4, f: -1, mood: 'sad' }, DAHL: { x: 0.4, f: -1, mood: 'shock' }, MARTA: { x: 2.1, f: -1, mood: 'afraid' } }, [(s) => PIA(s.f.sold ? 'You called the police, Ada. I remember.' : s.f.liedPia || (s.f.button && !s.f.truth && !s.f.second) ? 'You lied to me, Ada. I counted.' : 'You never asked me what I wanted, Ada.', 'med sad'), ADA('I know.', 'sad'), PIA('I do not know that lady. I want to go home.', 'sad')],
  [shot('bridge', { DAHL: { x: -0.5, f: -1, mood: 'sad' }, PIA: { x: 0.0, f: -1, mood: 'sad' }, MARTA: { x: 2.1, f: -1, mood: 'sad' } }, 'wide', 5000, { play: 'leave' }), alone('ADA', 'sad', 'morning')], { do: (s) => (s.f.home = 1) });
end('e_forty', 'Forty Steps', 'Forty steps. Nine rifles. One pair of shoes.', 'Nobody fired. Afterwards every one of the nine soldiers said that his rifle had jammed. The army checked the rifles. There was nothing wrong with them.',
  'morning', row('ADA:tired', 'PIA:warm', 'MARTA:shock'), [PIA('Forty! That was forty!', 'wide warm'), ADA('Good. I cannot do forty-one.', 'tired')],
  [meet(), gone(4500)]);
end('e_short', 'Thirty-Nine Steps', 'So close that she could smell the bread.', 'Dahl caught Ada’s coat, and Ada let go of Pia’s hand and pushed. A button came off. Pia took the last step by herself.',
  'bridge', { DAHL: { x: -1.0, f: 1, mood: 'angry', pose: 'reach' }, ADA: { x: -0.2, f: 1, mood: 'afraid', pose: 'reach' }, PIA: { x: 0.5, f: 1, mood: 'afraid' }, MARTA: { x: 1.8, f: -1, mood: 'afraid', pose: 'reach' } }, [ADA('Go, Pia! One more! Go!', 'wide afraid')],
  [meet(), shot('far', {}, 'wide', 4500)], { do: (s) => (s.f.stay = 1) });
end('e_ticket', 'Ticket for One', 'One of them could cross. She punched the ticket herself.', 'Ada was in prison for four years. A postcard came every month, with nothing on it but a number: how many days since the bridge. The last one said: “Look out of the window.”',
  'bridge', { ADA: { x: -0.8, f: 1, mood: 'calm' }, PIA: { x: -0.1, f: -1, mood: 'sad' }, MARTA: { x: 2.1, f: -1, mood: 'sad' } }, [PIA('But who will punch the tickets?', 'med sad'), ADA('Here. You take it. One child, one way.', 'warm'), PIA('Click.', 'sad')],
  [meet(), alone('ADA', 'warm', 'morning', 5000)], { do: (s) => (s.f.stay = 1) });

// ---------- other ways round ----------
end('e_ice', 'Thin Ice', 'The river did not make a sound. Neither did they.', 'There were six soldiers on the bridge, and not one of them looked down. In spring the ice went out with a noise like thunder, and Pia slept through it, in her own bed.',
  'river', { ADA: { x: 0.2, f: 1, mood: 'tired' }, PIA: { x: 1.0, f: 1, mood: 'warm' }, MARTA: { x: 2.2, f: -1, mood: 'sad' } }, [PIA('Sixty-one steps. The bridge is only forty.', 'med warm'), ADA('The bridge was busy.', 'tired')],
  [shot('river', { PIA: { x: 0.2, f: 1, mood: 'worry' }, MARTA: { x: 1.8, f: -1, mood: 'sad' } }, 'wide', 6500, { play: 'cross' })]);
end('e_coat', 'The Coat with Seven Buttons', 'She gave away the first button eight years ago. Tonight she gave the rest.', 'They found the coat in April, a long way down the river, with seven buttons on it. They never found Ada. But every winter somebody leaves a lit lantern on the ice, and nobody in Halm will say who.',
  'river', { PIA: { x: 1.0, f: -1, mood: 'shock' }, MARTA: { x: 1.8, f: -1, mood: 'shock' } }, [PIA('Ada?', 'cu shock'), PIA('Ada!', 'wide afraid')],
  [shot('river', { PIA: { x: 1.1, f: -1, mood: 'sad' }, MARTA: { x: 1.6, f: -1, mood: 'sad' } }, 'wide', 5000, { env: { roll: 0, hole: 1 } }), shot('river', {}, 'wide', 5500, { env: { roll: 0, hole: 1, lantern: 1 } })], { env: { roll: 0, hole: 1 }, do: (s) => (s.f.ada = 'river') });
end('e_turn', 'The Train Came Back', 'The last train out of the country turned around.', 'It stopped at every station on the way, and at every station more people got on. When it reached the capital, there were nine thousand of them. Ada read out the list on the steps of the secret police. It took four minutes. Then she read it again.',
  'dining', { ADA: { x: 0, f: 1, mood: 'stern', pose: 'raise' }, PIA: { x: 0.8, f: -1, mood: 'warm' }, ODILE: { x: -1.0, f: 1, mood: 'warm' } }, [ADA('There are thirty more mothers. I have their names. Who is coming with me?', 'wide stern'), ODILE('Darling, we were only waiting for you to ask.', 'warm'), PIA('Can my mother come too?', 'warm'), ADA('We are picking her up first.', 'warm whistle')],
  [shot('far', {}, 'wide', 5000, { env: { roll: 2.2 }, fx: 'whistle' }), shot('platform', { ADA: { x: -0.4, f: 1, mood: 'stern', pose: 'raise' }, PIA: { x: 0.4, f: 1, mood: 'warm' }, MARTA: { x: 1.1, f: -1, mood: 'warm' } }, 'wide', 5500, { env: { roll: 0, steam: 1, crowd: 1 } })], { env: { roll: 1, crowd: 1 } });
end('e_castle', 'The Republic of the Vesper', 'Population: forty-one. National dish: soup.', 'The police came on the first day, and the newspapers on the second. By the fifth day the train had a flag, a choir and a football team. On the sixth day the whole world was looking, and Marta walked in through the front door.',
  'dining', { ODILE: { x: -0.9, f: 1, mood: 'stern', pose: 'raise' }, ADA: { x: 0, f: 1, mood: 'tired' }, PIA: { x: 0.8, f: -1, mood: 'warm' } }, [ODILE('I declare this train a free country! Who wants to be the king?', 'wide stern'), PIA('Me.', 'warm'), ADA('Then what do we do now, Your Majesty?', 'tired'), PIA('We wait. And we have breakfast.', 'warm')],
  [shot('snow', {}, 'wide', 5000, { env: { roll: 0, dawn: 1, flag: 1 } }), shot('dining', { MARTA: { x: 1.2, f: -1, mood: 'sad', pose: 'reach' }, PIA: { x: -0.8, f: 1, mood: 'shock' } }, 'wide', 6500, { play: 'cross', env: { roll: 0, crowd: 1 } })], { env: { roll: 0, crowd: 1 } });

Object.values(nodes).forEach((n, i) => (n.end.n = i + 1));
module.exports = nodes;
