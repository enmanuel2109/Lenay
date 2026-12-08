// Cada cara ocupa una página postal de 6 × 4 pulgadas.
const pageWidth = 432;
const pageHeight = 288;

async function jpeg(canvas) {
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .94));
  if (!blob) throw new Error('No se pudo preparar la cara de la postal.');
  return new Uint8Array(await blob.arrayBuffer());
}

export async function postcardPdf(canvases) {
  const encoder = new TextEncoder();
  const objects = [null, '<< /Type /Catalog /Pages 2 0 R >>', null];
  const pages = [];
  const images = await Promise.all(canvases.map(jpeg));

  canvases.forEach((canvas, index) => {
    const page = objects.length;
    const content = page + 1;
    const image = page + 2;
    const instructions = `q\n${pageWidth} 0 0 ${pageHeight} 0 0 cm\n/Postal Do\nQ`;
    const pixels = images[index];

    pages.push(`${page} 0 R`);
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Postal ${image} 0 R >> >> /Contents ${content} 0 R >>`);
    objects.push(`<< /Length ${instructions.length} >>\nstream\n${instructions}\nendstream`);
    objects.push([
      `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pixels.length} >>\nstream\n`,
      pixels,
      '\nendstream',
    ]);
  });

  objects[2] = `<< /Type /Pages /Count ${pages.length} /Kids [${pages.join(' ')}] >>`;

  const chunks = [];
  let length = 0;
  function append(value) {
    const bytes = typeof value === 'string' ? encoder.encode(value) : value;
    chunks.push(bytes);
    length += bytes.length;
  }

  append('%PDF-1.4\n');
  append(new Uint8Array([37, 226, 227, 207, 211, 10]));
  const offsets = [0];
  objects.slice(1).forEach((object, index) => {
    offsets.push(length);
    append(`${index + 1} 0 obj\n`);
    if (Array.isArray(object)) object.forEach(append);
    else append(object);
    append('\nendobj\n');
  });

  const xref = length;
  append(`xref\n0 ${objects.length}\n0000000000 65535 f \n`);
  for (const offset of offsets.slice(1)) append(`${String(offset).padStart(10, '0')} 00000 n \n`);
  append(`trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  return new Blob(chunks, { type: 'application/pdf' });
}
