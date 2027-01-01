import { readStored, writeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';
import { endRehearsal, isWishTime, nextWish, now, rehearsal, rehearsalOver, wishId } from './hora.js?v=aabb0e9aa65a';

// Vigila la hora en todas las páginas. El contador y el televisor solo están en la portada.
const pill = document.getElementById('wish-countdown');
const label = pill?.querySelector('span:last-child');
const clock = document.querySelector('.album-collage .dream-tv-clock');
const seenKey = 'lenay.deseo.visto';
let playing;
let rehearsed = false;
let resting = 0;
// La portada decide cuándo empezar, para ordenar sus ventanas. Las demás páginas, enseguida.
let ready = !pill;

const seen = () => rehearsal ? rehearsed : readStored('sessionStorage', seenKey) === wishId();
const loadScene = () => import('./escena.js?v=7748e344bc4c');
// La puerta y la noche del cuarto terminan antes de que se abra el cielo, si queda minuto.
const busy = () => now().getSeconds() < 40 && document.querySelector('.room-scene.is-finale, #lock-enter:not([hidden])');

// Abre la escena si son las 11:11 y todavía no se ha visto en esta pestaña.
// Devuelve una promesa que se resuelve al cerrarla.
export function wishFirst() {
  ready = true;
  return isWishTime() && !seen() ? openWish() : Promise.resolve();
}

function openWish() {
  if (!HTMLDialogElement.prototype.showModal) return Promise.resolve();
  if (rehearsal) rehearsed = true;
  else writeStored('sessionStorage', seenKey, wishId());
  playing ??= perform().catch(() => {}).finally(() => { playing = undefined; });
  return playing;
}

// La página se detiene mientras dura el deseo y sigue donde estaba al cerrarlo.
async function perform() {
  const { playScene } = await loadScene();
  document.dispatchEvent(new Event('lenay:deseo'));
  const paused = [...document.querySelectorAll('video, audio')].filter(media => !media.paused);
  for (const media of paused) media.pause();
  try {
    await playScene();
  } finally {
    for (const media of paused) if (media.isConnected) media.play().catch(() => {});
  }
}

function remaining(milliseconds) {
  const seconds = Math.ceil(milliseconds / 1000);
  if (seconds <= 60) return `${seconds} s`;
  const minutes = Math.ceil(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours} h ${minutes % 60} min` : `${minutes} min`;
}

function tick() {
  if (!playing && rehearsalOver()) endRehearsal();
  const date = now();
  const wishing = isWishTime(date);
  if (clock) clock.textContent = `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')}`;
  document.documentElement.classList.toggle('is-1111', wishing);
  if (label && Date.now() > resting) {
    const text = wishing ? 'Son las 11:11. Pide un deseo' : `Próximo deseo en ${remaining(nextWish(date) - date)}`;
    if (label.textContent !== text) label.textContent = text;
  }
  // Unos segundos antes se descarga la escena, para que empiece en punto.
  if (!wishing && nextWish(date) - date < 12_000) loadScene().then(({ prepare }) => prepare()).catch(() => {});
  // Si dan las 11:11 con la página abierta, el cielo se abre sobre lo que haya en pantalla.
  if (wishing && ready && !playing && !seen() && !document.hidden && !busy()) openWish();
}

pill?.addEventListener('click', () => {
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

if (pill) pill.hidden = false;
tick();
window.setInterval(tick, 1000);
document.addEventListener('visibilitychange', tick);
