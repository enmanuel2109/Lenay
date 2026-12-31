const photoFormats = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export async function openPhoto(file) {
  if (file.type && !photoFormats.has(file.type)) throw new Error('Formato de foto incompatible.');
  const url = URL.createObjectURL(file);
  try {
    return await loadImage(url);
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

export async function readPhoto(file, maxEdge) {
  const image = await openPhoto(file);
  try {
    const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
    const photo = document.createElement('canvas');
    photo.width = Math.max(1, Math.round(image.naturalWidth * scale));
    photo.height = Math.max(1, Math.round(image.naturalHeight * scale));
    photo.getContext('2d').drawImage(image, 0, 0, photo.width, photo.height);
    return photo;
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

export async function loadImage(source) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}

export function saveFile(target) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(target);
  link.download = target.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
}
