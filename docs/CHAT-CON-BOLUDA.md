# Chatea con Boludaa!!!

[Abrir el chat publicado](https://enmanuel2109.github.io/Lenay/boluda/)

El chat está inspirado en la conversación con Boluda de «no estás invitada». Puedes escribirle, recibir una respuesta al azar y reaccionar con un emoji a cualquier mensaje. [Ver el visualizer de Lenay](https://www.youtube.com/watch?v=isovKgY6cks).

## Comportamiento

- `boluda/chat.js` contiene las 20 frases entregadas por Enmanuel. Cada ronda las baraja y usa una por respuesta. El orden cambia al terminar la ronda. Si llegan varios mensajes seguidos, Boluda responde una vez por cada mensaje.
- El avatar inclina la cabeza por momentos y descansa entre cada gesto. El indicador «escribiendo…» muestra tres puntos y el ritmo de aparición varía con la longitud de la frase.
- Para reaccionar, toca el botón debajo de cualquier mensaje. Toca otra reacción para cambiarla o la misma para quitarla. Boluda también elige un emoji al azar cada dos a cuatro respuestas. Su reacción queda junto a la tuya si ambas están en el mismo mensaje.
- La conversación se conserva en la memoria de la pestaña. Se restablece al recargar la página o al confirmar «Reiniciar conversación». Las respuestas se eligen con JavaScript local.

## Material de referencia

| Archivo original | Uso en la web |
| --- | --- |
| `boludino_white.png` | El recorte completo de Boludino se sirve como `boluda/boludino.webp`. Su cabeza y el lazo se recortan para `boluda/avatar.webp` |
| `VID_20261210_001705.mp4` | Referencia para la posición del avatar, el indicador de escritura y las reacciones |
| `Celular 1.mp4`, `Portada.jpeg` y las demás capas del videoclip | Referencia para los detalles de 11:11, las burbujas rosas y el personaje |

`boluda/index.html` define el chat, el formulario y el diálogo de reinicio. `boluda/chat.css` coloca el título y el enlace del visualizer sobre el chat. La página se ajusta al espacio visible al abrir el teclado y el historial tiene su propio desplazamiento. La animación respeta la preferencia de movimiento reducido. La portada enlaza a `boluda/` y el sitemap incluye la ruta.

Para probar en local, sirve la raíz con `python3 -m http.server 8000` y abre [el chat local](http://localhost:8000/boluda/). Envía varios mensajes, revisa las reacciones de ambos lados y prueba el reinicio mientras Boluda escribe.
