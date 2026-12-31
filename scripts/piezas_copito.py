"""Genera juego/assets/piezas.webp, estrella.webp, estrella-escondida.webp, estrella-vacia.webp y juego/piezas.js: plataformas, reloj, puerta, cinta y estrella.

Las piezas se dibujan aquí en SVG con los motivos de los fondos (toldos y abanicos en Miami,
forja y buganvilla en Barcelona) y reciben la textura de papel de esos mismos fondos.
Necesita numpy, scipy, pillow y playwright con Chromium.

Uso: python3 scripts/piezas_copito.py
"""
import asyncio
import hashlib
import io
import json
import math
import random

import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
from scipy.ndimage import gaussian_filter

SCALE = 3  # Píxeles por unidad del recorrido.
pieces = {}


def piece(name, width, height, body, defs=''):
    pieces[name] = (width, height, defs, body)


def path(d, fill='none', stroke='none', width=0, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'


def rect(x, y, w, h, fill, r=0, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" {extra}/>'


def circle(x, y, r, fill, extra=''):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" {extra}/>'


def grad(name, *stops, across=False):
    x2, y2 = (1, 0) if across else (0, 1)
    inner = ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<linearGradient id="{name}" x2="{x2}" y2="{y2}">{inner}</linearGradient>'


# --- Miami: cornisa art déco y toldo -------------------------------------------------
M_INK, M_DARK, M_MID, M_LIGHT, M_CREAM = '#5a2749', '#87405f', '#b0607a', '#d98a93', '#ffe3c2'
m_defs = (grad('lip', (0, '#fff4dc'), (.55, '#ffdcb9'), (1, '#e9a994')) + grad('band', (0, '#97476a'), (1, '#b7647d'))
          + grad('fringe', (0, '#00000038'), (.5, '#0000')))


def awning(x0, x1, step=10, y=21, drop=9):
    out, x, k = '', x0, 0
    while x < x1 - .01:
        color = '#fbe6d2' if k % 2 else '#d6768c'
        out += path(f'M{x} {y}V{y + drop - 3}q{step / 2} 6 {step} 0V{y}Z', color, M_INK, .9)
        x, k = x + step, k + 1
    return out + rect(x0, y, x1 - x0, drop, 'url(#fringe)')


def fans(x0, x1, step=20):
    out, x = '', x0
    while x < x1 - .01:
        c = x + step / 2
        out += path(f'M{c - 8.4} 19.4a8.4 9.4 0 0 1 16.8 0Z', '#cf7f8c', '#f6bfa6', .9)
        for a in (-52, -26, 0, 26, 52):
            r = math.radians(a)
            out += path(f'M{c} 19.4L{c + 7.6 * math.sin(r):.2f} {19.4 - 8.5 * math.cos(r):.2f}', stroke='#ffd9b8', width=.75)
        out += path(f'M{c - 3.4} 19.4a3.4 3.8 0 0 1 6.8 0Z', '#ffe0bd')
        x += step
    return out


def miami_deck(x0, x1, left=False, right=False):
    r = 5
    l, t = x0 + (1 if left else 0), 2
    e = x1 - (1 if right else 0)
    top = f'M{l + (r if left else 0)} {t}H{e - (r if right else 0)}' + (f'q{r} 0 {r} 4V8H{l}' if right else 'V8' + f'H{l}') + ('V6q0 -4 5 -4Z' if left else 'Z')
    body = f'M{l + (1.4 if left else 0)} 8H{e - (1.4 if right else 0)}' + ('V18q0 3.4 -3.4 3.4' if right else 'V21.4') + f'H{l + (4.8 if left else 0)}' + ('q-3.4 0 -3.4 -3.4Z' if left else 'Z')
    return body, top


def miami(name, width, left=False, right=False):
    body, top = miami_deck(0, width, left, right)
    svg = awning(5 if left else 0, width - (5 if right else 0), 7.5 if left or right else 10)
    svg += path(body, 'url(#band)')
    if left or right:  # Remate redondeado con tres líneas, como los hoteles de Ocean Drive.
        a, b = (2.4, width) if left else (0, width - 2.4)
        for y in (11.2, 14.4, 17.6):
            svg += path(f'M{a + (1.4 if left else 0)} {y}H{b - (1.4 if right else 0)}', stroke='#ffd1b0', width=1.15)
    else:
        svg += fans(0, width)
    svg += rect(0 if not left else 2.4, 8, width - (2.4 if left else 0) - (2.4 if right else 0), 1.6, '#5a274955')
    svg += path(top, 'url(#lip)')
    svg += path(f'M{6 if left else 0} 3.4H{width - (6 if right else 0)}', stroke='#fffaf0', width=1.1, extra='opacity=".85"')
    # Tinta del borde, sin cerrar los lados que siguen en la pieza vecina.
    if left:
        svg += path(f'M{width} 2H6q-5 0 -5 4V8h1.4V18q0 3.4 3.4 3.4H{width}', stroke=M_INK, width=1.5)
    elif right:
        svg += path(f'M0 2H{width - 6}q5 0 5 4V8h-1.4V18q0 3.4 -3.4 3.4H0', stroke=M_INK, width=1.5)
    else:
        svg += path(f'M0 2H{width}M0 21.4H{width}', stroke=M_INK, width=1.5)
    svg += path(f'M{1 if left else 0} 8H{width - (1 if right else 0)}', stroke=M_INK, width=.8, extra='opacity=".6"')
    piece(name, width, 34, svg, m_defs)


miami('miami-izquierda', 20, left=True)
miami('miami-centro', 40)
miami('miami-derecha', 20, right=True)

WALL = 215
wall_defs = (grad('wall', (0, '#a95a75'), (.35, '#b96b80'), (1, '#8f4a6b')) + grad('glass', (0, '#ffe9a8'), (.6, '#ffc276'), (1, '#f39a6b'))
             + grad('shade', (0, '#4a1f4066'), (1, '#4a1f4000')))


def miami_window(x, y, w, h):
    out = rect(x - 2.4, y - 2.4, w + 4.8, h + 4.8, '#f4c0a9', 1.2, f'stroke="{M_INK}" stroke-width="1"')
    out += rect(x, y, w, h, 'url(#glass)', .6)
    out += path(f'M{x + 1.6} {y + h * .75}L{x + w * .5} {y + 2}M{x + w * .55} {y + h * .9}L{x + w - 2} {y + h * .4}', stroke='#fff6d0', width=1.3, extra='opacity=".55"')
    out += path(f'M{x + w / 2} {y}V{y + h}M{x} {y + h * .36}H{x + w}M{x} {y + h * .68}H{x + w}', stroke='#7d3c5b', width=1.3)
    out += rect(x, y, w, h, 'none', .6, f'stroke="{M_INK}" stroke-width="1.1"')
    out += rect(x - 6, y - 7.4, w + 12, 4.4, '#ffd9bb', 1.6, f'stroke="{M_INK}" stroke-width="1"')  # Visera.
    out += rect(x - 4, y - 3, w + 8, 3, '#4a1f4044')
    out += rect(x - 4, y + h + 2.6, w + 8, 2.8, '#ffd9bb', 1, f'stroke="{M_INK}" stroke-width=".9"')
    return out


def porthole(x, y, r):
    return (circle(x, y, r + 3.2, '#ffe6d0', f'stroke="{M_INK}" stroke-width="1"') + circle(x, y, r, 'url(#glass)', f'stroke="{M_INK}" stroke-width="1.1"')
            + path(f'M{x - r * .5} {y + r * .3}L{x + r * .3} {y - r * .5}', stroke='#fff6d0', width=1.4, extra='opacity=".7"'))


w = 100
svg = rect(0, 0, w, WALL, 'url(#wall)')
for y in (47, 50.4, 53.8, 118, 121.4, 124.8, 189, 192.4, 195.8):
    svg += path(f'M0 {y}H{w}', stroke='#f3b2a3', width=1.2, extra='opacity=".62"')
for y in (14, 85, 156):
    svg += miami_window(13, y, 27, 24) + porthole(74, y + 12, 7.5)
svg += ''.join(rect(x, 0, 1.6, WALL, '#6d315633') for x in (52, 56, 92, 96))
svg += rect(0, 0, w, 13, 'url(#shade)')
piece('miami-fachada', w, WALL, svg, wall_defs)

# --- Barcelona: piedra, forja y buganvilla --------------------------------------------
B_INK = '#24433d'
b_defs = (grad('stone', (0, '#fff3dc'), (.6, '#f3d3b0'), (1, '#c99a80')) + grad('iron', (0, '#3f6b61'), (1, '#578476'))
          + grad('corbel', (0, '#ecc8a6'), (1, '#b98a76')))


def scrolls(x0, x1, step=10):
    out, x = '', x0
    while x < x1 - .01:
        c = x + step / 2
        d = f'M{c} 9.4c-4.6 2.4 -3.6 4.6 0 5.8s4.4 3.6 0 5.2'
        out += path(d, stroke=B_INK, width=2.5) + path(d, stroke='#b9dcc0', width=1.25)
        out += circle(x, 12.2, 1.9, 'none', f'stroke="{B_INK}" stroke-width="1.9"') + circle(x, 12.2, 1.9, 'none', 'stroke="#a5cfb2" stroke-width=".95"')
        x += step
    return out


def corbel(x, w=9):
    return (path(f'M{x} 21h{w}c0 5 -1.6 6 -3.2 7.2s-1.6 4.4 -{w - 6.4} 4.4s-.8 -3.2 -{w - 6.4 + .2} -4.4S{x} 26 {x} 21Z', 'url(#corbel)', B_INK, 1)
            + path(f'M{x + 2.2} 23.6c0 2.2 1.4 3 2.3 4M{x + w - 2.2} 23.6c0 2.2 -1.4 3 -2.3 4', stroke='#8e6353', width=.8))


def barcelona(name, width, left=False, right=False):
    l, e = (1 if left else 0), width - (1 if right else 0)
    svg = corbel(6 if left else width - 15 if right else width / 2 - 4.5) if (left or right) else ''
    a, b = l + (1.6 if left else 0), e - (1.6 if right else 0)
    svg += rect(a, 7, b - a, 14.2, 'url(#iron)')
    svg += scrolls(10 if left else 0, width - (10 if right else 0), 10)
    svg += rect(a, 19.3, b - a, 2.4, '#7fae97', 0, '') + path(f'M{a} 19.3H{b}', stroke=B_INK, width=.7)
    if left:
        svg += rect(l + 1.2, 7, 3, 15, '#7fae97', .8, f'stroke="{B_INK}" stroke-width=".9"')
    if right:
        svg += rect(e - 4.2, 7, 3, 15, '#7fae97', .8, f'stroke="{B_INK}" stroke-width=".9"')
    svg += rect(a, 8, b - a, 1.7, '#1d363055')
    left_edge, right_edge = ('q-2.6 0 -2.6 -3t2.6 -3Z' if left else 'Z'), ('q2.6 0 2.6 3t-2.6 3' if right else 'V8')
    svg += path(f'M{l + (2.6 if left else 0)} 2H{e - (2.6 if right else 0)}{right_edge}H{l + (2.6 if left else 0)}{left_edge}', 'url(#stone)')
    svg += path(f'M{4 if left else 0} 3.4H{width - (4 if right else 0)}', stroke='#fffdf2', width=1.1, extra='opacity=".85"')
    outline = f'M{width} 2H3.6q-2.6 0 -2.6 3t2.6 3H{width}' if left else f'M0 2H{width - 3.6}q2.6 0 2.6 3t-2.6 3H0' if right else f'M0 2H{width}M0 8H{width}'
    svg += path(outline, stroke=B_INK, width=1.4) + path(f'M{a} 21.7H{b}', stroke=B_INK, width=1.4)
    piece(name, width, 34, svg, b_defs)


barcelona('barcelona-izquierda', 20, left=True)
barcelona('barcelona-centro', 40)
barcelona('barcelona-derecha', 20, right=True)


def flowers(name, w, h, seed, spine):
    """Rama de buganvilla colgante: hojas detrás y flores en tres tonos delante."""
    rnd, leaves, petals = random.Random(seed), '', ''
    for x, y, spread in spine:
        for _ in range(4):
            a, px, py = rnd.uniform(0, 360), x + rnd.uniform(-spread, spread), y + rnd.uniform(-4, 4)
            leaves += f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="3.1" ry="1.5" fill="{rnd.choice(["#3f6b4a", "#547f52", "#2f5542"])}" transform="rotate({a:.0f} {px:.1f} {py:.1f})"/>'
        for _ in range(5):
            px, py = x + rnd.uniform(-spread, spread) * .85, y + rnd.uniform(-3.6, 3.6)
            tone = rnd.choice(['#c9489a', '#e071b4', '#a93a86', '#ee93c8'])
            for k in range(3):
                a = k * 120 + rnd.uniform(0, 60)
                petals += f'<ellipse cx="{px:.1f}" cy="{py - 1.4:.1f}" rx="1.25" ry="1.75" fill="{tone}" stroke="#7d2766" stroke-width=".25" transform="rotate({a:.0f} {px:.1f} {py:.1f})"/>'
            petals += circle(round(px, 1), round(py, 1), .5, '#fff0b8')
    piece(name, w, h, leaves + petals)


flowers('buganvilla', 34, 40, 11, [(9, 7, 6), (17, 8, 7), (25, 9, 5), (12, 14, 5), (10, 21, 4), (12, 28, 3), (13, 34, 1.6), (24, 15, 3)])

bwall_defs = (grad('wall', (0, '#5d8779'), (.35, '#6b9484'), (1, '#46705f')) + grad('glass', (0, '#fff0b4'), (.6, '#ffcf83'), (1, '#f2a873'))
              + grad('shade', (0, '#16322c70'), (1, '#16322c00')) + grad('stone', (0, '#fbe6c8'), (1, '#d3a98b')))


def arch(x, y, w, h):
    d = f'M{x} {y + h}V{y + 7}q{w / 2} -11 {w} 0V{y + h}Z'
    out = path(f'M{x - 3} {y + h + 1}V{y + 5}q{w / 2 + 3} -14 {w + 6} 0V{y + h + 1}Z', 'url(#stone)', B_INK, 1)
    out += path(d, 'url(#glass)', B_INK, 1)
    out += path(f'M{x + w / 2} {y + 1.6}V{y + h}M{x} {y + h * .5}H{x + w}', stroke='#3d6458', width=1.4)
    for sx in (x - 10.6, x + w + 3.4):  # Persianas de librillo.
        out += rect(sx, y + 5, 7.4, h - 5, '#4b7a68', .8, f'stroke="{B_INK}" stroke-width=".9"')
        out += ''.join(path(f'M{sx + 1.3} {yy}h4.8', stroke='#94bfa2', width=.85) for yy in np.arange(y + 8, y + h - 1.5, 2.6))
    ry = y + h - 6
    out += rect(x - 12, y + h + 1, w + 24, 3.6, 'url(#stone)', 1, f'stroke="{B_INK}" stroke-width=".9"')
    out += path(f'M{x - 9} {ry}H{x + w + 9}' + ''.join(f'M{xx} {ry}V{y + h + 1}' for xx in np.arange(x - 9, x + w + 9.1, 3.6)), stroke=B_INK, width=1.25)
    return out


svg = rect(0, 0, w, WALL, 'url(#wall)')
rnd = random.Random(3)
for _ in range(70):
    x, y = rnd.uniform(0, 94), rnd.uniform(4, WALL)
    svg += path(f'M{x:.1f} {y:.1f}h{rnd.uniform(3, 7):.1f}', stroke=rnd.choice(['#8fb5a2', '#3f685a']), width=.8, extra='opacity=".4"')
for y in (15, 86, 157):
    svg += arch(20, y, 16, 29) + arch(66, y, 16, 29)
    svg += rect(0, y + 43, w, 4.2, '#9fc4ad') + path(f'M0 {y + 43}H{w}M0 {y + 47.2}H{w}', stroke=B_INK, width=.8)
svg += rect(0, 0, w, 13, 'url(#shade)')
piece('barcelona-fachada', w, WALL, svg, bwall_defs)


# --- Toldos tensados que hacen rebotar a Copito -----------------------------------------
def bouncer(name, ink, tones, cream, post, base):
    """Una lona a rayas abombada entre dos postes, con muelles debajo."""
    defs = grad('post', (0, post[0]), (1, post[1]), across=True) + grad('base', (0, base[0]), (1, base[1])) + grad('light', (0, '#ffffff8c'), (.45, '#ffffff00'), (1, '#3a183026'))
    svg = rect(5, 28, 94, 5, 'url(#base)', 2, f'stroke="{ink}" stroke-width="1.2"')
    for x in (22, 42, 62, 82):
        coil = f'M{x - 4} 28l8 -2.600l-8 -2.600l8 -2.600l-8 -2.600l8 -2.600'
        svg += path(coil, stroke=ink, width=3) + path(coil, stroke='#ffe3a6', width=1.500)
    top = lambda x: 7 - 5.4 * (1 - ((x - 52) / 46) ** 2)  # La curva de la lona.
    edges = [6 + 92 * k / 11 for k in range(12)]
    for k, (a, b) in enumerate(zip(edges, edges[1:])):
        mid = (a + b) / 2
        svg += path(f'M{a:.2f} {top(a):.2f}L{mid:.2f} {top(mid):.2f}L{b:.2f} {top(b):.2f}V{top(b) + 11:.2f}q{(a - b) / 2:.2f} 5.500 {a - b:.2f} {top(a) - top(b):.2f}Z', tones[0] if k % 2 == 0 else cream, ink, .9)
    curve = ' '.join(f'L{x} {top(x):.2f}' for x in range(8, 99, 2))
    svg += path(f'M6 7{curve}V16H6Z', 'url(#light)') + path(f'M6 7{curve}', stroke=ink, width=2.800) + path(f'M7 6.800{curve}', stroke='#fffaf0', width=1.200)
    svg += path('M46 12.500L52 7.500L58 12.500', stroke=ink, width=3.600) + path('M46 12.500L52 7.500L58 12.500', stroke='#fff', width=1.700)
    for x in (1, 97):
        svg += rect(x, 6, 6, 27, 'url(#post)', 1.500, f'stroke="{ink}" stroke-width="1.1"') + circle(x + 3, 5, 3.400, tones[1], f'stroke="{ink}" stroke-width="1.1"') + circle(x + 2, 4, 1, '#fff')
    piece(name, 104, 34, svg, defs)


bouncer('miami-rebote', M_INK, ('#e0709a', '#ffc46f'), '#fff0df', ('#ffe3c2', '#cf8791'), ('#b7647d', '#87405f'))
bouncer('barcelona-rebote', B_INK, ('#5f9f8a', '#e88fc0'), '#fff3dc', ('#fbe6c8', '#b98a76'), ('#6b9484', '#3f6b61'))

# --- Ascensores: una cabina abierta de forja, con su aguja de pisos -----------------------
def cabin(name, ink, metal, glow_tone):
    defs = grad('metal', (0, metal[0]), (1, metal[1]), across=True) + f'<linearGradient id="air" x2="0" y2="1"><stop stop-color="{glow_tone}" stop-opacity=".5"/><stop offset="1" stop-color="{glow_tone}" stop-opacity=".12"/></linearGradient>'
    outline = 'M8 88V32a34 24 0 0 1 68 0V88'
    svg = path(outline + 'Z', 'url(#air)')
    for x in (20, 31, 42, 53, 64):  # Barrotes con un aro, como las rejas de los balcones.
        top = 32 - 24 * math.sqrt(1 - ((x - 42) / 34) ** 2) + 2
        svg += path(f'M{x} {top:.1f}V88', stroke=ink, width=1.700, extra='opacity=".6"') + path(f'M{x} {top:.1f}V88', stroke=metal[0], width=.700, extra='opacity=".8"')
    svg += path('M9 40H75M9 74H75', stroke=ink, width=2.200) + path('M9 40H75M9 74H75', stroke=metal[0], width=.900)
    svg += path(outline, stroke=ink, width=5.600) + path(outline, stroke='url(#metal)', width=3.200)
    svg += circle(42, 11, 9, '#fff3dc', f'stroke="{ink}" stroke-width="1.6"') + path('M42 12L46.500 6.500', stroke='#c0477f', width=1.800) + circle(42, 12, 1.500, ink)
    svg += ''.join(circle(round(42 + 6 * math.cos(a), 1), round(12 - 6 * math.sin(a), 1), .600, ink) for a in (.2, .95, 1.57, 2.2, 2.95))
    piece(name, 84, 90, svg, defs)


cabin('miami-cabina', M_INK, ('#ffd9b8', '#d58494'), '#ffd6e4')
cabin('barcelona-cabina', B_INK, ('#f6dfb4', '#7fae97'), '#e6f6df')

# --- Viento: manga, mástil, pétalos y rachas ----------------------------------------------
sock_defs = grad('cloth', (0, '#ffffff66'), (.5, '#ffffff00'), (1, '#4a1f4038'))
svg, cuts = '', [2, 13, 23, 32, 40, 47]
half = lambda x: 9.5 - 4.8 * (x - 2) / 45  # La manga se estrecha hacia la punta.
for k, (a, b) in enumerate(zip(cuts, cuts[1:])):
    svg += path(f'M{a} {11 - half(a):.2f}L{b} {11 - half(b):.2f}V{11 + half(b):.2f}L{a} {11 + half(a):.2f}Z', '#fff0df' if k % 2 else '#e0709a', M_INK, .9)
edge = f'M2 {11 - half(2):.2f}L47 {11 - half(47):.2f}V{11 + half(47):.2f}L2 {11 + half(2):.2f}Z'
svg += path(edge, 'url(#cloth)', M_INK, 1.400) + f'<ellipse cx="2.600" cy="11" rx="2" ry="9.300" fill="#a94c78" stroke="{M_INK}" stroke-width="1.2"/>'
piece('manga', 50, 22, svg, sock_defs)
piece('mastil', 16, 118, rect(4, 112, 8, 5, 'url(#pole)', 1.500, f'stroke="{M_INK}" stroke-width="1.1"') + rect(6.600, 6, 2.800, 107, 'url(#pole)', 1, f'stroke="{M_INK}" stroke-width="1"') + circle(8, 5, 3.200, '#ffd98f', f'stroke="{M_INK}" stroke-width="1.1"'), grad('pole', (0, '#ffe9cf'), (1, '#c98a8f'), across=True))
piece('petalo', 13, 10, path('M1.500 6Q2 1.500 7 1.500Q12 2 11.500 5Q9 9 5 8.500Q2 8.500 1.500 6Z', '#f08cc4', '#a03a80', .800) + path('M3.500 6Q6.500 4 9.500 4', stroke='#fff0fa', width=.900))
piece('hoja', 17, 9, path('M1 5Q6 .5 16 3.500Q10 9 1 5Z', '#7fae7a', '#3b6650', .800) + path('M2.500 5Q8 4 14 3.800', stroke='#dcefc9', width=.800))
piece('racha', 84, 16, path('M3 11Q24 4 46 8T80 6', stroke='#fff', width=2.200, extra='opacity=".75"') + path('M18 14Q36 10 58 12.500', stroke='#fff', width=1.300, extra='opacity=".55"'))

# --- Bombillas de las plataformas compartidas ------------------------------------------
glow = '<radialGradient id="g"><stop offset="0" stop-color="#fff3b8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd980" stop-opacity=".45"/><stop offset="1" stop-color="#ffc864" stop-opacity="0"/></radialGradient>'
piece('bombilla', 20, 22, circle(10, 12, 10, 'url(#g)') + rect(8.7, 5.4, 2.6, 3, '#4b2f45', .6) + circle(10, 11.4, 3.3, '#fff2b5', 'stroke="#a0603f" stroke-width=".8"') + circle(9, 10.4, 1, '#fff'), glow)
piece('polea', 22, 22, circle(11, 11, 10, 'url(#g)') + circle(11, 11, 6, '#ffe2a0', 'stroke="#56364b" stroke-width="1.5"') + circle(11, 11, 2.2, '#8a5a66', 'stroke="#56364b" stroke-width=".8"')
      + ''.join(path(f'M{11 + 3 * math.cos(a):.1f} {11 + 3 * math.sin(a):.1f}L{11 + 5 * math.cos(a):.1f} {11 + 5 * math.sin(a):.1f}', stroke='#a87866', width=1) for a in (.4, 1.97, 3.54, 5.11)), glow)


# --- Reloj 11:11 -----------------------------------------------------------------------
def clock(name, near, alarm=False):
    metal = ('#ffe9a3', '#d99b45', '#8a5630') if near else ('#ff9fc6', '#dd4f8d', '#8d2c63') if alarm else ('#d8a4a0', '#97596f', '#5d3150')
    defs = glow + grad('metal', (0, metal[0]), (.5, metal[1]), (1, metal[2]), across=True) + grad('face', (0, '#fffdf0'), (1, '#ffe7c4')) + grad('plate', (0, '#fff8e4'), (1, '#f8d9b8'))
    ink = '#5b2f4b'
    svg = circle(45, 40, 44, 'url(#g)') if near else ''
    svg += path('M31 91q0 -5 6 -5h16q6 0 6 5Z', 'url(#metal)', ink, 1.2) + rect(39, 81, 12, 5.6, 'url(#metal)', 1.6, f'stroke="{ink}" stroke-width="1.1"')
    svg += path('M41.4 81L42.6 62h4.8L48.6 81Z', 'url(#metal)', ink, 1.1)
    svg += path('M43 70c-9 1 -11 -7 -5 -8M47 70c9 1 11 -7 5 -8', stroke=ink, width=2.6) + path('M43 70c-9 1 -11 -7 -5 -8M47 70c9 1 11 -7 5 -8', stroke=metal[0], width=1.2)
    if alarm:  # Un despertador: dos campanas y el martillo entre ellas.
        for side in (-1, 1):
            svg += f'<g transform="translate({45 + side * 17} 15) rotate({side * 38})">' + path('M-9.500 3a9.500 9 0 0 1 19 0Z', 'url(#metal)', ink, 1.200) + circle(0, -7.500, 1.800, metal[0], f'stroke="{ink}" stroke-width=".9"') + path('M-5.500 -.500q1.500 -3.200 4.500 -3.600', stroke='#fff', width=1.200, extra='opacity=".8"') + '</g>'
        svg += path('M45 13V6M41.500 6H48.500', stroke=ink, width=2.400)
    else:
        svg += path('M40 14.5q5 -9 10 0Z', 'url(#metal)', ink, 1.1) + circle(45, 8.4, 2.3, metal[0], f'stroke="{ink}" stroke-width="1"')
    svg += circle(45, 38, 25.4, 'url(#metal)', f'stroke="{ink}" stroke-width="1.4"') + circle(45, 38, 21, 'url(#face)', f'stroke="{ink}" stroke-width="1"')
    for k in range(12):
        a, r = math.radians(k * 30), (16.4 if k % 3 else 15)
        svg += path(f'M{45 + r * math.sin(a):.2f} {38 - r * math.cos(a):.2f}L{45 + 18.6 * math.sin(a):.2f} {38 - 18.6 * math.cos(a):.2f}', stroke='#9b5f74', width=1 if k % 3 else 1.9)
    # Las once y once: aguja corta a la izquierda, larga a la derecha.
    for a, r, wd in ((math.radians(335.5), 9.5, 2.4), (math.radians(66), 14.4, 1.7)):
        svg += path(f'M45 38L{45 + r * math.sin(a):.2f} {38 - r * math.cos(a):.2f}', stroke='#6d2f55', width=wd)
    svg += circle(45, 38, 2.2, '#d0557f', f'stroke="{ink}" stroke-width=".8"')
    svg += path('M31 27q6 -8.6 14 -8.8', stroke='#fff', width=1.8, extra='opacity=".75"')
    piece(name, 90, 92, svg, defs)


clock('reloj', False)
clock('reloj-cerca', True)
clock('despertador', False, alarm=True)
clock('despertador-cerca', True, alarm=True)


# --- Puerta del cuarto -----------------------------------------------------------------
def door(name, lit):
    ink = '#472442'
    defs = (glow + grad('frame', (0, '#f3c0b8'), (1, '#c98096')) + (grad('leaf', (0, '#fff6cf'), (.6, '#ffdf94'), (1, '#ffc27d')) if lit else grad('leaf', (0, '#a45a86'), (1, '#7f3f6c')))
            + '<linearGradient id="beam" y1="1" y2="0"><stop stop-color="#fff0b0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe08c" stop-opacity="0"/></linearGradient>')
    svg = f'<ellipse cx="50" cy="56" rx="50" ry="55" fill="url(#g)"/>' if lit else ''
    svg += path('M15 106V45a35 35 0 0 1 70 0V106Z', 'url(#frame)', ink, 1.6)
    svg += ''.join(path(f'M{50 + 28.5 * math.cos(a):.1f} {45 - 28.5 * math.sin(a):.1f}L{50 + 34 * math.cos(a):.1f} {45 - 34 * math.sin(a):.1f}', stroke='#9d5a75', width=1) for a in np.linspace(.12, math.pi - .12, 9))
    svg += path('M22.5 106V45.5a27.5 27.5 0 0 1 55 0V106Z', 'url(#leaf)', ink, 1.4)
    if lit:  # Entreabierta, con la luz del cuarto dentro.
        svg += path('M22.5 106V45.5A27.5 27.5 0 0 1 38 21l0 82Z', '#97507c', ink, 1.3) + path('M27 98V49q1 -12 7 -17V96Z', '#b06b93', ink, .8) + circle(35, 68, 1.8, '#ffe39a', f'stroke="{ink}" stroke-width=".7"')
        for x, y, r in ((52, 44, 4.6), (64, 62, 3.4), (50, 76, 2.8), (66, 38, 2.4)):
            svg += path(f'M{x} {y - r}q{r * .16} {r * .84} {r} {r}q-{r * .84} {r * .16} -{r} {r}q-{r * .16} -{r * .84} -{r} -{r}q{r * .84} -{r * .16} {r} -{r}Z', '#fff', '#e7a45c', .5)
    else:
        svg += path('M29 70V48a21 21 0 0 1 18.5 -20.5V70ZM52.500 70V27.500a21 21 0 0 1 18.500 20.500V70Z', '#c98bb0', ink, 1) + path('M32 66V49a18 18 0 0 1 12.500 -17', stroke='#e9bcd2', width=1.4)
        svg += rect(29, 76, 18.5, 23, '#93507c', 1.4, f'stroke="{ink}" stroke-width=".9"') + rect(52.5, 76, 18.5, 23, '#93507c', 1.4, f'stroke="{ink}" stroke-width=".9"')
        svg += circle(66.5, 73, 2.6, '#ffe39a', f'stroke="{ink}" stroke-width=".9"')
        svg += path('M50 87.500c-3.600 -2.900 -4.800 -5.300 -2.600 -6.600c1.300 -.7 2.300 .1 2.600 1.100c.3 -1 1.300 -1.800 2.600 -1.100c2.200 1.300 1 3.700 -2.600 6.600Z', '#ff9cc0', ink, .7)
    svg += rect(10, 103.500, 80, 5, '#ffe0c4', 1.6, f'stroke="{ink}" stroke-width="1.2"')
    piece(name, 100, 110, svg, defs)


door('puerta', False)
door('puerta-abierta', True)

# --- Cinta y estrella --------------------------------------------------------------------
ink = '#552a47'
svg = circle(36, 36, 36, 'url(#g)') + '<g transform="rotate(-7 36 36)">'
svg += rect(9.5, 18.500, 53, 35, 'url(#shell)', 4.200, f'stroke="{ink}" stroke-width="1.7"') + rect(13, 21.500, 46, 23.500, '#fff1dc', 2.400, f'stroke="{ink}" stroke-width=".9"')
svg += rect(13.500, 22, 45, 6, '#f28bb1', 2) + path('M17 25h14', stroke='#fff6ea', width=1.300)
svg += rect(18.500, 30, 35, 12, '#8b4a78', 6, f'stroke="{ink}" stroke-width="1.1"') + rect(29.500, 32, 13, 8, '#e8b7d2', 1.500)
for x in (24.8, 47.2):
    svg += circle(x, 36, 4.700, '#fff4d6', f'stroke="{ink}" stroke-width="1"') + ''.join(path(f'M{x} 36L{x + 3.600 * math.cos(a):.1f} {36 + 3.600 * math.sin(a):.1f}', stroke='#b1648a', width=1) for a in (.5, 2.6, 4.7))
svg += path('M21 53.500L24 46.500H48L51 53.500Z', '#c06b93', ink, 1.100) + circle(29, 50.500, 1, ink) + circle(43, 50.500, 1, ink)
svg += path('M12.600 21.500q1 -1.700 3.400 -1.700h20', stroke='#fff', width=1.200, extra='opacity=".7"') + '</g>'
piece('cinta', 72, 72, svg, glow + grad('shell', (0, '#f6a7c6'), (1, '#cc6796')))

points = ' '.join(f'{24 + (17 if k % 2 == 0 else 6.3) * math.sin(k * math.pi / 5):.2f},{24.6 - (17 if k % 2 == 0 else 6.3) * math.cos(k * math.pi / 5):.2f}' for k in range(10))
c4 = 'M24 4.500C25.400 17.500 30.500 22.600 43.500 24C30.500 25.400 25.400 30.500 24 43.500C22.600 30.500 17.500 25.400 4.500 24C17.500 22.600 22.600 17.500 24 4.500Z'
shine = path(c4, 'url(#shine)', '#8b5140', 1.500) + path('M24 10.500C24.800 19.500 27 22.500 24 24C21 22.500 23.200 19.500 24 10.500Z', '#fffef0', extra='opacity=".9"') + circle(20, 20.400, 1.300, '#fff')
shine_defs = grad('shine', (0, '#fffbd9'), (.55, '#ffe48c'), (1, '#ffbf6b'))
piece('estrella', 48, 48, circle(24, 24, 22, 'url(#g)') + shine, glow + shine_defs)
# La estrella escondida: rosa y lila, con un corazón dentro.
secret = path(c4, 'url(#shine)', '#7d2f74', 1.500) + path('M24 28.500C20 25.400 18.700 23.300 19.800 21.300C21 19.500 23.300 20 24 21.900C24.700 20 27 19.500 28.200 21.300C29.300 23.300 28 25.400 24 28.500Z', '#fff4fb', '#c0509a', .7)
secret_defs = grad('shine', (0, '#ffd9ef'), (.5, '#ff9dcf'), (1, '#b892f0'))
rosy = glow.replace('#fff3b8', '#ffe0f4').replace('#ffd980', '#ff9ed2').replace('#ffc864', '#c79bff')
piece('escondida', 48, 48, circle(24, 24, 23, 'url(#g)') + secret, rosy + secret_defs)
# Las mismas estrellas para las ventanas y la lista de cintas, sueltas y sin halo.
loose = {
    'estrella': (shine, shine_defs),
    'estrella-escondida': (secret, secret_defs),
    'estrella-vacia': (path(c4, '#efe2f6', '#b79bcb', 1.500, 'stroke-dasharray="2.600 2.800"'), ''),
}

# --- Carteles y celebración ------------------------------------------------------------
plate = grad('plate', (0, '#fffaea'), (1, '#fbdcc0'))
piece('cartel-hora', 58, 23, path('M4 3q25 -1.6 50 0q1.200 8.500 0 17q-25 1.600 -50 0q-1.200 -8.500 0 -17Z', 'url(#plate)', '#6b3a56', 1.300) + path('M6.500 5.300q22.500 -1.300 45 0', stroke='#fff', width=1), plate)
piece('cartel-cuarto', 72, 22, path('M4 3q32 -1.600 64 0q1.200 8 0 16q-32 1.600 -64 0q-1.200 -8 0 -16Z', 'url(#plate)', '#6b3a56', 1.300) + path('M6.500 5.300q29.500 -1.300 59 0', stroke='#fff', width=1), plate)
piece('chispa', 16, 16, path('M8 1Q8.800 7.200 15 8Q8.800 8.800 8 15Q7.200 8.800 1 8Q7.200 7.200 8 1Z', '#fff7c9', '#dd9a5b', .8))
heart = 'M8 14C2.500 9.800 .8 6.900 2.300 4.100C3.900 1.600 7.100 2.300 8 4.900C8.900 2.300 12.100 1.600 13.700 4.100C15.200 6.900 13.500 9.800 8 14Z'
piece('corazon', 16, 16, path(heart, '#ff9cc4', '#9c3a72', .9) + path('M4 5.500q.6 -1.400 1.800 -1.300', stroke='#fff', width=1))
piece('nota', 16, 18, path('M5.500 14V3.500L13.500 1.800V12', stroke='#7a4a93', width=1.700) + path('M5.500 5.600L13.500 3.900', stroke='#7a4a93', width=2.400)
      + '<ellipse cx="3.700" cy="14.200" rx="2.900" ry="2.200" fill="#b793dc" stroke="#7a4a93" stroke-width="1"/><ellipse cx="11.700" cy="12.300" rx="2.900" ry="2.200" fill="#b793dc" stroke="#7a4a93" stroke-width="1"/>')
for name, tone, line in (('confeti-rosa', '#ffb1d3', '#c25a92'), ('confeti-lila', '#cdb4f5', '#7e5fb0'), ('confeti-crema', '#fff0c4', '#cf9a5e'), ('confeti-menta', '#b9e6d3', '#5c9a86')):
    piece(name, 9, 12, path('M2 1.500q3 -1 5 .5q-1 4 0 8q-2.500 1.300 -5 .3q1 -4.300 0 -8.800Z', tone, line, .7))
piece('polvo', 18, 12, '<ellipse cx="9" cy="7" rx="7.500" ry="4" fill="#fff4e4" opacity=".75"/><ellipse cx="6" cy="5.500" rx="4" ry="3.500" fill="#fffaf2" opacity=".85"/>')
piece('esquirla', 12, 10, path('M1.500 3L6 1L10.500 4L8.500 8.500L3 8Z', '#ecc6ac', '#6b3a56', 1))


def paper():
    """Grano del papel de los fondos: solo su relieve, sin color."""
    sky = np.asarray(Image.open('juego/assets/barcelona-2x.webp').convert('L').crop((1300, 20, 2900, 470)), np.float32)
    grain = sky - gaussian_filter(sky, 7)
    return np.tile(np.hstack([grain, grain[:, ::-1]]), (3, 1)) / grain.std()


async def main():
    texture, gap = paper(), 4
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(device_scale_factor=SCALE)
        drawn = {}
        for k, (name, (w, h, defs, body)) in enumerate(pieces.items()):
            await page.set_content(f'<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" style="display:block"><defs>{defs}</defs>{body}</svg>')
            shot = await page.screenshot(omit_background=True, clip={'x': 0, 'y': 0, 'width': w, 'height': h})
            art = np.asarray(Image.open(io.BytesIO(shot)).convert('RGBA'), np.float32).copy()
            y, x = (k * 53) % 300, 0  # Las piezas vecinas se funden: el grano se suaviza en sus bordes.
            grain = texture[y:y + art.shape[0], x:x + art.shape[1]]
            fade = np.minimum(np.arange(art.shape[1]), np.arange(art.shape[1])[::-1]).clip(0, 9) / 9
            art[..., :3] = np.clip(art[..., :3] * (1 + grain[..., None] * fade[None, :, None] * .035), 0, 255)
            drawn[name] = Image.fromarray(art.round().astype('u1'), 'RGBA')
        for name, (body, defs) in loose.items():
            await page.set_content(f'<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="3.500 3.500 41 41" style="display:block"><defs>{defs}</defs>{body}</svg>')
            shot = await page.screenshot(omit_background=True, clip={'x': 0, 'y': 0, 'width': 32, 'height': 32})
            Image.open(io.BytesIO(shot)).convert('RGBA').save(f'juego/assets/{name}.webp', quality=90, method=6)
        await browser.close()
    # Estantes sencillos, de la más alta a la más baja.
    width, x, y, shelf, frames = 1200, gap, gap, 0, {}
    for name, image in sorted(drawn.items(), key=lambda item: -item[1].height):
        if x + image.width + gap > width:
            x, y, shelf = gap, y + shelf + gap, 0
        frames[name] = [x, y, image.width, image.height]
        x, shelf = x + image.width + gap, max(shelf, image.height)
    sheet = Image.new('RGBA', (width, y + shelf + gap))
    for name, (x, y, *_) in frames.items():
        sheet.paste(drawn[name], (x, y))
    sheet.save('juego/assets/piezas.webp', quality=82, method=6, alpha_quality=90)
    version = hashlib.sha1(open('juego/assets/piezas.webp', 'rb').read()).hexdigest()[:12]  # Evita mezclar un dibujo guardado con posiciones nuevas.
    lines = ''.join(f"  {json.dumps(name, ensure_ascii=False).replace(chr(34), chr(39))}: {box},\n" for name, box in frames.items())
    with open('juego/piezas.js', 'w', encoding='utf-8') as file:
        file.write(f'// Generado por scripts/piezas_copito.py: posición de cada dibujo en assets/piezas.webp.\nexport const pieceScale = {SCALE};\nexport const sheetVersion = \'{version}\';\nexport const pieces = {{\n{lines}}};\n')


asyncio.run(main())
