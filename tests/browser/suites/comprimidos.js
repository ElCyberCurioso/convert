import { input, run, pipe, textOf, ownTargets, assert, equal, includes, rejects } from '../harness.js';
import { loadFflate, VENDOR } from '../../../js/loaders.js';

export default async (test) => {
  const { zipSync, unzipSync, strToU8, strFromU8 } = await loadFflate();
  const files = { 'carpeta/año.txt': strToU8('Cañón'), 'b.txt': strToU8('dos') };
  const src = { zip: await input('muestra.zip', zipSync(files)) };

  for (const f of ['7z', 'tar', 'tgz', 'tbz2', 'txz']) {
    test(`crea ${f}`, async () => { src[f] = await pipe(src.zip, f); equal(src[f].format, f); });
  }
  test('gz, bz2 y xz con un .tar dentro', async () => {
    for (const [f, from] of [['gz', 'tgz'], ['bz2', 'tbz2'], ['xz', 'txz']]) src[f] = await input(`muestra.${f}`, await src[from].bytes());
  });
  for (const f of ['zip', '7z', 'tar', 'tgz', 'tbz2', 'txz', 'gz', 'bz2', 'xz']) {
    test(`${f} → todos sus destinos sin perder archivos`, async () => {
      await Promise.all(ownTargets(f).filter((t) => t !== 'unpack').map(async (to) => {
        const out = await pipe(src[f], to);
        equal(out.format, to, `${f} → ${to}`);
      }));
      const list = await run(src[f], 'unpack');
      equal(list.map((o) => o.name).sort().join(), 'b.txt,carpeta/año.txt');
      equal(await list.find((o) => o.name.endsWith('año.txt')).blob.text(), 'Cañón');
    });
  }
  test('7Z y ZIP cifrados', async () => {
    const sz = await (await import(`${VENDOR}7z/7zz.es6.js`)).default({ print() {}, printErr() {} });
    sz.FS.writeFile('/s.txt', 'secreto');
    sz.callMain(['a', '-t7z', '-pclave', '-mhe=on', '/s.7z', '/s.txt']);
    sz.callMain(['a', '-tzip', '-pclave', '/s.zip', '/s.txt']);
    for (const f of ['7z', 'zip']) {
      const enc = await input(`s.${f}`, sz.FS.readFile(`/s.${f}`));
      equal(await (await run(enc, 'unpack', { password: 'clave' }))[0].blob.text(), 'secreto', f);
      await rejects(run(enc, 'unpack'), /protegido con contraseña/);
      await rejects(run(enc, 'unpack', { password: 'mal' }), /incorrecta/);
    }
  });
  test('las rutas «../» de un comprimido hostil se neutralizan', async () => {
    const evil = await input('evil.zip', zipSync({ '../../fuera.txt': strToU8('x'), 'C:\\win\\y.txt': strToU8('y'), 'ok/../z.txt': strToU8('z') }));
    const names = Object.keys(unzipSync(await (await pipe(await pipe(evil, 'tar'), 'zip')).bytes()));
    assert(names.length === 3 && names.every((n) => !n.split(/[\\/]/).includes('..') && !/^[\\/]|:/.test(n)), names.join());
  });
  test('no quedan workers abiertos', async () => {
    const Native = window.Worker;
    const open = new Set();
    window.Worker = class extends Native { constructor(...a) { super(...a); open.add(this); } terminate() { open.delete(this); super.terminate(); } };
    try { await run(src.zip, 'unpack'); await run(src['7z'], 'zip'); await run(await input('mala.zip', new Uint8Array([0x50, 0x4b, 3, 4, 9, 9])), 'unpack').catch(() => {}); } finally { window.Worker = Native; }
    equal(open.size, 0);
  });
  test('hashes, Base64, Data URI, hex y GZIP de cualquier archivo', async () => {
    const f = await input('hola.txt', 'hola');
    includes(await textOf(f, 'hashes'), 'b221d9dbb083a7f33428d7c2a3c3198ae925614d70210e28716ccaa7cd4ddb79');
    equal(await textOf(f, 'b64'), 'aG9sYQ==');
    includes(await textOf(f, 'hex'), '68 6f 6c 61');
    equal(strFromU8(await (await pipe(await pipe(f, 'gz'), 'unpack')).bytes()), 'hola');
    equal((await run(await input('x.b64', 'iVBORw0KGgoAAAANSUhEUg=='), 'decoded'))[0].name, 'x.png');
  });
  test('fuentes: TTF ↔ WOFF ↔ WOFF2 siguen siendo válidas', async () => {
    const ttf = await input('mono.ttf', await (await fetch(`${VENDOR}fonts/DejaVuSansMono.ttf`)).blob());
    const woff = await pipe(ttf, 'woff'); const woff2 = await pipe(ttf, 'woff2');
    for (const f of [woff, woff2, await pipe(woff, 'sfnt'), await pipe(woff2, 'sfnt'), await pipe(woff2, 'woff')]) {
      await new FontFace('prueba', (await f.bytes()).slice().buffer).load();
    }
    includes(await textOf(woff2, 'css-font'), "font-family: 'DejaVu Sans Mono'");
  });
};
