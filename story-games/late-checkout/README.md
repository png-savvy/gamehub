# Late Checkout

Stop-motion horror for one player, or for a room with up to 12 phones. The Belvedere Grand is flooded, its new spa has infected two hundred guests, and the
staff are still trying to do their jobs. Up to fifteen questions a night, 13 endings with a last scene each, about thirteen minutes.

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

## What decides the night

`docs/STORY.md` has the rules of the night (spoilers), and `docs/read-through.html` plays all of it without the film. Nothing is counted in secret. A yes costs
something you need later, a no brings that person back once for one of you, and `have` in `story/story.json` lists what the players hold, who has cold hands and who is coming back; the big screen shows it in small print under every question. Before a scene in another part of the hotel, a lantern travels there on Mr. Vane's model (`map_*` shots, routes in `WAY` in `render/places.py`)
and the players are seen getting there.

## How it is made

Everything is sculpted, lit and filmed ahead of time, so any phone can play it. After changing a line, in this order:

1. `python story/script.py`
2. `SCRIPT=script_full.json tools/act.py <takes> <id>`: voices (Qwen3-TTS, one designed voice per character). `tools/listen.py` checks every take against the script and
   the character's own voice, keeps the best, and writes the mouth shapes to `audio/cut_full.json`. Weak lines are listed; record more takes and run it again.
3. `tools/sound.py` (with `sound3.py`): the sound of every shot and of every room. Weather, doors, feet, water and the van are recordings (`tools/real.py`, listed in
   `tools/SOURCES.md`); the music and the uncanny are made in code. If only the sound changed, `tools/reel.py --sound` then lays it under the films in
   two minutes without touching the pictures.
4. `render/farm.sh <workers> <threads>`: films every shot that has no `render/out/takes/<beat>/order.json` yet. Remove that folder to film a shot again.
   `render/farm_gpu.sh 3` does the same on a Radeon through the portable Windows Blender, about five times faster; it expects that Blender and a
   copy of `render/`, `story/` and `audio/*.json` in `%LOCALAPPDATA%\late-checkout-render` (or `LATE_CHECKOUT_WIN`), with `render/gpu_film.py` and
   `render/gpu_clip.py` beside them. All of it takes about twelve hours. Four at once run out of memory. The seven oldest shots are filmed by
   `gpu_clip.py` into `render/out/clip/`.
5. `tools/reel.py`: puts pictures and sound together into `public/film/`. It also sets the pace: panicky lines cut in on each other, dry and menacing
   ones get a held look afterwards.

In `render/`: `puppets.py` and `troupe.py` are the cast (`sculpt.py` and `craft.py` give them folds, cloth and skin), `places.py` the sets, `weather.py` the
skies and the rain on the glass, `finish.py` the air, the light and the camera of each room, `perform.py` how a body moves, `direct.py` how a line is staged,
`moments.py` to `moments4.py` every shot that is more than somebody talking. `present.json` says who is surely still there in each shot. `proof.py` takes a quick still of any shot. `lineup.py` takes a cast photograph. Bodies move six times a second and
mouths twelve, as in real stop motion. Pictures are 1920×1080. Where the camera and the light stay put, `film.py` photographs the room once and then only the
part where somebody moves. Blender 4.2 and the voice models are only needed to make the film, not to play it.

The earlier ink-style demo (`demo/`) and the voice takes are kept on the machine they were made on, not in git.

## With friends

"Check in with friends" opens a room. Everybody scans the code (`phone.html`), every question goes to the phones, and most votes
win. Whoever holds the master key breaks a tie, and it moves on with every question. There are 45 seconds to answer; the hotel waits
if nobody has. If every phone leaves, the big screen can choose again.

Anybody can override the vote, as often as the players agreed in the lobby (`../override/README.md`).
The big screen still tells the story by itself (`public/party.js` puts the question out and counts the votes), so playing alone costs
the server nothing extra. `party.js` keeps rooms in memory and passes messages: down by Server-Sent Events, up by small POSTs.
`MAX_ROOMS` (40), `CREATE_KEY` (a password for opening a room; playing alone never asks) and `PUBLIC_URL` (the address in the QR code)
work as in the other games. `public/qr.js` is node-qrcode, bundled; its first line says how.

## The staff appraisal

After an ending, "Your staff appraisal" says who the player turned out to be. It is worked out in the browser (`public/appraisal.js`)
from the answers it already keeps, and nothing about it is sent anywhere. The words are in `story/character.js`; see
[`../profile/README.md`](../profile/README.md).
