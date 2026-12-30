// Documentos: PDF, DOCX, ODT, RTF, EPUB, PPTX, HTML, Markdown, TXT, Jupyter.
// Todos pasan por un HTML intermedio (ver doc/hub.js), así que cualquier
// entrada se puede escribir en cualquier salida.

import { readDocument, ipynbToPython } from '../doc/readers.js';
import { writeHtml, writeMarkdown, writeText, writeDocx, writeOdt, writeRtf, writeEpub } from '../doc/writers.js';
import { writePdf } from '../doc/pdf-writer.js';
import { openPdf } from '../loaders.js';
import { canvasToBlob, textBlob, fail, parsePages, throwIfAborted } from '../util.js';
import { extractPages, splitPages } from '../doc/pdf-edit.js';

const MAX_PIXELS = 67_000_000; // por encima, muchos navegadores devuelven un canvas en blanco

export const DOC_IN = ['pdf', 'docx', 'odt', 'rtf', 'epub', 'pptx', 'html', 'md', 'txt', 'ipynb'];
export const DOC_OUT = ['pdf', 'docx', 'odt', 'rtf', 'epub', 'html', 'md', 'txt'];

/** Escribe un hub en el formato pedido. Lo usan también hojas de cálculo y datos. */
export async function writeHub(hub, to, ctx, base = 'documento') {
  ctx.progress?.(null, 'Generando documento…');
  switch (to) {
    case 'html': return writeHtml(hub);
    case 'md': return writeMarkdown(hub, base);
    case 'txt': return writeText(hub);
    case 'docx': return writeDocx(hub);
    case 'odt': return writeOdt(hub);
    case 'rtf': return writeRtf(hub);
    case 'epub': return writeEpub(hub, base, ctx.opts);
    case 'pdf': return writePdf(hub, ctx.opts || {});
    default: return fail(`Salida de documento no soportada: ${to}`);
  }
}

async function pdfToImages(input, to, ctx) {
  const pdf = await openPdf((await input.bytes()).slice(), ctx.opts.password);
  try {
    const scale = Number(ctx.opts.dpi || 150) / 72;
    const pages = parsePages(ctx.opts.pages, pdf.numPages);
    const digits = String(pdf.numPages).length;
    const out = [];
    const canvas = document.createElement('canvas');
    for (const [i, index] of pages.entries()) {
      throwIfAborted(ctx.signal);
      ctx.progress(i / pages.length, `Renderizando página ${i + 1} de ${pages.length}`);
      const page = await pdf.getPage(index + 1);
      let vp = page.getViewport({ scale });
      const area = vp.width * vp.height;
      if (area > MAX_PIXELS) vp = page.getViewport({ scale: scale * Math.sqrt(MAX_PIXELS / area) });
      canvas.width = Math.ceil(vp.width); canvas.height = Math.ceil(vp.height);
      const c2d = canvas.getContext('2d');
      c2d.fillStyle = '#fff';
      c2d.fillRect(0, 0, canvas.width, canvas.height);
      // «print» no espera a requestAnimationFrame, que se detiene al cambiar de pestaña
      await page.render({ canvas, canvasContext: c2d, viewport: vp, intent: 'print' }).promise;
      const blob = await canvasToBlob(canvas, to === 'jpg' ? 'image/jpeg' : 'image/png', Number(ctx.opts.quality ?? 0.9));
      out.push({ name: `${input.base}-p${String(index + 1).padStart(digits, '0')}.${to}`, blob });
      page.cleanup();
    }
    return out;
  } finally {
    await (pdf.loadingTask?.destroy?.() ?? pdf.destroy?.());
  }
}

export default {
  id: 'document',
  routes: [
    {
      from: ['pdf'],
      to: ['png', 'jpg'],
      labels: { png: 'PNG (una imagen por página)', jpg: 'JPG (una imagen por página)' },
      options: ['dpi', 'quality', 'pages', 'password'],
      run: pdfToImages,
    },
    {
      from: ['pdf'],
      to: ['pdf'],
      allowSame: true,
      sameLabels: { pdf: 'PDF (extraer páginas)' },
      options: ['pages'],
      run: (input, to, ctx) => extractPages(input, ctx),
    },
    {
      from: ['pdf'],
      to: ['pdf-split'],
      labels: { 'pdf-split': 'PDF por página' },
      options: ['pages'],
      run: (input, to, ctx) => splitPages(input, ctx),
    },
    {
      from: ['ipynb'],
      to: ['py'],
      run: async (input) => textBlob(ipynbToPython(await input.text()), 'text/x-python'),
    },
    {
      from: DOC_IN,
      to: DOC_OUT,
      options: ['pdfPage', 'pdfOrientation', 'pages', 'password'],
      async run(input, to, ctx) {
        ctx.progress(null, 'Leyendo documento…');
        const hub = await readDocument(input, ctx);
        if (!hub.title) hub.title = input.base;
        return writeHub(hub, to, ctx, input.base);
      },
    },
  ],
};
