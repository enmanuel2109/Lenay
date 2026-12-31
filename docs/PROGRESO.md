# Guardar y recuperar el progreso

`/progreso/` crea una tarjeta con las cintas, las estrellas, las estrellas escondidas, los secretos del cuarto y los deseos. No hay cuentas ni servidor: el código contiene el propio progreso.

- **Código** (`progreso/codigo.js`). Quince letras y números, sin I, L, O ni U para no confundirlos. Los últimos 22 bits comprueban que es bueno: un código mal copiado o inventado se rechaza. El orden de `tapes` y `secrets` no puede cambiar, porque los códigos ya repartidos dependen de él. Si se añade un nivel o un secreto, hay que crear la versión 2 y seguir leyendo la 1.
- **Enlace.** `https://lenay-music.com/progreso/#CÓDIGO`. Lo que va detrás de `#` no se envía al servidor.
- **QR** (`progreso/qr.js`). Generador propio, versión 4 con corrección media: admite hasta 62 caracteres.
- **Tarjeta** (`progreso/tarjeta.js`). Imagen de 1080 × 1920 sobre el mismo cielo que las Stories de Postales y Decora.
- **Al recuperar** (`progreso/guardado.js`). Se une al progreso del dispositivo: queda lo mejor de los dos, nada se borra y nada se suma dos veces.
- **No incluye** los tiempos de «Tu mejor marca», la partida a medias ni si ya se vieron la apertura de la puerta y el final del cuarto.
- **Accesos.** «Guardar mi progreso» en el juego y bajo el cuarto y un enlace en la puerta cerrada. Copito lo propone al conseguir la última cinta y después de la escena final del cuarto.
