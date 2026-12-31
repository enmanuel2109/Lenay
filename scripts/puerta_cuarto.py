"""Pinta la entrada del cuarto de Copito: el rellano, la hoja de la puerta y las once cintas del arco.

Todo se guarda a tamaño de celda (1 px = 3 px del cuarto) y cuarto/puerta.js lo monta en un lienzo.
Usa las flores, el jarrón y la textura del propio cuarto, y las herramientas de objetos_cuarto.py.

Uso: python3 scripts/puerta_cuarto.py CUARTO_ORIGINAL.webp
"""
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from objetos_cuarto import BAYER, MEDIA, RAIZ, degradado, filtrar, vecino

ANCHO, ALTO = 368, 270
CENTRO, ARRANQUE, SUELO = 184, 112, 230
DENTRO, FUERA = 44, 72
CONTORNO = (45, 18, 32)
azar = np.random.default_rng(1111)


def mayores(mascara, minimo):
    """Quita los trozos sueltos más pequeños que `minimo`."""
    queda, visto = mascara.copy(), ~mascara
    for y0, x0 in zip(*np.nonzero(mascara)):
        if visto[y0, x0]:
            continue
        trozo, cola = [], deque([(y0, x0)])
        visto[y0, x0] = True
        while cola:
            y, x = cola.popleft()
            trozo.append((y, x))
            for v, w in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= v < mascara.shape[0] and 0 <= w < mascara.shape[1] and not visto[v, w]:
                    visto[v, w] = True
                    cola.append((v, w))
        if len(trozo) < minimo:
            queda[tuple(np.transpose(trozo))] = False
    return queda


def reducir(cuarto, caja, mascara):
    """Pasa una pieza a celdas sin que se cuele el fondo por el canto."""
    zona = np.asarray(cuarto.crop(caja)).astype(float)
    ancho, alto = (caja[2] - caja[0]) // 3, (caja[3] - caja[1]) // 3
    capas = [zona[..., k] * mascara for k in range(3)] + [mascara * 255.]
    p = np.stack([np.asarray(Image.fromarray(c.astype('uint8')).resize((ancho, alto), Image.Resampling.BOX)) for c in capas], -1).astype(float)
    return p[..., :3] / np.maximum(p[..., 3:] / 255, .01), p[..., 3] > 118


def recortar_objeto(cuarto, caja, umbral=84):
    """Saca un objeto por su contorno oscuro: lo que no se alcanza desde fuera es suyo."""
    muro = np.asarray(cuarto.crop(caja)).astype(float).mean(-1) < umbral
    alto, ancho = muro.shape
    visto = np.zeros_like(muro)
    cola = deque([(y, x) for y in range(alto) for x in (0, ancho - 1)] + [(0, x) for x in range(ancho)])
    while cola:
        y, x = cola.popleft()
        if 0 <= y < alto and 0 <= x < ancho and not visto[y, x] and not muro[y, x]:
            visto[y, x] = True
            cola += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    return reducir(cuarto, caja, mayores(~visto, 400))


def flores(cuarto, caja, minimo=900):
    """La buganvilla y sus hojas, separadas por color."""
    p = np.asarray(cuarto.crop(caja)).astype(float)
    r, g, b = p[..., 0], p[..., 1], p[..., 2]
    m = ((g > r * .69) & (g > b * 1.5)) | ((b - g > 14) & (r - g > 74) & (r > 118)) | ((g > r * .69) & (r > 200) & (b < 120))
    m = filtrar(filtrar(m, ImageFilter.MedianFilter(5)), ImageFilter.MaxFilter(3))
    m |= filtrar(m, ImageFilter.MaxFilter(9)) & (p.mean(-1) < 96)
    m = filtrar(filtrar(m, ImageFilter.MaxFilter(5)), ImageFilter.MinFilter(5))
    # Entre hojas y pétalos asoma la pared del cuarto, más rojiza: esos huecos se quedan vacíos.
    muro = (np.abs(b - g) < 34) & (g < r * .68) & (p.mean(-1) > 84) & (r - g < 92)
    m &= ~filtrar(mayores(filtrar(muro, ImageFilter.MinFilter(3)), 20), ImageFilter.MaxFilter(5))
    return reducir(cuarto, caja, mayores(m, minimo))


def pegar(lienzo, pieza, mascara, x, y, tinte=(1, 1, 1)):
    alto, ancho = mascara.shape
    y0, x0 = max(0, -y), max(0, -x)
    y1, x1 = min(alto, ALTO - y), min(ancho, ANCHO - x)
    zona = np.s_[y + y0:y + y1, x + x0:x + x1]
    m = mascara[y0:y1, x0:x1]
    lienzo[zona][m] = (pieza[y0:y1, x0:x1] * np.array(tinte))[m]


def camino(s):
    """Punto y giro del arco para la cinta `s` (0 a 10): dos en las jambas y nueve en la curva."""
    radio = (DENTRO + FUERA) / 2
    paso = 19.2
    recto = 10 * paso / 2 - np.pi * radio / 2
    largo = s * paso - recto
    if largo < 0:
        return CENTRO - radio, ARRANQUE - largo, -90
    if largo > np.pi * radio:
        return CENTRO + radio, ARRANQUE + largo - np.pi * radio, 90
    a = largo / radio
    return CENTRO - np.cos(a) * radio, ARRANQUE - np.sin(a) * radio, np.degrees(a) - 90


def nube(radio):
    """Ruido suave de media 0 y desviación 1 que no se repite en todo el lienzo."""
    m = int(radio * 3) + 2
    n = azar.normal(size=(ALTO + 2 * m, ANCHO + 2 * m))
    k = np.exp(-np.arange(-m, m + 1) ** 2 / (2 * radio ** 2))
    n = np.apply_along_axis(np.convolve, 0, n, k, 'valid')
    n = np.apply_along_axis(np.convolve, 1, n, k, 'valid')[:ALTO, :ANCHO]
    return (n - n.mean()) / n.std()


def revoco():
    """Pinceladas cortas del revoco, como las de la pared del cuarto: un trazo oscuro con su filo de luz."""
    g = np.zeros((ALTO + 4, ANCHO + 8))
    for _ in range(ANCHO * ALTO // 34):
        y, x = azar.integers(1, ALTO + 1), azar.integers(0, ANCHO)
        largo, fuerza, sube = azar.integers(2, 5), azar.uniform(5, 12), azar.integers(-1, 2)
        for k in range(largo):
            v = y + (sube if k > largo // 2 else 0)
            g[v, x + k] = -fuerza
            if azar.random() < .55:
                g[v + 1, x + k] = fuerza * .7
    return g[1:ALTO + 1, 2:ANCHO + 2]


def rellano(cuarto):
    y, x = np.mgrid[:ALTO, :ANCHO].astype(float)
    trama = BAYER[y.astype(int) % 4, x.astype(int) % 4]
    grano = nube(.55) * 2.1
    # Pared al anochecer, más clara alrededor de la puerta. El revoco se pinta entero: sin copiar ni repetir trozos.
    cerca = 1 - np.hypot((x - CENTRO) / 205, (y - 120) / 175)
    manchas = nube(15) * .022 + nube(5) * .014 + nube(1.5) * .016 + nube(.6) * .02
    tono = np.clip(np.round((cerca * 1.05 + .075 + manchas) * 22) / 22, 0, 1)
    a = degradado(tono, '4e2a55', '75395f', 'a5526a', 'd07766', 'ea9a72') + revoco()[..., None]
    # Zócalo y suelo de barro en perspectiva, como los del cuarto.
    zocalo = (y >= SUELO - 13) & (y < SUELO)
    a[zocalo] *= (.84, .74, .84)
    a[(y >= SUELO - 14) & (y < SUELO - 13)] = (226, 138, 112)
    a[(y >= SUELO - 1) & (y < SUELO)] = CONTORNO
    piso = y >= SUELO
    hondo = np.clip((y - SUELO) / (ALTO - SUELO), 0, 1)
    fuga = (x - CENTRO) / (1 + hondo * 1.25)
    fila = np.floor(np.log1p(hondo * 3.2) * 3.1)
    columna = np.floor(fuga / 21 + (fila % 2) * .5)
    clave = (np.sin(fila * 12.9 + columna * 78.2) * 43758.5) % 1
    barro = degradado(np.clip(.36 + clave * .34 - np.abs(x - CENTRO) / 620 + trama * .1, 0, 1), '6b2c2e', '9c4532', 'c4633a', 'e0854c') + grano[..., None] * 1.8
    a[piso] = barro[piso]
    junta = piso & ((fila != np.floor(np.log1p(np.clip((y - 1 - SUELO) / (ALTO - SUELO), 0, 1) * 3.2) * 3.1))
                    | (columna != np.floor((x - 1 - CENTRO) / (1 + hondo * 1.25) / 21 + (fila % 2) * .5)))
    # Las juntas casi tumbadas necesitan también la comparación en vertical para no salir a puntos.
    junta |= piso & (y > SUELO) & (fila == np.roll(fila, 1, 0)) & (columna != np.roll(columna, 1, 0))
    a[junta] = (86, 34, 40)

    # Felpudo con la alfombra del cuarto.
    tapiz = np.asarray(cuarto.crop((520, 905, 1000, 995)).resize((160, 30), Image.Resampling.BOX)).astype(float)
    for fy in range(SUELO + 9, SUELO + 31):
        t = (fy - SUELO - 9) / 21
        medio = int(47 + t * 9)
        for fx in range(CENTRO - medio, CENTRO + medio):
            borde = min(fx - CENTRO + medio, CENTRO + medio - 1 - fx, fy - SUELO - 9, SUELO + 30 - fy)
            a[fy, fx] = CONTORNO if borde == 0 else (246, 208, 158) if borde in (2, 3) and (fx + fy) % 5 else tapiz[fy % 30, fx % 160] * (.95 if borde else .7)

    # Arco de piedra con los once huecos.
    d = np.hypot(x - CENTRO, y - ARRANQUE)
    anillo = ((y < ARRANQUE) & (d >= DENTRO) & (d < FUERA)) | ((y >= ARRANQUE) & (y < SUELO) & (np.abs(x - CENTRO + .5) >= DENTRO) & (np.abs(x - CENTRO + .5) < FUERA))
    angulo = np.degrees(np.arctan2(ARRANQUE - y, x - CENTRO))
    piedra = np.where(y < ARRANQUE, np.floor((angulo + 6.3) / 18.95), 20 + np.floor((y - ARRANQUE) / 19.6) + 10 * (x > CENTRO))
    luz = .56 + .2 * (x - CENTRO) / FUERA + ((np.sin(piedra * 51.3) * 9631.7) % 1) * .16 + trama * .08
    luz += np.where(np.abs(d - FUERA + 2) < 1.6, .16, 0) * (y < ARRANQUE)
    roca = degradado(np.clip(luz, 0, 1), '8f4a63', 'c9786f', 'f0ab86', 'ffd9a8') + grano[..., None] * 1.4
    a[anillo] = roca[anillo]
    filo = anillo & ((piedra != np.where(np.roll(y, 1, 0) < ARRANQUE, np.roll(piedra, 1, 0), np.roll(piedra, 1, 0))) | (piedra != np.roll(piedra, 1, 1)))
    a[filo] = (128, 58, 78)
    contorno = ~anillo & (vecino(anillo, 1, 0) | vecino(anillo, -1, 0) | vecino(anillo, 0, 1) | vecino(anillo, 0, -1)) & (y < SUELO)
    # Sombra del arco sobre la pared, hacia la derecha como en el cuarto.
    caida = (vecino(anillo, 4, 5) | vecino(anillo, 2, 3)) & ~anillo & (y < SUELO) & ((d > FUERA - 1) | (y >= ARRANQUE)) & (np.abs(x - CENTRO) > DENTRO + 2)
    a[caida] *= (.66, .58, .72)
    a[contorno] = CONTORNO
    # Umbral.
    for k, color in enumerate(((255, 214, 164), (230, 160, 120), (178, 98, 96), CONTORNO)):
        a[SUELO + k, CENTRO - FUERA - 5:CENTRO + FUERA + 5] = color
    a[SUELO:SUELO + 4, [CENTRO - FUERA - 5, CENTRO + FUERA + 4]] = CONTORNO

    huecos = Image.fromarray(a.clip(0, 255).astype('uint8'))
    for s in range(11):
        cx, cy, giro = camino(s)
        forma = cajita(giro, 18, 13)
        alto, ancho = forma.shape
        px, py = round(cx - ancho / 2), round(cy - alto / 2)
        z = np.asarray(huecos).copy()
        zona = z[py:py + alto, px:px + ancho]
        claro = vecino(forma, 1, 0) & ~forma | vecino(forma, 0, 1) & ~forma
        zona[claro] = (255, 222, 178)
        zona[forma] = (84, 38, 62)
        hondo2 = forma & vecino(forma, 1, 1)
        zona[hondo2] = (56, 24, 46)
        huecos = Image.fromarray(z)
    a = np.asarray(huecos).astype(float).copy()

    # Buganvilla por las esquinas y jarrón junto a la puerta, sacados del cuarto.
    rama, m = flores(cuarto, (717, 0, 1002, 390))
    # El celo del cuadro cae dentro del recorte y no es una flor.
    m[77:, :50] = False
    pegar(a, rama[:, ::-1], m[:, ::-1], -6, -8, (.9, .84, .95))
    pegar(a, rama, m, ANCHO - 84, -22, (.9, .84, .95))
    jarron, mj = recortar_objeto(cuarto, (42, 438, 192, 660))
    ramo, mr = flores(cuarto, (42, 438, 192, 567), 60)
    # Punta de una hoja de la estantería y resto del mueble, que asoman en el recorte.
    mr[:7, :24] = False
    mj[68:, :16] = False
    fondo = np.zeros((ALTO, ANCHO), bool)
    fondo[SUELO + 6:SUELO + 13, 40:92] = np.hypot(*np.meshgrid(np.linspace(-1, 1, 52), np.linspace(-1, 1, 7))) < 1
    a[fondo] *= (.62, .54, .68)
    pegar(a, ramo, mr, 38, SUELO + 10 - mj.shape[0], (1, .92, 1))
    pegar(a, jarron, mj, 38, SUELO + 10 - mj.shape[0], (.93, .87, .95))
    return Image.fromarray(a.clip(0, 255).astype('uint8'))


def cajita(giro, ancho, alto):
    lado, n = 26, 8
    m = Image.new('L', (lado * n, lado * n))
    c = lado * n / 2
    ImageDraw.Draw(m).rounded_rectangle((c - ancho * n / 2, c - alto * n / 2, c + ancho * n / 2, c + alto * n / 2), 1.6 * n, fill=255)
    return np.asarray(m.rotate(-giro, Image.Resampling.BICUBIC).resize((lado, lado), Image.Resampling.BOX)) > 120


def cintas():
    """Once casetes, cada uno girado para su piedra y con su color."""
    colores = ('#ff8fbf', '#ffb27a', '#ffd76a', '#9fe0b4', '#8fd6ee', '#b9a2ff', '#ff9ea1', '#ffc48a', '#a8e6d0', '#a9b8ff', '#fff0b8')
    lado, n = 26, 12
    tira = Image.new('RGBA', (lado * 11, lado))
    for s, color in enumerate(colores):
        i = Image.new('RGBA', (lado * n, lado * n))
        d = ImageDraw.Draw(i)
        c = lado * n / 2
        caja = lambda x0, y0, x1, y1, d=d, c=c, **k: d.rounded_rectangle((c + x0 * n, c + y0 * n, c + x1 * n, c + y1 * n), k.pop('r', .5) * n, **k)
        caja(-9, -6.5, 9, 6.5, r=1.6, fill='#2d1220')
        caja(-8, -5.5, 8, 5.5, r=1.1, fill='#fff3dd')
        caja(-8, 3.4, 8, 5.5, r=.6, fill='#e2b99a')
        caja(-6.6, -4.4, 6.6, 2.6, fill=color)
        caja(-6.6, -4.4, 6.6, -3.2, r=.3, fill='#fffaf0')
        caja(-5, -1.9, 5, 1.9, r=1.8, fill='#3b1a33')
        for x in (-3, 3):
            d.ellipse((c + (x - 1.5) * n, c - 1.5 * n, c + (x + 1.5) * n, c + 1.5 * n), fill='#fff6e4')
            d.ellipse((c + (x - .55) * n, c - .55 * n, c + (x + .55) * n, c + .55 * n), fill='#8c3b62')
        i = i.rotate(-camino(s)[2], Image.Resampling.BICUBIC)
        p = np.asarray(i).astype(float)
        p[..., :3] *= p[..., 3:] / 255
        q = np.stack([np.asarray(Image.fromarray(p[..., k].astype('uint8')).resize((lado, lado), Image.Resampling.BOX)) for k in range(4)], -1).astype(float)
        q[..., :3] /= np.maximum(q[..., 3:] / 255, .01)
        q[..., 3] = np.where(q[..., 3] > 120, 255, 0)
        tira.paste(Image.fromarray(q.clip(0, 255).astype('uint8'), 'RGBA'), (s * lado, 0))
    tira.save(MEDIA / 'cintas.webp', lossless=True)


def hoja():
    """La puerta del juego, pasada a píxel: madera ciruela, dos cristales, corazón y pomo dorado."""
    ancho, alto = DENTRO * 2, SUELO - ARRANQUE + DENTRO
    y, x = np.mgrid[:alto, :ancho].astype(float)
    forma = (y >= DENTRO) | (np.hypot(x - DENTRO + .5, y - DENTRO) < DENTRO)
    trama = BAYER[y.astype(int) % 4, x.astype(int) % 4]
    tabla = np.floor(x / 11)
    veta = np.sin(y * .32 + tabla * 2.4 + 2.2 * np.sin(y * .045 + tabla)) * .05 + ((np.sin(tabla * 37.7) * 951.3) % 1) * .1
    luz = .4 + .16 * x / ancho - .1 * y / alto + veta + trama * .07
    a = degradado(np.clip(luz, 0, 1), '3f1a3c', '6d2f5c', '9a4a7c', 'c9739b')
    a[(x % 11 < 1)] = (62, 26, 56)
    # Marco de la hoja.
    dentro = filtrar(forma, ImageFilter.MinFilter(11)) & (y < alto - 6)
    marco = forma & ~dentro
    a[marco] = degradado(np.clip(luz + .2, 0, 1), '54234c', '8a3f70', 'b9628f', 'e595b0')[marco]
    a[dentro & ~filtrar(dentro, ImageFilter.MinFilter(3))] = (54, 22, 48)

    def panel(m, cristal):
        if cristal:
            brillo = ((x + y * .8) % 34 < 8) * .2
            a[m] = degradado(np.clip(.34 + (1 - y / 100) * .3 + brillo + trama * .1, 0, 1), '4b2f73', '8a63a8', 'd59fc4', 'ffd9b0')[m]
        else:
            a[m] = degradado(np.clip(luz + .08, 0, 1), '4a1f45', '7a3766', 'a65685', 'd486a6')[m]
        a[m & ~filtrar(m, ImageFilter.MinFilter(3))] = (54, 22, 48)
        a[vecino(m, 1, 0) & ~m & dentro] = (222, 142, 172)

    for lado in (-1, 1):
        cx = DENTRO + lado * 16.5
        arco = (np.abs(x - cx + .5) < 12) & (y >= 34) & (y < 88)
        arco &= np.hypot(x - DENTRO + .5, y - DENTRO) < DENTRO - 8 + (y >= DENTRO) * 99
        techo = np.hypot((x - cx + .5) / 12, (y - 34) / 16) < 1
        panel(arco | (techo & (y < 34)), True)
        panel((np.abs(x - cx + .5) < 12) & (y >= 100) & (y < 146), False)
        a[(np.abs(x - cx + .5) < 11) & (y == 61)] = (70, 30, 62)
    # Corazón y pomo.
    pinta = Image.fromarray(a.clip(0, 255).astype('uint8'))
    d = ImageDraw.Draw(pinta)
    dibujo = ('.##.##.', '#######', '#######', '.#####.', '..###..', '...#...')
    for fila, linea in enumerate(dibujo):
        for col, c in enumerate(linea):
            if c == '#':
                d.point((DENTRO - 4 + col, 90 + fila), fill='#ff8dba' if fila + col > 2 else '#ffd3e4')
    d.ellipse((ancho - 14, 92, ancho - 8, 98), fill='#f2b04c', outline='#4a1f1d')
    d.point([(ancho - 12, 94), (ancho - 11, 94), (ancho - 12, 95)], fill='#fff3c4')
    d.rectangle((ancho - 12, 101, ancho - 10, 104), fill='#2d1220')
    for by in (52, 128):
        d.rectangle((0, by, 9, by + 3), fill='#d9923a', outline='#4a1f1d')
        d.point((7, by + 1), fill='#fff0b8')
    a = np.asarray(pinta).astype(float)
    borde = forma & ~filtrar(np.pad(forma, 1), ImageFilter.MinFilter(3))[1:-1, 1:-1]
    a = a.copy()
    a[borde] = CONTORNO
    Image.fromarray(np.dstack([a, forma * 255]).clip(0, 255).astype('uint8'), 'RGBA').save(MEDIA / 'puerta-hoja.webp', lossless=True)


if __name__ == '__main__':
    original = Image.open(sys.argv[1]).convert('RGB')
    rellano(original).save(MEDIA / 'puerta.webp', quality=94, method=6)
    cintas()
    hoja()
    print([tuple(round(float(v), 1) for v in camino(s)[:2]) for s in range(11)])
