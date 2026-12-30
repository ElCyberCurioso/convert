import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coerce, parseCsv } from '../../js/converters/sheet.js';
import { findRecords, flatten, parseIni, parseTree, writeTree } from '../../js/data/serialize.js';
import subtitle from '../../js/converters/subtitle.js';
import { Input } from '../../js/engine.js';

test('CSV: tipos sin pérdidas', () => {
  for (const [v, expected] of [['12', 12], ['-1.5', -1.5], ['1e3', 1000], ['007', '007'], ['+34', '+34'], ['123456789012345', 123456789012345],
    ['1234567890123456', '1234567890123456'], ['0.1234567890123456789', '0.1234567890123456789'], ['', ''], ['1,5', '1,5']]) assert.equal(coerce(v), expected, v);
  for (const [v, expected] of [['1.234,56', 1234.56], ['1.234', 1234], ['3,5', 3.5], ['0,5', 0.5], ['12345678901234567890', '12345678901234567890']]) assert.equal(coerce(v, true), expected, v);
});

test('CSV: comillas, saltos dentro de celda, sep= y separador detectado', () => {
  assert.deepEqual(parseCsv('a,b\r\n"x ""y""\nz",2\r\n').rows, [['a', 'b'], ['x "y"\nz', 2]]);
  assert.deepEqual(parseCsv('sep=;\r\na;b\r\n1;2').rows, [['a', 'b'], [1, 2]]);
  assert.equal(parseCsv('nombre;nota\n"a, b, c, d";1\n"e, f, g, h";2').delim, ';');
  assert.equal(parseCsv('a\tb\n1\t2').delim, '\t');
});

test('INI: una clave __proto__ no toca el prototipo de los objetos', () => {
  const ini = parseIni('[__proto__]\ncontaminado=1\n[constructor.prototype]\notro=1\n[a]\nb=1\n[a.b]\nc=2');
  assert.equal({}.contaminado, undefined);
  assert.equal({}.otro, undefined);
  assert.ok(Object.hasOwn(ini, '__proto__'));
  assert.deepEqual(ini.a.b, { c: 2 });
});

test('INI: tipos, comentarios y listas', () => {
  assert.deepEqual({ ...parseIni('; nota\nn=5\nid=00123\ntel=12345678901234567890\nx[]=1\nx[]=2') }, { n: 5, id: '00123', tel: '12345678901234567890', x: [1, 2] });
});

test('JSON: los números grandes sobreviven', async () => {
  const src = '{"id":12345678901234567890}';
  assert.equal((await parseTree('json', src)).id, '12345678901234567890');
  assert.equal(await (await writeTree('json-min', await parseTree('json', src, { raw: true }))).text(), src);
  await assert.rejects(parseTree('json', '{mal'), /No se pudo interpretar el JSON/);
});

test('registros para tablas', () => {
  assert.deepEqual(findRecords({ r: { item: [1, 2] } }), [1, 2]);
  assert.deepEqual(findRecords({ servidor: { puerto: 80 } }), [{ puerto: 80 }]);
  assert.deepEqual(findRecords({ puerto: 80 }), [{ puerto: 80 }]);
  assert.equal(findRecords(5), null);
  assert.deepEqual(flatten({ a: { b: 1, c: [1, 2] } }), { 'a.b': 1, 'a.c': '1, 2' });
});

const convertSub = async (name, format, text, to, opts = {}) => (await subtitle.routes[0].run(new Input(new File([text], name), format), to, { opts, progress() {} })).text();

test('subtítulos: el formato básico viaja entre SRT, VTT y ASS', async () => {
  const srt = '1\n00:00:01,000 --> 00:00:02,500\n<i>Hola</i> <font color="red">y</font> <b>adiós</b>\n';
  assert.match(await convertSub('a.srt', 'srt', srt, 'vtt'), /00:00:01\.000 --> 00:00:02\.500\n<i>Hola<\/i> y <b>adiós<\/b>/);
  const ass = await convertSub('a.srt', 'srt', srt, 'ass');
  assert.match(ass, /\{\\i1\}Hola\{\\i0\} y \{\\b1\}adiós\{\\b0\}/);
  assert.match(await convertSub('a.ass', 'ass', ass, 'srt'), /<i>Hola<\/i> y <b>adiós<\/b>/);
  assert.match(await convertSub('a.srt', 'srt', srt, 'sbv'), /\nHola y adiós\n/);
  const cruzado = ass.replace(/\{\\i1\}.*/, '{\\pos(1,2)\\b1}uno {\\i1}dos{\\b0} tres');
  assert.match(await convertSub('a.ass', 'ass', cruzado, 'srt'), /<b>uno <i>dos<\/i><\/b><i> tres<\/i>/);
});
