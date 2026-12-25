# GameHub

Monorepo of the owner's browser games, hosted as one site (hub at `/`, each game under `/<id>/`). README.md is the
hosting reference: keep it in step.

- `hub/`: dependency-free Node server. Serves the hub page (cards built from `hub/games.json`, pictures in `hub/public/<id>.jpg`)
  and passes everything under `/<id>/` (HTTP and WebSocket) to that game's `upstream`. Unless `TRUST_PROXY=1` it replaces
  the visitor-address headers with the address it sees; the games always run with `TRUST_PROXY=1` because the hub is their only way in.
  It also keeps the party (`hub/party.js`; README, "The party"): one big screen and its phones move between the hub and the games
  without joining again. `hub/public/party.js` is put into every game's pages as `window.GameHub`; a game's part is a few calls to
  `GameHub?.here/arrive/out/button`. Player one's phone picks games too: it asks the hub, and the hub tells the big screen. Keep them when changing how a game makes, joins or leaves a room, and never require the hub.
- `rival-park/`: Rival Park (its own CLAUDE.md, tests, Dockerfile, session gateway).
- `last-ember/`: Last Ember (its own CLAUDE.md, tests, Dockerfile, session gateway). It used to be its own repository
  (github.com/png-savvy/last-ember); this copy is now the one to edit.
- `zackbox-games/`: Zackbox Games, original party games for 3–12 phones.
- `story-games/`: the choose-your-own-adventure games (TV + up to 12 phones voting, or solo). On the hub they share one card, "Bad Decisions", that
  opens the shelf page `/story-games/` (an entry with `games: [...]` in `hub/games.json`); each still runs at `/<id>/`. Canopy is `"hidden"` there: off the page, not gone. They have
  the same shape: the story is data in `story/`, `engine.js` walks it, `server.js` keeps rooms, `public/` draws. `npm test` in each
  plays thousands of random runs and requires every node and every ending to be reachable. No narrator: only characters speak.
  - `profile/`: the page about each player after every ending, shared by all six (its README explains it). Edit it there and run
    `node story-games/profile/copy.js`; never edit the copies. Every new answer needs a tag in that game's `story/character.js`.
    An ending is one screen without scrolling, on the TV and on phones: the list of everything they did stays behind its button.
  - `override/`: how a player overrides the vote, shared by all six the same way (its README has the rules). A vote nobody
    overrides must never take longer because of it.
  - `lead/`: player one's phone (the first one still here) can do whatever the big screen can, shared by all six the same way
    (`remote.js`, README, `test.js`). A new control on the big screen of a story game needs to be on that phone too.
  - `late/`: joining in the middle and what the late phone is told, shared by all six the same way (`late.js`, README, `test.js`).
  - `heart/`: the heartbeat on the big screen while players choose, shared by all six the same way (README, `test.js`). A new kind of
    question must start it, and never two hearts at once.
  - `marks/`: the bar of an action moment (full = you did it, and it ends there), what to do, the seconds left and the words for what happens
    when it is full or not, shared by all but Late Checkout (which has no action moments) the same way (README, `test.js`). A new
    `action` needs `stakes: [not full, full]`.
  - `canopy/`: jungle survival thriller, 30 endings. Every line names its shot in `story/shots.js`, and its picture and acting are
    directed in `direction/` (bible.js + ch*.json); a changed line needs new direction. Regenerate voices and pictures after script
    edits as described in its README.
  - `vesper/`: The Vesper, night-train thriller in a three.js paper theatre, 32 endings. No chapters: four plans a night out of thirteen (`story/route.js`),
    and every ending has a `reel` and a poster. `docs/STORY.md` is the design (spoilers).
  - `the-cold-keeps/`: survival horror, 27 endings, mostly bad. The night has fixed rules (`docs/RULES.md`, spoilers): a changed
    scene must not break them, and every fatal ending must point at a clue the players could have found. Pictures are rendered in
    Blender from `render/scenes.py` in two passes of light and mixed in the browser by the torch.
  - `72-hours/`: Canopy's people and premise in a moving woodcut style drawn in code, as a tree: 30 roads to 30 endings that never join
    again (`story/start.js`, `road-*.js`; a road is a letter path such as `b1a2`, and `npm test` fails if a part has two ways in). A line is
    `[speaker, text, shot, sound, mood]`; `story/staging*.js` says how each shot is staged. New sounds are built in `tools/audio`.
    `docs/storyboard.html` is the whole tree on one page (spoilers).
  - `late-checkout/`: stop-motion hotel horror, 13 endings. Always saying yes and always saying no both end badly (`docs/STORY.md`, spoilers). The browser tells the story by itself; with friends, `party.js` only
    carries questions and votes between it and up to 12 phones (`public/party.js`, `public/phone.js`), and it needs no packages. Every shot is a Blender puppet film
    made ahead of time (`render/`), so a changed line needs its voice, sound, shot and reel made again: the order is in its README.
  - `naughty-list/`: a Christmas story drawn live on a 2D canvas in the look of a 1950s card: a man raised by elves looks for his dad, a New York publisher on the
    Naughty List. 47 endings on 47 roads that never join again, written as plain scripts in `story/*.txt` (`story/index.js` explains the
    form). No vote without a consequence. Original names and scenes only: never the film's.
  - After changing a line in any of the other five, run its `tools/voices.py` (free Edge voices; Naughty List uses Gemini and needs a key, see its README) and restart its server.
- `docker-compose.yml`: the whole site. Only the hub publishes a port. `test/hub.js` runs the hub and every game without Docker
  (it borrows `rival-park/node_modules`).

In every game a phone can join in the middle of a round, and any phone can pause and go on again; the paused big screen shows the QR
code to join. Keep both in a new game, and when changing rounds or pauses.

A game must work under `BASE_PATH=/<id>` and answer `/healthz`. Site folders are lower-case with dashes (`/last-ember`),
which is what the games' `BASE_PATH` check accepts. The hub is named by `HUB_NAME` (the owner wanted a generic name, not
"Rival Park").
