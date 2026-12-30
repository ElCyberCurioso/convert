import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
import { OPS, opById, runOp, suggest } from '../../js/text/codecs.js';
import { allHashes, hmac, md4, ntlm, toHex } from '../../js/text/hash.js';

const run = (id, text, mode = 'utf8') => runOp(opById(id), text, mode).text;
const enc = new TextEncoder();

test('codificar y decodificar es reversible, también con acentos y emoji', () => {
  const text = 'Cañón ünï 100 % «a=b&c» 😀\tfin';
  for (const [e, d] of [['b64', 'd-b64'], ['b64url', 'd-b64'], ['b32', 'd-b32'], ['hex', 'd-hex'], ['hex-esc', 'd-hex'], ['url', 'd-url'],
    ['url-all', 'd-url'], ['form', 'd-form'], ['unicode', 'd-unicode'], ['json', 'd-json'],
    ['qp', 'd-qp'], ['bin', 'd-bin'], ['dec', 'd-dec']]) {
    assert.equal(run(d, run(e, text)), text, `${e} → ${d}`);
  }
  assert.equal(run('rot13', run('rot13', text)), text);
  assert.equal(run('d-puny', run('puny', 'ñandú.españa.es')), 'ñandú.españa.es');
});

test('Quoted-printable conserva emoji sin codificar', () => assert.equal(run('d-qp', 'hola 😀=20=C3=B1'), 'hola 😀 ñ'));

test('escapes: \\U de 8 cifras sí, \\U corto y \\N no se tocan', () => {
  assert.equal(run('d-unicode', '\\U0001F600 \\u00f1 \\x41 \\u{1F600}'), '😀 ñ A 😀');
  assert.equal(run('d-unicode', 'C:\\Users \\N'), 'C:\\Users \\N');
});

test('JSON: formatea y minifica sin redondear números', () => {
  const src = '{"id":12345678901234567890,"x":1.10,"y":[1,2]}';
  assert.match(run('json-fmt', src), /"id": 12345678901234567890/);
  assert.equal(JSON.stringify(JSON.parse(run('json-min', '{ "a" : [ 1, 2 ] }'))), '{"a":[1,2]}');
  assert.throws(() => run('json-fmt', '{mal'), /JSON no válido/);
});

test('fechas Unix en segundos, milisegundos, micro y nanosegundos', () => {
  for (const n of ['1735689600', '1735689600000', '1735689600000000', '1735689600000000000']) assert.match(run('timestamp', n), /2025-01-01T00:00:00\.000Z/, n);
  assert.match(run('timestamp', '2025-01-01T00:00:00Z'), /Segundos: +1735689600/);
  assert.match(run('timestamp', '0'), /1970-01-01T00/);
  assert.throws(() => run('timestamp', 'ayer'), /marca de tiempo/);
});

test('las sugerencias apuntan a operaciones que existen', () => {
  assert.deepEqual(suggest('{"a":1}'), ['json-fmt']);
  assert.deepEqual(suggest('1735689600'), ['timestamp']);
  assert.deepEqual(suggest('SG9sYSBtdW5kbw=='), ['d-b64']);
  for (const t of ['%C3%B1', 'xn--espaa-rta.es', '48 6f 6c 61', '&ntilde;', '\\u00f1']) {
    assert.ok(suggest(t).length && suggest(t).every((id) => opById(id)), t);
  }
  assert.equal(new Set(OPS.map((o) => o.id)).size, OPS.length, 'ids repetidos');
});

test('hashes iguales a los de OpenSSL en longitudes límite de bloque', async () => {
  const names = { md5: 'md5', sha1: 'sha1', sha256: 'sha256', sha384: 'sha384', sha512: 'sha512', sha3_256: 'sha3-256', sha3_512: 'sha3-512' };
  for (const n of [0, 1, 55, 56, 63, 64, 65, 71, 72, 73, 111, 112, 127, 128, 135, 136, 137, 1000]) {
    const bytes = Uint8Array.from({ length: n }, (_, i) => (i * 7 + n) & 255);
    for (const h of await allHashes(bytes, Object.keys(names))) {
      assert.equal(toHex(h.bytes), createHash(names[h.id]).update(bytes).digest('hex'), `${h.id} con ${n} bytes`);
    }
  }
});

test('MD4, NTLM, Keccak-256 y CRC32 con vectores publicados', async () => {
  assert.equal(toHex(md4(enc.encode('abc'))), 'a448017aaf21d8525fc10ae87aa6729d'); // RFC 1320
  assert.equal(toHex(ntlm('password')), '8846f7eaee8fb117ad06bdd830b7586c');
  const [keccak, crc] = await allHashes(enc.encode('123456789'), ['keccak256', 'crc32']);
  assert.equal(toHex(crc.bytes), 'cbf43926');
  assert.equal(toHex((await allHashes(new Uint8Array(), ['keccak256']))[0].bytes), 'c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470');
  assert.equal(keccak.bytes.length, 32);
});

test('HMAC igual al de OpenSSL, con claves cortas, largas y vacías', async () => {
  for (const key of ['', 'clave', 'k'.repeat(200)]) {
    for (const [algo, node] of [['MD5', 'md5'], ['SHA-1', 'sha1'], ['SHA-256', 'sha256'], ['SHA-512', 'sha512']]) {
      assert.equal(toHex(await hmac(algo, enc.encode(key), enc.encode('mensaje'))), createHmac(node, key).update('mensaje').digest('hex'), `${algo} «${key.slice(0, 5)}»`);
    }
  }
});
