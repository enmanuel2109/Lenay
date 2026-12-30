import { loadImage } from './imagen-local.js?v=74b003394cca';

// Formato vertical de Stories y estados de WhatsApp.
export const storyWidth = 1080;
export const storyHeight = 1920;
export const site = 'lenay-music.com';

const asset = name => new URL(`../assets/once-once/${name}`, import.meta.url).href;
const sans = 'Inter, Arial, sans-serif';
const script = '"Homemade Apple", cursive';
const middle = storyWidth / 2;
let shared;

function loadShared() {
  shared ??= Promise.all([
    loadImage(asset('cielo-dream-pop.webp')),
    loadImage(asset('lenay-gel.webp')),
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

function glint(context, x, y, size, opacity = 1) {
  const points = [[50, 0], [58, 42], [100, 50], [58, 58], [50, 100], [42, 58], [0, 50], [42, 42]];
  context.save();
  context.globalAlpha = opacity;
  context.fillStyle = '#fffafd';
  context.shadowColor = '#f08cce';
  context.shadowBlur = 26;
  context.beginPath();
  for (const [left, top] of points) context.lineTo(x + (left / 100 - .5) * size, y + (top / 100 - .5) * size);
  context.fill();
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

export function handwriting(context, text, y) {
  context.save();
  context.font = `400 66px ${script}`;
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
  const [sky, logo] = await loadShared();
  const canvas = document.createElement('canvas');
  canvas.width = storyWidth;
  canvas.height = storyHeight;
  const context = canvas.getContext('2d', { alpha: false });
  context.imageSmoothingQuality = 'high';

  const [skyWidth, skyHeight] = sizeOf(sky);
  const crop = skyHeight * storyWidth / storyHeight;
  context.drawImage(sky, (skyWidth - crop) * .3, 0, crop, skyHeight, 0, 0, storyWidth, storyHeight);
  const light = context.createRadialGradient(middle, 900, 80, middle, 900, 900);
  light.addColorStop(0, '#fff4fcb0');
  light.addColorStop(1, '#fff4fc00');
  context.fillStyle = light;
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
  glint(context, 126, 420, 74);
  glint(context, 962, 352, 52, .9);
  glint(context, 90, 1500, 46, .85);
  glint(context, 985, 1478, 82);
  glint(context, 214, 292, 34, .8);

  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .92));
  canvas.width = canvas.height = 0;
  if (!blob) throw new Error('No se pudo preparar la imagen.');
  return blob;
}
