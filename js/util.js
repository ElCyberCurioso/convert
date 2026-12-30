// Utilidades compartidas

export class UserError extends Error {}
/** Error pensado para mostrarse tal cual al usuario. */
export const fail = (msg) => { throw new UserError(msg); };

/** Decodifica texto: BOM → UTF-8 estricto → Windows-1252 (CSV de Excel antiguos). */
export function decodeText(bytes) {
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return new TextDecoder('utf-8').decode(bytes.subarray(3));
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes.subarray(2));
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes.subarray(2));
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

export const textBlob = (str, mime = 'text/plain', bom = false) =>
  new Blob(bom ? ['﻿', str] : [str], { type: `${mime};charset=utf-8` });

export const escapeHtml = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const escapeXml = (s) => escapeHtml(s).replace(/'/g, '&apos;')
  // caracteres de control no válidos en XML 1.0
  .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');

export function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new UserError('El navegador no pudo codificar la imagen.'))), mime, quality);
  });
}

export function bytesToBase64(bytes) {
  let out = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) out += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  return btoa(out);
}

export function base64ToBytes(b64) {
  // Admite Base64 estándar y URL-safe, con o sin saltos de línea y relleno
  const clean = b64.replace(/^data:[^,]*,/, '').replace(/[^A-Za-z0-9+/_-]/g, '')
    .replace(/-/g, '+').replace(/_/g, '/');
  if (clean.length % 4 === 1) throw new UserError('El texto no es Base64 válido.');
  const bin = atob(clean + '='.repeat((4 - (clean.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function blobToDataURL(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  return `data:${blob.type || 'application/octet-stream'};base64,${bytesToBase64(bytes)}`;
}

export function dataURLToBytes(url) {
  const m = /^data:([^;,]*)(;base64)?,(.*)$/s.exec(url);
  if (!m) return null;
  const bytes = m[2] ? base64ToBytes(m[3]) : new TextEncoder().encode(decodeURIComponent(m[3]));
  return { mime: m[1] || 'application/octet-stream', bytes };
}

const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
export function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  const u = ['KB', 'MB', 'GB'];
  let i = -1;
  do { n /= 1024; i++; } while (n >= 1024 && i < u.length - 1);
  return `${nf.format(n)} ${u[i]}`;
}

export const nextFrame = () => new Promise((r) => setTimeout(r, 0));

/** Nombre de archivo seguro (sin rutas ni caracteres problemáticos). */
export const safeName = (s) => String(s).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').trim() || 'archivo';

/**
 * Ruta interna de un comprimido sin salirse de su carpeta: quita «..», unidades
 * («C:») y barras iniciales, que un archivo hostil usa para escribir donde no debe.
 */
export const safePath = (p) => String(p).replace(/\\/g, '/').replace(/^[A-Za-z]:/, '').split('/')
  .filter((s) => s && s !== '.' && s !== '..').join('/') || 'archivo';

/**
 * Devuelve una función que evita nombres repetidos añadiendo « (2)», « (3)»…
 * `fold` ignora mayúsculas, como hacen Windows y macOS.
 */
export function uniqueNamer(fold = true) {
  const used = new Set();
  const key = (n) => (fold ? n.toLowerCase() : n);
  return (name) => {
    const dot = name.lastIndexOf('.');
    const cut = dot > name.lastIndexOf('/') + 1 ? dot : name.length;
    let n = name;
    for (let k = 2; used.has(key(n)); k++) n = `${name.slice(0, cut)} (${k})${name.slice(cut)}`;
    used.add(key(n));
    return n;
  };
}

/** `promise`, o un AbortError en cuanto se cancele (aunque el trabajo no sepa parar). */
export function abortable(promise, signal) {
  if (!signal) return promise;
  let onAbort;
  const aborted = new Promise((_, reject) => {
    onAbort = () => reject(new DOMException('Cancelado', 'AbortError'));
    if (signal.aborted) onAbort(); else signal.addEventListener('abort', onAbort, { once: true });
  });
  return Promise.race([aborted, promise]).finally(() => signal.removeEventListener('abort', onAbort));
}

export const throwIfAborted = (signal) => { if (signal?.aborted) throw new DOMException('Cancelado', 'AbortError'); };

// ---------------------------------------------------------------- JSON sin pérdidas
//
// JSON.parse redondea los números que no caben en un double (identificadores de
// 16 cifras o más). Los navegadores actuales dan al «reviver» el texto original.

/**
 * `raw`: conserva cada número tal como estaba escrito (para volver a escribir JSON).
 * Si no, los enteros que perderían cifras se devuelven como texto.
 */
export function parseJson(text, { raw = false } = {}) {
  text = text.replace(/^\uFEFF/, '');
  if (raw && JSON.rawJSON) {
    return JSON.parse(text, (k, v, ctx) => (typeof v === 'number' && ctx?.source && String(v) !== ctx.source ? JSON.rawJSON(ctx.source) : v));
  }
  if (!/\d{16}/.test(text)) return JSON.parse(text);
  return JSON.parse(text, (k, v, ctx) => (typeof v === 'number' && !Number.isSafeInteger(v) && /^-?\d+$/.test(ctx?.source || '') ? ctx.source : v));
}

// ---------------------------------------------------------------- intervalos de páginas

/** «1-3, 5, 8-» → índices desde 0, en el orden escrito. Vacío = todas. */
export function parsePages(spec, total) {
  const text = String(spec ?? '').trim();
  if (!text) return Array.from({ length: total }, (_, i) => i);
  const out = [];
  for (const part of text.split(/[,;]/).map((s) => s.trim()).filter(Boolean)) {
    const m = /^(\d+)?\s*(-)?\s*(\d+)?$/.exec(part);
    if (!m || (!m[1] && !m[3])) fail(`No se entiende «${part}» en las páginas: usa por ejemplo 1-3, 5, 8-.`);
    const from = m[1] ? Number(m[1]) : 1;
    const to = m[3] ? Number(m[3]) : m[2] ? total : from;
    if (from < 1 || from > total || to > total) fail(`El documento tiene ${total} páginas: «${part}» queda fuera.`);
    if (to < from) fail(`El intervalo de páginas «${part}» está al revés.`);
    for (let p = from; p <= to; p++) out.push(p - 1);
  }
  return [...new Set(out)];
}

/**
 * Descarga con progreso, devolviendo un Blob. `sizeHint` es el tamaño aproximado
 * sin comprimir: con gzip (GitHub Pages) Content-Length no sirve de referencia.
 */
export async function fetchWithProgress(url, onProgress, signal, sizeHint = 0) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status} al descargar ${url}`);
  const total = res.headers.get('content-encoding') ? sizeHint : Number(res.headers.get('content-length')) || sizeHint;
  if (!res.body || !total) return res.blob();
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onProgress?.(Math.min(1, got / total));
  }
  return new Blob(chunks, { type: res.headers.get('content-type') || '' });
}
