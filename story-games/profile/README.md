# Who were you in all this?

After the ending, every Bad Decisions game says who the players turned out to be: a page for each person on the TV (and on
their own phone once the TV has shown it), then one page with everybody. Late Checkout has one player, and calls it a staff appraisal.

- `profile.mjs` keeps the book of every answer (`Book`), reads it (`read`) and turns the pages (`Album`).
- `who.js` and `who.css` are the markup and layout. Each game's own `style.css` ("who you were") decides what the page is printed on.
- **The ending is one screen, and nobody scrolls it.** On the TV: the title, a short text, what became of people, the buttons. `did()` in
  `who.js` is the button "Everything you did", which opens the whole list of answers for whoever wants it. A page shows three facts
  about a player on the TV and none on the phone. An ending's text stays under about 270 letters and six fates; the longest ones fit
  from 1024×768 up, and the phones from 360×640.
- `copy.js` puts all three in every game, because each game ships as its own container. **Edit them here, then run `node story-games/profile/copy.js`.**
- `node --test story-games/profile/test.js` plays whole rooms through all five games.

Each game has its own `story/character.js`:

- `tags`: what every answer says about whoever gives it, in the order the answers are written (Late Checkout: by the place the
  answer leads to). Four scales: heart/steel, bold/careful, honest/sly, trust/wary. `!` counts double, `''` says nothing.
  A new answer needs a tag, or the test fails.
- `cards`: a title and a line for each of the 24 pairs of leanings.
- `cast`: where each character stands on the scales, and what they say to the player who is most like them. These lines are
  spoken, so run the game's `tools/voices.py` after changing one. Late Checkout's are only written for now.

An answer is judged against the others that were open at the time, so nobody is called kind for taking the only door. In a group,
differences between friends count for more.

The faces are in `public/cast/` (72 Hours and The Vesper: the `cu:` shot of each person from their own stage; The Cold Keeps: the
`_in` shots with the torch on), `public/refs/` (Canopy) and `public/img/staff/` (Late Checkout: stills from the film).
