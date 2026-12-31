// El final del cuarto: con los ocho secretos en el álbum, el reloj da las 11:11, cae la noche y Copito
// se sienta a mirar la estrella fugaz, como en la portada. Quien quiera, pide su deseo.
const WIDTH = 1536;
const HEIGHT = 1024;
const CELL = 3;
const COLUMNS = WIDTH / CELL;
const ROWS = Math.ceil(HEIGHT / CELL);
const HOURS = 335.5;
const MINUTES = 66;
const BULBS = [[108, 152], [174, 135], [238, 116], [290, 85], [328, 41], [428, 85], [495, 111], [574, 103], [632, 84], [692, 44]];
// Se sienta donde su paseo hace la parada de la derecha, y desde ahí lo retoma. Su caja mide lo mismo
// de ancho que la del gato que camina (56 celdas), así que conserva el tamaño.
const CAT = { left: 62, width: 12, cells: [56, 42] };
const CAT_WIDTH = WIDTH * CAT.width / 100;
const CAT_LEFT = WIDTH * CAT.left / 100;
const CAT_GROUND = HEIGHT * .815 + CAT_WIDTH * 38 / 56;
const SEAT = [CAT_LEFT + CAT_WIDTH * .57, CAT_GROUND];
// Su paseo (cat-stroll en cuarto.css): dura 18 s, va del 31 % al 62 % entre el 12 % y el 40 % del tiempo
// y descansa a la derecha hasta el 62 %. Con esto se retoma justo donde se quedó.
const STROLL = { time: 18, from: 31, leaves: .12, arrives: .4, seated: .45 };

// La estrella de la portada en el vinilo: brilla con la del cielo.
const COVER = [818, 752];

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.min(1, Math.max(0, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };

function canvasIn(parent, className, width, height) {
  const canvas = document.createElement('canvas');
  canvas.className = className;
  canvas.width = width;
  canvas.height = height;
  canvas.setAttribute('aria-hidden', 'true');
  parent.append(canvas);
  return canvas;
}

function place(element, x, y, width, height) {
  const box = { left: x / WIDTH, top: y / HEIGHT, width: width / WIDTH, height: height / HEIGHT };
  for (const [name, value] of Object.entries(box)) element.style.setProperty(name, `${value * 100}%`);
}

async function picture(name) {
  const image = new Image();
  image.src = `media/${name}.webp`;
  await image.decode();
  image.alt = '';
  return image;
}

export async function initRoomFinale(view, ambient) {
  const scene = document.querySelector('.room-scene');
  const cabinet = document.querySelector('.room-cabinet');
  const art = scene.querySelector('.room-art');
  const cat = scene.querySelector('.room-cat');
  const album = document.getElementById('room-album');
  const [face, night, seated] = await Promise.all(['reloj', 'noche', 'copito-sentado'].map(picture));

  // El reloj propio va sobre el pintado, justo encima del dibujo de fondo.
  const dial = canvasIn(scene, 'room-dial', 84, 84);
  art.after(dial);
  place(dial, 543, 146, 84, 84);
  const pen = dial.getContext('2d');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'room-clock';
  button.setAttribute('aria-label', 'Volver a ver las 11:11');
  place(button, 515, 118, 140, 140);
  dial.after(button);

  let running = false;

  function hand(angle, length, thick) {
    const turn = (angle - 90) * Math.PI / 180;
    for (const [size, color] of [[thick + 2, '#4a1f1d'], [thick, '#c97a2b']]) {
      pen.fillStyle = color;
      for (let step = 0; step <= length + (size - thick) / 2; step += 1.5) {
        const x = Math.round((42 + Math.cos(turn) * step) / 1.5) * 1.5;
        const y = Math.round((42 + Math.sin(turn) * step) / 1.5) * 1.5;
        pen.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }
  }

  function setClock(hours, minutes) {
    pen.clearRect(0, 0, 84, 84);
    pen.drawImage(face, 0, 0);
    hand(hours, 25, 4);
    hand(minutes, 36, 3);
    pen.fillStyle = '#4a1f1d';
    pen.fillRect(36, 36, 12, 12);
    pen.fillStyle = '#f7bd5c';
    pen.fillRect(38, 38, 8, 8);
    pen.fillStyle = '#fff0c0';
    pen.fillRect(39, 39, 3, 3);
  }

  async function play() {
    if (running) return;
    running = true;
    const still = calm.matches;
    document.activeElement?.blur();
    const controller = new AbortController();
    const { signal } = controller;
    let frame;
    const from = parseFloat(getComputedStyle(cat).left) / scene.clientWidth * 100;
    const stroll = cat.getAnimations().find(({ animationName }) => animationName === 'cat-stroll');
    let resume = stroll?.effect.getComputedTiming().progress ?? 0;
    cat.style.setProperty('transform', getComputedStyle(cat).transform);
    cat.style.setProperty('left', `${from}%`);
    scene.classList.add('is-finale');
    cabinet.classList.add('is-finale');
    cabinet.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });

    const sky = night.cloneNode();
    sky.className = 'room-night';
    place(sky, 1104, 58, 330, 480);
    button.after(sky);
    const shade = canvasIn(scene, 'room-shade', COLUMNS, ROWS);
    paintShade(shade.getContext('2d'), night);
    const stage = canvasIn(scene, 'room-stage', COLUMNS, ROWS);
    const show = stage.getContext('2d');
    const sitter = canvasIn(scene, 'room-sitter', ...CAT.cells);
    cat.after(sitter);
    place(sitter, CAT_LEFT, CAT_GROUND - CAT_WIDTH * CAT.cells[1] / CAT.cells[0], CAT_WIDTH, CAT_WIDTH * CAT.cells[1] / CAT.cells[0]);
    const pose = sitter.getContext('2d');

    const card = document.createElement('div');
    card.className = 'room-wish';
    card.innerHTML = '<p class="room-wish-time">11:11</p><p class="room-wish-text" role="status"></p><button type="button" class="button button-pink room-wish-button" hidden>Pedir un deseo</button>';
    const text = card.querySelector('.room-wish-text');
    const wish = card.querySelector('.room-wish-button');
    const exit = document.createElement('button');
    exit.type = 'button';
    exit.className = 'room-close room-finale-exit';
    exit.setAttribute('aria-label', 'Volver al cuarto');
    exit.textContent = '×';
    cabinet.append(card, exit);

    // Cada espera se corta si se cierra la escena.
    const wait = time => new Promise((done, stop) => {
      if (signal.aborted) return stop(signal.reason);
      const timer = setTimeout(done, still ? Math.min(time, 500) : time);
      signal.addEventListener('abort', () => { clearTimeout(timer); stop(signal.reason); }, { once: true });
    });
    const run = (time, paint) => new Promise((done, stop) => {
      if (signal.aborted) return stop(signal.reason);
      if (still) { paint(1); return done(); }
      let began;
      let next;
      const step = now => {
        began ??= now;
        const t = Math.min(1, (now - began) / time);
        paint(t);
        if (t < 1) next = requestAnimationFrame(step);
        else done();
      };
      next = requestAnimationFrame(step);
      signal.addEventListener('abort', () => { cancelAnimationFrame(next); stop(signal.reason); }, { once: true });
    });

    function setNight(amount) {
      // La luz cambia a golpes, como en los fondos de una consola de 16 bits.
      const step = Math.round(amount * 14) / 14;
      ambient.night = step;
      sky.style.setProperty('opacity', step);
      shade.style.setProperty('opacity', step);
    }

    const stars = [];
    const sparks = [];
    let last = 0;
    function animate(now) {
      if (!running) return;
      const passed = Math.min(60, now - (last || now));
      last = now;
      show.clearRect(0, 0, COLUMNS, ROWS);
      drawStars(show, stars, passed);
      drawSparks(show, sparks, passed);
      if (ambient.night > .5) drawCover(show, still ? 0 : now);
      const beat = still ? 0 : [0, 0, 0, 1, 2, 2, 3, 0, 0, 0, 0, 0][Math.floor(now / 260) % 12];
      pose.clearRect(0, 0, ...CAT.cells);
      pose.drawImage(seated, -beat * CAT.cells[0], 0);
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);

    function shoot(options) {
      stars.push({ age: 0, sparks, ...options });
    }

    function seatCat() {
      resume = STROLL.seated;
      cat.classList.add('is-away');
      sitter.classList.add('is-here');
    }

    async function walkCat() {
      const to = CAT.left;
      cat.classList.add('is-walking');
      cat.style.setProperty('transform', to < from ? 'scaleX(-1)' : 'none');
      await run(Math.max(300, Math.abs(to - from) * 62), t => {
        const left = from + (to - from) * t;
        cat.style.setProperty('left', `${left}%`);
        resume = STROLL.leaves + (left - STROLL.from) / (to - STROLL.from) * (STROLL.arrives - STROLL.leaves);
      });
      cat.classList.remove('is-walking');
      cat.style.setProperty('transform', 'none');
      await wait(420);
      seatCat();
    }

    let skipped = false;
    const leave = () => { skipped = true; controller.abort(new Error('fin')); };
    exit.addEventListener('click', leave);
    const onKey = event => { if (event.key === 'Escape') leave(); };
    document.addEventListener('keydown', onKey);

    try {
      // 1. El reloj corre hasta las 11:11.
      view.look(.38);
      await wait(700);
      dial.classList.add('is-lit');
      await run(2600, t => {
        const eased = 1 - (1 - t) ** 3;
        setClock(HOURS - 60 * (1 - eased), MINUTES - 720 * (1 - eased));
      });
      if (!still) for (let k = 0; k < 16; k++) sparks.push(spark(195, 62, k / 16 * Math.PI * 2, .034));
      card.classList.add('is-time');
      text.textContent = 'La hora de los deseos';
      await wait(1500);

      // 2. Cae la noche y Copito va a su sitio.
      card.classList.remove('is-time');
      document.body.classList.add('is-night');
      view.look(.76);
      await Promise.all([run(3200, t => setNight(smooth(t))), still ? seatCat() : walkCat()]);
      await wait(1100);

      // 3. La estrella fugaz de la portada.
      if (still) {
        shoot({ x: 392, y: 46, dx: 40, dy: 26, time: 1, size: 3, frozen: true });
      } else {
        shoot({ x: 376, y: 32, dx: 78, dy: 50, time: 1700, size: 3 });
        await wait(950);
        scene.classList.add('is-flash');
        // La estrella del cielo enciende la de la portada.
        for (let k = 0; k < 12; k++) sparks.push({ ...spark(COVER[0] / CELL, COVER[1] / CELL, k / 12 * Math.PI * 2, .013), life: 1700 });
        for (let k = 0; k < 30; k++) {
          await wait(26);
          sparks.push({ ...spark(400 + Math.random() * 42, 52 + Math.random() * 28, Math.PI * (.55 + Math.random() * .3), .022), life: 4200, fall: true });
        }
      }
      await wait(1300);

      // 4. El deseo, sin prisa: la noche espera hasta que se pida o se cierre.
      card.classList.add('is-time', 'is-asking');
      text.textContent = 'Copito ya tiene el suyo. ¿Y tú?';
      wish.hidden = false;
      wish.focus({ preventScroll: true });
      await new Promise((done, stop) => {
        wish.addEventListener('click', done, { once: true });
        signal.addEventListener('abort', () => stop(signal.reason), { once: true });
      });
      wish.hidden = true;
      exit.focus({ preventScroll: true });
      card.classList.remove('is-time', 'is-asking');
      await wait(420);
      text.textContent = 'Tu deseo ya va de camino.';
      card.classList.add('is-low', 'is-time');
      if (!still) {
        for (let k = 0; k < 11; k++) {
          shoot({ x: 366 + Math.random() * 60, y: 24 + Math.random() * 22, dx: 58 + Math.random() * 26, dy: 34 + Math.random() * 22, time: 900 + Math.random() * 500, size: k % 3 ? 2 : 3 });
          for (let n = 0; n < 5; n++) sparks.push({ ...spark(380 + Math.random() * 80, 30 + Math.random() * 60, Math.PI * (.5 + Math.random() * .36), .02 + Math.random() * .016), life: 4600, fall: true });
          await wait(230 + (k % 3) * 120);
        }
        // Copito responde con un corazón.
        for (let k = 0; k < 3; k++) sparks.push({ x: 354 + k * 6, y: 276 - k * 5, vx: (k - 1) * .003, vy: -.011, age: -k * 420, life: 2600, heart: true });
      }
      await wait(3600);
    } catch (error) {
      if (!skipped) throw error;
    } finally {
      document.removeEventListener('keydown', onKey);
      card.classList.remove('is-time', 'is-asking');
      exit.hidden = true;
      setClock(HOURS, MINUTES);
      // 5. Vuelve la luz dorada y el reloj se queda en las 11:11.
      document.body.classList.remove('is-night');
      const dark = ambient.night;
      await new Promise(done => {
        if (still || !dark) { setNight(0); return done(); }
        const began = performance.now();
        const step = now => {
          const t = clamp((now - began) / (skipped ? 650 : 2200));
          setNight(dark * (1 - smooth(t)));
          if (t < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      });
      running = false;
      cancelAnimationFrame(frame);
      cat.classList.remove('is-away', 'is-walking');
      for (const property of ['left', 'transform']) cat.style.removeProperty(property);
      // Cuerpo, giro y patas arrancan a la vez y desde el mismo punto: si no, anda sin moverse o se desliza quieto.
      for (const part of [cat, ...cat.children]) part.style.setProperty('animation-delay', `${(-resume * STROLL.time).toFixed(2)}s`);
      dial.classList.remove('is-lit');
      scene.classList.remove('is-finale', 'is-flash');
      cabinet.classList.remove('is-finale');
      for (const element of [sky, shade, stage, sitter, card, exit]) element.remove();
      album.classList.add('is-golden');
      button.focus({ preventScroll: true });
    }
  }

  button.addEventListener('click', play);
  return { play, rest: () => setClock(HOURS, MINUTES) };
}

function spark(x, y, angle, speed) {
  return { x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: 1100 };
}

// El tejado de la derecha y el arco recortan el cielo: la estrella pasa por detrás.
function clipSky(pen) {
  pen.beginPath();
  const line = [[1106, 288], [1106, 156], [1134, 118], [1188, 84], [1262, 63], [1304, 62], [1372, 80], [1420, 112], [1428, 162], [1398, 194], [1372, 186], [1346, 222], [1326, 236], [1320, 288]];
  line.forEach(([x, y], index) => pen[index ? 'lineTo' : 'moveTo'](x / CELL, y / CELL));
  pen.clip();
}

function drawStars(pen, stars, passed) {
  if (!stars.length) return;
  pen.save();
  clipSky(pen);
  for (const star of [...stars]) {
    if (!star.frozen) star.age += passed;
    const t = star.frozen ? .62 : star.age / star.time;
    if (t > 1.5) {
      stars.splice(stars.indexOf(star), 1);
      continue;
    }
    const head = Math.min(1, t);
    const fade = 1 - clamp((t - .82) / .6);
    const trail = 46;
    for (let step = trail; step >= 0; step--) {
      const back = head - step / trail * .52;
      if (back < 0) continue;
      const x = star.x + star.dx * back;
      const y = star.y + star.dy * back + 4 * back * back;
      const near = 1 - step / trail;
      pen.globalAlpha = near ** 1.7 * fade;
      pen.fillStyle = near > .8 ? '#fffdf2' : near > .45 ? '#ffe3b0' : '#f7a6d4';
      const thick = near > .55 ? star.size - 1 : 1;
      pen.fillRect(Math.round(x), Math.round(y), 2, thick);
    }
    if (t < 1.1) {
      const x = Math.round(star.x + star.dx * head);
      const y = Math.round(star.y + star.dy * head + 4 * head * head);
      const reach = star.size + (Math.floor(star.age / 70) % 2);
      pen.globalAlpha = fade;
      pen.fillStyle = '#fffdf2';
      pen.fillRect(x - reach, y, reach * 2 + 1, 1);
      pen.fillRect(x, y - reach, 1, reach * 2 + 1);
      pen.fillRect(x - 1, y - 1, 3, 3);
    }
  }
  pen.restore();
}

function drawCover(pen, now) {
  const x = Math.round(COVER[0] / CELL);
  const y = Math.round(COVER[1] / CELL);
  const beat = .5 + .5 * Math.sin(now / 620);
  const reach = beat > .66 ? 5 : beat > .3 ? 4 : 3;
  pen.globalAlpha = .45 + beat * .5;
  pen.fillStyle = '#fff6da';
  pen.fillRect(x - reach, y, reach * 2 + 1, 1);
  pen.fillRect(x, y - reach, 1, reach * 2 + 1);
  pen.fillRect(x - 1, y - 1, 3, 3);
  pen.globalAlpha = 1;
}

function drawSparks(pen, sparks, passed) {
  for (const grain of [...sparks]) {
    grain.age += passed;
    if (grain.age < 0) continue;
    if (grain.age > grain.life) {
      sparks.splice(sparks.indexOf(grain), 1);
      continue;
    }
    grain.x += grain.vx * passed;
    grain.y += grain.vy * passed;
    if (grain.fall) grain.vx *= .9994;
    const t = grain.age / grain.life;
    const x = Math.round(grain.x);
    const y = Math.round(grain.y);
    pen.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * .88 + .12) * Math.PI));
    if (grain.heart) {
      pen.fillStyle = '#ff7fb2';
      pen.fillRect(x - 2, y - 1, 2, 2);
      pen.fillRect(x + 1, y - 1, 2, 2);
      pen.fillRect(x - 2, y, 5, 1);
      pen.fillRect(x - 1, y + 1, 3, 1);
      pen.fillRect(x, y + 2, 1, 1);
      continue;
    }
    const shine = Math.sin(grain.age / 95 + grain.x) > .2;
    pen.fillStyle = shine ? '#fff8dc' : '#ffcf8a';
    pen.fillRect(x, y, 1, 1);
    if (shine) {
      pen.fillRect(x - 1, y, 3, 1);
      pen.fillRect(x, y - 1, 1, 3);
    }
  }
  pen.globalAlpha = 1;
}

// La penumbra multiplica el cuarto. Se abre junto a las bombillas, la ventana y el claro de luna de la alfombra.
function paintShade(pen, night) {
  pen.drawImage(night, 1104 / CELL, 58 / CELL, 330 / CELL, 480 / CELL);
  const sky = pen.getImageData(0, 0, COLUMNS, ROWS).data;
  const image = pen.createImageData(COLUMNS, ROWS);
  const dark = [92, 74, 154];
  const lamp = [255, 196, 150];
  const moon = [232, 218, 255];
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLUMNS; x++) {
      const px = x * CELL;
      const py = y * CELL;
      const dither = (bayer[(y & 3) * 4 + (x & 3)] / 16 - .47) * .13;
      let warm = 0;
      for (const [bx, by] of BULBS) warm = Math.max(warm, 1 - Math.hypot(px - bx, (py - by) * .92) / 235);
      // La luna entra por la ventana y se abre sobre el vinilo y Copito: el dibujo y quien lo inspiró.
      const fall = (py - 440) / 415;
      const left = 1146 - 452 * fall;
      const right = 1150 + 74 * fall;
      const beam = fall < 0 ? 0 : clamp(Math.min(px - left, right - px) / 58) * clamp(fall * 2.2) * clamp((1030 - py) / 70);
      const cover = 1 - Math.hypot((px - 846) / 178, (py - 756) / 150);
      // El charco de luz donde se sienta Copito.
      const pool = 1 - Math.hypot((px - SEAT[0]) / 236, (py - SEAT[1] + 22) / 74);
      const mirror = 1 - Math.hypot(px - 1212, py - 537) / 175;
      const light = Math.round(clamp(warm + dither) * 7) / 7;
      const glow = Math.round(clamp(Math.max(beam * .66, clamp(cover * 2.1), clamp(mirror) * .7, clamp(pool * 1.7)) + dither) * 6) / 6;
      const at = (y * COLUMNS + x) * 4;
      // El hueco de la ventana conserva su propia noche.
      const opening = sky[at + 3] > 128;
      for (let c = 0; c < 3; c++) {
        const base = dark[c] + (moon[c] - dark[c]) * glow;
        image.data[at + c] = opening ? 255 : base + (lamp[c] - base) * light ** 1.5;
      }
      image.data[at + 3] = 255;
    }
  }
  pen.putImageData(image, 0, 0);
}
