// Utilidades de las suites de navegador (se ejecutan dentro de la página).
import { Input, convert, targetsFor } from '../../js/engine.js';
import { detectFormat } from '../../js/detect.js';
import { defaults } from '../../js/options.js';

export const assert = (cond, msg = 'condición falsa') => { if (!cond) throw new Error(msg); };
export const equal = (a, b, msg = '') => assert(a === b, `${msg ? `${msg}: ` : ''}esperado ${JSON.stringify(b)}, obtenido ${JSON.stringify(a)}`);
export const includes = (text, part) => assert(String(text).includes(part), `falta «${part}» en: ${String(text).slice(0, 400)}`);
export const excludes = (text, part) => assert(!String(text).includes(part), `sobra «${part}» en: ${String(text).slice(0, 400)}`);
export async function rejects(promise, re) {
  let err = null;
  try { await promise; } catch (e) { err = e; }
  assert(err, 'debía fallar y no lo hizo');
  assert(re.test(err.message), `mensaje inesperado: ${err.message}`);
}

/** Crea una entrada del motor a partir de bytes/texto, detectando su formato. */
export async function input(name, data, type = '') {
  const file = data instanceof File ? data : new File([data], name, { type });
  return new Input(file, (await detectFormat(file)).id);
}

/** Convierte y devuelve [{ name, blob }]. */
export async function run(inp, to, opts = {}, extra = {}) {
  return convert(inp, to, { opts: { ...defaults(), ...opts }, progress() {}, ...extra });
}
/** Convierte y devuelve la única salida como nueva entrada, para encadenar. */
export async function pipe(inp, to, opts) {
  const [out] = await run(inp, to, opts);
  return input(out.name, new File([out.blob], out.name, { type: out.blob.type }));
}
export const textOf = async (inp, to, opts) => (await run(inp, to, opts))[0].blob.text();

const GENERIC = ['hashes', 'zip', 'gz', 'b64', 'datauri', 'hex'];
/** Destinos propios de un formato (sin las utilidades comunes a cualquier archivo). */
export const ownTargets = (format) => targetsFor(format).map((t) => t.id).filter((id) => !GENERIC.includes(id));

/** Imagen de prueba: mitad izquierda roja, mitad derecha azul, franja superior verde. */
export function sampleCanvas(w = 64, h = 48, alpha = false) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#e02020'; g.fillRect(0, 0, w / 2, h);
  g.fillStyle = '#2040e0'; g.fillRect(w / 2, 0, w / 2, h);
  g.fillStyle = '#10c040'; g.fillRect(0, 0, w, h / 4);
  if (alpha) g.clearRect(0, h / 2, w / 4, h / 2);
  return c;
}
export const canvasBlob = (c, type = 'image/png', q = 0.95) => new Promise((r) => { c.toBlob(r, type, q); });
export async function pixelAt(blob, fx, fy) {
  const bmp = await createImageBitmap(blob);
  const c = document.createElement('canvas');
  c.width = bmp.width; c.height = bmp.height;
  const g = c.getContext('2d');
  g.drawImage(bmp, 0, 0);
  return { w: bmp.width, h: bmp.height, rgba: [...g.getImageData(Math.floor(fx * bmp.width), Math.floor(fy * bmp.height), 1, 1).data] };
}
export const near = (a, b, tol = 40) => a.every((v, i) => i > 2 || Math.abs(v - b[i]) <= tol);
export const RED = [224, 32, 32]; export const BLUE = [32, 64, 224]; export const GREEN = [16, 192, 64];

const TEST_TIMEOUT = 60_000;
const limited = (p) => {
  let t;
  return Promise.race([p, new Promise((_, rej) => { t = setTimeout(() => rej(new Error(`no terminó en ${TEST_TIMEOUT / 1000} s`)), TEST_TIMEOUT); })]).finally(() => clearTimeout(t));
};

export async function runSuite(name) {
  const tests = [];
  const mod = await import(`./suites/${name}.js`);
  await mod.default((title, fn) => tests.push([title, fn]));
  const results = [];
  window.testProgress = { results, current: '' }; // lo lee run.mjs si la página se bloquea
  for (const [title, fn] of tests) {
    window.testProgress.current = title;
    const t0 = performance.now();
    try { await limited((async () => fn())()); results.push({ name: title, ok: true, ms: performance.now() - t0 }); } catch (e) {
      results.push({ name: title, ok: false, ms: performance.now() - t0, error: e?.stack || String(e) });
    }
  }
  return results;
}
