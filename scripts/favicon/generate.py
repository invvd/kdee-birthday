"""
Genera el favicon con el logo del header ("Kdee." en King Kendrick):
  public/favicon.svg             navegadores modernos
  public/favicon.ico             16/32/48 px, navegadores antiguos
  public/apple-touch-icon.png    180 px, ícono al guardar en inicio en iPhone

El SVG lo hace este script; el ICO y el PNG salen del SVG con sharp
(scripts/favicon/raster.cjs, ver el comentario de ese archivo).

Las letras se convierten a trazos (paths), así el ícono no depende de la
fuente. King Kendrick no trae el punto: se dibuja como un círculo.

Uso (desde la raíz):  python scripts/favicon/generate.py
Requiere fonttools y la fuente en src/assets/fonts/king-kendrick/.
"""
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
FONT = ROOT / "src/assets/fonts/king-kendrick/King-Kendrick.woff"
OUT = ROOT / "public/favicon.svg"

TEXT = "Kdee"
SIZE = 64            # viewBox del ícono
PAD = 1.5            # margen interior (sin fondo, el logo usa casi todo el ancho)
FG = "#111111"       # ink: pestañas claras
FG_DARK = "#ffffff"  # blanco: pestañas oscuras (modo oscuro del sistema)
WEIGHT = 40          # engrosado del trazo (unidades de la fuente) para que se lea en 16px
DOT_R = 46           # radio del punto (unidades de la fuente)


def main():
    font = TTFont(FONT)
    cmap = font.getBestCmap()
    glyphs = font.getGlyphSet()
    hmtx = font["hmtx"]

    # Trazo de todas las letras en una sola línea (coordenadas de la fuente, y hacia arriba)
    svg_pen = SVGPathPen(glyphs)
    bounds = BoundsPen(glyphs)
    x = 0
    for ch in TEXT:
        name = cmap[ord(ch)]
        glyphs[name].draw(TransformPen(svg_pen, (1, 0, 0, 1, x, 0)))
        glyphs[name].draw(TransformPen(bounds, (1, 0, 0, 1, x, 0)))
        x += hmtx[name][0]

    xmin, ymin, xmax, ymax = bounds.bounds
    # Punto: a la derecha de la última letra, apoyado en la línea base
    dot_cx = xmax + DOT_R * 2.2
    dot_cy = DOT_R + 4
    xmax = dot_cx + DOT_R
    ymin = min(ymin, dot_cy - DOT_R)

    # Encajar en el cuadrado (contando el engrosado del trazo) y centrar
    w = xmax - xmin + WEIGHT
    h = ymax - ymin + WEIGHT
    scale = (SIZE - 2 * PAD) / max(w, h)
    tx = (SIZE - w * scale) / 2 - (xmin - WEIGHT / 2) * scale
    ty = (SIZE + h * scale) / 2 + (ymin - WEIGHT / 2) * scale  # y invertida

    transform = f"translate({tx:.2f} {ty:.2f}) scale({scale:.5f} {-scale:.5f})"
    # Sin fondo: el color del logo sigue el tema del sistema (claro → tinta, oscuro → blanco)
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}">
  <style>.logo{{fill:{FG};stroke:{FG}}}@media (prefers-color-scheme:dark){{.logo{{fill:{FG_DARK};stroke:{FG_DARK}}}}}</style>
  <g class="logo" transform="{transform}" stroke-width="{WEIGHT}" stroke-linejoin="round">
    <path d="{svg_pen.getCommands()}"/>
    <circle cx="{dot_cx:.1f}" cy="{dot_cy:.1f}" r="{DOT_R}" stroke="none"/>
  </g>
</svg>
"""
    OUT.write_text(svg, encoding="utf-8")
    print(f"{OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
