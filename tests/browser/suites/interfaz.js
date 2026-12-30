import { assert, equal, includes, sampleCanvas, canvasBlob } from '../harness.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const until = async (fn, what, ms = 15000) => {
  for (const t0 = performance.now(); ;) {
    const v = fn();
    if (v) return v;
    if (performance.now() - t0 > ms) throw new Error(`no llegó: ${what}`);
    await new Promise((r) => { setTimeout(r, 25); });
  }
};
const drop = (files) => {
  const dt = new DataTransfer();
  files.forEach((f) => dt.items.add(f));
  window.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
};
const button = (text, el = document) => $$('button', el).find((b) => b.textContent.trim().startsWith(text) || b.getAttribute('aria-label')?.startsWith(text));
const setSelect = (sel, v) => { sel.value = v; sel.dispatchEvent(new Event('change')); };

export default async (test) => {
  localStorage.clear();
  test('catálogo y estadísticas', () => {
    assert(Number($('#stat-formats').textContent) >= 81);
    assert($$('#catalog .chip').length > 100);
    const s = $('.cat-search'); s.value = 'heic'; s.dispatchEvent(new Event('input'));
    equal($$('.cat-grid .chip:not([hidden])').length, 1);
    includes($('.cat-detail').textContent, 'HEIC');
    s.value = ''; s.dispatchEvent(new Event('input'));
  });
  test('añadir por arrastre, convertir en lote y descargar', async () => {
    const png = await canvasBlob(sampleCanvas());
    drop([new File([png], 'a.png'), new File([png], 'b.png'), new File(['x,y\n1,2'], 'c.csv')]);
    await until(() => $$('.card').length === 3, 'las tarjetas');
    button('Convertir 3').click();
    await until(() => $$('.card[data-status="done"]').length === 3, 'las conversiones');
    equal($$('.output a[download]').length, 3);
    assert($$('.output a[download]').every((a) => a.href.startsWith('blob:')));
  });
  test('el orden de la cola se puede cambiar (importa al unir en PDF)', async () => {
    button('Bajar a.png').click();
    equal($$('.card .card-title .name').map((n) => n.textContent).join(), 'b.png,a.png,c.csv');
    button('Subir a.png').click();
    equal($$('.card .card-title .name').map((n) => n.textContent).join(), 'a.png,b.png,c.csv');
  });
  test('ajustes: se recuerdan, salvo los propios de un archivo, y se restablecen', async () => {
    setSelect($('.card .target'), 'jpg');
    const q = await until(() => $('#opt-quality'), 'el ajuste de calidad');
    q.value = '0.3'; q.dispatchEvent(new Event('input'));
    equal(JSON.parse(localStorage.getItem('converter:opts')).quality, 0.3);
    button('Restablecer').click();
    equal($('#opt-quality').value, '0.85');
    for (const k of ['password', 'trimStart', 'trimEnd', 'subShift', 'pages']) assert(!(k in JSON.parse(localStorage.getItem('converter:opts') || '{}')), `se guardó ${k}`);
  });
  test('unir en un solo PDF', async () => {
    button('Quitar c.csv').click();
    button('Unir en un solo PDF').click();
    await until(() => $('#merge-result[data-status="done"]'), 'el PDF combinado');
    includes($('#merge-result .output .name').textContent, '.pdf');
    button('Vaciar').click();
    equal($$('.card').length, 0);
  });
  test('un error se explica en la tarjeta y permite reintentar', async () => {
    drop([new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0])], 'rota.png')]);
    await until(() => $('.card'), 'la tarjeta');
    button('Convertir', $('.card')).click();
    await until(() => $('.card[data-status="error"]'), 'el error');
    includes($('.card .msg').textContent, 'decodificar');
    assert(button('Reintentar'));
    button('Vaciar').click();
  });
  test('pestaña Texto', async () => {
    location.hash = '#texto';
    await until(() => !$('#panel-text').hidden, 'la pestaña Texto');
    const inp = $('#tt-input');
    const type = (v) => { inp.value = v; inp.dispatchEvent(new Event('input')); };
    $('[data-op="b64"]').click(); type('Cañón');
    await until(() => $('#tt-output').value === 'Q2HDscOzbg==', 'Base64');
    $('[data-op="hashes"]').click();
    await until(() => $('#tt-hashes').textContent.includes('SHA3-256'), 'los hashes');
    $('[data-op="d-html"]').click(); type('&lt;Ca&ntilde;&#xf3;n &#128512;&gt;');
    await until(() => $('#tt-output').value === '<Cañón 😀>', 'las entidades HTML');
    $('[data-op="json-fmt"]').click(); type('{"a":[1,12345678901234567890]}');
    await until(() => $('#tt-output').value.includes('\n    12345678901234567890'), 'el JSON formateado');
    $('#tab-files').click();
    assert(!$('#panel-files').hidden);
    equal(location.hash, '');
  });
  test('tema', () => {
    const before = getComputedStyle(document.body).backgroundColor;
    $('#theme').click();
    assert(getComputedStyle(document.body).backgroundColor !== before);
    $('#theme').click();
    equal(getComputedStyle(document.body).backgroundColor, before);
  });
  test('todos los controles tienen nombre accesible', () => {
    const nameless = $$('button, a[href], input, select, textarea').filter((el) => !el.closest('[hidden]')
      && !(el.textContent.trim() || el.getAttribute('aria-label') || el.title || el.labels?.length));
    equal(nameless.map((e) => e.outerHTML.slice(0, 80)).join(), '');
    const ids = $$('[id]').map((e) => e.id);
    equal(ids.filter((x, i) => ids.indexOf(x) !== i).join(), '', 'ids repetidos');
  });
};
