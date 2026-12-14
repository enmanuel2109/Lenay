(() => {
  const gallery = document.getElementById('gifs');
  if (!gallery) return;

  function setPlayback(gif, playing) {
    gif.button.setAttribute('aria-pressed', String(playing));
    gif.image.src = playing ? gif.animation : gif.poster;
  }

  function pause(gif) {
    if (gif.button.getAttribute('aria-pressed') === 'true') {
      setPlayback(gif, false);
    }
  }

  const gifs = [];
  const more = gallery.querySelector('.gif-more');

  for (const button of gallery.querySelectorAll('button[data-animation]')) {
    const image = button.closest('.gif-card')?.querySelector('img');
    const poster = image?.getAttribute('src');
    const animation = button.dataset.animation;

    if (!poster || !animation) continue;

    const gif = { button, image, poster, animation };
    gifs.push(gif);

    button.addEventListener('click', () => {
      setPlayback(gif, button.getAttribute('aria-pressed') !== 'true');
    });

    image.addEventListener('error', () => pause(gif));
    button.disabled = false;
  }

  if (!gifs.length) return;

  gallery.querySelector('.gif-hint')?.removeAttribute('hidden');

  more?.addEventListener('toggle', () => {
    if (more.open) return;

    for (const gif of gifs) {
      if (more.contains(gif.button)) pause(gif);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) gifs.forEach(pause);
  });
})();
