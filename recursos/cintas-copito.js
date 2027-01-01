import { readStored, readStoredJson, writeStored } from './almacenamiento.js?v=e1f94ec466d6';

const key = 'lenay.copito.cintas';
const runKey = 'lenay.copito.partida';
const markKey = 'lenay.copito.marcas';
const secretKey = 'lenay.copito.escondidas';
export const tapeIds = ['ventana', 'toldo', 'minuto', 'marea', 'doce', 'rebote', 'ascensor', 'viento', 'neon', 'espera', 'once'];
// Cintas que abren el cuarto. Para pedir solo las cinco primeras: tapeIds.slice(0, 5).
export const roomTapeIds = tapeIds;
const session = {};
const sessionMarks = {};
const sessionSecrets = new Set();
const storage = ['localStorage', 'sessionStorage'];

function write(item, value) {
  const json = JSON.stringify(value);
  for (const name of storage) writeStored(name, item, json);
}

export function readCopitoProgress() {
  const saved = [session, ...storage.map(name => readStoredJson(name, key))];
  return Object.fromEntries(tapeIds.flatMap(id => {
    const score = Math.max(...saved.map(record => Number.isInteger(record?.[id]) ? record[id] : -1));
    return score >= 0 ? [[id, Math.min(3, score)]] : [];
  }));
}

export function hasUnlockedCopitoRoom(progress = readCopitoProgress()) {
  return roomTapeIds.every(id => Object.hasOwn(progress, id));
}

export function saveCopitoProgress(id, sparks) {
  if (!tapeIds.includes(id) || !Number.isInteger(sparks) || sparks < 0 || sparks > 3) return;
  const progress = readCopitoProgress();
  session[id] = Math.max(progress[id] ?? 0, sparks);
  write(key, { ...progress, [id]: session[id] });
}

// Una marca es un recorrido completo: primero cuentan las estrellas y, a igualdad, el tiempo.
// Se compara en segundos enteros, que son los que se ven.
export const markSeconds = time => Math.floor(time / 1000);

function beats(mark, other) {
  return !other || mark.stars > other.stars || (mark.stars === other.stars && markSeconds(mark.time) < markSeconds(other.time));
}

function isMark(mark) {
  return Number.isInteger(mark?.stars) && mark.stars >= 0 && mark.stars <= 3 && Number.isFinite(mark.time) && mark.time > 0;
}

export function readCopitoMarks() {
  const progress = readCopitoProgress();
  const saved = [sessionMarks, ...storage.map(name => readStoredJson(name, markKey))];
  return Object.fromEntries(tapeIds.flatMap(id => {
    const best = saved.map(record => record?.[id]).filter(isMark).reduce((a, b) => (beats(b, a) ? b : a), undefined);
    // Si las estrellas llegaron de otro dispositivo, el tiempo de un recorrido con menos no les corresponde.
    return best && best.stars >= (progress[id] ?? 0) ? [[id, best]] : [];
  }));
}

// Devuelve si el recorrido mejora lo que había. Las cintas de antes de medir el tiempo solo tienen estrellas.
export function saveCopitoMark(id, stars, time) {
  const mark = { stars, time };
  if (!tapeIds.includes(id) || !isMark(mark)) return false;
  const marks = readCopitoMarks();
  if (!beats(mark, marks[id]) || stars < (readCopitoProgress()[id] ?? 0)) return false;
  sessionMarks[id] = mark;
  write(markKey, { ...marks, [id]: mark });
  return true;
}

export function readCopitoSecrets() {
  const saved = storage.map(name => readStoredJson(name, secretKey)).filter(Array.isArray).flat();
  return tapeIds.filter(id => sessionSecrets.has(id) || saved.includes(id));
}

export function saveCopitoSecret(id) {
  if (!tapeIds.includes(id)) return;
  sessionSecrets.add(id);
  write(secretKey, readCopitoSecrets());
}

export function readCopitoRun() {
  const latest = storage.map(name => readStoredJson(name, runKey))
    .filter(record => Number.isFinite(record?.updatedAt))
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  return latest?.run ?? null;
}

export function saveCopitoRun(run) {
  write(runKey, { run, updatedAt: Date.now() });
}

// Avisa cuando el progreso cambia en otra pestaña, y también al volver a esta: en el móvil, una página
// dormida no se entera hasta que se mira de nuevo.
const progressKeys = [key, markKey, secretKey, 'lenay.cuarto.secretos', 'lenay.deseos'];

export function onProgressChange(update) {
  const read = () => progressKeys.map(name => readStored('localStorage', name)).join('|');
  let known = read();
  const check = () => {
    const current = read();
    if (current === known) return;
    known = current;
    update();
  };
  window.addEventListener('storage', check);
  window.addEventListener('pageshow', check);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) check();
  });
}
