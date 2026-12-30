"""Builds the drinks packs in Blender. Sizes are in millimetres; 100 mm is one Blender unit."""
import math
import os
import random
import re

import bpy  # first: it makes the other Blender modules importable
import bmesh
from mathutils import Vector

LABELS = os.environ.get("LABELS", "labels")
WORLD = os.path.join(bpy.utils.system_resource("DATAFILES"), "studiolights", "world")

LIQUID = {  # colour, how cloudy (0 clear, 1 opaque)
    "sparkling": ((1.0, 0.13, 0.22), 0.08), "juice": ((1.0, 0.27, 0.012), 0.8), "dairy": ((0.93, 0.8, 0.58), 1.0),
    "beer": ((1.0, 0.62, 0.12), 0.0), "wine": ((0.32, 0.004, 0.03), 0.3), "spirits": ((0.9, 0.33, 0.03), 0.0),
    "coffee": ((0.13, 0.042, 0.012), 0.9),
}
JUNGLE = (0.004, 0.105, 0.055)
GOLD = (1.0, 0.53, 0.018)


# ---------------------------------------------------------------- shapes
def outline(d, step=14):
    """Points along an SVG-style path of M, L, C and Q commands."""
    pts, cur = [], None
    for cmd, args in re.findall(r"([MLCQ])([^MLCQ]*)", d):
        n = [float(v) for v in re.findall(r"-?[\d.]+", args)]
        p = [(n[i], n[i + 1]) for i in range(0, len(n), 2)]
        if cmd in "ML":
            pts += p
        else:
            for i in range(1, step + 1):
                t, u = i / step, 1 - i / step
                if cmd == "Q":
                    a, b = p
                    pts.append(tuple(u * u * cur[k] + 2 * u * t * a[k] + t * t * b[k] for k in (0, 1)))
                else:
                    a, b, c = p
                    pts.append(tuple(u**3 * cur[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t**3 * c[k] for k in (0, 1)))
        cur = pts[-1]
    return pts


def radius_at(pts, z):
    best = 0
    for (r0, z0), (r1, z1) in zip(pts, pts[1:]):
        if min(z0, z1) <= z <= max(z0, z1):
            best = max(best, r0 if z0 == z1 else r0 + (r1 - r0) * (z - z0) / (z1 - z0))
    return best


def lathe(name, pts, mat, segments=128, warp=None, uv=None, arc=(0.0, 1.0)):
    """Spin (radius, height) points. u = 0.5 faces the camera, which looks along +Y."""
    bm = bmesh.new()
    closed = arc == (0.0, 1.0)
    cols = segments if closed else segments + 1
    rings = []
    for r, z in pts:
        ring = []
        for i in range(cols):
            u = arc[0] + (arc[1] - arc[0]) * i / segments
            a = 2 * math.pi * u + math.pi / 2
            rr, zz = warp(a, r, z) if warp else (r, z)
            ring.append(bm.verts.new((rr * math.cos(a) / 100, rr * math.sin(a) / 100, zz / 100)))
        rings.append(ring)
    layer = bm.loops.layers.uv.new()
    z0, z1 = uv or (min(p[1] for p in pts), max(p[1] for p in pts))
    for j in range(len(rings) - 1):
        for i in range(segments):
            k = (i + 1) % cols
            try:
                f = bm.faces.new((rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]))
            except ValueError:
                continue
            f.smooth = True
            for loop, (ii, jj) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                loop[layer].uv = (ii / segments, (pts[jj][1] - z0) / ((z1 - z0) or 1))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return finish(name, bm, mat)


def finish(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    if mat:
        me.materials.append(mat)
    return ob


# ---------------------------------------------------------------- materials
def principled(name, color=(1, 1, 1), image=None, bump=None, **settings):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    b = next(n for n in nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1)
    for key, value in settings.items():
        b.inputs[key.replace("_", " ")].default_value = value
    if image:
        tex = nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(os.path.join(LABELS, image + ".png"), check_existing=True)
        tex.extension = "EXTEND"
        links.new(tex.outputs["Color"], b.inputs["Base Color"])
    if bump:
        scale, strength = bump
        noise, node = nodes.new("ShaderNodeTexNoise"), nodes.new("ShaderNodeBump")
        coords = nodes.new("ShaderNodeTexCoord")
        noise.inputs["Scale"].default_value = scale
        node.inputs["Strength"].default_value = strength
        node.inputs["Distance"].default_value = 0.02
        links.new(coords.outputs["Object"], noise.inputs["Vector"])
        links.new(noise.outputs["Fac"], node.inputs["Height"])
        links.new(node.outputs["Normal"], b.inputs["Normal"])
    return mat


def let_light_through(mat, tint):
    """Glass that casts tinted light instead of a solid shadow, so what is inside stays lit."""
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = next(n for n in nodes if n.type == "BSDF_PRINCIPLED")
    out = next(n for n in nodes if n.type == "OUTPUT_MATERIAL")
    path, clear, mix = nodes.new("ShaderNodeLightPath"), nodes.new("ShaderNodeBsdfTransparent"), nodes.new("ShaderNodeMixShader")
    clear.inputs["Color"].default_value = (*tint, 1)
    links.new(path.outputs["Is Shadow Ray"], mix.inputs[0])
    links.new(shader.outputs[0], mix.inputs[1])
    links.new(clear.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], out.inputs["Surface"])
    return mat


def glass(name, color=(1, 1, 1), ior=1.5, rough=0.0):
    mat = principled(name, color, Transmission_Weight=1.0, IOR=ior, Roughness=rough)
    return let_light_through(mat, [c ** 0.5 for c in color])


def aluminium(rough=0.24):
    return principled("aluminium", (0.86, 0.87, 0.88), Metallic=1.0, Roughness=rough)


def liquid_material(drink):
    color, cloudy = LIQUID[drink]
    mat = principled("liquid-" + drink, color, Transmission_Weight=1.0 - cloudy, IOR=1.34, Roughness=0.03,
                     Subsurface_Weight=0.25 * cloudy)
    return let_light_through(mat, color) if cloudy < 0.5 else mat


def paper(image, rough=0.42, metallic=0.0, coat=0.25):
    return principled("print-" + image, image=image, Roughness=rough, Metallic=metallic, Coat_Weight=coat, Coat_Roughness=0.12)


# ---------------------------------------------------------------- shared parts
def droplets(profile, z0, z1, count, seed=1, size=(0.35, 1.5)):
    """Condensation: flattened beads sitting on the surface."""
    rng = random.Random(seed)
    seed_ball = bmesh.new()
    bmesh.ops.create_icosphere(seed_ball, subdivisions=2, radius=1)
    seed_ball.verts.ensure_lookup_table()
    ball = [v.co.copy() for v in seed_ball.verts]
    ball_faces = [[v.index for v in f.verts] for f in seed_ball.faces]
    seed_ball.free()
    verts, faces = [], []
    for _ in range(count):
        z, a = rng.uniform(z0, z1), rng.uniform(math.pi, 2 * math.pi)
        s = size[0] + (size[1] - size[0]) * rng.random() ** 4
        r = radius_at(profile, z)
        if not r:
            continue
        slope = (radius_at(profile, z + 1) or r) - r
        n = Vector((math.cos(a), math.sin(a), -slope)).normalized()
        m = n.to_track_quat("Z", "Y").to_matrix().to_4x4()
        m.translation = Vector((r * math.cos(a), r * math.sin(a), z)) / 100
        first = len(verts)
        verts += [m @ (Vector((p.x * s, p.y * s, p.z * s * 0.5)) / 100) for p in ball]
        faces += [[first + i for i in f] for f in ball_faces]
    me = bpy.data.meshes.new("droplets")
    me.from_pydata(verts, [], faces)
    me.shade_smooth()
    me.materials.append(glass("water", ior=1.33))
    ob = bpy.data.objects.new("droplets", me)
    bpy.context.collection.objects.link(ob)
    return ob


def screw_cap(r, z, h, mat):
    ridges = lambda a, rr, zz: (rr + (0.35 * math.cos(a * 60) if z + 1.5 < zz < z + h - 1.6 and rr > r - 0.5 else 0), zz)
    return lathe("cap", outline(f"M{r - 1} {z} L{r} {z} L{r} {z + 1} L{r} {z + 2} L{r} {z + h - 2.2} Q{r} {z + h} {r - 2} {z + h} L0 {z + h}"),
                 mat, 360, ridges)


def bottle(outer, wall, base, fill, glass_mat, drink, neck_top):
    """A hollow bottle with real wall thickness, and the liquid that fills it."""
    pts = outline(outer)
    side = [(max(r - wall, 1), z) for r, z in pts if z > base + 5 and r > 5]
    r_in = side[0][0]
    inner = [(0, base + 1)] + outline(f"M{r_in - 7} {base} Q{r_in - 1} {base} {r_in} {base + 5}") + side
    made = [lathe("glass", pts + list(reversed(inner)), glass_mat)]
    if drink:
        wet = [(r + 0.12 if r else 0, z) for r, z in inner if z <= fill]
        wet += [(radius_at(inner, fill) + 0.12, fill), (0, fill)]
        made.append(lathe("liquid", wet, liquid_material(drink)))
    return made, pts


def sleeve(name, area, drink, r, z0, z1, arc=(0.0, 1.0), rough=0.42):
    return lathe(name, [(r, z0), (r, z1)], paper(f"{area}-{drink}", rough), 128, arc=arc)


# ---------------------------------------------------------------- the packs
CAN = "M0 9 C12 9 20 6 23 1.2 Q24.5 -.2 26 1 C28 4 33 7 33 14 L33 60 L33 98 C33 105 27 107 26.2 110.5"


def can(drink=None, wet=True, tab_angle=0.0):
    body = outline(CAN)
    if drink:
        skin = principled("print-can-" + drink, image=f"can-{drink}", Metallic=0.72, Roughness=0.27, Coat_Weight=0.5, Coat_Roughness=0.08)
    else:
        skin = aluminium(0.27)
    metal = aluminium(0.2)
    printed = [p for p in body if p[1] >= 6 and p[0] > 25]
    under = [p for p in body if not (p[1] >= 6 and p[0] > 25)]
    made = [lathe("can", printed, skin, uv=(6, 106)), lathe("base", under + printed[:1], metal)]
    made.append(lathe("lid", outline(
        "M26.2 110.5 L26.2 111 Q28.2 111.2 28.2 113 Q28.2 115 26.9 115 Q25.7 115 25.5 113.5 "
        "L24.6 109.3 Q23.8 108.2 23 109.3 L22.4 111.3 L21.5 111.7 L0 111.7"), metal))
    made += can_top(metal, tab_angle)
    if wet:
        made.append(droplets(body, 12, 107, 900, seed=len(drink or "x")))
    return made


def can_top(metal, angle):
    def flat(name, loops, z, thick, bevel):
        cu = bpy.data.curves.new(name, "CURVE")
        cu.dimensions, cu.fill_mode = "2D", "BOTH"
        cu.extrude, cu.bevel_depth, cu.bevel_resolution = thick / 100, bevel / 100, 3
        for loop in loops:
            sp = cu.splines.new("POLY")
            sp.points.add(len(loop) - 1)
            for p, (x, y) in zip(sp.points, loop):
                p.co = (x / 100, y / 100, 0, 1)
            sp.use_cyclic_u = True
        ob = bpy.data.objects.new(name, cu)
        ob.location.z = z / 100
        ob.rotation_euler.z = angle
        bpy.context.collection.objects.link(ob)
        cu.materials.append(metal)
        return ob

    oval = lambda cx, cy, rx, ry, p=2.0, n=72: [
        (cx + rx * abs(math.cos(t)) ** (2 / p) * math.copysign(1, math.cos(t)), cy + ry * abs(math.sin(t)) ** (2 / p) * math.copysign(1, math.sin(t)))
        for t in (2 * math.pi * i / n for i in range(n))]
    tab = flat("tab", [oval(0, 5, 7.6, 12, 2.7), oval(0, 10.5, 4.7, 4.2, 2.5)], 112.9, 0.25, 0.45)
    ring = lambda name, cx, cy, rx, ry, p, t: flat(name, [oval(cx, cy, rx, ry, p), oval(cx, cy, rx - t, ry - t, p)], 111.75, 0.05, 0.12)
    rivet = lathe("rivet", outline("M2.6 111.7 L2.6 113.2 Q2.6 113.9 1.9 113.9 L0 113.9"), metal, 48)
    return [tab, rivet, ring("score", 0, -12, 10.5, 7.6, 2.3, 0.35), ring("panel", 0, 0, 20.2, 20.2, 2, 0.3)]


def longneck(drink=None, finished=True):
    amber = drink == "beer"
    outer = ("M0 7 C14 7 21 4 24.5 1 Q27 -.4 29 2 Q30.5 4 30.5 9 L30.5 60 L30.5 112 C30.5 138 17 148 15.2 170 "
             "C14 186 13.3 200 13.1 212 L14.6 213.5 L14.6 217 L13.1 218.5 L13.1 226.5 Q13 228.5 11 228.5")
    made, pts = bottle(outer, 2.6, 8, 186, glass("amber", (0.72, 0.36, 0.09)) if amber else glass("flint", (0.97, 1, 0.985)), drink, 226)
    flutes = lambda a, r, z: (r + (0.65 * math.cos(a * 21) * max(0, 1 - (z - 222) / 3.2) if z < 225.2 and r > 13 else 0), z)
    if drink and finished:
        made.append(lathe("crown", outline("M14.2 222 L15.6 222 L15.4 224 L14.8 225.5 Q14.3 229.3 11 229.5 L0 229.7"),
                          principled("crown", GOLD, Metallic=0.75, Roughness=0.28), 252, flutes))
        made.append(sleeve("label", "longneck", drink, 30.62, 26, 100))
    if drink in ("beer", "sparkling"):
        made.append(droplets(pts, 6, 205, 1000, seed=3))
    return made


def wide(drink=None):
    outer = ("M0 5 C14 5 22 3 25 1 Q28 -.3 30 2 Q31 4 31 8 L31 50 L31 92 C31 112 19 114 18.5 129 L18.5 133 L19.5 134 L19.5 136 L18 137 L18 148 Q18 149 16 149")
    made, _ = bottle(outer, 2.6, 7, 122, glass("flint", (0.97, 1, 0.985)), drink, 148)
    if drink:
        made.append(screw_cap(20.5, 135.5, 14.5, principled("cap", GOLD, Metallic=0.7, Roughness=0.3)))
        made.append(sleeve("label", "wide", drink, 31.1, 18, 84))
    return made


def wine(drink=None):
    outer = ("M0 22 C10 22 20 6 27 1.5 Q31 -.6 34.5 2 Q37 4 37 10 L37 90 L37 168 C37 196 14.8 196 14.5 218 L14 286 L15.3 287.5 L15.3 294 L14 295.5 L14 299 Q14 300 12 300")
    made, _ = bottle(outer, 3, 24, 226, glass("dark green", (0.035, 0.17, 0.05)) if drink else glass("flint", (0.97, 1, 0.985)), drink, 298)
    if drink:
        foil = principled("foil", GOLD, Metallic=0.95, Roughness=0.3, bump=(60, 0.08))
        made.append(lathe("capsule", outline("M14.7 236 L14.5 286 L15.8 287.5 L15.8 294 L14.6 296 L14.6 299 Q14.6 300.8 12.5 300.8 L0 300.8"), foil))
        made.append(sleeve("label", "wine", drink, 37.12, 44, 136, arc=(0.5 - 0.5 * 150 / 232.5, 0.5 + 0.5 * 150 / 232.5), rough=0.6))
    return made


def spirit(drink=None):
    outer = ("M0 8 C18 8 30 4 34 1 Q37 -.4 40 2 Q42 4 42 10 L42 80 L42 150 C42 172 15 164 15 182 L15 206 L18 207.5 L18 215 L16.5 216.5 L15 217 L13 217")
    made, _ = bottle(outer, 3.2, 14, 168, glass("flint", (0.98, 1, 0.99)), drink, 216)
    if drink:
        made.append(lathe("stopper", outline("M12 214 L12 217.3 L18.5 217.3 L18.5 219 L18.5 237 Q18.5 240 15.5 240 L0 240"),
                          principled("stopper", GOLD, Metallic=0.9, Roughness=0.26)))
        made.append(sleeve("label", "spirit", drink, 42.12, 28, 124, rough=0.55))
    return made


def pet(drink=None):
    outer = ("M0 9 C12 9 18 2 23 .5 Q27 0 29.5 8 Q32 16 32 26 L32 34 Q30.2 37.5 32 41 L32 47 L32 80 L32 112 L32 116 Q30.2 119.5 32 123 L32 131 Q30.2 134.5 32 138 "
             "L32 150 C32 180 11.5 184 11.2 200 L11.2 203 L16.5 203 L16.5 205 L11.2 205 L11.2 222 L9.5 222")
    pts = outline(outer)
    feet = lambda a, r, z: (r * (1 - 0.09 * max(0, 1 - z / 24) * (0.5 + 0.5 * math.cos(5 * a))), z + max(0, 1 - z / 24) * 5.5 * (0.5 + 0.5 * math.cos(5 * a)) * min(1, r / 14))
    shell = pts + [(max(r - 0.6, 0), z + (0.6 if z < 12 else 0)) for r, z in reversed(pts)]
    made = [lathe("pet", shell, glass("pet", (0.985, 1, 1), ior=1.45), 160, feet)]
    if drink:
        wet = [(max(r - 0.5, 0), z + (0.5 if z < 12 else 0)) for r, z in pts if z <= 186]
        made.append(lathe("liquid", wet + [(0, 186)], liquid_material(drink), 160, feet))
        made.append(lathe("collar", [(14, 206), (14.3, 206), (14.3, 209.5), (13, 209.5)], principled("cap", GOLD, Roughness=0.35)))
        made.append(screw_cap(14.2, 210.2, 14.6, principled("cap", GOLD, Roughness=0.35, Subsurface_Weight=0.1)))
        made.append(sleeve("label", "pet", drink, 32.15, 48, 110, rough=0.22))
    return made


def carton(drink=None):
    w, top, ridge, fin = 35, 165, 204, 226
    white = principled("board", (0.9, 0.9, 0.87), Roughness=0.5)
    front = paper(f"carton-{drink}", 0.36, coat=0.4) if drink else white
    side = paper(f"side-{drink}", 0.36, coat=0.4) if drink else white
    bm = bmesh.new()
    layer = bm.loops.layers.uv.new()

    def face(points, slot, uvs):
        f = bm.faces.new([bm.verts.new(Vector(p) / 100) for p in points])
        f.material_index = slot
        for loop, uv in zip(f.loops, uvs):
            loop[layer].uv = uv

    vz = lambda z: z / fin
    slope = top + math.hypot(w - 1, ridge - top)
    total = slope + (fin - ridge)
    for s in (-1, 1):
        x0, x1, y = (-w, w, -w) if s < 0 else (w, -w, w)
        face([(x0, y, 0), (x1, y, 0), (x1, y, top), (x0, y, top)], 0, [(0, 0), (1, 0), (1, top / total), (0, top / total)])
        face([(x0, y, top), (x1, y, top), (x1, s, ridge), (x0, s, ridge)], 0, [(0, top / total), (1, top / total), (1, slope / total), (0, slope / total)])
        face([(x0, s, ridge), (x1, s, ridge), (x1, s, fin), (x0, s, fin)], 0, [(0, slope / total), (1, slope / total), (1, 1), (0, 1)])
        x = s * w
        ya, yb = (w, -w) if s < 0 else (-w, w)
        face([(x, ya, 0), (x, yb, 0), (x, yb, top), (x, ya, top)], 1, [(0, 0), (1, 0), (1, top / total), (0, top / total)])
        apex = (s * 7, 0, ridge - 3)
        face([(x, ya, top), (x, yb, top), apex], 1, [(0, 0.8), (1, 0.8), (0.5, 0.97)])
        for q in (ya, yb):
            face([(x, q, top), (x, math.copysign(1, q), ridge), apex], 1, [(0, 0.8), (0.4, 0.97), (0.5, 0.97)])
        face([(x, -1, ridge), (x, 1, ridge), (x, 1, fin), (x, -1, fin)], 1, [(0.4, 0.9), (0.6, 0.9), (0.6, 0.99), (0.4, 0.99)])
    face([(-w, -1, fin), (w, -1, fin), (w, 1, fin), (-w, 1, fin)], 1, [(0, 0.99)] * 4)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    box = finish("carton", bm, front)
    box.data.materials.append(side)
    bevel = box.modifiers.new("bevel", "BEVEL")
    bevel.width, bevel.segments, bevel.limit_method = 0.012, 3, "ANGLE"
    made = [box]
    tilt = math.atan2(ridge - top, w - 1)
    for part in (screw_cap(14, 1.5, 12, principled("cap", GOLD, Roughness=0.35)),
                 lathe("collar", outline("M17 0 L17 1 Q17 1.8 16 1.8 L13 1.8"), white)):
        part.rotation_euler.x = math.pi / 2 - (math.pi / 2 - tilt)
        mid = 0.47
        part.location = Vector((0, -w + mid * (w - 1), top + mid * (ridge - top))) / 100
        made.append(part)
    return made


def pouch(drink=None):
    h, nx, nz = 141, 60, 90
    mat = (principled("foil print", image=f"pouch-{drink}", Metallic=0.35, Roughness=0.3, Coat_Weight=0.5, Coat_Roughness=0.1, bump=(5, 0.35)) if drink
           else principled("foil", (0.82, 0.83, 0.84), Metallic=0.95, Roughness=0.3, bump=(5, 0.4)))
    half = lambda t: 47.5 - 4.5 * math.sin(math.pi * min(1, t * 1.02)) ** 1.3
    bm = bmesh.new()
    layer = bm.loops.layers.uv.new()
    rng = random.Random(4)
    folds = [(rng.uniform(-1, 1), rng.uniform(-3, 3), rng.uniform(6, 13)) for _ in range(9)]
    for s in (-1, 1):
        grid = []
        for j in range(nz + 1):
            t = j / nz
            row = []
            for i in range(nx + 1):
                u = 2 * i / nx - 1
                edge = max(0, 1 - (abs(u) / 0.93) ** 2.4)
                belly = (1 - min(1, max(0, (t - 0.12) / 0.8)) ** 1.7) ** 1.15
                depth = (15 + 9 * math.sin(math.pi * min(1, t * 1.25)) ) * belly * edge ** 0.75
                crease = sum(0.5 * math.sin(k * u + ph + 5 * t) for ph, _, k in folds[:3]) * edge * (0.25 + t) * min(1, belly * 3)
                foot = 5 * (1 - edge) * max(0, 1 - t * 9)
                row.append(bm.verts.new((u * half(t) / 100, s * (max(depth + crease, 0) + 0.25) / 100, (t * h + foot * 0.4) / 100)))
            grid.append(row)
        for j in range(nz):
            for i in range(nx):
                q = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]]
                f = bm.faces.new(q)
                f.smooth = True
                for loop, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                    loop[layer].uv = (a / nx, b / nz)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    white = principled("spout", (0.9, 0.9, 0.88), Roughness=0.35)
    made = [finish("pouch", bm, mat),
            lathe("spout", outline("M9 139 L9 142 L7 142 L7 147 L10 147 L10 149 L7 149 L7 152"), white, 64),
            screw_cap(12, 149.5, 15.5, principled("cap", GOLD if drink else (0.9, 0.9, 0.88), Roughness=0.35))]
    return made


GLASS = {"sparkling": longneck, "beer": longneck, "juice": wide, "dairy": wide, "coffee": wide, "wine": wine, "spirits": spirit}


def group(objects, location=(0, 0, 0), turn=0.0):
    root = bpy.data.objects.new("pack", None)
    bpy.context.collection.objects.link(root)
    for ob in objects:
        ob.parent = root
    root.location, root.rotation_euler.z = location, turn
    return root


# ---------------------------------------------------------------- studio
def reset(width, height, samples, transparent=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device, c.samples, c.use_denoising, c.denoiser = "CPU", samples, True, "OPENIMAGEDENOISE"
    c.use_adaptive_sampling, c.adaptive_threshold = True, 0.03
    c.max_bounces, c.transmission_bounces, c.transparent_max_bounces = 16, 16, 16
    c.caustics_refractive = c.caustics_reflective = False
    c.sample_clamp_indirect = 6
    c.film_transparent_glass = True
    sc.render.film_transparent = transparent
    sc.render.resolution_x, sc.render.resolution_y = width, height
    sc.view_settings.view_transform = "Khronos PBR Neutral"  # keeps brand colours true
    sc.render.use_persistent_data = True
    return sc


def world(name="forest", strength=1.0, turn=0.0, visible=True):
    w = bpy.data.worlds.new("world")
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    env, mapping, coords = n.new("ShaderNodeTexEnvironment"), n.new("ShaderNodeMapping"), n.new("ShaderNodeTexCoord")
    env.image = bpy.data.images.load(os.path.join(WORLD, name + ".exr"))
    mapping.inputs["Rotation"].default_value[2] = turn
    l.new(coords.outputs["Generated"], mapping.inputs["Vector"])
    l.new(mapping.outputs["Vector"], env.inputs["Vector"])
    bg = next(x for x in n if x.type == "BACKGROUND")
    bg.inputs["Strength"].default_value = strength
    l.new(env.outputs["Color"], bg.inputs["Color"])


def softbox(location, target, size, power, color=(1, 1, 1)):
    light = bpy.data.lights.new("softbox", "AREA")
    light.shape, light.size, light.size_y, light.energy, light.color = "RECTANGLE", *size, power, color
    ob = bpy.data.objects.new("softbox", light)
    ob.location = location
    ob.rotation_euler = (Vector(target) - Vector(location)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(ob)
    return ob


def back_card(width, z0, z1, y=0.9, strength=1.7, color=(1, 0.95, 0.84)):
    """A lit card behind a bottle, seen only through the glass. It makes clear drinks glow."""
    bm = bmesh.new()
    x = width / 200
    bm.faces.new([bm.verts.new(v) for v in ((-x, y, z0 / 100), (x, y, z0 / 100), (x, y, z1 / 100), (-x, y, z1 / 100))])
    mat = bpy.data.materials.new("card")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    glow = nodes.new("ShaderNodeEmission")
    glow.inputs["Color"].default_value = (*color, 1)
    # Brightest in the middle, so the liquid darkens towards the edges of the bottle.
    coords, ramp = nodes.new("ShaderNodeTexCoord"), nodes.new("ShaderNodeMapRange")
    split = nodes.new("ShaderNodeSeparateXYZ")
    links.new(coords.outputs["Object"], split.inputs[0])
    absolute = nodes.new("ShaderNodeMath")
    absolute.operation = "ABSOLUTE"
    links.new(split.outputs["X"], absolute.inputs[0])
    links.new(absolute.outputs[0], ramp.inputs["Value"])
    ramp.interpolation_type = "SMOOTHSTEP"
    ramp.inputs["From Max"].default_value = x
    ramp.inputs["To Min"].default_value, ramp.inputs["To Max"].default_value = strength, strength * 0.12
    links.new(ramp.outputs[0], glow.inputs["Strength"])
    links.new(glow.outputs[0], next(n for n in nodes if n.type == "OUTPUT_MATERIAL").inputs["Surface"])
    card = finish("card", bm, mat)
    card.visible_camera = card.visible_diffuse = card.visible_shadow = False
    return card


def camera(location, target, lens, fstop=None, focus=None):
    cam = bpy.data.cameras.new("camera")
    cam.lens = lens
    ob = bpy.data.objects.new("camera", cam)
    ob.location = location
    ob.rotation_euler = (Vector(target) - Vector(location)).to_track_quat("-Z", "Y").to_euler()
    if fstop:
        cam.dof.use_dof, cam.dof.aperture_fstop = True, fstop
        cam.dof.focus_distance = (Vector(focus or target) - Vector(location)).length
    bpy.context.collection.objects.link(ob)
    bpy.context.scene.camera = ob
    return ob


def render(path):
    bpy.context.scene.render.filepath = os.path.abspath(path)
    bpy.context.scene.render.image_settings.file_format = "PNG"
    bpy.ops.render.render(write_still=True)
