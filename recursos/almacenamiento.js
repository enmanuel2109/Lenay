export function readStored(storage, key) {
  try {
    return window[storage].getItem(key);
  } catch {
    return null;
  }
}

export function readStoredJson(storage, key) {
  try {
    return JSON.parse(readStored(storage, key));
  } catch {
    return null;
  }
}

export function writeStored(storage, key, value) {
  try {
    window[storage].setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeStored(storage, key) {
  try {
    window[storage].removeItem(key);
  } catch {
    // Sin almacenamiento no hay nada que borrar.
  }
}
