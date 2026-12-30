#!/usr/bin/env node
// Pruebas de extremo a extremo en Chrome/Edge real, sin dependencias: habla el
// protocolo de DevTools con el WebSocket de Node (>= 22). Cada suite corre en su
// propia pestaña, todas a la vez, dentro de la página real (misma CSP).
//
//   npm run test:browser                    todas las suites sobre el repositorio
//   npm run test:browser -- imagen video    solo algunas
//   SITE=_site npm run test:browser         sobre el sitio construido (+ prueba sin conexión)
//   CHROME_PATH=/ruta/chrome …              navegador concreto

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSiteServer } from '../../scripts/serve.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');
const site = process.env.SITE ? resolve(repo, process.env.SITE) : null;
const TIMEOUT = Number(process.env.TEST_TIMEOUT || 180_000);
const BASE = '/converter/';

const all = readdirSync(join(here, 'suites')).map((f) => f.replace(/\.js$/, ''));
const wanted = process.argv.slice(2);
const suites = wanted.length ? all.filter((s) => wanted.includes(s)) : all;

function findChrome() {
  const { env, platform } = process;
  const list = [env.CHROME_PATH];
  if (platform === 'win32') {
    for (const dir of [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA]) {
      if (dir) list.push(join(dir, 'Google/Chrome/Application/chrome.exe'), join(dir, 'Microsoft/Edge/Application/msedge.exe'));
    }
  } else if (platform === 'darwin') list.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  else list.push('/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser');
  const found = list.find((p) => p && existsSync(p));
  if (!found) throw new Error('No se encontró Chrome ni Edge: indica la ruta en CHROME_PATH.');
  return found;
}

async function launch() {
  const profile = mkdtempSync(join(tmpdir(), 'converter-test-'));
  const args = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--disable-extensions', '--mute-audio', '--window-size=1280,900', '--lang=es-ES'];
  if (process.env.CI) args.push('--no-sandbox', '--disable-dev-shm-usage');
  const proc = spawn(findChrome(), [...args, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((res, rej) => {
    let out = '';
    proc.stderr.on('data', (d) => { out += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(out); if (m) res(m[1]); });
    proc.on('exit', () => rej(new Error(`El navegador no arrancó:\n${out}`)));
  });
  const ws = new WebSocket(url);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('No se pudo conectar con DevTools')); });
  let id = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (!m.id) { listeners.forEach((fn) => fn(m)); return; }
    const p = pending.get(m.id);
    pending.delete(m.id);
    if (m.error) p.rej(new Error(m.error.message)); else p.res(m.result);
  };
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
    pending.set(++id, { res, rej });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const close = async () => {
    const gone = new Promise((r) => { proc.on('exit', r); });
    await send('Browser.close').catch(() => {});
    await Promise.race([gone, new Promise((r) => { setTimeout(r, 5000); })]);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* lo borrará el sistema */ }
  };
  return { send, listeners, close };
}

async function openPage(browser, url) {
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const errors = [];
  const loaded = new Set();
  browser.listeners.add((m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Page.loadEventFired') { loaded.forEach((fn) => fn()); loaded.clear(); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Log.entryAdded' && m.params.entry.source === 'security') errors.push(m.params.entry.text);
  });
  const send = (method, params) => browser.send(method, params, sessionId);
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable')]);
  const goto = async (to) => {
    const done = new Promise((r) => { loaded.add(r); });
    const { errorText } = await send('Page.navigate', { url: to });
    if (errorText) throw new Error(`${to}: ${errorText}`);
    await done;
  };
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await goto(url);
  return { evaluate, goto, errors };
}

const withTimeout = (p, what) => {
  let t;
  return Promise.race([p, new Promise((_, rej) => { t = setTimeout(() => rej(new Error(`${what}: más de ${TIMEOUT / 1000} s`)), TIMEOUT); })]).finally(() => clearTimeout(t));
};

const server = createSiteServer({ root: site || repo, base: BASE, mounts: { 'tests/': join(repo, 'tests') } });
await new Promise((r) => { server.listen(0, 'localhost', r); });
const origin = `http://localhost:${server.address().port}`;
const browser = await launch();
const t0 = performance.now();
let failed = 0;

function report(name, results, ms) {
  const bad = results.filter((r) => !r.ok);
  failed += bad.length;
  console.log(`${bad.length ? '✗' : '✓'} ${name}: ${results.length - bad.length}/${results.length} (${(ms / 1000).toFixed(1)} s)`);
  for (const r of results.filter((x) => x.ok && x.ms > 10_000)) console.log(`    · lenta: ${r.name} (${(r.ms / 1000).toFixed(1)} s)`);
  for (const r of bad) console.log(`    ✗ ${r.name}\n      ${String(r.error).split('\n').slice(0, 4).join('\n      ')}`);
}

try {
  await Promise.all(suites.map(async (name) => {
    const start = performance.now();
    let results;
    try {
      const page = await openPage(browser, `${origin}${BASE}`);
      results = await withTimeout(page.evaluate(`import('${BASE}tests/browser/harness.js').then((h) => h.runSuite('${name}'))`), name).catch(async (e) => {
        // Qué prueba se quedó colgada, si la página aún responde
        const hung = await Promise.race([page.evaluate('window.testProgress?.current').catch(() => ''), new Promise((r) => { setTimeout(r, 2000); })]);
        throw hung ? new Error(`${e.message} (en «${hung}»)`) : e;
      });
      results.push(...page.errors.map((e) => ({ name: 'error en la página', ok: false, error: e })));
    } catch (e) {
      results = [{ name: 'la suite no terminó', ok: false, error: e.message }];
    }
    report(name, results, performance.now() - start);
  }));

  // Con el sitio construido hay service worker: se apaga el servidor y debe seguir funcionando
  if (site && !wanted.length) {
    const start = performance.now();
    const results = [];
    try {
      const page = await openPage(browser, `${origin}${BASE}`);
      await withTimeout(page.evaluate('navigator.serviceWorker.ready.then(() => new Promise((r) => { const w = () => (navigator.serviceWorker.controller ? r(true) : setTimeout(w, 50)); w(); }))'), 'service worker');
      // Solo con módulos del sitio: tests/ no está en la caché del service worker
      const convertCsv = `import('${BASE}js/engine.js').then(async ({ Input, convert }) => {
        const [out] = await convert(new Input(new File(['a,b\\n1,2'], 'a.csv'), 'csv'), 'xlsx', { opts: {}, progress() {} });
        return out.blob.size > 1000;
      })`;
      await withTimeout(page.evaluate(convertCsv), 'conversión con conexión');
      server.closeAllConnections();
      await new Promise((r) => { server.close(r); });
      await page.goto(`${origin}${BASE}`);
      results.push({ name: 'convierte sin conexión tras recargar', ok: (await withTimeout(page.evaluate(convertCsv), 'sin conexión')) === true });
    } catch (e) {
      results.push({ name: 'modo sin conexión', ok: false, error: e.message });
    }
    report('sin conexión', results, performance.now() - start);
  }
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
console.log(`${failed ? `${failed} fallos` : 'Todo correcto'} en ${((performance.now() - t0) / 1000).toFixed(1)} s`);
process.exit(failed ? 1 : 0);
