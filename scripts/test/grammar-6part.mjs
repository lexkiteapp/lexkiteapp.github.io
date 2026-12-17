#!/usr/bin/env node
// Hồi quy cổng grammar-6part (docs/specs/grammar-6part-tl.md): bản thật ko + ja xanh; điểm chưa chuyển chỉ đếm; mỗi kiểu hỏng của điểm đã chuyển phải làm cổng đỏ đúng thông báo.
import fs from 'node:fs';
import zlib from 'node:zlib';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'g6-'));
const clone = o => JSON.parse(JSON.stringify(o)), J = f => JSON.parse(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : zlib.gunzipSync(fs.readFileSync(f + '.gz')).toString('utf8'));
const LANGS = fs.readdirSync('content/target/ko/gx').filter(f => /\.json(\.gz)?$/.test(f)).map(f => f.replace(/\.json(\.gz)?$/, ''));
const load = tl => ({ inv: J(`content/target/${tl}/grammar-inventory.json`), dr: J(`content/target/${tl}/drills.json`), gx: Object.fromEntries(LANGS.map(l => [l, J(`content/target/${tl}/gx/${l}.json`)])) });
const run = (tl, d) => {
  const g = path.join(dir, `gx-${tl}`); fs.mkdirSync(g, { recursive: true });
  for (const [l, o] of Object.entries(d.gx)) fs.writeFileSync(path.join(g, `${l}.json`), JSON.stringify(o));
  fs.writeFileSync(path.join(dir, 'inv.json'), JSON.stringify(d.inv)); fs.writeFileSync(path.join(dir, 'dr.json'), JSON.stringify(d.dr));
  return spawnSync('node', ['scripts/content-qa/grammar-6part.mjs', '--tl', tl, '--inv', path.join(dir, 'inv.json'), '--gx', g, '--drills', path.join(dir, 'dr.json'), '--report', path.join(dir, 'r.json')], { encoding: 'utf8' });
};
let bad = 0, n = 0;
const expect = (name, r, ok, re) => {
  n += ok ? 0 : 1;
  const pass = ok ? r.status === 0 && (!re || re.test(r.stdout)) : r.status !== 0 && re.test(r.stdout);
  if (!pass) { bad++; console.log(`✗ ${name}: status ${r.status}\n${(r.stdout + r.stderr).slice(0, 600)}`); } else console.log(`✓ ${name}`);
};
const pt = (d, id) => d.inv.points.find(p => p.id === id);

for (const [tl, id] of [['ko', 'copula-ida'], ['ja', 'desu-identity']]) {
  const D = load(tl), mig = D.inv.points.filter(p => p.mistakes).length;
  expect(`${tl}: bản thật xanh`, run(tl, D), true, new RegExp(`${mig}/${D.inv.points.length} điểm đủ 6 phần`));
  // điểm chưa chuyển: gỡ hết trường mới → chỉ giảm số đã chuyển, vẫn xanh
  { const d = clone(D); for (const k of ['formula', 'mistakes', 'examples']) delete pt(d, id)[k]; for (const l of LANGS) { delete d.gx[l][id].mw; delete d.gx[l][id].ow; }
    expect(`${tl}: điểm chưa chuyển chỉ đếm`, run(tl, d), true, new RegExp(`${mig - 1}/${D.inv.points.length} điểm đủ 6 phần, ${D.inv.points.length - mig + 1} chưa chuyển`)); }
  { const d = clone(D); delete pt(d, id).formula; expect(`${tl}: chuyển dở (thiếu công thức)`, run(tl, d), false, /formula phải là chuỗi/); }
  { const d = clone(D); pt(d, id).mistakes.pop(); for (const l of LANGS) d.gx[l][id].mw.pop(); expect(`${tl}: < 2 lỗi hay gặp`, run(tl, d), false, /cần ≥ 2 lỗi hay gặp/); }
  { const d = clone(D); pt(d, id).examples = pt(d, id).examples.slice(0, 1); expect(`${tl}: < 2 ví dụ`, run(tl, d), false, /cần ≥ 2 ví dụ/); }
  { const d = clone(D); pt(d, id).examples[0].s = 'Hello 123.'; expect(`${tl}: ví dụ không phải câu ${tl}`, run(tl, d), false, /examples\[0\]\.s phải là câu/); }
  { const d = clone(D); d.gx.en[id].x = d.gx.en[id].x.slice(0, 300); expect(`${tl}: giải thích < 400`, run(tl, d), false, /giải thích en 300 ký tự < 400/); }
  { const d = clone(D); d.gx.th[id].x += 'ก'.repeat(600); expect(`${tl}: x > 600`, run(tl, d), false, /gx\/th: x \d+ ký tự > 600/); }
  { const d = clone(D); const k = Object.keys(d.gx.de[id].ow)[0]; delete d.gx.de[id].ow[k]; expect(`${tl}: thiếu "vì sao sai" 1 phương án`, run(tl, d), false, /gx\/de: thiếu "vì sao sai" cho phương án/); }
  { const d = clone(D); d.gx.fr[id].ow['không-phải-phương-án'] = 'x'.repeat(30); expect(`${tl}: ow thừa khoá`, run(tl, d), false, /không phải phương án nhiễu/); }
  { const d = clone(D); const k = Object.keys(d.gx.es[id].ow)[0]; d.gx.es[id].ow[k] = d.gx.en[id].ow[k]; expect(`${tl}: ow chưa dịch`, run(tl, d), false, /gx\/es: ow .* chưa dịch/); }
  { const d = clone(D); d.gx.ru[id].mw = d.gx.ru[id].mw.slice(0, 1); expect(`${tl}: mw lệch số lỗi`, run(tl, d), false, /gx\/ru: mw có 1 mục/); }
  { const d = clone(D); d.gx.zh[id].mw[0] = 'Câu này sai vì dùng nhầm trợ từ đó.'; expect(`${tl}: lẫn tiếng Việt`, run(tl, d), false, /gx\/zh: mw\[0\] lẫn tiếng Việt/); }
  { const d = clone(D); d.gx.en[id].mw[1] = 'Wrong.'; expect(`${tl}: "vì sao" en quá ngắn`, run(tl, d), false, /gx\/en: mw\[1\] < 25 ký tự/); }
  { const d = clone(D); delete d.gx.hi[id]; expect(`${tl}: thiếu ngôn ngữ`, run(tl, d), false, /gx\/hi: thiếu t\/x/); }
  { const d = clone(D); const it = d.dr.cloze[id][0]; it.o = it.o.map(o => (o === it.a ? o : o + 'ㅋ')); expect(`${tl}: phương án mới chưa có "vì sao sai"`, run(tl, d), false, /thiếu "vì sao sai" cho phương án/); }
}
{ const r = spawnSync('node', ['scripts/content-qa/grammar-6part.mjs', '--tl', 'xx'], { encoding: 'utf8' }); expect('tl không tồn tại', r, false, /không có content\/target\/xx/); }
fs.rmSync(dir, { recursive: true, force: true });
if (bad) { console.log(`✗ grammar-6part test: ${bad} ca sai`); process.exit(1); }
console.log(`✓ grammar-6part test: cổng bắt đủ ${n} kiểu hỏng (ko + ja)`);
