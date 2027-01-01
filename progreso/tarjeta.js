import { loadImage } from '../recursos/imagen-local.js?v=76e3785ef9f3';
import { handwriting, paintStory, site, storyWidth } from '../recursos/historia.js?v=86ea173650cb';
import { tapes } from './codigo.js?v=e77ae3e68d30';
import { countProgress } from './guardado.js?v=067652548ce4';
import { qrCells } from './qr.js?v=372b852ec38c';

const left = 92;
const top = 486;
const width = storyWidth - 2 * left;
const height = 1000;
const ink = '#5b2350';
const sans = 'Inter, Arial, sans-serif';
let shared;

function loadShared() {
  shared ??= Promise.all([
    loadImage(new URL('../cuarto/media/cintas.webp', import.meta.url).href),
    loadImage(new URL('../cuarto/media/copito-sentado.webp', import.meta.url).href),
    loadImage(new URL('../juego/assets/estrella.webp', import.meta.url).href),
    loadImage(new URL('../juego/assets/estrella-vacia.webp', import.meta.url).href),
    loadImage(new URL('../juego/assets/estrella-escondida.webp', import.meta.url).href),
    loadImage(new URL('../juego/assets/puerta-hoja.svg', import.meta.url).href),
    loadImage(new URL('../assets/brillos/destello.webp', import.meta.url).href),
  ]).catch(error => {
    shared = undefined;
    throw error;
  });
  return shared;
}

function box(context, x, y, wide, tall, radius) {
  context.beginPath();
  if (context.roundRect) context.roundRect(x, y, wide, tall, radius);
  else context.rect(x, y, wide, tall);
}

function paper(context) {
  context.save();
  context.shadowColor = '#5b235e6b';
  context.shadowBlur = 46;
  context.shadowOffsetY = 22;
  const fill = context.createLinearGradient(left, top, left + width, top + height);
  fill.addColorStop(0, '#fffafd');
  fill.addColorStop(.55, '#fdf1fa');
  fill.addColorStop(1, '#f1e5fb');
  context.fillStyle = fill;
  box(context, left, top, width, height, 46);
  context.fill();
  context.shadowColor = 'transparent';
  context.strokeStyle = '#e3b4dc';
  context.lineWidth = 2;
  box(context, left + 16, top + 16, width - 32, height - 32, 34);
  context.stroke();
  context.restore();
}

function drawTapes(context, [strip, cat, star, empty], scores) {
  const cell = 132;
  const start = left + (width - 6 * cell) / 2;
  tapes.forEach((id, position) => {
    const has = Object.hasOwn(scores, id);
    const x = start + position % 6 * cell + cell / 2;
    const y = top + (position < 6 ? 190 : 322);
    context.save();
    context.imageSmoothingEnabled = false;
    context.globalAlpha = has ? 1 : .2;
    context.drawImage(strip, position * 26, 0, 26, 26, x - 39, y - 39, 78, 78);
    context.restore();
    for (let spark = 0; spark < 3; spark++) {
      context.save();
      context.globalAlpha = has ? 1 : .45;
      context.drawImage(has && spark < scores[id] ? star : empty, x - 45 + spark * 30, y + 45, 30, 30);
      context.restore();
    }
  });
  // Copito ocupa el hueco de la última fila, sentado sobre el código.
  context.save();
  context.imageSmoothingEnabled = false;
  context.drawImage(cat, 0, 0, 56, 42, start + 5 * cell - 46, top + 270, 224, 168);
  context.restore();
}

function drawCode(context, code, cells) {
  const module = 9;
  const quiet = 4;
  const size = module * (cells.length + 2 * quiet);
  const x = left + width - 46 - size;
  const y = top + 432;
  context.save();
  context.fillStyle = '#ffffff';
  context.strokeStyle = '#e3b4dc';
  context.lineWidth = 2;
  box(context, x, y, size, size, 26);
  context.fill();
  context.stroke();
  context.fillStyle = '#3d1838';
  cells.forEach((row, line) => row.forEach((dark, column) => {
    if (dark) context.fillRect(x + (column + quiet) * module, y + (line + quiet) * module, module, module);
  }));
  context.restore();

  context.save();
  context.textAlign = 'center';
  context.fillStyle = '#fbe3f4';
  box(context, left + 46, top + 828, width - 92, 84, 26);
  context.fill();
  context.fillStyle = ink;
  context.font = `700 54px ${sans}`;
  if ('letterSpacing' in context) context.letterSpacing = '3px';
  context.fillText(code.replaceAll('-', ' – '), left + width / 2, top + 889);
  if ('letterSpacing' in context) context.letterSpacing = '0px';
  context.fillStyle = '#7a4470';
  context.font = `600 28px ${sans}`;
  context.fillText(`Escanéalo o escríbelo en ${site}/progreso`, left + width / 2, top + 953);
  context.restore();
}

function drawCounts(context, [strip, , star, , hidden, door, glow], progress) {
  const count = countProgress(progress);
  const rows = [
    [image => context.drawImage(image, 130, 0, 26, 26, -29, -29, 58, 58), strip, `${count.tapes} de 11`, count.tapes === 1 ? 'cinta' : 'cintas'],
    [image => context.drawImage(image, -26, -26, 52, 52), star, `${count.sparks} de 33`, 'estrellas'],
    [image => context.drawImage(image, -28, -28, 56, 56), hidden, `${count.hidden} de 11`, 'escondidas'],
    [image => context.drawImage(image, -19, -30, 38, 60), door, `${count.secrets} de 8`, 'secretos'],
    [image => {
      const night = context.createLinearGradient(0, -26, 0, 26);
      night.addColorStop(0, '#8f78d6');
      night.addColorStop(1, '#e58fcb');
      context.fillStyle = night;
      context.beginPath();
      context.arc(0, 0, 26, 0, 2 * Math.PI);
      context.fill();
      context.drawImage(image, -32, -32, 64, 64);
    }, glow, `${count.wishes} de 11`, count.wishes === 1 ? 'deseo' : 'deseos'],
  ];
  rows.forEach(([draw, image, number, label], row) => {
    const x = left + 82;
    const y = top + 470 + row * 73;
    context.save();
    context.translate(x, y);
    context.imageSmoothingEnabled = row !== 0;
    draw(image);
    context.restore();
    context.save();
    context.textBaseline = 'middle';
    context.fillStyle = ink;
    context.font = `700 36px ${sans}`;
    context.fillText(number, x + 48, y + 2);
    const after = context.measureText(number).width;
    context.fillStyle = '#7a4470';
    context.font = `500 29px ${sans}`;
    context.fillText(label, x + 60 + after, y + 3);
    context.restore();
  });
}

export async function paintCard(progress, code, link) {
  const [art, cells] = await Promise.all([loadShared(), qrCells(link)]);
  const blob = await paintStory(context => {
    paper(context);
    handwriting(context, 'Mi progreso con Copito', top + 100, 54);
    drawCounts(context, art, progress);
    drawCode(context, code, cells);
    drawTapes(context, art, progress.scores);
  });
  return new File([blob], 'progreso-copito.jpg', { type: 'image/jpeg' });
}
