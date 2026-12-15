// Empaqueta la carpeta extension/ en un ZIP listo para subir a la tienda de
// extensiones de Chrome (y a los complementos de Firefox).
//
//   node scripts/package-extension.mjs
//
// Antes comprueba que extension/ esté al día con tempest-switcher.js.
// Resultado: dist/tempest-switcher-<versión>.zip (manifest.json en la raíz).
// Sin dependencias: usa zlib de Node 22 o superior.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import zlib from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const extDir = join(root, 'extension');

try {
  execFileSync(process.execPath, [join(root, 'scripts', 'sync-extension.mjs'), '--check'], { stdio: 'inherit' });
} catch {
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(join(extDir, 'manifest.json'), 'utf8'));

function walk(dir) {
  return readdirSync(dir).sort().flatMap((name) => {
    if (name.startsWith('.')) return [];
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

// Fecha fija: el mismo contenido produce siempre el mismo ZIP.
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;

const locals = [];
const centrals = [];
let offset = 0;

for (const file of walk(extDir)) {
  const name = Buffer.from(relative(extDir, file).split(sep).join('/'), 'utf8');
  const data = readFileSync(file);
  const crc = zlib.crc32(data);
  const packed = zlib.deflateRawSync(data, { level: 9 });
  const useDeflate = packed.length < data.length;
  const body = useDeflate ? packed : data;

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6); // nombres en UTF-8
  local.writeUInt16LE(useDeflate ? 8 : 0, 8);
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(body.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(name.length, 26);
  local.writeUInt16LE(0, 28);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(0x031e, 4); // creado en Unix, versión 3.0
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(useDeflate ? 8 : 0, 10);
  central.writeUInt16LE(DOS_TIME, 12);
  central.writeUInt16LE(DOS_DATE, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(body.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt32LE((0o100644 << 16) >>> 0, 38); // permisos rw-r--r--
  central.writeUInt32LE(offset, 42);

  locals.push(local, name, body);
  centrals.push(central, name);
  offset += local.length + name.length + body.length;
}

const centralBuf = Buffer.concat(centrals);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(centrals.length / 2, 8);
end.writeUInt16LE(centrals.length / 2, 10);
end.writeUInt32LE(centralBuf.length, 12);
end.writeUInt32LE(offset, 16);

mkdirSync(join(root, 'dist'), { recursive: true });
const out = join(root, 'dist', `tempest-switcher-${manifest.version}.zip`);
const zip = Buffer.concat([...locals, centralBuf, end]);
writeFileSync(out, zip);
console.log(`${relative(root, out)} · ${centrals.length / 2} archivos · ${(zip.length / 1024).toFixed(1)} KB`);
