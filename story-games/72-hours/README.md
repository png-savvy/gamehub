# 72 Hours

Canopy's story, retold in its own words, in a theatre of its own: one TV, up to 12 phones voting, or solo on the TV.
Six chapters, 30 endings, about half an hour a run. `npm start`, then open http://localhost:4850.

- **Look:** a living woodcut, after the block-printed covers of South American *cordel* booklets. Everything is drawn in code.
  `public/stage/paper.js` cuts and inks the blocks, `puppets.js` holds the cast, `sets.js` and `river.js` the places,
  `props.js` the close-ups, and
  `stage.js` is the press: a shader that turns light and shadow into flat inks and carved black.
- **Story:** `story/ch1.js` to `ch6.js` and `endings.js` keep Canopy's scenes, choices and consequences; every line was rewritten for this
  game. A line is `[speaker, text, shot, sound, mood]`, and `|` in the text is a beat of silence in the voice.
  `story/staging.js` (chapters 1 and 2) and `staging2.js` (the rest) say how each named shot is staged; in pictures marked
  `crew`, whoever is dead or gone is left out.
- **Voices:** one fixed voice per character, cast in `tools/voices.py`. After changing a line run `python3 tools/voices.py`,
  then `python3 tools/audio/build.py voices`, then `python3 tools/voices_check.py` (it transcribes the clips and lists any
  that do not say their line), and restart.
- **Sound:** real recordings and sampled instruments, rendered into `public/audio` by `python3 tools/audio/build.py`
  (needs ffmpeg, numpy, scipy and the recordings in `tools/audio/SOURCES.md`). `places.py` builds beds, single calls,
  effects and echoes; `river.py` does the same for the water, fire, dogs, guns and boats of chapters 3 to 6; `score.py` is the music. `public/sound.js` is the mixer: which place, which players, how loud, and
  who steps back when somebody speaks. `HOLD` in `engine.js` gives big sounds time before the next line.
  Credits: `public/audio/credits.txt`, linked on the last screen. Keep them: four recordings are CC BY.
- **Action moments:** `pull` (tap fast), `still` (hold), and `dodge` (answer five arrows, left or right).
- **Tests:** `npm test` plays 5,000 random runs. `tools/every.js` finds the lines random runs almost never reach; the voice
  recorder and the tests both use it. After changing `tools/three-entry.js`, run `npm run vendor`.

The screen remembers which endings it has shown (`72-hours:endings` in the browser's storage).

## After the ending

Each player gets a printed page about who they turned out to be, on the TV and on their phone. The words are in `story/character.js`;
how it works is in [`../profile/README.md`](../profile/README.md).

With two or more phones, anybody can override the vote, as often as the players agreed in the lobby (`../override/README.md`).
