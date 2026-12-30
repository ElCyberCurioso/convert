#!/usr/bin/env node
// Servidor estático local que imita GitHub Pages: sirve el repo bajo una
// subruta (/converter/ por defecto) y sin cabeceras especiales.
//
//   npm run serve                 -> http://localhost:8080/converter/
//   PORT=3000 BASE=/ npm run serve
//   SITE=_site npm run serve      -> sirve el sitio ya construido (con modo sin conexión)

import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
  '.ttf': 'font/ttf', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.bcmap': 'application/octet-stream', '.pfb': 'application/octet-stream', '.md': 'text/markdown; charset=utf-8',
};

/**
 * Crea el servidor. `mounts` sirve prefijos desde otra carpeta (lo usan los tests
 * para ofrecer tests/ junto al sitio construido).
 */
export function createSiteServer({ root = repo, base = '/converter/', mounts = {} } = {}) {
  return createServer((req, res) => {
    const end = (code, text) => { res.writeHead(code); res.end(text); };
    let path;
    try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { return end(400, 'Bad request'); }
    if (path === '/' && base !== '/') { res.writeHead(302, { Location: base }); res.end(); return undefined; }
    if (!path.startsWith(base)) return end(404, 'Not found');
    path = path.slice(base.length);
    const mount = Object.keys(mounts).find((m) => path.startsWith(m));
    const dir = resolve(mount ? mounts[mount] : root);
    let file = normalize(join(dir, mount ? path.slice(mount.length) : path));
    const inside = file === dir || file === dir + sep || file.startsWith(dir.endsWith(sep) ? dir : dir + sep);
    if (!inside || /(^|[\\/])(node_modules|\.git)([\\/]|$)/.test(file.slice(dir.length))) return end(403, 'Forbidden');
    try {
      if (statSync(file).isDirectory()) file = join(file, 'index.html');
      const st = statSync(file);
      res.writeHead(200, {
        'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream',
        'Content-Length': st.size,
        'Cache-Control': 'no-cache',
      });
      if (req.method === 'HEAD') res.end();
      else createReadStream(file).pipe(res);
    } catch {
      end(404, 'Not found');
    }
    return undefined;
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 8080);
  const base = (process.env.BASE || '/converter/').replace(/\/?$/, '/');
  const root = resolve(repo, process.env.SITE || '.');
  // Solo en la interfaz local: el repositorio no queda expuesto a la red
  createSiteServer({ root, base }).listen(port, process.env.HOST || 'localhost', () => console.log(`Converter en http://localhost:${port}${base}`));
}
