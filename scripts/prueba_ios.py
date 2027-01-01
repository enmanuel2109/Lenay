"""Recorre la web en Safari de un iPhone simulado y guarda capturas.

La página hace sus propias pruebas (prueba_ios.js) y envía el resultado a este servidor. Así no hace
falta safaridriver, que en los equipos de GitHub casi nunca consigue conectar con Safari.

Uso en un Mac con un simulador arrancado: python3 scripts/prueba_ios.py
Sin Mac: python3 scripts/prueba_ios.py --solo-servidor, y abrir la dirección que muestra.
"""

import argparse
import base64
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import re
import subprocess
import threading
import time
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
STEPS = (
    ('inicio', 'aviso-legal/'), ('portada', ''), ('deseo', '?hora=1111'), ('postales', 'postales/'), ('decora', 'decora/'),
    ('boluda', 'boluda/'), ('chat', 'boluda/'), ('juego', 'juego/'), ('preparar', 'aviso-legal/'), ('tarjeta', 'progreso/'),
    ('recuperar', 'progreso/'), ('cuarto', 'cuarto/'), ('privacidad', 'privacidad/'), ('cookies', 'cookies/'), ('avisolegal', 'aviso-legal/'),
)


class Run:
    def __init__(self, output, simulator):
        self.output, self.simulator = output, simulator
        self.results = []
        self.started = threading.Event()
        self.done = threading.Event()

    def address(self, position):
        name, path = STEPS[position]
        mark = '&' if '?' in path else '?'
        return f'/{path}{mark}prueba={name}'

    def shot(self, name):
        if not self.simulator:
            return
        path = str(self.output / (re.sub(r'[^\w-]', '', name) + '.png'))
        try:
            subprocess.run(['xcrun', 'simctl', 'io', 'booted', 'screenshot', path], timeout=90, check=False, capture_output=True)
        except subprocess.TimeoutExpired:
            print('Captura omitida:', name, flush=True)

    def result(self, body):
        answer = json.loads(body)
        names = [name for name, _ in STEPS]
        # Si Safari repite una página, no se cuenta dos veces.
        if answer['prueba'] not in [item['prueba'] for item in self.results]:
            self.results.append(answer)
            print(answer['estado'], answer['prueba'], answer['detalle'], flush=True)
        position = names.index(answer['prueba']) + 1
        if position < len(STEPS):
            return self.address(position)
        self.done.set()
        return ''


class Handler(SimpleHTTPRequestHandler):
    """Sirve el sitio y, solo aquí, añade la prueba a las páginas y deja la escena del juego a la vista."""

    def __init__(self, *args, run, **kwargs):
        self.run = run
        super().__init__(*args, **kwargs)

    def do_POST(self):
        target = urlsplit(self.path)
        body = self.rfile.read(int(self.headers.get('Content-Length', 0))).decode()
        answer = ''
        if target.path == '/__prueba/captura':
            self.run.shot(target.query)
        elif target.path == '/__prueba/tarjeta':
            (self.run.output / 'tarjeta.jpg').write_bytes(base64.b64decode(body.split(',')[1]))
        elif target.path == '/__prueba/resultado':
            answer = self.run.result(body)
        self.send_text(answer, 'text/plain')

    def do_GET(self):
        target = urlsplit(self.path)
        step = re.search(r'(?:^|&)prueba=(\w+)', target.query)
        requested = re.fullmatch(r'bytes=(\d+)-(\d*)', self.headers.get('Range', ''))
        if step:
            self.run.started.set()
            html = (ROOT / target.path.lstrip('/') / 'index.html').read_text(encoding='utf-8')
            html = html.replace("default-src 'none'; script-src 'self'", "default-src 'none'; script-src 'self' 'unsafe-inline'", 1)
            html = re.sub(r"connect-src 'self';|(?=manifest-src)", lambda match: match[0] or "connect-src 'self'; ", html, count=1)
            html = html.replace('<head>', f'<head><script>window.__prueba="{step[1]}"</script><script src="/scripts/prueba_ios.js"></script>', 1)
            self.send_text(html, 'text/html; charset=utf-8')
        elif target.path == '/juego/escena.js':
            code = (ROOT / 'juego/escena.js').read_text(encoding='utf-8')
            self.send_text(code.replace('  create() {', '  create() { window.__escena = this;', 1), 'text/javascript')
        elif requested:
            self.send_part(Path(self.translate_path(self.path)), requested)
        else:
            super().do_GET()

    def send_text(self, text, kind):
        body = text.encode()
        self.send_response(200)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def send_part(self, path, requested):
        """Safari exige respuestas parciales para reproducir vídeo, como las que da GitHub Pages."""
        if not path.is_file():
            self.send_error(404)
            return
        data = path.read_bytes()
        start = int(requested[1])
        end = min(int(requested[2] or len(data) - 1), len(data) - 1)
        if start > end:
            self.send_error(416)
            return
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(str(path)))
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Range', f'bytes {start}-{end}/{len(data)}')
        self.send_header('Content-Length', str(end - start + 1))
        self.end_headers()
        try:
            self.wfile.write(data[start:end + 1])
        except (BrokenPipeError, ConnectionResetError):
            pass  # El navegador corta la descarga cuando ya tiene lo que necesita.

    def log_message(self, *_):
        pass


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--salida', type=Path, default=ROOT / 'resultado-ios')
    parser.add_argument('--puerto', type=int, default=8099)
    parser.add_argument('--limite', type=int, default=1500, help='Segundos para todo el recorrido')
    parser.add_argument('--solo-servidor', action='store_true', help='No abre el simulador ni hace capturas')
    args = parser.parse_args()
    args.salida.mkdir(parents=True, exist_ok=True)
    run = Run(args.salida, not args.solo_servidor)
    server = ThreadingHTTPServer(('127.0.0.1', args.puerto), partial(Handler, directory=ROOT, run=run))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    address = f'http://127.0.0.1:{args.puerto}{run.address(0)}'
    print(address, flush=True)

    limit = time.monotonic() + args.limite
    attempt = 0
    while run.simulator and not run.started.is_set() and time.monotonic() < limit:
        attempt += 1
        print('Abriendo Safari, intento', attempt, flush=True)
        try:
            subprocess.run(['xcrun', 'simctl', 'openurl', 'booted', address], timeout=90, check=False)
        except subprocess.TimeoutExpired:
            pass
        run.started.wait(60)
    run.done.wait(max(0, limit - time.monotonic()))
    if not run.done.is_set():
        run.shot('sin-terminar')
    server.shutdown()

    missing = [name for name, _ in STEPS if name not in [item['prueba'] for item in run.results]]
    (args.salida / 'resultado.json').write_text(json.dumps({'pruebas': run.results, 'sin_hacer': missing}, ensure_ascii=False, indent=2), encoding='utf-8')
    failed = [item['prueba'] for item in run.results if item['estado'] != 'OK']
    print('Correctas:', len(run.results) - len(failed), 'de', len(STEPS), '· fallos:', failed, '· sin hacer:', missing)
    if failed or missing:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
