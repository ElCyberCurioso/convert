import { input, run, pipe, textOf, ownTargets, assert, equal, includes, excludes, sampleCanvas, canvasBlob } from '../harness.js';
import { pptx } from '../fixtures.js';
import { blobToDataURL } from '../../../js/util.js';
import { DOC_OUT } from '../../../js/converters/document.js';
import { hubBlocks, makeHub } from '../../../js/doc/hub.js';

const markdown = (img) => `# Cañón de prueba

Un párrafo con **negrita**, *cursiva*, \`código\` y [enlace](https://example.com/a?b=1&c=2). Română: ș ț; Ελληνικά; Кириллица.

- [x] hecho
- [ ] pendiente

1. uno
2. dos
   - anidado

| Nombre | Valor |
|---|---|
| Ñandú | 1 |

> Cita

\`\`\`js
const a = 1 < 2;
\`\`\`

![foto](${img})
`;

export default async (test) => {
  const img = await blobToDataURL(await canvasBlob(sampleCanvas(32, 24)));
  const src = { md: await input('doc.md', markdown(img)) };

  for (const f of DOC_OUT.filter((x) => x !== 'md')) {
    test(`crea ${f} desde Markdown`, async () => { src[f] = await pipe(src.md, f); equal(src[f].format, f); });
  }
  test('crea pptx, ipynb y txt', async () => {
    src.pptx = await input('diapos.pptx', await pptx());
    src.ipynb = await input('nb.ipynb', JSON.stringify({ nbformat: 4, metadata: {}, cells: [{ cell_type: 'markdown', source: ['# Cañón de prueba'] }, { cell_type: 'code', source: 'print(1)', outputs: [{ output_type: 'stream', text: '1\n' }] }] }));
    equal(src.pptx.format, 'pptx'); equal(src.ipynb.format, 'ipynb');
  });
  for (const f of ['md', 'html', 'docx', 'odt', 'rtf', 'epub', 'pdf', 'txt', 'pptx', 'ipynb']) {
    test(`${f} → todos los documentos conserva el texto`, async () => {
      const list = ownTargets(f).filter((t) => DOC_OUT.includes(t) && t !== f);
      assert(list.length >= 7, `solo ${list.length} destinos`);
      await Promise.all(list.map(async (to) => {
        const [o] = await run(src[f], to);
        const out = await input(o.name, new File([o.blob], o.name));
        if (o.name.endsWith('.zip')) return;
        equal(out.format, to, `${f} → ${to}`);
        includes(to === 'txt' || to === 'md' || to === 'html' ? await out.text() : await textOf(out, 'txt'), 'Cañón de prueba');
      }));
    });
  }
  test('tablas de documentos → CSV', async () => {
    for (const f of ['md', 'html', 'docx', 'odt']) includes(await textOf(src[f], 'csv'), 'Ñandú,1');
  });
  test('las casillas de las listas de tareas no se pierden', async () => {
    const txt = await textOf(src.md, 'txt');
    includes(txt, '☑ hecho'); includes(txt, '☐ pendiente');
    includes(await textOf(src.docx, 'txt'), '☑ hecho');
  });
  test('la cabecera YAML de un Markdown no aparece como texto', async () => {
    const md = await input('post.md', '---\ntitle: "Mi título"\ndate: 2024-01-01\n---\n\nHola\n');
    const html = await textOf(md, 'html');
    includes(html, '<title>Mi título</title>'); excludes(html, 'date:');
    includes(await textOf(await input('b.md', '---\n\nNo es cabecera\n\n---\n'), 'html'), '<hr>');
  });
  test('el HTML de salida queda inerte', async () => {
    const evil = `<p onclick="x()">hola</p><script>alert(1)</script><iframe src="x"></iframe>
      <a href="java&#10;script:alert(1)">a</a><a href="&#1;javascript:alert(2)">b</a><a href=" JaVaScRiPt:alert(3)">c</a><a href="https://ok.example/">d</a>`;
    const { doc } = makeHub(evil);
    equal(doc.querySelectorAll('script,iframe,[onclick]').length, 0);
    equal([...doc.querySelectorAll('a')].map((a) => a.getAttribute('href')).join('|'), '|||https://ok.example/');
  });
  test('una celda más alta que la página se reparte en el PDF', async () => {
    const words = Array.from({ length: 2500 }, (_, i) => `palabra${i}`).join(' ');
    const html = await input('t.html', `<table><tr><th>A</th><th>B</th></tr><tr><td>${words}</td><td>corta</td></tr></table><p>después</p>`);
    const back = await textOf(await pipe(html, 'pdf'), 'txt');
    const found = new Set(back.match(/palabra\d+/g));
    assert(found.size > 2400, `solo se ven ${found.size} de 2500 palabras`);
    includes(back, 'después');
  });
  test('los caracteres invisibles no salen como «?» en el PDF', async () => {
    const txt = await input('t.txt', 'a\u200bb \u2764\ufe0f co\u00adoperar\ufeff fin');
    excludes(await textOf(await pipe(txt, 'pdf'), 'txt'), '?');
  });
  test('modelo de bloques: listas, citas y código', () => {
    const b = hubBlocks(makeHub('<ul><li>a<ul><li>b</li></ul></li></ul><blockquote><p>c</p></blockquote><pre>d\n e</pre>'));
    equal(b.map((x) => x.t).join(), 'list,quote,code');
    equal(b[0].items[0][1].t, 'list'); equal(b[2].text, 'd\n e');
  });
  test('PDF de 300 párrafos en un tiempo razonable', async () => {
    const t = performance.now();
    await run(await input('largo.txt', Array.from({ length: 300 }, (_, i) => `Párrafo ${i} ${'texto de relleno '.repeat(20)}`).join('\n\n')), 'pdf');
    assert(performance.now() - t < 20000, `${performance.now() - t} ms`);
  });
};
