# Zackbox Games

One shared screen and 3–12 phones. Run `npm ci` and `npm start`, then open http://localhost:4700 on the TV. Select **Host a party**. Players on the same network can scan the QR code or enter the five-character code at the displayed address.

Use **1–5** and **6–10** to browse the two shelves. Choose a game for three rounds, or play **Grand Tour** for all ten games in a shuffled order. Hosts can close submissions or voting early. Missing answers can cause a round to be skipped. Scores accumulate until the final standings. For nine or more players the host can switch between the reveal and **Scoreboard**.

Phones can join in the middle of a game, and start level with the lowest score. Anybody can pause while a clock is running; the paused TV shows the QR code to join.

| Game | Objective |
| --- | --- |
| Bad Briefs | Write a punchline and win 100 points per vote. |
| Doodle Derby | Sketch the challenge. Earn 100 points per vote. |
| Ghostwriter | Impersonate the featured player. A fake earns 100 per vote. Identifying the original earns 150 and gives its author 50. |
| Split Decision | Choose a side and guess the total number of A votes. Earn 200 for an exact guess or 70 for being off by one. |
| Odd Signal | Give a clue to a secret word. One player has a different word. Each correct vote earns 150. The outsider gets 80 for each misdirected group vote. |
| Sketch Relay | Draw a secret subject, then identify another artist’s sketch from six choices. Each successful pair earns 150 each. |
| Second Guess | Answer a trivia question, see the votes and make a final choice. Stay correct for 200 or switch to the right answer for 100. |
| Whose Lineup? | Write a true answer. Identify the author of another response for 150. |
| Punchline Swap | Pass your setup to another writer and finish someone else’s joke. Each writer earns 60 per outside vote. With only three entries you may vote for someone else’s ending to your setup, but only the other writer earns points. |
| Panic Auction | Bid ten coins across three lots. Matching bids cancel, then the highest remaining positive bid wins each lot. |

Sessions live in memory. Refresh in the same tab to reconnect. The host can remove absent players in the lobby. Empty rooms expire after 20 minutes and restarting the server clears all rooms. Use **End party** to close the room immediately.

Game Hub serves this game under `BASE_PATH=/zackbox-games`. Set `PUBLIC_URL` to the public origin if the generated QR code uses the wrong interface. The optional `CREATE_KEY` protects hosting. The default capacity is 24 rooms, configured with `MAX_ROOMS`. Use `TRUST_PROXY=1` only behind the hub or a trusted reverse proxy.

Run `npm test` for game rules and `node test/hub.js` from the repository root for routing and reconnection tests. Fredoka and Nunito Sans ship with their licenses in the public folder.
