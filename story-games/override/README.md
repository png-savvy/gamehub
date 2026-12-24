# Overriding the vote

Every Bad Decisions game lets the players override each other, the way As Dusk Falls does, when two or more phones are playing.

- In the lobby the players choose how many overrides everybody gets for the whole story: none, 1, 2 or 3 (1 unless changed).
- While a vote is open, anybody with one left can press "Override the vote" on their phone. That locks their own answer in at once.
- Only then do the others get 6 seconds to override it with one of theirs. Whoever is overridden may strike back while they have
  any left. "Let it stand" on every phone, or nobody left who could, settles it immediately.
- **A vote nobody overrides must take no longer than it would without overrides.** The owner asked for this; a test checks it.

A single phone, or the big screen by itself, plays as before. The page about each player at the end counts their overrides.

- `override.mjs` keeps count. **Edit it here, then run `node story-games/profile/copy.js`**, which puts a copy in every game's `story/`.
- The moment itself is the `override` stage in each `engine.js`, and `public/party.js` in Late Checkout.
- `node --test story-games/override/test.js` argues its way through whole rooms in the four games that run on the server.
