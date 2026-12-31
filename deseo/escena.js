import { loadImage } from '../recursos/imagen-local.js?v=74b003394cca';
import { writeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';
import { createSky } from './cielo.js?v=e30725c3a0b7';
import { addStar, now, readStars, totalStars, wishEnds, wishId } from './hora.js?v=7ac1591acb6b';

const local = path => new URL(path, import.meta.url).href;
const home = document.querySelector('link[href*="deseo/deseo.css"]');
const dialog = document.createElement('dialog');
dialog.className = 'wish-scene';
dialog.id = 'wish-scene';
dialog.setAttribute('aria-labelledby', 'wish-title');
dialog.innerHTML = `
  <div class="wish-sky" aria-hidden="true"></div>
  <img class="wish-cat" width="420" height="270" alt="">
  <canvas data-wish="canvas" aria-hidden="true"></canvas>
  <button type="button" class="wish-close" data-wish-close aria-label="Cerrar"><span aria-hidden="true">×</span></button>
  <div class="wish-content">
    <div data-wish="panel-ask">
      <h2 id="wish-title" lang="en" tabindex="-1" autofocus>Let’s make a wish</h2>
      <p>Son las 11:11. <span data-wish="time"></span></p>
      <form data-wish="form">
        <input data-wish="input" type="text" maxlength="60" placeholder="Ojalá…" aria-label="Escribe tu deseo" autocomplete="off" enterkeyhint="send">
        <button class="button button-pink" type="submit" disabled>Soplar mi deseo</button>
        <p>Solo lo verá el cielo. No se guarda.</p>
      </form>
    </div>
    <div data-wish="panel-done" hidden>
      <h2 data-wish="done-title" tabindex="-1">Ya es una estrella</h2>
      <p data-wish="stars"></p>
      <div class="wish-actions">
        <a class="button button-pink" data-wish="postcard">Escribirlo en una postal</a>
        <button type="button" class="button" data-wish-close>Volver a la página</button>
      </div>
    </div>
  </div>`;
const part = name => dialog.querySelector(`[data-wish="${name}"]`);
const form = part('form');
const input = part('input');
const time = part('time');
part('postcard').href = local('../postales/');
// En Postales, abrir otra borraría la que se está escribiendo.
if (location.href.startsWith(local('../postales/'))) part('postcard').remove();
// Lo que se escribe aquí no llega a los atajos de la página, como los del juego.
for (const type of ['keydown', 'keyup']) dialog.addEventListener(type, event => event.stopPropagation());

let prepared;
// Trae los estilos, la letra y los dibujos. Se puede llamar antes de tiempo.
export function prepare() {
  prepared ??= (async () => {
    if (!home) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = local('deseo.css?v=6f93bc75c2e1');
      await new Promise((resolve, reject) => {
        link.addEventListener('load', resolve);
        link.addEventListener('error', reject);
        document.head.append(link);
      });
    }
    dialog.querySelector('.wish-cat').src = local('../assets/brillos/copito-nube.svg');
    document.body.append(dialog);
    const [flare] = await Promise.all([
      loadImage(local('../assets/brillos/destello.webp')),
      loadImage(local('../assets/once-once/cielo-dream-pop.webp')).catch(() => {}),
      document.fonts.load('400 30px "Homemade Apple"').catch(() => {}),
    ]);
    return flare;
  })();
  prepared.catch(() => { prepared = undefined; });
  return prepared;
}

const steps = ['ask', 'fly', 'done'];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function show(step) {
  dialog.dataset.step = step;
  for (const name of steps) {
    const panel = part(`panel-${name}`);
    if (panel) panel.hidden = name !== step;
  }
}

function starText(stars) {
  if (stars === totalStars) return 'Es tu estrella número once. Has completado la constelación de las 11:11.';
  if (stars > totalStars) return `Ya llevas ${stars} deseos en tu cielo. La constelación brilla entera.`;
  return stars === 1
    ? 'Es la primera estrella de tu constelación. Vuelve a las 11:11 y enciende las once.'
    : `Es la estrella ${stars} de 11 de tu constelación.`;
}

export async function playScene() {
  const flare = await prepare();
  const id = wishId();
  const ends = wishEnds();
  const saved = readStars();
  const before = saved.last === id ? saved.stars - 1 : saved.stars;
  const sky = createSky(part('canvas'), flare, still);
  const quit = new AbortController();
  const { signal } = quit;
  let text = '';

  const fit = () => {
    const view = window.visualViewport;
    if (view) dialog.style.setProperty('--visible', `${Math.round(view.height)}px`);
  };
  const tick = () => {
    const left = Math.ceil((ends - now()) / 1000);
    if (left > 0) {
      time.textContent = left === 1 ? 'Queda 1 segundo' : `Quedan ${left} segundos`;
    } else if (dialog.dataset.step === 'ask') {
      // Quien ya está escribiendo no pierde su deseo.
      time.textContent = input.value ? 'El cielo te espera' : 'Ya son las 11:12';
      if (!input.value && document.activeElement !== input && left < -4) dialog.close();
    }
  };

  input.value = '';
  form.querySelector('button').disabled = true;
  show('ask');
  dialog.showModal();
  document.documentElement.classList.add('wishing');
  fit();
  sky.start(before);
  tick();
  const timer = window.setInterval(tick, 250);

  window.visualViewport?.addEventListener('resize', fit, { signal });
  input.addEventListener('input', () => {
    form.querySelector('button').disabled = !input.value.trim();
  }, { signal });
  form.addEventListener('submit', event => {
    event.preventDefault();
    text = input.value.trim();
    if (!text || dialog.dataset.step !== 'ask') return;
    const field = input.getBoundingClientRect();
    const frame = dialog.getBoundingClientRect();
    const area = { left: field.left - frame.left, top: field.top - frame.top, width: field.width, height: field.height };
    input.blur();
    show('fly');
    navigator.vibrate?.([12, 60, 12]);
    const stars = Math.max(before + 1, addStar(id));
    const arrive = () => {
      if (dialog.dataset.step !== 'fly' || signal.aborted) return;
      part('stars').textContent = starText(stars);
      show('done');
      part('done-title').focus();
    };
    // Si el móvil no puede con la animación, la estrella llega igualmente.
    window.setTimeout(arrive, 6500);
    sky.blow(text, area, getComputedStyle(input).font, Math.min(before, totalStars - 1), arrive);
  }, { signal });
  part('postcard')?.addEventListener('click', () => writeStored('sessionStorage', 'lenay.deseo', text), { signal });
  for (const button of dialog.querySelectorAll('[data-wish-close]')) button.addEventListener('click', () => dialog.close(), { signal });

  await new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
  quit.abort();
  window.clearInterval(timer);
  sky.stop();
  input.value = '';
  document.documentElement.classList.remove('wishing');
}
