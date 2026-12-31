function clock(seconds) {
  const time = Math.floor(seconds || 0);
  return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`;
}

export function initRoomPlayer() {
  const byId = id => document.getElementById(id);
  const player = byId('secret-player');
  const dialog = player.closest('dialog');
  const video = byId('secret-video');
  const seek = byId('video-seek');
  const time = byId('video-time');
  const play = byId('video-play');
  const back = byId('video-back');
  const forward = byId('video-forward');
  const sound = byId('video-sound');
  const full = byId('video-fullscreen');
  const status = byId('video-status');
  const photo = byId('secret-photo');
  let active = false;

  function label(button, text) {
    button.setAttribute('aria-label', text);
    button.title = text;
  }

  function message(text) {
    status.textContent = text;
    status.hidden = !text;
  }

  function syncTimeline() {
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    const position = Math.min(video.currentTime, duration);
    seek.max = duration;
    seek.value = position;
    seek.disabled = back.disabled = forward.disabled = !duration;
    seek.setAttribute('aria-valuetext', `${clock(position)} de ${clock(duration)}`);
    time.textContent = `${clock(position)} / ${clock(duration)}`;
  }

  function syncPlay() {
    const playing = !video.paused && !video.ended;
    play.classList.toggle('is-playing', playing);
    label(play, playing ? 'Pausar' : 'Reproducir');
  }

  function syncSound() {
    const muted = video.muted || video.volume === 0;
    sound.setAttribute('aria-pressed', String(muted));
    label(sound, muted ? 'Activar sonido' : 'Silenciar vídeo');
  }

  function syncFullscreen() {
    const expanded = dialog.classList.contains('is-expanded') || document.fullscreenElement === player
      || !!video.webkitDisplayingFullscreen;
    full.setAttribute('aria-pressed', String(expanded));
    label(full, expanded ? 'Salir de pantalla completa' : 'Pantalla completa');
  }

  function expandDialog(expanded) {
    dialog.classList.toggle('is-expanded', expanded);
    syncFullscreen();
  }

  function start() {
    if (video.error) video.load();
    video.play().catch(error => {
      if (active && error.name !== 'AbortError' && error.name !== 'NotAllowedError') {
        message('No se pudo cargar el vídeo. Toca Reproducir para reintentar.');
      }
    });
  }

  function skip(delta) {
    if (Number.isFinite(video.duration)) video.currentTime = Math.min(video.duration, Math.max(0, video.currentTime + delta));
  }

  function togglePlay() {
    if (video.paused || video.ended) start();
    else video.pause();
  }

  play.addEventListener('click', togglePlay);
  video.addEventListener('click', togglePlay);
  seek.addEventListener('input', () => { video.currentTime = seek.valueAsNumber; });
  back.addEventListener('click', () => skip(-10));
  forward.addEventListener('click', () => skip(10));
  sound.addEventListener('click', () => { video.muted = !video.muted; });
  full.addEventListener('click', async () => {
    if (document.fullscreenElement === player) {
      await document.exitFullscreen();
      return;
    }
    if (dialog.classList.contains('is-expanded')) {
      expandDialog(false);
      return;
    }
    try {
      if (document.fullscreenEnabled && player.requestFullscreen) {
        await player.requestFullscreen();
        return;
      }
      if (!video.hidden && typeof video.webkitEnterFullscreen === 'function') {
        video.webkitEnterFullscreen();
        return;
      }
    } catch {
      // Recurre al modo ampliado cuando el navegador limita la pantalla completa.
    }
    if (active && dialog.open) expandDialog(true);
  });
  dialog.addEventListener('cancel', event => {
    if (!dialog.classList.contains('is-expanded')) return;
    event.preventDefault();
    expandDialog(false);
  });

  for (const event of ['loadedmetadata', 'durationchange', 'timeupdate', 'emptied']) video.addEventListener(event, syncTimeline);
  for (const event of ['play', 'pause', 'ended', 'emptied']) video.addEventListener(event, syncPlay);
  video.addEventListener('volumechange', syncSound);
  video.addEventListener('playing', () => message(''));
  video.addEventListener('error', () => {
    if (active) message('No se pudo cargar el vídeo. Toca Reproducir para reintentar.');
  });
  document.addEventListener('fullscreenchange', syncFullscreen);
  document.addEventListener('visibilitychange', () => {
    if (active && document.hidden) video.pause();
  });
  video.addEventListener('webkitbeginfullscreen', syncFullscreen);
  video.addEventListener('webkitendfullscreen', syncFullscreen);

  photo.addEventListener('error', () => {
    if (active && photo.hasAttribute('src')) message('No se pudo cargar la foto. Elige el archivo otra vez para reintentar.');
  });

  function unload() {
    active = false;
    video.pause();
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
    photo.removeAttribute('src');
  }

  return {
    open(file) {
      unload();
      active = true;
      message('');
      const isPhoto = file.type === 'photo';
      player.classList.toggle('is-photo', isPhoto);
      player.classList.toggle('is-vertical', file.vertical);
      video.hidden = isPhoto;
      photo.hidden = !isPhoto;
      if (isPhoto) {
        photo.alt = file.alt;
        photo.src = `media/${file.id}.webp`;
        return;
      }
      video.poster = `media/${file.id}-poster.webp`;
      video.src = `media/${file.id}.mp4`;
      start();
    },
    close() {
      expandDialog(false);
      if (document.fullscreenElement === player) document.exitFullscreen().catch(() => {});
      unload();
    },
  };
}
