# Copito por la ciudad...

[Jugar en GitHub Pages](https://enmanuel2109.github.io/Lenay/juego/)

A las 11:11, Copito atraviesa dos versiones de un mismo recorrido. Miami y Barcelona conservan las plataformas con reloj y cambian el resto del camino. Pulsa el botón 11:11 junto a un reloj para cambiar de ciudad desde el mismo lugar. En cada recorrido hay una cinta que llevar a la puerta del cuarto y tres estrellas opcionales.

| Recorrido | Diseño | Archivo que abre |
| --- | --- | --- |
| La cinta de la ventana | Aprende a saltar y a usar los relojes en un primer cruce de Miami a Barcelona | El paseo ilustrado de Miami y su visualizer |
| Debajo del toldo | Sales de Barcelona y usas varios relojes para subir hacia la segunda cinta | El paseo ilustrado de Barcelona y su visualizer |
| Un minuto más | Encadena subidas y bajadas en las dos ciudades | Una dedicatoria a Copito y el enlace de 11:11 |
| Cuando sube la marea | Espera a que las plataformas móviles alcancen cada orilla antes de saltar | Una nota del muelle y el dibujo Disco Concha |
| Antes de las doce | Combina las plataformas móviles con balcones que ceden poco después de pisarlos | La última cinta y el enlace de 11:11 |

En teclado, usa las flechas o `A` y `D` para avanzar, `↑`, `W` o espacio para saltar, `X` o `E` para cambiar de ciudad y `Esc` o `P` para pausar. En pantallas táctiles, las flechas quedan abajo a la izquierda y el salto abajo a la derecha. Cuando Copito está al alcance de un reloj, aparece sobre él el botón 11:11. El botón de pantalla completa amplía el juego en vertical u horizontal. Los botones admiten pulsar a la vez una dirección y el salto.

La guía «Cómo jugar» ilustra el recorrido desde el reloj hasta la cinta y la puerta, con los controles en teclas dibujadas. Las ventanas de inicio, pausa, cinta recuperada y fin de partida tienen su propia ilustración.

Cada nivel empieza con siete corazones pixelados. El corazón que se pierde se desprende y se vacía. La pérdida se refleja sin animación si está activa la preferencia de movimiento reducido. Al caer se gasta una vida y se vuelve al último reloj alcanzado con la cinta y las estrellas de esa partida. La séptima caída reinicia el intento completo al tocar «Reintentar nivel». Las cintas ya recuperadas y sus puntuaciones permanecen guardadas. Los niveles se abren en orden y se pueden repetir para mejorar el número de estrellas.

## Referencias y archivos

- [Juego de Emilia](https://www.emiliamp3game.com/). Referencia de una campaña musical que incluye un juego completo en el navegador. Los recorridos, las ilustraciones y la versión en 8 bits acompañan la historia de Copito.
- [Lenay Merch](https://lenay.shop/). Referencia de la identidad visual de la web. El juego conserva las fuentes Fraunces e Inter, los colores pastel y el fondo de palmeras del sitio.
- [«miami»](https://youtu.be/me9K9opFQrU), [«barcelona»](https://youtu.be/Eav0aV3iIqY) y [11:11](https://ffm.to/lenay_11). Referencias a las canciones y destinos de los enlaces dentro de las cintas.
- `juego/assets/miami.webp` y `juego/assets/barcelona.webp`. Panoramas originales ilustrados para el juego. Miami reúne fachadas art déco y palmeras. Barcelona combina balcones, mar y la Sagrada Família.
- `juego/assets/copito.webp`. Ocho fotogramas de Copito de 112 × 76 px, distribuidos en dos filas de cuatro. La portada usa el primer fotograma en `copito-quieto.webp`. Las plataformas, relojes, estrellas y cintas se dibujan en Phaser.
- [Phaser 3.90.0](https://github.com/phaserjs/phaser/releases/tag/v3.90.0). La distribución Arcade Physics se sirve desde `juego/vendor/` con su licencia MIT. [Paquete de origen](https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser-arcade-physics.min.js).
- `juego/assets/copito-loop.flac`. Música de fondo de 14,17 segundos en un ciclo de ocho compases. La versión de 8 bits de `Audio Juego.WAV` lleva graves suavizados, un ambiente estéreo discreto y una capa tenue de `Audio Juego.m4a` sincronizada al mismo tempo. La unión cruza el final con el principio en un fundido de 81 ms.
- `juego/sonido.js`. El altavoz habilita la música y los efectos de salto, caída, ciudad, estrella y cinta. Web Audio repite el archivo desde memoria y retoma el mismo punto al continuar después de una pausa.

## Mantenimiento

- `juego/index.html` y `juego/juego.css` definen la interfaz y los controles. `juego/juego.js` inicia Phaser y conecta los botones, el teclado y el selector de recorridos.
- `juego/escena.js` contiene la física de Arcade, la cámara, la animación y el cambio de ciudad. `juego/niveles.js` define las plataformas como `[x, y, anchura, ciudad, opciones]`. Omite la ciudad para una plataforma compartida. Usa `{ travel, pace }` para el desplazamiento horizontal y su velocidad, o `{ fragile: true }` para un balcón que se recompone tras unos segundos. Pon cada reloj en una plataforma compartida y revisa la distancia de salto desde la anterior.
- `recursos/cintas-copito.js` usa `localStorage` con la clave `lenay.copito.cintas` y guarda la mejor puntuación de cada cinta. El cuarto consulta esa misma clave al abrirse. Si el navegador bloquea el almacenamiento, el progreso se conserva mientras siga abierta la partida.
- `cuarto/archivos.js` contiene los textos, medios y enlaces de las cintas. Para incorporar material de rodaje cuando esté disponible, actualiza la entrada con el identificador de su cinta. El cuarto admite imágenes, vídeo y audio.
- Sirve el repositorio desde la raíz con `python3 -m http.server 8000` y abre [el juego local](http://localhost:8000/juego/). Comprueba los saltos en ambas ciudades, los botones pulsados a la vez, la vuelta al reloj, la séptima caída y los cinco archivos en el escritorio. Cambia las versiones `?v=` de los archivos editados antes de publicar y ejecuta `python3 scripts/check_site.py`.
