# Where the recordings come from

`real.py` reads them from `../72-hours/tools/audio/sources/` (not in git; `SOUND_SOURCES` points elsewhere). That folder's own
[`SOURCES.md`](../../72-hours/tools/audio/SOURCES.md) says how it is laid out. `P` and `DIRS` in `real.py` name every file used; besides those listed there it needs:

- the whole of `oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/` (Kenney, CC0)
- `oga/old-elevator-door/old_elevator_door.mp3` (opengameart.org/content/old-elevator-door, CC0)

The thunder and the van's engine are CC BY: keep `public/sound/credits.txt` and the link to it in the pause menu.
