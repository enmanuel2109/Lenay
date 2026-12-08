# Lenay

Web de Lenay con videoclips, la playlist This Is Lenay, GIFs de 11:11, stickers para WhatsApp y acceso a la tienda oficial.

- [Web publicada en GitHub Pages](https://enmanuel2109.github.io/Lenay/)
- [Contexto del proyecto, fuentes e inventario de archivos](docs/CONTEXTO.md)
- [Auditoría de SEO e ideas para la web](docs/SEO-E-IDEAS.md)
- [Editor de postales 11:11 y análisis de Digital Postcard](docs/POSTALES-11-11.md)

## Trabajar en local

Abre `index.html` o sirve el proyecto desde la raíz con Python.

```sh
python3 -m http.server 8000
```

Abre [localhost:8000](http://localhost:8000/) para la portada o [localhost:8000/postales/](http://localhost:8000/postales/) para el editor. El sitio usa HTML, CSS y JavaScript sin dependencias de compilación. El reproductor de Spotify y los enlaces externos requieren conexión.

| Archivo | Qué contiene |
| --- | --- |
| [index.html](index.html) | Portada, textos, navegación, enlaces, playlist y tarjetas |
| [styles.css](styles.css) | Paleta, tipografía, fondo de palmeras y estilos para móvil, tableta y escritorio |
| [gifs.js](gifs.js) | Reproducción y pausa de las animaciones de 11:11 |
| [postales/](postales/) | Editor de deseos de las 11:11 y exportación de las dos caras en PDF |
| [sitemap.xml](sitemap.xml) | URLs canónicas de la portada y el editor |
| [assets/](assets/) | Imágenes, fuentes con sus licencias y versiones para preparar los stickers |
| [scripts/check_site.py](scripts/check_site.py) | Comprobación de rutas locales, destinos de navegación y versiones de recursos |

## Comprobar y publicar

Si editas los estilos o el script, calcula sus nuevas versiones con `git hash-object styles.css gifs.js`. Pon los primeros doce caracteres de cada resultado en el parámetro `v` de su referencia en `index.html`. Así el navegador solicita la versión que va con el HTML publicado.

```sh
python3 scripts/check_site.py
node --check gifs.js
git diff --check
```

GitHub Pages publica desde la raíz de la rama `codex/primer-sitio-lenay`. Al subir cambios a esa rama, revisa la ejecución de Pages en [Actions](https://github.com/enmanuel2109/Lenay/actions) y comprueba la [web publicada](https://enmanuel2109.github.io/Lenay/).

El botón de WhatsApp está preparado para el enlace del pack de Lenay en Sticker.ly. El juego tiene su espacio reservado para cuando se defina su diseño. Los detalles para continuar con ambos están en el [documento de contexto](docs/CONTEXTO.md#cómo-continuar).
