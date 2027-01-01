# Desarrollo y publicación

Cómo ejecutar, probar y publicar Converter, y cómo está hecho por dentro. Para saber qué hace y
cómo se usa, empieza por el [README](../README.md).

- [Desarrollo local](#desarrollo-local)
- [Publicar en GitHub Pages](#publicar-en-github-pages)
- [Actualizar librerías](#actualizar-librerías)
- [Cómo funciona](#cómo-funciona)
- [Seguridad](#seguridad)

## Desarrollo local

Requiere Node.js 22 o superior.

```bash
npm ci           # dependencias exactas
npm run vendor   # copia las librerías a vendor/
npm run serve    # http://localhost:8080/converter/  (imita GitHub Pages)
```

No hay paso de compilación: el código está en `js/` como módulos ES nativos y se puede
editar y recargar directamente. `npm run build` solo copia a `_site/` lo que se publica y
genera la lista de archivos del modo sin conexión (`SITE=_site npm run serve` lo sirve).

### Pruebas

```bash
npm test                                # todas
npm run test:unit                       # lógica pura, en Node
npm run test:browser                    # conversiones reales en Chrome o Edge
npm run test:browser -- imagen pdf      # solo algunas suites
SITE=_site npm run test:browser         # sobre el sitio construido, con prueba sin conexión
```

Las de navegador no necesitan dependencias: `tests/browser/run.mjs` abre el Chrome o Edge
instalado (o el de `CHROME_PATH`) y convierte archivos de verdad entre todos los formatos
dentro de la página, con su misma CSP. Si cambias el catálogo de formatos, `npm run docs`
actualiza las cifras y las tablas del README.

## Publicar en GitHub Pages

1. Crea un repositorio (por ejemplo `converter`) y sube el contenido de esta carpeta:

   ```bash
   git init -b main
   git add .
   git commit -m "Converter: conversor de archivos en el navegador"
   git remote add origin git@github.com:TU_USUARIO/converter.git
   git push -u origin main
   ```

2. En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. El workflow `.github/workflows/deploy.yml` se ejecuta en cada push a `main`: instala las
   dependencias exactas del `package-lock.json` (`npm ci --ignore-scripts`), monta el sitio
   (`npm run build`), lo prueba en Chrome y, solo si todo pasa, publica ese mismo sitio. En
   unos minutos estará en `https://TU_USUARIO.github.io/converter/`. En los *pull requests*
   se prueba, pero no se publica.
4. Opcional: cambia en `index.html` las URL de `og:url` y `og:image` por las tuyas (son las
   de la vista previa al compartir el enlace).

El sitio funciona en cualquier subruta (todas las rutas son relativas), así que también
vale como sitio de usuario (`TU_USUARIO.github.io`) o con dominio propio.

> **¿La página carga pero las conversiones fallan** con *«Failed to fetch dynamically
> imported module …/vendor/…»* o aparece el aviso *«Faltan las librerías de conversión»*?
> El sitio se ha publicado sin `vendor/`. Casi siempre es porque la carpeta oculta
> `.github/` no llegó al repositorio (al arrastrar archivos a la web de GitHub, o si el
> explorador oculta las carpetas que empiezan por punto). Créala con *Add file → Create
> new file* y el nombre `.github/workflows/deploy.yml`, pega el contenido del workflow y
> elige **Source: GitHub Actions** en *Settings → Pages*.

### Alternativa sin Actions («Deploy from a branch»)

Si prefieres publicar directamente desde la rama, genera `vendor/` en local y súbelo:

```bash
npm ci && npm run vendor
# quita la línea «vendor/» del .gitignore
git add vendor && git commit -m "Librerías" && git push
```

Y en **Settings → Pages** elige *Deploy from a branch* → `main` → `/ (root)`. El archivo
más grande es `vendor/ffmpeg-core/ffmpeg-core.wasm` (~33 MB), por debajo del límite de
100 MB por archivo de GitHub. Publicado así no hay modo sin conexión, que prepara
`npm run build`.

## Actualizar librerías

Dependabot abre *pull requests* con las versiones nuevas y el workflow prueba cada uno: monta el
sitio y hace conversiones reales en Chrome.

- **Verde:** se puede fusionar.
- **Rojo:** no lo fusiones todavía. En `main` fallaría igual y no se publicaría nada (la web
  seguiría en la versión anterior). Mira qué paso falla en la pestaña *Checks* y corrígelo en
  esa misma rama.

Para que GitHub impida fusionar en rojo: **Settings → Rules → Rulesets → New branch ruleset**,
aplícalo a `main`, marca *Require status checks to pass* y añade el check `build`.

Al cambiar de versión `@ffmpeg/core`, actualiza `CORE_SIZE` en `js/converters/media.js` (tamaño
de `ffmpeg-core.wasm` en bytes): es lo que usa la barra de progreso de la descarga.

## Cómo funciona

```
index.html            Interfaz y CSP
css/styles.css        Estilos (tema claro/oscuro, móvil)
js/app.js             Interfaz: pestañas, cola, ajustes, progreso, descargas, catálogo
js/dom.js             Utilidades de DOM, almacenamiento y portapapeles
js/engine.js          Registro de rutas de conversión y ejecución
js/formats.js         Catálogo de formatos (extensiones, MIME, categoría)
js/detect.js          Detección por firma (magic bytes) + extensión
js/options.js         Ajustes de conversión y cuándo se muestran
js/loaders.js         Carga perezosa de librerías (solo lo que se usa)
js/zip.js             Creación de ZIP (lotes, combinados y conversiones)
js/theme.js           Tema claro/oscuro, aplicado antes de pintar la página
js/converters/        Un módulo por familia: image, media, document, sheet,
                      data, archive, font, subtitle, generic
js/doc/               Documentos: lectores → HTML intermedio → escritores
js/data/              JSON, YAML, TOML, XML, INI
js/text-tool.js       Pestaña Texto (resultado en vivo, sugerencias, encadenado)
js/text/              Codificaciones, transformaciones y hashes de texto
js/workers/           Código aislado en Workers (7-Zip, WOFF2, hashes de archivos)
sw.js                 Modo sin conexión (service worker)
scripts/vendor.mjs    Copia librerías de node_modules a vendor/
scripts/build-site.mjs  Monta _site/, lo que se publica
scripts/docs.mjs      Cifras y tablas de formatos del README
scripts/serve.mjs     Servidor local bajo /converter/
tests/                Pruebas unitarias y de navegador
```

- **Rutas.** Cada conversor declara rutas `{ from: [...], to: [...], run }`. El motor
  calcula los destinos posibles de cada archivo y la interfaz los ofrece agrupados.
  Añadir un formato es añadirlo a `formats.js` y a una ruta.
- **Documentos.** Todos los lectores (PDF, DOCX, ODT, RTF, EPUB, PPTX, HTML, Markdown,
  TXT, Jupyter) producen un HTML intermedio inerte y saneado; todos los escritores (PDF,
  DOCX, ODT, RTF, EPUB, HTML, Markdown, TXT) parten de él. Con N lectores y M escritores
  se obtienen N×M conversiones.
- **PDF.** Se genera con un maquetador propio sobre pdf-lib con fuentes DejaVu
  incrustadas (subconjunto): texto real y seleccionable, acentos, rumano, cirílico y
  griego, tablas que se reparten entre páginas, enlaces activos y numeración.
- **Audio y vídeo.** ffmpeg.wasm con el núcleo de un hilo (GitHub Pages no permite las
  cabeceras COOP/COEP que exige `SharedArrayBuffer`). El núcleo (~33 MB) se descarga solo
  la primera vez que se convierte audio o vídeo y queda en la caché del navegador. Los
  archivos de entrada se montan con WORKERFS, sin copiarlos a memoria.
- **Sin conexión.** `sw.js` guarda la aplicación entera por versión (nunca mezcla archivos de
  dos versiones) y cada librería de `vendor/` al usarla. Cuando hay una versión nueva, la
  página lo avisa y se actualiza al aceptarlo.
- **Imágenes.** Canvas del navegador más UTIF (TIFF), libheif (HEIC), ag-psd (PSD),
  gifenc (GIF), libaom vía jSquash (AVIF), ImageTracer (vectorizado a SVG) y codificadores
  propios de BMP e ICO (multitamaño).
- **Comprimidos.** Lectura con libarchive (ZIP, 7Z, RAR 4/5, TAR, ISO, CAB…), GZIP con
  fflate, BZIP2 y XZ con descompresores dedicados; escritura de ZIP con fflate y de 7Z/TAR.*
  con 7-Zip real (7z-wasm) en un Worker, que también sirve de respaldo para extraer lo que
  libarchive no abre (como 7Z cifrado con AES).

## Seguridad

- **CSP estricta** en `<meta>`: `default-src 'self'`, `script-src 'self' 'wasm-unsafe-eval'`
  (compilar WebAssembly sin permitir `eval` de JavaScript), `worker-src 'self' blob:` (libheif
  arranca su Worker desde un `blob:`), `object-src 'none'`,
  `base-uri 'self'`, `form-action 'none'` y sin orígenes externos en `connect-src`.
  `frame-ancestors` no se puede fijar desde `<meta>`; GitHub Pages no permite cabeceras
  propias.
- **El codificador WOFF2** (Emscripten + embind) genera funciones con `eval`. En lugar de
  relajar la CSP de la página, se ejecuta en un Worker sin acceso al DOM.
- **Documentos inertes.** El HTML de entrada se procesa con `DOMParser` (no ejecuta
  scripts ni carga recursos) y se eliminan `script`, `iframe`, `object`, manejadores `on*`
  y URLs `javascript:` (también camufladas con espacios o saltos de línea). Las imágenes solo
  se incrustan si son `data:` o `blob:`: nunca se descarga nada desde un documento.
- **Comprimidos hostiles.** Las rutas con `../`, unidades o barras iniciales se neutralizan
  al extraer y al recomprimir.
- **Nombres y mensajes** del usuario se insertan siempre con `textContent`.
- **CSV injection.** Opción para neutralizar celdas que empiezan por `=`, `+`, `-` o `@`.
- **Cadena de suministro.** Versiones exactas en `package-lock.json`, `npm ci
  --ignore-scripts`, Actions fijadas por commit y Dependabot para las actualizaciones.
  `scripts/vendor.mjs` falla si algún módulo importa un paquete que no se haya copiado.
- **Privacidad.** Sin cookies ni analítica. `localStorage` solo guarda tema, ajustes y el
  último formato elegido por tipo; las contraseñas, los recortes, los intervalos de páginas,
  el texto de la pestaña *Texto* y las claves HMAC nunca se guardan.
