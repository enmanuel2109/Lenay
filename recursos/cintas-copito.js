const key = 'lenay.copito.cintas';
export const tapeIds = ['ventana', 'toldo', 'minuto', 'marea', 'doce'];
const session = {};

export function readCopitoProgress() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(key));
  } catch {
    // Conserva las cintas de la partida cuando el navegador bloquea el almacenamiento.
  }

  return Object.fromEntries(tapeIds.flatMap(id => {
    const score = Math.max(Number.isInteger(saved?.[id]) ? saved[id] : -1, session[id] ?? -1);
    return score >= 0 ? [[id, Math.min(3, score)]] : [];
  }));
}

export function hasUnlockedCopitoRoom(progress = readCopitoProgress()) {
  return tapeIds.every(id => Object.hasOwn(progress, id));
}

export function saveCopitoProgress(id, sparks) {
  if (!tapeIds.includes(id)) return;
  const progress = readCopitoProgress();
  session[id] = Math.max(progress[id] ?? 0, sparks);
  try {
    localStorage.setItem(key, JSON.stringify({ ...progress, [id]: session[id] }));
  } catch {
    // Se podrá seguir jugando en esta pestaña.
  }
}
