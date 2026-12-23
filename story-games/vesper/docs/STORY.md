# The Vesper: the whole story (spoilers)

All six chapters and all 36 endings are built. This is what is behind them.

**The truth.** Eight years ago the Office took 31 babies from prisoners and gave them to loyal families. They travelled
at night, in an extra carriage on the Vesper. Ada was the conductor. She was told they were orphans, half believed it, and
kept the train on time. Pia was one of them. Dahl knows how she came to him. He loves her, and he has never told her.
Ada kept the only list of names, sewn into the lining of her old logbook, and has never told anyone either.

So nobody aboard is simply good or bad, and the question is not "who is the villain" but "who gets to decide for Pia".

| Chapter | What happens | The big decision |
|---|---|---|
| 1 The Last Train | Emil brings Pia. Dahl brings a photograph. | What to tell him |
| 2 Compartment Seven | Two men say they are saving her. The button. | Where to hide her |
| 3 The Extra Carriage | Ada finds the list. Emil learns what his sister did. | Show the list, hide it, or burn it |
| 4 The Dining Car | Dahl invites Ada to supper and lays his cards down. Janek wavers. | Trust him, trade with him, or trap him |
| 5 Snow on the Line | The Vesper stops in a drift short of the border. Somebody must go out. | Who goes, who drives, what is left behind |
| 6 The Halm Bridge | Six o'clock. Marta on one side, Dahl on the other, Pia in the middle. | Who asks Pia what she wants, and whether you listen |

## 36 endings: 12 outcomes, each in 3 versions

The **outcome** is where Pia ends up and who pays for it. The **version** is what became of the list of 31 names:
*told* (it reaches the newspapers), *kept* (somebody still has it), *lost* (burned, seized, or under the snow).

| # | Outcome | Told | Kept | Lost |
|---|---|---|---|---|
| 1 | Pia crosses to her mother, everyone lives | Thirty-One | Room at the Table | Only One |
| 2 | Pia crosses, Emil is taken | The Good Name | Letters to a Cell | The Other Brandt |
| 3 | Pia crosses, Emil dies in the snow | Halm, by Morning | An Empty Seat | Right Behind You |
| 4 | Pia crosses, Ada gives herself up | The Conductor's Statement | Nine Buttons | Three Days |
| 5 | Pia crosses, Bruno stays with the engine | Full Steam | Terrible Soup | The Last Fire |
| 6 | Dahl lets her go | An Inspector Resigns | Toast in Triangles | Little Bird |
| 7 | Dahl crosses with her, and has to face Marta | Both Their Names | Two Coats in the Hall | What He Never Said |
| 8 | Pia chooses to go home with Dahl | She Reads the Paper | The Locked Study | A Quiet House |
| 9 | Dahl takes her by force | He Cannot Look at Her | The Button in the Drawer | Dragged |
| 10 | Pia stays with Ada, and neither side gets her | Compartment Seven | The Girl Who Counts | Off the Books |
| 11 | Pia walks off alone, trusting nobody | Everybody Was Lying | Sixty-One Seconds | The Empty Trunk |
| 12 | The Vesper never reaches the bridge | Found by the Snowploughs | Fourteen Doors | Five Past Six |

## How the ending is worked out

The outcome is worked out on the bridge, in `outcome()` in `story/ch6.js`; the version is `version()` beside it. Every vote before that
either sets something those two read, or closes a way through.

| Decision | What it does |
|---|---|
| Odile's trunk (1) | Whether there is a trunk to hide Pia in, and later to roll across the bridge |
| Logbook, blank, or refuse (1) | What Dahl can prove, and what Emil thinks he has to make up for |
| Hold the train or go (1) | Minutes. They decide whether there is still time at the bridge |
| What you tell Dahl and Pia (1, 2) | Whether each of them still believes you on the bridge |
| Where she hides, and keeping still (2) | Whether Janek hears, and becomes the witness or the ally |
| The list (3) | Told, kept or lost: the version of the ending |
| What you say to Janek (4) | Whether he stands with you |
| Supper with Dahl (4) | Whether he can ever let her go |
| The drift (5) | Who goes out into the snow, and who does not come back |
| What the trunk carries (5) | What the guards find |
| The names, and who decides for Pia (6) | The last word |

`npm test` holds it to this: all 36 endings are reachable, and for every decision and action there is a run in which changing
only that one changes the ending.
