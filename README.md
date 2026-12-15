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
- Dentro del menú: flechas para moverte, Enter para elegir, Esc para cerrar.
- El tema elegido se guarda y se sincroniza entre pestañas.

## Temas (26)

| Serie | Temas |
|---|---|
| Tensura | 💧 Rimuru |
| Las Quintillizas | 🎬 Ichika · 🦋 Nino · 🎧 Miku · 🎀 Yotsuba · 🌺 Itsuki |
| One Piece | 👒 Luffy · 🟢 Zoro |
| Re:Zero | 💜 Emilia · ❄️ Rem · 🟠 Subaru |
| Black Clover | 🍀 Asta · 🌊 Noelle |
| Jujutsu Kaisen | 🕶️ Gojo |
| Dr. Stone | 🧪 Senku |
| My Hero Academia | ⚡ Deku · 💪 All Might |
| Fire Force | 🔥 Shinra |
| Kimetsu no Yaiba | 🎴 Tanjiro |
| Shingeki no Kyojin | 🗝️ Eren |
| Soul Eater | 🎹 Soul · 📕 Maka · ⭐ Black Star · 💀 Death the Kid |
| Bocchi the Rock! | 🎸 Bocchi |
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
