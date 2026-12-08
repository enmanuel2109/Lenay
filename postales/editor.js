import { cities, slots, width, height, paintPostal, drawStickers, loadImage } from './postal.js?v=33b50294b34a';
import { postcardPdf } from './pdf.js?v=9abe32d0fd05';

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
const customInput = byId('custom-gif');
const customStickers = byId('custom-stickers');
const exportStatus = byId('export-status');
const download = byId('download');
const share = byId('share');
const next = byId('next');
const previous = byId('previous');
const restart = byId('restart');
const stepHeading = byId('postcard-step');
const panels = [...editor.querySelectorAll('[data-panel]')];
const steps = [...editor.querySelectorAll('.postcard-steps li')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');

const gifs = [
  ['palmera', 'Palmera'],
  ['estrella-fugaz', 'Estrella fugaz'],
  ['iguana', 'Iguana'],
  ['disco-concha', 'Disco Concha'],
  ['gato', 'Gato'],
  ['saturno', 'Saturno'],
  ['lenay', 'Lenay'],
  ['camioneta', 'Camioneta'],
  ['caracola', 'Caracola'],
  ['flor-rubra', 'Flor rubra'],
  ['hamaca', 'Hamaca'],
  ['iguana-dibujo', 'Iguana dibujada'],
  ['mango', 'Mango'],
].map(([id, name]) => ({
  id,
  name,
  poster: `../assets/gifs/${id}-imagen.webp`,
  source: `../assets/gifs/${id}.webp`,
}));

const defaultSelection = () => gifs.slice(0, 2);
const photos = new Map();
let selected = defaultSelection();
let city = cities.miami;
let step = 0;
let side = 'cover';
let preparedFile;
let exportRevision = 0;
let addingFiles = false;
let cityReady;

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
    recipient: recipient.value,
    sender: sender.value,
  }, photos.get(city.scene));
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
  const song = byId('city-song');
  song.href = city.video;
  song.textContent = `Escuchar «${city.song}»`;
  showSide(side);
  paint();

  cityReady = photos.has(nextCity.scene) ? Promise.resolve() : loadImage(nextCity.scene)
    .catch(() => undefined)
    .then(photo => {
      photos.set(nextCity.scene, photo);
      if (city === nextCity) paint();
    });
  return cityReady;
}

function updateSelection() {
  for (const button of palette.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(selected.some(gif => gif.id === button.dataset.gif)));
  }
  customStickers.replaceChildren(...selected.filter(gif => gif.file).map(gif => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'postcard-text-button';
    button.textContent = `Quitar ${gif.name}`;
    button.addEventListener('click', () => {
      toggleGif(gif);
      customInput.focus();
    });
    return button;
  }));
  byId('gif-selection').textContent = `${selected.length} de ${slots.length} GIFs en el anverso`;
  renderStickers();
}

function toggleGif(gif) {
  if (selected.includes(gif)) {
    selected = selected.filter(item => item !== gif);
    if (gif.file) {
      URL.revokeObjectURL(gif.source);
      URL.revokeObjectURL(gif.poster);
    }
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

async function customGif(file) {
  const header = await file.slice(0, 10).arrayBuffer();
  const version = new TextDecoder().decode(header.slice(0, 6));
  if (header.byteLength < 10 || !['GIF87a', 'GIF89a'].includes(version)) {
    throw new Error('Elige un archivo GIF.');
  }
  const dimensions = new DataView(header);
  if (file.size > 8 * 1024 * 1024 || Math.max(dimensions.getUint16(6, true), dimensions.getUint16(8, true)) > 2048) {
    throw new Error('El GIF debe pesar como máximo 8 MB y medir hasta 2048 px por lado.');
  }

  const source = URL.createObjectURL(file);
  try {
    const image = await loadImage(source);
    const posterCanvas = document.createElement('canvas');
    const scale = Math.min(1, 320 / Math.max(image.naturalWidth, image.naturalHeight));
    posterCanvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    posterCanvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    posterCanvas.getContext('2d').drawImage(image, 0, 0, posterCanvas.width, posterCanvas.height);
    const poster = await new Promise(resolve => posterCanvas.toBlob(resolve, 'image/png'));
    if (!poster) throw new Error('El GIF no se pudo abrir.');
    return { file, source, poster: URL.createObjectURL(poster), name: file.name };
  } catch (error) {
    URL.revokeObjectURL(source);
    throw error;
  }
}

async function addCustomFiles() {
  const files = [...customInput.files].slice(0, slots.length);
  const clipped = customInput.files.length > slots.length;
  customInput.value = '';
  if (!files.length) return;

  addingFiles = true;
  next.disabled = true;
  previous.disabled = true;
  customInput.disabled = true;
  const notices = new Set();

  try {
    for (const file of files) {
      if (selected.length >= slots.length) {
        notices.add('Quita un GIF de la postal para añadir otro.');
        break;
      }
      try {
        const gif = await customGif(file);
        if (selected.length < slots.length) toggleGif(gif);
        else {
          URL.revokeObjectURL(gif.source);
          URL.revokeObjectURL(gif.poster);
          notices.add('Quita un GIF de la postal para añadir otro.');
        }
      } catch (error) {
        gifStatus.textContent = error.message || 'El GIF no se pudo añadir.';
        notices.add(gifStatus.textContent);
      }
    }
    if (clipped) notices.add('Puedes colocar hasta tres GIFs.');
    gifStatus.textContent = [...notices].join(' ');
  } finally {
    addingFiles = false;
    next.disabled = false;
    previous.disabled = false;
    customInput.disabled = false;
  }
}

async function prepareExport() {
  const revision = ++exportRevision;
  download.disabled = true;
  share.hidden = true;
  exportStatus.textContent = 'Preparando el PDF…';
  try {
    await cityReady;
    const stickers = await Promise.all(selected.map(gif => loadImage(gif.poster)));
    if (revision !== exportRevision) return;
    const exportCover = document.createElement('canvas');
    exportCover.width = width;
    exportCover.height = height;
    exportCover.getContext('2d').drawImage(cover, 0, 0);
    drawStickers(exportCover, stickers);
    const pdf = await postcardPdf([exportCover, letter]);
    if (revision !== exportRevision) return;

    preparedFile = new File([pdf], `postal-1111-${city.code.toLowerCase()}.pdf`, { type: pdf.type });
    share.hidden = !navigator.canShare?.({ files: [preparedFile] });
    exportStatus.textContent = '';
  } catch {
    if (revision !== exportRevision) return;
    exportStatus.textContent = 'No se pudo preparar el PDF. Vuelve a intentarlo.';
  }
  download.disabled = false;
}

function goToStep(index) {
  if (addingFiles) return;
  exportRevision += 1;
  preparedFile = undefined;
  step = index;
  panels.forEach((panel, position) => {
    panel.hidden = position !== step;
    if (position === step) steps[position].setAttribute('aria-current', 'step');
    else steps[position].removeAttribute('aria-current');
  });
  stepHeading.textContent = ['Tu deseo', 'Los GIFs de 11:11', 'Vista previa'][step];
  next.textContent = ['Elegir GIFs', 'Vista previa'][step] ?? '';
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
  const link = document.createElement('a');
  link.href = URL.createObjectURL(preparedFile);
  link.download = preparedFile.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
}

function newPostcard() {
  if ((wish.value || sender.value || recipient.value || selected.some(gif => gif.file))
      && !confirm('¿Crear otra postal? Se borrará este borrador.')) return;
  for (const gif of selected.filter(item => item.file)) {
    URL.revokeObjectURL(gif.source);
    URL.revokeObjectURL(gif.poster);
  }
  wish.value = '';
  recipient.value = '';
  sender.value = '';
  byId('wish-count').textContent = '0/240';
  editor.querySelector('[name="city"][value="miami"]').checked = true;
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
customInput.addEventListener('change', addCustomFiles);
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

await document.fonts.ready;
await Promise.all([
  document.fonts.load('600 111px Fraunces'),
  document.fonts.load('650 25px Inter'),
]).catch(() => {});
await changeCity(city);
updateSelection();
editor.hidden = false;
