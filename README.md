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
- Tecla **N**: pasa al siguiente tema (no se activa mientras escribes).
- Dentro del menú: escribe para buscar por personaje o serie (también vale "demon slayer", "kessoku", "toros negros"…), Enter elige el primer resultado, flechas para moverte, Esc para cerrar.
- El tema elegido se guarda y se sincroniza entre pestañas.

## Temas (50)

| Serie | Temas |
|---|---|
| Tensura | 💧 Rimuru · 😈 Diablo |
| Las Quintillizas | 🎬 Ichika · 🦋 Nino · 🎧 Miku · 🎀 Yotsuba · 🌺 Itsuki |
| One Piece | 👒 Luffy · 🟢 Zoro |
| Re:Zero | 💜 Emilia · ❄️ Rem · 🟠 Subaru |
| Black Clover | 🍀 Asta · 🌊 Noelle · 🌑 Yami · ☄️ Magna · 🌩️ Luck |
| Jujutsu Kaisen | 👊 Itadori · 🐺 Megumi · 🔨 Nobara · 🕶️ Gojo · 👹 Sukuna |
| Dr. Stone | 🧪 Senku · 💎 Chrome · 🗡️ Kohaku · 🦁 Tsukasa · ⚓ Ryusui |
| My Hero Academia | 💚 Deku · 💥 Bakugo · 🧊 Todoroki · 🪐 Uraraka · 💪 All Might |
| Fire Force | 🔥 Shinra · ⚔️ Arthur |
| Kimetsu no Yaiba | 🎴 Tanjiro · 🎋 Nezuko · ⚡ Zenitsu · 🐗 Inosuke |
| Shingeki no Kyojin | 🗝️ Eren · 🧣 Mikasa · 🐚 Armin |
| Soul Eater | 🎹 Soul · 📕 Maka · ⭐ Black Star · 💀 Death the Kid |
| Bocchi the Rock! (Kessoku Band) | 🎸 Bocchi · 🥁 Nijika · 🎼 Ryo · 🎤 Kita |
| Sono Bisque Doll | 💄 Marin |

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

Los demás colores se calculan solos y se ajustan para que el texto se lea (contraste de al menos 4.5:1). Los temas aparecen en el menú agrupados por `series`, en el mismo orden que en la lista.

## Qué incluye

- Recolorea YouTube usando sus propias variables de color (`--yt-spec-*` y `--yt-sys-color-baseline--*`).
- Oscurece automáticamente tarjetas que YouTube pinta en blanco (promos de Premium, banners, encuestas).
- Fondos transparentes en la página del video para que se vea el brillo de Ambient Light.
- Cursores SVG del color del tema, sin tocar los del reproductor.
- Logo de YouTube del color del tema.
