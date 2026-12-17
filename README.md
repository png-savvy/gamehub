# GameHub

One site for all the games. The hub page lists them; each game lives in its own folder of the site and in its own
folder of this repository.

| Address | What | Folder |
|---|---|---|
| `/` | The hub page | `hub/` |
| `/rival-park/` | Rival Park: eight party games of one phone against the couch | `rival-park/` |
| `/zackbox-games/` | Zackbox Games, ten party games for 3–12 phones | `zackbox-games/` |
| `/last-ember/` | Last Ember: couch co-op zombie defense | `last-ember/` |

Each game is a complete project with its own README, tests and Dockerfile, and still runs on its own (`npm start` in its
folder for a game night at home).

## Hosting

```bash
cp .env.example .env        # set PUBLIC_URL to the site's address
docker compose up -d --build
```

Four containers run the hub and three games. Only the hub has a port (`127.0.0.1:8080`); it passes
`/rival-park/...`, `/last-ember/...` and `/zackbox-games/...`, WebSockets included, to the game containers.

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
3. Add a service to `docker-compose.yml` like the other two, and to the hub's `depends_on`.

## Trying it without Docker

```bash
(cd rival-park && PORT=4600 BASE_PATH=/rival-park node gateway.js) &
(cd last-ember && PORT=4500 BASE_PATH=/last-ember node gateway.js) &
(cd zackbox-games && npm ci && BASE_PATH=/zackbox-games node server.js) &
UPSTREAM_ZACKBOX_GAMES=http://127.0.0.1:4700 UPSTREAM_RIVAL_PARK=http://127.0.0.1:4600 UPSTREAM_LAST_EMBER=http://127.0.0.1:4500 node hub/server.js   # last-ember needs "npm ci" in its folder first
```

Then open http://localhost:8080. `node test/hub.js` checks the hub with all three games behind it.
