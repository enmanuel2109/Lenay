# Copito por la ciudad...

[Jugar en la web](https://lenay-music.com/juego/)

A las 11:11, Copito atraviesa dos versiones de un mismo recorrido. Miami y Barcelona conservan las plataformas con reloj y cambian el resto del camino. Pulsa el botón 11:11 junto a un reloj para cambiar de ciudad desde el mismo lugar. En cada recorrido hay una cinta que llevar a la puerta del cuarto y tres estrellas opcionales.

| Recorrido | Diseño |
| --- | --- |
| La cinta de la ventana | Aprende a saltar y a usar los relojes en un primer cruce de Miami a Barcelona |
| Debajo del toldo | Sales de Barcelona y usas varios relojes para subir hacia la segunda cinta |
| Un minuto más | Encadena subidas y bajadas en las dos ciudades |
| Cuando sube la marea | Espera a que las plataformas móviles alcancen cada orilla antes de saltar |
| Antes de las doce | Combina las plataformas móviles con balcones que ceden poco después de pisarlos |
| Un salto de más | Estrena los toldos tensados, que lanzan a Copito el doble de alto que un salto |
| Último piso | Estrena los ascensores: hay que subirse a tiempo y saltar a la altura justa |
| Viento de levante | Estrena las rachas: a favor llevan más lejos y en contra hay que esperar la calma. Las mangas avisan, y en la primera zona sale una explicación y un «¡Ahora!» con cada racha (`cueWind()`) |
| Luces de neón | Al anochecer, los rótulos se encienden y se apagan por turnos, a compás de la música. Los de Barcelona llevan la flor de sus baldosas y los de Miami, dos flamencos entre palmeras |
| El tiempo no espera | Los despertadores prestan la otra ciudad unos segundos. Hay que saltar justo antes del cero para caer en la que vuelve |
| 11:11 | El último: un tramo corto de cada novedad y un reloj entre uno y otro. Al terminarlo se enciende un 11:11 en el cielo |

Las once cintas (`roomTapeIds`, en `recursos/cintas-copito.js`) abren [el cuarto de Copito](CUARTO-DE-COPITO.md), donde ocho secretos esconden vídeos y fotos.

En teclado, usa las flechas o `A` y `D` para avanzar, `↑`, `W` o espacio para saltar, `X` o `E` para cambiar de ciudad y `Esc` o `P` para pausar. `Intro` o espacio pulsan el botón principal de la ventana abierta: empezar, continuar, reintentar o pasar a la siguiente cinta. Tras ganar o perder esperan 0,7 s, para no cerrar la ventana si aún se está saltando. Las teclas funcionan aunque el foco esté fuera del juego, siempre que se vea al menos la mitad de su pantalla. Los botones y enlaces enfocados conservan su propio `Intro` y espacio. En pantallas táctiles, las flechas y el salto miden unos 60 px o más y van debajo de la pantalla o, con el móvil en horizontal, a los lados. Antes de empezar se ven atenuados. Las dos flechas son un solo mando: Copito va hacia el lado donde esté el dedo, aunque se deslice de una a otra sin levantarlo o se salga un poco. Cuando Copito está al alcance de un reloj, aparece sobre él el botón 11:11. El botón de pantalla completa amplía el juego en vertical u horizontal. En horizontal, el juego ocupa todo el alto: el sonido y la salida van arriba a la izquierda, la pausa arriba a la derecha, y el título y el aviso no se ven. Las flechas y el salto pisan un poco las esquinas inferiores del juego: así la escena es más ancha y el pulgar no roza el borde, que en Android despierta la barra de navegación. En el iPhone no hay pantalla completa real y Safari deja unos 280 px de alto, así que la escena toma la forma exacta del hueco. En vertical, la escena crece hasta llenar el hueco: enseña más cielo arriba y algo más de suelo abajo, sin cambiar la anchura visible ni los saltos. Los botones admiten pulsar a la vez una dirección y el salto. El texto del juego no se puede seleccionar y, durante la partida (`copito-playing`), tampoco el del resto de la página: un dedo apoyado no abre menús ni marca palabras.

En ordenadores y tabletas con la ventana baja, el juego cabe entero desde el principio: conserva el ancho y enseña más ciudad a los lados, hasta 1480 unidades. Al pulsar «Jugar» se acerca y se coloca con su barra a la vista, y así sigue hasta recargar la página.

La guía «Cómo jugar» ilustra el recorrido desde el reloj hasta la cinta y la puerta, con los controles en teclas dibujadas. Las ventanas de inicio, pausa, cinta recuperada y fin de partida tienen su propia ilustración. En pausa, «Continuar» sigue donde estaba Copito y «Reiniciar nivel» lo empieza de cero al momento, con siete vidas y sin la cinta ni las estrellas de ese intento. Tras recuperar una cinta, ese segundo botón se llama «Volver a jugar».

Cada nivel empieza con siete corazones pixelados. El corazón que se pierde se desprende y se vacía. La pérdida se refleja sin animación si está activa la preferencia de movimiento reducido. Al caer se gasta una vida y se vuelve al último reloj alcanzado con la cinta y las estrellas de esa partida. La séptima caída reinicia el intento completo al tocar «Reintentar nivel». Las cintas ya recuperadas y sus puntuaciones permanecen guardadas. Los niveles se abren en orden y se pueden repetir para mejorar el número de estrellas.

## Referencias y archivos

- [Juego de Emilia](https://www.emiliamp3game.com/). Referencia de una campaña musical que incluye un juego completo en el navegador. Los recorridos, las ilustraciones y la versión en 8 bits acompañan la historia de Copito.
- [Lenay Merch](https://lenay.shop/). Referencia de la identidad visual de la web. El juego conserva las fuentes Fraunces e Inter, los colores pastel y el fondo de palmeras del sitio.
- [«miami»](https://youtu.be/me9K9opFQrU), [«barcelona»](https://youtu.be/Eav0aV3iIqY) y [11:11](https://ffm.to/lenay_11). Referencias musicales para el juego.
- `juego/assets/miami.webp` y `juego/assets/barcelona.webp`. Panoramas originales ilustrados para el juego. Miami reúne fachadas art déco y palmeras. Barcelona combina balcones, mar y la Sagrada Família.
- `juego/assets/miami-2x.webp` y `juego/assets/barcelona-2x.webp`. Los mismos panoramas ampliados al doble con [SeedVR2 7B Sharp](https://huggingface.co/spaces/shimukudari/SeedVR2-Upscaler), ampliación 2 y resto por defecto. Conservan composición y colores, pero redibujan detalles pequeños, como las ventanas de las torres lejanas. Se cargan después de los ligeros y solo en pantallas que los aprovechan. Con ahorro de datos o sin conexión se sigue con los ligeros.
- `juego/assets/copito-3x.webp`. Ocho fotogramas de Copito de 336 × 228 px, distribuidos en dos filas de cuatro y redibujados desde `copito.webp`, de 112 × 76 px. Primero se ampliaron al triple con [ESRGAN](https://www.npmjs.com/package/@upscalerjs/esrgan-thick), después se pasaron por SeedVR2 7B Sharp sobre un fondo rosa liso y por último se quitó el fondo y se recuperó el color original del pelo y los ojos. La portada usa el primer fotograma en `copito-quieto.webp`.
- `juego/assets/piezas.webp` y `juego/piezas.js`. Plataformas, fachadas, relojes, puerta, cinta, estrella y confeti, a tres píxeles por unidad. Los genera `scripts/piezas_copito.py` a partir de dibujos SVG propios, con los motivos de los fondos (abanicos y toldo art déco en Miami, forja y buganvilla en Barcelona) y el grano de su papel. Al abrir un nivel, cada repisa se compone una vez y se guarda como un solo dibujo.
- `juego/assets/copito-gestos.webp`. Dieciocho posturas de Copito quieto, generadas por `scripts/gestos_copito.py` moviendo su propio dibujo. Se piden al empezar a jugar.
- [Phaser 3.90.0](https://github.com/phaserjs/phaser/releases/tag/v3.90.0). La distribución Arcade Physics se sirve desde `juego/vendor/` con su licencia MIT. [Paquete de origen](https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser-arcade-physics.min.js).
- `juego/assets/copito-loop.flac`. Música de fondo de 14,17 segundos en un ciclo de ocho compases extraído de `Audio Juego.WAV`. El fundido de 24 ms enlaza los dos puntos de corte. El resto del ciclo conserva las muestras del WAV, a 44,1 kHz y 16 bits en estéreo.
- `juego/arreglos.js`. Un acompañamiento por nivel y ciudad sobre esa música, calculado en el dispositivo: campanas en Miami y cuerda pulsada con palmas en Barcelona. Sigue sus acordes (sol menor, do menor, mi bemol y re), su afinación (−14 centésimas) y su primer golpe (78 ms), y queda unos 9 dB por debajo. Al cambiar de ciudad se pasa de uno a otro sin cortar.
- `juego/sonido.js`. `lenay.copito.sonido` recuerda si se quiere sonido; empieza al pulsar «Jugar». El altavoz habilita la música y los efectos de salto, caída, ciudad, estrella y cinta. Web Audio repite el archivo desde memoria y retoma el mismo punto al continuar después de una pausa.

## Vida

- **Plataformas.** Las de Miami llevan toldo; las de Barcelona, forja y buganvilla; las compartidas, bombillas. Las agrietadas enseñan grietas claras, que se ponen rojas y tiemblan al pisarlas, y al caer sueltan trozos.
- **Toldos tensados.** La lona se hunde y vuelve con cada rebote, con chispas y un sonido propio.
- **Copito.** Quieto respira y mueve la cola. De vez en cuando parpadea, mueve la oreja o mira al cielo. Se estira al saltar y levanta polvo al caer desde alto.
- **Celebración.** Al llegar a la puerta con la cinta, Copito salta, la cinta sube y vuela confeti durante unos dos segundos. La cinta ya está guardada antes. Un clic o `Intro` pasan a la ventana final; el espacio no, por si aún se está saltando.
- Con la preferencia de movimiento reducido no hay gestos, partículas ni celebración.

## Tu mejor marca

Cada cinta guarda tu mejor recorrido completo en `lenay.copito.marcas`: primero cuentan las estrellas y, a igualdad, el tiempo, en segundos enteros. El tiempo solo corre mientras se juega, sigue tras perder una vida y se conserva en una partida a medias. Reiniciar el nivel lo pone a cero.

- La lista de cintas y la ventana de inicio enseñan la marca. La ventana final dice «¡Nueva marca!» o recuerda la que hay que superar.
- El cronómetro solo aparece durante la partida cuando ya hay una marca. La primera vez se juega con calma.
- Su reloj marca las 11:11 y el aro se llena hasta la marca: rosa, ámbar en el último quinto y lila al pasarla. El resultado va en una etiqueta de casete (`.mark-card`), dorada si hay marca nueva, con `estrella.webp` y `estrella-vacia.webp`.
- Las cintas recuperadas antes de medir el tiempo conservan sus estrellas. Una partida a medias de entonces termina sin tiempo.

## Estrellas escondidas

Hay una por nivel (`secret` en `juego/niveles.js`), rosa y con un corazón. No cuentan para las tres estrellas ni para la marca. De lejos sueltan un destello cada par de segundos. Dentro de su ciudad empiezan a brillar cuando Copito está a 342 unidades y dan toda la luz a 190 (`secretRange` en `juego/escena.js`), con un halo y rayos que las separan del fondo. Si un letrero del marcador las tapa, se aclara mientras brillan (`secretSpot`). Se guardan al cogerlas en `lenay.copito.escondidas`, aunque no se termine el nivel. Al colocar una, el salto tiene que salir desde buena parte de la plataforma, no solo desde el borde, y con un lugar donde caer.

El progreso se ve en el panel `#secrets`, una constelación con una estrella por nivel que pinta `renderSecrets()` en `juego/juego.js`. Cada estrella que falta es un botón: `showClue()` enseña un acertijo (`clue` en `juego/niveles.js`) que nunca dice el sitio ni la ciudad. De un nivel sin abrir solo dice cuál falta antes. `placeSecrets()` reparte las estrellas y el hilo en una fila, o en dos si no caben, así que se adapta a los niveles que haya.

| Nivel | Dónde está |
| --- | --- |
| La cinta de la ventana | En Barcelona, saltando desde el segundo reloj hacia la puerta sin cambiar a Miami |
| Debajo del toldo | En Miami, a unos 80 del primer balcón: saltando al vacío y volviendo en el aire |
| Un minuto más | En Barcelona, detrás del punto de salida |
| Cuando sube la marea | En Miami, a la izquierda del tercer reloj, saltando y volviendo |
| Antes de las doce | Detrás de la puerta, saltando por encima sin entrar |
| Un salto de más | En Miami, rebotando hacia atrás en el toldo que sigue a la plataforma móvil |
| Último piso | En Barcelona, saltando hacia atrás desde lo más alto del tercer ascensor |
| Viento de levante | En Miami, saltando hacia atrás desde el segundo reloj con la racha |
| Luces de neón | En Barcelona, saltando en el sitio sobre el rótulo más alto y cayendo antes de que se apague |
| El tiempo no espera | En Miami, saltando en el sitio en la segunda plataforma del cuarto reloj cuando la cuenta está a punto de acabar. Asoma como un reflejo cuando faltan 2,2 segundos y se enciende a los 0,9. Desde ahí se coge aunque aún no haya sonado (`secretWake`) |
| 11:11 | En Barcelona, saltando hacia atrás desde la plataforma de la cinta sobre el hueco del viento |

Todas se alcanzan sin perder vidas y ninguna cae en el camino normal. Con cinco (`trailFrom`), Copito deja un rastro de estrellas y corazones.

## Disfraces

`#prizes-title`, «El armario de Copito». Son los que Lenay le probó en un vídeo. Salen del progreso, así que también llegan con la tarjeta de progreso:

| Disfraz | Se gana con |
| --- | --- |
| Punk | 16 estrellas |
| Cocodrilo | 17 más, las 33 |
| Arcoíris | 5 escondidas |
| Taco | 6 más, las 11 |

Copito lleva uno cada vez. `lenay.copito.armario` guarda cuál, o nada si se lo han quitado. Si no hay nada guardado, por ejemplo al recuperar el progreso en otro móvil, lleva el último ganado.

`costumes`, en `juego/escena.js`, describe cada uno:

- `pieces` son las piezas sueltas, detrás o delante de Copito. `wearCostume()` las coloca respecto al ojo (`eyes`) o, con `back`, respecto al lomo (`backs`), que tienen su posición en cada postura.
- `sheets` es la ropa del cuerpo, con un dibujo por postura y la misma cuadrícula que `copito-3x.webp` y `copito-gestos.webp`. Si cambian esas láminas, hay que rehacerla.
- `angle` mueve una pieza: la cresta punk con la velocidad, la boca del cocodrilo al saltar y los arcos al correr. Con movimiento reducido no se mueven.

Al ganar uno, `announce()` enseña «Estilo desbloqueado» en la esquina superior derecha (`.style-unlocked`) durante 3,9 segundos, sin parar la partida. Los de estrellas avisan al acabar el nivel, y la ventana final espera; los de escondidas, al encontrar la estrella. Copito no se cambia solo: sigue con el que llevaba. La siguiente ventana (pausa, fin de nivel o sin vidas) ofrece ponérselo (`renderOffers()`), y después queda en el armario. Solo se descarga el disfraz que lleva puesto. Para añadir otro: sus dibujos, su entrada en `costumes`, su sonido con el mismo nombre en `sonido.js` y su imagen entera para el armario, su tarjeta en `index.html` y su línea en `costumes` de `juego.js`.

## Salto, ayuda y mandos

- **Salto corto.** Al soltar antes de tiempo sube 88 unidades en vez de 116 (`shortJump`). Basta para 116 de los 120 saltos entre repisas fijas. Un clic de teclado o de lector de pantalla salta entero, porque no se puede mantener.
- **Ayuda.** Se cuentan las caídas desde cada repisa (`rescue`). Con dos, sale un consejo según lo que haya delante (`advice()` y `tips`). De la tercera a la quinta, una nube devuelve a Copito a la última repisa firme sin gastar vida. Al repetir el nivel, la nube llega a la primera caída en los sitios difíciles.
- **Dedo, teclado o mando.** `data-input` en `<html>` dice qué se usó por última vez: cambian la guía y los mensajes. `juego/mando.js` lee la disposición estándar: abajo salta, izquierda cambia de ciudad y menú pausa.
- **Vibración.** Al caer, coger algo, rebotar, cambiar de ciudad y ganar (`touches`). Solo en móviles que lo permiten (no en iPhone) y en mandos con motor. Con movimiento reducido no vibra.

## Nitidez

El lienzo tiene los píxeles reales de la pantalla. `sceneDetail()` en `juego.js` calcula cuántos corresponden a cada unidad del recorrido, hasta 2,25, y la cámara acerca la escena en esa proporción. Las posiciones de los niveles no cambian. Si el juego baja de 40 fotogramas por segundo, prueba con menos detalle y lo conserva solo si mejora la fluidez.

## Mantenimiento

- `juego/index.html` y `juego/juego.css` definen la interfaz y los controles. `juego/juego.js` inicia Phaser y conecta los botones, el teclado y el selector de recorridos.
- `juego/escena.js` contiene la física de Arcade, la cámara, la animación y el cambio de ciudad. `juego/niveles.js` define las plataformas como `[x, y, anchura, ciudad, opciones]`. Omite la ciudad para una plataforma compartida. Usa `{ travel, pace }` para el desplazamiento horizontal y su velocidad, `{ fragile: true }` para un balcón que se recompone tras unos segundos, `{ rise, pace }` para un ascensor que sube esas unidades y vuelve (`high: true` lo empieza arriba, para alternar dos) o `{ bounce: true }` para un toldo que rebota, siempre de 104 de ancho y por debajo de `y` 390 para que Copito no salga de la pantalla. Añade también el `id` del nivel a `tapeIds` en `recursos/cintas-copito.js`. Con `{ neon: desfase }` se enciende un compás (1771 ms) sí y otro no; el desfase va en compases y el rótulo parpadea dos veces antes de apagarse. `dusk` en el nivel es el color que multiplica el fondo al anochecer. El viento va en `winds` como `[x, anchura, empuje, manga x, manga y]`; pon la manga a la izquierda del reloj, porque a la derecha sale el botón 11:11, y sobre plataformas con `y` 255 o más, para que en el móvil no la tapen los corazones. Cada racha dura 2 s tras 2,3 s de calma, y la manga se levanta 0,75 s antes. Un tercer valor en `clocks` lo convierte en despertador y dice cuántos segundos dura la otra ciudad; al caer o recargar se vuelve a la de partida. Pon cada reloj en una plataforma compartida y revisa la distancia de salto desde la anterior.
- `recursos/cintas-copito.js` usa `localStorage` con la clave `lenay.copito.cintas` y guarda la mejor puntuación de cada cinta. El cuarto consulta esa misma clave al abrirse. También usa `sessionStorage` como respaldo. `lenay.copito.partida` guarda el nivel activo y el último reloj alcanzado, junto con la ciudad, las vidas y los objetos recogidos. Al cargar, el juego ofrece continuar esa partida o abre el primer nivel pendiente según las cintas ya recuperadas.
- `cuarto/archivos.js` asocia los ocho secretos del cuarto a sus vídeos y fotos. El cuarto se desbloquea al completar los once niveles.
- Sirve el repositorio desde la raíz con `python3 -m http.server 8000` y abre [el juego local](http://localhost:8000/juego/). Comprueba los saltos en ambas ciudades, los botones pulsados a la vez, la vuelta al reloj, la séptima caída y que la quinta cinta abra el cuarto y que sus tres objetos abran sus vídeos. Cambia las versiones `?v=` de los archivos editados antes de publicar y ejecuta `python3 scripts/check_site.py`.

## Puerta del cuarto

Debajo de la lista, `#room-door` enseña la puerta del juego (`puerta-marco.svg` y `puerta-hoja.svg`) con un trozo del cuarto detrás. `renderDoor()` la deja cerrada y sin enlace hasta tener las once cintas, y dice cuántos secretos quedan. Al entrar, `enterRoom()` abre la hoja y extiende una luz (`.room-veil`, en `experiencias.css`) que sigue en `cuarto/#entrada`, donde se deshace antes de mostrar la pista. Con movimiento reducido se entra directamente.
