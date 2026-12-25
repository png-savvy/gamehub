# The Vesper: the whole story (spoilers)

**Varnia, 1953.** The border closes for good at six tomorrow morning, and tonight's last train is the only way out. The only thing
on screen that is not said by a character is the card with those words.

**The question of the night:** can Ada, the conductor, get Pia to her mother before six, while Inspector Dahl hunts them on the same train?
Everything that happens is something the players chose to do about that. The goal stands in the corner of the TV all night.

**The truth.** Eight years ago the secret police took 31 babies from prisoners and gave them to loyal families, on this train. Ada was the
conductor, and sewed her own coat button onto one of them. That was Pia. Dahl brought her up. He loves her, and never told her.
Ada kept a list of the names.

## The shape

There are no chapters. A night is four plans out of thirteen, and what each of them breaks.

1. **The platform** (`boarding.js`). Emil brings Pia: take both, leave Emil, say no, or call the police over. Then Dahl shows her photograph.
2. **The night** (`night.js`). "What is the plan?" Up to five plans are offered, in an order that depends on what has happened. Each one is
   a scene of its own with its own action, can go very wrong, and changes who is still on the train.
3. **In between** (`route.js` decides, `turns.js` and `talks.js` hold them). A quiet talk after a plan. The button, after the second:
   tell Pia, lie, or give her the coat. Dahl at the door, when there has been too much noise (`heat` 3). If Dahl has Pia: get her back or let her go.
   Then the train stops in a snowdrift.
4. **The border** (`border.js`). Up to ten ways across. Most have to be earned by the plans.

| Plan | What it can leave behind |
|---|---|
| Jump off, and walk | Stranded in the snow: river, bridge on foot, or a fire |
| Play cards for Pia | Dahl keeps his word and is a friend, or Pia is his |
| Ask the magician | Dahl vanishes into the trunk, or Pia does, or the wrong soup |
| Unhook the back of the train | The police are left behind, or the wrong half is |
| Over the roof | Bruno is won, Emil or Pia may fall |
| Fetch the list | The 31 names, or nothing |
| Take over the engine | Bruno drives for you, or the engine breaks |
| Search the baggage car | Dynamite or a police uniform |
| Tell the passengers | Forty friends |
| Talk to the corporal | Janek is an ally, locked up, or drunk |
| Throw Dahl off | He is gone (until the bridge), or you are |
| Let Pia talk to her father | Dahl changes his mind, or takes her |
| Do nothing and sleep | You sleep through the border |

## The 32 endings

A silly decision may end the night early and badly, but never quietly. Every ending is played as a `reel` of shots without words, then its
title over the last picture, then a poster. Posters are kept on the TV and hang in the lobby; the ones not found yet show only their line.

| # | Title | Line on the poster |
|---|---|---|
| 1 | Right on Time | She was never late. That was the problem. |
| 2 | Employee of the Month | Somebody has to punch the tickets. |
| 3 | Low Bridge | She stood up for herself. Once. |
| 4 | Keep Away from Fire | The label was very clear. |
| 5 | Next Stop: Nowhere | The border closed at six. She woke up at seven. |
| 6 | The Big Red Lever | There was a sign. Nobody read the sign. |
| 7 | The Wrong Soup | Two bowls. One mistake. |
| 8 | Back Where We Started | All the way there. And all the way back. |
| 9 | A Very Good Fire | You could see it for miles. That was the trouble. |
| 10 | Straight Through | The border was closed. The train was not. |
| 11 | Half a Bridge | They were almost across. The front half was. |
| 12 | The Loudest Goodbye | She did not look back. She did not need to. |
| 13 | Too Soon | One bridge. One match. One mother on the wrong side. |
| 14 | The Vanishing Girl | For her last trick, she will need a volunteer. |
| 15 | An Empty Box | They heard it sneeze. They opened it. It was empty. |
| 16 | Corporal Emil | He had the hat. He had the walk. He did not have the trousers. |
| 17 | Dancing Shoes | It was a perfect disguise. From the ankles up. |
| 18 | The Gardener | He was told to stop her. He opened the gate. |
| 19 | Three Coats | Two mothers’ worth of love, and one very sorry policeman. |
| 20 | Toast in Triangles | He loves her. That was never the question. |
| 21 | The Inspector Salutes | All he had to do was nothing. It was the hardest thing he ever did. |
| 22 | One Child, Paid | Nobody left to stop them. Only a ticket to punch. |
| 23 | Thirty-One Names | She had kept a list. Now everybody was listening. |
| 24 | Pia Decides | Everybody wanted her. Nobody had asked her. |
| 25 | She Counted the Lies | They let her choose. She remembered everything. |
| 26 | Forty Steps | Forty steps. Nine rifles. One pair of shoes. |
| 27 | Thirty-Nine Steps | So close that she could smell the bread. |
| 28 | Ticket for One | One of them could cross. She punched the ticket herself. |
| 29 | Thin Ice | The river did not make a sound. Neither did they. |
| 30 | The Coat with Seven Buttons | She gave away the first button eight years ago. Tonight she gave the rest. |
| 31 | The Train Came Back | The last train out of the country turned around. |
| 32 | The Republic of the Vesper | Population: forty-one. National dish: soup. |

## Rules

- **A choice sticks.** Emil left on the platform stays there. Whoever is thrown off, cut loose or locked up is gone from every later scene.
  `f` in `story/index.js` lists what can have happened; a new line that names somebody has to ask first whether they are here (`is.emil(s)`).
- **Say it simply.** Short sentences about what is happening now. Say who a person is ("Inspector Dahl", "Pia's mother"), not only a name.
- **Options say what you will do**, not how it will go. What comes of it is acted out.
- **Failing an action changes the night**, and only ends it if the players were warned by the option itself ("Jump off the train").
- `npm test` holds the story to this: every node and all 32 endings are reachable. `node tools/stats.js` shows how often each ending comes up,
  how long a night is, and how many lines two nights share (about half; it was 72% when the story had chapters).
