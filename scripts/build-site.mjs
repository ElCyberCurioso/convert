#!/usr/bin/env node
// Monta en _site/ exactamente lo que se publica: copia los archivos y prepara el
// modo sin conexión (lista de archivos y versiones del service worker).
//
//   npm run build     (vendor + este script)

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(root, '_site');
const PUBLISH = ['index.html', 'favicon.svg', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'icons', 'vendor', 'README.md', 'LICENSE', 'THIRD_PARTY_LICENSES.md'];
// Lo que se guarda al instalar: lo necesario para abrir la aplicación sin conexión
const SHELL = ['favicon.svg', 'manifest.webmanifest', 'icons/icon-192.png', 'css', 'js', 'vendor/ui-fonts'];

if (!existsSync(join(root, 'vendor'))) {
  console.error('Falta vendor/: ejecuta antes `npm run vendor`.');
  process.exit(1);
}
rmSync(site, { recursive: true, force: true });
mkdirSync(site);
for (const name of PUBLISH) cpSync(join(root, name), join(site, name), { recursive: true });

/** Archivos (rutas con «/», ordenados) de una carpeta o de un único archivo. */
const files = (path) => {
  const abs = join(site, path);
  const list = readdirSync(dirname(abs), { withFileTypes: true }).find((e) => abs.endsWith(e.name) && e.isDirectory());
  return list ? readdirSync(abs).sort().flatMap((n) => files(`${path}/${n}`)) : [path];
};
const digest = (paths) => {
  const h = createHash('sha256');
  for (const p of paths) h.update(p).update('\0').update(readFileSync(join(site, p)));
  return h.digest('hex').slice(0, 12);
};

const shell = SHELL.flatMap(files);
const version = digest(['index.html', 'sw.js', ...shell]);
const vendorVersion = digest(files('vendor'));

const replace = (file, pairs) => {
  let text = readFileSync(join(site, file), 'utf8');
  for (const [from, to] of pairs) {
    if (text.split(from).length !== 2) throw new Error(`${file}: se esperaba una sola vez «${from}».`);
    text = text.replace(from, () => to);
  }
  writeFileSync(join(site, file), text);
};
replace('sw.js', [
  ['const SHELL = [];', `const SHELL = ${JSON.stringify(['', ...shell])};`],
  ["const VERSION = 'dev';", `const VERSION = '${version}';`],
  ["const VENDOR_VERSION = 'dev';", `const VENDOR_VERSION = '${vendorVersion}';`],
]);
replace('index.html', [['<title>', `<meta name="converter-build" content="${version}">\n<title>`]]);

console.log(`_site/ listo: versión ${version}, librerías ${vendorVersion}, ${shell.length + 1} archivos para el modo sin conexión.`);
