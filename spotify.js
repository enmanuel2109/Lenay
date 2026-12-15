const key = 'lenay.spotify-consent.v1';
const preferenceDuration = 365 * 24 * 60 * 60 * 1000;
const settings = document.getElementById('preferencias-spotify');
const slots = [...document.querySelectorAll('[data-spotify-src]')];
const tracklist = document.getElementById('album-tracklist');
const status = document.getElementById('spotify-preference-status');

function readChoice() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.expiresAt > Date.now() && ['allow', 'deny'].includes(saved.choice)) return saved.choice;
  } catch {
    // Pide una nueva elección si no se puede leer la preferencia guardada.
  }
  return null;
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
  status.textContent = allowed ? 'Reproductores de Spotify activados.' : 'Reproductores de Spotify desactivados.';
}

const choice = readChoice();
settings.hidden = false;
showPlayers(choice);
settings.open = !choice || location.hash === '#preferencias-spotify';

for (const button of settings.querySelectorAll('[data-spotify-choice]')) {
  button.addEventListener('click', () => {
    const preference = button.dataset.spotifyChoice;
    try {
      localStorage.setItem(key, JSON.stringify({ choice: preference, expiresAt: Date.now() + preferenceDuration }));
    } catch {
      // Aplica la elección a esta página si el navegador bloquea el almacenamiento.
    }
    showPlayers(preference);
    settings.open = false;
    settings.querySelector('summary').focus();
  });
}

window.addEventListener('hashchange', () => {
  if (location.hash === '#preferencias-spotify') settings.open = true;
});

window.addEventListener('storage', event => {
  if (event.key === key || event.key === null) showPlayers(readChoice());
});
