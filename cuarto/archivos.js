// Cada secreto abre su primer archivo. Los vídeos usan media/<id>.mp4 y media/<id>-poster.webp;
// las fotos, media/<id>.webp y la misma miniatura -poster.webp. La etiqueta solo la leen los
// lectores de pantalla. La proporción (ancho / alto) da forma al reproductor antes de cargar.
const video = (id, label, ratio = 16 / 9) => ({ id, label, ratio, type: 'video' });
const photo = (id, label, alt) => ({ id, label, alt, ratio: 3 / 4, type: 'photo' });

export const secrets = {
  saturno: {
    title: 'Meet me at arrivals',
    files: [video('saturno', 'El rodaje'), video('saturno-vecino', 'El otro vídeo, con el vecino')],
  },
  boluda: {
    title: 'No estás invitada',
    files: [
      video('boluda', 'El rodaje'),
      { ...video('boluda-sofa', 'En el sofá'), silent: true },
      photo('boluda-boceto', 'El boceto', 'Boceto a rotulador de un pantalón de flores y ondas, con la nota «Miami 25».'),
    ],
  },
  planeta: {
    title: 'Meet me at arrivals',
    files: [video('planeta', 'Planet')],
  },
  vinilo: {
    title: '11:11',
    files: [
      { ...video('vinilo-dibujo', 'El dibujo', 9 / 16), silent: true },
      photo('vinilo-cuaderno', 'A las 11:11', 'El cuaderno con el dibujo a lápiz de Copito y la estrella fugaz, en una foto hecha a las 11:11 de la noche.'),
      video('vinilo-estudio', 'La canción', 3 / 4),
      photo('vinilo-productor', 'En el estudio', 'Lenay y el productor del álbum sonríen en el estudio de grabación.'),
    ],
  },
  ventana: {
    title: 'Golden Haze',
    files: [video('ventana', 'Grabando', 9 / 16)],
  },
  guitarra: {
    title: 'Rooftops',
    files: [video('guitarra', 'En el estudio', 3 / 4)],
  },
  jeep: {
    title: 'Drive for miles',
    files: [
      video('jeep-letra', 'La letra', 9 / 16),
      video('jeep-viaje', 'En el coche'),
      photo('jeep-foto', 'El reparto', 'Lenay, con gorro negro y el pulgar arriba, junto a su compañero de vídeo con gorro gris y melena rubia.'),
    ],
  },
  copito: {
    title: 'Copito',
    files: [video('copito', 'Copito', 3 / 4)],
  },
};
