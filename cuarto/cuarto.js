import { hasUnlockedCopitoRoom, readCopitoProgress, tapeIds } from '../recursos/cintas-copito.js?v=cd46926689a8';

const progress = readCopitoProgress();
const lock = document.getElementById('room-lock');
const unlocked = hasUnlockedCopitoRoom(progress);

if (unlocked) {
  const { secrets } = await import('./archivos.js?v=bcfa2bc690fa');
  const template = document.getElementById('room-template');
  document.getElementById('room-content').replaceChildren(template.content.cloneNode(true));
  lock.hidden = true;
  initRoom(secrets);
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

function initRoom(secrets) {
  const foundKey = 'lenay.cuarto.secretos';
  const hintKey = 'lenay.cuarto.pista';
  const found = new Set();
  const objects = [...document.querySelectorAll('.room-object')];
  const indicator = document.getElementById('room-progress');
  const hint = document.getElementById('hint-dialog');
  const hintButton = document.getElementById('room-hint');
  const dialog = document.getElementById('secret-dialog');
  const player = document.getElementById('secret-player');
  const external = document.getElementById('secret-external');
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
    const driveUrl = `https://drive.google.com/file/d/${secret.driveId}`;
    const frame = document.createElement('iframe');
    frame.title = `Detrás de cámaras de ${secret.title}`;
    frame.allow = 'fullscreen';
    frame.allowFullscreen = true;
    frame.src = `${driveUrl}/preview`;
    title.textContent = secret.title;
    clue.textContent = secret.clue;
    icon.src = object.querySelector('img').src;
    external.href = `${driveUrl}/view`;
    dialog.dataset.secret = id;
    player.replaceChildren(frame);
    opener = object;
    dialog.showModal();
    found.add(id);
    try { localStorage.setItem(foundKey, JSON.stringify([...found])); } catch {}
    renderDiscovery();
  }

  for (const object of objects) object.addEventListener('click', () => openSecret(object));
  dialog.addEventListener('close', () => {
    player.replaceChildren();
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
