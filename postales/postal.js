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
    artwork: '../assets/postal-miami-1111.webp',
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
    artwork: '../assets/postal-barcelona-1111.webp',
    scene: '../assets/pink-palmeras.webp',
  },
};

export const slots = [
  { x: 1021, y: 315, size: 139, angle: -12 },
  { x: 806, y: 491, size: 149, angle: 12 },
  { x: 1002, y: 505, size: 134, angle: 8 },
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
  const sourceWidth = image.naturalWidth ?? image.width;
  const sourceHeight = image.naturalHeight ?? image.height;
  const scale = (crop ? Math.max : Math.min)(boxWidth / sourceWidth, boxHeight / sourceHeight);
  const imageWidth = sourceWidth * scale;
  const imageHeight = sourceHeight * scale;
  context.save();
  context.beginPath();
  context.rect(x, y, boxWidth, boxHeight);
  context.clip();
  context.drawImage(image, x + (boxWidth - imageWidth) / 2, y + (boxHeight - imageHeight) / 2, imageWidth, imageHeight);
  context.restore();
}

function drawCover(context, city, { artwork, photo }) {
  context.fillStyle = '#fff9ee';
  context.fillRect(0, 0, width, height);

  if (artwork) {
    confineImage(context, artwork, border, border, width - 2 * border, height - 2 * border, true);
  } else {
    const wash = context.createLinearGradient(80, 40, width - 95, height - 90);
    wash.addColorStop(0, city.paper);
    wash.addColorStop(.66, city.tint);
    wash.addColorStop(1, city.paper);
    context.fillStyle = wash;
    context.fillRect(border, border, width - 2 * border, height - 2 * border);
    headline(context, city.name, 75, 414, city.ink, 107);
    label(context, '11:11 · Lenay', 80, 510, city.ink);
  }

  context.save();
  context.translate(973, 383);
  context.rotate(.075);
  context.fillStyle = '#fff9ee';
  context.shadowColor = '#552f3038';
  context.shadowBlur = 20;
  context.shadowOffsetY = 11;
  context.fillRect(-160, -152, 320, 304);
  context.shadowColor = 'transparent';
  if (photo) confineImage(context, photo, -146, -139, 292, 248, true);
  label(context, city.song + ' · Lenay', -139, 136, city.ink, 17);
  context.fillStyle = '#f6e4a8d9';
  context.fillRect(-54, -167, 112, 31);
  context.restore();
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

export function paintPostal(cover, letter, city, details, images) {
  drawCover(cover.getContext('2d'), city, images);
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
