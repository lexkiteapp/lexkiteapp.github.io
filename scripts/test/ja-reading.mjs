// Test 読解 JLPT (docs/specs/japanese-reading.md): cổng exam-ja-reading đạt --all-langs, mỗi luật 1–8 có ca hỏng phải đỏ, gói chỉ lấy lô reviewed,
// giao diện #/practice/jax?lv=N2&p=dk (jsdom, gói THẬT): làm hết 1 đề → chấm → lời giải đúng ngôn ngữ giao diện, chú thích + ghi công dưới đoạn.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import jsdom from 'jsdom';
import { check, load, stale, pack, overRate, credits, stats, L15 } from '../target/exam-ja-reading.mjs';
import { deck } from '../target/exam-ja.mjs';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('✗', m); } else console.log('✓', m); };

const all = load(), e = check(all, { allLangs: true });
ok(Object.keys(all).length >= 1 && !e.length, 'exam-ja-reading --check --all-langs' + (e.length ? ' – ' + e.slice(0, 3).join('; ') : ''));
ok(!stale().length, 'gói x-<cấp>-dk.js + dkwhy khớp nguồn' + (stale().length ? ' – ' + stale()[0] : ''));
const st = stats(all); ok(st.N2 && st.N2.reviewed >= 10 && st.N2.items >= 20, `N2: ${st.N2?.reviewed} đoạn reviewed, ${st.N2?.items} câu (lô 0 ≥ 10 đoạn)`);

// ca hỏng: mỗi luật 1–8 phải đỏ (sửa trên bản sao)
const N = Object.keys(all).find(n => n.startsWith('N2-')), clone = () => JSON.parse(JSON.stringify(all));
const broken = (m, f, re, opt = {}) => { const s = clone(), B = s[N]; const r = f(B, s); const out = check(r || s, { allLangs: true, credits: credits(r || s), ...opt }); ok(out.some(x => re.test(x)), 'bắt lỗi: ' + m + (out.some(x => re.test(x)) ? '' : ` (được: ${out.slice(0, 2).join('; ') || 'không lỗi'})`)); };
const P = (B, i = 0) => B.passages[i], I = (B, i = 0, k = 0) => B.passages[i].items[k];
const long = all[N].passages.findIndex(p => p.type === 'long'), short = all[N].passages.findIndex(p => p.type === 'short');
broken('1 đầu tệp: lv lệch tên tệp', B => { B.lv = 'N1'; }, /đầu tệp/);
broken('1 đầu tệp: batch lệch tên tệp', B => { B.batch = 9; }, /đầu tệp/);
broken('1 pid trùng', B => { P(B, 1).pid = P(B, 0).pid; }, /pid/);
broken('1 id sai mẫu', B => { I(B).id = 'x-1'; }, /id sai mẫu/);
broken('2 thiếu lựa chọn', B => { I(B).options.pop(); }, /4 lựa chọn/);
broken('2 lựa chọn trùng (NFKC)', B => { I(B).options[1] = I(B).options[0].normalize('NFKD'); }, /4 lựa chọn/);
broken('2 đáp án ngoài 0–3', B => { I(B).answer = 4; }, /answer/);
broken('2 vị trí đáp án lệch', (B, s) => { for (const X of Object.values(s)) if (X.lv === B.lv) for (const p of X.passages) for (const i of p.items) { i.options = [i.options[i.answer], ...i.options.filter((x, k) => k !== i.answer)]; i.answer = 0; for (const l of L15) i.why[l] = '(1)' + i.why[l].slice(3); } }, /vị trí đáp án/);
broken('2 đáp án dài nhất > 40%', (B, s) => { for (const X of Object.values(s)) if (X.lv === B.lv) for (const p of X.passages) for (const i of p.items) i.options[i.answer] += 'ということがとても大切である'; }, /dài nhất/);
broken('3 evidence không có trong đoạn', B => { I(B).evidence = 'これは本文にない文です'; }, /evidence/);
broken('4 why thiếu ngôn ngữ (--all-langs)', B => { delete I(B).why.tr; }, /15 ngôn ngữ/);
broken('4 why không mở đầu bằng nhãn đáp án đúng', B => { const i = I(B); i.why.vi = `(${((i.answer + 1) % 4) + 1}) sai nhãn`; }, /nhãn đáp án/);
broken('4 why > 300 ký tự', B => { I(B).why.en = `(${I(B).answer + 1}) ` + 'x'.repeat(300); }, /300/);
broken('5 chữ Hán vượt cấp không có notes', B => { P(B, short).text = P(B, short).text.replace('。', '鬱。'); }, /chữ Hán vượt/);
broken('5 chú thích cắt giữa từ (trợ từ + kana nối tiếp)', B => { for (const p of B.passages) { const m = p.text.match(/[一-鿿][がをはも][ぁ-ゖ]/); if (m) { p.notes = [{ w: m[0], r: 'あ' }]; return; } } }, /chú thích cắt/);
broken('5 chú thích kết thúc bằng trợ từ', B => { for (const p of B.passages) { const m = p.text.match(/[一-鿿]{2}の/); if (m) { p.notes = [{ w: m[0], r: 'あ' }]; return; } } }, /chú thích cắt/);
broken('5 notes > 3 mục', B => { P(B).notes = ['あ', 'い', 'う', 'え'].map(r => ({ w: P(B).text.slice(0, 1), r })); }, /notes/);
{ const n1 = [...new Set(deck().filter(w => w.jlpt === 1 && /^[ぁ-ゖァ-ヺー]{3,}$/.test(w.word)).map(w => w.word))].slice(0, 40).join('、');
  broken('5 từ vượt cấp > 5%', B => { P(B, long).text += '\n' + n1 + '。'; }, /từ vượt cấp/);
  ok(overRate(n1, 'N2').rate > 0.5 && overRate(n1, 'N1').rate === 0, 'đo từ vượt cấp: từ N1 vượt N2, không vượt N1'); }
broken('6 độ dài ngoài dải', B => { P(B, short).text = P(B, short).text.slice(0, 60); }, /độ dài/);
broken('7 đoạn gần trùng (Jaccard 5-gram)', B => { P(B, 1).text = P(B, 0).text; }, /trùng\/gần trùng/);
broken('7 câu hỏi trùng', B => { P(B).items[1] = { ...I(B), id: P(B).items[1].id }; }, /câu hỏi trùng/);
{ const t = JSON.parse(fs.readFileSync('content/exams/ja/src/tatoeba-N5.json', 'utf8')).items.find(i => i.k === 'l' && i.s.length >= 8).s;
  broken('7 đoạn chứa câu Tatoeba của exam-ja', B => { P(B, long).text += t; }, /Tatoeba/); }
broken('8 lint chữ Latin/số', B => { P(B, long).text += 'ABC'; }, /lint/);
broken('8 danh sách cấm BAN', B => { P(B, long).text += '「戦争」'; }, /BAN/);
broken('8 câu không nguyên văn trong nguồn', B => { P(B).text = P(B).text.replace(/。/, 'ね。'); }, /nguyên văn/);
broken('8 thiếu src.edit', B => { delete P(B).src.edit; }, /src thiếu edit/);
broken('8 url sai miền', B => { const p = B.passages.find(x => x.src.kind === 'aozora'); p.src.url = 'https://example.com/x'; }, /sai miền/);
broken('8 aozora: tác giả mất chưa đủ 70 năm', B => { B.passages.find(x => x.src.kind === 'aozora').src.died = 1990; }, /died/);
broken('8 giấy phép không hợp nguồn', B => { B.passages.find(x => x.src.kind === 'wikipedia').src.license = 'public-domain'; }, /license/);
broken('8 wiki thiếu oldid', B => { delete B.passages.find(x => x.src.kind === 'wikipedia').src.rev; }, /oldid/);
broken('8 thiếu văn bản nguồn đã lưu', B => {}, /thiếu content/, { src: () => null });
broken('8 lô reviewed thiếu review', B => { delete B.review; }, /review/);
broken('8 CREDITS.md cũ', B => {}, /CREDITS/, { credits: 'cũ' });
// gói: chỉ lô reviewed
{ const s = clone(); for (const n in s) { s[n].status = 'draft'; delete s[n].review; } const p = pack(s); ok(!Object.keys(p.files).length && !Object.keys(p.ui).length, 'lô draft không vào gói'); }
{ const s = clone(); s[N].status = 'draft'; delete s[N].review; const d = pack(s).files['x-N2-dk.js'] || ''; ok(!s[N].passages.some(p => d.includes(JSON.stringify(p.pid))), 'lô draft không vào gói (kể cả khi lô khác cùng cấp reviewed)'); }
{ const p = pack(all); ok(p.files['x-N2-dk.js'] && p.lv.N2.dk === 1 && L15.every(l => Object.keys(p.ui[l].dkwhy).length === Object.values(st).reduce((n, x) => n + x.items, 0)), 'gói N2: x-N2-dk.js + cờ dk + dkwhy 15 ngôn ngữ'); }
ok(fs.readFileSync('web/packs/tl/ja/drill/x-N2.js', 'utf8').includes('"dk":1'), 'x-N2.js có cờ dk (UI suy đường dẫn x-N2-dk.js trong cpack, web/js không đổi)');

// jsdom với gói THẬT: #/practice/jax?lv=N2&p=dk → làm hết đề 1 → % lưu lk.ja.x; lời giải theo ngôn ngữ giao diện (vi)
const WEB = 'web', html = fs.readFileSync(path.join(WEB, 'app', 'index.html'), 'utf8'), scripts = [...html.matchAll(/<script(?: defer)? src="([^"]+)"><\/script>/g)].map(m => m[1]);
const vc = new jsdom.VirtualConsole(), errors = []; vc.on('jsdomError', x => { if (!/Not implemented|Could not parse CSS/.test(x.message)) errors.push(x.message); });
const w = new jsdom.JSDOM(html.replace(/<!--hero-->[\s\S]*?<!--\/hero-->/, '').replace(/<script(?: defer)? src="[^"]+"><\/script>/g, '').replace(/<link[^>]+>/g, ''), { url: 'http://localhost/app/#/practice', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc }).window;
w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.CSS = { escape: x => x };
w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
for (const f of scripts) { try { w.eval(fs.readFileSync(path.join(WEB, f), 'utf8')); } catch (x) { errors.push(f + ': ' + x.message); } }
createRequire(import.meta.url)('./lazyfix.js')(w, fs, path, WEB, errors);
const tick = (ms = 20) => new Promise(r => setTimeout(r, ms)); for (let k = 0; k < 100 && !w.document.querySelector('#modeGrid'); k++) await tick(100);
const { App, UI } = w, $ = x => w.document.querySelector(x), $$ = x => [...w.document.querySelectorAll(x)], loaded = [];
App.loadScript = async src => { loaded.push(src); w.eval(fs.readFileSync(path.join(WEB, src), 'utf8')); };
UI.tts = () => {}; App.reward = async () => {}; if (w.I18N) w.I18N.learnLang = () => 'vi';
await App.esexam(undefined, undefined, undefined, 'ja'); await tick(80);
ok($$('a.btn[href*="lv=N2&e=1&p=dk"]').length === 1 && !$('a.btn[href*="lv=N5&"][href*="p=dk"]'), 'danh sách: N2 có nút 読解 (dk), cấp chưa có đoạn thì không');
ok(loaded.includes('packs/tl/ja/drill/x-N2-dk.js') && loaded.every(f => f.startsWith('packs/tl/ja/drill/')), 'chỉ tải gói web/packs/tl/ja/drill, x-N2-dk.js tải theo cờ dk');
await App.esexam('N2', 1, 'rd', 'ja'); await tick(60); const slowRd = $('#lsn').textContent.includes(w.t('Nghe chậm'));
await App.esexam('N2', 1, 'ls', 'ja'); await tick(60); const slowLs = $('#lsn').textContent.includes(w.t('Nghe chậm'));
ok(slowRd && slowLs, 'màn đọc điền từ và màn nghe vẫn giữ nhãn nghe chậm như cũ');
await App.esexam('N2', null, 'dk', 'ja'); await tick(60); // #/practice/jax?lv=N2&p=dk (không có e → đề 1)
const D = w.JAX.dk.N2, n = w.JAX.x.N2.e.length, items = D.e.filter((x, i) => i % n === 0).flatMap(p => p[4].map(q => [p, q]));
ok(items.length >= 3 && $$('#lsnBody button').length === 4 && $$('#lsnBody button').every(b => b.lang === 'ja'), `đọc hiểu: đề 1 có ${items.length} câu, 4 lựa chọn lang=ja`);
{ const pp = $('#lsnBub p[lang="ja"][tabindex]'), seat = $('.lsn-tchw'); ok(pp && /max-height/.test(pp.getAttribute('style')) && /font-weight:400/.test(pp.getAttribute('style')) && (!seat || seat.style.display === 'none') && !$('#lsn').textContent.includes(w.t('Nghe chậm')), 'màn đọc: đoạn văn cỡ chữ thường trong khung cuộn, không ghế giáo viên trống, không nhãn nghe chậm'); }
ok($('#lsnBub').textContent.includes(items[0][0][2].split('\n')[0]) && $('#lsnBub').textContent.includes(D.cr[items[0][0][0]]), 'hiện đoạn văn + ghi công nguồn');
let whyOk = true, notesSeen = false;
for (const [p, q] of items) {
  if (p[3].length && $('#lsnBub').textContent.includes(p[3][0].w + '（' + p[3][0].r + '）')) notesSeen = true;
  $$('#lsnBody button').find(b => b.dataset.o === q[1][q[2]]).click(); $('#lsnCheck').click(); await tick(60);
  if (!($('#lsnFoot.ok') && $('#lsnFoot').textContent.includes(w.JAX.xl.vi.dkwhy[q[3]]))) whyOk = false;
  $('#lsnFoot button')?.click(); await tick(60);
}
ok(whyOk, 'mỗi câu: chấm đúng + lời giải tiếng Việt (ngôn ngữ giao diện, khoá dkwhy)');
ok(!items.some(([p]) => p[3].length) || notesSeen, 'chú thích (notes) hiện dưới đoạn');
const sv = JSON.parse(w.localStorage.getItem('lk.ja.x') || '{}'); ok(sv.N2?.[1]?.dk === 100, 'kết thúc: lưu 100% phần dk vào lk.ja.x');
ok(!errors.length, 'không lỗi chạy' + (errors.length ? ': ' + errors.join(' | ') : ''));
if (fails) { console.error(`✗ ja-reading: ${fails} lỗi`); process.exit(1); } console.log('✓ ja-reading: đạt'); process.exit(0);
