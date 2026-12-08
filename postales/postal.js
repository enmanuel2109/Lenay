export const width = 1200;
export const height = 800;

export const cities = {
  miami: {
    name: 'Miami',
    song: 'miami',
    music: {
      youtube: 'https://youtu.be/me9K9opFQrU',
      spotify: 'https://open.spotify.com/track/6fIx39N69RVwx8PPjxnhXS',
      itunes: 'https://music.apple.com/es/album/miami/1825331242?i=1825331244&app=itunes',
    },
    ink: '#8c2350',
    paper: '#fff3de',
    tint: '#f5b5c5',
    detail: '#df7997',
    code: 'MIA',
    title: 'Miami',
    scene: '../assets/miami.webp',
  },
  barcelona: {
    name: 'Barcelona',
    song: 'barcelona',
    music: {
      youtube: 'https://youtu.be/Eav0aV3iIqY',
      spotify: 'https://open.spotify.com/track/1aF2WoJI9Cj35T8lXreHdE',
      itunes: 'https://music.apple.com/es/album/barcelona/6788387862?i=6788387967&app=itunes',
    },
    ink: '#34584b',
    paper: '#f9efdc',
    tint: '#c4dfc9',
    detail: '#739a89',
    code: 'BCN',
    title: 'Barcelona',
    scene: '../assets/pink-palmeras.webp',
  },
};

export const slots = [
  { x: 928, y: 294, size: 176, angle: -12 },
  { x: 699, y: 448, size: 174, angle: 12 },
  { x: 957, y: 475, size: 148, angle: 8 },
];

const border = 28;
const serif = 'Fraunces, Georgia, serif';
const sans = 'Inter, Arial, sans-serif';

export const wishTypefaces = {
  fraunces: { family: serif, weight: 500, size: 58 },
  'homemade-apple': { family: '"Homemade Apple", cursive', weight: 400, size: 45, spacing: 1.48 },
  'shadows-into-light': { family: '"Shadows Into Light", cursive', weight: 400, size: 64 },
};

function label(context, text, x, y, color, size = 25) {
  context.fillStyle = color;
  context.font = `650 ${size}px ${sans}`;
  context.fillText(text, x, y);
}

function headline(context, text, x, y, color, size, style = '') {
  context.fillStyle = color;
  context.font = `${style} 600 ${size}px ${serif}`.trim();
  context.fillText(text, x, y);
}

function rule(context, fromX, fromY, toX, toY) {
  context.beginPath();
  context.moveTo(fromX, fromY);
  context.lineTo(toX, toY);
  context.stroke();
}

function confineImage(context, image, x, y, boxWidth, boxHeight, crop = false) {
  const scale = (crop ? Math.max : Math.min)(boxWidth / image.naturalWidth, boxHeight / image.naturalHeight);
  const imageWidth = image.naturalWidth * scale;
  const imageHeight = image.naturalHeight * scale;
  context.save();
  context.beginPath();
  context.rect(x, y, boxWidth, boxHeight);
  context.clip();
  context.drawImage(image, x + (boxWidth - imageWidth) / 2, y + (boxHeight - imageHeight) / 2, imageWidth, imageHeight);
  context.restore();
}

function drawCover(context, city, photo) {
  context.fillStyle = '#fff9ee';
  context.fillRect(0, 0, width, height);

  const wash = context.createLinearGradient(80, 40, width - 95, height - 90);
  wash.addColorStop(0, city.paper);
  wash.addColorStop(.58, city.tint);
  wash.addColorStop(1, city.paper);
  context.fillStyle = wash;
  context.fillRect(border, border, width - 2 * border, height - 2 * border);

  context.save();
  context.globalAlpha = .24;
  context.strokeStyle = city.detail;
  context.lineWidth = 1;
  for (let x = 56; x < width - border; x += 38) rule(context, x, border, x, height - border);
  for (let y = 55; y < height - border; y += 38) rule(context, border, y, width - border, y);
  context.restore();

  context.save();
  context.translate(880, 368);
  context.rotate(.09);
  context.fillStyle = '#fff9ee';
  context.shadowColor = '#552f3038';
  context.shadowBlur = 20;
  context.shadowOffsetY = 11;
  context.fillRect(-191, -176, 382, 352);
  context.shadowColor = 'transparent';
  if (photo) confineImage(context, photo, -176, -161, 352, 294, true);
  label(context, city.song + ' · Lenay', -168, 160, city.ink, 17);
  context.fillStyle = '#f6e4a8d9';
  context.fillRect(-59, -193, 128, 34);
  context.restore();

  label(context, 'LENAY  /  CORREO 11:11', 81, 117, city.ink);
  headline(context, '11:11', 77, 302, city.detail, 136);
  headline(context, city.title, 75, 447, city.ink, city.code === 'BCN' ? 111 : 152);
  label(context, 'PIDE UN DESEO', 84, 502, city.ink, 23);
  context.strokeStyle = city.ink;
  context.lineWidth = 2;
  rule(context, 84, 663, 1114, 663);
  label(context, city.code + '   ✷   11:11', 84, 718, city.ink, 22);
}

function drawMatasellos(context, city) {
  context.save();
  context.translate(951, 186);
  context.rotate(-.11);
  context.fillStyle = city.tint;
  context.fillRect(-96, -91, 192, 182);
  context.strokeStyle = city.ink;
  context.lineWidth = 2;
  context.setLineDash([2, 6]);
  context.strokeRect(-86, -81, 172, 162);
  context.setLineDash([]);
  context.textAlign = 'center';
  headline(context, '11:11', 0, 16, city.ink, 53);
  label(context, city.code, 0, 52, city.ink, 19);
  context.restore();

  context.strokeStyle = city.detail;
  context.lineWidth = 2;
  for (let line = 0; line < 3; line += 1) {
    const y = 139 + line * 14;
    context.beginPath();
    context.moveTo(744, y);
    context.bezierCurveTo(764, y - 18, 797, y + 18, 831, y);
    context.stroke();
  }
}

function wrapText(context, value, maxWidth) {
  const lines = [];
  for (const paragraph of value.split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      const joined = line ? line + ' ' + word : word;
      if (context.measureText(joined).width <= maxWidth) {
        line = joined;
        continue;
      }

      if (line) lines.push(line);
      line = '';
      for (const character of word) {
        if (context.measureText(line + character).width > maxWidth && line) {
          lines.push(line);
          line = '';
        }
        line += character;
      }
    }
    lines.push(line);
  }
  return lines;
}

function drawTextBlock(context, text, x, y, maxWidth, maxHeight, typeface) {
  const { family, weight, size: startSize, spacing = 1.24 } = typeface;
  const value = text.trim().replace(/\n(?:[\t ]*\n){2,}/g, '\n\n');
  let size = startSize;
  let lines;
  do {
    context.font = `${weight} ${size}px ${family}`;
    lines = wrapText(context, value, maxWidth);
    if (lines.length * size * spacing <= maxHeight) break;
    size -= 1;
  } while (size > 11);

  // Los saltos de línea extremos no deben tapar el pie de la postal.
  if (lines.length * size * spacing > maxHeight) {
    context.font = `${weight} ${size}px ${family}`;
    lines = wrapText(context, value.replace(/\s+/g, ' '), maxWidth);
  }

  context.fillStyle = '#352632';
  lines.forEach((line, index) => {
    context.fillText(line, x, y + size + index * size * spacing, maxWidth);
  });
}

function drawLetter(context, city, details) {
  context.fillStyle = '#fffaf1';
  context.fillRect(0, 0, width, height);
  context.strokeStyle = city.detail;
  context.lineWidth = 2;
  context.strokeRect(border, border, width - 2 * border, height - 2 * border);
  context.strokeStyle = '#d7c6ba';
  rule(context, 700, 124, 700, 680);

  label(context, 'MI DESEO DE LAS 11:11', 81, 121, city.ink);
  const wishTypeface = wishTypefaces[details.wishFont] ?? wishTypefaces.fraunces;
  const addressTypeface = { family: sans, weight: 500, size: 32 };
  drawTextBlock(context, details.wish, 81, 160, 574, 477, wishTypeface);
  drawMatasellos(context, city);
  label(context, 'PARA', 749, 442, city.ink, 17);
  drawTextBlock(context, details.recipient, 749, 450, 342, 72, addressTypeface);
  label(context, 'DE', 749, 554, city.ink, 17);
  drawTextBlock(context, details.sender, 749, 562, 342, 72, addressTypeface);
  label(context, city.name + ' · Lenay', 80, 726, city.ink, 22);
}

export function paintPostal(cover, letter, city, details, photo) {
  drawCover(cover.getContext('2d'), city, photo);
  drawLetter(letter.getContext('2d'), city, details);
}

export function drawStickers(canvas, images) {
  const context = canvas.getContext('2d');
  images.forEach((image, index) => {
    const { x, y, size, angle } = slots[index];
    context.save();
    context.translate(x + size / 2, y + size / 2);
    context.rotate(angle * Math.PI / 180);
    confineImage(context, image, -size / 2, -size / 2, size, size);
    context.restore();
  });
}

export async function loadImage(source) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}
