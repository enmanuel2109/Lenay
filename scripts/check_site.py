"""Comprueba rutas y versiones de recursos para GitHub Pages."""

from collections import Counter
from hashlib import sha1
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import parse_qs, unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
VERSIONED_FILES = ("styles.css", "gifs.js")


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = Counter()
        self.references = []
        self.labels = []

    def handle_starttag(self, tag, attributes):
        attributes = dict(attributes)
        if "id" in attributes:
            self.ids[attributes["id"]] += 1
        for attribute in ("src", "href", "data-animation"):
            if attribute in attributes:
                self.references.append(attributes[attribute])
        for attribute in ("aria-labelledby", "aria-describedby"):
            if attribute in attributes:
                self.labels.extend(attributes[attribute].split())


def asset_version(path):
    data = path.read_bytes()
    header = f"blob {len(data)}\0".encode()
    return sha1(header + data).hexdigest()[:12]


def check_site():
    page = Page()
    page.feed((ROOT / "index.html").read_text(encoding="utf-8"))
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    css_references = re.findall(r'url\("([^"]+)"\)', css)
    errors = []

    for identifier, count in page.ids.items():
        if count > 1:
            errors.append(f"ID duplicado: {identifier}")
    for label in page.labels:
        if label not in page.ids:
            errors.append(f"Referencia de accesibilidad inexistente: {label}")

    versioned = {}
    for reference in dict.fromkeys(page.references + css_references):
        url = urlsplit(reference)
        if url.scheme or url.netloc:
            continue
        if not url.path:
            if url.fragment and unquote(url.fragment) not in page.ids:
                errors.append(f"Destino de navegación inexistente: {reference}")
            continue

        relative_path = Path(unquote(url.path))
        asset = (ROOT / relative_path).resolve()
        if relative_path.is_absolute() or not asset.is_relative_to(ROOT):
            errors.append(f"Ruta fuera de la raíz del proyecto: {reference}")
            continue
        if not asset.is_file():
            errors.append(f"Archivo inexistente: {reference}")
            continue
        if relative_path.as_posix() in VERSIONED_FILES:
            versioned[relative_path.as_posix()] = parse_qs(url.query).get("v", [None])[0]

    for filename in VERSIONED_FILES:
        expected = asset_version(ROOT / filename)
        if versioned.get(filename) != expected:
            errors.append(f"Actualiza {filename}?v={expected} en index.html")

    return errors


if __name__ == "__main__":
    problems = check_site()
    if problems:
        raise SystemExit("\n".join(problems))
    print("Rutas, destinos de navegación y versiones de recursos correctos.")
