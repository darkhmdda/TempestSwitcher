(() => {
  'use strict';

  // Todo Tempest vive dentro de start(): así se puede apagar y volver a
  // encender desde el menú del icono de la extensión (ver el final).
  function start() {

  /* =========================================================
     --------------- TEMPEST SWITCHER · CRUNCHYROLL ---------------
     Temas de anime y ventana flotante para la web de Crunchyroll.
     https://github.com/darkhmdda/TempestSwitcher · Licencia MIT
     =========================================================
     Este archivo es la FUENTE. La extensión usa la copia generada en
     crunchyroll/extension/, donde el marcador de abajo se sustituye por
     el generador de temas y la lista de temas de tempest-switcher.js.
     Genera con: node scripts/build.mjs */

  const VERSION = '1.4';

  const CONFIG = {
    themeKey: 'tempest-cr-theme',
    favoritesKey: 'tempest-cr-favorites',
    historySize: 30,

    // Temas que se ofrecen en Crunchyroll, por nombre (los colores salen
    // de la lista común). Para añadir uno, escribe aquí su nombre.
    themes: [
      'Asta', 'Luck', 'Magna', 'Noelle', 'Yami',
      'Ichika', 'Itsuki', 'Miku', 'Nino', 'Yotsuba'
    ],
    defaultTheme: 'Asta',

    // Teclas sin modificadores; nunca mientras escribes.
    keys: { next: 'n', back: 'b', pip: 'p' }
  };

  const INSTANCE_KEY = '__TEMPEST_CRUNCHYROLL__';

  /* =========================
     THEME GENERATOR
     ========================= */

  // Crea un tema completo con solo cinco datos:
  //
  //   Nombre: makeTheme({
  //     icon: '🔥', series: 'Serie',
  //     bg: '#140F0C', accent: '#FF8A2A', accent2: '#FFD447'
  //   }),
  //
  // bg = fondo (oscuro), accent = color principal (títulos, botones),
  // accent2 = color secundario (chips, detalles). Superficies, bordes, chips
  // y cursor se calculan mezclando esos colores, y se corrigen solos hasta
  // que el texto se lea bien (contraste WCAG de al menos 4.5:1).
  // Para fijar un valor a mano: makeTheme({ ..., overrides: { hover: '#123456' } }).

  function hexToRgb(hex) {
    const value = parseInt(hex.slice(1), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
  }

  function rgbToHex(rgb) {
    return '#' + rgb
      .map(c => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  }

  function mixHex(from, to, amount) {
    const a = hexToRgb(from);
    const b = hexToRgb(to);
    return rgbToHex(a.map((c, i) => c + (b[i] - c) * amount));
  }

  function hexLuminance(hex) {
    const [r, g, b] = hexToRgb(hex).map(value => {
      const v = value / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(a, b) {
    const la = hexLuminance(a);
    const lb = hexLuminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  // Acerca "color" a "toward" poco a poco hasta lograr el contraste pedido.
  function ensureContrast(color, background, minimum, toward) {
    let result = color;

    for (let i = 0; i < 20 && contrastRatio(result, background) < minimum; i++) {
      result = mixHex(result, toward, 0.1);
    }

    return result;
  }

  function makeTheme({ icon, series, bg, accent, accent2, overrides = {} }) {
    const main = ensureContrast(accent, bg, 4.5, '#FFFFFF');
    const second = ensureContrast(accent2 || main, bg, 3, '#FFFFFF');

    const tint = (accentAmount, whiteAmount) =>
      mixHex(mixHex(bg, main, accentAmount), '#FFFFFF', whiteAmount);

    const text = mixHex('#FFFFFF', main, 0.06);
    const chipBg = tint(0.12, 0.05);

    return {
      icon,
      series,
      bg,
      surface: tint(0.08, 0.03),
      surface2: tint(0.16, 0.06),
      hover: tint(0.28, 0.08),
      border: tint(0.22, 0.12),
      text,
      muted: ensureContrast(mixHex(text, bg, 0.38), bg, 4.5, text),
      accent: main,
      accent2: second,
      chipBg,
      chipText: ensureContrast(mixHex('#FFFFFF', second, 0.25), chipBg, 4.5, '#FFFFFF'),
      chipSelectedBg: ensureContrast(mixHex(bg, main, 0.6), '#FFFFFF', 4.5, bg),
      chipSelectedText: '#FFFFFF',
      cursorFill: main,
      cursorOutline: mixHex(bg, '#000000', 0.3),
      ...overrides
    };
  }

  /* =========================
     THEMES
     ========================= */

  // El orden de esta lista es el orden del menú y de la tecla N.
  // Los 7 primeros temas tienen sus colores escritos a mano; los nuevos
  // usan makeTheme().

  const THEMES = {
    Rimuru: {
      icon: '💧',
      series: 'Tensura',
      bg: '#071B27',
      surface: '#102C3B',
      surface2: '#194357',
      hover: '#28647A',
      border: '#294D60',
      text: '#EDF9FF',
      muted: '#8BAFBE',
      accent: '#36CBE5',
      accent2: '#8BDBF2',
      chipBg: '#153747',
      chipText: '#C5F5FF',
      chipSelectedBg: '#176B88',
      chipSelectedText: '#EDF9FF',
      cursorFill: '#36CBE5',
      cursorOutline: '#102C3B'
    },

    // Diablo: el Primordial Negro. Negro de mayordomo, el mechón dorado
    // y el carmesí de sus ojos.
    Diablo: makeTheme({
      icon: '😈', series: 'Tensura',
      bg: '#0C0A0E', accent: '#E8BE5A', accent2: '#E0435A'
    }),

    /* --- The Quintessential Quintuplets (Go-Toubun no Hanayome) --- */
    Ichika: makeTheme({
      icon: '🎬', series: 'The Quintessential Quintuplets',
      bg: '#1B1712', accent: '#F5CB6B', accent2: '#FFB3C7'
    }),

    Nino: makeTheme({
      icon: '🦋', series: 'The Quintessential Quintuplets',
      bg: '#1A1222', accent: '#B77BFF', accent2: '#FF9BD2'
    }),

    Miku: makeTheme({
      icon: '🎧', series: 'The Quintessential Quintuplets',
      bg: '#101628', accent: '#7FA2FF', accent2: '#F4A9BC'
    }),

    Yotsuba: makeTheme({
      icon: '🎀', series: 'The Quintessential Quintuplets',
      bg: '#121A13', accent: '#8EDB72', accent2: '#FFB27A'
    }),

    Itsuki: {
      icon: '🌺',
      series: 'The Quintessential Quintuplets',
      bg: '#211419',
      surface: '#352027',
      surface2: '#4A2B36',
      hover: '#693B4B',
      border: '#49313B',
      text: '#FFF0F2',
      muted: '#BBA2AA',
      accent: '#E85B70',
      accent2: '#FF9AA9',
      chipBg: '#3D222C',
      chipText: '#FFE1E6',
      chipSelectedBg: '#84394D',
      chipSelectedText: '#FFFFFF',
      cursorFill: '#FF9AA9',
      cursorOutline: '#4A2B36'
    },

    /* --- One Piece --- */
    Luffy: makeTheme({
      icon: '👒', series: 'One Piece',
      bg: '#1A1210', accent: '#FF5E4D', accent2: '#F5C451'
    }),

    Zoro: {
      icon: '🟢',
      series: 'One Piece',
      bg: '#101B17',
      surface: '#192C22',
      surface2: '#254331',
      hover: '#355B42',
      border: '#344638',
      text: '#EDFAF1',
      muted: '#9EBAA6',
      accent: '#4CAF70',
      accent2: '#91D6A0',
      chipBg: '#203629',
      chipText: '#D9F9DF',
      chipSelectedBg: '#28613D',
      chipSelectedText: '#FFFFFF',
      cursorFill: '#91D6A0',
      cursorOutline: '#254331'
    },

    /* --- Re:Zero --- */
    Emilia: {
      icon: '💜',
      series: 'Re:Zero',
      bg: '#191626',
      surface: '#282239',
      surface2: '#39304F',
      hover: '#514366',
      border: '#39354B',
      text: '#F3EEFF',
      muted: '#B1A7C5',
      accent: '#B99AEF',
      accent2: '#D8C5FF',
      chipBg: '#302943',
      chipText: '#E8DEFF',
      chipSelectedBg: '#66508F',
      chipSelectedText: '#FFFFFF',
      cursorFill: '#D8C5FF',
      cursorOutline: '#39304F'
    },

    Rem: {
      icon: '❄️',
      series: 'Re:Zero',
      bg: '#101C2A',
      surface: '#192B40',
      surface2: '#233D59',
      hover: '#315675',
      border: '#30465D',
      text: '#EAF6FF',
      muted: '#9CB5C9',
      accent: '#43B8EA',
      accent2: '#8BD9F5',
      chipBg: '#1D344A',
      chipText: '#D6F4FF',
      chipSelectedBg: '#24658A',
      chipSelectedText: '#FFFFFF',
      cursorFill: '#8BD9F5',
      cursorOutline: '#233D59'
    },

    Subaru: {
      icon: '🟠',
      series: 'Re:Zero',
      bg: '#171918',
      surface: '#292B29',
      surface2: '#393B37',
      hover: '#51534D',
      border: '#48443E',
      text: '#F4F1EA',
      muted: '#AAA99D',
      accent: '#5B966B',
      accent2: '#DDA94F',
      chipBg: '#34302B',
      chipText: '#F0D9B7',
      chipSelectedBg: '#416F50',
      chipSelectedText: '#FFFFFF',
      cursorFill: '#DDA94F',
      cursorOutline: '#292B29'
    },

    /* --- Black Clover --- */
    Asta: {
      icon: '🍀',
      series: 'Black Clover',
      bg: '#100D12',
      surface: '#1C171E',
      surface2: '#29212A',
      hover: '#38232C',
      border: '#57313B',
      text: '#F5EDF0',
      muted: '#A99AA2',
      accent: '#EC3A50',  // antes #D6283D: 3.9:1, ahora 4.9:1 sobre el fondo
      accent2: '#F07A88', // antes #8B172B: casi invisible en foco y cursor de texto
      chipBg: '#302029',
      chipText: '#E8C8CE',
      chipSelectedBg: '#D6283D',
      chipSelectedText: '#FFFFFF',
      cursorFill: '#E52B43',
      cursorOutline: '#F5A0AC'
    },

    Noelle: makeTheme({
      icon: '🌊', series: 'Black Clover',
      bg: '#101521', accent: '#E57BC8', accent2: '#8FE3F0'
    }),

    Yami: makeTheme({
      icon: '🌑', series: 'Black Clover',
      bg: '#0B0B0E', accent: '#9B87F5', accent2: '#E8C25A'
    }),

    Magna: makeTheme({
      icon: '☄️', series: 'Black Clover',
      bg: '#170E0B', accent: '#FF6A2B', accent2: '#B0B7C3'
    }),

    Luck: makeTheme({
      icon: '🌩️', series: 'Black Clover',
      bg: '#0D1418', accent: '#7FE7FF', accent2: '#FFF07A'
    }),

    /* --- Jujutsu Kaisen --- */
    Itadori: makeTheme({
      icon: '👊', series: 'Jujutsu Kaisen',
      bg: '#1A1012', accent: '#FF7A8A', accent2: '#E23B3B'
    }),

    Megumi: makeTheme({
      icon: '🐺', series: 'Jujutsu Kaisen',
      bg: '#0C0F18', accent: '#8E8CF0', accent2: '#E6E8F0'
    }),

    Nobara: makeTheme({
      icon: '🔨', series: 'Jujutsu Kaisen',
      bg: '#171009', accent: '#E08A3C', accent2: '#C7CDD6'
    }),

    Gojo: makeTheme({
      icon: '🕶️', series: 'Jujutsu Kaisen',
      bg: '#0B0E1A', accent: '#6FC8FF', accent2: '#B794FF'
    }),

    Sukuna: makeTheme({
      icon: '👹', series: 'Jujutsu Kaisen',
      bg: '#0E0809', accent: '#E5384A', accent2: '#C9A27E'
    }),

    /* --- Dr. Stone --- */
    Senku: makeTheme({
      icon: '🧪', series: 'Dr. Stone',
      bg: '#111711', accent: '#A6E05A', accent2: '#FF6B6B'
    }),

    Chrome: makeTheme({
      icon: '💎', series: 'Dr. Stone',
      bg: '#15110D', accent: '#E3A04F', accent2: '#B28DFF'
    }),

    Kohaku: makeTheme({
      icon: '🗡️', series: 'Dr. Stone',
      bg: '#0F1416', accent: '#F2D16B', accent2: '#5FD3E0'
    }),

    Tsukasa: makeTheme({
      icon: '🦁', series: 'Dr. Stone',
      bg: '#14110F', accent: '#E3C29B', accent2: '#A9746E'
    }),

    Ryusui: makeTheme({
      icon: '⚓', series: 'Dr. Stone',
      bg: '#0A1A22', accent: '#E8B04A', accent2: '#3CC6C6'
    }),

    /* --- My Hero Academia --- */
    Deku: makeTheme({
      icon: '💚', series: 'My Hero Academia',
      bg: '#0B1A19', accent: '#2EC4B6', accent2: '#C6F26E'
    }),

    Bakugo: makeTheme({
      icon: '💥', series: 'My Hero Academia',
      bg: '#121410', accent: '#FFA53A', accent2: '#9BD15A'
    }),

    Todoroki: makeTheme({
      icon: '🧊', series: 'My Hero Academia',
      bg: '#10141C', accent: '#F25C54', accent2: '#9FDFFF'
    }),

    Uraraka: makeTheme({
      icon: '🪐', series: 'My Hero Academia',
      bg: '#1C1419', accent: '#FFA3A3', accent2: '#B8C0FF'
    }),

    'All Might': makeTheme({
      icon: '💪', series: 'My Hero Academia',
      bg: '#0E1630', accent: '#FFD23F', accent2: '#FF4D5E'
    }),

    /* --- Fire Force --- */
    Shinra: makeTheme({
      icon: '🔥', series: 'Fire Force',
      bg: '#140F0C', accent: '#FF8A2A', accent2: '#FFD447'
    }),

    Arthur: makeTheme({
      icon: '⚔️', series: 'Fire Force',
      bg: '#0E1020', accent: '#5EA0FF', accent2: '#FFD86B'
    }),

    /* --- Kimetsu no Yaiba (Demon Slayer) --- */
    Tanjiro: makeTheme({
      icon: '🎴', series: 'Kimetsu no Yaiba',
      bg: '#0D100F', accent: '#3DBE8B', accent2: '#6FB7FF'
    }),

    Nezuko: makeTheme({
      icon: '🎋', series: 'Kimetsu no Yaiba',
      bg: '#1A1216', accent: '#FF8DB3', accent2: '#7FC97F'
    }),

    Zenitsu: makeTheme({
      icon: '⚡', series: 'Kimetsu no Yaiba',
      bg: '#17140A', accent: '#FFD447', accent2: '#FF9A3C'
    }),

    Inosuke: makeTheme({
      icon: '🐗', series: 'Kimetsu no Yaiba',
      bg: '#10141A', accent: '#7FA6C9', accent2: '#C49A6C'
    }),

    /* --- Shingeki no Kyojin --- */
    Eren: makeTheme({
      icon: '🗝️', series: 'Shingeki no Kyojin',
      bg: '#15120E', accent: '#C9A26B', accent2: '#4CB39A'
    }),

    Mikasa: makeTheme({
      icon: '🧣', series: 'Shingeki no Kyojin',
      bg: '#121214', accent: '#E04848', accent2: '#A8B0BA'
    }),

    Armin: makeTheme({
      icon: '🐚', series: 'Shingeki no Kyojin',
      bg: '#0F1520', accent: '#7CC4FF', accent2: '#F2D16B'
    }),

    /* --- Soul Eater --- */
    Soul: makeTheme({
      icon: '🎹', series: 'Soul Eater',
      bg: '#121214', accent: '#FF4F6D', accent2: '#E6E6EC'
    }),

    Maka: makeTheme({
      icon: '📕', series: 'Soul Eater',
      bg: '#1A1711', accent: '#F3D27A', accent2: '#E05A5A'
    }),

    'Black Star': makeTheme({
      icon: '⭐', series: 'Soul Eater',
      bg: '#0D1220', accent: '#2E9BFF', accent2: '#FFE14D'
    }),

    'Death the Kid': makeTheme({
      icon: '💀', series: 'Soul Eater',
      bg: '#0E0E10', accent: '#FFC93C', accent2: '#F0F0F0'
    }),

    /* --- Bocchi the Rock! (Kessoku Band) --- */
    Bocchi: makeTheme({
      icon: '🎸', series: 'Bocchi the Rock!',
      bg: '#1E1520', accent: '#FF9CC8', accent2: '#7DB8FF'
    }),

    Nijika: makeTheme({
      icon: '🥁', series: 'Bocchi the Rock!',
      bg: '#1A170E', accent: '#FFD94A', accent2: '#FF6B6B'
    }),

    Ryo: makeTheme({
      icon: '🎼', series: 'Bocchi the Rock!',
      bg: '#0F1522', accent: '#4F9FE8', accent2: '#B9C6D8'
    }),

    Kita: makeTheme({
      icon: '🎤', series: 'Bocchi the Rock!',
      bg: '#1E1114', accent: '#FF5D5D', accent2: '#FFC46B'
    }),

    /* --- Sono Bisque Doll --- */
    Marin: makeTheme({
      icon: '💄', series: 'Sono Bisque Doll',
      bg: '#1A1416', accent: '#FF5C8A', accent2: '#FFD27A'
    })
  };

  // Orden del menú y de la tecla N: series de la A a la Z y, dentro de
  // cada serie, personajes de la A a la Z.
  const COLLATOR = new Intl.Collator('es', { sensitivity: 'base', numeric: true });

  const THEME_NAMES = Object.keys(THEMES).sort((a, b) =>
    COLLATOR.compare(THEMES[a].series || '', THEMES[b].series || '') ||
    COLLATOR.compare(a, b)
  );

  const NAMES = THEME_NAMES.filter(name => CONFIG.themes.includes(name));

  // Una copia anterior (p. ej. al recargar la extensión) se retira.
  try {
    window[INSTANCE_KEY]?.destroy?.();
  } catch {
    // Copia rota: se ignora.
  }

  /* =========================
     DATOS GUARDADOS
     ========================= */

  function readTheme() {
    try {
      const saved = localStorage.getItem(CONFIG.themeKey);
      if (NAMES.includes(saved)) return saved;
    } catch {
      // Sin almacenamiento: tema por defecto.
    }
    return NAMES.includes(CONFIG.defaultTheme) ? CONFIG.defaultTheme : NAMES[0];
  }

  function readFavorites() {
    try {
      const list = JSON.parse(localStorage.getItem(CONFIG.favoritesKey) || '[]');
      return new Set(Array.isArray(list) ? list.filter(name => NAMES.includes(name)) : []);
    } catch {
      return new Set();
    }
  }

  function store(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Funciona igual durante esta sesión.
    }
  }

  let currentTheme = readTheme();
  let favorites = readFavorites();
  const history = [];

  /* =========================
     MOTOR DE COLOR
     ========================= */

  // Crunchyroll no usa variables de color: escribe los colores tal cual en
  // sus hojas de estilo, y los nombres de clase llevan un sufijo que cambia
  // con cada actualización (p. ej. "hero-carousel__body--Xa81k").
  // En vez de depender de esos nombres, se leen sus propias hojas de estilo
  // y se genera una copia de cada regla que tenga un color de su paleta,
  // con el mismo selector y el color equivalente del tema:
  //
  //   grises (#000 → #FFF)  → rampa fondo · superficies · bordes · texto
  //   naranja de la marca   → color principal del tema
  //   turquesa              → color secundario del tema
  //   amarillo, rojo, etc.  → se dejan como están (premium, errores...)

  const COLOR_RE = /rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:\s*[,/]\s*([\d.]+%?))?\s*\)|hsla?\([^()]*\)|#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:white|black)\b/gi;

  // Propiedades que llevan color (longhands: así las entrega el navegador).
  // Además se recorren todas las variables CSS (--algo): las partes nuevas
  // de Crunchyroll (reproductor, ventanas) toman de ahí sus colores, p. ej.
  // --kat-color-orange-500 o --icon-color.
  const COLOR_PROPS = /^(?:color|background-color|background-image|border-(?:top|right|bottom|left|block-start|block-end|inline-start|inline-end)-color|outline-color|box-shadow|text-shadow|fill|stroke|text-decoration-color|caret-color|column-rule-color|stop-color|scrollbar-color|accent-color|-webkit-text-fill-color|-webkit-text-stroke-color)$/;

  function parseColor(token) {
    const lower = token.toLowerCase();
    if (lower === 'white') return [255, 255, 255, 1];
    if (lower === 'black') return [0, 0, 0, 1];

    if (lower[0] === '#') {
      let hex = lower.slice(1);
      if (hex.length <= 4) hex = [...hex].map(c => c + c).join('');
      const n = parseInt(hex.slice(0, 6), 16);
      const alpha = hex.length === 8 ? parseInt(hex.slice(6), 16) / 255 : 1;
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255, alpha];
    }

    if (lower.startsWith('hsl')) return parseHsl(lower);

    const m = /rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:\s*[,/]\s*([\d.]+%?))?/i.exec(token);
    if (!m) return null;
    let alpha = m[4] === undefined ? 1 : parseFloat(m[4]);
    if (m[4] && m[4].endsWith('%')) alpha /= 100;
    return [+m[1], +m[2], +m[3], alpha];
  }

  // hsl(24 100% 52% / .5), hsla(24, 100%, 52%, 0.5), hsl(24deg ...)
  function parseHsl(text) {
    const nums = text.replace(/^hsla?\(|\)$/g, '').split(/[\s,/]+/).filter(Boolean);
    if (nums.length < 3) return null;
    const h = ((parseFloat(nums[0]) % 360) + 360) % 360;
    const sat = Math.min(100, Math.max(0, parseFloat(nums[1]))) / 100;
    const lig = Math.min(100, Math.max(0, parseFloat(nums[2]))) / 100;
    if ([h, sat, lig].some(Number.isNaN)) return null;
    let alpha = nums[3] === undefined ? 1 : parseFloat(nums[3]);
    if (nums[3] && nums[3].endsWith('%')) alpha /= 100;
    if (Number.isNaN(alpha)) alpha = 1;
    const k = n => (n + h / 30) % 12;
    const a = sat * Math.min(lig, 1 - lig);
    const f = n => lig - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255), alpha];
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h;
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    return [h * 60, s, l];
  }

  // Qué es cada color de Crunchyroll. Devuelve una "receta" que no depende
  // del tema (se calcula una sola vez) o null si el color se deja igual.
  function classify(rgba) {
    const [r, g, b] = rgba;
    if (Math.max(r, g, b) - Math.min(r, g, b) <= 8) {
      return { kind: 'gray', level: (r + g + b) / 3 };
    }

    const [h, s, l] = rgbToHsl(r, g, b);
    if (h >= 8 && h <= 36 && s >= 0.6 && l >= 0.25 && l <= 0.75) {
      return { kind: 'accent', shift: l - 0.52 };   // #FF640A tiene l ≈ 0,52
    }
    if (h >= 165 && h <= 195 && s >= 0.35 && l >= 0.2 && l <= 0.85) {
      return { kind: 'accent2', shift: l - 0.45 };  // #2ABDBB tiene l ≈ 0,45
    }
    if (h >= 190 && h <= 215 && s <= 0.45 && l <= 0.3) {
      return { kind: 'gray', level: 60 };           // azul oscuro de algunas tarjetas
    }
    return null;
  }

  // Rampa de grises: nivel de gris de Crunchyroll → color del tema.
  function grayRamp(theme) {
    return [
      [0, theme.bg],
      [21, mixHex(theme.bg, theme.surface, 0.55)],
      [39, theme.surface],
      [65, theme.surface2],
      [99, theme.border],
      [140, theme.muted],
      [187, mixHex(theme.muted, theme.text, 0.55)],
      [255, theme.text]
    ];
  }

  function shade(hex, shift) {
    return shift >= 0 ? mixHex(hex, '#FFFFFF', Math.min(0.9, shift * 2)) : mixHex(hex, '#000000', Math.min(0.9, -shift * 2));
  }

  function makePainter(theme) {
    const ramp = grayRamp(theme);
    const cache = new Map();

    function gray(level) {
      for (let i = 1; i < ramp.length; i++) {
        if (level <= ramp[i][0]) {
          const [a, ca] = ramp[i - 1];
          const [b, cb] = ramp[i];
          return mixHex(ca, cb, (level - a) / (b - a));
        }
      }
      return theme.text;
    }

    return function paint(recipe, alpha) {
      const key = recipe.kind + (recipe.level ?? recipe.shift);
      let hex = cache.get(key);
      if (!hex) {
        hex = recipe.kind === 'gray' ? gray(recipe.level)
          : recipe.kind === 'accent' ? shade(theme.accent, recipe.shift)
          : shade(theme.accent2, recipe.shift);
        cache.set(key, hex);
      }
      if (alpha >= 1) return hex;
      const [r, g, b] = hexToRgb(hex);
      return `rgba(${r}, ${g}, ${b}, ${+alpha.toFixed(3)})`;
    };
  }

  // Las reglas de Crunchyroll se recolorean EN SU SITIO: se cambia el valor
  // de cada declaración con un color de su paleta, sin copiar reglas a otra
  // hoja. Así se conserva todo lo demás tal cual: el orden de las hojas, la
  // especificidad, los estados (:hover, activo...), las prioridades y los
  // estilos en línea; y una hoja que la página quita deja de aplicarse sola.
  //
  // Por cada hoja: [{ style, prop, priority, original, parts }]
  // parts alterna texto fijo y colores { recipe, alpha }.
  const compiledSheets = new WeakMap();
  const STYLE_ID = 'tempest-cr-vars';
  const UI_STYLE_ID = 'tempest-cr-ui';
  const MAX_SCAN_RETRIES = 40; // 20 s esperando hojas que aún cargan

  function compileValue(value) {
    const parts = [];
    let last = 0;
    let found = false;
    COLOR_RE.lastIndex = 0;
    let m;
    while ((m = COLOR_RE.exec(value))) {
      const rgba = parseColor(m[0]);
      const recipe = rgba && classify(rgba);
      if (!recipe) continue;
      found = true;
      parts.push(value.slice(last, m.index), { recipe, alpha: rgba[3] });
      last = m.index + m[0].length;
    }
    if (!found) return null;
    parts.push(value.slice(last));
    return parts;
  }

  function walkRules(rules, out) {
    for (const rule of rules) {
      if (rule instanceof CSSKeyframesRule) continue;
      const style = rule.style;
      if (style && typeof style.setProperty === 'function' && rule instanceof CSSStyleRule) {
        for (let i = 0; i < style.length; i++) {
          const prop = style[i];
          if (!prop.startsWith('--') && !COLOR_PROPS.test(prop)) continue;
          const original = style.getPropertyValue(prop);
          const parts = compileValue(original);
          if (parts) out.push({ style, prop, priority: style.getPropertyPriority(prop), original, parts });
        }
      }
      // @media, @supports, @container, @layer, CSS anidado...: se recorren
      // dentro, y como no se mueve nada, sus condiciones siguen valiendo.
      if (rule.cssRules && rule.cssRules.length) walkRules(rule.cssRules, out);
    }
  }

  // true si la hoja ya está lista (o no se podrá leer nunca); false si aún carga.
  function scanSheet(sheet) {
    if (compiledSheets.has(sheet)) return true;
    const owner = sheet.ownerNode;
    if (owner && (owner.id === STYLE_ID || owner.id === UI_STYLE_ID)) return true;
    let rules;
    try {
      rules = sheet.cssRules;
    } catch (error) {
      // Hoja de otro dominio (no se puede leer) o que todavía carga.
      if (error && error.name === 'SecurityError') {
        compiledSheets.set(sheet, []);
        return true;
      }
      return false;
    }
    const decls = [];
    try {
      walkRules(rules, decls);
    } catch (error) {
      console.warn('[Tempest CR] No se pudo leer una hoja de estilo:', error && error.message);
    }
    compiledSheets.set(sheet, decls);
    paintSheet(decls, getTheme());
    return true;
  }

  function scanAll() {
    let added = false;
    for (const sheet of document.styleSheets) {
      if (!compiledSheets.has(sheet) && scanSheet(sheet)) added = true;
    }
    return added;
  }

  function paintSheet(decls, theme) {
    if (!decls.length) return;
    const paint = theme ? makePainter(theme) : null;
    for (const decl of decls) {
      const value = paint
        ? decl.parts.map(p => typeof p === 'string' ? p : paint(p.recipe, p.alpha)).join('')
        : decl.original;
      try {
        decl.style.setProperty(decl.prop, value, decl.priority);
      } catch {
        // Regla que ya no existe o que la página bloqueó: se ignora.
      }
    }
  }

  // Repinta todas las hojas presentes con el tema (o con sus colores
  // originales, si theme es null).
  function paintAll(theme) {
    for (const sheet of document.styleSheets) {
      const decls = compiledSheets.get(sheet);
      if (decls) paintSheet(decls, theme);
    }
  }

  /* =========================
     APLICAR TEMA
     ========================= */

  function getTheme(name = currentTheme) {
    return THEMES[name];
  }

  function ensureStyle(id) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('style');
      el.id = id;
    }
    // Siempre al final, para ganar a las hojas de la página.
    const parent = document.head || document.documentElement;
    if (el.parentNode !== parent || el !== parent.lastElementChild) parent.appendChild(el);
    return el;
  }

  // Las variables van en una regla :root de la hoja propia y no en el
  // atributo style de <html>: Crunchyroll vuelve a dibujar la página al
  // arrancar y borra ese atributo.
  function variablesCss(theme) {
    const vars = {
      '--tcr-bg': theme.bg,
      '--tcr-surface': theme.surface,
      '--tcr-surface-2': theme.surface2,
      '--tcr-hover': theme.hover,
      '--tcr-border': theme.border,
      '--tcr-text': theme.text,
      '--tcr-muted': theme.muted,
      '--tcr-accent': theme.accent,
      '--tcr-accent-2': theme.accent2,
      '--tcr-on-accent': contrastRatio(theme.accent, '#000000') >= contrastRatio(theme.accent, '#FFFFFF') ? '#000000' : '#FFFFFF'
    };
    return `:root{${Object.entries(vars).map(([key, value]) => `${key}:${value}`).join(';')}}`;
  }

  function renderVariables() {
    ensureStyle(STYLE_ID).textContent = variablesCss(getTheme());
  }

  function applyTheme() {
    renderVariables();
    paintAll(getTheme());
    updateUI();
  }

  function selectTheme(name, remember = true) {
    if (!NAMES.includes(name) || name === currentTheme) return;
    if (remember) {
      history.push(currentTheme);
      if (history.length > CONFIG.historySize) history.shift();
    }
    currentTheme = name;
    store(CONFIG.themeKey, name);
    applyTheme();
  }

  function getCycleList() {
    const favs = NAMES.filter(name => favorites.has(name));
    return favs.length >= 2 ? favs : NAMES;
  }

  function nextTheme() {
    const list = getCycleList();
    const index = list.indexOf(currentTheme);
    selectTheme(list[(index + 1) % list.length]);
  }

  function previousTheme() {
    if (history.length) {
      const name = history.pop();
      selectTheme(name, false);
      return;
    }
    const list = getCycleList();
    const index = list.indexOf(currentTheme);
    selectTheme(list[(index - 1 + list.length) % list.length], false);
  }

  function toggleFavorite(name) {
    if (favorites.has(name)) favorites.delete(name);
    else favorites.add(name);
    store(CONFIG.favoritesKey, JSON.stringify([...favorites]));
    renderGrid();
  }

  /* =========================
     ESTILOS
     ========================= */

  // Lo que la paleta no cubre: fondo base (antes de que carguen las hojas),
  // selección de texto, barra de desplazamiento y el selector propio.
  const UI_CSS = `
    /* El fondo va en <body> y nunca en <html>: así el navegador lo extiende
       a toda la ventana por debajo de todo, como hace Crunchyroll. Si <html>
       tuviera fondo propio, el de <body> taparía la imagen de portada de
       las series, que está detrás (z-index -1). */
    body {
      background-color: var(--tcr-bg, #000) !important;
    }

    ::selection {
      background: var(--tcr-accent);
      color: var(--tcr-on-accent);
    }

    html {
      scrollbar-color: var(--tcr-border) var(--tcr-bg);
    }

    /* El video y su marco siguen en negro: el tema no tiñe la imagen. */
    #player-container,
    #player-container video,
    #player-container .bitmovinplayer-container,
    [class*="video-player-wrapper"] {
      background-color: #000 !important;
    }

    /* Botón de ventana flotante: activo, con el color del tema. */
    #tcr-pip-button[aria-pressed="true"] {
      color: var(--tcr-accent) !important;
    }

    #tcr-pip-button svg {
      width: 24px;
      height: 24px;
    }

    #tcr-button {
      position: fixed;
      right: 22px;
      bottom: 18px;
      z-index: 2147483000;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 9px 14px;
      border: 1px solid var(--tcr-border);
      border-radius: 999px;
      background: var(--tcr-surface);
      color: var(--tcr-text);
      font: 600 14px/1 Lato, system-ui, sans-serif;
      box-shadow: 0 6px 22px rgba(0, 0, 0, .45), 0 0 0 1px rgba(0, 0, 0, .2);
      cursor: pointer;
      transition: transform .15s ease, border-color .15s ease;
    }

    #tcr-button:hover {
      transform: translateY(-1px);
      border-color: var(--tcr-accent);
    }

    #tcr-button:focus-visible,
    #tcr-menu :focus-visible {
      outline: 2px solid var(--tcr-accent-2);
      outline-offset: 2px;
    }

    #tcr-menu {
      position: fixed;
      right: 22px;
      bottom: 66px;
      z-index: 2147483000;
      display: flex;
      flex-direction: column;
      width: 360px;
      max-width: calc(100vw - 24px);
      max-height: min(620px, calc(100vh - 96px));
      border: 1px solid var(--tcr-border);
      border-radius: 18px;
      background: var(--tcr-bg);
      color: var(--tcr-text);
      font: 14px/1.35 Lato, system-ui, sans-serif;
      box-shadow: 0 18px 50px rgba(0, 0, 0, .55);
      overflow: hidden;
    }

    #tcr-menu[hidden],
    #tcr-button[hidden] {
      display: none !important;
    }

    .tcr-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding: 14px 16px 10px;
    }

    .tcr-title {
      margin: 0;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: .08em;
      color: var(--tcr-text);
    }

    .tcr-subtitle {
      margin: 2px 0 0;
      font-size: 12px;
      color: var(--tcr-muted);
    }

    .tcr-close {
      width: 28px;
      height: 28px;
      border: 1px solid var(--tcr-border);
      border-radius: 50%;
      background: var(--tcr-surface);
      color: var(--tcr-text);
      font-size: 15px;
      line-height: 1;
      cursor: pointer;
    }

    .tcr-search {
      margin: 0 16px 10px;
      padding: 9px 12px;
      border: 1px solid var(--tcr-border);
      border-radius: 10px;
      background: var(--tcr-surface);
      color: var(--tcr-text);
      font: inherit;
      outline: none;
    }

    .tcr-search::placeholder {
      color: var(--tcr-muted);
    }

    .tcr-search:focus {
      border-color: var(--tcr-accent);
    }

    .tcr-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      padding: 0 16px 12px;
      overflow-y: auto;
      scrollbar-width: thin;
    }

    .tcr-series {
      grid-column: 1 / -1;
      margin: 8px 0 0;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: .08em;
      text-transform: uppercase;
      color: var(--tcr-muted);
    }

    .tcr-card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 7px;
      padding: 10px 10px 9px;
      border: 1px solid var(--tcr-border);
      border-radius: 12px;
      background: var(--tcr-surface);
      color: var(--tcr-text);
      font: inherit;
      text-align: left;
      cursor: pointer;
      transition: border-color .15s ease, background .15s ease;
    }

    .tcr-card:hover {
      border-color: var(--tcr-accent);
    }

    .tcr-card[aria-checked="true"] {
      border-color: var(--tcr-accent);
      background: var(--tcr-surface-2);
      box-shadow: inset 0 0 0 1px var(--tcr-accent);
    }

    .tcr-card-name {
      display: flex;
      align-items: center;
      gap: 7px;
      padding-right: 22px;
      font-weight: 700;
    }

    .tcr-swatches {
      display: flex;
      gap: 4px;
    }

    .tcr-swatches span {
      width: 20px;
      height: 7px;
      border-radius: 4px;
      box-shadow: 0 0 0 1px rgba(255, 255, 255, .12);
    }

    .tcr-star {
      position: absolute;
      top: 6px;
      right: 6px;
      width: 24px;
      height: 24px;
      padding: 0;
      border: 0;
      background: none;
      color: var(--tcr-muted);
      font-size: 16px;
      line-height: 1;
      cursor: pointer;
    }

    .tcr-star[aria-pressed="true"],
    .tcr-star:hover {
      color: var(--tcr-accent);
    }

    .tcr-check {
      position: absolute;
      right: 9px;
      bottom: 6px;
      color: var(--tcr-accent);
      font-weight: 800;
    }

    .tcr-empty {
      grid-column: 1 / -1;
      margin: 12px 0;
      color: var(--tcr-muted);
      text-align: center;
    }

    .tcr-foot {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 16px;
      border-top: 1px solid var(--tcr-border);
      background: var(--tcr-surface);
      color: var(--tcr-muted);
      font-size: 11px;
      letter-spacing: .04em;
    }

    .tcr-foot strong {
      color: var(--tcr-accent);
    }

    @media (prefers-reduced-motion: reduce) {
      #tcr-button,
      .tcr-card {
        transition: none !important;
      }
    }
  `;

  /* =========================
     SELECTOR
     ========================= */

  let button = null;
  let menu = null;
  let grid = null;
  let search = null;
  let activeLabel = null;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function normalize(text) {
    return (text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  function createCard(name) {
    const theme = THEMES[name];
    const card = el('div', 'tcr-card');
    card.setAttribute('role', 'radio');
    card.tabIndex = 0;
    card.dataset.theme = name;
    card.setAttribute('aria-checked', String(name === currentTheme));

    const title = el('span', 'tcr-card-name');
    title.append(el('span', '', theme.icon), el('span', '', name));

    const swatches = el('span', 'tcr-swatches');
    [theme.bg, theme.accent, theme.accent2].forEach(color => {
      const dot = el('span');
      dot.style.background = color;
      swatches.append(dot);
    });

    const star = el('button', 'tcr-star', favorites.has(name) ? '★' : '☆');
    star.type = 'button';
    star.dataset.fav = name;
    star.setAttribute('aria-pressed', String(favorites.has(name)));
    star.setAttribute('aria-label', `Favorito: ${name}`);

    card.append(title, swatches, star);
    if (name === currentTheme) card.append(el('span', 'tcr-check', '✓'));
    return card;
  }

  function renderGrid() {
    if (!grid) return;
    const query = normalize(search.value);
    const matches = name => !query ||
      normalize(name).includes(query) || normalize(THEMES[name].series).includes(query);

    grid.replaceChildren();
    const favs = NAMES.filter(name => favorites.has(name) && matches(name));
    if (favs.length) {
      grid.append(el('p', 'tcr-series', `★ Favoritos (${favs.length})`));
      favs.forEach(name => grid.append(createCard(name)));
    }

    let series = null;
    let shown = 0;
    NAMES.filter(matches).forEach(name => {
      if (THEMES[name].series !== series) {
        series = THEMES[name].series;
        grid.append(el('p', 'tcr-series', series));
      }
      grid.append(createCard(name));
      shown++;
    });

    if (!shown) grid.append(el('p', 'tcr-empty', 'Ningún tema coincide.'));
  }

  function updateUI() {
    if (!button) return;
    const theme = getTheme();
    button.replaceChildren(el('span', '', theme.icon), el('span', '', currentTheme), el('span', '', '▾'));
    button.setAttribute('aria-label', `Tema: ${currentTheme}. Abrir selector de temas`);
    if (activeLabel) activeLabel.textContent = `${theme.icon} ${currentTheme}`;
    if (!menu.hidden) renderGrid();
  }

  function openMenu() {
    menu.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    search.value = '';
    renderGrid();
    const selected = grid.querySelector('[aria-checked="true"]');
    selected?.scrollIntoView({ block: 'nearest' });
    search.focus({ preventScroll: true });
  }

  function closeMenu(returnFocus = false) {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (returnFocus) button.focus();
  }

  let destroyed = false;

  function createUI() {
    if (destroyed || button || !document.body) return;

    button = el('button');
    button.id = 'tcr-button';
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'true');
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => (menu.hidden ? openMenu() : closeMenu()));

    menu = el('div');
    menu.id = 'tcr-menu';
    menu.hidden = true;
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-label', 'Tempest Switcher');

    const head = el('div', 'tcr-head');
    const titles = el('div');
    titles.append(el('p', 'tcr-title', 'TEMPEST SWITCHER'), el('p', 'tcr-subtitle', 'Selecciona tu universo'));
    const close = el('button', 'tcr-close', '✕');
    close.type = 'button';
    close.setAttribute('aria-label', 'Cerrar');
    close.addEventListener('click', () => closeMenu(true));
    head.append(titles, close);

    search = el('input', 'tcr-search');
    search.type = 'search';
    search.placeholder = 'Buscar personaje o serie...';
    search.setAttribute('aria-label', 'Buscar tema');
    search.addEventListener('input', renderGrid);

    grid = el('div', 'tcr-grid');
    grid.setAttribute('role', 'radiogroup');
    grid.addEventListener('click', event => {
      const star = event.target.closest('[data-fav]');
      if (star) {
        toggleFavorite(star.dataset.fav);
        return;
      }
      const card = event.target.closest('[data-theme]');
      if (card) selectTheme(card.dataset.theme);
    });
    grid.addEventListener('keydown', event => {
      const card = event.target.closest('[data-theme]');
      if (!card) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectTheme(card.dataset.theme);
        grid.querySelector(`[data-theme="${CSS.escape(card.dataset.theme)}"]`)?.focus();
      } else if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        toggleFavorite(card.dataset.theme);
        grid.querySelector(`[data-theme="${CSS.escape(card.dataset.theme)}"]`)?.focus();
      }
    });

    const foot = el('div', 'tcr-foot');
    activeLabel = el('strong');
    foot.append(el('span', '', `TEMPEST CR V${VERSION} · N/B tema · P flotante`), activeLabel);

    menu.append(head, search, grid, foot);
    document.body.append(menu, button);
    updateUI();
  }

  /* =========================
     VENTANA FLOTANTE (PiP)
     ========================= */

  // Un botón más en la barra del reproductor, junto a pantalla completa,
  // con el mismo aspecto que los de Crunchyroll (copia sus clases en vez de
  // escribirlas, porque cambian). Tecla P.
  // Los subtítulos de Crunchyroll no van dentro del video, así que la
  // ventana flotante del navegador los muestra sin subtítulos.

  const PIP_ID = 'tcr-pip-button';
  const PIP_WRAPPER_ID = 'tcr-pip-control';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function findVideo() {
    return document.querySelector('#player-container video') ||
      document.querySelector('video[id^="bitmovinplayer-video"]');
  }

  function pipAvailable() {
    return !!document.pictureInPictureEnabled;
  }

  function createPipIcon(className) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    if (className) svg.setAttribute('class', className);
    const frame = document.createElementNS(SVG_NS, 'path');
    frame.setAttribute('d', 'M3 5h18a1 1 0 0 1 1 1v6h-2V7H4v10h7v2H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z');
    frame.setAttribute('fill', 'currentColor');
    const mini = document.createElementNS(SVG_NS, 'rect');
    mini.setAttribute('x', '13');
    mini.setAttribute('y', '13');
    mini.setAttribute('width', '9');
    mini.setAttribute('height', '6');
    mini.setAttribute('rx', '1');
    mini.setAttribute('fill', 'currentColor');
    svg.append(frame, mini);
    return svg;
  }

  function updatePipButton() {
    const pipButton = document.getElementById(PIP_ID);
    if (!pipButton) return;
    const active = !!document.pictureInPictureElement;
    const label = active ? 'Salir de la ventana flotante (P)' : 'Ventana flotante (P)';
    pipButton.setAttribute('aria-pressed', String(active));
    pipButton.setAttribute('aria-label', label);
    pipButton.title = label;
  }

  function ensurePipButton() {
    if (!pipAvailable()) return;
    const stack = document.querySelector('[data-testid="bottom-right-controls-stack"]');
    if (!stack || stack.querySelector('#' + PIP_ID)) return;

    const fullscreen = stack.querySelector('[data-testid="fullscreen-button"]');
    const model = fullscreen || stack.querySelector('button');
    const modelIcon = model && model.querySelector('svg');

    const pipButton = document.createElement('button');
    pipButton.id = PIP_ID;
    pipButton.type = 'button';
    if (model) pipButton.className = model.className;
    pipButton.append(createPipIcon(modelIcon ? modelIcon.getAttribute('class') : ''));
    pipButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      togglePip();
    });

    // Cada botón de la barra va dentro de un <div> propio: se copia ese
    // envoltorio y el nuestro se coloca justo antes del de pantalla completa.
    let anchor = fullscreen;
    while (anchor && anchor.parentElement !== stack) anchor = anchor.parentElement;
    const wrapper = document.createElement('div');
    wrapper.id = PIP_WRAPPER_ID;
    if (anchor && anchor !== fullscreen) wrapper.className = anchor.className;
    wrapper.append(pipButton);
    stack.insertBefore(anchor && anchor !== fullscreen ? wrapper : pipButton, anchor || null);
    updatePipButton();
  }

  async function togglePip() {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        return;
      }
      const video = findVideo();
      if (!video) return;
      video.disablePictureInPicture = false;
      await video.requestPictureInPicture();
    } catch (error) {
      // Sin video cargado todavía, o el navegador lo rechazó.
      console.warn('[Tempest CR] Ventana flotante no disponible:', error && error.message);
    } finally {
      updatePipButton();
    }
  }

  /* =========================
     EVENTOS
     ========================= */

  function isTyping(event) {
    const target = event.composedPath ? event.composedPath()[0] : event.target;
    if (!target || target.nodeType !== 1) return false;
    return !!(target.isContentEditable || target.closest('input, textarea, select, [role="textbox"]'));
  }

  function handleKeys(event) {
    if (event.key === 'Escape' && menu && !menu.hidden) {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    }

    // Sin modificadores, sin repetición al mantener la tecla, y nunca
    // mientras escribes.
    if (!event.key || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey ||
        event.repeat || event.isComposing || isTyping(event)) return;

    const key = event.key.toLowerCase();
    if (key === CONFIG.keys.pip) {
      if (!pipAvailable() || !findVideo()) return;
      event.preventDefault();
      event.stopPropagation();
      togglePip();
      return;
    }
    if (key !== CONFIG.keys.next && key !== CONFIG.keys.back) return;
    event.preventDefault();
    event.stopPropagation();
    if (key === CONFIG.keys.next) nextTheme();
    else previousTheme();
  }

  function handleOutsideClick(event) {
    if (!menu || menu.hidden) return;
    const path = event.composedPath();
    if (!path.includes(menu) && !path.includes(button)) closeMenu();
  }

  function handleStorage(event) {
    if (event.key === CONFIG.themeKey && NAMES.includes(event.newValue) && event.newValue !== currentTheme) {
      currentTheme = event.newValue;
      applyTheme();
    } else if (event.key === CONFIG.favoritesKey) {
      favorites = readFavorites();
      renderGrid();
    }
  }

  function updateFullscreen() {
    if (button) button.hidden = !!document.fullscreenElement;
    if (document.fullscreenElement) closeMenu();
  }

  // Las hojas de estilo de Crunchyroll llegan poco a poco (y algunas al
  // cambiar de página): cada vez que carga una, se lee y se repinta.
  function handleSheetLoad(event) {
    const target = event.target;
    if (target && (target.tagName === 'LINK' || target.tagName === 'STYLE') && target.sheet) {
      scanSheet(target.sheet);
    }
  }

  // Comprueba que lo nuestro siga en la página (el redibujado inicial de
  // Crunchyroll puede quitar hojas de estilo y nodos añadidos).
  function repair() {
    const vars = document.getElementById(STYLE_ID);
    const ui = document.getElementById(UI_STYLE_ID);
    if (!ui) ensureStyle(UI_STYLE_ID).textContent = UI_CSS;
    if (!vars || !vars.textContent) renderVariables();
    if (document.body) {
      if (button && !button.isConnected) document.body.append(button);
      if (menu && !menu.isConnected) document.body.append(menu);
    }
  }

  // Crunchyroll cambia el DOM sin parar (reproductor, carruseles...): las
  // comprobaciones se agrupan en una sola por fotograma.
  let maintenanceFrame = null;

  function maintenance() {
    maintenanceFrame = null;
    scanAll();
    createUI();
    repair();
    ensurePipButton();
  }

  const headObserver = new MutationObserver(() => {
    if (maintenanceFrame === null) maintenanceFrame = requestAnimationFrame(maintenance);
  });

  let pendingScan = null;
  let scanRetries = 0;

  // Hojas que aún cargan: se reintenta cada medio segundo, con un límite
  // (después solo cuentan los eventos "load" y el observador).
  function retryPendingSheets() {
    pendingScan = null;
    let waiting = false;
    for (const sheet of document.styleSheets) {
      if (!scanSheet(sheet)) waiting = true;
    }
    if (waiting && ++scanRetries < MAX_SCAN_RETRIES) {
      pendingScan = setTimeout(retryPendingSheets, 500);
    }
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    document.removeEventListener('DOMContentLoaded', createUI);
    headObserver.disconnect();
    document.removeEventListener('keydown', handleKeys, true);
    document.removeEventListener('pointerdown', handleOutsideClick, true);
    document.removeEventListener('load', handleSheetLoad, true);
    document.removeEventListener('fullscreenchange', updateFullscreen);
    window.removeEventListener('storage', handleStorage);
    document.removeEventListener('enterpictureinpicture', updatePipButton, true);
    document.removeEventListener('leavepictureinpicture', updatePipButton, true);
    if (maintenanceFrame !== null) cancelAnimationFrame(maintenanceFrame);
    if (pendingScan !== null) clearTimeout(pendingScan);
    [STYLE_ID, UI_STYLE_ID, 'tcr-button', 'tcr-menu', PIP_WRAPPER_ID, PIP_ID].forEach(id => document.getElementById(id)?.remove());
    // Las hojas de Crunchyroll recuperan sus colores originales.
    paintAll(null);
    if (window[INSTANCE_KEY] === instance) delete window[INSTANCE_KEY];
  }

  const instance = {
    version: VERSION,
    destroy,
    selectTheme,
    nextTheme,
    previousTheme,
    getCurrentTheme: () => currentTheme,
    getThemes: () => [...NAMES],
    togglePip,
    getStats: () => {
      let sheets = 0;
      let decls = 0;
      for (const sheet of document.styleSheets) {
        const list = compiledSheets.get(sheet);
        if (list && list.length) {
          sheets++;
          decls += list.length;
        }
      }
      return { sheets, decls };
    }
  };
  window[INSTANCE_KEY] = instance;

  /* =========================
     ARRANQUE
     ========================= */

  ensureStyle(UI_STYLE_ID).textContent = UI_CSS;
  renderVariables();
  scanAll();

  document.addEventListener('keydown', handleKeys, true);
  document.addEventListener('pointerdown', handleOutsideClick, true);
  document.addEventListener('load', handleSheetLoad, true);
  document.addEventListener('fullscreenchange', updateFullscreen);
  window.addEventListener('storage', handleStorage);
  // Estos eventos no suben por el árbol: se escuchan en fase de captura.
  document.addEventListener('enterpictureinpicture', updatePipButton, true);
  document.addEventListener('leavepictureinpicture', updatePipButton, true);
  headObserver.observe(document.documentElement, { childList: true, subtree: true });
  retryPendingSheets();

  if (document.body) {
    createUI();
  } else {
    document.addEventListener('DOMContentLoaded', createUI, { once: true });
  }
  }

  /* =========================
     ENCENDIDO / APAGADO
     =========================
     El menú del icono de la extensión (clic derecho) guarda
     { enabled: false } en chrome.storage. Si el script se usa fuera de la
     extensión, simplemente arranca. */

  const ENABLED_KEY = 'enabled';
  const storage = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;

  function setEnabled(on) {
    const running = window.__TEMPEST_CRUNCHYROLL__;
    if (on && !running) start();
    else if (!on && running) running.destroy();
  }

  if (!storage) {
    start();
    return;
  }

  try {
    storage.get(ENABLED_KEY, data => {
      setEnabled(!(data && data[ENABLED_KEY] === false));
    });
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes[ENABLED_KEY]) setEnabled(changes[ENABLED_KEY].newValue !== false);
    });
  } catch {
    // Extensión recargada o sin permiso de storage: se arranca igual.
    start();
  }
})();
