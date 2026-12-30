import { input, run, pipe, ownTargets, equal, assert, rejects } from '../harness.js';
import { wav, wavInfo } from '../fixtures.js';

export default async (test) => {
  test('una cola larga no agota la pila de ffmpeg', async () => {
    const src = await input('cola.wav', wav(0.2));
    for (let i = 0; i < 25; i++) await run(src, 'opus');
  });
  const src = { wav: await input('tono.wav', wav()) };
  const info = async (inp, opts) => wavInfo((await run(inp, 'wav', opts))[0].blob);

  test('WAV → todos los destinos', async () => {
    for (const to of ownTargets('wav')) { src[to] = await pipe(src.wav, to); equal(src[to].format, to); }
  });
  test('cada formato se vuelve a leer con su duración', async () => {
    for (const f of ['mp3', 'ogg', 'opus', 'flac', 'm4a', 'aac', 'aiff', 'wma', 'ac3']) {
      const { seconds } = await info(src[f]);
      assert(Math.abs(seconds - 2) < 0.2, `${f}: ${seconds} s`);
    }
  });
  test('canales: mono y estéreo se respetan', async () => {
    equal((await info(src.mp3, { channels: '1' })).channels, 1);
    equal((await info(await pipe(await input('mono.wav', wav(1, 1)), 'flac'), { channels: '2' })).channels, 2);
  });
  test('recorte', async () => {
    assert(Math.abs((await info(src.flac, { trimStart: '0:01' })).seconds - 1) < 0.1);
    assert(Math.abs((await info(src.flac, { trimStart: '0,5', trimEnd: '1.5' })).seconds - 1) < 0.1);
    await rejects(run(src.flac, 'wav', { trimStart: '1', trimEnd: '0.5' }), /posterior/);
    await rejects(run(src.flac, 'wav', { trimStart: 'abc' }), /recorte/i);
    await rejects(run(src.flac, 'wav', { trimStart: '10' }), /dura/);
  });
  test('un archivo sin audio da un mensaje claro', async () => {
    await rejects(run(await input('x.mp3', 'ID3 esto no es audio'), 'wav'), /./);
  });
};
