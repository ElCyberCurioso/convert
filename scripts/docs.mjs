#!/usr/bin/env node
// Regenera en el README las cifras y las tablas de formatos a partir del catálogo.
//
//   npm run docs      (un test unitario comprueba que no se queden atrás)

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalog } from '../js/engine.js';
import { CATEGORIES } from '../js/formats.js';
import { OPS } from '../js/text/codecs.js';

const file = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'README.md');
const START = '<!-- formatos: generado con npm run docs -->';
const END = '<!-- /formatos -->';

// Disponibles para cualquier archivo: el README las explica una vez, fuera de las tablas
const GENERIC = new Set(['hashes', 'zip', 'gz', 'b64', 'datauri', 'hex']);

function tables() {
  const byCat = [...Map.groupBy(catalog(), (f) => f.cat)];
  const short = (f) => f.label.replace(/ \(.+\)$/, '');
  const summary = ['| Tipo | Abre |', '|---|---|', ...byCat.map(([cat, formats]) => `| **${CATEGORIES[cat]}** | ${formats.map(short).join(', ')} |`)].join('\n');
  const details = byCat.map(([cat, formats]) => [
    '<details>', `<summary><b>${CATEGORIES[cat]}</b>: a qué se convierte cada formato</summary>`, '',
    '| Entrada | Extensiones | Se convierte a |', '|---|---|---|',
    ...formats.map((f) => `| ${f.label} | ${f.exts.map((e) => `\`.${e}\``).join(' ')} | ${f.targets.filter((t) => !GENERIC.has(t.id) || (f.cat === 'archive' && t.id === 'zip')).map((t) => t.label).join(', ')} |`),
    '', '</details>',
  ].join('\n'));
  return [summary, ...details].join('\n\n');
}

export function render(readme) {
  const formats = catalog();
  const pairs = formats.reduce((n, f) => n + f.targets.length, 0);
  const num = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const head = readme.slice(0, readme.indexOf(START) + START.length)
    .replace(/\*\*\d+ formatos de entrada y [\d.]+ conversiones\*\*/, `**${formats.length} formatos de entrada y ${num(pairs)} conversiones**`)
    .replace(/\*\*\d+ operaciones de texto\*\*/, `**${OPS.length} operaciones de texto**`);
  return `${head}\n\n${tables()}\n\n${readme.slice(readme.indexOf(END))}`;
}

export const readReadme = () => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(file, render(readReadme()));
  console.log('README.md actualizado.');
}
