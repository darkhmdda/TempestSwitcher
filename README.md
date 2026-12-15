# Tempest Switcher

Temas de anime para YouTube, con selector flotante, cursores del color de cada tema y compatibilidad con **Ambient Light for YouTube**. Pensado para usarse como script personalizado en **Enhancer for YouTube**.

## Instalación (Enhancer for YouTube)

1. Abre las opciones de Enhancer for YouTube.
2. En **Script personalizado**, pega todo el contenido de [`tempest-switcher.js`](tempest-switcher.js).
3. Guarda y recarga YouTube (Ctrl+F5).
4. **Recomendado:** desactiva el tema propio de Enhancer para que no choque con este.

También funciona en un gestor de userscripts (Tampermonkey, Violentmonkey).

## Uso

- Botón abajo a la derecha: abre el selector de temas.
- Tecla **N**: pasa al siguiente tema (no se activa mientras escribes). Si tienes 2 o más favoritos, recorre solo los favoritos.
- **Favoritos:** pulsa ☆ en un tema (o la tecla **F** con el tema seleccionado) y aparecerá en la sección ★ Favoritos, arriba del menú.
- **Buscar:** escribe en el menú para filtrar por personaje o serie (también vale "demon slayer", "kessoku", "toros negros", "gotoubun"…). Enter elige el primer resultado.
- Teclado dentro del menú: flechas para moverte, Enter para elegir, Esc para cerrar.
- Los temas están en orden alfabético por serie y, dentro de cada serie, por personaje.
- El tema y los favoritos se guardan y se sincronizan entre pestañas.

## Temas (50)

| Serie | Temas |
|---|---|
| Black Clover | 🍀 Asta · 🌩️ Luck · ☄️ Magna · 🌊 Noelle · 🌑 Yami |
| Bocchi the Rock! (Kessoku Band) | 🎸 Bocchi · 🎤 Kita · 🥁 Nijika · 🎼 Ryo |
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

## Añadir un tema

Dentro de `THEMES`, en el lugar donde quieras que aparezca:

```js
Nombre: makeTheme({
  icon: '🔥', series: 'Serie',
  bg: '#140F0C',      // fondo (oscuro)
  accent: '#FF8A2A',  // color principal: títulos, botones
  accent2: '#FFD447'  // color secundario: chips, detalles
}),
```

Los demás colores se calculan solos y se ajustan para que el texto se lea (contraste de al menos 4.5:1). Los temas aparecen en el menú agrupados por `series` y ordenados alfabéticamente solos: no importa dónde los añadas en la lista.

## Qué incluye

- Recolorea YouTube usando sus propias variables de color (`--yt-spec-*` y `--yt-sys-color-baseline--*`).
- Oscurece automáticamente tarjetas que YouTube pinta en blanco (promos de Premium, banners, encuestas).
- Fondos transparentes en la página del video para que se vea el brillo de Ambient Light.
- Cursores SVG del color del tema, sin tocar los del reproductor.
- Logo de YouTube del color del tema (el triángulo de play se detecta por su forma, así que sigue funcionando aunque YouTube cambie sus colores).
