"""Comprueba los recursos locales que publica GitHub Pages."""

from base64 import b64encode
from collections import Counter
from functools import cache
from hashlib import sha1, sha384
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import parse_qs, unquote, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
BASE_URL = 'https://lenay-music.com/'
PAGES = ('index.html', *(f'{folder}/index.html' for folder in ('boluda', 'cuarto', 'decora', 'juego', 'postales', 'progreso', 'privacidad', 'cookies', 'aviso-legal')))
CSS_URL = re.compile(r'''url\(\s*["']?([^\s"')]+)["']?\s*\)''')
JS_URL = re.compile(r'''(?:\bimport\s*(?:\(\s*)?|\bfrom\s+|\bnew URL\(\s*)["'](\.{1,2}/[^"'\n]+)["']''')


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = Counter()
        self.references = []
        self.labels = []
        self.canonicals = []
        self.images_without_alt = []
        self.content_security_policies = []

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if 'id' in attrs:
            self.ids[attrs['id']] += 1
        for attribute in ('src', 'href', 'poster', 'data-animation'):
            if attrs.get(attribute):
                self.references.append((attrs[attribute], attrs.get('integrity') if attribute == 'src' else None))
        for entry in attrs.get('srcset', '').split(','):
            fields = entry.split()
            if fields:
                self.references.append((fields[0], None))
        for attribute in ('aria-labelledby', 'aria-describedby', 'aria-controls', 'for'):
            if attrs.get(attribute):
                self.labels.extend(attrs[attribute].split())
        if tag == 'link' and attrs.get('rel') == 'canonical':
            self.canonicals.append(attrs.get('href'))
        if tag == 'meta' and attrs.get('http-equiv', '').lower() == 'content-security-policy':
            self.content_security_policies.append(attrs.get('content', ''))
        if tag == 'img' and 'alt' not in attrs:
            self.images_without_alt.append(attrs.get('src') or f'línea {self.getpos()[0]}')


@cache
def read_page(path):
    page = Page()
    page.feed(path.read_text(encoding='utf-8'))
    page.close()
    return page


@cache
def asset_version(path):
    data = path.read_bytes()
    return sha1(f'blob {len(data)}\0'.encode() + data).hexdigest()[:12]


def local_file(source, url):
    path = unquote(url.path)
    if path.startswith('/'):
        asset = (ROOT / path.lstrip('/')).resolve()
    else:
        asset = (source.parent / path).resolve() if path else source
    if not asset.is_relative_to(ROOT):
        raise ValueError('Ruta fuera de la raíz del proyecto')
    if asset.is_dir():
        asset /= 'index.html'
    if not asset.is_file():
        raise ValueError('Archivo inexistente')
    return asset


def check_references(source, references, *, versioned):
    for reference, integrity in dict.fromkeys(references):
        url = urlsplit(reference)
        if url.scheme or url.netloc:
            continue
        try:
            asset = local_file(source, url)
        except ValueError as error:
            yield f'{error}: {reference}'
            continue
        if url.fragment and asset.suffix == '.html' and unquote(url.fragment) not in read_page(asset).ids:
            yield f'Destino de navegación inexistente: {reference}'
        version = parse_qs(url.query, keep_blank_values=True).get('v')
        if version is not None or asset.suffix == '.css' or (versioned and asset.suffix == '.js' and not integrity):
            expected = asset_version(asset)
            if version != [expected]:
                yield f'Actualiza {reference.split("?", 1)[0]}?v={expected}'
        if integrity is not None:
            expected = 'sha384-' + b64encode(sha384(asset.read_bytes()).digest()).decode('ascii')
            if expected not in integrity.split():
                yield f'La integridad no coincide con {reference}'


def check_page(path, *, indexed=True):
    page = read_page(path)
    yield from (f'ID duplicado: {id}' for id, count in page.ids.items() if count > 1)
    yield from (f'Referencia de accesibilidad inexistente: {id}' for id in set(page.labels) if id not in page.ids)
    yield from (f'Imagen sin atributo alt: {image}' for image in page.images_without_alt)
    if len(page.content_security_policies) != 1 or "default-src 'none'" not in page.content_security_policies[0]:
        yield 'Falta una política de seguridad de contenido con bloqueo por defecto.'
    if indexed:
        canonical = canonical_url(path.relative_to(ROOT).as_posix())
        if page.canonicals != [canonical]:
            yield f'URL canónica esperada: {canonical}'
    yield from check_references(path, page.references, versioned=True)


def canonical_url(filename):
    return BASE_URL + filename.removesuffix('index.html')


def check_sitemap(path):
    namespace = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
    try:
        locations = ElementTree.parse(path).findall('./s:url/s:loc', namespace)
    except (OSError, ElementTree.ParseError) as error:
        yield f'No se pudo leer el mapa del sitio: {error}'
        return
    actual = Counter(loc.text for loc in locations)
    expected = Counter(canonical_url(page) for page in PAGES)
    for url in sorted((expected - actual).elements()):
        yield f'Falta la URL canónica: {url}'
    for url in (actual - expected).elements():
        yield f'URL duplicada o ajena al sitio: {url}'


def check_robots(path):
    lines = path.read_text(encoding='utf-8').splitlines() if path.is_file() else []
    if f'Sitemap: {BASE_URL}sitemap.xml' not in lines:
        yield 'Falta el enlace al mapa del sitio.'
    if any(line.replace(' ', '').lower() == 'disallow:/' for line in lines):
        yield 'Bloquea toda la web a los buscadores.'


def main():
    problems = []

    def report(path, errors):
        problems.extend(f'{path.relative_to(ROOT)}: {error}' for error in errors)

    for filename in PAGES:
        report(ROOT / filename, check_page(ROOT / filename))
    report(ROOT / '404.html', check_page(ROOT / '404.html', indexed=False))
    for pattern, expression in (('*.css', CSS_URL), ('*.js', JS_URL)):
        for path in sorted(ROOT.rglob(pattern)):
            if any(part in ('vendor', 'node_modules', '.git') for part in path.relative_to(ROOT).parts):
                continue
            references = ((url, None) for url in expression.findall(path.read_text(encoding='utf-8')))
            report(path, check_references(path, references, versioned=path.suffix == '.js'))
    report(ROOT / 'sitemap.xml', check_sitemap(ROOT / 'sitemap.xml'))
    report(ROOT / 'robots.txt', check_robots(ROOT / 'robots.txt'))
    if problems:
        raise SystemExit('\n'.join(problems))
    print('Páginas, mapa del sitio, accesibilidad de referencias y versiones de recursos correctos.')


if __name__ == '__main__':
    main()
