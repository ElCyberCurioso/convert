// Archivos de prueba que se construyen en el navegador (el repositorio no guarda binarios).
import { loadFflate } from '../../js/loaders.js';
import { md5 } from '../../js/text/hash.js';
import { sampleCanvas, canvasBlob } from './harness.js';

/** JPEG con orientación EXIF (6 = girar 90° a la derecha al mostrarlo). */
export async function jpegWithOrientation(orientation, w = 64, h = 32) {
  const jpg = new Uint8Array(await (await canvasBlob(sampleCanvas(w, h), 'image/jpeg')).arrayBuffer());
  const app1 = [0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8, 0, 1,
    0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0];
  const out = new Uint8Array(jpg.length + app1.length);
  out.set(jpg.subarray(0, 2)); out.set(app1, 2); out.set(jpg.subarray(2), 2 + app1.length);
  return out;
}

/** TIFF sin comprimir con una página de color liso por cada elemento de `colors`. */
export function multipageTiff(colors, w = 8, h = 6) {
  const N = 10;
  const page = 2 + N * 12 + 4 + 6 + w * h * 3;
  const buf = new Uint8Array(8 + page * colors.length);
  const dv = new DataView(buf.buffer);
  buf.set([0x49, 0x49, 0x2a, 0]);
  dv.setUint32(4, 8, true);
  colors.forEach((rgb, i) => {
    const o = 8 + i * page;
    const bits = o + 2 + N * 12 + 4;
    const data = bits + 6;
    dv.setUint16(o, N, true);
    const tags = [[256, 4, 1, w], [257, 4, 1, h], [258, 3, 3, bits], [259, 3, 1, 1], [262, 3, 1, 2], [273, 4, 1, data],
      [277, 3, 1, 3], [278, 4, 1, h], [279, 4, 1, w * h * 3], [284, 3, 1, 1]];
    tags.forEach(([tag, type, count, value], k) => {
      const e = o + 2 + k * 12;
      dv.setUint16(e, tag, true); dv.setUint16(e + 2, type, true); dv.setUint32(e + 4, count, true); dv.setUint32(e + 8, value, true);
    });
    dv.setUint32(o + 2 + N * 12, i + 1 < colors.length ? o + page : 0, true);
    [8, 8, 8].forEach((v, k) => dv.setUint16(bits + k * 2, v, true));
    for (let p = 0; p < w * h; p++) buf.set(rgb, data + p * 3);
  });
  return buf;
}

const latin = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));
function rc4(key, data) {
  const s = Uint8Array.from({ length: 256 }, (_, i) => i);
  for (let i = 0, j = 0; i < 256; i++) { j = (j + s[i] + key[i % key.length]) & 255; [s[i], s[j]] = [s[j], s[i]]; }
  let a = 0, b = 0;
  return data.map((x) => { a = (a + 1) & 255; b = (b + s[a]) & 255; [s[a], s[b]] = [s[b], s[a]]; return x ^ s[(s[a] + s[b]) & 255]; });
}

/** PDF de una página con texto, cifrado con RC4 de 40 bits y contraseña de usuario. */
export function encryptedPdf(password, text = 'Texto secreto') {
  const PAD = [0x28, 0xbf, 0x4e, 0x5e, 0x4e, 0x75, 0x8a, 0x41, 0x64, 0, 0x4e, 0x56, 0xff, 0xfa, 1, 8, 0x2e, 0x2e, 0, 0xb6, 0xd0, 0x68, 0x3e, 0x80, 0x2f, 0x0c, 0xa9, 0xfe, 0x64, 0x53, 0x69, 0x7a];
  const pad = (p) => Uint8Array.from([...latin(p), ...PAD].slice(0, 32));
  const id = latin('0123456789abcdef');
  const O = rc4(md5(pad(password)).slice(0, 5), pad(password));
  const key = md5(Uint8Array.from([...pad(password), ...O, 0xfc, 0xff, 0xff, 0xff, ...id])).slice(0, 5);
  const U = rc4(key, Uint8Array.from(PAD));
  const hex = (b) => `<${Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')}>`;
  const stream = rc4(md5(Uint8Array.from([...key, 4, 0, 0, 0, 0])).slice(0, 10), latin(`BT /F1 24 Tf 40 100 Td (${text}) Tj ET`));
  const objs = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>',
    `<</Length ${stream.length}>>stream\n${String.fromCharCode(...stream)}\nendstream`,
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>',
    `<</Filter/Standard/V 1/R 2/O ${hex(O)}/U ${hex(U)}/P -4>>`];
  let out = '%PDF-1.4\n';
  const offs = objs.map((o, i) => { const at = out.length; out += `${i + 1} 0 obj${o}\nendobj\n`; return at; });
  const xref = out.length;
  out += `xref\n0 7\n0000000000 65535 f \n${offs.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer<</Size 7/Root 1 0 R/Encrypt 6 0 R/ID[${hex(id)}${hex(id)}]>>\nstartxref\n${xref}\n%%EOF`;
  return latin(out);
}

export async function pptx() {
  const { zipSync, strToU8 } = await loadFflate();
  const ns = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  const rel = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"';
  return zipSync({
    'ppt/presentation.xml': strToU8(`<p:presentation ${ns}><p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst></p:presentation>`),
    'ppt/_rels/presentation.xml.rels': strToU8(`<Relationships ${rel}><Relationship Id="rId1" Target="slides/slide1.xml"/></Relationships>`),
    'ppt/slides/slide1.xml': strToU8(`<p:sld ${ns}><p:cSld><p:spTree><p:sp><p:nvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>Título</a:t></a:r></a:p></p:txBody></p:sp><p:sp><p:txBody><a:p><a:r><a:rPr b="1"/><a:t>Cañón de prueba</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`),
  });
}

/** WAV PCM de 16 bits con un tono. */
export function wav(seconds = 2, channels = 2, rate = 44100) {
  const n = Math.floor(seconds * rate);
  const buf = new ArrayBuffer(44 + n * channels * 2);
  const dv = new DataView(buf);
  const str = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); dv.setUint32(4, buf.byteLength - 8, true); str(8, 'WAVEfmt '); dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true); dv.setUint16(22, channels, true); dv.setUint32(24, rate, true);
  dv.setUint32(28, rate * channels * 2, true); dv.setUint16(32, channels * 2, true); dv.setUint16(34, 16, true);
  str(36, 'data'); dv.setUint32(40, n * channels * 2, true);
  for (let i = 0; i < n; i++) for (let c = 0; c < channels; c++) dv.setInt16(44 + (i * channels + c) * 2, Math.sin((i * 440 * (c + 1) * 2 * Math.PI) / rate) * 9000, true);
  return new Uint8Array(buf);
}
/** { channels, rate, seconds } de un WAV. */
export async function wavInfo(blob) {
  const b = new Uint8Array(await blob.arrayBuffer());
  const dv = new DataView(b.buffer);
  const info = {};
  for (let o = 12; o + 8 <= b.length;) {
    const id = String.fromCharCode(...b.subarray(o, o + 4));
    const len = dv.getUint32(o + 4, true);
    if (id === 'fmt ') { info.channels = dv.getUint16(o + 10, true); info.rate = dv.getUint32(o + 12, true); info.bps = dv.getUint32(o + 16, true); }
    if (id === 'data') { info.seconds = Math.min(len, b.length - o - 8) / info.bps; break; }
    o += 8 + len + (len & 1);
  }
  return info;
}
