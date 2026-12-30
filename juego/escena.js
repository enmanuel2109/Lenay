import { chapters, cities } from './niveles.js?v=98ffe139c935';

const Phaser = window.Phaser;
export const height = 520;
export const startingLives = 7;
const speed = 264;
const jumpSpeed = 560;
const catWidth = 52;
const catHeight = 32;
const spawn = [89, 440];
const crumbleDelay = 690;
const rebuildDelay = 2200;

function star(graphics, x, y, radius) {
  graphics.beginPath();
  graphics.moveTo(x, y - radius);
  for (let point = 1; point < 8; point++) {
    const angle = point * Math.PI / 4 - Math.PI / 2;
    const length = point % 2 ? radius * .32 : radius;
    graphics.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
  }
  graphics.closePath();
  graphics.fillPath();
}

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
    this.level = chapters[index];
    this.resumed = resume?.chapter === this.level.id;
    this.city = Object.hasOwn(cities, resume?.city) ? resume.city : this.level.city;
    this.checkpoint = Number.isInteger(resume?.clock) ? this.level.clocks[resume.clock] ?? spawn : spawn;
    this.lives = Number.isInteger(resume?.lives) && resume.lives > 0 && resume.lives <= startingLives ? resume.lives : startingLives;
    this.tapeTaken = resume?.tapeTaken === true;
    const sparks = Array.isArray(resume?.sparks) ? resume.sparks : [];
    this.collectedSparks = new Set(sparks.filter(id => Number.isInteger(id) && id >= 0 && id < this.level.sparks.length));
    this.score = this.collectedSparks.size;
    this.clock = null;
    this.jumpUntil = -Infinity;
    this.groundAt = -Infinity;
    this.running = false;
    this.assetsFailed = false;
  }

  preload() {
    this.load.on('loaderror', this.onLoadError, this);
    this.load.image('miami', './assets/miami.webp');
    this.load.image('barcelona', './assets/barcelona.webp');
    this.load.spritesheet('copito', './assets/copito-3x.webp', { frameWidth: 336, frameHeight: 228 });
  }

  onLoadError() {
    this.assetsFailed = true;
  }

  create() {
    this.load.off('loaderror', this.onLoadError, this);
    if (this.assetsFailed || !this.textures.exists('copito')) {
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
    const camera = this.cameras.main;
    this.physics.world.setBounds(0, 0, this.level.width, height + 200, true, true, true, false);
    this.scenery = this.add.image(0, 0, this.city).setOrigin(.5, 0).setScrollFactor(0).setDepth(-10);
    this.platforms = this.physics.add.staticGroup();
    this.ferries = this.physics.add.group({ allowGravity: false, immovable: true, frictionX: 1 });
    this.surfaces = this.level.platforms.map(data => this.buildPlatform(...data));
    this.moving = this.surfaces.filter(platform => platform.travel);
    this.fragile = this.surfaces.filter(platform => platform.fragile);
    this.clocks = this.level.clocks.map(([x, y]) => this.buildClock(x, y));
    this.door = this.buildDoor(...this.level.exit);
    this.sparks = this.level.sparks.flatMap(([x, y], id) => this.collectedSparks.has(id) ? [] : [{ ...this.buildSpark(x, y), id }]);
    this.tape = this.tapeTaken ? null : this.buildTape(...this.level.tape);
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
    this.portrait = this.add.sprite(x, y, 'copito').setOrigin(.5, 72 / 76).setScale(1 / 3).setDepth(7);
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
    this.sharpen(this.door.label, 12, 5);
    this.clocks.forEach(({ label }) => this.sharpen(label, 17, 7));
    this.loadSharpCities();
    this.surfaces.forEach(platform => this.paintPlatform(platform));
    this.resizeScenery();
  }

  // Escribe el cartel a tamaño real y lo reduce, para que las letras salgan nítidas.
  sharpen(label, size, side) {
    label.setFontSize(size * this.detail).setPadding(side * this.detail, 3 * this.detail).setScale(1 / this.detail);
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

  buildPlatform(x, y, width, city, { travel = 0, pace = 0, fragile = false } = {}) {
    const thickness = y >= 425 ? height - y + 5 : 20;
    const surface = this.add.rectangle(x + width / 2, y + thickness / 2, width, thickness).setVisible(false);
    const group = travel ? this.ferries : this.platforms;
    group.add(surface);
    if (travel) {
      const rail = this.add.graphics().setDepth(0);
      rail.lineStyle(2, 0x56364b, .44);
      rail.lineBetween(surface.x, y + 16, surface.x + travel, y + 16);
      rail.fillStyle(0xffe6a3, .92).fillCircle(surface.x, y + 16, 5);
      rail.fillCircle(surface.x + travel, y + 16, 5);
    }
    return {
      x, y, width, thickness, city, surface, travel, pace, direction: 1, fragile,
      crumbling: 0, missing: 0, art: this.add.graphics().setDepth(1),
    };
  }

  updateTerrain(delta, foot, grounded) {
    for (const platform of this.moving) {
      const { surface, x, width, travel, pace } = platform;
      const position = surface.x - x - width / 2;
      platform.art.x = position;
      if (!surface.body.enable) continue;
      if (position >= travel) platform.direction = -1;
      else if (position <= 0) platform.direction = 1;
      surface.body.setVelocityX(platform.direction * pace);
    }

    for (const platform of this.fragile) {
      const { x, y, width, missing, crumbling } = platform;
      if (missing > 0) {
        platform.missing = Math.max(0, missing - delta);
        if (!platform.missing) this.paintPlatform(platform);
      } else if (crumbling > 0) {
        platform.crumbling = Math.max(0, crumbling - delta);
        if (!platform.crumbling) {
          platform.missing = rebuildDelay;
          this.paintPlatform(platform);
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
    const { city, x, y, width, art, surface } = platform;
    const thickness = platform.thickness + (y >= 425 ? this.below : 0);
    const active = (!city || city === this.city) && !platform.missing;
    surface.body.enable = active;
    const palette = cities[city ?? this.city];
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

    art.fillStyle(palette.ink, .22).fillRoundedRect(x + 2, y + 5, width, thickness + 4, 5);
    art.fillStyle(palette.deck).fillRoundedRect(x, y, width, thickness, 5);
    art.lineStyle(2, palette.ink, .75).strokeRoundedRect(x + 1, y + 1, width - 2, thickness - 2, 5);
    art.fillStyle(palette.edge).fillRoundedRect(x + 1, y + 1, width - 2, 6, 3);
    art.lineStyle(1, palette.edge, .32);
    for (let mark = x + 10; mark < x + width - 6; mark += 15) {
      art.lineBetween(mark, y + 10, mark - 4, y + 16);
    }
    if (platform.fragile) {
      art.lineStyle(2, platform.crumbling ? 0xffe19a : palette.ink, .95);
      for (let mark = x + 23; mark < x + width - 8; mark += 30) {
        art.beginPath();
        art.moveTo(mark, y + 4);
        art.lineTo(mark - 5, y + 10);
        art.lineTo(mark + 1, y + 13);
        art.lineTo(mark - 3, y + thickness - 2);
        art.strokePath();
      }
    }
    if (!city) {
      art.fillStyle(0xfff3cf, .85);
      for (let mark = x + 15; mark < x + width - 11; mark += 25) {
        art.fillCircle(mark, y + 12, 1.6);
      }
    }
  }

  buildClock(x, y) {
    const art = this.add.graphics().setDepth(2);
    const label = this.add.text(x, y - 66, '11:11', {
      fontFamily: 'Georgia, serif', fontSize: '17px', fontStyle: 'bold', color: '#663f5d',
      backgroundColor: '#fff3d4', padding: { x: 7, y: 3 },
    }).setOrigin(.5).setDepth(3);
    return { x, y, art, label };
  }

  paintClock(clock, near) {
    const { x, y, art, label } = clock;
    art.clear();
    art.fillStyle(0x463143, .17).fillEllipse(x, y, 65, 12);
    art.fillStyle(near ? 0xf6d66b : 0xe7bd87).fillRoundedRect(x - 5, y - 48, 10, 48, 3);
    if (near) art.fillStyle(0xffeaaa, .65).fillCircle(x, y - 52, 33);
    art.fillStyle(0xfff5dc).fillCircle(x, y - 52, 25);
    art.lineStyle(2, 0x77495f).strokeCircle(x, y - 52, 24);
    art.lineStyle(1, 0x997470, .45).strokeCircle(x, y - 52, 19);
    art.fillStyle(0x87516d).fillCircle(x, y - 52, 2.7);
    art.lineStyle(2, 0x87516d).lineBetween(x, y - 52, x - 7, y - 62);
    art.lineBetween(x, y - 52, x + 5, y - 65);
    label.setY(y - 29).setVisible(!near);
  }

  buildDoor(x, y) {
    const art = this.add.graphics().setDepth(2);
    const label = this.add.text(x, y - 96, 'CUARTO', {
      fontFamily: 'Inter, Arial, sans-serif', fontSize: '12px', fontStyle: 'bold',
      color: '#41243b', backgroundColor: '#fff3df', padding: { x: 5, y: 3 },
    }).setOrigin(.5).setDepth(3);
    return { x, y, art, label };
  }

  paintDoor() {
    const { x, y, art } = this.door;
    art.clear();
    art.fillStyle(0x452a48, .3).fillEllipse(x + 2, y, 88, 14);
    art.fillStyle(0x643a55).fillRoundedRect(x - 34, y - 82, 68, 87, { tl: 32, tr: 32, bl: 4, br: 4 });
    art.fillStyle(this.tapeTaken ? 0xffe7a5 : 0xc481a1)
      .fillRoundedRect(x - 27, y - 75, 54, 75, { tl: 24, tr: 24, bl: 2, br: 2 });
    art.lineStyle(1, 0x744359, .7).strokeRoundedRect(x - 20, y - 65, 40, 50, 14);
    art.fillStyle(0x683f53).fillCircle(x + 15, y - 31, 4);
  }

  buildSpark(x, y) {
    const art = this.add.graphics().setDepth(5);
    art.fillStyle(0x513744, .36);
    star(art, 0, 1, 17);
    art.fillStyle(0xfff1aa);
    star(art, 0, 0, 14);
    return this.float(art.setPosition(x, y), y, x);
  }

  buildTape(x, y) {
    const art = this.add.graphics().setDepth(5);
    art.fillStyle(0xffe6a3, .72).fillCircle(0, 0, 31);
    art.fillStyle(0x593449).fillRoundedRect(-24, -15, 48, 31, 4);
    art.fillStyle(0xf8cbad).fillRoundedRect(-21, -12, 42, 23, 3);
    art.fillStyle(0xa05674).fillRoundedRect(-15, -7, 30, 11, 5);
    art.fillStyle(0xffeacf).fillCircle(-8, -1.5, 4);
    art.fillCircle(8, -1.5, 4);
    art.fillStyle(0x593449).fillTriangle(-13, 11, 13, 11, 10, 6);
    return this.float(art.setPosition(x, y), y, 0);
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

  setRunning(running) {
    this.running = running;
    if (running) {
      // El primer segundo no cuenta: aún se están preparando los dibujos.
      this.pacedAt = this.time.now + 1000;
      this.frames = 0;
      this.physics.world.resume();
      this.tweens.resumeAll();
    } else {
      this.cat.body.setVelocity(0, this.cat.body.velocity.y);
      this.physics.world.pause();
      this.tweens.pauseAll();
    }
  }

  saveRun() {
    this.handlers.record({
      chapter: this.level.id,
      clock: this.level.clocks.indexOf(this.checkpoint),
      city: this.city,
      lives: this.lives,
      sparks: [...this.collectedSparks],
      tapeTaken: this.tapeTaken,
    });
  }

  shift() {
    if (!this.running) return;
    if (!this.clock || !this.cat.body.blocked.down) {
      this.handlers.message('Acércate a un reloj y pisa su plataforma para cambiar de ciudad.');
      return;
    }
    this.city = this.city === 'miami' ? 'barcelona' : 'miami';
    this.saveRun();
    this.paintCity();
    if (!this.reducedMotion) {
      const { tint } = cities[this.city];
      this.cameras.main.flash(260, tint >> 16, (tint >> 8) & 255, tint & 255, true);
    }
    this.handlers.message(`Estás en ${cities[this.city].name}. Sigue las plataformas que acaban de aparecer.`);
    this.handlers.sound('shift');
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
    this.cat.body.reset(x, y - catHeight / 2 - 1);
    this.cameraTarget.x = x;
    this.cameras.main.centerOn(x, height / 2);
    this.jumpUntil = -Infinity;
    this.groundAt = -Infinity;
    for (const platform of this.fragile) {
      platform.crumbling = 0;
      platform.missing = 0;
      this.paintPlatform(platform);
    }
    const place = this.checkpoint === spawn ? 'al inicio' : 'al último reloj';
    this.handlers.message(`Vuelves ${place}. ${this.lives === 1 ? 'Te queda una vida.' : `Te quedan ${this.lives} vidas.`}`);
  }

  collect(item) {
    item.tween?.stop();
    item.art.destroy();
  }

  update(time, delta) {
    if (!this.running) return;
    const { cat, handlers } = this;
    const { body } = cat;
    const grounded = body.blocked.down;
    const direction = Number(handlers.held('right')) - Number(handlers.held('left'));
    body.setVelocityX(direction * speed);
    if (grounded) this.groundAt = time;
    if (handlers.takeJump()) this.jumpUntil = time + 125;
    if (time <= this.jumpUntil && time - this.groundAt < 95) {
      body.setVelocityY(-jumpSpeed);
      this.jumpUntil = -Infinity;
      this.groundAt = -Infinity;
      handlers.sound('jump');
    }

    if (cat.y > height + this.below + 95) {
      this.loseLife();
      return;
    }
    const foot = cat.y + catHeight / 2;
    this.updateTerrain(delta, foot, grounded);
    this.cameraTarget.x = cat.x;
    this.moveScenery();
    this.paws.setPosition(cat.x, foot).setVisible(grounded);
    this.portrait.setPosition(cat.x, foot);
    if (direction) this.portrait.setFlipX(direction < 0);
    if (grounded && direction && !this.reducedMotion) {
      this.portrait.play('copito-run', true);
    } else {
      this.portrait.anims.stop();
      this.portrait.setFrame(grounded || this.reducedMotion ? 0 : body.velocity.y < 0 ? 6 : 7);
    }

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
          handlers.message('Toca el reloj 11:11 o pulsa X para cambiar de ciudad.');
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
        handlers.finish(this.score);
      } else {
        handlers.message('Falta la cinta de este recorrido.');
      }
    }
  }
}
