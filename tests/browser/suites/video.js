import { input, run, pipe, ownTargets, equal, assert } from '../harness.js';
import { wav } from '../fixtures.js';
import { runFFmpeg } from '../../../js/converters/media.js';
import { loadGifenc } from '../../../js/loaders.js';

async function animatedGif() {
  const { GIFEncoder } = await loadGifenc();
  const gif = GIFEncoder();
  const palette = [[224, 32, 32], [32, 64, 224]];
  for (let f = 0; f < 10; f++) {
    gif.writeFrame(Uint8Array.from({ length: 65 * 49 }, (_, i) => ((i % 65) > f * 6 ? 1 : 0)), 65, 49, { palette, delay: 100 });
  }
  gif.finish();
  return gif.bytes();
}

export default async (test) => {
  const gif = await input('anim.gif', await animatedGif());
  const src = {};
  test('MP4 con audio de partida', async () => {
    const [out] = await runFFmpeg({
      inputs: [['v.gif', await gif.bytes()], ['a.wav', wav(1)]],
      args: ['-i', 'v.gif', '-i', 'a.wav', '-shortest', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'aac', 'o.mp4'],
      outputs: ['o.mp4'],
    }, { progress() {} });
    src.mp4 = await input('clip.mp4', out);
    equal(src.mp4.format, 'mp4');
  });
  test('GIF → MP4', async () => equal((await pipe(gif, 'mp4')).format, 'mp4'));
  test('MP4 → todos los destinos', async () => {
    for (const to of ownTargets('mp4')) {
      const out = await pipe(src.mp4, to);
      const expected = { 'webp-anim': 'webp', thumb: 'jpg', frames: 'zip' }[to] || to;
      equal(out.format, expected, `mp4 → ${to}`);
      src[to] = out;
    }
  });
  test('cada contenedor se vuelve a leer', async () => {
    for (const f of ['webm', 'mkv', 'mov', 'avi', 'flv', 'wmv', 'mpeg', 'ts', '3gp', 'ogv']) {
      equal((await pipe(src[f], 'thumb')).format, 'jpg', `${f} → miniatura`);
      equal((await pipe(src[f], 'mp3')).format, 'mp3', `${f} → mp3`);
    }
  });
  test('extraer el audio sin recodificar no arrastra el vídeo', async () => {
    const [{ blob }] = await run(src.mp4, 'm4a', { copyStreams: true });
    const text = new TextDecoder('latin1').decode(await blob.arrayBuffer());
    assert(text.includes('mp4a') && !text.includes('avc1'), 'el M4A contiene la pista de vídeo');
  });
  test('calidad y resolución', async () => {
    const small = await run(src.mp4, 'mp4', { quality: 0.05 });
    const big = await run(src.mp4, 'mp4', { quality: 1 });
    assert(small[0].blob.size <= big[0].blob.size);
  });
};
