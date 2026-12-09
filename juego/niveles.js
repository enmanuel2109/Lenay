export const cities = {
  miami: {
    name: 'Miami', code: 'MIA', sky: 0xf2bcaf, tint: 0xcc6085,
    deck: 0xa6576b, edge: 0xffd0b1, ink: 0x682f54,
  },
  barcelona: {
    name: 'Barcelona', code: 'BCN', sky: 0xc3bbc9, tint: 0x5ca393,
    deck: 0x547b70, edge: 0xc6e8cd, ink: 0x304f48,
  },
};

// Cada plataforma indica izquierda, altura, anchura y, si cambia entre ciudades, cuál la contiene.
export const chapters = [
  {
    id: 'ventana',
    name: 'La cinta de la ventana',
    intro: 'Copito oyó un clic detrás de la ventana. El reloj se había quedado en las 11:11.',
    width: 1540,
    city: 'miami',
    platforms: [
      [0, 440, 275], [266, 373, 137, 'miami'], [422, 310, 161],
      [605, 248, 146, 'barcelona'], [776, 211, 167, 'barcelona'],
      [964, 275, 153], [1140, 349, 126, 'miami'], [1310, 440, 230],
    ],
    clocks: [[497, 310], [1042, 275]],
    sparks: [[329, 328], [674, 203], [1203, 304]],
    tape: [858, 167],
    exit: [1440, 440],
  },
  {
    id: 'toldo',
    name: 'Debajo del toldo',
    intro: 'Alguien dejó el segundo casete en lo alto. Esta vez, el viaje empieza en Barcelona.',
    width: 2020,
    city: 'barcelona',
    platforms: [
      [0, 440, 225], [247, 368, 120, 'barcelona'], [391, 309, 145, 'barcelona'],
      [557, 362, 151], [731, 290, 135, 'miami'], [887, 231, 110, 'miami'],
      [1019, 292, 143], [1183, 225, 133, 'barcelona'], [1340, 167, 130, 'barcelona'],
      [1496, 234, 134, 'barcelona'], [1660, 304, 147],
      [1813, 370, 83, 'miami'], [1905, 440, 115],
    ],
    clocks: [[115, 440], [631, 362], [1088, 292], [1733, 304]],
    sparks: [[303, 324], [935, 187], [1854, 326]],
    tape: [1404, 124],
    exit: [1970, 440],
  },
  {
    id: 'minuto',
    name: 'Un minuto más',
    intro: 'La última cinta tiene el lado B en blanco. O eso parecía.',
    width: 2410,
    city: 'miami',
    platforms: [
      [0, 440, 216], [240, 368, 105, 'miami'], [365, 289, 106, 'miami'], [496, 232, 137],
      [653, 288, 116, 'barcelona'], [797, 347, 116, 'barcelona'], [945, 402, 150],
      [1125, 330, 113, 'miami'], [1260, 260, 100, 'miami'],
      [1383, 183, 142, 'miami'], [1547, 231, 141],
      [1715, 299, 112, 'barcelona'], [1850, 232, 109, 'barcelona'],
      [1980, 293, 142], [2142, 364, 109, 'miami'], [2275, 440, 135],
    ],
    clocks: [[127, 440], [563, 232], [1026, 402], [1613, 231], [2051, 293]],
    sparks: [[414, 246], [850, 303], [1903, 188]],
    tape: [1453, 139],
    exit: [2350, 440],
  },
];
