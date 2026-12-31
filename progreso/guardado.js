import { readStoredJson, removeStored, writeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';
import { readCopitoProgress, readCopitoSecrets, saveCopitoProgress, saveCopitoSecret } from '../recursos/cintas-copito.js?v=e7d014bf9da2';
import { keepStars, readStars } from '../deseo/hora.js?v=009994619f38';
import { secrets } from './codigo.js?v=3149437170a8';

const roomKey = 'lenay.cuarto.secretos';

export function readProgress() {
  const room = ['localStorage', 'sessionStorage'].map(storage => readStoredJson(storage, roomKey)).filter(Array.isArray).flat();
  return {
    scores: readCopitoProgress(),
    hidden: readCopitoSecrets(),
    found: secrets.filter(id => room.includes(id)),
    stars: Math.min(11, readStars().stars),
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

export function saveProgress({ scores, hidden, found, stars }) {
  for (const [id, grade] of Object.entries(scores)) saveCopitoProgress(id, grade);
  for (const id of hidden) saveCopitoSecret(id);
  if (found.length) {
    const room = JSON.stringify([...new Set([...readProgress().found, ...found])]);
    if (!writeStored('localStorage', roomKey, room)) writeStored('sessionStorage', roomKey, room);
  }
  keepStars(stars);
}

// En una ventana privada o con los datos bloqueados, lo recuperado se perdería al cerrar.
export function canKeep() {
  const key = 'lenay.prueba';
  const kept = writeStored('localStorage', key, '1');
  removeStored('localStorage', key);
  return kept;
}
