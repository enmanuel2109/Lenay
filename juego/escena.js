import { chapters, cities, trailFrom } from './niveles.js?v=3bb70f077251';
import { pieces, pieceScale, sheetVersion } from './piezas.js?v=557286cb340a';

const Phaser = window.Phaser;
export const height = 520;
export const startingLives = 7;
const speed = 264;
const jumpSpeed = 560;
// Al soltar pronto el salto, sube casi tres cuartos: bastan para la mayoría de las repisas.
const shortJump = { speed: 330, after: 90 };
const bounceSpeed = 800; // Un toldo tensado sube a Copito el doble que un salto.
const catWidth = 52;
const catHeight = 32;
const spawn = [89, 440];
const crumbleDelay = 690;
const bar = 1771; // Un compás de la música: lo que dura encendido o apagado un neón.
const neonTones = {
  miami: { ink: '#5a2749', board: '#64264f', main: ['#ff7cc0', '#ffe3f2'], accent: ['#6fe3cf', '#e2fff8'] },
  barcelona: { ink: '#24433d', board: '#1f4640', main: ['#7df0c6', '#ecfff7'], accent: ['#f59ccb', '#ffe6f3'] },
};
// Flamenco y palmera de los rótulos de Miami, en una caja de 20 × 26. El flamenco mira a la derecha.
const neonFlamingo = [
  'M12.6 14.6C10.6 11.4 5 11.2 1.6 14.8C4.4 18.6 10.8 18.8 12.6 14.6C16.8 11.6 11.6 8.2 13.2 4.4C14.3 1.9 17.6 2.2 17.7 4.8L18.9 7.6',
  'M8.2 17.6V25.4H10.8', 'M6 17.2L3.8 20.6L8 21.6',
];
const neonPalm = [
  'M9.4 25.4C8.6 19 9.2 14 11 9.4', 'M11 9.4C8.6 6 4.2 6.4 2 10.2', 'M11 9.4C9.6 5 6.4 2.6 3.4 3.6',
  'M11 9.4C13.4 6 17.8 6.4 20 10.2', 'M11 9.4C12.4 5 15.6 2.6 18.6 3.6',
];
const secretWake = { peek: 2200, ripe: 900 }; // Con un despertador: milisegundos que faltan cuando asoma y cuando se puede coger.
const secretRange = { far: 342, full: 190 }; // Distancias a las que asoma y brilla del todo la estrella escondida.
const breeze = { calm: 2300, warn: 750, blow: 2000 }; // Una racha: calma, aviso dentro de la calma y viento.
const rebuildDelay = 2200;
const rescue = { tip: 2, from: 3, times: 3 }; // Caídas seguidas en un sitio: con dos hay consejo; con tres, nube, hasta tres veces.
// Ojo de Copito en cada dibujo, para colocarle los disfraces. Con los ojos cerrados vale el del dibujo anterior.
const eyes = {
  copito: [[273, 75], [272, 75], [272, 76], [273, 78], [278, 97], [275, 82], [275, 77], [269, 75]],
  gestos: [[204, 57], [205, 57], [204, 57], [204, 56], [204, 56], [204, 56], [204, 56], [205, 56], [204, 56], [204, 56], [204, 57], [204, 57], [204, 56], [205, 57], [202, 55], [199, 52], [198, 51], [198, 51]],
};
// Altura del lomo de Copito, en el centro de su cuerpo, e inclinación de la espalda en cada dibujo.
const backs = {
  copito: [[96, 2], [96, 1], [97, 0], [100, -1], [114, -1], [92, 0], [86, -6], [90, 3]],
  gestos: [[72, 2], [72, 2], ...Array(7).fill([71, 1]), ...Array(9).fill([72, 2])],
};
// Cada pieza tiene su ancho, el punto sobre el que gira y a qué distancia del ojo (o del lomo, con `back`) queda, con Copito a 336 píxeles.
// Si el disfraz le cubre el cuerpo, `sheets` tiene un dibujo por cada postura de sus dos láminas.
const costumes = {
  punk: {
    pieces: {
      // La cresta se echa hacia atrás al correr y se levanta al caer.
      detras: { file: 'punk-cresta', width: 190, origin: [.568, .56], from: [-35, -25], angle: ({ x, y }) => Phaser.Math.Clamp(y * .02 - Math.abs(x) * .03, -13, 11) },
      delante: { file: 'punk-capucha', width: 190, origin: [.568, .56], from: [-35, -25] },
    },
  },
  cocodrilo: {
    pieces: {
      // La boca se abre en el aire y mastica un poco al correr.
      delante: {
        file: 'cocodrilo-cabeza', width: 150, origin: [.28, .7375], from: [-41, 13],
        angle: ({ x, y }, grounded, time) => !grounded ? (y < 0 ? -9 : -6) : Math.abs(x) > 20 ? 1.6 * Math.sin(time / 75) - 1.6 : 0,
      },
    },
    sheets: { copito: 'cocodrilo-cuerpo', gestos: 'cocodrilo-gestos' },
  },
  arcoiris: {
    // Los dos arcos se balancean sobre el lomo, cada uno a su aire.
    pieces: {
      detras: { file: 'arcoiris-lejos', width: 124, origin: [.5, .3036], from: [13, -9], back: true, angle: (speed, grounded, time) => swing(speed, grounded, time + 260) },
      cuello: { file: 'arcoiris-cuello', width: 90, origin: [.8889, 0], from: [0, 0] },
      delante: { file: 'arcoiris-cerca', width: 124, origin: [.5, .3036], from: [0, 0], back: true, angle: (speed, grounded, time) => swing(speed, grounded, time) },
    },
  },
  taco: {
    // El relleno rebota más que la tortilla.
    pieces: {
      detras: { file: 'taco-lejos', width: 134, origin: [.5075, .3898], from: [10, -7], back: true, angle: (speed, grounded, time) => .5 * swing(speed, grounded, time + 90) },
      relleno: { file: 'taco-relleno', width: 134, origin: [.5075, .3898], from: [3, -2], back: true, angle: (speed, grounded, time) => 1.3 * swing(speed, grounded, time + 170) },
      cuello: { file: 'taco-cuello', width: 100, origin: [.88, 0], from: [0, 0] },
      delante: { file: 'taco-cerca', width: 134, origin: [.5075, .3898], from: [0, 0], back: true, angle: (speed, grounded, time) => .5 * swing(speed, grounded, time) },
    },
  },
};
const swing = ({ x, y }, grounded, time) => !grounded ? Phaser.Math.Clamp(y * .016, -7, 7) : Math.abs(x) > 20 ? 3.2 * Math.sin(time / 85) : 0;
const drop = 60; // Lo que cuelga una repisa por debajo de su borde superior.
const gestures = ['parpadea', 'parpadea', 'parpadea', 'oreja', 'mira'];
const confetti = ['confeti-rosa', 'confeti-lila', 'confeti-crema', 'confeti-menta', 'chispa', 'corazon', 'nota'];

export class CopitoScene extends Phaser.Scene {
  constructor(handlers, firstRun) {
    super('copito');
    this.handlers = handlers;
    this.firstRun = firstRun;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  init(data = {}) {
    const { index = 0, resume } = this.firstRun ?? data;
    this.firstRun = undefined;
    // Al repetir un nivel se recuerda dónde costaba: la nube llega a la primera caída.
    const known = this.level === chapters[index] ? [...this.falls] : [];
    this.level = chapters[index];
    this.resumed = resume?.chapter === this.level.id;
    this.city = Object.hasOwn(cities, resume?.city) ? resume.city : this.level.city;
    this.checkpoint = Number.isInteger(resume?.clock) ? this.level.clocks[resume.clock] ?? spawn : spawn;
    this.lives = Number.isInteger(resume?.lives) && resume.lives > 0 && resume.lives <= startingLives ? resume.lives : startingLives;
    this.tapeTaken = resume?.tapeTaken === true;
    const sparks = Array.isArray(resume?.sparks) ? resume.sparks : [];
    this.collectedSparks = new Set(sparks.filter(id => Number.isInteger(id) && id >= 0 && id < this.level.sparks.length));
    this.score = this.collectedSparks.size;
    // Milisegundos de juego, sin pausas. Una partida guardada antes de medirlos se queda sin tiempo.
    this.elapsed = !this.resumed ? 0 : Number.isFinite(resume.elapsed) ? resume.elapsed : NaN;
    this.clock = null;
    this.jumpUntil = -Infinity;
    this.groundAt = -Infinity;
    this.running = false;
    this.assetsFailed = false;
    this.fallSpeed = 0;
    this.celebration = null;
    this.loan = null;
    this.falls = new Map(known.map(([spot, falls]) => [spot, Math.min(rescue.from - 1, falls)]));
    this.stand = null;
    this.safe = null;
    this.rescuing = false;
    this.cut = false;
    this.shortened = false;
    this.sway = { detras: 0, relleno: 0, cuello: 0, delante: 0 };
    this.asked = new Set();
  }

  preload() {
    this.load.on('loaderror', this.onLoadError, this);
    this.load.image('miami', './assets/miami.webp');
    this.load.image('barcelona', './assets/barcelona.webp');
    this.load.image('piezas', `./assets/piezas.webp?v=${sheetVersion}`);
    const worn = this.handlers.costume();
    if (costumes[worn]) this.queueCostume(worn);
    this.load.spritesheet('copito', './assets/copito-3x.webp', { frameWidth: 336, frameHeight: 228 });
  }

  // Sin el disfraz se puede jugar; sin lo demás, no.
  onLoadError(file) {
    if (!file.key.startsWith('disfraz-')) this.assetsFailed = true;
  }

  create() {
    this.load.off('loaderror', this.onLoadError, this);
    if (this.assetsFailed || !this.textures.exists('copito') || !this.textures.exists('piezas')) {
      this.handlers.error('No se pudieron cargar las ilustraciones.');
      return;
    }

    if (!this.anims.exists('copito-run')) {
      this.anims.create({
        key: 'copito-run',
        frames: this.anims.generateFrameNumbers('copito', { frames: [1, 2, 3, 5] }),
        frameRate: 12,
        repeat: -1,
      });
    }
    const sheet = this.textures.get('piezas');
    if (!sheet.has('reloj')) for (const [name, box] of Object.entries(pieces)) sheet.add(name, 0, ...box);
    for (const key of this.textures.getTextureKeys()) if (key.startsWith('repisa-')) this.textures.remove(key);
    const camera = this.cameras.main;
    this.physics.world.setBounds(0, 0, this.level.width, height + 200, true, true, true, false);
    this.scenery = this.add.image(0, 0, this.city).setOrigin(.5, 0).setScrollFactor(0).setDepth(-10);
    // El anochecer multiplica los colores del fondo, para oscurecerlo sin apagarlo.
    if (this.level.dusk) this.add.rectangle(-200, -900, this.level.width + 400, 2000, this.level.dusk).setOrigin(0).setDepth(-9).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.beat = 0;
    this.platforms = this.physics.add.staticGroup();
    this.ferries = this.physics.add.group({ allowGravity: false, immovable: true, frictionX: 1 });
    this.surfaces = this.level.platforms.map((data, id) => this.buildPlatform(id, ...data));
    this.moving = this.surfaces.filter(platform => platform.travel || platform.rise);
    this.neons = this.surfaces.filter(platform => platform.neon !== undefined);
    this.fragile = this.surfaces.filter(platform => platform.fragile);
    this.winds = (this.level.winds ?? []).map((data, id) => this.buildWind(id, ...data));
    this.clocks = this.level.clocks.map(data => this.buildClock(...data));
    this.door = this.buildDoor(...this.level.exit);
    this.sparks = this.level.sparks.flatMap(([x, y], id) => this.collectedSparks.has(id) ? [] : [{ ...this.buildSpark(x, y), id }]);
    this.tape = this.tapeTaken ? null : this.buildTape(...this.level.tape);
    this.found = this.handlers.secrets();
    this.secret = this.found.includes(this.level.id) ? null : this.buildSecret(...this.level.secret);
    this.trail = 0;
    this.resizeView();
    this.scale.on('resize', this.resizeView, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.resizeView, this));

    const [x, y] = this.checkpoint;
    this.cat = this.add.rectangle(x, y - catHeight / 2, catWidth, catHeight).setVisible(false);
    this.physics.add.existing(this.cat);
    this.cat.body.setCollideWorldBounds(true);
    this.physics.add.collider(this.cat, this.platforms);
    this.physics.add.collider(this.cat, this.ferries);
    this.paws = this.add.ellipse(x, y - 1, 50, 7, 0x39263b, .27).setDepth(6);
    this.portrait = this.add.sprite(x, y, 'copito').setOrigin(.5, 72 / 76).setDepth(7);
    this.costumeParts = Object.fromEntries([['detras', 6.9], ['cuerpo', 7.05], ['relleno', 7.06], ['cuello', 7.07], ['delante', 7.1]].map(([part, depth]) => [part, this.add.image(x, y, 'copito').setDepth(depth).setVisible(false)]));
    this.pose = { stretch: 1 };
    this.fitPortrait();
    this.cameraTarget = { x, y: height / 2 };
    camera.startFollow(this.cameraTarget, true, this.reducedMotion ? 1 : .16, 1);
    camera.centerOn(x, height / 2);
    this.paintCity();
    this.physics.world.pause();
    this.handlers.ready(this);
  }

  // Una pantalla más alta que el recorrido enseña más cielo arriba y algo más de suelo abajo.
  // El lienzo tiene los píxeles reales de la pantalla y la cámara acerca el recorrido en esa proporción.
  resizeView() {
    const { width, height: tall } = this.scale.gameSize;
    this.detail = width / this.registry.get('width');
    this.view = { width: width / this.detail, height: tall / this.detail };
    const extra = Math.max(0, this.view.height - height);
    this.below = Math.round(Math.min(110, extra * .28));
    this.cameras.main.setZoom(this.detail).setBounds(0, this.below - extra, this.level.width, this.view.height);
    this.sharpen(this.door.label, 11);
    this.clocks.forEach(({ label }) => this.sharpen(label, 16));
    this.loadSharpCities();
    this.resizeScenery();
  }

  // Escribe el cartel a tamaño real y lo reduce, para que las letras salgan nítidas.
  sharpen(label, size) {
    label.setFontSize(size * this.detail).setScale(1 / this.detail);
  }

  // Primero se juega con los fondos ligeros. Los nítidos llegan después y los sustituyen.
  loadSharpCities() {
    if (this.detail < 1.2 || navigator.connection?.saveData || this.load.isLoading()) return;
    const missing = [this.city, ...Object.keys(cities)].filter((name, i, all) => all.indexOf(name) === i && !this.textures.exists(`${name}-2x`));
    for (const name of missing) {
      this.load.image(`${name}-2x`, `./assets/${name}-2x.webp`);
      this.load.once(`filecomplete-image-${name}-2x`, () => { if (name === this.city) this.showScenery(); });
    }
    if (missing.length) this.load.start();
  }

  showScenery() {
    this.scenery.setTexture(this.textures.exists(`${this.city}-2x`) ? `${this.city}-2x` : this.city);
    this.resizeScenery();
  }

  resizeScenery() {
    const { width, height: view } = this.view;
    const scale = Math.max(view / this.scenery.height, (width + 60) / this.scenery.width);
    this.scenery.setScale(scale);
    this.moveScenery();
  }

  moveScenery() {
    const { width, height: view } = this.view;
    const travel = this.scenery.displayWidth - width;
    const progress = this.corner().x / (this.level.width - width);
    // El fondo no se desplaza con la cámara, pero sí recibe su acercamiento desde el centro.
    const shift = (this.detail - 1) / 2;
    this.scenery.setPosition(
      this.scenery.displayWidth / 2 - travel * (.06 + progress * .72) + width * shift,
      view * shift,
    );
  }

  // Punto del recorrido que se ve en la esquina superior izquierda.
  corner() {
    const { scrollX, scrollY, width, height: tall, displayWidth, displayHeight } = this.cameras.main;
    return { x: scrollX + (width - displayWidth) / 2, y: scrollY + (tall - displayHeight) / 2 };
  }

  piece(x, y, name, scale = 1) {
    return this.add.image(x, y, 'piezas', name).setScale(scale / pieceScale);
  }

  // Compone una repisa entera con sus piezas y la guarda como un solo dibujo.
  buildSkin(id, width, tall, city, { shared, fragile, travel, bounce }) {
    const key = `repisa-${id}-${city}`;
    const px = value => Math.round(value * pieceScale);
    const canvas = this.textures.createCanvas(key, px(width), px(tall ? 235 : drop));
    const { context } = canvas;
    const sheet = this.textures.get('piezas').getSourceImage();
    const draw = (name, x, y, wide = pieces[name][2] / pieceScale) => {
      const [left, top, w, h] = pieces[name];
      context.drawImage(sheet, left, top, w, h, px(x), px(y), px(x + wide) - px(x), h);
    };
    const repeat = (name, from, to, y) => {
      const size = pieces[name][2] / pieceScale;
      const count = Math.max(1, Math.round((to - from) / size));
      const step = (to - from) / count;
      for (let i = 0; i < count; i++) draw(name, from + i * step, y, step);
    };
    if (bounce) {
      draw(`${city}-rebote`, 0, 0, width);
      canvas.refresh();
      return key;
    }
    if (tall) {
      repeat(`${city}-fachada`, 1, width - 1, 20);
      context.strokeStyle = city === 'miami' ? '#5a2749' : '#24433d';
      context.lineWidth = px(1.5);
      context.strokeRect(px(1), px(12), px(width - 2), px(260));
    }
    repeat(`${city}-centro`, 20, width - 20, 0);
    draw(`${city}-izquierda`, 0, 0);
    draw(`${city}-derecha`, width - 20, 0);
    if (tall) {
      // La fachada ya tiene luz en las ventanas.
    } else if (shared) {
      const count = Math.max(2, Math.round(width / 30));
      const step = (width - 24) / count;
      const top = city === 'miami' ? 28 : 23;
      context.strokeStyle = '#5b3a50';
      context.lineWidth = px(.9);
      context.beginPath();
      context.moveTo(px(12), px(top));
      for (let i = 1; i <= count; i++) {
        context.quadraticCurveTo(px(12 + (i - .5) * step), px(top + 14), px(12 + i * step), px(top));
      }
      context.stroke();
      for (let i = 0; i < count; i++) draw('bombilla', 2 + (i + .5) * step, top + 1);
    } else if (city === 'barcelona' && !fragile && !travel) {
      draw('buganvilla', id % 2 ? 1 : width - 35, 12);
    }
    canvas.refresh();
    return key;
  }

  // Un rótulo de neón: tabla oscura, borde claro para pisar y el dibujo de cada ciudad.
  // En Barcelona, la flor de sus baldosas; en Miami, dos flamencos entre palmeras.
  buildNeon(id, width, city, lit) {
    const key = `repisa-${id}-${city}-${lit ? 'on' : 'off'}`;
    const margin = 14; // Hueco para el resplandor.
    const canvas = this.textures.createCanvas(key, Math.round((width + 2 * margin) * pieceScale), Math.round((42 + 2 * margin) * pieceScale));
    const { context } = canvas;
    const { ink, board, main, accent } = neonTones[city];
    context.scale(pieceScale, pieceScale);
    context.translate(margin, margin);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    const box = (x, y, w, h, r) => {
      const shape = new Path2D();
      shape.moveTo(x + r, y);
      shape.arcTo(x + w, y, x + w, y + h, r);
      shape.arcTo(x + w, y + h, x, y + h, r);
      shape.arcTo(x, y + h, x, y, r);
      shape.arcTo(x, y, x + w, y, r);
      shape.closePath();
      return shape;
    };
    // Un tubo encendido tiene resplandor, color y un centro casi blanco.
    const tube = (shape, [tone, core], size = 1) => {
      for (const [thick, color, alpha] of lit ? [[6.4, tone, .15], [3.8, tone, .32], [1.9, tone, 1], [.8, core, 1]] : [[1.7, tone, .55]]) {
        context.lineWidth = thick * size;
        context.strokeStyle = color;
        context.globalAlpha = alpha;
        context.stroke(shape);
      }
      context.globalAlpha = 1;
    };
    context.strokeStyle = ink;
    context.lineWidth = 1.5;
    context.fillStyle = board;
    context.globalAlpha = lit ? 1 : .6;
    context.fill(box(1, 5, width - 2, 36, 5));
    context.stroke(box(1, 5, width - 2, 36, 5));
    context.fillStyle = lit ? '#fff3dc' : '#e6d4e6';
    context.fill(box(.8, 2, width - 1.6, 5.4, 2.6));
    context.stroke(box(.8, 2, width - 1.6, 5.4, 2.6));
    context.globalAlpha = 1;
    const step = (width - 8) / 3;
    const spots = city === 'barcelona' ? [-step, 0, step] : [14 - width / 2, -12.6, 12.6, width / 2 - 14];
    spots.forEach((spot, i) => {
      context.save();
      context.translate(width / 2 + spot, 24.2);
      if (city === 'barcelona') {
        tube(box(-step / 2 + 2, -13.4, step - 4, 26.8, 2.4), accent, .55);
        for (let petal = 0; petal < 4; petal++) {
          const angle = Math.PI * (.25 + petal / 2);
          const shape = new Path2D();
          shape.arc(7.9 * Math.cos(angle), 7.9 * Math.sin(angle), 4.8, angle + Math.PI + .72, angle + 3 * Math.PI - .72);
          tube(shape, main);
        }
        const center = new Path2D();
        center.arc(0, 0, 4.4, 0, 2 * Math.PI);
        tube(center, main);
      } else {
        const flamingo = i === 1 || i === 2;
        if (i > 1) context.scale(-1, 1);
        context.translate(flamingo ? -9.3 : -10.5, -13);
        for (const line of flamingo ? neonFlamingo : neonPalm) tube(new Path2D(line), flamingo ? main : accent, .92);
      }
      context.restore();
    });
    canvas.refresh();
    return key;
  }

  // Si un neón con ese desfase, en compases, estará encendido dentro de `ahead` milisegundos.
  neonLit(offset, ahead = 0) {
    return ((this.beat + ahead) / bar + 2 - offset) % 2 < 1;
  }

  // Los neones se turnan. Parpadean dos veces antes de apagarse y despiertan poco a poco.
  paintNeons(delta) {
    this.beat += delta;
    for (const platform of this.neons) {
      const { neon, city, skin, surface, x, y, width } = platform;
      if (city !== this.city) continue;
      const lit = this.neonLit(neon);
      const inside = Math.abs(this.cat.x - x - width / 2) < (width + catWidth) / 2 && this.cat.y + catHeight / 2 > y + 2 && this.cat.y - catHeight / 2 < y + 20;
      if (lit !== platform.lit) {
        platform.lit = lit;
        if (lit && !this.reducedMotion) this.burst(x + width / 2, y + 4, ['chispa'], 2, { rise: 18, spread: width / 2, time: 460 });
      }
      surface.body.enable = lit && (surface.body.enable || !inside);
      const phase = ((this.beat / bar + 2 - neon) % 1) * bar;
      const left = bar - phase;
      const blink = lit && left < 620 && !this.reducedMotion && Math.floor(left / 155) % 2 === 1;
      skin.setTexture(platform.skins[lit && !blink ? city : `${city}-off`]);
      skin.setAlpha(lit ? (this.reducedMotion && left < 620 ? .65 : 1) : left < 620 ? 1 - left / 1240 : .5);
    }
  }

  buildPlatform(id, x, y, width, city, { travel = 0, pace = 0, fragile = false, bounce = false, rise = 0, high = false, neon } = {}) {
    const thickness = y >= 425 ? height - y + 5 : 20;
    const surface = this.add.rectangle(x + width / 2, y + thickness / 2, width, thickness).setVisible(false);
    const group = travel || rise ? this.ferries : this.platforms;
    group.add(surface);
    if (travel) {
      const rail = this.add.graphics().setDepth(0);
      rail.lineStyle(2, 0x56364b, .5);
      rail.lineBetween(surface.x, y + 13, surface.x + travel, y + 13);
      this.piece(surface.x, y + 13, 'polea').setDepth(0);
      this.piece(surface.x + travel, y + 13, 'polea').setDepth(0);
    }
    let cabin;
    if (rise) {
      const rail = this.add.graphics().setDepth(0);
      rail.lineStyle(2, 0x56364b, .5);
      for (const side of [x + 12, x + width - 12]) {
        rail.lineBetween(side, y - rise - 78, side, y + 14);
        this.piece(side, y - rise - 78, 'polea', .8).setDepth(0);
      }
      cabin = this.piece(surface.x, y, `${city}-cabina`).setOrigin(.5, 1).setDepth(.8);
      if (high) surface.y -= rise;
    }
    const skins = Object.fromEntries((city ? [city] : Object.keys(cities)).map(name => [
      name, neon === undefined ? this.buildSkin(id, width, y >= 425, name, { shared: !city, fragile, travel, bounce }) : this.buildNeon(id, width, name, true),
    ]));
    if (neon !== undefined) skins[`${city}-off`] = this.buildNeon(id, width, city, false);
    const edge = neon === undefined ? 0 : 14;
    return {
      x, y, width, thickness, city, surface, travel, rise, cabin, pace, direction: high ? -1 : 1, fragile, bounce, neon, lit: false, skins,
      skin: this.add.image(x - edge, y - 2 - edge, Object.values(skins)[0]).setOrigin(0).setScale(1 / pieceScale).setDepth(1),
      crumbling: 0, missing: 0, art: this.add.graphics().setDepth(1.1),
    };
  }

  // El toldo tensado devuelve a Copito hacia arriba en cuanto lo pisa.
  spring(platform) {
    this.cut = false;
    this.shortened = false;
    this.cat.body.setVelocityY(-bounceSpeed);
    this.jumpUntil = -Infinity;
    this.groundAt = -Infinity;
    this.handlers.sound('bounce');
    if (this.reducedMotion) return;
    this.squash(1.2, 420);
    this.burst(this.cat.x, platform.y, ['chispa', 'polvo', 'corazon'], 5, { rise: 30, spread: 46, time: 480 });
    const { skin, y } = platform;
    const cloth = { press: .5 };
    this.tweens.add({
      targets: cloth, press: 1, duration: 620, ease: 'Elastic.Out',
      onUpdate: () => skin.setScale(1 / pieceScale, cloth.press / pieceScale).setY(y - 2 + 34 * (1 - cloth.press)),
    });
  }

  // Una zona de viento, con una manga que cuelga, se levanta para avisar y ondea con la racha.
  buildWind(id, x, width, push, sockX, sockY) {
    this.piece(sockX, sockY - 1, 'mastil').setOrigin(.5, 1).setDepth(1.4);
    const sock = this.piece(sockX, sockY - 105, 'manga', 1.15).setOrigin(.04, .5).setDepth(1.5);
    return { x, width, push, sock, time: id * 900, force: 0, state: 'calm', next: 0, inside: false };
  }

  // Devuelve cuánto empuja el viento a Copito en este momento.
  blowWinds(delta) {
    let gust = 0;
    for (const wind of this.winds) {
      const { x, width, push, sock } = wind;
      wind.time = (wind.time + delta) % (breeze.calm + breeze.blow);
      const blowing = wind.time - breeze.calm;
      const state = blowing >= 0 ? 'blow' : blowing >= -breeze.warn ? 'warn' : 'calm';
      const inside = this.cat.x > x && this.cat.x < x + width;
      if (state !== wind.state && state === 'blow') {
        if (inside) this.handlers.sound('gust');
        if (wind === this.winds[0] && push > 0) this.cueWind(wind);
      }
      wind.state = state;
      // La primera zona se explica antes de llegar al borde.
      if (wind === this.winds[0] && !wind.told && this.cat.x > x - 110 && this.cat.x < x + 90) {
        wind.told = true;
        this.handlers.lesson(push > 0 ? 'Salta cuando se levante la manga.' : 'Espera a que amaine el viento.');
      }
      wind.force += ((state === 'blow' ? 1 : 0) - wind.force) * Math.min(1, delta / 110);
      const side = Math.sign(push);
      const lift = state === 'blow' ? 4 : state === 'warn' ? 44 : 76;
      const flutter = this.reducedMotion ? 0 : Math.sin(wind.time / (state === 'blow' ? 55 : 190)) * (state === 'calm' ? 2 : 5);
      const angle = side > 0 ? lift + flutter : 180 - lift - flutter;
      sock.angle += Phaser.Math.Angle.ShortestBetween(sock.angle, angle) * Math.min(1, delta / 130);
      if (inside && !wind.inside) this.handlers.message(side > 0 ? 'Viento a favor. Salta con la racha para llegar más lejos.' : 'Viento en contra. Espera a que amaine para saltar.');
      wind.inside = inside;
      if (inside) gust += push * wind.force;
      if (state !== 'calm') this.litter(wind, delta, state === 'blow');
    }
    return gust;
  }

  // En la primera zona, un «¡Ahora!» junto a la manga marca el momento de saltar.
  cueWind({ x, sock }) {
    const { cat } = this;
    if (!this.running || cat.x < x - 190 || cat.x > x + 90 || !cat.body.blocked.down) return;
    const cue = this.add.text(sock.x + 24, sock.y - 34, '¡Ahora!', {
      fontFamily: 'Georgia, serif', fontStyle: 'bold', fontSize: `${21 * this.detail}px`, color: '#8a2a76', stroke: '#fff5fb', strokeThickness: 6 * this.detail,
    }).setOrigin(.5).setScale(1 / this.detail).setDepth(9);
    if (!this.reducedMotion) this.tweens.add({ targets: cue, scale: 1.18 / this.detail, duration: 170, yoyo: true, repeat: 2, ease: 'Sine.InOut' });
    this.tweens.add({ targets: cue, alpha: 0, delay: 900, duration: 260, onComplete: () => cue.destroy() });
  }

  // Pétalos, hojas y trazos de aire que cruzan la zona.
  litter(wind, delta, strong) {
    wind.next -= delta;
    if (this.reducedMotion || wind.next > 0) return;
    wind.next = strong ? 38 : 150;
    const { x, width, push } = wind;
    const left = Math.max(x, this.corner().x - 60);
    const right = Math.min(x + width, this.corner().x + this.view.width + 60);
    if (right - left < 40) return;
    const side = Math.sign(push);
    const streak = strong && Math.random() < .36;
    const name = streak ? 'racha' : Math.random() < (this.city === 'miami' ? .55 : .25) ? 'hoja' : 'petalo';
    const reach = strong ? Phaser.Math.Between(190, 330) : Phaser.Math.Between(50, 90);
    const start = Phaser.Math.Between(left, right) - side * reach / 2;
    const top = Phaser.Math.Between(50, 410);
    const art = this.piece(start, top, name, streak ? 1 : Phaser.Math.FloatBetween(.8, 1.25)).setDepth(streak ? .5 : 8).setAlpha(0);
    if (streak) art.setFlipX(side < 0);
    else art.setAngle(Phaser.Math.Between(0, 360));
    const flight = { t: 0 };
    const wave = Phaser.Math.Between(8, 20);
    this.tweens.add({
      targets: flight, t: 1, duration: strong ? 760 : 900,
      onUpdate: () => {
        const { t } = flight;
        art.setPosition(start + side * reach * t, top + Math.sin(t * 5) * (streak ? 4 : wave) + (strong ? 0 : 26 * t));
        if (!streak) art.angle += side * 5;
        art.setAlpha(Math.min(1, t * 5, (1 - t) * 4));
      },
      onComplete: () => art.destroy(),
    });
  }

  // Un ascensor sube desde su altura hasta `rise` unidades más arriba y vuelve.
  lift(platform, foot, grounded) {
    const { surface, cabin, x, width, y, thickness, rise, pace } = platform;
    const position = y + thickness / 2 - surface.y;
    platform.art.y = -position;
    platform.skin.y = y - 2 - position;
    cabin.y = y - position;
    if (!surface.body.enable) return;
    if (position >= rise && platform.direction > 0) {
      platform.direction = -1;
      // Copito baja con él, sin despegar las patas por la inercia.
      const { body } = this.cat;
      const riding = grounded && body.velocity.y > -jumpSpeed && Math.abs(foot - y + position) < 4 && Math.abs(this.cat.x - x - width / 2) < (width + catWidth) / 2;
      if (riding) body.setVelocityY(pace);
    }
    else if (position <= 0) platform.direction = 1;
    surface.body.setVelocityY(-platform.direction * pace);
  }

  updateTerrain(delta, foot, grounded) {
    this.paintNeons(delta);
    for (const platform of this.moving) {
      const { surface, x, width, travel, pace } = platform;
      if (platform.rise) {
        this.lift(platform, foot, grounded);
        continue;
      }
      const position = surface.x - x - width / 2;
      platform.art.x = position;
      platform.skin.x = x + position;
      if (!surface.body.enable) continue;
      if (position >= travel) platform.direction = -1;
      else if (position <= 0) platform.direction = 1;
      surface.body.setVelocityX(platform.direction * pace);
    }

    for (const platform of this.fragile) {
      const { x, y, width, missing, crumbling } = platform;
      if (missing > 0) {
        platform.missing = Math.max(0, missing - delta);
        if (!platform.missing) {
          this.paintPlatform(platform);
          this.appear(platform);
        }
      } else if (crumbling > 0) {
        platform.crumbling = Math.max(0, crumbling - delta);
        if (!this.reducedMotion) platform.skin.x = x + Math.sin(platform.crumbling / 17) * 1.4;
        if (!platform.crumbling) {
          platform.missing = rebuildDelay;
          platform.skin.x = x;
          this.paintPlatform(platform);
          for (let mark = 14; mark < width; mark += 17) this.fly('esquirla', x + mark, y + 12, { rise: -40, spread: 26, time: 620 });
        }
      } else if (
        platform.surface.body.enable && grounded && Math.abs(foot - y) < 2 &&
        this.cat.x + catWidth / 2 > x && this.cat.x - catWidth / 2 < x + width
      ) {
        platform.crumbling = crumbleDelay;
        this.paintPlatform(platform);
      }
    }
  }

  paintPlatform(platform) {
    const { city, x, y, width, art, surface, skin, skins } = platform;
    const active = (!city || city === this.city) && !platform.missing;
    surface.body.enable = active;
    skin.setVisible(active).setAlpha(1);
    platform.cabin?.setVisible(active);
    art.clear();
    if (!active) {
      art.fillStyle(0xfff9ec, .25);
      art.fillRoundedRect(x, y + 3, width, 13, 4);
      art.lineStyle(2, 0x483242, .31);
      for (let mark = x + 5; mark < x + width - 6; mark += 15) {
        art.lineBetween(mark, y + 3, Math.min(mark + 7, x + width - 4), y + 3);
      }
      return;
    }

    if (platform.neon !== undefined) {
      platform.lit = this.neonLit(platform.neon);
      surface.body.enable = platform.lit;
    }
    skin.setTexture(skins[this.city] ?? skins[city]);
    if (!platform.fragile) return;
    const { ink } = cities[city ?? this.city];
    for (const [thick, color] of [[3.4, 0xfff0d2], [1.7, platform.crumbling ? 0xd9463f : ink]]) {
      art.lineStyle(thick, color, .95);
      for (let mark = x + 20; mark < x + width - 8; mark += 26) {
        art.beginPath();
        art.moveTo(mark, y + 1);
        art.lineTo(mark - 5, y + 8);
        art.lineTo(mark + 2, y + 12);
        art.lineTo(mark - 3, y + 19);
        art.strokePath();
      }
    }
  }

  // Una repisa que vuelve se dibuja poco a poco, aunque ya se pueda pisar.
  appear({ skin }) {
    if (this.reducedMotion || !skin.visible) return;
    skin.setAlpha(.25);
    this.tweens.add({ targets: skin, alpha: 1, duration: 230 });
  }

  buildLabel(x, y, name, text, style) {
    const plate = this.piece(x, y, name).setDepth(3);
    const label = this.add.text(x, y, text, { fontStyle: 'bold', color: '#5f3355', ...style }).setOrigin(.5).setDepth(3);
    return { plate, label };
  }

  // Con segundos es un despertador: la ciudad que abre solo dura ese tiempo.
  buildClock(x, y, seconds) {
    const frame = seconds ? 'despertador' : 'reloj';
    const art = this.piece(x, y, frame).setOrigin(.5, 91 / 92).setDepth(2);
    return { x, y, art, frame, seconds, ...this.buildLabel(x, y - 24, 'cartel-hora', seconds ? `${seconds} s` : '11:11', { fontFamily: 'Georgia, serif', fontSize: '16px' }) };
  }

  paintClock({ art, frame, plate, label }, near) {
    art.setFrame(near ? `${frame}-cerca` : frame);
    plate.setVisible(!near);
    label.setVisible(!near);
  }

  buildDoor(x, y) {
    const art = this.piece(x, y + 1, 'puerta', .92).setOrigin(.5, 108 / 110).setDepth(2);
    return { x, y, art, ...this.buildLabel(x, y - 108, 'cartel-cuarto', 'CUARTO', { fontFamily: 'Inter, Arial, sans-serif', fontSize: '11px' }) };
  }

  paintDoor() {
    this.door.art.setFrame(this.tapeTaken ? 'puerta-abierta' : 'puerta');
  }

  buildSpark(x, y) {
    return this.float(this.piece(x, y, 'estrella', .86).setDepth(5), y, x);
  }

  buildTape(x, y) {
    return this.float(this.piece(x, y, 'cinta').setDepth(5), y, 0);
  }

  // De lejos solo es un destello de vez en cuando. Se enciende cuando Copito está cerca, en su ciudad.
  buildSecret(x, y, city) {
    const glint = this.piece(x, y, 'chispa', 1.9).setDepth(4).setAlpha(this.reducedMotion ? .7 : 0);
    if (!this.reducedMotion) {
      this.tweens.add({ targets: glint, alpha: 1, angle: 90, duration: 420, yoyo: true, hold: 380, repeat: -1, repeatDelay: 1300, delay: 500 });
    }
    const [halo, rays] = this.secretLight().map((key, i) => this.add.image(x, y, key).setScale(1 / pieceScale).setDepth(4.2 + i / 10).setAlpha(0));
    return { x, y, city, glint, halo, rays, glow: 0, near: false, ...this.float(this.piece(x, y, 'escondida', 1.1).setDepth(5).setAlpha(0), y, 0) };
  }

  // Halo claro con borde rosa y ocho rayos: separan la estrella escondida de cualquier cielo.
  secretLight() {
    const size = 170 * pieceScale;
    const middle = size / 2;
    const paint = (key, draw) => {
      if (!this.textures.exists(key)) {
        const canvas = this.textures.createCanvas(key, size, size);
        draw(canvas.context);
        canvas.refresh();
      }
      return key;
    };
    return [
      paint('luz-halo', context => {
        const light = context.createRadialGradient(middle, middle, 0, middle, middle, middle * .8);
        for (const [at, color] of [[0, '#ffffff'], [.26, '#fffbe4ee'], [.48, '#ffe3f4a8'], [.72, '#ff8fd052'], [1, '#ff8fd000']]) light.addColorStop(at, color);
        context.fillStyle = light;
        context.fillRect(0, 0, size, size);
      }),
      paint('luz-rayos', context => {
        context.translate(middle, middle);
        for (let i = 0; i < 8; i++) {
          const long = middle * (i % 2 ? .66 : .98);
          const ray = context.createLinearGradient(0, 0, long, 0);
          for (const [at, color] of [[.16, '#ffffff00'], [.34, '#ffffffea'], [1, '#fff3b800']]) ray.addColorStop(at, color);
          context.fillStyle = ray;
          context.beginPath();
          context.moveTo(0, -middle * .055);
          context.lineTo(long, 0);
          context.lineTo(0, middle * .055);
          context.fill();
          context.rotate(Math.PI / 4);
        }
      }),
    ];
  }

  watchSecret(delta) {
    const { secret, cat } = this;
    if (!secret) return;
    const here = !secret.city || secret.city === this.city;
    // Con un despertador asoma como un reflejo, y se enciende cuando ya se puede coger, un poco antes de que suene.
    const left = this.loan && secret.city === this.loan.back ? this.loan.left : Infinity;
    const ripe = left < secretWake.ripe;
    // Empieza a verse a media pantalla y gana luz con cada paso.
    const distance = Math.hypot(cat.x - secret.x, cat.y - secret.y);
    const target = here || ripe ? Phaser.Math.Clamp((secretRange.far - distance) / (secretRange.far - secretRange.full), 0, 1) : 0;
    secret.glow += (target - secret.glow) * (this.reducedMotion ? 1 : Math.min(1, delta / 140));
    const { glow } = secret;
    const beat = this.reducedMotion ? 0 : Math.sin(this.time.now / 260);
    const coming = ripe ? 1 : left < secretWake.peek ? .2 + .35 * (1 - left / secretWake.peek) : 0;
    secret.art.setAlpha(Math.min(1, Math.max(glow * 1.7, coming)));
    secret.glint.setVisible(here && glow < .5);
    secret.halo.setPosition(secret.x, secret.art.y).setAlpha(Math.min(1, glow * 1.3)).setScale((.62 + .38 * glow + .05 * beat) / pieceScale);
    secret.rays.setPosition(secret.x, secret.art.y).setAlpha(glow * (.85 + .15 * beat)).setScale((.7 + .3 * glow) / pieceScale);
    if (!this.reducedMotion) secret.rays.angle += delta * .018;
    const near = target > .6;
    if (near && !secret.near) this.burst(secret.x, secret.y, ['chispa'], 5, { rise: 26, spread: 44, time: 620 });
    secret.near = near;
    // Los letreros que la taparían se apartan mientras brilla.
    const corner = this.corner();
    this.handlers.secretSpot(glow > .12 ? [(secret.x - corner.x) / this.view.width, (secret.y - corner.y) / this.view.height] : null);
    if (!(here || ripe) || Math.abs(cat.x - secret.x) > 39 || Math.abs(cat.y - secret.y) > 36) return;
    this.handlers.secretSpot(null);
    secret.halo.destroy();
    secret.rays.destroy();
    secret.glint.destroy();
    this.collect(secret, ['corazon', 'chispa', 'confeti-rosa', 'confeti-lila'], 18);
    this.secret = null;
    this.found = this.handlers.secret(this.level.id);
    const note = this.add.text(secret.x, secret.y - 30, `Escondida ${this.found.length}/${chapters.length}`, {
      fontFamily: 'Georgia, serif', fontStyle: 'bold', fontSize: `${17 * this.detail}px`, color: '#8a2a76', stroke: '#fff5fb', strokeThickness: 5 * this.detail,
    }).setOrigin(.5).setScale(1 / this.detail).setDepth(9);
    this.tweens.add({ targets: note, y: secret.y - 62, duration: 1700, ease: 'Sine.Out' });
    this.tweens.add({ targets: note, alpha: 0, delay: 1200, duration: 500, onComplete: () => note.destroy() });
    this.handlers.sound('tape');
  }

  float(art, y, offset) {
    const tween = this.reducedMotion ? undefined : this.tweens.add({
      targets: art, y: y - 6, duration: 720 + offset % 280,
      delay: offset % 340, yoyo: true, repeat: -1, ease: 'Sine.InOut',
    });
    return { art, tween };
  }

  paintCity() {
    this.showScenery();
    this.cameras.main.setBackgroundColor(cities[this.city].sky);
    this.surfaces.forEach(platform => this.paintPlatform(platform));
    this.clocks.forEach(clock => this.paintClock(clock, clock === this.clock));
    this.paintDoor();
    this.handlers.city(this.city);
  }

  // Una pieza suelta que sale volando y se apaga.
  fly(name, x, y, { rise = 60, spread = 60, time = 760, scale = 1, wait = 0 } = {}) {
    if (this.reducedMotion) return;
    const art = this.piece(x, y, name, scale).setDepth(8).setAngle(Phaser.Math.Between(-40, 40));
    const side = Phaser.Math.FloatBetween(-spread, spread);
    const up = rise * Phaser.Math.FloatBetween(.55, 1.15);
    const flight = { t: 0 };
    art.setVisible(!wait);
    this.tweens.add({
      targets: flight, t: 1, duration: time * Phaser.Math.FloatBetween(.8, 1.25), delay: wait,
      onStart: () => art.setVisible(true),
      onUpdate: () => {
        const { t } = flight;
        art.setPosition(x + side * (1 - (1 - t) ** 2), y - up * 4 * t * (1 - t) - up * .35 * t + 90 * t ** 3);
        art.angle += side * .07;
        art.setAlpha(Math.min(1, (1 - t) * 2.4));
      },
      onComplete: () => art.destroy(),
    });
  }

  burst(x, y, names, count, options) {
    for (let i = 0; i < count; i++) this.fly(names[i % names.length], x, y, options);
  }

  // El dibujo de los gestos tiene otro tamaño que el de correr.
  fitPortrait() {
    const scale = 112 / this.portrait.frame.width;
    this.portrait.setScale(scale * (2 - this.pose.stretch), scale * this.pose.stretch);
    this.wearCostume();
  }

  // Solo se descargan los dibujos del disfraz que lleva puesto.
  queueCostume(id) {
    const { pieces, sheets = {} } = costumes[id];
    this.asked.add(id);
    for (const [part, { file }] of Object.entries(pieces)) this.load.image(`disfraz-${id}-${part}`, `./assets/${file}.webp`);
    for (const [sheet, file] of Object.entries(sheets)) {
      const [frameWidth, frameHeight] = sheet === 'copito' ? [336, 228] : [252, 171];
      this.load.spritesheet(`disfraz-${id}-${sheet}`, `./assets/${file}.webp`, { frameWidth, frameHeight });
    }
  }

  hasCostume(id) {
    const { pieces, sheets = {} } = costumes[id];
    if (Object.keys({ ...pieces, ...sheets }).every(part => this.textures.exists(`disfraz-${id}-${part}`))) return true;
    if (!this.asked.has(id)) {
      const waiting = this.load.isLoading();
      if (!waiting) this.queueCostume(id);
      this.load.off('complete', this.wearCostume, this).once('complete', this.wearCostume, this);
      if (!waiting) this.load.start();
    }
    return false;
  }

  // El disfraz sigue a Copito en cada postura: unas piezas acompañan su cabeza, otras su lomo, y otra puede cubrirle el cuerpo.
  wearCostume() {
    const { portrait, costumeParts } = this;
    const id = this.handlers.costume();
    const costume = costumes[id];
    const shown = Boolean(costume) && portrait.visible && this.hasCostume(id);
    for (const [part, art] of Object.entries(costumeParts)) art.setVisible(shown && Boolean(part === 'cuerpo' ? costume.sheets : costume.pieces[part]));
    if (!shown) return;
    const { width, height: tall, name } = portrait.frame;
    const sheet = portrait.texture.key;
    const eye = eyes[sheet]?.[name] ?? eyes.copito[0];
    const [spine, slope] = backs[sheet]?.[name] ?? backs.copito[0];
    const side = portrait.flipX ? -1 : 1;
    const size = width / 336; // Los gestos están dibujados más pequeños.
    const body = this.cat.body;
    const grounded = body.blocked.down || body.touching.down || !body.enable;
    for (const [part, { width: wide, origin, from, back, angle }] of Object.entries(costume.pieces)) {
      const [x, y] = back ? [166 * size, spine] : eye;
      const layer = costumeParts[part].setTexture(`disfraz-${id}-${part}`);
      const scale = wide * size / layer.frame.width;
      const lean = angle && !this.reducedMotion ? angle(body.velocity, grounded, this.time.now) : 0;
      this.sway[part] += (lean - this.sway[part]) * .16;
      layer.setOrigin(side > 0 ? origin[0] : 1 - origin[0], origin[1]).setFlipX(portrait.flipX)
        .setPosition(portrait.x + side * (x + from[0] * size - width / 2) * portrait.scaleX, portrait.y + (y + from[1] * size - tall * portrait.originY) * portrait.scaleY)
        .setScale(portrait.scaleX * scale, portrait.scaleY * scale)
        .setAngle((this.sway[part] + (back ? slope : 0)) * side);
    }
    if (costume.sheets) {
      costumeParts.cuerpo.setTexture(`disfraz-${id}-${sheet}`, name).setOrigin(portrait.originX, portrait.originY)
        .setFlipX(portrait.flipX).setPosition(portrait.x, portrait.y).setScale(portrait.scaleX, portrait.scaleY);
    }
  }

  // Se estira al saltar y se encoge al caer.
  squash(stretch, duration) {
    if (this.reducedMotion) return;
    this.tweens.killTweensOf(this.pose);
    this.pose.stretch = stretch;
    this.tweens.add({ targets: this.pose, stretch: 1, duration, ease: 'Sine.Out' });
  }

  // Los gestos se piden al empezar a jugar, para no retrasar la entrada.
  loadGestures() {
    if (this.reducedMotion || this.textures.exists('gestos')) return;
    if (this.load.isLoading()) {
      this.load.once('complete', this.loadGestures, this);
      return;
    }
    this.load.spritesheet('gestos', './assets/copito-gestos.webp', { frameWidth: 252, frameHeight: 171 });
    this.load.once('filecomplete-spritesheet-gestos', () => {
      const create = (key, frames, frameRate, repeat = 0) => this.anims.create({
        key, frames: this.anims.generateFrameNumbers('gestos', { frames }), frameRate, repeat,
      });
      create('respira', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 7, 1);
      create('parpadea', [10, 11, 10, 0, 0], 15);
      create('oreja', [12, 13, 0, 12, 13, 0, 0], 13);
      create('mira', [14, 15, 16, 16, 16, 16, 16, 17, 16, 16, 16, 16, 15, 14], 9);
    });
    this.load.start();
  }

  // Quieto, respira y mueve la cola; de vez en cuando parpadea, mueve la oreja o mira al cielo.
  rest() {
    const { anims } = this.portrait;
    if (anims.isPlaying && anims.getName() !== 'copito-run') return;
    if (!this.anims.exists('mira')) {
      anims.stop();
      this.portrait.setTexture('copito', 0);
      return;
    }
    const breathed = anims.getName() === 'respira';
    this.portrait.play(breathed ? Phaser.Utils.Array.GetRandom(gestures) : 'respira');
  }

  // La cinta sube sobre Copito, que salta de alegría delante de la puerta abierta.
  // La última cinta enciende además un 11:11 en el cielo.
  celebrate(finale = false) {
    if (this.reducedMotion) return Promise.resolve();
    const { x, y } = this.door;
    const foot = this.cat.y + catHeight / 2;
    this.tweens.resumeAll();
    this.portrait.anims.stop();
    this.portrait.setTexture('copito', 0);
    this.fitPortrait();
    this.handlers.sound('win');
    this.door.plate.setVisible(false);
    this.door.label.setVisible(false);
    const tape = this.piece(this.cat.x, foot - 40, 'cinta', .4).setDepth(9);
    this.tweens.add({ targets: tape, y: foot - 128, scale: 1.25 / pieceScale, duration: 620, ease: 'Back.Out' });
    this.tweens.add({ targets: tape, angle: { from: -14, to: 14 }, duration: 330, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.tweens.add({
      targets: this.portrait, y: foot - 40, duration: 235, delay: 120, yoyo: true, repeat: 2, repeatDelay: 70, ease: 'Quad.Out',
      onStart: () => this.portrait.setFrame(6), onYoyo: () => this.portrait.setFrame(7), onRepeat: () => this.portrait.setFrame(6),
      onUpdate: () => {
        this.paws.setVisible(this.portrait.y > foot - 4);
        this.wearCostume();
      },
      onComplete: () => this.portrait.setFrame(0),
    });
    if (finale) this.lightSky(x);
    for (let i = 0; i < 48; i++) {
      const wait = i < 24 ? i * 14 : 640 + (i - 24) * 16;
      this.fly(confetti[i % confetti.length], x + Phaser.Math.Between(-18, 18), y - 66, { rise: 122, spread: 180, time: 1300, scale: i % 7 > 3 ? 1.35 : 1.1, wait });
    }
    return new Promise(resolve => {
      const end = this.time.delayedCall(finale ? 4200 : 2100, () => this.celebration?.());
      this.celebration = () => {
        this.celebration = null;
        end.remove();
        this.tweens.pauseAll();
        resolve();
      };
    });
  }

  lightSky(x) {
    const right = this.level.width - this.view.width / 2;
    const middle = Math.min(right, Math.max(this.view.width / 2, x));
    const signs = [[16, '#ff7cc0', .16], [9, '#ff7cc0', .4], [3, '#ff9fd2', 1]].map(([thick, color, alpha]) => {
      const sign = this.add.text(middle, 168, '11:11', { fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#fff4fb', stroke: color, padding: { x: 24, y: 12 } }).setOrigin(.5).setDepth(5.5);
      this.sharpen(sign, 92);
      return sign.setStroke(color, thick * this.detail).setAlpha(0).setData('glow', alpha);
    });
    for (const sign of signs) {
      const glow = sign.getData('glow');
      this.tweens.chain({ targets: sign, tweens: [
        { alpha: glow, duration: 90, delay: 500 }, { alpha: glow * .3, duration: 160 }, { alpha: glow, duration: 260, ease: 'Sine.Out' },
      ] });
    }
    for (let burst = 0; burst < 7; burst++) {
      const at = middle + (burst % 2 ? 1 : -1) * (70 + burst * 28);
      for (let i = 0; i < 9; i++) this.fly(i % 3 ? 'chispa' : i % 2 ? 'corazon' : 'escondida', at, 120 + (burst * 47) % 110, { rise: 52, spread: 90, time: 1100, scale: i % 3 ? 1.3 : i % 2 ? 1.2 : .5, wait: 900 + burst * 330 });
    }
  }

  setRunning(running) {
    this.running = running;
    if (running) {
      // El primer segundo no cuenta: aún se están preparando los dibujos.
      this.pacedAt = this.time.now + 1000;
      this.frames = 0;
      this.physics.world.resume();
      this.tweens.resumeAll();
      this.portrait.anims.resume();
      this.loadGestures();
    } else {
      this.portrait.anims.pause();
      this.cat.body.setVelocity(0, this.cat.body.velocity.y);
      this.physics.world.pause();
      this.tweens.pauseAll();
    }
  }

  saveRun() {
    this.handlers.record({
      chapter: this.level.id,
      clock: this.level.clocks.indexOf(this.checkpoint),
      city: this.loan?.back ?? this.city,
      lives: this.lives,
      sparks: [...this.collectedSparks],
      tapeTaken: this.tapeTaken,
      elapsed: Math.round(this.elapsed),
    });
  }

  shift() {
    if (!this.running || this.rescuing) return;
    if (!this.clock || !this.cat.body.blocked.down) {
      this.handlers.message('Acércate a un reloj y pisa su plataforma para cambiar de ciudad.');
      return;
    }
    const { seconds } = this.clock;
    // Tocar un despertador con la cuenta en marcha la vuelve a empezar.
    const again = Boolean(seconds && this.loan);
    const back = again ? this.loan.back : this.city;
    this.endLoan();
    if (seconds) this.lend(seconds, back);
    if (again) this.handlers.sound('shift');
    else this.swapCity();
    this.saveRun();
    this.handlers.message(this.loan
      ? `Tienes ${seconds} segundos en ${cities[this.city].name}. Después vuelves a ${cities[back].name}.`
      : `Estás en ${cities[this.city].name}. Sigue las plataformas que acaban de aparecer.`);
  }

  swapCity() {
    this.city = this.city === 'miami' ? 'barcelona' : 'miami';
    this.paintCity();
    this.surfaces.forEach(platform => platform.city && platform.neon === undefined && this.appear(platform));
    if (!this.reducedMotion) {
      const { tint } = cities[this.city];
      this.cameras.main.flash(260, tint >> 16, (tint >> 8) & 255, tint & 255, true);
    }
    this.handlers.sound('shift');
  }

  // Un despertador presta la otra ciudad unos segundos. La cuenta atrás acompaña a Copito.
  lend(seconds, back) {
    const total = seconds * 1000;
    const ring = this.add.graphics().setDepth(9);
    const label = this.add.text(0, 0, String(seconds), { fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#7a2a66' }).setOrigin(.5).setDepth(9);
    this.sharpen(label, 19);
    this.loan = { back, total, left: total, shown: seconds, ring, label };
  }

  endLoan() {
    this.loan?.ring.destroy();
    this.loan?.label.destroy();
    this.loan = null;
  }

  runLoan(delta) {
    const { loan, cat } = this;
    if (!loan) return;
    loan.left -= delta;
    if (loan.left <= 0) {
      this.endLoan();
      this.swapCity();
      this.saveRun();
      this.handlers.message(`Has vuelto a ${cities[this.city].name}.`);
      // Si una plataforma aparece donde está Copito, lo deja encima.
      const under = this.surfaces.find(({ x, y, width, surface }) => surface.body.enable &&
        Math.abs(cat.x - x - width / 2) < (width + catWidth) / 2 && cat.y + catHeight / 2 > y && cat.y - catHeight / 2 < y + 18);
      if (under) cat.body.reset(cat.x, under.y - catHeight / 2 - 1);
      return;
    }
    const seconds = Math.ceil(loan.left / 1000);
    if (seconds !== loan.shown) {
      loan.shown = seconds;
      loan.label.setText(String(seconds));
      this.handlers.sound('tick');
    }
    const hurry = loan.left < 1000;
    const x = cat.x;
    const y = Math.max(cat.y - 74, this.corner().y + 28);
    const { ring, label } = loan;
    label.setPosition(x, y);
    ring.clear();
    ring.fillStyle(0xfff6fb, .95).fillCircle(x, y, 17);
    ring.lineStyle(5, 0xe9cfe6, 1).strokeCircle(x, y, 17);
    ring.lineStyle(5, hurry ? 0xe0457f : 0xf08cc4, 1);
    ring.beginPath();
    ring.arc(x, y, 17, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * loan.left / loan.total);
    ring.strokePath();
    ring.lineStyle(1.3, 0x7a2a66, .8).strokeCircle(x, y, 20);
    // En el último segundo asoman las plataformas de la ciudad que vuelve.
    if (!hurry) return;
    for (const { city, skin, neon } of this.surfaces) {
      if (city === loan.back && neon === undefined) skin.setVisible(true).setAlpha(.25 + .4 * (1 - loan.left / 1000));
    }
  }

  // La repisa sobre la que está Copito. Se recuerda la última firme, para poder volver a ella.
  remember(foot) {
    const { cat } = this;
    const platform = this.surfaces.find(({ width, surface }) => surface.body.enable &&
      Math.abs(cat.x - surface.x) < (width + catWidth) / 2 && Math.abs(foot - surface.y + surface.height / 2) < 4);
    if (!platform) return;
    this.stand = platform;
    const firm = !platform.fragile && !platform.bounce && !platform.travel && !platform.rise && platform.neon === undefined;
    if (!firm || this.loan) return;
    const edge = Math.min(platform.width / 2, catWidth / 2 + 6);
    this.safe = { platform, x: Phaser.Math.Clamp(cat.x, platform.x + edge, platform.x + platform.width - edge) };
  }

  // Lo que conviene saber del salto que no sale: mira de dónde parte Copito y qué tiene delante.
  advice() {
    const { stand, city } = this;
    if (!stand) return 'edge';
    const ahead = this.surfaces.filter(platform => platform !== stand && platform.x > stand.x && (!platform.city || platform.city === city))
      .sort((a, b) => a.x - b.x)[0];
    const end = stand.x + stand.width + stand.travel;
    if (!ahead || ahead.x - end > 330) return 'clock';
    if (this.winds.some(({ x, width }) => x < ahead.x && x + width > end)) return 'wind';
    for (const platform of [ahead, stand]) {
      if (platform.neon !== undefined) return 'neon';
      if (platform.travel) return 'ferry';
      if (platform.rise) return 'lift';
      if (platform.bounce) return 'bounce';
      if (platform.fragile) return 'fragile';
    }
    return this.shortened ? 'hold' : 'edge';
  }

  // Una nube recoge a Copito y lo deja en la última repisa firme, sin gastar vida.
  rescue() {
    const { safe, cat } = this;
    if (!safe) return false;
    if (this.loan) {
      this.endLoan();
      this.swapCity();
    }
    const { platform, x } = safe;
    if (platform.city && platform.city !== this.city) return false;
    const y = platform.y - catHeight / 2 - 1;
    const land = () => {
      this.rescuing = false;
      cat.body.enable = true;
      cat.body.reset(x, y);
      this.mendFragile();
    };
    this.jumpUntil = this.groundAt = -Infinity;
    this.fallSpeed = 0;
    this.cut = false;
    this.handlers.clockPosition(null);
    this.handlers.sound('cloud');
    if (this.reducedMotion) {
      land();
      return true;
    }
    this.rescuing = true;
    cat.body.enable = false;
    const from = { x: cat.x, y: height + this.below + 40 };
    const top = Math.min(y - 70, 250);
    const cloud = this.add.image(from.x, from.y, this.cloudArt()).setScale(1 / pieceScale).setDepth(6.8);
    this.portrait.anims.stop();
    this.portrait.setTexture('copito', 0);
    const trip = { t: 0 };
    this.tweens.add({
      targets: trip, t: 1, duration: 1150, ease: 'Sine.InOut',
      onUpdate: () => {
        const { t } = trip;
        cat.setPosition(Phaser.Math.Linear(from.x, x, Math.min(1, t * 1.15)), (1 - t) ** 2 * from.y + 2 * t * (1 - t) * top + t * t * y);
        cloud.setPosition(cat.x, cat.y + 25);
        this.portrait.setFlipX(from.x > x);
      },
      onComplete: () => {
        land();
        this.burst(x, y + 14, ['polvo', 'chispa', 'polvo'], 7, { rise: 12, spread: 54, time: 520 });
        this.tweens.add({ targets: cloud, alpha: 0, y: cloud.y + 16, scaleX: 1.35 / pieceScale, duration: 380, onComplete: () => cloud.destroy() });
      },
    });
    return true;
  }

  cloudArt() {
    if (this.textures.exists('nube')) return 'nube';
    const canvas = this.textures.createCanvas('nube', 104 * pieceScale, 46 * pieceScale);
    const { context } = canvas;
    context.scale(pieceScale, pieceScale);
    const puffs = [[22, 27, 14], [40, 19, 15], [62, 18, 16], [82, 27, 14], [52, 30, 14]];
    const shape = grow => {
      context.beginPath();
      for (const [x, y, r] of puffs) {
        context.moveTo(x + r + grow, y);
        context.arc(x, y, r + grow, 0, 2 * Math.PI);
      }
      context.fill();
    };
    context.fillStyle = '#9a6bb0';
    shape(1.8);
    const light = context.createLinearGradient(0, 4, 0, 44);
    light.addColorStop(0, '#ffffff');
    light.addColorStop(.55, '#ffe6f5');
    light.addColorStop(1, '#d9c4f7');
    context.fillStyle = light;
    shape(0);
    canvas.refresh();
    return 'nube';
  }

  mendFragile() {
    for (const platform of this.fragile) {
      platform.skin.x = platform.x;
      platform.crumbling = 0;
      platform.missing = 0;
      this.paintPlatform(platform);
    }
  }

  // Al caer se cuenta el sitio. Si se repite, Copito da un consejo y después manda una nube.
  fallDown() {
    const spot = this.stand ? this.surfaces.indexOf(this.stand) : -1;
    const falls = (this.falls.get(spot) ?? 0) + 1;
    this.falls.set(spot, falls);
    const advice = this.advice();
    if (falls >= rescue.from && falls < rescue.from + rescue.times && this.rescue()) {
      this.handlers.sound('fall');
      this.handlers.message('Copito vuelve en su nube.');
      this.handlers.tip(advice, true);
      return;
    }
    this.loseLife();
    if (this.lives && (falls >= rescue.tip || advice === 'hold')) this.handlers.tip(advice);
  }

  loseLife() {
    this.lives -= 1;
    this.handlers.lives(this.lives);
    this.handlers.sound('fall');
    if (!this.lives) {
      this.setRunning(false);
      this.handlers.gameOver();
      return;
    }
    this.respawn();
    this.saveRun();
  }

  respawn() {
    const [x, y] = this.checkpoint;
    if (this.loan) {
      this.endLoan();
      this.swapCity();
    }
    this.cat.body.reset(x, y - catHeight / 2 - 1);
    this.cameraTarget.x = x;
    this.cameras.main.centerOn(x, height / 2);
    this.jumpUntil = -Infinity;
    this.groundAt = -Infinity;
    this.fallSpeed = 0;
    this.cut = false;
    this.mendFragile();
    const place = this.checkpoint === spawn ? 'al inicio' : 'al último reloj';
    this.handlers.message(`Vuelves ${place}. ${this.lives === 1 ? 'Te queda una vida.' : `Te quedan ${this.lives} vidas.`}`);
  }

  collect(item, names = item === this.tape ? confetti : ['chispa'], count = item === this.tape ? 14 : 7) {
    this.burst(item.art.x, item.art.y, names, count, { rise: 46, spread: 58, time: 620 });
    item.tween?.stop();
    item.art.destroy();
  }

  update(time, delta) {
    if (!this.running) return;
    const { cat, handlers } = this;
    this.elapsed += delta;
    handlers.clock(this.elapsed);
    if (this.rescuing) {
      handlers.takeJump();
      this.cameraTarget.x = cat.x;
      this.moveScenery();
      this.updateTerrain(delta, -1, false);
      this.paws.setVisible(false);
      this.portrait.setPosition(cat.x, cat.y + catHeight / 2);
      this.fitPortrait();
      return;
    }
    const { body } = cat;
    const grounded = body.blocked.down;
    const direction = Number(handlers.held('right')) - Number(handlers.held('left'));
    // En el suelo, el viento solo frena o ayuda al andar: quieto, Copito aguanta.
    const gust = this.blowWinds(delta) * (grounded ? (direction ? .4 : 0) : 1);
    body.setVelocityX(direction * speed + gust);
    if (grounded) this.groundAt = time;
    const jump = handlers.takeJump();
    if (jump) {
      this.jumpUntil = time + 125;
      this.jumpKind = jump;
    }
    if (time <= this.jumpUntil && time - this.groundAt < 95) {
      body.setVelocityY(-jumpSpeed);
      this.jumpUntil = -Infinity;
      this.groundAt = -Infinity;
      this.squash(1.1, 260);
      handlers.sound('jump');
      this.jumpedAt = time;
      // Un clic de teclado o de lector de pantalla no se puede mantener: salta entero.
      this.cut = this.jumpKind === 'press';
      this.shortened = false;
    } else if (this.cut && time - this.jumpedAt >= shortJump.after) {
      if (body.velocity.y >= -shortJump.speed) this.cut = false;
      else if (!handlers.held('jump')) {
        body.setVelocityY(-shortJump.speed);
        this.cut = false;
        this.shortened = true;
      }
    }

    if (cat.y > height + this.below + 95) {
      this.fallDown();
      return;
    }
    const foot = cat.y + catHeight / 2;
    const springy = grounded && this.surfaces.find(platform => platform.bounce && platform.surface.body.enable && Math.abs(foot - platform.y) < 2 &&
      cat.x + catWidth / 2 > platform.x && cat.x - catWidth / 2 < platform.x + platform.width);
    if (grounded) this.remember(foot);
    if (springy) this.spring(springy);
    this.updateTerrain(delta, foot, grounded);
    this.cameraTarget.x = cat.x;
    this.moveScenery();
    this.paws.setPosition(cat.x, foot).setVisible(grounded);
    this.portrait.setPosition(cat.x, foot);
    if (direction) this.portrait.setFlipX(direction < 0);
    if (grounded && this.fallSpeed > 260) {
      this.squash(.86, 210);
      for (const side of [-19, 19]) this.fly('polvo', cat.x + side, foot - 3, { rise: 7, spread: 15, time: 380 });
    }
    this.fallSpeed = grounded ? 0 : body.velocity.y;
    if (grounded && direction && !this.reducedMotion) {
      this.portrait.play('copito-run', true);
    } else if (grounded && !this.reducedMotion) {
      this.rest();
    } else {
      this.portrait.anims.stop();
      this.portrait.setTexture('copito', grounded || this.reducedMotion ? 0 : body.velocity.y < 0 ? 6 : 7);
    }
    this.fitPortrait();

    const clock = grounded
      ? this.clocks.find(item => Math.abs(cat.x - item.x) < 48 && Math.abs(foot - item.y) < 16)
      : null;
    if (clock !== this.clock) {
      if (this.clock) this.paintClock(this.clock, false);
      this.clock = clock;
      if (clock) {
        this.paintClock(clock, true);
        if (clock.x !== this.checkpoint[0]) {
          this.checkpoint = this.level.clocks.find(([x]) => x === clock.x);
          this.saveRun();
          handlers.clockHint();
        }
      }
    }

    const corner = this.corner();
    handlers.clockPosition(clock && {
      x: 100 * (clock.x + 82 - corner.x) / this.view.width,
      y: 100 * (clock.y - 89 - corner.y) / this.view.height,
    });
    if (time > this.pacedAt) this.frames += 1;
    if (time - this.pacedAt > 2000) {
      handlers.pace(1000 * this.frames / (time - this.pacedAt));
      this.pacedAt = time;
      this.frames = 0;
    }
    this.runLoan(delta);
    this.watchSecret(delta);
    // Con cinco escondidas o más, Copito deja un rastro de estrellas.
    if (this.found.length >= trailFrom && (direction || !grounded) && time > this.trail) {
      this.trail = time + 55;
      this.fly(Phaser.Utils.Array.GetRandom(['chispa', 'chispa', 'corazon']), cat.x - (this.portrait.flipX ? -22 : 22), foot - 14, { rise: 14, spread: 18, time: 640, scale: .85 });
    }
    const overlaps = item => Math.abs(cat.x - item.art.x) < 39 && Math.abs(cat.y - item.art.y) < 36;
    this.sparks = this.sparks.filter(spark => {
      if (!overlaps(spark)) return true;
      this.collect(spark);
      this.collectedSparks.add(spark.id);
      this.score += 1;
      this.saveRun();
      handlers.score(this.score);
      handlers.sound('spark');
      return false;
    });
    if (this.tape && overlaps(this.tape)) {
      this.tapeTaken = true;
      this.collect(this.tape);
      this.tape = null;
      this.saveRun();
      this.paintDoor();
      handlers.tape();
      handlers.sound('tape');
    }
    if (grounded && Math.abs(cat.x - this.door.x) < 26 && Math.abs(foot - this.door.y) < 12) {
      if (this.tapeTaken) {
        this.setRunning(false);
        handlers.finish(this.score, this.elapsed);
      } else {
        handlers.message('Falta la cinta de este recorrido.');
      }
    }
  }
}
