// Genera todo lo que sale de las fuentes:
//
// 1. Extensión de YouTube, a partir de tempest-switcher.js:
//
//   tempest-switcher.js       Completa: con la luz ambiental propia.
//   tempest-switcher-lite.js  Lite: sin la luz ambiental propia, para usarla
//                             junto a otra extensión de luz ambiental.
//
// La Lite se obtiene quitando los bloques que en el código están entre
// /* @ambient */ y /* @end-ambient */ (cada marcador en su propia línea).
// También copia la edición completa y LICENSE dentro de extension/ y alinea
// la versión del manifest.
//
// 2. Extensión de Crunchyroll (crunchyroll/extension/), a partir de
//    crunchyroll/src/tempest-crunchyroll.js: el marcador /* @shared */ se
//    sustituye por el bloque /* @shared:start */ … /* @shared:end */ de
//    tempest-switcher.js (generador y lista de temas), y se copian LICENSE
//    y los iconos. Así las dos extensiones usan exactamente los mismos temas.
//
//   node scripts/build.mjs           genera y copia
//   node scripts/build.mjs --check   solo comprueba (sale con 1 si algo
//                                    está desfasado)
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => { try { return readFileSync(path, 'utf8'); } catch { return ''; } };
const readBin = (path) => { try { return readFileSync(path); } catch { return Buffer.alloc(0); } };

const source = read(join(root, 'tempest-switcher.js'));
const license = read(join(root, 'LICENSE'));
const match = source.match(/const VERSION = '(\d+)\.(\d+)(?:\.(\d+))?';/);
if (!match) throw new Error('No se encontró VERSION en tempest-switcher.js');
const version = [match[1], match[2], match[3] || '0'].join('.');

function buildLite(code) {
  const out = [];
  let depth = 0;
  code.split('\n').forEach((line, index) => {
    const mark = line.trim();
    if (mark === '/* @ambient */') {
      if (depth) throw new Error(`Bloque @ambient anidado en la línea ${index + 1}`);
      depth = 1;
      return;
    }
    if (mark === '/* @end-ambient */') {
      if (!depth) throw new Error(`@end-ambient sin abrir en la línea ${index + 1}`);
      depth = 0;
      return;
    }
    if (!depth) out.push(line);
  });
  if (depth) throw new Error('Falta un /* @end-ambient */');

  let lite = out.join('\n');
  const replace = (from, to) => {
    if (!lite.includes(from)) throw new Error(`No se encontró: ${from}`);
    lite = lite.replace(from, to);
  };
  replace("const EDITION = '';", "const EDITION = ' LITE';");
  const eol = lite.includes('\r\n') ? '\r\n' : '\n';
  replace(
    '· Licencia MIT' + eol,
    '· Licencia MIT' + eol + '     Edición Lite: sin luz ambiental propia (para usar con otra extensión)' + eol
  );

  // Ninguna referencia a la luz propia debe sobrevivir.
  const leftover = lite.match(/\b(ambient(?!Lights|al)\w*|\w+Ambient\w*|AMBIENT_\w+|barCrop)\b/);
  if (leftover) throw new Error(`La edición Lite aún menciona "${leftover[0]}"`);
  return lite;
}

// Los marcadores se buscan como líneas completas, con cualquier sangría y
// con saltos de línea de Unix o de Windows.
const lineMarker = (text) => new RegExp(`^[ \\t]*${text.replace(/[*/]/g, '\\$&')}[ \\t]*\\r?$`, 'gm');

function buildCrunchyroll(crSource) {
  const starts = [...source.matchAll(lineMarker('/* @shared:start */'))];
  const ends = [...source.matchAll(lineMarker('/* @shared:end */'))];
  if (starts.length !== 1 || ends.length !== 1 || ends[0].index < starts[0].index) {
    throw new Error('tempest-switcher.js debe tener un único /* @shared:start */ seguido de un /* @shared:end */');
  }
  const from = source.indexOf('\n', starts[0].index) + 1;
  const shared = source.slice(from, ends[0].index).replace(/(\r?\n)+$/, '\n');
  const markers = [...crSource.matchAll(lineMarker('/* @shared */'))];
  if (markers.length !== 1) throw new Error('crunchyroll/src: debe haber un único /* @shared */');
  const at = markers[0].index;
  const lineEnd = crSource.indexOf('\n', at);
  const result = crSource.slice(0, at) + shared + crSource.slice(lineEnd + 1);
  for (const name of ['makeTheme', 'THEMES', 'THEME_NAMES']) {
    if (!result.includes(name)) throw new Error(`La extensión de Crunchyroll quedó sin ${name}`);
  }
  return result;
}

const crSource = read(join(root, 'crunchyroll', 'src', 'tempest-crunchyroll.js'));
const crMatch = crSource.match(/const VERSION = '(\d+)\.(\d+)(?:\.(\d+))?';/);
if (!crMatch) throw new Error('No se encontró VERSION en crunchyroll/src/tempest-crunchyroll.js');
const crVersion = [crMatch[1], crMatch[2], crMatch[3] || '0'].join('.');

const lite = buildLite(source);
const crunchyroll = buildCrunchyroll(crSource);
const manifestPath = join(root, 'extension', 'manifest.json');
const manifest = JSON.parse(read(manifestPath));
const crManifestPath = join(root, 'crunchyroll', 'extension', 'manifest.json');
const crManifest = JSON.parse(read(crManifestPath));

const iconsDir = join(root, 'extension', 'icons');
const icons = readdirSync(iconsDir).filter(name => name.endsWith('.png'))
  .map(name => [join(root, 'crunchyroll', 'extension', 'icons', name), readBin(join(iconsDir, name))]);

const targets = [
  [join(root, 'tempest-switcher-lite.js'), lite],
  [join(root, 'extension', 'tempest-switcher.js'), source],
  [join(root, 'extension', 'LICENSE'), license],
  [join(root, 'crunchyroll', 'extension', 'tempest-crunchyroll.js'), crunchyroll],
  [join(root, 'crunchyroll', 'extension', 'LICENSE'), license]
];

const outdated = targets.some(([path, text]) => read(path) !== text) ||
  icons.some(([path, data]) => !readBin(path).equals(data)) ||
  manifest.version !== version || crManifest.version !== crVersion;

if (process.argv.includes('--check')) {
  console.log(outdated
    ? 'Hay archivos desfasados: ejecuta node scripts/build.mjs'
    : `Todo al día (YouTube v${version}: completa, Lite y extensión · Crunchyroll v${crVersion}).`);
  process.exit(outdated ? 1 : 0);
}

mkdirSync(join(root, 'crunchyroll', 'extension', 'icons'), { recursive: true });
targets.forEach(([path, text]) => writeFileSync(path, text));
icons.forEach(([path, data]) => writeFileSync(path, data));
manifest.version = version;
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
crManifest.version = crVersion;
writeFileSync(crManifestPath, JSON.stringify(crManifest, null, 2) + '\n');
console.log(`YouTube v${version}: tempest-switcher.js (completa), tempest-switcher-lite.js y extension/.`);
console.log(`Crunchyroll v${crVersion}: crunchyroll/extension/.`);
