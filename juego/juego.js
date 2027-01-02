import { mayForget } from '../recursos/dispositivo.js?v=7379b0fabcde';
import { chapters, cities, trailFrom } from './niveles.js?v=3bb70f077251';
import { initPad } from './mando.js?v=a1f8a64f8b48';
import { createSound } from './sonido.js?v=60cd11071883';
import {
  hasUnlockedCopitoRoom, markSeconds, onProgressChange, readCopitoMarks, readCopitoProgress, readCopitoRun, readCopitoSecrets,
  roomTapeIds, saveCopitoMark, saveCopitoProgress, saveCopitoRun, saveCopitoSecret,
} from '../recursos/cintas-copito.js?v=823bcc90ba58';
import { readStored, readStoredJson, writeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';

const byId = id => document.getElementById(id);
const cabinet = byId('cabinet');
const screen = byId('game-screen');
const stage = byId('game-stage');
const overlay = byId('overlay');
const primary = byId('primary');
const secondary = byId('secondary');
const archive = byId('archive');
const keepCard = byId('keep-card');
const keepProgress = byId('keep-progress');
const roomDoor = byId('room-door');
const heading = byId('overlay-title');
const description = byId('overlay-body');
const hud = byId('hud');
const livesIndicator = byId('lives');
const lifeCount = byId('life-count');
const hearts = [...livesIndicator.querySelectorAll(':scope > .pixel-heart')];
const overlayScore = byId('overlay-score');
const timer = byId('run-time');
const runClock = byId('run-clock');
const markStars = byId('mark-stars');
const markTime = byId('mark-time');
const markCaption = byId('mark-caption');
const pauseButton = byId('pause');
const soundButton = byId('sound');
const fullscreenButton = byId('fullscreen');
const touchControls = byId('touch-controls');
const chapterList = byId('chapter-list');
const constellation = document.querySelector('.constellation');
const shiftButton = document.querySelector('[data-control="shift"]');
const controls = [...document.querySelectorAll('[data-control]')];
const audio = createSound(() => message('No se pudo cargar la música de Copito.'));
const soundKey = 'lenay.copito.sonido';
const wardrobeKey = 'lenay.copito.armario';
// El sonido se recuerda. Los navegadores solo lo dejan empezar con un toque, así que arranca al jugar.
let soundOn = readStored('localStorage', soundKey) === 'si';
let soundReady = false;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 680px)');
const shortLandscape = matchMedia('(orientation: landscape) and (max-height: 530px)');
const sideControls = matchMedia('(orientation: landscape) and (max-height: 530px) and (any-pointer: coarse)');
const outsideCabinet = [
  ...[...cabinet.parentElement.children].filter(element => element !== cabinet),
  ...[...document.body.children].filter(element => element !== cabinet.parentElement),
];
const keyboard = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', Space: 'jump', KeyW: 'jump',
  KeyX: 'shift', KeyE: 'shift', Escape: 'pause', KeyP: 'pause',
};
const pressed = new Map();
const initialProgress = readCopitoProgress();
const nextChapter = chapters.findIndex(({ id }) => !Object.hasOwn(initialProgress, id));
const savedRun = readCopitoRun();
const savedChapter = chapters.findIndex(({ id }, position) => id === savedRun?.chapter && (nextChapter === -1 || position <= nextChapter));
let jump = ''; // 'press' si se puede mantener; 'click' si llega de un clic de teclado.
let index = savedChapter >= 0 ? savedChapter : nextChapter >= 0 ? nextChapter : chapters.length - 1;
let state = 'loading';
let scene;
let game;
let baseHeight = 520;
let detailLimit = 2.25;
let paceTrial;
let paceSettled = false;
let autoPlay = false;
let expanded = false;
let displayedLives = hearts.length;
let lossAnimation;
let confirmFrom = 0;
let closeUp = false;
let pending = false; // El nivel abierto aún no tenía cinta al presentarse.
let target; // Milisegundos de la marca que se intenta superar.

function sceneWidth() {
  // Con el móvil tumbado, la escena toma la forma del hueco entre los dos mandos.
  if (sideControls.matches && screen.clientWidth) {
    const room = expanded ? screen.clientHeight : innerHeight - 16;
    return Math.round(Math.min(1480, Math.max(960, baseHeight * screen.clientWidth / Math.max(1, room))));
  }
  if (expanded && shortLandscape.matches) return 1170;
  if (narrow.matches) return 580;
  return fitsWindow() ? fittedWidth(closeUp) : 960;
}

function fitsWindow() {
  return !expanded && !narrow.matches && !sideControls.matches;
}

// En ventanas bajas, el juego cabe entero enseñando más ciudad a los lados.
// De cerca solo descuenta su barra; antes de empezar, también la cabecera y el título.
function fittedWidth(near) {
  const top = stage.getBoundingClientRect().top - (near ? cabinet.getBoundingClientRect().top : -scrollY);
  const room = Math.max(1, innerHeight - top - touchControls.offsetHeight - 16);
  return Math.round(Math.min(1480, Math.max(960, baseHeight * stage.clientWidth / room)));
}

// Al empezar a jugar, se acerca y se coloca con su barra a la vista.
function approach() {
  if (!fitsWindow()) {
    if (!expanded) stage.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    return;
  }
  if (sceneWidth() > 1060) {
    closeUp = true;
    resizeGame();
  }
  const { top } = cabinet.getBoundingClientRect();
  if (top < 0 || stage.getBoundingClientRect().bottom > innerHeight) scrollBy({ top: top - 8, behavior: 'instant' });
}

// A pantalla completa, el juego crece en vertical hasta llenar el hueco disponible.
function sceneHeight(width) {
  if (expanded && sideControls.matches && screen.clientWidth) {
    return Math.round(Math.min(1100, Math.max(baseHeight, width * screen.clientHeight / screen.clientWidth)));
  }
  if (!expanded || shortLandscape.matches || !stage.clientWidth) return baseHeight;
  const available = stage.clientHeight - touchControls.offsetHeight;
  return Math.round(Math.min(1100, Math.max(baseHeight, width * available / stage.clientWidth)));
}

// Píxeles reales por cada unidad del recorrido, para que el dibujo no se vea borroso.
function sceneDetail(width, height) {
  const sharp = screen.clientWidth * window.devicePixelRatio / width;
  const affordable = Math.sqrt(2_600_000 / (width * height));
  return Math.max(1, Math.min(Math.ceil(sharp * 8) / 8, affordable, detailLimit));
}

// Si el móvil no llega a dibujarlo con soltura, prueba con menos detalle y lo deja solo si ayuda.
function checkPace(fps) {
  if (paceTrial) {
    if (fps < paceTrial.fps * 1.2) {
      detailLimit = paceTrial.limit;
      paceSettled = true;
    }
    paceTrial = undefined;
  } else if (!paceSettled && fps < 40 && detailLimit > 1) {
    paceTrial = { fps, limit: detailLimit };
    detailLimit = Math.max(1, game.scale.gameSize.width / sceneWidth() - .6);
  } else {
    return;
  }
  resizeGame();
}

function resizeGame() {
  const width = sceneWidth();
  const height = sceneHeight(width);
  cabinet.style.setProperty('--game-width', width);
  cabinet.style.setProperty('--game-height', height);
  if (!game) return;
  const detail = sceneDetail(width, height);
  const wide = Math.round(width * detail);
  const tall = Math.round(height * detail);
  const size = game.scale.gameSize;
  if (size.width === wide && size.height === tall && game.registry.get('width') === width) return;
  game.registry.set('width', width);
  game.scale.setGameSize(wide, tall);
}

function syncFullscreen() {
  const fallback = cabinet.classList.contains('is-expanded');
  expanded = document.fullscreenElement === cabinet || fallback;
  document.documentElement.classList.toggle('copito-expanded', expanded);
  outsideCabinet.forEach(element => { element.inert = fallback; });
  fullscreenButton.setAttribute('aria-pressed', String(expanded));
  const label = expanded ? 'Salir de pantalla completa' : 'Pantalla completa';
  fullscreenButton.setAttribute('aria-label', label);
  fullscreenButton.title = label;
  resizeGame();
  if (fitsWindow() && ['playing', 'paused', 'finished', 'gameover'].includes(state)) approach();
}

async function toggleFullscreen() {
  clearInput();
  if (document.fullscreenElement === cabinet) {
    await document.exitFullscreen();
    return;
  }
  if (cabinet.classList.contains('is-expanded')) {
    cabinet.classList.remove('is-expanded');
  } else {
    try {
      await cabinet.requestFullscreen({ navigationUI: 'hide' });
      syncFullscreen();
      return;
    } catch {
      cabinet.classList.add('is-expanded');
    }
  }
  syncFullscreen();
}

function message(text) {
  const status = byId('game-message');
  if (status.textContent !== text) status.textContent = text;
}

function formatTime(milliseconds) {
  const seconds = markSeconds(milliseconds);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function drawStars(container, count) {
  container.setAttribute('role', 'img');
  container.setAttribute('aria-label', count === 1 ? '1 de 3 estrellas' : `${count} de 3 estrellas`);
  container.replaceChildren(...[0, 1, 2].map(position => {
    const star = document.createElement('span');
    star.className = position < count ? 'mark-star is-on' : 'mark-star';
    return star;
  }));
}

function renderSecrets(found) {
  const missing = chapters.length - found.length;
  byId('secrets').classList.toggle('is-complete', !missing);
  byId('secrets-count').textContent = `${found.length} de ${chapters.length}`;
  byId('secrets-hint').textContent = missing ? 'Toca una y te doy una pista.' : 'Copito las tiene todas.';
  byId('secret-stars').replaceChildren(...chapters.map(({ id, name }, position) => {
    const item = document.createElement('li');
    const has = found.includes(id);
    const star = document.createElement(has ? 'span' : 'button');
    const mark = document.createElement('span');
    const number = document.createElement('small');
    star.className = 'constellation-star';
    star.setAttribute('aria-label', `${has ? 'Encontrada' : 'Pista'}: nivel ${position + 1}, ${name}`);
    if (has) star.setAttribute('role', 'img');
    else {
      star.type = 'button';
      star.setAttribute('aria-controls', 'star-clue');
      star.addEventListener('click', () => showClue(position));
    }
    mark.className = has ? 'mark-star is-secret' : 'mark-star';
    number.textContent = String(position + 1).padStart(2, '0');
    number.setAttribute('aria-hidden', 'true');
    item.classList.toggle('is-found', has);
    star.append(mark);
    item.append(star, number);
    return item;
  }));
  if (clue !== null && found.includes(chapters[clue].id)) showClue(null);
  else markClue();
  placeSecrets();
}

// Pistas de la constelación: un acertijo por estrella, sin decir dónde está.
const clueBox = byId('star-clue');
const cluePlay = byId('clue-play');
let clue = null;

function markClue() {
  [...byId('secret-stars').children].forEach((item, i) => item.classList.toggle('is-picked', i === clue));
}

function showClue(position) {
  clue = position === clue ? null : position;
  markClue();
  clueBox.hidden = clue === null;
  if (clue === null) return;
  const open = clue === 0 || Object.hasOwn(readCopitoProgress(), chapters[clue - 1].id);
  byId('clue-level').textContent = `${clue + 1}. ${chapters[clue].name}`;
  byId('clue-text').textContent = open ? `«${chapters[clue].clue}»` : `Primero recupera «${chapters[clue - 1].name}».`;
  cluePlay.hidden = !open;
  const { bottom } = clueBox.getBoundingClientRect();
  if (bottom > innerHeight) clueBox.scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
}

cluePlay.addEventListener('click', () => openChapter(clue));

// Reparte la constelación en una fila o, si no cabe, en dos que van y vuelven. Copito espera al final.
function placeSecrets() {
  const width = constellation.clientWidth;
  if (!width) return;
  const spots = [...byId('secret-stars').children, constellation.querySelector('img')];
  const double = spots.length * 58 > width;
  const first = double ? Math.ceil(spots.length / 2) : spots.length;
  constellation.classList.toggle('is-double', double);
  const height = constellation.clientHeight;
  const points = spots.map((spot, i) => {
    const second = i >= first;
    const column = second ? (spots.length - i - .5) / (spots.length - first) : (i + .5) / first;
    const row = double ? (second ? .74 : .24) : .47;
    const point = [Math.round(width * column), Math.round(height * row + (i % 2 ? -11 : 11))];
    spot.style.setProperty('--x', `${point[0]}px`);
    spot.style.setProperty('--y', `${point[1]}px`);
    return point;
  });
  const thread = constellation.querySelector('svg');
  thread.setAttribute('viewBox', `0 0 ${width} ${height}`);
  thread.firstElementChild.setAttribute('d', `M${points.map(point => point.join(' ')).join('L')}`);
}

// La puerta del cuarto: cerrada, dice cuántas cintas faltan; abierta, cuántos secretos quedan dentro.
function renderDoor(unlocked, progress) {
  const status = byId('door-status');
  roomDoor.classList.toggle('is-locked', !unlocked);
  if (!unlocked) {
    roomDoor.removeAttribute('href');
    const recovered = roomTapeIds.filter(id => Object.hasOwn(progress, id)).length;
    status.textContent = recovered ? `Llevas ${recovered} de las ${roomTapeIds.length} cintas que la abren.` : 'Se abre con las once cintas.';
    return;
  }
  roomDoor.href = '../cuarto/';
  const saved = readStoredJson('localStorage', 'lenay.cuarto.secretos') ?? readStoredJson('sessionStorage', 'lenay.cuarto.secretos');
  const left = 8 - Math.min(8, Array.isArray(saved) ? new Set(saved).size : 0);
  status.textContent = left === 8 ? 'Dentro esconde ocho secretos.' : left > 1 ? `Te quedan ${['dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete'][left - 2]} secretos.` : left ? 'Te queda un secreto.' : 'Ya conoces sus ocho secretos.';
}

// Al entrar, la puerta se abre, Copito pasa y la luz del cuarto llena la pantalla hasta la página siguiente.
function enterRoom(event) {
  const link = event.currentTarget;
  if (!link.href || link.classList.contains('is-opening')) return event.preventDefault();
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // La primera vez, la puerta grande espera en la página del cuarto: aquí se pasa sin más.
  if (!readStored('localStorage', 'lenay.cuarto.puerta')) return;
  event.preventDefault();
  link.classList.add('is-opening');
  const { left, top, width, height } = (link.querySelector('.door-room') ?? link).getBoundingClientRect();
  const veil = document.createElement('div');
  veil.className = 'room-veil is-rising';
  veil.style.setProperty('--x', `${left + width / 2}px`);
  veil.style.setProperty('--y', `${top + height * .55}px`);
  veil.style.setProperty('--wait', link === roomDoor ? '.62s' : '0s');
  (document.fullscreenElement ?? document.body).append(veil);
  veil.addEventListener('animationend', () => location.assign('../cuarto/#entrada'), { once: true });
}
roomDoor.addEventListener('click', enterRoom);
archive.addEventListener('click', enterRoom);
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  document.querySelector('.room-veil')?.remove();
  document.querySelectorAll('.is-opening').forEach(link => link.classList.remove('is-opening'));
  renderChapters();
});

// Si el progreso se recupera en otra pestaña, la lista se pone al día sin tocar la partida en curso.
// Cuando el nivel que esperaba ya está completo, se ofrece el primero que falte.
onProgressChange(() => {
  renderChapters();
  const progress = readCopitoProgress();
  const next = chapters.findIndex(({ id }) => !Object.hasOwn(progress, id));
  if (state !== 'ready' || !pending || readCopitoRun() || !Object.hasOwn(progress, chapters[index].id)) return;
  openChapter(next < 0 ? chapters.length - 1 : next, { restart: true });
});

function renderChapters() {
  const secrets = readCopitoSecrets();
  renderSecrets(secrets);
  const progress = readCopitoProgress();
  const marks = readCopitoMarks();
  const activeRun = readCopitoRun();
  const unlocked = hasUnlockedCopitoRoom(progress);
  renderDoor(unlocked, progress);
  renderCostumes();
  const started = Object.keys(progress).length + secrets.length > 0;
  byId('keep-title').textContent = started ? 'Guarda tu progreso' : 'Recupera tu progreso';
  byId('keep-text').textContent = started ? mayForget ? 'Safari puede borrarlo si pasas una semana sin entrar.' : 'Una tarjeta para seguir en otro móvil.' : '¿Vienes de otro móvil? Usa tu tarjeta.';
  byId('keep-action').textContent = started ? 'Guardar' : 'Recuperar';
  byId('keep-tapes').replaceChildren(...chapters.map(({ id }) => {
    const tape = document.createElement('span');
    tape.classList.toggle('is-here', Object.hasOwn(progress, id));
    return tape;
  }));
  keepProgress.href = started ? '../progreso/' : '../progreso/#recuperar';
  chapterList.replaceChildren(...chapters.map(({ id, name }, position) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const number = document.createElement('span');
    const title = document.createElement('span');
    const status = document.createElement('small');
    number.className = 'chapter-number';
    number.textContent = String(position + 1).padStart(2, '0');
    title.textContent = name;
    if (secrets.includes(id)) {
      const star = document.createElement('span');
      star.className = 'mark-star is-secret';
      star.setAttribute('role', 'img');
      star.setAttribute('aria-label', 'Estrella escondida encontrada');
      title.append(' ', star);
    }
    const locked = position > 0 && !Object.hasOwn(progress, chapters[position - 1].id);
    const mark = marks[id];
    if (!locked && Object.hasOwn(progress, id)) {
      const stars = document.createElement('span');
      stars.className = 'mark-stars';
      drawStars(stars, progress[id]);
      status.className = 'chapter-mark';
      status.append(stars);
      if (mark) status.append(formatTime(mark.time));
    } else {
      status.textContent = locked ? 'Bloqueada' : activeRun?.chapter === id ? 'Continuar' : 'Jugar';
    }
    button.type = 'button';
    button.disabled = locked || state === 'loading' || state === 'error';
    if (position === index) button.setAttribute('aria-current', 'true');
    button.append(number, title, status);
    button.addEventListener('click', () => openChapter(position));
    item.append(button);
    return item;
  }));
}

function showOverlay(title, text, action, { replay = '', room = false, keep = false, focus = true, mark } = {}) {
  overlay.dataset.state = state;
  overlayScore.hidden = !mark;
  if (mark) {
    drawStars(markStars, mark.stars);
    markTime.hidden = !Number.isFinite(mark.time);
    markTime.lastElementChild.textContent = markTime.hidden ? '' : formatTime(mark.time);
    markCaption.textContent = mark.caption;
    overlayScore.classList.toggle('is-record', Boolean(mark.record));
    overlayScore.classList.toggle('is-fresh', state === 'finished');
  }
  heading.textContent = title;
  description.textContent = text;
  primary.textContent = action;
  primary.hidden = !action;
  primary.disabled = false;
  secondary.hidden = !replay;
  secondary.textContent = replay;
  archive.hidden = !room;
  keepCard.hidden = !keep;
  renderFinale(keep);
  renderOffers(keep);
  hideTip();
  hud.hidden = true;
  overlay.hidden = false;
  overlay.scrollTop = 0;
  // Quien aún está saltando al ganar o perder no debe cerrar la ventana sin leerla.
  confirmFrom = performance.now() + (state === 'finished' || state === 'gameover' ? 700 : 0);
  if (focus) heading.focus({ preventScroll: true });
}

function updateControls() {
  const playing = state === 'playing';
  pauseButton.disabled = !playing;
  touchControls.inert = !playing;
  document.documentElement.classList.toggle('copito-playing', playing);
  if (playing) getSelection()?.removeAllRanges();
  if (!playing) shiftButton.hidden = true;
}

function hideTip() {
  clearTimeout(tipTimer);
  tipBox.hidden = true;
}

function clearInput() {
  pressed.clear();
  jump = '';
  controls.forEach(button => button.classList.remove('is-held'));
}

function play() {
  if (soundOn && !soundReady) startSound();
  state = 'playing';
  clearInput();
  overlay.hidden = true;
  hud.hidden = false;
  updateControls();
  screen.focus({ preventScroll: true });
  approach();
  scene.setRunning(true);
  scene.saveRun();
  audio.ambience(true);
}

function pause() {
  if (state !== 'playing') return;
  state = 'paused';
  scene.setRunning(false);
  audio.ambience(false);
  clearInput();
  updateControls();
  scene.saveRun();
  showOverlay('Pausa', 'Copito se queda donde lo dejaste.', 'Continuar', { replay: 'Reiniciar nivel' });
}

function gameOver() {
  state = 'gameover';
  saveCopitoRun(null);
  updateControls();
  audio.ambience(false);
  clearInput();
  message('Se acabaron las siete vidas.');
  const showEnd = () => {
    if (state === 'gameover') showOverlay('Se acabaron las vidas', '¿Otra vuelta? Este nivel empieza de nuevo con siete vidas.', 'Reintentar nivel');
  };
  if (lossAnimation?.playState === 'running') lossAnimation.finished.then(showEnd, showEnd);
  else showEnd();
}

function describeMark(stars, time) {
  return Number.isFinite(time) ? `${stars}/3 en ${formatTime(time)}` : `${stars}/3`;
}

// Lo que cuenta la ventana final cuando la cinta ya estaba recuperada.
function compareMark(record, score, elapsed, stars, mark) {
  const seconds = mark && Number.isFinite(elapsed) ? Math.abs(markSeconds(elapsed) - markSeconds(mark.time)) : undefined;
  if (seconds === 0 && score === stars) return 'Has clavado tu marca. Por un pelo de Copito.';
  const gap = seconds && (seconds === 1 ? '1 segundo' : seconds < 60 ? `${seconds} segundos` : formatTime(seconds * 1000));
  if (record) {
    if (score > stars) return score - stars === 1 ? 'Has encontrado una estrella más que nunca.' : `Has encontrado ${score - stars} estrellas más que nunca.`;
    return gap ? `Has bajado ${gap}. Copito casi vuela.` : 'Ya tienes un tiempo que superar.';
  }
  if (score < stars) return stars === 3 ? 'Tu marca tiene las tres estrellas. Búscalas todas.' : `Tu marca tiene ${stars} estrellas. Busca alguna más.`;
  return gap ? `Te ${seconds === 1 ? 'ha' : 'han'} faltado ${gap} para igualar tu marca.` : 'Vuelves a tener la cinta. Otra vuelta y mides tu tiempo.';
}

function finish(score, elapsed) {
  const chapter = chapters[index];
  const stars = readCopitoProgress()[chapter.id];
  const mark = readCopitoMarks()[chapter.id];
  const repeated = stars !== undefined;
  // Sin tiempo solo hay marca nueva si mejoran las estrellas.
  const record = (saveCopitoMark(chapter.id, score, elapsed) || score > stars) && repeated;
  const hadRoom = hasUnlockedCopitoRoom();
  const prize = unlock(() => saveCopitoProgress(chapter.id, score));
  const opensRoom = !hadRoom && hasUnlockedCopitoRoom();
  saveCopitoRun(null);
  state = 'finished';
  updateControls();
  clearInput();
  hideTip();
  renderChapters();
  message(record ? '¡Nueva marca!' : '¡Cinta recuperada!');
  handlers.clockPosition(null);
  const last = index === chapters.length - 1;
  // Si Copito estrena estilo, la ventana final espera a que se lea el aviso.
  Promise.all([scene.celebrate(last), prize && announce(prize)]).then(() => {
    if (state !== 'finished' || chapters[index] !== chapter) return;
    audio.ambience(false);
    showOverlay(
      record ? '¡Nueva marca!' : last ? 'Las once cintas' : opensRoom ? 'Volviste a las 11:11' : 'Cinta recuperada',
      repeated ? compareMark(record, score, elapsed, stars, mark)
        : opensRoom ? 'El cuarto de Copito se ha abierto. Pide un deseo antes de entrar.'
          : last ? 'Copito ha recuperado las once. Son las 11:11: cierra los ojos y pide un deseo.'
          : hasUnlockedCopitoRoom() ? `Recuperaste «${chapter.name}». ${chapters.length - index - 1 === 1 ? 'Solo queda una.' : `Quedan ${chapters.length - index - 1}.`}`
            : `Recuperaste «${chapter.name}». Con las once se abre el cuarto de Copito.`,
      last ? '' : 'Siguiente cinta',
      { replay: opensRoom ? '' : 'Volver a jugar', room: hasUnlockedCopitoRoom(), keep: opensRoom, mark: {
        stars: score,
        time: elapsed,
        record,
        caption: !repeated ? 'Tu primera marca' : `${record ? 'Antes' : 'Tu marca'}: ${describeMark(stars, mark?.time)}`,
      } },
    );
  });
}

function showCabinet() {
  if (closeUp) approach();
  else if (!expanded) cabinet.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}

function openChapter(position, { startNow = false, restart = false } = {}) {
  if (state === 'loading' || state === 'error') return;
  const progress = readCopitoProgress();
  if (position > 0 && !Object.hasOwn(progress, chapters[position - 1].id)) return;
  if (!restart && position === index && (state === 'ready' || state === 'playing' || state === 'paused')) {
    showCabinet();
    returnToGame();
    return;
  }
  const run = readCopitoRun();
  const isSavedChapter = run?.chapter === chapters[position].id;
  if (restart && isSavedChapter) saveCopitoRun(null);
  clearInput();
  audio.ambience(false);
  scene.setRunning(false);
  state = 'loading';
  index = position;
  offers.length = 0;
  autoPlay = startNow;
  updateControls();
  renderChapters();
  scene.scene.restart({ index, resume: !restart && isSavedChapter ? run : null });
  showCabinet();
}

// Tras un clic en un botón, las teclas vuelven a Copito o a la ventana abierta.
function returnToGame() {
  (state === 'playing' ? screen : heading).focus({ preventScroll: true });
}

function use(action, kind = 'press') {
  if (action === 'pause') {
    if (state === 'paused') play();
    else pause();
  } else if (action === 'jump') {
    jump = kind;
  } else if (action === 'shift') {
    scene.shift();
  }
}

// El cronómetro solo aparece cuando ya hay una marca que superar. Su aro se llena hasta ella.
function showTime(elapsed) {
  if (timer.hidden) return;
  const text = formatTime(elapsed);
  if (runClock.textContent !== text) runClock.textContent = text;
  const share = Math.min(100, Math.floor(100 * elapsed / target));
  if (timer.dataset.share === String(share)) return;
  timer.dataset.share = share;
  timer.style.setProperty('--run', `${share}%`);
  timer.classList.toggle('is-close', share >= 80 && share < 100);
  timer.classList.toggle('is-over', share >= 100);
}

function renderLives(remaining) {
  const lost = remaining < displayedLives ? hearts[remaining] : undefined;
  displayedLives = remaining;
  lifeCount.textContent = remaining;
  livesIndicator.setAttribute('aria-label', remaining === 1 ? '1 vida' : `${remaining} vidas`);
  hearts.forEach((heart, i) => heart.classList.toggle('is-empty', i >= remaining));
  lossAnimation?.cancel();
  if (!lost || reducedMotion.matches || typeof lost.animate !== 'function') return;

  const echo = document.createElement('span');
  echo.className = 'pixel-heart life-echo';
  lost.append(echo);
  lossAnimation = echo.animate([
    { transform: 'scale(1)', opacity: 1 },
    { transform: 'translateY(-3px) rotate(-13deg) scale(1.38)', opacity: 1, offset: .24 },
    { transform: 'translate(6px, 17px) rotate(25deg) scale(.5)', opacity: 0 },
  ], { duration: 460, easing: 'ease-out' });
  const cleanEcho = () => echo.remove();
  lossAnimation.finished.then(cleanEcho, cleanEcho);
}

function error(text) {
  state = 'error';
  updateControls();
  showOverlay('Copito no pudo salir', text, '', { focus: false });
  renderChapters();
}

// Con qué se está jugando: dedo, teclado o mando. Los mensajes y la guía hablan de eso.
let input = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';

function useInput(kind) {
  if (input === kind && document.documentElement.dataset.input === kind) return;
  input = kind;
  document.documentElement.dataset.input = kind;
}
useInput(input);

// Un toque de vibración para lo que importa: en el móvil o en el mando, según con qué se juegue.
const touches = {
  fall: [[45, 40, 70], 260, .8, .4], tape: [[18, 40, 18, 40, 34], 240, .35, .7], spark: [[14], 70, 0, .45],
  bounce: [[16], 90, .35, .3], shift: [[10], 60, 0, .35], win: [[20, 50, 20, 50, 60], 420, .5, .8],
};

function feel(name) {
  const touch = touches[name];
  if (!touch || reducedMotion.matches) return;
  const [pattern, ...rumble] = touch;
  if (input === 'touch') navigator.vibrate?.(pattern);
  else if (input === 'pad') pad.rumble(...rumble);
}

// Una línea corta, al pie del juego, donde nunca hay plataformas: se lee de reojo y no tapa el camino.
const tips = {
  hold: 'Mantén pulsado para llegar lejos.',
  edge: 'Salta justo desde el borde.',
  clock: 'Vuelve al reloj y cambia de ciudad.',
  wind: 'Salta cuando la manga te ayude.',
  neon: 'Salta cuando se encienda el rótulo.',
  ferry: 'Espera a que se acerque y salta.',
  lift: 'Salta cuando quede a tu altura.',
  bounce: 'Cae en el centro del toldo.',
  fragile: 'Pisa y salta: cede enseguida.',
};
const tipBox = byId('game-tip');
let tipTimer;

function showTip(text, safe = false) {
  tipBox.textContent = text;
  tipBox.classList.toggle('is-safe', safe);
  tipBox.hidden = false;
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => { tipBox.hidden = true; }, 3600);
}

// Los disfraces que Lenay le probó a Copito. Se ganan con estrellas y salen del progreso; solo se guarda cuál lleva puesto.
const countStars = () => Object.values(readCopitoProgress()).reduce((sum, stars) => sum + stars, 0);
const countSecrets = () => readCopitoSecrets().length;
const costumes = [
  { id: 'punk', name: 'Copito punk', total: 16, count: countStars },
  { id: 'cocodrilo', name: 'Copito cocodrilo', total: 33, count: countStars },
  { id: 'arcoiris', name: 'Copito arcoíris', total: 5, count: countSecrets },
  { id: 'taco', name: 'Copito taco', total: 11, count: countSecrets },
];
const wonCostumes = () => costumes.filter(({ total, count }) => count() >= total);
let worn = '';

// Sin elección guardada, Copito lleva el último que ha ganado.
function renderCostumes() {
  const won = wonCostumes();
  const usable = won.map(({ id }) => id);
  const chosen = readStoredJson('localStorage', wardrobeKey);
  worn = chosen === '' || usable.includes(chosen) ? chosen : usable.at(-1) ?? '';
  for (const { id, name, total, count } of costumes) {
    const has = usable.includes(id);
    const card = byId(`costume-${id}`);
    const button = card.querySelector('button');
    card.classList.toggle('is-won', has);
    card.classList.toggle('is-on', worn === id);
    card.querySelector('.prize-bar').style.setProperty('--done', `${Math.round(100 * Math.min(1, count() / total))}%`);
    card.querySelector('.prize-count').textContent = has ? '¡Conseguido!' : `${count()} de ${total}`;
    button.hidden = !has;
    button.textContent = worn === id ? 'Quitar' : 'Poner';
    button.setAttribute('aria-label', `${button.textContent} el disfraz de ${name}`);
  }
}

function wear(id) {
  writeStored('localStorage', wardrobeKey, JSON.stringify(id));
  renderCostumes();
  scene?.wearCostume?.();
}

// Solo hay un estilo puesto: si se cambia en otra pestaña, aquí también.
window.addEventListener('storage', event => {
  if (event.key !== wardrobeKey) return;
  renderCostumes();
  scene?.wearCostume?.();
});

// Guarda un avance y devuelve el disfraz que se gana con él. Copito sigue con el que llevaba; el nuevo espera en el armario.
function unlock(save) {
  const before = wonCostumes();
  const current = worn;
  save();
  const prize = wonCostumes().find(costume => !before.includes(costume));
  if (prize) {
    wear(current);
    offers.push(prize);
  }
  return prize;
}

// Al reunir las once cintas, la ventana enseña la puerta del cuarto abriéndose, con Copito vestido como vaya.
const finaleDoor = byId('finale-door');
const finaleTapes = byId('finale-tapes');

function renderFinale(opens) {
  overlay.classList.toggle('is-finale', opens);
  finaleDoor.hidden = finaleTapes.hidden = !opens;
  if (!opens) return finaleDoor.replaceChildren();
  const scene = document.querySelector('.room-door .door-scene').cloneNode(true);
  scene.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
  finaleDoor.replaceChildren(scene);
  finaleTapes.replaceChildren(...chapters.map((chapter, i) => {
    const tape = document.createElement('span');
    tape.style.setProperty('--tape', i);
    return tape;
  }));
  dressFinale();
}

function dressFinale() {
  const cat = finaleDoor.querySelector('.door-cat');
  if (cat) cat.src = `assets/copito-${worn || 'quieto'}.webp`;
}

// Estilos ganados en esta partida. La siguiente ventana deja ponérselos sin ir hasta el armario.
const offers = [];
const offerBox = byId('style-offers');

function renderOffers(important) {
  offerBox.hidden = state === 'ready' || !offers.length;
  overlay.classList.toggle('has-offer', !offerBox.hidden);
  // La oferta ocupa el sitio del texto, salvo si anuncia el cuarto.
  description.hidden = !offerBox.hidden && !important;
  offerBox.replaceChildren(...offers.map(({ id, name }) => {
    const row = document.createElement('div');
    const art = document.createElement('img');
    const label = document.createElement('p');
    const title = document.createElement('strong');
    const button = document.createElement('button');
    const on = worn === id;
    row.className = 'style-offer';
    row.classList.toggle('is-on', on);
    Object.assign(art, { src: `assets/copito-${id}.webp`, alt: '', width: 336, height: 287, decoding: 'async' });
    title.textContent = name;
    label.append(on ? 'Estilo puesto' : 'Estilo nuevo', title);
    Object.assign(button, { type: 'button', className: 'button button-pink', textContent: on ? 'Quitar' : 'Ponérselo' });
    button.setAttribute('aria-label', `${on ? 'Quitar' : 'Poner'} el disfraz de ${name}`);
    button.addEventListener('click', () => {
      toggleStyle(id);
      dressFinale();
      renderOffers(important);
      offerBox.children[offers.findIndex(offer => offer.id === id)].querySelector('button').focus({ preventScroll: true });
    });
    row.append(art, label, button);
    return row;
  }));
}

function toggleStyle(id) {
  const putOn = worn !== id;
  wear(putOn ? id : '');
  if (putOn) audio.play(id);
}

// El aviso de estilo desbloqueado entra por la esquina, sin parar la partida. Si se ganan dos, salen uno detrás de otro.
const styleBox = byId('style-unlocked');
let announced = Promise.resolve();

function announce({ id, name }) {
  message(`Estilo desbloqueado: ${name}. Está en su armario.`);
  announced = announced.then(async () => {
    const art = styleBox.querySelector('img');
    art.src = `assets/copito-${id}.webp`;
    await Promise.race([art.decode().catch(() => {}), new Promise(resolve => setTimeout(resolve, 1500))]);
    byId('style-name').textContent = name;
    const hud = byId('hud');
    const [first, second] = [...hud.children].map(group => group.getBoundingClientRect());
    const stacked = second.top >= first.bottom;
    styleBox.classList.toggle('is-compact', stacked);
    hud.classList.toggle('is-giving-way', stacked);
    styleBox.style.setProperty('--style-top', stacked ? `${first.top - screen.getBoundingClientRect().top}px` : `${second.bottom - screen.getBoundingClientRect().top + 8}px`);
    styleBox.hidden = false;
    audio.play(id);
    await new Promise(resolve => setTimeout(resolve, 3900));
    styleBox.hidden = true;
    hud.classList.remove('is-giving-way');
  });
  return announced;
}

for (const { id } of costumes) {
  byId(`costume-${id}`).querySelector('button').addEventListener('click', () => toggleStyle(id));
}

let spotted = false;
const handlers = {
  held(direction) {
    for (const action of pressed.values()) if (action === direction) return true;
    return false;
  },
  takeJump() {
    const pending = jump;
    jump = '';
    return pending;
  },
  message,
  finish,
  gameOver,
  error,
  record: saveCopitoRun,
  city(city) {
    audio.city(city);
    cabinet.dataset.city = city;
    byId('city-name').textContent = cities[city].name;
  },
  clockPosition(point) {
    if (!point) {
      if (document.activeElement === shiftButton) screen.focus({ preventScroll: true });
      shiftButton.hidden = true;
      return;
    }
    shiftButton.style.setProperty('--clock-x', `${point.x}%`);
    shiftButton.style.setProperty('--clock-y', `${point.y}%`);
    shiftButton.hidden = false;
  },
  lives: renderLives,
  tape() {
    byId('tape-status').textContent = 'Cinta encontrada';
    message('¡Cinta encontrada! Busca la puerta para llevarla al cuarto.');
  },
  score(score) {
    byId('spark-score').textContent = `${score}/3`;
  },
  sound(name) {
    audio.play(name);
    feel(name);
  },
  costume: () => worn,
  // El consejo sale dentro del juego, para que se vea también a pantalla completa.
  tip(name, cloud = false) {
    if (cloud) message(`Nube de Copito: no pierdes vida. ${tips[name]}`);
    showTip(tips[name], cloud);
  },
  // Una explicación corta, dentro del juego y para lectores de pantalla.
  lesson(text) {
    message(text);
    showTip(text);
  },
  clockHint() {
    const text = {
      touch: 'Toca el reloj para cambiar de ciudad.',
      keys: 'Pulsa X para cambiar de ciudad.',
      pad: 'Botón izquierdo del mando: cambiar de ciudad.',
    }[input];
    message(text);
    if (!Object.keys(readCopitoProgress()).length) showTip(text);
  },
  clock: showTime,
  secrets: readCopitoSecrets,
  // Sitio de la estrella escondida mientras brilla, en proporción del juego. El letrero que la tapa se aclara.
  secretSpot(spot) {
    if (!spot && !spotted) return;
    spotted = Boolean(spot);
    const pills = [...document.querySelectorAll('.game-hud-group > span')];
    if (!spot) return pills.forEach(pill => pill.classList.remove('is-aside'));
    const { left, top, width, height } = screen.getBoundingClientRect();
    const [x, y, reach] = [left + spot[0] * width, top + spot[1] * height, height * .055];
    const boxes = pills.map(pill => pill.getBoundingClientRect());
    pills.forEach((pill, i) => {
      const box = boxes[i];
      pill.classList.toggle('is-aside', x > box.left - reach && x < box.right + reach && y > box.top - reach && y < box.bottom + reach);
    });
  },
  secret(id) {
    const prize = unlock(() => saveCopitoSecret(id));
    const found = readCopitoSecrets();
    renderChapters();
    if (prize) announce(prize);
    else message(found.length === trailFrom ? `¡${trailFrom} estrellas escondidas! Copito ya deja un rastro de estrellas.`
      : `¡Estrella escondida! Llevas ${found.length} de ${chapters.length}.`);
    return found;
  },
  pace: checkPace,
  ready(current) {
    const initial = !scene;
    scene = current;
    handlers.secretSpot(null);
    resizeGame();
    audio.level(index);
    state = 'ready';
    pending = !Object.hasOwn(readCopitoProgress(), current.level.id);
    byId('chapter-title').textContent = chapters[index].name;
    byId('tape-status').textContent = current.tapeTaken ? 'Cinta encontrada' : 'Busca la cinta';
    message('Usa los relojes para abrir camino entre las dos ciudades.');
    handlers.score(current.score);
    renderLives(current.lives);
    const mark = readCopitoMarks()[current.level.id];
    target = mark?.time;
    timer.hidden = !mark || Number.isNaN(current.elapsed);
    showTime(current.elapsed);
    handlers.clockPosition(null);
    handlers.secretSpot(null);
    updateControls();
    renderChapters();
    if (autoPlay) {
      autoPlay = false;
      play();
    } else if (current.resumed) {
      showOverlay(current.level.name, 'Copito te espera en el último punto guardado.', 'Continuar', { replay: 'Reiniciar nivel', focus: !initial });
    } else if (initial && index === 0) {
      primary.textContent = 'Jugar';
      primary.disabled = false;
    } else {
      const chapter = chapters[index];
      const stars = readCopitoProgress()[chapter.id];
      showOverlay(chapter.name, chapter.intro, 'Jugar', {
        mark: stars === undefined ? undefined : { stars, time: mark?.time, caption: 'Tu mejor marca' },
      });
    }
  },
};

screen.addEventListener('click', event => {
  if (event.target !== primary) scene?.celebration?.();
});
primary.addEventListener('click', () => {
  if (state === 'finished' && index + 1 < chapters.length) openChapter(index + 1);
  else if (state === 'gameover') openChapter(index, { startNow: true, restart: true });
  else if (state === 'ready' || state === 'paused') play();
});
secondary.addEventListener('click', () => openChapter(index, { startNow: true, restart: true }));
pauseButton.addEventListener('click', pause);
fullscreenButton.addEventListener('click', async () => {
  await toggleFullscreen();
  returnToGame();
});
// Mantener el dedo apoyado no abre el menú del navegador mientras se juega.
document.addEventListener('contextmenu', event => {
  if (state === 'playing') event.preventDefault();
});
document.addEventListener('fullscreenchange', syncFullscreen);
narrow.addEventListener('change', resizeGame);
shortLandscape.addEventListener('change', resizeGame);
sideControls.addEventListener('change', resizeGame);
window.addEventListener('resize', resizeGame);
const resizes = new ResizeObserver(resizeGame);
resizes.observe(stage);
new ResizeObserver(placeSecrets).observe(constellation);
resizes.observe(screen);
resizes.observe(cabinet.previousElementSibling);
function showSound() {
  soundButton.setAttribute('aria-pressed', String(soundOn));
  soundButton.setAttribute('aria-label', soundOn ? 'Silenciar sonido' : 'Activar sonido');
}

async function startSound() {
  try {
    soundReady = await audio.set(true);
    if (!soundReady) soundOn = false;
  } catch {
    soundOn = false;
    message('El navegador no pudo activar el sonido.');
  }
  // Si se silenció mientras arrancaba, manda lo último que se pidió.
  if (soundReady && !soundOn) {
    soundReady = false;
    audio.set(false);
  }
  showSound();
}

showSound();
soundButton.addEventListener('click', async event => {
  soundOn = !soundOn;
  writeStored('localStorage', soundKey, soundOn ? 'si' : 'no');
  showSound();
  if (soundOn) await startSound();
  else if (soundReady) {
    soundReady = false;
    audio.set(false);
  }
  if (event.detail) returnToGame();
});

// Las dos flechas son un solo mando: Copito va hacia el lado donde está el dedo,
// aunque se deslice de una a otra, pase por el hueco o se salga un poco.
const steering = document.querySelector('.game-movement');
const arrows = [...steering.querySelectorAll('[data-control]')];

function steer(event) {
  const [left, right] = arrows.map(arrow => arrow.getBoundingClientRect());
  const offset = event.clientX - (left.right + right.left) / 2;
  const current = pressed.get(event.pointerId);
  // Un margen en el centro evita que un dedo quieto cambie de lado sin querer.
  if (!current || Math.abs(offset) > 5) pressed.set(event.pointerId, offset < 0 ? 'left' : 'right');
  showArrows();
}

function showArrows() {
  arrows.forEach(arrow => arrow.classList.toggle('is-held', handlers.held(arrow.dataset.control)));
}

steering.addEventListener('pointerdown', event => {
  if (state !== 'playing' || event.button !== 0) return;
  event.preventDefault();
  steering.setPointerCapture(event.pointerId);
  steer(event);
});
steering.addEventListener('pointermove', event => {
  if (pressed.has(event.pointerId)) steer(event);
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  steering.addEventListener(type, event => {
    pressed.delete(event.pointerId);
    showArrows();
  });
}

for (const button of controls) {
  const action = button.dataset.control;
  if (!arrows.includes(button)) button.addEventListener('pointerdown', event => {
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
      use(action, 'click');
    }
  });
}

// Las teclas son del juego mientras se vea al menos la mitad de su pantalla.
function gameInView() {
  const { top, bottom, height } = screen.getBoundingClientRect();
  return Math.min(bottom, innerHeight) - Math.max(top, 0) >= Math.min(height, innerHeight) / 2;
}

// Intro y espacio pulsan el botón principal de la ventana abierta.
function confirmOverlay(key) {
  if (overlay.hidden && key !== 'Space') scene?.celebration?.();
  if (overlay.hidden || performance.now() < confirmFrom) return;
  if (!primary.hidden) primary.click();
  else if (!archive.hidden && key !== 'Space') archive.click();
}

const pad = initPad({
  playing: () => state === 'playing',
  used: () => useInput('pad'),
  press(action) {
    pressed.set(`pad-${action}`, action);
    use(action);
  },
  release: action => pressed.delete(`pad-${action}`),
  confirm: () => confirmOverlay('Pad'),
  pause() {
    if (state === 'playing' || state === 'paused') use('pause');
  },
});
// Dedo o teclado: cuenta lo último que se ha usado para jugar.
cabinet.addEventListener('pointerdown', event => useInput(event.pointerType === 'mouse' ? 'keys' : 'touch'), true);

window.addEventListener('keydown', event => {
  if (event.code === 'Escape' && expanded) {
    if (cabinet.classList.contains('is-expanded')) {
      event.preventDefault();
      toggleFullscreen();
    }
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
  if (!cabinet.contains(event.target) && !gameInView()) return;
  const confirms = event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space';
  if (confirms && event.target.closest?.('button, a')) return;
  const action = keyboard[event.code];
  if (state === 'playing' ? action : state === 'paused' && action === 'pause') {
    event.preventDefault();
    useInput('keys');
    pressed.set(event.code, action);
    if (!event.repeat) use(action);
  } else if (confirms && state !== 'playing') {
    event.preventDefault();
    if (!event.repeat) confirmOverlay(event.code);
  }
});
window.addEventListener('keyup', event => pressed.delete(event.code));
window.addEventListener('blur', pause);
// A las 11:11 se abre el cielo de los deseos (deseo/deseo.js) y la partida espera.
document.addEventListener('lenay:deseo', pause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});

renderChapters();
resizeGame();
if (!window.Phaser) {
  error('Recarga la página para volver a intentar.');
} else {
  try {
    const { CopitoScene, height } = await import('./escena.js?v=72005195c91e');
    const { Phaser } = window;
    baseHeight = height;
    resizeGame();
    game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: 'game-viewport',
      width: sceneWidth(),
      height,
      scale: { mode: Phaser.Scale.FIT },
      physics: { default: 'arcade', arcade: { gravity: { y: 1300 }, fps: 60 } },
      scene: new CopitoScene(handlers, { index, resume: savedChapter >= 0 ? savedRun : null }),
      disableContextMenu: true,
      audio: { noAudio: true },
      callbacks: { preBoot: created => created.registry.set('width', sceneWidth()) },
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      backgroundColor: '#f2bcaf',
    });
  } catch {
    error('Recarga la página para volver a intentar.');
  }
}
