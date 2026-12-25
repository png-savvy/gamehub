# Naughty List

A Christmas story in the look of a 1950s card: Tiny, six foot five and raised by elves, finds out that his dad is a real person, a New York publisher who
only cares about work, and that he is on the Naughty List. One TV, up to 12 phones voting, or solo on the TV.
47 endings on 47 roads, 7 to 9 votes and 10 to 17 minutes a run. `npm start`, then open http://localhost:4970.

- **Story:** plain scripts in `story/*.txt`: the opening in `root.txt`, then one file for each way to New York (`a` fly, `b` by post,
  `c` take the List, `d` ask Santa). `story/index.js` reads them and explains the form at its top. A road never joins another; answers meet
  again in one small place only (`MEET` in `test.js`). Every vote changes something that comes after it: another road, or another ending text and
  fates. There is no narrator. Names, lines and pictures are our own; the big moments people expect
  of this kind of story are listed under "Moments" below.
- **Pictures:** flat shapes and sprayed ink, painted live on a 2D canvas; no library, no build, no image files. In `public/stage`: `ink.js` is the palette and
  the spray, `people.js` the cast and their poses, `things.js` animals, vehicles and what people hold, `sets.js` the places, `props.js` the close-ups,
  `acts.js` what somebody does on a line (`act burn` in a script), and `stage.js` the camera. Sizes are centimetres, up is negative.
- **Voices:** one voice per character, designed with Gemini (`tools/cast.py`, ids in `tools/cast.json`; the children are library voices). A note in brackets after the mood,
  `FRANK sad (very quiet): text`, tells the actor how to say it. After changing a line run `GEMINI_KEY_FILE=<file with the key> python3 tools/voices.py`
  (the key's project needs billing; all of them cost about a dollar. Google allows 100 requests a day, so one request holds ten lines and
  `tools/cut.py` cuts them apart: use a python with faster-whisper), then `python3 tools/audio/build.py voices`, then `python3 tools/voices_check.py` (it transcribes the clips), and restart.
- **Sound:** real recordings and sampled instruments, rendered into `public/audio` by `tools/audio/build.py` (sources in
  `tools/audio/SOURCES.md`). The music is three old carols (`score.py`). `public/sound.js` is the mixer. `HOLD` in `engine.js` gives
  big sounds time before the next line. Keep `public/audio/credits.txt`, linked on the last screen: two recordings are CC BY.
- **Pictures of the cast** (`public/cast`) and the hub card are pictures from the same stage.
- **Tests:** `npm test` visits every scene in every state and plays 5,000 random runs.

After the ending each player gets a page about themselves (`story/character.js`, `../profile/README.md`). Overrides, player one's phone,
joining late, the bar of an action and the heartbeat are shared with the other story games (`../override`, `../lead`, `../late`,
`../marks`, `../heart`).

## Moments

What people hope for in a story like this, in our own scenes and words. No run has them all: they hang on the choices.

| Moment | Road |
| --- | --- |
| Syrup on dinner | `a.kitchen` |
| He presses every elevator button | `a1a.work` |
| The whole office dances | `a1a.work` |
| Dad must choose: the big meeting or his family | `a1a2.run` |
| Dad sends him away, and he ends up alone by the water | `a1a3.out` |
| Dad sings in public | `a1a2.end` |
| Snowball fight with his sister | `a1b.snow` |
| A giant tree from the park | `a1b.eve` |
| He sees that the store Santa is a fake | `b.santa` |
| He fights him | `b.window` |
| He decorates the whole store overnight | `b.job` |
| "World famous" pancakes | `c.page` |
| The revolving door | `c1.favour` |
| The sleigh crashes | `d2b.ohio` |
| Singing lifts the sleigh | `d2b.end` |
