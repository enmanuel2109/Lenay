# Postales de las 11:11

[Editor de Lenay](https://lenay-music.com/postales/) · [Digital Postcard, referencia](https://digitalpostcard.littleweb.world/)

El encargo fue crear una postal para escribir un deseo de las 11:11, escoger Barcelona o Miami, decorarla con GIFs y exportarla en PDF. La portada de Lenay muestra el anverso y el reverso de una postal de ejemplo junto al enlace al editor, justo después de los accesos rápidos. La idea de presentar primero el resultado viene del [catálogo de Little Web World](https://www.littleweb.world/).

## Revisión de Digital Postcard

Se revisaron la portada y los primeros controles en el navegador, el HTML y CSS públicos y las seis capturas compartidas por Enmanuel. Las capturas muestran la elección de sello, las dos caras de la vista de envío, el resultado descargado y el panel nativo de compartir en Android.

| Parte | Qué hace Digital Postcard | Cómo se adaptó a Lenay |
| --- | --- | --- |
| Entrada | El saludo se escribe letra a letra. Tras la entrada, los ejemplos cambian aproximadamente cada 3,4 s y el sello aparece con una animación de escala | Las dos ciudades se eligen desde el editor. Las dos caras de una postal de ejemplo acompañan a «Crear mi postal» en la portada |
| Preparación | El primer paso pide una foto y habilita el siguiente botón al elegirla. La foto se puede sustituir y encuadrar. El segundo paso ofrece texto o dibujo, con tipografía, tamaño, color y controles para deshacer y limpiar el dibujo | La tarjeta parte de una edición ilustrada de Miami o Barcelona. El deseo se escribe con vista previa y campos opcionales «Para» y «De» |
| Decoración | El tercer paso ofrece países, sellos y emojis, con selección visible. La acción principal avanza a la vista previa y el botón secundario vuelve al paso anterior | La ciudad determina paleta, sello y enlace a su tema. Se pueden colocar hasta tres GIFs de la colección 11:11. Las fichas de color melocotón y rosa distinguen la selección. En este paso también se puede cambiar la foto del marco |
| Vista previa | La tarjeta gira en el eje Y con perspectiva y una transición de medio segundo. La acción se puede deshacer volviendo a tocar la tarjeta. «Edit» vuelve al paso de decoración y «Send» lleva a exportar | «Ver reverso» y «Ver anverso» acompañan al mismo gesto. El giro tiene alternativa instantánea cuando el sistema solicita reducir movimiento |
| Envío | Compone las dos caras en un PNG. Ofrece compartir desde el sistema cuando hay compatibilidad, descargar, regresar y crear otra postal. Los botones primarios son verdes, los secundarios tienen borde y la navegación superior permite retroceder o cerrar | «Descargar PDF» genera dos caras de 6 × 4 pulgadas. «Compartir PDF» aparece en navegadores que admiten compartir ese archivo. «Atrás» conserva el borrador y «Otra postal» permite empezar de nuevo |

## Diseño y archivos

- **Miami.** Papel rosa y melocotón, matasellos MIA y miniatura de [«miami»](https://www.youtube.com/watch?v=me9K9opFQrU) ya presente en `assets/miami.webp`.
- **Barcelona.** Papel menta y crema, matasellos BCN y un retrato de Lenay tomando café en `assets/postal-barcelona-cafe.webp`. El retrato procede de la vista previa al compartir su página de música. [Página de Lenay](https://ffm.to/lenay_11) · [«barcelona» en YouTube](https://youtu.be/Eav0aV3iIqY)
- **Anversos de viaje.** `assets/postal-miami-1111.webp` y `assets/postal-barcelona-1111.webp` se generaron a partir del estilo de una postal antigua de Miami Beach, con «Saludos desde», el nombre ilustrado de cada ciudad y «11:11». Miami usa palmeras, edificios art déco y playa. Barcelona usa mosaicos, arquitectura y vistas del Mediterráneo. El espacio a la derecha permite montar el marco con la foto y los GIFs encima del arte.
- **Foto del marco.** «Cambiar foto» abre una imagen JPG, PNG, WebP o AVIF del dispositivo. La foto se recorta al centro para el marco y se procesa en el navegador. Se conserva al cambiar de ciudad y aparece en el PDF. «Usar foto de Lenay» devuelve la foto de la edición elegida.
- **GIFs.** Se reutilizan las dieciocho animaciones y sus fotogramas de `assets/gifs/`, detallados en [el contexto del proyecto](CONTEXTO.md#gifs-de-1111). Los GIFs se colocan en las dos esquinas superiores y en la inferior derecha del marco para dejar legible el nombre de la ciudad y Lenay. El deseo y la selección se procesan en el navegador.
- **Ejemplo de portada.** `assets/postal-ejemplo-anverso.webp` y `assets/postal-ejemplo-reverso.webp` muestran las dos caras de una postal de Barcelona generada por el editor. El anverso usa el mismo retrato con café que aparece por defecto al escoger Barcelona.
- **Controles.** Los botones y los pasos del editor usan la paleta pastel de la portada, con rosa, melocotón, menta y lila.
- **Música.** Cada ciudad abre su canción en YouTube, Spotify y iTunes. Los iconos de las tres plataformas están en `assets/iconos/` y provienen de [Simple Icons](https://simpleicons.org/).
- **Tipografía.** El deseo se escribe en Fraunces por defecto. Homemade Apple y Shadows Into Light cambian la vista del reverso y su exportación en PDF. Sus archivos y licencias se guardan en `assets/`.
- **PDF.** El anverso va en la primera página y el deseo en la segunda. Los GIFs aparecen animados en el anverso del editor y como imágenes fijas en el PDF. El editor usa la misma base gráfica para la vista previa y la exportación.
- **Imagen para Stories y WhatsApp.** «Compartir en Stories o WhatsApp» abre una ventana con una imagen JPG de 1080 × 1920, el logo y `lenay-music.com`. Muestra las dos caras o, con «En secreto», solo el anverso y la frase «Ya pedí mi deseo». El contenido evita los 250 px superiores y 340 px inferiores que tapa Instagram, salvo el logo, que asoma un poco por arriba. `recursos/historia.js` dibuja la imagen y `recursos/compartir.js` lleva la ventana, ambos comunes con Decora. La imagen se prepara antes de pulsar «Compartir» porque Safari exige que el menú se abra desde el toque.
- **Código.** `postales/index.html` contiene el editor, `postales/postales.css` su composición, `postales/editor.js` el recorrido y controles, `postales/postal.js` el dibujo de las caras y `postales/pdf.js` la exportación. La opción de compartir usa [Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Share_API).

El editor se prueba sirviendo la raíz según el [README](../README.md) y abriendo `/postales/`. Los módulos y las hojas de estilo usan versiones en las URLs igual que la portada. Al editarlos, se actualizan de dentro hacia fuera: primero las importaciones de `postal.js` y `pdf.js` en `editor.js`, luego las referencias de `editor.js` y las hojas de estilo en el HTML.
