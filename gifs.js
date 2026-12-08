const gallery = document.querySelector('#gifs');

if (gallery) {
  for (const button of gallery.querySelectorAll('.gif-toggle')) {
    const image = button.parentElement.querySelector('img');
    const poster = image.getAttribute('src');

    function pause() {
      button.setAttribute('aria-pressed', 'false');
      image.src = poster;
    }

    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') {
        pause();
      } else {
        button.setAttribute('aria-pressed', 'true');
        image.src = button.dataset.animation;
      }
    });

    image.addEventListener('error', () => {
      if (button.getAttribute('aria-pressed') === 'true') {
        pause();
      }
    });
  }
}
