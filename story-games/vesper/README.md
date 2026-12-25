# The Vesper

A story the whole couch decides, played as a live paper theatre. One big screen, up to 12 phones, or alone with a keyboard.

Varnia, 1953. The border closes for good at six in the morning, and tonight's last train is the only way out. Your brother asks you
to hide a little girl. Then a polite inspector shows you her photograph and says she is his daughter.

No chapters: a night is four plans out of thirteen, in any order, and everything they break. 32 endings, about 8 to 13 minutes when the train
reaches the border and less when it does not.
The whole story is in `docs/STORY.md` (spoilers).

## How it plays

- **Vote.** Choices are train tickets, and your vote punches one. In a tie, whoever holds the lantern decides. The lantern moves on during the night. Anybody can also override the vote, as often as the players agreed in the lobby (`../override/README.md`).
- **Act.** Pull together by tapping, or keep still by holding a finger down. The group's average counts, and the stage answers it live:
  the harder you pull, the nearer he gets. Then you see what came of it. The biggest moments between scenes are acted out too.
- Failing changes the night. Very silly plans can end it early.
- Every ending is acted out like the last minute of a film, then gets its title and a poster. The TV remembers the posters it has seen, and
  hangs them in the lobby. "Everything you did" on the last page lists what you decided. Keep an ending within 270 letters and six fates: the page must not scroll.

## Running

```bash
npm ci && npm start     # http://localhost:4800, phones scan the code
npm test
```

`PORT`, `BASE_PATH` (for example `/vesper`), `PUBLIC_URL`, `CREATE_KEY`, `MAX_ROOMS` and `TRUST_PROXY` work as in the other games.
TV keys: Space next, 1-9 vote, P pause, M mute, F fullscreen.

## How it is made

There are no picture files. Everything on screen is drawn in code as layers of cut paper and lit in 3D (three.js, WebGL 2).

- `story/`: the script as data. The format is described in `story/index.js`, the short words for it are in `story/say.js`, and `story/route.js`
  decides what comes next. After a change, `node tools/stats.js` shows how different the nights still are.
- `engine.js`: walks the story, counts votes, and keeps the whole stage picture so a reloaded TV picks up where it was.
- `public/stage/paper.js`: cut paper (fibres, lit edges, normal maps), steam and snow. `puppets.js`: the actors and their live faces.
  `sets*.js`: the sets and lamps. `stage.js`: camera, focus and colour. It lowers its resolution by itself on slow machines.
- `public/stage/moves.js`: the action. A node's `action.play`, `beat` or `reel` names moves there. Nothing important is ever only told.
- `public/sound.js`: the train, doors and weather are recordings in `public/sound/`, cut by `python3 tools/audio/build.py` (see its
  `SOURCES.md`); steam, brakes and music are played live. The score is built on one lullaby.
- `public/voice/`: one fixed voice per character. After changing lines, run `python3 tools/voices.py` and restart
  (`tools/voices_check.py` transcribes every clip and shows the ones that do not say their line).
- `npm run vendor` rebuilds `public/vendor/three.js`.

## After the ending

Each player gets a page from the Office's file about who they turned out to be, on the TV and on their phone. The words are in `story/character.js`;
how it works is in [`../profile/README.md`](../profile/README.md).
