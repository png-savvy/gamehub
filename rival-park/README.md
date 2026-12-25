# Rival Park

Eight one-against-everyone party games for the couch. One player holds a phone with a **private screen**
(the "Rival"); everyone else shares the big screen and works as a team. Up to 8 players, robots fill empty seats.

These are original games built around asymmetric "one screen vs the room" play. All art, sound, maps and
characters are made for this project.

| Game | The phone (Rival) | The big screen (team) |
| --- | --- | --- |
| **Dash Bandit** | The Bandit sees the whole hedge maze and where every Ranger is looking. Rangers run a little faster, so use DASH (4 s recharge in small games) and corners to shake them. Survive the clock. | Rangers get a close split screen each, fog beyond their line of sight, a distance meter and the Bandit's fresh paw prints to follow. Dive to tackle. |
| **Phantom Manor** (phones only) | Sneak up on Seekers in the dark. Dashing makes you shimmer. If there are two Phantoms, they share one energy bar. | Every Seeker plays on a phone. Hold LIGHT to drain energy, break a grab and slow the Phantom down (it keeps its own steering). It cannot grab for 2.5 seconds after the beam leaves it. Collect batteries to recharge. Your own phone buzzes harder the closer the Phantom is, and the TV pulses red rings around any Seeker it is near. Wake fainted friends with light. Last until dawn. |
| **Copycat Carnival** | The Copycat hides among 17 to 44 identical decoys, depending on the number of Guards. Only the Copycat’s phone shows which dancer they control. Stand by a gem and hold STEAL; take 4 to win. Away from gems the button whistles and nearby dancers bolt. | Guards watch the crowd. An alarm rings when a gem vanishes: who was standing there? Press A to unmask a dancer. The last guess gets a slow-motion replay. If the Guards pick a third innocent dancer, the spotlight reveals the real Copycat, who wins. The Guards win if time runs out. |
| **Maze Warden** | The Warden has no body. Its phone shows the whole maze, every Golem and key. Tap a gate to shut it for a few seconds (3 charges, slowly refilling). Pen Runners in with a Golem. | Runners see only by torchlight. Find Sun Keys and carry them home to the shrine; Golems are slow but relentless, and a catch costs a shared life. Hold A to heave a slammed gate open. |
| **Orchard Raid** | One phone runs two Keepers, one per thumb. A third Keeper is bot-controlled. The view zooms out as the Keepers split up. Three tags save the orchard. | Each Raider gets a close split-screen window on a big orchard, so Keepers appear suddenly. Stand on buttons to shake fruit loose. Fruit slows you down; drop it to escape. Hold the target between you to win. |
| **Comet Crash** | No body: tap anywhere on the map to call a comet down there. You see every target at once; charges refill, and the Big One charges by itself. | Grab star shards. A comet's shadow only shows just before it lands: get out from under it, or press A to dive (nothing can hit you mid-dive). Craters stay hot. Collect enough shards before time or lives run out. |
| **Sand Secrets** (the other way round) | The Lookout is on the team's side: only the phone shows what is buried (relics and curses). Shout directions; tap the map to drop a flare everyone can see. With "Two secret phones" on, one Lookout sees only relics and the other only curses. | Diggers see only sand: stand where the Lookout says and hold A to dig. One or two players are Mummies (picked each round, shown on the intro card): touch a Digger to cost the team a life, A to lunge. They can hear the shouting too. |
| **Titan Trouble** (phones together) | Every phone is one station in the same giant robot: the Pilot steers and stomps, the Shield points a shield, everyone else is a Gunner aiming one cannon. Only the phones show where the cannons point. | The Heroes are whoever plays at the big screen (keyboard or gamepad; if nobody does, one or two phones are picked, or robots). A throws a bolt that always flies at the Titan; bolts bounce off the shield. Scrap it before time runs out. |

![Dash Bandit](docs/chase-screen.png)
![Copycat Carnival](docs/parade-screen.png)
![Maze Warden](docs/maze-screen.png)

## Run

```bash
npm install
npm start
```

- Big screen (TV or laptop): `http://localhost:4600/screen`
- Phones: scan the QR code on the big screen (same Wi-Fi), or open the address it shows.
- `PORT=4700 npm start` picks another port. `MAX_PLAYERS=5` raises the player cap.

## Controls

- **Phone**: left thumb moves; right thumb is the action button (Dive / Light / Dash / Drop). In Orchard Raid the
  Rival's right thumb is a second stick. Landscape gives the biggest picture; portrait works too.
- **Keyboard at the big screen**: `W A S D` + `Space`, and arrow keys + `Enter`. Press a movement key in the lobby to join.
- **Gamepad at the big screen**: press A to join; stick + A. Gamepads rumble in Phantom Manor.
- Browse the TV carousel with the scroll wheel, the on-screen buttons, `Page Up` / `Page Down` or the gamepad bumpers. Press `1` through `8` to pick a game directly.
- Toggle **How to play** with `H` or gamepad Y. Scroll long instructions with the wheel, `[` / `]` or the D-pad. **Settings** holds the round options.
- **Join mid-round**: a new phone takes over a robot, or the character of somebody who left. If there is none, it watches until the next round.
- **Pause**: the button on any phone, or `P` or **Pause** on the TV. The paused TV shows the QR code to join.
- Press `Enter` or gamepad Start to begin, `F` for fullscreen and `Esc` twice to quit a round.

Playing against bots? Use **Play as** on the main screen to choose either side. Choosing a role in an empty TV lobby joins you with WASD. A solo gamepad player can press B to switch sides. Use both sticks or WASD and arrows for the Keepers. For map actions, click or aim with movement and press your action button.

In multiplayer the first phone to join is the Rival. Tap another phone player to hand over the role. **Pass Rival** starts off. Turn it on in the lobby to rotate the role after each round. The Rival’s private view stays on their phone. Phantom Manor requires phones in multiplayer.
iPhones cannot vibrate from a web page (the game tries an unofficial Safari haptic-tap trick instead, untested), so there the Phantom warning is the red rings on the TV, a red pulse on the phone and a heartbeat sound.

## Sound

[Listen to the 81-second stereo tour](docs/sound-tour.mp3). It opens with After Hours, the lobby’s 76 BPM electric piano groove, then visits Dash Bandit, Orchard Raid, Copycat Carnival, Maze Warden, Sand Secrets, Phantom Manor, Comet Crash and Titan Trouble. The game synthesizes the music and effects live with Web Audio. The MP3 is only a preview.

Click or press a key on the TV to enable audio. The lobby remembers the music setting on each device. Phones default to **Music auto**, so the TV carries the music when connected. In a phones-only session, the Rival phone takes over. Choose **Music on** to listen on a phone with headphones, or **Music off** to keep just the effects. Phantom Manor’s proximity heartbeat stays at full strength on the Seeker’s phone.

## Tests

```bash
npm test
```

`test/sim.js` checks the rules headless; `test/smoke.js` plays through real sockets (takes up to two minutes because
it waits for a full robot round). `node test/bal.js <chase|manor|orchard|parade|maze|comet|dig|titan> 30 [teamSize]` prints robot-vs-robot win rates.

For the optional audio test, install Playwright Core and Chromium or point `PLAYWRIGHT_CORE` and `CHROME` at existing installations. Run `node test/audio.mjs` to check the charts, render the mix, exercise every cue and stress-test simultaneous effects. To regenerate the preview, run

```bash
node test/audio.mjs /tmp/rival-park.raw
ffmpeg -f s16le -ar 44100 -ac 2 -i /tmp/rival-park.raw -b:a 224k docs/sound-tour.mp3
```

## Eight players

Up to eight people can join. The split-screen games show up to eight windows on the TV. Open **Settings** for the selected game to change its roles.

- **Dash Bandit** grows from 31 × 19 tiles at two players to 35 × 21 at four and 63 × 37 at eight. The map counts all Rangers, including bots, plus the Bandit. After four, each additional player adds a second of head start, shortens the Bandit’s dash recharge and increases missed-dive recovery. There are two charm drops in larger games.
- **Phantom Manor** automatically pairs two Phantoms at six active phones. Choose one or two manually to override Auto. If you select two with only one phone, a bot joins it. A pair takes longer to complete grabs. The game adjusts beam damage and revival time for the number on each side.
- **Orchard Raid** grows from 51 × 31 to 67 × 39 after four players. Auto adds a bot Keeper at six. Select two or three Keepers manually to override it. The fruit goal accounts for both Raiders and Keepers.
- **Comet Crash** keeps craters hot for 2.6 seconds against up to three Stargazers, 3.55 against four and 4.5 against five or more. Big comets last 40% longer.
- **Sand Secrets** assigns two Mummies when six players remain after selecting the Lookout or Lookouts. Shared lives depend on both Diggers and Mummies.
- **Titan Trouble** supports eight. In phone-only games, seven players split into five crew and two Heroes, and eight into six crew and two Heroes. Armour scales with the shield, number of Heroes and extra cannons.

## Phantom Manor's houses

Pick a house in **Settings** by its floor plan, or **Random** for a different one every round.

- **The Manor**: eight rooms along two long halls.
- **The Library**: rows of tall bookcases round a reading room. Many corners, short views.
- **The Crypt**: the Phantom slips through cracked walls, which nobody else can. A beam does not pass a crack, but it burns a Phantom standing in one.
- **The Conservatory**: glass walls stop feet and hands, but light shines straight through.

## Robots

The lobby setting "Robots on the team" is Auto (fill the team up to three) or an exact number of robots to add, 0 to 7. The team never goes above eight or below one, and a lone player can take the Rival role without a phone.

## Hosting (homelab, Docker, the internet)

`npm start` is the simple way to play at home: one party, everyone on your Wi-Fi.

To put it where other people can reach it, run the **gateway** (`npm run serve`, or the Docker files here). One address then
serves many separate parties:

- A visitor presses **This is the big screen** and gets a **5-letter party code** (also in the join link and QR code on
  the lobby). Anyone with the code joins that party; nobody else can see it, slow it down or crash it.
- Phones scan the QR code, or open the address and type the code.
- An empty party is stopped after 15 minutes (3 if nobody ever opened it). Nothing is saved.
- `/lobby` always shows the start / join page.

In this repository Rival Park is one game of GameHub: the `docker-compose.yml` one folder up runs it under
`/rival-park` behind the hub (see the README there). On its own: `docker build -t rival-park . && docker run -p 4600:4600
-e PUBLIC_URL=https://park.example.com -e TRUST_PROXY=1 rival-park`, with a tunnel or reverse proxy as the only way in.

Limits: 8 parties at once (`MAX_ROOMS`), 8 players each, 15 new parties per address per ten minutes, 30 wrong codes per
address per ten minutes. Set `CREATE_KEY` if only people with a password should be able to start parties.
Phones on mobile data add delay to every stick move; the games were tuned on a home network.
