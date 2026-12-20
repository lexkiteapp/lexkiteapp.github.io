// 🏅 Bài Can-do hằng tháng (docs/specs/cando-monthly.md PR-B): lõi chọn cấp/đề/hạn, chấm, gộp đồng bộ, xáo câu + nối route/gói/khung/i18n 15 ngôn ngữ + build nội dung khớp nguồn.
// Chạy: node scripts/test/cando-monthly.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { appSrc } from './lib/app-src.mjs';
const R = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗ ' + m); } };
const ctx = { console }; ctx.self = ctx; vm.createContext(ctx);
vm.runInContext(R('web/cpack/cando-app/cando-core.js'), ctx);
const C = ctx.CandoCore, DAY = 864e5, T0 = Date.UTC(2026, 11, 20);

// 1. Cấp đề: ước tính #/outcome → placement → A2; chỉ trong số cấp đã có nội dung (gần nhất)
ctx.Outcomes = { estimate: c => ({ all: c.e }) };
ok(C.level({ outcomes: { checks: [{ e: 'A2' }, { e: 'B2+' }] }, placement: { band: 'A1' } }) === 'B2', 'cấp = ước tính #/outcome gần nhất (B2+ → B2)');
ok(C.level({ placement: { band: 'B1' } }) === 'B1', 'không có lần đo → placement.band');
ok(C.level({}) === 'A2', 'không có gì → A2');
ok(C.level({ outcomes: { checks: [{ e: 'C2' }] } }) === 'C1', 'C2 → C1 (đề cao nhất)');
ok(C.level({ placement: { band: 'B2' } }, ['A2', 'B1']) === 'B1' && C.level({ placement: { band: 'A1' } }, ['B1', 'C1']) === 'B1', 'cấp chưa có nội dung → cấp gần nhất đã có');

// 2. Đề: chưa làm trước, hết 6 đề thì xoay vòng sau đề gần nhất; khác cấp không ảnh hưởng
ok(C.form([], 'B1') === 1 && C.form([{ lv: 'B1', form: 1 }, { lv: 'A2', form: 2 }], 'B1') === 2, 'đề kế = đề cấp này chưa làm');
const six = [1, 2, 3, 4, 5, 6].map(f => ({ lv: 'B1', form: f }));
ok(C.form(six, 'B1') === 1 && C.form(six.concat({ lv: 'B1', form: 1 }), 'B1') === 2, 'làm đủ 6 đề → xoay vòng, không lặp đề vừa làm');

// 3. Hạn 30 ngày
ok(C.due([], T0).due, 'chưa làm → đến hạn');
ok(!C.due([{ at: T0 - 10 * DAY }], T0).due && C.due([{ at: T0 - 10 * DAY }], T0).days === 20, 'làm 10 ngày trước → còn 20 ngày');
ok(C.due([{ at: T0 - 30 * DAY }], T0).due, 'đủ 30 ngày → đến hạn');

// 4. Chấm: chọn đúng chỉ số; sắp xếp câu so bỏ dấu câu/hoa thường; ≥ 8/10 có chứng nhận
const items = [
  { type: 'read', cando: 'R.B1.01', answer: 0 }, { type: 'reply', cando: 'I.B1.01', answer: 2 },
  { type: 'order', cando: 'W.B1.01', answer: 'Although it was raining, we decided to walk home.' }, { type: 'listen', cando: 'L.B1.01', answer: 1 },
];
const g = C.grade(items, [0, 1, 'although it was raining we decided to walk home', 1]);
ok(g.score === 3 && g.ok.join() === 'R.B1.01,W.B1.01,L.B1.01' && g.bad.join() === '1', 'grade: điểm, Can-do đạt, câu sai ' + JSON.stringify(g));
ok(!C.same('', '') && !C.same('we walk home', 'home we walk'), 'same: rỗng không đúng, sai thứ tự không đúng');
ok(C.band(10) === 'top' && C.band(9) === 'top' && C.band(8) === 'good' && C.band(7) === 'good' && C.band(6) === 'mid' && C.band(5) === 'mid' && C.band(4) === 'low' && C.band(0) === 'low', 'dải điểm khớp gói Muse (top 9–10 · good 7–8 · mid 5–6 · low 0–4)');
ok(C.cert(8) && !C.cert(7), 'chứng nhận từ 8/10');

// 5. Gộp 2 máy theo at (không mất lượt), giữ 36 gần nhất
const a = [{ at: 1, lv: 'B1', score: 5 }, { at: 3, lv: 'B1', score: 7 }], b = [{ at: 2, lv: 'B1', score: 6 }, { at: 3, lv: 'B1', score: 7 }];
ok(C.merge(a, b).map(x => x.at).join() === '1,2,3', 'merge: hợp theo at, sắp theo thời gian');
ok(C.merge(Array.from({ length: 50 }, (_, i) => ({ at: i + 1, lv: 'A2' }))).length === 36, 'merge: giữ 36 lượt (3 năm)');
ok(C.merge([{ at: 0, lv: 'A1' }, null, { at: 5 }]).length === 0, 'merge: bỏ bản ghi hỏng');

// 6. Xáo từ: tất định theo hạt giống, luôn khác thứ tự gốc, đủ từ
const s = 'Although it was raining, we decided to walk home.', tk = C.tokens(s, 42);
ok(tk.join(' ') !== s && tk.slice().sort().join() === s.split(' ').sort().join() && C.tokens(s, 42).join() === tk.join(), 'tokens: khác gốc, đủ từ, tất định');
ok(C.tokens('Hi there', 7).join(' ') === 'there Hi', 'tokens: 2 từ vẫn đảo');

// 7. Nối route/gói/khung/lối vào + kill switch + dạng lưu khớp PR-A
const B = R('web/js/bundles.js'), APP = appSrc(), UI = R('web/cpack/cando-app/cando.js');
ok(/cando: \['js\/i18n\/en\/cando\.js'.*'cpack\/cando\/index\.js', 'cpack\/cando-app\/cando-core\.js', 'cpack\/cando-app\/cando\.js'\]/.test(B), 'BUNDLES.cando');
ok(/outcome: \[[^\]]*'js\/i18n\/en\/cando\.js'[^\]]*'cpack\/cando\/index\.js'/.test(B), 'gói outcome có index + chuỗi lối vào');
ok(/\n {4}cando: 'cando',/.test(APP), 'ROUTE_BUNDLE.cando');
ok(JSON.parse(R('scripts/test/frame-variants.json')).routes.cando?.variant === 'inner', 'frame-variants: cando = inner');
ok(/'outcome', 'cando'/.test(R('web/js/hubs.js')) && /'outcome', 'cando'/.test(R('web/js/ux1.js')), 'cando thuộc tab Tôi (hubs + ux1)');
ok(/cando\\\/go/.test(R('web/js/getapp-bar.js')), 'băng rôn Tải app ẩn khi đang làm bài');
ok(/vb\.flag\.cando/.test(UI) && /v\.cando === '0'/.test(UI) && /cdLink/.test(R('web/cpack/outcomes-app/outcomes.js')), 'kill switch + lối vào chỉ khi có nội dung');
const ST = R('web/cpack/ux1/stats.js');
ok(/entry = \{ at, lv, form: f, ok: r\.ok, score: r\.score \}/.test(UI) && (!/state\.settings\.cando/.test(ST) || /cd\.score\}\/10 · \$\{cd\.lv\}/.test(ST)), 'settings.cando {at, lv, form, ok, score} – Tiến độ (PR-A) đọc đúng');
ok(/App\.logMistake/.test(UI), 'câu sai → sổ lỗi');

// 8. i18n: mọi t('…') của trang có en + đủ 13 ngôn ngữ nguồn
const keys = [...new Set([...UI.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)].map(m => m[1]))];
const dict = f => { const o = {}; new Function('self', R(f))(o); return o.I18N_DICT; };
const EN = Object.assign({}, dict('web/js/i18n/en.js').en, ...['cando', 'skills', 'verbs', 'xcore', 'core', 'shell'].filter(x => fs.existsSync(new URL('../../web/js/i18n/en/' + x + '.js', import.meta.url))).map(x => dict(`web/js/i18n/en/${x}.js`).en));
ok(keys.length > 20 && keys.every(k => EN[k]), 'en đủ: ' + keys.filter(k => !EN[k]).join(' | '));
const own = Object.keys(dict('web/js/i18n/en/cando.js').en), langs = R('scripts/i18n-langs.txt').split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('#'));
for (const l of langs) { const d = dict(`i18n/ui/${l}/cando.js`)[l]; ok(own.every(k => d[k] && d[k] !== k), `${l}: đủ ${own.length} chuỗi cando`); }
ok(langs.length === 13, '13 ngôn ngữ + vi + en = 15');

// 8b. Chứng nhận chia sẻ (PR-C): thẻ có sẵn (share-card.js), chỉ khi ≥ 8/10, loại 'cando' để đếm share_*_cando + utm_campaign
{ const sc = { console, navigator: {}, document: { documentElement: {} }, localStorage: { getItem: () => null, setItem() {} }, t: k => k }; sc.self = sc; vm.createContext(sc);
  vm.runInContext(R('web/js/share-card.js'), sc); const S = sc.ShareCard; let opened = 0; S.open = () => { opened++; };
  ok(typeof S.cando === 'function' && S.kindOf({ cd: { score: 9 }, streak: 5 }) === 'cando' && S.kindOf({ streak: 5 }) === 'streak', 'ShareCard.cando + kindOf cando');
  ok(/utm_campaign=cando/.test(S.link('cando', 'link')), 'link chiến dịch cando');
  const SC = R('web/js/share-card.js');
  ok(/\+r\.score >= 8/.test(SC) && /T\('Tự đánh giá theo khung Can-do của Lexkite, không phải chứng chỉ\.'\)/.test(SC), 'chứng nhận chỉ từ 8/10 + ghi rõ tự đánh giá');
  ok(!/\.(png|jpe?g|webp)['"]/.test(SC), 'không ảnh mới: thẻ vẽ bằng canvas + Kit + QR sẵn có'); void opened; }
// 8c. Cổng nội dung build-cando.check (content/qa/sources.json › cando): đề hợp lệ đạt; mỗi lỗi lược đồ/cấp/kỹ năng/dịch đều bị bắt
{ const { check } = await import('../build-cando.mjs');
  const L15 = s => Object.fromEntries(['vi', 'en', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'].map(l => [l, s + ' ' + l]));
  const obj = JSON.parse(R('content/framework/lkf.json')).objectives.filter(o => o.level.replace('+', '') === 'B1'), by = k => obj.filter(o => o.skill === k).map(o => o.id);
  const plan = [['read', 'R', 0], ['read', 'R', 1], ['listen', 'L', 0], ['listen', 'L', 1], ['reply', 'I', 0], ['reply', 'I', 1], ['order', 'W', 0], ['order', 'W', 1], ['mediate', 'M', 0], ['read', 'R', 2]];
  const mk = (f, i, [type, sk, j]) => { const id = by(sk)[j], base = { id: `B1-f${f}-${String(i + 1).padStart(2, '0')}`, form: f, n: i + 1, cando: id, skill: sk, type, q: 'Choose the best answer.', qTr: L15('q') };
    return type === 'order' ? { ...base, answer: 'We decided to walk home after the film.' } : { ...base, text: 'Man: The museum opens at nine on Sundays.', options: ['At nine', 'At ten', 'At noon', 'At eight'], answer: 0, why: type === 'reply' || type === 'mediate' ? 'It answers the question.' : 'opens at nine' }; };
  const good = () => ({ v: 1, lv: 'B1', items: [1, 2, 3, 4, 5, 6].flatMap(f => plan.map((p, i) => mk(f, i, p))), candoTr: Object.fromEntries(plan.map(([, sk, j]) => [by(sk)[j], L15('You can')])), notes: ['top', 'good', 'mid', 'low'].flatMap(b => [1, 2].map(v => ({ lv: 'B1', band: b, v, tr: L15('note') }))) });
  ok(check('B1', good()).length === 0, 'check: đề hợp lệ đạt ' + check('B1', good()).slice(0, 3).join(' | '));
  const bad = (m, re, msg) => { const d = good(); m(d); ok(check('B1', d).some(e => re.test(e)), 'check bắt: ' + msg); };
  bad(d => d.items.pop(), /đề 6 có 9\/10/, 'thiếu câu');
  bad(d => { d.items[1].cando = d.items[0].cando; }, /lặp Can-do/, 'lặp Can-do trong đề');
  bad(d => { d.items[0].cando = 'R.A1.01'; }, /cấp A1 ≠ B1/, 'Can-do sai cấp');
  bad(d => { d.items[0].type = 'listen'; }, /không khớp Can-do/, 'kỹ năng không khớp');
  bad(d => { delete d.items[0].qTr.th; }, /qTr 15/, 'thiếu bản dịch câu hỏi');
  bad(d => { d.items[0].options[1] = 'at nine'; }, /4 lựa chọn khác nhau/, 'lựa chọn trùng');
  bad(d => { d.items[0].why = 'closes at five'; }, /trích nguyên văn/, 'why không trích từ text');
  bad(d => { d.items[6].answer = 'Too short'; }, /5–14 từ/, 'câu sắp xếp quá ngắn');
  bad(d => { d.items[0].text = Array(81).fill('word').join(' '); }, /quá 80 từ/, 'đoạn đọc quá dài');
  bad(d => { delete d.candoTr[d.items[0].cando].ar; }, /candoTr .* 15/, 'candoTr thiếu ngôn ngữ');
  bad(d => { d.notes.pop(); }, /notes low v2/, 'thiếu lời nhận xét'); }

// 9. Nội dung: build khớp nguồn content/cando/monthly
let built = true; try { execFileSync('node', ['scripts/build-cando.mjs', '--check'], { stdio: 'pipe' }); } catch (e) { built = false; console.log(String(e.stdout || '') + String(e.stderr || '')); }
ok(built, 'web/cpack/cando khớp content/cando/monthly (node scripts/build-cando.mjs)');

console.log(bad ? `✗ cando-monthly: ${bad}/${n} lỗi` : `✓ cando-monthly: ${n} kiểm đạt`);
process.exit(bad ? 1 : 0);
