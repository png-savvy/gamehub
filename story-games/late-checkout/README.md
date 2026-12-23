# Late Checkout

Stop-motion horror for one player. The Belvedere Grand is flooded, its new spa has infected two hundred guests, and the
staff are still trying to do their jobs. Ten questions a night, 14 endings, about eight minutes.

    node server.js        # http://localhost:4880   (no packages to install; Node 20 or later)
    npm test

`PORT`, `BASE_PATH` (`/late-checkout` on the hub), `DATA_DIR` (where `picks.json` is kept) and `TRUST_PROXY=1` behind the hub.
The server hands out files and counts answers for "31% of guests did this too". It keeps totals only. A share is shown once a
question has twenty answers.

## How it plays

`story/script.py` is the script; it writes `story/story.json` (what the game reads) and `audio/script_full.json` (what the voices read).
`story/engine.js` walks the story and is shared by the page and the test. `public/app.js` is the projector: each run of shots is one
film, two video elements take turns so there is no gap, a third idles behind each question, and a loop of the room's own sound plays underneath.
`public/film/film.json` says which film plays where, and holds the subtitles.

## How it is made

Everything is sculpted, lit and filmed ahead of time, so any phone can play it. After changing a line, in this order:

1. `python story/script.py`
2. `SCRIPT=script_full.json tools/act.py <takes> <id>`: voices (Qwen3-TTS, one designed voice per character). `tools/listen.py` checks every take against the script and
   the character's own voice, keeps the best, and writes the mouth shapes to `audio/cut_full.json`. Weak lines are listed; record more takes and run it again.
3. `tools/sound.py`: the sound of every shot and of every room, made from scratch in code.
4. `render/farm.sh <workers> <threads>`: films every shot that has no `render/out/shots/<beat>/order.json` yet. Remove that folder to film a shot again.
   `render/farm_gpu.sh 3` does the same on a Radeon through the portable Windows Blender, about five times faster; it expects that Blender and a
   copy of `render/`, `story/` and `audio/*.json` in `%LOCALAPPDATA%\late-checkout-render` (or `LATE_CHECKOUT_WIN`), with `render/gpu_film.py` beside them.
5. `tools/reel.py`: puts pictures and sound together into `public/film/`.

In `render/`: `puppets.py` and `troupe.py` are the cast, `places.py` the sets, `perform.py` how a body moves, `direct.py` how a line is staged,
`moments.py` every shot that is more than somebody talking. `proof.py` takes a quick still of any shot. Bodies move six times a second and
mouths twelve, as in real stop motion. Blender 4.2 and the voice models are only needed to make the film, not to play it.

The earlier ink-style demo (`demo/`) and the voice takes are kept on the machine they were made on, not in git.
