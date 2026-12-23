# Política de privacidad de Tempest Switcher

_Última actualización: 23 de diciembre de 2026_

Tempest Switcher (extensión, script y Tempest Switcher CR) **no recoge, no envía y no vende ningún dato**.

## Qué guarda y dónde

Solo guarda tus preferencias en el almacenamiento local del propio navegador, dentro del sitio donde funciona:

| Clave | Contenido |
| :-- | :-- |
| `tempest-rebuilt-theme` | El nombre del tema elegido |
| `tempest-rebuilt-favorites` | La lista de temas favoritos |
| `tempest-rebuilt-random` | Si el aleatorizador está activo, su intervalo y la hora del próximo cambio |
| `tempest-rebuilt-ambient` | Si la luz ambiental está encendida y sus ajustes (intensidad, difuminado…) |
| `tempest-cr-theme` | Tempest Switcher CR: el nombre del tema elegido |
| `tempest-cr-favorites` | Tempest Switcher CR: la lista de temas favoritos |
| `enabled` | Tempest Switcher CR: si está activada o desactivada (en el almacenamiento de la propia extensión) |

Estos datos nunca salen de tu equipo. Puedes borrarlos limpiando los datos de ese sitio en tu navegador.

## Luz ambiental

Para dibujar la luz, la extensión copia cada fotograma del video a un lienzo diminuto en tu propio navegador, y de vez en cuando mira sus bordes para detectar franjas negras. Las imágenes no se guardan ni se envían a ninguna parte.

## Permisos

La extensión de videos no pide permisos especiales: solo se ejecuta en las páginas del sitio indicadas en su `manifest.json`.

Tempest Switcher CR solo se ejecuta en la web de anime indicada en su `manifest.json` y pide dos permisos: `storage`, para recordar si está activada, y `contextMenus`, para la opción *Desactivar / Activar Tempest Switcher* del icono. La ventana flotante usa la función de imagen en imagen del propio navegador.

Ninguna de las dos usa servidores propios, analíticas ni conexiones de red.
