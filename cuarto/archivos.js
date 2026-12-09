export const folders = [
  {
    id: 'cuadro',
    title: 'El cuadro',
    note: 'Fotos y arte',
    icon: 'frame',
    tone: 'pink',
    files: [
      {
        id: 'pink-palmeras',
        title: 'Del póster a la portada',
        format: 'Foto',
        text: 'La foto de la camiseta rosa salió del póster Pink Palmeras de Lenay. Para la portada de la web la enmarcamos como una Polaroid y le pegamos recortes de los GIFs de 11:11.',
        media: { type: 'image', src: '../assets/pink-palmeras.webp', alt: 'Lenay con una camiseta rosa, rodeada de palmeras dibujadas', width: 800, height: 800 },
        links: [{ label: 'Ver el póster original', href: 'https://lenay.shop/products/poster-pink-palmeras' }],
      },
      {
        id: 'cafe-barcelona',
        title: 'Un café en Barcelona',
        format: 'Foto',
        text: 'El retrato con café de la postal viene de la página de música de Lenay. Si abres el visualizer de «barcelona» verás la taza desde arriba, entre las pulseras y la mesa de madera.',
        media: { type: 'image', src: '../assets/postal-barcelona-cafe.webp', alt: 'Retrato de Lenay con una taza de café', width: 760, height: 398 },
        links: [
          { label: 'Ver el visualizer', href: 'https://youtu.be/Eav0aV3iIqY' },
          { label: 'Ver la página de música', href: 'https://ffm.to/lenay_11' },
        ],
      },
    ],
  },
  {
    id: 'camara',
    title: 'Detrás de cámaras',
    note: 'Planos y detalles',
    icon: 'camera',
    tone: 'lilac',
    files: [
      {
        id: 'chat-sofa',
        title: 'El chat del sofá',
        format: 'Fotograma',
        text: 'En la miniatura de «no estás invitada», los mensajes rosas se meten en el plano del sofá. Hasta el nombre del chat lleva el 11:11.',
        media: { type: 'image', src: '../assets/no-estas-invitada.webp', alt: 'Lenay en un sofá con mensajes rosas superpuestos', width: 640, height: 360 },
        links: [{ label: 'Ver el visualizer', href: 'https://www.youtube.com/watch?v=isovKgY6cks' }],
      },
      {
        id: 'tomas-de-rodaje',
        title: 'Tomas de rodaje',
        format: 'Vídeo',
        pending: true,
        text: 'Este es el espacio para el material de rodaje. Todavía está pendiente de publicación.',
      },
    ],
  },
  {
    id: 'tocadiscos',
    title: 'El tocadiscos',
    note: 'Notas de 11:11',
    icon: 'record',
    tone: 'mint',
    files: [
      {
        id: 'dos-ciudades',
        title: 'Dos ciudades, dos pistas',
        format: 'Nota',
        text: 'En las postales de las 11:11, Miami abre «miami» y Barcelona abre «barcelona». Aquí puedes abrir las dos canciones desde el mismo cajón.',
        links: [
          { label: 'miami en Spotify', href: 'https://open.spotify.com/track/6fIx39N69RVwx8PPjxnhXS' },
          { label: 'barcelona en Spotify', href: 'https://open.spotify.com/track/1aF2WoJI9Cj35T8lXreHdE' },
        ],
      },
      {
        id: 'palmera',
        title: 'La palmera que vuelve',
        format: 'Nota',
        text: 'La misma palmera de la colección de GIFs aparece como recorte en la portada, como fondo de la web y como adorno en los dos editores.',
        media: { type: 'image', src: '../assets/gifs/palmera-imagen.webp', alt: 'Recorte dibujado de una palmera con un contorno violeta', width: 192, height: 192, compact: true },
      },
    ],
  },
];

export const personalFiles = [
  {
    id: 'copito',
    title: 'Para Copito',
    note: 'Un sitio junto al escritorio',
    format: 'Dedicatoria',
    icon: 'cat',
    tone: 'peach',
    text: 'Copito era el gato negro de Lenay. En este cuarto tiene su sitio junto al escritorio, sobre la alfombra donde cae el sol.',
    media: { type: 'image', src: '../assets/cuarto-copito-672.webp', alt: 'Ilustración del cuarto con Copito en la alfombra', width: 672, height: 448 },
  },
  {
    id: 'once',
    title: '11:11.txt',
    note: 'La nota del reloj',
    format: 'Nota',
    icon: 'note',
    tone: 'yellow',
    secret: true,
    text: 'Miraste el reloj. Son las 11:11 en alguna parte. Pide un deseo y quédate un ratito más, si quieres.',
  },
];

export const copitoTapes = [
  {
    tape: 'ventana',
    id: 'cinta-ventana',
    title: 'La cinta de la ventana',
    format: 'Ilustración',
    text: 'Copito cruzó de una ciudad a otra por esta ventana. En el juego, el paseo de Miami reúne fachadas art déco, palmeras y un cielo que se queda a medio atardecer.',
    media: { type: 'image', src: '../juego/assets/miami.webp', alt: 'Ilustración de Miami con palmeras frente a la bahía', width: 1536, height: 512 },
    links: [{ label: 'Ver «miami» en YouTube', href: 'https://youtu.be/me9K9opFQrU' }],
  },
  {
    tape: 'toldo',
    id: 'cinta-toldo',
    title: 'Debajo del toldo',
    format: 'Ilustración',
    text: 'En Barcelona, Copito siguió los balcones hasta el mar. Si miras el fondo de cerca, entre las azoteas asoman las torres de la Sagrada Família.',
    media: { type: 'image', src: '../juego/assets/barcelona.webp', alt: 'Ilustración de Barcelona desde los balcones hasta el mar', width: 1536, height: 512 },
    links: [{ label: 'Ver «barcelona» en YouTube', href: 'https://youtu.be/Eav0aV3iIqY' }],
  },
  {
    tape: 'minuto',
    id: 'cinta-minuto',
    title: 'Un minuto más',
    format: 'Dedicatoria',
    text: 'En el lado B, cerca del final, se oye un pequeño clic. Copito ya encontró el camino de vuelta y tiene su sitio junto al escritorio.',
    media: { type: 'image', src: '../assets/cuarto-copito-672.webp', alt: 'Copito descansando en la alfombra del cuarto de Lenay', width: 672, height: 448 },
    links: [{ label: 'Escuchar 11:11', href: 'https://ffm.to/lenay_11' }],
  },
  {
    tape: 'marea',
    id: 'cinta-marea',
    title: 'Cuando sube la marea',
    format: 'Nota',
    text: 'Las tablas del muelle nunca estaban quietas. Copito se quedaba en la orilla hasta que una llegaba lo bastante cerca como para apoyar las patas.',
    media: { type: 'image', src: '../assets/gifs/disco-concha-imagen.webp', alt: 'Una concha dibujada con una bola de discoteca en el centro', width: 192, height: 192, compact: true },
  },
  {
    tape: 'doce',
    id: 'cinta-doce',
    title: 'Antes de las doce',
    format: 'Dedicatoria',
    text: 'Al darle la vuelta a la última cinta, el reloj volvió a andar. Copito se acurrucó junto al escritorio. Todavía daba el sol en ese rincón.',
    links: [{ label: 'Escuchar 11:11', href: 'https://ffm.to/lenay_11' }],
  },
];
