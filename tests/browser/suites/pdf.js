import { input, run, pipe, textOf, equal, includes, excludes, rejects, assert, sampleCanvas, canvasBlob } from '../harness.js';
import { encryptedPdf } from '../fixtures.js';
import { MERGES } from '../../../js/engine.js';
import { defaults } from '../../../js/options.js';

const merge = (inputs) => MERGES.find((m) => m.id === 'merge-pdf').run(inputs, { opts: defaults(), progress() {} });

export default async (test) => {
  let five;
  test('PDF de cinco páginas', async () => {
    five = await pipe(await input('cinco.html', [1, 2, 3, 4, 5].map((n) => `<div data-pagebreak></div><h1>Hoja ${n}</h1><p>contenido</p>`).join('')), 'pdf');
    equal((await run(five, 'png', { dpi: '72' })).length, 5);
  });
  test('extraer páginas a un PDF nuevo', async () => {
    const out = await pipe(five, 'pdf', { pages: '2, 4-5' });
    const txt = await textOf(out, 'txt');
    includes(txt, 'Hoja 2'); includes(txt, 'Hoja 5'); excludes(txt, 'Hoja 1'); excludes(txt, 'Hoja 3');
  });
  test('un PDF por página', async () => {
    const parts = await run(five, 'pdf-split');
    equal(parts.length, 5);
    includes(await textOf(await input(parts[2].name, parts[2].blob), 'txt'), 'Hoja 3');
  });
  test('intervalo de páginas en imágenes y texto', async () => {
    const imgs = await run(five, 'jpg', { dpi: '72', pages: '4-' });
    equal(imgs.map((o) => o.name).join(), 'cinco-p4.jpg,cinco-p5.jpg');
    const txt = await textOf(five, 'txt', { pages: '3' });
    includes(txt, 'Hoja 3'); excludes(txt, 'Hoja 4');
    await rejects(run(five, 'png', { pages: '9' }), /5 páginas/);
    await rejects(run(five, 'png', { pages: 'x' }), /páginas/i);
  });
  test('PDF con contraseña', async () => {
    const pdf = await input('secreto.pdf', encryptedPdf('abc'));
    includes(await textOf(pdf, 'txt', { password: 'abc' }), 'Texto secreto');
    await rejects(run(pdf, 'txt'), /contraseña/);
    await rejects(run(pdf, 'txt', { password: 'mal' }), /incorrecta/);
  });
  test('un PDF cifrado no produce páginas en blanco al unirlo o extraerlo', async () => {
    const pdf = await input('secreto.pdf', encryptedPdf('abc'));
    await rejects(merge([five, pdf]), /secreto\.pdf.*contraseña/);
    await rejects(run(pdf, 'pdf'), /contraseña/);
  });
  test('unir PDF e imágenes en orden', async () => {
    const png = await input('a.png', await canvasBlob(sampleCanvas()));
    const [out] = await merge([png, five]);
    equal((await run(await input(out.name, out.blob), 'png', { dpi: '72' })).length, 6);
  });
  test('cancelar detiene el trabajo', async () => {
    const ctrl = new AbortController();
    const p = run(five, 'png', {}, { signal: ctrl.signal, progress: (v) => { if (v > 0.1) ctrl.abort(); } });
    let err; try { await p; } catch (e) { err = e; }
    assert(err?.name === 'AbortError', String(err));
  });
};
