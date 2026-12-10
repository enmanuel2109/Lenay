# Retomar Lenay

Estado comprobado el 10 de diciembre de 2026. La versión publicada que documenta este archivo corresponde a [00681bf](https://github.com/enmanuel2109/Lenay/commit/00681bf96baa7b27f775ea929c7d4f3416138512).

- [Web publicada](https://enmanuel2109.github.io/Lenay/)
- [Rama del sitio](https://github.com/enmanuel2109/Lenay/tree/codex/primer-sitio-lenay)
- [Contexto inicial, fuentes de Lenay e inventario](CONTEXTO.md)
- [Conversación disponible](CHAT-TRANSCRIPCION.md)
- [Referencias y adjuntos](REFERENCIAS.md)

La rama `documentacion-lenay` archiva una instantánea del código con el dossier. Para continuar un cambio, parte de la versión vigente en `codex/primer-sitio-lenay` y usa este dossier para interpretar las decisiones de diseño.

## Intención y criterio visual

Lenay es un sitio musical que enlaza los videoclips, la playlist This Is Lenay, los stickers y la tienda. Las experiencias conectan la música con 11:11, Miami, Barcelona, Copito y Boludino. La primera referencia de estructura fue la web de Emilia de 2024. El logo, las fotos, la paleta y las ilustraciones de Lenay dan identidad propia al sitio. Little Web World sirvió para estudiar interacciones de postales, decoración y exploración.

Conservar el fondo crema y el patrón tenue de palmeras, los recortes y el papel, los titulares Fraunces y los controles en Inter. Los botones son redondeados, con borde fino y colores pastel. Usar ilustración y controles claros para explicar acciones como saltar o cambiar de ciudad. Las pantallas de juego tienen las mismas fuentes y colores que la web. El cuarto usa una escena original en pixel art de 16 bits.

## Contrato de cada experiencia

| Ruta | Resultado esperado y decisiones que conviene preservar | Código y notas |
| --- | --- | --- |
| `/` | «Lenay» en la pestaña, la vista previa al compartir y los datos estructurados de la portada. Saludo literal «ola ke ase!!!». «Experiencias» aparece antes de «Videoclips» en el menú superior. En los accesos y en las tarjetas, el orden es Postales → Decora tu foto → Chat con Boluda → Juego → El cuarto de Copito. Juego y cuarto se leen juntos porque las cinco cintas abren el cuarto. | `index.html`, `styles.css`, [contexto de la portada](CONTEXTO.md). |
| `/#videos`, `/#musica`, `/#stickers`, `/#gifs`, `/#tienda` | Las tarjetas abren «no estás invitada», «miami» y «heavy» en YouTube. La playlist se puede abrir en Spotify desde su botón. «Añadir a WhatsApp» abre [Sticker.ly](https://sticker.ly/s/9T891K). «Ver 11:11 en YouTube» y «Más en GIPHY» son botones diferenciados. «Ver más ..» expande los GIFs restantes. Un toque alterna imagen fija y animación. | `index.html`, `gifs.js`, `assets/gifs/`, [fuentes y enlaces](CONTEXTO.md#fuentes-de-lenay). |
| `/postales/` | «Saludos desde» encabeza el selector. Miami y Barcelona cambian el arte, el sello y los enlaces de música. Se puede escribir un deseo, decorar el marco con GIFs, cambiar la foto y descargar las dos caras en PDF. Compartir usa el menú del sistema donde está disponible. | `postales/editor.js`, `postales/postal.js`, `postales/pdf.js`, [diseño y referencias](POSTALES-11-11.md). |
| `/decora/` | La bandeja acompaña a la foto incluso en móvil. El editor permite mover, escalar, girar, ordenar, deshacer y exportar PNG o GIF animado. Las fotos y la composición se procesan en el navegador. | `decora/editor.js`, `decora/exportar.js`, `recursos/imagen-local.js`, [diseño y referencias](DECORA-1111.md). |
| `/boluda/` | «Chatea con Boludaa!!!» arriba, botón redondeado «Ver el visualizer» junto al título y chat debajo. En móvil el historial se desplaza dentro del chat para dejar a la vista el formulario. La foto de perfil usa el dibujo de Boludino con su lazo y alterna gestos de cabeza con reposo. Hay 20 respuestas escritas, indicador de escritura, reacciones manuales y reacciones ocasionales de Boluda. La conversación funciona con JavaScript local. | `boluda/index.html`, `boluda/chat.css`, `boluda/chat.js`, [comportamiento y referencias](CHAT-CON-BOLUDA.md). |
| `/juego/` | «Copito por la ciudad...». Cinco recorridos con relojes para cambiar entre Miami y Barcelona, tres estrellas opcionales por nivel y siete vidas. La pérdida de cada vida vacía un corazón pixelado y devuelve a Copito al último reloj. La guía y las ventanas usan ilustraciones. Los indicadores y controles deben seguir legibles en móvil, escritorio y pantalla completa. | `juego/juego.js`, `juego/escena.js`, `juego/niveles.js`, `juego/sonido.js`, [mecánicas y archivos](JUEGO-DE-COPITO.md). |
| `/cuarto/` | Las cinco cintas son el requisito de acceso. Dentro solo hay tres objetos interactivos con un barrido de luz diagonal tenue, al estilo CC Light Sweep. La pista invita a explorar y Copito camina por la alfombra. Cada objeto abre un vídeo del sitio en el reproductor de la habitación. Se retiraron el escritorio, los iconos de destello sobre objetos y el reproductor externo. | `cuarto/cuarto.js`, `cuarto/cuarto.css`, `cuarto/archivos.js`, `cuarto/reproductor.js`, [objetos y referencias](CUARTO-DE-COPITO.md). |

En las subpáginas, la acción de navegación de la cabecera es «Volver a Lenay» en un botón redondeado. Las acciones propias de cada experiencia están dentro de su interfaz.

## Dependencias que conectan las páginas

- **Progreso.** `recursos/cintas-copito.js` es la fuente compartida entre juego y cuarto. `lenay.copito.cintas` guarda la mejor puntuación de `ventana`, `toldo`, `minuto`, `marea` y `doce`. Una cinta recuperada con cero estrellas también cuenta. `lenay.copito.partida` guarda el intento con sello de tiempo y se lee el registro más reciente entre `localStorage` y `sessionStorage`. Abrir otro capítulo para consultarlo no debe destruir el intento activo. `lenay.cuarto.secretos` guarda los objetos descubiertos en el cuarto.
- **Vídeos del cuarto.** Saturno abre `cuarto/media/saturno.mp4` (Meet me at arrivals). Boluda abre `cuarto/media/boluda.mp4` (No estás invitada). La lámpara planeta abre `cuarto/media/planeta.mp4` (Meet me at arrivals Planet). El mapa, las pistas y los pósteres están en `cuarto/archivos.js`. Los vídeos son H.264/AAC y se solicitan al abrir el objeto. La condición de las cinco cintas vive en la interfaz. Cada URL multimedia sigue siendo accesible a quien la conozca.
- **Música del juego.** La revisión aceptada parte de `Audio Juego.WAV`, la versión de ocho bits entregada por Enmanuel. `juego/assets/copito-loop.flac` contiene aproximadamente 14,17 s, con un fundido de 24 ms en la unión. Conservar el resto de la mezcla y evitar volver a procesar `Audio Juego.m4a` o introducir voz. Web Audio conserva el punto de reproducción al pausar y reanudar.
- **Galería y editores.** `assets/gifs/` guarda los trece pares WebP, fijos y animados. `recursos/gifs-1111.js` centraliza el catálogo para los editores. La galería controla los WebP animados a través de `gifs.js`. La carga de fotos compartida está en `recursos/imagen-local.js`.
- **Teclado, fuentes y movimiento.** Cada subpágina tiene recursos y título propios. Consulta el diseño de teclado, el foco de los diálogos y `prefers-reduced-motion` al cambiar interacciones o animaciones. Phaser 3.90.0 y gifenc 1.0.3 se sirven desde el propio repositorio con sus licencias.

## Arranque, control de cambios y migración del alojamiento

```sh
git clone --branch codex/primer-sitio-lenay https://github.com/enmanuel2109/Lenay.git
cd Lenay
python3 scripts/check_site.py
git ls-files -z -- '*.js' ':!:**/vendor/**' | xargs -0 -n 1 node --check
git diff --check
python3 -m http.server 8000
```

La raíz local es `http://localhost:8000/`. El sitio estático usa HTML, CSS, módulos JavaScript, fuentes y recursos locales. GitHub Pages sale de la raíz de `codex/primer-sitio-lenay`. Al editar recursos con `?v=`, actualiza sus referencias con los primeros doce caracteres de `git hash-object`, desde módulos hoja hasta HTML, y ejecuta el verificador.

Enmanuel indicó que moverá la web a otro alojamiento y pondrá el repositorio en privado. Fecha, dominio y proveedor están por definir. En esa migración, despliega la raíz de la rama vigente, conserva las seis rutas y sus recursos estáticos, prueba la reproducción y las solicitudes de rangos de los MP4, y cambia las URL absolutas de canonical, Open Graph, JSON-LD y sitemap. Si cambia el origen, el progreso que ya existe en GitHub Pages se conserva allí y el nuevo origen inicia su propio guardado. Comprueba los enlaces compartidos y la vista previa social en el dominio nuevo.

## Historial para rastrear decisiones

| Cambio | Commit o documentación |
| --- | --- |
| Primera portada, música, GIFs, collage y paleta | `7b85b56`, `d0a8d1d`, `f824c60`, [cronología inicial](CONTEXTO.md#decisiones-de-las-revisiones) |
| Postal, anversos de viaje y GIFs del marco | `baadc89`, `a2b9361`, `39d57b0` |
| Editor de foto, exportación y bandeja móvil | `46eecc3`, `c517aeb`, `9ffa10b` |
| Juego de Copito, guía, HUD y audio WAV | `416c737`, `435c865`, `661dbff`, `8f6be00`, `1b6cdd0` |
| Chat, reacciones de Boluda y avatar intermitente | `545385d`, `d233e14`, `bd2ed00` |
| Etiqueta «Saludos desde» y juego agrupado con las experiencias | `5c29e52` |
| Cuarto con condición de acceso y tres pistas | `bc0de91`, `13ed557` |
| Revisión de persistencia, accesibilidad y recuperación | `73be148` |
| Juego antes del cuarto en la portada | `54f3a1c` |
| Título de portada y vista previa «Lenay» | `00681bf` |

## Pruebas registradas y pendientes

En la auditoría previa se probaron las seis páginas en cinco anchos y tres motores (Chromium, Firefox y WebKit). Los recorridos automatizados cubrieron los cinco niveles y sus estrellas, las siete vidas, la restauración, el control táctil simultáneo, pantalla completa, audio, bloqueo del cuarto, tres vídeos, descargas PDF/PNG/GIF y recuperación de errores de carga. El ajuste posterior de orden se comprobó a 320, 390, 768 y 1440 px. La comprobación de la portada publicada volvió a verificar el título, la galería, las dos descargas PDF y PNG, el chat, una partida reanudada del cuarto nivel y los tres vídeos. Las pruebas de navegador se ejecutaron con pantallas emuladas. El verificador reproducible que vive en el repo es `scripts/check_site.py`.

Antes de anunciar la web ampliamente, probar la apertura desde WhatsApp en un iPhone y un Android reales, comprobar que fans nuevos entiendan el acceso al cuarto y llevar una postal hasta su descarga. Quedan por preparar, si se decide, subtítulos para los tramos hablados de los tres clips. Los metadatos de la vista previa ya están en el HTML publicado.

## Ideas propuestas y aún por construir

1. **El relevo de Copito.** Una persona juega un tramo en Miami y pasa la cinta por enlace. Otra completa Barcelona. Los dos recorridos se convierten en una tarjeta para guardar. Es la primera propuesta que conviene prototipar.
2. **Ventanas de las 11:11.** Cada fan enciende una ventana de una ciudad ilustrada y elige una categoría de deseo. Las aportaciones forman una imagen colectiva semanal. El estado compartido requiere almacenamiento.
3. **Tu montaje de 11 segundos.** Crear y compartir un visualizer a partir de tres tomas elegidas y un fragmento musical preparado para la experiencia.
4. **Reto de ritmo.** Repetir un patrón sobre un fragmento de una canción, pasarlo por enlace y recibir un patrón de vuelta.

Mantener cada propuesta como una decisión pendiente. El [apartado de ideas previo](SEO-E-IDEAS.md#ideas-para-que-la-gente-participe) conserva otras rutas exploradas, incluida la postal a medias y las pistas dentro de videoclips.
