# Decora tu foto

La portada muestra un ejemplo con la foto de Lenay y un acceso al editor, junto a las postales. La persona puede experimentar con la foto de ejemplo o elegir una propia. [Editor publicado](https://lenay-music.com/decora/)

## Qué se estudió en Bedazzle

Se revisaron el catálogo, la captura móvil de Enmanuel, la pantalla de entrada y el HTML, CSS y JavaScript públicos del editor. La referencia presenta la foto y una bandeja desplazable de joyas dentro de un marco rosa. El código coloca adornos al arrastrarlos desde la bandeja, permite seleccionar los que ya están en la foto y ofrece zoom del 100 al 300 % con botones, deslizador y gesto de pinza. El botón de papelera elimina la selección. Los otros botones limpian los adornos, cambian la foto y descargan un PNG compuesto en un lienzo. [Bedazzle](https://bedazzle.littleweb.world/) · [Little Web World](https://www.littleweb.world/)

En Lenay, la foto y los controles usan los paneles rosa y lila, Fraunces para el título, Inter para los controles y los botones pastel de la portada. La bandeja de GIFs queda al lado de la foto también en móvil. Su desplazamiento vertical permite recorrer la colección con la foto a la vista. Los deslizadores y las acciones quedan debajo, en el mismo recuadro. La colección de 11:11 sustituye las joyas de la referencia. La rotación, el orden de capas, deshacer y la descarga animada son opciones del editor de Lenay.

## Uso del editor

- **Foto.** JPG, PNG, WebP o AVIF. La primera foto propia empieza con el lienzo libre de los GIFs de ejemplo. Cambiar una foto propia por otra conserva los GIFs colocados y reinicia el zoom. La foto y las ediciones se procesan en el navegador.
- **GIFs.** Desliza la bandeja lateral para ver la colección completa. Toca uno para añadirlo o arrástralo desde la bandeja con el ratón. Después puedes moverlo sobre la foto, cambiar su tamaño y giro, traerlo al frente, quitarlo, limpiar todos los adornos y deshacer los cambios.
- **Zoom.** Usa los botones, el deslizador o la pinza con dos dedos. Puedes desplazar la foto al ampliarla. El tamaño de la descarga corresponde a la foto completa.
- **Teclado.** Al enfocar un GIF colocado, las flechas lo mueven y Mayús amplía el desplazamiento. Supr o Retroceso quitan el GIF enfocado.
- **Descarga.** El PNG guarda la composición con compresión sin pérdida, conserva la transparencia y usa la resolución original hasta 32 megapíxeles y 8.192 píxeles en el lado mayor. Si el navegador no puede crear un lienzo tan grande, el editor vuelve a probar hasta 16 megapíxeles y 4.096 píxeles. El GIF animado se reproduce en bucle y conserva la resolución hasta 1.920 píxeles en el lado mayor y 3 megapíxeles. Usa una paleta común con tramado para suavizar los degradados dentro de los 256 colores por fotograma que admite el formato. Después de cada descarga se muestran las dimensiones del archivo.

## Archivos

| Archivo | Función |
| --- | --- |
| [`decora/index.html`](../decora/index.html) y [`decora.css`](../decora/decora.css) | Página, botones, controles y adaptación a pantallas estrechas |
| [`decora/editor.js`](../decora/editor.js) | Foto, selección, capas, historial, zoom y descargas |
| [`decora/exportar.js`](../decora/exportar.js) | Compone el PNG y lee los fotogramas de las animaciones para el GIF descargable |
| [`recursos/historia.js`](../recursos/historia.js) y [`recursos/compartir.js`](../recursos/compartir.js) | Imagen vertical para Stories y WhatsApp con la foto enmarcada, y la ventana para compartirla. Comunes con Postales |
| [`recursos/gifs-1111.js`](../recursos/gifs-1111.js) | Dieciocho animaciones WebP y sus imágenes fijas, compartidas con Postales |
| [`recursos/imagen-local.js`](../recursos/imagen-local.js) | Carga y ajuste de fotos en el navegador, compartidos con Postales |
| [`assets/decora-lenay-deja-vu.webp`](../assets/decora-lenay-deja-vu.webp) | Miniatura de «deja vu» recortada a 960 × 720 para la muestra en portada y la foto inicial del editor. [Videoclip](https://www.youtube.com/watch?v=inDd7he_A4Q) · [Miniatura original](https://i.ytimg.com/vi/inDd7he_A4Q/maxresdefault.jpg) |
| [`index.html`](../index.html), [`styles.css`](../styles.css) y [`sitemap.xml`](../sitemap.xml) | Acceso al editor desde la portada e inclusión de su URL |

El GIF descargable se codifica con `gifenc` 1.0.3. El módulo y su licencia MIT están en [`decora/vendor/`](../decora/vendor/). El editor carga el codificador al pedir la descarga animada. Cada bloque `ANMF` de los WebP de 11:11 se recompone con la posición y duración que indica el archivo. En el GIF final, el primer fotograma contiene toda la composición y los siguientes actualizan solo los píxeles que cambian. [gifenc](https://www.npmjs.com/package/gifenc/v/1.0.3) · [Especificación del contenedor WebP](https://developers.google.com/speed/webp/docs/riff_container)
