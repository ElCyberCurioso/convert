// Creación de archivos ZIP con fflate (descargas en lote, combinados y conversiones).

import { loadFflate } from './loaders.js';
import { uniqueNamer } from './util.js';

// Formatos que ya están comprimidos: se guardan tal cual, volver a comprimirlos solo gasta tiempo
const COMPRESSED = /\.(zip|gz|tgz|7z|rar|xz|bz2|jpe?g|png|gif|webp|avif|heic|mp[34]|m4[av]|aac|ogg|opus|flac|webm|mkv|mov|docx|xlsx|pptx|odt|ods|epub|pdf|woff2?)$/i;

// El formato ZIP solo admite fechas entre 1980 y 2099
const validTime = (t) => { const y = new Date(t || NaN).getFullYear(); return y >= 1980 && y <= 2099; };

/** files: [{ name, blob }] (`blob` puede ser un File, que conserva su fecha). */
export async function makeZip(files, { fold = true, onFile } = {}) {
  const { zipSync } = await loadFflate();
  const unique = uniqueNamer(fold);
  const entries = {};
  for (const [i, f] of files.entries()) {
    onFile?.(f, i);
    entries[unique(f.name.replace(/^\/+/, ''))] = [new Uint8Array(await f.blob.arrayBuffer()), {
      level: COMPRESSED.test(f.name) ? 0 : 6,
      ...(validTime(f.blob.lastModified) ? { mtime: f.blob.lastModified } : {}),
    }];
  }
  return new Blob([zipSync(entries)], { type: 'application/zip' });
}
