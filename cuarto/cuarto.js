import { folders, personalFiles, copitoTapes } from './archivos.js?v=0701a0ffa94d';
import { readCopitoProgress, tapeIds } from '../recursos/cintas-copito.js?v=2e6c39b6591a';

const panels = new Map([
  ['room', document.getElementById('panel-room')],
  ['desk', document.getElementById('panel-desk')],
]);
const tabs = [...document.querySelectorAll('.room-tabs [role="tab"]')];
const toolbar = document.querySelector('.room-toolbar');
const dialog = document.getElementById('file-dialog');
const title = document.getElementById('file-title');
const content = document.getElementById('file-content');
const body = document.getElementById('file-body');
const fileLocation = document.getElementById('file-location');
const back = document.getElementById('file-back');
const count = document.getElementById('archive-count');
const desktop = document.getElementById('desktop-folders');

const progress = readCopitoProgress();
const recovered = copitoTapes.filter(file => Object.hasOwn(progress, file.tape));
const tapeFolder = {
  id: 'cintas', title: 'Cintas de Copito', note: `${recovered.length} de ${tapeIds.length} recuperadas`,
  icon: 'record', tone: 'mint', files: recovered,
};
const desktopFolders = recovered.length ? [...folders, tapeFolder] : folders;
const folderById = new Map(desktopFolders.map(folder => [folder.id, folder]));
const fileById = new Map([
  ...desktopFolders.flatMap(folder => folder.files.map(file => [file.id, { file, folder }])),
  ...personalFiles.map(file => [file.id, { file }]),
]);
const secret = personalFiles.find(file => file.secret);
const storageKey = 'lenay.cuarto.vistos';
const seen = readSeen();
let opener;
let currentFolder;

function readSeen() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter(id => fileById.has(id)) : []);
  } catch {
    return new Set();
  }
}

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function view(name, moveFocus = false) {
  for (const [viewName, panel] of panels) panel.hidden = viewName !== name;
  for (const tab of tabs) {
    const active = tab.id === `tab-${name}`;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && moveFocus) tab.focus({ preventScroll: true });
  }
}

function archiveButton(item, kind, icon, tone) {
  const button = make('button', `archive-item tone-${tone}`);
  button.type = 'button';
  button.dataset[kind] = item.id;
  button.setAttribute('aria-haspopup', 'dialog');
  const symbol = make('span', `archive-icon icon-${icon}`);
  symbol.setAttribute('aria-hidden', 'true');
  const label = make('span', 'archive-label');
  label.append(make('strong', '', item.title), make('span', 'archive-note', item.note ?? item.format));
  if (item.pending) label.append(make('span', 'archive-status', 'Pendiente'));
  button.append(symbol, label);
  return button;
}

function renderDesktop() {
  desktop.append(...desktopFolders.map(folder => archiveButton(folder, 'folder', folder.icon, folder.tone)));
  for (const file of personalFiles) {
    if (!file.secret || seen.has(file.id)) desktop.append(archiveButton(file, 'file', file.icon, file.tone));
  }
}

function markRead(file) {
  if (file.pending || seen.has(file.id)) return;
  seen.add(file.id);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...seen]));
  } catch {
    // Al bloquear el almacenamiento, los archivos vistos se conservan hasta que se cierra la página.
  }
  if (file.secret) desktop.append(archiveButton(file, 'file', file.icon, file.tone));
  updateReadStates();
}

function updateReadStates() {
  for (const button of desktop.querySelectorAll('button')) {
    const files = button.dataset.folder
      ? folderById.get(button.dataset.folder).files.filter(file => !file.pending)
      : [fileById.get(button.dataset.file).file];
    button.classList.toggle('is-read', files.every(file => seen.has(file.id)));
  }
  count.textContent = seen.size === 1 ? '1 archivo abierto' : `${seen.size} archivos abiertos`;
}

function showDialog(heading, context, trigger, allowBack) {
  title.textContent = heading;
  fileLocation.textContent = context;
  back.hidden = !allowBack;
  if (!dialog.open) {
    opener = trigger;
    dialog.showModal();
  }
  body.scrollTop = 0;
  title.focus({ preventScroll: true });
}

function openFolder(folder, trigger) {
  currentFolder = folder;
  const list = make('div', 'file-list');
  for (const file of folder.files) {
    const kind = file.media?.type ?? (file.pending ? 'camera' : 'note');
    const icon = kind === 'image' ? 'frame' : kind === 'video' ? 'camera' : kind === 'audio' ? 'record' : kind;
    const button = archiveButton(file, 'file', icon, folder.tone);
    button.removeAttribute('aria-haspopup');
    if (seen.has(file.id)) button.classList.add('is-read');
    list.append(button);
  }
  content.replaceChildren(list);
  showDialog(folder.title, 'Archivos de Lenay', trigger, false);
}

function mediaElement(media) {
  if (media.type === 'image') {
    const image = make('img', media.compact ? 'file-media file-media--compact' : 'file-media');
    image.src = media.src;
    image.alt = media.alt;
    image.width = media.width;
    image.height = media.height;
    return image;
  }

  const player = make(media.type, 'file-media');
  player.controls = true;
  player.preload = 'metadata';
  player.src = media.src;
  if (media.poster) player.poster = media.poster;
  if (media.captions) {
    const captions = make('track');
    captions.kind = 'captions';
    captions.srclang = 'es';
    captions.label = 'Español';
    captions.src = media.captions;
    player.append(captions);
  }
  return player;
}

function openFile({ file, folder }, trigger) {
  const fromFolder = Boolean(folder) && dialog.open && currentFolder === folder;
  currentFolder = fromFolder ? folder : undefined;
  markRead(file);

  const items = [];
  if (file.media) items.push(mediaElement(file.media));
  items.push(make('p', file.pending ? 'file-pending' : 'file-text', file.text));
  if (file.links?.length) {
    const links = make('div', 'file-links');
    for (const link of file.links) {
      const anchor = make('a', 'text-link', link.label);
      anchor.href = link.href;
      links.append(anchor);
    }
    items.push(links);
  }
  content.replaceChildren(...items);
  showDialog(file.title, folder ? `${folder.title} · ${file.format}` : file.format, trigger, fromFolder);
}

function openItem(event) {
  const trigger = event.target.closest('button[data-folder], button[data-file]');
  if (!trigger) return;
  if (trigger.dataset.folder) openFolder(folderById.get(trigger.dataset.folder), trigger);
  else openFile(fileById.get(trigger.dataset.file), trigger);
}

for (const tab of tabs) {
  tab.addEventListener('click', () => view(tab.id.slice(4)));
  tab.addEventListener('keydown', event => {
    const other = tab.id === 'tab-room' ? 'desk' : 'room';
    const directions = { ArrowLeft: other, ArrowRight: other, Home: 'room', End: 'desk' };
    if (directions[event.key]) {
      event.preventDefault();
      view(directions[event.key], true);
    }
  });
}

document.getElementById('open-desktop').addEventListener('click', () => view('desk', true));
document.querySelector('.room-objects').addEventListener('click', openItem);
desktop.addEventListener('click', openItem);
content.addEventListener('click', openItem);
back.addEventListener('click', () => openFolder(currentFolder, opener));
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  content.replaceChildren();
  opener?.focus({ preventScroll: true });
  opener = undefined;
  currentFolder = undefined;
});

panels.get('room').setAttribute('role', 'tabpanel');
panels.get('room').setAttribute('aria-labelledby', 'tab-room');
renderDesktop();
updateReadStates();
toolbar.hidden = false;
document.querySelector('.room-objects').hidden = false;

if (new URLSearchParams(location.search).get('archivo') === 'cintas') {
  view('desk');
  const trigger = desktop.querySelector('[data-folder="cintas"]');
  if (trigger) openFolder(tapeFolder, trigger);
}
