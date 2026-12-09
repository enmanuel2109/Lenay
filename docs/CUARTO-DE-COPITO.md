# El cuarto de Copito

La habitación y el escritorio son dos entradas al mismo archivo de Lenay. El cuarto tiene un cuadro, una cámara, un tocadiscos, un ordenador, un gato negro y un reloj. Los primeros elementos abren carpetas, el ordenador cambia de vista y Copito abre su dedicatoria. El reloj descubre una nota que después queda en el escritorio. [Abrir el cuarto](https://enmanuel2109.github.io/Lenay/cuarto/)

## Qué se observó en las referencias

Se recorrieron las pantallas públicas, se abrieron objetos y ventanas, y se consultaron el catálogo y el código servido por las dos páginas. En Party Room se revisó el fotomatón hasta la indicación de permisos. En Little USB se creó una carpeta de prueba en el editor, se abrió y se recorrió la vista previa hasta el escritorio. La revisión de USB se hizo con esa muestra de la propia sesión.

| Aspecto | Party Room | Little USB | En Lenay |
| --- | --- | --- | --- |
| Llegada | Una pantalla de cumpleaños separa la entrada de la habitación. La sala invita a tocar objetos | Un ordenador beige abre la configuración. En la vista previa se arrastra un USB verde hasta el ordenador y aparece brevemente el estado de conexión | Se empieza dentro del cuarto. Un toque al ordenador o a la pestaña **Escritorio** abre el archivo y da una respuesta visual inmediata |
| Orientación | Escena frontal en píxeles con pared de notas, globos, pastel, fotomatón y mascota. Cada objeto anuncia su función por su forma o con una pista | Escritorio con fondo de colinas, iconos, barra superior y barra de tareas con reloj. El icono indica el tipo de contenido | Ilustración de papel y gouache en tonos habituales de Lenay. Cada objeto principal lleva su nombre y una zona táctil que sigue su posición a cualquier tamaño |
| Contenido | Las notas aparecen sobre una tarjeta que mantiene la sala detrás. El fotomatón abre una ventana propia. El pastel, los globos y la mascota reaccionan de formas distintas | Las carpetas agrupan notas, enlaces, imágenes, canciones y vídeos. Los iconos del editor se abren con doble clic. Las ventanas ofrecen minimizar, ampliar y cerrar | Cada carpeta abre una ventana que permite volver a la lista. Un toque abre tanto la carpeta como el archivo. La misma ventana sirve para notas, fotos y futuros materiales de audio o vídeo |
| Autoría | La visita lleva a crear una nota o una habitación. La cámara requiere permiso para tomar fotos | El editor ofrece añadir, editar y ordenar archivos. La vista previa muestra el escritorio del destinatario tras insertar su USB | Los visitantes abren los materiales del sitio y pueden explorarlos en cualquier orden. Las carpetas se preparan en el repositorio |
| Sorpresa | Globos, velas y mascota usan animaciones y sonidos. El script de la mascota omite el paseo si el dispositivo pide reducir el movimiento | El gesto de conectar el USB hace tangible el paso de objeto a archivo. La vista previa conserva la apariencia del escritorio | El ordenador conecta ambas vistas. El reloj deja una nota en el escritorio al descubrirla. Copito tiene un pequeño homenaje. El sitio evita sonidos automáticos y respeta la preferencia de reducir movimiento |

[A Little Party Room](https://partyroom.littleweb.world/) · [A Little USB](https://usb.littleweb.world/) · [Catálogo de Little Web World](https://www.littleweb.world/)

## Archivos de esta versión

| Entrada | Qué se puede abrir |
| --- | --- |
| Cuadro | El póster Pink Palmeras que se usó para la portada y el retrato con café de la postal de Barcelona. [Pink Palmeras](https://lenay.shop/products/poster-pink-palmeras) · [Página de música de Lenay](https://ffm.to/lenay_11) · [Visualizer de Barcelona](https://youtu.be/Eav0aV3iIqY) |
| Cámara | Un detalle de la miniatura de «no estás invitada». «Tomas de rodaje» queda marcado como pendiente hasta recibir el material. [Visualizer](https://www.youtube.com/watch?v=isovKgY6cks) |
| Tocadiscos | Las canciones de Miami y Barcelona, y dónde se reutilizó la palmera de los GIFs. [miami](https://open.spotify.com/track/6fIx39N69RVwx8PPjxnhXS) · [barcelona](https://open.spotify.com/track/1aF2WoJI9Cj35T8lXreHdE) |
| Copito | Una dedicatoria basada en lo que compartió Enmanuel. El gato del cuarto es una ilustración |
| Reloj | Una nota breve escrita para el cuarto que se incorpora al escritorio al abrirla |

## Cómo incorporar contenido

- [`cuarto/archivos.js`](../cuarto/archivos.js) contiene las carpetas y las fichas. Para sustituir «Tomas de rodaje», conserva su `id`, retira `pending: true`, escribe la descripción aprobada y añade el vídeo en `media`. Cada archivo tiene un identificador estable para conservar la marca de lectura cuando se cambie el título o se amplíe el contenido.
- Guarda únicamente los archivos que se vayan a publicar en el repositorio. Una ficha puede llevar enlaces o un objeto `media` con `type: 'image'`, `'video'` o `'audio'` y una ruta `src`. Las fotos admiten texto alternativo y dimensiones. Los vídeos admiten `poster` y una pista `captions` en WebVTT. Los reproductores se crean al abrir la ficha y se retiran al cerrarla.
- [`cuarto/index.html`](../cuarto/index.html), [`cuarto/cuarto.css`](../cuarto/cuarto.css) y [`cuarto/cuarto.js`](../cuarto/cuarto.js) gestionan la escena, su vista de escritorio, el teclado y el diálogo. Se guarda únicamente la lista de identificadores abiertos en el navegador.
- [`assets/cuarto-copito.webp`](../assets/cuarto-copito.webp) y [`assets/cuarto-copito-672.webp`](../assets/cuarto-copito-672.webp) son las dos exportaciones de una ilustración original generada para la web. El encargo visual fue una habitación en gouache y papel con luz de tarde, un cuadro de palmeras, una cámara lila, un ordenador menta con un USB, un gato negro y un reloj. Las zonas de interacción se ubican en coordenadas relativas a la ilustración.

<details>
<summary>Encargo original de la ilustración</summary>

La ilustración se generó en ChatGPT con estas instrucciones.

> Use case: illustration-story. Create the finished single background illustration for a collectible web room called El cuarto de Copito. Wide landscape, about 3:2, front-on room vignette with a visible floor (camera deliberately straight, no fisheye). A tactile indie music scrapbook brought to life, editorial paper diorama with hand-painted gouache, quiet daylight, subtle printed-paper grain, soft depth. Warm ivory, faded blush and dusty mint, muted teal, peach, soft chestnut. A private listening room and film-editing corner, intimate, warm, playful, gorgeous crafted art with ample negative space. DESIGN EXACTLY FOUR distinct readable interactive props with strong spacing: (1) on the LEFT wall near x=25%, y=34%, one large warm wood framed landscape photo of a palm-lined seafront, plain border, (2) on the RIGHT near x=72%, y=42%, a mint-and-ivory translucent late-1990s desktop monitor on a wooden desk, dark mulberry powered-off screen with a faint glint, an obvious little pastel lilac USB stick and film gear on the desk, (3) on the LEFT side floor or low stool near x=26%, y=70%, a prominent pale lilac camcorder with lens, (4) a sweet recognizable BLACK domestic cat at x=55%, y=80% in the uncluttered foreground on a faded blush rug, black head and body, curled tail and subtle dark fur detail, resting upright, eyes softly open. ALSO one small cream round wall clock near the top middle x=51%, y=20% with clock hands, no numerals. A window on the far left or a restrained palm shadow supplies golden hour. Small filming details allowed at the outer edges only. Keep the four key props visually separate and well inside the image. No people, no text, no typography, no watermark, no painted UI, no obvious existing computer brand or operating system, no fantasy creatures, no imitation of any game or another illustrated website. The cat is a gentle tribute, not a mystical mascot. Full bleed illustration edge to edge, no white or external frame.

</details>


## Cintas recuperadas en el juego

Después de completar un recorrido de [Copito y la otra cara de las 11:11](JUEGO-DE-COPITO.md), el escritorio muestra una carpeta llamada «Cintas de Copito». El enlace `cuarto/?archivo=cintas` abre el escritorio y, si hay cintas recuperadas en ese navegador, abre también la carpeta. Cada entrada se edita en `copitoTapes` dentro de `cuarto/archivos.js`.
