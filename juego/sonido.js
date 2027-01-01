import { renderArrangement } from './arreglos.js?v=0ede66f49652';

const effects = {
  bounce: [[294, 0, .09], [440, .04, .11], [659.25, .09, .16]],
  cloud: [[349.23, 0, .3], [440, .12, .3], [523.25, .24, .5]],
  arcoiris: [523.25, 587.33, 659.25, 783.99, 880, 1046.5].map((note, i) => [note, .22 + i * .08, i === 5 ? .7 : .26]),
  cocodrilo: [0, .2, .4].flatMap(at => [[233.08, at, .07, 'square'], [155.56, at + .05, .11, 'square']]),
  fall: [[312, 0, .13], [234, .09, .18]],
  gust: [[174.61, 0, .7], [220, .16, .8], [196, .4, .8]],
  jump: [[330, 0, .07], [495, .035, .09]],
  punk: [0, .17, .34].flatMap((at, i) => [[220, at, i > 1 ? .7 : .14, 'sawtooth'], [329.63, at, i > 1 ? .7 : .14, 'sawtooth'], [440, at, i > 1 ? .6 : .12, 'sawtooth']]),
  shift: [[440, 0, .22], [554.37, .1, .27], [659.26, .19, .45]],
  spark: [[783.99, 0, .19], [1046.5, .075, .27]],
  taco: [...[0, .09, .18].flatMap(at => [[1760, at, .035, 'square'], [1244.5, at + .018, .035, 'square']]), [523.25, .34, .16], [659.25, .46, .16], [783.99, .58, .2], [1046.5, .72, .5]],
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
  let level = 0;
  let city = 'miami';
  let arrangement; // { level, miami, barcelona }

  // El acompañamiento de cada ciudad suena a la vez que la música; solo se oye el de la ciudad en la que está Copito.
  function addLayers() {
    if (!currentTrack || currentTrack.layers || arrangement?.level !== level) return;
    const { gain, startedAt } = currentTrack;
    const now = context.currentTime;
    const place = (offset + Math.max(0, now - startedAt)) % music.duration;
    currentTrack.layers = Object.fromEntries(['miami', 'barcelona'].map(name => {
      const source = context.createBufferSource();
      const volume = context.createGain();
      source.buffer = arrangement[name];
      source.loop = true;
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(name === city ? 1 : 0, now + .6);
      source.connect(volume).connect(gain);
      source.start(Math.max(now, startedAt), place);
      return [name, { source, volume }];
    }));
  }

  async function arrange() {
    if (!music || !enabled) return;
    if (arrangement?.level === level) return addLayers();
    const wanted = level;
    try {
      const [miami, barcelona] = await Promise.all(['miami', 'barcelona'].map(async name => {
        const samples = await renderArrangement(wanted, name, music.length, music.sampleRate);
        const buffer = context.createBuffer(1, music.length, music.sampleRate);
        buffer.copyToChannel(samples, 0);
        return buffer;
      }));
      if (wanted !== level) return;
      arrangement = { level: wanted, miami, barcelona };
      addLayers();
    } catch { /* Sin acompañamiento, la música suena igual. */ }
  }

  function note(frequency, delay, duration, level, wave = 'sine') {
    const clock = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = wave;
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
    arrange();
  }

  function stopMusic() {
    if (!currentTrack) return;
    const { source, gain, startedAt, layers = {} } = currentTrack;
    const now = context.currentTime;
    currentTrack = undefined;
    offset = (offset + Math.max(0, now - startedAt)) % music.duration;
    const level = Math.min(1, Math.max(0, now - startedAt) / .085) * .43;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(level, now);
    gain.gain.linearRampToValueAtTime(0, now + .055);
    source.stop(now + .055);
    for (const layer of Object.values(layers)) layer.source.stop(now + .055);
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

  async function set(on) {
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return false;
    if (!context) {
      context = new Audio();
      effectsVolume = context.createGain();
      effectsVolume.connect(context.destination);
    }
    if (on) await context.resume();
    enabled = on;
    effectsVolume.gain.setTargetAtTime(enabled ? .36 : 0, context.currentTime, .02);
    if (enabled) loadMusic();
    ambience(playing);
    return enabled;
  }

  return {
    set,
    ambience,
    level(index) {
      level = index;
    },
    city(name) {
      city = name;
      if (!currentTrack?.layers) return;
      const now = context.currentTime;
      for (const [key, { volume }] of Object.entries(currentTrack.layers)) {
        volume.gain.cancelScheduledValues(now);
        volume.gain.setTargetAtTime(key === name ? 1 : 0, now, .12);
      }
    },
    play(name) {
      if (!enabled) return;
      effects[name].forEach(([frequency, delay, duration, wave]) => note(frequency, delay, duration, wave ? .05 : .15, wave));
    },
  };
}
