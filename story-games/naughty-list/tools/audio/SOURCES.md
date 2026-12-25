# Where the recordings come from

`build.py` looks in `tools/audio/sources/` (not in git) first, and then in 72 Hours' folder of the same kind
(`story-games/72-hours/tools/audio/SOURCES.md`; `SOUND_SOURCES` points elsewhere). The effect packs (`oga/`) and most
instruments are 72 Hours'. Only these are this game's own; credits owed are in `public/audio/credits.txt`.

- `com/…`: Wikimedia Commons, the file of the same name (`_` for spaces): `Telephone.ogg`, `Slow_starting_applause.ogg`,
  `Sleigh_bells.wav`, `Restaurant_ambience.ogg`, `Car_Horn.wav`, `211146_unfa_another-crowd.flac`, `Garden_at_Pioneer_Works.wav`,
  `American_police_siren_i.ogg`, `Helicopter_over_quiet_neighbourhood.ogg`, `LA2_kitchen_clock.ogg`, `Shopping_mall_less_crowded.ogg`,
  `360703_eguobyte_large-crowd-medium-distance-stereo.wav`, `WWS_SteamWhistle.ogg`, `Complete_train_ride_4_minutes.ogg`.
- `inst/{piano,glock,bells,chime,tubular}/…`: github.com/sgossner/VCSL and VSCO-2-CE, files of the same name (CC0).

`python3 tools/audio/build.py [score|places|voices]` renders one part at a time; without a word it renders everything.
