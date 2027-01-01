import { saveFile } from '../recursos/imagen-local.js?v=76e3785ef9f3';
import { site } from '../recursos/historia.js?v=86ea173650cb';
import { hasUnlockedCopitoRoom, onProgressChange } from '../recursos/cintas-copito.js?v=823bcc90ba58';
import { isInsideApp, mayForget } from '../recursos/dispositivo.js?v=7379b0fabcde';
import { decode, encode, tapes } from './codigo.js?v=e77ae3e68d30';
import { paintCard } from './tarjeta.js?v=e0f4c731fdc7';
import { canKeep, countProgress, joinProgress, readProgress, saveProgress } from './guardado.js?v=067652548ce4';

const byId = id => document.getElementById(id);
const keep = byId('keep');
const none = byId('none');
const restore = byId('restore');
const accept = byId('restore-accept');
const later = byId('restore-later');
const next = byId('restore-next');
const preview = byId('card');
const shareButton = byId('share-card');
const downloadButton = byId('download-card');
const linkButton = byId('send-link');
const codeButton = byId('copy-code');
const status = byId('keep-status');
const failure = byId('card-failure');
const form = byId('code-form');
const input = byId('code-input');
const codeError = byId('code-error');
let code;
let link;
let file;
let offered;
let revision = 0;

const kinds = [
  ['tapes', 11, 'Cintas'], ['sparks', 33, 'Estrellas'], ['hidden', 11, 'Escondidas'], ['secrets', 8, 'Secretos'], ['wishes', 11, 'Deseos'],
];
const isEmpty = progress => Object.values(countProgress(progress)).every(count => !count);

// La imagen se prepara antes de pulsar: Safari solo abre el menú si la llamada sale del toque.
async function renderCard() {
  const progress = readProgress();
  const empty = isEmpty(progress);
  keep.hidden = empty;
  none.hidden = !empty;
  if (empty) return;
  const current = ++revision;
  code = encode(progress);
  link = `https://${site}/progreso/#${code.replaceAll('-', '')}`;
  byId('code').textContent = code;
  shareButton.disabled = downloadButton.disabled = true;
  status.textContent = 'Preparando tu tarjeta…';
  failure.hidden = true;
  try {
    const next = await paintCard(progress, code, link);
    if (current !== revision) return;
    file = next;
    if (preview.src) URL.revokeObjectURL(preview.src);
    preview.src = URL.createObjectURL(file);
    const count = countProgress(progress);
    preview.alt = `Tu tarjeta: ${count.tapes} de 11 cintas, ${count.sparks} de 33 estrellas, ${count.hidden} de 11 estrellas escondidas, ${count.secrets} de 8 secretos y ${count.wishes} de 11 deseos. Incluye un código QR y el código ${code}.`;
    preview.hidden = false;
    shareButton.disabled = downloadButton.disabled = false;
    status.textContent = '';
  } catch {
    if (current !== revision) return;
    preview.hidden = true;
    failure.hidden = false;
    status.textContent = 'El enlace y el código sí funcionan.';
  }
}

async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = done;
  } catch {
    status.textContent = `Cópialo a mano: ${text}`;
  }
}

shareButton.addEventListener('click', async () => {
  try {
    await navigator.share({ files: [file] });
  } catch (error) {
    if (error.name !== 'AbortError') status.textContent = 'No se pudo abrir el menú. Descarga la tarjeta.';
  }
});
downloadButton.addEventListener('click', () => {
  saveFile(file);
  status.textContent = 'Descarga preparada. Si no la ves, mantén pulsada la tarjeta para guardarla.';
});
if (!navigator.share) linkButton.textContent = 'Copiar enlace';
linkButton.addEventListener('click', async () => {
  if (!navigator.share) return copy(link, 'Enlace copiado.');
  try {
    await navigator.share({ title: 'Mi progreso con Copito', url: link });
  } catch (error) {
    if (error.name !== 'AbortError') copy(link, 'Enlace copiado.');
  }
});
codeButton.addEventListener('click', () => copy(code, 'Código copiado.'));
if (mayForget) byId('keep-text').textContent = 'Safari puede borrar tu progreso si pasas una semana sin entrar. Con esta tarjeta lo recuperas, también en otro móvil.';
// Se sabe antes de pintar la tarjeta, para que los botones no cambien de sitio.
const canShare = Boolean(navigator.canShare?.({ files: [new File([''], 'tarjeta.jpg', { type: 'image/jpeg' })] }));
shareButton.hidden = !canShare;
downloadButton.classList.toggle('button-pink', !canShare);

function drawTapes(mine, joined) {
  byId('restore-tapes').replaceChildren(...tapes.map(id => {
    const item = document.createElement('li');
    item.classList.toggle('is-here', Object.hasOwn(mine.scores, id));
    item.classList.toggle('is-new', !Object.hasOwn(mine.scores, id) && Object.hasOwn(joined.scores, id));
    return item;
  }));
}

function drawCounts(mine, joined) {
  const before = countProgress(mine);
  const after = countProgress(joined);
  byId('restore-counts').replaceChildren(...kinds.map(([kind, total, label]) => {
    const row = document.createElement('div');
    const name = document.createElement('dt');
    const value = document.createElement('dd');
    name.textContent = label;
    value.textContent = `${after[kind]} de ${total}`;
    if (after[kind] > before[kind]) {
      const gain = document.createElement('span');
      gain.textContent = `+${after[kind] - before[kind]}`;
      value.append(' ', gain);
    }
    row.append(name, value);
    return row;
  }));
}

function say(title, text) {
  byId('restore-title').textContent = title;
  byId('restore-copy').textContent = text;
}

function offer(progress) {
  offered = progress;
  const mine = readProgress();
  const joined = joinProgress(mine, progress);
  const same = Object.entries(countProgress(joined)).every(([kind, count]) => count === countProgress(mine)[kind]);
  restore.hidden = false;
  restore.classList.remove('is-done');
  next.hidden = !same;
  accept.hidden = later.hidden = same;
  byId('restore-note').hidden = true;
  drawTapes(mine, joined);
  drawCounts(mine, joined);
  if (same) say('Ya lo tienes todo aquí', 'Este dispositivo ya tiene lo mismo o más. No hace falta cambiar nada.');
  else if (isEmpty(mine)) say('¿Recuperar este progreso?', 'Copito lo guardará en este dispositivo y seguirás donde lo dejaste.');
  else say('¿Recuperar este progreso?', 'Se une al que ya tienes aquí. Queda lo mejor de los dos y no se borra nada.');
  if (same) pointNext();
  else if (isInsideApp) {
    byId('restore-note').textContent = 'Estás dentro de otra aplicación. Abre este enlace en tu navegador para que el progreso se quede donde juegas.';
    byId('restore-note').hidden = false;
  }
  byId('restore-title').focus();
}

function pointNext() {
  const open = hasUnlockedCopitoRoom();
  next.href = open ? '../cuarto/' : '../juego/';
  next.textContent = open ? 'Entrar al cuarto' : 'Seguir jugando';
  next.hidden = false;
}

function forgetLink() {
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
}

accept.addEventListener('click', () => {
  saveProgress(offered);
  forgetLink();
  restore.classList.add('is-done');
  say('Copito se acuerda de todo', 'Tu progreso ya está en este dispositivo.');
  accept.hidden = later.hidden = true;
  const kept = canKeep();
  byId('restore-note').hidden = kept;
  if (!kept) byId('restore-note').textContent = 'Este navegador no deja guardar datos, así que se perderá al cerrarlo. Prueba fuera del modo privado.';
  pointNext();
  byId('restore-title').focus();
  renderCard();
});
later.addEventListener('click', () => {
  restore.hidden = true;
  forgetLink();
  byId('page-title').focus();
});

function complain(text) {
  codeError.textContent = text;
  input.setAttribute('aria-invalid', String(Boolean(text)));
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const progress = decode(input.value);
  if (progress) {
    complain('');
    input.value = '';
    offer(progress);
    restore.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    return;
  }
  const typed = input.value.split('#').pop().replace(/[^a-z0-9]/gi, '').length;
  complain(!typed ? 'Escribe el código de tu tarjeta.'
    : typed < 15 ? `El código tiene 15 letras y números. ${typed === 14 ? 'Falta 1.' : `Faltan ${15 - typed}.`}`
      : typed > 15 ? 'El código tiene 15 letras y números. Sobra alguno.' : 'Ese código no es válido. Revisa si alguna letra está cambiada.');
  input.focus();
});
// Pone los guiones al escribir, sin tocar un enlace pegado ni mover el cursor.
input.addEventListener('input', event => {
  complain('');
  if (event.inputType?.startsWith('delete') || input.selectionEnd !== input.value.length || /[#/]/.test(input.value)) return;
  const letters = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (letters.length <= 15) input.value = letters.replace(/(.{5})(?=.)/g, '$1-');
});

function readLink() {
  const text = location.hash.slice(1);
  if (!text || byId(text)) return;
  const progress = decode(text);
  if (progress) return offer(progress);
  restore.hidden = true;
  forgetLink();
  complain('El enlace está incompleto o tiene algún cambio. Prueba con el código de tu tarjeta.');
  input.focus();
}

renderCard();
readLink();
// Hasta aquí los cuadros no se ven: aparecen todos a la vez, ya en su sitio.
byId('contenido').classList.add('is-ready');
addEventListener('hashchange', readLink);
byId('card-retry').addEventListener('click', async () => {
  await renderCard();
  (failure.hidden ? byId('keep-title') : byId('card-retry')).focus({ preventScroll: true });
});
addEventListener('online', () => { if (!failure.hidden) renderCard(); });
// La tarjeta se pone al día si se avanza en otra pestaña, al volver atrás o al pedir aquí el deseo de las 11:11.
onProgressChange(renderCard);
document.addEventListener('close', event => { if (event.target.id === 'wish-scene') renderCard(); }, true);
