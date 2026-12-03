"""
Genera las máscaras del papel rasgado entre el hero y #wishlist:
  public/textures/torn-edge.webp    borde del papel
  public/textures/torn-fibers.webp  franja de fibras (blanca) detrás del borde

Se usan en src/components/Wishlist.astro a 1440×70 px con repeat-x.

Cómo se construye (sin SVG ni filtros, para que no dependa del navegador):
- El borde es y(x) = suma de senos con un número ENTERO de ciclos en 1440px,
  con amplitud que baja con la frecuencia (ruido fractal). Al ser periódico por
  construcción, la repetición no tiene costura.
- Se renderiza a 3× (4320×210) con cobertura analítica y 4 muestras por píxel
  en horizontal: bordes suaves, sin escalera, nítidos en iPhone.
- Las fibras siguen el mismo borde, ~9px más arriba, con grosor variable, un
  deshilachado fino y un borde un poco difuso.

Uso (desde la raíz):
  pip install numpy pillow
  python scripts/torn-edge/generate.py

Ajustes rápidos: EDGE_* (forma del rasgado), FIBER_* (franja blanca).
"""
from pathlib import Path

import numpy as np
from PIL import Image

W, H = 1440, 70          # tamaño CSS de la máscara
SCALE = 3                # resolución de salida (iPhone = 3×)
SUB = 4                  # muestras por píxel en horizontal (antialiasing)
OUT = Path(__file__).resolve().parents[2] / "public" / "textures"

# Borde del papel
EDGE_BASE = 30.0         # altura media del borde (px desde arriba)
EDGE_LOW = 6.0           # amplitud de las ondas grandes (k = 2..12)
EDGE_MID = 3.2           # amplitud del rasgado medio (k = 12..160)
EDGE_FINE = 1.1          # amplitud de los dientes finos (k = 160..700)

# Franja de fibras
FIBER_OFFSET = 9.0       # cuánto asoma en promedio sobre el papel (px)
FIBER_VARY = 3.0         # variación del grosor
FIBER_FRAY = 1.4         # deshilachado fino del borde superior
FIBER_SOFT = 0.9         # ancho del borde difuso (px)
FIBER_MIN = 3.0          # grosor mínimo para que nunca desaparezca del todo


def periodic_noise(xs, k_lo, k_hi, amp, beta, seed):
    """Ruido 1D periódico en W: suma de senos con k ciclos enteros y fase aleatoria."""
    rng = np.random.default_rng(seed)
    ks = np.arange(k_lo, k_hi)
    a = ks.astype(float) ** -beta
    phases = rng.uniform(0, 2 * np.pi, ks.size)
    y = np.zeros_like(xs)
    for k, ak, ph in zip(ks, a, phases):
        y += ak * np.sin(2 * np.pi * k * xs / W + ph)
    return y / np.abs(y).max() * amp


def coverage(edge_y, soft=0.0):
    """
    Alfa (H*SCALE × W*SCALE): 1 debajo del borde, 0 arriba, con antialiasing.
    edge_y está en px CSS, muestreado en W*SCALE*SUB posiciones.
    """
    rows = (np.arange(H * SCALE) + 0.5)[:, None] / SCALE          # centro de cada fila, en px CSS
    width = max(soft, 1.0 / SCALE)                                 # al menos 1 píxel de transición
    a = np.clip((rows - edge_y[None, :]) / width + 0.5, 0.0, 1.0)  # rampa a través del borde
    return a.reshape(H * SCALE, W * SCALE, SUB).mean(axis=2)       # promedio de las sub-muestras


def save_mask(alpha, name):
    rgba = np.zeros((*alpha.shape, 4), dtype=np.uint8)
    rgba[..., 3] = np.round(alpha * 255).astype(np.uint8)
    path = OUT / name
    Image.fromarray(rgba, "RGBA").save(path, "WEBP", lossless=True, quality=100, method=6)
    print(f"{path} ({path.stat().st_size} bytes)")


def main():
    xs = (np.arange(W * SCALE * SUB) + 0.5) / (SCALE * SUB)   # posiciones en px CSS, 0..1440

    edge = (
        EDGE_BASE
        + periodic_noise(xs, 2, 12, EDGE_LOW, 0.6, seed=7)
        + periodic_noise(xs, 12, 160, EDGE_MID, 0.9, seed=11)
        + periodic_noise(xs, 160, 700, EDGE_FINE, 0.5, seed=13)
    )

    thickness = (
        FIBER_OFFSET
        + periodic_noise(xs, 3, 60, FIBER_VARY, 0.7, seed=21)
        + periodic_noise(xs, 120, 900, FIBER_FRAY, 0.3, seed=33)
    )
    fibers = edge - np.maximum(thickness, FIBER_MIN)

    OUT.mkdir(parents=True, exist_ok=True)
    save_mask(coverage(edge), "torn-edge.webp")
    save_mask(coverage(fibers, soft=FIBER_SOFT), "torn-fibers.webp")


if __name__ == "__main__":
    main()
