# The Cold Keeps

Survival horror for one big screen and up to 12 phones, or alone with a keyboard. **For adults:** dead bodies, open wounds and
body horror, shown plainly. "Shadows only" in the lobby hides the worst of it.

July 1974, midwinter. The supply boat Halcyon reaches Skarn Island, a whaling station that has not answered its radio for three days.
Eleven men and a doctor worked here. The lights are on. You are Nell, the engineer, and the picture is what you see by torchlight.

It is a test. Something on the island follows fixed rules, and the station is full of evidence of them. Six chapters, 27 endings: 20 are bad,
2 are mixed and 5 are good, by five different plans. About 10 minutes of story, plus the time you take to think, which you should.

## How it plays

- **Look.** You never have time to see everything. Each person picks something and sees it privately on their phone, so talk.
  Alone, you get three looks. Everything you saw stays in your **notebook**. What it means is up to you.
- **Vote.** By default there is no time limit. In a tie, whoever holds the torch decides. Anybody can also override the vote, as often as the players agreed in the lobby (`../override/README.md`).
- **Act.** Pull together by tapping, or lie still by holding a finger down. The group's average counts.
- **Try again.** An ending tells you what went wrong and which clues held the answer. You can go back to the start of any chapter.

## Running

```bash
npm ci && npm start     # http://localhost:4950, phones scan the code
npm test
```

`PORT`, `BASE_PATH`, `PUBLIC_URL`, `CREATE_KEY`, `MAX_ROOMS` and `TRUST_PROXY` work as in the other games. TV keys: Space next, 1-9
choose, P pause, M mute, F fullscreen. The mouse moves the torch.

## How it is made

- `story/`: the script as data (format in `story/index.js`). `clues.js` is everything there is to notice. `plan.js` is the last two
  chapters. The rules everything follows are in `docs/RULES.md` (**spoilers**).
- `engine.js`: walks the story, counts votes, keeps each person's notebook private and remembers the start of every chapter.
- `render/`: the pictures. `scenes.py` builds each one in Blender (4.2) and renders it twice, once by cold light and once by torch,
  with a depth map. `public/stage.js` mixes the two live, so the torch really lights the scene. People are MakeHuman's CC0 figure,
  dressed, aged and wounded in `human.py` and `gore.py`; surfaces and some props are from Poly Haven (CC0).
- `public/sound.js` and `tools/audio/`: rooms, weather, effects and score, built from field recordings and synthesis
  (needs the recordings listed in `../72-hours/tools/audio/SOURCES.md`).
- `public/voice/`: one fixed voice per person. Nobody narrates.

After changing lines: `python3 tools/voices.py`, then `python3 tools/audio/build.py voices`, then restart.
After changing a picture:

```bash
python3 render/fetch.py                         # once: the CC0 assets, about 420 MB
rm render/out/done/<shot>; BLENDER=/path/to/blender render/all.sh     # renders whatever is missing, a few minutes each
python3 render/develop.py                       # needs OpenEXR, OpenCV: writes public/shots/
```

## After the ending

Each player gets a page of Dr Halloran's notes about who they turned out to be, on the TV and on their phone. The words are in `story/character.js`;
how it works is in [`../profile/README.md`](../profile/README.md).
