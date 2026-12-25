# The bar of an action moment

Fill the bar and you did it. It is drawn full exactly at the `need` that decides, so half a bar is never enough and a full one always is,
and the moment ends as soon as it is full. Above it: what to do (which key, or the phone) and the seconds left. Under it: what happens
when it is full and when it is not ("Full: He is out", "Not full: Teo gets bitten"). With friends the bar on the big screen is
everybody's average, which is what decides; a phone shows its own share, and a full one helps the others.

- `marks.js` draws it. **Edit it here, then run `node story-games/profile/copy.js`.** Late Checkout has no action moments and no copy.
- Every `action` in a story needs `stakes: [not full, full]` next to its `need`: a few words each, and true whatever state the story is
  in. Do not give away a surprise.
- An action has two outcomes. A third outcome needs its own scenes, voices and pictures first.
- `progress()` in each engine ends the moment when the average is enough. Canopy has no `progress`: alone it ends when the bar is full,
  with friends the bars and words are on the phones and everybody plays on. Keeping still fills its bar with the seconds you last.
- The hands on the profile page count a full bar as 100%.

`node --test story-games/marks/test.js` checks that every action has its words and that the bar is full where the outcome changes.
