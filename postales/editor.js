import { cities, slots, width, height, wishTypefaces, paintPostal, drawStickers } from './postal.js?v=151c8060ee3e';
import { gifs } from '../recursos/gifs-1111.js?v=1f530b0c33cd';
import { loadImage, readPhoto, saveFile } from '../recursos/imagen-local.js?v=76e3785ef9f3';
import { readStored, removeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';
import { postcardPdf } from './pdf.js?v=9abe32d0fd05';
import { handwriting, paintStory, placeCard, storyWidth } from '../recursos/historia.js?v=86ea173650cb';
import { openShare, refreshShare } from '../recursos/compartir.js?v=e8d682810ab3';

const byId = id => document.getElementById(id);
const editor = byId('postcard-editor');
const cover = byId('cover');
const letter = byId('letter');
const wish = byId('wish');
const recipient = byId('recipient');
const sender = byId('sender');
const card = byId('flip-card');
const cardStickers = byId('card-stickers');
const palette = byId('gif-palette');
const gifStatus = byId('gif-status');
const photoInput = byId('frame-photo');
const restorePhotoButton = byId('restore-photo');
const photoStatus = byId('photo-status');
const exportStatus = byId('export-status');
const download = byId('download');
const share = byId('share');
const next = byId('next');
const previous = byId('previous');
const restart = byId('restart');
const stepHeading = byId('postcard-step');
const panels = [...editor.querySelectorAll('[data-panel]')];
const steps = [...editor.querySelectorAll('.postcard-steps li')];
const musicLinks = [...editor.querySelectorAll('.postcard-service')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');

const defaultSelection = () => gifs.filter(gif => gif.id === 'palmera' || gif.id === 'estrella-fugaz');
const designs = new Map();
const baseFonts = Promise.allSettled([
  document.fonts.load('600 111px Fraunces'),
  document.fonts.load('650 25px Inter'),
]);
let selected = defaultSelection();
let city = cities.miami;
let design = {};
let personalPhoto;
let photoRevision = 0;
let step = 0;
let side = 'cover';
let preparedFile;
let exportRevision = 0;
let cityReady;
let typefaceReady = baseFonts;
let photoReady = Promise.resolve();

function showSide(face) {
  side = face;
  const front = side === 'cover';
  const action = front ? 'Ver reverso' : 'Ver anverso';
  card.dataset.side = side;
  card.setAttribute('aria-label', action);
  card.setAttribute('aria-describedby', front ? 'card-side' : 'card-side letter-summary');
  byId('flip-label').textContent = action;
  byId('card-side').textContent = `${front ? 'Anverso' : 'Reverso'} · ${city.name}`;
  renderStickers();
}

function flip() {
  showSide(side === 'cover' ? 'letter' : 'cover');
}

function paint() {
  byId('letter-summary').textContent = [
    wish.value,
    recipient.value ? `Para ${recipient.value}.` : '',
    sender.value ? `De ${sender.value}.` : '',
  ].filter(Boolean).join(' ');
  paintPostal(cover, letter, city, {
    wish: wish.value,
    wishFont: wish.dataset.typeface,
    recipient: recipient.value,
    sender: sender.value,
  }, { artwork: design.artwork, photo: personalPhoto ?? design.photo });
}

function renderStickers() {
  const animated = side === 'cover' && !document.hidden && !motion.matches;
  cardStickers.replaceChildren(...selected.map((gif, index) => {
    const { x, y, size, angle } = slots[index];
    const decal = document.createElement('span');
    const image = new Image();
    decal.className = 'postcard-decal';
    decal.style.left = `${x / width * 100}%`;
    decal.style.top = `${y / height * 100}%`;
    decal.style.width = `${size / width * 100}%`;
    decal.style.transform = `rotate(${angle}deg)`;
    image.src = animated ? gif.source : gif.poster;
    image.alt = '';
    image.addEventListener('error', () => {
      if (animated) image.src = gif.poster;
    }, { once: true });
    decal.append(image);
    return decal;
  }));
}

function changeCity(nextCity) {
  city = nextCity;
  design = designs.get(nextCity) ?? {};
  for (const link of musicLinks) {
    const name = `${city.song} en ${link.dataset.platform}`;
    link.href = city.music[link.dataset.service];
    link.setAttribute('aria-label', name);
    link.title = name;
  }
  showSide(side);
  paint();

  cityReady = designs.has(nextCity) ? Promise.resolve() : Promise.all([
    loadImage(nextCity.artwork).catch(() => undefined),
    loadImage(nextCity.scene).catch(() => undefined),
  ]).then(([artwork, photo]) => {
    const result = { artwork, photo };
    if (artwork && photo) designs.set(nextCity, result);
    if (city === nextCity) {
      design = result;
      paint();
    }
  });
  return cityReady;
}

function changePhoto() {
  const [file] = photoInput.files;
  photoInput.value = '';
  if (!file) return;

  const revision = ++photoRevision;
  showSide('cover');
  photoStatus.textContent = 'Preparando tu foto…';
  photoReady = readPhoto(file, 1400).then(photo => {
    if (revision !== photoRevision) return;
    personalPhoto = photo;
    restorePhotoButton.hidden = false;
    photoStatus.textContent = 'Tu foto ya está en el marco.';
    paint();
  }).catch(() => {
    if (revision === photoRevision) photoStatus.textContent = 'No se pudo abrir la foto. Prueba con un JPG, PNG, WebP o AVIF.';
  });
}

function restorePhoto() {
  photoRevision += 1;
  photoReady = Promise.resolve();
  personalPhoto = undefined;
  restorePhotoButton.hidden = true;
  photoStatus.textContent = '';
  paint();
}

function changeWishTypeface(id) {
  wish.dataset.typeface = id;
  showSide('letter');
  const { weight, family } = wishTypefaces[id];
  typefaceReady = Promise.allSettled([baseFonts, document.fonts.load(`${weight} 40px ${family}`)])
    .then(() => {
      if (wish.dataset.typeface === id) paint();
    });
}

function updateSelection() {
  for (const button of palette.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(selected.some(gif => gif.id === button.dataset.gif)));
  }
  byId('gif-selection').textContent = `${selected.length} de ${slots.length} GIFs en el anverso`;
}

function toggleGif(gif) {
  if (selected.includes(gif)) {
    selected = selected.filter(item => item !== gif);
  } else if (selected.length < slots.length) {
    selected.push(gif);
  } else {
    gifStatus.textContent = 'Quita un GIF de la postal para añadir otro.';
    return;
  }
  gifStatus.textContent = '';
  showSide('cover');
  updateSelection();
}

async function decoratedCover() {
  await Promise.all([cityReady, typefaceReady, photoReady]);
  const stickers = await Promise.all(selected.map(gif => loadImage(gif.poster)));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').drawImage(cover, 0, 0);
  drawStickers(canvas, stickers);
  return canvas;
}

async function storyFile() {
  const secret = byId('share-dialog').querySelector('[value="secret"]').checked;
  const front = await decoratedCover();
  const x = storyWidth / 2;
  const blob = await paintStory(context => {
    if (secret) {
      placeCard(context, front, { x, y: 915, width: 930, height: 620, angle: -3 });
      handwriting(context, 'Ya pedí mi deseo', 1385);
    } else {
      placeCard(context, front, { x: x - 22, y: 748, width: 840, height: 560, angle: -4 });
      placeCard(context, letter, { x: x + 14, y: 1192, width: 870, height: 580, angle: 2.5 });
    }
  });
  return new File([blob], `postal-1111-${city.code.toLowerCase()}.jpg`, { type: blob.type });
}

async function prepareExport() {
  const revision = ++exportRevision;
  download.disabled = true;
  download.textContent = 'Descargar PDF';
  share.hidden = true;
  exportStatus.textContent = 'Preparando el PDF…';
  try {
    const exportCover = await decoratedCover();
    if (revision !== exportRevision) return;
    const pdf = await postcardPdf([exportCover, letter]);
    if (revision !== exportRevision) return;

    preparedFile = new File([pdf], `postal-1111-${city.code.toLowerCase()}.pdf`, { type: pdf.type });
    share.hidden = !navigator.canShare?.({ files: [preparedFile] });
    exportStatus.textContent = '';
  } catch {
    if (revision !== exportRevision) return;
    exportStatus.textContent = 'No se pudo preparar el PDF. Vuelve a intentarlo.';
    download.textContent = 'Reintentar PDF';
  }
  download.disabled = false;
}

function goToStep(index) {
  exportRevision += 1;
  preparedFile = undefined;
  step = index;
  panels.forEach((panel, position) => {
    panel.hidden = position !== step;
    if (position === step) steps[position].setAttribute('aria-current', 'step');
    else steps[position].removeAttribute('aria-current');
  });
  stepHeading.textContent = ['Tu deseo', 'Decora tu postal', 'Vista previa'][step];
  next.textContent = ['Decorar postal', 'Vista previa'][step] ?? '';
  next.hidden = step === 2;
  previous.hidden = step === 0;
  restart.hidden = step !== 2;
  showSide('cover');
  stepHeading.focus();

  if (step === 2) prepareExport();
}

function savePdf() {
  if (!preparedFile) {
    prepareExport();
    return;
  }
  saveFile(preparedFile);
}

function newPostcard() {
  if ((wish.value || sender.value || recipient.value)
      && !confirm('¿Crear otra postal? Se borrará este borrador.')) return;
  wish.value = '';
  recipient.value = '';
  sender.value = '';
  byId('wish-count').textContent = '0/240';
  editor.querySelector('[name="city"][value="miami"]').checked = true;
  editor.querySelector('[name="wish-font"][value="fraunces"]').checked = true;
  wish.dataset.typeface = 'fraunces';
  typefaceReady = baseFonts;
  restorePhoto();
  selected = defaultSelection();
  gifStatus.textContent = '';
  updateSelection();
  changeCity(cities.miami);
  goToStep(0);
}

for (const gif of gifs) {
  const button = document.createElement('button');
  const image = new Image();
  button.type = 'button';
  button.className = 'postcard-gif';
  button.dataset.gif = gif.id;
  button.setAttribute('aria-label', gif.name);
  button.title = gif.name;
  image.alt = '';
  image.src = gif.poster;
  image.loading = 'lazy';
  button.append(image);
  button.addEventListener('click', () => toggleGif(gif));
  palette.append(button);
}

for (const input of editor.querySelectorAll('[name="city"]')) {
  input.addEventListener('change', () => changeCity(cities[input.value]));
}
for (const input of editor.querySelectorAll('[name="wish-font"]')) {
  input.addEventListener('change', () => changeWishTypeface(input.value));
}
for (const input of [wish, sender, recipient]) {
  input.addEventListener('focus', () => showSide('letter'));
  input.addEventListener('input', () => {
    wish.setCustomValidity('');
    byId('wish-count').textContent = `${wish.value.length}/240`;
    paint();
  });
}

card.addEventListener('click', flip);
byId('flip-label').addEventListener('click', flip);
photoInput.addEventListener('change', changePhoto);
restorePhotoButton.addEventListener('click', () => {
  restorePhoto();
  showSide('cover');
  photoInput.focus();
});
next.addEventListener('click', () => {
  if (step === 0 && !wish.value.trim()) {
    wish.setCustomValidity('Escribe tu deseo antes de decorar la postal.');
    wish.reportValidity();
    wish.focus();
    return;
  }
  goToStep(step + 1);
});
previous.addEventListener('click', () => goToStep(step - 1));
restart.addEventListener('click', newPostcard);
download.addEventListener('click', savePdf);
byId('share-story').addEventListener('click', () => openShare(storyFile));
for (const input of document.querySelectorAll('[name="share-wish"]')) input.addEventListener('change', refreshShare);
share.addEventListener('click', async () => {
  if (!preparedFile) return;
  try {
    await navigator.share({ files: [preparedFile], title: 'Postales de las 11:11' });
  } catch (error) {
    if (error.name !== 'AbortError') exportStatus.textContent = 'Puedes descargar el PDF y adjuntarlo desde tu app.';
  }
});
motion.addEventListener('change', renderStickers);
document.addEventListener('visibilitychange', renderStickers);

// El deseo pedido a las 11:11 en la portada llega ya escrito, y se borra al leerlo.
const wished = readStored('sessionStorage', 'lenay.deseo');
if (wished) {
  wish.value = wished.slice(0, wish.maxLength);
  byId('wish-count').textContent = `${wish.value.length}/240`;
  removeStored('sessionStorage', 'lenay.deseo');
}
changeCity(city);
baseFonts.then(paint);
updateSelection();
editor.hidden = false;
