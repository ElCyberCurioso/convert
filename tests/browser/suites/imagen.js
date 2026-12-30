import { input, run, pipe, ownTargets, assert, equal, rejects, sampleCanvas, canvasBlob, pixelAt, near, RED, BLUE, GREEN } from '../harness.js';
import { jpegWithOrientation, multipageTiff } from '../fixtures.js';
import { FORMATS } from '../../../js/formats.js';
import { loadPsd } from '../../../js/loaders.js';
import { targetSize } from '../../../js/converters/image.js';

const VIDEOISH = new Set(['video', 'audio']);

export default async (test) => {
  const png = await input('muestra.png', await canvasBlob(sampleCanvas()));
  const sources = { png };
  const targets = (f) => ownTargets(f).filter((t) => !VIDEOISH.has(FORMATS[t].cat));

  for (const f of ['jpg', 'webp', 'avif', 'gif', 'bmp', 'ico', 'tiff', 'svg']) {
    test(`crea ${f}`, async () => { sources[f] = await pipe(png, f); equal(sources[f].format, f); });
  }
  test('crea psd', async () => {
    const psd = (await loadPsd()).writePsd({ width: 64, height: 48, canvas: sampleCanvas() });
    sources.psd = await input('muestra.psd', psd);
    equal(sources.psd.format, 'psd');
  });
  for (const f of ['png', 'jpg', 'webp', 'avif', 'gif', 'bmp', 'ico', 'tiff', 'svg', 'psd']) {
    test(`${f} → todo, con los colores en su sitio`, async () => {
      const list = targets(f);
      assert(list.length >= 8, `solo ${list.length} destinos`);
      for (const to of list) {
        const out = await pipe(sources[f], to, { pdfPage: 'image' });
        equal(out.format, to === 'gif-frame' ? 'gif' : to, `${f} → ${to}`);
      }
      const back = await pixelAt((await run(sources[f], f === 'png' ? 'webp' : 'png'))[0].blob, 0.2, 0.7);
      assert(near(back.rgba, RED, 60), `izquierda: ${back.rgba}`);
      const right = await pixelAt((await run(sources[f], f === 'png' ? 'webp' : 'png'))[0].blob, 0.8, 0.7);
      assert(near(right.rgba, BLUE, 60), `derecha: ${right.rgba}`);
    });
  }
  test('la transparencia se conserva o se aplana según el destino', async () => {
    const alpha = await input('alfa.png', await canvasBlob(sampleCanvas(64, 48, true)));
    equal((await pixelAt((await run(alpha, 'webp'))[0].blob, 0.1, 0.9)).rgba[3], 0, 'webp');
    assert(near((await pixelAt((await run(alpha, 'jpg', { background: '#10c040' }))[0].blob, 0.1, 0.9)).rgba, GREEN), 'jpg con fondo');
    equal((await pixelAt((await run(alpha, 'gif'))[0].blob, 0.1, 0.9)).rgba[3], 0, 'gif');
  });
  test('redimensionado', async () => {
    equal(targetSize(4000, 2000, { resize: '1920' }).join(), '1920,960');
    equal(targetSize(100, 50, { resize: '1920' }).join(), '100,50');
    equal(targetSize(100, 50, { resize: '200%' }).join(), '200,100');
    equal((await pixelAt((await run(png, 'png', { resize: '50%' }))[0].blob, 0, 0)).w, 32);
  });
  test('JPG con orientación EXIF → PDF no sale girado', async () => {
    const jpg = await input('foto.jpg', await jpegWithOrientation(6));
    const [page] = await run(await pipe(jpg, 'pdf', { pdfPage: 'image' }), 'png', { dpi: '96' });
    const top = await pixelAt(page.blob, 0.4, 0.2);
    assert(top.h > top.w, `la página debía ser vertical: ${top.w}×${top.h}`);
    assert(near(top.rgba, RED, 60), `arriba debía ser rojo: ${top.rgba}`);
  });
  test('un JPG sin girar se incrusta sin recomprimir', async () => {
    const jpg = await input('foto.jpg', await jpegWithOrientation(1));
    const pdf = new Uint8Array(await (await run(jpg, 'pdf'))[0].blob.arrayBuffer());
    const needle = (await jpg.bytes()).subarray(0, 64);
    let found = false;
    for (let i = 0; i < pdf.length - 64 && !found; i++) found = needle.every((v, k) => pdf[i + k] === v);
    assert(found, 'los bytes originales no están en el PDF');
  });
  test('SVG con proporción distinta a su viewBox no se deforma', async () => {
    const svg = await input('a.svg', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100" viewBox="0 0 10 10"><rect width="10" height="10" fill="#e02020"/></svg>');
    const [{ blob }] = await run(svg, 'png', { resize: '100%' });
    equal((await pixelAt(blob, 0.05, 0.5)).rgba[3], 0, 'margen lateral');
    assert(near((await pixelAt(blob, 0.5, 0.5)).rgba, RED), 'centro');
  });
  test('ICO «Solo 256 px» respeta el tamaño aunque la imagen sea pequeña', async () => {
    const b = new Uint8Array(await (await run(png, 'ico', { icoSizes: '256' }))[0].blob.arrayBuffer());
    equal(b[4], 1, 'nº de iconos'); equal(b[6], 0, 'ancho (0 = 256)');
  });
  test('TIFF de varias páginas: ninguna se pierde', async () => {
    const tiff = await input('escaneo.tif', multipageTiff([RED, GREEN, BLUE]));
    const pages = await run(tiff, 'png');
    equal(pages.length, 3);
    assert(near((await pixelAt(pages[2].blob, 0.5, 0.5)).rgba, BLUE), 'página 3');
    equal((await run(await pipe(tiff, 'pdf'), 'png', { dpi: '72' })).length, 3, 'páginas del PDF');
  });
  test('una imagen dañada da un mensaje claro', async () => {
    const bad = await input('rota.png', new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4, 5]));
    await rejects(run(bad, 'jpg'), /no pudo decodificar/);
  });
};
