// El cielo de las 11:11: polvo de brillantina, estrellas fugaces, la constelación
// y el deseo que se deshace en luz. Todo se dibuja en un lienzo.
const TAU = Math.PI * 2;
const tints = ['#ffffff', '#ffd6f1', '#e3d4ff', '#ffeccb', '#d5e4ff'];
const random = (from, to) => from + Math.random() * (to - from);
const ease = t => 1 - (1 - t) ** 3;
const clamp = value => Math.min(1, Math.max(0, value));

// Coordenadas de «11:11» en una caja de 1 × 1. Once estrellas: ocho en los unos,
// dos en los puntos y una arriba, la última.
const ones = [.13, .345, .655, .87];
const keys = [
  ...ones.slice(0, 2).flatMap(x => [[x, .06], [x, .96]]),
  [.5, .34], [.5, .7],
  ...ones.slice(2).flatMap(x => [[x, .06], [x, .96]]),
  [.5, -.16],
];
const strokes = ones.flatMap(x => [[[x, .06], [x, .96]], [[x, .06], [x - .085, .25]]]);

export function createSky(canvas, flare, still) {
  const context = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let box = { x: 0, y: 0, width: 1, height: 1 };
  let lit = 0;
  let frame = 0;
  let started = 0;
  let last = 0;
  let slow = 0;
  let nextShooting = 2200;
  let ambient = [];
  let dust = [];
  let trace = [];
  let sparks = [];
  let shooting = [];
  let wish;

  const place = ([x, y]) => [box.x + x * box.width, box.y + y * box.height];

  function light(x, y, size, alpha = 1) {
    if (alpha <= .01 || size < 1) return;
    context.globalAlpha = Math.min(1, alpha);
    context.drawImage(flare, x - size / 2, y - size / 2, size, size);
  }

  function dot(x, y, radius, color, alpha) {
    if (alpha <= .01) return;
    context.globalAlpha = Math.min(1, alpha);
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, TAU);
    context.fill();
  }

  function layout() {
    const scale = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    const wide = width > height;
    const boxWidth = Math.min(width * (wide ? .42 : .82), height * (wide ? .5 : .52), 560);
    box = { width: boxWidth, height: boxWidth * .5, x: (width - boxWidth) / 2, y: Math.max(height * (wide ? .13 : .13), 34) };
    if (still && started) draw(started + 5000);
  }

  function fill() {
    const area = Math.sqrt(width * height) / 700;
    ambient = Array.from({ length: Math.round(46 * area) }, () => ({
      x: Math.random(), y: Math.random() ** 1.5 * .78, size: random(9, 30), phase: random(0, TAU), pace: random(.5, 1.5),
    }));
    dust = Array.from({ length: Math.round(120 * area) }, () => ({
      x: Math.random(), y: random(-.1, 1), fall: random(.012, .045), sway: random(.004, .018), phase: random(0, TAU),
      pace: random(1.2, 3.4), radius: random(.6, 1.9), tint: tints[Math.floor(random(0, tints.length))],
    }));
    trace = strokes.flatMap(([from, to]) => {
      const long = Math.hypot(to[0] - from[0], (to[1] - from[1]) * .5);
      return Array.from({ length: Math.round(long * 520) }, () => {
        const t = Math.random();
        const spread = (Math.random() + Math.random() - 1) * .03;
        return {
          x: from[0] + (to[0] - from[0]) * t + spread, y: from[1] + (to[1] - from[1]) * t + random(-1, 1) * .012,
          fromX: random(-.4, 1.4), fromY: random(-.9, 2.4), delay: random(0, 1300), phase: random(0, TAU), pace: random(2, 5),
          radius: random(.6, 1.9), tint: tints[Math.floor(random(0, tints.length))], big: Math.random() < .045,
        };
      });
    });
  }

  function burst(x, y, amount, force) {
    for (let index = 0; index < amount; index += 1) {
      const angle = random(0, TAU);
      const speed = random(.15, 1) * force;
      sparks.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0, span: random(900, 2300),
        radius: random(.8, 2.4), tint: tints[Math.floor(random(0, tints.length))], phase: random(0, TAU),
      });
    }
  }

  function shoot(fromX = random(.05, .6), fromY = random(.02, .22)) {
    const angle = random(.28, .52);
    shooting.push({ x: fromX * width, y: fromY * height, angle, speed: random(.55, .8) * Math.max(width, 620), life: 0, span: 1150 });
  }

  function drawShooting(step) {
    shooting = shooting.filter(star => star.life < star.span);
    for (const star of shooting) {
      star.life += step;
      const travel = star.speed * star.life / 1000;
      const x = star.x + Math.cos(star.angle) * travel;
      const y = star.y + Math.sin(star.angle) * travel;
      const alpha = Math.sin(Math.PI * clamp(star.life / star.span));
      const tail = 150 * alpha + 20;
      const endX = x - Math.cos(star.angle) * tail;
      const endY = y - Math.sin(star.angle) * tail;
      const fade = context.createLinearGradient(x, y, endX, endY);
      fade.addColorStop(0, '#ffffff');
      fade.addColorStop(.3, '#ffc9ef99');
      fade.addColorStop(1, '#d9c2ff00');
      context.globalAlpha = alpha;
      context.strokeStyle = fade;
      context.lineWidth = 2.4;
      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(endX, endY);
      context.stroke();
      light(x, y, 62, alpha);
      if (Math.random() < .8) {
        sparks.push({ x, y, vx: random(-.012, .012), vy: random(.005, .03), life: 0, span: random(500, 1300), radius: random(.6, 1.6), tint: tints[1 + Math.floor(random(0, 4))], phase: random(0, TAU) });
      }
    }
  }

  function drawWish(time) {
    if (!wish) return;
    const elapsed = time - wish.started;
    const [toX, toY] = place(keys[wish.index]);
    let arrived = 0;
    for (const grain of wish.grains) {
      const t = clamp((elapsed - grain.delay) / grain.span);
      if (t >= 1) { arrived += 1; continue; }
      const u = t * t * (3 - 2 * t);
      const v = 1 - u;
      const x = v ** 3 * grain.x + 3 * v * v * u * grain.c1x + 3 * v * u * u * (toX + grain.c2x) + u ** 3 * toX;
      const y = v ** 3 * grain.y + 3 * v * v * u * grain.c1y + 3 * v * u * u * (toY + grain.c2y) + u ** 3 * toY;
      const glow = .6 + .4 * Math.cos(time / 1000 * grain.pace * TAU + grain.phase);
      dot(x, y, grain.radius * (1 + Math.sin(Math.PI * u) * .5), grain.tint, clamp(elapsed / 220) * glow);
      if (grain.big) light(x, y, 30, glow * clamp(elapsed / 220));
    }
    const share = arrived / wish.grains.length;
    light(toX, toY, 40 + 170 * share, share);
    if (share === 1) finishWish();
  }

  function finishWish() {
    const { done, index } = wish;
    wish = undefined;
    lit = Math.max(lit, index + 1);
    const [x, y] = place(keys[index]);
    if (!still) {
      burst(x, y, 130, .26);
      shoot(.02, .06);
      window.setTimeout(() => shoot(.3, .02), 420);
      window.setTimeout(() => shoot(.12, .16), 900);
    }
    done();
  }

  function draw(time) {
    const step = Math.min(50, time - (last || time));
    last = time;
    const age = time - started;
    const seconds = time / 1000;
    context.globalAlpha = 1;
    context.clearRect(0, 0, width, height);

    for (const star of ambient) {
      const pulse = .5 + .5 * Math.sin(seconds * star.pace + star.phase);
      light(star.x * width, star.y * height, star.size * (.6 + .4 * pulse), (.2 + .7 * pulse) * clamp(age / 1800));
    }
    for (const grain of dust) {
      grain.y += grain.fall * step / 1000;
      if (grain.y > 1.04) grain.y = -.04;
      const x = (grain.x + Math.sin(seconds * .6 + grain.phase) * grain.sway) * width;
      const flash = Math.max(0, Math.cos(seconds * grain.pace + grain.phase)) ** 6;
      dot(x, grain.y * height, grain.radius, grain.tint, (.28 + .7 * flash) * clamp(age / 2200));
      if (flash > .86 && grain.radius > 1.5) light(x, grain.y * height, 20, flash * .8);
    }

    // Un resplandor detrás de los trazos para que el 11:11 se lea de lejos.
    const glow = clamp((age - 1500) / 1200);
    if (glow) {
      context.lineCap = 'round';
      for (const [thick, alpha] of [[.085, .1], [.05, .14]]) {
        context.globalAlpha = glow * alpha;
        context.strokeStyle = '#ffc4ec';
        context.lineWidth = box.width * thick;
        for (const [from, to] of strokes) {
          context.beginPath();
          context.moveTo(...place(from));
          context.lineTo(...place(to));
          context.stroke();
        }
      }
    }

    for (const grain of trace) {
      const t = ease(clamp((age - 500 - grain.delay) / 1500));
      if (!t) continue;
      const [x, y] = place([grain.fromX + (grain.x - grain.fromX) * t, grain.fromY + (grain.y - grain.fromY) * t]);
      const flash = Math.max(0, Math.cos(seconds * grain.pace + grain.phase)) ** 5;
      dot(x, y, grain.radius, grain.tint, (.5 + .5 * flash) * t);
      if (grain.big && flash > .2) light(x, y, 30, flash * t);
    }
    keys.forEach((point, index) => {
      const shown = clamp((age - 1900 - index * 110) / 500);
      if (!shown) return;
      const [x, y] = place(point);
      const mine = index < lit;
      const pulse = .5 + .5 * Math.sin(seconds * 1.5 + index * 1.3);
      if (mine) {
        const halo = context.createRadialGradient(x, y, 0, x, y, box.width * .11);
        halo.addColorStop(0, '#ffe9b8d9');
        halo.addColorStop(.35, '#ffb7e680');
        halo.addColorStop(1, '#ffb7e600');
        context.globalAlpha = shown * (.75 + .25 * pulse);
        context.fillStyle = halo;
        context.fillRect(x - box.width * .11, y - box.width * .11, box.width * .22, box.width * .22);
      }
      light(x, y, box.width * (mine ? .27 : .125) * (.8 + .2 * pulse), shown * (mine ? 1 : .55 + .3 * pulse));
    });

    if (!still) {
      nextShooting -= step;
      if (nextShooting < 0) {
        shoot();
        nextShooting = random(2600, 5200);
      }
      drawShooting(step);
    }
    sparks = sparks.filter(spark => spark.life < spark.span);
    for (const spark of sparks) {
      spark.life += step;
      spark.x += spark.vx * step;
      spark.y += spark.vy * step;
      spark.vx *= .985;
      spark.vy = spark.vy * .985 + .00022 * step;
      const alpha = (1 - spark.life / spark.span) * (.6 + .4 * Math.cos(seconds * 9 + spark.phase));
      dot(spark.x, spark.y, spark.radius, spark.tint, alpha);
    }
    drawWish(time);
    context.globalAlpha = 1;
  }

  // En un móvil lento quita brillantina hasta que el cielo se mueva con soltura.
  function lighten(gap) {
    slow = gap > 45 ? slow + 1 : Math.max(0, slow - 1);
    if (slow < 10 || dust.length < 12) return;
    slow = 0;
    const half = (_, index) => index % 2;
    dust = dust.filter(half);
    ambient = ambient.filter(half);
    if (trace.length > 160) trace = trace.filter(half);
    sparks = sparks.filter(half);
  }

  function loop(time) {
    started ||= time;
    if (last) lighten(time - last);
    draw(time);
    frame = requestAnimationFrame(loop);
  }

  const observer = new ResizeObserver(layout);

  return {
    start(stars) {
      lit = Math.min(stars, keys.length);
      layout();
      fill();
      observer.observe(canvas);
      if (still) {
        started = 1;
        draw(5000);
      } else frame = requestAnimationFrame(loop);
    },
    // Convierte el texto, ya escrito en su sitio, en granos de brillantina.
    blow(text, area, font, index, done) {
      wish = { index: Math.min(index, keys.length - 1), done, started: performance.now(), grains: [] };
      if (still) {
        finishWish();
        draw(5000);
        return;
      }
      const page = document.createElement('canvas');
      page.width = Math.max(1, Math.round(area.width));
      page.height = Math.max(1, Math.round(area.height));
      const ink = page.getContext('2d', { willReadFrequently: true });
      ink.font = font;
      ink.textAlign = 'center';
      ink.textBaseline = 'middle';
      const size = Math.min(1, (area.width - 16) / ink.measureText(text).width);
      ink.translate(area.width / 2, area.height / 2);
      ink.scale(size, size);
      ink.fillText(text, 0, 0);
      const { data } = ink.getImageData(0, 0, page.width, page.height);
      const spots = [];
      for (let y = 0; y < page.height; y += 1) {
        for (let x = 0; x < page.width; x += 1) if (data[(y * page.width + x) * 4 + 3] > 120) spots.push([x, y]);
      }
      const amount = Math.min(1100, Math.max(240, spots.length));
      for (let count = 0; count < amount; count += 1) {
        const [x, y] = spots.length ? spots[Math.floor(Math.random() * spots.length)] : [area.width / 2, area.height / 2];
        wish.grains.push({
          x: area.left + x + Math.random(), y: area.top + y + Math.random(),
          c1x: area.left + x + random(40, .45 * width), c1y: area.top + y - random(-60, .16 * height),
          c2x: random(-.32, .32) * width, c2y: random(.02, .26) * height,
          delay: 520 + x / area.width * 850 + random(0, 260), span: random(1500, 2500),
          radius: random(.7, 1.8), pace: random(1, 3), phase: random(0, TAU), big: count % 26 === 0,
          tint: tints[Math.floor(random(0, tints.length))],
        });
      }
    },
    stop() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.width = canvas.height = 0;
      ambient = dust = trace = sparks = shooting = [];
    },
  };
}
