const key = 'lenay.copito.cintas';
const runKey = 'lenay.copito.partida';
export const tapeIds = ['ventana', 'toldo', 'minuto', 'marea', 'doce'];
const session = {};
const storage = ['localStorage', 'sessionStorage'];

function read(storageName, item) {
  try {
    return JSON.parse(window[storageName].getItem(item));
  } catch {
    return null;
  }
}

function write(item, value) {
  const json = JSON.stringify(value);
  for (const storageName of storage) {
    try { window[storageName].setItem(item, json); } catch {}
  }
}

export function readCopitoProgress() {
  const saved = [session, ...storage.map(name => read(name, key))];
  return Object.fromEntries(tapeIds.flatMap(id => {
    const score = Math.max(...saved.map(record => Number.isInteger(record?.[id]) ? record[id] : -1));
    return score >= 0 ? [[id, Math.min(3, score)]] : [];
  }));
}

export function hasUnlockedCopitoRoom(progress = readCopitoProgress()) {
  return tapeIds.every(id => Object.hasOwn(progress, id));
}

export function saveCopitoProgress(id, sparks) {
  if (!tapeIds.includes(id) || !Number.isInteger(sparks) || sparks < 0 || sparks > 3) return;
  const progress = readCopitoProgress();
  session[id] = Math.max(progress[id] ?? 0, sparks);
  write(key, { ...progress, [id]: session[id] });
}

export function readCopitoRun() {
  const latest = storage.map(name => read(name, runKey))
    .filter(record => Number.isFinite(record?.updatedAt))
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  return latest?.run ?? null;
}

export function saveCopitoRun(run) {
  write(runKey, { run, updatedAt: Date.now() });
}
