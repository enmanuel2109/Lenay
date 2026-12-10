# Lenay

Web de Lenay con videoclips, la playlist This Is Lenay, GIFs de 11:11, stickers para WhatsApp, postales, un editor de fotos, el cuarto de Copito, un juego, el chat de Boluda y acceso a la tienda oficial.

- [Web publicada en GitHub Pages](https://enmanuel2109.github.io/Lenay/)
- [Contexto del proyecto, fuentes e inventario de archivos](docs/CONTEXTO.md)
- [Auditoría de SEO e ideas para la web](docs/SEO-E-IDEAS.md)
- [Editor de postales 11:11 y análisis de Digital Postcard](docs/POSTALES-11-11.md)
- [Editor de fotos 11:11 y análisis de Bedazzle](docs/DECORA-1111.md)
- [El cuarto de Copito y análisis de Party Room y Little USB](docs/CUARTO-DE-COPITO.md)
- [Copito por la ciudad...](docs/JUEGO-DE-COPITO.md)
- [Chat con Boluda](docs/CHAT-CON-BOLUDA.md)

## Trabajar en local

Abre `index.html` o sirve el proyecto desde la raíz con Python.

```sh
python3 -m http.server 8000
```

La portada y los editores están en [localhost:8000](http://localhost:8000/), [Postales](http://localhost:8000/postales/) y [Decora tu foto](http://localhost:8000/decora/). El sitio usa HTML, CSS y JavaScript sin dependencias de compilación. El [juego](http://localhost:8000/juego/) incluye su propia copia de Phaser. El reproductor de Spotify y los enlaces externos requieren conexión.

| Archivo | Qué contiene |
| --- | --- |
| [index.html](index.html) | Portada, textos, navegación, enlaces, playlist y tarjetas |
| [styles.css](styles.css) | Paleta, tipografía, fondo de palmeras y estilos para móvil, tableta y escritorio |
| [gifs.js](gifs.js) | Reproducción y pausa de las animaciones de 11:11 |
| [postales/](postales/) | Editor de deseos de las 11:11 y exportación de las dos caras en PDF |
| [decora/](decora/) | Editor de fotos con GIFs de 11:11 y exportación en PNG y GIF animado |
| [cuarto/](cuarto/) | Habitación de Copito con tres vídeos ocultos que se desbloquean al completar el juego |
| [boluda/](boluda/) | Chat ficticio con Boluda, respuestas al azar y reacciones |
| [juego/](juego/) | Plataformas en Phaser, ilustraciones animadas y cinco cintas que se abren en el cuarto |
| [recursos/](recursos/) | Catálogo de GIFs, carga de fotos y progreso de Copito |
| [sitemap.xml](sitemap.xml) | URLs canónicas de la portada y los editores |
| [assets/](assets/) | Imágenes, fuentes con sus licencias y versiones para preparar los stickers |
| [scripts/check_site.py](scripts/check_site.py) | Comprobación de rutas locales, destinos de navegación y versiones de recursos |

## Comprobar y publicar

Cuando edites una hoja de estilo o un módulo con parámetro `v`, calcula su versión con `git hash-object` y pon los primeros doce caracteres en las referencias que lo cargan. Empieza por los recursos compartidos y sigue con sus módulos y páginas para que el navegador cargue las versiones correspondientes al sitio publicado.

```sh
python3 scripts/check_site.py
node --check gifs.js
git diff --check
```

GitHub Pages publica desde la raíz de la rama `codex/primer-sitio-lenay`. Al subir cambios a esa rama, revisa la ejecución de Pages en [Actions](https://github.com/enmanuel2109/Lenay/actions) y comprueba la [web publicada](https://enmanuel2109.github.io/Lenay/).

El botón de WhatsApp está preparado para el enlace del pack de Lenay en Sticker.ly. Los detalles para actualizar el sitio están en el [documento de contexto](docs/CONTEXTO.md#cómo-continuar).
