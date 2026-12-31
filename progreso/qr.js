// Un QR pequeño y propio: versión 4 (33 × 33), corrección media y texto de hasta 62 bytes.
// Basta para el enlace del progreso y evita cargar una biblioteca.
const SIZE = 33;
const DATA = 64;
const BLOCKS = 2;
const REPAIR = 18;

const exp = new Uint8Array(512);
const log = new Uint8Array(256);
for (let power = 0, value = 1; power < 255; power++) {
  exp[power] = exp[power + 255] = value;
  log[value] = power;
  value = value << 1 ^ (value & 128 ? 0x11d : 0);
}
const times = (a, b) => a && b ? exp[log[a] + log[b]] : 0;

function repairOf(data) {
  let generator = [1];
  for (let power = 0; power < REPAIR; power++) {
    const next = new Array(generator.length + 1).fill(0);
    generator.forEach((value, place) => {
      next[place] ^= value;
      next[place + 1] ^= times(value, exp[power]);
    });
    generator = next;
  }
  const rest = [...data, ...new Array(REPAIR).fill(0)];
  for (let place = 0; place < data.length; place++) {
    const lead = rest[place];
    if (lead) generator.forEach((value, step) => { rest[place + step] ^= times(value, lead); });
  }
  return rest.slice(data.length);
}

function codewords(text) {
  const bytes = [...new TextEncoder().encode(text)];
  if (bytes.length > 62) throw new Error('Texto demasiado largo para el QR.');
  const bits = [];
  const push = (value, length) => { for (let bit = length - 1; bit >= 0; bit--) bits.push(value >> bit & 1); };
  push(4, 4);
  push(bytes.length, 8);
  for (const byte of bytes) push(byte, 8);
  push(0, Math.min(4, DATA * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  for (let pad = 0xec; bits.length < DATA * 8; pad ^= 0xec ^ 0x11) push(pad, 8);
  const data = Array.from({ length: DATA }, (_, place) => parseInt(bits.slice(place * 8, place * 8 + 8).join(''), 2));
  const length = DATA / BLOCKS;
  const blocks = Array.from({ length: BLOCKS }, (_, block) => data.slice(block * length, (block + 1) * length));
  const repairs = blocks.map(repairOf);
  const mixed = (parts, count) => Array.from({ length: count }, (_, place) => parts.map(part => part[place])).flat();
  return [...mixed(blocks, length), ...mixed(repairs, REPAIR)];
}

const masks = [
  (x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3,
  (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2, (x, y) => x * y % 2 + x * y % 3,
  (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2,
];

function build(words, mask) {
  const cells = Array.from({ length: SIZE }, () => new Array(SIZE).fill(undefined));
  const square = (left, top, reach, dark) => {
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        if (cells[top + dy]?.[left + dx] !== undefined || top + dy < 0 || left + dx < 0 || top + dy >= SIZE || left + dx >= SIZE) continue;
        cells[top + dy][left + dx] = dark(Math.max(Math.abs(dx), Math.abs(dy)));
      }
    }
  };
  for (const [x, y] of [[3, 3], [SIZE - 4, 3], [3, SIZE - 4]]) square(x, y, 4, ring => ring !== 2 && ring !== 4);
  square(26, 26, 2, ring => ring !== 1);
  for (let place = 8; place < SIZE - 8; place++) cells[6][place] = cells[place][6] = place % 2 === 0;

  // Corrección media (00) y máscara, con su propia comprobación.
  let format = mask << 10;
  for (let bit = 14; bit >= 10; bit--) if (format >> bit & 1) format ^= 0x537 << bit - 10;
  format = (mask << 10 | format) ^ 0x5412;
  for (let bit = 0; bit < 15; bit++) {
    const dark = (format >> bit & 1) === 1;
    if (bit < 6) cells[bit][8] = dark;
    else if (bit < 8) cells[bit + 1][8] = dark;
    else if (bit === 8) cells[8][7] = dark;
    else cells[8][14 - bit] = dark;
    if (bit < 8) cells[8][SIZE - 1 - bit] = dark;
    else cells[SIZE - 15 + bit][8] = dark;
  }
  cells[SIZE - 8][8] = true;

  let bit = 0;
  for (let right = SIZE - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right -= 1;
    for (let step = 0; step < SIZE; step++) {
      const y = up ? SIZE - 1 - step : step;
      for (const x of [right, right - 1]) {
        if (cells[y][x] !== undefined) continue;
        const dark = (words[bit >> 3] ?? 0) >> 7 - (bit & 7) & 1;
        cells[y][x] = (dark ^ (masks[mask](x, y) === 0 ? 1 : 0)) === 1;
        bit += 1;
      }
    }
  }
  return cells;
}

// Cuanto más repartidos los cuadros, mejor se lee.
function noise(cells) {
  let score = 0;
  const turned = cells.map((row, y) => row.map((_, x) => cells[x][y]));
  for (const rows of [cells, turned]) {
    for (const row of rows) {
      let run = 1;
      for (let x = 1; x <= SIZE; x++) {
        if (row[x] === row[x - 1]) run += 1;
        else {
          if (run > 4) score += run - 2;
          run = 1;
        }
      }
    }
  }
  for (let y = 1; y < SIZE; y++) {
    for (let x = 1; x < SIZE; x++) if (cells[y][x] === cells[y - 1][x] && cells[y][x] === cells[y][x - 1] && cells[y][x] === cells[y - 1][x - 1]) score += 3;
  }
  const dark = cells.flat().filter(Boolean).length / (SIZE * SIZE);
  return score + Math.floor(Math.abs(dark - .5) * 20) * 10;
}

export function qrCells(text) {
  const words = codewords(text);
  return masks.map((_, mask) => build(words, mask)).sort((a, b) => noise(a) - noise(b))[0];
}
