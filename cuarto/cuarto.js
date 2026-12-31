import { hasUnlockedCopitoRoom, readCopitoProgress, roomTapeIds } from '../recursos/cintas-copito.js?v=f5130c206616';
import { readStored, readStoredJson, writeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';

// Quien llega por la puerta del juego ve el cuarto antes de que salga la pista.
const arriving = location.hash === '#entrada' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const progress = readCopitoProgress();
const lock = document.getElementById('room-lock');
const unlocked = hasUnlockedCopitoRoom(progress);

if (unlocked) {
  try {
    const [{ secrets }, { initRoomPlayer }, { initRoomView }, { initRoomAlbum }] = await Promise.all([
      import('./archivos.js?v=37b6b0d1e40e'),
      import('./reproductor.js?v=3766879bf01f'),
      import('./paseo.js?v=d09f5c35e610'),
      import('./album.js?v=6ac017cbd033'),
    ]);
    const template = document.getElementById('room-template');
    document.getElementById('room-content').replaceChildren(template.content.cloneNode(true));
    lock.hidden = true;
    initRoom(secrets, initRoomPlayer(), initRoomView(), initRoomAlbum);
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

function initRoom(secrets, player, view, initRoomAlbum) {
  // Los adornos se cargan aparte: si fallan, el cuarto sigue igual.
  const life = import('./vida.js?v=8eb9139aa2e9');
  const finaleKey = 'lenay.cuarto.final';
  const foundKey = 'lenay.cuarto.secretos';
  const hintKey = 'lenay.cuarto.pista';
  const saved = ['localStorage', 'sessionStorage'].map(storage => readStoredJson(storage, foundKey));
  const found = new Set(saved.flatMap(ids => Array.isArray(ids) ? ids : [])
    .filter(id => typeof id === 'string' && Object.hasOwn(secrets, id)));
  const objects = [...document.querySelectorAll('.room-object')];
  const hint = document.getElementById('hint-dialog');
  const hintButton = document.getElementById('room-hint');
  const dialog = document.getElementById('secret-dialog');
  const title = document.getElementById('secret-title');
  const icon = document.getElementById('secret-icon');
  const list = document.getElementById('secret-files');
  const album = initRoomAlbum(objects, secrets, iconOf, openSecret);
  let opener;
  let shown;
  let isNew = false;
  let finale;

  // El final solo se descarga con el álbum completo. La primera vez empieza solo; después espera en el reloj.
  function openFinale() {
    finale ??= Promise.all([import('./final.js?v=92602f5dd180'), life])
      .then(([{ initRoomFinale }, { ambient }]) => initRoomFinale(view, ambient));
    return finale;
  }

  async function celebrate() {
    if (found.size < objects.length) return;
    const { play, rest } = await openFinale();
    if (readStored('localStorage', finaleKey)) {
      rest();
      return;
    }
    if (document.querySelector('dialog[open]')) return;
    writeStored('localStorage', finaleKey, 'visto');
    play();
  }

  function iconOf(object) {
    return object.dataset.icon ?? object.querySelector('img')?.src ?? '../juego/assets/copito-quieto.webp';
  }

  function renderDiscovery() {
    album.render(found);
    for (const object of objects) object.classList.toggle('is-found', found.has(object.dataset.secret));
  }

  function openFile(file) {
    for (const button of list.children) button.setAttribute('aria-pressed', String(button.dataset.file === file.id));
    player.open(file);
  }

  function renderFiles(files) {
    list.hidden = files.length < 2;
    list.replaceChildren(...(list.hidden ? [] : files.map(file => {
      const button = document.createElement('button');
      const thumb = document.createElement('img');
      button.type = 'button';
      button.className = 'secret-file';
      button.dataset.file = file.id;
      thumb.src = `media/${file.id}-poster.webp`;
      thumb.alt = '';
      thumb.width = 96;
      thumb.height = 64;
      button.title = file.label;
      button.setAttribute('aria-label', `${file.type === 'photo' ? 'Foto' : 'Vídeo'}: ${file.label}`);
      button.classList.toggle('is-video', file.type === 'video');
      button.append(thumb);
      button.addEventListener('click', () => openFile(file));
      return button;
    })));
  }

  function openSecret(object, from = object) {
    const id = object.dataset.secret;
    const secret = secrets[id];
    title.textContent = secret.title;
    icon.src = iconOf(object);
    dialog.classList.toggle('is-tall', secret.files.every(file => file.ratio < 1));
    dialog.dataset.secret = id;
    opener = from;
    shown = object;
    isNew = !found.has(id);
    renderFiles(secret.files);
    dialog.showModal();
    openFile(secret.files[0]);
    found.add(id);
    const discovery = JSON.stringify([...found]);
    if (!writeStored('localStorage', foundKey, discovery)) writeStored('sessionStorage', foundKey, discovery);
    renderDiscovery();
  }

  for (const object of objects) object.addEventListener('click', () => openSecret(object));
  dialog.addEventListener('close', () => {
    player.close();
    opener?.focus({ preventScroll: true });
    if (isNew) album.stick(shown).then(celebrate).catch(() => {});
    else if (opener !== shown) view.show(shown);
  });
  hintButton.hidden = false;
  hintButton.addEventListener('click', () => hint.showModal());
  hint.addEventListener('close', () => {
    writeStored('sessionStorage', hintKey, 'seen');
    hintButton.focus({ preventScroll: true });
    celebrate().catch(() => {});
  });
  renderDiscovery();
  life.then(({ initRoomLife }) => initRoomLife()).catch(() => {});
  // Quien ya tenía los ocho lo ve al entrar, cuando la vista termina de pasear.
  setTimeout(() => celebrate().catch(() => {}), 3200);
  if (readStored('sessionStorage', hintKey)) return;
  if (!arriving) return hint.showModal();
  setTimeout(() => {
    if (!document.querySelector('dialog[open]')) hint.showModal();
  }, 1900);
}
