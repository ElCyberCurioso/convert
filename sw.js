// Modo sin conexión. `npm run build` rellena estas tres constantes al montar _site/.
//
//  - La aplicación (HTML, CSS, JS y tipografías) se guarda entera al instalarse, en
//    una caché por versión: nunca se mezclan archivos de dos versiones.
//  - Las librerías de vendor/ (54 MB) se guardan la primera vez que se usa cada una.
//  - Una versión nueva espera a que el usuario la acepte o cierre las pestañas.
const SHELL = [];
const VERSION = 'dev';
const VENDOR_VERSION = 'dev';

// El origen usuario.github.io lo comparten todos los sitios del usuario: el prefijo
// evita tocar cachés de otros
const PREFIX = 'converter-';
const SHELL_CACHE = `${PREFIX}app-${VERSION}`;
const VENDOR_CACHE = `${PREFIX}vendor-${VENDOR_VERSION}`;
const SCOPE = new URL('./', self.location).href;
const shellPaths = new Set(SHELL);

async function install() {
  const cache = await caches.open(SHELL_CACHE);
  await Promise.all(SHELL.map(async (path) => {
    // ?v= evita que la CDN entregue una copia de la versión anterior
    const res = await fetch(`${SCOPE}${path}?v=${VERSION}`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    await cache.put(SCOPE + path, res);
  }));
}

async function activate() {
  const names = await caches.keys();
  await Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== SHELL_CACHE && n !== VENDOR_CACHE).map((n) => caches.delete(n)));
  await self.clients.claim();
}

const match = async (name, url) => (await caches.open(name)).match(url, { ignoreVary: true });

async function fromVendor(event, url) {
  const hit = await match(VENDOR_CACHE, url);
  if (hit) return hit;
  const res = await fetch(event.request);
  if (res.status === 200) {
    const copy = res.clone();
    // Si no cabe en la cuota del navegador, simplemente no se guarda
    event.waitUntil(caches.open(VENDOR_CACHE).then((c) => c.put(url, copy)).catch(() => {}));
  }
  return res;
}

self.addEventListener('install', (e) => e.waitUntil(install()));
self.addEventListener('activate', (e) => e.waitUntil(activate()));
self.addEventListener('message', (e) => { if (e.data === 'activar') self.skipWaiting(); });
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = request.url.split(/[?#]/)[0];
  if (request.method !== 'GET' || request.headers.has('range') || !url.startsWith(SCOPE)) return;
  const path = url.slice(SCOPE.length).replace(/^index\.html$/, '');
  if (shellPaths.has(path)) event.respondWith(match(SHELL_CACHE, SCOPE + path).then((hit) => hit || fetch(request)));
  else if (path.startsWith('vendor/')) event.respondWith(fromVendor(event, url));
});
