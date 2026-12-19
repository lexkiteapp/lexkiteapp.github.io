// Luyện DET (docs/specs/det-practice.md): dữ liệu tự soạn hợp lệ, lõi thích ứng đúng, route đăng ký + cờ tắt mặc định, gói lười có đủ tệp, chuỗi có en + 13 ngôn ngữ.
import fs from 'node:fs'; import vm from 'node:vm'; import { appSrc } from './lib/app-src.mjs';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } };
const R = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const store = {}, ctx = { console, Math, JSON, Date, Set, setTimeout, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } }, location: { hash: '#/det', search: '' }, document: { getElementById: () => ({}), head: { appendChild() {} }, createElement: () => ({}) }, t: s => s, I18N: { tk: s => s }, Game: {}, I18N_DICT: {} };
ctx.window = ctx; ctx.self = ctx; ctx.UI = { $: () => ({ value: '', textContent: '', innerHTML: '', setAttribute() {}, getAttribute() {} }), $$: () => [], esc: s => s, toast() {}, tts() {}, speechSession: async () => null, recErrorText: () => '' }; ctx.App = { state: { game: {} }, routes: {}, view: { innerHTML: '' } }; vm.createContext(ctx);
for (const f of ['web/cpack/det/rs.js', 'web/cpack/det/lt.js', 'web/cpack/det/wp.js', 'web/cpack/det/ir.js', 'web/cpack/det/il.js', 'web/js/det.js']) vm.runInContext(R(f), ctx);
const RS = ctx.DET_RS, LT = ctx.DET_LT, A = ctx.App.det;
// dữ liệu
ok(RS.length >= 60, 'Read and Select: ≥60 từ'); ok(new Set(RS.map(x => x.w)).size === RS.length, 'Read and Select: từ trùng');
for (let lv = 1; lv <= 5; lv++) { ok(RS.filter(x => x.real && x.lv === lv).length >= 8, `RS mức ${lv}: <8 từ thật`); ok(RS.filter(x => !x.real && x.lv === lv).length >= 4, `RS mức ${lv}: <4 từ giả`); ok(LT.filter(x => x.lv === lv).length >= 3, `LT mức ${lv}: <3 câu`); }
ok(RS.every(x => /^[a-z]+$/.test(x.w) && (x.real === 0 || x.real === 1)), 'RS: từ phải chữ thường a–z, real 0/1');
// từ giả không được là từ thật: không nằm trong kho từ của app (lexicon) hay từ điển hệ thống (nếu có)
const lex = (() => { try { return new Set(R('content/lexicon/britfone-subset.txt').toLowerCase().split(/[^a-z']+/)); } catch (e) { return new Set(); } })();
let sys = null; try { sys = new Set(fs.readFileSync('/usr/share/dict/words', 'utf8').toLowerCase().split('\n')); } catch (e) { /* CI: không có */ }
for (const x of RS.filter(x => !x.real)) { ok(!lex.has(x.w), 'từ giả có trong kho từ: ' + x.w); if (sys) ok(!sys.has(x.w), 'từ giả có trong từ điển hệ thống: ' + x.w); }
ok(LT.every(x => x.s.split(' ').length >= 4 && x.s.split(' ').length <= 25), 'LT: câu 4–25 từ');
const WP = ctx.DET_WP; ok(WP.length >= 8 && new Set(WP.map(x => x.id)).size === WP.length, 'WP: ≥8 ảnh, id duy nhất');
for (let lv = 1; lv <= 5; lv++) ok(WP.some(x => x.lv === lv), `WP thiếu mức ${lv}`);
ok(WP.every(x => x.alt && x.kw.length >= 3 && x.kw.every(g => g.length && g.every(w => w === w.toLowerCase()))), 'WP: mỗi ảnh có alt + ≥3 nhóm từ khóa chữ thường');
for (const [nm, B] of [['IR', ctx.DET_IR], ['IL', ctx.DET_IL]]) {
  ok(B.length >= 5 && new Set(B.map(x => x.id)).size === B.length, nm + ': ≥5 bài, id duy nhất');
  for (let lv = 1; lv <= 5; lv++) ok(B.some(x => x.lv === lv), `${nm} thiếu mức ${lv}`);
  for (const x of B) { ok(x.qs.length === 3 && x.qs.every(q => q.o.length === 4 && q.a >= 0 && q.a < 4 && new Set(q.o).size === 4), `${nm} ${x.id}: 3 câu × 4 phương án khác nhau, đáp án hợp lệ`); ok(nm === 'IR' ? x.text.split(' ').length >= 30 : x.say.length >= 3 && x.say.every(s => s.length > 10), `${nm} ${x.id}: nội dung đủ dài`); }
}
// lõi thích ứng
ok(A.next(2.5, 1) > 2.5 && A.next(2.5, 0.2) < 2.5 && A.next(5, 1) === 5 && A.next(1, 0) === 1, 'next: lên khi ≥70%, xuống khi thấp, kẹp 1–5');
ok(A.estimate(1) === 10 && A.estimate(5) === 160 && A.estimate(3) === 85, 'estimate: 10–160');
ok(A.pick(RS.filter(x => x.real), 5, 5).every(x => x.lv >= 4), 'pick: ưu tiên mức gần năng lực'); const used = new Set(A.pick(RS, 3, 10)); ok(A.pick(RS, 3, 10, used).every(x => !used.has(x)), 'pick: không lặp mục đã dùng');
ok(A.lcs('The weather is nice today.', 'the weather is nice today') === 1 && A.lcs('The weather is nice today.', 'weather nice') === 0.4 && A.lcs('a b c', '') === 0, 'lcs: bỏ hoa/thường, dấu câu; tính theo dãy');
{ const it = WP[0], good = A.scoreWP('A girl is sitting on a bench in the park. She is reading a book and smiling.', it), bad = A.scoreWP('Nice.', it), none = A.scoreWP('', it);
  ok(good.sc > 0.7 && good.miss.length === 0, 'scoreWP: bài đủ chi tiết điểm cao'); ok(bad.sc < 0.3 && none.sc === 0 && none.n === 0, 'scoreWP: bài quá ngắn/trống điểm thấp'); ok(A.scoreWP('girl girl girl girl girl girl girl girl', it).sc < good.sc, 'scoreWP: lặp từ không được điểm cao'); }
const items = [{ w: 'house', real: 1 }, { w: 'plorend', real: 0 }]; ok(A.scoreRS(items, new Set(['house'])).acc === 1 && A.scoreRS(items, new Set(['house', 'plorend'])).acc === 0.5, 'scoreRS: chọn nhầm từ giả bị trừ');
// route + cờ
ok(typeof ctx.App.routes.det === 'function', 'routes.det đăng ký'); ctx.App.routes.det(''); ok(/thử nghiệm/.test(ctx.App.view.innerHTML), 'cờ tắt → trang đang thử nghiệm (không lộ bài)');
ctx.location.hash = '#/det?det=1'; ctx.App.routes.det(''); ok(/Read and Select/.test(ctx.App.view.innerHTML) && /Read Aloud/.test(ctx.App.view.innerHTML) && /Write About the Photo/.test(ctx.App.view.innerHTML) && /Speak About the Photo/.test(ctx.App.view.innerHTML) && /Interactive Reading/.test(ctx.App.view.innerHTML) && /Interactive Listening/.test(ctx.App.view.innerHTML) && store['lk.det'] === '1', '#/det?det=1 bật cờ → hiện các loại câu');
for (const k of ['rs', 'lt', 'ra', 'wp', 'sp', 'ir', 'il']) { ctx.App.view.innerHTML = ''; try { ctx.App.routes.det(k); } catch (e) { ok(false, 'routes.det(' + k + ') văng lỗi: ' + e.message); } ok(ctx.App.view.innerHTML.length > 50, 'routes.det(' + k + ') vẽ được màn'); }
// gói lười + route
const bd = R('web/js/bundles.js'), m = bd.match(/\n\s*det: \[([^\]]*)\]/), bundle = m ? m[1] : '';
for (const f of ['js/i18n/en/det.js', 'cpack/det/rs.js', 'cpack/det/lt.js', 'cpack/det/wp.js', 'cpack/det/ir.js', 'cpack/det/il.js', 'js/speech-session.js', 'js/det.js']) ok(bundle.includes(`'${f}'`), 'gói det thiếu ' + f);
for (const f of fs.readdirSync(new URL('../../web/cpack/det/', import.meta.url))) ok(bundle.includes(`'cpack/det/${f}'`), 'tệp web/cpack/det/' + f + ' chưa có trong gói det');
ok(/\n\s*det: 'det',/.test(appSrc()), "ROUTE_BUNDLE.det → gói 'det'");
// i18n
const en = R('web/js/i18n/en/det.js'), fx = JSON.parse(R('scripts/i18n-fixed.json'));
for (const k of new Set([...R('web/js/det.js').matchAll(/\b(?:t|tk)\('((?:[^'\\]|\\.)*)'/g)].map(x => x[1]))) { const all = fs.readdirSync(new URL('../../web/js/i18n/en/', import.meta.url)).map(f => R('web/js/i18n/en/' + f)).join('\n'); ok(all.includes(`"${k}":`) || all.includes(`'${k}':`), 'thiếu bản en: ' + k); }
for (const k of ['Luyện Duolingo English Test', 'Điểm ước tính: {s}/160', 'Về trang Luyện DET', 'Hết lượt nghe', 'Cao nhất: {s}/160']) ok(en.includes(`"${k}":`) && fx[k] && Object.keys(fx[k]).length === 13, 'thiếu en/13 ngôn ngữ: ' + k);
console.log(fails ? `det: ${fails} lỗi` : 'det: OK'); process.exit(fails ? 1 : 0);
