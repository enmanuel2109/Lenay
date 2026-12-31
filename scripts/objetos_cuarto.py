"""Prepara el arte de los secretos del cuarto de Copito.

- Tiñe de «golden haze» el paisaje de la ventana, sin tocar marco, plantas ni espejo.
- Pinta los secretos con las reglas del cuarto: celdas de 3 px, contorno oscuro, luz cálida
  que entra por la ventana y sombra morada hacia la derecha, dibujada en la propia escena.

Uso: python3 scripts/objetos_cuarto.py CUARTO_ORIGINAL.webp
El original sin teñir es assets/cuarto-pixel.webp en el commit b0eaab6.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
MEDIA = RAIZ / 'cuarto/media'
REJILLA = 3
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47

# Hueco de la ventana, en píxeles del cuarto (1536 × 1024).
HUECO = [(1105, 154), (1114, 134), (1130, 116), (1150, 100), (1182, 81), (1220, 68), (1260, 61), (1304, 60),
         (1340, 68), (1372, 78), (1400, 94), (1420, 110), (1431, 124), (1431, 404), (1396, 404), (1374, 420),
         (1366, 452), (1360, 464), (1374, 480), (1374, 496), (1396, 492), (1392, 520), (1396, 534), (1350, 534),
         (1346, 524), (1332, 520), (1328, 496), (1320, 472), (1300, 444), (1276, 426), (1244, 413), (1204, 413),
         (1172, 424), (1144, 440), (1124, 460), (1105, 486)]
SOL = (1239, 292)
RAMPA = [(0, '4a2231'), (.2, '7d3a2f'), (.38, 'b9622f'), (.52, 'e08a38'), (.66, 'f4ae4c'),
         (.8, 'fdcf74'), (.92, 'ffe8a8'), (1, 'fff6d3')]


def rampa(valor):
    puntos = [p for p, _ in RAMPA]
    canales = [[int(c[i:i + 2], 16) for _, c in RAMPA] for i in (0, 2, 4)]
    return np.stack([np.interp(valor, puntos, c) for c in canales], -1)


def ventana(origen):
    imagen = Image.open(origen).convert('RGB')
    mascara = Image.new('L', imagen.size)
    ImageDraw.Draw(mascara).polygon(HUECO, fill=255)
    a = np.asarray(imagen).astype(float)
    m = np.asarray(mascara) > 0
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    y, x = np.mgrid[:a.shape[0], :a.shape[1]]
    # Las flores del alféizar se quedan en su rosa.
    # El borde oscuro del arco también se respeta.
    m &= ~((y < 160) & (r > b * 1.35) & (r < 170) & (g < 90))
    m &= ~((y > 396) & (x > 1350) & (r - g > 70) & (b > 90))
    luz = (r * .3 + g * .59 + b * .11) / 255
    gy, gx = y // REJILLA, x // REJILLA
    cx, cy = SOL
    lejos = np.hypot((gx * REJILLA - cx) / 1.25, gy * REJILLA - cy)
    trama = BAYER[gy % 4, gx % 4]
    # La bruma se dibuja por anillos con trama, como el resto del pixel art.
    bruma = np.clip(np.round((1 - lejos / 265) * 9 + trama) / 9, 0, 1)
    cielo = np.clip((b - g) / 70, 0, 1) * (y < 330)
    verde = (g > r * .92) & (g > b)
    valor = np.clip((luz - .5) * 1.12 + .44 + bruma * .36 + cielo * .05, 0, 1)
    teñido = rampa(valor)
    peso = np.where(verde, .5, .72 + cielo * .26)[..., None]
    salida = a * (1 - peso) + teñido * peso
    # Sol grande y bajo, detrás de la ciudad.
    horizonte = (luz < .36) & (y > 270)
    disco = (np.hypot(gx * REJILLA - cx, gy * REJILLA - cy) < 34) & (y < 316) & ~horizonte
    corona = (np.hypot(gx * REJILLA - cx, gy * REJILLA - cy) < 43) & (y < 316) & ~horizonte & ~disco
    salida[corona] = (255, 226, 146)
    salida[disco] = (255, 249, 219)
    a[m] = salida[m]
    final = Image.fromarray(a.clip(0, 255).astype('uint8'))
    # La misma silueta recorta el brillo que recorre la ventana y sirve de icono en su ficha.
    x0, y0, lado = 1036, 56, 464
    forma = final.copy()
    forma.putalpha(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)))
    forma.crop((x0, y0, x0 + lado, y0 + lado)).resize((116, 116), 0).save(MEDIA / 'ventana-pixel.webp', quality=86, method=6)
    return final


def poligono(lado, *formas):
    m = Image.new('L', (lado, lado))
    d = ImageDraw.Draw(m)
    for forma in formas:
        d.ellipse(forma, fill=255) if not isinstance(forma[0], tuple) else d.polygon(forma, fill=255)
    return np.asarray(m) > 0


def vecino(m, dy, dx):
    """La máscara desplazada, sin dar la vuelta por los bordes."""
    alto, ancho = m.shape
    r = np.zeros_like(m)
    r[max(dy, 0):alto + min(dy, 0), max(dx, 0):ancho + min(dx, 0)] = m[max(-dy, 0):alto + min(-dy, 0), max(-dx, 0):ancho + min(-dx, 0)]
    return r


def acabado(rgb, solido, ancho, luz=1, borde=True, colores=44):
    """Reduce una pieza a la rejilla del cuarto y le da su luz, su contorno y su textura.

    `ancho` son las celdas de 3 px que ocupa. Deja una celda libre alrededor para el contorno.
    """
    alto = round(ancho * rgb.shape[0] / rgb.shape[1])
    m = solido.astype(float)[..., None]
    capa = Image.fromarray(np.concatenate([rgb * m, m * 255], -1).clip(0, 255).astype('uint8'), 'RGBA')
    p = np.stack([np.asarray(c.resize((ancho, alto), Image.Resampling.BOX)) for c in capa.split()], -1).astype(float)
    p = np.pad(p, ((1, 1), (1, 1), (0, 0)))
    m = p[..., 3] > 118
    # El color venía multiplicado por la opacidad: así no se cuela el fondo por el canto.
    c = p[..., :3] / np.maximum(p[..., 3:] / 255, .01)
    y, x = np.mgrid[:c.shape[0], :c.shape[1]]
    ys, xs = np.nonzero(m)
    t = ((x - xs.min()) / np.ptp(xs) - (y - ys.min()) / np.ptp(ys) + 1) / 2
    t = np.clip(t + BAYER[y % 4, x % 4] * .12, 0, 1)[..., None]
    c *= (1 - luz) + luz * (np.array([.86, .64, .66]) * (1 - t) + np.array([1.16, 1.02, .82]) * t)
    gris = c.mean(-1, keepdims=True)
    c = gris + (c - gris) * 1.16
    arriba = m & ~(vecino(m, 1, 0) & vecino(m, 0, -1))
    abajo = m & ~(vecino(m, -1, 0) & vecino(m, 0, 1)) & ~arriba
    c[arriba] = c[arriba] * .55 + np.array([255, 226, 176]) * .45
    c[abajo] *= (.72, .6, .7)
    c += np.random.default_rng(3).normal(0, 4.5, c.shape[:2])[..., None]
    c = np.asarray(Image.fromarray(c.clip(0, 255).astype('uint8')).quantize(colores, dither=0).convert('RGB')).copy()
    if borde:
        fuera = ~m & (vecino(m, 1, 0) | vecino(m, -1, 0) | vecino(m, 0, 1) | vecino(m, 0, -1))
        c[fuera] = (45, 18, 32)
        m = m | fuera
    return Image.fromarray(np.dstack([c, m * 255]).astype('uint8'), 'RGBA')


def guardar(pieza, nombre):
    """Centra la pieza en un cuadrado: los botones del cuarto son cuadrados."""
    lado = max(pieza.size)
    lienzo = Image.new('RGBA', (lado, lado))
    lienzo.paste(pieza, ((lado - pieza.width) // 2, (lado - pieza.height) // 2))
    lienzo.save(MEDIA / f'{nombre}-pixel.webp', lossless=True)
    return lienzo


def situar(nombre, pieza, x, y):
    """Guarda la pieza y dice la posición que necesita el CSS para caer justo sobre su sombra."""
    lado = guardar(pieza, nombre).width
    cx = (x - (lado - pieza.width) // 2 * REJILLA + lado * REJILLA / 2) / 15.36
    cy = (y - (lado - pieza.height) // 2 * REJILLA + lado * REJILLA / 2) / 10.24
    print(f'.room-object--{nombre} --x: {cx:.2f}%; --y: {cy:.2f}%; --size: {lado * REJILLA / 15.36:.2f}%;')


def ampliar(pieza):
    return pieza.resize((pieza.width * REJILLA, pieza.height * REJILLA), 0)


def sombra(cuarto, pieza, x, y, dx, dy, fuerza, suelo):
    """Oscurece la escena con la silueta de la pieza y con una mancha donde toca el suelo."""
    grande = ampliar(pieza).getchannel('A')
    capa = Image.new('L', cuarto.size)
    capa.paste(200, (x + dx, y + dy), grande)
    capa.paste(255, (x + dx // 2, y + dy // 2), grande)
    ImageDraw.Draw(capa).ellipse(suelo, fill=255)
    rejilla = (cuarto.width // REJILLA, cuarto.height // REJILLA)
    peso = np.asarray(capa.filter(ImageFilter.BoxBlur(3)).resize(rejilla, Image.Resampling.BOX).resize(cuarto.size, 0)) / 255
    a = np.asarray(cuarto).astype(float) * (1 - (peso * fuerza)[..., None] * np.array([.95, 1.1, .8]))
    return Image.fromarray(a.clip(0, 255).astype('uint8'))


def abrir(ruta):
    a = np.asarray(Image.open(RAIZ / ruta).convert('RGBA')).astype(float)
    return a[..., :3], a[..., 3]


def degradado(luz, *tonos):
    puntos = np.linspace(0, 1, len(tonos))
    return np.stack([np.interp(luz, puntos, [int(t[i:i + 2], 16) for t in tonos]) for i in (0, 2, 4)], -1)


def girar(rgb, solido, grados):
    capa = Image.fromarray(np.dstack([rgb, solido * 255]).clip(0, 255).astype('uint8'), 'RGBA')
    capa = capa.rotate(grados, Image.Resampling.BICUBIC, expand=True)
    capa = np.asarray(capa.crop(capa.getchannel('A').getbbox())).astype(float)
    return capa[..., :3], capa[..., 3] > 128


def recortar(rgb, solido):
    ys, xs = np.nonzero(solido)
    zona = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return rgb[zona], solido[zona]


def filtrar(mascara, filtro):
    return np.asarray(Image.fromarray((mascara * 255).astype('uint8')).filter(filtro)) > 0


def destello(d, x, y, r):
    d.line((x - r, y, x + r, y), fill='#f2b45a')
    d.line((x, y - r, x, y + r), fill='#f2b45a')
    d.point((x, y), fill='#fff6d8')


def saturno():
    rgb, alfa = abrir('cuarto/media/saturno.webp')
    solido = filtrar(alfa > 128, ImageFilter.MinFilter(9)) & poligono(192, [(0, 34), (192, 34), (192, 164), (0, 164)])
    luz = np.clip(rgb.mean(-1) / 215, 0, 1)
    anillo = filtrar(rgb[..., 0] - rgb[..., 2] > 22, ImageFilter.MedianFilter(7))
    color = degradado(luz, '3d2447', '8a6596', 'd3a9c4', 'fff0e4')
    color[anillo] = degradado(np.clip(luz * 1.25, 0, 1), '5a2a1f', 'c46f35', 'f6bd62', 'ffedbc')[anillo]
    pieza = acabado(*girar(*recortar(color, solido), 7), 84)
    lienzo = Image.new('RGBA', (pieza.width + 4, pieza.height + 12))
    lienzo.paste(pieza, (2, 6))
    d = ImageDraw.Draw(lienzo)
    for x, y, r in ((12, 7, 3), (70, 5, 3), (78, pieza.height + 2, 2), (18, pieza.height + 5, 2)):
        destello(d, x, y, r)
    guardar(lienzo, 'saturno')


def boluda():
    rgb, alfa = abrir('cuarto/media/boluda.webp')
    luz = rgb.mean(-1) / 255
    color = degradado(luz, '2d1220', '9a6a74', 'fff3e0')
    lazo = rgb[..., 0] - rgb[..., 2] > 45
    color[lazo] = degradado(np.clip(luz * 1.4, 0, 1), '4a1230', 'c43a63', 'f58aa0')[lazo]
    # El dibujo ya trae su trazo: aquí no hace falta otro contorno.
    guardar(acabado(*girar(*recortar(color, alfa > 128), 5), 76, luz=.55, borde=False, colores=160), 'boluda')


def planeta():
    rgb, alfa = abrir('cuarto/media/planeta.webp')
    luz = np.clip(rgb.mean(-1) / 245, 0, 1)
    color = degradado(luz, '4b2442', '94506a', 'd98d84', 'f8c795', 'fff1d2')
    guardar(acabado(*recortar(color, alfa > 128), 74, luz=.8, borde=False), 'planeta')


def jeep(cuarto):
    rgb, _ = abrir('assets/gifs/camioneta-imagen.webp')
    luz = np.clip(rgb.mean(-1) / 240, 0, 1)
    cristal = poligono(192, [(63, 63), (71, 42), (142, 41), (138, 66)], [(147, 42), (162, 42), (162, 70), (147, 62)],
                       [(168, 43), (182, 44), (185, 66), (169, 67)])
    ruedas = poligono(192, (5, 116, 43, 149), (93, 101, 136, 159), (162, 86, 190, 137))
    bajos = poligono(192, [(8, 118), (106, 118), (108, 134), (82, 138), (20, 132)], [(130, 110), (172, 106), (172, 114), (134, 123)])
    parachoques = poligono(192, [(3, 110), (107, 111), (108, 124), (70, 128), (3, 122)])
    carroceria = poligono(192, [(17, 110), (18, 84), (22, 78), (50, 68), (58, 66), (56, 60), (62, 58), (68, 38), (120, 34),
                                (178, 35), (187, 46), (189, 84), (178, 82), (171, 92), (164, 113), (138, 120), (134, 106),
                                (126, 95), (116, 96), (109, 106), (90, 106), (88, 110)],
                          [(3, 93), (17, 86), (17, 109), (3, 108)])
    color = degradado(luz, '2d1624', '6b4650', 'b98e8a')
    color[carroceria] = degradado(luz ** 1.2, '1d2f3a', '3f7f7a', '8fc4a6', 'cfe3b8')[carroceria]
    color[parachoques] = degradado(luz ** 1.2, '34182a', '94676a', 'eec09a', 'ffe6c0')[parachoques]
    color[ruedas] = degradado(luz, '22101c', '4a2c3a', '8d6468', 'd8a88c')[ruedas]
    y, x = np.mgrid[:192, :192]
    reflejo = np.where(((x + y) % 46 < 15)[..., None], (255, 206, 140), (164, 92, 112)) * (.72 + .28 * luz)[..., None]
    color[cristal] = reflejo[cristal]
    solido = carroceria | cristal | ruedas | parachoques | bajos
    ys, xs = np.nonzero(solido)
    pieza = acabado(*recortar(color, solido), 74, colores=56)
    escala = 74 / (np.ptp(xs) + 1)
    d = ImageDraw.Draw(pieza)
    for fx, fy in ((24.5, 89.5), (81, 90)):
        cx, cy = round((fx - xs.min()) * escala) + 1, round((fy - ys.min()) * escala) + 1
        d.ellipse((cx - 2, cy - 2, cx + 2, cy + 3), fill='#f4a63a', outline='#3a1a24')
        d.rectangle((cx - 1, cy - 1, cx, cy), fill='#fff1b8')
    x, y = 1170, 852
    base = y + pieza.height * REJILLA
    situar('jeep', pieza, x, y)
    return sombra(cuarto, pieza, x, y, 6, 3, .34, (x - 4, base - 42, x + 238, base + 6))


def vinilo(cuarto):
    arte = np.asarray(Image.open(RAIZ / 'assets/once-once/portada.webp').convert('L').resize((62, 62), Image.Resampling.BOX)) / 255
    portada = Image.fromarray(degradado(np.clip((arte - .34) / .46, 0, 1), '3f2438', '6f4a58', 'ab7f74', 'e6bd92').astype('uint8'))
    d = ImageDraw.Draw(portada)
    # A este tamaño, Copito y la estrella fugaz se repasan a mano sobre el dibujo de Lenay.
    d.polygon([(2, 14), (6, 14), (23, 28), (20, 32)], fill='#e2a56a')
    d.polygon([(6, 17), (9, 18), (23, 29), (21, 31)], fill='#ffe3ad')
    d.polygon([(22, 23), (24, 28), (29, 30), (24, 32), (22, 37), (20, 32), (15, 30), (20, 28)], fill='#fff6d8')
    d.polygon([(0, 61), (14, 58), (30, 56), (44, 57), (61, 60), (61, 61)], fill='#43283a')
    gato = '#26121f'
    d.polygon([(26, 58), (26, 52), (28, 48), (31, 45), (35, 45), (36, 50), (36, 58)], fill=gato)
    d.polygon([(30, 42), (32, 41), (35, 39), (35, 46), (31, 46)], fill=gato)
    d.line((37, 58, 40, 56), fill=gato)
    d.point([(40, 55), (39, 54)], fill=gato)
    for x, y in ((23, 18), (52, 10), (48, 30), (55, 45), (8, 8)):
        d.line((x - 1, y, x + 1, y), fill='#ffe3ad')
        d.line((x, y - 1, x, y + 1), fill='#ffe3ad')
    # Funda con canto, disco asomando y una ligera inclinación contra la pared.
    n = 8
    lienzo = Image.new('RGB', (86 * n, 70 * n), '#e9c59c')
    mascara = Image.new('L', lienzo.size)
    dl, dm = ImageDraw.Draw(lienzo), ImageDraw.Draw(mascara)
    disco = (23 * n, 4 * n, 83 * n, 64 * n)
    dm.ellipse(disco, fill=255)
    dl.ellipse(disco, fill='#3a2038')
    cx, cy = 53 * n, 34 * n
    dl.polygon([(cx, cy), (81 * n, 14 * n), (84 * n, 24 * n)], fill='#7d4f70')
    for r in range(29, 14, -2):
        dl.ellipse((cx - r * n, cy - r * n, cx + r * n, cy + r * n), outline='#6b4461' if r % 4 == 1 else '#28142a', width=n)
    dm.rectangle((0, 0, 68 * n, 70 * n), fill=255)
    dl.rectangle((0, 0, 69 * n, 70 * n), fill='#2d1220')
    dl.rectangle((0, 0, 68 * n, 70 * n), fill='#f6dcb4')
    dl.rectangle((0, 0, n, 70 * n), fill='#b98468')
    lienzo.paste(portada.resize((62 * n, 62 * n), 0), (4 * n, 4 * n))
    pieza = acabado(*girar(np.asarray(lienzo).astype(float), np.asarray(mascara) > 0, 3), 76, luz=.7, colores=128)
    x, y = 738, 855 - pieza.height * REJILLA
    situar('vinilo', pieza, x, y)
    return sombra(cuarto, pieza, x, y, 15, 6, .38, (x - 6, 840, x + 222, 866))


def guitarra(cuarto):
    """La guitarra de purpurina de Lenay, que «rooftops» nombra en su letra."""
    rgb, _ = abrir('assets/gifs/guitarra-de-purpurina-imagen.webp')
    caja = poligono(256, (97, 118, 160, 186), (79, 148, 178, 234))
    mastil = poligono(256, [(122, 44), (135, 44), (136, 150), (121, 150)])
    pala = poligono(256, [(117, 27), (140, 27), (138, 51), (119, 51)])
    boca = poligono(256, (113, 134, 144, 158))
    aro = poligono(256, (110, 131, 147, 161)) & ~boca
    puente = poligono(256, [(107, 190), (149, 190), (151, 198), (105, 198)])
    suave = np.asarray(Image.fromarray(rgb.astype('uint8')).filter(ImageFilter.GaussianBlur(2))).mean(-1) / 255
    y, x = np.mgrid[:256, :256]
    curva = np.clip(1 - np.hypot((x - 142) / 62, (y - 176) / 74) * .55, 0, 1)
    color = rgb.copy()
    color[caja] = degradado(np.clip(suave * .35 + curva * .75, 0, 1), '7a2b4a', 'c95c78', 'f29a9a', 'ffd2b4')[caja]
    color[caja & (rgb.min(-1) > 212)] = (255, 236, 206)
    color[aro] = (240, 178, 96)
    color[boca] = (58, 24, 38)
    color[mastil] = (112, 56, 44)
    color[mastil & ((y - 44) % 13 < 3)] = (214, 150, 96)
    color[pala] = (134, 66, 46)
    color[puente] = (84, 36, 40)
    cuerdas = np.isin(x, (125, 126, 131, 132)) & (y > 50) & (y < 192)
    color[cuerdas] = color[cuerdas] * .6 + np.array([255, 222, 170]) * .4
    solido = caja | mastil | pala
    # El aro lateral de la caja da grosor hacia abajo.
    canto = vecino(caja, 7, -5) & ~solido
    color[canto] = (110, 40, 60)
    pieza = acabado(*girar(*recortar(color, solido | canto), 11), 44, colores=48)
    x, y = 590, 858 - pieza.height * REJILLA
    situar('guitarra', pieza, x, y)
    return sombra(cuarto, pieza, x, y, 15, 6, .38, (x + 6, 842, x + 122, 868))


def detalles(cuarto):
    """El cuaderno y el chocolate caliente de «rooftops», pintados en la escena."""
    n = 8
    lienzo = Image.new('RGB', (21 * n, 27 * n), '#8a62a0')
    d = ImageDraw.Draw(lienzo)
    d.rectangle((0, 0, 3 * n, 27 * n), fill='#5e3d78')
    d.rectangle((7 * n, 5 * n, 17 * n, 12 * n), fill='#f3d3a4')
    d.rectangle((9 * n, 7 * n, 15 * n, 8 * n - 1), fill='#a56a62')
    d.rectangle((9 * n, 9 * n, 13 * n, 10 * n - 1), fill='#a56a62')
    d.rectangle((19 * n, 0, 21 * n, 27 * n), fill='#f0d2a8')
    cuaderno = acabado(*girar(np.asarray(lienzo).astype(float), np.ones((27 * n, 21 * n), bool), -6), 22, luz=.8)
    d = ImageDraw.Draw(cuaderno)
    for k in range(5, cuaderno.height - 4, 4):
        d.line((1, k, 3, k), fill='#f0b45c')
        d.point((1, k + 1), fill='#7a4224')
    x, y = 1026, 852 - cuaderno.height * REJILLA
    cuarto = sombra(cuarto, cuaderno, x, y, 9, 5, .38, (x, 842, x + 74, 861))
    cuarto.paste(ampliar(cuaderno), (x, y), ampliar(cuaderno))
    # Taza en el borde de la mesa, con el mismo barro crema del jarrón.
    lienzo = Image.new('RGB', (24 * n, 19 * n), '#eab98c')
    mascara = Image.new('L', lienzo.size)
    d, dm = ImageDraw.Draw(lienzo), ImageDraw.Draw(mascara)
    dm.ellipse((0, 5 * n, 9 * n, 14 * n), outline=255, width=2 * n)
    d.ellipse((0, 5 * n, 9 * n, 14 * n), outline='#d99a72', width=2 * n)
    cuerpo = [(5 * n, 3 * n), (23 * n, 3 * n), (22 * n, 14 * n), (19 * n, 18 * n), (9 * n, 18 * n), (6 * n, 14 * n)]
    dm.polygon(cuerpo, fill=255)
    dm.ellipse((5 * n, 0, 23 * n, 6 * n), fill=255)
    d.polygon(cuerpo, fill='#f4cfa0')
    d.polygon([(5 * n, 3 * n), (10 * n, 3 * n), (11 * n, 18 * n), (9 * n, 18 * n), (6 * n, 14 * n)], fill='#cf9272')
    d.ellipse((5 * n, 0, 23 * n, 6 * n), fill='#ffe6bc')
    d.ellipse((7 * n, n, 21 * n, 5 * n), fill='#6a3226')
    d.ellipse((12 * n, 2 * n, 17 * n, 4 * n), fill='#b06a48')
    corazon = [(13, 9), (14, 8), (15, 9), (16, 8), (17, 9), (17, 11), (15, 13), (13, 11)]
    d.polygon([(a * n, b * n) for a, b in corazon], fill='#c23f5f')
    taza = acabado(np.asarray(lienzo).astype(float), np.asarray(mascara) > 0, 19, luz=.55)
    x, y = 1097, 704 - taza.height * REJILLA
    cuarto = sombra(cuarto, taza, x, y, 6, 2, .3, (x + 9, 694, x + 66, 711))
    cuarto.paste(ampliar(taza), (x, y), ampliar(taza))
    return cuarto


def icono_ventana(cuarto):
    """La ventana entera para su ficha: arco, contraventanas y alféizar, sin el espejo que la tapa en la escena."""
    a = np.asarray(cuarto).copy()
    y, x = np.mgrid[:a.shape[0], :a.shape[1]]
    # Donde estaba el espejo se pinta un seto: hojas en matas, claras arriba y oscuras abajo.
    azar = np.random.default_rng(11)
    seto = Image.new('RGB', (512, 342), '#5a3524')
    hoja = ImageDraw.Draw(seto)
    tonos = ('#5a3524', '#74492a', '#8f6430', '#ad7f3a', '#cd9d4a', '#e8c06a')
    matas = [(cx, cy, r) for cy, r in ((142, 13), (150, 14), (159, 15), (168, 16), (177, 16)) for cx in range(362 + cy % 9, 456, 11)]
    for cx, cy, r in matas:
        cx, cy = cx + azar.integers(-3, 4), cy + azar.integers(-2, 3)
        hoja.ellipse((cx - r / 2, cy - r / 3, cx + r / 2, cy + r / 2), fill=tonos[0])
        for _ in range(46):
            dx, dy = azar.normal(0, r / 4.4), azar.normal(0, r / 5)
            tono = np.clip(round(2.6 - dy * .75 + dx * .18 + azar.normal(0, .6)), 0, 5)
            hoja.rectangle((cx + dx, cy + dy, cx + dx + 1, cy + dy + azar.integers(0, 2)), fill=tonos[tono])
    seto = np.asarray(seto.resize(cuarto.size, 0))
    borde = 420 - 9 * np.sin(x / 17) - 5 * np.sin(x / 7.3)
    espejo = (np.hypot((x - 1212) / 134, (y - 538) / 132) < 1) | ((np.abs(x - 1212) < 152) & (np.abs(y - 538) < 22))
    hueco = (x > 1104) & (y < 546) & (espejo | ((y > borde) & (x < 1300) & (y > 408)))
    a[hueco] = seto[hueco]
    marco = espejo & (x <= 1104) & (y < 546)
    a[marco] = a[(y - 62)[marco], x[marco]]
    repisa = (y >= 546) & (y < 580) & ((x < 1390) | (x > 1476))
    fila = cuarto.crop((1400, 546, 1470, 580)).resize((1, 34), Image.Resampling.BOX)
    grano = azar.normal(0, 5, (342, 512)).repeat(3, 0).repeat(3, 1)[:1024, :1536]
    a[repisa] = (np.asarray(fila)[(y - 546)[repisa], 0] + grano[repisa][:, None]).clip(0, 255)
    forma = Image.new('L', cuarto.size)
    d = ImageDraw.Draw(forma)
    d.polygon([(991, 72), (1000, 66), (1024, 70), (1056, 86), (1078, 100), (1092, 72), (1124, 46), (1166, 28), (1214, 16),
               (1264, 12), (1316, 15), (1366, 26), (1410, 46), (1444, 70), (1460, 84), (1484, 60), (1512, 44), (1528, 44),
               (1530, 580), (984, 580), (984, 546), (991, 540)], fill=255)
    icono = Image.fromarray(a).convert('RGBA')
    icono.putalpha(forma)
    icono = icono.crop((974, 4, 1536, 584))
    lienzo = Image.new('RGBA', (580, 580))
    lienzo.paste(icono, (9, 0))
    lienzo.resize((290, 290), Image.Resampling.LANCZOS).save(MEDIA / 'ventana-icono.png', optimize=True)


# Enredaderas que se mecen: x, y, ancho y alto en el cuarto. cuarto/vida.js usa las mismas medidas.
PLANTAS = [(924, 588, 105, 192), (72, 306, 141, 156)]


def plantas(cuarto):
    """Separa cada enredadera de su pared. Arriba queda la pared limpia y debajo, las hojas recortadas."""
    a = np.asarray(cuarto).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    luz = a.mean(-1)
    verde = (g > r * .69) & (g > b * 1.55)
    hoja = filtrar(filtrar(verde, ImageFilter.MedianFilter(5)), ImageFilter.MaxFilter(3))
    cerca = filtrar(hoja, ImageFilter.MaxFilter(9))
    mascara = hoja | (cerca & (luz < 88)) | (filtrar(hoja, ImageFilter.MaxFilter(5)) & (luz < 112))
    mascara = filtrar(mascara, ImageFilter.MedianFilter(3))
    # Una flor del jarrón asoma entre las hojas y se queda quieta.
    mascara[430:462, 108:213] = False
    tira = Image.new('RGBA', (sum(w for _, _, w, _ in PLANTAS), 2 * max(h for *_, h in PLANTAS)))
    alto, izquierda = tira.height // 2, 0
    azar = np.random.default_rng(5)
    for x, y, w, h in PLANTAS:
        zona = np.s_[y:y + h, x:x + w]
        m = mascara[zona]
        tapado = filtrar(m, ImageFilter.MaxFilter(5))
        # La pared se rellena de fuera hacia dentro con la media de sus vecinos y recupera su grano.
        fondo, falta = a[zona].copy(), tapado.copy()
        while falta.any():
            suma, cuenta = np.zeros_like(fondo), np.zeros(falta.shape)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                sabe = vecino(~falta, dy, dx)
                suma += np.stack([vecino(fondo[..., k], dy, dx) for k in range(3)], -1) * sabe[..., None]
                cuenta += sabe
            listo = falta & (cuenta > 0)
            if not listo.any():
                break
            fondo[listo] = suma[listo] / cuenta[listo][:, None]
            falta &= ~listo
        grano = azar.normal(0, 6, (h // 3 + 1, w // 3 + 1)).repeat(3, 0).repeat(3, 1)[:h, :w]
        fondo[tapado] += grano[tapado][:, None]
        limpio = np.dstack([fondo, tapado * 255]).clip(0, 255).astype('uint8')
        planta = np.dstack([a[zona], m * 255]).astype('uint8')
        tira.paste(Image.fromarray(limpio, 'RGBA'), (izquierda, 0))
        tira.paste(Image.fromarray(planta, 'RGBA'), (izquierda, alto))
        izquierda += w
    tira.save(MEDIA / 'plantas.webp', quality=86, method=6, exact=False)
    return tira


def guardar_cuarto(cuarto):
    cuarto.save(RAIZ / 'assets/cuarto-pixel.webp', quality=88, method=6)
    cuarto.resize((768, 512), Image.Resampling.LANCZOS).save(RAIZ / 'assets/cuarto-pixel-768.webp', quality=88, method=6)
    puerta = cuarto.crop((885, 0, 1510, 1010)).resize((272, 440), Image.Resampling.LANCZOS)
    puerta.save(RAIZ / 'juego/assets/cuarto-puerta.webp', quality=86, method=6)


if __name__ == '__main__':
    escena = ventana(sys.argv[1])
    for pintar in (guitarra, vinilo, jeep, detalles):
        escena = pintar(escena)
    guardar_cuarto(escena)
    icono_ventana(escena)
    plantas(escena)
    for pintar in (saturno, boluda, planeta):
        pintar()
