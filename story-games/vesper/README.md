# The Vesper

A story the whole couch decides, played as a live paper theatre. One big screen, up to 12 phones, or alone with a keyboard.

The last night train leaves a country that closes its border at six in the morning. Your brother asks you to hide a
little girl. Then a polite inspector shows you her photograph and says she is his daughter.

Six chapters, 36 endings, 17 to 22 minutes a run. The whole story and what decides each ending is in `docs/STORY.md` (spoilers).

## How it plays

- **Vote.** Choices are train tickets, and your vote punches one. In a tie, whoever holds the lantern decides. The lantern moves on each chapter. Anybody can also override the vote, as often as the players agreed in the lobby (`../override/README.md`).
- **Look.** Everyone picks a different part of the scene and privately sees something the others cannot. Nobody has all the
  clues, so you have to talk. Some clues open new choices.
- **Act.** Pull together by tapping, or keep still by holding a finger down. The group's average counts.
- Failing never ends the story. It changes it.
- Every vote and every action can change the ending. The ending screen lists what you decided, and `npm test` proves the rest.

## Running

```bash
npm ci && npm start     # http://localhost:4800, phones scan the code
npm test
```

`PORT`, `BASE_PATH` (for example `/vesper`), `PUBLIC_URL`, `CREATE_KEY`, `MAX_ROOMS` and `TRUST_PROXY` work as in the other games.
TV keys: Space next, 1-9 vote, P pause, M mute, F fullscreen.

## How it is made

There are no picture files. Everything on screen is drawn in code as layers of cut paper and lit in 3D (three.js, WebGL 2).

- `story/`: the script as data. Every line names its shot, mood and pose. The format is described in `story/index.js`.
- `engine.js`: walks the story, counts votes, and keeps the whole stage picture so a reloaded TV picks up where it was.
- `public/stage/paper.js`: cut paper (fibres, lit edges, normal maps), steam and snow. `puppets.js`: the actors and their live faces.
  `sets.js`: the sets and lamps. `stage.js`: camera, focus and colour. It lowers its resolution by itself on slow machines.
- `public/sound.js`: train, weather, effects and music, all synthesised. The score is built on one lullaby.
- `public/voice/`: one fixed voice per character. After changing lines, run `python3 tools/voices.py` and restart
  (`tools/voices_check.py` transcribes every clip and shows the ones that do not say their line).
- `npm run vendor` rebuilds `public/vendor/three.js`.

## After the ending

Each player gets a page from the Office's file about who they turned out to be, on the TV and on their phone. The words are in `story/character.js`;
how it works is in [`../profile/README.md`](../profile/README.md).
