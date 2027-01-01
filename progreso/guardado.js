import { readStoredJson, removeStored, writeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';
import { readCopitoProgress, readCopitoSecrets, saveCopitoProgress, saveCopitoSecret } from '../recursos/cintas-copito.js?v=823bcc90ba58';
import { keepStars, litNow, readStars } from '../deseo/hora.js?v=aabb0e9aa65a';
import { secrets } from './codigo.js?v=e77ae3e68d30';

const roomKey = 'lenay.cuarto.secretos';
const doorKey = 'lenay.cuarto.puerta';
const finaleKey = 'lenay.cuarto.final';

export function readProgress() {
  const room = ['localStorage', 'sessionStorage'].map(storage => readStoredJson(storage, roomKey)).filter(Array.isArray).flat();
  return {
    scores: readCopitoProgress(),
    hidden: readCopitoSecrets(),
    found: secrets.filter(id => room.includes(id)),
    stars: Math.min(11, readStars().stars),
    lit: litNow(),
  };
}

export function countProgress({ scores, hidden, found, stars }) {
  const grades = Object.values(scores);
  return { tapes: grades.length, sparks: grades.reduce((sum, grade) => sum + grade, 0), hidden: hidden.length, secrets: found.length, wishes: stars };
}

// Lo mejor de cada lado: nada se borra y nada se cuenta dos veces.
export function joinProgress(mine, other) {
  const scores = { ...mine.scores };
  for (const [id, grade] of Object.entries(other.scores)) scores[id] = Math.max(scores[id] ?? 0, grade);
  return {
    scores,
    hidden: [...new Set([...mine.hidden, ...other.hidden])],
    found: [...new Set([...mine.found, ...other.found])],
    stars: Math.max(mine.stars, other.stars),
  };
}

export function saveProgress({ scores, hidden, found, stars, lit }) {
  for (const [id, grade] of Object.entries(scores)) saveCopitoProgress(id, grade);
  for (const id of hidden) saveCopitoSecret(id);
  if (found.length) {
    const room = JSON.stringify([...new Set([...readProgress().found, ...found])]);
    if (!writeStored('localStorage', roomKey, room)) writeStored('sessionStorage', roomKey, room);
  }
  // Quien trae secretos ya vio abrirse la puerta, y quien trae los ocho, el final: no se le recibe como nuevo.
  if (found.length) writeStored('localStorage', doorKey, 'abierta');
  if (found.length === secrets.length) writeStored('localStorage', finaleKey, 'visto');
  keepStars(stars, lit);
}

// En una ventana privada o con los datos bloqueados, lo recuperado se perdería al cerrar.
export function canKeep() {
  const key = 'lenay.prueba';
  const kept = writeStored('localStorage', key, '1');
  removeStored('localStorage', key);
  return kept;
}
