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
