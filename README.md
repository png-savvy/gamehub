# GameHub

One site for all the games. The hub page lists them; each game lives in its own folder of the site and in its own
folder of this repository.

| Address | What | Folder |
|---|---|---|
| `/` | The hub page | `hub/` |
| `/rival-park/` | Rival Park: eight party games of one phone against the couch | `rival-park/` |
| `/zackbox-games/` | Zackbox Games, ten party games for 3–12 phones | `zackbox-games/` |
| `/last-ember/` | Last Ember: couch co-op zombie defense | `last-ember/` |
| `/story-games/` | "Bad Decisions", the shelf of story games: one card on the hub, which opens a page with the ones below | `story-games/` |
| `/canopy/` | Canopy: a jungle survival thriller, 30 endings. Left off the shelf page (`"hidden": true` in `hub/games.json`), but its address works | `story-games/canopy/` |
| `/vesper/` | The Vesper: a night train, a hidden child and a man who says he is her father, 32 endings | `story-games/vesper/` |
| `/the-cold-keeps/` | The Cold Keeps: survival horror on a frozen whaling station, 27 endings, most of them bad. For adults | `story-games/the-cold-keeps/` |
| `/72-hours/` | 72 Hours: Canopy's people on 30 roads that never meet again, as a living woodcut, 30 endings | `story-games/72-hours/` |
| `/naughty-list/` | Naughty List: a Christmas story in the look of a 1950s card. A man raised by elves goes to find his dad, who is on the Naughty List. 47 endings | `story-games/naughty-list/` |
| `/late-checkout/` | Late Checkout: a stop-motion horror story, alone or with up to 12 phones voting, 13 endings | `story-games/late-checkout/` |

Every Bad Decisions game ends with a profile of each player, drawn from the answers they gave: see `story-games/profile/`. Players can also override
each other's votes, as often as they agree in the lobby: see `story-games/override/`. Player one's phone runs the story like the big
screen does: see `story-games/lead/`. A heartbeat plays on the big screen while they choose: see `story-games/heart/`.

Each game is a complete project with its own README, tests and Dockerfile, and still runs on its own (`npm start` in its
folder for a game night at home). The story games play solo from the keyboard, or with up to 12 phones voting.

## The party

People join once and then move between games together.

- On the hub, **Start a party** shows a QR code and a five-letter code. Phones scan it, or open `/join` and type the code and a name.
  Pick a game on the big screen and every phone goes there, already named and seated. Up to 12 phones.
- Starting on the hub is optional. Open a game and let people scan its own code as always: the first room makes the party.
- **All games**, at the top of the big screen in every game, goes back to the hub with everybody. In the middle of a game it asks
  first, and a story game waits, paused. Pick the same game again and it goes on in the same room, as long as that room still exists.
- **Player one** is the first phone that joined and is still here. That phone can do all of this from the couch: pick the next game
  (on `/join`, or with **All games** inside any game) and take people off the list. In the story games it also has the big
  screen's controls: start, settings, next line, pause, sound, and everything after the ending. If that phone goes away, the next
  one takes over until it is back. The big screen keeps working as before.
- A phone that leaves, or that the host removes, stops following. **Show the code** on the hub removes people or ends the party.
- Rival Park and Last Ember hold 8 phones; with more than that, their cards on the hub say so.
- **Coming in late** works in every game: scan the code in the middle of a round. In a story you vote at once and your phone says what
  you missed (`story-games/late/`); in Zackbox Games you start with the lowest score; in Rival Park you take over a robot, or watch until
  the next round; in Last Ember you get catch-up cash. Late Checkout can open its room mid-story, from its pause menu.
- **Anybody can pause**, and go on again, from their own phone. The paused big screen shows the QR code to join.
- With `CREATE_KEY` set, the hub asks for the password at the first game and remembers it in that tab.

Someone has to touch the big screen once at the start of the night (**Start a party** does it): browsers allow sound only after a
click. If a game still needs one, it says so on the big screen. Browsers also leave fullscreen when a page changes, so press the fullscreen button again after switching (or start the browser itself in
fullscreen, F11). The party lives in the hub's memory: if the hub restarts, pages that are in a game find each other again.
Update the hub and the games together, since each game tells the hub's script which room it is in.

## Hosting

```bash
cp .env.example .env        # set PUBLIC_URL to the site's address
docker compose up -d --build
```

Ten containers run the hub and nine games. Only the hub has a port (`127.0.0.1:8080`); it passes everything under a
game's folder (`/rival-park/...`, `/canopy/...` and so on), WebSockets included, to that game's container.

**Cloudflare Tunnel:** give the tunnel one public hostname (for example `games.example.com`) pointing at
`http://localhost:8080` on the machine running this (or `http://hub:8080` if `cloudflared` runs from the compose file:
steps are at the bottom of `docker-compose.yml`). No path rules are needed. If the tunnel already has a path rule that
sends `/last-ember` straight to Last Ember, remove it so everything goes through the hub. Keep `TRUST_PROXY=1` in `.env`
only while the tunnel is the sole way in.

Last Ember keeps saved runs in a Docker volume. If it ran before from its own folder, set `EMBER_VOLUME` in `.env` to
that volume's name (see `.env.example`) so its saves and session codes carry over, and stop the old container first.

Updating: `git pull && docker compose up -d --build`.

## Adding a game

1. Put the game in its own folder with a `Dockerfile`. It must be able to live under a folder of the site
   (`BASE_PATH=/<id>`: all its links, its WebSocket and its cookies stay inside `/<id>/`) and answer `GET /healthz`.
2. Add it to `hub/games.json` (`id` is the folder of the site, `upstream` is `http://<service>:<port>`), and put a
   16:9 card picture at `hub/public/<id>.webp` or `hub/public/<id>.jpg`. The hub prefers WebP when both exist.
3. Add a service to `docker-compose.yml` like the others, and to the hub's `depends_on`.
4. Let it take a party. The hub puts `hub/public/party.js` into the game's pages, which gives them `window.GameHub` (its first lines
   list everything). The game calls `GameHub.here({ room, host, name })` whenever a page has a seat, uses `GameHub.arrive()` when it
   opens to make or join a room without asking, and calls `GameHub.out()` when a phone leaves or is removed.
   Put `GameHub.button()` somewhere on the phone's page: it shows itself on player one's phone and opens the list of games. Write `window.GameHub?.`,
   since the game must also run without the hub. If its join address is not `/<id>/?room=CODE`, say so with `"join"` in
   `hub/games.json` (`*` is the code). `"open": "new"` means a room is made by posting to `/<id>/new`, as the session gateways do.

Games can share a shelf: an entry in `hub/games.json` with `games: [...]` in place of `upstream` is one card on the hub that
opens its own page at `/<id>/`. The story games are grouped this way. A shelf needs a card picture too. `"hidden": true` on
an entry leaves its card off the page without taking the game down.

## Trying it without Docker

```bash
(cd rival-park && PORT=4600 BASE_PATH=/rival-park node gateway.js) &
(cd last-ember && PORT=4500 BASE_PATH=/last-ember node gateway.js) &
(cd zackbox-games && npm ci && BASE_PATH=/zackbox-games node server.js) &
for g in canopy vesper the-cold-keeps 72-hours naughty-list; do (cd story-games/$g && npm ci && BASE_PATH=/$g node server.js) & done
(cd story-games/late-checkout && BASE_PATH=/late-checkout node server.js) &
UPSTREAM_CANOPY=http://127.0.0.1:4900 UPSTREAM_VESPER=http://127.0.0.1:4800 UPSTREAM_THE_COLD_KEEPS=http://127.0.0.1:4950 UPSTREAM_72_HOURS=http://127.0.0.1:4850 UPSTREAM_NAUGHTY_LIST=http://127.0.0.1:4970 UPSTREAM_LATE_CHECKOUT=http://127.0.0.1:4880 UPSTREAM_ZACKBOX_GAMES=http://127.0.0.1:4700 UPSTREAM_RIVAL_PARK=http://127.0.0.1:4600 UPSTREAM_LAST_EMBER=http://127.0.0.1:4500 node hub/server.js   # last-ember needs "npm ci" in its folder first
```

Then open http://localhost:8080. `node test/hub.js` checks the hub with all nine games behind it.
