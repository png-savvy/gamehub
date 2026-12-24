# Canopy

An original interactive jungle thriller for one big screen and up to twelve phones, or played solo from the keyboard.
A full run takes 25 to 30 minutes. There are 30 endings, and every choice is named on the ending screen.

**The story.** Rosa Vega, a bush pilot about to lose her plane to the bank, takes one last charter. She is flying
vaccine for the village of Itai with Teo (her teenage mechanic) and Sam (a doctor). A nervous accountant, Grant, pays
cash to come too. A storm brings the Gull down in a kapok tree three days from anywhere. The cold box keeps the vaccine
alive for 72 hours. Grant's case holds a ledger that can bring down Vargas, the gold-mine boss whose men are now
hunting them. Six chapters: Puerto Lume, The Crash, The Green, Night, The River, Itai.

**What's on screen.**
- The cold-box clock: hours left on the vaccine. Each chapter, and some choices, cost hours.
- Danger: how close Vargas's men are.
- Trust with Sam, Teo and Grant.
- The items you carry.

After each vote, a result card shows what changed. One choice is a route on a drawn map. In the wreck you pick two
things to salvage. Action moments come without warning. There are five kinds:
- mash
- hold
- tap in time
- swipe the arrows
- keep still

On a phone they use touch. On the TV they use the keyboard.

Ties go to the **captain**, a role that passes to the next player each chapter. Anybody can also override the vote, as often as the players agreed in the lobby (`../override/README.md`).

**30 endings.** Ten outcomes are checked in order:
1. Rosa dies
2. Teo dies
3. Sam dies
4. Grant runs with the ledger
5. Grant sacrifices himself
6. You hand Grant to Vargas
7. Vargas burns
8. The freed workers testify
9. The ledger is published
10. Silence

Each outcome comes in three versions, set by the cold box:
- **saved**: 8 or more hours left
- **late**: under 8 hours left
- **lost**: the box ran out, or the cooler was lost

The endings you have found are kept in the browser and shown as a grid.

## Running

```bash
npm ci && npm start          # http://localhost:4900, phones join with the QR code
npm test                     # 2500 random runs: every node and all 30 endings reachable, voting, actions, timing
node tools/playthrough.js 3000   # run length and ending spread
```

Environment variables:
- `PORT`: 4900 by default.
- `BASE_PATH`: for example `/canopy` behind the hub.
- `PUBLIC_URL`: the address used for the join link.
- `CREATE_KEY`: requires a key to start a story.
- `MAX_ROOMS`: 16 by default.
- `TRUST_PROXY=1`: set it when a proxy is the only way in.

TV keys:
- Space or Enter: continue
- 1–9: vote
- P or Esc: pause
- M: mute
- F: fullscreen

## Direction: how every line looks and sounds

`direction/` is the production bible and the per-line direction:
- `direction/bible.js` defines the visual style and the big-screen rules, the camera language, each character (fixed look, state per chapter, personality, accent and voice casting), each set, and the recurring props.
- `direction/ch1.json` … `ch6.json` and `endings.json` give every spoken line its own picture: shot size, angle, lens, in-game camera drift and a detailed description of the frame. They also give its acting direction: emotion, delivery, pace and volume.
- `direction/index.js` turns all of this into image prompts and Gemini voice instructions.

The game shows each line's directed picture as soon as it exists in `public/art/`. Until then it falls back to the older scene picture.

```bash
node tools/direction-check.js        # every line directed, valid camera terms, ids unique
node tools/direction.js              # writes DIRECTION.md, SHOTLIST.md and gemini/*.jsonl for people or Gemini
node tools/inventory.js 30000        # after script edits: the worksheet of lines per scene (direction/inventory/)
```

`direction/DIRECTION.md` (the bible) and `direction/SHOTLIST.md` (every scene, line, shot and acting note in story order) are the documents to hand over.

`direction/gemini/` holds the same content as ready-to-send requests:
- `references.jsonl`: character and prop reference sheets
- `images.jsonl`: 755 images, each listing the sheets to attach
- `voices.jsonl`: one entry per clip with voice, system instruction and text

When a line's text changes, its key changes too. Its direction then has to be written again: the inventory lists the new key, and `direction-check` reports it as missing.

## Story, pictures and voices

The story is data in `story/`. Each chapter has its own file (`ch1.js`–`ch6.js`), and `story/index.js` holds the
cast, the hours and the 30 endings. Every line names its picture (`story/shots.js`). `prompt(id)` and `short(id)` build
the image prompts from fixed character, place and plane descriptions, so a picture always shows who is speaking and
where they are.

After editing lines or shots, regenerate whatever is missing. Both scripts skip files that are already up to date:

```bash
node tools/lines.js > /tmp/lines.json        # every voiced line, keyed as the engine plays them
python3 tools/voices.py /tmp/lines.json      # Edge neural voices (free): takes, then casts public/voice/*.mp3 + timing.json
node tools/shotlist.js > /tmp/shots.json     # every shot in the order players meet them
HF_HUB_OFFLINE=1 ~/claude/image_generator/.venv/bin/python tools/art.py /tmp/shots.json   # local SDXL Turbo stand-ins (about 1 min a picture on CPU)
~/claude/image_generator/.venv/bin/python tools/art.py /tmp/shots.json --engine xl [--only id,id] [--out dir]   # local RealVisXL in the concept art's style, 2560x1440, ~13 min a picture on CPU
```

Then restart the server, which reads `timing.json` at start.

**Voices keep one accent per character.** Every recording is a take in `public/voice/takes/<engine>/<voice>/`, and one
folder is one voice. Casting copies a single folder per character into `public/voice/`:
- the character's studio (Gemini) folder, but only once it holds every line they speak;
- otherwise their Edge folder.

So a character never switches voice or accent partway through, and studio voices arrive one whole character at a time.
`engines.json` records which folder each clip came from. Gemini runs are pinned to one model (`GEMINI_TTS_MODEL`, default
`gemini-2.5-flash-preview-tts`), and every take is read with the full character direction, accent included.
`python3 tools/voices.py /tmp/lines.json --cast-only` just re-casts. `takes/_unpinned_gemini/` holds 60 older clips of unknown
model that are never cast.

Studio quality needs a Gemini key on a **billed** project. Free-tier keys get no image quota, and only a few voice
clips a day.

```bash
GEMINI_KEY_FILE=/path/to/key python3 tools/voices.py /tmp/lines.json --audition   # hear each cast's candidate voices: public/voice/audition/
GEMINI_KEY_FILE=/path/to/key python3 tools/voices.py /tmp/lines.json --engine gemini   # add --rpm 3 for a free-tier key; stops cleanly at the daily quota
GEMINI_KEY_FILE=/path/to/key python3 tools/art.py /tmp/shots.json --engine gemini
```

- **Pictures:** Gemini mode first paints the bible's reference sheets for each character, the Gull and the cooler (`tools/refs/`). Images come out at 2K (2560x1440) for projectors. It then sends the
  sheets of everyone in a shot along with the prompt, so faces and clothes stay the same from picture to picture.
- **Voices:** each character has one fixed Gemini voice. The acting direction goes in the system instruction, never
  in the spoken text. Any clip that runs far longer than its words is rejected.
- **Upgrades:** better engines replace worse ones. `engines.json` in each folder records which engine made each file.

## Blender sets (experiment)

`render/` builds Canopy's places as fixed 3D sets in Blender, so every shot of a set agrees about where the Gull, the
hangar and the river are. It uses CC0 Poly Haven assets and renders on the CPU with Cycles, with a Kuwahara painterly filter.
Only the airstrip is built so far, and there are no characters.

```bash
python3 render/fetch.py      # download the assets into render/assets/ (about 650 MB, git-ignored)
~/.local/opt/blender-5.2.6-linux-x64/blender -b -P render/scene.py -- airstrip wide render/out/airstrip_wide.png --size 1600x900 --samples 48
```

- `render/kit.py`: lighting, materials, asset scattering, palms, and the bible's props (the Gull, the cooler).
- `render/scene.py`: the sets and their cameras (`wide`, `door`, `river` for the airstrip).

A 1600x900 frame takes about 4 to 5 minutes on 24 CPU threads.

## After the ending

Each player gets a field report about who they turned out to be, on the TV and on their phone. The words are in `story/character.js`;
how it works is in [`../profile/README.md`](../profile/README.md). `tools/voices.py` without `--engine gemini` also swaps the few studio clips back to the free voices: look at `git status` afterwards.
