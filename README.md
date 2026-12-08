# Lenay

Web estática con videoclips de Lenay Music, la playlist This Is Lenay, GIFs de 11:11, stickers para WhatsApp y acceso a la tienda oficial. La sección **Juego** está reservada para una actualización posterior.

## Vista previa local

Desde la raíz del repositorio, ejecuta `python3 -m http.server 8000` y abre <http://localhost:8000>. También puedes abrir `index.html` directamente. La web no necesita instalar dependencias ni ejecutar una compilación.

## Contenido

- Los enlaces de los videoclips, el reproductor de Spotify y la tienda se editan en `index.html`.
- La galería usa versiones WebP de los 13 GIFs de la carpeta «Gifs Lenay 1111». Cada tarjeta carga una imagen fija y solicita la animación al pulsarla.
- Los PNG transparentes de 512 × 512 píxeles para crear el pack están en `assets/stickers/`. Cuando el pack esté publicado en Sticker.ly, sustituye el botón desactivado por un enlace al pack y retira el aviso de «Próximamente».
- El logo, las palmeras, la fotografía de portada y los diseños de los stickers proceden de [Lenay Merch](https://lenay.shop/). Las miniaturas proceden de los vídeos enlazados de [Lenay Music](https://www.youtube.com/@LenayMusic).
- Las licencias de Inter y Fraunces están en `assets/OFL-Inter.txt` y `assets/OFL-Fraunces.txt`.

GitHub Pages puede servir los archivos directamente desde la raíz de la rama que se configure como fuente.
