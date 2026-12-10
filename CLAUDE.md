# GameHub

Monorepo of the owner's browser games, hosted as one site (hub at `/`, each game under `/<id>/`). README.md is the
hosting reference: keep it in step.

- `hub/`: dependency-free Node server. Serves the hub page (cards built from `hub/games.json`, pictures in `hub/public/<id>.jpg`)
  and passes everything under `/<id>/` (HTTP and WebSocket) to that game's `upstream`. Unless `TRUST_PROXY=1` it replaces
  the visitor-address headers with the address it sees; the games always run with `TRUST_PROXY=1` because the hub is their only way in.
- `rival-park/`: Rival Park (its own CLAUDE.md, tests, Dockerfile, session gateway).
- `last-ember/`: Last Ember (its own CLAUDE.md, tests, Dockerfile, session gateway). It used to be its own repository
  (github.com/png-savvy/last-ember); this copy is now the one to edit.
- `docker-compose.yml`: the whole site. Only the hub publishes a port. `test/hub.js` runs hub + both gateways without Docker
  (it borrows `rival-park/node_modules`).

A game must work under `BASE_PATH=/<id>` and answer `/healthz`. Site folders are lower-case with dashes (`/last-ember`),
which is what the games' `BASE_PATH` check accepts. The hub is named by `HUB_NAME` (the owner wanted a generic name, not
"Rival Park"). The folder on disk is still called `nintendo_land`.
