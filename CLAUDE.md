# GameHub

Monorepo of the owner's browser games, hosted as one site (hub at `/`, each game under `/<id>/`). README.md is the
hosting reference: keep it in step.

- `hub/`: dependency-free Node server. Serves the hub page (cards built from `hub/games.json`, pictures in `hub/public/<id>.jpg`)
  and passes everything under `/<id>/` (HTTP and WebSocket) to that game's `upstream`. Unless `TRUST_PROXY=1` it replaces
  the visitor-address headers with the address it sees; the games always run with `TRUST_PROXY=1` because the hub is their only way in.
- `rival-park/`: Rival Park (its own CLAUDE.md, tests, Dockerfile, session gateway).
- `last-ember/`: Last Ember (its own CLAUDE.md, tests, Dockerfile, session gateway). It used to be its own repository
  (github.com/png-savvy/last-ember); this copy is now the one to edit.
- `zackbox-games/`: Zackbox Games, original party games for 3–12 phones.
- `story-games/`: the choose-your-own-adventure games (TV + up to 12 phones voting, or solo). On the hub they share one card, "Bad Decisions", that
  opens the shelf page `/story-games/` (an entry with `games: [...]` in `hub/games.json`); each still runs at `/<id>/`. Canopy is `"hidden"` there: off the page, not gone. They have
  the same shape: the story is data in `story/`, `engine.js` walks it, `server.js` keeps rooms, `public/` draws. `npm test` in each
  plays thousands of random runs and requires every node and every ending to be reachable. No narrator: only characters speak.
  - `profile/`: the page about each player after every ending, shared by all five (its README explains it). Edit it there and run
    `node story-games/profile/copy.js`; never edit the copies. Every new answer needs a tag in that game's `story/character.js`.
  - `override/`: how a player overrides the vote, shared by all five the same way (its README has the rules). A vote nobody
    overrides must never take longer because of it.
  - `canopy/`: jungle survival thriller, 30 endings. Every line names its shot in `story/shots.js`, and its picture and acting are
    directed in `direction/` (bible.js + ch*.json); a changed line needs new direction. Regenerate voices and pictures after script
    edits as described in its README.
  - `vesper/`: The Vesper, night-train thriller in a three.js paper theatre, 36 endings. `docs/STORY.md` is the design (spoilers).
  - `the-cold-keeps/`: survival horror, 27 endings, mostly bad. The night has fixed rules (`docs/RULES.md`, spoilers): a changed
    scene must not break them, and every fatal ending must point at a clue the players could have found. Pictures are rendered in
    Blender from `render/scenes.py` in two passes of light and mixed in the browser by the torch.
  - `72-hours/`: Canopy's whole story, 30 endings, with its own lines in a moving woodcut style drawn in code. A line is
    `[speaker, text, shot, sound, mood]`; `story/staging*.js` says how each shot is staged. New sounds are built in `tools/audio`.
  - `late-checkout/`: stop-motion hotel horror, 34 endings. The browser tells the story by itself; with friends, `party.js` only
    carries questions and votes between it and up to 12 phones (`public/party.js`, `public/phone.js`), and it needs no packages. Every shot is a Blender puppet film
    made ahead of time (`render/`), so a changed line needs its voice, sound, shot and reel made again: the order is in its README.
  - After changing a line in any of the other four, run its `tools/voices.py` (free Edge voices) and restart its server.
- `docker-compose.yml`: the whole site. Only the hub publishes a port. `test/hub.js` runs the hub and every game without Docker
  (it borrows `rival-park/node_modules`).

A game must work under `BASE_PATH=/<id>` and answer `/healthz`. Site folders are lower-case with dashes (`/last-ember`),
which is what the games' `BASE_PATH` check accepts. The hub is named by `HUB_NAME` (the owner wanted a generic name, not
"Rival Park").
