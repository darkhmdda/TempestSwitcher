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

## Uso real

- El dueño usa la edición **Lite** como script dentro de otra extensión que ejecuta JavaScript personalizado, junto a una extensión de luz ambiental aparte.
- La publicación en la tienda de Chrome está **en pausa** porque requiere una cuenta de pago. El material sigue preparado en `store/`.
