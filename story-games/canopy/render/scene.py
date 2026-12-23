"""Build one Canopy set in Blender and render a camera from it.

  ~/.local/opt/blender-5.2.6-linux-x64/blender -b -P render/scene.py -- airstrip wide out.png [--size 1280x720] [--samples 64]

Each set is fixed geometry, so every shot of it agrees about where the plane, the hangar and the river are.
"""
import math
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kit  # noqa: E402

TREES = ['palm', 'palm', 'island_tree_01', 'island_tree_02', 'island_tree_03', 'jacaranda_tree', 'tree_small_02']
UNDER = ['shrub_01', 'shrub_02', 'shrub_03', 'shrub_04', 'pachira_aquatica_01', 'anthurium_botany_01', 'calathea_orbifolia_01', 'fern_02']


def airstrip():
    """Puerto Lume airstrip at dawn: red dirt, puddles, rusting hangar, the Gull, the Serpa on the right, jungle wall behind."""
    kit.world_hdri('kloofendal_misty_morning_puresky', strength=0.55, rotation=math.radians(200), tint=(1.0, 0.88, 0.75))
    kit.sun((11, 4), energy=9.0, color=(1.0, 0.68, 0.4), angle=2)
    kit.mist(size=(500, 500, 30), center=(0, 60, 14), density=0.0009, color=(1.0, 0.84, 0.68), anisotropy=0.75)

    dirt = kit.mat_texture('red_dirt', 'red_dirt_mud_01', scale=0.25, tint=(1.0, 0.72, 0.6), puddles=(0.5, (0.05, 0.035, 0.025)))
    kit.ground('runway', (250, 300), dirt, loc=(-100, 20, 0), cuts=60, bumps=0.15)
    grass = kit.mat_texture('bank', 'forest_ground_04', scale=0.3, tint=(0.75, 0.85, 0.55))
    kit.ground('bank', (14, 300), grass, loc=(28, 20, -0.15), cuts=20, bumps=0.3)
    river = kit.ground('serpa', (400, 400), kit.mat_water(color=(0.2, 0.12, 0.06)), loc=(230, 30, -0.6))
    river.name = 'serpa'

    # hangar: rusting corrugated iron, open mouth facing the runway
    iron = kit.mat_texture('iron', 'rusty_corrugated_iron', scale=0.5)
    hx, hy = -16, 26
    kit.box('hangar_back', (14, 0.2, 6), (hx, hy + 6, 3), iron)
    kit.box('hangar_left', (0.2, 12, 6), (hx - 7, hy, 3), iron)
    kit.box('hangar_right', (0.2, 12, 6), (hx + 7, hy, 3), iron)
    kit.box('hangar_front_l', (3.5, 0.2, 6), (hx - 5.25, hy - 6, 3), iron)
    kit.box('hangar_front_r', (3.5, 0.2, 6), (hx + 5.25, hy - 6, 3), iron)
    kit.box('hangar_lintel', (7, 0.2, 1.4), (hx, hy - 6, 5.3), iron)
    for side in (-1, 1):
        kit.box('roof', (7.6, 13, 0.08), (hx + side * 3.6, hy, 6.9), iron, rot=(0, side * -0.32, 0))
    kit.box('hangar_dark', (13.6, 11.6, 5.9), (hx, hy, 2.95), kit.mat_basic('shade', (0.02, 0.018, 0.015), rough=1))

    rng = random.Random(4)
    for i in range(7):
        kit.place(rng.choice(['Barrel_01', 'barrel_03']), (hx + 8 + rng.uniform(0, 3), hy - 4 + rng.uniform(-2, 3), 0), height=0.9, rng=rng)

    # windsock
    pole = kit.mat_basic('pole', (0.5, 0.5, 0.5), rough=0.4, metal=1)
    kit.cylinder('sock_pole', 0.05, 7, (6, 34, 3.5), pole)
    kit.cylinder('sock', 0.35, 2.2, (7.1, 34, 6.8), kit.mat_basic('sock', (0.9, 0.25, 0.02), rough=0.8), rot=(0, math.pi / 2 + 0.25, 0), r2=0.15)

    # the Gull, nose toward Itai (+X), door side toward camera
    kit.gull(loc=(0, 8, 0), rot_z=0.0)
    kit.cooler((2.4, 6.4, 0.35))
    kit.box('cart', (0.9, 0.6, 0.3), (2.4, 6.4, 0.18), kit.mat_basic('cart', (0.15, 0.2, 0.15), rough=0.6, metal=0.6))

    # town roofs across the bank
    tin = kit.mat_texture('tin', 'rusty_corrugated_iron', scale=0.6, tint=(0.9, 0.9, 0.95))
    wood = kit.mat_texture('wood', 'weathered_planks', scale=0.5)
    for i in range(9):
        x, y = 40 + i * 7 + rng.uniform(-2, 2), 52 + rng.uniform(-3, 6)
        kit.box('house', (4, 5, 2.2), (x, y, 1.6), wood)
        for side in (-1, 1):
            kit.box('house_roof', (2.6, 5.8, 0.06), (x + side * 1.15, y, 3.1), tin, rot=(0, side * -0.45, 0))
        for sx in (-1.7, 1.7):
            for sy in (-2.2, 2.2):
                kit.cylinder('stilt', 0.08, 1.2, (x + sx, y + sy, 0.1), wood)

    # jungle wall: canopy trees behind and left, understorey in front of them, nothing on the runway or the river
    # The strip runs along X toward the river, so the low sun from the left shines down it; jungle lines both sides.
    kit.scatter(TREES, (-220, 24, 40, 160), 900, height=(16, 38), seed=1)
    kit.scatter(TREES, (-220, 24, -120, -30), 300, height=(16, 38), seed=6)
    kit.scatter(UNDER, (-220, 24, 32, 70), 900, height=(1, 4), seed=2)
    kit.scatter(['grass_medium_02', 'fern_02'], (-60, 24, -30, 44), 260, height=(0.3, 0.8), seed=3,
                avoid=lambda x, y: -24 < x < 18 and -6 < y < 30)
    # far bank of the Serpa
    kit.scatter(TREES, (150, 260, -80, 200), 300, height=(18, 34), seed=5, z=-0.6)


SETS = {'airstrip': airstrip}

# cameras per set: (location, target, lens, focus point or None, f-stop)
SHOTS = {
    'airstrip': {
        'wide': ((-7, -7, 1.6), (4, 12, 3.5), '24mm', None, None),
        'door': ((0.2, 1.2, 1.5), (1.6, 7.6, 1.3), '35mm', (1.6, 7.0, 1.3), 4.0),
        'river': ((12, 14, 1.8), (70, 34, 1.5), '35mm', None, None),
    },
}


def main():
    argv = sys.argv[sys.argv.index('--') + 1:]
    set_name, shot, out = argv[0], argv[1], Path(argv[2]).resolve()
    size = argv[argv.index('--size') + 1] if '--size' in argv else '1280x720'
    samples = int(argv[argv.index('--samples') + 1]) if '--samples' in argv else 64
    kit.reset()
    SETS[set_name]()
    loc, target, lens, focus, fstop = SHOTS[set_name][shot]
    kit.camera(loc, target, lens, focus=focus, fstop=fstop)
    kit.painterly(int(argv[argv.index('--paint') + 1]) if '--paint' in argv else 4, exposure=0.4)
    w, h = map(int, size.split('x'))
    kit.render(out, w, h, samples)


if __name__ == "__main__":
    main()
