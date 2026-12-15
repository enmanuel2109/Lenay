import { showAlbumWelcome } from './album.js?v=4860c1f2a421';
import { readStoredJson, writeStored } from './recursos/almacenamiento.js?v=6e34496acb21';

const key = 'lenay.spotify-consent.v1';
const storage = 'localStorage';
const preferenceDuration = 365 * 24 * 60 * 60 * 1000;
const dialog = document.getElementById('preferencias-cookies');
const settings = document.getElementById('cambiar-cookies');
const slots = [...document.querySelectorAll('[data-spotify-src]')];
const tracklist = document.getElementById('album-tracklist');
const status = document.getElementById('cookie-status');

function readChoice() {
  const saved = readStoredJson(storage, key);
  return saved?.expiresAt > Date.now() && ['allow', 'deny'].includes(saved.choice) ? saved.choice : null;
}

function showPlayers(choice) {
  const allowed = choice === 'allow';
  for (const slot of slots) {
    if (allowed && !slot.firstElementChild) {
      const frame = document.createElement('iframe');
      frame.className = 'spotify-player';
      frame.title = slot.dataset.spotifyTitle;
      frame.width = '640';
      frame.height = '352';
      frame.loading = 'lazy';
      frame.referrerPolicy = 'no-referrer';
      frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      frame.src = slot.dataset.spotifySrc;
      slot.append(frame);
    } else if (!allowed) {
      slot.replaceChildren();
    }
    slot.hidden = !allowed;
  }
  tracklist.hidden = allowed;
}

function settingsRequested() {
  return ['#preferencias-cookies', '#preferencias-spotify'].includes(location.hash);
}

function openSettings() {
  if (!dialog.open) dialog.showModal();
}

dialog.querySelector('form').addEventListener('submit', event => {
  const choice = event.submitter?.value;
  if (!['allow', 'deny'].includes(choice)) return;

  writeStored(storage, key, JSON.stringify({ choice, expiresAt: Date.now() + preferenceDuration }));
  showPlayers(choice);
  status.textContent = choice === 'allow' ? 'Cookies opcionales aceptadas.' : 'Cookies opcionales rechazadas.';
});

const choice = readChoice();
showPlayers(choice);
if (typeof dialog.showModal === 'function') {
  settings.hidden = false;
  settings.addEventListener('click', event => {
    event.preventDefault();
    openSettings();
  });
  window.addEventListener('hashchange', () => {
    if (settingsRequested()) openSettings();
  });

  if (settingsRequested()) {
    openSettings();
  } else if (!choice) {
    dialog.addEventListener('close', showAlbumWelcome, { once: true });
    openSettings();
  } else {
    showAlbumWelcome();
  }
}

window.addEventListener('storage', event => {
  if (event.storageArea === window.localStorage && (event.key === key || event.key === null)) showPlayers(readChoice());
});
