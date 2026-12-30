import { readStored, writeStored } from './recursos/almacenamiento.js?v=e1f94ec466d6';

const welcome = document.getElementById('album-welcome');
const platforms = document.querySelector('#escuchar .listen-grid');
const storage = 'sessionStorage';
const seenKey = 'lenay.album.welcomeSeen';

// Muestra la ventana una vez por pestaña y llama a onClose al cerrarla.
export function showAlbumWelcome(onClose) {
  if (!welcome?.showModal || !platforms || readStored(storage, seenKey)) {
    onClose();
    return;
  }

  welcome.querySelector('.album-welcome-platforms').append(platforms.cloneNode(true));
  welcome.addEventListener('close', onClose, { once: true });
  welcome.addEventListener('click', event => {
    // El propio diálogo solo recibe el toque cuando es fuera de su contenido.
    if (event.target === welcome || event.target.closest('.listen-link')) welcome.close();
  });
  welcome.showModal();
  writeStored(storage, seenKey, 'true');
}
