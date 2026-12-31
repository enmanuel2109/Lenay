// En el móvil el cuarto es más ancho que la pantalla: se recorre con el dedo, con las flechas o con el foco.
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function initRoomView() {
  const byId = id => document.getElementById(id);
  const view = byId('room-view');
  const pan = byId('room-pan');
  const thumb = byId('room-pan-thumb');
  const left = byId('room-pan-left');
  const right = byId('room-pan-right');
  let stroll;

  const range = () => view.scrollWidth - view.clientWidth;

  function sync() {
    const total = range();
    const wide = total > 8;
    pan.hidden = !wide;
    view.classList.toggle('is-wide', wide);
    if (!wide) return;
    const place = Math.min(1, Math.max(0, view.scrollLeft / total));
    const share = view.clientWidth / view.scrollWidth;
    thumb.style.setProperty('width', `${share * 100}%`);
    thumb.style.setProperty('left', `${place * (1 - share) * 100}%`);
    left.disabled = place < .01;
    right.disabled = place > .99;
    pan.parentElement.classList.toggle('has-left', place > .02);
    pan.parentElement.classList.toggle('has-right', place < .98);
  }

  function go(position) {
    stopStroll();
    view.scrollTo({ left: position, behavior: calm.matches ? 'auto' : 'smooth' });
  }

  function stopStroll() {
    cancelAnimationFrame(stroll);
    stroll = undefined;
  }

  // Al entrar, la mirada va de la ventana a Copito: así se ve que el cuarto sigue hacia los lados.
  function wander() {
    const from = range();
    const to = from * .3;
    if (from < 9) return;
    if (calm.matches) {
      view.scrollLeft = to;
      return;
    }
    view.scrollLeft = from;
    const time = 2100;
    let began;
    const step = now => {
      began ??= now + 450;
      const t = Math.min(1, Math.max(0, (now - began) / time));
      view.scrollLeft = from + (to - from) * (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
      stroll = t < 1 ? requestAnimationFrame(step) : undefined;
    };
    stroll = requestAnimationFrame(step);
  }

  view.addEventListener('scroll', sync, { passive: true });
  for (const event of ['pointerdown', 'wheel', 'touchstart', 'focusin']) view.addEventListener(event, stopStroll, { passive: true });
  left.addEventListener('click', () => go(view.scrollLeft - view.clientWidth * .7));
  right.addEventListener('click', () => go(view.scrollLeft + view.clientWidth * .7));
  new ResizeObserver(sync).observe(view);
  sync();
  wander();

  return {
    // Lleva la mirada a un punto del cuarto: 0 es la pared izquierda y 1, la derecha.
    look(place) {
      if (range() > 8) go(view.scrollWidth * place - view.clientWidth / 2);
    },
    // Centra un objeto si ha quedado fuera de la vista.
    show(object) {
      const box = object.getBoundingClientRect();
      const frame = view.getBoundingClientRect();
      if (box.left >= frame.left && box.right <= frame.right) return;
      go(view.scrollLeft + box.left + box.width / 2 - frame.left - frame.width / 2);
    },
  };
}
