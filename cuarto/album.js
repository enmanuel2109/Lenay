const calm = matchMedia('(prefers-reduced-motion: reduce)');

// El álbum: un hueco con la silueta de cada secreto y, al encontrarlo, su cromo, que abre la ficha otra vez.
export function initRoomAlbum(objects, secrets, iconOf, open) {
  const album = document.getElementById('room-album');
  const list = document.getElementById('room-stickers');
  const progress = document.getElementById('room-progress');
  const stickers = new Map();

  for (const object of objects) {
    const id = object.dataset.secret;
    const item = document.createElement('li');
    const button = document.createElement('button');
    const icon = document.createElement('img');
    button.type = 'button';
    button.className = 'room-sticker';
    button.dataset.secret = id;
    icon.src = iconOf(object);
    icon.alt = '';
    icon.width = icon.height = 90;
    button.append(icon);
    button.addEventListener('click', () => open(object, button));
    item.append(button);
    list.append(item);
    stickers.set(id, button);
  }

  return {
    render(found) {
      progress.textContent = `${found.size} de ${objects.length}`;
      progress.setAttribute('aria-label', `${found.size} de ${objects.length} secretos`);
      album.classList.toggle('is-complete', found.size === objects.length);
      for (const [id, sticker] of stickers) {
        const known = found.has(id);
        sticker.disabled = !known;
        sticker.classList.toggle('is-found', known);
        sticker.setAttribute('aria-label', known ? `Volver a ver ${secrets[id].title}` : 'Secreto por descubrir');
      }
    },
    // El cromo recién ganado viaja desde el objeto hasta su hueco y se pega.
    async stick(object) {
      const sticker = stickers.get(object.dataset.secret);
      if (calm.matches) return;
      const from = object.getBoundingClientRect();
      album.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      sticker.classList.add('is-coming');
      const flyer = document.createElement('img');
      flyer.className = 'room-flyer';
      flyer.src = iconOf(object);
      flyer.alt = '';
      document.body.append(flyer);
      const start = performance.now();
      const time = 820;
      await new Promise(done => requestAnimationFrame(function fly(now) {
        // El destino se mide en cada paso porque la página puede estar desplazándose.
        const to = sticker.getBoundingClientRect();
        const t = Math.min(1, Math.max(0, (now - start) / time));
        const ease = 1 - (1 - t) ** 3;
        const size = from.width + (to.width * .74 - from.width) * ease;
        const x = from.left + from.width / 2 + (to.left + to.width / 2 - from.left - from.width / 2) * ease;
        const y = from.top + from.height / 2 + (to.top + to.height / 2 - from.top - from.height / 2) * ease - Math.sin(t * Math.PI) * 70;
        flyer.style.setProperty('width', `${size}px`);
        flyer.style.setProperty('transform', `translate(${x - size / 2}px, ${y - size / 2}px) rotate(${(1 - ease) * -22}deg)`);
        if (t < 1) requestAnimationFrame(fly);
        else done();
      }));
      flyer.remove();
      sticker.classList.remove('is-coming');
      sticker.classList.add('is-new');
      sticker.addEventListener('animationend', () => sticker.classList.remove('is-new'), { once: true });
      await new Promise(done => { setTimeout(done, 900); });
    },
  };
}
