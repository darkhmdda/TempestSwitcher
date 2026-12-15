// Genera las dos ediciones a partir de tempest-switcher.js:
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
//   node scripts/build.mjs           genera y copia
//   node scripts/build.mjs --check   solo comprueba (sale con 1 si algo
//                                    está desfasado)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => { try { return readFileSync(path, 'utf8'); } catch { return ''; } };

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
  replace(
    '· Licencia MIT\n',
    '· Licencia MIT\n     Edición Lite: sin luz ambiental propia (para usar con otra extensión)\n'
  );

  // Ninguna referencia a la luz propia debe sobrevivir.
  const leftover = lite.match(/\b(ambient(?!Lights|al)\w*|\w+Ambient\w*|AMBIENT_\w+|barCrop)\b/);
  if (leftover) throw new Error(`La edición Lite aún menciona "${leftover[0]}"`);
  return lite;
}

const lite = buildLite(source);
const manifestPath = join(root, 'extension', 'manifest.json');
const manifest = JSON.parse(read(manifestPath));

const targets = [
  [join(root, 'tempest-switcher-lite.js'), lite],
  [join(root, 'extension', 'tempest-switcher.js'), source],
  [join(root, 'extension', 'LICENSE'), license]
];

const outdated = targets.some(([path, text]) => read(path) !== text) || manifest.version !== version;

if (process.argv.includes('--check')) {
  console.log(outdated
    ? 'Hay archivos desfasados: ejecuta node scripts/build.mjs'
    : `Todo al día (v${version}: completa, Lite y extensión).`);
  process.exit(outdated ? 1 : 0);
}

targets.forEach(([path, text]) => writeFileSync(path, text));
manifest.version = version;
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`v${version} generada: tempest-switcher.js (completa), tempest-switcher-lite.js y extension/.`);
