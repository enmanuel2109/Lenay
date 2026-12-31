"""Recorre la web en Safari de iPhone (simulador) y guarda capturas.

Uso en un Mac con Xcode: python3 scripts/prueba_ios.py --dispositivo "iPhone 17"
"""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import re
import subprocess
import threading
import time
import traceback

from selenium import webdriver
from selenium.common.exceptions import SessionNotCreatedException
from selenium.webdriver.common.by import By

ROOT = Path(__file__).resolve().parents[1]
PAGES = ('', 'postales/', 'decora/', 'boluda/', 'juego/', 'cuarto/', 'privacidad/', 'cookies/', 'aviso-legal/', '404.html')
TAPES = ('ventana', 'toldo', 'minuto', 'marea', 'doce')

# Jugador automático: pulsa las mismas teclas que una persona y sigue las plataformas en orden.
BOT = '''
const el=document.getElementById('game-screen'),down={};
const k=(c,on)=>{if(!!down[c]===on)return;down[c]=on;el.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:c,bubbles:true,cancelable:true}))};
const tap=c=>{k(c,true);setTimeout(()=>k(c,false),40)};let i=0,last=0;
const go=d=>{k('ArrowRight',d>0);k('ArrowLeft',d<0)};
const f=()=>{requestAnimationFrame(f);const s=window.__escena;if(!s||!s.running||!s.cat){go(0);return}
const foot=s.cat.y+16,x=s.cat.x,P=s.surfaces,L=p=>p.surface.x-p.width/2,R=p=>p.surface.x+p.width/2;
if(s.cat.body.blocked.down){const c=P.findIndex(p=>Math.abs(foot-p.y)<4&&x+26>L(p)&&x-26<R(p)&&p.surface.body.enable);if(c>=0)i=c;
const p=P[i],n=P[i+1];if(!n){go(Math.abs(s.door.x-x)>8?Math.sign(s.door.x-x):0);return}
if(n.city&&n.city!==s.city){const q=s.clocks.find(c=>c.x>p.x&&c.x<p.x+p.width&&Math.abs(c.y-p.y)<5);if(!q){go(0);return}
const d=q.x-x;if(Math.abs(d)>12)go(Math.sign(d));else{go(0);if(s.clock&&performance.now()-last>400){last=performance.now();tap('KeyX')}}return}
const h=Math.max(0,p.y-n.y),tr=(560-Math.sqrt(Math.max(0,313600-2600*h)))/1300;
const edge=Math.min(R(p)+14,L(n)-26-tr*264-8),ok=!(n.travel||p.travel)||L(n)-R(p)<95;
if(x<edge-6)go(1);else if(!ok)go(x>edge+6?-1:0);else{go(1);if(performance.now()-last>300){last=performance.now();tap('Space')}}
}else{const n=P[i+1]||P[i],d=n.surface.x-x;go(Math.abs(d)>12?Math.sign(d):0)}};f();
'''


class Handler(SimpleHTTPRequestHandler):
    """Sirve el sitio y, solo en la prueba, deja la escena del juego a la vista del jugador automático."""

    def do_GET(self):
        requested = re.fullmatch(r'bytes=(\d+)-(\d*)', self.headers.get('Range', ''))
        if requested:
            self.send_part(Path(self.translate_path(self.path)), requested)
            return
        if self.path.split('?')[0] != '/juego/escena.js':
            super().do_GET()
            return
        code = (ROOT / 'juego/escena.js').read_text(encoding='utf-8')
        body = code.replace('  create() {', '  create() { window.__escena = this;', 1).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript')
        self.send_header('Content-Length', str(len(body)))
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


class Prueba:
    def __init__(self, driver, base, output, simulator):
        self.d, self.base, self.output, self.simulator, self.results = driver, base, output, simulator, []

    def js(self, code, *args):
        return self.d.execute_script(code, *args)

    def css(self, selector):
        return self.d.find_element(By.CSS_SELECTOR, selector)

    def click(self, selector):
        self.js("const e=document.querySelector(arguments[0]);e.scrollIntoView({block:'center'});e.click()", selector)

    def open(self, path):
        self.d.get(self.base + path)
        self.wait("return document.readyState==='complete'")
        time.sleep(.8)

    def wait(self, code, timeout=30):
        limit = time.monotonic() + timeout
        while time.monotonic() < limit:
            value = self.js(code)
            if value:
                return value
            time.sleep(.3)
        raise AssertionError(f'Sin respuesta en {timeout} s: {code}')

    def shot(self, name):
        path = str(self.output / f'{name}.png')
        if self.simulator:
            # La captura de safaridriver puede bloquear la sesión; la del simulador es independiente.
            try:
                subprocess.run(['xcrun', 'simctl', 'io', 'booted', 'screenshot', path], timeout=90, check=False, capture_output=True)
            except subprocess.TimeoutExpired:
                print(f'Captura omitida: {name}', flush=True)
        else:
            self.d.save_screenshot(path)

    def step(self, name, action):
        try:
            detail, state = action(), 'OK'
        except Exception as error:  # Un fallo no impide probar el resto.
            detail, state = f'{type(error).__name__}: {str(error).splitlines()[0]}', 'FALLO'
            traceback.print_exc()
            try:
                self.shot(f'fallo-{name}')
            except Exception:
                pass
        self.results.append({'prueba': name, 'estado': state, 'detalle': detail})
        print(state, name, detail, flush=True)

    def pages(self):
        wide = []
        for path in PAGES:
            self.open(path)
            print('Página', path or 'portada', flush=True)
            self.shot('pagina-' + (path.strip('/').replace('.', '-') or 'portada'))
            extra = self.js('return document.documentElement.scrollWidth-innerWidth')
            broken = self.js("return [...document.images].filter(i=>i.hasAttribute('src')&&i.complete&&!i.naturalWidth).map(i=>i.src)")
            if extra > 0 or broken:
                wide.append((path, extra, broken))
        assert not wide, f'Desbordes o imágenes rotas: {wide}'
        return f'{len(PAGES)} páginas sin desbordes ni imágenes rotas'

    def cookies(self):
        self.js('sessionStorage.clear()')
        self.open('')
        self.wait("return document.getElementById('album-welcome').open")
        assert not self.js("return document.getElementById('preferencias-cookies').open"), 'Dos avisos a la vez'
        self.shot('ventana-album')
        self.click('.album-welcome-close button')
        self.wait("return document.getElementById('preferencias-cookies').open")
        share = self.js("return document.getElementById('preferencias-cookies').getBoundingClientRect().height/innerHeight")
        self.click('[data-cookie-choice=deny]')
        assert not self.js("return document.querySelectorAll('iframe').length")
        self.click('#cambiar-cookies')
        self.js("document.getElementById('cookie-spotify').click()")
        self.click('[data-cookie-save]')
        assert self.js("return document.querySelectorAll('iframe').length") == 2
        self.js("document.getElementById('musica').scrollIntoView()")
        time.sleep(6)
        self.shot('spotify')
        return f'el aviso ocupa el {share:.0%} de la pantalla; Spotify solo tras aceptar'

    def wish(self):
        self.open('?hora=1111')
        self.wait("return document.getElementById('wish-scene').open")
        time.sleep(4)
        self.shot('deseo-cielo')
        self.js("const e=document.querySelector('[data-wish=input]');e.value='Un deseo de prueba';e.dispatchEvent(new Event('input',{bubbles:true}))")
        self.js("document.querySelector('[data-wish=form]').requestSubmit()")
        self.js("window.fotogramas=0;const c=()=>{window.fotogramas+=1;requestAnimationFrame(c)};c()")
        self.wait("return document.getElementById('wish-scene').dataset.step==='done'", 40)
        self.shot('deseo-estrella')
        return self.js("return document.querySelector('[data-wish=stars]').textContent+' · fotogramas: '+window.fotogramas")

    def postcard(self):
        self.open('postales/')
        self.js("const e=document.getElementById('wish');e.value='Un deseo de prueba';e.dispatchEvent(new Event('input',{bubbles:true}))")
        self.click('#next')
        self.click('#next')
        self.wait("return !document.getElementById('download').disabled")
        self.shot('postal')
        assert self.css('#download').text == 'Descargar PDF' and not self.css('#export-status').text
        self.click('#share-story')
        self.wait("return document.getElementById('share-preview').naturalWidth===1080", 60)
        self.shot('postal-historia')
        assert self.js("return !document.getElementById('share-image').hidden"), 'Safari no permite compartir la imagen'
        return 'PDF e imagen preparados; compartir PDF visible: ' + str(self.js("return !document.getElementById('share').hidden"))

    def decorate(self):
        details = []
        for kind in ('png', 'gif'):
            self.open('decora/')
            # Evita que la descarga saque a Safari de la página durante la prueba.
            self.js("HTMLAnchorElement.prototype.click=function(){window.__archivo=this.download}")
            self.click(f'#export-{kind}')
            self.wait("return document.getElementById('decorate-status').textContent.startsWith('Descarga preparada')", 120)
            details.append(self.js('return window.__archivo'))
        self.shot('decora')
        return details

    def chat(self):
        self.open('boluda/')
        self.js("const e=document.getElementById('mensaje');e.value='hola';e.dispatchEvent(new Event('input',{bubbles:true}))")
        self.click('#chat-send')
        self.wait("return document.querySelectorAll('.chat-item').length>=3")
        self.shot('boluda')
        return 'Boluda responde'

    def game(self):
        self.js('localStorage.clear();sessionStorage.clear()')
        self.open('juego/')
        self.wait("return window.__escena&&!document.getElementById('primary').disabled")
        self.click('#sound')
        time.sleep(1.5)
        sound = self.js("return document.getElementById('sound').getAttribute('aria-pressed')")
        self.js(BOT)
        state = "return document.getElementById('overlay').hidden?'':document.getElementById('overlay').dataset.state"
        for level in range(5):
            for _ in range(4):
                self.click('#primary')
                time.sleep(2)
                if level == 0:
                    self.shot('juego')
                result = self.wait(f"const r=(()=>{{{state}}})();return ['finished','gameover'].includes(r)&&r", 180)
                if result == 'finished':
                    break
            assert result == 'finished', f'Nivel {level + 1} sin completar'
            if level < 4:
                self.click('#primary')
                self.wait(f"return (()=>{{{state}}})()==='ready'")
        saved = json.loads(self.js("return localStorage.getItem('lenay.copito.cintas')"))
        assert set(saved) == set(TAPES), saved
        return {'niveles': 5, 'estrellas': saved, 'sonido activado': sound}

    def room(self):
        self.open('')
        self.js("localStorage.setItem('lenay.copito.cintas',arguments[0])", json.dumps(dict.fromkeys(TAPES, 3)))
        self.open('cuarto/')
        self.js("document.getElementById('hint-dialog').close()")
        videos = {}
        # El simulador de GitHub se bloquea al encadenar vídeos; los tres comparten formato.
        for name in ('saturno',) if self.simulator else ('saturno', 'boluda', 'planeta'):
            self.click(f'.room-object[data-secret={name}]')
            print('Vídeo', name, flush=True)
            self.wait("const v=document.getElementById('secret-video');return v.readyState>=1&&!v.error&&v.currentSrc", 60)
            # El clic simulado no cuenta como gesto: en silencio, iOS sí deja reproducir.
            self.js("const v=document.getElementById('secret-video');v.muted=true;v.play()")
            videos[name] = self.wait("return document.getElementById('secret-video').currentTime>.3&&document.getElementById('secret-video').duration")
            self.shot(f'cuarto-{name}')
            self.js("document.getElementById('secret-dialog').close()")
            # El reproductor se vacía al cerrar; una persona nunca abre el siguiente en el mismo instante.
            self.wait("return !document.getElementById('secret-video').hasAttribute('src')")
        return videos


def open_safari(options, attempts=4):
    """El primer arranque de Safari en el simulador puede superar el límite de safaridriver."""
    for attempt in range(1, attempts + 1):
        try:
            return webdriver.Safari(options=options)
        except SessionNotCreatedException as error:
            print(f'Intento {attempt} de {attempts}: {error.msg}', flush=True)
            if attempt == attempts:
                raise
            time.sleep(15)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--dispositivo', default='iPhone 17')
    parser.add_argument('--salida', type=Path, default=ROOT / 'resultado-ios')
    parser.add_argument('--chrome', help='Ruta de chromedriver, para validar la prueba sin un Mac')
    parser.add_argument('--binario')
    parser.add_argument('--solo', help='Nombre de una única prueba')
    args = parser.parse_args()
    args.salida.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=ROOT))
    threading.Thread(target=server.serve_forever, daemon=True).start()

    if args.chrome:
        options = webdriver.ChromeOptions()
        options.binary_location = args.binario or ''
        for flag in ('--headless=new', '--no-sandbox', '--window-size=500,900'):
            options.add_argument(flag)
        driver = webdriver.Chrome(options=options, service=webdriver.ChromeService(args.chrome))
    else:
        options = webdriver.SafariOptions()
        options.set_capability('platformName', 'iOS')
        options.set_capability('safari:useSimulator', True)
        options.set_capability('safari:deviceType', 'iPhone')
        options.set_capability('safari:deviceName', args.dispositivo)
        driver = open_safari(options)
    try:
        test = Prueba(driver, f'http://127.0.0.1:{server.server_port}/', args.salida, not args.chrome)
        print(driver.capabilities.get('browserName'), driver.capabilities.get('browserVersion'),
              driver.capabilities.get('platformName'), driver.capabilities.get('safari:platformVersion', ''))
        for name, action in (('páginas', test.pages), ('cookies', test.cookies), ('deseo', test.wish), ('postales', test.postcard),
                             ('decora', test.decorate), ('chat', test.chat), ('juego', test.game), ('cuarto', test.room)):
            if args.solo in (None, name):
                test.step(name, action)
        (args.salida / 'resultado.json').write_text(json.dumps(test.results, ensure_ascii=False, indent=2), encoding='utf-8')
    finally:
        driver.quit()
        server.shutdown()
    if any(result['estado'] != 'OK' for result in test.results):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
