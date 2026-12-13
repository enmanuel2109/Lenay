import { readStored, writeStored } from './recursos/almacenamiento.js?v=6e34496acb21';

const welcome = document.getElementById('album-welcome');
const platforms = document.querySelector('#escuchar .listen-grid');
const storage = 'sessionStorage';
const seenKey = 'lenay.album.welcomeSeen';

if (welcome?.showModal && platforms && !readStored(storage, seenKey)) {
  welcome.querySelector('.album-welcome-platforms').append(platforms.cloneNode(true));
  welcome.showModal();
  writeStored(storage, seenKey, 'true');

  welcome.addEventListener('click', (event) => {
    if (event.target.closest('.listen-link')) welcome.close();
  });
}

document.querySelectorAll('.spotify-disclosure').forEach((disclosure) => {
  const mount = disclosure.querySelector('.spotify-mount');
  const player = disclosure.querySelector('template');

  const syncPlayer = () => {
    if (disclosure.open) {
      if (!mount.hasChildNodes()) mount.append(player.content.cloneNode(true));
    } else {
      mount.replaceChildren();
    }
  };

  disclosure.addEventListener('toggle', syncPlayer);
  syncPlayer();
});
