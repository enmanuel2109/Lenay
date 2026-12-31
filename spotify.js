import { wishFirst } from './deseo/deseo.js?v=b8709a76bc21';
import { showAlbumWelcome } from './album.js?v=02813154945c';
import { readStored, readStoredJson, writeStored } from './recursos/almacenamiento.js?v=e1f94ec466d6';

const key = 'lenay.spotify-consent.v1';
const bannerClosedKey = 'lenay.cookies.bannerClosed';
const storage = 'localStorage';
const preferenceDuration = 365 * 24 * 60 * 60 * 1000;
const dialog = document.getElementById('preferencias-cookies');
const settings = document.getElementById('cambiar-cookies');
const slots = [...document.querySelectorAll('[data-spotify-src]')];
const playerNote = document.querySelector('.playlist-note');
const status = document.getElementById('cookie-status');
const mainView = dialog.querySelector('.cookie-main');
const prefsView = dialog.querySelector('.cookie-prefs');
const dialogTitle = dialog.querySelector('h2');
const spotifyToggle = dialog.querySelector('#cookie-spotify');

function readChoice() {
  const saved = readStoredJson(storage, key);
  return saved?.expiresAt > Date.now() && ['allow', 'deny'].includes(saved.choice) ? saved.choice : null;
}

function showPlayers(choice) {
  const allowed = choice === 'allow';
  for (const slot of slots) {
    const player = slot.querySelector('iframe');
    if (allowed && !player) {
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
      player?.remove();
    }
    slot.querySelector('.spotify-preview').hidden = allowed;
  }
  playerNote.hidden = allowed;
}

function saveChoice(choice) {
  writeStored(storage, key, JSON.stringify({ choice, expiresAt: Date.now() + preferenceDuration }));
  showPlayers(choice);
  status.textContent = choice === 'allow' ? 'Cookies opcionales aceptadas.' : 'Cookies opcionales rechazadas.';
  dialog.close();
}

function showView(preferences) {
  mainView.hidden = preferences;
  prefsView.hidden = !preferences;
  if (preferences) spotifyToggle.checked = readChoice() === 'allow';
}

function settingsRequested() {
  return ['#preferencias-cookies', '#preferencias-spotify'].includes(location.hash);
}

function openSettings() {
  showView(true);
  if (dialog.open) dialog.close();
  dialog.showModal();
  dialogTitle.focus();
}

function openCookieBanner() {
  showView(false);
  if (!dialog.open) dialog.show();
}

for (const button of dialog.querySelectorAll('[data-cookie-choice]')) {
  button.addEventListener('click', () => saveChoice(button.dataset.cookieChoice));
}
for (const button of dialog.querySelectorAll('[data-cookie-manage]')) {
  button.addEventListener('click', () => {
    showView(true);
    dialogTitle.focus();
  });
}
dialog.querySelector('[data-cookie-back]').addEventListener('click', () => {
  showView(false);
  dialogTitle.focus();
});
dialog.querySelector('[data-cookie-save]').addEventListener('click', () => {
  saveChoice(spotifyToggle.checked ? 'allow' : 'deny');
});
dialog.querySelector('[data-cookie-close]').addEventListener('click', () => {
  // Cerrar sin elegir no es consentir: los reproductores quedan apagados
  // y el aviso solo se esconde durante esta pestaña.
  writeStored('sessionStorage', bannerClosedKey, 'true');
  dialog.close();
});

const choice = readChoice();
showPlayers(choice);
if (typeof dialog.showModal === 'function') {
  settings.hidden = false;
  settings.addEventListener('click', event => {
    event.preventDefault();
    openSettings();
  });
  for (const button of document.querySelectorAll('[data-cookie-settings]')) {
    button.addEventListener('click', openSettings);
  }
  window.addEventListener('hashchange', () => {
    if (settingsRequested()) openSettings();
  });

  if (settingsRequested()) {
    openSettings();
  } else {
    // Primero la ventana con los enlaces del álbum, tras un instante para que
    // se vea la portada. El aviso de cookies espera a que se cierre, para que
    // nunca se vean los dos a la vez.
    window.setTimeout(async () => {
      if (dialog.open) return;
      // A las 11:11 el deseo va antes que nada, porque solo dura un minuto.
      await wishFirst();
      showAlbumWelcome(() => {
        if (!readChoice() && !readStored('sessionStorage', bannerClosedKey)) openCookieBanner();
      });
    }, 700);
  }
}

window.addEventListener('storage', event => {
  if (event.storageArea === window.localStorage && (event.key === key || event.key === null)) showPlayers(readChoice());
});
