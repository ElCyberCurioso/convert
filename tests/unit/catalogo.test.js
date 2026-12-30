import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalog, findRoute, MERGES } from '../../js/engine.js';
import { FORMATS, formatFromName, splitName } from '../../js/formats.js';
import { OPTION_DEFS, defaults, persistable, relevantOptions } from '../../js/options.js';
import { detectFormat } from '../../js/detect.js';
import { readReadme, render } from '../../scripts/docs.mjs';

test('todas las rutas del catálogo existen y sus ajustes están definidos', () => {
  for (const f of catalog()) {
    for (const t of f.targets) {
      const route = findRoute(f.id, t.id);
      assert.ok(route && FORMATS[t.id], `${f.id} → ${t.id}`);
      for (const k of relevantOptions(route.options || [], t.id, f.id)) assert.ok(OPTION_DEFS[k], `${f.id} → ${t.id}: ajuste ${k}`);
    }
  }
  assert.equal(new Set(MERGES.map((m) => m.id)).size, MERGES.length);
});

test('los ajustes propios de un archivo no se recuerdan', () => {
  const kept = persistable({ ...defaults(), password: 'x', trimStart: '5', quality: 0.5, inventado: 1 });
  assert.equal(kept.quality, 0.5);
  for (const k of ['password', 'trimStart', 'trimEnd', 'pages', 'subShift', 'inventado']) assert.ok(!(k in kept), k);
});

test('nombres y extensiones compuestas', () => {
  assert.equal(formatFromName('copia.tar.gz'), 'tgz');
  assert.deepEqual({ ...splitName('copia.tar.gz') }, { ...splitName('copia.tar.gz'), base: 'copia' });
});

test('detección por firma', async () => {
  const box = (major, ...compat) => new Uint8Array([0, 0, 0, 16 + compat.length * 4, ...Buffer.from(`ftyp${major}\0\0\0\0${compat.join('')}`, 'latin1')]);
  for (const [name, bytes, id] of [
    ['a.bin', [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 'png'],
    ['a.bin', [0xff, 0xd8, 0xff, 0xe0], 'jpg'],
    ['a.bin', Buffer.from('%PDF-1.7\n'), 'pdf'],
    ['a.avif', box('mif1', 'mif1', 'avif'), 'avif'],
    ['a.bin', box('mif1', 'mif1', 'avif'), 'avif'],
    ['a.heic', box('heic', 'mif1', 'heic'), 'heic'],
    ['a.heic', box('mif1', 'mif1', 'heic'), 'heic'],
  ]) assert.equal((await detectFormat(new File([Uint8Array.from(bytes)], name))).id, id, `${name} ${id}`);
});

test('README al día (si falla: npm run docs)', () => {
  const readme = readReadme();
  assert.equal(render(readme), readme);
});

test('cada dependencia figura en THIRD_PARTY_LICENSES.md', () => {
  const doc = readFileSync(new URL('../../THIRD_PARTY_LICENSES.md', import.meta.url), 'utf8').toLowerCase();
  const { devDependencies } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  const alias = { 'dejavu-fonts-ttf': 'dejavu', '@fontsource-variable/bricolage-grotesque': 'bricolage grotesque', '@fontsource/ibm-plex-mono': 'ibm plex mono', '@joplin/turndown-plugin-gfm': 'turndown-plugin-gfm', '@jsquash/avif': 'jsquash avif', imagetracerjs: 'imagetracer' };
  for (const d of Object.keys(devDependencies)) assert.ok(doc.includes(alias[d] || d), d);
});
