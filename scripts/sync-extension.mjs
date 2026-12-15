// Copia tempest-switcher.js dentro de extension/ y alinea la versión del
// manifest con la del script.
//
//   node scripts/sync-extension.mjs           copia y actualiza
//   node scripts/sync-extension.mjs --check   solo comprueba (sale con 1 si
//                                             la extensión está desfasada)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'tempest-switcher.js');
const target = join(root, 'extension', 'tempest-switcher.js');
const manifestPath = join(root, 'extension', 'manifest.json');

const script = readFileSync(source, 'utf8');
const match = script.match(/const VERSION = '(\d+)\.(\d+)(?:\.(\d+))?';/);
if (!match) throw new Error('No se encontró VERSION en tempest-switcher.js');
const version = [match[1], match[2], match[3] || '0'].join('.');

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
let current = '';
try { current = readFileSync(target, 'utf8'); } catch { /* aún no existe */ }

const outdated = current !== script || manifest.version !== version;

if (process.argv.includes('--check')) {
  console.log(outdated ? 'La extensión está desfasada: ejecuta node scripts/sync-extension.mjs' : `Extensión al día (v${version}).`);
  process.exit(outdated ? 1 : 0);
}

writeFileSync(target, script);
manifest.version = version;
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`extension/ actualizada a v${version}.`);
