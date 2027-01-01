// El progreso cabe en 15 letras: cintas con sus estrellas, estrellas escondidas, secretos y deseos.
// No lleva nada personal. Los últimos 22 bits comprueban que el código es bueno.
export const tapes = ['ventana', 'toldo', 'minuto', 'marea', 'doce', 'rebote', 'ascensor', 'viento', 'neon', 'espera', 'once'];
// El orden no puede cambiar: los códigos ya repartidos dependen de él. Lo nuevo, con otra versión.
export const secrets = ['saturno', 'boluda', 'planeta', 'vinilo', 'ventana', 'guitarra', 'jeep', 'copito'];

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const LENGTH = 15;
const CHECK = 22n;
const PAYLOAD = 53n;
// 1, lo normal. De 2 a 8, la última estrella de deseo es de la 11:11 en la que se hizo el código (número 0 a 6).
const VERSION = 1n;
const LAST_VERSION = 8n;

const mask = bits => (1n << bits) - 1n;

function hash(text) {
  let value = 0x811c9dc5;
  for (const letter of text) value = Math.imul(value ^ letter.charCodeAt(0), 0x01000193) >>> 0;
  value = Math.imul(value ^ value >>> 15, 0x2c1b3c6d) >>> 0;
  value = Math.imul(value ^ value >>> 12, 0x297a2d39) >>> 0;
  return BigInt((value ^ value >>> 15) >>> 0);
}
// Mezcla los datos con la comprobación para que dos progresos parecidos no den códigos parecidos.
const veil = check => (hash(`velo ${check}`) << 32n | hash(`copito ${check}`)) & mask(PAYLOAD);
const checkOf = payload => hash(`11:11 ${payload}`) & mask(CHECK);
const flags = (list, has) => list.reduce((bits, id, position) => bits | (has.includes(id) ? 1n << BigInt(position) : 0n), 0n);

export function encode({ scores = {}, hidden = [], found = [], stars = 0, lit }) {
  const grades = tapes.reduce((sum, id) => sum * 5n + BigInt(Object.hasOwn(scores, id) ? scores[id] + 1 : 0), 0n);
  let payload = lit === undefined ? VERSION : VERSION + 1n + BigInt(lit);
  payload = payload << 26n | grades;
  payload = payload << 11n | flags(tapes, hidden);
  payload = payload << 8n | flags(secrets, found);
  payload = payload << 4n | BigInt(Math.min(11, Math.max(0, stars)));
  const check = checkOf(payload);
  let value = (payload ^ veil(check)) << CHECK | check;
  let code = '';
  for (let step = 0; step < LENGTH; step++) {
    code = ALPHABET[Number(value & 31n)] + code;
    value >>= 5n;
  }
  return code.match(/.{5}/g).join('-');
}

// Admite el código con o sin guiones, en minúsculas, con letras que se confunden o el enlace entero.
export function decode(text) {
  const letters = String(text).split('#').pop().toUpperCase().replace(/[\s\-–—.]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  if (letters.length !== LENGTH || [...letters].some(letter => !ALPHABET.includes(letter))) return null;
  const value = [...letters].reduce((sum, letter) => sum << 5n | BigInt(ALPHABET.indexOf(letter)), 0n);
  const check = value & mask(CHECK);
  let payload = value >> CHECK ^ veil(check);
  if (checkOf(payload) !== check) return null;
  const take = bits => {
    const part = payload & mask(bits);
    payload >>= bits;
    return part;
  };
  const stars = Number(take(4n));
  const found = take(8n);
  const hidden = take(11n);
  let grades = take(26n);
  if (payload < VERSION || payload > LAST_VERSION || stars > 11 || grades >= 5n ** 11n) return null;
  const scores = {};
  for (const id of [...tapes].reverse()) {
    const grade = Number(grades % 5n);
    grades /= 5n;
    if (grade) scores[id] = grade - 1;
  }
  const list = (ids, bits) => ids.filter((id, position) => bits >> BigInt(position) & 1n);
  return { scores, hidden: list(tapes, hidden), found: list(secrets, found), stars, lit: payload > VERSION ? Number(payload - VERSION - 1n) : undefined };
}
