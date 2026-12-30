// Operaciones sobre PDF existentes: extraer páginas y separarlo en un PDF por página.
// Las páginas se copian tal cual (texto, vectores y enlaces), sin rasterizar.

import { loadPdfLib } from '../loaders.js';
import { fail, parsePages, throwIfAborted } from '../util.js';

/** Abre un PDF para copiar sus páginas. pdf-lib no descifra: daría páginas en blanco. */
export async function loadPdfForEditing(input) {
  const { PDFDocument } = await loadPdfLib();
  let pdf;
  try {
    pdf = await PDFDocument.load(await input.bytes(), { ignoreEncryption: true, updateMetadata: false });
  } catch (e) {
    fail(`No se pudo leer «${input.name}»: el PDF está dañado (${e.message}).`);
  }
  if (pdf.isEncrypted) fail(`«${input.name}» está cifrado o protegido con contraseña y sus páginas no se pueden copiar. Quítale antes la protección.`);
  return pdf;
}

async function copyPages(src, indices) {
  const { PDFDocument } = await loadPdfLib();
  const out = await PDFDocument.create();
  for (const page of await out.copyPages(src, indices)) out.addPage(page);
  const title = src.getTitle();
  if (title) out.setTitle(title);
  out.setProducer('Converter');
  return new Blob([await out.save()], { type: 'application/pdf' });
}

export async function extractPages(input, ctx) {
  ctx.progress(null, 'Copiando páginas…');
  const src = await loadPdfForEditing(input);
  const pages = parsePages(ctx.opts.pages, src.getPageCount());
  if (pages.length === src.getPageCount() && !String(ctx.opts.pages || '').trim()) fail('Indica en los ajustes qué páginas quieres extraer (por ejemplo: 1-3, 5).');
  return { name: `${input.base}-paginas.pdf`, blob: await copyPages(src, pages) };
}

export async function splitPages(input, ctx) {
  const src = await loadPdfForEditing(input);
  const pages = parsePages(ctx.opts.pages, src.getPageCount());
  const digits = String(src.getPageCount()).length;
  const out = [];
  for (const [i, p] of pages.entries()) {
    throwIfAborted(ctx.signal);
    ctx.progress(i / pages.length, `Separando página ${p + 1}`);
    out.push({ name: `${input.base}-p${String(p + 1).padStart(digits, '0')}.pdf`, blob: await copyPages(src, [p]) });
  }
  return out;
}
