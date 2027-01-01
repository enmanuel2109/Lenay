import { hasUnlockedCopitoRoom, onProgressChange, readCopitoProgress, roomTapeIds } from '../recursos/cintas-copito.js?v=823bcc90ba58';
import { readStored, readStoredJson, writeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';

const doorKey = 'lenay.cuarto.puerta';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const progress = readCopitoProgress();
const recovered = roomTapeIds.filter(id => Object.hasOwn(progress, id)).length;
const lock = document.getElementById('room-lock');
const unlocked = hasUnlockedCopitoRoom(progress);
// La primera vez que se entra con las once cintas, la puerta se abre delante de quien llega.
// Con #puerta en la dirección se puede volver a ver.
const ceremony = unlocked && !calm && (location.hash === '#puerta' || !readStored('localStorage', doorKey));
// Quien viene de una puerta ve el cuarto antes de que salga la pista.
const arriving = ceremony || (location.hash === '#entrada' && !calm);

if (unlocked) {
  lock.hidden = !ceremony;
  try {
    const room = loadRoom();
    // Si la entrada falla, el cuarto se abre igual.
    if (ceremony) await openDoor(room).catch(() => {});
    (await room)();
    lock.hidden = true;
  } catch {
    document.getElementById('room-content').replaceChildren();
    document.getElementById('room-hint').hidden = true;
    lock.hidden = false;
    document.getElementById('lock-title').textContent = 'El cuarto no pudo abrirse';
    document.getElementById('lock-requirement').textContent = 'Tu progreso está guardado. Recarga la página para volver a intentar.';
  }
} else {
  showDoor();
}

// El dibujo se coloca nada más saber que la puerta está abierta, sin esperar a los demás módulos.
function placeRoom() {
  // La miniatura de fondo, antes que nada.
  Object.assign(new Image(), { fetchPriority: 'high', src: '../assets/cuarto-pixel-mini.webp' });
  const template = document.getElementById('room-template');
  document.getElementById('room-content').replaceChildren(template.content.cloneNode(true));
  document.getElementById('room-hint').hidden = false;
}

// Durante la entrada, el cuarto se descarga detrás de la puerta.
function fetchArt() {
  const { sizes, srcset, src } = document.getElementById('room-template').content.querySelector('.room-art');
  Object.assign(new Image(), { sizes, srcset, src });
}

async function loadRoom() {
  if (ceremony) fetchArt();
  else placeRoom();
  const [{ secrets }, { initRoomPlayer }, { initRoomView }, { initRoomAlbum }, { initRoomHints }] = await Promise.all([
    import('./archivos.js?v=d1597f8c6e7c'),
    import('./reproductor.js?v=ab3a96ef01d8'),
    import('./paseo.js?v=d09f5c35e610'),
    import('./album.js?v=6ac017cbd033'),
    import('./pistas.js?v=d95437d27ca4'),
  ]);
  return () => {
    if (ceremony) placeRoom();
    document.querySelector('.room-cabinet').classList.toggle('is-arriving', ceremony);
    initRoom(secrets, initRoomPlayer(), initRoomView(), initRoomAlbum, initRoomHints);
  };
}

function countTapes(amount) {
  document.getElementById('lock-progress').textContent = `${amount} de ${roomTapeIds.length} cintas recuperadas`;
}

function showDoor() {
  const missing = roomTapeIds.length - recovered;
  countTapes(recovered);
  if (recovered) {
    document.getElementById('lock-requirement').textContent = missing === 1 ? 'Solo te falta una cinta para abrirla.' : `Te faltan ${missing} cintas para abrirla.`;
    document.getElementById('lock-play').firstChild.textContent = 'Seguir jugando ';
  }
  import('./puerta.js?v=01de49f3952e')
    .then(({ initRoomDoor }) => initRoomDoor({ canvas: document.getElementById('door-canvas'), recovered }))
    .then(door => calm || door.fill())
    .catch(() => {});
}

async function openDoor(room) {
  const title = document.getElementById('lock-title');
  const text = document.getElementById('lock-requirement');
  const enter = document.getElementById('lock-enter');
  const view = document.getElementById('door-view');
  const skip = new AbortController();
  lock.classList.add('is-opening');
  title.textContent = 'Las once cintas';
  text.textContent = 'Cada una vuelve a su sitio en el arco.';
  countTapes(0);
  document.getElementById('lock-play').hidden = document.getElementById('lock-restore').hidden = true;
  enter.hidden = false;
  enter.addEventListener('click', () => skip.abort(), { once: true });
  const { initRoomDoor } = await import('./puerta.js?v=01de49f3952e');
  const door = await initRoomDoor({ canvas: document.getElementById('door-canvas'), recovered, opening: true, onTape: countTapes });
  try {
    await door.fill(skip.signal);
    title.textContent = 'La puerta se abre';
    text.textContent = 'Copito entra primero.';
    await door.unlock(skip.signal);
  } catch (error) {
    if (!skip.signal.aborted) throw error;
  }
  await room;
  // La luz sale de la puerta y llena la página; detrás ya espera el cuarto.
  const box = view.getBoundingClientRect();
  const light = document.createElement('div');
  light.className = 'room-light';
  light.style.setProperty('--x', `${box.left + box.width / 2}px`);
  light.style.setProperty('--y', `${box.top + box.height * .56}px`);
  document.body.append(light);
  view.classList.add('is-crossing');
  await new Promise(done => { setTimeout(done, 980); });
  door.finish();
  writeStored('localStorage', doorKey, 'abierta');
  window.scrollTo({ top: 0, behavior: 'instant' });
  light.classList.add('is-leaving');
  setTimeout(() => light.remove(), 1300);
}

// Si la puerta cambia mientras esta página espera (al recuperar el progreso en otra pestaña), se pone al día.
onProgressChange(() => {
  const now = readCopitoProgress();
  if (!unlocked && recovered !== roomTapeIds.filter(id => Object.hasOwn(now, id)).length) location.reload();
});

function initRoom(secrets, player, view, initRoomAlbum, initRoomHints) {
  // Los adornos se cargan aparte: si fallan, el cuarto sigue igual.
  const life = import('./vida.js?v=8646ffc3b498');
  // Con movimiento reducido no hay gestos: cada secreto se abre al tocarlo.
  let touch;
  if (!calm) import('./tactil.js?v=056a6300eefc').then(({ initRoomTouch }) => initRoomTouch()).then(ready => { touch = ready; }).catch(() => {});
  const finaleKey = 'lenay.cuarto.final';
  const foundKey = 'lenay.cuarto.secretos';
  const hintKey = 'lenay.cuarto.pista';
  const readFound = () => ['localStorage', 'sessionStorage'].map(storage => readStoredJson(storage, foundKey))
    .flatMap(ids => Array.isArray(ids) ? ids : []).filter(id => typeof id === 'string' && Object.hasOwn(secrets, id));
  const found = new Set(readFound());
  const objects = [...document.querySelectorAll('.room-object')];
  const hint = document.getElementById('hint-dialog');
  const hintButton = document.getElementById('room-hint');
  const dialog = document.getElementById('secret-dialog');
  const title = document.getElementById('secret-title');
  const icon = document.getElementById('secret-icon');
  const list = document.getElementById('secret-files');
  const album = initRoomAlbum(objects, secrets, iconOf, openSecret);
  const hints = initRoomHints({ dialog: hint, objects, secrets, found, iconOf, reveal });
  let opener;
  let reacting;
  let shown;
  let isNew = false;
  let finale;

  // El final solo se descarga con el álbum completo. La primera vez empieza solo; después espera en el reloj.
  function openFinale() {
    finale ??= Promise.all([import('./final.js?v=8d6e58e82d51'), life])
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
    if (reacting || document.querySelector('dialog[open]')) return;
    writeStored('localStorage', finaleKey, 'visto');
    await play();
    if (!document.querySelector('dialog[open]')) hints.suggestKeep();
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
    // La ventana toma la forma de lo que se ve, para no rodear un vídeo vertical de franjas.
    dialog.classList.toggle('is-tall', file.ratio < 1);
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
    dialog.dataset.secret = id;
    opener = from;
    shown = object;
    isNew = !found.has(id);
    renderFiles(secret.files);
    dialog.showModal();
    openFile(secret.files[0]);
    // Otra pestaña puede haber guardado más desde que se abrió esta.
    for (const other of readFound()) found.add(other);
    found.add(id);
    const discovery = JSON.stringify([...found]);
    if (!writeStored('localStorage', foundKey, discovery)) writeStored('sessionStorage', foundKey, discovery);
    renderDiscovery();
  }

  // Primero el gesto y después el secreto. Con un segundo toque se abre sin esperar.
  async function touchSecret(object) {
    if (!touch || reacting === object) {
      reacting = undefined;
      return openSecret(object);
    }
    reacting = object;
    player.prime();
    try {
      await touch.react(object);
    } catch { /* Sin gesto, el secreto se abre igual. */ }
    if (reacting !== object) return;
    reacting = undefined;
    if (!document.querySelector('dialog[open], .room-scene.is-finale')) openSecret(object);
  }

  for (const object of objects) object.addEventListener('click', () => touchSecret(object));
  dialog.addEventListener('close', () => {
    player.close();
    opener?.focus({ preventScroll: true });
    if (isNew) album.stick(shown).then(celebrate).catch(() => {});
    else if (opener !== shown) view.show(shown);
  });
  // La última pista lleva la mirada hasta el secreto y lo ilumina un momento.
  function reveal(object) {
    view.show(object);
    object.classList.add('is-hinted');
    object.focus({ preventScroll: true });
    object.closest('.room-cabinet').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    setTimeout(() => object.classList.remove('is-hinted'), 4200);
  }

  hintButton.addEventListener('click', () => hints.open());
  hint.addEventListener('close', () => {
    writeStored('sessionStorage', hintKey, 'seen');
    if (hint.returnValue !== 'reveal') hintButton.focus({ preventScroll: true });
    hint.returnValue = '';
    celebrate().catch(() => {});
  });
  onProgressChange(() => {
    const before = found.size;
    for (const id of readFound()) found.add(id);
    if (found.size !== before) renderDiscovery();
  });
  renderDiscovery();
  life.then(({ initRoomLife }) => initRoomLife()).catch(() => {});
  // Quien ya tenía los ocho lo ve al entrar, cuando la vista termina de pasear.
  setTimeout(() => celebrate().catch(() => {}), 3200);
  // El saludo es para quien aún no conoce ningún secreto.
  if (found.size || readStored('sessionStorage', hintKey)) return;
  if (!arriving) return hints.welcome();
  setTimeout(() => {
    if (!reacting && !document.querySelector('dialog[open]')) hints.welcome();
  }, 1900);
}
