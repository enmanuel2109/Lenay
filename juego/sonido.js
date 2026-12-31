const effects = {
  bounce: [[294, 0, .09], [440, .04, .11], [659.25, .09, .16]],
  fall: [[312, 0, .13], [234, .09, .18]],
  gust: [[174.61, 0, .7], [220, .16, .8], [196, .4, .8]],
  jump: [[330, 0, .07], [495, .035, .09]],
  shift: [[440, 0, .22], [554.37, .1, .27], [659.26, .19, .45]],
  spark: [[783.99, 0, .19], [1046.5, .075, .27]],
  tick: [[880, 0, .07]],
  win: [[523.25, 0, .2], [659.25, .11, .2], [783.99, .22, .22], [1046.5, .34, .5], [1318.51, .47, .7]],
  tape: [[523.25, 0, .22], [659.25, .075, .22], [783.99, .15, .41]],
};

const musicUrl = new URL('./assets/copito-loop.flac?v=c37ca0384f62', import.meta.url);

export function createSound(onMusicError) {
  let context;
  let effectsVolume;
  let music;
  let loading;
  let currentTrack;
  let offset = 0;
  let enabled = false;
  let playing = false;

  function note(frequency, delay, duration, level) {
    const clock = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(.0001, clock);
    envelope.gain.exponentialRampToValueAtTime(level, clock + .027);
    envelope.gain.exponentialRampToValueAtTime(.0001, clock + duration);
    oscillator.connect(envelope).connect(effectsVolume);
    oscillator.start(clock);
    oscillator.stop(clock + duration + .02);
  }

  function startMusic() {
    if (!playing || !enabled || !music || currentTrack) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    const now = context.currentTime;
    source.buffer = music;
    source.loop = true;
    source.connect(gain).connect(context.destination);
    source.addEventListener('ended', () => {
      source.disconnect();
      gain.disconnect();
    }, { once: true });
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(.43, now + .085);
    source.start(now, offset);
    currentTrack = { source, gain, startedAt: now };
  }

  function stopMusic() {
    if (!currentTrack) return;
    const { source, gain, startedAt } = currentTrack;
    const now = context.currentTime;
    currentTrack = undefined;
    offset = (offset + Math.max(0, now - startedAt)) % music.duration;
    const level = Math.min(1, Math.max(0, now - startedAt) / .085) * .43;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(level, now);
    gain.gain.linearRampToValueAtTime(0, now + .055);
    source.stop(now + .055);
  }

  function loadMusic() {
    if (loading || music) return;
    loading = fetch(musicUrl)
      .then(response => {
        if (!response.ok) throw new Error('No se pudo cargar la música.');
        return response.arrayBuffer();
      })
      .then(data => context.decodeAudioData(data))
      .then(buffer => {
        music = buffer;
        startMusic();
      })
      .catch(() => {
        if (enabled) onMusicError();
      })
      .finally(() => { loading = undefined; });
  }

  function ambience(active) {
    playing = active;
    if (playing && enabled) {
      loadMusic();
      startMusic();
    } else {
      stopMusic();
    }
  }

  async function toggle() {
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return false;
    if (!context) {
      context = new Audio();
      effectsVolume = context.createGain();
      effectsVolume.connect(context.destination);
    }
    const next = !enabled;
    if (next) await context.resume();
    enabled = next;
    effectsVolume.gain.setTargetAtTime(enabled ? .36 : 0, context.currentTime, .02);
    if (enabled) loadMusic();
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
