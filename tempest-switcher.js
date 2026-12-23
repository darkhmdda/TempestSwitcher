(() => {
  'use strict';

  /* =========================================================
     -------------------- TEMPEST SWITCHER--------------------
     Ambient Lights Compatibility + Dynamic Theme Cursors + Hotkey
     https://github.com/darkhmdda/TempestSwitcher · Licencia MIT
     ========================================================= */

  const VERSION = '3.7';
  // Edición: '' = completa. La edición Lite (sin luz ambiental propia) la
  // genera scripts/build.mjs quitando los bloques marcados para ello.
  const EDITION = '';

  const CONFIG = {
    storageKey: 'tempest-rebuilt-theme',
    favoritesKey: 'tempest-rebuilt-favorites',
    randomKey: 'tempest-rebuilt-random',
    /* @ambient */
    ambientKey: 'tempest-rebuilt-ambient',
    /* @end-ambient */
    styleId: 'tempest-v2-styles',
    buttonId: 'tempest-v2-switcher',
    menuId: 'tempest-v2-menu',
    animation: true,
    closeOnSelect: true,
    shortcutKey: 'n',     // Siguiente tema (orden A-Z o favoritos)
    shortcutBackKey: 'b', // Tema anterior
    shortcutRandomKey: 'r', // Activar o desactivar el aleatorizador
    // Ninguna de las tres choca con los atajos de YouTube: solo se usan sin
    // modificadores (Shift+N, Shift+P… siguen siendo de YouTube) y nunca
    // mientras se escribe en un campo de texto.
    // Con 2 o más favoritos, la tecla N recorre solo los favoritos.
    // Pon false para que recorra siempre todos los temas.
    shortcutCyclesFavorites: true,

    // Aleatorizador: cambia de tema solo, en orden aleatorio, cada cierto
    // tiempo (de 1 minuto a 24 horas). Se activa desde el menú o con R.
    // Pon available: false para ocultar la función por completo.
    randomizer: {
      available: true,
      defaultMinutes: 10,
      minMinutes: 1,
      maxMinutes: 1440
    },

    buttonOffset: {
      right: '20px',
      bottom: '18px'
    },

    // Fondos transparentes en la página del video, para que se vea la luz
    // ambiental (la propia o la de otra extensión).
    ambientLights: {
      enabled: true
    },

    /* @ambient */
    // Luz ambiental propia: el color del video se derrama por detrás del
    // reproductor. Se enciende o apaga desde el menú. Si nadie la ha tocado,
    // empieza encendida en la extensión y apagada como script suelto (allí
    // suele haber ya otra extensión de luz ambiental).
    // Los valores se ajustan desde el menú (⚙ junto a "Luz ambiental");
    // estos son los de fábrica que usa el botón "Restablecer".
    ambientGlow: {
      available: true,
      defaults: {
        intensity: 85,   // % de opacidad
        blur: 60,        // px de difuminado
        spread: 122,     // % del tamaño del video
        smoothing: 40,   // % de mezcla con el fotograma anterior
        brightness: 100, // %
        contrast: 100,   // %
        saturation: 135, // %
        fps: 30,
        layers: 5,       // Capas de luz (calidad del degradado)
        videoShadow: 30, // % de sombra alrededor del video
        textShadow: 50,  // % de sombra en textos sobre la luz
        cropBars: true,  // Ignorar franjas negras del video
        inDefault: true, // En la vista normal
        inTheater: true  // En la vista de cine
      }
    },
    /* @end-ambient */

    // Algunas tarjetas (promos de Premium/Music, banners, encuestas) traen
    // su propio fondo blanco y no usan los colores del tema. Se detectan
    // por su color real y se oscurecen.
    lightSurfaceFix: {
      enabled: true,
      minLuminance: 0.7, // 0 = negro, 1 = blanco. Más alto = más estricto.
      minWidth: 160,     // Los botones pequeños blancos (Suscribirse,
      minHeight: 48      // Reactivar…) se dejan como están.
    },

    cursors: {
      enabled: true,
      hotspotX: 3,
      hotspotY: 3,
      pointerHotspotX: 10,
      pointerHotspotY: 2
    }
  };

  const INSTANCE_KEY = '__TEMPEST_SWITCHER_V2__';

  /* @shared:start */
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
  /* @shared:end */

  const CSS_VARIABLES = [
    '--ts-bg',
    '--ts-surface',
    '--ts-surface-2',
    '--ts-hover',
    '--ts-border',
    '--ts-text',
    '--ts-muted',
    '--ts-accent',
    '--ts-accent-2',
    '--ts-chip-bg',
    '--ts-chip-text',
    '--ts-chip-selected-bg',
    '--ts-chip-selected-text',
    '--ts-glow',
    '--ts-button-right',
    '--ts-button-bottom',
    '--ts-cursor',
    '--ts-cursor-pointer'
  ];

  /* =========================
     DUPLICATE PROTECTION
     ========================= */

  // Dónde se está ejecutando: la extensión define __TEMPEST_RUNTIME__ antes
  // de cargar este archivo; como script suelto (p. ej. pegado en otra
  // extensión) no existe.
  const RUNTIME = globalThis.__TEMPEST_RUNTIME__ === 'extension'
    ? 'extension'
    : 'script';

  // Si están activas la extensión y una copia suelta del script, manda la
  // extensión. Cada una vive en su propio "mundo" de JavaScript, así que se
  // avisan por el DOM, que sí comparten: un atributo en <html> y un evento.
  const OWNER_ATTR = 'data-tempest-owner';
  const CLAIM_EVENT = 'tempest-switcher:claim';

  if (
    RUNTIME === 'script' &&
    document.documentElement &&
    document.documentElement.getAttribute(OWNER_ATTR) === 'extension'
  ) {
    return;
  }

  const previousInstance = window[INSTANCE_KEY];

  if (previousInstance && typeof previousInstance.destroy === 'function') {
    previousInstance.destroy();
  }

  if (RUNTIME === 'extension' && document.documentElement) {
    document.documentElement.setAttribute(OWNER_ATTR, 'extension');
    // La copia suelta, si ya estaba funcionando, se retira al oír esto.
    // dispatchEvent es síncrono: cuando vuelve, ya ha limpiado todo.
    document.dispatchEvent(new CustomEvent(CLAIM_EVENT, { detail: 'extension' }));
  }

  /* =========================
     STATE
     ========================= */

  function readSavedTheme() {
    try {
      const saved = localStorage.getItem(CONFIG.storageKey);

      return Object.prototype.hasOwnProperty.call(THEMES, saved)
        ? saved
        : 'Rimuru';
    } catch {
      return 'Rimuru';
    }
  }

  let currentTheme = readSavedTheme();

  let styleElement = null;
  let button = null;
  let menu = null;
  let fullscreenObserver = null;
  let animationFrame = null;
  let closeTimer = null;
  let closeTransition = null;
  let destroyed = false;
  let ownsStyle = false;
  let domReadyHandler = null;

  const originalVariables = new Map();

  function saveTheme(name) {
    try {
      localStorage.setItem(CONFIG.storageKey, name);
    } catch {
      // El tema permanece activo durante esta sesión.
    }
  }

  // Favoritos: lista de nombres guardada como JSON. Se ignoran nombres
  // que ya no existan (p. ej. un tema renombrado).
  function parseFavorites(raw) {
    try {
      const list = JSON.parse(raw || '[]');

      return new Set(
        Array.isArray(list)
          ? list.filter(name => Object.prototype.hasOwnProperty.call(THEMES, name))
          : []
      );
    } catch {
      return new Set();
    }
  }

  function readFavorites() {
    try {
      return parseFavorites(localStorage.getItem(CONFIG.favoritesKey));
    } catch {
      return new Set();
    }
  }

  let favorites = readFavorites();

  function saveFavorites() {
    try {
      localStorage.setItem(CONFIG.favoritesKey, JSON.stringify([...favorites]));
    } catch {
      // Los favoritos duran lo que dure esta sesión.
    }
  }

  // Favoritos ordenados por nombre de personaje (A-Z), sin agrupar por serie.
  function getFavoriteNames() {
    return [...favorites].sort((a, b) => COLLATOR.compare(a, b));
  }

  // Aleatorizador: { on, minutes, nextAt }. nextAt es compartido entre
  // pestañas: la primera que llega a la hora cambia el tema y mueve nextAt,
  // y las demás solo reprograman su temporizador.
  function clampMinutes(value) {
    const { minMinutes, maxMinutes, defaultMinutes } = CONFIG.randomizer;
    const number = Math.round(Number(value));

    return Number.isFinite(number) && number > 0
      ? Math.min(maxMinutes, Math.max(minMinutes, number))
      : defaultMinutes;
  }

  function parseRandom(raw) {
    try {
      const data = JSON.parse(raw || '{}') || {};

      return {
        on: data.on === true && CONFIG.randomizer.available,
        minutes: clampMinutes(data.minutes),
        nextAt: Number.isFinite(data.nextAt) ? data.nextAt : 0
      };
    } catch {
      return { on: false, minutes: CONFIG.randomizer.defaultMinutes, nextAt: 0 };
    }
  }

  function readRandom() {
    try {
      return parseRandom(localStorage.getItem(CONFIG.randomKey));
    } catch {
      return parseRandom(null);
    }
  }

  let random = readRandom();
  let randomTimer = null;
  let countdownTimer = null;
  let shuffleBag = [];
  const history = [];

  /* @ambient */
  // Luz ambiental: { on }. Sin valor guardado, depende de dónde se ejecuta.
  // Ajustes de la luz ambiental: los usa el menú y el lector de datos.
  const AMBIENT_SETTINGS = [
    { section: 'Luz' },
    { key: 'intensity', label: 'Intensidad', min: 0, max: 100, step: 1, unit: '%' },
    { key: 'blur', label: 'Difuminado', min: 0, max: 150, step: 1, unit: ' px' },
    { key: 'spread', label: 'Tamaño', min: 100, max: 200, step: 1, unit: '%' },
    { key: 'smoothing', label: 'Suavizado entre fotogramas', min: 0, max: 90, step: 5, unit: '%' },
    { section: 'Imagen' },
    { key: 'brightness', label: 'Brillo', min: 50, max: 200, step: 1, unit: '%' },
    { key: 'contrast', label: 'Contraste', min: 50, max: 200, step: 1, unit: '%' },
    { key: 'saturation', label: 'Saturación', min: 0, max: 300, step: 1, unit: '%' },
    { section: 'Página' },
    { key: 'videoShadow', label: 'Sombra del video', min: 0, max: 100, step: 5, unit: '%' },
    { key: 'textShadow', label: 'Legibilidad del texto', min: 0, max: 100, step: 5, unit: '%' },
    { section: 'Rendimiento y vistas' },
    { key: 'fps', label: 'Fotogramas por segundo', min: 10, max: 60, step: 5, unit: ' fps' },
    { key: 'layers', label: 'Calidad (capas de luz)', min: 2, max: 6, step: 1, unit: '' },
    { key: 'cropBars', label: 'Ignorar franjas negras', toggle: true },
    { key: 'inDefault', label: 'En la vista normal', toggle: true },
    { key: 'inTheater', label: 'En la vista de cine', toggle: true }
  ];

  function parseAmbient(raw) {
    const defaults = CONFIG.ambientGlow.defaults;
    let data = null;

    try {
      data = JSON.parse(raw || 'null');
    } catch {
      // Valor dañado: se usan los predeterminados.
    }

    if (!data || typeof data !== 'object') data = {};

    const result = {
      on: CONFIG.ambientGlow.available && (
        typeof data.on === 'boolean' ? data.on : RUNTIME === 'extension'
      )
    };

    AMBIENT_SETTINGS.forEach(setting => {
      if (!setting.key) return;

      const value = data[setting.key];
      const fallback = defaults[setting.key];

      if (setting.toggle) {
        result[setting.key] = typeof value === 'boolean' ? value : fallback;
        return;
      }

      const number = Number(value);
      result[setting.key] = Number.isFinite(number) && value !== null && value !== ''
        ? Math.min(setting.max, Math.max(setting.min, Math.round(number)))
        : fallback;
    });

    return result;
  }

  function readAmbient() {
    try {
      return parseAmbient(localStorage.getItem(CONFIG.ambientKey));
    } catch {
      return parseAmbient(null);
    }
  }

  let ambient = readAmbient();

  function saveAmbient() {
    try {
      localStorage.setItem(CONFIG.ambientKey, JSON.stringify(ambient));
    } catch {
      // Funciona igual durante esta sesión.
    }
  }
  /* @end-ambient */

  function saveRandom() {
    try {
      localStorage.setItem(CONFIG.randomKey, JSON.stringify(random));
    } catch {
      // Funciona igual durante esta sesión.
    }
  }

  /* =========================
     SVG CURSOR ENGINE
     ========================= */

  function escapeSvgColor(color) {
    return /^#[0-9a-fA-F]{6}$/.test(color)
      ? color
      : '#ffffff';
  }

  // El valor incluye su propio fallback, así el CSS solo usa var(--ts-cursor).
  function toCursorValue(svg, hotspotX, hotspotY, fallback) {
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${hotspotX} ${hotspotY}, ${fallback}`;
  }

  // Flecha: cursor normal.
  function createArrowCursor(color, outline) {
    const fill = escapeSvgColor(color);
    const stroke = escapeSvgColor(outline);

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg"
           width="24" height="24" viewBox="0 0 24 24">
        <path
          d="M4 2 L4 19 L9 15 L12.5 22 L16 20.5 L12.5 13.5 L20 13 Z"
          fill="${fill}"
          stroke="${stroke}"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
        <path
          d="M6 5 L6 15 L9 12"
          fill="none"
          stroke="#ffffff"
          stroke-width="0.8"
          stroke-linecap="round"
          opacity="0.8"
        />
      </svg>
    `;

    return toCursorValue(
      svg,
      CONFIG.cursors.hotspotX,
      CONFIG.cursors.hotspotY,
      'auto'
    );
  }

  // Mano: se usa sobre links y botones para que se note que son clicables.
  function createHandCursor(color, outline) {
    const fill = escapeSvgColor(color);
    const stroke = escapeSvgColor(outline);

    // El contorno se dibuja primero (trazo grueso) y el relleno encima:
    // las formas se funden en una sola silueta con borde limpio.
    const shapes = `
      <rect x="8" y="2" width="3.6" height="12" rx="1.8"/>
      <rect x="11.6" y="8.2" width="3.4" height="8" rx="1.7"/>
      <rect x="15" y="9.2" width="3.2" height="7.6" rx="1.6"/>
      <rect x="18.2" y="10.4" width="3" height="6.6" rx="1.5"/>
      <rect x="7" y="11.5" width="14.2" height="10" rx="4"/>
      <rect x="2.6" y="12.2" width="7.4" height="3.4" rx="1.7"
            transform="rotate(35 6.3 13.9)"/>
    `;

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg"
           width="24" height="24" viewBox="0 0 24 24">
        <g fill="${stroke}" stroke="${stroke}"
           stroke-width="3" stroke-linejoin="round">${shapes}</g>
        <g fill="${fill}">${shapes}</g>
      </svg>
    `;

    return toCursorValue(
      svg,
      CONFIG.cursors.pointerHotspotX,
      CONFIG.cursors.pointerHotspotY,
      'pointer'
    );
  }

  function getCursorVariables(theme) {
    if (!CONFIG.cursors.enabled) {
      return {
        '--ts-cursor': 'auto',
        '--ts-cursor-pointer': 'pointer'
      };
    }

    const fill = theme.cursorFill || theme.accent2;
    const outline = theme.cursorOutline || '#17202a';

    return {
      '--ts-cursor': createArrowCursor(fill, outline),
      '--ts-cursor-pointer': createHandCursor(fill, outline)
    };
  }

  /* =========================
     STATIC CSS
     ========================= */

  // Los chips aparecen bajo dos contenedores según la página.
  // chips(...) antepone ese contenedor a cada selector, sin repetirlo a mano.
  const CHIP_ROOTS = ':is(ytd-feed-filter-chip-bar-renderer, yt-chip-cloud-renderer)';

  const chips = (...parts) =>
    parts.map(part => `${CHIP_ROOTS} ${part}`).join(',\n    ');

  // Excluye el reproductor de un selector sin cambiar su especificidad
  // (:where() vale cero). Dentro del video YouTube mantiene sus propios
  // cursores: barra de progreso, menús y el cursor oculto de ytp-autohide.
  const outsidePlayer = (...selectors) =>
    selectors
      .map(selector => `${selector}:where(:not(.html5-video-player *))`)
      .join(',\n      ');

  // Tokens de color de YouTube con los valores del tema. Se usan en la raíz
  // y también sobre las tarjetas claras que YouTube pinta aparte.
  const LIGHT_FIX_ATTR = 'data-ts-light-fix';
  const DARK_TEXT_ATTR = 'data-ts-dark-text';
  const LOGO_PLAY_ATTR = 'data-ts-logo-play';

  // Componentes que YouTube suele pintar con paleta clara propia.
  const LIGHT_ISLANDS = [
    'ytd-statement-banner-renderer',
    'ytd-banner-promo-renderer',
    'ytd-brand-video-singleton-renderer',
    'ytd-brand-video-shelf-renderer',
    'ytd-background-promo-renderer',
    'ytd-mealbar-promo-renderer',
    'ytd-inline-survey-renderer',
    'ytd-feed-nudge-renderer',
    'ytd-clarification-renderer',
    'ytd-info-panel-content-renderer',
    'ytd-in-feed-ad-layout-renderer',
    'ytd-display-ad-renderer',
    'ytd-promoted-sparkles-web-renderer'
  ].join(', ');

  const THEME_TOKENS = `
      --yt-spec-base-background: var(--ts-bg) !important;
      --yt-spec-general-background-a: var(--ts-bg) !important;
      --yt-spec-general-background-b: var(--ts-bg) !important;
      --yt-spec-general-background-c: var(--ts-surface) !important;
      --yt-spec-raised-background: var(--ts-surface) !important;
      --yt-spec-menu-background: var(--ts-surface) !important;
      --yt-spec-inverted-background: var(--ts-text) !important;
      --yt-spec-additive-background: var(--ts-surface-2) !important;
      --yt-spec-10-percent-layer: var(--ts-surface-2) !important;
      --yt-spec-outline: var(--ts-border) !important;
      --yt-spec-text-primary: var(--ts-text) !important;
      --yt-spec-text-primary-inverse: var(--ts-bg) !important;
      --yt-spec-text-secondary: var(--ts-muted) !important;
      --yt-spec-text-disabled: var(--ts-muted) !important;
      --yt-spec-icon-active-other: var(--ts-text) !important;
      --yt-spec-icon-inactive: var(--ts-text) !important;
      --yt-spec-brand-background-solid: var(--ts-bg) !important;
      --yt-spec-brand-background-primary: var(--ts-bg) !important;
      --yt-spec-brand-background-secondary: var(--ts-surface) !important;
      --yt-spec-badge-chip-background: var(--ts-surface-2) !important;
      --yt-spec-button-chip-background-hover: var(--ts-hover) !important;
      --yt-spec-mono-tonal-hover: var(--ts-hover) !important;
      --yt-spec-call-to-action: var(--ts-accent) !important;
      --yt-spec-brand-link-text: var(--ts-accent) !important;
      --yt-spec-themed-blue: var(--ts-accent) !important;
      --yt-spec-static-brand-white: #ffffff !important;
      --yt-spec-static-overlay-text-primary: #ffffff !important;

      --yt-sys-color-baseline--base-background: var(--ts-bg) !important;
      --yt-sys-color-baseline--raised-background: var(--ts-surface) !important;
      --yt-sys-color-baseline--menu-background: var(--ts-surface) !important;
      --yt-sys-color-baseline--additive-background: var(--ts-surface-2) !important;
      --yt-sys-color-baseline--10-percent-layer: var(--ts-surface-2) !important;
      --yt-sys-color-baseline--outline: var(--ts-border) !important;
      --yt-sys-color-baseline--text-primary: var(--ts-text) !important;
      --yt-sys-color-baseline--text-secondary: var(--ts-muted) !important;
      --yt-sys-color-baseline--icon-inactive: var(--ts-text) !important;
      --yt-sys-color-baseline--call-to-action: var(--ts-accent) !important;
  `.trim();

  const STATIC_CSS = `

    :root {
      color-scheme: dark;
    }

    /* GLOBAL THEME */

    html,
    body,
    ytd-app,
    #content,
    #page-manager,
    ytd-browse,
    ytd-mini-guide-renderer,
    ytd-guide-renderer,
    #guide-content,
    ytd-masthead,
    #masthead-container {
      background: var(--ts-bg) !important;
      background-color: var(--ts-bg) !important;
      color: var(--ts-text) !important;
    }

    /* YOUTUBE DESIGN TOKENS
       YouTube pinta casi toda su interfaz con estas variables, así que
       sobrescribirlas cubre la mayor parte sin tocar elementos uno por uno.
       Los componentes nuevos usan los tokens --yt-sys-color-baseline--*,
       que reciben los mismos valores que su equivalente --yt-spec-*. */

    html,
    html[dark],
    [dark],
    body,
    ytd-app,
    ytd-browse,
    ytd-watch-flexy,
    ytd-masthead,
    ytd-guide-renderer,
    ytd-mini-guide-renderer,
    ytd-feed-filter-chip-bar-renderer {
      ${THEME_TOKENS}
    }

    /* En comentarios los fondos deben ser transparentes para no tapar el
       brillo de Ambient Light. Se hace con las mismas variables en lugar de
       forzar "background: transparent" sobre cada descendiente. */

    ytd-comments,
    #comment-dialog {
      --yt-spec-base-background: transparent !important;
      --yt-spec-general-background-a: transparent !important;
      --yt-spec-general-background-b: transparent !important;
      --yt-spec-raised-background: transparent !important;
      --yt-sys-color-baseline--base-background: transparent !important;
      --yt-sys-color-baseline--raised-background: transparent !important;
    }

    /* ...pero los desplegables dentro de comentarios (p. ej. "Ordenar por")
       necesitan un fondo sólido para poder leerse. */

    ytd-comments :is(tp-yt-iron-dropdown, tp-yt-paper-listbox, yt-dropdown-menu tp-yt-paper-listbox) {
      --yt-spec-base-background: var(--ts-surface) !important;
      --yt-spec-raised-background: var(--ts-surface) !important;
      --yt-sys-color-baseline--base-background: var(--ts-surface) !important;
      --yt-sys-color-baseline--raised-background: var(--ts-surface) !important;
      --paper-listbox-background-color: var(--ts-surface) !important;
    }

    ytd-comments tp-yt-paper-listbox {
      background: var(--ts-surface) !important;
      background-color: var(--ts-surface) !important;
    }

    /* LIGHT SURFACE FIX
       Promos, banners y encuestas que YouTube pinta con su propia paleta
       clara. Los conocidos reciben los tokens del tema por nombre; el resto
       los marca el detector de JS con data-ts-light-fix. Los textos con
       color oscuro fijo que quedan dentro se marcan con data-ts-dark-text. */

    ${CONFIG.lightSurfaceFix.enabled ? `
      :is(${LIGHT_ISLANDS}),
      :is(${LIGHT_ISLANDS}) *,
      [${LIGHT_FIX_ATTR}],
      [${LIGHT_FIX_ATTR}] * {
        ${THEME_TOKENS}
      }

      [${LIGHT_FIX_ATTR}] {
        background: var(--ts-surface) !important;
        background-color: var(--ts-surface) !important;
        border-color: var(--ts-border) !important;
        color: var(--ts-text) !important;
      }

      [${DARK_TEXT_ATTR}] {
        color: var(--ts-text) !important;
        -webkit-text-fill-color: var(--ts-text) !important;
      }
    ` : ''}

    /* AMBIENT LIGHTS COMPATIBILITY
       YouTube no elimina ytd-watch-flexy al salir de un video: solo le pone
       "hidden". Por eso se comprueba :not([hidden]); si no, la transparencia
       seguiría activa en la home después de ver cualquier video. */

    ${CONFIG.ambientLights.enabled ? `
      ytd-app:has(ytd-watch-flexy:not([hidden])),
      #page-manager:has(ytd-watch-flexy:not([hidden])),
      #content:has(ytd-watch-flexy:not([hidden])),
      ytd-watch-flexy,
      ytd-watch-flexy #columns,
      ytd-watch-flexy #primary,
      ytd-watch-flexy #secondary,
      ytd-watch-flexy #primary-inner,
      ytd-watch-flexy #secondary-inner,
      ytd-watch-flexy #player,
      ytd-watch-flexy #player-container-outer,
      ytd-watch-flexy #player-container-inner,
      ytd-watch-flexy #movie_player,
      ytd-watch-flexy #player-theater-container,
      ytd-watch-flexy #below,
      ytd-watch-flexy #above-the-fold,
      ytd-watch-flexy #background {
        background: transparent !important;
        background-color: transparent !important;
      }

      body:has(ytd-watch-flexy:not([hidden])) {
        background-color: var(--ts-bg) !important;
      }

      ytd-watch-flexy {
        color: var(--ts-text) !important;
      }

      /* @ambient */
      /* Luz ambiental propia: el <body> se vuelve transparente para que la
         capa (z-index -1) se vea; el fondo del tema lo sigue pintando <html>. */
      html.ts-ambient-active body {
        background: transparent !important;
        background-color: transparent !important;
      }

      #ts-ambient-layer {
        position: fixed;
        inset: 0;
        z-index: -1;
        overflow: hidden;
        pointer-events: none;
        contain: strict;
      }

      #ts-ambient-layer[hidden] {
        display: none !important;
      }

      #ts-ambient-layer.ts-ambient-ready {
        opacity: var(--ts-ambient-intensity, .85);
      }

      #ts-ambient-layer {
        opacity: 0;
        transition: opacity .6s ease;
      }

      #ts-ambient-layer canvas {
        position: absolute;
        visibility: hidden;
      }

      #ts-ambient-layer.ts-ambient-ready canvas {
        visibility: visible;
      }

      /* Con la luz encendida también se aclaran los contenedores que YouTube
         pinta de negro alrededor del reproductor (sobre todo en la vista de
         cine, donde ocupan todo el ancho y taparían la luz)... */
      html.ts-ambient-active ytd-watch-flexy :is(
        #full-bleed-container,
        #player-full-bleed-container,
        #player-wide-container,
        #player-theater-container,
        #player-container,
        #ytd-player,
        .html5-video-player
      ) {
        background: transparent !important;
        background-color: transparent !important;
      }

      /* ...y se oculta el "modo ambiente" propio de YouTube, que se mezclaría
         con esta luz. */
      html.ts-ambient-active :is(
        #cinematics,
        #cinematics-container,
        #cinematics-wide-container,
        #cinematics-full-bleed-container
      ) {
        display: none !important;
      }

      /* Sombra alrededor del video: lo separa de la luz. */
      html.ts-ambient-active ytd-watch-flexy #movie_player {
        box-shadow: 0 0 24px rgba(0, 0, 0, calc(var(--ts-ambient-video-shadow, .3) * .8)) !important;
      }

      /* Textos sobre la luz: una sombra suave los mantiene legibles aunque
         el video sea muy claro. */
      html.ts-ambient-active ytd-watch-flexy :is(#below, #secondary, #title, #owner, ytd-watch-metadata) {
        text-shadow:
          0 0 3px rgba(0, 0, 0, calc(var(--ts-ambient-text-shadow, .5) * .9)),
          0 0 10px rgba(0, 0, 0, calc(var(--ts-ambient-text-shadow, .5) * .7));
      }
      /* @end-ambient */
    ` : ''}

    /* THEME CURSORS
       Nada de esto se aplica dentro del reproductor (ver outsidePlayer):
       allí el cursor del tema se hereda solo donde YouTube no define uno. */

    ${CONFIG.cursors.enabled ? `
      html,
      body,
      ytd-app,
      ytd-app :where(:not(.html5-video-player, .html5-video-player *)),
      #content,
      #page-manager {
        cursor: var(--ts-cursor, auto) !important;
      }

      ${outsidePlayer(
        'a',
        'button',
        'select',
        'summary',
        '[role="button"]',
        '[role="menuitem"]',
        '[role="menuitemradio"]',
        '[role="option"]',
        'input[type="button"]',
        'input[type="submit"]',
        'input[type="reset"]',
        'input[type="checkbox"]',
        'input[type="radio"]',
        'label',
        '.yt-spec-button-shape-next',
        'yt-icon-button',
        '.ts-theme-option',
        '.ts-menu-close',
        `#${CONFIG.buttonId}`
      )} {
        cursor: var(--ts-cursor-pointer, pointer) !important;
      }

      input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]),
      textarea,
      [contenteditable="true"],
      [contenteditable=""],
      [role="textbox"],
      .ytSearchboxComponentInput {
        cursor: text !important;
        caret-color: var(--ts-accent-2) !important;
      }
    ` : ''}

    /* GENERAL TEXT
       Sin !important y con especificidad cero: solo actúa como respaldo
       donde YouTube no asigna color, así no pisa hashtags, enlaces,
       insignias ("EN VIVO") ni mensajes de error. */

    :where(ytd-app) :where(
      #content-text,
      #video-title,
      #channel-name,
      yt-formatted-string,
      a.yt-simple-endpoint:not([class*="ytp-"]),
      tp-yt-paper-item
    ) {
      color: var(--ts-text);
    }

    #metadata-line,
    #metadata-line span,
    ytd-video-meta-block #metadata,
    ytd-channel-name #text-container,
    #description-inline-expander {
      color: var(--ts-muted) !important;
    }

    /* HEADER & LOGO FIX */

    ytd-masthead yt-icon,
    ytd-masthead yt-icon-button,
    ytd-masthead button,
    ytd-masthead .yt-spec-button-shape-next,
    ytd-masthead .yt-spec-button-shape-next__icon,
    ytd-masthead yt-icon svg,
    ytd-masthead yt-icon svg path {
      color: var(--ts-text) !important;
      fill: currentColor !important;
      opacity: 1 !important;
    }

    /* YOUTUBE LOGO CUSTOM COLOR
       Todo el logo usa el acento, salvo el triángulo de "play": es el path
       que va justo después del rectángulo rojo y se pinta con el fondo
       para que siga viéndose. :is(#logo-icon, yt-icon) da especificidad
       de ID aunque YouTube cambie el id del icono. */

    ytd-topbar-logo-renderer #logo,
    ytd-topbar-logo-renderer #logo-icon,
    ytd-topbar-logo-renderer yt-icon,
    ytd-topbar-logo-renderer svg {
      color: var(--ts-accent) !important;
      fill: currentColor !important;
    }

    /* Sin contorno: un stroke encima del relleno engorda las letras y
       emborrona el triángulo de play. */
    ytd-topbar-logo-renderer :is(#logo-icon, yt-icon) :is(svg, g, path) {
      stroke: none !important;
    }

    ytd-topbar-logo-renderer :is(#logo-icon, yt-icon) path {
      fill: var(--ts-accent) !important;
    }

    /* El triángulo de play se pinta con el fondo para que se vea sobre el
       rectángulo. Dos vías: el path que sigue al rectángulo rojo (#FF0033
       desde el rediseño de 2024, #FF0000 antes) y, como respaldo, el
       atributo que pone fixLogoTriangles() al detectarlo por su forma. */
    ytd-topbar-logo-renderer :is(#logo-icon, yt-icon) path:is([fill="#FF0033" i], [fill="#FF0000" i], [fill="red" i], [fill="#F00" i]) + path,
    ytd-topbar-logo-renderer :is(#logo-icon, yt-icon) path[${LOGO_PLAY_ATTR}] {
      fill: var(--ts-bg) !important;
    }

    ytd-topbar-logo-renderer #country-code,
    #country-code {
      fill: var(--ts-text) !important;
      color: var(--ts-text) !important;
    }

    ytd-masthead button,
    ytd-masthead .yt-spec-button-shape-next {
      -webkit-text-fill-color: var(--ts-text) !important;
    }

    /* SIDEBAR */

    ytd-guide-entry-renderer #endpoint,
    ytd-guide-entry-renderer .title,
    ytd-mini-guide-entry-renderer .title {
      color: var(--ts-text) !important;
      -webkit-text-fill-color: var(--ts-text) !important;
    }

    ytd-guide-renderer yt-icon,
    ytd-mini-guide-renderer yt-icon {
      fill: currentColor !important;
    }

    /* La marca de la entrada activa es una sombra interior en lugar de un
       borde: así no desplaza el contenido 3px. */

    ytd-guide-entry-renderer[active] #endpoint,
    ytd-mini-guide-entry-renderer:is([active], [aria-selected="true"]) {
      background: var(--ts-surface-2) !important;
      box-shadow: inset 3px 0 0 var(--ts-accent) !important;
    }

    ytd-guide-entry-renderer #endpoint:hover,
    ytd-mini-guide-entry-renderer:hover {
      background: var(--ts-hover) !important;
    }

    /* VIDEO CARDS */

    ytd-rich-item-renderer #video-title,
    ytd-rich-item-renderer #video-title-link,
    ytd-rich-grid-media #video-title,
    ytd-video-renderer #video-title,
    ytd-compact-video-renderer #video-title,
    .yt-lockup-metadata-view-model__title,
    .yt-lockup-metadata-view-model__title a,
    .yt-lockup-metadata-view-model__title span,
    .yt-lockup-view-model__metadata h3,
    .yt-lockup-view-model__metadata h3 a,
    yt-lockup-metadata-view-model h3,
    yt-lockup-metadata-view-model h3 a {
      color: var(--ts-accent) !important;
      -webkit-text-fill-color: var(--ts-accent) !important;
      opacity: 1 !important;
    }

    /* Se mantienen los nombres antiguos (-wiz) y los actuales. */

    .yt-content-metadata-view-model-wiz__metadata-row,
    .yt-content-metadata-view-model-wiz__metadata-row span,
    .yt-content-metadata-view-model__metadata-row,
    .yt-content-metadata-view-model__metadata-row span,
    .yt-lockup-metadata-view-model__metadata,
    .yt-lockup-metadata-view-model__metadata span {
      color: var(--ts-muted) !important;
      -webkit-text-fill-color: var(--ts-muted) !important;
    }

    ytd-guide-section-renderer #guide-section-title,
    ytd-guide-renderer #guide-section-title,
    ytd-rich-item-renderer #channel-name a,
    ytd-video-renderer #channel-name a {
      color: var(--ts-accent) !important;
      -webkit-text-fill-color: var(--ts-accent) !important;
    }

    /* SEARCH */

    #search-form,
    #container.ytd-searchbox,
    ytd-searchbox #container,
    ytd-searchbox input {
      background: var(--ts-surface) !important;
      color: var(--ts-text) !important;
      border-color: var(--ts-border) !important;
    }

    ytd-searchbox input::placeholder {
      color: var(--ts-muted) !important;
      opacity: 1 !important;
    }

    /* FILTER CHIPS */

    ytd-feed-filter-chip-bar-renderer,
    ytd-feed-filter-chip-bar-renderer #chips-wrapper,
    ytd-feed-filter-chip-bar-renderer #scroll-container,
    ytd-feed-filter-chip-bar-renderer #left-arrow,
    ytd-feed-filter-chip-bar-renderer #right-arrow,
    yt-chip-cloud-renderer {
      background: var(--ts-bg) !important;
      background-color: var(--ts-bg) !important;
    }

    ${chips('yt-chip-cloud-chip-renderer', 'yt-chip-shape', '.ytChipShapeChip')} {
      color: var(--ts-chip-text) !important;
      -webkit-text-fill-color: var(--ts-chip-text) !important;
    }

    ${chips(
      'yt-chip-cloud-chip-renderer #chip',
      'yt-chip-cloud-chip-renderer button',
      'yt-chip-shape button',
      '.ytChipShapeChip'
    )} {
      background: var(--ts-chip-bg) !important;
      background-color: var(--ts-chip-bg) !important;
      border-color: var(--ts-border) !important;
      color: var(--ts-chip-text) !important;
      -webkit-text-fill-color: var(--ts-chip-text) !important;
      opacity: 1 !important;
    }

    ${chips(
      'yt-chip-cloud-chip-renderer #text',
      'yt-chip-cloud-chip-renderer yt-formatted-string',
      'yt-chip-shape span',
      '.ytChipShapeChip span'
    )} {
      color: var(--ts-chip-text) !important;
      -webkit-text-fill-color: var(--ts-chip-text) !important;
    }

    ${chips(
      'yt-chip-cloud-chip-renderer[selected] #chip',
      'yt-chip-cloud-chip-renderer[selected] button',
      'yt-chip-cloud-chip-renderer[aria-selected="true"] #chip',
      '.ytChipShapeChip[aria-selected="true"]'
    )} {
      background: var(--ts-chip-selected-bg) !important;
      background-color: var(--ts-chip-selected-bg) !important;
      color: var(--ts-chip-selected-text) !important;
      -webkit-text-fill-color: var(--ts-chip-selected-text) !important;
      border-color: var(--ts-chip-selected-bg) !important;
    }

    ${chips(
      'yt-chip-cloud-chip-renderer[selected] #text',
      'yt-chip-cloud-chip-renderer[selected] yt-formatted-string',
      'yt-chip-cloud-chip-renderer[aria-selected="true"] #text',
      '.ytChipShapeChip[aria-selected="true"] span'
    )} {
      color: var(--ts-chip-selected-text) !important;
      -webkit-text-fill-color: var(--ts-chip-selected-text) !important;
    }

    ${chips(
      'yt-chip-cloud-chip-renderer:hover #chip',
      'yt-chip-cloud-chip-renderer:hover button',
      '.ytChipShapeChip:hover'
    )} {
      filter: brightness(1.18);
    }

    /* WATCH PAGE */

    ytd-watch-metadata,
    ytd-watch-metadata #title,
    ytd-watch-metadata h1,
    ytd-watch-metadata h1 yt-formatted-string,
    #above-the-fold #title,
    #above-the-fold h1,
    #above-the-fold h1 yt-formatted-string,
    ytd-video-primary-info-renderer #title,
    ytd-video-primary-info-renderer #title yt-formatted-string {
      color: var(--ts-accent) !important;
      -webkit-text-fill-color: var(--ts-accent) !important;
    }

    ytd-video-owner-renderer,
    ytd-video-owner-renderer #channel-name,
    ytd-video-owner-renderer #channel-name a,
    ytd-video-owner-renderer yt-formatted-string,
    #owner #channel-name,
    #owner #channel-name a {
      color: var(--ts-text) !important;
      -webkit-text-fill-color: var(--ts-text) !important;
    }

    #owner-sub-count,
    ytd-video-owner-renderer #owner-sub-count,
    ytd-watch-metadata #info span {
      color: var(--ts-muted) !important;
      -webkit-text-fill-color: var(--ts-muted) !important;
    }

    /* DESCRIPTION */

    ytd-text-inline-expander,
    ytd-text-inline-expander #content,
    ytd-text-inline-expander #description-inline-expander,
    ytd-text-inline-expander yt-formatted-string,
    ytd-watch-metadata #description,
    ytd-watch-metadata #description-inner,
    ytd-watch-metadata #description-inline-expander,
    ytd-watch-metadata #description-inline-expander yt-attributed-string,
    ytd-video-secondary-info-renderer,
    ytd-video-secondary-info-renderer #description {
      color: var(--ts-text) !important;
      -webkit-text-fill-color: var(--ts-text) !important;
    }

    ytd-watch-metadata #description,
    ytd-watch-metadata #description-inner,
    ytd-video-secondary-info-renderer #description {
      background: var(--ts-surface-2) !important;
      background-color: var(--ts-surface-2) !important;
      border-radius: 12px;
    }

    ytd-watch-metadata #description a,
    ytd-watch-metadata #description-inline-expander a,
    ytd-video-secondary-info-renderer #description a,
    ytd-comments a {
      color: var(--ts-accent) !important;
      -webkit-text-fill-color: var(--ts-accent) !important;
    }

    /* COMMENTS FIX (Transparent Backgrounds) */

    ytd-comments,
    ytd-comments-header-renderer,
    ytd-comment-thread-renderer,
    ytd-comment-view-model,
    ytd-comment-view-model #content-text,
    ytd-comment-renderer,
    ytd-comment-renderer #content-text,
    ytd-comment-simplebox-renderer,
    #simplebox-placeholder,
    #comment-dialog {
      background: transparent !important;
      background-color: transparent !important;
      color: var(--ts-text) !important;
    }

    ytd-comment-view-model #content-text,
    ytd-comment-renderer #content-text {
      -webkit-text-fill-color: var(--ts-text) !important;
    }

    ytd-comment-view-model #body,
    ytd-comment-renderer #body,
    ytd-comment-view-model main,
    ytd-comment-thread-renderer #comment {
      background: transparent !important;
      background-color: transparent !important;
    }

    ytd-comment-view-model #author-text,
    ytd-comment-view-model #author-text span,
    ytd-comment-renderer #author-text,
    ytd-comment-renderer #author-text span {
      color: var(--ts-accent) !important;
      -webkit-text-fill-color: var(--ts-accent) !important;
    }

    ytd-comment-view-model #published-time-text,
    ytd-comment-view-model #vote-count-middle,
    ytd-comment-renderer #published-time-text,
    ytd-comment-renderer #vote-count-middle {
      color: var(--ts-muted) !important;
      -webkit-text-fill-color: var(--ts-muted) !important;
    }

    ytd-comments yt-icon,
    ytd-comments svg,
    ytd-comments path,
    ytd-comment-view-model yt-icon,
    ytd-comment-renderer yt-icon {
      color: var(--ts-text) !important;
      fill: currentColor !important;
    }

    /* WATCH ACTIONS */

    ytd-watch-metadata #actions button,
    ytd-watch-metadata #actions .yt-spec-button-shape-next,
    ytd-menu-renderer button,
    ytd-menu-renderer .yt-spec-button-shape-next {
      color: var(--ts-text) !important;
      -webkit-text-fill-color: var(--ts-text) !important;
      --yt-spec-button-chip-background: var(--ts-surface-2) !important;
    }

    ytd-watch-metadata #actions svg,
    ytd-watch-metadata #actions path,
    ytd-menu-renderer svg,
    ytd-menu-renderer path {
      color: var(--ts-text) !important;
      fill: currentColor !important;
    }

    /* MENUS AND DIALOGS */

    tp-yt-paper-dialog,
    ytd-popup-container,
    ytd-popup-container tp-yt-paper-dialog,
    ytd-popup-container tp-yt-paper-listbox,
    ytd-popup-container tp-yt-paper-item,
    ytd-menu-popup-renderer,
    ytd-menu-popup-renderer tp-yt-paper-listbox,
    ytd-menu-service-item-renderer,
    ytd-menu-navigation-item-renderer,
    ytd-multi-page-menu-renderer,
    ytd-notification-renderer,
    yt-sheet-view-model,
    yt-contextual-sheet-layout,
    .yt-list-item-view-model,
    .yt-list-item-view-model__container {
      --paper-dialog-background-color: var(--ts-surface) !important;
      background: var(--ts-surface) !important;
      background-color: var(--ts-surface) !important;
      color: var(--ts-text) !important;
    }

    :is(
      ytd-menu-service-item-renderer,
      ytd-menu-navigation-item-renderer,
      ytd-popup-container tp-yt-paper-item,
      yt-sheet-view-model,
      yt-contextual-sheet-layout,
      .yt-list-item-view-model
    ) :is(yt-formatted-string, .yt-core-attributed-string) {
      color: var(--ts-text) !important;
    }

    ytd-menu-service-item-renderer:hover,
    ytd-menu-navigation-item-renderer:hover,
    ytd-popup-container tp-yt-paper-item:hover,
    .yt-list-item-view-model:hover {
      background: var(--ts-hover) !important;
      background-color: var(--ts-hover) !important;
    }

    ytd-menu-service-item-renderer yt-icon,
    ytd-menu-navigation-item-renderer yt-icon,
    ytd-popup-container yt-icon,
    yt-sheet-view-model yt-icon,
    yt-contextual-sheet-layout yt-icon {
      color: var(--ts-text) !important;
      fill: currentColor !important;
    }

    /* RECOMMENDED VIDEOS */

    ytd-watch-next-secondary-results-renderer #video-title,
    ytd-compact-video-renderer #video-title,
    ytd-compact-video-renderer #video-title-link,
    ytd-compact-video-renderer #channel-name,
    ytd-compact-video-renderer #channel-name a {
      color: var(--ts-accent) !important;
      -webkit-text-fill-color: var(--ts-accent) !important;
    }

    ytd-compact-video-renderer #metadata-line,
    ytd-compact-video-renderer #metadata-line span {
      color: var(--ts-muted) !important;
      -webkit-text-fill-color: var(--ts-muted) !important;
    }

    /* COMMON BUTTONS */

    .yt-spec-button-shape-next--tonal,
    .yt-spec-button-shape-next--mono.yt-spec-button-shape-next--tonal,
    ytd-toggle-button-renderer,
    ytd-button-renderer {
      --yt-spec-button-chip-background: var(--ts-surface-2) !important;
    }

    /* PLAYER PROGRESS */

    .ytp-play-progress,
    .ytp-play-progress.ytp-swatch-background-color,
    .ytp-swatch-background-color,
    .ytp-swatch-background-color-secondary {
      background: var(--ts-accent) !important;
      background-color: var(--ts-accent) !important;
    }

    .ytp-scrubber-button,
    .ytp-scrubber-button.ytp-swatch-background-color {
      background: var(--ts-accent) !important;
      background-color: var(--ts-accent) !important;
      border-color: var(--ts-accent) !important;
    }

    .ytp-progress-bar-container:hover .ytp-play-progress,
    .ytp-progress-bar-container:hover .ytp-scrubber-button,
    .ytp-chapter-hover-container:hover .ytp-play-progress {
      background-color: var(--ts-accent-2) !important;
    }

    /* chip-selected-bg siempre contrasta con texto blanco; el acento no
       (en temas de acento claro el texto seleccionado no se leía). */
    ::selection {
      background: var(--ts-chip-selected-bg) !important;
      color: var(--ts-chip-selected-text) !important;
    }

    /* TEMPEST SWITCHER BUTTON */

    #${CONFIG.buttonId} {
      position: fixed;
      z-index: 2147483646;
      right: var(--ts-button-right);
      bottom: var(--ts-button-bottom);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      min-height: 42px;
      padding: 0 16px;
      border: 1px solid var(--ts-accent) !important;
      border-radius: 999px;
      background: var(--ts-surface) !important;
      color: var(--ts-text) !important;
      -webkit-text-fill-color: var(--ts-text) !important;
      font: 600 13px Roboto, Arial, sans-serif;
      box-shadow:
        0 4px 18px rgba(0,0,0,.22),
        0 0 0 1px rgba(255,255,255,.025);
      cursor: var(--ts-cursor-pointer, pointer);
      user-select: none;
      transition:
        background-color .2s ease,
        border-color .2s ease,
        transform .2s ease,
        box-shadow .2s ease;
    }

    #${CONFIG.buttonId}:hover {
      background: var(--ts-hover) !important;
      box-shadow:
        0 6px 24px rgba(0,0,0,.3),
        0 0 12px var(--ts-glow);
      transform: translateY(-2px);
    }

    #${CONFIG.buttonId}:active {
      transform: scale(.97);
    }

    #${CONFIG.buttonId}:focus-visible {
      outline: 3px solid var(--ts-accent-2) !important;
      outline-offset: 4px;
    }

    #${CONFIG.buttonId}[aria-expanded="true"] {
      border-color: var(--ts-accent-2) !important;
      box-shadow: 0 0 15px var(--ts-glow);
    }

    /* TEMPEST THEME MENU */

    #${CONFIG.menuId} {
      position: fixed;
      z-index: 2147483647;
      right: var(--ts-button-right);
      bottom: calc(var(--ts-button-bottom) + 54px);
      width: 340px;
      max-width: calc(100vw - 32px);
      padding: 14px;
      border: 1px solid var(--ts-border);
      border-radius: 18px;
      background: var(--ts-surface);
      color: var(--ts-text);
      box-shadow:
        0 12px 40px rgba(0,0,0,.32),
        0 0 24px var(--ts-glow);
      font-family: Roboto, Arial, sans-serif;
      opacity: 1;
      transform: translateY(0) scale(1);
      transform-origin: bottom right;
      transition:
        opacity .18s ease,
        transform .18s ease;
    }

    #${CONFIG.menuId}[hidden] {
      display: none !important;
    }

    #${CONFIG.menuId}.ts-menu-closing {
      opacity: 0;
      transform: translateY(8px) scale(.97);
    }

    .ts-menu-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2px 2px 12px;
      border-bottom: 1px solid var(--ts-border);
      margin-bottom: 12px;
    }

    .ts-menu-brand {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .ts-menu-title {
      font-size: 14px;
      font-weight: 700;
      letter-spacing: .3px;
      color: var(--ts-text);
    }

    .ts-menu-subtitle {
      font-size: 11px;
      color: var(--ts-muted);
    }

    .ts-menu-close {
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--ts-border);
      border-radius: 9px;
      background: var(--ts-surface-2);
      color: var(--ts-text);
      font-size: 17px;
      cursor: var(--ts-cursor-pointer, pointer);
    }

    .ts-menu-close:hover {
      background: var(--ts-hover);
    }

    /* Con 26 temas la lista se desplaza dentro del menú. El padding deja
       sitio al contorno de foco y a la animación de hover. */
    .ts-theme-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      max-height: min(520px, calc(100vh - 400px));
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 4px 6px 6px 4px;
      margin: -4px -6px -6px -4px;
      scrollbar-width: thin;
      scrollbar-color: var(--ts-hover) transparent;
    }

    /* Los títulos de serie se quedan fijos arriba mientras se hace scroll
       por sus temas. */
    .ts-theme-series {
      grid-column: 1 / -1;
      position: sticky;
      top: -4px;
      z-index: 2;
      margin: 2px -2px -4px;
      padding: 8px 4px 6px;
      background: var(--ts-surface);
      font-size: 10px;
      font-weight: 700;
      letter-spacing: .6px;
      text-transform: uppercase;
      color: var(--ts-muted);
    }

    /* Los botones usan display:flex, que ignoraría el atributo hidden. */
    .ts-theme-option[hidden],
    .ts-theme-card[hidden],
    .ts-fav-hint[hidden],
    .ts-theme-series[hidden],
    .ts-menu-empty[hidden] {
      display: none !important;
    }

    .ts-menu-search {
      box-sizing: border-box;
      width: 100%;
      height: 34px;
      margin: 0 0 12px;
      padding: 0 12px;
      border: 1px solid var(--ts-border) !important;
      border-radius: 10px;
      background: var(--ts-bg) !important;
      color: var(--ts-text) !important;
      -webkit-text-fill-color: var(--ts-text) !important;
      font: 500 12px Roboto, Arial, sans-serif;
      outline: none;
    }

    .ts-menu-search::placeholder {
      color: var(--ts-muted);
      -webkit-text-fill-color: var(--ts-muted);
      opacity: 1;
    }

    .ts-menu-search:focus {
      border-color: var(--ts-accent) !important;
      box-shadow: 0 0 0 2px var(--ts-glow);
    }

    .ts-menu-empty {
      padding: 18px 4px;
      text-align: center;
      font-size: 12px;
      color: var(--ts-muted);
    }

    .ts-theme-series:first-child {
      margin-top: 0;
    }

    .ts-theme-swatches {
      display: flex;
      gap: 4px;
    }

    .ts-theme-swatch {
      width: 18px;
      height: 6px;
      border-radius: 3px;
      box-shadow: 0 0 0 1px rgba(255,255,255,.12);
    }

    .ts-theme-option {
      position: relative;
      min-width: 0;
      min-height: 52px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      gap: 5px;
      padding: 9px 28px 9px 10px;
      border: 1px solid var(--ts-border);
      border-radius: 12px;
      background: var(--ts-surface-2);
      color: var(--ts-text);
      text-align: left;
      cursor: var(--ts-cursor-pointer, pointer);
      transition:
        background-color .18s ease,
        border-color .18s ease,
        transform .18s ease;
    }

    .ts-theme-option:hover {
      background: var(--ts-hover);
    }

    /* La tarjeta agrupa el tema y su estrella, y es la que se eleva. */
    .ts-theme-card {
      position: relative;
      min-width: 0;
      transition: transform .18s ease;
    }

    .ts-theme-card:hover {
      transform: translateY(-2px);
    }

    .ts-theme-card > .ts-theme-option {
      width: 100%;
      height: 100%;
      box-sizing: border-box;
    }

    .ts-theme-fav {
      position: absolute;
      top: 5px;
      right: 5px;
      z-index: 1;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      border: 0;
      border-radius: 7px;
      background: transparent;
      color: var(--ts-muted);
      font-size: 15px;
      line-height: 1;
      cursor: var(--ts-cursor-pointer, pointer);
      transition: color .15s ease, background-color .15s ease, transform .15s ease;
    }

    .ts-theme-fav:hover {
      color: var(--ts-accent);
      background: var(--ts-hover);
      transform: scale(1.12);
    }

    .ts-theme-fav[aria-pressed="true"] {
      color: var(--ts-accent);
    }

    .ts-fav-title {
      color: var(--ts-accent);
    }

    .ts-fav-hint {
      grid-column: 1 / -1;
      padding: 8px 10px;
      border: 1px dashed var(--ts-border);
      border-radius: 10px;
      font-size: 11px;
      line-height: 1.4;
      color: var(--ts-muted);
    }

    .ts-theme-option:focus-visible {
      outline: 2px solid var(--ts-accent-2);
      outline-offset: 3px;
    }

    .ts-theme-option[aria-checked="true"] {
      border: 1.5px solid var(--ts-accent);
      box-shadow: 0 0 12px var(--ts-glow);
    }

    .ts-theme-option-name {
      display: flex;
      align-items: center;
      gap: 7px;
      max-width: 100%;
      min-width: 0;
      font-size: 12px;
      font-weight: 700;
    }

    .ts-theme-option-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .ts-theme-check {
      position: absolute;
      bottom: 6px;
      right: 9px;
      color: var(--ts-accent);
      font-size: 12px;
      font-weight: 800;
    }

    .ts-menu-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 12px;
      padding-top: 10px;
      border-top: 1px solid var(--ts-border);
      font-size: 10px;
      color: var(--ts-muted);
    }

    .ts-menu-footer strong {
      color: var(--ts-accent);
      font-weight: 600;
    }

    .ts-panel {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px 10px;
      margin-top: 12px;
      padding: 9px 10px;
      border: 1px solid var(--ts-border);
      border-radius: 12px;
      background: var(--ts-bg);
      font-size: 11px;
      color: var(--ts-muted);
    }

    #${CONFIG.menuId}.ts-random-on .ts-random {
      border-color: var(--ts-accent);
      box-shadow: 0 0 10px var(--ts-glow);
    }

    .ts-toggle {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 2px 0;
      border: 0;
      background: none;
      color: var(--ts-text);
      font: 700 12px Roboto, Arial, sans-serif;
      cursor: pointer;
    }

    .ts-toggle:focus-visible,
    .ts-random-amount:focus-visible,
    .ts-random-unit:focus-visible {
      outline: 2px solid var(--ts-accent-2);
      outline-offset: 2px;
    }

    .ts-switch {
      position: relative;
      width: 30px;
      height: 17px;
      border-radius: 999px;
      background: var(--ts-surface-2);
      border: 1px solid var(--ts-border);
      transition: background .18s ease;
    }

    .ts-switch span {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: var(--ts-muted);
      transition: transform .18s ease, background .18s ease;
    }

    .ts-toggle[aria-checked="true"] .ts-switch {
      background: var(--ts-chip-selected-bg);
      border-color: var(--ts-accent);
    }

    .ts-toggle[aria-checked="true"] .ts-switch span {
      background: var(--ts-chip-selected-text);
      transform: translateX(13px);
    }

    .ts-random-every {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .ts-random-amount,
    .ts-random-unit {
      height: 24px;
      border: 1px solid var(--ts-border) !important;
      border-radius: 7px;
      background: var(--ts-surface) !important;
      color: var(--ts-text) !important;
      -webkit-text-fill-color: var(--ts-text) !important;
      font: 600 11px Roboto, Arial, sans-serif;
      color-scheme: dark;
    }

    .ts-random-amount {
      width: 46px;
      padding: 0 4px 0 7px;
    }

    .ts-random-unit {
      width: 46px;
      padding: 0 2px;
    }

    /* @ambient */
    .ts-ambient {
      margin-top: 8px;
    }

    .ts-ambient:has(.ts-toggle[aria-checked="true"]) {
      border-color: var(--ts-accent);
    }

    .ts-icon-button {
      display: grid;
      place-items: center;
      width: 26px;
      height: 26px;
      padding: 0;
      border: 1px solid var(--ts-border);
      border-radius: 8px;
      background: var(--ts-surface);
      color: var(--ts-text);
      font-size: 14px;
      line-height: 1;
      cursor: pointer;
    }

    .ts-icon-button:hover {
      border-color: var(--ts-accent);
      color: var(--ts-accent);
    }

    .ts-icon-button:focus-visible,
    .ts-settings-back:focus-visible,
    .ts-settings-reset:focus-visible,
    .ts-setting-range:focus-visible {
      outline: 2px solid var(--ts-accent-2);
      outline-offset: 2px;
    }

    #${CONFIG.menuId}.ts-view-settings :is(
      .ts-menu-search,
      .ts-theme-grid,
      .ts-menu-empty,
      .ts-random,
      .ts-ambient
    ) {
      display: none !important;
    }

    .ts-settings[hidden] {
      display: none !important;
    }

    .ts-settings-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 10px;
    }

    .ts-settings-back {
      padding: 6px 10px;
      border: 1px solid var(--ts-border);
      border-radius: 9px;
      background: var(--ts-bg);
      color: var(--ts-text);
      font: 600 12px Roboto, Arial, sans-serif;
      cursor: pointer;
    }

    .ts-settings-back:hover {
      border-color: var(--ts-accent);
    }

    .ts-settings-body {
      max-height: min(560px, calc(100vh - 240px));
      overflow-y: auto;
      padding-right: 4px;
      scrollbar-width: thin;
      scrollbar-color: var(--ts-border) transparent;
    }

    .ts-settings-off .ts-setting {
      opacity: .55;
    }

    .ts-settings-section {
      margin: 12px 0 6px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: .08em;
      text-transform: uppercase;
      color: var(--ts-muted);
    }

    .ts-settings-section:first-child {
      margin-top: 0;
    }

    .ts-setting {
      padding: 8px 10px;
      margin-bottom: 6px;
      border: 1px solid var(--ts-border);
      border-radius: 10px;
      background: var(--ts-bg);
    }

    .ts-setting-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      font-size: 12px;
      font-weight: 600;
      color: var(--ts-text);
    }

    .ts-setting-head label {
      cursor: default;
    }

    .ts-setting-value {
      color: var(--ts-accent);
      font-size: 11px;
      font-variant-numeric: tabular-nums;
    }

    .ts-setting-range {
      display: block;
      width: 100%;
      margin: 6px 0 0;
      accent-color: var(--ts-accent);
      cursor: pointer;
    }

    .ts-setting-switch .ts-toggle {
      justify-content: space-between;
      width: 100%;
      font-weight: 600;
    }

    .ts-settings-reset {
      width: 100%;
      margin-top: 6px;
      padding: 8px;
      border: 1px dashed var(--ts-border);
      border-radius: 10px;
      background: transparent;
      color: var(--ts-muted);
      font: 600 12px Roboto, Arial, sans-serif;
      cursor: pointer;
    }

    .ts-settings-reset:hover {
      border-color: var(--ts-accent);
      color: var(--ts-accent);
    }
    /* @end-ambient */

    /* @ambient */
    .ts-ambient-status,
    /* @end-ambient */
    .ts-random-next {
      margin-left: auto;
      font-variant-numeric: tabular-nums;
    }

    #${CONFIG.menuId}.ts-random-on .ts-random-next {
      color: var(--ts-accent);
    }

    .ts-menu-hint {
      opacity: .85;
    }

    @media (prefers-reduced-motion: reduce) {
      #${CONFIG.buttonId},
      #${CONFIG.menuId},
      .ts-theme-option,
      .ts-theme-card,
      .ts-theme-fav {
        transition: none !important;
        animation: none !important;
        transform: none !important;
      }

      .ts-switch,
      .ts-switch span {
        transition: none !important;
      }
    }

    @media (max-width: 480px) {
      #${CONFIG.buttonId} {
        right: 12px;
        bottom: 12px;
      }

      #${CONFIG.menuId} {
        right: 12px;
        bottom: 64px;
      }
    }
  `;

  /* =========================
     THEME VARIABLES
     ========================= */

  function rememberOriginalVariables() {
    const root = document.documentElement;

    CSS_VARIABLES.forEach(name => {
      if (originalVariables.has(name)) return;

      originalVariables.set(name, {
        value: root.style.getPropertyValue(name),
        priority: root.style.getPropertyPriority(name)
      });
    });
  }

  function setThemeVariables(themeName) {
    const theme = THEMES[themeName];
    if (!theme) return;

    const root = document.documentElement;

    const variables = {
      '--ts-bg': theme.bg,
      '--ts-surface': theme.surface,
      '--ts-surface-2': theme.surface2,
      '--ts-hover': theme.hover,
      '--ts-border': theme.border,
      '--ts-text': theme.text,
      '--ts-muted': theme.muted,
      '--ts-accent': theme.accent,
      '--ts-accent-2': theme.accent2,
      '--ts-chip-bg': theme.chipBg,
      '--ts-chip-text': theme.chipText,
      '--ts-chip-selected-bg': theme.chipSelectedBg,
      '--ts-chip-selected-text': theme.chipSelectedText,
      '--ts-glow': theme.accent + '35',
      '--ts-button-right': CONFIG.buttonOffset.right,
      '--ts-button-bottom': CONFIG.buttonOffset.bottom,
      ...getCursorVariables(theme)
    };

    Object.entries(variables).forEach(([name, value]) => {
      root.style.setProperty(name, value);
    });
  }

  /* =========================
     STYLE INSTALLATION
     ========================= */

  function installStyle() {
    styleElement = document.getElementById(CONFIG.styleId);

    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = CONFIG.styleId;
      styleElement.textContent = STATIC_CSS;
      document.documentElement.appendChild(styleElement);
      ownsStyle = true;
    }
  }

  /* =========================
     THEME SELECTION & CYCLING
     ========================= */

  // source: 'user' (menú, N, B) o 'random' (temporizador). Un cambio del
  // temporizador no cierra el menú si está abierto.
  function selectTheme(name, source = 'user', remember = true) {
    if (!Object.prototype.hasOwnProperty.call(THEMES, name)) {
      return;
    }

    if (remember && name !== currentTheme) {
      history.push(currentTheme);
      if (history.length > 50) history.shift();
    }

    currentTheme = name;
    setThemeVariables(name);
    saveTheme(name);
    updateButton();
    updateMenu();

    // Un cambio manual con el aleatorizador activo reinicia la cuenta.
    if (source === 'user' && random.on) {
      scheduleRandom(true);
    }

    if (source === 'user' && CONFIG.closeOnSelect) {
      closeMenu(true);
    }
  }

  function getCycleList() {
    const favoriteNames = getFavoriteNames();

    return CONFIG.shortcutCyclesFavorites && favoriteNames.length >= 2
      ? favoriteNames
      : THEME_NAMES;
  }

  function cycleTheme() {
    const list = getCycleList();
    // Si el tema actual no está en la lista (no es favorito), empieza por
    // el primero.
    const nextIndex = (list.indexOf(currentTheme) + 1) % list.length;
    selectTheme(list[nextIndex]);
  }

  // B: con el aleatorizador activo vuelve al tema anterior del historial;
  // en modo manual retrocede en el mismo orden que recorre N.
  function previousTheme() {
    if (random.on) {
      while (history.length) {
        const previous = history.pop();

        if (previous !== currentTheme) {
          selectTheme(previous, 'user', false);
          return;
        }
      }
    }

    const list = getCycleList();
    const index = list.indexOf(currentTheme);
    const previousIndex = index === -1
      ? list.length - 1
      : (index - 1 + list.length) % list.length;

    selectTheme(list[previousIndex]);
  }

  /* =========================
     RANDOMIZER
     ========================= */

  // "Bolsa" barajada: no repite un tema hasta haber pasado por todos.
  function nextRandomName() {
    const list = getCycleList().filter(name => name !== currentTheme);
    if (!list.length) return null;

    shuffleBag = shuffleBag.filter(name => list.includes(name));

    if (!shuffleBag.length) {
      shuffleBag = list.slice();

      for (let i = shuffleBag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffleBag[i], shuffleBag[j]] = [shuffleBag[j], shuffleBag[i]];
      }
    }

    return shuffleBag.pop();
  }

  function clearRandomTimer() {
    if (randomTimer !== null) {
      clearTimeout(randomTimer);
      randomTimer = null;
    }
  }

  // restart = true empieza una cuenta nueva y la guarda para las demás
  // pestañas; false solo reprograma con el nextAt que ya hay.
  function scheduleRandom(restart) {
    clearRandomTimer();

    if (destroyed || !random.on) {
      updateRandomUI();
      return;
    }

    if (restart || !random.nextAt) {
      random.nextAt = Date.now() + random.minutes * 60000;
      saveRandom();
    }

    // setTimeout no admite más de ~24,8 días; con 24 h como máximo no
    // hay problema, pero el tope evita sorpresas con datos editados a mano.
    const delay = Math.min(Math.max(0, random.nextAt - Date.now()), 2147483000);
    randomTimer = setTimeout(handleRandomTick, delay);
    updateRandomUI();
  }

  function handleRandomTick() {
    randomTimer = null;
    if (destroyed || !random.on) return;

    // Otra pestaña ya cambió el tema y movió la hora: solo reprogramar.
    const stored = readRandom();

    if (stored.on && stored.nextAt > Date.now() + 1000) {
      random = stored;
      scheduleRandom(false);
      return;
    }

    const name = nextRandomName();
    if (name) selectTheme(name, 'random');

    scheduleRandom(true);
  }

  function setRandom(on) {
    if (!CONFIG.randomizer.available) return;

    random.on = Boolean(on);
    random.nextAt = 0;
    shuffleBag = [];

    if (random.on) {
      scheduleRandom(true);
    } else {
      clearRandomTimer();
      saveRandom();
      updateRandomUI();
    }

    updateButton();
  }

  function setRandomMinutes(minutes) {
    random.minutes = clampMinutes(minutes);

    if (random.on) {
      scheduleRandom(true);
    } else {
      saveRandom();
      updateRandomUI();
    }
  }

  function formatCountdown(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    const pad = value => String(value).padStart(2, '0');

    return hours
      ? `${hours}:${pad(minutes)}:${pad(seconds)}`
      : `${minutes}:${pad(seconds)}`;
  }

  // Valor y unidad que se muestran en el menú: 90 min → "90 min",
  // 120 min → "2 h".
  function splitMinutes(minutes) {
    return minutes >= 60 && minutes % 60 === 0
      ? { value: minutes / 60, unit: 'h' }
      : { value: minutes, unit: 'min' };
  }

  function updateRandomUI() {
    if (!menu) return;

    const toggle = menu.querySelector('.ts-random-toggle');
    if (!toggle) return;

    toggle.setAttribute('aria-checked', String(random.on));
    menu.classList.toggle('ts-random-on', random.on);

    const amount = menu.querySelector('.ts-random-amount');
    const unit = menu.querySelector('.ts-random-unit');
    const shown = splitMinutes(random.minutes);

    if (amount && document.activeElement !== amount) amount.value = String(shown.value);
    if (unit && document.activeElement !== unit) unit.value = shown.unit;

    const next = menu.querySelector('.ts-random-next');

    if (next) {
      next.textContent = random.on && random.nextAt
        ? `⏱ ${formatCountdown(random.nextAt - Date.now())}`
        : '';
      next.title = random.on ? 'Tiempo para el próximo tema' : '';
    }
  }

  function readRandomInputs() {
    const amount = menu.querySelector('.ts-random-amount');
    const unit = menu.querySelector('.ts-random-unit');
    const value = Number(amount.value);

    if (!Number.isFinite(value) || value <= 0) {
      updateRandomUI();
      return;
    }

    setRandomMinutes(unit.value === 'h' ? value * 60 : value);
  }

  function startCountdown() {
    stopCountdown();
    updateRandomUI();
    countdownTimer = setInterval(updateRandomUI, 1000);
  }

  function stopCountdown() {
    if (countdownTimer !== null) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  // Texto + interruptor. Se arma nodo a nodo: la página exige "Trusted
  // Types" y bloquea cualquier asignación de HTML como texto (innerHTML).
  function createSwitchContent(text) {
    const label = document.createElement('span');
    label.className = 'ts-random-label';
    label.textContent = text;

    const track = document.createElement('span');
    track.className = 'ts-switch';
    track.setAttribute('aria-hidden', 'true');
    track.appendChild(document.createElement('span'));

    return [label, track];
  }

  function createRandomPanel() {
    const panel = document.createElement('div');
    panel.className = 'ts-panel ts-random';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'ts-toggle ts-random-toggle';
    toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-checked', 'false');
    toggle.title = 'Aleatorio (R)';
    toggle.append(...createSwitchContent('🎲 Aleatorio'));
    toggle.addEventListener('click', () => setRandom(!random.on));

    const every = document.createElement('label');
    every.className = 'ts-random-every';

    const word = document.createElement('span');
    word.textContent = 'cada';

    const amount = document.createElement('input');
    amount.type = 'number';
    amount.className = 'ts-random-amount';
    amount.min = '1';
    amount.max = '1440';
    amount.step = '1';
    amount.inputMode = 'numeric';
    amount.setAttribute('aria-label', 'Intervalo del aleatorizador');

    const unit = document.createElement('select');
    unit.className = 'ts-random-unit';
    unit.setAttribute('aria-label', 'Unidad del intervalo');
    unit.append(new Option('min', 'min'), new Option('h', 'h'));

    amount.addEventListener('change', readRandomInputs);
    unit.addEventListener('change', readRandomInputs);

    every.append(word, amount, unit);

    const next = document.createElement('span');
    next.className = 'ts-random-next';
    next.setAttribute('aria-live', 'off');

    panel.append(toggle, every, next);
    return panel;
  }

  function toggleFavorite(name) {
    if (!Object.prototype.hasOwnProperty.call(THEMES, name)) return;

    if (favorites.has(name)) {
      favorites.delete(name);
    } else {
      favorites.add(name);
    }

    saveFavorites();
    refreshThemeGrid(name);
  }

  /* @ambient */
  /* =========================
     AMBIENT GLOW
     ========================= */

  // Cómo funciona: un <canvas> diminuto (64 px de ancho) recibe cada
  // fotograma del video. El navegador lo estira al tamaño del reproductor,
  // algo más grande, y lo difumina y ajusta con filtros CSS. La capa es
  // fija, va detrás de toda la página (z-index -1) y la página del video ya
  // tiene los fondos transparentes, así que la luz asoma alrededor.
  // Solo se dibuja mientras el video avanza; en pausa apenas gasta.

  // La luz se pinta en varias capas del mismo fotograma, cada una más grande
  // y más difuminada: así se degrada suave desde el borde del video en vez
  // de verse como un rectángulo borroso.
  // La luz son varias "capas" del mismo fotograma, cada una más grande y más
  // difuminada, que se funden en un degradado suave desde el borde del video.
  // Todo se pinta en un lienzo PEQUEÑO (unos 200 px de ancho) con el
  // difuminado de canvas, y el navegador solo lo estira a pantalla: estirar
  // una imagen ya borrosa no se nota y es casi gratis. Difuminar con CSS
  // a tamaño de pantalla costaba muchísimo más en cada fotograma.
  //
  // size: fracción del "Tamaño" que sobresale cada capa (con 5 capas:
  // 1, 0.68, 0.42, 0.22, 0.06). Menos capas = degradado algo menos fino.
  function getAmbientLevels(count) {
    return Array.from({ length: count }, (_, index) => ({
      size: index === 0 ? 1 : Math.max(0.04, Math.pow(1 - index / count, 1.45)),
      opacity: index === 0 ? 1 : Math.max(0.35, 0.65 - index * 0.06)
    }));
  }

  let AMBIENT_LEVELS = getAmbientLevels(5);

  const AMBIENT_OUTPUT_WIDTH = 200;

  let ambientLayer = null;
  let ambientCanvas = null;   // Fotograma de 64 px (no se muestra)
  let ambientContext = null;
  let ambientOutput = null;   // Lienzo visible con la luz ya compuesta
  let ambientOutputContext = null;
  let ambientGeometry = null; // Dónde va cada capa dentro del lienzo visible
  let ambientDirty = true;    // Hay que recomponer aunque no cambie el video
  let ambientVideo = null;
  let ambientFrame = null;
  let ambientLastDraw = 0;
  let ambientLastTime = -1;
  let ambientSettle = 0;
  let ambientRect = '';
  let ambientAdjust = '';

  // Franjas negras: se miden en un lienzo aparte, de vez en cuando.
  let barCanvas = null;
  let barContext = null;
  let barLastCheck = 0;
  let barCrop = { x: 0, y: 0 };
  let barDetectionBroken = false;

  function getWatchFlexy() {
    return document.querySelector('ytd-watch-flexy:not([hidden])');
  }

  function findAmbientVideo() {
    if (isFullscreen()) return null;

    const flexy = getWatchFlexy();
    if (!flexy) return null;

    const theater = flexy.hasAttribute('theater');
    if (theater ? !ambient.inTheater : !ambient.inDefault) return null;

    return flexy.querySelector('#movie_player video');
  }

  function applyAmbientStyle() {
    const root = document.documentElement;

    if (AMBIENT_LEVELS.length !== ambient.layers) {
      AMBIENT_LEVELS = getAmbientLevels(ambient.layers);
    }

    root.style.setProperty('--ts-ambient-video-shadow', String(ambient.videoShadow / 100));
    root.style.setProperty('--ts-ambient-text-shadow', String(ambient.textShadow / 100));
    // La opacidad va en una variable: la capa la usa al terminar el fundido.
    root.style.setProperty('--ts-ambient-intensity', String(ambient.intensity / 100));

    ambientAdjust =
      `brightness(${ambient.brightness / 100}) ` +
      `contrast(${ambient.contrast / 100}) ` +
      `saturate(${ambient.saturation / 100})`;

    // Tamaño, difuminado y color cambian la composición: recolocar y repintar.
    ambientRect = '';
    ambientDirty = true;
  }

  function createAmbientLayer() {
    if (ambientLayer && ambientLayer.isConnected) return true;
    if (!document.body) return false;

    document.getElementById('ts-ambient-layer')?.remove();

    ambientLayer = document.createElement('div');
    ambientLayer.id = 'ts-ambient-layer';
    ambientLayer.setAttribute('aria-hidden', 'true');

    ambientCanvas = document.createElement('canvas');
    ambientCanvas.width = 64;
    ambientCanvas.height = 36;
    ambientContext = ambientCanvas.getContext('2d', { alpha: false });

    ambientOutput = document.createElement('canvas');
    ambientOutput.width = AMBIENT_OUTPUT_WIDTH;
    ambientOutput.height = 120;
    ambientOutputContext = ambientOutput.getContext('2d');

    ambientLayer.appendChild(ambientOutput);
    document.body.prepend(ambientLayer);
    applyAmbientStyle();
    return true;
  }

  function removeAmbientLayer() {
    if (ambientLayer) ambientLayer.remove();

    ambientLayer = null;
    ambientCanvas = null;
    ambientContext = null;
    ambientOutput = null;
    ambientOutputContext = null;
    ambientGeometry = null;
    ambientRect = '';
  }

  function resetAmbientVideoState() {
    ambientLastTime = -1;
    ambientSettle = 0;
    ambientRect = '';
    ambientDirty = true;
    barCrop = { x: 0, y: 0 };
    barLastCheck = 0;
  }

  function stopAmbientLoop() {
    if (ambientFrame !== null) {
      cancelAnimationFrame(ambientFrame);
      ambientFrame = null;
    }

    ambientVideo = null;
    resetAmbientVideoState();
    document.documentElement.classList.remove('ts-ambient-active');

    if (ambientLayer) {
      ambientLayer.hidden = true;
      ambientLayer.classList.remove('ts-ambient-ready');
    }
  }

  // Calcula dónde va cada capa. El lienzo visible cubre la capa más grande
  // más un margen para que su difuminado se apague sin cortarse.
  function positionAmbient(video) {
    const rect = video.getBoundingClientRect();

    if (rect.width < 80 || rect.height < 45) {
      ambientLayer.hidden = true;
      return false;
    }

    const key = `${rect.left}|${rect.top}|${rect.width}|${rect.height}`;

    if (key !== ambientRect) {
      ambientRect = key;

      const extra = ambient.spread / 100 - 1;
      const strength = ambient.blur / 60; // 60 px = difuminado normal

      const layers = AMBIENT_LEVELS.map(level => {
        const scale = 1 + extra * level.size;
        const width = rect.width * scale;
        const height = rect.height * scale;
        // Lo que sobresale esta capa por cada lado, en px de pantalla.
        const overhang = Math.min(width - rect.width, height - rect.height) / 2;

        return {
          left: rect.left - (width - rect.width) / 2,
          top: rect.top - (height - rect.height) / 2,
          width,
          height,
          blur: Math.max(6, overhang * 0.9 + 12) * strength,
          opacity: level.opacity
        };
      });

      const outer = layers[0];
      const margin = Math.max(...layers.map(layer => layer.blur)) * 2.5 + 8;
      const screen = {
        left: outer.left - margin,
        top: outer.top - margin,
        width: outer.width + margin * 2,
        height: outer.height + margin * 2
      };
      const k = AMBIENT_OUTPUT_WIDTH / screen.width;
      const outputHeight = Math.max(16, Math.round(screen.height * k));

      if (ambientOutput.height !== outputHeight) ambientOutput.height = outputHeight;

      Object.assign(ambientOutput.style, {
        left: `${screen.left}px`,
        top: `${screen.top}px`,
        width: `${screen.width}px`,
        height: `${screen.height}px`
      });

      ambientGeometry = layers.map(layer => ({
        x: (layer.left - screen.left) * k,
        y: (layer.top - screen.top) * k,
        width: layer.width * k,
        height: layer.height * k,
        blur: layer.blur * k,
        opacity: layer.opacity
      }));

      ambientDirty = true;
    }

    ambientLayer.hidden = false;
    return true;
  }

  // Funde las capas en el lienzo visible, de la más grande a la más pequeña.
  function composeAmbient() {
    if (!ambientGeometry || !ambientOutputContext) return;

    const context = ambientOutputContext;
    context.clearRect(0, 0, ambientOutput.width, ambientOutput.height);

    ambientGeometry.forEach(layer => {
      context.filter = `blur(${layer.blur.toFixed(2)}px) ${ambientAdjust}`;
      context.globalAlpha = layer.opacity;
      context.drawImage(ambientCanvas, layer.x, layer.y, layer.width, layer.height);
    });

    context.filter = 'none';
    context.globalAlpha = 1;
    ambientDirty = false;
  }

  // Cuenta filas (o columnas) casi negras desde cada borde. Se usa la menor
  // de las dos (arriba/abajo, izquierda/derecha): las franjas son simétricas
  // y así una escena oscura en un solo lado no recorta la imagen.
  function detectBars(video) {
    if (barDetectionBroken) return;

    if (!barCanvas) {
      barCanvas = document.createElement('canvas');
      barContext = barCanvas.getContext('2d', { willReadFrequently: true });
    }

    const width = 64;
    const height = Math.max(8, Math.round(width * video.videoHeight / video.videoWidth));

    if (barCanvas.width !== width) barCanvas.width = width;
    if (barCanvas.height !== height) barCanvas.height = height;

    let pixels;

    try {
      barContext.drawImage(video, 0, 0, width, height);
      pixels = barContext.getImageData(0, 0, width, height).data;
    } catch {
      // Si el navegador no deja leer el video, no se recorta nada.
      barDetectionBroken = true;
      return;
    }

    const isDark = (x, y) => {
      const i = (y * width + x) * 4;
      return pixels[i] + pixels[i + 1] + pixels[i + 2] < 3 * 26;
    };

    const rowDark = y => {
      for (let x = 0; x < width; x++) if (!isDark(x, y)) return false;
      return true;
    };

    const columnDark = x => {
      for (let y = 0; y < height; y++) if (!isDark(x, y)) return false;
      return true;
    };

    let top = 0;
    while (top < height / 2 && rowDark(top)) top++;
    let bottom = 0;
    while (bottom < height / 2 && rowDark(height - 1 - bottom)) bottom++;
    let left = 0;
    while (left < width / 2 && columnDark(left)) left++;
    let right = 0;
    while (right < width / 2 && columnDark(width - 1 - right)) right++;

    const rows = Math.min(top, bottom);
    const columns = Math.min(left, right);

    // Una pantalla casi negra (fundidos, créditos) no cambia el recorte.
    if (rows >= height * 0.4 || columns >= width * 0.4) return;

    barCrop = { x: columns / width, y: rows / height };
  }

  function drawAmbient(video, now) {
    if (video.readyState < 2 || !video.videoWidth) return;

    const changed = video.currentTime !== ambientLastTime;

    // Con suavizado, tras una pausa se dibujan unos fotogramas más para que
    // la mezcla termine de asentarse; después, nada.
    if (changed) {
      ambientSettle = 20;
    } else if (ambientSettle <= 0) {
      // Video quieto: solo se recompone si cambió el tamaño o un ajuste.
      if (ambientDirty && ambientLastTime !== -1) composeAmbient();
      return;
    }

    if (now - ambientLastDraw < 1000 / ambient.fps) return;
    if (!changed) ambientSettle--;

    if (ambient.cropBars && changed && now - barLastCheck > 700) {
      barLastCheck = now;
      detectBars(video);
    }

    const crop = ambient.cropBars ? barCrop : { x: 0, y: 0 };
    const sx = video.videoWidth * crop.x;
    const sy = video.videoHeight * crop.y;
    const sw = video.videoWidth - sx * 2;
    const sh = video.videoHeight - sy * 2;
    const height = Math.max(8, Math.round(64 * sh / sw));
    const first = ambientLastTime === -1;

    if (ambientCanvas.height !== height) ambientCanvas.height = height;

    try {
      // Mezclar con lo anterior suaviza los cambios bruscos de color.
      ambientContext.globalAlpha = first || ambient.smoothing === 0
        ? 1
        : 1 - ambient.smoothing / 100;
      ambientContext.drawImage(video, sx, sy, sw, sh, 0, 0, ambientCanvas.width, ambientCanvas.height);
      ambientContext.globalAlpha = 1;
      composeAmbient();

      ambientLastDraw = now;
      ambientLastTime = video.currentTime;

      // Aparece con un fundido solo cuando ya hay imagen.
      if (first) {
        requestAnimationFrame(() => {
          if (ambientLayer) ambientLayer.classList.add('ts-ambient-ready');
        });
      }
    } catch {
      // Videos protegidos u otros casos raros: la luz se queda como estaba.
    }
  }

  function ambientTick(now) {
    ambientFrame = null;

    if (destroyed || !ambient.on) return;

    const video = findAmbientVideo();

    if (!video) {
      stopAmbientLoop();
      return;
    }

    if (video !== ambientVideo) {
      ambientVideo = video;
      resetAmbientVideoState();
    }

    if (positionAmbient(video)) {
      document.documentElement.classList.add('ts-ambient-active');
      drawAmbient(video, now);
    }

    ambientFrame = requestAnimationFrame(ambientTick);
  }

  // Se llama al iniciar, al navegar, al cambiar la pantalla completa y al
  // tocar el menú: decide si la luz debe estar encendida.
  function updateAmbient() {
    if (destroyed) return;

    if (!ambient.on || !CONFIG.ambientLights.enabled) {
      stopAmbientLoop();
      removeAmbientLayer();
      return;
    }

    const video = findAmbientVideo();

    if (!video) {
      stopAmbientLoop();
      return;
    }

    if (!createAmbientLayer()) return;

    if (ambientVideo !== video) {
      ambientVideo = video;
      resetAmbientVideoState();
    }

    if (ambientFrame === null) {
      ambientFrame = requestAnimationFrame(ambientTick);
    }
  }

  // Al llegar a un video el reproductor puede tardar en aparecer: se mira
  // unas cuantas veces más antes de rendirse.
  let ambientCheckTimer = null;

  function scheduleAmbientCheck(attempt = 0) {
    if (ambientCheckTimer !== null) clearTimeout(ambientCheckTimer);
    ambientCheckTimer = null;

    updateAmbient();

    if (!ambient.on || ambientVideo || attempt >= 8 || destroyed) return;

    ambientCheckTimer = setTimeout(() => {
      ambientCheckTimer = null;
      scheduleAmbientCheck(attempt + 1);
    }, 500);
  }

  function setAmbient(on) {
    if (!CONFIG.ambientGlow.available) return;

    ambient.on = Boolean(on);
    saveAmbient();
    scheduleAmbientCheck();
    updateAmbientUI();
  }

  // Cambia uno o varios ajustes. save = false mientras se arrastra un
  // control (vista previa en vivo); se guarda al soltarlo.
  function setAmbientOptions(changes, save = true) {
    ambient = parseAmbient(JSON.stringify({ ...ambient, ...changes }));
    applyAmbientStyle();
    if (save) saveAmbient();
    scheduleAmbientCheck();
    updateAmbientUI();
  }

  function resetAmbientOptions() {
    setAmbientOptions({ ...CONFIG.ambientGlow.defaults });
  }

  function formatAmbientValue(setting, value) {
    return `${value}${setting.unit}`;
  }

  function updateAmbientUI() {
    if (!menu) return;

    menu.querySelectorAll('.ts-ambient-toggle').forEach(toggle => {
      toggle.setAttribute('aria-checked', String(ambient.on));
    });

    const status = menu.querySelector('.ts-ambient-status');

    if (status) {
      status.textContent = !ambient.on
        ? 'Apagada'
        : (findAmbientVideo() ? 'En este video' : 'En los videos');
    }

    menu.querySelectorAll('[data-ambient-key]').forEach(control => {
      const key = control.dataset.ambientKey;
      const setting = AMBIENT_SETTINGS.find(item => item.key === key);
      if (!setting) return;

      if (setting.toggle) {
        control.setAttribute('aria-checked', String(ambient[key]));
        return;
      }

      if (document.activeElement !== control) control.value = String(ambient[key]);

      const output = control.closest('.ts-setting')?.querySelector('.ts-setting-value');
      if (output) output.textContent = formatAmbientValue(setting, ambient[key]);
    });

    menu.querySelectorAll('.ts-settings-body').forEach(body => {
      body.classList.toggle('ts-settings-off', !ambient.on);
    });
  }

  function createAmbientPanel() {
    const panel = document.createElement('div');
    panel.className = 'ts-panel ts-ambient';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'ts-toggle ts-ambient-toggle';
    toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-checked', 'false');
    toggle.title = 'El color del video se derrama alrededor del reproductor';
    toggle.append(...createSwitchContent('✨ Luz ambiental'));
    toggle.addEventListener('click', () => setAmbient(!ambient.on));

    const status = document.createElement('span');
    status.className = 'ts-ambient-status';

    const gear = document.createElement('button');
    gear.type = 'button';
    gear.className = 'ts-icon-button ts-ambient-gear';
    gear.textContent = '⚙';
    gear.title = 'Ajustes de la luz ambiental';
    gear.setAttribute('aria-label', 'Ajustes de la luz ambiental');
    gear.addEventListener('click', openAmbientSettings);

    panel.append(toggle, status, gear);
    return panel;
  }

  function createSettingRow(setting) {
    const row = document.createElement('div');
    row.className = 'ts-setting';

    if (setting.toggle) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'ts-toggle ts-setting-toggle';
      toggle.setAttribute('role', 'switch');
      toggle.dataset.ambientKey = setting.key;
      toggle.append(...createSwitchContent(setting.label));
      toggle.addEventListener('click', () => {
        setAmbientOptions({ [setting.key]: !ambient[setting.key] });
      });

      row.classList.add('ts-setting-switch');
      row.appendChild(toggle);
      return row;
    }

    const id = `ts-ambient-${setting.key}`;

    const head = document.createElement('div');
    head.className = 'ts-setting-head';

    const label = document.createElement('label');
    label.htmlFor = id;
    label.textContent = setting.label;

    const value = document.createElement('span');
    value.className = 'ts-setting-value';

    head.append(label, value);

    const range = document.createElement('input');
    range.type = 'range';
    range.id = id;
    range.className = 'ts-setting-range';
    range.min = String(setting.min);
    range.max = String(setting.max);
    range.step = String(setting.step);
    range.dataset.ambientKey = setting.key;

    range.addEventListener('input', () => {
      setAmbientOptions({ [setting.key]: Number(range.value) }, false);
    });
    range.addEventListener('change', () => {
      setAmbientOptions({ [setting.key]: Number(range.value) });
    });

    row.append(head, range);
    return row;
  }

  function createAmbientSettings() {
    const view = document.createElement('div');
    view.className = 'ts-settings';
    view.hidden = true;

    const top = document.createElement('div');
    top.className = 'ts-settings-top';

    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'ts-settings-back';
    back.textContent = '← Temas';
    back.addEventListener('click', () => closeAmbientSettings(true));

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'ts-toggle ts-ambient-toggle';
    toggle.setAttribute('role', 'switch');
    toggle.append(...createSwitchContent('✨ Luz ambiental'));
    toggle.addEventListener('click', () => setAmbient(!ambient.on));

    top.append(back, toggle);

    const body = document.createElement('div');
    body.className = 'ts-settings-body';

    AMBIENT_SETTINGS.forEach(setting => {
      if (setting.section) {
        const title = document.createElement('div');
        title.className = 'ts-settings-section';
        title.textContent = setting.section;
        body.appendChild(title);
        return;
      }

      body.appendChild(createSettingRow(setting));
    });

    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'ts-settings-reset';
    reset.textContent = 'Restablecer valores';
    reset.addEventListener('click', resetAmbientOptions);

    body.appendChild(reset);
    view.append(top, body);
    return view;
  }

  function isAmbientSettingsOpen() {
    return Boolean(menu && menu.classList.contains('ts-view-settings'));
  }

  function openAmbientSettings() {
    if (!menu) return;

    const view = menu.querySelector('.ts-settings');
    if (!view) return;

    menu.classList.add('ts-view-settings');
    view.hidden = false;
    updateAmbientUI();

    const back = view.querySelector('.ts-settings-back');
    if (back) back.focus();
  }

  function closeAmbientSettings(returnFocus = false) {
    if (!menu) return;

    const view = menu.querySelector('.ts-settings');
    menu.classList.remove('ts-view-settings');
    if (view) view.hidden = true;

    if (returnFocus) {
      const gear = menu.querySelector('.ts-ambient-gear');
      if (gear) gear.focus();
    }
  }
  /* @end-ambient */

  /* =========================
     BUTTON
     ========================= */

  function createButton() {
    // Un botón huérfano (p. ej. de una versión anterior) no tiene nuestros
    // listeners: se reemplaza en vez de adoptarlo.
    const stale = document.getElementById(CONFIG.buttonId);
    if (stale) stale.remove();

    button = document.createElement('button');
    button.id = CONFIG.buttonId;
    button.type = 'button';

    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', CONFIG.menuId);

    button.addEventListener('click', toggleMenu);
    document.body.appendChild(button);
  }

  function updateButton() {
    if (!button) return;

    const theme = THEMES[currentTheme];

    const dice = random.on ? '🎲 ' : '';
    button.textContent = `${dice}${theme.icon} ${currentTheme}  ▾`;
    button.title = random.on
      ? `Tempest Switcher: ${currentTheme} · aleatorio cada ${splitMinutes(random.minutes).value} ${splitMinutes(random.minutes).unit} (R para detener)`
      : `Tempest Switcher: ${currentTheme} (N siguiente · B anterior · R aleatorio)`;

    button.setAttribute(
      'aria-label',
      `Tema actual: ${currentTheme}. Abrir selector de temas.`
    );
  }

  /* =========================
     MENU
     ========================= */

  function createMenu() {
    const stale = document.getElementById(CONFIG.menuId);
    if (stale) stale.remove();

    menu = document.createElement('div');
    menu.id = CONFIG.menuId;
    menu.hidden = true;

    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-label', 'Seleccionar tema');

    const header = document.createElement('div');
    header.className = 'ts-menu-header';

    const brand = document.createElement('div');
    brand.className = 'ts-menu-brand';

    const title = document.createElement('div');
    title.className = 'ts-menu-title';
    title.textContent = 'TEMPEST SWITCHER';

    const subtitle = document.createElement('div');
    subtitle.className = 'ts-menu-subtitle';
    subtitle.textContent = 'Selecciona tu universo';

    brand.append(title, subtitle);

    const closeButton = document.createElement('button');
    closeButton.className = 'ts-menu-close';
    closeButton.type = 'button';
    closeButton.textContent = '×';
    closeButton.setAttribute('aria-label', 'Cerrar selector');

    closeButton.addEventListener('click', () => closeMenu(true));

    header.append(brand, closeButton);

    const grid = document.createElement('div');
    grid.className = 'ts-theme-grid';
    grid.setAttribute('role', 'radiogroup');
    grid.setAttribute('aria-label', 'Temas disponibles');

    renderThemeGrid(grid);

    const footer = document.createElement('div');
    footer.className = 'ts-menu-footer';

    const version = document.createElement('span');
    version.textContent = `TEMPEST V${VERSION}${EDITION}`;

    const active = document.createElement('strong');
    active.className = 'ts-menu-active';

    const hint = document.createElement('span');
    hint.className = 'ts-menu-hint';
    hint.textContent = CONFIG.randomizer.available
      ? 'N/B tema · R azar · F fav'
      : 'N/B tema · F favorito';

    footer.append(version, hint, active);

    const search = document.createElement('input');
    search.type = 'search';
    search.className = 'ts-menu-search';
    search.placeholder = 'Buscar personaje o serie…';
    search.autocomplete = 'off';
    search.spellcheck = false;
    search.setAttribute('aria-label', 'Buscar tema');
    search.addEventListener('input', () => filterThemes(search.value));

    const empty = document.createElement('div');
    empty.className = 'ts-menu-empty';
    empty.textContent = 'Ningún tema coincide.';
    empty.hidden = true;

    menu.append(header, search, grid, empty);
    if (CONFIG.randomizer.available) menu.append(createRandomPanel());
    /* @ambient */
    if (CONFIG.ambientGlow.available && CONFIG.ambientLights.enabled) {
      menu.append(createAmbientPanel(), createAmbientSettings());
    }
    /* @end-ambient */
    menu.append(footer);
    menu.addEventListener('click', handleMenuClick);

    document.body.appendChild(menu);
    updateMenu();
    updateRandomUI();
    /* @ambient */
    updateAmbientUI();
    /* @end-ambient */
  }

  function handleMenuClick(event) {
    const favButton = event.target.closest('[data-fav]');

    if (favButton && menu.contains(favButton)) {
      toggleFavorite(favButton.dataset.fav);
      return;
    }

    const option = event.target.closest('[data-theme]');

    if (!option || !menu.contains(option)) return;

    selectTheme(option.dataset.theme);
  }

  // Una tarjeta = botón del tema + botón de estrella. Van separados porque
  // un botón no puede ir dentro de otro.
  function createThemeCard(name, isFavoriteCopy) {
    const theme = THEMES[name];
    const isFavorite = favorites.has(name);

    const card = document.createElement('div');
    card.className = 'ts-theme-card' + (isFavoriteCopy ? ' ts-fav-copy' : '');
    card.dataset.card = name;

    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'ts-theme-option';
    option.dataset.theme = name;
    option.setAttribute('role', 'radio');

    const optionName = document.createElement('span');
    optionName.className = 'ts-theme-option-name';

    const icon = document.createElement('span');
    icon.textContent = theme.icon;

    const label = document.createElement('span');
    label.className = 'ts-theme-option-label';
    label.textContent = name;

    optionName.append(icon, label);

    // Vista previa: fondo, color principal y secundario del tema.
    const swatches = document.createElement('span');
    swatches.className = 'ts-theme-swatches';
    swatches.setAttribute('aria-hidden', 'true');

    [theme.bg, theme.accent, theme.accent2].forEach(color => {
      const swatch = document.createElement('span');
      swatch.className = 'ts-theme-swatch';
      swatch.style.background = color;
      swatches.appendChild(swatch);
    });

    if (theme.series) {
      option.setAttribute('aria-label', `${name} (${theme.series})`);
    }

    const check = document.createElement('span');
    check.className = 'ts-theme-check';
    check.textContent = '✓';
    check.setAttribute('aria-hidden', 'true');

    option.append(optionName, swatches, check);

    const fav = document.createElement('button');
    fav.type = 'button';
    fav.className = 'ts-theme-fav';
    fav.dataset.fav = name;
    fav.tabIndex = -1; // Con teclado se usa la tecla F sobre el tema.
    fav.textContent = isFavorite ? '★' : '☆';
    fav.setAttribute('aria-pressed', String(isFavorite));
    fav.setAttribute(
      'aria-label',
      isFavorite ? `Quitar ${name} de favoritos` : `Añadir ${name} a favoritos`
    );
    fav.title = isFavorite ? 'Quitar de favoritos (F)' : 'Añadir a favoritos (F)';

    card.append(option, fav);
    return card;
  }

  function createSeriesTitle(text, extraClass) {
    const title = document.createElement('div');
    title.className = 'ts-theme-series' + (extraClass ? ` ${extraClass}` : '');
    title.setAttribute('aria-hidden', 'true');
    title.textContent = text;
    return title;
  }

  // Favoritos arriba (si hay) y luego cada serie con sus personajes,
  // todo en orden alfabético.
  function renderThemeGrid(grid) {
    grid.textContent = '';

    const favoriteNames = getFavoriteNames();

    if (favoriteNames.length) {
      grid.appendChild(
        createSeriesTitle(`★ Favoritos (${favoriteNames.length})`, 'ts-fav-title')
      );
      favoriteNames.forEach(name => grid.appendChild(createThemeCard(name, true)));
    } else {
      const hint = document.createElement('div');
      hint.className = 'ts-fav-hint';
      hint.textContent = 'Pulsa ☆ en un tema (o la tecla F) para tenerlo aquí arriba.';
      grid.appendChild(hint);
    }

    let lastSeries = null;

    THEME_NAMES.forEach(name => {
      const series = THEMES[name].series;

      if (series && series !== lastSeries) {
        grid.appendChild(createSeriesTitle(series));
        lastSeries = series;
      }

      grid.appendChild(createThemeCard(name, false));
    });
  }

  // Vuelve a dibujar la lista tras cambiar un favorito, sin perder la
  // búsqueda, el scroll ni el foco.
  function refreshThemeGrid(focusName) {
    if (!menu) return;

    const grid = menu.querySelector('.ts-theme-grid');
    if (!grid) return;

    const active = document.activeElement;
    const focusWasOnOption =
      menu.contains(active) && active.classList.contains('ts-theme-option');
    const scrollTop = grid.scrollTop;

    renderThemeGrid(grid);
    updateMenu();

    const search = menu.querySelector('.ts-menu-search');
    filterThemes(search ? search.value : '');
    grid.scrollTop = scrollTop;

    if (focusWasOnOption && focusName) {
      const target = grid.querySelector(
        `.ts-theme-card:not(.ts-fav-copy) [data-theme="${CSS.escape(focusName)}"]`
      );
      if (target) target.focus({ preventScroll: true });
    }
  }

  function updateMenu() {
    if (!menu) return;

    menu.querySelectorAll('[data-theme]').forEach(option => {
      const selected = option.dataset.theme === currentTheme;

      option.setAttribute('aria-checked', String(selected));
      option.tabIndex = selected ? 0 : -1;

      const check = option.querySelector('.ts-theme-check');

      if (check) {
        check.style.visibility = selected ? 'visible' : 'hidden';
      }
    });

    const active = menu.querySelector('.ts-menu-active');

    if (active) {
      active.textContent = `${THEMES[currentTheme].icon} ${currentTheme}`;
    }
  }

  /* =========================
     MENU OPEN / CLOSE
     ========================= */

  function cancelPendingClose() {
    if (closeTimer !== null) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }

    if (closeTransition) {
      closeTransition.element.removeEventListener(
        'transitionend',
        closeTransition.handler
      );
      closeTransition = null;
    }
  }

  function isMenuClosing() {
    return Boolean(menu && menu.classList.contains('ts-menu-closing'));
  }

  function openMenu() {
    if (!menu || !button) return;

    // Si el menú se está cerrando, un nuevo clic lo reabre en vez de ignorarse.
    if (!menu.hidden && !isMenuClosing()) return;

    cancelPendingClose();

    menu.hidden = false;
    menu.classList.remove('ts-menu-closing');
    /* @ambient */
    closeAmbientSettings(false);
    /* @end-ambient */
    button.setAttribute('aria-expanded', 'true');

    updateMenu();
    /* @ambient */
    updateAmbientUI();
    /* @end-ambient */
    startCountdown();

    // Cada apertura empieza con la lista completa.
    const search = menu.querySelector('.ts-menu-search');
    if (search) search.value = '';
    filterThemes('');

    const grid = menu.querySelector('.ts-theme-grid');
    const selected = menu.querySelector(
      `[data-theme="${CSS.escape(currentTheme)}"]`
    );

    // Con favoritos, el menú se abre arriba para verlos: el foco va al
    // tema activo si es favorito y, si no, al buscador.
    if (favorites.size && grid) {
      grid.scrollTop = 0;

      const favoriteCopy = menu.querySelector(
        `.ts-fav-copy [data-theme="${CSS.escape(currentTheme)}"]`
      );

      (favoriteCopy || search || selected).focus({ preventScroll: true });
      return;
    }

    // Sin favoritos, centra el tema activo: con 50 temas puede estar lejos.
    if (selected) {
      selected.focus({ preventScroll: true });
      selected.scrollIntoView({ block: 'center' });
    }
  }

  function closeMenu(returnFocus = false) {
    if (!menu || menu.hidden) return;

    if (isMenuClosing()) {
      if (returnFocus) button.focus();
      return;
    }

    cancelPendingClose();
    stopCountdown();
    button.setAttribute('aria-expanded', 'false');

    if (
      CONFIG.animation &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const closingMenu = menu;

      closingMenu.classList.add('ts-menu-closing');

      const finish = () => {
        if (!closingMenu.classList.contains('ts-menu-closing')) return;

        cancelPendingClose();
        closingMenu.hidden = true;
        closingMenu.classList.remove('ts-menu-closing');
      };

      // transitionend burbujea desde los hijos: solo cuenta el del propio menú.
      const handler = event => {
        if (event.target === closingMenu) finish();
      };

      closingMenu.addEventListener('transitionend', handler);
      closeTransition = { element: closingMenu, handler };
      closeTimer = setTimeout(finish, 260);
    } else {
      menu.hidden = true;
      menu.classList.remove('ts-menu-closing');
    }

    if (returnFocus) button.focus();
  }

  function toggleMenu() {
    if (!menu) return;

    if (menu.hidden || isMenuClosing()) {
      openMenu();
    } else {
      closeMenu(false);
    }
  }

  /* =========================
     GLOBAL INTERACTIONS & HOTKEY
     ========================= */

  function handleOutsideClick(event) {
    if (!menu || menu.hidden) return;

    if (
      menu.contains(event.target) ||
      (button && button.contains(event.target))
    ) {
      return;
    }

    closeMenu(false);
  }

  function isEditableElement(element) {
    if (!element || !element.tagName) return false;

    const tagName = element.tagName.toLowerCase();

    return (
      tagName === 'input' ||
      tagName === 'textarea' ||
      tagName === 'select' ||
      element.isContentEditable === true ||
      element.getAttribute('contenteditable') === 'true' ||
      element.getAttribute('role') === 'textbox'
    );
  }

  // composedPath()[0] llega hasta el elemento real aunque esté dentro de un
  // Shadow DOM; event.target / document.activeElement solo darían el "host".
  function getEventOrigin(event) {
    return event && typeof event.composedPath === 'function'
      ? event.composedPath()[0]
      : (event ? event.target : null);
  }

  function isInputFocused(event) {
    return (
      isEditableElement(getEventOrigin(event)) ||
      isEditableElement(document.activeElement)
    );
  }

  function isInsideSwitcher(node) {
    if (!node) return false;

    return Boolean(
      (menu && menu.contains(node)) ||
      (button && button.contains(node))
    );
  }

  function getVisibleOptions() {
    return menu
      ? Array.from(menu.querySelectorAll('.ts-theme-card:not([hidden]) .ts-theme-option'))
      : [];
  }

  // Quita acentos y mayúsculas: "shonen" encuentra "Shōnen".
  function normalizeSearch(text) {
    return text
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .trim();
  }

  // Otros nombres con los que se puede buscar cada serie.
  const SERIES_ALIASES = {
    'Tensura': 'tensei shitara slime rimuru tempest',
    'The Quintessential Quintuplets': 'gotoubun go-toubun no hanayome quintillizas nakano',
    'One Piece': 'mugiwara sombrero de paja',
    'Re:Zero': 'rezero kara hajimeru',
    'Black Clover': 'toros negros black bulls',
    'Jujutsu Kaisen': 'jjk',
    'Dr. Stone': 'dr stone reino de la ciencia',
    'My Hero Academia': 'boku no hero academia bnha mha',
    'Fire Force': 'enen no shouboutai',
    'Kimetsu no Yaiba': 'demon slayer',
    'Shingeki no Kyojin': 'attack on titan aot snk',
    'Soul Eater': 'shibusen',
    'Bocchi the Rock!': 'kessoku band',
    'Sono Bisque Doll': 'my dress-up darling'
  };

  // Filtra por nombre o por serie. Mientras se busca, la sección de
  // favoritos se oculta para no repetir resultados. Los títulos de serie
  // se ocultan si no queda ningún tema suyo a la vista.
  function filterThemes(query) {
    if (!menu) return;

    const needle = normalizeSearch(query);
    const grid = menu.querySelector('.ts-theme-grid');
    if (!grid) return;

    let seriesTitle = null;
    let seriesHasMatch = false;
    let total = 0;

    const closeSeries = () => {
      if (seriesTitle) seriesTitle.hidden = !seriesHasMatch;
    };

    Array.from(grid.children).forEach(child => {
      if (child.classList.contains('ts-fav-hint')) {
        child.hidden = Boolean(needle);
        return;
      }

      if (child.classList.contains('ts-theme-series')) {
        closeSeries();
        seriesTitle = child;
        seriesHasMatch = false;
        return;
      }

      if (!child.classList.contains('ts-theme-card')) return;

      const name = child.dataset.card;
      const series = (THEMES[name] && THEMES[name].series) || '';
      const haystack = normalizeSearch(
        `${name} ${series} ${SERIES_ALIASES[series] || ''}`
      );
      const isCopy = child.classList.contains('ts-fav-copy');
      const match = needle ? !isCopy && haystack.includes(needle) : true;

      child.hidden = !match;

      if (match) {
        seriesHasMatch = true;
        if (!isCopy) total++;
      }
    });

    closeSeries();

    const empty = menu.querySelector('.ts-menu-empty');
    if (empty) empty.hidden = total > 0;
  }

  // Navegación con flechas dentro del selector (patrón radiogroup).
  function handleMenuNavigation(event) {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];

    if (!keys.includes(event.key)) return false;
    if (!menu.contains(document.activeElement)) return false;

    const options = getVisibleOptions();
    const search = menu.querySelector('.ts-menu-search');
    const inSearch = document.activeElement === search;

    // En el buscador las flechas mueven el cursor del texto; solo
    // Flecha abajo baja a la lista.
    if (inSearch && event.key !== 'ArrowDown') return false;
    // Los controles del aleatorizador usan sus propias flechas.
    if (!inSearch && isEditableElement(document.activeElement)) return false;
    if (!options.length) return false;

    event.preventDefault();

    const currentIndex = options.indexOf(document.activeElement);
    let nextIndex;

    if (inSearch) {
      nextIndex = 0;
    } else if (currentIndex === 0 && event.key === 'ArrowUp' && search) {
      search.focus();
      return true;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = options.length - 1;
    } else if (currentIndex === -1) {
      nextIndex = Math.max(
        0,
        options.findIndex(option => option.dataset.theme === currentTheme)
      );
    } else {
      const step = (event.key === 'ArrowDown' || event.key === 'ArrowRight') ? 1 : -1;
      nextIndex = (currentIndex + step + options.length) % options.length;
    }

    options[nextIndex].focus();
    return true;
  }

  function getShortcut(event) {
    if (
      !event.key ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.shiftKey ||
      event.isComposing ||
      isInputFocused(event)
    ) {
      return null;
    }

    const key = event.key.toLowerCase();
    const matches = setting =>
      typeof setting === 'string' && setting && key === setting.toLowerCase();

    if (matches(CONFIG.shortcutKey)) return 'next';
    if (matches(CONFIG.shortcutBackKey)) return 'back';
    if (CONFIG.randomizer.available && matches(CONFIG.shortcutRandomKey)) return 'random';
    return null;
  }

  // Se registra en fase de captura sobre window, así se ejecuta antes que
  // los atajos de YouTube. stopPropagation() evita que las teclas que usa el
  // selector (flechas, Escape, N…) lleguen además al reproductor; no impide
  // la acción por defecto, así que Enter/Espacio siguen pulsando el botón.
  function handleKeyboard(event) {
    const inSwitcher = isInsideSwitcher(getEventOrigin(event));

    // Si el menú está abierto y presiona Escape o Tab
    if (menu && !menu.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();

        // En los ajustes, Escape vuelve a la lista de temas.
        /* @ambient */
        if (isAmbientSettingsOpen()) {
          closeAmbientSettings(true);
          return;
        }
        /* @end-ambient */
        closeMenu(true);
        return;
      }

      const search = menu.querySelector('.ts-menu-search');
      const inSearch = search && document.activeElement === search;

      // Enter en el buscador elige el primer resultado.
      if (inSearch && event.key === 'Enter') {
        event.preventDefault();
        event.stopPropagation();

        const first = getVisibleOptions()[0];
        if (first) selectTheme(first.dataset.theme);
        return;
      }

      // Tab desde el buscador baja a la lista en vez de cerrar el menú.
      if (inSearch && event.key === 'Tab' && !event.shiftKey) {
        const options = getVisibleOptions();
        const target =
          options.find(option => option.dataset.theme === currentTheme) ||
          options[0];

        if (target) {
          event.preventDefault();
          event.stopPropagation();
          target.focus();
          return;
        }
      }

      if (event.key === 'Tab') {
        closeMenu(false);
        return;
      }

      const onOption =
        menu.contains(document.activeElement) &&
        document.activeElement.classList.contains('ts-theme-option');
      const plainKey =
        event.key &&
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.metaKey &&
        !event.isComposing;

      // F sobre un tema: añadir o quitar de favoritos.
      if (onOption && plainKey && event.key.toLowerCase() === 'f') {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) toggleFavorite(document.activeElement.dataset.theme);
        return;
      }

      // Escribir sobre la lista lleva directo al buscador: el foco cambia
      // en keydown, así que la letra se escribe ya en el campo.
      if (onOption && plainKey && event.key !== ' ' && search) {
        event.stopPropagation();
        search.focus();
        return;
      }

      if (handleMenuNavigation(event)) {
        event.stopPropagation();
        return;
      }
    }

    // Atajos globales: N (siguiente), B (anterior), R (aleatorio).
    // Shift queda excluido: Shift+N es "siguiente video" en YouTube.
    const shortcut = getShortcut(event);

    if (shortcut) {
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;

      if (shortcut === 'next') cycleTheme();
      if (shortcut === 'back') previousTheme();
      if (shortcut === 'random') setRandom(!random.on);
      return;
    }

    // Con el foco en el botón o en el menú, el resto de teclas (Espacio, K,
    // J, L, F…) no debe disparar los atajos de YouTube.
    if (inSwitcher && event.key !== 'Tab') {
      event.stopPropagation();
    }
  }

  /* =========================
     TAB SYNC
     ========================= */

  // El evento "storage" solo se dispara en las OTRAS pestañas.
  function handleStorage(event) {
    /* @ambient */
    if (event.key === CONFIG.ambientKey) {
      ambient = parseAmbient(event.newValue);
      applyAmbientStyle();
      scheduleAmbientCheck();
      updateAmbientUI();
      return;
    }
    /* @end-ambient */

    if (event.key === CONFIG.randomKey) {
      const wasOn = random.on;
      random = parseRandom(event.newValue);
      if (wasOn !== random.on) shuffleBag = [];
      scheduleRandom(false);
      updateButton();
      return;
    }

    if (event.key === CONFIG.favoritesKey) {
      favorites = parseFavorites(event.newValue);
      refreshThemeGrid(null);
      return;
    }

    if (event.key !== CONFIG.storageKey) return;

    const name = event.newValue;

    if (
      !Object.prototype.hasOwnProperty.call(THEMES, name) ||
      name === currentTheme
    ) {
      return;
    }

    currentTheme = name;
    setThemeVariables(name);
    updateButton();
    updateMenu();
  }

  /* =========================
     FULLSCREEN
     ========================= */

  function isFullscreen() {
    const nativeFullscreen = Boolean(
      document.fullscreenElement ||
      document.webkitFullscreenElement
    );

    const youtubeFullscreen = Boolean(
      document.querySelector(
        'ytd-watch-flexy[fullscreen], ytd-watch-flexy[is-fullscreen]'
      )
    );

    return nativeFullscreen || youtubeFullscreen;
  }

  function updateFullscreenState() {
    if (!button || !menu) return;

    const fullscreen = isFullscreen();

    button.style.display = fullscreen ? 'none' : '';

    if (fullscreen) closeMenu(false);
    /* @ambient */
    updateAmbient();
    /* @end-ambient */
  }

  function queueFullscreenUpdate() {
    if (animationFrame !== null || destroyed) return;

    animationFrame = requestAnimationFrame(() => {
      animationFrame = null;
      updateFullscreenState();
    });
  }

  /* =========================
     YOUTUBE NAVIGATION
     ========================= */

  function handleYouTubeNavigation() {
    if (destroyed) return;

    if (!document.getElementById(CONFIG.styleId)) {
      styleElement = null;
      ownsStyle = false;
      installStyle();
      setThemeVariables(currentTheme);
    }

    if (!document.getElementById(CONFIG.buttonId)) {
      button = null;
      createButton();
      updateButton();
    }

    if (!document.getElementById(CONFIG.menuId)) {
      menu = null;
      createMenu();
    }

    queueFullscreenUpdate();
    queueSurfaceScan(document.querySelector('ytd-app'));
    scheduleLogoFix();
    /* @ambient */
    scheduleAmbientCheck();
    /* @end-ambient */
  }

  /* =========================
     LIGHT SURFACE DETECTOR
     ========================= */

  // Busca elementos grandes con fondo claro (las tarjetas blancas que
  // YouTube no pinta con sus tokens) y los marca para oscurecerlos. Dentro
  // de ellos, marca los textos que quedan oscuros sobre el fondo nuevo.
  // Trabaja en ratos libres del navegador (requestIdleCallback) para no
  // frenar el scroll.

  const SURFACE_SKIP = `.html5-video-player, #${CONFIG.buttonId}, #${CONFIG.menuId}`;

  let surfaceObserver = null;
  let surfaceTimer = null;
  let surfaceIdle = null;
  const surfaceRoots = new Set();
  let surfacePending = [];

  const requestIdle = typeof window.requestIdleCallback === 'function'
    ? callback => window.requestIdleCallback(callback, { timeout: 1000 })
    : callback => setTimeout(
      () => callback({ didTimeout: true, timeRemaining: () => 8 }),
      32
    );

  const cancelIdle = typeof window.cancelIdleCallback === 'function'
    ? handle => window.cancelIdleCallback(handle)
    : handle => clearTimeout(handle);

  function parseColor(value) {
    const match = value && value.match(/^rgba?\(([^)]+)\)$/);
    if (!match) return null;

    const parts = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    if (parts.length < 3 || parts.some(Number.isNaN)) return null;

    return {
      r: parts[0],
      g: parts[1],
      b: parts[2],
      a: parts.length > 3 ? parts[3] : 1
    };
  }

  function luminance({ r, g, b }) {
    const channel = value => {
      const v = value / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };

    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  }

  function isLightSurface(element) {
    const style = getComputedStyle(element);
    const bg = parseColor(style.backgroundColor);

    if (!bg || bg.a < 0.85) return false;
    if (luminance(bg) < CONFIG.lightSurfaceFix.minLuminance) return false;
    if (style.backgroundImage && style.backgroundImage !== 'none') return false;

    const rect = element.getBoundingClientRect();

    return (
      rect.width >= CONFIG.lightSurfaceFix.minWidth &&
      rect.height >= CONFIG.lightSurfaceFix.minHeight
    );
  }

  function hasOwnText(element) {
    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        return true;
      }
    }

    return false;
  }

  // Texto oscuro cuyo fondo real (el primer fondo opaco hacia arriba,
  // como mucho hasta la tarjeta) ahora es oscuro: no se leería.
  function hasUnreadableText(element, island) {
    if (element.hasAttribute(DARK_TEXT_ATTR) || !hasOwnText(element)) {
      return false;
    }

    const style = getComputedStyle(element);
    const color = parseColor(style.webkitTextFillColor) || parseColor(style.color);

    if (!color || color.a < 0.3 || luminance(color) > 0.3) return false;

    for (let node = element; node; node = node.parentElement) {
      const bg = parseColor(getComputedStyle(node).backgroundColor);

      if (bg && bg.a >= 0.5) return luminance(bg) < 0.3;
      if (node === island) break;
    }

    return true;
  }

  function inspectElement(element) {
    if (!element.isConnected || element.closest(SURFACE_SKIP)) return;

    if (!element.hasAttribute(LIGHT_FIX_ATTR) && isLightSurface(element)) {
      element.setAttribute(LIGHT_FIX_ATTR, '');

      // Revisa el contenido con el fondo ya oscurecido.
      element.querySelectorAll('*').forEach(child => surfacePending.push(child));
      return;
    }

    const island = element.closest(`[${LIGHT_FIX_ATTR}]`);

    if (island && hasUnreadableText(element, island)) {
      element.setAttribute(DARK_TEXT_ATTR, '');
    }
  }

  function processSurfaces(deadline) {
    surfaceIdle = null;
    if (destroyed) return;

    let budget = 800;

    while (
      surfacePending.length &&
      budget-- > 0 &&
      (deadline.didTimeout || deadline.timeRemaining() > 1)
    ) {
      inspectElement(surfacePending.pop());
    }

    if (surfacePending.length) {
      surfaceIdle = requestIdle(processSurfaces);
    }
  }

  function flushSurfaceRoots() {
    surfaceTimer = null;
    if (destroyed) return;

    surfaceRoots.forEach(root => {
      if (!root.isConnected) return;

      surfacePending.push(root);
      root.querySelectorAll('*').forEach(element => surfacePending.push(element));
    });

    surfaceRoots.clear();

    if (surfacePending.length && surfaceIdle === null) {
      surfaceIdle = requestIdle(processSurfaces);
    }
  }

  function queueSurfaceScan(root) {
    if (
      destroyed ||
      !CONFIG.lightSurfaceFix.enabled ||
      !root ||
      root.nodeType !== Node.ELEMENT_NODE
    ) {
      return;
    }

    surfaceRoots.add(root);

    // Se agrupan los cambios de 300 ms: YouTube añade nodos en ráfagas.
    if (surfaceTimer === null) {
      surfaceTimer = setTimeout(flushSurfaceRoots, 300);
    }
  }

  /* LOGO PLAY TRIANGLE
     Detecta el triángulo de play por su forma, sin depender del color que
     YouTube use: el icono es el trazado más a la izquierda del SVG, y el
     triángulo es el trazado que cabe dentro de él. */

  let logoTimer = null;

  function boxInside(inner, outer) {
    return (
      inner.width > 0 &&
      inner.height > 0 &&
      inner.x >= outer.x - 0.5 &&
      inner.y >= outer.y - 0.5 &&
      inner.x + inner.width <= outer.x + outer.width + 0.5 &&
      inner.y + inner.height <= outer.y + outer.height + 0.5
    );
  }

  function fixLogoTriangles() {
    logoTimer = null;
    if (destroyed) return;

    document.querySelectorAll('ytd-topbar-logo-renderer svg').forEach(svg => {
      if (svg.querySelector(`[${LOGO_PLAY_ATTR}]`)) return;

      const paths = Array.from(svg.querySelectorAll('path'));
      if (paths.length < 2) return;

      let boxes;

      try {
        boxes = paths.map(path => path.getBBox());
      } catch {
        return; // Aún no se ha dibujado.
      }

      // El icono: el trazado más a la izquierda (si empatan, el mayor).
      let iconIndex = -1;

      boxes.forEach((box, i) => {
        if (box.width === 0 || box.height === 0) return;

        const best = boxes[iconIndex];

        if (
          !best ||
          box.x < best.x - 0.5 ||
          (Math.abs(box.x - best.x) <= 0.5 &&
            box.width * box.height > best.width * best.height)
        ) {
          iconIndex = i;
        }
      });

      if (iconIndex === -1) return;

      const icon = boxes[iconIndex];
      const iconArea = icon.width * icon.height;

      paths.forEach((path, i) => {
        const box = boxes[i];

        if (
          i !== iconIndex &&
          boxInside(box, icon) &&
          box.width * box.height < iconArea * 0.5
        ) {
          path.setAttribute(LOGO_PLAY_ATTR, '');
        }
      });
    });
  }

  function scheduleLogoFix() {
    if (destroyed || logoTimer !== null) return;
    logoTimer = setTimeout(fixLogoTriangles, 300);
  }

  function installSurfaceObserver() {
    if (surfaceObserver) return;

    surfaceObserver = new MutationObserver(mutations => {
      scheduleLogoFix();

      for (const mutation of mutations) {
        if (mutation.type === 'attributes') {
          queueSurfaceScan(mutation.target);
          continue;
        }

        mutation.addedNodes.forEach(queueSurfaceScan);
      }
    });

    // "hidden": muchas tarjetas se crean ocultas y se muestran después.
    surfaceObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['hidden']
    });

    queueSurfaceScan(document.querySelector('ytd-app') || document.body);
    scheduleLogoFix();
  }

  function removeSurfaceFix() {
    if (logoTimer !== null) {
      clearTimeout(logoTimer);
      logoTimer = null;
    }

    document
      .querySelectorAll(`[${LOGO_PLAY_ATTR}]`)
      .forEach(element => element.removeAttribute(LOGO_PLAY_ATTR));

    if (surfaceObserver) {
      surfaceObserver.disconnect();
      surfaceObserver = null;
    }

    if (surfaceTimer !== null) {
      clearTimeout(surfaceTimer);
      surfaceTimer = null;
    }

    if (surfaceIdle !== null) {
      cancelIdle(surfaceIdle);
      surfaceIdle = null;
    }

    surfaceRoots.clear();
    surfacePending = [];

    document
      .querySelectorAll(`[${LIGHT_FIX_ATTR}], [${DARK_TEXT_ATTR}]`)
      .forEach(element => {
        element.removeAttribute(LIGHT_FIX_ATTR);
        element.removeAttribute(DARK_TEXT_ATTR);
      });
  }

  /* =========================
     FULLSCREEN OBSERVER
     ========================= */

  function installFullscreenObserver() {
    if (fullscreenObserver) return;

    fullscreenObserver = new MutationObserver(() => {
      queueFullscreenUpdate();
    });

    fullscreenObserver.observe(document.documentElement, {
      subtree: true,
      attributes: true,
      attributeFilter: ['fullscreen', 'is-fullscreen']
    });
  }

  /* =========================
     EVENT REGISTRATION
     ========================= */

  function registerEvents() {
    document.addEventListener('fullscreenchange', queueFullscreenUpdate);
    document.addEventListener('webkitfullscreenchange', queueFullscreenUpdate);
    document.addEventListener('yt-navigate-finish', handleYouTubeNavigation);
    document.addEventListener('pointerdown', handleOutsideClick, true);
    window.addEventListener('keydown', handleKeyboard, true);
    window.addEventListener('resize', queueFullscreenUpdate);
    window.addEventListener('storage', handleStorage);
  }

  /* =========================
     CLEANUP
     ========================= */

  function restoreOriginalVariables() {
    const root = document.documentElement;

    CSS_VARIABLES.forEach(name => {
      const original = originalVariables.get(name);
      if (!original) return;

      if (original.value) {
        root.style.setProperty(name, original.value, original.priority);
      } else {
        root.style.removeProperty(name);
      }
    });
  }

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    document.removeEventListener('fullscreenchange', queueFullscreenUpdate);
    document.removeEventListener('webkitfullscreenchange', queueFullscreenUpdate);
    document.removeEventListener('yt-navigate-finish', handleYouTubeNavigation);
    document.removeEventListener('pointerdown', handleOutsideClick, true);
    window.removeEventListener('keydown', handleKeyboard, true);
    window.removeEventListener('resize', queueFullscreenUpdate);
    window.removeEventListener('storage', handleStorage);

    if (domReadyHandler) {
      document.removeEventListener('DOMContentLoaded', domReadyHandler);
      domReadyHandler = null;
    }

    if (fullscreenObserver) {
      fullscreenObserver.disconnect();
      fullscreenObserver = null;
    }

    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }

    cancelPendingClose();
    clearRandomTimer();
    stopCountdown();
    /* @ambient */
    if (ambientCheckTimer !== null) clearTimeout(ambientCheckTimer);
    stopAmbientLoop();
    removeAmbientLayer();
    ['--ts-ambient-video-shadow', '--ts-ambient-text-shadow', '--ts-ambient-intensity']
      .forEach(name => document.documentElement.style.removeProperty(name));
    /* @end-ambient */
    removeSurfaceFix();
    document.removeEventListener(CLAIM_EVENT, handleClaim);

    if (
      RUNTIME === 'extension' &&
      document.documentElement.getAttribute(OWNER_ATTR) === 'extension'
    ) {
      document.documentElement.removeAttribute(OWNER_ATTR);
    }

    if (button) {
      button.remove();
      button = null;
    }

    if (menu) {
      menu.remove();
      menu = null;
    }

    if (ownsStyle && styleElement) {
      styleElement.remove();
    }

    styleElement = null;

    restoreOriginalVariables();

    if (window[INSTANCE_KEY] === instance) {
      delete window[INSTANCE_KEY];
    }
  }

  /* =========================
     INITIALIZATION
     ========================= */

  const instance = {
    destroy,
    selectTheme,
    cycleTheme,
    previousTheme,
    setRandom,
    setRandomMinutes,
    getRandom: () => ({ ...random }),
    /* @ambient */
    setAmbient,
    getAmbient: () => ({ ...ambient, active: ambientVideo !== null, crop: { ...barCrop } }),
    setAmbientOptions,
    resetAmbientOptions,
    /* @end-ambient */
    runtime: RUNTIME,
    getCurrentTheme: () => currentTheme
  };

  window[INSTANCE_KEY] = instance;

  // La copia suelta se retira cuando la extensión toma el control.
  function handleClaim(event) {
    if (RUNTIME === 'script' && event.detail === 'extension') destroy();
  }

  document.addEventListener(CLAIM_EVENT, handleClaim);

  // Estilo y variables solo necesitan <html>, que existe desde el primer
  // instante: así el tema se aplica antes de que aparezca <body> y no hay
  // destello con los colores originales de YouTube.
  function applyTheme() {
    if (destroyed || !document.documentElement) return;

    rememberOriginalVariables();
    installStyle();
    setThemeVariables(currentTheme);
  }

  // El botón y el menú sí necesitan <body>.
  function initUI() {
    if (destroyed || !document.body) return;

    createButton();
    createMenu();

    updateButton();
    updateMenu();

    registerEvents();
    installFullscreenObserver();
    installSurfaceObserver();
    updateFullscreenState();

    // Si el aleatorizador estaba activo, sigue donde iba (si la hora ya
    // pasó mientras la página estaba cerrada, cambia enseguida).
    if (random.on) scheduleRandom(false);
    /* @ambient */
    scheduleAmbientCheck();
    /* @end-ambient */
  }

  applyTheme();

  if (document.body) {
    initUI();
  } else {
    domReadyHandler = () => {
      domReadyHandler = null;
      applyTheme();
      initUI();
    };

    document.addEventListener(
      'DOMContentLoaded',
      domReadyHandler,
      { once: true }
    );
  }

})();
