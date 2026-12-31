# Lenay

Web de Lenay para el álbum 11:11. La portada reúne los accesos a las plataformas, cinco experiencias, el álbum y la playlist This Is Lenay, videoclips, stickers de WhatsApp, una galería de GIFs y la tienda.

- [Web oficial de Lenay](https://lenay-music.com/)
- [Contexto del proyecto, fuentes e inventario de archivos](docs/CONTEXTO.md)
- [Auditoría de SEO e ideas para la web](docs/SEO-E-IDEAS.md)
- [Editor de postales 11:11 y análisis de Digital Postcard](docs/POSTALES-11-11.md)
- [Editor de fotos 11:11 y análisis de Bedazzle](docs/DECORA-1111.md)
- [El cuarto de Copito y análisis de Party Room y Little USB](docs/CUARTO-DE-COPITO.md)
- [Copito por la ciudad...](docs/JUEGO-DE-COPITO.md)
- [Chat con Boluda](docs/CHAT-CON-BOLUDA.md)

## Trabajar en local

Sirve el proyecto desde la raíz para que el navegador pueda cargar los módulos y medios locales.

```sh
python3 -m http.server 8000
```

La portada y los editores están en [localhost:8000](http://localhost:8000/), [Postales](http://localhost:8000/postales/) y [Decora tu foto](http://localhost:8000/decora/). El sitio usa HTML, CSS y JavaScript sin dependencias de compilación. El [juego](http://localhost:8000/juego/) incluye su propia copia de Phaser. El reproductor de Spotify y los enlaces externos requieren conexión.

| Archivo | Qué contiene |
| --- | --- |
| [index.html](index.html) | Portada, accesos al álbum y estructura de las secciones |
| [styles.css](styles.css) | Tipografía, navegación, botones y componentes compartidos |
| [once-once.css](once-once.css) | Identidad visual de 11:11, portada y jerarquía tipográfica |
| [experiencias.css](experiencias.css) | Estilos comunes de las cinco experiencias, con estilos propios en sus carpetas |
| [album.js](album.js), [gifs.js](gifs.js) y [spotify.js](spotify.js) | Ventana de bienvenida, controles de la galería, aviso de cookies y carga de los reproductores |
| [postales/](postales/) | Editor de deseos de las 11:11 y exportación de las dos caras en PDF |
| [decora/](decora/) | Editor de fotos con GIFs de 11:11 y exportación en PNG y GIF animado |
| [cuarto/](cuarto/) | Habitación de Copito con ocho secretos (vídeos y fotos) que se desbloquean al completar el juego |
| [boluda/](boluda/) | Chat ficticio con Boluda, respuestas al azar y reacciones |
| [juego/](juego/) | Plataformas en Phaser y cintas perdidas; las once desbloquean el cuarto |
| [recursos/](recursos/) | Catálogo de GIFs, carga de fotos y almacenamiento del progreso |
| [privacidad/](privacidad/), [cookies/](cookies/) y [aviso-legal/](aviso-legal/) | Páginas legales |
| [404.html](404.html) | Página de error |
| [sitemap.xml](sitemap.xml) | URLs canónicas de las páginas |
| [assets/](assets/) | Imágenes, fuentes con sus licencias y versiones para preparar los stickers |
| [scripts/check_site.py](scripts/check_site.py) | Valida el mapa del sitio, referencias HTML, módulos, estilos, integridad y versiones de recursos |

## Comprobar y publicar

Cuando edites una hoja de estilo o un módulo con parámetro `v`, calcula su versión con `git hash-object` y pon los primeros doce caracteres en las referencias que lo cargan. Empieza por los recursos compartidos y sigue con sus módulos y páginas para que el navegador cargue las versiones correspondientes al sitio publicado.

```bash
python3 scripts/check_site.py
while IFS= read -r -d '' archivo; do
  node --input-type=module --check < "$archivo" || exit 1
done < <(git ls-files -z -- '*.js' ':!:**/vendor/**')
git diff --check
```

GitHub Pages publica desde la raíz de la rama `codex/primer-sitio-lenay`. Al subir cambios a esa rama, revisa la ejecución de Pages en [Actions](https://github.com/enmanuel2109/Lenay/actions) y comprueba la [web publicada](https://lenay-music.com/).

Jekyll lee [la configuración de publicación](_config.yml) y excluye la documentación, el README y los scripts de comprobación del sitio público.

GoDaddy gestiona el dominio y sus DNS. GitHub Pages aloja la web en `lenay-music.com` mediante el archivo `CNAME` de la rama publicada.

El botón de WhatsApp abre [el pack de Lenay en Sticker.ly](https://sticker.ly/s/9T891K). Los detalles para actualizar el sitio están en el [documento de contexto](docs/CONTEXTO.md#cómo-continuar).
