import { chapters, cities } from './niveles.js?v=95dfcfbfcae0';
import { createSound } from './sonido.js?v=19409a931d9d';
import { readCopitoProgress, saveCopitoProgress } from '../recursos/cintas-copito.js?v=cc2ec9a28dc2';

const byId = id => document.getElementById(id);
const cabinet = byId('cabinet');
const screen = byId('game-screen');
const overlay = byId('overlay');
const primary = byId('primary');
const secondary = byId('secondary');
const archive = byId('archive');
const heading = byId('overlay-title');
const description = byId('overlay-body');
const hud = byId('hud');
const pauseButton = byId('pause');
const soundButton = byId('sound');
const chapterList = byId('chapter-list');
const shiftButton = document.querySelector('[data-control="shift"]');
const controls = [...document.querySelectorAll('[data-control]')];
const audio = createSound();
const narrow = matchMedia('(max-width: 680px)');
const keyboard = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', Space: 'jump', KeyW: 'jump',
  KeyX: 'shift', KeyE: 'shift', Escape: 'pause', KeyP: 'pause',
};
const pressed = new Map();
let jump = false;
let index = 0;
let state = 'loading';
let scene;
let game;

function message(text) {
  const status = byId('game-message');
  if (status.textContent !== text) status.textContent = text;
}

function renderChapters() {
  const progress = readCopitoProgress();
  chapterList.replaceChildren(...chapters.map(({ id, name }, position) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const number = document.createElement('span');
    const title = document.createElement('span');
    const status = document.createElement('small');
    number.className = 'chapter-number';
    number.textContent = String(position + 1).padStart(2, '0');
    title.textContent = name;
    const locked = position > 0 && !Object.hasOwn(progress, chapters[position - 1].id);
    status.textContent = locked ? 'Bloqueada' : Object.hasOwn(progress, id) ? `✦ ${progress[id]}/3` : 'Jugar';
    button.type = 'button';
    button.disabled = locked || state === 'loading' || state === 'error';
    if (position === index) button.setAttribute('aria-current', 'true');
    button.append(number, title, status);
    button.addEventListener('click', () => openChapter(position));
    item.append(button);
    return item;
  }));
}

function showOverlay(title, text, action, { replay = false, tapes = false, focus = true } = {}) {
  heading.textContent = title;
  description.textContent = text;
  primary.textContent = action;
  primary.hidden = !action;
  primary.disabled = false;
  secondary.hidden = !replay;
  archive.hidden = !tapes;
  hud.hidden = true;
  overlay.hidden = false;
  if (focus) heading.focus({ preventScroll: true });
}

function updateControls() {
  const playing = state === 'playing';
  pauseButton.disabled = !playing;
  controls.forEach(button => { button.disabled = !playing; });
}

function clearInput() {
  pressed.clear();
  jump = false;
  controls.forEach(button => button.classList.remove('is-held'));
}

function play() {
  state = 'playing';
  clearInput();
  overlay.hidden = true;
  hud.hidden = false;
  updateControls();
  screen.focus({ preventScroll: true });
  scene.setRunning(true);
  audio.ambience(true);
}

function pause() {
  if (state !== 'playing') return;
  state = 'paused';
  scene.setRunning(false);
  audio.ambience(false);
  clearInput();
  updateControls();
  showOverlay('Pausa', 'Copito se queda aquí.', 'Continuar', { replay: true });
}

function finish(score) {
  const chapter = chapters[index];
  saveCopitoProgress(chapter.id, score);
  state = 'finished';
  updateControls();
  audio.ambience(false);
  clearInput();
  renderChapters();
  const last = index === chapters.length - 1;
  showOverlay(
    last ? 'Volviste a las 11:11' : 'Cinta recuperada',
    last ? 'Ya puedes abrir las tres cintas en el cuarto de Lenay.' : `«${chapter.name}» ya está en el cuarto. Estrellas de este recorrido: ${score}/3.`,
    last ? '' : 'Siguiente cinta',
    { replay: true, tapes: true },
  );
}

function openChapter(position) {
  const progress = readCopitoProgress();
  if (position > 0 && !Object.hasOwn(progress, chapters[position - 1].id)) return;
  clearInput();
  audio.ambience(false);
  scene.setRunning(false);
  state = 'loading';
  index = position;
  updateControls();
  scene.scene.restart({ index });
  cabinet.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}

function use(action) {
  if (action === 'pause') {
    if (state === 'paused') play();
    else pause();
  } else if (action === 'jump') {
    jump = true;
  } else if (action === 'shift') {
    scene.shift();
  }
}

function error(text) {
  state = 'error';
  updateControls();
  showOverlay('Copito no pudo salir', text, '', { focus: false });
  renderChapters();
}

const handlers = {
  held(direction) {
    for (const action of pressed.values()) if (action === direction) return true;
    return false;
  },
  takeJump() {
    const pending = jump;
    jump = false;
    return pending;
  },
  message,
  finish,
  error,
  city(city) {
    cabinet.dataset.city = city;
    byId('city-name').textContent = cities[city].name;
  },
  nearClock(near) {
    shiftButton.classList.toggle('is-ready', near);
  },
  tape() {
    byId('tape-status').textContent = 'Cinta encontrada';
    message('¡Cinta encontrada! Busca la puerta para llevarla al cuarto.');
  },
  score(score) {
    byId('spark-score').textContent = `${score}/3`;
  },
  sound: audio.play,
  ready(current) {
    const initial = !scene;
    scene = current;
    state = 'ready';
    byId('chapter-title').textContent = chapters[index].name;
    byId('tape-status').textContent = 'Busca la cinta';
    message('Usa los relojes para abrir camino entre las dos ciudades.');
    handlers.score(0);
    handlers.nearClock(false);
    updateControls();
    renderChapters();
    if (initial) {
      primary.textContent = 'Jugar';
      primary.disabled = false;
    } else {
      const chapter = chapters[index];
      showOverlay(chapter.name, chapter.intro, 'Jugar');
    }
  },
};

primary.addEventListener('click', () => {
  if (state === 'finished' && index + 1 < chapters.length) openChapter(index + 1);
  else if (state === 'ready' || state === 'paused') play();
});
secondary.addEventListener('click', () => openChapter(index));
pauseButton.addEventListener('click', pause);
soundButton.addEventListener('click', async () => {
  try {
    const enabled = await audio.toggle(state === 'playing');
    soundButton.setAttribute('aria-pressed', String(enabled));
    soundButton.setAttribute('aria-label', enabled ? 'Silenciar sonido' : 'Activar sonido');
  } catch {
    message('El navegador no pudo activar el sonido.');
  }
});

for (const button of controls) {
  const action = button.dataset.control;
  button.addEventListener('pointerdown', event => {
    if (state !== 'playing' || event.button !== 0) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    pressed.set(event.pointerId, action);
    button.classList.add('is-held');
    use(action);
  });
  const release = event => {
    pressed.delete(event.pointerId);
    if (!handlers.held(action)) button.classList.remove('is-held');
  };
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, release);
  button.addEventListener('click', event => {
    if (event.detail !== 0 || state !== 'playing') return;
    if (action === 'left' || action === 'right') {
      const press = Symbol(action);
      pressed.set(press, action);
      setTimeout(() => pressed.delete(press), 175);
    } else {
      use(action);
    }
  });
}

window.addEventListener('keydown', event => {
  const action = keyboard[event.code];
  if (!action || (state !== 'playing' && !(state === 'paused' && action === 'pause'))) return;
  if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
  if (event.code === 'Space' && event.target.closest?.('button, a')) return;
  event.preventDefault();
  if (event.repeat) return;
  pressed.set(event.code, action);
  use(action);
});
window.addEventListener('keyup', event => pressed.delete(event.code));
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});

renderChapters();
if (!window.Phaser) {
  error('Recarga la página para volver a intentar.');
} else {
  try {
    const { CopitoScene, height } = await import('./escena.js?v=6b15e42b87c0');
    const { Phaser } = window;
    game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: 'game-viewport',
      width: narrow.matches ? 580 : 960,
      height,
      scale: { mode: Phaser.Scale.FIT },
      physics: { default: 'arcade', arcade: { gravity: { y: 1300 }, fps: 60 } },
      scene: new CopitoScene(handlers),
      disableContextMenu: true,
      audio: { noAudio: true },
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      backgroundColor: '#f2bcaf',
    });
    narrow.addEventListener('change', () => game.scale.setGameSize(narrow.matches ? 580 : 960, height));
  } catch {
    error('Recarga la página para volver a intentar.');
  }
}
