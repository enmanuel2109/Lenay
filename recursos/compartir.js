import { site } from './historia.js?v=d151a0c121f3';

const byId = id => document.getElementById(id);
const dialog = byId('share-dialog');
const preview = byId('share-preview');
const shareButton = byId('share-image');
const downloadButton = byId('download-image');
const status = byId('share-status');
const url = `https://${site}/`;
let makeFile;
let file;
let revision = 0;

export function saveFile(target) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(target);
  link.download = target.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
}

function clearPreview() {
  if (preview.src) URL.revokeObjectURL(preview.src);
  preview.removeAttribute('src');
  preview.hidden = true;
  file = undefined;
}

// La imagen se prepara antes de pulsar «Compartir»: Safari solo abre el menú
// del sistema si la llamada sale directamente del toque.
export async function refreshShare() {
  const current = ++revision;
  shareButton.disabled = downloadButton.disabled = true;
  status.textContent = 'Preparando la imagen…';
  try {
    const next = await makeFile();
    if (current !== revision) return;
    clearPreview();
    file = next;
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
    const canShare = Boolean(navigator.canShare?.({ files: [file] }));
    shareButton.hidden = !canShare;
    downloadButton.classList.toggle('button-pink', !canShare);
    shareButton.disabled = downloadButton.disabled = false;
    status.textContent = '';
  } catch {
    if (current === revision) status.textContent = 'No se pudo preparar la imagen. Cierra esta ventana y vuelve a intentarlo.';
  }
}

export function openShare(create) {
  makeFile = create;
  clearPreview();
  dialog.showModal();
  return refreshShare();
}

shareButton.addEventListener('click', async () => {
  try {
    await navigator.share({ files: [file] });
  } catch (error) {
    if (error.name !== 'AbortError') status.textContent = 'No se pudo abrir el menú. Descarga la imagen y súbela desde tu app.';
  }
});
downloadButton.addEventListener('click', () => {
  saveFile(file);
  status.textContent = 'Descarga preparada. Si no la ves, mantén pulsada la imagen para guardarla.';
});
byId('copy-link').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(url);
    status.textContent = 'Enlace copiado.';
  } catch {
    status.textContent = `Copia este enlace: ${site}`;
  }
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  revision += 1;
  clearPreview();
});
