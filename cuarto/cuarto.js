import { hasUnlockedCopitoRoom, readCopitoProgress, tapeIds } from '../recursos/cintas-copito.js?v=48bdc02227c4';

const progress = readCopitoProgress();
const lock = document.getElementById('room-lock');
const unlocked = hasUnlockedCopitoRoom(progress);

if (unlocked) {
  const [{ secrets }, { initRoomPlayer }] = await Promise.all([
    import('./archivos.js?v=8a4a168fc96d'),
    import('./reproductor.js?v=3b017def68e7'),
  ]);
  const template = document.getElementById('room-template');
  document.getElementById('room-content').replaceChildren(template.content.cloneNode(true));
  lock.hidden = true;
  initRoom(secrets, initRoomPlayer());
} else {
  const tapes = document.getElementById('lock-tapes');
  const indicator = document.getElementById('lock-progress');
  let recovered = 0;
  for (const id of tapeIds) {
    const tape = document.createElement('span');
    const complete = Object.hasOwn(progress, id);
    if (complete) recovered++;
    tape.className = 'room-tape';
    tape.classList.toggle('is-recovered', complete);
    tapes.append(tape);
  }
  indicator.textContent = `${recovered} de ${tapeIds.length} cintas recuperadas`;
}

window.addEventListener('pageshow', event => {
  if (event.persisted && unlocked !== hasUnlockedCopitoRoom()) location.reload();
});

function initRoom(secrets, player) {
  const foundKey = 'lenay.cuarto.secretos';
  const hintKey = 'lenay.cuarto.pista';
  const found = new Set();
  const objects = [...document.querySelectorAll('.room-object')];
  const indicator = document.getElementById('room-progress');
  const hint = document.getElementById('hint-dialog');
  const hintButton = document.getElementById('room-hint');
  const dialog = document.getElementById('secret-dialog');
  const title = document.getElementById('secret-title');
  const clue = document.getElementById('secret-clue');
  const icon = document.getElementById('secret-icon');
  let opener;

  try {
    const saved = JSON.parse(localStorage.getItem(foundKey));
    if (Array.isArray(saved)) {
      for (const id of saved) {
        if (typeof id === 'string' && Object.hasOwn(secrets, id)) found.add(id);
      }
    }
  } catch {
    // Los descubrimientos siguen funcionando si el navegador bloquea el almacenamiento.
  }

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
    try { localStorage.setItem(foundKey, JSON.stringify([...found])); } catch {}
    renderDiscovery();
  }

  for (const object of objects) object.addEventListener('click', () => openSecret(object));
  dialog.addEventListener('close', () => {
    player.close();
    opener?.focus({ preventScroll: true });
  });
  hintButton.addEventListener('click', () => hint.showModal());
  hint.addEventListener('close', () => {
    try { sessionStorage.setItem(hintKey, 'seen'); } catch {}
    hintButton.focus({ preventScroll: true });
  });
  renderDiscovery();
  let showHint = true;
  try { showHint = !sessionStorage.getItem(hintKey); } catch {}
  if (showHint) hint.showModal();
}
