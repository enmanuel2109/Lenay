import { readStored, writeStored } from './recursos/almacenamiento.js?v=6e34496acb21';

const welcome = document.getElementById('album-welcome');
const platforms = document.querySelector('#escuchar .listen-grid');
const storage = 'sessionStorage';
const seenKey = 'lenay.album.welcomeSeen';

export function showAlbumWelcome() {
  if (!welcome?.showModal || !platforms || readStored(storage, seenKey)) return;

  welcome.querySelector('.album-welcome-platforms').append(platforms.cloneNode(true));
  welcome.showModal();
  writeStored(storage, seenKey, 'true');

  welcome.addEventListener('click', (event) => {
    if (event.target.closest('.listen-link')) welcome.close();
  });
}
