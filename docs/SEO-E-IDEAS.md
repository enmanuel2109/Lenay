# SEO e ideas para Lenay

Se revisó el HTML que sirven las portadas públicas, desde el título hasta las etiquetas para compartir y los datos estructurados. La comparación recoge lo observado el 8 de diciembre de 2026. Las webs de artistas cambian con cada campaña.

## Qué encontramos en el código

| Web | Qué declara su HTML | Aplicación en Lenay |
| --- | --- | --- |
| [Nathy Peluso](https://www.nathypeluso.com/) | Título y descripción en español, imagen para compartir y etiqueta `meta keywords`. La portada consultada seguía incluyendo «Business Woman» en esa lista | Usar términos actuales ligados a la música y el contenido de Lenay, con una descripción concreta en español |
| [The Marías](https://www.themarias.us/) | URL canónica, título con el nombre de la banda, tarjeta social y datos `WebSite`. Descripción vacía en el HTML consultado | Mantener una URL canónica y aprovechar la descripción para explicar qué hay en la web |
| [beabadoobee](https://www.beabadoobee.com/) | URL canónica, datos `WebPage` y `WebSite`, e imagen social con tamaño y tipo declarados | Especificar tamaño, tipo y texto alternativo para la imagen de Lenay |
| [Sabrina Carpenter](https://www.sabrinacarpenter.com/) | URL canónica, tarjeta social y entidades `WebPage`, `WebSite` y `Organization` | Identificar la página y la artista con datos estructurados de alcance parecido a lo que realmente ofrece la portada |
| [Chappell Roan](https://www.iamchappellroan.com/) | URL canónica, imagen para compartir preparada para la campaña y datos `WebPage`, `WebSite` y `Organization` | Poner en la vista previa una foto reconocible de la campaña No estás invitada |
| [Laufey](https://www.laufeymusic.com/) | URL canónica, datos `WebPage` y `WebSite`, e integraciones para música y comunidad. La descripción de portada era «Official Site» | Aprovechar nombres concretos como This Is Lenay y GIFs de 11:11 en la descripción |
| [PinkPantheress, Fancy That](https://shop.pantheress.pink/collections/fancy-that) | URL canónica de la colección, imagen social y texto que describe formatos y productos del lanzamiento | Escribir la ficha para la página a la que lleva el enlace. Si hay una futura sección propia, darle sus propios metadatos |
| [Clairo](https://clairo.com/) | Título corto, URL canónica e imagen preparada para compartir con dimensiones declaradas | Usar los recursos de la artista también en las vistas previas |
| [Lenay Merch](https://lenay.shop/) | URL canónica de la tienda, nombre de sitio en Open Graph y datos `Organization` y `WebSite` | Conservar el acceso directo a la tienda y dedicar la descripción de esta web a música, GIFs y stickers |

El HTML publicado de Lenay ya tenía URL canónica, una descripción, Open Graph, una galería que carga animaciones bajo demanda y un reproductor de Spotify con carga diferida. La revisión añadió un título que describe el contenido, datos de la página y la artista, detalles para la imagen al compartir y un sitemap. El bloque JSON-LD se declara directamente en el HTML.

## Términos y metadatos

| Búsqueda o intención | Dónde está representada |
| --- | --- |
| Lenay Music, canciones y videoclips de Lenay | Título de la página, tarjetas de vídeo, canal de YouTube y datos de la artista |
| «no estás invitada», «miami» y «heavy» | Descripción y títulos de las tarjetas de vídeo |
| This Is Lenay | Descripción, título de la sección de música y enlace a Spotify |
| GIFs de 11:11 | Título, descripción y galería |
| Stickers de Lenay para WhatsApp | Descripción y sección con la muestra de stickers |
| Tienda de Lenay | Descripción, botones de tienda y enlace a Lenay Merch |

La lista de términos también está en `WebPage.keywords`, dentro del bloque JSON-LD de `index.html`. La etiqueta antigua `meta name="keywords"` apareció en una de las ocho webs de referencia y Google la ignora para indexar y posicionar páginas. Los datos estructurados describen el contenido y vinculan los perfiles de Lenay. El título y la descripción pueden servir a Google para componer el resultado, cuyo texto final puede variar según la búsqueda.

- [Etiquetas que admite Google Search](https://developers.google.com/search/docs/crawling-indexing/special-tags)
- [Títulos en Google Search](https://developers.google.com/search/docs/appearance/title-link) y [fragmentos de resultados](https://developers.google.com/search/docs/appearance/snippet)
- [Schema.org WebPage](https://schema.org/WebPage), [MusicGroup, que admite solistas](https://schema.org/MusicGroup) y [keywords](https://schema.org/keywords)
- [Protocolo Open Graph](https://ogp.me/)

La [URL del sitemap](https://lenay-music.com/sitemap.xml) incluye la portada, las cinco experiencias y las tres páginas legales. Los fragmentos como `#gifs` y `#stickers` apuntan a secciones de esa página. El sitemap se puede enviar desde una propiedad de prefijo de URL que cubra `https://lenay-music.com/` en Search Console.

Si una actividad llega a tener su propia página, como un juego o un taller de postales, podrá tener una URL compartible, su título y descripción, una imagen de vista previa y una entrada en el sitemap. Las tres tarjetas actuales llevan a YouTube. Para trabajar la aparición de un vídeo en el buscador tendría sentido diseñar primero una página cuyo propósito principal sea verlo.

- [Crear y enviar un sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap?hl=es)
- [Ubicación de robots.txt](https://developers.google.com/crawling/docs/robots-txt/create-robots-txt)
- [Buenas prácticas de SEO para vídeos](https://developers.google.com/search/docs/appearance/video?hl=es)

## Título, robots.txt y datos del álbum

- El `<title>` de la portada es «Lenay — Web oficial: álbum 11:11, videoclips y GIFs». La vista previa al compartir (`og:title`) y el nombre del sitio siguen siendo «Lenay».
- El JSON-LD de `index.html` describe cuatro cosas enlazadas entre sí: la web (`WebSite`), la portada, la artista y el álbum 11:11 con sus once canciones. Hay otros discos llamados 11:11, y así queda claro de quién es este. Si cambia la lista de canciones de la portada, hay que cambiarla también ahí.
- `robots.txt` permite rastrear toda la web y señala el sitemap. `scripts/check_site.py` lo comprueba.

## Ideas para que la gente participe

La parte que interesó de Emilia fue la posibilidad de hacer algo en la web y llevarse algo al chat. Hay otros precedentes de participación con enfoques diferentes. [Porter Robinson](https://edmidentity.com/2024/07/25/porter-robinson-smile-web-game/) convirtió una campaña en un juego de navegador. [Wonder, de Shawn Mendes](https://play.whatiswonder.com/) conecta la escucha con una colección que se va completando. [A Very Laufey Day](https://averylaufeyday.com/) propone actividades y anima a compartir fotos y canciones. Estos casos sirven para pensar en qué puede crear, descubrir o compartir una persona desde Lenay.

| Idea | Qué hace el público | Qué hace falta |
| --- | --- | --- |
| **Postales de las 11:11** | Elige «miami» o «barcelona» como tema, escribe un deseo o una dedicatoria, pega una palmera, un mango o a Boludino y se lleva la postal en PNG para enviarla. Cada tema tiene un enlace a su canción | Un editor sencillo para móvil y escritorio. Puede usar los recortes existentes y generar la imagen en el dispositivo, con descarga y botón de compartir cuando el navegador lo permita |
| **Boludino tiene un recado** | Juega una escena de menos de un minuto. Boludino tiene que entregar una invitación en un chat equivocado y el jugador elige qué sticker mandar para salir del lío. El final cambia según la respuesta y se puede compartir como tarjeta | Escribir una escena original, dibujar lo que falte y diseñar el juego para teclado y pantalla táctil. Si hay un pack publicado, al terminar se puede abrir en Sticker.ly |
| **Una postal a medias** | Una persona escoge el fondo y un sticker. Envía un enlace para que alguien más elija la segunda mitad. Los dos aportes aparecen en la postal al terminar | Codificar solo los elementos elegidos en el enlace. La primera versión puede funcionar con opciones predefinidas y sin cuentas |
| **Fotogramas escondidos** | Encuentra tres detalles de un videoclip que ya ha visto. Cada hallazgo abre una curiosidad real de rodaje, un boceto o un fondo para el móvil | Pistas claras, controles utilizables con teclado y material del lanzamiento aprobado para publicar. Se puede empezar con «no estás invitada» |
| **Una gringa hablando español** | Escucha a Lenay leer dos expresiones, elige en qué situación usaría cada una y puede enviar una frase de su país para una próxima ronda. Las seleccionadas se convierten en audios o stickers | Grabaciones reales de Lenay y un sistema de selección y consentimiento para las aportaciones si se abre el envío público |

La primera idea publicada es [Postales de las 11:11](POSTALES-11-11.md). Aprovecha los GIFs y los colores que ya identifican el proyecto, ofrece algo personal que se puede enviar y permite probar el concepto en GitHub Pages. **Boludino tiene un recado** puede ser el primer juego cuando se defina su dirección. La sección de stickers tiene un acceso directo al pack de Lenay en Sticker.ly.
