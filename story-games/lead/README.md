# Player one

In every Bad Decisions game the first phone that joined, and is still here, is player one. That phone can do whatever the big screen
can: start, change the settings, remove somebody, go to the next line, pause, turn the sound off, turn the pages after the ending,
play again or leave the story. Nobody else's phone can, except
for one thing: everybody can pause, and go on again. If player one's phone goes away, the next one takes over until it is back.
Voting is the same for everybody, player one included.

- `remote.js` is the part all five share: the row of buttons, the pages after the ending, and `free()`, which says whether the big
  screen may make sound without being clicked. **Edit it here, then run `node story-games/profile/copy.js`.**
- In Canopy, The Vesper, The Cold Keeps and 72 Hours, `lead(room)` in `server.js` says who player one is and lets that seat use the
  big screen's commands. In Late Checkout the big screen runs the story, so it sends player one's phone the buttons that can be
  pressed (`tools()` in `public/party.js`) and clicks them itself when that phone asks.
- Behind the hub, player one of the party is player one of the game (`GameHub.first`), whoever's phone was quickest to follow.
- `node --test story-games/lead/test.js` checks who may do what.
