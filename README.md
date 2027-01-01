<p align="center">
  <img src="icons/icon-192.png" width="88" alt="">
</p>

<h1 align="center">Converter</h1>

<p align="center">
  <b>Convierte cualquier archivo sin subirlo a ningún sitio.</b><br>
  Fotos, vídeos, música, documentos, hojas de cálculo y mucho más, directamente en tu navegador.
</p>

<p align="center">
  <a href="https://elcybercurioso.github.io/convert/"><b>Abrir Converter →</b></a>
  &nbsp;·&nbsp; Gratis &nbsp;·&nbsp; Sin registro &nbsp;·&nbsp; Sin instalar nada
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/capturas/portada-oscuro.webp">
    <img alt="Página principal de Converter: «Convierte cualquier archivo. Sin subirlo a ningún sitio.»" src="docs/capturas/portada-claro.webp">
  </picture>
</p>

La mayoría de conversores en línea te piden subir el archivo a su servidor. Converter no: la
conversión la hace **tu propio equipo**, dentro de la página. Tus contratos, tus fotos y tus
facturas no salen de él.

- **Privado de verdad.** No hay ningún servidor que reciba tus archivos, ni cookies, ni analítica.
- **Todo en un solo sitio.** **81 formatos de entrada y 1.460 conversiones**, más
  **53 operaciones de texto**.
- **Sin marcas de agua ni cuentas.** Abres la página, sueltas el archivo y te lo llevas convertido.
- **Funciona sin internet.** Después de la primera visita puedes usarlo sin conexión e instalarlo
  como una aplicación más.

## Cómo se usa

1. **Suelta** tus archivos o una carpeta entera en la página. También puedes elegirlos o pegarlos
   con <kbd>Ctrl</kbd>+<kbd>V</kbd>.
2. **Elige** a qué formato los quieres. Converter reconoce cada archivo por su contenido y solo te
   ofrece lo que puede hacer con él.
3. **Convierte y descarga**, uno a uno o todo junto en un ZIP.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/capturas/cola-oscuro.webp">
  <img alt="Tres archivos ya convertidos: una foto PNG a WEBP, un Word a PDF y un vídeo MOV a GIF" src="docs/capturas/cola-claro.webp">
</picture>

## Qué puedes hacer

| Quiero… | Suelta | Elige |
|---|---|---|
| Abrir en cualquier equipo las fotos del iPhone | `.heic` | **JPG** |
| Que una foto pese mucho menos | `.png`, `.jpg` | **WEBP** o **AVIF** |
| Enviar un Word como PDF | `.docx` | **PDF** |
| Juntar varias fotos o PDF en un solo documento | Varios archivos | Botón **Unir en un solo PDF** |
| Quedarme con unas páginas de un PDF | `.pdf` | **PDF (extraer páginas)** y, en *Páginas*, `1-3, 5` |
| Sacar la música o la voz de un vídeo | `.mp4`, `.mkv`, `.mov`… | **MP3** |
| Hacer un GIF con un trozo de vídeo | `.mp4`, `.mov`… | **GIF animado** y *Recortar desde / hasta* |
| Abrir un RAR o un 7Z sin instalar programas | `.rar`, `.7z` | **Extraer archivos** |
| Pasar un Excel a un CSV que Excel abra bien en español | `.xlsx` | **CSV para Excel en español (;)** |
| Cuadrar unos subtítulos que van tarde | `.srt` | **SRT (ajustar tiempos)** y *Desplazar tiempos* |
| Crear el icono de una web | `.png`, `.svg` | **ICO** |

### Documentos y PDF

Convierte entre PDF, Word, LibreOffice, EPUB, HTML y Markdown. Con los PDF puedes, además, extraer
páginas sueltas, separarlos en un archivo por página, pasarlos a imágenes y unir varios en el orden
que quieras. Si tienen contraseña, escríbela y podrás convertirlos.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/capturas/pdf-oscuro.webp">
  <img alt="Un PDF convertido en imágenes, indicando que solo se quieren las páginas 1 a 3" src="docs/capturas/pdf-claro.webp">
</picture>

### Fotos, vídeo y música

- **Imágenes:** calidad, tamaño máximo y color de fondo a tu gusto. Abre también HEIC, PSD y TIFF,
  y convierte dibujos sencillos a SVG.
- **Vídeo:** cambia de formato, baja la resolución, recorta, extrae fotogramas o crea un GIF. Si
  solo cambias de contenedor (por ejemplo, de MKV a MP4), puede copiar las pistas sin perder calidad.
- **Audio:** elige calidad, canales y frecuencia, y recorta principio y final.

### Muchos archivos a la vez

Hasta 1.000 por tanda. Ponlos todos al mismo formato de una vez, ordénalos, sigue el progreso desde
el título de la pestaña y descárgalo todo en un ZIP. Cuando la conversión reduce el tamaño, ves
cuánto has ahorrado.

### Herramientas de texto

La pestaña **Texto** trabaja mientras escribes: codifica y decodifica Base64, URL o hexadecimal, lee
un JWT, calcula hashes, ordena un JSON o limpia una lista. Si pegas algo codificado, te sugiere cómo
leerlo, y puedes encadenar operaciones.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/capturas/texto-oscuro.webp">
  <img alt="Pestaña Texto: un token JWT decodificado al momento, con su cabecera, su contenido y sus fechas" src="docs/capturas/texto-claro.webp">
</picture>

<details>
<summary>Ver todas las operaciones de texto</summary>

| Grupo | Operaciones |
|---|---|
| Codificar | Base64, Base64URL, Base32, hexadecimal, `\x` hex, URL (componente, todos los caracteres, completa), formulario (`+`), entidades HTML, HTML numérico, escapes Unicode/JS, cadena JSON, Quoted-printable, binario, decimal, Punycode (IDN), ROT13, ROT47 |
| Decodificar | Base64/Base64URL, Base32, hexadecimal (admite `0x`, `\x`, espacios, `:`), URL, formulario, entidades HTML (con nombre y numéricas), escapes Unicode/JS, cadena JSON, Quoted-printable, binario, decimal, Punycode, fechas Unix (s, ms, µs, ns), **JWT** (cabecera, carga, fechas `iat`/`nbf`/`exp`, avisos de `alg: none`, sin firma o caducado) |
| Hashes | MD5, SHA-1, SHA-256, SHA-384, SHA-512, SHA3-256, SHA3-512, Keccak-256, MD4, CRC32, **NTLM**, **HMAC** (SHA-1/256/384/512, MD5); salida en hex, HEX o Base64 |
| Transformar | Formatear y minificar JSON (sin redondear números grandes), MAYÚSCULAS, minúsculas, tipo título, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, slug, quitar acentos, invertir (respeta emoji), ordenar líneas, quitar duplicadas/vacías, recortar espacios |

La entrada puede leerse como texto, hexadecimal o Base64. Para los hashes de un archivo, suéltalo en la
pestaña *Archivos* y elige **Hashes**: genera un `.txt` compatible con `md5sum` y `sha256sum`.

</details>

### También en el móvil

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/capturas/movil-oscuro.webp">
    <img alt="Converter en un móvil, con una foto ya convertida" src="docs/capturas/movil-claro.webp" width="300">
  </picture>
</p>

## Tu privacidad, comprobable

No hace falta que nos creas:

- **Corta internet.** Haz una conversión, desconéctate y repítela: sigue funcionando.
- **Mira la red.** Abre las herramientas del navegador (<kbd>F12</kbd> → *Red*) mientras conviertes:
  verás descargarse las piezas de Converter, pero ningún archivo tuyo subiendo.
- **Lee el código.** Es abierto, y la propia página tiene prohibido conectarse a otros dominios.

En tu navegador solo se guardan el tema, los ajustes y el último formato que elegiste. Las
contraseñas y lo que escribes en la pestaña *Texto* no se guardan nunca.

## Úsalo sin conexión, como una aplicación

Abre [Converter](https://elcybercurioso.github.io/convert/) y:

- **Chrome o Edge (ordenador):** pulsa el icono de instalar de la barra de direcciones.
- **Android:** menú del navegador → *Instalar aplicación* o *Añadir a pantalla de inicio*.
- **iPhone o iPad:** botón *Compartir* → *Añadir a pantalla de inicio*.

Cada herramienta se descarga la primera vez que la usas y queda guardada. Si vas a estar sin
internet, haz antes una conversión de cada tipo que vayas a necesitar. Cuando haya una versión
nueva, la página te avisará.

## Preguntas frecuentes

**¿Cuánto cuesta?** Nada. Es gratuito y de código abierto.

**¿Hay límite de tamaño?** No lo ponemos nosotros, sino la memoria de tu equipo. En audio y vídeo, el
tope práctico ronda los 2 GB por archivo.

**¿Por qué tarda la primera conversión de vídeo?** Porque descarga el conversor de audio y vídeo
(unos 33 MB). Solo ocurre una vez. Aun así, un vídeo largo tardará más que con un programa instalado.

**¿Qué navegador necesito?** Una versión reciente de Chrome, Edge, Firefox o Safari. Cada versión de
Converter se prueba automáticamente en Chrome antes de publicarse.

**¿El PDF pasado a Word queda idéntico?** No. Se recuperan el texto, los títulos y los párrafos, pero
no el diseño exacto. Tampoco lee el texto de documentos escaneados (no hace OCR).

**¿Y una presentación de PowerPoint?** Obtienes un documento con el texto, las tablas y las imágenes de
cada diapositiva, no una copia visual.

**¿Puedo crear archivos RAR o ponerles contraseña?** No: los RAR solo se pueden abrir, y no se crean
archivos cifrados. Sí se abren los ZIP y 7Z con contraseña.

**¿Puedo unir o separar un PDF protegido?** No directamente; solo convertirlo a imágenes, Word o texto
con su contraseña.

**¿Salen bien todos los idiomas en los PDF?** Los alfabetos latino, griego y cirílico, sí. Los caracteres
chinos, japoneses y coreanos y los emoji aparecen como `?` en los PDF que genera.

## Formatos compatibles

Además, **cualquier archivo**, aunque no esté en la lista, se puede comprimir en ZIP o GZIP, pasar a
Base64, Data URI o hexadecimal, y comprobar con sus hashes (MD5, SHA-256…).

<!-- formatos: generado con npm run docs -->

| Tipo | Abre |
|---|---|
| **Imagen** | PNG, JPG, WEBP, AVIF, GIF, BMP, ICO, TIFF, SVG, HEIC/HEIF, PSD |
| **Audio** | MP3, WAV, OGG, OPUS, FLAC, M4A, AAC, AIFF, WMA, AMR, AC3, MKA, WEBA, CAF |
| **Vídeo** | MP4, WEBM, MKV, MOV, AVI, FLV, WMV, MPEG-2, MPEG-TS, 3GP, OGV |
| **Documento** | PDF, DOCX, ODT, RTF, EPUB, PPTX, HTML, Markdown, Texto plano, Jupyter Notebook |
| **Hoja de cálculo** | XLSX, XLS, XLSB, ODS, Numbers, CSV, TSV, DBF |
| **Datos** | JSON, JSON Lines, YAML, TOML, XML, INI |
| **Comprimido** | ZIP, 7Z, RAR, TAR, TAR.GZ, TAR.BZ2, TAR.XZ, GZIP, BZIP2, XZ, ISO, CAB |
| **Fuente** | TTF, OTF, WOFF, WOFF2 |
| **Subtítulos** | SRT, WebVTT, SBV, ASS/SSA |
| **Codificación y otros** | Base64 |

<details>
<summary><b>Imagen</b>: a qué se convierte cada formato</summary>

| Entrada | Extensiones | Se convierte a |
|---|---|---|
| PNG | `.png` | PNG (recomprimir), JPG, WEBP, AVIF, GIF, BMP, ICO, TIFF, SVG (vectorizado), PDF |
| JPG | `.jpg` `.jpeg` `.jpe` `.jfif` | PNG, JPG (recomprimir), WEBP, AVIF, GIF, BMP, ICO, TIFF, SVG (vectorizado), PDF |
| WEBP | `.webp` | PNG, JPG, WEBP (recomprimir), AVIF, GIF, BMP, ICO, TIFF, SVG (vectorizado), PDF |
| AVIF | `.avif` | PNG, JPG, WEBP, AVIF (recomprimir), GIF, BMP, ICO, TIFF, SVG (vectorizado), PDF |
| GIF | `.gif` | PNG, JPG, WEBP, AVIF, BMP, ICO, TIFF, SVG (vectorizado), GIF (recomprimir), MP4 (H.264), WEBM (VP8), MKV, MOV, AVI, FLV, WMV, MPEG-2, MPEG-TS, 3GP, OGV (Theora), WEBP animado, Miniatura JPG, Fotogramas PNG (ZIP), PDF |
| BMP | `.bmp` `.dib` | PNG, JPG, WEBP, AVIF, GIF, ICO, TIFF, SVG (vectorizado), PDF |
| ICO | `.ico` | PNG, JPG, WEBP, AVIF, GIF, BMP, TIFF, SVG (vectorizado), PDF |
| TIFF | `.tif` `.tiff` | PNG, JPG, WEBP, AVIF, GIF, BMP, ICO, SVG (vectorizado), PDF |
| SVG | `.svg` | PNG, JPG, WEBP, AVIF, GIF, BMP, ICO, TIFF, PDF |
| HEIC/HEIF | `.heic` `.heif` `.hif` | PNG, JPG, WEBP, AVIF, GIF, BMP, ICO, TIFF, SVG (vectorizado), PDF |
| PSD | `.psd` | PNG, JPG, WEBP, AVIF, GIF, BMP, ICO, TIFF, SVG (vectorizado), PDF |

</details>

<details>
<summary><b>Audio</b>: a qué se convierte cada formato</summary>

| Entrada | Extensiones | Se convierte a |
|---|---|---|
| MP3 | `.mp3` | MP3 (recomprimir), WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3 |
| WAV | `.wav` `.wave` | MP3, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3 |
| OGG (Vorbis) | `.ogg` `.oga` | MP3, WAV, OGG (Vorbis) (recomprimir), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3 |
| OPUS | `.opus` | MP3, WAV, OGG (Vorbis), OPUS (recomprimir), FLAC, M4A (AAC), AAC, AIFF, WMA, AC3 |
| FLAC | `.flac` | MP3, WAV, OGG (Vorbis), OPUS, M4A (AAC), AAC, AIFF, WMA, AC3 |
| M4A (AAC) | `.m4a` `.m4b` | MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC) (recomprimir), AAC, AIFF, WMA, AC3 |
| AAC | `.aac` | MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC (recomprimir), AIFF, WMA, AC3 |
| AIFF | `.aiff` `.aif` `.aifc` | MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, WMA, AC3 |
| WMA | `.wma` | MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA (recomprimir), AC3 |
| AMR | `.amr` | MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3 |
| AC3 | `.ac3` | MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3 (recomprimir) |
| MKA | `.mka` | MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3 |
| WEBA | `.weba` | MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3 |
| CAF | `.caf` | MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3 |

</details>

<details>
<summary><b>Vídeo</b>: a qué se convierte cada formato</summary>

| Entrada | Extensiones | Se convierte a |
|---|---|---|
| MP4 (H.264) | `.mp4` `.m4v` | GIF animado, MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3, MP4 (H.264) (recomprimir), WEBM (VP8), MKV, MOV, AVI, FLV, WMV, MPEG-2, MPEG-TS, 3GP, OGV (Theora), WEBP animado, Miniatura JPG, Fotogramas PNG (ZIP) |
| WEBM (VP8) | `.webm` | GIF animado, MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3, MP4 (H.264), WEBM (VP8) (recomprimir), MKV, MOV, AVI, FLV, WMV, MPEG-2, MPEG-TS, 3GP, OGV (Theora), WEBP animado, Miniatura JPG, Fotogramas PNG (ZIP) |
| MKV | `.mkv` | GIF animado, MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3, MP4 (H.264), WEBM (VP8), MKV (recomprimir), MOV, AVI, FLV, WMV, MPEG-2, MPEG-TS, 3GP, OGV (Theora), WEBP animado, Miniatura JPG, Fotogramas PNG (ZIP) |
| MOV | `.mov` `.qt` | GIF animado, MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3, MP4 (H.264), WEBM (VP8), MKV, AVI, FLV, WMV, MPEG-2, MPEG-TS, 3GP, OGV (Theora), WEBP animado, Miniatura JPG, Fotogramas PNG (ZIP) |
| AVI | `.avi` | GIF animado, MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3, MP4 (H.264), WEBM (VP8), MKV, MOV, FLV, WMV, MPEG-2, MPEG-TS, 3GP, OGV (Theora), WEBP animado, Miniatura JPG, Fotogramas PNG (ZIP) |
| FLV | `.flv` `.f4v` | GIF animado, MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3, MP4 (H.264), WEBM (VP8), MKV, MOV, AVI, WMV, MPEG-2, MPEG-TS, 3GP, OGV (Theora), WEBP animado, Miniatura JPG, Fotogramas PNG (ZIP) |
| WMV | `.wmv` `.asf` | GIF animado, MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3, MP4 (H.264), WEBM (VP8), MKV, MOV, AVI, FLV, MPEG-2, MPEG-TS, 3GP, OGV (Theora), WEBP animado, Miniatura JPG, Fotogramas PNG (ZIP) |
| MPEG-2 | `.mpg` `.mpeg` `.m2v` `.vob` | GIF animado, MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3, MP4 (H.264), WEBM (VP8), MKV, MOV, AVI, FLV, WMV, MPEG-TS, 3GP, OGV (Theora), WEBP animado, Miniatura JPG, Fotogramas PNG (ZIP) |
| MPEG-TS | `.ts` `.mts` `.m2ts` | GIF animado, MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3, MP4 (H.264), WEBM (VP8), MKV, MOV, AVI, FLV, WMV, MPEG-2, 3GP, OGV (Theora), WEBP animado, Miniatura JPG, Fotogramas PNG (ZIP) |
| 3GP | `.3gp` `.3g2` | GIF animado, MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3, MP4 (H.264), WEBM (VP8), MKV, MOV, AVI, FLV, WMV, MPEG-2, MPEG-TS, OGV (Theora), WEBP animado, Miniatura JPG, Fotogramas PNG (ZIP) |
| OGV (Theora) | `.ogv` | GIF animado, MP3, WAV, OGG (Vorbis), OPUS, FLAC, M4A (AAC), AAC, AIFF, WMA, AC3, MP4 (H.264), WEBM (VP8), MKV, MOV, AVI, FLV, WMV, MPEG-2, MPEG-TS, 3GP, WEBP animado, Miniatura JPG, Fotogramas PNG (ZIP) |

</details>

<details>
<summary><b>Documento</b>: a qué se convierte cada formato</summary>

| Entrada | Extensiones | Se convierte a |
|---|---|---|
| PDF | `.pdf` | PNG (una imagen por página), JPG (una imagen por página), PDF (extraer páginas), PDF por página, DOCX (Word), ODT (LibreOffice), RTF, EPUB, HTML, Markdown, Texto plano |
| DOCX (Word) | `.docx` `.docm` `.dotx` | PDF, ODT (LibreOffice), RTF, EPUB, HTML, Markdown, Texto plano, XLSX (tablas del documento), XLS (Excel 97-2003), XLSB, ODS (LibreOffice), CSV (tablas del documento), CSV para Excel en español (;), TSV, JSON |
| ODT (LibreOffice) | `.odt` | PDF, DOCX (Word), RTF, EPUB, HTML, Markdown, Texto plano, XLSX (tablas del documento), XLS (Excel 97-2003), XLSB, ODS (LibreOffice), CSV (tablas del documento), CSV para Excel en español (;), TSV, JSON |
| RTF | `.rtf` | PDF, DOCX (Word), ODT (LibreOffice), EPUB, HTML, Markdown, Texto plano |
| EPUB | `.epub` | PDF, DOCX (Word), ODT (LibreOffice), RTF, HTML, Markdown, Texto plano |
| PPTX (PowerPoint) | `.pptx` `.pptm` `.ppsx` | PDF, DOCX (Word), ODT (LibreOffice), RTF, EPUB, HTML, Markdown, Texto plano |
| HTML | `.html` `.htm` `.xhtml` | PDF, DOCX (Word), ODT (LibreOffice), RTF, EPUB, Markdown, Texto plano, XLSX (tablas del documento), XLS (Excel 97-2003), XLSB, ODS (LibreOffice), CSV (tablas del documento), CSV para Excel en español (;), TSV, JSON |
| Markdown | `.md` `.markdown` `.mdown` `.mkd` | PDF, DOCX (Word), ODT (LibreOffice), RTF, EPUB, HTML, Texto plano, XLSX (tablas del documento), XLS (Excel 97-2003), XLSB, ODS (LibreOffice), CSV (tablas del documento), CSV para Excel en español (;), TSV, JSON |
| Texto plano | `.txt` `.text` `.log` | PDF, DOCX (Word), ODT (LibreOffice), RTF, EPUB, HTML, Markdown |
| Jupyter Notebook | `.ipynb` | Script Python, PDF, DOCX (Word), ODT (LibreOffice), RTF, EPUB, HTML, Markdown, Texto plano |

</details>

<details>
<summary><b>Hoja de cálculo</b>: a qué se convierte cada formato</summary>

| Entrada | Extensiones | Se convierte a |
|---|---|---|
| XLSX (Excel) | `.xlsx` `.xlsm` `.xltx` | HTML (tabla), Markdown (tabla), PDF, DOCX (Word), ODT (LibreOffice), Texto (tabla alineada), XLS (Excel 97-2003), XLSB, ODS (LibreOffice), CSV, CSV para Excel en español (;), TSV, DBF (dBase), SQL (INSERT), JSON, JSON Lines, YAML, TOML, XML |
| XLS (Excel 97-2003) | `.xls` | HTML (tabla), Markdown (tabla), PDF, DOCX (Word), ODT (LibreOffice), Texto (tabla alineada), XLSX (Excel), XLSB, ODS (LibreOffice), CSV, CSV para Excel en español (;), TSV, DBF (dBase), SQL (INSERT), JSON, JSON Lines, YAML, TOML, XML |
| XLSB | `.xlsb` | HTML (tabla), Markdown (tabla), PDF, DOCX (Word), ODT (LibreOffice), Texto (tabla alineada), XLSX (Excel), XLS (Excel 97-2003), ODS (LibreOffice), CSV, CSV para Excel en español (;), TSV, DBF (dBase), SQL (INSERT), JSON, JSON Lines, YAML, TOML, XML |
| ODS (LibreOffice) | `.ods` | HTML (tabla), Markdown (tabla), PDF, DOCX (Word), ODT (LibreOffice), Texto (tabla alineada), XLSX (Excel), XLS (Excel 97-2003), XLSB, CSV, CSV para Excel en español (;), TSV, DBF (dBase), SQL (INSERT), JSON, JSON Lines, YAML, TOML, XML |
| Numbers | `.numbers` | HTML (tabla), Markdown (tabla), PDF, DOCX (Word), ODT (LibreOffice), Texto (tabla alineada), XLSX (Excel), XLS (Excel 97-2003), XLSB, ODS (LibreOffice), CSV, CSV para Excel en español (;), TSV, DBF (dBase), SQL (INSERT), JSON, JSON Lines, YAML, TOML, XML |
| CSV | `.csv` | HTML (tabla), Markdown (tabla), PDF, DOCX (Word), ODT (LibreOffice), Texto (tabla alineada), XLSX (Excel), XLS (Excel 97-2003), XLSB, ODS (LibreOffice), CSV para Excel en español (;), TSV, DBF (dBase), SQL (INSERT), JSON, JSON Lines, YAML, TOML, XML |
| TSV | `.tsv` `.tab` | HTML (tabla), Markdown (tabla), PDF, DOCX (Word), ODT (LibreOffice), Texto (tabla alineada), XLSX (Excel), XLS (Excel 97-2003), XLSB, ODS (LibreOffice), CSV, CSV para Excel en español (;), DBF (dBase), SQL (INSERT), JSON, JSON Lines, YAML, TOML, XML |
| DBF (dBase) | `.dbf` | HTML (tabla), Markdown (tabla), PDF, DOCX (Word), ODT (LibreOffice), Texto (tabla alineada), XLSX (Excel), XLS (Excel 97-2003), XLSB, ODS (LibreOffice), CSV, CSV para Excel en español (;), TSV, SQL (INSERT), JSON, JSON Lines, YAML, TOML, XML |

</details>

<details>
<summary><b>Datos</b>: a qué se convierte cada formato</summary>

| Entrada | Extensiones | Se convierte a |
|---|---|---|
| JSON | `.json` `.geojson` `.webmanifest` | Markdown (tabla), HTML (tabla), PDF (tabla), CSV, CSV para Excel en español (;), TSV, XLSX (Excel), ODS (LibreOffice), SQL (INSERT), JSON (formatear), JSON minificado, JSON Lines, YAML, TOML, XML, INI |
| JSON Lines | `.jsonl` `.ndjson` | Markdown (tabla), HTML (tabla), PDF (tabla), CSV, CSV para Excel en español (;), TSV, XLSX (Excel), ODS (LibreOffice), SQL (INSERT), JSON, JSON minificado, YAML, TOML, XML, INI |
| YAML | `.yaml` `.yml` | Markdown (tabla), HTML (tabla), PDF (tabla), CSV, CSV para Excel en español (;), TSV, XLSX (Excel), ODS (LibreOffice), SQL (INSERT), JSON, JSON minificado, JSON Lines, TOML, XML, INI |
| TOML | `.toml` | Markdown (tabla), HTML (tabla), PDF (tabla), CSV, CSV para Excel en español (;), TSV, XLSX (Excel), ODS (LibreOffice), SQL (INSERT), JSON, JSON minificado, JSON Lines, YAML, XML, INI |
| XML | `.xml` `.plist` `.rss` `.atom` | Markdown (tabla), HTML (tabla), PDF (tabla), CSV, CSV para Excel en español (;), TSV, XLSX (Excel), ODS (LibreOffice), SQL (INSERT), JSON, JSON minificado, JSON Lines, YAML, TOML, INI |
| INI | `.ini` `.cfg` | Markdown (tabla), HTML (tabla), PDF (tabla), CSV, CSV para Excel en español (;), TSV, XLSX (Excel), ODS (LibreOffice), SQL (INSERT), JSON, JSON minificado, JSON Lines, YAML, TOML, XML |

</details>

<details>
<summary><b>Comprimido</b>: a qué se convierte cada formato</summary>

| Entrada | Extensiones | Se convierte a |
|---|---|---|
| ZIP | `.zip` | 7Z, TAR, TAR.GZ, TAR.BZ2, TAR.XZ, Extraer archivos |
| 7Z | `.7z` | ZIP, TAR, TAR.GZ, TAR.BZ2, TAR.XZ, Extraer archivos |
| RAR | `.rar` | ZIP, 7Z, TAR, TAR.GZ, TAR.BZ2, TAR.XZ, Extraer archivos |
| TAR | `.tar` | ZIP, 7Z, TAR.GZ, TAR.BZ2, TAR.XZ, Extraer archivos |
| TAR.GZ | `.tar.gz` `.tgz` | ZIP, 7Z, TAR, TAR.BZ2, TAR.XZ, Extraer archivos |
| TAR.BZ2 | `.tar.bz2` `.tbz2` `.tbz` | ZIP, 7Z, TAR, TAR.GZ, TAR.XZ, Extraer archivos |
| TAR.XZ | `.tar.xz` `.txz` | ZIP, 7Z, TAR, TAR.GZ, TAR.BZ2, Extraer archivos |
| GZIP | `.gz` `.gzip` | ZIP, 7Z, TAR, TAR.GZ, TAR.BZ2, TAR.XZ, Extraer archivos |
| BZIP2 | `.bz2` | ZIP, 7Z, TAR, TAR.GZ, TAR.BZ2, TAR.XZ, Extraer archivos |
| XZ | `.xz` | ZIP, 7Z, TAR, TAR.GZ, TAR.BZ2, TAR.XZ, Extraer archivos |
| ISO | `.iso` | ZIP, 7Z, TAR, TAR.GZ, TAR.BZ2, TAR.XZ, Extraer archivos |
| CAB | `.cab` | ZIP, 7Z, TAR, TAR.GZ, TAR.BZ2, TAR.XZ, Extraer archivos |

</details>

<details>
<summary><b>Fuente</b>: a qué se convierte cada formato</summary>

| Entrada | Extensiones | Se convierte a |
|---|---|---|
| TTF | `.ttf` | WOFF, WOFF2, CSS @font-face (Base64) |
| OTF | `.otf` | WOFF, WOFF2, CSS @font-face (Base64) |
| WOFF | `.woff` | TTF/OTF (escritorio), WOFF2, CSS @font-face (Base64) |
| WOFF2 | `.woff2` | TTF/OTF (escritorio), WOFF, CSS @font-face (Base64) |

</details>

<details>
<summary><b>Subtítulos</b>: a qué se convierte cada formato</summary>

| Entrada | Extensiones | Se convierte a |
|---|---|---|
| SRT | `.srt` | SRT (ajustar tiempos), WebVTT, SBV (YouTube), ASS/SSA, Solo texto |
| WebVTT | `.vtt` | SRT, WebVTT (ajustar tiempos), SBV (YouTube), ASS/SSA, Solo texto |
| SBV (YouTube) | `.sbv` | SRT, WebVTT, SBV (ajustar tiempos), ASS/SSA, Solo texto |
| ASS/SSA | `.ass` `.ssa` | SRT, WebVTT, SBV (YouTube), ASS (ajustar tiempos), Solo texto |

</details>

<details>
<summary><b>Codificación y otros</b>: a qué se convierte cada formato</summary>

| Entrada | Extensiones | Se convierte a |
|---|---|---|
| Base64 | `.b64` `.base64` | Decodificar Base64 → archivo |

</details>

<!-- /formatos -->

## Para desarrolladores

Converter es una web estática sin servidor ni paso de compilación: puedes publicar tu propia copia en
GitHub Pages en unos minutos. [**docs/DESARROLLO.md**](docs/DESARROLLO.md) explica cómo ejecutarlo,
probarlo y publicarlo, su arquitectura y sus medidas de seguridad.

```bash
npm ci && npm run vendor && npm run serve   # http://localhost:8080/converter/
```

¿Algo no se convierte bien? [Abre una incidencia](https://github.com/ElCyberCurioso/convert/issues)
indicando el formato de origen y el de destino.

## Licencia

Código bajo licencia [MIT](LICENSE). Converter es posible gracias a ffmpeg, libarchive, pdf.js, 7-Zip y
otras librerías libres, que conservan sus propias licencias (la de ffmpeg es GPL): están todas en
[THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
