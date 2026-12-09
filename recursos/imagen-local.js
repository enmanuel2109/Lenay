const photoFormats = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export async function readPhoto(file, maxEdge) {
  if (file.type && !photoFormats.has(file.type)) throw new Error('Formato de foto incompatible.');
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
    const photo = document.createElement('canvas');
    photo.width = Math.max(1, Math.round(image.naturalWidth * scale));
    photo.height = Math.max(1, Math.round(image.naturalHeight * scale));
    photo.getContext('2d').drawImage(image, 0, 0, photo.width, photo.height);
    return photo;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function loadImage(source) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}
