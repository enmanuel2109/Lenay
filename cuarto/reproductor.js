function clock(seconds) {
  const time = Math.floor(seconds || 0);
  return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`;
}

// Los controles se apartan solos mientras el vídeo corre y vuelven al tocar, mover o enfocar.
const REST = 2600;
const STEP = 5;

export function initRoomPlayer() {
  const byId = id => document.getElementById(id);
  const player = byId('secret-player');
  const dialog = player.closest('dialog');
  const video = byId('secret-video');
  const photo = byId('secret-photo');
  const backdrop = byId('secret-backdrop');
  const seek = byId('video-seek');
  const time = byId('video-time');
  const play = byId('video-play');
  const back = byId('video-back');
  const forward = byId('video-forward');
  const sound = byId('video-sound');
  const full = byId('video-fullscreen');
  const status = byId('video-status');
  let active = false;
  let ratio = 1;
  let restTimer;
  let frame;
  let pointer = 'mouse';
  let lastTap = { at: 0, side: 0 };

  function label(button, text) {
    button.setAttribute('aria-label', text);
    button.title = text;
  }

  function message(text) {
    status.textContent = text;
    status.hidden = !text;
  }

  function wake() {
    player.classList.remove('is-resting');
    clearTimeout(restTimer);
    restTimer = setTimeout(rest, REST);
  }

  function rest() {
    clearTimeout(restTimer);
    if (video.paused || player.querySelector(':focus-visible')) return;
    player.classList.add('is-resting');
  }

  function syncTimeline() {
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    const position = Math.min(video.currentTime, duration);
    seek.max = duration;
    seek.value = position;
    seek.disabled = back.disabled = forward.disabled = !duration;
    seek.style.setProperty('--played', `${duration ? position / duration * 100 : 0}%`);
    seek.setAttribute('aria-valuetext', `${clock(position)} de ${clock(duration)}`);
    time.textContent = `${clock(position)} / ${clock(duration)}`;
  }

  function follow() {
    cancelAnimationFrame(frame);
    syncTimeline();
    if (!video.paused && !video.ended) frame = requestAnimationFrame(follow);
  }

  function syncPlay() {
    const playing = !video.paused && !video.ended;
    player.classList.toggle('is-playing', playing);
    player.classList.toggle('is-ended', video.ended);
    label(play, playing ? 'Pausar' : video.ended ? 'Ver otra vez' : 'Reproducir');
    if (!playing) player.classList.remove('is-loading');
    wake();
    follow();
  }

  function syncSound() {
    const muted = video.muted || video.volume === 0;
    sound.setAttribute('aria-pressed', String(muted));
    label(sound, muted ? 'Activar sonido' : 'Silenciar vídeo');
  }

  function isExpanded() {
    return dialog.classList.contains('is-expanded') || document.fullscreenElement === player || !!video.webkitDisplayingFullscreen;
  }

  function syncFullscreen() {
    const expanded = isExpanded();
    full.setAttribute('aria-pressed', String(expanded));
    label(full, expanded ? 'Salir de pantalla completa' : 'Pantalla completa');
    wake();
  }

  function expandDialog(expanded) {
    dialog.classList.toggle('is-expanded', expanded);
    syncFullscreen();
  }

  function start() {
    if (video.error) video.load();
    video.play().catch(error => {
      // Si el navegador pide otro toque, se ve el botón de reproducir y no la carga.
      if (error.name === 'NotAllowedError') player.classList.remove('is-loading');
      if (active && error.name !== 'AbortError' && error.name !== 'NotAllowedError') {
        message('No se pudo cargar el vídeo. Toca Reproducir para reintentar.');
      }
    });
  }

  function skip(delta) {
    if (!Number.isFinite(video.duration)) return;
    video.currentTime = Math.min(video.duration, Math.max(0, video.currentTime + delta));
    wake();
  }

  function togglePlay() {
    if (video.paused || video.ended) start();
    else video.pause();
  }

  async function toggleFullscreen() {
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
        await player.requestFullscreen({ navigationUI: 'hide' });
        // En el móvil, un vídeo apaisado gira la pantalla para llenarla.
        if (ratio > 1) screen.orientation?.lock?.('landscape').catch(() => {});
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
  }

  play.addEventListener('click', togglePlay);
  seek.addEventListener('input', () => {
    video.currentTime = seek.valueAsNumber;
    wake();
  });
  back.addEventListener('click', () => skip(-STEP));
  forward.addEventListener('click', () => skip(STEP));
  sound.addEventListener('click', () => { video.muted = !video.muted; });
  full.addEventListener('click', toggleFullscreen);

  player.addEventListener('pointerdown', event => { pointer = event.pointerType; });
  player.addEventListener('pointermove', event => { if (event.pointerType === 'mouse') wake(); });
  player.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') rest(); });
  player.addEventListener('focusin', wake);
  // Con ratón, un clic pausa. Con el dedo, un toque enseña o esconde los controles y dos seguidos a un lado saltan 5 s.
  player.addEventListener('click', event => {
    if (event.target.closest('button, input')) return wake();
    if (video.hidden) return;
    if (pointer === 'mouse') return togglePlay();
    const box = player.getBoundingClientRect();
    const place = (event.clientX - box.left) / box.width;
    const side = place < .35 ? -1 : place > .65 ? 1 : 0;
    const now = performance.now();
    if (side && side === lastTap.side && now - lastTap.at < 320) {
      skip(side * STEP);
    } else if (player.classList.contains('is-resting')) {
      wake();
    } else {
      rest();
    }
    lastTap = { at: now, side };
  });
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key.toLowerCase() === 'f') toggleFullscreen();
    else if (video.hidden) return;
    else if (event.key.toLowerCase() === 'm') video.muted = !video.muted;
    else if (event.key === ' ' && !event.target.closest('button')) togglePlay();
    else if (event.key === 'ArrowLeft' && event.target !== seek) skip(-STEP);
    else if (event.key === 'ArrowRight' && event.target !== seek) skip(STEP);
    else return;
    event.preventDefault();
  });
  dialog.addEventListener('cancel', event => {
    if (!dialog.classList.contains('is-expanded')) return;
    event.preventDefault();
    expandDialog(false);
  });

  for (const event of ['loadedmetadata', 'durationchange', 'timeupdate', 'seeked', 'emptied']) video.addEventListener(event, syncTimeline);
  for (const event of ['play', 'pause', 'ended', 'emptied']) video.addEventListener(event, syncPlay);
  video.addEventListener('volumechange', syncSound);
  video.addEventListener('waiting', () => player.classList.add('is-loading'));
  for (const event of ['playing', 'canplay']) {
    video.addEventListener(event, () => {
      player.classList.remove('is-loading');
      message('');
    });
  }
  video.addEventListener('error', () => {
    player.classList.remove('is-loading');
    if (active) message('No se pudo cargar el vídeo. Toca Reproducir para reintentar.');
  });
  photo.addEventListener('error', () => {
    if (active && photo.hasAttribute('src')) message('No se pudo cargar la foto. Elige el archivo otra vez para reintentar.');
  });
  document.addEventListener('fullscreenchange', syncFullscreen);
  document.addEventListener('visibilitychange', () => {
    if (active && document.hidden) video.pause();
  });
  video.addEventListener('webkitbeginfullscreen', syncFullscreen);
  video.addEventListener('webkitendfullscreen', syncFullscreen);

  function unload() {
    active = false;
    clearTimeout(restTimer);
    video.pause();
    for (const attribute of ['src', 'poster']) video.removeAttribute(attribute);
    video.load();
    photo.removeAttribute('src');
    backdrop.removeAttribute('src');
    backdrop.hidden = true;
    player.classList.remove('is-loading', 'is-resting');
  }

  return {
    // Safari solo deja sonar un vídeo preparado durante el toque: el gesto del objeto lo retrasa un segundo.
    prime() {
      if (!active) video.load();
    },
    open(file) {
      unload();
      active = true;
      ratio = file.ratio;
      message('');
      const isPhoto = file.type === 'photo';
      player.style.setProperty('--ratio', ratio);
      player.classList.toggle('is-photo', isPhoto);
      player.classList.toggle('is-wide', ratio > 1);
      player.classList.toggle('is-silent', !!file.silent);
      video.hidden = isPhoto;
      photo.hidden = !isPhoto;
      backdrop.src = `media/${file.id}-poster.webp`;
      backdrop.hidden = false;
      if (isPhoto) {
        photo.alt = file.alt;
        photo.src = `media/${file.id}.webp`;
        return;
      }
      video.poster = `media/${file.id}-poster.webp`;
      video.src = `media/${file.id}.mp4`;
      player.classList.add('is-loading');
      start();
    },
    close() {
      expandDialog(false);
      if (document.fullscreenElement === player) document.exitFullscreen().catch(() => {});
      unload();
    },
  };
}
