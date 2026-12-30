import { loadImage } from '../recursos/imagen-local.js?v=74b003394cca';
import { writeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';
import { createSky } from './cielo.js?v=e30725c3a0b7';
import { addStar, now, readStars, totalStars, wishEnds, wishId } from './hora.js?v=b7ee97088c1f';

const dialog = document.getElementById('wish-scene');
const part = name => dialog.querySelector(`[data-wish="${name}"]`);
const form = part('form');
const input = part('input');
const time = part('time');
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
  const flare = await loadImage(new URL('../assets/brillos/destello.webp', import.meta.url).href);
  await Promise.allSettled([document.fonts.load('400 30px "Homemade Apple"')]);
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
  part('postcard').addEventListener('click', () => writeStored('sessionStorage', 'lenay.deseo', text), { signal });
  for (const button of dialog.querySelectorAll('[data-wish-close]')) button.addEventListener('click', () => dialog.close(), { signal });

  await new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
  quit.abort();
  window.clearInterval(timer);
  sky.stop();
  input.value = '';
  document.documentElement.classList.remove('wishing');
}
