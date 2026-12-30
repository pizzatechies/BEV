"""Renders the site's photographs and the filling line loop.
Usage: LABELS=labels python studio/render_scenes.py <output folder> <scene> [--draft]
Scenes: hero, formats, material, suppliers, trial, green, lids, line (24 frames, one second)"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import packs as P
from packs import bpy, bmesh, Vector

GREEN_WALL = (0.004, 0.06, 0.035)


def copy(root, location, turn=0.0):
    new = bpy.data.objects.new("copy", None)
    bpy.context.collection.objects.link(new)
    for ob in root.children:
        twin = ob.copy()  # shares the mesh, so hundreds cost little memory
        bpy.context.collection.objects.link(twin)
        twin.parent = new
    new.location, new.rotation_euler.z = location, turn
    return new


def box(size, location, mat, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector(a * b for a, b in zip(v.co, size))
    ob = P.finish("box", bm, mat)
    ob.location = location
    if bevel:
        m = ob.modifiers.new("bevel", "BEVEL")
        m.width, m.segments = bevel, 3
    return ob


def sweep(color, y=6.0):
    """A studio floor that curves up into the wall."""
    pts = [(-9, 0), (y - 3, 0)] + [(y - 3 + 3 * math.sin(a), 3 - 3 * math.cos(a)) for a in (i * math.pi / 32 for i in range(1, 17))] + [(y, 14)]
    bm = bmesh.new()
    rows = [[bm.verts.new((x, py, pz)) for x in (-16, 16)] for py, pz in pts]
    for a, b in zip(rows, rows[1:]):
        bm.faces.new((a[0], a[1], b[1], b[0])).smooth = True
    return P.finish("sweep", bm, P.principled("sweep", color, Roughness=0.6))


def leaf_material(color, seed):
    mat = P.principled(f"leaf{seed}", color, Roughness=0.36, Subsurface_Weight=0.15, Coat_Weight=0.25)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = next(n for n in nodes if n.type == "BSDF_PRINCIPLED")
    out = next(n for n in nodes if n.type == "OUTPUT_MATERIAL")
    glow, mix = nodes.new("ShaderNodeBsdfTranslucent"), nodes.new("ShaderNodeMixShader")
    glow.inputs["Color"].default_value = (color[0] * 3 + 0.05, min(color[1] * 2.4, 1), color[2] * 0.7, 1)
    mix.inputs[0].default_value = 0.38
    wave, bump, coords = nodes.new("ShaderNodeTexWave"), nodes.new("ShaderNodeBump"), nodes.new("ShaderNodeTexCoord")
    wave.inputs["Scale"].default_value, wave.inputs["Distortion"].default_value = 9, 0.6
    bump.inputs["Strength"].default_value, bump.inputs["Distance"].default_value = 0.35, 0.02
    links.new(coords.outputs["UV"], wave.inputs["Vector"])
    links.new(wave.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], shader.inputs["Normal"])
    links.new(shader.outputs[0], mix.inputs[1])
    links.new(glow.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], out.inputs["Surface"])
    return mat


def blade(bm, base, along, side, length, width, droop, rng):
    """One leaf blade: folded along its midrib and bending down towards the tip."""
    up = along.cross(side).normalized()
    layer = bm.loops.layers.uv.verify()
    n, rows = 14, []
    for j in range(n + 1):
        t = j / n
        c = base + along * (length * t) - Vector((0, 0, 1)) * (droop * length * t * t)
        w = width * math.sin(math.pi * min(1, t * 0.93 + 0.07)) ** 0.75
        rows.append([bm.verts.new(c + side * (w * s) + up * (abs(s) * w * 0.28 + 0.03 * width * math.sin(9 * t + s))) for s in (-1, -0.5, 0, 0.5, 1)])
    for j in range(n):
        for i in range(4):
            f = bm.faces.new((rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]))
            f.smooth = True
            for loop, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                loop[layer].uv = (abs(a - 2) * 0.35 + b / n * 1.5, b / n)


def plant(kind, location, aim, length, mat, rng):
    along = Vector(aim).normalized()
    side = along.cross(Vector((0.15, -1, 0.35))).normalized()
    bm, base = bmesh.new(), Vector(location)
    if kind == "broad":
        blade(bm, base, along, side, length, length * 0.24, rng.uniform(0.1, 0.3), rng)
    else:
        pairs = 24
        for i in range(2, pairs):
            t = i / pairs
            c = base + along * (length * t) - Vector((0, 0, 1)) * (0.28 * length * t * t)
            size = length * 0.42 * math.sin(math.pi * (0.15 + 0.8 * t)) + 0.05 * length
            for s in (-1, 1):
                d = (side * s + along * 0.75 + Vector((0, 0, rng.uniform(-0.12, 0.12)))).normalized()
                blade(bm, c, d, along.cross(d).normalized().cross(d), size, size * 0.055, rng.uniform(0.15, 0.4), rng)
    return P.finish("plant", bm, mat)


# ---------------------------------------------------------------- scenes
def hero(draft):
    """Leaves framing an open middle, where the headline and packs go."""
    P.reset(*((960, 540) if draft else (1600, 900)), 32 if draft else 40)
    P.world("forest", 0.16, turn=2.6)
    rng = random.Random(11)
    greens = [leaf_material(c, i) for i, c in enumerate(((0.012, 0.13, 0.045), (0.02, 0.2, 0.05), (0.006, 0.075, 0.035), (0.05, 0.24, 0.03)))]
    box((30, 0.1, 18), (0, 13, 4), P.principled("dark", (0.002, 0.04, 0.024), Roughness=1))
    spots = []
    for i in range(70):  # far layer, soft
        x = rng.uniform(-9, 9)
        spots.append(("palm", (x, rng.uniform(5, 11), rng.uniform(-3, 7)), rng.uniform(3, 5.5)))
    for i in range(16):  # near layer, at the edges only
        s = -1 if i % 2 else 1
        spots.append(("palm", (s * rng.uniform(4.9, 6.6), rng.uniform(0, 4), rng.uniform(-2.4, 5.4)), rng.uniform(2.2, 3.6)))
    # A dozen different fronds, half reaching each way, copied into place.
    grown = {s: [plant("palm", (0, 0, 0), (-s * rng.uniform(0.2, 1), rng.uniform(-0.5, 0.1), rng.uniform(-0.15, 0.95)), 1, greens[i % 4], rng) for i in range(6)] for s in (-1, 1)}
    for _, at, length in spots:
        frond = rng.choice(grown[1 if at[0] > 0 else -1]).copy()
        bpy.context.collection.objects.link(frond)
        frond.location, frond.scale, frond.rotation_euler.z = at, (length,) * 3, rng.uniform(-0.35, 0.35)
    for fronds in grown.values():
        for frond in fronds:
            frond.location.z = -40
    P.softbox((7, 1, 9), (-1, 6, 1), (4, 4), 2600, (1, 0.74, 0.3))
    P.softbox((-8, -2, 6), (0, 5, 1), (5, 5), 700, (0.75, 1, 0.85))
    P.softbox((3, 12, 7), (0, 5, 1), (5, 3), 1500, (1, 0.8, 0.4))
    P.camera((0, -11, 1.6), (0, 0, 1.6), 38, fstop=0.09, focus=(0, 1.2, 1.6))


def formats(draft):
    P.reset(*((480, 360) if draft else (1000, 750)), 32 if draft else 56)
    P.world("forest", 0.5, turn=2.1)
    sweep((0.96, 0.56, 0.015))
    P.group(P.wine("wine"), (-0.35, 0.75, 0))
    P.group(P.carton("dairy"), (0.62, 0.5, 0), 0.45)
    P.group(P.pet("juice"), (-1.2, 0.3, 0))
    P.group(P.can("sparkling"), (-0.55, -0.55, 0), 0.1)
    P.group(P.longneck("beer"), (1.5, 0.15, 0), -0.1)
    P.group(P.pouch("coffee"), (0.6, -0.65, 0), -0.12)
    for x, w in ((-0.35, 80), (-1.2, 70), (1.5, 66)):
        card = P.back_card(w, 5, 175, strength=1.4)
        card.location = (x, 0.35 if x > 1 else 0.2, 0)
    P.softbox((-4, -4, 5), (0, 0, 1), (2.5, 3), 400)
    P.softbox((4, -1, 4), (0, 0, 1), (1.2, 3.5), 210, (1, 0.9, 0.7))
    P.camera((0.1, -9.6, 2.5), (0.12, 0, 1.22), 78, fstop=1.2, focus=(0, -0.4, 1))


def material(draft):
    """Bare aluminium cans, stacked, before any print."""
    P.reset(*((480, 360) if draft else (1000, 750)), 32 if draft else 56)
    P.world("studio", 0.55, turn=0.6)
    sweep(GREEN_WALL)
    first = P.group(P.can(None, wet=False), (0, 0, 0))
    rng = random.Random(2)
    for row, z in ((4, 0), (3, 1.15), (2, 2.3)):
        for i in range(row):
            for y in (0, 0.72):
                at = ((i - (row - 1) / 2) * 0.72 + (0.36 if y else 0), y, z)
                if at != (0, 0, 0):
                    copy(first, at, rng.uniform(0, 6))
    first.location = (-1.75, -1.1, 0)
    P.group(P.can("juice", wet=False), (1.72, -0.95, 0), 0.15)
    P.softbox((-4, -3, 4), (0, 0, 1.3), (1.4, 4), 420)
    P.softbox((4, -1.5, 4), (0, 0, 1.3), (1.2, 4), 520, (1, 0.7, 0.24))
    P.softbox((0, 4, 5), (0, 0, 1.5), (5, 1.5), 260, (1, 0.8, 0.45))
    P.camera((0.5, -10.4, 2.4), (0.05, 0, 1.62), 66, fstop=0.6, focus=(0.2, -0.5, 1))


def suppliers(draft):
    """A pallet of filled cans in trays."""
    P.reset(*((480, 360) if draft else (1000, 750)), 32 if draft else 56)
    P.world("forest", 0.5, turn=1.2)
    sweep((0.006, 0.09, 0.05), y=11)
    kinds = [P.group(P.can(d, wet=False), (0, 0, -20)) for d in ("juice", "sparkling", "beer")]
    board = P.principled("board", (0.42, 0.25, 0.12), Roughness=0.75)
    wood = P.principled("wood", (0.5, 0.31, 0.15), Roughness=0.7, bump=(9, 0.4))
    for i in range(7):
        box((0.55, 5.6, 0.12), (-2.45 + i * 0.82, 1.9, 0.42), wood, 0.01)
    for x in (-2.4, 0, 2.4):
        box((0.6, 5.6, 0.36), (x, 1.9, 0.18), wood, 0.01)
    for layer in range(3):
        z = 0.5 + layer * 1.2
        box((5.6, 5.6, 0.03), (0, 1.9, z), board)
        for i in range(8):
            for j in range(8):
                if layer < 2 or (j > 1 and i < 6):
                    copy(kinds[layer], ((i - 3.5) * 0.685, -0.5 + j * 0.685, z + 0.02))
    P.softbox((-5, -5, 6), (0, 0, 1.6), (3, 3), 1100)
    P.softbox((6, -2, 5), (0, 0, 1.6), (2, 4), 800, (1, 0.72, 0.3))
    P.camera((-4.7, -9.4, 4.2), (0.05, 0.6, 2.05), 58, fstop=0.5, focus=(-0.9, -0.6, 2))


def conveyor(y, steel, belt, offset=0.0, pitch=0.4):
    """A slatted belt between steel rails. Moving it by one pitch looks like no move at all."""
    slats = []
    for i in range(-34, 35):
        s = box((pitch - 0.03, 0.92, 0.05), (i * pitch, y, -0.03), belt, 0.012)
        slats.append(s)
    for s in (-1, 1):
        box((32, 0.08, 0.32), (0, y + s * 0.56, -0.12), steel, 0.015)
        rail = P.lathe("rail", [(2.2, -1500), (2.2, 1500)], steel, 24)
        rail.rotation_euler.y = math.pi / 2
        rail.location = (0, y + s * 0.44, 0.62)
        for i in range(-5, 6):
            box((0.05, 0.14, 0.75), (i * 2.4 + 0.9, y + s * 0.53, 0.28), steel, 0.01)
    return slats


def factory(draft, size, samples):
    P.reset(*size, samples)
    P.world("interior", 0.28, turn=0.4)
    steel = P.principled("steel", (0.62, 0.64, 0.64), Metallic=1.0, Roughness=0.24)
    belt = P.principled("belt", (0.012, 0.07, 0.045), Roughness=0.42)
    box((44, 0.2, 22), (0, 15, 3), P.principled("hall", (0.004, 0.045, 0.028), Roughness=0.9))
    box((44, 34, 0.1), (0, 4, -3.2), P.principled("floor", (0.02, 0.09, 0.06), Roughness=0.25))
    rng = random.Random(5)
    for i in range(34):  # lamps far behind, which blur into discs of light
        lamp = bpy.data.materials.new("lamp")
        lamp.use_nodes = True
        glow = lamp.node_tree.nodes.new("ShaderNodeEmission")
        warm = rng.random() < 0.72
        glow.inputs["Color"].default_value = (1, 0.62, 0.12, 1) if warm else (0.35, 1, 0.6, 1)
        glow.inputs["Strength"].default_value = rng.uniform(5, 14)
        lamp.node_tree.links.new(glow.outputs[0], next(n for n in lamp.node_tree.nodes if n.type == "OUTPUT_MATERIAL").inputs["Surface"])
        r = rng.uniform(5, 11)
        P.lathe("lamp", [(0, -r), (r * 0.7, -r * 0.7), (r, 0), (r * 0.7, r * 0.7), (0, r)], lamp, 16).location = (rng.uniform(-9, 9), rng.uniform(9, 14), rng.uniform(0.6, 6))
    for x, y, z in ((-1.5, 8, 1), (3.4, 9.5, 1.6)):  # machinery, out of focus
        box((2.2, 1.6, 5), (x, y, z), steel, 0.05)
    return steel, belt


def line(draft):
    """Cans crossing the frame. After 24 frames each can stands where the next one began, so the video loops."""
    steel, belt = factory(draft, (640, 360) if draft else (960, 540), 16 if draft else 20)
    slats = conveyor(0, steel, belt) + conveyor(3.4, steel, belt)
    movers = [(s, 1) for s in slats[:69]] + [(s, -1) for s in slats[69:]]
    pitch = 0.8
    first = P.group(P.can("juice"), (0, 0, 0))
    for i in range(-9, 10):
        movers.append((first if i == 0 else copy(first, (i * pitch, 0, 0)), 1))
        first.location.x = 0
    back = P.group(P.longneck("beer"), (0, 3.4, 0))
    for i in range(-9, 12):
        movers.append((back if i == 0 else copy(back, (i * pitch, 3.4, 0)), -1))
    P.softbox((-3, -5, 5), (0, 0, 0.6), (3, 2.4), 420)
    P.softbox((5, 1.5, 3.4), (0, 0, 0.6), (1.4, 3), 520, (1, 0.7, 0.25))
    P.softbox((-6, 3, 4), (0, 2, 0.6), (2, 3), 420, (1, 0.82, 0.5))
    P.camera((-2.5, -5.4, 1.75), (0.15, 0.2, 0.52), 50, fstop=0.28, focus=(-0.2, -0.25, 0.6))
    return [(ob, ob.location.x, way * pitch) for ob, way in movers]


def trial(draft):
    """Open bottles under the filling heads, before they are capped and labelled."""
    steel, belt = factory(draft, (480, 360) if draft else (1000, 750), 32 if draft else 56)
    conveyor(0, steel, belt)
    first = P.group(P.longneck("beer", finished=False), (0, 0, 0))
    for i in range(-5, 9):
        if i:
            copy(first, (i * 0.74, 0, 0))
    for i in range(-5, 9):
        x = i * 0.74
        P.lathe("nozzle", P.outline("M3 0 L5 4 L5 30 L9 34 L9 90 L14 94 L14 200"), steel, 48).location = (x, 0, 2.5)
    box((14, 0.9, 0.7), (1, 0, 4.3), steel, 0.04)
    P.softbox((-4, -4, 5), (0, 0, 1.2), (2, 3), 620)
    P.softbox((5, 2, 4), (0, 0, 1.2), (1.6, 3.4), 760, (1, 0.7, 0.25))
    P.softbox((0, 5, 3), (0, 0, 1.4), (6, 2.4), 420, (1, 0.8, 0.42))
    P.camera((-3.6, -6.4, 2.1), (0.35, 0, 1.55), 60, fstop=0.35, focus=(-0.6, -0.2, 1.4))


def green(draft):
    """Empty packs among leaves, ready to go round again."""
    P.reset(*((480, 360) if draft else (1000, 750)), 32 if draft else 56)
    P.world("forest", 0.5, turn=2.6)
    sweep((0.01, 0.1, 0.05))
    rng = random.Random(8)
    greens = [leaf_material(c, i) for i, c in enumerate(((0.02, 0.2, 0.05), (0.04, 0.28, 0.06), (0.008, 0.11, 0.045)))]
    P.group(P.can(None), (-0.95, -0.35, 0), 0.4)
    P.group(P.longneck(None), (0.02, 0.1, 0))
    P.group(P.carton(None), (1.05, 0.2, 0), 0.42)
    for i in range(20):
        s = -1 if i % 2 else 1
        far = i < 12
        at = (s * rng.uniform(1.2, 3.6), rng.uniform(1.5, 3.2) if far else rng.uniform(-2.4, -1), rng.uniform(-0.1, 1.6) if far else -0.15)
        plant(rng.choice(("broad", "palm")), at, (-s * rng.uniform(0.1, 0.7), rng.uniform(-0.3, 0.2), rng.uniform(0.4, 1.0) if far else rng.uniform(0.05, 0.3)), rng.uniform(1.6, 2.8) if far else rng.uniform(1, 1.5), rng.choice(greens), rng)
    P.softbox((3.6, -2.4, 6), (0, 0, 0.8), (1, 1), 900, (1, 0.78, 0.4))
    P.softbox((-4, -4, 4), (0, 0, 1), (3, 3), 380)
    P.camera((0, -8.4, 2.1), (0.05, 0, 1.12), 72, fstop=0.5, focus=(0, -0.2, 1))


def lids(draft):
    """Hundreds of can tops from above."""
    P.reset(*((800, 450) if draft else (1500, 920)), 24 if draft else 44)
    P.world("studio", 0.4, turn=1.0)
    first = P.group(P.can(None, wet=False), (0, 0, 0), 0.5)
    rng = random.Random(3)
    step = 0.672
    for j in range(-7, 9):
        for i in range(-10, 11):
            if i or j:
                copy(first, ((i + 0.5 * (j % 2)) * step, j * step * 0.866, 0), rng.choice((0.5, 0.5, 0.5, 2.6, 4.4)) + rng.uniform(-0.2, 0.2))
    box((20, 20, 0.1), (0, 0, -0.1), P.principled("floor", (0.002, 0.04, 0.025), Roughness=0.6))
    P.softbox((-6, 3, 3.6), (0, 0, 1.1), (3, 5), 900, (1, 0.68, 0.2))
    P.softbox((6, 1, 4), (0, 0, 1.1), (2, 6), 420, (0.45, 1, 0.75))
    P.softbox((0, 7, 5), (0, 0, 1.1), (8, 1.2), 500, (1, 0.86, 0.55))
    P.camera((0, -4.2, 8.6), (0, 0.15, 1.1), 50, fstop=0.4, focus=(0, -0.4, 1.1))


out, scene = sys.argv[1], sys.argv[2]
draft = "--draft" in sys.argv
os.makedirs(out, exist_ok=True)
movers = globals()[scene](draft)
if movers:
    frames = [1] if draft else range(1, 49, 2)
    for f in frames:
        path = os.path.join(out, f"line-{f:02}.png")
        if os.path.exists(path) and not draft:
            continue
        for ob, x, travel in movers:
            ob.location.x = x + travel * (f - 1) / 48
        P.render(path)
        print("frame", f, flush=True)
else:
    P.render(os.path.join(out, scene + ".png"))
