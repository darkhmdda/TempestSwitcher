<div align="center">

<img src="docs/readme/banner.svg" alt="Tempest Switcher: 50 temas de anime. Un clic, o la tecla N, y cambias de universo." width="100%">

<br>

<a href="https://github.com/darkhmdda/TempestSwitcher/archive/refs/heads/main.zip"><img src="https://img.shields.io/badge/%E2%AC%87%20Descargar-v3.7-36CBE5?style=for-the-badge&labelColor=071B27" alt="Descargar v3.7"></a>

<a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-8BDBF2?style=flat-square&labelColor=102C3B" alt="Licencia MIT"></a>
<img src="https://img.shields.io/badge/JavaScript-puro-B99AEF?style=flat-square&labelColor=102C3B" alt="JavaScript puro">
<img src="https://img.shields.io/badge/dependencias-0-36CBE5?style=flat-square&labelColor=102C3B" alt="Cero dependencias">
<img src="https://img.shields.io/badge/temas-50-8BDBF2?style=flat-square&labelColor=102C3B" alt="50 temas">
<img src="https://img.shields.io/badge/extensi%C3%B3n-Manifest%20V3-B99AEF?style=flat-square&labelColor=102C3B" alt="Extensión Manifest V3">
<img src="https://img.shields.io/badge/Tempest%20CR-v1.5-E879C8?style=flat-square&labelColor=102C3B" alt="Tempest Switcher CR v1.5">

**Viste la web de videos con los colores de tu personaje favorito.**<br>
Fondos, botones, chips, cursores, logo y hasta la luz alrededor del video: todo cambia a la vez, y todo se sigue leyendo bien.<br>
Úsalo como **script** dentro de otra extensión, en edición **completa** o **Lite**, o como **extensión** propia.<br>
Y ahora también en la web de anime, con **[Tempest Switcher CR](#-tempest-switcher-cr)**: temas, favoritos y ventana flotante.

</div>

<img src="docs/readme/divider.svg" alt="" width="100%">

## 🖼️ Vitrina

<div align="center">
<img src="docs/readme/showcase.webp" alt="El selector de Tempest Switcher abierto, con favoritos, búsqueda y el aleatorizador, sobre una página de videos con el tema Rimuru" width="100%">
<br>
<sub>El selector con favoritos arriba, el buscador y el aleatorizador encendido. Detrás, la misma página con los temas Nezuko y Gojo.</sub>
</div>

<br>

<div align="center">
<img src="docs/readme/themes.webp" alt="Doce capturas de la misma página, cada una con un tema distinto" width="100%">
<br>
<sub>La misma página en doce de los cincuenta temas.</sub>
</div>

<br>

<div align="center">
<img src="docs/readme/ambient.webp" alt="Dos ventanas con la luz ambiental: delante la vista de cine, detrás la vista normal; el color del video se difumina alrededor del reproductor" width="100%">
<br>
<sub>Luz ambiental en la vista de cine (delante) y en la normal (detrás): el color del video se derrama por la página en un degradado suave.</sub>
</div>

<img src="docs/readme/divider.svg" alt="" width="100%">

## ✨ Lo que lo hace especial

<table>
<tr>
<td width="50%" valign="top">

### 🎨 50 temas, siempre legibles
Cada tema se genera con 5 colores y el script ajusta el resto para que el texto y los acentos tengan **contraste de al menos 4.5:1**. Ningún tema “bonito pero ilegible”.

</td>
<td width="50%" valign="top">

### 🎲 Aleatorizador
Cambia de tema solo cada cierto tiempo, **de 1 minuto a 24 horas**, en orden aleatorio y sin repetir hasta pasar por todos. Se enciende desde el menú o con **R**.

</td>
</tr>
<tr>
<td valign="top">

### ⭐ Favoritos y buscador
Marca temas con la estrella o con **F** y aparecen arriba del menú. El buscador entiende nombres de personaje, de serie y alias (“demon slayer”, “kessoku band”…), con o sin acentos.

</td>
<td valign="top">

### ⌨️ Atajos que no estorban
**N** siguiente, **B** anterior, **R** aleatorio. Funcionan sin modificadores, nunca mientras escribes, y no llegan al reproductor: los atajos propios de la página siguen intactos.

</td>
</tr>
<tr>
<td valign="top">

### 🖱️ Cursores a juego
Flecha y mano dibujadas en SVG con el color del tema. Dentro del reproductor se respeta el cursor normal.

</td>
<td valign="top">

### 🧹 Arregla lo que la página olvida
Detecta tarjetas y banners que traen su propio fondo blanco y los oscurece, para que no aparezcan “islas” claras con texto que no se lee.

</td>
</tr>
<tr>
<td valign="top">

### 🔄 Sincronizado entre pestañas
Cambias el tema, los favoritos o el aleatorizador en una pestaña y las demás se actualizan solas. El temporizador es compartido: no cambia dos veces.

</td>
<td valign="top">

### 📦 Un archivo, cero dependencias
JavaScript puro en un único archivo. Se limpia solo si se vuelve a cargar y nunca deja dos copias funcionando a la vez.

</td>
</tr>
<tr>
<td valign="top">

### ✨ Luz ambiental propia
Solo en la edición completa. El color del video se derrama alrededor del reproductor en un degradado suave, también en la vista de cine. Panel ⚙ con vista previa en vivo, y apenas consume: se compone en un lienzo pequeño que el navegador solo estira.

</td>
<td valign="top">

### 🧩 Dos ediciones, tú eliges
**Completa**, con su propia luz ambiental, o **Lite**, sin ella y más ligera, para usarla con la extensión de luz ambiental que ya tengas. Las dos dejan la página del video transparente para que esa luz se vea.

</td>
</tr>
</table>

<img src="docs/readme/divider.svg" alt="" width="100%">

## 🧭 Qué puedes hacer

| Quiero… | Cómo |
| :-- | :-- |
| Abrir el selector | Botón flotante abajo a la derecha |
| Pasar al siguiente tema | <kbd>N</kbd> |
| Volver al tema anterior | <kbd>B</kbd> |
| Encender o apagar el aleatorizador | <kbd>R</kbd> o el interruptor 🎲 del menú |
| Cambiar cada cuánto cambia | Campo “cada” del menú: minutos u horas (1 min – 24 h) |
| Guardar un favorito | ☆ en la tarjeta, o <kbd>F</kbd> con el tema enfocado |
| Buscar un tema | Escribe en el buscador, o empieza a escribir sobre la lista |
| Moverte por la lista | <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> <kbd>Inicio</kbd> <kbd>Fin</kbd>, y <kbd>Enter</kbd> para elegir |
| Cerrar el menú | <kbd>Esc</kbd> o clic fuera |
| Encender la luz ambiental | Interruptor ✨ del menú (encendida por defecto en la extensión) |
| Ajustar la luz ambiental | ⚙ junto a “Luz ambiental”: los cambios se ven al momento y <kbd>Esc</kbd> vuelve a los temas |
| Usarlo junto a otra extensión de luz ambiental | Apaga la luz propia: los fondos del video siguen transparentes para dejar ver el brillo de la otra |

> [!TIP]
> Con 2 o más favoritos, <kbd>N</kbd>, <kbd>B</kbd> y el aleatorizador recorren **solo tus favoritos**. Con <kbd>B</kbd> y el aleatorizador encendido vuelves a los temas que ya salieron.

<details>
<summary><b>📋 Lista completa de funciones</b></summary>

<br>

**Temas**
- 50 temas de 14 series, ordenados de la A a la Z por serie y luego por personaje.
- Cada tema define 16 colores (fondo, superficies, bordes, texto, acentos, chips, brillo…) a partir de 5.
- Contraste comprobado al crear el tema: acento y texto secundario ≥ 4.5:1 sobre el fondo, chips seleccionados ≥ 4.5:1.
- El tema se aplica antes de que aparezca la página, sin destello de los colores originales.
- El logo de la página toma el color del tema y su triángulo de “play” se dibuja con el fondo, aunque cambie el color o el orden de sus piezas.
- El texto seleccionado usa los colores del tema.

**Selector**
- Sección de favoritos arriba, ordenada de la A a la Z.
- Títulos de serie fijos al desplazarte.
- Buscador sin distinción de acentos ni mayúsculas, con alias de series.
- Navegación completa con teclado y lectores de pantalla (`radiogroup`, `switch`, `aria-*`).
- Respeta “reducir movimiento” del sistema.

**Aleatorizador**
- Intervalo de 1 minuto a 24 horas, en minutos u horas.
- Orden aleatorio “de bolsa”: no repite un tema hasta haber pasado por todos.
- Cuenta atrás visible en el menú y 🎲 en el botón mientras está activo.
- Sobrevive a recargas: si la hora ya pasó, cambia en cuanto vuelves.
- Un cambio manual reinicia la cuenta.

**Luz ambiental**
- Varias capas del mismo fotograma, cada una más grande y difuminada, forman un degradado suave desde el borde del video.
- Todo se compone en un lienzo de unos 200 px que el navegador solo estira: cuesta lo mismo que tener la luz apagada.
- Funciona en la vista de cine: aclara la franja negra que la página pone detrás del video y oculta su propio “modo ambiente” para que no se mezclen.
- Sombra suave alrededor del video y sombra en los textos para que se lean sobre la luz.
- Panel de ajustes con vista previa en vivo: intensidad, difuminado, tamaño, suavizado entre fotogramas, brillo, contraste, saturación, sombra del video, legibilidad del texto, fotogramas por segundo y calidad (capas), más un botón para restablecer.
- Ignora las franjas negras de las películas para que la luz tome el color de la imagen.
- Se puede activar solo en la vista normal, solo en la de cine o en ambas.
- Solo dibuja cuando cambia el fotograma: en pausa no gasta nada.
- Sigue al reproductor al desplazarte o cambiar de modo, y se apaga en pantalla completa y fuera de los videos.
- Encendida por defecto en la extensión; apagada por defecto como script (donde suele haber otra extensión de luz).

**Integración con la página**
- Cursores SVG del color del tema, fuera del reproductor.
- Oscurece tarjetas y banners con fondo blanco propio.
- Compatible con otras extensiones de luz ambiental en la página del video.
- El botón se oculta en pantalla completa.
- Se sincroniza entre pestañas (tema, favoritos, aleatorizador y luz ambiental).
- Extensión y script se ponen de acuerdo: nunca hay dos botones.
- Se puede desactivar del todo con `destroy()`.

</details>

<img src="docs/readme/divider.svg" alt="" width="100%">

## 🚀 Instalación

Elige una edición. Las dos tienen los 50 temas, favoritos, buscador, aleatorizador, atajos y cursores.

| Edición | Archivo | Para quién |
| :-- | :-- | :-- |
| ✨ **Completa** | [`tempest-switcher.js`](https://raw.githubusercontent.com/darkhmdda/TempestSwitcher/main/tempest-switcher.js) | Quieres la luz ambiental incluida, con su panel de ajustes. |
| 🍃 **Lite** | [`tempest-switcher-lite.js`](https://raw.githubusercontent.com/darkhmdda/TempestSwitcher/main/tempest-switcher-lite.js) | Ya usas otra extensión de luz ambiental. Sin luz propia y un 23 % más ligera. |

Tu tema, favoritos y aleatorizador se comparten entre ediciones, así que puedes cambiar de una a otra cuando quieras.

### 📜 Como script (recomendado)

Si ya usas una extensión que permite **añadir JavaScript personalizado** a las páginas de videos:

<table>
<tr>
<td width="33%" valign="top">

### 1 · Copia
Abre la edición que prefieras ([completa](https://raw.githubusercontent.com/darkhmdda/TempestSwitcher/main/tempest-switcher.js) o [Lite](https://raw.githubusercontent.com/darkhmdda/TempestSwitcher/main/tempest-switcher-lite.js)) y cópiala entera.

</td>
<td width="33%" valign="top">

### 2 · Pega
Pégala en la opción de JavaScript personalizado de tu extensión, en lugar de la versión anterior, y guarda.

</td>
<td width="33%" valign="top">

### 3 · Recarga
Recarga la página: verás el botón 💧 **Rimuru** abajo a la derecha. Al pie del menú pone `TEMPEST V3.7` o `TEMPEST V3.7 LITE`.

</td>
</tr>
</table>

> [!TIP]
> Con la edición Lite, deja activa tu extensión de luz ambiental: Tempest Switcher vuelve transparentes los fondos de la página del video para que su brillo se vea a través del tema.

### 🧩 Como extensión

Trae la edición completa.

<table>
<tr>
<td width="33%" valign="top">

### 1 · Descarga
Baja el [ZIP del proyecto](https://github.com/darkhmdda/TempestSwitcher/archive/refs/heads/main.zip) y descomprímelo.

</td>
<td width="33%" valign="top">

### 2 · Activa
Abre la página de extensiones de tu navegador y activa el **modo de desarrollador**.

</td>
<td width="33%" valign="top">

### 3 · Carga
Pulsa **Cargar descomprimida** y elige la carpeta `extension`.

</td>
</tr>
</table>

Para actualizar, reemplaza la carpeta por la nueva y pulsa ↻ en la tarjeta de la extensión.

> [!NOTE]
> Puedes tener las dos instaladas. La extensión manda y el script se queda en reposo; si quitas la extensión, el script vuelve a funcionar al recargar. Las copias anteriores a la v3.4 no saben retirarse: actualiza también el script.

<details>
<summary><b>🛠️ Desarrollo</b></summary>

<br>

```bash
git clone https://github.com/darkhmdda/TempestSwitcher.git
```

```bash
cd TempestSwitcher
```

```bash
node --check tempest-switcher.js
```

```bash
node scripts/build.mjs
```

Este último genera `tempest-switcher-lite.js`, copia la edición completa a `extension/` y pone la versión en el `manifest.json`; también genera la extensión de [Tempest Switcher CR](#-tempest-switcher-cr). Hazlo después de cada cambio; con `--check` solo comprueba que todo esté al día.

**Edición Lite.** Se edita solo `tempest-switcher.js`. Todo lo que pertenece a la luz ambiental propia está entre dos marcadores, cada uno en su propia línea, y `build.mjs` quita esos bloques para crear la Lite:

```js
/* @ambient */
updateAmbient();
/* @end-ambient */
```

Si añades código de la luz ambiental, enciérralo igual; el script avisa si en la Lite queda alguna referencia suelta.

```bash
node scripts/package-extension.mjs
```

Genera `dist/tempest-switcher-<versión>.zip` con la carpeta `extension/`, listo para subir a la tienda. Los textos de la ficha y las imágenes están en [`store/`](store/FICHA.md) (la publicación está en pausa).

**Estructura.** Todo vive en `tempest-switcher.js` (la Lite se genera a partir de él), dentro de una función autoejecutable. La extensión solo añade `manifest.json`, los iconos y `boot.js`, que le avisa al script de que corre como extensión.

| Bloque | Qué hace |
| :-- | :-- |
| `CONFIG` | Teclas, aleatorizador, cursores, corrección de fondos blancos, posición del botón |
| `makeTheme()` | Genera un tema completo a partir de 5 datos y corrige el contraste |
| `THEMES` | Los 50 temas |
| `STATIC_CSS` | Estilos del tema y del selector |
| Selector | Menú, favoritos, buscador, teclado |
| Aleatorizador | Temporizador, orden aleatorio, sincronización |
| Luz ambiental | Lienzo detrás del reproductor, bucle de dibujo |
| Observadores | Fondos blancos, logo, pantalla completa, navegación |

**Añadir un tema.** Basta con añadir una entrada a `THEMES`:

```js
Diablo: makeTheme({
  icon: '😈',
  series: 'Tensura',
  bg: '#0C0A0E',      // fondo
  accent: '#E8BE5A',  // acento principal
  accent2: '#E0435A'  // acento secundario
}),
```

Si un color no tiene suficiente contraste, `makeTheme()` lo aclara u oscurece solo. Con `overrides` puedes fijar a mano cualquiera de los 16 colores.

**Opciones útiles de `CONFIG`:**

| Opción | Por defecto | Para qué |
| :-- | :-- | :-- |
| `shortcutKey` | `'n'` | Tecla de siguiente |
| `shortcutBackKey` | `'b'` | Tecla de anterior |
| `shortcutRandomKey` | `'r'` | Tecla del aleatorizador |
| `shortcutCyclesFavorites` | `true` | Con 2+ favoritos, solo favoritos |
| `randomizer.available` | `true` | `false` lo oculta del todo |
| `randomizer.defaultMinutes` | `10` | Intervalo inicial |
| `closeOnSelect` | `true` | Cerrar el menú al elegir |
| `cursors.enabled` | `true` | Cursores del tema |
| `lightSurfaceFix.enabled` | `true` | Oscurecer tarjetas blancas |
| `ambientGlow.available` | `true` | `false` quita la luz ambiental |
| `ambientGlow.defaults` | intensidad 85 %, difuminado 60 px… | Valores de fábrica de la luz (el resto se ajusta desde el menú) |

**API en consola** (`window.__TEMPEST_SWITCHER_V2__`): `selectTheme(nombre)`, `cycleTheme()`, `previousTheme()`, `setRandom(true|false)`, `setRandomMinutes(n)`, `getRandom()`, `setAmbient(true|false)`, `setAmbientOptions({ blur: 80 })`, `resetAmbientOptions()`, `getAmbient()` (estas cuatro, solo en la edición completa), `getCurrentTheme()`, `destroy()`. Como script la encuentras en la consola de la página; en la extensión vive en su entorno aislado.

</details>

<img src="docs/readme/divider.svg" alt="" width="100%">

## 🍥 Tempest Switcher CR

Una **extensión aparte**, en este mismo repositorio, que viste la **web de anime en streaming** con los mismos temas. Es independiente de la de videos: se instala por separado y cada una guarda sus propios ajustes.

<div align="center">
<img src="docs/readme/crunchyroll.webp" alt="El selector de Tempest Switcher CR abierto, con favoritos y los temas de Black Clover y The Quintessential Quintuplets, sobre una página de anime de demostración con el tema Noelle" width="100%">
<br>
<sub>El selector con el tema Noelle. Detrás, la página original (izquierda) y con el tema Yami (derecha).</sub>
</div>

<br>

<div align="center">
<img src="docs/readme/crunchyroll-themes.webp" alt="Seis capturas de la misma página de anime: la original y cinco temas" width="100%">
<br>
<sub>La página original y cinco de sus diez temas.</sub>
</div>

<br>

<table>
<tr>
<td width="50%" valign="top">

### 🎨 10 temas, toda la página
Black Clover y The Quintessential Quintuplets. Fondos, tarjetas, botones, iconos, barras de progreso y ventanas cambian de color, y las portadas e imágenes de las series se quedan como están.

</td>
<td width="50%" valign="top">

### 🪟 Ventana flotante
Un botón junto a pantalla completa, con el mismo aspecto que los del reproductor, o la tecla <kbd>P</kbd>: el episodio sigue en una ventana pequeña mientras navegas.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ⚡ Ligera
Cambia los colores de la página en su sitio, sin duplicar sus estilos: el menú y el desplazamiento van fluidos, y cambiar de tema es casi instantáneo.

</td>
<td width="50%" valign="top">

### ⏻ Encendido con un clic
Clic en el icono de la extensión para activarla o desactivarla al momento, sin recargar. El clic derecho ofrece lo mismo, y el icono muestra **OFF** mientras está apagada.

</td>
</tr>
</table>

| Quiero… | Cómo |
| :-- | :-- |
| Abrir el selector | Botón flotante abajo a la derecha |
| Siguiente / anterior tema | <kbd>N</kbd> / <kbd>B</kbd> (con 2 o más favoritos, solo recorren tus favoritos) |
| Guardar un favorito | ☆ en la tarjeta, o <kbd>F</kbd> con el tema enfocado |
| Buscar un tema | Escribe en el buscador del menú |
| Ventana flotante | Botón junto a pantalla completa, o <kbd>P</kbd> en un episodio |
| Apagar o encender Tempest | Clic en el icono de la extensión (o clic derecho → *Desactivar Tempest Switcher*) |

### Instalación

<table>
<tr>
<td width="33%" valign="top">

### 1 · Descarga
Baja el [ZIP del proyecto](https://github.com/darkhmdda/TempestSwitcher/archive/refs/heads/main.zip) y descomprímelo.

</td>
<td width="33%" valign="top">

### 2 · Activa
Abre la página de extensiones de tu navegador y activa el **modo de desarrollador**.

</td>
<td width="33%" valign="top">

### 3 · Carga
Pulsa **Cargar descomprimida** y elige la carpeta `crunchyroll/extension`.

</td>
</tr>
</table>

Fija el icono en la barra para tenerlo a un clic. Para actualizar, reemplaza la carpeta y pulsa ↻ en la tarjeta de la extensión.

<details>
<summary><b>🛠️ Desarrollo</b></summary>

<br>

Se edita `crunchyroll/src/tempest-crunchyroll.js` y después se ejecuta `node scripts/build.mjs`, que genera `crunchyroll/extension/tempest-crunchyroll.js`. Los temas no se copian a mano: el bloque entre `/* @shared:start */` y `/* @shared:end */` de `tempest-switcher.js` (generador y lista de temas) se inserta en el lugar del marcador `/* @shared */`. Para ofrecer otro tema basta con añadir su nombre a `CONFIG.themes`.

La página no tiene variables de color propias y sus clases cambian con cada actualización, así que el motor no usa selectores fijos: lee sus hojas de estilo, reconoce los colores de su paleta (grises, naranja y turquesa) y los cambia por los del tema directamente en cada regla. Al desactivarse, devuelve los valores originales.

`background.js` maneja el icono: guarda `enabled` en el almacenamiento de la extensión y el script se apaga o arranca al momento en las pestañas abiertas.

**API en consola** (en el entorno aislado de la extensión, `window.__TEMPEST_CRUNCHYROLL__`): `selectTheme(nombre)`, `nextTheme()`, `previousTheme()`, `getCurrentTheme()`, `getThemes()`, `togglePip()`, `getStats()`, `destroy()`.

</details>

<img src="docs/readme/divider.svg" alt="" width="100%">

## 🎭 Los 50 temas

| Serie | Temas |
| :-- | :-- |
| Black Clover | 🍀 Asta · 🌩️ Luck · ☄️ Magna · 🌊 Noelle · 🌑 Yami |
| Bocchi the Rock! | 🎸 Bocchi · 🎤 Kita · 🥁 Nijika · 🎼 Ryo |
| Dr. Stone | 💎 Chrome · 🗡️ Kohaku · ⚓ Ryusui · 🧪 Senku · 🦁 Tsukasa |
| Fire Force | ⚔️ Arthur · 🔥 Shinra |
| Jujutsu Kaisen | 🕶️ Gojo · 👊 Itadori · 🐺 Megumi · 🔨 Nobara · 👹 Sukuna |
| Kimetsu no Yaiba | 🐗 Inosuke · 🎋 Nezuko · 🎴 Tanjiro · ⚡ Zenitsu |
| My Hero Academia | 💪 All Might · 💥 Bakugo · 💚 Deku · 🧊 Todoroki · 🪐 Uraraka |
| One Piece | 👒 Luffy · 🟢 Zoro |
| Re:Zero | 💜 Emilia · ❄️ Rem · 🟠 Subaru |
| Shingeki no Kyojin | 🐚 Armin · 🗝️ Eren · 🧣 Mikasa |
| Sono Bisque Doll | 💄 Marin |
| Soul Eater | ⭐ Black Star · 💀 Death the Kid · 📕 Maka · 🎹 Soul |
| Tensura | 😈 Diablo · 💧 Rimuru |
| The Quintessential Quintuplets | 🎬 Ichika · 🌺 Itsuki · 🎧 Miku · 🦋 Nino · 🎀 Yotsuba |

<img src="docs/readme/divider.svg" alt="" width="100%">

## 💠 Identidad visual

<div align="center">
<img src="docs/readme/logo.svg" alt="Logo de Tempest Switcher: un remolino con una gota en el centro" width="150">
<br><br>
<img src="docs/readme/palette.svg" alt="Paleta: #071B27 fondo, #102C3B superficies, #36CBE5 acento, #8BDBF2 acento 2, #B99AEF lavanda, #EDF9FF texto" width="100%">
</div>

El logo es un **remolino de tres arcos** —la tormenta que lleva de un universo a otro— alrededor de una **gota**, guiño al tema por defecto, Rimuru. Los colores de fondo, superficies, acentos y texto salen de ese mismo tema; la lavanda `#B99AEF` cierra el degradado del nombre.

<img src="docs/readme/divider.svg" alt="" width="100%">

## 📄 Licencia

Tempest Switcher se publica bajo la [licencia MIT](LICENSE): puedes usarlo, copiarlo, modificarlo y compartirlo libremente, siempre que conserves el aviso de copyright y la licencia.

La extensión no recoge ni envía datos: ver la [política de privacidad](PRIVACY.md).

Tempest Switcher es un proyecto de fans sin relación con los autores de las series ni con las plataformas de videos y de anime. Los nombres de personajes y series pertenecen a sus dueños; el script no incluye imágenes ni material de esas obras.

<br>

<div align="center">
<img src="docs/readme/logo.svg" alt="" width="56">
<br>
<b>Tempest Switcher</b>
<br>
<sub>Porque cada maratón merece los colores de su protagonista.</sub>
<br><br>
<sub><i>Las capturas usan una página de demostración con videos, canales y miniaturas inventados y generados con código.</i></sub>
</div>
