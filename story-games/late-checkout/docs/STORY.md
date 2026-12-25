# Late Checkout: why each thing happens (spoilers)

`docs/read-through.html` is the whole night to read and play in a browser, without the film.

**What you are trying to do**, said by the coastguard in the first minute: be at the roadblock at six with warm hands, and bring proof of what this is, or two hundred
sick people are burned at first light. **What you do not know**: one of the four of you is sick.

## The rules of the night

1. **It is only the water.** Within the hour the hands go cold, then people repeat themselves, and on the third day they get up and go to work. Three days without it
   and it wears off. A bite does nothing. Nobody turns in a minute, and there are no copies of anybody. The spa opened on Tuesday; the night is Friday.
2. **Yes costs a thing, no costs a person.** Every helper wants one thing you will need later. Say yes and you see it go. Say no and they leave, say who they are coming
   back for, and come back once (`st_d`, `st_p`, `six`). Nothing is counted in secret: `have` in `story.json` lists what the players hold and who is coming, beside every question.
3. **Vane sends them.** He is on the loudspeakers all night. He had the inspector put to bed because he would not take the money.

| who | wants | which you need for | or comes back for |
|---|---|---|---|
| Dennis, 12.05 | the case of clean water | staying three days; Birdie's glass | Marcus |
| Mrs. Pruitt, 12.50 | the page or the test from 412 | proof, or knowing who is sick | Toby |
| Birdie's parents, 1.45 | that she drinks her water | | Birdie, at six |
| Chef, 3.15 | one of you to eat the soup | that person's warm hands | |
| Vane, 4.30 | what you took from 412 | he pays with the name; Marcus can take page two by force, and swallows some | |

## Who is sick

Rosalind, since Wednesday, from the ice in her gin. The clues, in order: more ice; cold hands "from the glass"; "three of you smell alive"; gin on the rocks, when they work out
that it is the water; Birdie feels her hands; she offers to eat the soup; she says the same sentence twice. Toby's bite and Marcus's shaking are the other two suspects.
If she gave Mr. Halloran her glass (`in`), he is sick too, and he works it out before you do.

## Mr. Halloran, first and last

| 11.40 pm | what it costs then | six o'clock |
|---|---|---|
| pull him in | the radio, so nobody can stay | he holds the door against Gary, who came back for him |
| show me your hands | he is taken while he proves it | he is on the door, and asks to see everybody's hands: the sick one is found |
| lights off | he sees you do it | he may not leave the door until somebody takes his place |

## The endings

Three things decide it: page one (`page`), what page two says (`know`), and whether the sick one is in the van (`ros`).

| ending | what leads there |
|---|---|
| cure | page one, page two, and nobody sick in the van. Needs trusting page two enough to let Toby be taken |
| dry | stayed (`know`, and the radio still works), with the clean water |
| thirst | stayed, without it |
| burn | page one only: the bottles are stopped, the hotel burns |
| open | nothing on paper: the hotel burns, and the bottles are out |
| alone | nobody else got to the van |
| drive | never said who was sick |
| gate | left Toby or Marcus behind instead |
| keeper | Dee ate the soup |
| cities | took all two hundred |
| promo | nothing left to trade, and took the job |
| home | lights off on Mr. Halloran, and nobody took his place |
| late | told Birdie's parents no, in front of everybody |

`test.js` plays 40,000 random nights, checks that all of it can be reached and that nobody speaks who is no longer there, and that whoever is refused comes back exactly once.
