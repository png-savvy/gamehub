# Coming in late

Anybody can join a Bad Decisions story at any moment, up to twelve phones.

- The big screen keeps the way in up: the QR and the code in the corner on chapter titles and questions, and written out on the pause
  screen. During a scene, and for somebody who plays alone, the corner shows only while the mouse moves. Every phone shows the
  code too while there is nothing to do, to read out to a friend.
- Whoever comes in the middle sees "What you missed" on their phone, the last five things that happened, until the first vote they were
  part of. They can vote on an open question at once, and have as many overrides as everybody else.
- Anybody can pause, and go on again, from their phone (`lead/remote.js`); that is when the big screen shows the code largest.
- A test of quick hands that has already begun goes on without them. If somebody was playing alone, the big screen finishes it.
- Late Checkout can also open its room in the middle of the night: pause, "Let friends join".

`late.js` is the part all five share: how those things look. **Edit it here, then run `node story-games/profile/copy.js`.**
In the four games with an engine, `join()` marks who is late and `missed()` is what they are told; in Late Checkout it is
`public/party.js`. `node --test story-games/late/test.js` joins and leaves at random through whole stories.
