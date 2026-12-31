// Cada secreto abre su primer archivo. Los vídeos usan media/<id>.mp4 y media/<id>-poster.webp;
// las fotos, media/<id>.webp y la misma miniatura -poster.webp.
const video = (id, label, vertical = false) => ({ id, label, vertical, type: 'video' });
const photo = (id, label, alt, vertical = true) => ({ id, label, alt, vertical, type: 'photo' });

export const secrets = {
  saturno: {
    title: 'Meet me at arrivals',
    files: [video('saturno', 'El rodaje')],
  },
  boluda: {
    title: 'Boluda',
    files: [
      video('boluda', 'El rodaje'),
      video('boluda-sofa', 'En el sofá'),
      photo('boluda-boceto', 'El boceto', 'Boceto a rotulador de un pantalón de flores y ondas, con la nota «Miami 25».'),
    ],
  },
  planeta: {
    title: 'Meet me at arrivals',
    files: [video('planeta', 'Planet'), video('planeta-vecino', 'El otro vídeo')],
  },
  vinilo: {
    title: '11:11',
    files: [
      video('vinilo-dibujo', 'El dibujo', true),
      photo('vinilo-cuaderno', 'A las 11:11', 'El cuaderno con el dibujo a lápiz de Copito y la estrella fugaz, en una foto hecha a las 11:11 de la noche.'),
      video('vinilo-estudio', 'La canción', true),
      photo('vinilo-productor', 'En el estudio', 'Lenay y el productor del álbum sonríen en el estudio de grabación.'),
    ],
  },
  ventana: {
    title: 'Golden Haze',
    files: [video('ventana', 'Grabando', true)],
  },
  guitarra: {
    title: 'Rooftops',
    files: [video('guitarra', 'En el estudio', true)],
  },
  jeep: {
    title: 'Drive for miles',
    files: [
      video('jeep-letra', 'La letra', true),
      video('jeep-viaje', 'En el coche'),
      photo('jeep-foto', 'El reparto', 'Lenay, con gorro negro y el pulgar arriba, junto a su compañero de vídeo con gorro gris y melena rubia.'),
    ],
  },
  copito: {
    title: 'Copito',
    files: [video('copito', 'Copito', true)],
  },
};
