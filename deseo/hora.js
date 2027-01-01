import { readStoredJson, writeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';

const minute = 60_000;
export const totalStars = 11;
const key = 'lenay.deseos';

// Con ?hora=1111 la página cree que acaban de dar las 11:11, y con ?hora=1110 que faltan
// 15 segundos. Sirven para probar la escena a cualquier hora y no guardan estrellas.
// Pasado ese minuto vuelve la hora real.
const asked = new URLSearchParams(location.search).get('hora');
export let rehearsal = asked === '1111' || asked === '1110';

function wishAt(date, hour) {
  const time = new Date(date);
  time.setHours(hour, 11, 0, 0);
  return time;
}

let offset = 0;
if (rehearsal) {
  const now = new Date();
  offset = wishAt(now, 11) - now - (asked === '1110' ? 15_000 : 0);
}

export const now = () => new Date(Date.now() + offset);

// Quita también ?hora de la dirección: así, al recargarla o compartirla, el contador es el de verdad.
export const rehearsalOver = () => rehearsal && now() >= wishAt(now(), 11).getTime() + minute;

export function endRehearsal() {
  rehearsal = false;
  offset = 0;
  const url = new URL(location.href);
  url.searchParams.delete('hora');
  history.replaceState(history.state, '', url);
}

// Hay dos 11:11 al día, por la mañana y por la noche, en la hora de cada persona.
export function isWishTime(date = now()) {
  return date.getHours() % 12 === 11 && date.getMinutes() === 11;
}

export function wishEnds(date = now()) {
  return wishAt(date, date.getHours()).getTime() + minute;
}

export function nextWish(date = now()) {
  const tomorrow = new Date(date);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return [wishAt(date, 11), wishAt(date, 23), wishAt(tomorrow, 11)].find(time => time > date);
}

// Número de cada 11:11, de 0 a 6. Viaja en la tarjeta para reconocer la misma en otro dispositivo.
export const wishSlots = 7;
export const wishSlot = (date = now()) => (Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000) * 2 + (date.getHours() >= 12)) % wishSlots;

export const wishId = (date = now()) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}-${date.getHours()}`;

export function readStars() {
  const saved = readStoredJson('localStorage', key);
  return Number.isInteger(saved?.stars) && saved.stars > 0 ? saved : { stars: 0, last: '' };
}

// Las que llegan de otro dispositivo no se suman: queda la cuenta más alta.
// Si la última se encendió en esta misma 11:11, aquí ya cuenta y no se vuelve a sumar.
export function keepStars(count, lit) {
  const saved = readStars();
  if (count <= saved.stars) return;
  const last = isWishTime() && lit === wishSlot() ? wishId() : saved.last;
  writeStored('localStorage', key, JSON.stringify({ stars: count, last }));
}

export function litNow() {
  return isWishTime() && readStars().last === wishId() ? wishSlot() : undefined;
}

// Una estrella por cada 11:11. Del deseo solo se guarda que existió, nunca el texto.
export function addStar(id) {
  const saved = readStars();
  if (rehearsal || saved.last === id) return Math.max(1, saved.stars);
  const next = { stars: saved.stars + 1, last: id };
  writeStored('localStorage', key, JSON.stringify(next));
  return next.stars;
}
