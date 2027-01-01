// Mandos de consola. Solo se consultan mientras haya uno conectado.
// Con la disposición estándar, 0 es el botón de abajo (A o ✕) y 2, el de la izquierda (X o □).
const jumpButton = 0;
const shiftButtons = [1, 2, 3];
const pauseButton = 9;

export function initPad({ press, release, confirm, pause, playing, used }) {
  let frame;
  let held = {};

  const pads = () => [...navigator.getGamepads?.() ?? []].filter(pad => pad?.connected);

  function read(pad) {
    const down = index => Boolean(pad.buttons[index]?.pressed);
    const tilt = pad.axes[0] ?? 0;
    return {
      left: down(14) || tilt < -.35,
      right: down(15) || tilt > .35,
      jump: down(jumpButton),
      shift: shiftButtons.some(down),
      pause: down(pauseButton),
    };
  }

  function check() {
    const [pad] = pads();
    if (!pad) {
      stop();
      return;
    }
    frame = requestAnimationFrame(check);
    const now = read(pad);
    for (const [action, down] of Object.entries(now)) {
      if (down === Boolean(held[action])) continue;
      held[action] = down;
      if (!down) release(action);
      else {
        used();
        if (action === 'pause') pause();
        else if (playing()) press(action);
        else if (action === 'jump') confirm();
      }
    }
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = undefined;
    for (const action of Object.keys(held)) release(action);
    held = {};
  }

  window.addEventListener('gamepadconnected', () => { frame ??= requestAnimationFrame(check); });
  window.addEventListener('gamepaddisconnected', () => { if (!pads().length) stop(); });
  if (pads().length) frame = requestAnimationFrame(check);

  return {
    rumble(duration, strong, weak) {
      pads()[0]?.vibrationActuator?.playEffect?.('dual-rumble', { duration, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {});
    },
  };
}
