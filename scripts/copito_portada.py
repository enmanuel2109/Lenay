"""Genera assets/once-once/copito-lapiz.webp: Copito mueve la cola, la oreja y respira.

Solo desplaza el lápiz original de portada.webp, sin dibujar nada nuevo. Los bordes de
cada fotograma coinciden con la portada. Necesita numpy, scipy y pillow.

Uso: python3 scripts/copito_portada.py
"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

X, Y, W, H, FRAMES = 256, 400, 176, 216, 16
cover = np.asarray(Image.open('assets/once-once/portada.webp').convert('RGB'), np.float32)
yy, xx = np.mgrid[Y:Y + H, X:X + W].astype(np.float32)


def step(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


edge = np.minimum.reduce([xx - X, X + W - 1 - xx, yy - Y, Y + H - 1 - yy])
inside = step(0, 10, edge)
tail = step(379, 393, xx) * (1 - step(416, 431, xx)) * step(552, 570, yy)
tail_bend = np.clip((607 - yy) / 36, 0, 1.1) ** 1.5 * tail
ear = step(346, 356, xx) * (1 - step(361, 371, xx)) * step(403, 416, yy) * (1 - step(418, 436, yy))
flank = step(268, 300, xx) * (1 - step(330, 372, xx)) * step(462, 520, yy) * (1 - step(560, 598, yy))
body = step(268, 285, xx) * (1 - step(372, 384, xx)) * step(410, 424, yy) * (1 - step(585, 602, yy))
rng = np.random.default_rng(1111)
noise = [[gaussian_filter(rng.standard_normal((H, W)), 5) * 9 for _ in 'xy'] for _ in range(3)]

sheet = Image.new('RGB', (W * FRAMES, H))
for i in range(FRAMES):
    t = i / (FRAMES - 1)
    live = np.sin(np.pi * t) ** .5
    dx = tail_bend * 11 * np.sin(4 * np.pi * t) * live
    dx += ear * 4.5 * (np.exp(-((t - .3) / .05) ** 2) + np.exp(-((t - .46) / .05) ** 2))
    dx -= flank * 2.4 * np.sin(np.pi * t) ** 2
    dy = -tail_bend * 1.5 * np.abs(np.sin(4 * np.pi * t)) * live
    nx, ny = noise[i % 3]
    wobble = (body + tail) * min(1, live * 1.4) * .7
    dx, dy = (dx + nx * wobble) * inside, (dy + ny * wobble) * inside
    frame = np.stack([map_coordinates(cover[..., c], [yy - dy, xx - dx], order=3, mode='nearest') for c in range(3)], -1)
    sheet.paste(Image.fromarray(np.clip(frame, 0, 255).round().astype(np.uint8)), (i * W, 0))
sheet.save('assets/once-once/copito-lapiz.webp', quality=80, method=6)
