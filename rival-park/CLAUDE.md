# Rival Park

Eight asymmetric party games (one phone with a private screen vs a team on the shared screen). Same architecture as
`../last-ember`: the Node server runs the games; pages are windows into them over a WebSocket. README.md is the
player-facing reference: keep it in step.

The owner asked for clones of three Nintendo Land attractions. What was built is original games with the same kind of
asymmetric play: do not add Nintendo names, characters, art, music or level layouts.

## Layout

- `server.js`: static files, lobby/party state, 60 Hz game loop, 30 Hz snapshots. Each connection gets the snapshot
  for its role (`sim.snap('team' | 'solo')`): hidden information never leaves the server.
- `public/js/core.js` (`RP`): grid maps, circle-vs-tile collision, rays / line of sight, flood-fill pathing, bot
  helpers (`goTo`, `fleeTo`), snapshot blending (`RP.mix`). Runs on server and client.
- `public/js/chase.js`, `manor.js`, `orchard.js`, `parade.js` (Copycat Carnival), `maze.js` (Maze Warden) and `comet.js` (Comet Crash), three more original games the owner asked for: rules + bots, no DOM. Each registers `RP.GAMES[id]` with
  `create(cfg)` returning `{ step, setInput, snap, ev, over }`. All tuning numbers are in each file's `K`.
- `public/js/view-*.js`: canvas drawing per game (`RP.VIEWS[id].create()` gives `{ draw, event, music }`).
- `public/js/draw.js` (`D`): characters, baked tile maps, particles, HUD bits. `audio.js` (`SFX`): synthesized sound.
- `public/js/app.js`: shell shared by `/screen` and `/pad` (lobby, intro/result cards, touch/keyboard/gamepad input,
  interpolation, draw loop).

## Testing and looking at it

- `npm test`. `node test/bal.js <game> 30` for robot win rates after touching bots or `K`.
- `AUTOPLAY=1` makes robots drive every character (people only watch): `PORT=4611 INTRO=2 AUTOPLAY=1 node server.js`.
- Screenshots: `LD_LIBRARY_PATH=~/.cache/ms-playwright-libs/root/usr/lib/x86_64-linux-gnu node test/shots.mjs <outDir>
  <chase|manor|orchard|lobby> <seconds> <phones>` against a server on :4611 (env `KEYS=1` adds a keyboard player,
  `PORTRAIT=1`, `RESULT=1`, `BOTS=0`, `MOVE=KeyD,KeyA` holds keys on each phone). It uses playwright-core (or `PLAYWRIGHT_CORE=<path>`).
- Do not `pkill -f "node server.js"` from a shell command that contains that text (it kills the shell); kill by port.

## Design decisions the owner asked for

- Orchard Raid: Raiders must not see the whole map (close split-screen panes); the Keeper phone auto-zooms to fit both Keepers.
- Phantom Manor: phones only (`phonesOnly` on the game; others sit out). The "Phantom is near" signal is vibration on each
  Seeker's own phone (scaled by distance) plus red rings on the TV, kept because iPhones cannot vibrate. Flashlight batteries drain only while lit
  and refill only from pickups. Light damage scales with team size (`K.SCALE`).
- Phantom Manor: light must never move or steer the Phantom (an earlier knock-back was removed at the owner's request). It burns,
  slows, breaks a grab and blocks new ones; the stick is always the player's.
- Phantom Manor's houses are `FLOORS` in manor.js (lobby option `map`, `'random'` resolved in server.js, id in `cast.map`, sent to
  `create` and the view through `G.layout(id)`). Each has three grids: `MAP` (feet and grabs), `PHASE` (the Phantom's feet: cracked walls open),
  `LIGHT` (beams and looks: glass open). Light must reach a Phantom inside a crack, or it camps there and robots win 97%.
- Dash Bandit: it has to be a chase, not hide and seek. Rangers are slightly faster than the Bandit (`K.SPEED` > `K.RSPEED`),
  the Bandit has a dash, and paw prints (only those a Ranger can see are sent) keep a pursuit going. Speeds were lowered
  a little because phones were hard to steer.

- Intro card: only the game name, who you are and a 3-2-1 (`INTRO` defaults to 3). Rules and controls are taught on the menu
  (the how-to panels, which phones show too). No tagline under the logo.
- Joining mid-round: `seat(p)` in `server.js` gives a late phone a robot's place through each game's `S.swap`. A new game needs a `swap` that
  renames the player in all of its state (`RP.swap`), and its score bar must leave the gap at 78% where the phones' pause button sits.
- Keyboard players join from buttons in the big-screen lobby (pressing W A S D or an arrow key still works).
- Orchard Raid: the Keeper phone shows no arrows to Raiders outside its picture.
- Phantom Manor: flashlights were made smaller (`RANGE`, `HALF`) and the robots weaker (`PBOT`, Seeker aim) at the owner's request.

## Adding a game

Rules file + `view-<id>.js`, then: `require` in server.js, script tags in screen.html and pad.html, result text in app.js,
lobby card art and card colours in thumbs.js (`RP.THUMBS`, `RP.THEME`), a tune in audio.js, and the id lists in test/sim.js and test/bal.js.
In Copycat Carnival every dancer is serialised identically; the Copycat's id (`me`) goes only to the solo snapshot.

Maze Warden is the one game whose walls change: each round owns a copy of the grid (`S.g`), gates flip cells in it,
and the view rebuilds a local grid from the `gt` list for its torch fans. Golems may cross the shrine but cannot catch
there; walling them out of it made robot Runners stall at its doors. After adding a game, restart any running server:
an old process ignores the new id.

Comet Crash: the Caller taps the map (`tapSolo`, same tap plumbing as Maze Warden; `tapHow` is the intro line). A comet is
sent to the team only once its fuse is inside the warning window (`m.f <= m.w`), and the `cast` event carries no position.
Robot Stargazers use only what the team can see. With robots the team wins about 60-70%; a human Caller should aim
better than the robot one, so that was left alone. The lobby shows six cards three across with no blurb on the big screen.

Sand Secrets (`dig.js`) turns the sides round (`guide: true`): the phone holder is with the team and one or two team-list
players are flagged `foe` by the server (`startRound`; two once seven or more are on the team list, rotating by round;
robots if fewer than three people). Its `over.winner` is `'team'` or `'foes'`. `duo: true` plus the lobby option
"Two secret phones" adds `cast.solo2`, which gets `snap('solo2')` (curses only; the first phone then gets relics only).
Robot Diggers mostly follow flares, and the robot Lookout spends flares because it cannot shout.

Party size is 8 (`MAX_PLAYERS`). Per-team-size tables in every `K` run to index 8; spawn lists in the older games still
have four spots, so players 5-8 start on top of the first four. Maps were not enlarged for eight.

Titan Trouble (`titan.js`, `crew: true`): every phone is on the phone side. The server flags phone players in the team
list `crew`, sends them `snap('solo')`, and counts them as the solo side for wins; non-phone players are the Heroes
(if there are none: one or two phones when at least three phones joined, otherwise robots). Stations come from
`G.stations(n)` in cast order (solo first), and the client works out `me.job` the same way for the button label and
intro line. The robots setting adds crew robots here. Hit points depend on whether a Shield is aboard (`HP`/`HP_BARE`).
Balance was tuned with robots that coordinate perfectly, which a human crew will not.

## Known limits

- Dash Bandit robots say nothing about balance: a robot Bandit loses to 2-3 robot Rangers almost every time, before and
  after the chase rework. Judge that game with people.

- Balance was tuned with robots only; no people have played it yet. Robot Rangers/Keepers are deliberately slower
  than people (`K.BOT`, `K.GBOT`). Robot Raiders still get tagged too easily with teams of 2-3.
- Sound and phone vibration were not verifiable headless. iOS has no vibration API (`me.buzz` falls back to toggling a hidden `<input type=checkbox switch>` for a Safari haptic tap; unofficial, never tested on a real iPhone): the heartbeat sound and the
  on-screen rings carry the "Phantom is near" signal there.

## Art direction (owner asked for a distinct, themed look per game)

Each view draws its own world and HUD and mostly ignores the shared `D.bake` / `D.critter` look. Keep a game inside its
style when touching it: Dash Bandit = cut-paper collage; Phantom Manor = pen-and-ink engraving where lantern light lifts an
ink wash; Orchard Raid = outline-free gouache storybook; Copycat Carnival = lantern-lit masquerade (one `dancer()` function
with no id, so every dancer is identical); Maze Warden = carved temple relief (gold = goal, turquoise = gates/shrine,
cinnabar = danger); Comet Crash = four-ink screenprint (coral only for danger); Sand Secrets = papyrus survey map (curses
are red ink; `GRID_REF` in view-dig.js adds lettered map squares, off because it would make shouting locations easier);
Titan Trouble = blueprint. `public/js/thumbs.js` holds the matching lobby thumbnails (`RP.THUMBS`) and `RP.THEME`, which
colours the intro/result cards (CSS `--t-*` variables) and the phone stick/button per game. The lobby keeps the park style.

## Hosting

`gateway.js` (adapted from `../last-ember/gateway.js`) is what the Docker image runs: a landing page, 5-letter party
codes, one forked `server.js` per party on 127.0.0.1 (ports 4700+), a `rp_room` cookie, and proxying of pages and `/ws`.
Parties are never saved. `server.js` tells the gateway it is up with `process.send({ t: 'listening' })`; with `RP_ROOM` set
its join link is `PUBLIC_URL` itself (`.../j/<code>`), and the lobby shows the code. `BASE_PATH` puts everything in a folder:
the gateway rewrites `src/href="/..."` in pages and sets `window.RP_BASE`, which app.js uses for the socket and QR image, so
new absolute URLs in client code must go through `BASE`. `test/gateway.js` (also with `TEST_BASE=/rival-park`) covers it.
It is deployed as one game of GameHub (`../docker-compose.yml`, `BASE_PATH=/rival-park`, reached only through `../hub`).
