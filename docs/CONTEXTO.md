# Contexto del proyecto Lenay

La web reúne la música, los videoclips y el material visual de Lenay en una página que también dirige a su tienda. Enmanuel pidió partir de las opciones que ofrecía la web de Emilia en 2024 y usar la identidad de Lenay Merch para la tipografía, las imágenes y el color. Para 11:11, el tablero de Lenay y el fan art de @remind_lenay marcaron el giro hacia nubes rosas y lilas, brillos puntuales y un logotipo de gel rosa. La portada dice **«Let’s make a wish»** y el saludo **«ola ke ase!!!»** abre las experiencias. [Tablero de Lenay](https://pin.it/7ISRyYZXL)

- [Web publicada](https://lenay-music.com/)
- [Repositorio](https://github.com/enmanuel2109/Lenay)
- [Historial de la rama publicada](https://github.com/enmanuel2109/Lenay/commits/codex/primer-sitio-lenay/)
- [Pull request del sitio](https://github.com/enmanuel2109/Lenay/pull/1)
- [Auditoría de SEO e ideas para la web](SEO-E-IDEAS.md)
- [Editor de postales 11:11 y análisis de Digital Postcard](POSTALES-11-11.md)
- [Editor de fotos 11:11 y análisis de Bedazzle](DECORA-1111.md)
- [El cuarto de Copito y análisis de Party Room y Little USB](CUARTO-DE-COPITO.md)
- [Copito por la ciudad...](JUEGO-DE-COPITO.md)
- [Guardar y recuperar el progreso](PROGRESO.md)

## Qué ofrece la web

| Destino | Qué encuentra el visitante |
| --- | --- |
| `#inicio` | Logo rosa de Lenay, retrato, televisor de 11:11 y accesos al álbum y a las postales |
| `#escuchar` | Seis plataformas para escuchar 11:11, también disponibles en la ventana que se abre al entrar |
| `#experiencias` | Postales, editor de fotos, chat, juego y cuarto |
| `#musica` | Álbum 11:11 y playlist This Is Lenay. Muestra las canciones con enlaces a Spotify y carga los reproductores si se aceptan las cookies opcionales |
| `#videos` | El visualizer de «11:11» destacado y las tarjetas de «no estás invitada», «miami» y «heavy». Todas abren YouTube |
| `#stickers` | Boludino, Disco Concha y De fiesta, con un botón que abre el pack de Sticker.ly |
| `#gifs` | Dieciocho animaciones de 11:11 con controles de reproducción y pausa |
| `/postales/` | Editor de deseos de las 11:11. Miami, Barcelona, GIFs y descarga en PDF |
| `/decora/` | Decoración de fotos con los GIFs de 11:11 y descarga en PNG o GIF animado |
| `/boluda/` | Chat ficticio con respuestas de Boluda y reacciones |
| `/juego/` | Plataformas de Copito en Miami y Barcelona. Las once cintas abren la habitación de Copito |
| `/cuarto/` | Habitación ilustrada con ocho secretos detrás de cámaras que se desbloquea al completar el juego |
| `/progreso/` | Tarjeta con QR, enlace y código para llevar el progreso de Copito a otro dispositivo |
| `#tienda` | Camiseta 11:11, sudadera Yay, póster 11:11 y stickers Yay, cada uno con enlace a su ficha, y acceso a toda la tienda |
| `/privacidad/`, `/cookies/` y `/aviso-legal/` | Páginas legales, enlazadas desde el pie y desde las preferencias de cookies |
| Pie de página | Los dos canales de YouTube, los perfiles principales de Instagram, TikTok y GIPHY, las páginas legales y «Configurar cookies» |

## Accesos de la portada

- Los enlaces del álbum aparecen en dos sitios por petición de Lenay: en una ventana al entrar, en todos los dispositivos, y en «Escucha 11:11», al inicio de la página. La ventana copia los enlaces de la página, sale una vez por pestaña y se cierra con la X, con Escape o tocando fuera. El aviso de cookies espera a que se cierre.
- «Playlists» reúne 11:11 y This Is Lenay en dos tarjetas iguales. Todas las canciones están a la vista, sin desplazamiento interno.
- El aviso de cookies ofrece «Denegar» y «Permitir» con el mismo peso visual. «Ver preferencias» abre el detalle por servicio. El texto debe seguir siendo breve para no tapar la portada en móvil. La lógica está en `spotify.js`.
- Las experiencias aparecen en orden de postales, editor, chat, juego y cuarto. Cada página tiene un botón «Volver a Lenay» en la cabecera.
- Después de las experiencias aparecen las playlists, los videoclips, los stickers, los GIFs y la tienda. La galería muestra doce animaciones al inicio y seis al abrir «Ver más».

## Estilo compartido

Medidas comunes (en `once-once.css`, `:root`):

- **Letra:** Fraunces para títulos, en tres tamaños (`--title-page`, `--title-section`, `--title-card`). Inter para lo demás: `--subtitle-size` en párrafos, `--label-size` en botones y etiquetas, `--small-size` en notas.
- **Botones:** todos miden `--button-height` y usan `--label-size` con peso 650. En una tarjeta con texto van a la izquierda; bajo una lista o cuadrícula, centrados.
- **Márgenes:** `--panel-padding` en tarjetas, `--frame-padding` en los marcos del juego, el chat, el cuarto y Decora, y `--card-gap` entre tarjetas.
- **Ancho:** en las subpáginas, la cabecera, el título y el contenido comparten `--page-width` (64rem como máximo).
- **Títulos de página:** la última parte va en `<em>`, en lila.
- **Videoclip destacado:** ocupa dos columnas y su texto cae en la tercera, a plomo con la tarjeta de abajo.

- Hay un solo botón en toda la web, `.button`, lila y con brillo. `.button-pink` marca la acción principal de una tarjeta o página. No hacen falta más variantes.
- En la portada, cada título de sección lleva como mucho una acción, siempre un `.button` a la derecha y con un texto corto para que quepa en la misma línea en el móvil.
- Las tarjetas y los paneles usan degradados rosa y lila con sombra suave. El crema queda para dibujos, postales, los relojes del juego y sus botones.
- Las subpáginas, las páginas legales y la 404 comparten la cabecera y el cielo de `experiencias.css`.
- Los brillos siguen el [tablero dream pop de Lenay](https://pin.it/2KiJdXYYy): un punto blanco intenso, rayos finos, halo rosa y purpurina que cambia de color. No se usan estrellitas planas. Están en `assets/brillos/` y se generan con `python3 scripts/brillos.py assets/brillos`: `destello.webp` para la portada, las cabeceras y la imagen de Stories, y `purpurina.webp` para el marco de los GIFs elegidos en Postales, con una versión fija para quien reduce el movimiento. `assets/iconos/destello.svg` ya no se usa.
- La 404 ocupa la ventana entera con el cielo de la portada y el televisor marcando las 4:04, con Copito en Miami. No usa JavaScript y sus rutas son absolutas, porque GitHub Pages la sirve desde cualquier dirección.

## Las 11:11

A las 11:11, por la mañana y por la noche y según el reloj de cada persona, la portada se convierte durante un minuto en un cielo donde pedir un deseo. La idea reúne el [tablero dream pop](https://pin.it/2KiJdXYYy), con su chica que sopla estrellas y su cielo lila, y la portada del álbum, donde Copito mira una estrella fugaz.

El gato de la portada de 11:11 es Copito, el mismo del juego y del cuarto. Los textos lo llaman siempre por su nombre. En «Escucha 11:11», su dibujo cobra vida: una luz recorre la estela dibujada, se encienden las estrellas y Copito mueve la cola. Va sin texto ni botón, solo con los enlaces a las plataformas, para no repetir la tarjeta del juego. `scripts/copito_portada.py` genera sus fotogramas (`assets/once-once/copito-lapiz.webp`) deformando el lápiz original, sin dibujar nada nuevo. Con movimiento reducido, el dibujo queda quieto.

- El 11:11 se dibuja con brillantina y once estrellas. Cada deseo enciende una. Con once se completa la constelación.
- El deseo se escribe, se sopla y sus letras se deshacen hasta formar la estrella. El texto no se guarda ni se envía. Solo pasa a Postales, dentro de la misma pestaña, si la persona elige escribirlo en una postal.
- La escena va antes que la ventana del álbum si se entra en ese minuto. En el resto de páginas se abre sola en cuanto dan las 11:11, sobre lo que haya en pantalla: el juego se pausa y los vídeos se detienen hasta que se cierra. Solo espera a que acaben la puerta y la noche del cuarto. Sale una vez por pestaña y se puede volver a abrir desde el contador.
- El resto del día, el televisor marca la hora real y el contador de la portada dice cuánto falta. Al tocarlo pasa una estrella fugaz.
- Para probarla a cualquier hora se añade `?hora=1111` a cualquier página, o `?hora=1110` para que falten 15 segundos. No guarda estrellas y, al terminar ese minuto, el contador vuelve a la hora real.
- `deseo/hora.js` lleva el tiempo y las estrellas, `deseo/deseo.js` el contador y la apertura, `deseo/escena.js` los pasos y `deseo/cielo.js` el dibujo. La escena se descarga solo cuando hace falta. Con el movimiento reducido, el cielo se ve quieto.

## Chat con Boluda

En `/boluda/` se puede escribirle a Boluda y reaccionar con emojis. La conversación usa las frases de Enmanuel, el dibujo de Boludino con su lazo rosa y una animación de escritura basada en el video de referencia. [Contexto y archivos del chat](CHAT-CON-BOLUDA.md).

## La referencia de Emilia en 2024

La primera referencia fue la [captura del 20 de mayo de 2024 en Wayback Machine](https://web.archive.org/web/20240520205654/https://www.emiliamp3.com/). La [consulta de disponibilidad](https://archive.org/wayback/available?url=www.emiliamp3.com&timestamp=20240520205654) confirmó la captura. El reproductor del archivo devolvió HTTP 503 durante la consulta, así que la revisión de la interfaz se hizo con el recorrido de pantalla `VID_20261208_213503.mp4` que compartió Enmanuel.

El vídeo muestra una franja de Shop y un aviso en movimiento. El bloque izquierdo agrupa música, juego, Spotify y stickers. El derecho muestra .mp3 Tour, una caja de CD que gira, vídeos y acceso a outfits. La acción «Escúchalo aquí» lleva a una página con plataformas como Spotify, Apple Music, Amazon Music, YouTube y TikTok. También se ve la entrada al [juego de Emilia](https://www.emiliamp3game.com/) y la salida a [su pack en Sticker.ly](https://sticker.ly/s/DIZ14E).

Ese recorrido dio lugar a los accesos rápidos de Lenay, las tarjetas de vídeo, el espacio del juego y la decisión de usar Sticker.ly para añadir el futuro pack. La primera portada usaba la sesión de No estás invitada y recortes de Lenay. El sitio reúne en una sola página el contenido disponible de la artista.

- [En Agenda sobre el estreno de la web de Emilia](https://enagenda.com.ar/nota/15479/al-estilo-de-los-2000-emilia-dio-a-conocer-su-propia-pagina-web/)
- Capturas de prensa de la interfaz [primera](https://enagenda.com.ar/uploads/ckeditor/2023/10/20231018151850_lajoaqui.png) y [segunda](https://enagenda.com.ar/uploads/ckeditor/2023/10/20231018152921_em.png)
- [Agencia UNQ en El Destape Radio sobre la estética de los 2000, los stickers y los juegos](https://www.eldestaperadio.com/sociedad/sociedad/pop-jeans-tiro-bajo-y-tecnologia-analogica-vuelven-los-2000--2024610141420)

## Investigación de diseño y redacción

La revisión comparó cómo las webs de artistas dan prioridad a un lanzamiento, titulan sus secciones y ofrecen acciones. La tipografía y los nombres corresponden a lo observado durante la revisión de esas páginas. Pueden variar con cada campaña.

| Referencia | Qué se estudió |
| --- | --- |
| [The Marías](https://www.themarias.us/) | Portada que prioriza el lanzamiento, navegación en minúsculas y contraste entre Rajdhani y Oxanium |
| [beabadoobee](https://www.beabadoobee.com/) | Fotografía como elemento principal, Authentic Sans y botones rectangulares compactos |
| [Sabrina Carpenter](https://www.sabrinacarpenter.com/) | Marcos analógicos y el uso de IM Fell English SC y DW Pica SC en su campaña |
| [Nathy Peluso](https://www.nathypeluso.com/) | Titulares directos, bloques marcados y el ritmo de Space Mono |
| [Chappell Roan](https://www.iamchappellroan.com/) | Nombres reales de lanzamientos y ediciones, Overpass y botones con borde |
| [Laufey](https://www.laufeymusic.com/) y [A Very Laufey Day](https://averylaufeyday.com/) | Crimson Pro en navegación, Tilda Grande en titulares y acciones con borde fino |
| [PinkPantheress, Fancy That](https://shop.pantheress.pink/collections/fancy-that) | Arte y nombres de una colección, con fichas que usan JetBrains Mono |
| [Clairo](https://clairo.com/) y [Melanie Martinez](https://www.melaniemartinezmusic.com/) | Una identidad tipográfica sobria por un lado y un universo visual ligado a la campaña por el otro |
| Tiendas de [Billie Eilish](https://store.billieeilish.com/), [Olivia Rodrigo](https://store.oliviarodrigo.com/) y [Gracie Abrams](https://shop.gracieabrams.com/) | Relación entre el lanzamiento, la foto de producto y el enlace de compra |

También se revisaron casos de [Columbia Records](https://funkhaus.us/work/consumer/columbia-records-consumer/), [Lady Gaga](https://www.commarts.com/webpicks/lady-gaga), [Katy Perry](https://www.dcoed.com/case-studies/katy-perry/), [Ed Sheeran](https://journey.world/projects/play-by-ed-sheeran-immersive-album-launch/), [CASisDEAD](https://www.derrick.dk/projects/landing-for-casisdead-deadcorp-artist-aghast6), [Snoop Dogg](https://310interactive.com/case-study/snoop-dogg/), [Lalah Hathaway](https://untold.works/work/lalah-hathaway) y [DIVINE](https://atsstudio.com/case-studies/divine-walking-on-water-album-launch-website/) para ver cómo una campaña musical organiza arte, lanzamiento y contenido interactivo.

En Lenay, las acciones describen su destino con frases breves como «Ver videoclips», «Abrir en Spotify» e «Ir a la tienda». Los nombres de las canciones siguen su escritura en YouTube. Fraunces se usa para titulares, e Inter para navegación, botones y texto. El logo manuscrito procede de Lenay Merch. Los botones tienen bordes finos y tonos pastel sobre un fondo crema.

## Fuentes de Lenay

### Música, vídeos y perfiles

| Fuente | Uso en el proyecto |
| --- | --- |
| [Lenay Music](https://www.youtube.com/@LenayMusic) | Canal de referencia para títulos, vídeos y miniaturas |
| [Lenay](https://www.youtube.com/@Lenayiskindofcool) | Canal de contenido y vlogs, enlazado desde el pie |
| [This Is Lenay](https://open.spotify.com/playlist/37i9dQZF1DZ06evO2OE1yB) | Playlist facilitada por Enmanuel, con [reproductor integrado](https://open.spotify.com/embed/playlist/37i9dQZF1DZ06evO2OE1yB) y enlace directo |
| [11:11](https://www.youtube.com/watch?v=9T7vFBToPtA) | Visualizer que encabeza los videoclips. El [enlace de la canción](https://ffm.to/lenay_11) se consultó como referencia |
| [No estás invitada](https://ffm.to/noestasinvitada) | Enlace de plataformas consultado para el lanzamiento que inspira la portada |
| [GIPHY de Lenay](https://giphy.com/lenaychantelle) | Referencia de animaciones y enlace público desde la galería y el pie |
| [Instagram @lenay11](https://www.instagram.com/lenay11/) y [TikTok @lenay](https://www.tiktok.com/@lenay) | Perfiles principales enlazados en el pie |

También se tuvieron como referencias los perfiles facilitados por Enmanuel sobre contenido en español, clips y Coachella. Se conservan aquí para futuras consultas, con la autoría de las cuentas secundarias pendiente de confirmar cuando corresponda.

- Instagram [@unagringahablandoespanol](https://www.instagram.com/unagringahablandoespanol/), [@lenay.vibes](https://www.instagram.com/lenay.vibes/) y [@lenayenloscomentarios](https://www.instagram.com/lenayenloscomentarios/)
- TikTok [@unagringahablandoespanol](https://www.tiktok.com/@unagringahablandoespanol) y [@lenaycoachellayay](https://www.tiktok.com/@lenaycoachellayay)

| Archivo local | Vídeo | Miniatura original |
| --- | --- | --- |
| `assets/visualizer-1111.webp` | [11:11](https://www.youtube.com/watch?v=9T7vFBToPtA) | [YouTube](https://i.ytimg.com/vi/9T7vFBToPtA/maxresdefault.jpg) |
| `assets/no-estas-invitada.webp` | [no estás invitada](https://www.youtube.com/watch?v=isovKgY6cks) | [YouTube](https://i.ytimg.com/vi/isovKgY6cks/maxresdefault.jpg) |
| `assets/miami.webp` | [miami](https://www.youtube.com/watch?v=me9K9opFQrU) | [YouTube](https://i.ytimg.com/vi/me9K9opFQrU/maxresdefault.jpg) |
| `assets/heavy.webp` | [heavy](https://www.youtube.com/watch?v=zb3QswJ-WQ8) | [YouTube](https://i.ytimg.com/vi/zb3QswJ-WQ8/maxresdefault.jpg) |

Las tarjetas usan miniaturas WebP de 640 × 360 píxeles, salvo la destacada, de 960 × 540. La reproducción de esos vídeos se hace en YouTube. Las muestras de los editores usan el retrato con café y la miniatura de «deja vu». [Postales](POSTALES-11-11.md#diseño-y-archivos) · [Decora tu foto](DECORA-1111.md#archivos)

### Tienda, portada y stickers

La [tienda oficial](https://lenay.shop/) aportó el logo, el arte y los productos que aparecen en la página.

| Archivo local | Uso y procedencia |
| --- | --- |
| `assets/logo.webp` | Logo transparente de Lenay para la cabecera, la portada y el pie. [PNG original](https://lenay.shop/cdn/shop/files/logo.png?v=1754761172) |
| `assets/pink-palmeras.webp` | Foto de 800 × 800 para la playlist This Is Lenay. La foto con la bebida helada queda solo en la cabecera de la portada. [Póster Pink Palmeras](https://lenay.shop/products/poster-pink-palmeras), [PNG original](https://lenay.shop/cdn/shop/files/1752426773_1.png?v=1754783238) |
| `assets/tienda/*.webp` | Fotos de la [camiseta 11:11](https://lenay.shop/products/11-11-t-shirt), la [sudadera Yay](https://lenay.shop/products/yay-a-hoodie), el [póster 11:11](https://lenay.shop/products/11-11-poster) y los [stickers Yay](https://lenay.shop/products/yay-stickers), tomadas de la tienda el 30 de diciembre de 2026. La portada no muestra precios para que no queden desfasados |
| `assets/pack.webp` | Sin uso. El pack ya no está en la tienda. Foto de 650 × 650 de la tarjeta anterior. [Pack No estás invitada](https://lenay.shop/products/pack-no-estas-invitada), [JPG original](https://lenay.shop/cdn/shop/files/pack.jpg?v=1755906498) |
| `assets/palmera-fondo.png` | Patrón PNG de 266 × 266 de la palmera oficial, aplicado de forma repetida con opacidad de 0,28. [GIF original](https://cdn.shopify.com/s/files/1/0968/5395/0832/files/palm_giphy.gif?v=1754778895) |
| `assets/palmera.webp` | Variante estática tintada que se conserva de la primera versión del fondo. [Mismo recurso original](https://cdn.shopify.com/s/files/1/0968/5395/0832/files/palm_giphy.gif?v=1754778895) |
| `assets/stickers/boludino.webp` y `assets/stickers/fiesta.webp` | Recortes de Boludino y De fiesta, a 320 × 320. [Hoja de stickers](https://lenay.shop/products/stickers-no-estas-invitada-1), [foto original](https://lenay.shop/cdn/shop/files/kiss-cut-sticker-sheet-white-front-68a8e70f9b1a3.jpg?v=1755899675), [Boludino holográfico](https://lenay.shop/products/sticker-holografico-boludino) |
| `assets/stickers/disco-concha.webp` | Recorte de Disco Concha a 320 × 320. [Sticker holográfico](https://lenay.shop/products/sticker-holografico-disco-concha), [foto original](https://lenay.shop/cdn/shop/files/kiss-cut-holographic-stickers-grey-3x3-front-689786a02f422.jpg?v=1754760871) |
| `assets/stickers/{boludino,disco-concha,fiesta}.png` y `assets/lenay-stickers.zip` | PNG transparentes de 512 × 512 y copia agrupada para preparar el pack de Sticker.ly |
| `assets/icon.png` | Icono de 96 × 96 preparado a partir de Boludino |

El botón público «Añadir a WhatsApp» abre [el pack de Lenay en Sticker.ly](https://sticker.ly/s/9T891K). Se retiraron el acceso de descarga y la guía de instalación de la página. El ZIP se conserva entre los archivos del repositorio. Referencias de la integración [Sticker.ly](https://sticker.ly/) y [ayuda de WhatsApp](https://faq.whatsapp.com/1056840314992666/).

### GIFs de 11:11

Los archivos originales proceden de la carpeta de GIFs de Lenay. Los trece GIFs sumaban alrededor de 110 MB. La primera colección se preparó en dos WebP por GIF en `assets/gifs/`, uno fijo con el sufijo `-imagen.webp` y otro animado con el sufijo `.webp`. El lado mayor mide hasta 192 px. Al reducir fotogramas se acumularon sus intervalos para conservar la duración del ciclo.

| GIF original | Nombre base en `assets/gifs/` | Dónde aparece |
| --- | --- | --- |
| `Palmera.gif` | `palmera` | Galería |
| `Estrella Fugaz.gif` | `estrella-fugaz` | Galería |
| `Iguana.gif` | `iguana` | Galería |
| `Seashell + Bola de Boliche.gif` | `disco-concha` | Galería |
| `Gato.gif` | `gato` | Galería, con el nombre «Copito» |
| `Saturno.gif` | `saturno` | Galería |
| `Lenay.gif` | `lenay` | Galería |
| `Camioneta.gif` | `camioneta` | Ver más |
| `Caracola.gif` | `caracola` | Ver más |
| `Flor Rubra.gif` | `flor-rubra` | Ver más |
| `Hammock.gif` | `hamaca` | Ver más |
| `Iguana2.gif` | `iguana-dibujo` | Ver más |
| `Mango.gif` | `mango` | Ver más |

La sección «Stickers de Lenay» añadió «Deseo en las nubes», «Copito bajo la luna», «Guitarra», «Lenay se asoma» y «Lenay de neón». Están en la galería y en los dos editores. Con ellos la colección suma dieciocho animaciones. La galería ya no ofrece descargas.

La palmera de la galería viene de la carpeta de 11:11. El patrón de fondo viene del GIF de la tienda. La concha de la galería y la imagen del sticker también tienen orígenes distintos.

### Tipografías y referencias técnicas

- [Inter](https://fonts.google.com/specimen/Inter) se guarda en `assets/inter.woff2` con su [licencia OFL](../assets/OFL-Inter.txt).
- [Fraunces](https://fonts.google.com/specimen/Fraunces) se guarda en `assets/fraunces.woff2` con su [licencia OFL](../assets/OFL-Fraunces.txt).
- Los reproductores de Spotify son iframes con carga diferida que `spotify.js` crea tras el consentimiento. Sin él, la página no contacta con Spotify. [Documentación de Spotify Embeds](https://developer.spotify.com/documentation/embeds)
- GitHub Pages sirve la raíz de la rama publicada. Las rutas de recursos son relativas para que funcionen en `lenay-music.com` y en la vista local. [Configuración de GitHub Pages por rama](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Decisiones de las revisiones

| Revisión | Resultado |
| --- | --- |
| Primera versión `7b85b56` | Portada, enlaces a YouTube, stickers, tienda y espacio para el juego |
| Multimedia `d0a8d1d` | Embed de Spotify y los 13 GIFs de 11:11 |
| Dirección visual `f824c60` | Portada de recortes, papel, foto, palmeras y piezas de Lenay |
| Textos y tipografía `cf245fa` | Frases más cortas, títulos de la música y botones de borde fino |
| Revisión móvil y escritorio `f625fe8` | Alineación de la portada, vuelta al pastel y botón de WhatsApp preparado para Sticker.ly |
| Patrón y stickers `f1b321b`, `1feedfd` | Patrón PNG tenue en el fondo, retirada de la nota de Sticker.ly y revisión de caché |
| Revisión de portada y código `f12c20d` | Saludo exacto «ola ke ase!!!», navegación por teclado, recursos versionados y galería que recupera las imágenes fijas al cerrar «Más GIFs» o cambiar de pestaña |
| SEO | Título, términos de búsqueda, ficha para compartir y sitemap. La auditoría y las propuestas de interacción están en [SEO e ideas](SEO-E-IDEAS.md) |

Las capturas `1000349694`, `1000349699` y `1000349700` mostraron la alineación del logo, el resultado móvil y la antigua descarga de stickers. La captura `Screenshot_2026-12-08-22-27-27-769_com.android.chrome.webp` sirvió de referencia para mantener los colores pastel al reincorporar el fondo de palmeras. El vídeo de Emilia y estas capturas fueron material de revisión, mientras que los archivos que carga la web están inventariados arriba.

## Cómo continuar

- **Portada y estilos.** La portada vive en la sección `.album-hero` de `index.html`. La paleta, los tamaños de títulos y los brillos se mantienen en `once-once.css`. Los controles y componentes comunes se reparten entre `styles.css` y `experiencias.css`. El fondo tenue de palmeras se aplica en la portada.
- **Imágenes de la portada.** El logo, la foto de la tele y la pegatina se sirven en AVIF con dos anchos (`lenay-gel-480.avif`, `-720`…) y el WebP original queda de respaldo. Si cambia un original, hay que volver a generar sus AVIF. El cielo se precarga en el `<head>` con el mismo corte de `42rem` que usa `once-once.css`. La ventana «Escucha 11:11» y las playlists usan `portada-208.webp`.
- **Stickers.** La opción «Añadir a WhatsApp» abre el pack de Lenay compartido en Sticker.ly.
- **Juego.** El acceso en «Experiencias» y el botón de la tarjeta `#juego` llevan a `juego/`. Los recorridos están en `juego/niveles.js` y los vídeos del cuarto en `cuarto/archivos.js`. Consulta la [documentación del juego](JUEGO-DE-COPITO.md) para ajustar un recorrido o una recompensa.
- **GIFs.** Cada tarjeta tiene una imagen fija en `src` y la animación en `data-animation` del botón. `gifs.js` habilita los botones, mantiene `aria-pressed` al día y detiene las animaciones al ocultarse la pestaña. Las imágenes fijas y el desplegable siguen disponibles sin JavaScript.
- **Pruebas.** Seguir el [README](../README.md) para arrancar en local, revisar rutas y publicar. Al cambiar la interfaz, comprobar la portada con teclado, la navegación y el diseño en móvil, tableta y escritorio. Las pruebas de recursos locales se pueden ejecutar sin contactar con las plataformas externas.
