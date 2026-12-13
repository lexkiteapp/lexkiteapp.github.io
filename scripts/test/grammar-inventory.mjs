#!/usr/bin/env node
// Hồi quy cổng grammar-map-check (P0-D): bản thật xanh; mỗi kiểu hỏng phải làm cổng đỏ với đúng thông báo.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ginv-'));
const INV = JSON.parse(fs.readFileSync('content/framework/grammar-inventory.json', 'utf8'));
const TGT = JSON.parse(fs.readFileSync('content/pipeline/targets.json', 'utf8'));
const clone = o => JSON.parse(JSON.stringify(o));
const pt = (inv, id) => inv.points.find(p => p.id === id);
const run = (inv, tgt, tl) => {
  const a = path.join(dir, 'inv.json'), b = path.join(dir, 't.json');
  fs.writeFileSync(a, JSON.stringify(inv)); fs.writeFileSync(b, JSON.stringify(tgt));
  return spawnSync('node', ['scripts/content-qa/grammar-map-check.mjs', '--inv', a, '--targets', b, '--report', path.join(dir, 'r.json'), ...(tl ? ['--tl', tl] : [])], { encoding: 'utf8', env: { ...process.env, CI: '', LT_URL: '' } });
};
let bad = 0, n = 0;
const expect = (name, r, ok, re) => {
  n += ok ? 0 : 1;
  const pass = ok ? r.status === 0 : r.status !== 0 && re.test(r.stdout);
  if (!pass) { bad++; console.log(`✗ ${name}: status ${r.status}\n${(r.stdout + r.stderr).slice(0, 600)}`); } else console.log(`✓ ${name}`);
};

expect('bản thật xanh', run(INV, TGT), true);
{ const i = clone(INV); pt(i, 'present-perfect-unfinished').lessons.push('khong-co-bai'); expect('bài không tồn tại', run(i, TGT), false, /không có trong web\/js\/grammar/); }
{ const i = clone(INV); pt(i, 'be-present').lessons.push('inversion-cleft'); expect('lệch cấp > 1 bậc', run(i, TGT), false, /be-present \(A1\): bài inversion-cleft \(C1\) lệch quá 1 bậc/); }
{ const i = clone(INV); for (const p of i.points) p.lessons = p.lessons.filter(l => l !== 'idioms-style'); const t = clone(TGT);
  for (const p of i.points) if (p.level === 'B2' && !p.lessons.length && !t['Ngữ pháp – bài B2'].points.includes(p.id)) t['Ngữ pháp – bài B2'].points.push(p.id);
  expect('bài không có điểm', run(i, t), false, /bài idioms-style: chưa gắn điểm/); }
{ const i = clone(INV); pt(i, 'cleft-intro').lessons = pt(i, 'cleft-intro').lessons.filter(l => l !== 'cleft-sentences-b2'); // hàng chờ đã hết từ lô 4: gỡ bài B2 duy nhất khỏi điểm → điểm phải đòi vào hàng chờ
  expect('điểm chưa dạy không vào hàng chờ', run(i, TGT), false, /thiếu điểm chưa dạy "cleft-intro"/); }
{ const i = clone(INV); pt(i, 'be-present').lessons = pt(i, 'be-present').lessons.filter(l => l !== 'be-am-is-are'); expect('gỡ bài A1 khỏi điểm → điểm phải về hàng chờ', run(i, TGT), false, /thiếu điểm chưa dạy "be-present"/); }
{ const t = clone(TGT); t['Ngữ pháp – bài B1'].points.push('present-perfect-unfinished'); expect('hàng chờ chứa điểm đã dạy', run(INV, t), false, /đã có bài cùng cấp/); }
{ const t = clone(TGT); t['Ngữ pháp – bài C2'].points.push('khong-co-diem'); expect('hàng chờ chứa điểm lạ', run(INV, t), false, /không có trong kho/); }
{ const t = clone(TGT); t['Ngữ pháp – bài C1'].have = 99; expect('have lệch số bài thật', run(INV, t), false, /have = 99 nhưng thực có/); }
{ const t = clone(TGT), i = clone(INV); delete t['Ngữ pháp – bài C2']; pt(i, 'genre-grammar').lessons = pt(i, 'genre-grammar').lessons.filter(l => l !== 'precision-genre-c2'); expect('thiếu hàng chờ cả cấp', run(i, t), false, /thiếu hàng chờ "Ngữ pháp – bài C2"/); }
{ const i = clone(INV); i.points.push(clone(i.points[0])); expect('id trùng', run(i, TGT), false, /id trùng/); }
{ const i = clone(INV); i.points[0].example = 'Tôi là Lan.'; expect('ví dụ không phải tiếng Anh', run(i, TGT), false, /ví dụ phải là tiếng Anh/); }
{ const i = clone(INV); i.points[1].can_do_en = i.points[0].can_do_en; expect('can_do_en trùng', run(i, TGT), false, /trùng can_do_en/); }
// --tl es (spanish-course.md W2): kho es xanh; ví dụ vosotros, thì lạ, thiếu example_en, gắn bài, cắt dưới 200 điểm → đỏ
const ES = JSON.parse(fs.readFileSync('content/target/es/grammar-inventory.json', 'utf8'));
expect('es: bản thật xanh', run(ES, TGT, 'es'), true);
{ const i = clone(ES); i.points[0].example = '¿Vosotros sois de aquí?'; expect('es: ví dụ vosotros', run(i, TGT, 'es'), false, /lệch chuẩn es/); }
{ const i = clone(ES); i.points.find(p => p.tenses).tenses.push('pluscuamperfecto'); expect('es: thì lạ', run(i, TGT, 'es'), false, /không có trong bộ chia động từ/); }
{ const i = clone(ES); delete i.points[2].example_en; expect('es: thiếu example_en', run(i, TGT, 'es'), false, /thiếu example_en/); }
{ const i = clone(ES); i.points[3].lessons = ['present-simple']; expect('es: gắn bài khi chưa có bài es', run(i, TGT, 'es'), false, /lessons phải rỗng/); }
{ const i = clone(ES); i.points = i.points.slice(0, 150); expect('es: cắt dưới 200 điểm', run(i, TGT, 'es'), false, /< 200/); }
// --tl ja (japanese-course.md W2b): kho ja xanh; ví dụ có chữ Latinh/khoảng trắng, dạng chia lạ, thiếu example_en → đỏ
const JA = JSON.parse(fs.readFileSync('content/target/ja/grammar-inventory.json', 'utf8'));
expect('ja: bản thật xanh', run(JA, TGT, 'ja'), true);
{ const i = clone(JA); i.points[0].example = 'わたしは Tanaka です。'; expect('ja: ví dụ lẫn chữ Latinh', run(i, TGT, 'ja'), false, /lệch chuẩn ja/); }
{ const i = clone(JA); i.points.find(p => p.tenses.length).tenses.push('masu-nai'); expect('ja: dạng chia lạ', run(i, TGT, 'ja'), false, /không có trong bộ chia động từ/); }
{ const i = clone(JA); delete i.points[2].example_en; expect('ja: thiếu example_en', run(i, TGT, 'ja'), false, /thiếu example_en/); }
{ const i = clone(JA); i.points = i.points.slice(0, 150); expect('ja: cắt dưới 200 điểm', run(i, TGT, 'ja'), false, /< 200/); }
{ const r = spawnSync('node', ['scripts/content-qa/grammar-map-check.mjs', '--tl', 'es', '--report', path.join(dir, 'r.json')], { encoding: 'utf8', env: { ...process.env, CI: 'true', LT_URL: '' } }); expect('es: CI thiếu LanguageTool', r, false, /thiếu LT_URL/); }
// ko gx (giải thích ngữ pháp): đủ 170 điểm × 14 ngôn ngữ dịch từ en, giữ nguyên ví dụ tiếng Hàn
for (const l of ['vi', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr']) expect(`ko: gx/${l}`, spawnSync('node', ['scripts/target/ja-gx-check.mjs', l, '--tl', 'ko'], { encoding: 'utf8' }), true);
// --tl de (german-course.md W2): kho de xanh; ví dụ lẫn Jänner, thiếu example_en, cắt dưới 165 điểm → đỏ
const DE = JSON.parse(fs.readFileSync('content/target/de/grammar-inventory.json', 'utf8'));
expect('de: bản thật xanh', run(DE, TGT, 'de'), true);
{ const i = clone(DE); i.points[0].example = 'Im Jänner bin ich zu Hause.'; expect('de: ví dụ Áo/Thụy Sĩ', run(i, TGT, 'de'), false, /lệch chuẩn de/); }
{ const i = clone(DE); delete i.points[2].example_en; expect('de: thiếu example_en', run(i, TGT, 'de'), false, /thiếu example_en/); }
{ const i = clone(DE); i.points = i.points.slice(0, 150); expect('de: cắt dưới 165 điểm', run(i, TGT, 'de'), false, /< 165/); }
// --tl zh (chinese-course.md W2a): kho zh xanh; ví dụ lẫn chữ Latinh/số, thiếu example_en, cắt dưới 165 điểm → đỏ
const ZH = JSON.parse(fs.readFileSync('content/target/zh/grammar-inventory.json', 'utf8'));
expect('zh: bản thật xanh', run(ZH, TGT, 'zh'), true);
{ const i = clone(ZH); i.points[0].example = '我是 Tom。'; expect('zh: ví dụ lẫn chữ Latinh', run(i, TGT, 'zh'), false, /lệch chuẩn zh/); }
{ const i = clone(ZH); delete i.points[2].example_en; expect('zh: thiếu example_en', run(i, TGT, 'zh'), false, /thiếu example_en/); }
{ const i = clone(ZH); i.points = i.points.slice(0, 150); expect('zh: cắt dưới 165 điểm', run(i, TGT, 'zh'), false, /< 165/); }
// --tl fi (finnish-course.md W2a): kho fi xanh; ví dụ rỗng/tiếng Việt, thiếu example_en, cắt dưới 165 điểm → đỏ
const FI = JSON.parse(fs.readFileSync('content/target/fi/grammar-inventory.json', 'utf8'));
expect('fi: bản thật xanh', run(FI, TGT, 'fi'), true);
{ const i = clone(FI); i.points[0].example = 'Đây là bạn của tôi, người Việt.'; expect('fi: ví dụ tiếng Việt', run(i, TGT, 'fi'), false, /ví dụ phải là câu fi/); }
{ const i = clone(FI); delete i.points[2].example_en; expect('fi: thiếu example_en', run(i, TGT, 'fi'), false, /thiếu example_en/); }
{ const i = clone(FI); i.points = i.points.slice(0, 150); expect('fi: cắt dưới 165 điểm', run(i, TGT, 'fi'), false, /< 165/); }
fs.rmSync(dir, { recursive: true, force: true });
if (bad) { console.log(`✗ grammar-inventory test: ${bad} ca sai`); process.exit(1); }
console.log(`✓ grammar-inventory test: cổng bắt đủ ${n} kiểu hỏng`);
