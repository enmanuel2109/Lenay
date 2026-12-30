import { loadImage } from '../recursos/imagen-local.js?v=74b003394cca';

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function outputSize({ width, height }, maxEdge, maxPixels) {
  const scale = Math.min(1, maxEdge / Math.max(width, height), Math.sqrt(maxPixels / (width * height)));
  return { width: Math.max(1, Math.floor(width * scale)), height: Math.max(1, Math.floor(height * scale)) };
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

function drawComposition(context, photo, stickers, images) {
  const { width, height } = context.canvas;
  context.drawImage(photo, 0, 0, width, height);
  stickers.forEach((sticker, index) => {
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

async function loadTracks(stickers) {
  const animations = new Map();
  for (const sticker of stickers) {
    const { source } = sticker.asset;
    if (!animations.has(source)) animations.set(source, decodeAnimation(source));
  }
  return Promise.all(stickers.map(sticker => animations.get(sticker.asset.source)));
}

function framesAt(tracks, time) {
  return tracks.map(({ frames, duration }) => frames.find(frame => frame.end > time % duration).image);
}

function sampleColors(photo, stickers, tracks, duration) {
  const { width, height } = outputSize(photo, 256, 65_536);
  const sample = makeCanvas(width, height);
  const context = sample.getContext('2d', { alpha: false });
  const samples = makeCanvas(width, height * 3).getContext('2d', { alpha: false });
  context.imageSmoothingQuality = 'high';
  for (let index = 0; index < 3; index++) {
    drawComposition(context, photo, stickers, framesAt(tracks, index * duration / 3));
    samples.drawImage(sample, 0, index * height);
  }
  return samples.getImageData(0, 0, width, height * 3).data;
}

// El tramado se ancla a cada píxel para suavizar los degradados sin parpadeos.
const bayer = [-8, 0, -6, 2, 4, -4, 6, -2, -5, 3, -7, 1, 7, -1, 5, -3];
const unchanged = 255;
const unmapped = 256;

function indexFrame(data, width, height, lookup, previous, indices, colorIndex) {
  let pixel = 0;
  let index = 0;
  for (let y = 0; y < height; y++) {
    const row = (y & 3) * 4;
    for (let x = 0; x < width; x++, pixel += 4, index++) {
      const shift = bayer[row + (x & 3)];
      data[pixel] += shift;
      data[pixel + 1] += shift;
      data[pixel + 2] += shift;
      const red = data[pixel] >> 3;
      const green = data[pixel + 1] >> 2;
      const blue = data[pixel + 2] >> 3;
      const key = (red << 11) | (green << 5) | blue;
      if (lookup[key] === unmapped) {
        lookup[key] = colorIndex([(red << 3) + 4, (green << 2) + 2, (blue << 3) + 4]);
      }
      const color = lookup[key];
      indices[index] = color === previous[index] ? unchanged : color;
      previous[index] = color;
    }
  }
}

async function animatedGif(composition, progress) {
  const { GIFEncoder, quantize, nearestColorIndex } = await import('./vendor/gifenc.js?v=2e9ac1ed25b6');
  const { stickers } = composition;
  const tracks = await loadTracks(stickers);
  const { width, height } = outputSize(composition, 1920, 3_000_000);
  const canvas = makeCanvas(width, height);
  const context = canvas.getContext('2d', { willReadFrequently: true, alpha: false });
  context.imageSmoothingQuality = 'high';
  const photo = makeCanvas(width, height);
  const background = photo.getContext('2d', { alpha: false });
  background.imageSmoothingQuality = 'high';
  background.fillStyle = '#fffaf3';
  background.fillRect(0, 0, width, height);
  background.drawImage(composition.photo, 0, 0, width, height);

  const encoder = GIFEncoder();
  const duration = Math.max(...tracks.map(track => track.duration));
  const interval = 80;
  const colors = quantize(sampleColors(photo, stickers, tracks, duration), unchanged);
  const palette = Array.from({ length: 256 }, (_, index) => colors[index] ?? [0, 0, 0]);
  const lookup = new Uint16Array(65_536).fill(unmapped);
  const indices = new Uint8Array(width * height);
  const previous = new Uint8Array(indices.length).fill(unchanged);
  const colorIndex = rgb => nearestColorIndex(colors, rgb);
  for (let time = 0; time < duration; time += interval) {
    drawComposition(context, photo, stickers, framesAt(tracks, time));
    const { data } = context.getImageData(0, 0, width, height);
    indexFrame(data, width, height, lookup, previous, indices, colorIndex);
    // Los fotogramas siguientes conservan los píxeles que no han cambiado.
    encoder.writeFrame(indices, width, height, {
      palette: time === 0 ? palette : undefined, repeat: 0, delay: Math.min(interval, duration - time),
      dispose: 1, transparent: time > 0, transparentIndex: unchanged,
    });
    progress(Math.round(100 * Math.min(time + interval, duration) / duration));
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  encoder.finish();
  return { blob: new Blob([encoder.bytesView()], { type: 'image/gif' }), width, height };
}

async function stillPng({ photo, stickers }, images, { width, height }) {
  const canvas = makeCanvas(width, height);
  try {
    const context = canvas.getContext('2d');
    context.imageSmoothingQuality = 'high';
    drawComposition(context, photo, stickers, images);
    return { blob: await png(canvas), width, height };
  } finally {
    canvas.width = canvas.height = 0;
  }
}

// Foto y GIFs fijos en un lienzo, para la imagen de Stories.
export async function stillCanvas({ photo, stickers, width, height }, maxEdge) {
  const images = await Promise.all(stickers.map(sticker => loadImage(sticker.asset.poster)));
  const size = outputSize({ width, height }, maxEdge, 4_000_000);
  const canvas = makeCanvas(size.width, size.height);
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  drawComposition(context, photo, stickers, images);
  return canvas;
}

export async function exportComposition(composition, format, progress) {
  if (format === 'gif' && composition.stickers.length) return animatedGif(composition, progress);
  const images = await Promise.all(composition.stickers.map(sticker => loadImage(sticker.asset.poster)));
  const full = outputSize(composition, 8192, 32_000_000);
  try {
    return await stillPng(composition, images, full);
  } catch (error) {
    // Algunos navegadores móviles tienen un límite menor para el lienzo.
    const fallback = outputSize(composition, 4096, 16_000_000);
    if (fallback.width === full.width && fallback.height === full.height) throw error;
    return stillPng(composition, images, fallback);
  }
}
