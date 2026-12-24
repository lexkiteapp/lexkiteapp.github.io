// Test cổng đúng cấp (level-fit): cấp khoảng/"+", biến cách, từ đã dạy, ngưỡng 95 %, từ vượt cấp > 1 bậc, baseline chỉ giảm. Kho từ giả, không mạng.
import { topLevel, forms, analyze, check, bad, shape, unitsOf, rankOf } from '../content-qa/level-fit.mjs';
let fails = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) fails++; };
const lex = new Map([['the', 1], ['dog', 1], ['run', 1], ['big', 1], ['happy', 2], ['farm', 2], ['pollinator', 4], ['yield', 4], ['conditioning', 3]]);
ok(topLevel('B1') === 3 && topLevel('B2–C1') === 5 && topLevel('B1+') === 4 && topLevel('B1-B2') === 4 && topLevel('x') === 0, 'topLevel: đơn, khoảng (đầu trên), "+" = cấp kế');
ok(forms('farms').includes('farm') && forms('running').includes('run') && forms('happily').includes('happy') && forms('studied').includes('study'), 'forms: số nhiều, -ing gấp đôi phụ âm, -ily, -ied');
let a = analyze('The big dog runs. Zorblax!', 'A1', lex);
ok(a.known === 4 && a.unknown === 1 && a.pct === 1 && !a.over.length && !bad(a), 'từ lạ (tên riêng) không vào mẫu số');
a = analyze('The dog ran to pollinators', 'A2', lex);
ok(a.over.join() === 'pollinators' && bad(a), 'từ vượt > 1 bậc → đỏ');
a = analyze('The dog and the pollinators', 'A2', lex, new Set(['pollinators']));
ok(!a.over.length && a.pct === 1 && !bad(a), 'từ đã dạy trong danh sách của bài = trong cấp');
a = analyze('The farm yield', 'A2', lex);
ok(a.over.length === 1 && a.pct < 1, 'yield (C1=4) ở A2: vượt 2 bậc');
const txt = `${'the dog '.repeat(19)}conditioning`; // 1/39 từ ở B1 (3) cho cấp A2 (2): vượt đúng 1 bậc → không cấm nhưng kéo % xuống
a = analyze(txt, 'A2', lex); ok(a.over.length === 0 && a.pct < 1 && a.pct > 0.95 && !bad(a), 'vượt 1 bậc, ≥ 95 % → vẫn đạt');
const many = `${'the dog '.repeat(9)}conditioning farm`; a = analyze(many, 'A1', lex);
ok(a.pct < 0.95 && bad(a), '< 95 % trong cấp → đỏ');
const PAD = 'the big dog run '.repeat(10); // bài thật ≥ 40 từ (luật khuôn) – đệm từ A1 để các ca dưới chỉ đo đúng điều đang thử
const U = (id, text, level = 'A2', taught = new Set()) => ({ id, level, text: PAD + text, taught });
let r = check([U('u1', 'the dog pollinators')], lex, {});
ok(r.errs.length === 1 && /u1/.test(r.errs[0]), 'bài mới đỏ, không trong baseline → lỗi');
r = check([U('u1', 'the dog pollinators')], lex, { u1: { pct: 0.66, over: ['pollinators'] } });
ok(!r.errs.length, 'bài trong baseline, không tệ hơn → qua');
r = check([U('u1', 'the dog pollinators yield')], lex, { u1: { pct: 0.66, over: ['pollinators'] } });
ok(r.errs.length === 1 && /tệ hơn/.test(r.errs[0]), 'bài trong baseline thêm từ vượt cấp mới → lỗi');
r = check([U('u1', 'the dog')], lex, { u1: { pct: 0.5, over: ['x'] } });
ok(r.errs.length === 1 && /xoá khỏi/.test(r.errs[0]), 'bài đã sạch mà còn trong baseline → phải xoá (chỉ giảm)');
r = check([], lex, { gone: { pct: 0.5, over: [] } });
ok(r.errs.length === 1 && /không còn/.test(r.errs[0]), 'baseline trỏ bài đã mất → lỗi');
// ---- Kiểm đột biến (21/12): mỗi kiểu bài xấu dưới đây từng LỌT cổng (bad() = false) – giờ phải đỏ, và không baseline nào cứu được ----
const HARD = 'pollinator yield pollinators yields '.repeat(6), one = (u, base = {}) => check([u], lex, base).errs;
ok(one(U('ok', 'happy farm')).length === 0, 'đối chứng: bài A2 đủ dài, đúng cấp → sạch');
ok(topLevel('a1') === 1 && topLevel('b2–c1') === 5, 'nhãn cấp chữ thường vẫn được đo (trước đây = 0 → bỏ qua cả bài)');
for (const lv of ['', null, 'Beginner', 'Intermediate', 'D1']) ok(one(U('m', HARD, lv)).some(e => /nhãn cấp/.test(e)), `thiếu/sai nhãn cấp (${JSON.stringify(lv)}) → đỏ`);
ok(one(U('m', HARD, 'a1')).length > 0, 'bài C1 gắn nhãn "a1" chữ thường → đỏ');
ok(one(U('m', HARD, 'A1–C2')).some(e => /khoảng cấp/.test(e)) && one(U('m', HARD, 'A1-B1')).some(e => /khoảng cấp/.test(e)), 'nới nhãn thành khoảng rộng (A1–C2, A1-B1) để lách → đỏ');
ok(!one(U('m', 'happy farm', 'A2–B1')).length && !one(U('m', 'happy farm', 'B1+')).length && one(U('m', 'happy', 'B1–A2')).some(e => /khoảng cấp/.test(e)), 'khoảng 1 bậc và "+" hợp lệ; khoảng ngược → đỏ');
ok(one({ id: 'm', level: 'A1', text: '', taught: new Set() }).some(e => /0 từ/.test(e)) && one({ id: 'm', level: 'B1', text: 'The dog is', taught: new Set() }).some(e => /3 từ/.test(e)), 'bài rỗng / cụt 3 từ → đỏ');
ok(one(U('m', 'zorblax quentifies thrumbly vextrons glimbering snorfle wibbets plonkish '.repeat(4))).some(e => /ngoài kho/.test(e)), 'nhồi từ lạ/sai chính tả (ngoài kho, không vào mẫu số) → đỏ');
ok(!one(U('m', 'Zorblax and Quentin like the farm')).length, 'vài tên riêng ngoài kho → vẫn qua');
ok(one(U('m', HARD, 'A1', new Set(['pollinator', 'pollinators', 'yield', 'yields']))).some(e => /được miễn/.test(e)), 'nhồi từ khó vào danh sách từ của bài để được miễn → đỏ');
ok(!one(U('m', 'the pollinator and the yield', 'A2', new Set(['pollinator', 'yield']))).length, 'vài từ khoá thật của bài → vẫn qua');
ok(one(U('m', HARD, ''), { m: { pct: 0, over: ['pollinator', 'pollinators', 'yield', 'yields'] } }).some(e => /nhãn cấp/.test(e)), 'lỗi khuôn là lỗi CỨNG: có trong baseline vẫn đỏ');
ok(shape('A2', analyze(PAD, 'A2', lex)).length === 0 && shape('A2', analyze('the dog', 'A2', lex)).length === 1, 'shape(): mảng lý do, rỗng = hợp lệ');
// ---- Đề Cambridge (22/12): trước đây unitsOf bỏ qua hẳn c.CAMBRIDGE → nhồi bài C1 vào đề A2 vẫn xanh ----
const CAM = text => ({ CAMBRIDGE: [{ id: 'a2-tx', level: 'a2', rw: { parts: [{ text: [PAD, text] }, { texts: [{ text: 'the big dog' }], items: [{ text: 'the dog run' }] }, { type: 'email', model: HARD }] }, listening: { parts: [{ units: [{ script: [{ say: HARD }, { s: 'A', t: PAD + 'happy farm' }] }] }] } }] });
let cu = unitsOf(CAM('happy farm'));
ok(cu.length === 2 && cu[0].id === 'cam:a2-tx#rw' && cu[1].id === 'cam:a2-tx#listen' && cu.every(u => u.level === 'a2'), 'unitsOf: mỗi đề Cambridge → 2 bài đo (đọc, nghe) theo nhãn cấp của đề');
ok(!check(cu, lex, {}).errs.length, 'đề A2 đúng cấp → sạch (bài mẫu viết, lời dẫn "say" không tính)');
ok(check(unitsOf(CAM(HARD)), lex, {}).errs.some(e => /cam:a2-tx#rw/.test(e)), 'nhồi đoạn C1 vào bài đọc đề A2 → đỏ');
cu = unitsOf(CAM('happy farm')); cu[1].text += ' ' + HARD;
ok(check(cu, lex, {}).errs.some(e => /cam:a2-tx#listen/.test(e)), 'nhồi lời thoại C1 vào bài nghe đề A2 → đỏ');
ok(check(unitsOf({ CAMBRIDGE: [{ id: 'x', rw: { parts: [{ text: PAD }] } }] }), lex, {}).errs.some(e => /nhãn cấp/.test(e)), 'đề Cambridge thiếu nhãn cấp → đỏ');
// ---- Đo đúng hơn, không nới (22/12): dạng số nhiều/bất quy tắc lấy cấp của từ gốc; từ đã dạy tính cả biến cách ----
const lx = new Map([...lex, ['minutes', 4], ['minute', 1], ['found', 4], ['find', 1], ['hiss', 5], ['his', 1], ['stall', 4], ['weed', 4], ['we', 1]]);
ok(rankOf(lx, 'minutes') === 1 && rankOf(lx, 'found') === 1, '"minutes" = minute (A1), "found" = find (A1) – không còn dương tính giả');
ok(rankOf(lx, 'hiss') === 5 && rankOf(lx, 'weed') === 4 && rankOf(lx, 'pollinators') === 4 && rankOf(lx, 'zorblax') === 0, 'không hạ cấp nhầm: hiss ≠ his, weed ≠ we; từ khó vẫn khó; từ ngoài kho vẫn ngoài kho');
a = analyze(PAD + 'the stalls', 'A1', lx, new Set(['stall'])); ok(!a.over.length && !bad(a), 'bài dạy "stall" → "stalls" là từ đã dạy');
a = analyze(PAD + 'the stalls', 'A1', lx); ok(a.over.join() === 'stalls' && bad(a), 'không có trong danh sách từ của bài → vẫn đỏ');
ok(one(U('m', HARD, 'A1', new Set(['pollinator', 'yield']))).some(e => /được miễn/.test(e)), 'nhồi từ khó (kể cả dạng số nhiều) qua danh sách từ → vẫn bị trần 12 % chặn');
process.exit(fails ? 1 : 0);
