import { hasUnlockedCopitoRoom, readCopitoProgress, roomTapeIds } from '../recursos/cintas-copito.js?v=b01af1830a1e';
import { readStored, readStoredJson, writeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';

// Quien llega por la puerta del juego ve el cuarto antes de que salga la pista.
const arriving = location.hash === '#entrada' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const progress = readCopitoProgress();
const lock = document.getElementById('room-lock');
const unlocked = hasUnlockedCopitoRoom(progress);

if (unlocked) {
  try {
    const [{ secrets }, { initRoomPlayer }] = await Promise.all([
      import('./archivos.js?v=8a4a168fc96d'),
      import('./reproductor.js?v=2ba877eed615'),
    ]);
    const template = document.getElementById('room-template');
    document.getElementById('room-content').replaceChildren(template.content.cloneNode(true));
    lock.hidden = true;
    initRoom(secrets, initRoomPlayer());
  } catch {
    document.getElementById('room-content').replaceChildren();
    lock.hidden = false;
    document.getElementById('lock-title').textContent = 'El cuarto no pudo abrirse';
    document.getElementById('lock-requirement').textContent = 'Tu progreso está guardado. Recarga la página para volver a intentar.';
  }
} else {
  const tapes = document.getElementById('lock-tapes');
  const indicator = document.getElementById('lock-progress');
  let recovered = 0;
  for (const id of roomTapeIds) {
    const tape = document.createElement('span');
    const complete = Object.hasOwn(progress, id);
    if (complete) recovered++;
    tape.className = 'room-tape';
    tape.classList.toggle('is-recovered', complete);
    tapes.append(tape);
  }
  indicator.textContent = `${recovered} de ${roomTapeIds.length} cintas recuperadas`;
}

window.addEventListener('pageshow', event => {
  if (event.persisted && unlocked !== hasUnlockedCopitoRoom()) location.reload();
});

function initRoom(secrets, player) {
  const foundKey = 'lenay.cuarto.secretos';
  const hintKey = 'lenay.cuarto.pista';
  const saved = ['localStorage', 'sessionStorage'].map(storage => readStoredJson(storage, foundKey));
  const found = new Set(saved.flatMap(ids => Array.isArray(ids) ? ids : [])
    .filter(id => typeof id === 'string' && Object.hasOwn(secrets, id)));
  const objects = [...document.querySelectorAll('.room-object')];
  const indicator = document.getElementById('room-progress');
  const hint = document.getElementById('hint-dialog');
  const hintButton = document.getElementById('room-hint');
  const dialog = document.getElementById('secret-dialog');
  const title = document.getElementById('secret-title');
  const clue = document.getElementById('secret-clue');
  const icon = document.getElementById('secret-icon');
  let opener;

  function renderDiscovery() {
    indicator.textContent = `${found.size} de ${objects.length} secretos`;
    for (const object of objects) object.classList.toggle('is-found', found.has(object.dataset.secret));
  }

  function openSecret(object) {
    const id = object.dataset.secret;
    const secret = secrets[id];
    title.textContent = secret.title;
    clue.textContent = secret.clue;
    icon.src = object.querySelector('img').src;
    dialog.dataset.secret = id;
    opener = object;
    dialog.showModal();
    player.open(id);
    found.add(id);
    const discovery = JSON.stringify([...found]);
    if (!writeStored('localStorage', foundKey, discovery)) writeStored('sessionStorage', foundKey, discovery);
    renderDiscovery();
  }

  for (const object of objects) object.addEventListener('click', () => openSecret(object));
  dialog.addEventListener('close', () => {
    player.close();
    opener?.focus({ preventScroll: true });
  });
  hintButton.addEventListener('click', () => hint.showModal());
  hint.addEventListener('close', () => {
    writeStored('sessionStorage', hintKey, 'seen');
    hintButton.focus({ preventScroll: true });
  });
  renderDiscovery();
  if (readStored('sessionStorage', hintKey)) return;
  if (!arriving) return hint.showModal();
  setTimeout(() => {
    if (!document.querySelector('dialog[open]')) hint.showModal();
  }, 1900);
}
