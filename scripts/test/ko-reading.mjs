// Test 읽기 TOPIK II (docs/specs/korean-reading.md): cổng exam-ko-reading đạt --all-langs (engine chung reading-lib với ja), mỗi luật 1–8 có ca hỏng phải đỏ, gói chỉ lấy lô reviewed,
// giao diện #/practice/kox?lv=TOPIK2&p=dk (jsdom, gói THẬT): làm hết 1 đề → chấm → lời giải đúng ngôn ngữ giao diện, ghi công dưới đoạn; TOPIK I không có phần dk.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import jsdom from 'jsdom';
import { check, load, stale, pack, overRate, credits, stats, L15 } from '../target/exam-ko-reading.mjs';
import { load as koSets, stale as koStale } from '../target/exam-ko.mjs';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('✗', m); } else console.log('✓', m); };

const all = load(), e = check(all, { allLangs: true });
ok(Object.keys(all).length >= 1 && !e.length, 'exam-ko-reading --check --all-langs' + (e.length ? ' – ' + e.slice(0, 3).join('; ') : ''));
ok(!stale().length && !koStale().length, 'gói x-TOPIK2-dk.js + dkwhy + cờ dk khớp nguồn (exam-ko --write)' + (stale().length ? ' – ' + stale()[0] : ''));
const st = stats(all); ok(st.TOPIK2 && st.TOPIK2.reviewed >= 10 && st.TOPIK2.items >= 20, `TOPIK2: ${st.TOPIK2?.reviewed} đoạn reviewed, ${st.TOPIK2?.items} câu (lô 0 ≥ 10 đoạn)`);

// ca hỏng: mỗi luật 1–8 phải đỏ (sửa trên bản sao)
const N = Object.keys(all).find(n => n.startsWith('TOPIK2-')), clone = () => JSON.parse(JSON.stringify(all));
const broken = (m, f, re, opt = {}) => { const s = clone(), B = s[N]; const r = f(B, s); const out = check(r || s, { allLangs: true, credits: credits(r || s), ...opt }); ok(out.some(x => re.test(x)), 'bắt lỗi: ' + m + (out.some(x => re.test(x)) ? '' : ` (được: ${out.slice(0, 2).join('; ') || 'không lỗi'})`)); };
const P = (B, i = 0) => B.passages[i], I = (B, i = 0, k = 0) => B.passages[i].items[k];
const long = all[N].passages.findIndex(p => p.type === 'long'), short = all[N].passages.findIndex(p => p.type === 'short');
broken('1 đầu tệp: exam sai', B => { B.exam = 'TOPIK I'; }, /đầu tệp/);
broken('1 đầu tệp: batch lệch tên tệp', B => { B.batch = 9; }, /đầu tệp/);
broken('1 pid trùng', B => { P(B, 1).pid = P(B, 0).pid; }, /pid/);
broken('1 id sai mẫu', B => { I(B).id = 'x-1'; }, /id sai mẫu ko-/);
broken('1 dạng không có ở TOPIK2 (info)', B => { P(B).type = 'info'; }, /không có ở TOPIK2/);
broken('2 thiếu lựa chọn', B => { I(B).options.pop(); }, /4 lựa chọn/);
broken('2 lựa chọn trùng (NFKC)', B => { I(B).options[1] = I(B).options[0].normalize('NFKD'); }, /4 lựa chọn/);
broken('2 đáp án ngoài 0–3', B => { I(B).answer = 4; }, /answer/);
broken('2 vị trí đáp án lệch', B => { for (const p of B.passages) for (const i of p.items) { i.options = [i.options[i.answer], ...i.options.filter((x, k) => k !== i.answer)]; i.answer = 0; for (const l of L15) i.why[l] = '(1)' + i.why[l].slice(3); } }, /vị trí đáp án/);
broken('2 đáp án dài nhất > 40%', B => { for (const p of B.passages) for (const i of p.items) i.options[i.answer] += ' 그리고 아주 긴 설명이 덧붙어 있다'; }, /dài nhất/);
broken('3 evidence không có trong đoạn', B => { I(B).evidence = '본문에 없는 문장이다'; }, /evidence/);
broken('4 why thiếu ngôn ngữ (--all-langs)', B => { delete I(B).why.tr; }, /15 ngôn ngữ/);
broken('4 why không mở đầu bằng nhãn đáp án đúng', B => { const i = I(B); i.why.vi = `(${((i.answer + 1) % 4) + 1}) sai nhãn`; }, /nhãn đáp án/);
broken('4 why > 300 ký tự', B => { I(B).why.en = `(${I(B).answer + 1}) ` + 'x'.repeat(300); }, /300/);
broken('5 notes không dùng cho ko', B => { P(B).notes = [{ w: P(B).text.slice(0, 2), r: 'x' }]; }, /notes không dùng/);
{ const hard = [...new Set(JSON.parse(fs.readFileSync('content/target/ko/seed.json', 'utf8')).words.concat(...fs.readdirSync('content/target/ko').filter(f => /^core-\d+\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync('content/target/ko/' + f, 'utf8'))).filter(j => j.status === 'reviewed').map(j => j.words)).filter(w => w.topik >= 5 && /^[가-힣]{2,}$/.test(w.word)).map(w => w.word))].slice(0, 40).join(' ');
  broken('5 từ vượt cấp > 5%', B => { P(B, long).text += '\n' + hard + '.'; }, /từ vượt cấp/);
  ok(overRate(hard, 'TOPIK2').rate > 0.5, 'đo từ vượt cấp: từ TOPIK 5–6 bị tính vượt cấp đoạn TOPIK II (3–4)'); }
broken('6 độ dài ngoài dải', B => { P(B, short).text = P(B, short).text.slice(0, 60); }, /độ dài/);
broken('7 đoạn gần trùng (Jaccard 5-gram)', B => { P(B, 1).text = P(B, 0).text; }, /trùng\/gần trùng/);
broken('7 câu hỏi trùng', B => { const p = B.passages.find(x => x.items.length > 1); p.items[1] = { ...p.items[0], id: p.items[1].id }; }, /câu hỏi trùng/);
{ const t = Object.values(koSets()).flatMap(s => s.items).find(i => i.section === 'read' && (i.passage || '').length >= 20).passage.split('\n')[0];
  broken('7 đoạn chứa câu của bộ đề exam-ko', B => { P(B, long).text += '\n' + t; }, /exam-ko/); }
broken('8 lint chữ Latin', B => { P(B, long).text += ' ABC'; }, /lint/);
broken('8 lint chữ Hán', B => { P(B, long).text += ' 漢字'; }, /lint/);
broken('8 câu không nguyên văn trong nguồn', B => { P(B).text = P(B).text.replace(/다\./, '어요.'); }, /nguyên văn/);
broken('8 thiếu src.edit', B => { delete P(B).src.edit; }, /src thiếu edit/);
broken('8 url sai miền (namu.wiki)', B => { P(B).src.url = 'https://namu.wiki/w/x?oldid=' + P(B).src.rev; }, /sai miền/);
broken('8 nguồn lạ (news)', B => { P(B).src.kind = 'news'; }, /src.kind/);
broken('8 giấy phép không hợp nguồn', B => { P(B).src.license = 'public-domain'; }, /license/);
broken('8 wikisource công cộng: tác giả mất chưa đủ 70 năm', B => { Object.assign(P(B).src, { kind: 'wikisource', url: 'https://ko.wikisource.org/w/index.php?oldid=' + P(B).src.rev, license: 'public-domain', author: 'X', died: 1990 }); }, /died/);
broken('8 wiki thiếu oldid', B => { delete P(B).src.rev; }, /oldid/);
broken('8 thiếu văn bản nguồn đã lưu', B => {}, /thiếu content/, { src: () => null });
broken('8 lô reviewed thiếu review', B => { delete B.review; }, /review/);
broken('8 CREDITS.md cũ', B => {}, /CREDITS/, { credits: 'cũ' });
// gói: chỉ lô reviewed
{ const s = clone(); for (const n in s) { s[n].status = 'draft'; delete s[n].review; } const p = pack(s); ok(!Object.keys(p.files).length && !Object.keys(p.ui).length, 'lô draft không vào gói'); }
{ const s = clone(); s[N].status = 'draft'; delete s[N].review; const d = pack(s).files['x-TOPIK2-dk.js'] || ''; ok(!s[N].passages.some(p => d.includes(JSON.stringify(p.pid))), 'lô draft không vào gói (kể cả khi lô khác cùng cấp reviewed)'); }
{ const p = pack(all); ok(p.files['x-TOPIK2-dk.js']?.startsWith('self.KOX=') && p.lv.TOPIK2.dk === 1 && !p.lv.TOPIK1 && L15.every(l => Object.keys(p.ui[l].dkwhy).length === st.TOPIK2.items), 'gói TOPIK2: x-TOPIK2-dk.js (KOX) + cờ dk + dkwhy 15 ngôn ngữ, TOPIK1 không có'); }
ok(fs.readFileSync('web/packs/tl/ko/drill/x-TOPIK2.js', 'utf8').includes('"dk":1') && !fs.readFileSync('web/packs/tl/ko/drill/x-TOPIK1.js', 'utf8').includes('"dk"'), 'x-TOPIK2.js có cờ dk, x-TOPIK1.js không (UI suy đường dẫn x-TOPIK2-dk.js trong cpack, web/js không đổi)');

// jsdom với gói THẬT: #/practice/kox?lv=TOPIK2&p=dk → làm hết đề 1 → % lưu lk.ko.x; lời giải theo ngôn ngữ giao diện (vi)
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
const spoken = []; UI.tts = x => spoken.push(x); App.reward = async () => {}; if (w.I18N) w.I18N.learnLang = () => 'vi';
await App.esexam(undefined, undefined, undefined, 'ko'); await tick(80);
ok($$('a.btn[href*="lv=TOPIK2&e=1&p=dk"]').length === 1 && $$('a.btn[href*="lv=TOPIK2&e=2&p=dk"]').length === 1 && !$('a.btn[href*="lv=TOPIK1&"][href*="p=dk"]'), 'danh sách: TOPIK II đề 1 và 2 có nút 읽기 (dk), TOPIK I không');
ok(loaded.includes('packs/tl/ko/drill/x-TOPIK2-dk.js') && loaded.every(f => f.startsWith('packs/tl/ko/drill/')), 'chỉ tải gói web/packs/tl/ko/drill, x-TOPIK2-dk.js tải theo cờ dk');
await App.esexam('TOPIK2', null, 'dk', 'ko'); await tick(60); // #/practice/kox?lv=TOPIK2&p=dk (không có e → đề 1)
const D = w.KOX.dk.TOPIK2, n = w.KOX.x.TOPIK2.e.length, items = D.e.filter((x, i) => i % n === 0).flatMap(p => p[4].map(q => [p, q]));
ok(items.length >= 3 && $$('#lsnBody button').length === 4 && $$('#lsnBody button').every(b => b.lang === 'ko'), `읽기: đề 1 có ${items.length} câu, 4 lựa chọn lang=ko`);
{ const pp = $('#lsnBub p[lang="ko"][tabindex]'); ok(pp && /max-height/.test(pp.getAttribute('style')) && !$('#lsn').textContent.includes(w.t('Nghe chậm')), 'màn đọc: đoạn văn trong khung cuộn, không nhãn nghe chậm'); }
ok($('#lsnBub').textContent.includes(items[0][0][2].split('\n')[0]) && $('#lsnBub').textContent.includes(D.cr[items[0][0][0]]) && /CC BY-SA/.test(D.cr[items[0][0][0]]), 'hiện đoạn văn + ghi công nguồn (giấy phép)');
let whyOk = true;
for (const [, q] of items) {
  $$('#lsnBody button').find(b => b.dataset.o === q[1][q[2]]).click(); $('#lsnCheck').click(); await tick(60);
  if (!($('#lsnFoot.ok') && $('#lsnFoot').textContent.includes(w.KOX.xl.vi.dkwhy[q[3]]))) whyOk = false;
  $('#lsnFoot button')?.click(); await tick(60);
}
ok(whyOk && !spoken.length, 'mỗi câu: chấm đúng + lời giải tiếng Việt (ngôn ngữ giao diện, khoá dkwhy), không đọc giọng máy');
const sv = JSON.parse(w.localStorage.getItem('lk.ko.x') || '{}'); ok(sv.TOPIK2?.[1]?.dk === 100, 'kết thúc: lưu 100% phần dk vào lk.ko.x');
ok(!errors.length, 'không lỗi chạy' + (errors.length ? ': ' + errors.join(' | ') : ''));
if (fails) { console.error(`✗ ko-reading: ${fails} lỗi`); process.exit(1); } console.log('✓ ko-reading: đạt'); process.exit(0);
