# Guardar y recuperar el progreso

`/progreso/` crea una tarjeta con las cintas, las estrellas, las estrellas escondidas, los secretos del cuarto y los deseos. No hay cuentas ni servidor: el código contiene el propio progreso.

- **Código** (`progreso/codigo.js`). Quince letras y números, sin I, L, O ni U para no confundirlos. Los últimos 22 bits comprueban que es bueno: un código mal copiado o inventado se rechaza. El orden de `tapes` y `secrets` no puede cambiar, porque los códigos ya repartidos dependen de él. La versión 1 es la normal; las versiones 2 a 8 dicen además que la última estrella de deseo es de la 11:11 en la que se hizo el código, para no contarla otra vez en el segundo dispositivo. Si se añade un nivel o un secreto, hay que usar la versión 9 y seguir leyendo las anteriores.
- **Enlace.** `https://lenay-music.com/progreso/#CÓDIGO`. Lo que va detrás de `#` no se envía al servidor.
- **QR** (`progreso/qr.js`). Generador propio, versión 4 con corrección media: admite hasta 62 caracteres.
- **Tarjeta** (`progreso/tarjeta.js`). Imagen de 1080 × 1920 sobre el mismo cielo que las Stories de Postales y Decora.
- **Al recuperar** (`progreso/guardado.js`). Se une al progreso del dispositivo: queda lo mejor de los dos, nada se borra y nada se suma dos veces. Con algún secreto, la puerta queda abierta, y con los ocho, el final visto: Copito no recibe como nuevo a quien ya lo conoce.
- **Otras pestañas** (`onProgressChange`). El juego, el cuarto y esta página se ponen al día si el progreso cambia en otra, sin tocar la partida en curso.
- **No incluye** los tiempos de «Tu mejor marca», la partida a medias ni si ya se vieron la apertura de la puerta y el final del cuarto.
- **Accesos.** La tarjeta bajo la puerta del juego y un enlace en la puerta cerrada. Copito lo propone al conseguir la última cinta y después de la escena final del cuarto.
- **Safari.** Borra lo guardado por una web tras siete días de uso sin entrar en ella. `recursos/dispositivo.js` detecta dónde puede pasar; el juego y esta página lo avisan. Las webs añadidas a la pantalla de inicio (`manifest.webmanifest`) conservan sus datos, pero no comparten los de Safari: allí hay que recuperar el progreso con el código.

## Prueba en iPhone

`.github/workflows/prueba-ios.yml` recorre la web en Safari de un iPhone simulado con cada publicación y guarda las capturas. Cada página se prueba a sí misma con `scripts/prueba_ios.js`, que solo añade el servidor de la prueba. Comprueba desbordes, imágenes rotas, saltos al cargar, el deseo, el chat, el primer nivel y el recorrido de guardar y recuperar. Sin Mac: `python3 scripts/prueba_ios.py --solo-servidor`.
