import { readStored, writeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';
import { endRehearsal, isWishTime, nextWish, now, rehearsal, wishId } from './hora.js?v=78da46f31f26';

const pill = document.getElementById('wish-countdown');
const label = pill.querySelector('span:last-child');
const clock = document.querySelector('.album-collage .dream-tv-clock');
const seenKey = 'lenay.deseo.visto';
let playing;
let resting = 0;
let ready = false;

const seen = () => readStored('sessionStorage', seenKey) === wishId();

// Abre la escena si son las 11:11 y todavía no se ha visto en esta pestaña.
// Devuelve una promesa que se resuelve al cerrarla.
export function wishFirst() {
  ready = true;
  return isWishTime() && !seen() ? openWish() : Promise.resolve();
}

function openWish() {
  if (!HTMLDialogElement.prototype.showModal) return Promise.resolve();
  if (!rehearsal) writeStored('sessionStorage', seenKey, wishId());
  playing ??= import('./escena.js?v=eb1f373c5d63')
    .then(({ playScene }) => playScene())
    .catch(() => {})
    .finally(() => { playing = undefined; });
  return playing;
}

function remaining(milliseconds) {
  const seconds = Math.ceil(milliseconds / 1000);
  if (seconds <= 60) return `${seconds} s`;
  const minutes = Math.ceil(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours} h ${minutes % 60} min` : `${minutes} min`;
}

function tick() {
  if (rehearsal && !playing && !isWishTime()) endRehearsal();
  const date = now();
  const wishing = isWishTime(date);
  clock.textContent = `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')}`;
  document.documentElement.classList.toggle('is-1111', wishing);
  if (Date.now() > resting) {
    const text = wishing ? 'Son las 11:11. Pide un deseo' : `Próximo deseo en ${remaining(nextWish(date) - date)}`;
    if (label.textContent !== text) label.textContent = text;
  }
  // Si dan las 11:11 con la página abierta, la escena espera a que no haya otra ventana.
  if (wishing && ready && !playing && !seen() && !rehearsal && !document.hidden && !document.querySelector('dialog:modal')) openWish();
}

pill.addEventListener('click', () => {
  if (isWishTime()) {
    openWish();
    return;
  }
  // Fuera de hora, un adelanto: pasa una estrella fugaz por la portada.
  const star = document.createElement('span');
  star.className = 'sky-shooting';
  star.addEventListener('animationend', () => star.remove());
  document.querySelector('.album-sky').append(star);
  label.textContent = 'El cielo se abre a las 11:11';
  resting = Date.now() + 2600;
});

pill.hidden = false;
tick();
window.setInterval(tick, 1000);
document.addEventListener('visibilitychange', tick);
