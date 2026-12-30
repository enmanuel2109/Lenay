"""Genera juego/assets/copito-gestos.webp: Copito quieto respira, parpadea y mira a su alrededor.

Solo desplaza el primer fotograma de copito-3x.webp. Lo único que se pinta es el párpado,
con el color de su propio pelo. Necesita numpy, scipy y pillow.

Uso: python3 scripts/gestos_copito.py
"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

W, H, COLUMNS, OUT = 336, 228, 6, (252, 171)
sheet = Image.open('juego/assets/copito-3x.webp').convert('RGBA')
base = np.asarray(sheet.crop((0, 0, W, H)), np.float32) / 255
base[..., :3] *= base[..., 3:]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def step(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def turn(x, y, cx, cy, angle):
    """Punto de origen de cada píxel al girar su zona `angle` grados (positivo: hacia arriba a la derecha)."""
    a = np.radians(angle)
    dx, dy = x - cx, y - cy
    return cx + dx * np.cos(a) - dy * np.sin(a), cy + dx * np.sin(a) + dy * np.cos(a)


def pose(tail=0, breath=0, ear=0, look=0, lid=0):
    x, y = xx.copy(), yy.copy()
    # La cola gira desde su raíz y la punta se mueve más que la base.
    part = step(106, 34, xx) * step(158, 146, yy)
    tx, ty = turn(x, y, 104, 128, tail * (.45 + .55 * step(100, 26, xx)))
    x, y = x + (tx - x) * part, y + (ty - y) * part
    chest = step(118, 150, xx) * step(262, 228, xx) * step(172, 118, yy)
    y += breath * chest
    # La cabeza gira desde el cuello; el cuello acompaña un poco.
    head = step(128, 92, yy) * step(206, 232, xx)
    hx, hy = turn(x, y, 236, 108, look)
    x, y = x + (hx - x) * head, y + (hy - y) * head
    y += breath * .55 * head
    tip = step(224, 232, xx) * step(262, 252, xx) * step(62, 24, yy)
    x -= ear * tip
    out = np.dstack([map_coordinates(base[..., c], [y, x], order=3, mode='constant') for c in range(4)]).clip(0, 1)
    if lid:
        ex, ey = 274.6, 73.6  # Centro del ojo; se busca dónde ha quedado al girar la cabeza.
        a = np.radians(look)
        dx, dy = ex - 236, ey - 108
        ex, ey = 236 + dx * np.cos(a) + dy * np.sin(a), 108 - dx * np.sin(a) + dy * np.cos(a) - breath * .55
        u, v = (xx - ex) / 7.9, (yy - ey) / 7.3
        eye = step(1.12, .9, np.hypot(u, v))
        edge = -1.05 + 1.75 * lid - .35 * lid * u ** 2 * -1  # Borde del párpado, algo curvo.
        cover = eye * step(edge + .1, edge - .1, v)
        fur = np.array([.205, .185, .185]) * (1 + .5 * gaussian_filter(np.random.default_rng(3).standard_normal((H, W)), (1.6, .7)))[..., None]
        out[..., :3] = out[..., :3] * (1 - cover[..., None]) + fur * cover[..., None]
        line = eye * np.exp(-((v - edge) / .13) ** 2)
        out[..., :3] = out[..., :3] * (1 - .85 * line[..., None]) + np.array([.05, .04, .05]) * .85 * line[..., None]
        if lid == 1:  # Cerrado: el resto del ojo también es pelo.
            rest = eye * step(edge - .02, edge + .12, v)
            out[..., :3] = out[..., :3] * (1 - rest[..., None]) + fur * 1.05 * rest[..., None]
            out[..., :3] = out[..., :3] * (1 - .85 * line[..., None]) + np.array([.05, .04, .05]) * .85 * line[..., None]
    return out


wave = [np.sin(2 * np.pi * k / 10) for k in range(10)]
poses = [dict(tail=8 * v, breath=1.7 * (1 - np.cos(2 * np.pi * k / 10)) / 2) for k, v in enumerate(wave)]  # 0-9: respira
poses += [dict(lid=.5), dict(lid=1)]  # 10-11: parpadea
poses += [dict(ear=7), dict(ear=-3)]  # 12-13: mueve la oreja
poses += [dict(look=5, tail=3), dict(look=11, tail=7), dict(look=14, tail=9), dict(look=14, tail=9, lid=1)]  # 14-17: mira arriba

rows = -(-len(poses) // COLUMNS)
result = Image.new('RGBA', (OUT[0] * COLUMNS, OUT[1] * rows))
for k, options in enumerate(poses):
    art = Image.fromarray((pose(**options) * 255).round().astype('u1'), 'RGBA')
    small = np.dstack([np.asarray(Image.fromarray(np.asarray(art)[..., c]).resize(OUT, Image.LANCZOS)) for c in range(4)]).astype(np.float32)
    small[..., :3] = (small[..., :3] / np.maximum(small[..., 3:] / 255, 1 / 255)).clip(0, 255)
    result.paste(Image.fromarray(small.round().astype('u1'), 'RGBA'), (k % COLUMNS * OUT[0], k // COLUMNS * OUT[1]))
result.save('juego/assets/copito-gestos.webp', quality=86, method=6, alpha_quality=95)
