// Lo que hace cada cosa al tocarla. Los ocho secretos tienen su gesto antes de abrirse; algunos adornos,
// que no son secretos, responden de sorpresa. Todo se dibuja en la rejilla de 3 px del cuarto.
const COLUMNS = 512;
const ROWS = 342;
const STEP = 1000 / 26;
// Aire alrededor de cada pieza para que pueda moverse sin cortarse.
const MARGIN = 26;

const BULBS = [[36, 51], [58, 45], [79, 39], [97, 28], [109, 14], [143, 28], [165, 37], [191, 34], [211, 28], [231, 15]];
const PETALS = [['#8f2456', '#f56aa5', '#ffb3d0'], ['#8a2f1d', '#ff9a52', '#ffd59a'], ['#4c5a1a', '#a5a534', '#d8d267']];
const NOTES = ['#fff3d6', '#ffb3d0', '#ffd76a', '#b9a2ff'];
const SHAPES = {
  note: ['...##', '...#.#', '...#', '.###', '####', '.##'],
  pair: ['..#####', '..#...#', '..#...#', '.##..##', '###.###', '.#...#'],
  heart: ['.#.#.', '#####', '#####', '.###.', '..#..'],
  // La foto: Copito sentado contra el cielo. Los puntos dejan ver el contorno oscuro.
  photo: ['###############', '#ooooooooooooo#', '#oooooo.oo.ooo#', '#oooooo....ooo#', '#oooooo.....oo#', '#ooooooo...ooo#', '#oooooo....ooo#', '#ooooo.....ooo#', '#.oooo......oo#', '#.ooo.......oo#', '#..o........oo#', '#oo.........oo#', '###############', '###############', '###############', '###############'],
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const clamp = value => Math.min(1, Math.max(0, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
const pick = (low, high) => low + Math.random() * (high - low);

function sheet(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.setAttribute('aria-hidden', 'true');
  return canvas;
}

// Luz por escalones y con trama, como los halos de las bombillas.
function glowing(width, height, color, strength) {
  const canvas = sheet(width, height);
  const pen = canvas.getContext('2d');
  pen.fillStyle = color;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const near = strength(x, y);
      if (near <= 0) continue;
      const step = Math.round((near + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .47) * .16) * 7) / 7;
      if (step <= 0) continue;
      pen.globalAlpha = Math.min(1, step);
      pen.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}
const halo = (radius, color) => glowing(radius * 2 + 1, radius * 2 + 1, color, (x, y) => clamp(1 - Math.hypot(x - radius, y - radius) / radius) ** 1.5);

function stamp(pen, shape, x, y, color, inner) {
  SHAPES[shape].forEach((line, row) => [...line].forEach((mark, column) => {
    if (mark === '#' || (mark !== '.' && inner)) {
      pen.fillStyle = mark === '#' ? color : inner;
      pen.fillRect(x + column, y + row, 1, 1);
    }
  }));
}

function cross(pen, x, y, reach, color) {
  pen.fillStyle = color;
  pen.fillRect(x - reach, y, reach * 2 + 1, 1);
  pen.fillRect(x, y - reach, 1, reach * 2 + 1);
}

export async function initRoomTouch() {
  const scene = document.querySelector('.room-scene');
  const art = scene.querySelector('.room-art');
  const seated = new Image();
  seated.src = 'media/copito-sentado.webp';
  await Promise.all([art.decode(), seated.decode()]);

  const fx = sheet(COLUMNS, ROWS);
  fx.className = 'room-touch';
  scene.append(fx);
  const air = fx.getContext('2d');
  // El cuarto a un píxel por celda, para sacar de él las piezas que se mueven.
  const room = sheet(COLUMNS, ROWS);
  const wall = room.getContext('2d', { willReadFrequently: true });
  wall.imageSmoothingEnabled = false;
  wall.drawImage(art, 0, 0, COLUMNS, art.naturalHeight / art.naturalWidth * COLUMNS);

  const warm = halo(26, '#ffc56e');
  const lamp = halo(66, '#ffc98a');
  const sun = halo(74, '#ffe9ae');
  const spot = halo(8, '#fff3c4');
  // Los faros alumbran hacia la izquierda y se abren sobre la alfombra.
  const beam = glowing(128, 62, '#ffe59c', (x, y) => {
    const far = (127 - x) / 127;
    const wide = 3 + far * 21;
    return clamp(1 - Math.abs(y - 20 - far * 17) / wide) ** .6 * (1 - far) ** .7 * .95;
  });

  const effects = new Set();
  const bits = [];
  let frame;
  let last;

  function draw(now) {
    frame = requestAnimationFrame(draw);
    const passed = Math.min(80, now - (last ?? now - STEP));
    if (passed < STEP * .9) return;
    last = now;
    air.globalAlpha = 1;
    air.clearRect(0, 0, COLUMNS, ROWS);
    for (const effect of [...effects]) {
      effect.age += passed;
      const over = effect.age >= effect.time;
      air.globalAlpha = 1;
      effect.paint(clamp(effect.age / effect.time), effect.age, passed);
      if (!over) continue;
      effects.delete(effect);
      effect.done?.();
    }
    drawBits(passed);
    if (effects.size || bits.length) return;
    cancelAnimationFrame(frame);
    frame = last = undefined;
    air.clearRect(0, 0, COLUMNS, ROWS);
  }

  function run(time, paint, done) {
    const effect = { time, paint, done, age: 0 };
    effects.add(effect);
    frame ??= requestAnimationFrame(draw);
    return effect;
  }

  function emit(bit) {
    if (bits.length < 150) bits.push({ vx: 0, vy: 0, age: 0, life: 1100, phase: Math.random(), color: '#fff3d6', ...bit });
    frame ??= requestAnimationFrame(draw);
  }

  function drawBits(passed) {
    for (const bit of [...bits]) {
      bit.age += passed;
      if (bit.age < 0) continue;
      if (bit.age > bit.life) {
        bits.splice(bits.indexOf(bit), 1);
        continue;
      }
      bit.vy += (bit.fall ?? 0) * passed;
      bit.x += bit.vx * passed;
      bit.y += bit.vy * passed;
      const t = bit.age / bit.life;
      const x = Math.round(bit.x + Math.sin((bit.age / 900 + bit.phase) * Math.PI * 2) * (bit.sway ?? 0));
      const y = Math.round(bit.y);
      // Se apagan a escalones, no con un fundido suave.
      air.globalAlpha = Math.ceil(clamp((1 - t) * 2.6) * 4) / 4;
      if (bit.kind === 'petal') {
        const [dark, main, light] = PETALS[bit.tone ?? 0];
        const turn = Math.floor(bit.age / 150 + bit.phase * 4) % 4;
        air.fillStyle = dark;
        air.fillRect(x - 2, y, turn % 2 ? 3 : 5, 2);
        air.fillStyle = main;
        air.fillRect(x - (turn === 1 ? 1 : 2), y - 1, turn % 2 ? 3 : 4, 2);
        air.fillStyle = light;
        air.fillRect(x - 1, y - (turn === 2 ? 1 : 2), 2, 1);
      } else if (bit.kind === 'puff') {
        const size = Math.round(2 + t * 5);
        air.globalAlpha *= .55;
        air.fillStyle = bit.color;
        air.fillRect(x - size + 1, y - size, size * 2 - 1, size * 2 + 1);
        air.fillRect(x - size, y - size + 1, size * 2 + 1, size * 2 - 1);
      } else if (bit.kind === 'spark') {
        air.fillStyle = bit.color;
        air.fillRect(x, y, 1, 1);
        if (Math.sin(bit.age / 60 + bit.phase * 6) > 0) cross(air, x, y, bit.size ?? 1, bit.color);
      } else {
        // Con contorno oscuro, como todo lo pintado en el cuarto.
        if (bit.inner) {
          air.fillStyle = '#4a1f36';
          air.fillRect(x, y, SHAPES[bit.kind][0].length, SHAPES[bit.kind].length);
        }
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) stamp(air, bit.kind, x + dx, y + dy, '#4a1f36', bit.inner && '#4a1f36');
        stamp(air, bit.kind, x, y, bit.color, bit.inner);
      }
    }
    air.globalAlpha = 1;
  }

  function burst(x, y, count, colors, { speed = .05, life = 900, reach = 0, size = 1 } = {}) {
    for (let k = 0; k < count; k++) {
      const angle = k / count * Math.PI * 2 + Math.random() * .3;
      emit({ kind: 'spark', x: x + Math.cos(angle) * reach, y: y + Math.sin(angle) * reach, vx: Math.cos(angle) * speed * pick(.6, 1.2), vy: Math.sin(angle) * speed * pick(.6, 1.2), life: life * pick(.7, 1.2), size, color: colors[k % colors.length] });
    }
  }

  function petals(count, x, y, wide, options) {
    for (let k = 0; k < count; k++) emit({ kind: 'petal', x: x + pick(-wide, wide), y: y + pick(-6, 6), age: -k * 38, life: pick(1500, 2300), sway: 3, fall: .000035, tone: Math.random() < .72 ? 0 : 2, ...options() });
  }

  function light(image, x, y, strength) {
    air.globalAlpha = clamp(strength);
    air.drawImage(image, Math.round(x - image.width / 2), Math.round(y - image.height / 2));
    air.globalAlpha = 1;
  }

  // La esquina de una pieza dentro del cuarto, en celdas.
  function cornerOf(object) {
    const frameBox = scene.getBoundingClientRect();
    const box = object.getBoundingClientRect();
    const scale = COLUMNS / frameBox.width;
    return [(box.left - frameBox.left) * scale, (box.top - frameBox.top) * scale, box.width * scale];
  }

  // Un lienzo ocupa el sitio del dibujo mientras dura su gesto.
  function puppet(object) {
    const holder = object.querySelector('.room-object-art');
    const image = holder.querySelector('img');
    const size = image.naturalWidth;
    const canvas = sheet(size + MARGIN * 2, size + MARGIN * 2);
    canvas.className = 'room-puppet';
    canvas.style.setProperty('inset', `${-MARGIN / size * 100}%`);
    canvas.style.setProperty('width', `${canvas.width / size * 100}%`);
    const pen = canvas.getContext('2d');
    pen.imageSmoothingEnabled = false;
    pen.setTransform(1, 0, 0, 1, MARGIN, MARGIN);
    const source = sheet(size, size);
    const copy = source.getContext('2d', { willReadFrequently: true });
    copy.drawImage(image, 0, 0);
    return {
      pen, image, size,
      pixels: copy.getImageData(0, 0, size, size),
      clear: () => pen.clearRect(-MARGIN, -MARGIN, canvas.width, canvas.height),
      show() { holder.append(canvas); object.classList.add('is-touched'); },
      hide() { canvas.remove(); object.classList.remove('is-touched'); },
    };
  }

  // Cada gesto recibe la pieza y su esquina en el cuarto; `open` es el momento en que se abre el secreto.
  const gestures = {
    // Las cuerdas vibran, la guitarra tiembla y salen notas de la boca.
    guitarra: { time: 1050, open: 880, start(piece, [left, top]) {
      for (let k = 0; k < 7; k++) emit({ kind: k % 3 === 1 ? 'pair' : 'note', x: left + 40, y: top + 44, age: -k * 105, vx: (k % 2 ? 1 : -1) * pick(.012, .04), vy: pick(-.06, -.036), sway: 3, life: 1600, color: NOTES[k % 4] });
      return (t, age) => {
        const { pen, image, size } = piece;
        const calmDown = (1 - t) ** 1.4;
        const lean = row => Math.round(Math.sin(age / 34) * calmDown * 2.2 * (1 - row / size));
        for (let row = 0; row < size; row++) pen.drawImage(image, 0, row, size, 1, lean(row), row, size, 1);
        for (let string = 0; string < 4; string++) {
          for (let row = 13; row <= 69; row++) {
            const along = (row - 13) / 56;
            const swing = Math.sin(along * Math.PI) * Math.sin(age / 17 + string * 1.7) * 3 * calmDown;
            pen.globalAlpha = .55 + calmDown * .4;
            pen.fillStyle = string % 2 ? '#ffe3b0' : '#fffaf0';
            pen.fillRect(Math.round(34 + string * 1.2 + along * (8.5 + string * .8) + swing) + lean(row), row, 1, 1);
          }
        }
        pen.globalAlpha = 1;
      };
    } },

    // Arranca: tiembla el motor, parpadean los faros y alumbran la alfombra.
    jeep: { time: 1300, open: 1000, start(piece, [left, top]) {
      for (let k = 0; k < 6; k++) emit({ kind: 'puff', x: left + 74, y: top + 50, age: -k * 120, vx: pick(.012, .03), vy: pick(-.03, -.016), life: 900, color: k % 2 ? '#f7dcc4' : '#e2b7a4' });
      return (t, age) => {
        const { pen, image, size } = piece;
        const shake = age < 1080 && Math.floor(age / 55) % 2;
        pen.drawImage(image, 0, 0);
        if (shake) pen.drawImage(image, 0, 0, size, 45, 0, -1, size, 45);
        const on = age < 90 ? 0 : age < 170 ? 1 : age < 250 ? .15 : clamp((1300 - age) / 260);
        if (!on) return;
        for (const x of [9, 32]) {
          pen.fillStyle = '#fffbe2';
          pen.fillRect(x - 1, 34 - shake, 3, 5);
        }
        air.globalAlpha = on * .62;
        for (const x of [9, 32]) air.drawImage(beam, Math.round(left + x - 127), Math.round(top + 16));
        for (const x of [9, 32]) {
          light(spot, left + x, top + 36, on);
          cross(air, Math.round(left + x), Math.round(top + 36), 5, '#fffbe2');
        }
      };
    } },

    // El disco sale de la funda, gira y vuelve a entrar.
    vinilo: { time: 1350, open: 1080, start(piece, [left, top]) {
      burst(left + 26, top + 38, 9, ['#fff6da', '#ffd98a'], { speed: .034, reach: 3 });
      return (t, age) => {
        const { pen, image, size } = piece;
        const out = smooth(age / 300) * (1 - smooth((age - 1080) / 260));
        const cx = 51 + out * 25;
        const cy = 37;
        const turn = age / 150;
        for (let y = -26; y <= 26; y++) {
          for (let x = -26; x <= 26; x++) {
            const far = Math.hypot(x, y);
            if (far > 26.2) continue;
            const angle = Math.atan2(y, x);
            let color;
            if (far > 25) color = '#1f0b18';
            else if (far < 1.3) color = '#2d1220';
            else if (far < 8.5) color = Math.cos(angle - turn) > .8 && far > 3 ? '#fff3d6' : far > 7.5 ? '#c4567e' : '#ff9cc0';
            else {
              // El brillo está quieto en la sala y los surcos lo hacen temblar al girar.
              const shine = Math.max(0, Math.cos((angle + .75) * 2 + Math.sin(turn * 2 + far) * .16)) ** 7;
              color = shine > .62 ? '#c98a9a' : shine > .2 ? '#7a4058' : Math.floor(far + Math.sin(angle * 2 - turn) * .5) % 3 ? '#34152a' : '#4d2440';
            }
            pen.fillStyle = color;
            pen.fillRect(Math.round(cx + x), cy + y, 1, 1);
          }
        }
        for (let row = 0; row < size; row++) {
          const edge = Math.round(62.5 + clamp((row - 5) / 64) * 2.6);
          pen.drawImage(image, 0, row, edge, 1, 0, row, edge, 1);
        }
        cross(air, Math.round(left + 26), Math.round(top + 38), 4 + Math.floor(age / 110) % 3, '#fffbe2');
      };
    } },

    // Flota, la purpurina titila y un destello recorre su anillo.
    saturno: { time: 1200, open: 960, start(piece, [left, top]) {
      burst(left + 45, top + 44, 14, ['#fff6da', '#ffd3e4', '#c9b0ff', '#ffd98a'], { speed: .045, reach: 32, size: 2 });
      const { data } = piece.pixels;
      const glitter = Array.from({ length: 260 }, () => [Math.floor(pick(17, 74)), Math.floor(pick(15, 73)), Math.random()])
        .filter(([x, y]) => { const at = (y * piece.size + x) * 4; return data[at + 3] > 200 && data[at + 2] > data[at] * .66 && data[at] > 120; });
      return (t, age) => {
        const { pen, image } = piece;
        const lift = -Math.round(Math.sin(t * Math.PI) * 4);
        pen.drawImage(image, 0, lift);
        for (const [x, y, phase] of glitter) {
          if (Math.sin(age / 75 + phase * 40) < .45) continue;
          pen.fillStyle = phase > .5 ? '#fffaf0' : '#ffc9ea';
          pen.fillRect(x, y + lift, 1, 1);
        }
        for (let k = 0; k < 12; k++) {
          // Solo se ve por delante: por detrás lo tapa el planeta.
          const angle = Math.PI * (1.12 - t * 1.5 + k * .035);
          if (angle < -.12 || angle > Math.PI * 1.06) continue;
          const x = Math.cos(angle) * 41;
          const y = Math.sin(angle) * 13;
          pen.globalAlpha = 1 - k / 13;
          pen.fillStyle = k < 3 ? '#fffdf2' : '#ffe9a8';
          pen.fillRect(Math.round(45 + x * .93 + y * .37) - 1, Math.round(47 - x * .37 + y * .93) - 1 + lift, 3, k < 5 ? 3 : 2);
        }
        pen.globalAlpha = 1;
      };
    } },

    // Da dos saltos y ruge.
    boluda: { time: 1050, open: 900, start(piece, [left, top]) {
      for (let k = 0; k < 4; k++) emit({ kind: 'heart', x: left + 54 + k * 6, y: top + 4, age: -180 - k * 130, vx: pick(-.014, .022), vy: pick(-.032, -.02), sway: 2, life: 950, color: k % 2 ? '#ffd3e4' : '#ff7fb2' });
      return (t, age) => {
        const { pen, image, size } = piece;
        const beat = (t * 2) % 1;
        const jump = Math.round(Math.sin(beat * Math.PI) * (t < .5 ? 9 : 6));
        const squash = beat < .1 || beat > .9 ? 5 : 0;
        pen.drawImage(image, 0, 0, size, size, -Math.floor(squash / 2), squash - jump, size + squash, size - squash);
        for (let ring = 0; ring < 3; ring++) {
          const reach = 6 + ((age / 26 + ring * 9) % 27);
          air.globalAlpha = Math.ceil(clamp(1.1 - reach / 32) * 3) / 3 * clamp((1 - t) * 4);
          air.fillStyle = '#ffe3ee';
          for (let step = -9; step <= 9; step++) {
            const angle = .42 + step / 9 * .5;
            air.fillRect(Math.round(left + 62 + Math.cos(angle) * reach), Math.round(top + 34 - jump + Math.sin(angle) * reach), 1, 1);
          }
        }
        air.globalAlpha = 1;
      };
    } },

    // La lámpara gira una vuelta entera y se enciende.
    planeta: { time: 1350, open: 1050, start(piece, [left, top]) {
      const { pen, size, pixels, image } = piece;
      const turned = pen.createImageData(size, size);
      const globe = sheet(size, size);
      const ink = globe.getContext('2d');
      const radius = 36;
      const middle = 37.5;
      burst(left + middle, top + middle, 10, ['#fff3c4', '#ffc98a'], { speed: .03, reach: 38 });
      return t => {
        const phase = smooth(t) * Math.PI * 2;
        turned.data.set(pixels.data);
        for (let y = 2; y < size - 2; y++) {
          const ny = (y - middle) / radius;
          const half = Math.sqrt(Math.max(0, 1 - ny * ny));
          for (let x = 2; x < size - 2; x++) {
            const nx = (x - middle) / radius / (half || 1);
            if (half < .12 || Math.abs(nx) > .95) continue;
            // La cara de atrás es la de delante en espejo: al completar la vuelta todo encaja.
            const angle = Math.asin(nx);
            let seen = (angle + phase + Math.PI / 2) % (Math.PI * 2);
            if (seen > Math.PI) seen = Math.PI * 2 - seen;
            // Se evita el borde pintado, que ya es sombra, y se entra y se sale de la vuelta sin saltos.
            seen = (seen / Math.PI - .5) * 1.9;
            const mix = angle + (seen - angle) * smooth(Math.min(t, 1 - t) * 6);
            const from = (y * size + Math.round(middle + Math.sin(mix) * radius * half)) * 4;
            const to = (y * size + x) * 4;
            const shade = (.6 + .4 * Math.cos(angle)) / (.6 + .4 * Math.cos(mix)) * (1 + Math.sin(t * Math.PI) * .16);
            for (let channel = 0; channel < 3; channel++) turned.data[to + channel] = pixels.data[from + channel] * shade;
          }
        }
        ink.putImageData(turned, 0, 0);
        pen.drawImage(t < 1 ? globe : image, 0, 0);
        light(lamp, left + middle, top + middle, Math.sin(t * Math.PI) * .62);
      };
    } },

    // Entra una racha: el sol crece y los pétalos cruzan el cuarto.
    ventana: { time: 1400, open: 1100, start(piece, [left, top]) {
      for (let k = 0; k < 26; k++) emit({ kind: 'petal', x: left + pick(10, 104), y: top + pick(8, 70), age: -k * 26, vx: pick(-.17, -.09), vy: pick(.012, .045), sway: 5, life: pick(1500, 2500), tone: k % 4 === 0 ? 1 : k % 5 === 0 ? 2 : 0 });
      return t => {
        const swell = Math.sin(t * Math.PI);
        light(sun, 413, 97, swell * .85);
        air.fillStyle = '#ffe0a0';
        [[376, 170, 26], [412, 224, 16], [438, 262, 32]].forEach(([from, to, thick]) => {
          for (let row = 44; row < 300; row++) {
            air.globalAlpha = swell * .26 * (Math.ceil((1 - (row - 44) / 256) * 9) / 9);
            const x = Math.round(from + (to - from) * (row - 44) / 256);
            air.fillRect(x, row, Math.round(thick * (1 + (row - 44) / 370)), 1);
          }
        });
        air.globalAlpha = 1;
      };
    } },
  };

  // Copito se sienta donde está, menea la cola y ronronea corazones.
  function pet(cat) {
    const [left, top, width] = cornerOf(cat);
    const pose = sheet(56, 42);
    pose.className = 'cat-pet';
    const pen = pose.getContext('2d');
    cat.append(pose);
    cat.classList.add('is-petted');
    for (let k = 0; k < 6; k++) emit({ kind: 'heart', x: left + width / 2 + pick(-9, 7), y: top - 5, age: -120 - k * 135, vx: pick(-.012, .012), vy: pick(-.03, -.02), sway: 2.5, life: 1300, color: ['#ff7fb2', '#ffd3e4', '#ff9cc0'][k % 3] });
    run(1300, (t, age) => {
      pen.clearRect(0, 0, 56, 42);
      const beat = [0, 1, 2, 3][Math.floor(age / 120) % 4];
      const squash = age < 110 ? 4 : 0;
      pen.drawImage(seated, beat * 56, 0, 56, 42, 0, squash, 56, 42 - squash);
    }, () => {
      pose.remove();
      cat.classList.remove('is-petted');
    });
    return 1000;
  }

  const active = new Map();

  function react(object) {
    const id = object.dataset.secret;
    if (active.has(object)) return active.get(object);
    let open;
    if (id === 'copito') {
      open = pet(object);
    } else {
      const gesture = gestures[id];
      const piece = puppet(object);
      const shown = id !== 'ventana';
      const paint = gesture.start(piece, cornerOf(object.querySelector('.room-object-art')));
      open = gesture.open;
      if (shown) piece.show();
      run(gesture.time, (t, age) => {
        piece.clear();
        paint(t, age);
      }, () => piece.hide());
    }
    const ready = new Promise(done => { setTimeout(done, open); });
    active.set(object, ready);
    ready.then(() => active.delete(object));
    return ready;
  }

  // Adornos con sorpresa: zona en celdas y lo que pasa al tocarlos.
  const extras = [
    // La cámara dispara y suelta una foto de Copito.
    { zone: [118, 60, 155, 90], time: 900, play() {
      emit({ kind: 'photo', x: 131, y: 88, vy: .006, fall: .00003, sway: 6, phase: 0, life: 2600, color: '#fff6e4', inner: '#e8879f' });
      run(520, (t, age) => {
        light(spot, 140, 80, 1 - t);
        cross(air, 140, 80, Math.round(22 * (1 - t)), '#fffdf2');
        air.globalAlpha = age < 90 ? .72 : Math.ceil((1 - t) * 4) / 4 * .42;
        air.fillStyle = '#fff8e8';
        air.fillRect(0, 0, COLUMNS, ROWS);
      });
    } },
    // La luz corre por la guirnalda desde la bombilla que se toca.
    { near: BULBS, reach: 13, time: 1100, play(x, y) {
      run(1300, (t, age) => {
        for (const [bx, by] of BULBS) {
          const since = age - Math.hypot(bx - x, by - y) * 4.2;
          if (since < 0) continue;
          const strength = 1 - since / 520;
          if (strength <= 0) continue;
          light(warm, bx, by, strength);
          cross(air, bx, by, Math.round(strength * 5), '#fffbe2');
        }
      });
    } },
    { zone: [14, 146, 64, 221], time: 900, play: () => petals(12, 38, 164, 18, () => ({ vx: pick(-.035, .035), vy: pick(-.045, -.012), fall: .00006 })) },
    { zone: [240, 0, 330, 92], time: 900, play: x => petals(18, x, 34, 34, () => ({ vx: pick(-.03, .004), vy: pick(.02, .05) })) },
    // El vapor de la taza dibuja un corazón.
    { zone: [364, 214, 387, 234], time: 1500, play() {
      run(1900, (t, age) => {
        const rise = Math.round(age * .017);
        air.fillStyle = '#fff6e6';
        for (let k = 0; k < 90; k++) {
          const along = k / 90 * Math.PI * 2;
          if (k / 90 > t * 2.6) break;
          const size = .75 + t * .3;
          const x = 16 * Math.sin(along) ** 3 * size;
          const y = -(13 * Math.cos(along) - 5 * Math.cos(2 * along) - 2 * Math.cos(3 * along) - Math.cos(4 * along)) * size;
          air.globalAlpha = Math.ceil(clamp((1 - t) * 2.2) * 5) / 5 * .85;
          air.fillRect(Math.round(377 + x + Math.sin(y / 5 + age / 210) * 1.2), Math.round(196 - rise + y), 2, 2);
        }
        air.globalAlpha = 1;
      });
    } },
    // La bobina rueda y proyecta un poco de luz.
    { zone: [444, 208, 485, 249], time: 1500, play() {
      const face = wall.getImageData(443, 208, 34, 42);
      const copy = wall.createImageData(34, 42);
      const reel = sheet(34, 42);
      const ink = reel.getContext('2d');
      const [rx, ry] = [14.6, 19.4];
      run(1600, t => {
        const angle = smooth(t) * Math.PI * 4;
        copy.data.fill(0);
        for (let y = 0; y < 42; y++) {
          for (let x = 0; x < 34; x++) {
            const nx = (x - 16.4) / rx;
            const ny = (y - 21) / ry;
            if (nx * nx + ny * ny > .9) continue;
            const sx = Math.round(16.4 + (nx * Math.cos(angle) + ny * Math.sin(angle)) * rx);
            const sy = Math.round(21 + (ny * Math.cos(angle) - nx * Math.sin(angle)) * ry);
            copy.data.set(face.data.subarray((sy * 34 + sx) * 4, (sy * 34 + sx) * 4 + 4), (y * 34 + x) * 4);
          }
        }
        ink.putImageData(copy, 0, 0);
        air.drawImage(reel, 443, 208);
        light(warm, 459, 229, Math.sin(t * Math.PI) * .3);
      });
      burst(459, 229, 8, ['#fff3c4', '#ffd98a'], { speed: .03, reach: 18 });
    } },
    // En el cuaderno hay canciones a medias.
    { zone: [341, 253, 367, 285], time: 900, play() {
      for (let k = 0; k < 4; k++) emit({ kind: k % 2 ? 'pair' : 'note', x: 350, y: 250, age: -k * 140, vx: pick(-.018, .018), vy: pick(-.04, -.026), sway: 3, life: 1300, color: NOTES[k] });
    } },
    // Hasta que no están los ocho secretos, el reloj solo suelta un poco de polvo.
    { zone: [173, 41, 218, 84], time: 900, play: () => burst(195, 62, 14, ['#fff3c4', '#ffd98a', '#ffc56e'], { speed: .028, reach: 21, size: 2 }) },
  ];

  function extraAt(event) {
    if (event.target.closest('button') || scene.classList.contains('is-finale')) return;
    const box = scene.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width * COLUMNS;
    const y = (event.clientY - box.top) / box.height * ROWS;
    const extra = extras.find(({ zone, near, reach }) => zone
      ? x >= zone[0] && x <= zone[2] && y >= zone[1] && y <= zone[3]
      : near.some(([bx, by]) => Math.hypot(bx - x, by - y) < reach));
    return extra && { extra, x, y };
  }

  scene.addEventListener('click', event => {
    const hit = extraAt(event);
    if (!hit || hit.extra.busy > performance.now()) return;
    hit.extra.busy = performance.now() + hit.extra.time;
    hit.extra.play(hit.x, hit.y);
  });
  scene.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') scene.classList.toggle('is-curious', !!extraAt(event));
  }, { passive: true });

  return { react };
}
