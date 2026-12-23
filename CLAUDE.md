# Tempest Switcher: notas para Claude

Responde siempre en español.

## README

- **No actualices el README con cada cambio.** Espera a que el dueño diga que los cambios de esa ronda están terminados y entonces actualízalo todo de una vez: textos, capturas, insignia de versión, tabla de funciones y API.
- En el README no menciones ni compares con productos o marcas de otras empresas. No pongas datos personales.
- Las capturas usan solo datos de demostración inventados: nada de música, fotos ni contenido con derechos de autor.
- Usa rutas relativas para las imágenes del repo y enlaces absolutos para Releases y descargas.
- No subas la versión de la app solo por cambiar el README.

## Código

- Solo se edita `tempest-switcher.js`, que es la edición completa. Después de cada cambio, ejecuta `node scripts/build.mjs`. Eso genera:
  - `tempest-switcher-lite.js`, la edición sin luz ambiental propia;
  - la copia en `extension/`, con la versión del manifest alineada.
- Todo el código de la luz ambiental propia va entre `/* @ambient */` y `/* @end-ambient */`, cada marcador en su propia línea. `build.mjs` quita esos bloques para generar la Lite.
- YouTube aplica Trusted Types: nunca uses `innerHTML`. Construye el DOM nodo a nodo.
- La versión está en `const VERSION` de `tempest-switcher.js`.

## Dos extensiones en el mismo repositorio

Son **independientes**: se cargan por separado y no se mezclan.

- **YouTube:** `extension/`, generada desde `tempest-switcher.js`.
- **Crunchyroll** ("TS para Crunchyroll"): `crunchyroll/extension/`, generada desde `crunchyroll/src/tempest-crunchyroll.js`.
  - Solo comparten los temas. El bloque `/* @shared:start */ … /* @shared:end */` de `tempest-switcher.js` se inserta en lugar de `/* @shared */`.
  - De momento ofrece solo 10 temas, listados en `CONFIG.themes`: Black Clover y The Quintessential Quintuplets.
  - Crunchyroll no tiene variables de color, y sus clases llevan sufijos que cambian (`bloque__elem--Hash5`). Por eso el motor lee sus hojas de estilo y **recolorea cada declaración en su sitio**: cambia los colores de su paleta (grises, naranja, turquesa) por los del tema con `style.setProperty`, sin copiar reglas ni usar `!important`. Así se conservan el orden, la especificidad y los estados (:hover...), y al desactivarse se restauran los valores originales. No pintes fondo en `<html>`: taparía la portada de las series, que está detrás del `<body>` con z-index -1. No escribas selectores con sus hashes. Si hace falta un selector, usa `data-testid`, ids o `[class*="prefijo"]`.
  - El reproductor (Bitmovin) va en la página, sin iframe. Tiene `data-testid` estables, como `play-pause-button`, `skip-intro-icon` o `next-episode-button`.
  - **No se implementan las funciones de Improve Crunchyroll**: el dueño sigue usando esa extensión aparte. TS para Crunchyroll sí incluye la ventana flotante (PiP): un botón junto a pantalla completa, que copia las clases de los botones de Crunchyroll, y la tecla P. Sustituye a la extensión de PiP que usaba antes.
  - Un clic normal en el icono de la extensión activa o desactiva Tempest, y el clic derecho ofrece "Desactivar/Activar Tempest Switcher" (`background.js`, a mano en `crunchyroll/extension/`). Guarda `enabled` en `chrome.storage.local`; el script de contenido arranca o se apaga con `start()`/`destroy()` sin recargar la página.
  - Se prueba con páginas guardadas por el dueño (.mhtml) servidas como si fueran crunchyroll.com. Esas páginas tienen datos de su cuenta: nunca las subas al repositorio.

## Uso real

- El dueño usa la edición **Lite** como script dentro de otra extensión que ejecuta JavaScript personalizado, junto a una extensión de luz ambiental aparte.
- La publicación en la tienda de Chrome está **en pausa** porque requiere una cuenta de pago. El material sigue preparado en `store/`.
