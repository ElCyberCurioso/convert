import { input, run, pipe, textOf, ownTargets, assert, equal, includes } from '../harness.js';
import { loadXLSX } from '../../../js/loaders.js';

const CSV = 'nombre,edad,activo\nAna,31,sí\n"Pérez, Luis",45,no\n';

export default async (test) => {
  const csv = await input('gente.csv', CSV);
  const src = { csv };

  test('CSV → todos los destinos', async () => {
    const list = ownTargets('csv');
    assert(list.length >= 17, `solo ${list.length} destinos`);
    for (const to of list) {
      const out = await pipe(csv, to);
      src[to] = out;
      if (!['csv-excel', 'sql'].includes(to)) equal(out.format, to, `csv → ${to}`);
    }
  });
  for (const f of ['xlsx', 'xls', 'xlsb', 'ods', 'tsv', 'dbf', 'json', 'jsonl', 'yaml', 'toml', 'xml']) {
    test(`${f} → todos sus destinos, y de vuelta a CSV`, async () => {
      for (const to of ownTargets(f)) await run(src[f], to);
      includes(await textOf(src[f], 'csv'), '"Pérez, Luis",45');
    });
  }
  test('INI → todos sus destinos', async () => {
    const ini = await input('a.ini', '[servidor]\npuerto = 80\n');
    for (const to of ownTargets('ini')) await run(ini, to);
    equal(JSON.parse(await textOf(ini, 'json')).servidor.puerto, 80);
  });
  test('los identificadores largos no pierden cifras', async () => {
    const ids = await input('ids.csv', 'id,ref\n12345678901234567890,0012\n');
    includes(await textOf(ids, 'json'), '"12345678901234567890"');
    includes(await textOf(await pipe(ids, 'xlsx'), 'csv'), '12345678901234567890,0012');
    const json = await input('ids.json', '{"id": 12345678901234567890, "x": 1.50}');
    includes(await textOf(json, 'json'), '"id": 12345678901234567890');
    includes(await textOf(json, 'json-min'), '"id":12345678901234567890');
    includes(await textOf(json, 'yaml'), '12345678901234567890');
    includes(await textOf(json, 'csv'), '12345678901234567890');
  });
  test('las fechas no cambian de día con la zona horaria', async () => {
    const XLSX = await loadXLSX();
    const ws = XLSX.utils.aoa_to_sheet([['dia', 'momento'], [{ t: 'n', v: 45366, z: 'yyyy-mm-dd' }, { t: 'n', v: 45366.5, z: 'yyyy-mm-dd hh:mm' }]]);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'h');
    const x = await input('f.xlsx', XLSX.write(wb, { type: 'array', bookType: 'xlsx' }));
    const out = await textOf(x, 'csv');
    includes(out, '2024-03-15,2024-03-15 12:00:00');
    includes(await textOf(x, 'sql'), "'2024-03-15'");
  });
  test('un INI malicioso no contamina Object.prototype', async () => {
    await run(await input('m.ini', '[__proto__]\ncontaminado = 1\n[constructor.prototype]\ncontaminado = 1\n'), 'json');
    equal({}.contaminado, undefined);
  });
  test('varias hojas → un CSV por hoja', async () => {
    const x = await pipe(await input('dos.json', '{"a":[{"x":1}],"b":[{"y":2}]}'), 'xlsx');
    equal((await run(x, 'csv')).map((o) => o.name).join(), 'dos-a.csv,dos-b.csv');
  });
  test('cada salida lleva su tipo MIME', async () => {
    equal((await run(csv, 'xlsx'))[0].blob.type, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  });
};
