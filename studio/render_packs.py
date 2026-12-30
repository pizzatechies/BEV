"""Renders every pack as a cut-out, all with one camera so they stay to scale.
Usage: LABELS=labels python studio/render_packs.py <output folder> [name ...] [--draft]"""
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import packs as P

DRINKS = list(P.LIQUID)
JOBS = {"can-empty": (P.can, None), "pet-empty": (P.pet, None), "carton-empty": (P.carton, None), "pouch-empty": (P.pouch, None)}
JOBS |= {f"glass-{d}-empty": (P.GLASS[d], None) for d in ("sparkling", "juice", "wine", "spirits")}
for d in DRINKS:
    JOBS |= {f"can-{d}": (P.can, d), f"glass-{d}": (P.GLASS[d], d), f"pet-{d}": (P.pet, d), f"carton-{d}": (P.carton, d), f"pouch-{d}": (P.pouch, d)}

# The site only ever shows these empty: the pack rarely fits the drink.
for name in ("carton-sparkling", "pouch-sparkling", "carton-beer", "pouch-beer", "carton-spirits"):
    del JOBS[name]

args = [a for a in sys.argv[1:] if not a.startswith("--")]
draft = "--draft" in sys.argv
out, names = args[0], args[1:] or list(JOBS)
os.makedirs(out, exist_ok=True)

for name in names:
    build, drink = JOBS[name]
    path = os.path.join(out, name + ".png")
    if os.path.exists(path) and not draft:
        continue
    start = time.time()
    # The frame is 140 mm wide and 320 mm tall, at 3 pixels to the millimetre.
    P.reset(280 if draft else 420, 640 if draft else 960, 40 if draft else 96, transparent=True)
    P.world("forest", 0.55, turn=2.1)
    P.group(build(drink) if build is not P.can else build(drink, wet=bool(drink)), turn=0.42 if build is P.carton else 0)
    P.softbox((-3.2, -2.6, 3.4), (0, 0, 1.2), (1.3, 4.2), 210)
    P.softbox((3.4, -0.8, 2.2), (0, 0, 1.2), (0.7, 4.2), 170, (1, 0.8, 0.48))
    P.softbox((0.4, 3.2, 3.2), (0, 0, 1.4), (3.4, 2.6), 150, (1, 0.93, 0.76))
    if drink and name.split("-")[0] in ("glass", "pet"):
        fill = {"sparkling": 186, "beer": 186, "wine": 226, "spirits": 168}.get(drink, 122) if name.startswith("glass") else 186
        P.back_card(110, 6, fill - 4)
    cam = P.camera((0, -24, 2.4), (0, 0, 1.52), 268)
    cam.data.sensor_fit, cam.data.sensor_height = "VERTICAL", 36
    P.render(path)
    print(f"{name}: {time.time() - start:.0f}s", flush=True)
