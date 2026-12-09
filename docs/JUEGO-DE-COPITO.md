# Copito y la otra cara de las 11:11

[Jugar en GitHub Pages](https://enmanuel2109.github.io/Lenay/juego/)

A las 11:11, Copito atraviesa dos versiones de un mismo recorrido. Miami y Barcelona conservan las plataformas con reloj y cambian el resto del camino. Pulsa el botón 11:11 junto a un reloj para cambiar de ciudad desde el mismo lugar. En cada recorrido hay una cinta que llevar a la puerta del cuarto y tres estrellas opcionales.

| Recorrido | Diseño | Archivo que abre |
| --- | --- | --- |
| La cinta de la ventana | Aprende a saltar y a usar los relojes en un primer cruce de Miami a Barcelona | El paseo ilustrado de Miami y su visualizer |
| Debajo del toldo | Sales de Barcelona y usas varios relojes para subir hacia la segunda cinta | El paseo ilustrado de Barcelona y su visualizer |
| Un minuto más | Encadena subidas y bajadas en las dos ciudades antes de volver al cuarto | Una dedicatoria a Copito y el enlace de 11:11 |

En teclado, usa las flechas o `A` y `D` para avanzar, `↑`, `W` o espacio para saltar, `X` o `E` para cambiar de ciudad y `Esc` o `P` para pausar. Los botones de pantalla admiten pulsar a la vez una dirección y el salto. Al caer se vuelve al último reloj alcanzado y se conservan las estrellas y la cinta de esa partida. Los niveles se abren en orden y se pueden repetir para mejorar el número de estrellas.

## Referencias y archivos

- [Juego de Emilia](https://www.emiliamp3game.com/). Referencia de una campaña musical que incluye un juego completo en el navegador. Los recorridos, ilustraciones y melodías de Copito son originales del proyecto.
- [Lenay Merch](https://lenay.shop/). Referencia de la identidad visual de la web. El juego conserva las fuentes Fraunces e Inter, los colores pastel y el fondo de palmeras del sitio.
- [«miami»](https://youtu.be/me9K9opFQrU), [«barcelona»](https://youtu.be/Eav0aV3iIqY) y [11:11](https://ffm.to/lenay_11). Referencias a las canciones y destinos de los enlaces dentro de las cintas.
- `juego/assets/miami.webp` y `juego/assets/barcelona.webp`. Panoramas originales ilustrados para el juego. Miami reúne fachadas art déco y palmeras. Barcelona combina balcones, mar y la Sagrada Família.
- `juego/assets/copito.webp`. Ocho fotogramas de Copito de 112 × 76 px, distribuidos en dos filas de cuatro. La portada usa el primer fotograma en `copito-quieto.webp`. Las plataformas, relojes, estrellas y cintas se dibujan en Phaser.
- [Phaser 3.90.0](https://github.com/phaserjs/phaser/releases/tag/v3.90.0). La distribución Arcade Physics se sirve desde `juego/vendor/` con su licencia MIT. [Paquete de origen](https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser-arcade-physics.min.js).
- `juego/sonido.js`. Melodía y efectos sintetizados con Web Audio. Se habilitan desde el altavoz y se detiene el acompañamiento al pausar.

## Mantenimiento

- `juego/index.html` y `juego/juego.css` definen la interfaz y los controles. `juego/juego.js` inicia Phaser y conecta los botones, el teclado y el selector de recorridos.
- `juego/escena.js` contiene la física de Arcade, la cámara, la animación y el cambio de ciudad. `juego/niveles.js` define las plataformas como `[x, y, anchura, ciudad]`. Omite la ciudad para una plataforma compartida. Pon cada reloj en una plataforma compartida y revisa la distancia de salto desde la anterior.
- `recursos/cintas-copito.js` usa `localStorage` con la clave `lenay.copito.cintas` y guarda la mejor puntuación de cada cinta. El cuarto consulta esa misma clave al abrirse. Si el navegador bloquea el almacenamiento, el progreso se conserva mientras siga abierta la partida.
- `cuarto/archivos.js` contiene los textos, medios y enlaces de las cintas. Para incorporar material de rodaje cuando esté disponible, actualiza la entrada con el identificador de su cinta. El cuarto admite imágenes, vídeo y audio.
- Sirve el repositorio desde la raíz con `python3 -m http.server 8000` y abre [el juego local](http://localhost:8000/juego/). Comprueba los saltos en ambas ciudades, los botones pulsados a la vez, la vuelta al reloj y los tres archivos en el escritorio. Cambia las versiones `?v=` de los archivos editados antes de publicar y ejecuta `python3 scripts/check_site.py`.
