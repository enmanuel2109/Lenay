// Se añade a cada página solo durante la prueba de iPhone (prueba_ios.py). No forma parte de la web.
(() => {
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const byId = id => document.getElementById(id);
  const ok = (value, text) => { if (!value) throw new Error(text); };
  const until = async (check, text, limit = 40_000) => {
    for (const end = performance.now() + limit; performance.now() < end; await wait(200)) {
      const value = check();
      if (value) return value;
    }
    throw new Error(`Sin respuesta: ${text}`);
  };
  const shot = name => fetch(`/__prueba/captura?${name}`, { method: 'POST' });
  const write = (id, text) => {
    byId(id).value = text;
    byId(id).dispatchEvent(new Event('input', { bubbles: true }));
  };
  const store = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const tapes = ['ventana', 'toldo', 'minuto', 'marea', 'doce', 'rebote', 'ascensor', 'viento', 'neon', 'espera', 'once'];
  const quiet = () => {
    sessionStorage.setItem('lenay.album.welcomeSeen', '1');
    sessionStorage.setItem('lenay.cookies.bannerClosed', '1');
    sessionStorage.setItem('lenay.cuarto.pista', 'seen');
  };
  const clean = () => { localStorage.clear(); sessionStorage.clear(); quiet(); };

  // Lo que se mueve después de verse. Safari no lo mide, así que se compara dónde está cada pieza.
  const places = () => Object.fromEntries([...document.querySelectorAll('h1, .game-controls, .progress-panel')]
    .filter(item => item.checkVisibility?.({ visibilityProperty: true }) ?? item.offsetParent)
    .map(item => [item.id || item.className || item.tagName, Math.round(item.getBoundingClientRect().top + scrollY)]));
  const seen = {};
  const watch = () => {
    for (const [name, top] of Object.entries(places())) (seen[name] ??= []).at(-1) !== top && seen[name].push(top);
    if (performance.now() < 15_000) requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
  const still = () => {
    const moved = Object.entries(seen).filter(([, tops]) => Math.max(...tops) - Math.min(...tops) > 16);
    ok(!moved.length, `Se mueve al cargar: ${JSON.stringify(moved)}`);
  };

  const page = async () => {
    await wait(1500);
    await shot(`pagina-${location.pathname.replace(/\W+/g, '') || 'portada'}`);
    const extra = document.documentElement.scrollWidth - innerWidth;
    const broken = [...document.images].filter(image => image.hasAttribute('src') && image.complete && !image.naturalWidth).map(image => image.src);
    ok(extra <= 0 && !broken.length, `Desborde ${extra}, imágenes rotas ${broken}`);
    still();
    return 'sin desbordes, imágenes rotas ni saltos';
  };

  // Jugador automático del primer nivel: pulsa las mismas teclas que una persona.
  // `now` da el tiempo del juego en milisegundos. Devuelve lo que hace en cada paso.
  const bot = now => {
    const screen = byId('game-screen');
    const down = {};
    const key = (code, on) => {
      if (!!down[code] === on) return;
      down[code] = on;
      screen.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }));
    };
    // El salto se mantiene: al soltar pronto, Copito sube menos.
    const release = {};
    const tap = code => { key(code, true); release[code] = now() + (code === 'Space' ? 420 : 40); };
    const go = side => { key('ArrowRight', side > 0); key('ArrowLeft', side < 0); };
    let at = 0;
    let last = 0;
    return () => {
      for (const code of Object.keys(release)) if (now() >= release[code]) { key(code, false); delete release[code]; }
      const scene = window.__escena;
      if (!scene?.running || !scene.cat) return go(0);
      const foot = scene.cat.y + 16;
      const { x } = scene.cat;
      const all = scene.surfaces;
      const left = item => item.surface.x - item.width / 2;
      const right = item => item.surface.x + item.width / 2;
      if (!scene.cat.body.blocked.down) {
        const gap = (all[at + 1] ?? all[at]).surface.x - x;
        return go(Math.abs(gap) > 12 ? Math.sign(gap) : 0);
      }
      const on = all.findIndex(item => Math.abs(foot - item.y) < 4 && x + 26 > left(item) && x - 26 < right(item) && item.surface.body.enable);
      if (on >= 0) at = on;
      const here = all[at];
      const next = all[at + 1];
      if (!next) return go(Math.abs(scene.door.x - x) > 8 ? Math.sign(scene.door.x - x) : 0);
      if (next.city && next.city !== scene.city) {
        const clock = scene.clocks.find(item => item.x > here.x && item.x < here.x + here.width && Math.abs(item.y - here.y) < 5);
        if (!clock) return go(0);
        const gap = clock.x - x;
        if (Math.abs(gap) > 12) return go(Math.sign(gap));
        go(0);
        if (scene.clock && now() - last > 400) { last = now(); tap('KeyX'); }
        return undefined;
      }
      const rise = Math.max(0, here.y - next.y);
      const fall = (560 - Math.sqrt(Math.max(0, 313600 - 2600 * rise))) / 1300;
      if (x < Math.min(right(here) + 14, left(next) - 26 - fall * 264 - 8) - 6) return go(1);
      go(1);
      if (now() - last > 300) { last = now(); tap('Space'); }
      return undefined;
    };
  };

  const tests = {
    inicio: () => { clean(); return 'datos vacíos'; },
    portada: page, postales: page, decora: page, boluda: page, privacidad: page, cookies: page, avisolegal: page,
    async deseo() {
      await until(() => byId('wish-scene')?.open, 'la escena de las 11:11');
      // Se pide antes de capturar: cada captura puede tardar más que el propio minuto de las 11:11.
      const field = document.querySelector('[data-wish=input]');
      field.value = 'Un deseo de prueba';
      field.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('[data-wish=form]').requestSubmit();
      await until(() => byId('wish-scene').dataset.step === 'done', 'el final del deseo');
      const text = document.querySelector('[data-wish=stars]').textContent;
      await shot('deseo-estrella');
      return text;
    },
    async chat() {
      write('mensaje', 'hola');
      byId('chat-send').click();
      await until(() => document.querySelectorAll('.chat-item').length >= 3, 'Boluda');
      return 'Boluda responde';
    },
    async juego() {
      await until(() => window.__escena && !byId('primary').disabled, 'el juego');
      await shot('juego');
      still();
      // El simulador va a tirones. El juego avanza a pasos fijos de 1/60 s, sin depender de las imágenes que dibuje.
      const { game } = window.__escena;
      const step = 1000 / 60;
      let time = game.loop.time || performance.now();
      const turn = bot(() => time);
      const playing = () => byId('overlay').hidden;
      let frames = 0;
      let falls = 0;
      const begin = performance.now();
      for (let tries = 0; tries < 5; tries++) {
        byId('primary').click();
        await until(playing, 'el comienzo del nivel');
        for (const end = performance.now() + 240_000; playing() && performance.now() < end;) {
          await new Promise(resolve => requestAnimationFrame(resolve));
          const { lives } = window.__escena;
          game.loop.sleep();
          for (let i = 0; i < 6 && playing(); i++) {
            turn();
            time += step;
            if (i < 5) game.headlessStep(time, step);
            else game.step(time, step);
          }
          falls += Math.max(0, lives - window.__escena.lives);
          frames += 1;
        }
        game.loop.wake();
        ok(!playing(), `El nivel no acaba: ${falls} caídas, x ${Math.round(window.__escena.cat.x)}`);
        if (byId('overlay').dataset.state === 'finished') break;
      }
      const rate = Math.round(frames * 1000 / (performance.now() - begin));
      await shot('juego-final');
      const saved = localStorage.getItem('lenay.copito.cintas');
      ok(saved?.includes('ventana'), `No se guardó la cinta: ${saved}`);
      return `${saved}, ${falls} caídas, ${rate} imágenes por segundo`;
    },
    preparar() {
      clean();
      store('lenay.copito.cintas', Object.fromEntries(tapes.map(id => [id, 3])));
      store('lenay.copito.escondidas', tapes);
      store('lenay.cuarto.secretos', ['saturno', 'boluda', 'planeta', 'vinilo', 'ventana', 'guitarra', 'jeep', 'copito']);
      return 'progreso completo';
    },
    async tarjeta() {
      await until(() => !byId('download-card').disabled, 'la tarjeta');
      await until(() => byId('card').naturalWidth === 1080, 'la imagen');
      await wait(500);
      await shot('progreso-tarjeta');
      still();
      ok(!byId('share-card').hidden, 'Safari no permite compartir la tarjeta');
      ok(byId('keep-text').textContent.includes('Safari'), 'No sale el aviso de Safari');
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1920;
      canvas.getContext('2d').drawImage(byId('card'), 0, 0);
      await fetch('/__prueba/tarjeta', { method: 'POST', body: canvas.toDataURL('image/jpeg', .9) });
      const code = byId('code').textContent;
      clean();
      sessionStorage.setItem('prueba.codigo', code);
      return code;
    },
    async recuperar() {
      ok(byId('keep').hidden, 'Quedaba progreso de antes');
      write('code-input', sessionStorage.getItem('prueba.codigo'));
      byId('code-form').requestSubmit();
      await until(() => !byId('restore').hidden, 'la pregunta');
      await shot('progreso-pregunta');
      byId('restore-accept').click();
      await wait(2000);
      await shot('progreso-recuperado');
      const saved = JSON.parse(localStorage.getItem('lenay.copito.cintas'));
      ok(tapes.every(id => saved[id] === 3), `Faltan cintas: ${JSON.stringify(saved)}`);
      ok(JSON.parse(localStorage.getItem('lenay.cuarto.secretos')).length === 8, 'Faltan secretos');
      localStorage.setItem('lenay.cuarto.puerta', 'abierta');
      localStorage.setItem('lenay.cuarto.final', 'visto');
      return 'once cintas y ocho secretos';
    },
    async cuarto() {
      await until(() => document.querySelector('.room-object--saturno, .room-object[data-secret=saturno]'), 'el cuarto');
      await wait(3000);
      await shot('cuarto');
      return 'abierto con el progreso recuperado';
    },
  };

  addEventListener('load', async () => {
    const name = window.__prueba;
    let state = 'OK';
    let detail;
    try {
      ok(tests[name], `No existe la prueba ${name}`);
      detail = await tests[name]();
    } catch (error) {
      state = 'FALLO';
      detail = error.message;
      await shot(`fallo-${name}`);
    }
    const answer = await fetch('/__prueba/resultado', { method: 'POST', body: JSON.stringify({ prueba: name, estado: state, detalle: detail }) });
    const next = await answer.text();
    if (next) location.replace(next);
  });
})();
