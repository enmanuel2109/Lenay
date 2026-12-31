# El cuarto de Copito

Completa los once niveles de [Copito por la ciudad...](JUEGO-DE-COPITO.md) para desbloquear la habitación en ese navegador. Las estrellas son opcionales. El cuarto lee las mismas cintas que el juego. La puerta muestra cuántas faltan al llegar desde la portada o un enlace directo.

Un barrido de luz diagonal pasa por los ocho secretos. Copito pasea por la alfombra, se detiene entre cada vuelta y espera quieto cuando el cursor está encima. También guarda un secreto: se abre al tocarlo. La escena respeta la preferencia de movimiento reducido. El saludo de Copito sale la primera vez que se entra por pestaña. «Ver pista» abre las pistas de un secreto que falte. Los secretos descubiertos se guardan en el navegador.

El «Álbum de secretos» reserva un hueco con la silueta de cada secreto. Al encontrarlo, su cromo viaja desde el objeto hasta el hueco y desde ahí vuelve a abrir la ficha. En el móvil vertical el cuarto llena la altura y se recorre hacia los lados con el dedo, con las flechas o con el foco. Al entrar, la vista pasa de la ventana a Copito. En ordenador y en móvil tumbado, el cuarto y el álbum se ven a la vez.

Al completar el álbum empieza el final: el reloj corre hasta las 11:11, cae la noche tras la ventana, Copito se sienta de espaldas como en la portada y pasa la estrella fugaz. La luz de la luna cae a la vez sobre él y sobre el vinilo, y la estrella de la portada se enciende con la del cielo. Quien pide su deseo ve una lluvia de estrellas. La primera vez arranca solo y queda anotado en `lenay.cuarto.final`. Después se repite tocando el reloj, que ya marca siempre las 11:11. Se puede salir en cualquier momento con la X o Escape.

| Secreto | Archivos originales | Referencia visual |
| --- | --- | --- |
| Saturno | Meet me at arrivals.mp4, vecino de mi oficina, el 'otro' video de mmaa.mp4 | [Saturno con anillos](https://giphy.com/stickers/lenaychantelle-1111-lenay-lenaymusic-Mno2DxY3kgQM6ROYkb) |
| Sticker de Boluda | No estás invitada.MP4, nei.MOV, noestasinvitada.HEIC | [Boluda](https://giphy.com/stickers/lenaychantelle-1111-boludo-boluda-s6NaqREPpsoWeBpy6R) |
| Lámpara planeta | Meet me at arrivals Planet.mp4 | [Planeta](https://giphy.com/stickers/lenaychantelle-no-1111-estas-5fzwF6d3Fa4AxttuCD) |
| Vinilo de 11:11 | arte_02.MOV, arte_01.jpg, 1111_write.MOV, producer del album.HEIC | Portada del álbum, dibujada por Lenay |
| Ventana | golden haze.MOV | Paisaje de la ventana teñido con la luz de «golden haze» |
| Guitarra | rooftops.MOV | [Guitarra de purpurina](https://giphy.com/stickers/lenaychantelle-music-no-miami-HhcbOI4Od5Di5ittkA) |
| Jeep de juguete | dfm letra 02.MOV, dfm letra03.mp4, dfm letra.HEIC | [Camioneta](https://giphy.com/stickers/lenaychantelle-1111-camioneta-lenay-pWE6E2vYuz7fVTEznj) |
| Copito | estilista con copi.MOV | El gato de la portada |

«rooftops» es una cita en una azotea nevada de Nueva York, con guitarra, cuaderno y chocolate caliente: los tres están en el dibujo. «Drive for miles» cuenta un viaje en coche que empieza un diciembre en Minneapolis, por eso lleva el Jeep. El otro GIF que se valoró es un taxi de «no estás invitada».

## Alcance del bloqueo

El cuarto es una recompensa del juego y su bloqueo vive en el navegador. GitHub Pages sirve archivos estáticos, así que los vídeos de `cuarto/media/` se pueden abrir con su dirección directa. Publica aquí solo material que pueda verse sin jugar. Para un estreno o un contenido reservado haría falta un alojamiento con control de acceso.

## Mantenimiento

- `cuarto/archivos.js` asocia cada objeto a su título y su lista de archivos, que pueden ser vídeos o fotos. Con más de un archivo, la ficha muestra miniaturas para elegir. `cuarto/reproductor.js` carga los MP4 del sitio, preparados en H.264 y AAC con 960 px de lado mayor, y las fotos en WebP. Los controles flotan sobre la imagen, se esconden solos mientras corre el vídeo y vuelven al tocar o mover el ratón. Dos toques a un lado saltan 5 segundos. Con teclado valen espacio, flechas, M y F. Los huecos laterales se rellenan con la miniatura desenfocada y el archivo se libera al cerrar.
- `cuarto/vida.js` anima el fondo a 14 fotogramas por segundo en la rejilla de 3 px del dibujo: bombillas, sol, brillo del mar, pájaros, haces de luz, vapor de la taza, polvo dorado, pétalos y enredaderas. `media/plantas.webp` guarda las hojas recortadas y la pared que tienen detrás. Se detiene con la pestaña oculta, con una ficha abierta o si el cuarto no se ve, y no se carga con movimiento reducido.
- `cuarto/final.js` dirige el final y solo se descarga con los ocho secretos. Usa `media/noche.webp`, `media/reloj.webp` y `media/copito-sentado.webp`, que también salen de `scripts/objetos_cuarto.py`. Avisa a `vida.js` de cuánta noche hay con `ambient.night`.
- `cuarto/paseo.js` mueve la escena en el móvil y `cuarto/album.js` monta los cromos a partir de los objetos del cuarto y sus iconos.
- [`recursos/cintas-copito.js`](../recursos/cintas-copito.js) comparte el criterio de desbloqueo entre el juego y el cuarto. El sitio lee el progreso del navegador para abrir el cuarto.
- `assets/cuarto-pixel.webp` y `assets/cuarto-pixel-768.webp` son las variantes de la habitación en pixel art de 16 bits, con luz de atardecer, tres soportes para las pistas y una ventana que reúne detalles de Miami y Barcelona bajo una luz dorada. `scripts/objetos_cuarto.py` tiñe la ventana y pinta todos los secretos con las reglas del cuarto: celdas de 3 px, contorno oscuro, luz cálida desde la ventana y sombra morada hacia la derecha. Las sombras de la guitarra, el vinilo y el Jeep, el cuaderno y la taza van pintados en la escena, así que para mover uno de esos objetos hay que cambiar sus coordenadas en el script y copiar en `cuarto/cuarto.css` la posición que imprime. Las coordenadas, el barrido y la animación del gato están en `cuarto/cuarto.css`.

<details>
<summary>Investigación de Party Room y Little USB para la primera versión</summary>

Se recorrieron las pantallas públicas, se abrieron objetos y ventanas, y se consultaron el catálogo y el código servido por las dos páginas. En Party Room se revisó el fotomatón hasta la indicación de permisos. En Little USB se creó una carpeta de prueba en el editor, se abrió y se recorrió la vista previa hasta el escritorio. La revisión de USB se hizo con esa muestra de la propia sesión.

| Aspecto | Party Room | Little USB | Primera versión de Lenay |
| --- | --- | --- | --- |
| Llegada | Una pantalla de cumpleaños separa la entrada de la habitación. La sala invita a tocar objetos | Un ordenador beige abre la configuración. En la vista previa se arrastra un USB verde hasta el ordenador y aparece brevemente el estado de conexión | Se empieza dentro del cuarto. Un toque al ordenador o a la pestaña **Escritorio** abre el archivo y da una respuesta visual inmediata |
| Orientación | Escena frontal en píxeles con pared de notas, globos, pastel, fotomatón y mascota. Cada objeto anuncia su función por su forma o con una pista | Escritorio con fondo de colinas, iconos, barra superior y barra de tareas con reloj. El icono indica el tipo de contenido | Ilustración de papel y gouache en tonos habituales de Lenay. Cada objeto principal lleva su nombre y una zona táctil que sigue su posición a cualquier tamaño |
| Contenido | Las notas aparecen sobre una tarjeta que mantiene la sala detrás. El fotomatón abre una ventana propia. El pastel, los globos y la mascota reaccionan de formas distintas | Las carpetas agrupan notas, enlaces, imágenes, canciones y vídeos. Los iconos del editor se abren con doble clic. Las ventanas ofrecen minimizar, ampliar y cerrar | Cada carpeta abre una ventana que permite volver a la lista. Un toque abre tanto la carpeta como el archivo. La misma ventana sirve para notas, fotos y futuros materiales de audio o vídeo |
| Autoría | La visita lleva a crear una nota o una habitación. La cámara requiere permiso para tomar fotos | El editor ofrece añadir, editar y ordenar archivos. La vista previa muestra el escritorio del destinatario tras insertar su USB | Los visitantes abren los materiales del sitio y pueden explorarlos en cualquier orden. Las carpetas se preparan en el repositorio |
| Sorpresa | Globos, velas y mascota usan animaciones y sonidos. El script de la mascota omite el paseo si el dispositivo pide reducir el movimiento | El gesto de conectar el USB hace tangible el paso de objeto a archivo. La vista previa conserva la apariencia del escritorio | El ordenador conecta ambas vistas. El reloj deja una nota en el escritorio al descubrirla. Copito tiene un pequeño homenaje. El sitio evita sonidos automáticos y respeta la preferencia de reducir movimiento |

[A Little Party Room](https://partyroom.littleweb.world/) · [A Little USB](https://usb.littleweb.world/) · [Catálogo de Little Web World](https://www.littleweb.world/)


</details>

## La entrada

- `cuarto/puerta.js` dibuja el rellano: un arco con once huecos, uno por cinta. Con el cuarto bloqueado se ven colocadas las cintas recuperadas.
- La primera vez que se entra con las once, las cintas vuelan a su hueco, la puerta se abre, Copito pasa y la luz da paso al cuarto. «Entrar ya» salta la escena.
- `lenay.cuarto.puerta` (localStorage) recuerda que la puerta ya se abrió; después se entra directamente. Para volver a verla: `/cuarto/#puerta`.
- Con movimiento reducido no hay escena: se entra sin esperar.
- El arte (`puerta.webp`, `puerta-hoja.webp` y `cintas.webp`) se genera con `scripts/puerta_cuarto.py`, que usa las reglas de color de `scripts/objetos_cuarto.py`.

## Lo que pasa al tocar

- `cuarto/tactil.js` guarda los gestos. Cada secreto hace el suyo durante cerca de un segundo y después se abre; un segundo toque lo abre sin esperar. Desde el álbum se abre directamente.
- Durante el gesto, un lienzo (`.room-puppet`) sustituye al dibujo en su sitio. Las notas, pétalos, corazones y luces van en `.room-touch`, que cubre el cuarto y solo trabaja mientras hay algo que mover.
- Los adornos con sorpresa están en `extras`, con su zona en celdas de 3 px: cámara, bombillas, jarrón, buganvilla, taza, bobina, cuaderno y reloj. No son secretos ni cuentan en el álbum.
- Con movimiento reducido no hay gestos: los secretos se abren al momento.

## Las pistas

- `cuarto/pistas.js` guarda cinco pistas por secreto, de más misteriosa a más clara: un acertijo, su canción, cómo es, dónde está y qué es. Las cuenta Copito en primera persona y no citan letras.
- Cada pista enciende una bombilla y destapa el cuadro: interrogación, silueta, mosaico y dibujo. «Enséñamelo» lleva la vista hasta el secreto y lo ilumina.
- Solo se ofrecen los secretos que faltan. `lenay.cuarto.pistas` (localStorage) recuerda por cuál iba y en qué pista.
- Si se añade un secreto en `cuarto/archivos.js`, hay que escribir también sus pistas aquí.

## Carga, volumen y reposo

- Con la puerta abierta, `cuarto.js` coloca el cuarto antes de cargar los demás módulos. `assets/cuarto-pixel-mini.webp` se ve de fondo mientras llega el dibujo entero.
- Los vídeos comparten volumen: unos -18 LUFS, con el pico por debajo de -1 dBFS. Al añadir uno hay que igualarlo. Si no tiene sonido útil, lleva `silent: true`.
- `vida.js` pone `is-room-resting` en la página con la pestaña oculta, el cuarto fuera de la vista o una ventana encima. El CSS detiene entonces los brillos y el paseo de Copito.
- La ventana de cada secreto toma la forma del archivo que se ve (`is-tall` si es vertical).
