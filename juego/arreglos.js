// Un acompañamiento distinto para cada nivel y cada ciudad, encima de la música de Copito, que no cambia.
// Campanas en Miami y cuerda pulsada con palmas en Barcelona. Se calcula en el dispositivo: no hay más archivos.
const bars = 8;
const start = .078; // Lo que tarda en llegar el primer golpe de la música.
const tuning = 2 ** (-14 / 1200); // La música está 14 centésimas por debajo del la de 440.
const tail = 1.2;
// Sol menor, sol menor, do menor y, medio compás cada uno, mi bemol y re. Dos veces.
const gm = [67, 70, 74, 79];
const cm = [67, 72, 75, 79];
const ef = [67, 70, 75, 79];
const dd = [66, 69, 74, 78];
const chords = [gm, gm, gm, gm, cm, cm, ef, dd];

// Por nivel: dos compases de campana, dos de cuerda (la cifra es la nota del acorde; cada signo, un cuarto de pulso),
// percusión y octava. La percusión crece con los niveles.
const arrangements = [
  { bell: ['0.......2.......', '1.......3.......'], string: ['0...2...3...2...', '0...2...1.......'], beat: '................' },
  { bell: ['....2.......1...', '....3.....2.....'], string: ['0..1..2.........', '0..1..3.........'], beat: '....o.......o...' },
  { bell: ['0...1...2...3...', '3...2...1.......'], string: ['0.1.2...0.1.3...', '0.1.2...3.......'], beat: '..x...x...x...x.' },
  { bell: ['0.....2.....3...', '..1.....2.......'], string: ['0...3.2.1...2...', '0...3.2.1.......'], beat: 'x..x..x.x..x..x.' },
  { bell: ['3.3...2.2...1...', '3.3...2.........'], string: ['3...2.1.0.......', '3...2.1.0.1.2...'], beat: '..x.o.x...x.o.x.' },
  { bell: ['0.2.3.....2.3...', '1.2.3...........'], string: ['0.2.3...0.2.3...', '1.2.3...2.1.....'], beat: 'x...o..xx...o...' },
  { bell: ['0.1.2.3.........', '1.2.3...2...1...'], string: ['0.1.2.3.2.1.....', '0.1.2.3.........'], beat: 'x.x.o.x.x.x.o.x.' },
  { bell: ['..3.....2.....1.', '..3.2.....1.....'], string: ['0..2..3..2..0...', '0..2..3.....2...'], beat: 'xxx.o.x.xxx.o.x.' },
  { bell: ['0.2.1.3.0.2.1.3.', '0.2.1.3.2.......'], string: ['0.3.1.3.2.3.1.3.', '0.3.1.3.2.......'], beat: 'x.xxo.x.x.xxo.x.' },
  { bell: ['3.2.1.0.3.2.1.0.', '3.2.1.0.........'], string: ['0012....0012....', '0012....3.2.1...'], beat: 'x.x.x.x.x.x.x.xx' },
  // 1, 1, pausa, 1, 1: la hora de la última cinta.
  { bell: ['3.3...3.3...2...', '3.3...3.3...1.0.'], string: ['2.2...2.2..1.2.3', '2.2...2.2...3...'], beat: 'x.xxo.x.x.xxo.xx' },
];

function voice(context, output, kind, pitch, at, level) {
  const frequency = 440 * tuning * 2 ** ((pitch - 69) / 12);
  const bell = kind === 'bell';
  const length = bell ? .95 : .5;
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(.0001, at);
  envelope.gain.exponentialRampToValueAtTime(level, at + (bell ? .012 : .005));
  envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
  envelope.connect(output);
  for (const [shape, ratio, share] of bell ? [['sine', 1, 1], ['sine', 3, .16]] : [['triangle', 1, 1], ['sine', 2, .3]]) {
    const source = context.createOscillator();
    const gain = context.createGain();
    source.type = shape;
    source.frequency.value = frequency * ratio;
    gain.gain.value = share;
    source.connect(gain).connect(envelope);
    source.start(at);
    source.stop(at + length + .02);
  }
}

function hit(context, output, noise, kind, at, level) {
  const clap = kind === 'clap';
  const filter = context.createBiquadFilter();
  filter.type = clap ? 'bandpass' : 'highpass';
  filter.frequency.value = clap ? 1500 : 6500;
  filter.Q.value = clap ? 1.1 : .5;
  const envelope = context.createGain();
  const length = clap ? .085 : .04;
  envelope.gain.setValueAtTime(level, at);
  envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
  const source = context.createBufferSource();
  source.buffer = noise;
  source.connect(filter).connect(envelope).connect(output);
  source.start(at, at * 7.3 % .5, length + .02);
}

// Devuelve un bucle tan largo como la música: la cola del final suena al principio.
export async function renderArrangement(index, city, frames, rate) {
  const { bell, string, beat } = arrangements[index % arrangements.length];
  const Offline = window.OfflineAudioContext ?? window.webkitOfflineAudioContext;
  const extra = Math.round(tail * rate);
  const context = new Offline(1, frames + extra, rate);
  const noise = context.createBuffer(1, rate, rate);
  const grain = noise.getChannelData(0);
  for (let i = 0, seed = 11; i < grain.length; i++) {
    seed = seed * 16807 % 2147483647;
    grain[i] = seed / 1073741823 - 1;
  }
  const bar = frames / rate / bars;
  const step = bar / 16;
  const miami = city === 'miami';
  const lines = miami ? bell : string;
  for (let measure = 0; measure < bars; measure++) {
    for (let place = 0; place < 16; place++) {
      const at = start + measure * bar + place * step;
      const note = lines[measure % 2][place];
      const chord = chords[measure % 4 * 2 + (place >= 8)];
      if (note !== '.') voice(context, context.destination, miami ? 'bell' : 'string', chord[note] + (miami ? 12 : 0), at, place % 4 ? .5 : .65);
      const mark = beat[place];
      if (mark === 'x') hit(context, context.destination, noise, 'shake', at, place % 4 ? .1 : .16);
      if (mark === 'o') {
        hit(context, context.destination, noise, miami ? 'shake' : 'clap', at, miami ? .3 : .5);
        if (!miami) hit(context, context.destination, noise, 'clap', at + .016, .3);
      }
    }
  }
  const long = (await context.startRendering()).getChannelData(0);
  const loop = long.slice(0, frames);
  for (let i = 0; i < extra; i++) loop[i] += long[frames + i];
  // Todos quedan igual de fuertes, unos 9 dB por debajo de la música.
  let power = 0;
  for (const value of loop) power += value * value;
  const level = .0185 / Math.sqrt(power / frames);
  return loop.map(value => value * level);
}
