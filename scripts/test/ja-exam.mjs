// Test luyện theo định dạng JLPT W5 (japanese-exam-w5.md): nguồn Tatoeba N5–N1 đủ + ghi công khớp, spec không đoán số, ui đủ 15 ngôn ngữ giữ {n}, rubric viết/nói hợp lệ, engine chọn lại ổn định.
import fs from 'node:fs';
import { check, build, LV, D } from '../target/exam-ja.mjs';
import { buildExam, examLines } from '../target/exam-es-lib.mjs';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('✗', m); } else console.log('✓', m); };
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));

const e = check(); ok(!e.length, 'exam-ja --check: nguồn N5–N1 + ghi công' + (e.length ? ' – ' + e.slice(0, 3).join('; ') : ''));

const spec = rd(D + 'spec.json');
ok(spec.rule === null && LV.every(l => spec.jlpt[l] && spec.jlpt[l].pass === null && spec.jlpt[l].items === null && spec.jlpt[l].listen.min === null), 'spec JLPT: số chưa xác minh = null (cấm đoán số)');
ok(spec.label.vi === 'Luyện theo định dạng JLPT' && !/jlpt\s*(2\d{3}|chính thức)/i.test(JSON.stringify(spec)), 'nhãn "Luyện theo định dạng JLPT", không nhãn hiệu/đề thật');

const ui = rd(D + 'ui.json'), L15 = ['en', 'vi', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'], keys = Object.keys(ui.en);
ok(L15.every(l => ui[l]) && L15.every(l => keys.every(k => typeof ui[l][k] === 'string' && ui[l][k].length)), 'ui.json: đủ 15 ngôn ngữ × mọi khoá');
const ph = s => (s.match(/\{[a-z]\}/g) || []).sort().join();
ok(L15.every(l => keys.every(k => ph(ui[l][k]) === ph(ui.en[k]))), 'ui.json: giữ nguyên chỗ giữ {n}/{a}/{h}/{m}');
ok(L15.every(l => !/DELF|DALF|France Éducation|DELE|SIELE/.test(JSON.stringify(ui[l]))), 'ui.json: không sót nhãn kỳ thi khác');

const tasks = rd(D + 'tasks.json');
ok(LV.every(l => tasks[l] && tasks[l].w.length >= 2 && tasks[l].s.length >= 2 && tasks[l].con.length >= 3), 'tasks.json: ≥ 2 đề viết + 2 đề nói + từ nối mỗi cấp');
let reOk = true; for (const l of LV) for (const t of [...tasks[l].w, ...tasks[l].s]) for (const g of t.g) { try { new RegExp(g); } catch (er) { reOk = false; } if (!t.min || !t.t) reOk = false; }
ok(reOk, 'tasks.json: regex ý khoá hợp lệ, có min/đề');

// engine: dựng từ nguồn mini trong test (không cần Tatoeba thật) cho cùng kết quả hai lần + không bẫy trùng đáp án
const tsv = ['1\tjpn\t昨日、友達と電話で話しました。\tau1', '2\tjpn\t私の病院は駅の前にあります。\tau2', '3\tjpn\t学校の先生は親切です。\tau3'].join('\n');
const a = JSON.stringify(build(tsv)), b = JSON.stringify(build(tsv)); ok(a === b, 'build(): xác định (hai lần như nhau)');
const o = build(tsv); ok(LV.every(l => o[l].items.every(i => i.k !== 'c' || (new Set(i.o).size === 3 && i.o.includes(i.a)))), 'build(): ba lựa chọn khác nhau, chứa đáp án');
// đóng gói qua engine chung (exam-es-lib EXT.ja → drill-pack): 5 cấp × 2 đề + nhãn 15 ngôn ngữ, gói đã ghi khớp nguồn
const X = buildExam('ja'), xf = Object.keys(X.files);
ok(LV.every(l => X.levels[l] && X.levels[l].e.length === 2 && X.levels[l].e.every(e => e.c.length === 10 && e.l.length === 6 && e.w && e.s)), 'buildExam(ja): N5–N1 × 2 đề × (10 điền từ + 6 nghe + viết + nói)');
ok(xf.filter(f => /^x-ui-/.test(f)).length === 15 && xf.every(f => fs.existsSync('web/packs/tl/ja/drill/' + f) && fs.readFileSync('web/packs/tl/ja/drill/' + f, 'utf8') === X.files[f]), 'gói web/packs/tl/ja/drill/x-*.js khớp nguồn (drill-pack)');
ok(examLines('ja').length === LV.length * 32, 'examLines(ja): mọi câu nghe + điền từ vào kho audio');
if (fails) { console.error(`✗ ja-exam: ${fails} lỗi`); process.exit(1); } console.log('✓ ja-exam: đạt');
