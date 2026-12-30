"""Genera assets/brillos: destello.webp y purpurina.webp. Necesita numpy, scipy y pillow.

Uso: python3 scripts/brillos.py assets/brillos
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

OUT = Path(sys.argv[1])
TAU = 2 * np.pi


def flare(shape, x, y, size, power=1., angle=0., second=.42):
    """Luz con filtro de estrella: núcleo, halo y rayos finos. Devuelve núcleo y halo."""
    h, w = shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dx, dy = xx - x, yy - y
    r = np.hypot(dx, dy)
    core = 1.5 * np.exp(-(r / (size * .055)) ** 2) + .6 * np.exp(-(r / (size * .11)) ** 2)
    halo = .75 * np.exp(-(r / (size * .2)) ** 2) + .32 * np.exp(-r / (size * .2))
    for turn, length, strength in ((0, 1, 1), (np.pi / 4, second, .7)):
        a = angle + turn
        for u, v in ((dx * np.cos(a) + dy * np.sin(a), -dx * np.sin(a) + dy * np.cos(a)),
                     (-dx * np.sin(a) + dy * np.cos(a), dx * np.cos(a) + dy * np.sin(a))):
            along = np.abs(u) / (size * .5 * length)
            fade = np.clip(1 - along, 0, 1) ** 1.7
            width = size * .012 * (.35 + fade) + .35
            ray = np.exp(-(v / width) ** 2) * fade * strength
            core += ray * 1.05
            halo += np.exp(-(v / (width * 3.4)) ** 2) * fade * strength * .4
    return core * power, halo * power


def over(base, color, alpha):
    """Mezcla en color premultiplicado."""
    alpha = np.clip(alpha, 0, 1)[..., None]
    base[..., :3] = base[..., :3] * (1 - alpha) + np.asarray(color, np.float32) * alpha
    base[..., 3:] = base[..., 3:] * (1 - alpha) + alpha


def image(base):
    a = np.clip(base[..., 3:], 0, 1)
    rgb = np.where(a > .002, base[..., :3] / np.maximum(a, .002), 1)
    return Image.fromarray((np.clip(np.concatenate([rgb, a], -1), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')


def single():
    n = 256
    core, halo = flare((n, n), n / 2 - .5, n / 2 - .5, n * .98, second=.4)
    out = np.zeros((n, n, 4), np.float32)
    over(out, (1, .62, .87), halo * .85)
    over(out, (1, 1, 1), core)
    image(out).save(OUT / 'destello.webp', quality=88, method=6)


def frame():
    n, frames = 216, 16
    rng = np.random.default_rng(1111)
    unit = n / 1.4                       # Lado del GIF; sobra un 20 % por lado.
    half, radius = unit / 2, unit * .18
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    cx, cy = xx - (n - 1) / 2, yy - (n - 1) / 2
    qx, qy = np.abs(cx) - half + radius, np.abs(cy) - half + radius
    sdf = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - radius
    thick = unit * .075                  # La purpurina va de -thick a 0.
    ring = np.clip(.5 - (np.abs(sdf + thick / 2) - thick / 2), 0, 1)

    # Granos de purpurina: cada uno refleja en su momento y con su color.
    points = rng.uniform(0, n, (9500, 2))
    _, cell = cKDTree(points).query(np.stack([xx, yy], -1).reshape(-1, 2))
    cell = cell.reshape(n, n)
    phase = rng.uniform(0, 1, len(points))
    level = rng.uniform(.84, 1.09, len(points))
    tint = np.array([(1, 1, 1), (1, .8, .95), (.82, .86, 1), (1, .93, .75), (.78, 1, .97)], np.float32)[rng.integers(0, 5, len(points))]
    # Rosas y lilas pastel de la página: #f3a0d3, #fbbde4, #d5aff3, #bdb8f7 y #f6abdb.
    stops = np.array([(.953, .627, .827), (.984, .741, .894), (.835, .686, .953), (.741, .722, .969), (.965, .671, .859), (.953, .627, .827)], np.float32)
    turn = (np.arctan2(cy, cx) / TAU + .5) * 5
    low = np.clip(turn.astype(int), 0, 4)
    mix = (turn - low)[..., None]
    base = stops[low] * (1 - mix) + stops[low + 1] * mix

    # Polvo suelto, más denso cerca del borde.
    dust = []
    while len(dust) < 150:
        x, y = rng.uniform(0, n, 2)
        d = sdf[int(y), int(x)]
        if d > 0 and rng.random() < np.exp(-d / (unit * .06)) or -unit * .24 < d < -thick and rng.random() < np.exp((d + thick) / (unit * .05)):
            dust.append((x, y, rng.uniform(.7, 1.5), rng.uniform(), rng.integers(0, 5)))

    # Destellos grandes sobre el borde, cada uno con su turno.
    e = half - thick / 2
    stars = [(-.80, -1, .56, .00), (.86, -.93, .78, .42), (1, .28, .36, .75), (.34, 1, .50, .16), (-.93, .82, .72, .62),
             (-1, -.12, .32, .30), (.10, -1, .30, .88), (.93, .92, .34, .05), (-.38, 1, .26, .50)]
    shots = []
    for t in np.arange(frames) / frames:
        out = np.zeros((n, n, 4), np.float32)
        glow = np.exp(-np.maximum(sdf, 0) / (unit * .055)) * (sdf > -1)
        over(out, (.965, .66, .87), glow * .55)
        shine = np.maximum(0, np.cos(TAU * (phase + t))) ** 10
        color = base * level[cell][..., None]
        s = np.clip(shine[cell] * 1.15, 0, 1)[..., None]
        color = color * (1 - s) + tint[cell] * s
        ringed = np.zeros_like(out)
        ringed[..., :3], ringed[..., 3] = np.clip(color, 0, 1) * ring[..., None], ring
        out = ringed + out * (1 - ring[..., None])
        for x, y, size, p, c in dust:
            power = .25 + .9 * max(0, np.cos(TAU * (p + t))) ** 4
            x0, y0 = int(x), int(y)
            box = (slice(max(0, y0 - 6), y0 + 7), slice(max(0, x0 - 6), x0 + 7))
            r = np.hypot(xx[box] - x, yy[box] - y)
            part = out[box]
            over(part, (.95, .6, .85), .55 * power * np.exp(-(r / (size * 2)) ** 2))
            over(part, (1, .97, 1), power * np.exp(-(r / size) ** 2))
            out[box] = part
        for sx, sy, size, p in stars:
            pulse = .5 + .5 * np.cos(TAU * (p + t))
            power = .12 + .95 * pulse ** 2.2
            core, halo = flare((n, n), (n - 1) / 2 + sx * e, (n - 1) / 2 + sy * e, unit * size * (.55 + .45 * pulse), power)
            over(out, (.98, .6, .86), halo * .8)
            over(out, (1, 1, 1), core)
        shots.append(image(out))
    shots[0].save(OUT / 'purpurina.webp', save_all=True, append_images=shots[1:], duration=100, loop=0, quality=60, method=6, minimize_size=True)
    shots[3].save(OUT / 'purpurina-imagen.webp', quality=82, method=6)


OUT.mkdir(parents=True, exist_ok=True)
single()
frame()
