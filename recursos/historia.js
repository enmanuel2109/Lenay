import { loadImage } from './imagen-local.js?v=76e3785ef9f3';

// Formato vertical de Stories y estados de WhatsApp.
export const storyWidth = 1080;
export const storyHeight = 1920;
export const site = 'lenay-music.com';

const asset = name => new URL(`../assets/${name}`, import.meta.url).href;
const sans = 'Inter, Arial, sans-serif';
const script = '"Homemade Apple", cursive';
const middle = storyWidth / 2;
let shared;

function loadShared() {
  shared ??= Promise.all([
    loadImage(asset('once-once/cielo-dream-pop.webp')),
    loadImage(asset('once-once/lenay-gel.webp')),
    loadImage(asset('brillos/destello.webp')),
    document.fonts.load(`700 38px ${sans}`),
    document.fonts.load(`400 66px ${script}`),
  ]).catch(error => {
    shared = undefined;
    throw error;
  });
  return shared;
}

// Safari 15 no tiene roundRect: ahí las esquinas quedan rectas.
function roundedBox(context, x, y, width, height, radius) {
  context.beginPath();
  if (context.roundRect) context.roundRect(x, y, width, height, radius);
  else context.rect(x, y, width, height);
}

const sizeOf = image => [image.naturalWidth || image.width, image.naturalHeight || image.height];

function glint(context, light, x, y, size, opacity = 1) {
  context.save();
  context.globalAlpha = opacity;
  context.drawImage(light, x - size / 2, y - size / 2, size, size);
  context.restore();
}

// Una pieza con sombra, centrada en x e y e inclinada.
export function placeCard(context, image, { x, y, width, height, angle = 0, frame = 0 }) {
  context.save();
  context.translate(x, y);
  context.rotate(angle * Math.PI / 180);
  context.shadowColor = '#5b235e6b';
  context.shadowBlur = 46;
  context.shadowOffsetY = 22;
  context.fillStyle = '#fffafe';
  roundedBox(context, -width / 2 - frame, -height / 2 - frame, width + 2 * frame, height + 2 * frame, frame ? 26 : 6);
  context.fill();
  context.shadowColor = 'transparent';
  if (frame) {
    roundedBox(context, -width / 2, -height / 2, width, height, 12);
    context.clip();
  }
  context.drawImage(image, -width / 2, -height / 2, width, height);
  context.restore();
}

export function handwriting(context, text, y, size = 66) {
  context.save();
  context.font = `400 ${size}px ${script}`;
  context.textAlign = 'center';
  context.fillStyle = '#672251';
  context.shadowColor = '#fff5fb';
  context.shadowBlur = 14;
  context.fillText(text, middle, y);
  context.restore();
}

function address(context, y) {
  context.save();
  context.font = `700 38px ${sans}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const width = context.measureText(site).width + 104;
  context.fillStyle = '#fff5fcee';
  context.strokeStyle = '#ffffff';
  context.lineWidth = 2;
  context.shadowColor = '#913f6940';
  context.shadowBlur = 24;
  context.shadowOffsetY = 8;
  roundedBox(context, middle - width / 2, y - 40, width, 80, 40);
  context.fill();
  context.shadowColor = 'transparent';
  context.stroke();
  context.fillStyle = '#772655';
  context.fillText(site, middle, y + 2);
  context.restore();
}

// Instagram tapa unos 250 px arriba y 340 px abajo: todo lo importante va en medio.
export async function paintStory(drawContent) {
  const [sky, logo, light] = await loadShared();
  const canvas = document.createElement('canvas');
  canvas.width = storyWidth;
  canvas.height = storyHeight;
  const context = canvas.getContext('2d', { alpha: false });
  context.imageSmoothingQuality = 'high';

  const [skyWidth, skyHeight] = sizeOf(sky);
  const crop = skyHeight * storyWidth / storyHeight;
  context.drawImage(sky, (skyWidth - crop) * .3, 0, crop, skyHeight, 0, 0, storyWidth, storyHeight);
  const mist = context.createRadialGradient(middle, 900, 80, middle, 900, 900);
  mist.addColorStop(0, '#fff4fcb0');
  mist.addColorStop(1, '#fff4fc00');
  context.fillStyle = mist;
  context.fillRect(0, 0, storyWidth, storyHeight);

  const [logoWidth, logoHeight] = sizeOf(logo);
  const height = 285;
  const width = height * logoWidth / logoHeight;
  context.save();
  context.shadowColor = '#8e296259';
  context.shadowBlur = 20;
  context.shadowOffsetY = 6;
  context.drawImage(logo, middle - width / 2, 172, width, height);
  context.restore();

  drawContent(context);
  address(context, 1562);
  const lights = [
    [126, 420, 250], [962, 352, 190, .95], [214, 262, 120, .9], [842, 196, 105, .85], [60, 640, 100, .8],
    [1012, 610, 120, .85], [90, 1500, 170, .95], [985, 1478, 270], [300, 1640, 110, .8], [820, 1690, 150, .9], [540, 96, 90, .7],
  ];
  for (const spot of lights) glint(context, light, ...spot);

  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .92));
  canvas.width = canvas.height = 0;
  if (!blob) throw new Error('No se pudo preparar la imagen.');
  return blob;
}
