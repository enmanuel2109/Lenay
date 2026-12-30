import { gifs } from '../recursos/gifs-1111.js?v=1f530b0c33cd';
import { openPhoto, loadImage } from '../recursos/imagen-local.js?v=74b003394cca';
import { paintStory, placeCard, storyWidth } from '../recursos/historia.js?v=7023ced34acb';
import { openShare, saveFile } from '../recursos/compartir.js?v=109678ebcccb';

const byId = id => document.getElementById(id);
const viewport = byId('viewport');
const surface = byId('surface');
const layer = byId('sticker-layer');
const photoImage = byId('photo');
const photoInput = byId('photo-input');
const emptyPreview = byId('decorate-empty');
const palette = byId('palette');
const zoomInput = byId('zoom');
const sizeInput = byId('size');
const rotationInput = byId('rotation');
const status = byId('decorate-status');
const pngButton = byId('export-png');
const gifButton = byId('export-gif');
const storyButton = byId('share-story');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const catalog = new Map(gifs.map(gif => [gif.id, gif]));
const paletteButtons = [];

let photo;
let demo = true;
let photoRevision = 0;
let openingPhoto = false;
let stickers = [];
let selectedId;
let nextId = 0;
let exporting = false;
let fit = { width: 0, height: 0 };
let view = { x: 0, y: 0, zoom: 1 };
let gesture;
let changingRange;
const pointers = new Map();
const history = [];

function dimensions() {
  return { width: photo.naturalWidth ?? photo.width, height: photo.naturalHeight ?? photo.height };
}

function saveUndo() {
  history.push({ stickers: stickers.map(sticker => ({ ...sticker })), selectedId });
  if (history.length > 35) history.shift();
}

function selected() {
  return stickers.find(sticker => sticker.id === selectedId);
}

function syncControls() {
  const sticker = selected();
  byId('sticker-tools').disabled = !sticker;
  byId('selection-label').textContent = sticker ? catalog.get(sticker.gif).name : 'Toca un GIF de la foto para editarlo';
  sizeInput.value = sticker?.size ?? 22;
  rotationInput.value = sticker?.rotation ?? 0;
  byId('size-value').textContent = `${sizeInput.value}%`;
  byId('rotation-value').textContent = `${rotationInput.value}°`;
  byId('undo').disabled = !history.length;
  byId('clear').disabled = !stickers.length;
  byId('bring-front').disabled = !sticker || stickers.at(-1)?.id === selectedId;
  byId('remove-sticker').disabled = !sticker;
  pngButton.disabled = !photo || openingPhoto || exporting;
  storyButton.disabled = pngButton.disabled;
  gifButton.disabled = pngButton.disabled || !stickers.length;
  photoInput.disabled = exporting;
  zoomInput.disabled = !photo;
  byId('zoom-out').disabled = !photo || view.zoom <= 1;
  byId('zoom-in').disabled = !photo || view.zoom >= 3;
  for (const button of paletteButtons) button.disabled = !photo;
}

function positionSticker(node, sticker) {
  const { width, height } = dimensions();
  node.style.left = `${100 * sticker.x}%`;
  node.style.top = `${100 * sticker.y}%`;
  node.style.width = `${sticker.size * Math.min(width, height) / width}%`;
  node.style.rotate = `${sticker.rotation}deg`;
}

function syncSelection() {
  for (const button of layer.children) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.id) === selectedId));
  }
  syncControls();
}

function renderStickers() {
  const animated = !document.hidden && !motion.matches;
  const nodes = new Map([...layer.children].map(node => [Number(node.dataset.id), node]));
  let nextNode = layer.firstElementChild;
  for (const sticker of stickers) {
    const gif = catalog.get(sticker.gif);
    let node = nodes.get(sticker.id);
    if (!node) {
      node = document.createElement('button');
      node.type = 'button';
      node.className = 'decorate-sticker';
      node.dataset.id = sticker.id;
      node.setAttribute('aria-label', gif.name + ' en la foto');
      node.title = gif.name;
      const image = new Image();
      image.alt = '';
      image.draggable = false;
      image.addEventListener('error', () => {
        if (image.src !== gif.poster) image.src = gif.poster;
      });
      node.append(image);
    }
    const source = animated ? gif.source : gif.poster;
    if (node.firstElementChild.src !== source) node.firstElementChild.src = source;
    positionSticker(node, sticker);
    if (node !== nextNode) layer.insertBefore(node, nextNode);
    nextNode = node.nextElementSibling;
    nodes.delete(sticker.id);
  }
  for (const node of nodes.values()) node.remove();
  syncSelection();
}

function addSticker(gif, x = .5, y = .5, size = 22) {
  const sticker = { id: ++nextId, gif, x, y, size, rotation: 0 };
  stickers.push(sticker);
  return sticker.id;
}

function placeSticker(gif, { x, y }) {
  if (!photo) return;
  const across = (x - view.x) / (fit.width * view.zoom);
  const down = (y - view.y) / (fit.height * view.zoom);
  saveUndo();
  selectedId = addSticker(gif, clamp(across, 0, 1), clamp(down, 0, 1));
  renderStickers();
}

function renderView() {
  const width = fit.width * view.zoom;
  const height = fit.height * view.zoom;
  const availableX = viewport.clientWidth - width;
  const availableY = viewport.clientHeight - height;
  view.x = availableX >= 0 ? availableX / 2 : clamp(view.x, availableX, 0);
  view.y = availableY >= 0 ? availableY / 2 : clamp(view.y, availableY, 0);
  Object.assign(surface.style, {
    width: `${width}px`, height: `${height}px`,
    left: `${view.x}px`, top: `${view.y}px`,
  });
  const percent = Math.round(view.zoom * 100);
  zoomInput.value = percent;
  byId('zoom-value').textContent = `${percent}%`;
  byId('zoom-out').disabled = percent <= 100;
  byId('zoom-in').disabled = percent >= 300;
}

function fitPhoto() {
  if (!photo) return;
  const { width, height } = dimensions();
  const scale = Math.min(viewport.clientWidth / width, viewport.clientHeight / height);
  fit = { width: width * scale, height: height * scale };
  renderView();
}

function zoomTo(value, x = viewport.clientWidth / 2, y = viewport.clientHeight / 2) {
  const zoom = clamp(value, 1, 3);
  const factor = zoom / view.zoom;
  view = { x: x + (view.x - x) * factor, y: y + (view.y - y) * factor, zoom };
  renderView();
}

function localPoint(event) {
  const box = viewport.getBoundingClientRect();
  return { x: event.clientX - box.left - viewport.clientLeft, y: event.clientY - box.top - viewport.clientTop };
}

function pinchGeometry() {
  const [a, b] = pointers.values();
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
}

viewport.addEventListener('pointerdown', event => {
  if (!photo || event.button !== 0 || pointers.size >= 2) return;
  const point = localPoint(event);
  pointers.set(event.pointerId, point);
  viewport.setPointerCapture(event.pointerId);
  if (pointers.size === 2) {
    gesture = { pinch: pinchGeometry() };
    return;
  }
  const node = event.target.closest('.decorate-sticker');
  selectedId = node ? Number(node.dataset.id) : undefined;
  node?.focus({ preventScroll: true });
  const sticker = selected();
  gesture = { point, sticker, x: sticker?.x ?? view.x, y: sticker?.y ?? view.y, moved: false };
  syncSelection();
});

viewport.addEventListener('pointermove', event => {
  if (!pointers.has(event.pointerId) || !gesture) return;
  const point = localPoint(event);
  pointers.set(event.pointerId, point);
  if (gesture.pinch) {
    if (pointers.size !== 2) return;
    const next = pinchGeometry();
    const previous = gesture.pinch;
    zoomTo(view.zoom * next.distance / previous.distance, previous.x, previous.y);
    view.x += next.x - previous.x;
    view.y += next.y - previous.y;
    gesture.pinch = next;
    renderView();
    return;
  }
  const dx = point.x - gesture.point.x;
  const dy = point.y - gesture.point.y;
  if (!gesture.moved && Math.hypot(dx, dy) < 3) return;
  if (gesture.sticker) {
    if (!gesture.moved) saveUndo();
    const sticker = gesture.sticker;
    sticker.x = clamp(gesture.x + dx / (fit.width * view.zoom), 0, 1);
    sticker.y = clamp(gesture.y + dy / (fit.height * view.zoom), 0, 1);
    const node = layer.querySelector(`[data-id="${sticker.id}"]`);
    if (node) positionSticker(node, sticker);
    byId('undo').disabled = !history.length;
  } else {
    view.x = gesture.x + dx;
    view.y = gesture.y + dy;
    renderView();
  }
  gesture.moved = true;
});

function finishGesture(event) {
  if (!pointers.delete(event.pointerId)) return;
  if (!pointers.size) gesture = undefined;
  else if (gesture?.pinch) {
    const [point] = pointers.values();
    gesture = { point, x: view.x, y: view.y, moved: false };
  }
}
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  viewport.addEventListener(event, finishGesture);
}

const stickerTransfer = 'application/x-lenay-sticker';
viewport.addEventListener('dragover', event => {
  if (!photo || !event.dataTransfer.types.includes(stickerTransfer)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
});
viewport.addEventListener('drop', event => {
  const gif = event.dataTransfer.getData(stickerTransfer);
  if (!photo || !catalog.has(gif)) return;
  event.preventDefault();
  placeSticker(gif, localPoint(event));
});

function undo() {
  const previous = history.pop();
  if (!previous) return;
  ({ stickers, selectedId } = previous);
  gesture = undefined;
  renderStickers();
}

function removeSticker() {
  if (!selected()) return;
  saveUndo();
  stickers = stickers.filter(sticker => sticker.id !== selectedId);
  selectedId = undefined;
  renderStickers();
}

layer.addEventListener('click', event => {
  const node = event.target.closest('.decorate-sticker');
  if (!node) return;
  selectedId = Number(node.dataset.id);
  syncSelection();
});
layer.addEventListener('focusin', event => {
  const node = event.target.closest('.decorate-sticker');
  if (!node) return;
  selectedId = Number(node.dataset.id);
  syncSelection();
});
layer.addEventListener('keydown', event => {
  const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (event.key === 'Delete' || event.key === 'Backspace') {
    event.preventDefault();
    removeSticker();
    palette.firstElementChild.focus();
  } else if (moves[event.key] && selected()) {
    event.preventDefault();
    saveUndo();
    const [dx, dy] = moves[event.key];
    const distance = event.shiftKey ? .05 : .015;
    const sticker = selected();
    sticker.x = clamp(sticker.x + dx * distance, 0, 1);
    sticker.y = clamp(sticker.y + dy * distance, 0, 1);
    positionSticker(event.target, sticker);
    syncControls();
  }
});

for (const gif of gifs) {
  const button = document.createElement('button');
  button.type = 'button';
  button.draggable = true;
  button.setAttribute('aria-label', 'Añadir ' + gif.name);
  button.title = gif.name;
  const icon = new Image();
  icon.src = gif.poster;
  icon.alt = '';
  button.append(icon);
  button.addEventListener('dragstart', event => {
    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData(stickerTransfer, gif.id);
    if (icon.complete) event.dataTransfer.setDragImage(icon, icon.width / 2, icon.height / 2);
  });
  button.addEventListener('click', () => {
    const offset = (stickers.length % 5 - 2) * .045 * Math.min(fit.width, fit.height);
    placeSticker(gif.id, { x: viewport.clientWidth / 2 + offset, y: viewport.clientHeight / 2 + offset });
  });
  paletteButtons.push(button);
  palette.append(button);
}

for (const input of [sizeInput, rotationInput]) {
  const property = input === sizeInput ? 'size' : 'rotation';
  input.addEventListener('input', () => {
    const sticker = selected();
    if (!sticker) return;
    if (changingRange !== input) {
      saveUndo();
      changingRange = input;
    }
    sticker[property] = Number(input.value);
    positionSticker(layer.querySelector(`[data-id="${sticker.id}"]`), sticker);
    syncControls();
  });
  input.addEventListener('change', () => { changingRange = undefined; });
}
byId('bring-front').addEventListener('click', () => {
  const sticker = selected();
  if (!sticker) return;
  saveUndo();
  stickers = stickers.filter(item => item !== sticker).concat(sticker);
  renderStickers();
});
byId('remove-sticker').addEventListener('click', removeSticker);
byId('undo').addEventListener('click', undo);
byId('clear').addEventListener('click', () => {
  saveUndo();
  stickers = [];
  selectedId = undefined;
  renderStickers();
});
zoomInput.addEventListener('input', () => zoomTo(Number(zoomInput.value) / 100));
byId('zoom-out').addEventListener('click', () => zoomTo(view.zoom - .25));
byId('zoom-in').addEventListener('click', () => zoomTo(view.zoom + .25));

photoInput.addEventListener('change', async () => {
  const [file] = photoInput.files;
  photoInput.value = '';
  if (!file) return;
  const revision = ++photoRevision;
  openingPhoto = true;
  syncControls();
  status.textContent = 'Abriendo la foto…';
  try {
    const next = await openPhoto(file);
    if (revision !== photoRevision) {
      URL.revokeObjectURL(next.src);
      return;
    }
    if (!demo) URL.revokeObjectURL(photo.src);
    photo = next;
    photoImage.src = next.src;
    photoImage.alt = 'Tu foto';
    photoImage.hidden = false;
    emptyPreview.hidden = true;
    byId('photo-label').textContent = 'Cambiar foto';
    if (demo) {
      stickers = [];
      selectedId = undefined;
      history.length = 0;
      demo = false;
    }
    gesture = undefined;
    view = { x: 0, y: 0, zoom: 1 };
    fitPhoto();
    renderStickers();
    status.textContent = '';
  } catch {
    if (revision === photoRevision) status.textContent = 'No se pudo abrir la foto. Prueba con un JPG, PNG, WebP o AVIF.';
  } finally {
    if (revision === photoRevision) {
      openingPhoto = false;
      syncControls();
    }
  }
});

function composition() {
  return { photo, ...dimensions(), stickers: stickers.map(sticker => ({ ...sticker, asset: catalog.get(sticker.gif) })) };
}

async function storyFile() {
  const { stillCanvas } = await import('./exportar.js?v=b71197f08bd3');
  const image = await stillCanvas(composition(), 1800);
  const scale = Math.min(860 / image.width, 880 / image.height);
  const blob = await paintStory(context => placeCard(context, image, {
    x: storyWidth / 2, y: 975, width: image.width * scale, height: image.height * scale, angle: -2.5, frame: 26,
  }));
  return new File([blob], 'lenay-1111-historia.jpg', { type: blob.type });
}

async function download(format) {
  if (openingPhoto || exporting) return;
  exporting = true;
  gesture = undefined;
  syncControls();
  const snapshot = composition();
  status.textContent = format === 'gif' ? 'Preparando el GIF animado…' : 'Preparando la imagen…';
  try {
    const { exportComposition } = await import('./exportar.js?v=b71197f08bd3');
    const { blob, width, height } = await exportComposition(snapshot, format, percent => {
      status.textContent = `Preparando el GIF animado… ${percent}%`;
    });
    saveFile(new File([blob], `lenay-1111.${format}`, { type: blob.type }));
    status.textContent = `Descarga preparada · ${width} × ${height} px.`;
  } catch {
    status.textContent = 'No se pudo preparar el archivo. Vuelve a intentarlo.';
  } finally {
    exporting = false;
    syncControls();
  }
}

storyButton.addEventListener('click', () => openShare(storyFile));
pngButton.addEventListener('click', () => download('png'));
gifButton.addEventListener('click', () => download('gif'));
motion.addEventListener('change', renderStickers);
document.addEventListener('visibilitychange', renderStickers);

try {
  photo = await loadImage(photoImage.src);
  addSticker('palmera', .18, .66, 26);
  addSticker('estrella-fugaz', .79, .19, 26);
  addSticker('disco-concha', .79, .78, 28);
} catch {
  photoImage.hidden = true;
  emptyPreview.hidden = false;
  status.textContent = 'No se pudo cargar la foto de ejemplo.';
}
byId('decorate-workshop').hidden = false;
fitPhoto();
renderStickers();
new ResizeObserver(fitPhoto).observe(viewport);
