# 72 Hours

Canopy's story, retold in its own words, in a theatre of its own: one TV, up to 12 phones voting, or solo on the TV.
30 endings on 30 roads that never meet again: 10 to 21 minutes a run, 15 as a rule. `npm start`, then open http://localhost:4850.

- **Look:** a living woodcut, after the block-printed covers of South American *cordel* booklets. Everything is drawn in code.
  `public/stage/paper.js` cuts and inks the blocks, `puppets.js` holds the cast, `sets.js` and `river.js` the places,
  `roads.js` the places only some roads reach, `props.js` the close-ups, and
  `stage.js` is the press: a shader that turns light and shadow into flat inks and carved black.
- **Story:** a tree. The opening in `story/start.js` forks into three roads, and those fork again until there are thirty
  (`road-a1.js`, `road-a2.js`, `road-b1.js`, `road-b2.js`, `road-c.js`). A road never joins another; the test fails if one does.
  A file is `{ part: { node } }`: a part is the stretch between two forks, and its first node is its only way in. Some choices do not
  fork; those change lines, wounds, fates and last words further down their own road, never the road. `story/index.js` describes a node:
  `card` is a chapter title and the hours it costs, `here` is who is still with the group. Endings go saved, late, lost by number.
  Keep an ending's text under 320 letters, so it fits one screen. `docs/storyboard.html` is the whole tree on one page (spoilers).
- **Staging:** a line is `[speaker, text, shot, sound, mood]`, and `|` in the text is a beat of silence in the voice.
  `story/staging.js`, `staging2.js` and `staging3.js` say how each named shot is staged. Only those in `here` are in the picture, and whoever
  it is about (`keep`). `shot+night` and `shot+dawn` are the same shot in another light. Once a shot has shown what the box reads, the box
  reads the same in every picture after it.
- **Voices:** one fixed voice per character, cast in `tools/voices.py`. After changing a line run `python3 tools/voices.py`,
  then `python3 tools/audio/build.py voices`, then `python3 tools/voices_check.py` (it transcribes the clips and lists any
  that do not say their line), and restart.
- **Sound:** real recordings and sampled instruments, rendered into `public/audio` by `python3 tools/audio/build.py`
  (needs ffmpeg, numpy, scipy and the recordings in `tools/audio/SOURCES.md`). `places.py` builds beds, single calls,
  effects and echoes; `river.py` does the same for the water, fire, dogs, guns and boats; `score.py` is the music. `public/sound.js` is the mixer: which place, which players, how loud, and
  who steps back when somebody speaks. `HOLD` in `engine.js` gives big sounds time before the next line.
  Credits: `public/audio/credits.txt`, linked on the last screen. Keep them: four recordings are CC BY.
- **Action moments:** `pull` (tap fast), `still` (hold), and `dodge` (answer five arrows, left or right).
- **Tests:** `npm test` visits every scene in every state it can be entered in (`tools/every.js`, about 200,000 of them) and plays 5,000
  random runs: thirty separate roads, nobody speaking who is not there, a clock that only runs down, every shot staged, every line recorded.
  After changing `tools/three-entry.js`, run `npm run vendor`.

The screen remembers which endings it has shown (`72-hours:endings` in the browser's storage).

## After the ending

Each player gets a printed page about who they turned out to be, on the TV and on their phone. The words are in `story/character.js`;
how it works is in [`../profile/README.md`](../profile/README.md).

With two or more phones, anybody can override the vote, as often as the players agreed in the lobby (`../override/README.md`).
