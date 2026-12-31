// La vida del cuarto: bombillas, sol, mar, pájaros, vapor, hojas, polvo dorado y algún pétalo.
// Todo se dibuja en la rejilla de 3 px del dibujo y a pocos fotogramas, como una animación de pixel art.
const WIDTH = 1536;
const HEIGHT = 1024;
const CELL = 3;
const COLUMNS = WIDTH / CELL;
const ROWS = Math.ceil(HEIGHT / CELL);
const STEP = 1000 / 14;

const BULBS = [[108, 152], [174, 135], [238, 116], [290, 85], [328, 41], [428, 85], [495, 111], [574, 103], [632, 84], [692, 44]];
const SUN = [1239, 290];
const MUG = [1131, 654];
// x, y, ancho, alto. Las dos primeras tienen la pared pintada detrás en media/plantas.webp.
const VINES = [[924, 588, 105, 192], [72, 306, 141, 156], [936, 300, 51, 93], [717, 114, 60, 81]];
const VINE_ROW = 192;
const MARGIN = 12;

// Haces de luz en celdas: arranque, llegada y grosor.
const RAYS = [[374, 160, 24], [410, 214, 14], [436, 252, 30]];

// El final del cuarto (final.js) sube esta noche de 0 a 1.
export const ambient = { night: 0 };

const wave = (time, period, phase = 0) => Math.sin((time / period + phase) * Math.PI * 2);
const pick = (low, high) => low + Math.random() * (high - low);

function layer(className, width, height) {
  const canvas = document.createElement('canvas');
  canvas.className = `room-life ${className}`;
  canvas.width = width;
  canvas.height = height;
  canvas.setAttribute('aria-hidden', 'true');
  return canvas;
}

// Un halo por anillos, sin degradados suaves que rompan el estilo.
function halo(rings, color) {
  const canvas = document.createElement('canvas');
  const size = canvas.width = canvas.height = rings * 2 + 1;
  const pen = canvas.getContext('2d');
  pen.fillStyle = color;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const near = 1 - Math.hypot(x - rings, y - rings) / (rings + .5);
      if (near <= 0) continue;
      const dither = ((x & 1) * 2 + (y & 1) * (3 - (x & 1) * 2)) / 4 - .375;
      pen.globalAlpha = Math.max(0, Math.min(1, Math.round((near + dither * .16) * 6) / 6)) ** 1.6;
      pen.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

export async function initRoomLife() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const scene = document.querySelector('.room-scene');
  const art = scene.querySelector('.room-art');
  const plants = new Image();
  plants.src = 'media/plantas.webp';
  await Promise.all([art.decode(), plants.decode()]);
  const wall = await createImageBitmap(art);
  const back = layer('room-life--back', COLUMNS, ROWS);
  const front = layer('room-life--front', COLUMNS, ROWS);
  const far = back.getContext('2d');
  const near = front.getContext('2d');
  far.imageSmoothingEnabled = false;
  // Se dibuja con las medidas del cuarto y cada celda ocupa un píxel del lienzo.
  far.setTransform(1 / CELL, 0, 0, 1 / CELL, 0, 0);
  const vines = VINES.map(([x, y, width, height], index) => {
    const canvas = layer('room-life--vine', width + MARGIN * 2, height);
    const box = { left: (x - MARGIN) / WIDTH, top: y / HEIGHT, width: canvas.width / WIDTH, height: height / HEIGHT };
    for (const [name, value] of Object.entries(box)) canvas.style.setProperty(name, `${value * 100}%`);
    return { canvas, pen: canvas.getContext('2d'), index, x, y, width, height, pose: '' };
  });
  art.after(...vines.map(vine => vine.canvas), back);
  scene.append(front);

  const warm = halo(19, '#ffb95e');
  const sunny = halo(38, '#fff0bd');
  const bulbs = BULBS.map(([x, y]) => ({ x, y, period: pick(3200, 6400), phase: Math.random(), blink: pick(4000, 26000) }));
  const dust = Array.from({ length: 64 }, () => mote(true));
  const birds = { from: 2600, list: [] };
  const petal = { from: 5200 };

  // El polvo solo se ve dentro de los haces que entran por la ventana y bajan hacia la izquierda.
  function mote(anywhere) {
    const lane = pick(-70, 78);
    const along = anywhere ? Math.random() : 0;
    return { lane, along, speed: pick(.000018, .00005), drift: pick(2, 7), phase: Math.random(), period: pick(1700, 4200), big: Math.random() < .4 };
  }

  function light(image, x, y, strength) {
    const width = image.width * CELL;
    far.globalAlpha = strength;
    far.drawImage(image, Math.round((x - width / 2) / CELL) * CELL, Math.round((y - width / 2) / CELL) * CELL, width, width);
  }

  function dot(pen, x, y, size = CELL) {
    pen.fillRect(Math.round(x / CELL) * CELL, Math.round(y / CELL) * CELL, size, size);
  }

  function drawVines(time) {
    const gust = .62 + .38 * wave(time, 11800);
    const scale = wall.width / WIDTH;
    let left = 0;
    for (const vine of vines) {
      const { pen, index, x, y, width, height } = vine;
      const cut = index < 2;
      const from = left;
      if (cut) left += width;
      const shifts = [];
      for (let row = 0; row < height; row += CELL) {
        const hang = (row / height) ** 1.35;
        shifts.push(Math.round(wave(time, 4300 + index * 530, index * .27 - row / 520) * hang * (cut ? 3.1 : 1.6) * gust));
      }
      // Entre un paso y otro la hoja no se mueve: no hay nada que repintar.
      const pose = shifts.join();
      if (pose === vine.pose) continue;
      vine.pose = pose;
      pen.clearRect(0, 0, width + MARGIN * 2, height);
      if (cut) pen.drawImage(plants, from, 0, width, height, MARGIN, 0, width, height);
      shifts.forEach((shift, step) => {
        const row = step * CELL;
        if (cut) pen.drawImage(plants, from, VINE_ROW + row, width, CELL, MARGIN + shift * CELL, row, width, CELL);
        else if (shift) pen.drawImage(wall, x * scale, (y + row) * scale, width * scale, CELL * scale, MARGIN + shift * CELL, row, width, CELL);
      });
    }
  }

  function drawLights(time) {
    far.globalCompositeOperation = 'lighter';
    for (const bulb of bulbs) {
      let glow = .56 + .2 * wave(time, bulb.period, bulb.phase);
      // De vez en cuando una bombilla titubea.
      const since = time - bulb.blink;
      if (since > 0) {
        if (since < 620) glow *= [.15, 1.15, .35, 1.25][Math.floor(since / 155)];
        else bulb.blink = time + pick(9000, 30000);
      }
      light(warm, bulb.x, bulb.y, Math.min(1, glow * (1 + ambient.night * .9)));
    }
    light(sunny, SUN[0], SUN[1], (.34 + .16 * wave(time, 5200)) * (1 - ambient.night));
    far.fillStyle = '#fff6cf';
    for (let index = 0; index < 15; index++) {
      const spark = wave(time, 1500 + index * 170, index * .37);
      if (spark < .35) continue;
      far.globalAlpha = (spark - .35) * 1.1;
      const spread = 8 + index * 3.1;
      far.fillRect(Math.round((SUN[0] + Math.sin(index * 2.4) * spread) / CELL) * CELL, 320 + Math.floor(index / 4) * 6, CELL * (index % 3 + 1), CELL);
    }
    far.globalCompositeOperation = 'source-over';
  }

  function drawBirds(time) {
    if (ambient.night > .2) {
      birds.list = [];
      birds.from = time + 5000;
      return;
    }
    if (time > birds.from) {
      const row = pick(126, 188);
      const count = Math.floor(pick(3, 6));
      birds.list = Array.from({ length: count }, (_, index) => ({ born: time + index * 620, y: row + (index % 2 ? 1 : -1) * index * 9, phase: Math.random() }));
      birds.from = time + pick(15000, 27000);
    }
    far.save();
    far.beginPath();
    far.moveTo(1109, 262);
    far.lineTo(1109, 156);
    far.quadraticCurveTo(1140, 74, 1270, 66);
    far.quadraticCurveTo(1392, 74, 1428, 130);
    far.lineTo(1428, 196);
    far.lineTo(1340, 262);
    far.clip();
    far.fillStyle = '#5a2f2b';
    for (const bird of birds.list) {
      const age = time - bird.born;
      if (age < 0) continue;
      const x = 1440 - age * .036;
      const y = bird.y - age * .0045 + wave(time, 2600, bird.phase) * 5;
      const lift = [-2, -1, 1, 2, 1, -1][Math.floor(time / 130 + bird.phase * 6) % 6] * CELL;
      far.globalAlpha = .9;
      dot(far, x - CELL, y, CELL * 2);
      for (const side of [-1, 1]) {
        dot(far, x + side * CELL * 2, y + lift * .4);
        dot(far, x + side * CELL * 3, y + lift * .8);
        dot(far, x + side * CELL * 4, y + lift);
      }
    }
    far.restore();
  }

  // Dos hilos de vapor que se retuercen, se van hacia la ventana abierta y se deshacen al subir.
  function drawSteam(time) {
    near.fillStyle = '#fff6e6';
    for (const side of [-1, 1]) {
      const reach = 34 + 4 * wave(time, 5100, side * .2);
      for (let step = 0; step < reach; step++) {
        const rise = step / reach;
        const bend = wave(time, 3400, side * .21 - step / 23) * (.8 + rise * 4) - rise * rise * 15;
        // Los huecos suben con el humo para que no parezca una cuerda.
        const body = .5 + .5 * wave(time, 2300, side * .33 - step / 13);
        near.globalAlpha = Math.max(0, Math.sin(Math.min(1, rise * 1.1 + .08) * Math.PI)) * (.26 + body * .56);
        near.fillRect(Math.round(MUG[0] / CELL + side * 2.4 + bend), Math.round(MUG[1] / CELL) - step, body > .4 && rise > .1 && rise < .75 ? 2 : 1, 1);
      }
    }
  }

  // Los haces de la ventana respiran, como cuando pasa una nube.
  function drawRays(time) {
    near.globalCompositeOperation = 'lighter';
    near.fillStyle = '#ffb765';
    RAYS.forEach(([top, bottom, thick], index) => {
      near.globalAlpha = Math.max(0, .075 + .05 * wave(time, 7600 + index * 1300, index * .31)) * (1 - ambient.night);
      near.beginPath();
      near.moveTo(top, 44);
      near.lineTo(top + thick, 44);
      near.lineTo(bottom + thick * 1.7, 300);
      near.lineTo(bottom, 300);
      near.fill();
    });
    near.globalCompositeOperation = 'source-over';
  }

  function drawDust(time, passed) {
    near.globalCompositeOperation = 'lighter';
    for (let index = 0; index < dust.length; index++) {
      const grain = dust[index];
      grain.along += grain.speed * passed;
      if (grain.along > 1) {
        dust[index] = mote(false);
        continue;
      }
      const x = 372 - grain.along * 236 + grain.lane + wave(time, 7400, grain.phase) * grain.drift;
      const y = 92 + grain.along * 196 + grain.lane * .42 + wave(time, 5200, grain.phase + .3) * grain.drift;
      const shine = .5 + .5 * wave(time, grain.period, grain.phase);
      near.globalAlpha = Math.sin(grain.along * Math.PI) * (.3 + shine * .7) * (1 - ambient.night * .75);
      near.fillStyle = shine > .8 ? '#fff4cf' : '#ffc97a';
      near.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (grain.big && shine > .72) {
        near.globalAlpha *= .6;
        near.fillRect(Math.round(x) - 1, Math.round(y), 3, 1);
        near.fillRect(Math.round(x), Math.round(y) - 1, 1, 3);
      }
    }
    near.globalCompositeOperation = 'source-over';
  }

  // Cada tanto, la buganvilla suelta un pétalo que cae hasta la alfombra.
  function drawPetal(time) {
    if (time < petal.from) return;
    petal.x ??= pick(262, 318);
    petal.tilt ??= Math.random();
    const age = time - petal.from;
    const y = Math.min(302, 62 + age * .031);
    const resting = y >= 302;
    if (resting) petal.landed ??= age;
    const x = petal.x - y * .16 + wave(Math.min(age, petal.landed ?? age), 2700, petal.tilt) * 9;
    const gone = resting ? (age - petal.landed) / 3600 : 0;
    if (gone >= 1) {
      Object.assign(petal, { from: time + pick(6000, 13000), x: undefined, tilt: undefined, landed: undefined });
      return;
    }
    const turn = resting ? 0 : Math.floor(age / 260) % 4;
    near.globalAlpha = 1 - gone;
    near.fillStyle = '#8f2456';
    near.fillRect(Math.round(x) - 2, Math.round(y), turn % 2 ? 3 : 5, 2);
    near.fillStyle = '#f56aa5';
    near.fillRect(Math.round(x) - (turn === 1 ? 1 : 2), Math.round(y) - 1, turn % 2 ? 3 : 4, 2);
    near.fillStyle = '#ffb3d0';
    near.fillRect(Math.round(x) - 1, Math.round(y) - (turn === 2 ? 1 : 2), 2, 1);
  }

  let clock = 0;
  let last;
  let frame;
  let visible = true;

  function draw(passed) {
    clock += passed;
    far.globalAlpha = 1;
    far.clearRect(0, 0, WIDTH, HEIGHT);
    near.clearRect(0, 0, COLUMNS, ROWS);
    drawVines(clock);
    drawLights(clock);
    drawBirds(clock);
    drawRays(clock);
    drawSteam(clock);
    drawDust(clock, passed);
    drawPetal(clock);
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    last ??= now;
    const passed = now - last;
    if (passed < STEP) return;
    last = now;
    draw(Math.min(passed, STEP * 3));
  }

  // Descansa si la pestaña está oculta, si el cuarto no se ve o si hay una ventana encima, también la de
  // las 11:11. La clase detiene a la vez los brillos y el paseo de Copito (cuarto.css).
  function sync() {
    const rest = document.hidden || !visible || !!document.querySelector('dialog[open]');
    document.body.classList.toggle('is-room-resting', rest);
    if (rest) {
      cancelAnimationFrame(frame);
      frame = last = undefined;
    } else {
      frame ??= requestAnimationFrame(tick);
    }
  }

  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(scene);
  new MutationObserver(sync).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  draw(0);
  sync();
}
