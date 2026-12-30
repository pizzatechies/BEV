"""Draws the logo: a bottle carried between two turning wheels, as on a filling line.

Usage: python studio/logo.py        (needs fonttools, brotli, skia-pathops and uharfbuzz)

Writes the SVG files in images/logo/ and prints the version used in the header of index.html, where
the wheels turn. studio/logo_png.js then makes the PNG files.
"""
import io
import os
from math import cos, hypot, pi, sin, tan

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from pathops import Path, PathOp, op

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "images", "logo")
JUNGLE, GOLDEN, WHITE = "#0b5d41", "#ffc526", "#ffffff"

TOP, HEIGHT = 0, 112            # the bottle, cap included
WIDTH, NECK, GAP = 42, 16, 4    # GAP is the clear space around the bottle
TEETH, MODULE, OFFSET = 10, 6.2, 26
TIP = TEETH * MODULE / 2 + 0.8 * MODULE
CENTRE = OFFSET + TIP           # x of the bottle's middle; the mark is 2 * CENTRE wide
AXLE = TOP + HEIGHT - TIP       # the wheels stand on the same line as the bottle


def arc(pen, cx, cy, r, a0, a1):
    n = max(1, int(abs(a1 - a0) / (pi / 8) + 0.999))
    s = (a1 - a0) / n
    k = 4 / 3 * tan(s / 4) * r
    for i in range(n):
        a, b = a0 + i * s, a0 + (i + 1) * s
        pen.curveTo((cx + r * cos(a) - k * sin(a), cy + r * sin(a) + k * cos(a)),
                    (cx + r * cos(b) + k * sin(b), cy + r * sin(b) - k * cos(b)),
                    (cx + r * cos(b), cy + r * sin(b)))


def wheel(cx, cy, phase):
    """A gear with a tooth pointing along `phase`, slightly rounded tips and an open centre."""
    m, r = MODULE, TEETH * MODULE / 2
    tip, root, step, soft = r + 0.8 * m, r - 0.95 * m, 2 * pi / TEETH, 0.13 * m
    half_tip, half_root, turn = 0.18 * step, 0.28 * step, soft / tip
    at = lambda R, t: (cx + R * cos(t), cy + R * sin(t))
    mix = lambda a, b, t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    shape = Path()
    pen = shape.getPen()
    for i in range(TEETH):
        t = phase + i * step
        a, b, c, d = at(root, t - half_root), at(tip, t - half_tip), at(tip, t + half_tip), at(root, t + half_root)
        f = soft / hypot(a[0] - b[0], a[1] - b[1])
        if i == 0:
            pen.moveTo(a)
        pen.lineTo(mix(a, b, 1 - f))
        pen.qCurveTo(b, at(tip, t - half_tip + turn))
        arc(pen, cx, cy, tip, t - half_tip + turn, t + half_tip - turn)
        pen.qCurveTo(c, mix(c, d, f))
        pen.lineTo(d)
        arc(pen, cx, cy, root, t + half_root, t + step - half_root)
    pen.closePath()
    hole = Path()
    pen = hole.getPen()
    pen.moveTo((cx + 0.42 * r, cy))
    arc(pen, cx, cy, 0.42 * r, 0, 2 * pi)
    pen.closePath()
    return op(shape, hole, PathOp.DIFFERENCE)


def bottle(cx, grow=0):
    """Body and crown cap, `grow` wider on every side."""
    g, a, b = grow, WIDTH / 2 + grow, NECK / 2 + grow
    base, lip, neck, shoulder = TOP + HEIGHT + g, TOP + 11 - g, TOP + HEIGHT * 0.24, TOP + HEIGHT * 0.47
    r = 7 + g
    k = r * 0.4477
    shape = Path()
    p = shape.getPen()
    p.moveTo((cx - b, lip)); p.lineTo((cx + b, lip)); p.lineTo((cx + b, neck))
    p.curveTo((cx + b, neck + 13), (cx + a, shoulder - 15), (cx + a, shoulder))
    p.lineTo((cx + a, base - r)); p.curveTo((cx + a, base - k), (cx + a - k, base), (cx + a - r, base))
    p.lineTo((cx - a + r, base)); p.curveTo((cx - a + k, base), (cx - a, base - k), (cx - a, base - r))
    p.lineTo((cx - a, shoulder)); p.curveTo((cx - a, shoulder - 15), (cx - b, neck + 13), (cx - b, neck))
    p.closePath()
    c, u, top, end = NECK / 2 + 2 + g, 2.6 + g / 2, TOP - g, TOP + 8.2 + g
    j = u * 0.4477
    p.moveTo((cx - c, end)); p.lineTo((cx - c, top + u)); p.curveTo((cx - c, top + j), (cx - c + j, top), (cx - c + u, top))
    p.lineTo((cx + c - u, top)); p.curveTo((cx + c - j, top), (cx + c, top + j), (cx + c, top + u))
    p.lineTo((cx + c, end)); p.closePath()
    return shape


def path(shape):
    pen = SVGPathPen(None, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    shape.draw(pen)
    return pen.getCommands()


class Type:
    """Sofia Sans Extra Condensed at one weight, as outlines."""

    def __init__(self, weight):
        font = TTFont(os.path.join(ROOT, "fonts", "sofia-sans-extra-condensed-latin-wght-normal.woff2"))
        font.flavor = None
        self.font = instantiateVariableFont(font, {"wght": weight})
        data = io.BytesIO()
        self.font.save(data)
        self.shaper = hb.Font(hb.Face(data.getvalue()))
        self.glyphs = self.font.getGlyphSet()
        self.em = self.font["head"].unitsPerEm
        self.caps = self.font["OS/2"].sCapHeight / self.em

    def margin(self, letter, size):
        """The blank space a letter carries on its left."""
        name = self.font.getBestCmap()[ord(letter)]
        return self.font["hmtx"][name][1] * size / self.em

    def line(self, text, x, baseline, size):
        """The outlined text and its right edge. `x` is where the ink starts, not the first letter's margin."""
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.shaper, buf, {"kern": True})
        s, pos, raw = size / self.em, 0, Path()
        for info, move in zip(buf.glyph_infos, buf.glyph_positions):
            name = self.font.getGlyphName(info.codepoint)
            self.glyphs[name].draw(TransformPen(raw.getPen(glyphSet=self.glyphs), (s, 0, 0, -s, (pos + move.x_offset) * s, 0)))
            pos += move.x_advance
        raw.simplify(fix_winding=True)
        left, right = raw.bounds[0], raw.bounds[2]
        out = Path()
        raw.draw(TransformPen(out.getPen(), (1, 0, 0, 1, x - left, baseline)))
        return out, x + right - left


def main():
    os.makedirs(OUT, exist_ok=True)
    clear = bottle(CENTRE, GAP)
    wheels = [op(wheel(CENTRE + side * OFFSET, AXLE, 0 if side > 0 else pi), clear, PathOp.DIFFERENCE) for side in (-1, 1)]
    glass, gears = path(bottle(CENTRE)), "".join(map(path, wheels))
    mark_w = 2 * CENTRE

    heavy = Type(800)
    # Two lines as tall as the bottle: capitals start level with the cap, the last line stands on its base.
    size = HEIGHT * 0.60
    x = mark_w + 16
    one, right1 = heavy.line("Beverages", x, TOP + size * heavy.caps + 0.4, size)
    two, right2 = heavy.line("Africa", x, TOP + HEIGHT, size)
    name, name_w = path(one) + path(two), max(right1, right2)
    # The full registered name, centred under the mark.
    full, full_right = heavy.line("Beverages Africa Limited", 0, HEIGHT + 50, 40)
    shift = full_right / 2 - CENTRE

    def svg(file, w, h, body, title="Beverages Africa Limited", pad=2):
        with open(os.path.join(OUT, file), "w") as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad} {TOP - pad} {w + 2 * pad:.2f} {h + 2 * pad:.2f}" '
                    f'role="img" aria-label="{title}">{body}</svg>\n')

    def mark(main_colour, accent):
        return f'<path fill="{accent}" d="{gears}"/><path fill="{main_colour}" d="{glass}"/>'

    for suffix, colour, accent in (("", JUNGLE, GOLDEN), ("-on-dark", WHITE, GOLDEN), ("-one-colour", JUNGLE, JUNGLE), ("-white", WHITE, WHITE)):
        drawing = mark(colour, accent)
        svg(f"mark{suffix}.svg", mark_w, HEIGHT, drawing)
        svg(f"logo{suffix}.svg", name_w, HEIGHT, f'{drawing}<path fill="{colour}" d="{name}"/>')
        svg(f"stacked{suffix}.svg", full_right, HEIGHT + 60, f'<g transform="translate({shift:.2f})">{drawing}</g><path fill="{colour}" d="{path(full)}"/>')
    side = 164
    svg("icon.svg", side, side, f'<rect width="{side}" height="{side}" rx="34" fill="{JUNGLE}"/><g transform="translate({side / 2 - CENTRE:.2f} {(side - HEIGHT) / 2:.2f})">{mark(WHITE, GOLDEN)}</g>', pad=0)

    # The header version: whole wheels behind a clear space, so they can turn, and live text in the site's own font.
    box = f"M-9-9H{mark_w + 9:.0f}V{HEIGHT + 9}H-9Z"
    words = "".join(f'<text x="{x - heavy.margin(word[0], size):.1f}" y="{y:.1f}" font-size="{size:.1f}">{word}</text>'
                    for word, y in (("Beverages", TOP + size * heavy.caps + 0.4), ("Africa", TOP + HEIGHT)))
    print(f'''Header of index.html:
<svg viewBox="0 0 {name_w:.0f} {HEIGHT}" aria-hidden="true">
  <clipPath id="around-bottle"><path clip-rule="evenodd" d="{box}{path(clear)}"/></clipPath>
  <g clip-path="url(#around-bottle)"><path class="wheel" d="{path(wheel(CENTRE - OFFSET, AXLE, pi))}"/><path class="wheel other" d="{path(wheel(CENTRE + OFFSET, AXLE, 0))}"/></g>
  <path class="glass" d="{glass}"/>
  {words}
</svg>''')
    print(f"mark {mark_w:.1f} x {HEIGHT}, logo {name_w:.1f} x {HEIGHT}, stacked {full_right:.1f}")


if __name__ == "__main__":
    main()
