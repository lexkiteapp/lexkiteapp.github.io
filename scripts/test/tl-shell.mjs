// Test khung bài 3a–3c (docs/specs/korean-ui-shell.md A0): day-ui.js bảng TLD cờ `shell` (ko) – can-do đầu bài → 3b tự viết (ô gõ rỗng không qua) + tự chấm lưu lk.ko.day → 3c ôn cuối 5 câu, ≥ 80 % đánh dấu ngày + từ vào Ôn tập, < 80 % không đánh dấu + câu sai vào thẻ đến hạn.
// es (không shell) không thấy bước o/f; gói dy-* es/fr/pt không có nhãn khung. Dữ liệu wd/cd của ko dựng từ nguồn trong bộ nhớ (gói web/packs/ko vào ở PR A1). 0 mạng.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import jsdom from 'jsdom';
import { buildPath, DAY_UI, SHELL_UI } from '../target/path-lib.mjs'; import { build, TLP } from '../target/drill-lib.mjs';
const require = createRequire(import.meta.url), WEB = 'web', L15 = 'en vi es pt fr de id th zh ja ko hi ar ru tr'.split(' ');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('✗', m); } else console.log('✓', m); };
const rj = f => JSON.parse(fs.readFileSync(f, 'utf8'));

// (a) nhãn + gói
const ui = rj('content/target/ko/path-ui.json'), ph = s => (String(s).match(/\{\w+\}/g) || []).sort().join(), VN = /[ơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđă]/i, bad = [];
for (const l of L15) for (const k of [...DAY_UI, ...SHELL_UI]) { if (!ui[l]?.[k]?.trim()) bad.push(`${l}.${k}`); else if (ph(ui[l][k]) !== ph(ui.en[k])) bad.push(`${l}.${k} lệch {…}`); }
for (const l of L15) if (l !== 'vi' && VN.test(Object.values(ui[l]).join(''))) bad.push(l + ' lẫn tiếng Việt');
for (const l of L15) if (l !== 'en') for (const k of SHELL_UI) if (ui[l][k] === ui.en[k]) bad.push(`${l}.${k} chưa dịch`);
ok(!bad.length, `path-ui ko: 15 ngôn ngữ × (${DAY_UI.length} + ${SHELL_UI.length} khóa khung), giữ {…}, đã dịch${bad.length ? ': ' + bad.slice(0, 6).join(' | ') : ''}`);
const cnt = f => (fs.readFileSync(f, 'utf8').match(/\[.*\]/)[0] ? JSON.parse(fs.readFileSync(f, 'utf8').match(/=(\[.*\]);/)[1]).length : 0);
ok(['es', 'fr'].every(tl => L15.every(l => cnt(`web/cpack/${tl}/dy-${l}.js`) === DAY_UI.length)), `dy-*.js es/fr: đúng ${DAY_UI.length} nhãn, không nhãn khung (byte không đổi)`);
ok(L15.every(l => cnt(`web/packs/tl/pt/drill/dy-${l}.js`) === DAY_UI.length), `dy-*.js pt: đúng ${DAY_UI.length} nhãn`);
ok(L15.every(l => cnt(`web/packs/tl/ko/drill/dy-${l}.js`) === DAY_UI.length + SHELL_UI.length), `dy-*.js ko: ${DAY_UI.length + SHELL_UI.length} nhãn (có khung bài)`);
const { pts, files } = build('ko'), P = buildPath(pts, [], TLP.ko);
const koDest = f => f.startsWith('@packs/') ? 'web/packs/ko/' + f.slice(7) : 'web/packs/tl/ko/drill/' + f;
ok(Object.entries(files).every(([f, s]) => fs.existsSync(koDest(f)) && fs.readFileSync(koDest(f), 'utf8') === s) && Object.keys(files).some(f => f.startsWith('@packs/')) && Object.keys(files).some(f => /^gx-/.test(f)), 'gói web/packs/tl/ko/drill + web/packs/ko khớp nguồn (dy, dr, gx, đề TOPIK, wd/cd)');
ok(P.days.length === pts.length && P.plan.t.length === 1 && P.plan.t[0][0] === '', `ko: ${P.days.length} ngày = ${pts.length} điểm ngữ pháp, chưa có phát âm → bỏ bước p`);

// (b) jsdom
const html = fs.readFileSync(path.join(WEB, 'app', 'index.html'), 'utf8'), scripts = [...html.matchAll(/<script(?: defer)? src="([^"]+)"><\/script>/g)].map(m => m[1]);
const vc = new jsdom.VirtualConsole(), errors = []; vc.on('jsdomError', e => { if (!/Not implemented|Could not parse CSS/.test(e.message)) errors.push(e.message); });
const dom = new jsdom.JSDOM(html.replace(/<!--hero-->[\s\S]*?<!--\/hero-->/, '').replace(/<script(?: defer)? src="[^"]+"><\/script>/g, '').replace(/<link[^>]+>/g, ''), { url: 'http://localhost/app/#/practice', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.CSS = { escape: s => s };
const res = (t, s = 200) => ({ ok: s === 200, status: s, json: async () => JSON.parse(t), text: async () => t });
w.fetch = async u => { const m = /^(?:https:\/\/lexkite\.com\/)?packs\/([a-z]{2})\/([\w-]+)\.json\?v=\w+$/.exec(String(u)); if (m) { const f = path.join(WEB, 'packs', m[1], m[2] + '.json'); if (m[1] === 'ko' && P.files[`@packs/${m[2]}.json`]) return res(P.files[`@packs/${m[2]}.json`]); if (fs.existsSync(f)) return res(fs.readFileSync(f, 'utf8')); } return res('{}', 404); };
for (const f of scripts) { try { w.eval(fs.readFileSync(path.join(WEB, f), 'utf8')); } catch (e) { errors.push(f + ': ' + e.message); } }
require('./lazyfix.js')(w, fs, path, WEB, errors);
const tick = (ms = 20) => new Promise(r => setTimeout(r, ms)); for (let k = 0; k < 100 && !w.document.querySelector('#modeGrid'); k++) await tick(100);
ok(!errors.length, 'nạp mã + bundle koday/kopr/callko không lỗi' + (errors.length ? ': ' + errors.join(' | ') : ''));
const { App, UI } = w, $ = x => w.document.querySelector(x), $$ = x => [...w.document.querySelectorAll(x)];
App.loadScript = async src => { w.eval(fs.readFileSync(path.join(WEB, src), 'utf8')); }; App.loadCss = async () => {};
UI.tts = () => {}; w.localStorage.clear(); w.sessionStorage.clear();
const S = { m: {} }; // thẻ giả: Core.Cards ghi vào bộ nhớ (jsdom không có kho thật)
w.Core.Cards.mutate = async fn => { S.m = fn(S.m); return S.m; }; w.Core.Cards.all = async () => S.m;
const day = () => JSON.parse(w.localStorage.getItem('lk.ko.day') || '{}'), kos = () => Object.values(S.m).filter(c => c.tl === 'ko');
const first = P.days.findIndex(d => d[1] > d[0]), d0 = P.days[first];
ok(typeof App.koday === 'function', 'App.koday có (cùng engine day-ui)');
// cờ shell MẶC ĐỊNH TẮT: ko giữ y như main (không route, không khung, không cuộc gọi ko)
ok(App.shellOn('ko') === true && App.shellOn('ja') === true, 'cờ <tl>_shell mặc định BẬT (16/12 mở ja/ko)'); w.localStorage.setItem('lk.cfg', JSON.stringify({ v: { ko_shell: '0', ja_shell: '0' } })); ok(App.shellOn('ko') === false && App.shellOn('ja') === false, '<tl>_shell=0 → tắt khẩn');
App.routes.practice('kod', new w.URLSearchParams()); await tick(40); ok(!!$('#modeGrid, .page-head h1') && !$('.tp') && !$('#ds-o'), 'cờ tắt: #/practice/kod rơi về hub Luyện tập như main (không thẻ lỗi tải)');
App.routes.practice('ko', new w.URLSearchParams('go=1')); await tick(40); ok(!$('#ds-o') && !/한국어/.test(App.view.textContent.slice(0, 40)), 'cờ tắt: #/practice/ko cũng như main');
w.location.hash = '#/practice/kod?d=1'; await App.koday('1'); await tick(40); ok(w.location.hash === '#/practice' && !$('#ds-o'), 'cờ tắt: App.koday chuyển về #/practice, không vẽ gì');
w.localStorage.setItem('lk.cfg', JSON.stringify({ v: { ko_shell: true, ja_shell: '0' } })); ok(App.shellOn('ko') === true && App.shellOn('ja') === false, 'ko_shell bật, ja_shell=0 → chỉ ko bật');
await App.koday(); await tick(80);
ok($$('.tp-today li').length >= 3, `hub ko: thẻ Hôm nay liệt kê các bước (thấy ${$$('.tp-today li').length})`);
await App.koday(String(first + 1)); await tick(80);
ok($('#ds-q #dsGo') && $('#ds-w') && $('#ds-g') && $('#ds-o textarea') && $('#ds-f') && !$('#ds-p') && !$('#ds-c'), `ngày ${first + 1}: can-do + nút Bắt đầu (3a), từ, ngữ pháp, tự viết (3b), ôn cuối (3c); không bước phát âm`);
ok($('#ds-q').textContent.includes(JSON.parse(P.files['@packs/cd-en.json'])[first].slice(0, 20)), '3a: thẻ can-do hiện mục tiêu của ngày (cd-en)');
// 3b
const tx = $('#dsTx'), sb = $('#dsSb'); ok(tx.getAttribute('lang') === 'ko' && sb.disabled, '3b: ô gõ lang=ko, nút gửi tắt khi rỗng');
tx.value = '   '; tx.dispatchEvent(new w.Event('input')); ok(sb.disabled, '3b: toàn dấu cách vẫn không qua'); sb.click(); ok($('#dsMd').hidden && !(day()[first] || '').includes('o'), '3b: gửi khi rỗng không đánh dấu bước o');
tx.value = '저는 학생이에요.'; tx.dispatchEvent(new w.Event('input')); ok(!sb.disabled, '3b: có chữ → bật nút'); sb.click();
ok(!$('#dsMd').hidden && $$('#dsMd [data-ck]').length === 3 && $('#dsMd [data-sp]'), '3b: sau khi gửi hiện câu mẫu + 3 ô tự kiểm');
$$('#dsMd [data-ck]').slice(0, 2).forEach(c => { c.checked = true; }); $('#dsOk').click(); await tick(60);
ok((day()[first] || '').includes('o') && day()[first + 's'] === 2 && !kos().length, '3b: tự chấm 2/3 lưu lk.ko.day (bước o + điểm); > 1 → không thêm thẻ ôn');
// 3c: 3/5 trượt → không đánh dấu, câu sai vào thẻ đến hạn
const dr = w.KOX.dr, wdl = w.KOX.wdl.en, wd = w.KOX.wd;
const answer = p => { for (const l of Object.values(dr)) for (const r of l) if (r[0] === 'g' && r[2].replace('___', '＿＿') === p) return r[3]; return wdl[wd.findIndex(x => x[0] === p)]; };
async function runQuiz(right, start = true) { if (start) $('#dsFs').click(); await tick(10); let n = 0; while ($('#dsFb [data-o]')) { const a = answer($('#dsFb p[lang]').textContent), btns = $$('#dsFb [data-o]'); (n < right ? btns.find(b => b.dataset.o === a) : btns.find(b => b.dataset.o !== a)).click(); n++; $('#dsNx').click(); await tick(15); } await tick(80); return n; }
const n1 = await runQuiz(3);
ok(n1 === 5 && !(day()[first] || '').includes('f') && $('#dsRt') && /3/.test($('#dsFb').textContent), '3c: 5 câu, đúng 3/5 → không đánh dấu ngày, hiện kết quả + "Làm lại"');
ok(kos().length === 2 && kos().every(c => c.srs && c.srs.due <= Date.now() && c.srs.last), '3c: 2 câu sai vào Ôn tập, đến hạn hôm nay (srs.last + due ≤ bây giờ)');
S.m = {};
$('#dsRt').click(); const n2 = await runQuiz(5, false);
ok(n2 === 5 && (day()[first] || '').includes('f'), '3c: làm lại, đúng 5/5 (≥ 80 %) → đánh dấu bước f');
ok(kos().length === d0[1] - d0[0], `3c: đạt → ${d0[1] - d0[0]} từ của ngày vào Ôn tập (đường toDeck sẵn có)`);
// 4/5 = 80 % vừa đạt
S.m = {}; w.localStorage.removeItem('lk.ko.day'); await App.koday(String(first + 1)); await tick(80); await runQuiz(4);
ok((day()[first] || '').includes('f') && kos().length >= 1, '3c: đúng 4/5 (đúng ngưỡng 80 %) → đạt, câu sai vào thẻ đến hạn');
// es: không shell
await App.esday(String(first + 1)); await tick(80); ok($('#ds-w') && $('#ds-g') && !$('#ds-o') && !$('#ds-f') && !$('#ds-q') && !$('#dsTx'), 'es: không thấy bước o/f/can-do (khung chỉ bật theo cờ shell)');
if (fails) { console.error(`✗ ${fails} lỗi`); process.exit(1); }
console.log('✓ tl-shell xong'); process.exit(0);
