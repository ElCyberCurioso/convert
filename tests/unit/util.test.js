import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abortable, fetchWithProgress, formatBytes, parsePages, safePath, uniqueNamer } from '../../js/util.js';
import { jpegOrientation } from '../../js/converters/image.js';
import { trimTime } from '../../js/converters/media.js';
import { makeZip } from '../../js/zip.js';

test('intervalos de páginas', () => {
  assert.deepEqual(parsePages('', 3), [0, 1, 2]);
  assert.deepEqual(parsePages('1-2, 5', 5), [0, 1, 4]);
  assert.deepEqual(parsePages('4-', 5), [3, 4]);
  assert.deepEqual(parsePages('-2; 2', 5), [0, 1]);
  assert.deepEqual(parsePages('3,1', 5), [2, 0]);
  for (const [spec, re] of [['6', /5 páginas/], ['0', /5 páginas/], ['3-1', /al revés/], ['a', /No se entiende/], ['-', /No se entiende/]]) assert.throws(() => parsePages(spec, 5), re, spec);
});

test('rutas de comprimidos sin salir de su carpeta', () => {
  for (const [p, expected] of [['../../x', 'x'], ['C:\\a\\b.txt', 'a/b.txt'], ['/etc/passwd', 'etc/passwd'], ['a/./b/../c', 'a/b/c'], ['..', 'archivo']]) assert.equal(safePath(p), expected);
});

test('nombres únicos', () => {
  const unique = uniqueNamer();
  assert.deepEqual(['a.png', 'A.png', 'a.png', 'x/.env', 'x/.env', 'x.y/z', 'x.y/z'].map(unique), ['a.png', 'A (2).png', 'a (3).png', 'x/.env', 'x/.env (2)', 'x.y/z', 'x.y/z (2)']);
});

test('tiempos de recorte', () => {
  assert.equal(trimTime(''), null);
  assert.equal(trimTime('1:02:03,5'), 3723.5);
  assert.equal(trimTime('90'), 90);
  for (const t of ['abc', '1:2:3:4', '-5', '1::2']) assert.throws(() => trimTime(t), /recorte/, t);
});

test('progreso de descarga con gzip: nunca pasa del 100 %', async () => {
  const body = new Uint8Array(3000);
  const native = globalThis.fetch;
  const progress = async (headers, hint) => {
    globalThis.fetch = async () => new Response(new ReadableStream({ start(c) { for (let i = 0; i < 3; i++) c.enqueue(body.subarray(i * 1000, (i + 1) * 1000)); c.close(); } }), { headers });
    const seen = [];
    const blob = await fetchWithProgress('x', (p) => seen.push(p), undefined, hint);
    assert.equal(blob.size, 3000);
    return seen;
  };
  try {
    assert.ok((await progress({ 'content-length': '900', 'content-encoding': 'gzip' }, 3000)).every((p) => p === null || (p > 0 && p <= 1)));
    assert.ok((await progress({ 'content-length': '900' })).every((p) => p <= 1));
    assert.equal((await progress({ 'content-length': '3000' })).at(-1), 1);
  } finally { globalThis.fetch = native; }
});

test('cancelar devuelve el control al momento', async () => {
  const ctrl = new AbortController();
  const p = abortable(new Promise(() => {}), ctrl.signal);
  ctrl.abort();
  await assert.rejects(p, { name: 'AbortError' });
  await assert.rejects(abortable(Promise.resolve(1), ctrl.signal), { name: 'AbortError' });
  assert.equal(await abortable(Promise.resolve(1), new AbortController().signal), 1);
});

test('orientación EXIF: datos ausentes o truncados cuentan como sin girar', () => {
  assert.equal(jpegOrientation(new Uint8Array()), 1);
  assert.equal(jpegOrientation(new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0, 20, 0x45, 0x78, 0x69, 0x66])), 1);
});

test('tamaños legibles', () => assert.equal(formatBytes(1536), '1,5 KB'));

test('ZIP: conserva nombres repetidos y fechas', { skip: !(await import('node:fs')).existsSync(new URL('../../vendor/fflate/fflate.js', import.meta.url)) && 'falta vendor/' }, async () => {
  const { unzipSync } = await import('../../vendor/fflate/fflate.js');
  const day = new Date(2020, 1, 3).getTime();
  const zip = await makeZip([{ name: 'a.txt', blob: new File(['1'], 'a.txt', { lastModified: day }) }, { name: 'a.txt', blob: new File(['2'], 'a.txt', { lastModified: 0 }) }]);
  assert.deepEqual(Object.keys(unzipSync(new Uint8Array(await zip.arrayBuffer()))), ['a.txt', 'a (2).txt']);
});
