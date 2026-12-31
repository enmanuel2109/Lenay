// «Ver pista»: Copito guía hacia un secreto que falta, con cinco pistas de más misteriosa a más clara.
// Cada una enciende una bombilla y destapa un poco más el dibujo del cuadro.
import { readStoredJson, writeStored } from '../recursos/almacenamiento.js?v=e1f94ec466d6';

const KEY = 'lenay.cuarto.pistas';
export const hints = {
  guitarra: [
    'Tiene boca, pero solo canta si alguien la toca.',
    'Su canción es la tercera de 11:11 y se vive en lo alto de un edificio.',
    'Es de madera, rosa y con curvas.',
    'Está en el suelo, apoyada en la pared, justo a la derecha del mueble lila.',
    'Es la guitarra. Tócala y vibrarán sus cuerdas.',
  ],
  saturno: [
    'Cuelga de la pared y, aun así, parece que flota.',
    'Guarda un rodaje de la canción que espera en llegadas.',
    'Es redondo, lila y brilla como la purpurina.',
    'Mira en la pared izquierda, encima del mueble lila.',
    'Es Saturno. Tócalo y una luz recorrerá su anillo.',
  ],
  jeep: [
    'Quiere irse muy lejos, pero cabe en tu mano.',
    'Su canción es la segunda de 11:11 y se cuenta en la carretera.',
    'Es verde, tiene cuatro ruedas y dos ojos que alumbran.',
    'Está en el suelo, a la derecha del todo, junto al puf.',
    'Es el Jeep de juguete. Tócalo y encenderá los faros.',
  ],
  boluda: [
    'Se ríe con los ojos cerrados y enseña todos los dientes.',
    'Su canción es la sexta de 11:11 y ya desde el título no te deja pasar.',
    'Tiene púas en la espalda y un lazo rosa en la cabeza.',
    'Está en el cuadro rojo, el que cuelga con un trozo de celo.',
    'Es Boluda, el dinosaurio blanco. Tócalo y dará un salto.',
  ],
  vinilo: [
    'Es cuadrado por fuera y redondo por dentro.',
    'Su dibujo lo hizo Lenay. El gato que sale soy yo.',
    'Lleva una estrella fugaz en la portada y un disco asomando.',
    'Está en el suelo, entre la guitarra y el cuaderno.',
    'Es el vinilo de 11:11. Tócalo y el disco saldrá a girar.',
  ],
  planeta: [
    'Es un mundo entero y no se baja de la mesa.',
    'Comparte canción con otro planeta de este cuarto.',
    'Parece un espejo, pero por dentro tiene franjas naranjas y rosas.',
    'Está a la derecha, delante de la ventana y al lado de una taza.',
    'Es la lámpara planeta de la mesita. Tócala y dará una vuelta.',
  ],
  ventana: [
    'Es lo más grande que hay aquí y casi todo queda fuera.',
    'Su canción es la novena de 11:11 y lleva el color del sol en el título.',
    'Por ahí se ven el mar, dos palmeras y algún pájaro.',
    'Mira arriba a la derecha, detrás de la lámpara redonda.',
    'Es la ventana. Toca el atardecer y entrará el viento.',
  ],
  copito: [
    'Nunca se queda mucho rato en el mismo sitio.',
    'Sale en la portada del disco, mirando una estrella fugaz.',
    'Es de color negro, tiene cola y dos ojos dorados.',
    'Va y viene por la alfombra, delante de la guitarra y del vinilo.',
    '¡Soy yo! Tócame y me sentaré un rato contigo.',
  ],
};
const LAST = hints.copito.length;

const COLUMNS = 176;
const ROWS = 74;
const FLOOR = 60;
const BOARD = { x: 88, y: 5, size: 56 };
const BULBS = [[9, 11], [25, 15], [42, 16], [59, 15], [75, 11]];
const QUESTION = ['..#####..', '.#######.', '###...###', '##.....##', '......###', '.....###.', '....###..', '...###...', '...##....', '.........', '...##....', '...##....'];

const HEART = ['..##...##..', '.####.####.', '###########', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'];

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const mix = (from, to, amount) => from.map((value, index) => value + (to[index] - value) * Math.min(1, Math.max(0, amount)));

function sheet(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

async function picture(source) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}

// La pared y el cuadro vacío, pintados de una vez. La alfombra es la del cuarto.
function paintWall(art) {
  const canvas = sheet(COLUMNS, ROWS);
  const pen = canvas.getContext('2d');
  const image = pen.createImageData(COLUMNS, ROWS);
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLUMNS; x++) {
      const near = 1 - Math.hypot((x - 96) / 120, (y - 34) / 62);
      const tone = Math.round((near + (Math.random() - .5) * .16) * 9) / 9;
      const color = mix([116, 52, 86], [226, 126, 104], tone * 1.15 + .1);
      const fleck = (Math.random() - .5) * 7;
      image.data.set([color[0] + fleck, color[1] + fleck, color[2] + fleck, 255], (y * COLUMNS + x) * 4);
    }
  }
  pen.putImageData(image, 0, 0);
  // El cuarto entero a su tamaño de celda: así da igual qué variante de la imagen haya cargado el navegador.
  const room = sheet(512, 341);
  const copy = room.getContext('2d');
  copy.imageSmoothingEnabled = false;
  copy.drawImage(art, 0, 0, 512, 341);
  pen.fillStyle = '#5a2a42';
  pen.fillRect(0, FLOOR - 5, COLUMNS, 5);
  pen.fillStyle = '#e28a70';
  pen.fillRect(0, FLOOR - 6, COLUMNS, 1);
  pen.drawImage(room, 164, 291, COLUMNS, ROWS - FLOOR, 0, FLOOR, COLUMNS, ROWS - FLOOR);
  pen.fillStyle = '#2d1220';
  pen.fillRect(0, FLOOR - 1, COLUMNS, 1);

  const { x, y, size } = BOARD;
  pen.fillStyle = '#3f1c3470';
  pen.fillRect(x + 3, y + 3, size, size - 9);
  for (const [inset, color] of [[0, '#2d1220'], [1, '#b04a62'], [2, '#8c3350'], [4, '#4a1a30'], [5, '#f2c6b4']]) {
    pen.fillStyle = color;
    pen.fillRect(x + inset, y + inset, size - inset * 2, size - 7 - inset * 2);
  }
  pen.fillStyle = '#d99c8f';
  pen.fillRect(x + 5, y + 5, size - 10, 2);
  pen.fillRect(x + 5, y + 5, 2, size - 17);
  pen.fillStyle = '#eecb98';
  pen.fillRect(x + 19, y - 3, 18, 7);
  pen.fillStyle = '#fbe3ba';
  pen.fillRect(x + 20, y - 2, 16, 2);
  return canvas;
}

export function initRoomHints({ dialog, objects, secrets, found, iconOf, reveal }) {
  const byId = id => document.getElementById(id);
  const canvas = byId('hint-stage');
  const title = byId('hint-title');
  const copy = byId('hint-copy');
  const next = byId('hint-next');
  const other = byId('hint-other');
  const keep = byId('hint-keep');
  const pen = canvas.getContext('2d');
  const stored = readStoredJson('localStorage', KEY);
  const levels = {};
  for (const id of Object.keys(hints)) levels[id] = Math.min(LAST, Math.max(0, Math.floor(Number(stored?.levels?.[id])) || 0));
  let current = Object.hasOwn(hints, stored?.current ?? '') ? stored.current : undefined;
  let level = 0;
  let done = false;
  let art;
  let view;
  let frame;
  let lit = -1e4;
  let last = 0;
  const icons = new Map();

  const missing = () => Object.keys(hints).filter(id => secrets[id] && !found.has(id));

  // El dibujo del secreto, a la medida del cuadro y en tres versiones: silueta, mosaico y entero.
  async function iconFor(id) {
    if (icons.has(id)) return icons.get(id);
    const image = await picture(iconOf(objects.find(object => object.dataset.secret === id)));
    const side = 42;
    const ratio = side / Math.max(image.naturalWidth, image.naturalHeight);
    const width = Math.round(image.naturalWidth * ratio);
    const height = Math.round(image.naturalHeight * ratio);
    const whole = sheet(side, side);
    const ink = whole.getContext('2d');
    ink.imageSmoothingQuality = 'high';
    ink.drawImage(image, Math.round((side - width) / 2), Math.round((side - height) / 2), width, height);
    const shadow = sheet(side, side);
    const dark = shadow.getContext('2d');
    dark.drawImage(whole, 0, 0);
    dark.globalCompositeOperation = 'source-in';
    dark.fillStyle = '#2d1220';
    dark.fillRect(0, 0, side, side);
    const tiny = sheet(9, 9);
    tiny.getContext('2d').drawImage(whole, 0, 0, 9, 9);
    const mosaic = sheet(side, side);
    const tiles = mosaic.getContext('2d');
    tiles.imageSmoothingEnabled = false;
    tiles.drawImage(tiny, 0, 0, 45, 45);
    const versions = { shadow, mosaic, whole };
    icons.set(id, versions);
    return versions;
  }

  function drawBoard(now, since) {
    const left = BOARD.x + 7;
    const top = BOARD.y + 3;
    const versions = icons.get(current);
    const picture = level >= 5 ? versions?.whole : level === 4 ? versions?.mosaic : level === 3 ? versions?.shadow : undefined;
    pen.save();
    pen.beginPath();
    pen.rect(BOARD.x + 5, BOARD.y + 5, BOARD.size - 10, BOARD.size - 17);
    pen.clip();
    if (picture) {
      // Se destapa por filas, de arriba abajo.
      const rows = calm.matches ? 42 : Math.min(42, Math.max(0, Math.floor((since - 180) / 12)));
      pen.drawImage(picture, 0, 0, 42, rows, left + 2, top + 3, 38, rows * 38 / 42);
    } else {
      const lift = calm.matches ? 0 : Math.round(Math.sin(now / 520));
      for (const [dx, dy, color] of [[1, 1, '#4a1a30'], [0, 0, done ? '#ff7fb2' : level >= 2 ? '#f0a02c' : '#d8508c']]) {
        pen.fillStyle = color;
        (done ? HEART : QUESTION).forEach((line, row) => [...line].forEach((mark, column) => {
          if (mark === '#') pen.fillRect(BOARD.x + (done ? 12 : 15) + column * 3 + dx, BOARD.y + (done ? 11 : 7) + row * 3 + lift + dy, 3, 3);
        }));
      }
    }
    pen.restore();
  }

  function drawBulbs(now, since) {
    pen.fillStyle = '#2d1220';
    for (let x = 0; x <= 84; x++) pen.fillRect(x, Math.round(3 + Math.sin(x / 84 * Math.PI) * 7), 1, 1);
    BULBS.forEach(([x, y], index) => {
      const on = done || index < level;
      const fresh = index === level - 1 && since < 700 && !calm.matches;
      pen.fillStyle = '#2d1220';
      pen.fillRect(x - 1, y - 3, 3, 2);
      pen.fillRect(x - 3, y - 1, 7, 8);
      if (on && !(fresh && since > 90 && since < 170)) {
        const beat = calm.matches ? 1 : .8 + .2 * Math.sin(now / 640 + index * 1.4);
        pen.fillStyle = '#ffb95e';
        for (const [reach, alpha] of [[11, .1], [8, .16], [6, .22]]) {
          pen.globalAlpha = Math.min(1, alpha * beat * (fresh ? 2.4 - since / 500 : 1));
          pen.fillRect(x - reach, y + 3 - reach + 2, reach * 2 + 1, reach * 2 - 3);
          pen.fillRect(x - reach + 2, y + 3 - reach, reach * 2 - 3, reach * 2 + 1);
        }
        pen.globalAlpha = 1;
        pen.fillStyle = '#ffca6e';
        pen.fillRect(x - 2, y, 5, 6);
        pen.fillStyle = '#fff8d8';
        pen.fillRect(x - 1, y + 1, 3, 4);
      } else {
        pen.fillStyle = '#7a4458';
        pen.fillRect(x - 2, y, 5, 6);
        pen.fillStyle = '#a56a78';
        pen.fillRect(x - 1, y + 1, 1, 3);
      }
    });
  }

  function drawCat(now, since) {
    // Da un botecito con cada pista y, mientras, menea la cola.
    const hop = !calm.matches && since < 380 ? Math.round(Math.sin(since / 380 * Math.PI) * 6) : 0;
    const beat = calm.matches ? 0 : [0, 0, 0, 1, 2, 2, 3, 0, 0, 0, 0, 0][Math.floor(now / 240) % 12];
    pen.fillStyle = '#47264070';
    pen.fillRect(28 + hop, ROWS - 5, 32 - hop * 2, 2);
    pen.drawImage(view.cat, beat * 56, 0, 56, 42, 20, ROWS - 45 - hop, 56, 42);
    if (calm.matches || since > 1100) return;
    pen.fillStyle = '#fff3c4';
    for (let index = 0; index < 7; index++) {
      const angle = index / 7 * Math.PI * 2 + .4;
      const reach = 14 + since / 34;
      if ((index + Math.floor(since / 90)) % 3) pen.fillRect(Math.round(50 + Math.cos(angle) * reach), Math.round(44 + Math.sin(angle) * reach * .7), 1, 1);
    }
  }

  function draw(now) {
    const since = now - lit;
    pen.globalAlpha = 1;
    pen.drawImage(view.wall, 0, 0);
    drawBoard(now, since);
    drawBulbs(now, since);
    drawCat(now, since);
  }

  function tick(now) {
    if (!dialog.open) {
      frame = undefined;
      return;
    }
    frame = requestAnimationFrame(tick);
    if (now - last < 1000 / 24) return;
    last = now;
    draw(now);
  }

  async function wake() {
    try {
      art ??= document.querySelector('.room-art');
      view ??= await Promise.all([art.decode(), picture('media/copito-sentado.webp')]).then(([, cat]) => ({ wall: paintWall(art), cat }));
      if (current && level) await iconFor(current);
    } catch {
      return; // Sin dibujo, la pista se lee igual.
    }
    canvas.classList.add('is-ready');
    if (calm.matches) draw(0);
    else frame ??= requestAnimationFrame(tick);
  }

  function save() {
    writeStored('localStorage', KEY, JSON.stringify({ current, levels }));
  }

  function offerKeep(shown) {
    keep.hidden = !shown;
    next.classList.toggle('button-pink', !shown);
    if (!shown) return;
    next.textContent = 'Volver al cuarto';
    other.hidden = true;
  }

  function render() {
    const left = missing();
    if (!left.length) {
      level = 0;
      done = true;
      current = undefined;
      title.textContent = 'Ya tienes los ocho';
      copy.textContent = 'No me queda nada que esconder. Toca el reloj y volvemos a las 11:11.';
      next.textContent = 'Volver al cuarto';
      other.hidden = true;
      offerKeep(false);
      return;
    }
    done = false;
    offerKeep(false);
    if (!left.includes(current)) current = left[0];
    level = levels[current] = Math.max(1, levels[current]);
    title.textContent = `Pista ${level} de ${LAST}`;
    copy.textContent = hints[current][level - 1];
    next.textContent = level < LAST ? 'Dame otra pista' : 'Enséñamelo';
    other.hidden = left.length < 2;
    save();
  }

  function turn() {
    copy.classList.remove('is-new');
    render();
    void copy.offsetWidth;
    copy.classList.add('is-new');
    lit = performance.now();
    wake();
  }

  next.addEventListener('click', () => {
    if (!current || !level) return dialog.close();
    if (level < LAST) {
      levels[current] += 1;
      return turn();
    }
    const object = objects.find(({ dataset }) => dataset.secret === current);
    dialog.close('reveal');
    reveal(object);
  });
  other.addEventListener('click', () => {
    const left = missing();
    current = left[(left.indexOf(current) + 1) % left.length];
    turn();
  });

  return {
    // La primera vez, Copito solo saluda.
    welcome() {
      level = 0;
      other.hidden = true;
      dialog.showModal();
      // Sin haber tocado nada, el foco en el botón pintaría su aro.
      title.focus();
      wake();
    },
    open() {
      dialog.showModal();
      turn();
    },
    // Con los ocho secretos y la escena final vista, Copito propone guardarlo todo.
    suggestKeep() {
      level = 0;
      done = true;
      current = undefined;
      title.textContent = '¿Lo guardamos?';
      copy.textContent = 'Ya conoces mis ocho secretos. Te hago una tarjeta y, si cambias de móvil, los recuperas con ella.';
      offerKeep(true);
      dialog.showModal();
      title.focus();
      lit = performance.now();
      wake();
    },
  };
}
