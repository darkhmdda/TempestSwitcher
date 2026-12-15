# Ficha para la tienda de extensiones de Chrome

> [!NOTE]
> **En pausa.** La publicación queda aparcada de momento (requiere una cuenta de desarrollador de pago). Todo lo de aquí sigue preparado por si se retoma.

Todo lo que pide el panel de desarrollador, listo para copiar y pegar.
Las imágenes están en [`images/`](images) y el paquete se genera con:

```bash
node scripts/package-extension.mjs
```

Sale en `dist/tempest-switcher-<versión>.zip`, con `manifest.json` en la raíz, como pide la tienda.

---

## 1. Paquete

| Campo | Valor |
| :-- | :-- |
| Archivo | `dist/tempest-switcher-3.7.0.zip` |
| Manifest | V3, sin permisos, un script de contenido en `https://www.youtube.com/*` |
| Código remoto | No. Todo el código va dentro del paquete. |

## 2. Ficha de la tienda (pestaña «Ficha de la tienda»)

**Nombre** (sale del manifest): `Tempest Switcher`

**Idioma principal:** Español

**Categoría sugerida:** *Personaliza Chrome → Funcionalidad e interfaz* (si la tienda muestra otras opciones, la más cercana a «apariencia» o «interfaz»).

**Descripción breve** (máximo 132 caracteres; la tienda la toma del `description` del manifest):

```
50 temas de anime para la web de videos, con favoritos, aleatorizador y luz ambiental.
```

**Descripción detallada:**

```
Tempest Switcher viste YouTube con 50 temas inspirados en personajes de anime y le añade una luz ambiental propia que lleva el color del video al resto de la página.

TEMAS
• 50 temas en 14 series, cada uno con su paleta, logo y cursor.
• Contraste revisado en cada tema para que los textos se lean bien.
• Buscador por personaje o serie, favoritos con estrella y orden alfabético.
• El tema elegido se recuerda en todas las pestañas.

ALEATORIZADOR
• Cambia de tema solo, cada cierto tiempo: desde 1 minuto hasta varias horas.
• Recorre todos los temas sin repetir hasta terminar la ronda.
• Atajos: N (siguiente), B (volver al anterior) y R (activar o pausar). Solo funcionan sin teclas modificadoras y nunca mientras escribes, así que no chocan con los controles del reproductor.

LUZ AMBIENTAL
• Un resplandor suave con los colores del video, en la vista normal y en la de cine.
• Recorta las franjas negras de las películas para que la luz salga del borde real de la imagen.
• Panel de ajustes: intensidad, difuminado, tamaño, suavizado entre fotogramas, brillo, contraste, saturación, sombra del video y del texto, capas y fotogramas por segundo.
• Ligera: compone la luz en un lienzo pequeño, sin cargar la tarjeta gráfica.
• Se apaga sola en pantalla completa y fuera de los videos.

PRIVACIDAD
• No pide permisos, no recopila datos y no se conecta a ningún servidor.
• Tus preferencias se guardan solo en tu navegador.

Código abierto con licencia MIT: https://github.com/darkhmdda/TempestSwitcher

Tempest Switcher es un proyecto independiente: no está afiliado, patrocinado ni respaldado por YouTube ni por Google. Los nombres de personajes y series pertenecen a sus respectivos dueños y solo se usan para nombrar las paletas de color; la extensión no incluye imágenes de ellos.
```

**Imágenes** (pestaña «Recursos gráficos»):

| Recurso | Archivo | Tamaño |
| :-- | :-- | :-- |
| Icono de la tienda | `extension/icons/icon-128.png` | 128 × 128 |
| Captura 1 | `images/1-temas.png` | 1280 × 800 |
| Captura 2 | `images/2-luz-ambiental.png` | 1280 × 800 |
| Captura 3 | `images/3-ajustes-luz.png` | 1280 × 800 |
| Captura 4 | `images/4-aleatorizador.png` | 1280 × 800 |
| Captura 5 | `images/5-mosaico.png` | 1280 × 800 |
| Mosaico promocional pequeño | `images/promo-pequena-440x280.png` | 440 × 280 |
| Mosaico de marquesina (opcional) | `images/promo-marquesina-1400x560.png` | 1400 × 560 |

Las capturas usan una página de demostración inventada («Videoteca»), sin videos, música ni imágenes reales.

**Sitio web oficial:** `https://github.com/darkhmdda/TempestSwitcher`
**URL de asistencia:** `https://github.com/darkhmdda/TempestSwitcher/issues`

## 3. Prácticas de privacidad (pestaña «Privacidad»)

**Propósito único:**

```
Cambiar la apariencia de YouTube: aplica temas de color elegidos por el usuario y, de forma opcional, una luz ambiental alrededor del video basada en sus colores.
```

**Justificación del permiso de host** (la tienda la pide por el script de contenido en www.youtube.com):

```
El script de contenido solo se ejecuta en www.youtube.com, porque es la única página que la extensión modifica: cambia las variables de color de la interfaz y dibuja la luz ambiental a partir del video que se está viendo. No lee ni envía datos de la página a ningún sitio.
```

**¿Usa código remoto?** No.

```
No. Todo el JavaScript está incluido en el paquete; no se descarga ni se evalúa código externo.
```

**Uso de datos:** no marques ninguna categoría (no recopila información de identificación personal, salud, finanzas, autenticación, comunicaciones personales, ubicación, historial web, actividad del usuario ni contenido del sitio web).

Marca las tres certificaciones:

- No vendo ni transfiero datos de usuarios a terceros, salvo en los casos de uso aprobados.
- No uso ni transfiero datos de usuarios para fines no relacionados con el propósito único del elemento.
- No uso ni transfiero datos de usuarios para determinar la solvencia crediticia ni para conceder préstamos.

**URL de la política de privacidad:**

```
https://github.com/darkhmdda/TempestSwitcher/blob/main/PRIVACY.md
```

## 4. Distribución

- **Visibilidad:** Pública (o «No listada» si primero quieres probarla con un enlace).
- **Regiones:** Todas.
- **Precio:** Gratis.

## 5. Lo que tienes que hacer tú

1. Crear la cuenta de desarrollador en el panel de la tienda de Chrome con tu cuenta de Google y pagar la cuota única de registro (5 USD).
2. Verificar el correo de contacto que te pida el panel.
3. «Nuevo elemento» → subir `dist/tempest-switcher-3.7.0.zip`.
4. Rellenar las pestañas con los textos de arriba y subir las imágenes.
5. «Enviar para revisión». La primera revisión suele tardar de unos días a un par de semanas.

Para cada versión nueva: sube `VERSION` en `tempest-switcher.js`, ejecuta `node scripts/sync-extension.mjs` y `node scripts/package-extension.mjs`, y sube el ZIP nuevo en la pestaña «Paquete».

---

<details>
<summary>English listing (optional second language)</summary>

**Short description**

```
50 anime themes for the video site, with favorites, a theme randomizer and ambient light.
```

**Detailed description**

```
Tempest Switcher dresses YouTube in 50 themes inspired by anime characters and adds its own ambient light that carries the video's colors across the page.

THEMES
• 50 themes in 14 series, each with its own palette, logo and cursor.
• Contrast checked on every theme so text stays readable.
• Search by character or series, star favorites, A–Z order.
• Your theme is remembered across tabs.

RANDOMIZER
• Switches themes on its own, every 1 minute up to several hours.
• Goes through every theme before repeating.
• Shortcuts: N (next), B (back), R (toggle). They only fire without modifier keys and never while typing, so they don't clash with the player controls.

AMBIENT LIGHT
• A soft glow made from the video's colors, in default and theater view.
• Crops letterbox bars so the light starts at the real edge of the picture.
• Settings panel: intensity, blur, size, frame smoothing, brightness, contrast, saturation, video and text shadow, layers and frame rate.
• Lightweight: the glow is composed on a small canvas.
• Turns itself off in fullscreen and outside videos.

PRIVACY
• No permissions, no data collection, no network requests.
• Preferences stay in your browser.

Open source, MIT license: https://github.com/darkhmdda/TempestSwitcher

Tempest Switcher is an independent project, not affiliated with, sponsored or endorsed by YouTube or Google. Character and series names belong to their respective owners and are only used to name color palettes; the extension contains no images of them.
```

</details>
