# The heartbeat

In every Bad Decisions game the big screen plays a heartbeat while the players choose. It starts at a resting pace. With a time limit
it gets faster and louder as the time runs out; without one it climbs slowly and never gets as fast, because nobody should feel rushed.
The few seconds to override a vote start out frightened. It stops with the answer, and while the game is paused. Phones stay silent.

- `heart.js` is the whole of it, sound included. **Edit it here, then run `node story-games/profile/copy.js`.**
- Each game calls `start(left, limit)` when it asks and `stop()` when it has its answer: `beat()` in `public/sound.js`, or
  `pulse` in Late Checkout's `public/app.js`. It plays through the game's own volume and mute.
- Places with a heartbeat of their own leave it out while this one beats. There should never be two.
- `build.py` cuts the four beats out of the recording, a real heart: "Athletic bradycardia" by Athletearrhythmia, CC0,
  https://commons.wikimedia.org/wiki/File:Athletic_bradycardia_wav.wav, kept with the other recordings as
  `72-hours/tools/audio/sources/com/Athletic_bradycardia_wav.wav` (not in git).
- `node --test story-games/heart/test.js` checks the pace, and that it starts and stops.
