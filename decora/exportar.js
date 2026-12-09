import { loadImage } from '../recursos/imagen-local.js?v=1877ebad6a15';

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function drawSticker(context, sticker, image, width, height) {
  const side = sticker.size * Math.min(width, height) / 100;
  const sourceWidth = image.naturalWidth ?? image.width;
  const sourceHeight = image.naturalHeight ?? image.height;
  const scale = side / Math.max(sourceWidth, sourceHeight);
  const pieceWidth = sourceWidth * scale;
  const pieceHeight = sourceHeight * scale;
  context.save();
  context.translate(sticker.x * width, sticker.y * height);
  context.rotate(sticker.rotation * Math.PI / 180);
  context.drawImage(image, -pieceWidth / 2, -pieceHeight / 2, pieceWidth, pieceHeight);
  context.restore();
}

function drawComposition(context, composition, images) {
  const { width, height } = context.canvas;
  context.fillStyle = '#fffaf3';
  context.fillRect(0, 0, width, height);
  context.drawImage(composition.photo, 0, 0, width, height);
  composition.stickers.forEach((sticker, index) => {
    drawSticker(context, sticker, images[index], width, height);
  });
}

function png(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('La imagen está vacía.')), 'image/png');
  });
}

const fourCC = (view, offset) => String.fromCharCode(...new Uint8Array(view.buffer, offset, 4));
const uint24 = (view, offset) => view.getUint16(offset, true) + view.getUint8(offset + 2) * 65536;
const ascii = value => new TextEncoder().encode(value);

// Convierte un ANMF de la colección en un WebP fijo que el navegador puede abrir.
function frameBlob(data, width, height, alpha) {
  const header = new Uint8Array(30);
  const view = new DataView(header.buffer);
  header.set(ascii('RIFF'), 0);
  view.setUint32(4, data.length + 22, true);
  header.set(ascii('WEBPVP8X'), 8);
  view.setUint32(16, 10, true);
  header[20] = alpha;
  view.setUint16(24, width - 1, true);
  view.setUint16(27, height - 1, true);
  return new Blob([header, data], { type: 'image/webp' });
}

async function decodeAnimation(source) {
  const response = await fetch(source);
  if (!response.ok) throw new Error('No se pudo abrir un GIF de 11:11.');
  const bytes = await response.arrayBuffer();
  const view = new DataView(bytes);
  if (bytes.byteLength < 30 || fourCC(view, 8) !== 'WEBP') throw new Error('Animación inválida.');

  let canvas;
  let context;
  let alpha;
  let duration = 0;
  const frames = [];
  for (let offset = 12; offset + 8 <= bytes.byteLength;) {
    const tag = fourCC(view, offset);
    const length = view.getUint32(offset + 4, true);
    const start = offset + 8;
    const end = start + length;
    if (end > bytes.byteLength) throw new Error('Animación incompleta.');
    if (tag === 'VP8X' && length >= 10) {
      canvas = makeCanvas(uint24(view, start + 4) + 1, uint24(view, start + 7) + 1);
      context = canvas.getContext('2d');
      alpha = view.getUint8(start) & 16;
    } else if (tag === 'ANMF' && length >= 16 && context) {
      const x = uint24(view, start) * 2;
      const y = uint24(view, start + 3) * 2;
      const width = uint24(view, start + 6) + 1;
      const height = uint24(view, start + 9) + 1;
      const delay = Math.max(20, uint24(view, start + 12));
      const flags = view.getUint8(start + 15);
      const data = new Uint8Array(bytes, start + 16, length - 16);
      const url = URL.createObjectURL(frameBlob(data, width, height, alpha));
      try {
        const image = await loadImage(url);
        if (flags & 2) context.clearRect(x, y, width, height);
        context.drawImage(image, x, y);
      } finally {
        URL.revokeObjectURL(url);
      }
      const frame = makeCanvas(canvas.width, canvas.height);
      frame.getContext('2d').drawImage(canvas, 0, 0);
      duration += delay;
      frames.push({ end: duration, image: frame });
      // Los GIFs del proyecto usan fondo transparente.
      if (flags & 1) context.clearRect(x, y, width, height);
    }
    offset = end + length % 2;
  }
  if (!frames.length) throw new Error('Animación sin fotogramas.');
  return { frames, duration };
}

async function animatedGif(composition, progress) {
  const { GIFEncoder, quantize, applyPalette } = await import('./vendor/gifenc.js?v=2e9ac1ed25b6');
  const animations = new Map();
  for (const sticker of composition.stickers) {
    const { source } = sticker.asset;
    if (!animations.has(source)) animations.set(source, decodeAnimation(source));
  }
  const tracks = await Promise.all(composition.stickers.map(sticker => animations.get(sticker.asset.source)));
  const scale = Math.min(1, 600 / Math.max(composition.width, composition.height));
  const width = Math.max(1, Math.round(composition.width * scale));
  const height = Math.max(1, Math.round(composition.height * scale));
  const canvas = makeCanvas(width, height);
  const context = canvas.getContext('2d', { willReadFrequently: true, alpha: false });
  const encoder = GIFEncoder();
  const duration = Math.max(...tracks.map(track => track.duration));
  const interval = 80;
  for (let time = 0; time < duration; time += interval) {
    const images = tracks.map(({ frames, duration }) => frames.find(frame => frame.end > time % duration).image);
    drawComposition(context, composition, images);
    const { data } = context.getImageData(0, 0, width, height);
    const palette = quantize(data, 256);
    encoder.writeFrame(applyPalette(data, palette), width, height, {
      palette, repeat: 0, delay: Math.min(interval, duration - time),
    });
    if (time % (interval * 3) === 0) {
      progress(Math.round(100 * time / duration));
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }
  encoder.finish();
  return new Blob([encoder.bytesView()], { type: 'image/gif' });
}

export async function exportComposition(composition, format, progress) {
  if (format === 'gif' && composition.stickers.length) return animatedGif(composition, progress);
  const canvas = makeCanvas(composition.width, composition.height);
  const images = await Promise.all(composition.stickers.map(sticker => loadImage(sticker.asset.poster)));
  drawComposition(canvas.getContext('2d'), composition, images);
  return png(canvas);
}
