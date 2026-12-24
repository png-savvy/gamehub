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
| `/vesper/` | The Vesper: a night train, a hidden child and a man who says he is her father, 36 endings | `story-games/vesper/` |
| `/the-cold-keeps/` | The Cold Keeps: survival horror on a frozen whaling station, 27 endings, most of them bad. For adults | `story-games/the-cold-keeps/` |
| `/72-hours/` | 72 Hours: Canopy's story in its own words, as a living woodcut, 30 endings | `story-games/72-hours/` |
| `/late-checkout/` | Late Checkout: a stop-motion horror story, alone or with up to 12 phones voting, 34 endings | `story-games/late-checkout/` |

Every Bad Decisions game ends with a profile of each player, drawn from the answers they gave: see `story-games/profile/`. Players can also override
each other's votes, as often as they agree in the lobby: see `story-games/override/`.

Each game is a complete project with its own README, tests and Dockerfile, and still runs on its own (`npm start` in its
folder for a game night at home). The story games play solo from the keyboard, or with up to 12 phones voting.

## Hosting

```bash
cp .env.example .env        # set PUBLIC_URL to the site's address
docker compose up -d --build
```

Nine containers run the hub and eight games. Only the hub has a port (`127.0.0.1:8080`); it passes everything under a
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

Games can share a shelf: an entry in `hub/games.json` with `games: [...]` in place of `upstream` is one card on the hub that
opens its own page at `/<id>/`. The story games are grouped this way. A shelf needs a card picture too. `"hidden": true` on
an entry leaves its card off the page without taking the game down.

## Trying it without Docker

```bash
(cd rival-park && PORT=4600 BASE_PATH=/rival-park node gateway.js) &
(cd last-ember && PORT=4500 BASE_PATH=/last-ember node gateway.js) &
(cd zackbox-games && npm ci && BASE_PATH=/zackbox-games node server.js) &
for g in canopy vesper the-cold-keeps 72-hours; do (cd story-games/$g && npm ci && BASE_PATH=/$g node server.js) & done
(cd story-games/late-checkout && BASE_PATH=/late-checkout node server.js) &
UPSTREAM_CANOPY=http://127.0.0.1:4900 UPSTREAM_VESPER=http://127.0.0.1:4800 UPSTREAM_THE_COLD_KEEPS=http://127.0.0.1:4950 UPSTREAM_72_HOURS=http://127.0.0.1:4850 UPSTREAM_LATE_CHECKOUT=http://127.0.0.1:4880 UPSTREAM_ZACKBOX_GAMES=http://127.0.0.1:4700 UPSTREAM_RIVAL_PARK=http://127.0.0.1:4600 UPSTREAM_LAST_EMBER=http://127.0.0.1:4500 node hub/server.js   # last-ember needs "npm ci" in its folder first
```

Then open http://localhost:8080. `node test/hub.js` checks the hub with all eight games behind it.
