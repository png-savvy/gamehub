# Naughty List

A Christmas story in felt: Tiny, six foot five and raised by elves, finds out that his dad is a real person, a New York publisher who
only cares about work, and that he is on the Naughty List. One TV, up to 12 phones voting, or solo on the TV.
24 endings on 24 roads, 10 to 15 minutes a run. `npm start`, then open http://localhost:4970.

- **Story:** plain scripts in `story/*.txt`: the opening in `root.txt`, then one file for each way to New York (`a` fly, `b` by post,
  `c` take the List, `d` ask Santa). `story/index.js` reads them and explains the form at its top. A road never joins another; answers meet
  again in two small places only (`MEET` in `test.js`). Every vote changes something that comes after it: another road, or another ending text and
  fates. There is no narrator. Names and scenes are our own: nothing from any film.
- **Pictures:** three.js puppets, drawn live. `public/stage/felt.js` is the cloth, `puppets.js` the cast, `things.js` animals and vehicles,
  `sets.js` the places, `props.js` the close-ups, `acts.js` what somebody does on a line (`act burn` in a script), and `stage.js` the camera
  and light. After changing `tools/three-entry.js`, run `npm run vendor`.
- **Voices:** one voice per character, cast in `tools/voices.py` (free Edge voices). After changing a line run `python3 tools/voices.py`,
  then `python3 tools/audio/build.py voices`, then `python3 tools/voices_check.py` (it transcribes the clips), and restart.
- **Sound:** real recordings and sampled instruments, rendered into `public/audio` by `tools/audio/build.py` (sources in
  `tools/audio/SOURCES.md`). The music is three old carols (`score.py`). `public/sound.js` is the mixer. `HOLD` in `engine.js` gives
  big sounds time before the next line. Keep `public/audio/credits.txt`, linked on the last screen: two recordings are CC BY.
- **Pictures of the cast** (`public/cast`) and the hub card are photographs of the same stage.
- **Tests:** `npm test` visits every scene in every state and plays 5,000 random runs.

After the ending each player gets a page about themselves (`story/character.js`, `../profile/README.md`). Overrides, player one's phone,
joining late, the bar of an action and the heartbeat are shared with the other story games (`../override`, `../lead`, `../late`,
`../marks`, `../heart`).
