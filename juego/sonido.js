// Melodías originales generadas por el navegador. El sonido se activa desde el altavoz.
const effects = {
  fall: [[312, 0, .13], [234, .09, .18]],
  jump: [[330, 0, .07], [495, .035, .09]],
  shift: [[440, 0, .22], [554.37, .1, .27], [659.26, .19, .45]],
  spark: [[783.99, 0, .19], [1046.5, .075, .27]],
  tape: [[523.25, 0, .22], [659.25, .075, .22], [783.99, .15, .41]],
};
const tune = [
  [261.63, 392], [null, 523.25], [329.63, 440], [null, 392],
  [293.66, 349.23], [null, 440], [220, 329.63], [null, 293.66],
];

export function createSound() {
  let context;
  let volume;
  let timer;
  let enabled = false;
  let step = 0;

  function note(frequency, delay, duration, level) {
    if (!frequency || !volume) return;
    const clock = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(.0001, clock);
    envelope.gain.exponentialRampToValueAtTime(level, clock + .027);
    envelope.gain.exponentialRampToValueAtTime(.0001, clock + duration);
    oscillator.connect(envelope).connect(volume);
    oscillator.start(clock);
    oscillator.stop(clock + duration + .02);
  }

  function ambience(playing) {
    clearInterval(timer);
    if (!playing || !enabled) return;
    const pulse = () => {
      const [bass, melody] = tune[step++ % tune.length];
      note(bass, 0, .77, .08);
      note(melody, .07, .5, .055);
    };
    pulse();
    timer = setInterval(pulse, 530);
  }

  async function toggle(playing) {
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return false;
    if (!context) {
      context = new Audio();
      volume = context.createGain();
      volume.connect(context.destination);
    }
    const next = !enabled;
    if (next) await context.resume();
    enabled = next;
    volume.gain.setTargetAtTime(enabled ? .36 : 0, context.currentTime, .02);
    ambience(playing);
    return enabled;
  }

  return {
    toggle,
    ambience,
    play(name) {
      if (!enabled) return;
      effects[name].forEach(([frequency, delay, duration]) => note(frequency, delay, duration, .15));
    },
  };
}
