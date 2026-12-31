// La entrada del cuarto. Cada cinta recuperada vuela a su piedra del arco; con las once, la puerta se abre,
// Copito pasa primero y la luz llena la pantalla. El dibujo sale de scripts/puerta_cuarto.py, a tamaño de celda.
const WIDTH = 368;
const HEIGHT = 270;
const DOOR = { x: 140, y: 68, width: 88, height: 162 };
const SLOTS = [[126, 117], [127.8, 97.8], [135.4, 80.3], [148.3, 66.3], [165.1, 57.1], [184, 54], [202.9, 57.1], [219.7, 66.3], [232.6, 80.3], [240.2, 97.8], [242, 117]];
const TAPE = 26;
const COLORS = ['#ff8fbf', '#ffb27a', '#ffd76a', '#9fe0b4', '#8fd6ee', '#b9a2ff', '#ff9ea1', '#ffc48a', '#a8e6d0', '#a9b8ff', '#fff0b8'];
const BULBS = [[14, 31], [46, 39], [80, 42], [114, 38], [147, 27], [221, 27], [254, 38], [288, 42], [322, 39], [354, 31]];
const SEAT = { x: 84, ground: 244 };

const clamp = value => Math.min(1, Math.max(0, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
const wave = (time, period, phase = 0) => Math.sin((time / period + phase) * Math.PI * 2);

async function picture(source) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}

// Halo por anillos con trama, como las luces del cuarto.
function halo(radius, color) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = radius * 2 + 1;
  const pen = canvas.getContext('2d');
  pen.fillStyle = color;
  for (let y = 0; y <= radius * 2; y++) {
    for (let x = 0; x <= radius * 2; x++) {
      const near = 1 - Math.hypot(x - radius, y - radius) / (radius + .5);
      if (near <= 0) continue;
      pen.globalAlpha = clamp(Math.round((near + ((x + y) % 2 ? .06 : -.06)) * 6) / 6) ** 1.6;
      pen.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

export async function initRoomDoor({ canvas, recovered, opening = false, onTape = () => {} }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [wall, leaf, tapes, seated, walking, room] = await Promise.all([
    'media/puerta.webp', 'media/puerta-hoja.webp', 'media/cintas.webp', 'media/copito-sentado.webp', 'media/copito-pixel.webp',
    ...(opening ? ['../assets/cuarto-pixel.webp'] : []),
  ].map(picture));
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const pen = canvas.getContext('2d');
  pen.imageSmoothingEnabled = false;
  // El cuarto visto desde el rellano: la ventana, la mesa del espejo y el suelo.
  const inside = room && document.createElement('canvas');
  if (inside) {
    inside.width = DOOR.width;
    inside.height = DOOR.height;
    const view = inside.getContext('2d');
    view.imageSmoothingQuality = 'high';
    view.drawImage(room, 915, 1024 - DOOR.height * 6, DOOR.width * 6, DOOR.height * 6, 0, 0, DOOR.width, DOOR.height);
  }
  const lamp = halo(15, '#ffb95e');
  const glows = COLORS.map(color => halo(13, color));

  const flying = [];
  const placed = new Array(SLOTS.length).fill(-1);
  const sparks = [];
  let clock = 0;
  let open = 0;
  let pulse = 0;
  let cheer = -1;
  let shake = 0;
  let cat = { mode: 'sit', x: SEAT.x, fade: 1 };
  let frame;
  let last;
  let visible = true;

  function burst(x, y, amount, color, speed = .03) {
    for (let k = 0; k < amount; k++) {
      const angle = (k + Math.random() * .6) / amount * Math.PI * 2;
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: 520 + Math.random() * 380, color });
    }
  }

  function throwTape(index) {
    const [x, y] = SLOTS[index];
    const side = x < WIDTH / 2 ? -1 : 1;
    flying.push({ index, age: 0, time: 620, from: [WIDTH / 2 + side * (18 + Math.random() * 30), HEIGHT + 16], over: [x + side * 58, y + 34], to: [x, y] });
  }

  function glow(image, x, y, strength) {
    pen.globalAlpha = clamp(strength);
    pen.drawImage(image, Math.round(x - image.width / 2), Math.round(y - image.height / 2));
    pen.globalAlpha = 1;
  }

  function drawBulbs() {
    pen.fillStyle = '#3a1a2e';
    // El cable cuelga de bombilla en bombilla y pasa por detrás del arco.
    for (let x = 0; x < WIDTH; x++) {
      const next = Math.max(1, BULBS.findIndex(bulb => bulb[0] > x));
      const [x0, y0] = x > BULBS.at(-1)[0] ? BULBS.at(-1) : x < BULBS[0][0] ? [-18, 24] : BULBS[next - 1];
      const [x1, y1] = x > BULBS.at(-1)[0] ? [386, 24] : x < BULBS[0][0] ? BULBS[0] : BULBS[next];
      const t = (x - x0) / (x1 - x0);
      const y = y0 + (y1 - y0) * t - 6 + Math.sin(t * Math.PI) * 5;
      pen.fillRect(x, Math.round(y), 1, 1);
    }
    BULBS.forEach(([x, y], index) => {
      const chase = cheer < 0 ? 0 : clamp(Math.sin((clock - cheer) / 90 - index * .9));
      const light = .5 + .16 * wave(clock, 3400 + index * 270, index * .37) + chase * .5;
      pen.globalCompositeOperation = 'lighter';
      glow(lamp, x, y, light);
      pen.globalCompositeOperation = 'source-over';
      pen.fillStyle = '#4a2030';
      pen.fillRect(x - 1, y - 6, 3, 2);
      pen.fillStyle = '#e98a3c';
      pen.fillRect(x - 3, y - 4, 7, 7);
      pen.fillStyle = '#ffd98a';
      pen.fillRect(x - 2, y - 3, 5, 5);
      pen.fillStyle = '#fff6d6';
      pen.fillRect(x - 1, y - 2, 3, 3);
    });
  }

  function archPath() {
    pen.beginPath();
    pen.moveTo(DOOR.x, DOOR.y + DOOR.height);
    pen.lineTo(DOOR.x, DOOR.y + 44);
    pen.arc(DOOR.x + 44, DOOR.y + 44, 44, Math.PI, 0);
    pen.lineTo(DOOR.x + DOOR.width, DOOR.y + DOOR.height);
    pen.closePath();
  }

  function drawDoor() {
    const { x, y, width, height } = DOOR;
    if (open > 0 && room) {
      pen.save();
      archPath();
      pen.clip();
      pen.drawImage(inside, x, y);
      const light = pen.createLinearGradient(0, y, 0, y + height);
      light.addColorStop(0, `rgba(255, 238, 190, ${.55 - open * .3})`);
      light.addColorStop(1, `rgba(255, 190, 110, ${.5 - open * .22})`);
      pen.fillStyle = light;
      pen.fillRect(x, y, width, height);
      pen.restore();
      // La luz sale por el umbral y se abre sobre el felpudo.
      pen.globalCompositeOperation = 'lighter';
      [[.2, 0], [.13, 16], [.08, 34]].forEach(([alpha, grow]) => {
        pen.globalAlpha = alpha * smooth(open * 1.3);
        pen.fillStyle = '#ffc56e';
        pen.beginPath();
        pen.moveTo(x + width * (1 - open) * .9, y + height + 3);
        pen.lineTo(x + width, y + height + 3);
        pen.lineTo(x + width + 24 + grow, HEIGHT);
        pen.lineTo(x - 22 - grow + width * (1 - open) * .8, HEIGHT);
        pen.fill();
      });
      pen.globalAlpha = 1;
      pen.globalCompositeOperation = 'source-over';
    }
    // La hoja gira sobre sus bisagras, columna a columna.
    const turn = open * 1.36;
    const wide = Math.max(3, Math.round(width * Math.cos(turn)));
    const deep = Math.sin(turn);
    const jolt = shake > 0 ? Math.round(Math.sin(clock / 22) * 1.4) : 0;
    for (let column = 0; column < wide; column++) {
      const t = (column + .5) / wide;
      const near = t / (1 + deep * .3 * (1 - t));
      const grow = 1 + near * deep * .13;
      pen.drawImage(leaf, Math.floor(near * width), 0, 1, height, x + column + jolt, Math.round(y + height * .62 * (1 - grow)), 1, Math.round(height * grow));
    }
    if (open > 0) {
      pen.globalAlpha = deep * .36;
      pen.fillStyle = '#2a1030';
      pen.fillRect(x, y + 6, wide, height - 4);
      pen.globalAlpha = 1;
      return;
    }
    // Cerrada, la luz del cuarto se cuela por debajo, por la cerradura y por los cristales.
    const calling = .5 + .5 * wave(clock, 3600);
    const power = .34 + calling * .22 + pulse * .6;
    pen.globalCompositeOperation = 'lighter';
    pen.fillStyle = '#ffc36a';
    [[2, .9], [4, .42], [8, .2], [13, .1]].forEach(([tall, alpha]) => {
      pen.globalAlpha = clamp(power * alpha);
      pen.fillRect(x + 2 - tall, y + height - 1, width - 4 + tall * 2, tall);
    });
    pen.globalAlpha = clamp((power - .25) * .5);
    pen.fillStyle = '#ffb45c';
    for (const side of [16, 49]) pen.fillRect(x + side, y + 26, 23, 60);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = 'source-over';
    if (pulse > 0) {
      const beat = pulse * (.6 + .4 * Math.sin(clock / 85));
      pen.globalCompositeOperation = 'lighter';
      glow(glows[0], x + 43, y + 93, beat);
      pen.globalCompositeOperation = 'source-over';
    }
  }

  function drawTapes(passed) {
    SLOTS.forEach(([x, y], index) => {
      const at = placed[index];
      if (at < 0) {
        // Los huecos vacíos se encienden por turnos, como si esperaran.
        const wait = clamp(wave(clock, 5200, -index / SLOTS.length) * 3 - 2);
        if (wait > 0) {
          pen.globalCompositeOperation = 'lighter';
          glow(glows[index], x, y, wait * .3);
          pen.globalCompositeOperation = 'source-over';
        }
        return;
      }
      const age = clock - at;
      const chase = cheer < 0 ? 0 : clamp(Math.sin((clock - cheer) / 95 - index * .75));
      pen.globalCompositeOperation = 'lighter';
      glow(glows[index], x, y, .22 + .1 * wave(clock, 3100, index * .23) + clamp(1 - age / 520) * .8 + chase * .6);
      pen.globalCompositeOperation = 'source-over';
      const drop = age < 90 ? 1 : 0;
      drawTape(index, x, y + drop);
      if (age < 150 || chase > .75) {
        pen.globalCompositeOperation = 'lighter';
        pen.globalAlpha = age < 150 ? .75 : .28;
        drawTape(index, x, y + drop);
        pen.globalAlpha = 1;
        pen.globalCompositeOperation = 'source-over';
      }
    });
    for (const tape of [...flying]) {
      tape.age += passed;
      const t = clamp(tape.age / tape.time);
      const ease = 1 - (1 - t) ** 2.2;
      const mix = axis => (1 - ease) ** 2 * tape.from[axis] + 2 * (1 - ease) * ease * tape.over[axis] + ease ** 2 * tape.to[axis];
      const x = mix(0);
      const y = mix(1);
      sparks.push({ x, y, vx: (Math.random() - .5) * .012, vy: .012, age: 0, life: 360, color: COLORS[tape.index] });
      drawTape(tape.index, x, y);
      if (t < 1) continue;
      flying.splice(flying.indexOf(tape), 1);
      placed[tape.index] = clock;
      burst(tape.to[0], tape.to[1], 9, COLORS[tape.index]);
      onTape(placed.filter(time => time >= 0).length);
    }
  }

  function drawTape(index, x, y) {
    pen.drawImage(tapes, index * TAPE, 0, TAPE, TAPE, Math.round(x - TAPE / 2), Math.round(y - TAPE / 2), TAPE, TAPE);
  }

  function drawCat() {
    if (cat.fade <= 0) return;
    if (cat.mode === 'sit') {
      const beat = calm ? 0 : [0, 0, 0, 1, 2, 2, 3, 0, 0, 0, 0, 0][Math.floor(clock / 260) % 12];
      pen.drawImage(seated, beat * 56, 0, 56, 42, Math.round(cat.x - 32), SEAT.ground - 39, 56, 42);
      return;
    }
    const step = [[56, 0], [112, 0], [168, 0], [56, 38]][Math.floor(clock / 130) % 4];
    const [sx, sy] = cat.mode === 'walk' ? step : [0, 0];
    const size = 1 - (cat.depth ?? 0) * .2;
    const width = Math.round(56 * size);
    const tall = Math.round(38 * size);
    pen.save();
    if (cat.depth > .05) {
      // Al cruzar el umbral lo recorta el propio marco.
      pen.beginPath();
      pen.rect(0, 0, DOOR.x + DOOR.width, HEIGHT);
      pen.clip();
    }
    pen.globalAlpha = cat.fade;
    pen.drawImage(walking, sx, sy, 56, 38, Math.round(cat.x - width / 2), Math.round(SEAT.ground - (cat.depth ?? 0) * 13 - tall + 2), width, tall);
    pen.restore();
  }

  function drawSparks(passed) {
    for (const spark of [...sparks]) {
      spark.age += passed;
      if (spark.age > spark.life) {
        sparks.splice(sparks.indexOf(spark), 1);
        continue;
      }
      spark.x += spark.vx * passed;
      spark.y += spark.vy * passed;
      const t = spark.age / spark.life;
      pen.globalAlpha = 1 - t;
      pen.fillStyle = t < .35 ? '#fffdf0' : spark.color;
      const x = Math.round(spark.x);
      const y = Math.round(spark.y);
      pen.fillRect(x, y, 1, 1);
      if (t < .45) {
        pen.fillRect(x - 1, y, 3, 1);
        pen.fillRect(x, y - 1, 1, 3);
      }
    }
    pen.globalAlpha = 1;
  }

  function draw(passed) {
    clock += passed;
    shake = Math.max(0, shake - passed);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = 'source-over';
    pen.drawImage(wall, 0, 0);
    drawBulbs();
    drawDoor();
    drawTapes(passed);
    drawCat();
    drawSparks(passed);
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    last ??= now;
    const passed = now - last;
    // La espera va a pocos fotogramas; el movimiento, a treinta.
    if (passed < (opening || flying.length || sparks.length ? 30 : 68)) return;
    last = now;
    draw(Math.min(passed, 120));
  }

  function sync() {
    const run = !calm && visible && !document.hidden && canvas.isConnected;
    if (run) frame ??= requestAnimationFrame(tick);
    else {
      cancelAnimationFrame(frame);
      frame = last = undefined;
    }
  }

  document.addEventListener('visibilitychange', sync);
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  watcher.observe(canvas);

  if (calm) {
    for (let index = 0; index < recovered; index++) placed[index] = -1000;
    clock = 1200;
    draw(0);
    for (let index = 0; index < recovered; index++) placed[index] = 0;
    draw(0);
    onTape(recovered);
  } else {
    draw(0);
    sync();
  }

  function finish() {
    cancelAnimationFrame(frame);
    frame = undefined;
    document.removeEventListener('visibilitychange', sync);
    watcher.disconnect();
  }

  // Coloca las cintas; con `signal` se puede saltar.
  async function fill(signal) {
    const wait = time => pause(time, signal);
    await wait(opening ? 750 : 500);
    for (let index = 0; index < recovered; index++) {
      throwTape(index);
      await wait(opening ? 330 - index * 15 : 190);
    }
    await wait(720);
  }

  async function unlock(signal) {
    const wait = time => pause(time, signal);
    const run = (time, paint) => new Promise((done, stop) => {
      if (signal.aborted) return stop(signal.reason);
      const from = clock;
      const step = () => {
        if (signal.aborted) return stop(signal.reason);
        const t = clamp((clock - from) / time);
        paint(t);
        if (t < 1) requestAnimationFrame(step);
        else done();
      };
      step();
    });
    // Las once se encienden en ola y el corazón empieza a latir.
    cheer = clock;
    await run(1300, t => { pulse = smooth(t); });
    shake = 260;
    burst(DOOR.x + 78, DOOR.y + 96, 10, '#ffd27a', .024);
    await wait(420);
    cheer = -1;
    cat = { mode: 'stand', x: SEAT.x, fade: 1 };
    await Promise.all([
      run(1500, t => { open = 1 - (1 - smooth(t)) ** 1.25; }),
      wait(620).then(() => run(1350, t => {
        const inside = smooth((t - .62) / .38);
        cat = { mode: 'walk', x: SEAT.x + 112 * t, depth: inside, fade: 1 - clamp((t - .86) / .14) };
      })),
    ]);
    await wait(120);
  }

  return { fill, unlock, finish };
}

function pause(time, signal) {
  return new Promise((done, stop) => {
    if (signal?.aborted) return stop(signal.reason);
    const timer = setTimeout(done, time);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      stop(signal.reason);
    }, { once: true });
  });
}
