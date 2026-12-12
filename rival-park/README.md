# Rival Park

Eight one-against-everyone party games for the couch. One player holds a phone with a **private screen**
(the "Rival"); everyone else shares the big screen and works as a team. Up to 8 players, robots fill empty seats.

These are original games built around asymmetric "one screen vs the room" play. All art, sound, maps and
characters are made for this project.

| Game | The phone (Rival) | The big screen (team) |
| --- | --- | --- |
| **Dash Bandit** | The Bandit sees the whole hedge maze and where every Ranger is looking. Rangers run a little faster, so use DASH (4 s recharge) and corners to shake them. Survive the clock. | Rangers get a close split screen each, fog beyond their line of sight, a distance meter and the Bandit's fresh paw prints to follow. Dive to tackle. |
| **Phantom Manor** (phones only) | The Phantom is invisible to everyone else. Grab Seekers from the dark; dash (but shimmer). | Every Seeker plays on a phone. Hold LIGHT to burn the Phantom; batteries only refill from pickups. Your own phone buzzes harder the closer the Phantom is, and the TV pulses red rings around any Seeker it is near. Wake fainted friends with light. Last until dawn. |
| **Copycat Carnival** | The Copycat is one of twenty-odd identical masked dancers; only its phone shows which. Stand by a gem and hold STEAL; take 4 to win. Away from gems the button whistles and nearby dancers bolt. | Guards watch the crowd. An alarm rings when a gem vanishes: who was standing there? Press A to unmask a dancer. Three wrong guesses and the Copycat wins; the clock running out saves the gems. |
| **Maze Warden** | The Warden has no body. Its phone shows the whole maze, every Golem and key. Tap a gate to shut it for a few seconds (3 charges, slowly refilling). Pen Runners in with a Golem. | Runners see only by torchlight. Find Sun Keys and carry them home to the shrine; Golems are slow but relentless, and a catch costs a shared life. Hold A to heave a slammed gate open. |
| **Orchard Raid** | One phone runs **both** Keepers, one per thumb. The view zooms out as the Keepers split up. Three tags save the orchard. | Each Raider gets a close split-screen window on a big orchard, so Keepers appear suddenly. Stand on buttons to shake fruit loose. Fruit slows you down; drop it to escape. Hold the target between you to win. |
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
- Big screen shortcuts: `1` `2` `3` pick a game, `Enter` starts, `F` fullscreen, `Esc` twice quits a round.

The first phone to join is the Rival. Tap a phone player in the lobby to hand the role over; with "Pass the Rival
role each round" on, it moves to the next phone after every round. A team-mate's phone shows that player's own view,
so the games are playable on phones alone. With no phone at all, a robot plays the Rival.
Phantom Manor needs phones: keyboard and gamepad players sit that game out, and it will not start without a phone.
iPhones cannot vibrate from a web page (the game tries an unofficial Safari haptic-tap trick instead, untested), so there the Phantom warning is the red rings on the TV, a red pulse on the phone and a heartbeat sound.

## Sound

[Listen to the 78-second stereo tour](docs/sound-tour.mp3). It opens in the lobby, then visits Dash Bandit, Orchard Raid, Copycat Carnival, Maze Warden, Sand Secrets, Phantom Manor, Comet Crash and Titan Trouble. The game synthesizes the music and effects live with Web Audio. The MP3 is only a preview.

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

Up to 8 people can join (`MAX_PLAYERS` changes it). Every game scales its targets, lives and enemies for teams of up to 8; the maps are the same size as before. The split-screen games show up to eight windows on the TV. Sand Secrets can use two secret phones at once; the other games still have one.

## Robots

The lobby setting "Robots on the team" is Auto (fill the team up to three) or an exact number of robots to add, 0 to 7. The team never goes above eight or below one, and if no phone has joined a robot still plays the phone role.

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
