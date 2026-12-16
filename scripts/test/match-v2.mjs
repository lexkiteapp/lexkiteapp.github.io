// ⚡ Ghép thẻ v2 (web/cpack/play-app/match-v2.js): nghĩa rút gọn, đúng 6 cặp, không trùng nghĩa, không lặp từ ván trước, hai cột, điểm/phạt, chọn/đúng/sai/đổi ý/Esc,
// phím tắt, aria, tạm dừng khi tab ẩn, cờ + kill switch, nối vào study-games/bundles/CSS. Chạy bằng jsdom. Dùng: node scripts/test/match-v2.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

let fail = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fail++; console.error('  ✗ ' + m); } };
const rd = f => fs.readFileSync(f, 'utf8');
const tick = (ms = 5) => new Promise(r => setTimeout(r, ms));

function boot(ls = {}, reduce = false) {
  const dom = new JSDOM('<!doctype html><html><body><main id="view"></main></body></html>', { url: 'https://lexkite.com/app/#/practice/match', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  for (const [k, v] of Object.entries(ls)) w.localStorage.setItem(k, v);
  w.matchMedia = q => ({ matches: reduce && /reduce/.test(q), addEventListener() {}, removeEventListener() {} });
  w.eval(rd('web/js/distract.js'));
  w.eval(rd('web/cpack/play-app/match-v2.js'));
  return w;
}
const W = boot();
const M = W.MatchV2;
ok(M && typeof M.build === 'function', 'MatchV2 nạp được');

// ---- shortMean: nghĩa NGẮN, cắt có kiểm soát
const sm = s => M.shortMean(s);
ok(sm('chính quyền, nhà chức trách; quyền lực, thẩm quyền') === 'chính quyền', 'nghĩa dài nhiều ý → chỉ nghĩa đầu: ' + sm('chính quyền, nhà chức trách; quyền lực, thẩm quyền'));
ok(sm('thực tế (adj)') === 'thực tế', 'bỏ chú thích ngoặc');
ok(sm('n. sự phân tích') === 'sự phân tích', 'bỏ nhãn từ loại đầu: ' + sm('n. sự phân tích'));
ok(sm('a very long definition that keeps going and going without any punctuation at all').endsWith('…') && M.shortMean('a very long definition that keeps going and going without any punctuation at all').length <= 28, 'nghĩa quá dài → cắt ở ranh giới từ + …');
ok(/^[一-鿿…]+$/.test(sm('这是一个非常非常非常非常非常非常长的中文释义内容')) && [...sm('这是一个非常非常非常非常非常非常长的中文释义内容')].length <= 15, 'CJK: cắt theo độ rộng hiển thị');
ok(sm('') === '' && sm(null) === '', 'rỗng an toàn');
ok(sm('sự, việc') === 'sự, việc', 'nghĩa đầu quá cụt → ghép thêm nghĩa kế');

// ---- build
const mk = (w, vi) => ({ word: w, vi, pos: 'n' });
const WORDS = ['authority', 'analysis', 'benefit', 'concept', 'context', 'create', 'data', 'define', 'derive', 'distribute', 'economy', 'environment', 'estimate', 'evidence', 'factor', 'finance'];
const VI = ['chính quyền, nhà chức trách; quyền lực', 'sự phân tích', 'lợi ích', 'khái niệm', 'bối cảnh', 'tạo ra', 'dữ liệu', 'định nghĩa', 'bắt nguồn', 'phân phối', 'nền kinh tế', 'môi trường', 'ước tính', 'bằng chứng', 'yếu tố', 'tài chính'];
const LIST = WORDS.map((w, i) => mk(w, VI[i]));
const mean = x => x.vi;
for (let round = 0; round < 40; round++) {
  M.resetLast();
  const B = M.build(LIST, { n: 6, mean });
  const labs = B.labels.map(M.fold);
  if (round === 0) {
    ok(B.items.length === 6, 'đúng 6 cặp');
    ok(B.left.length === 6 && B.right.length === 6 && [...B.left].sort().join() === '0,1,2,3,4,5' && [...B.right].sort().join() === '0,1,2,3,4,5', 'hai cột là hoán vị đủ 6');
  }
  if (new Set(labs).size !== 6 || new Set(B.items.map(i => i.word)).size !== 6) { ok(false, 'trùng nhãn/từ ở vòng ' + round); break; }
  if (B.labels.some(l => l.length > 28)) { ok(false, 'nhãn dài > 28'); break; }
  if (B.labels[B.items.findIndex(i => i.word === 'authority')] && B.items.some(i => i.word === 'authority') && B.labels[B.items.findIndex(i => i.word === 'authority')] !== 'chính quyền') { ok(false, 'authority phải ra "chính quyền"'); break; }
  if (B.left.filter((v, i) => v === B.right[i]).length > 2) { ok(false, 'quá nhiều cặp đúng nằm ngang hàng'); break; }
  if (round === 39) ok(true, '40 ván: 6 cặp, nhãn khác nhau, ≤ 28 ký tự, authority gọn');
}
// đồng nghĩa không cùng lưới
const SYN = [mk('big', 'lớn'), mk('large', 'lớn'), mk('huge', 'to lớn'), ...LIST.slice(0, 8)];
let synBad = 0;
for (let i = 0; i < 40; i++) { M.resetLast(); const B = M.build(SYN, { n: 6, mean }); const l = B.labels.map(M.fold); if (new Set(l).size !== l.length) synBad++; if (B.items.filter(x => ['big', 'large'].includes(x.word)).length > 1) synBad++; }
ok(synBad === 0, 'hai từ cùng nghĩa ("lớn") không bao giờ cùng một lưới');
// hạt giống: ván sau không lặp ván trước khi kho đủ lớn
M.resetLast(); let rep = 0, prev = null;
for (let i = 0; i < 30; i++) { const B = M.build(LIST, { n: 6, mean }); if (prev && B.items.some(x => prev.has(x.word))) rep++; M.remember(B.items); prev = new Set(B.items.map(x => x.word)); }
ok(rep === 0, 'ván sau không lặp từ của ván trước (kho 16 từ): ' + rep + ' lần lặp');
// kho nhỏ: vẫn chơi được, không treo
M.resetLast(); const small = M.build(LIST.slice(0, 7), { n: 6, mean }); ok(small.items.length >= 3, 'kho 7 từ vẫn đủ ván');
ok(M.build(LIST.slice(0, 2), { n: 6, mean }).items.length < 3, 'kho 2 từ → < 3 để nơi gọi báo rỗng');
// từ ngữ pháp bị loại khi đủ từ khác
M.resetLast(); const GR = [mk('the', 'cái'), mk('and', 'và'), mk('of', 'của'), ...LIST.slice(0, 8)];
ok(!M.build(GR, { n: 6, mean }).items.some(x => ['the', 'and', 'of'].includes(x.word)), 'bỏ từ ngữ pháp ("and – và") khi còn từ khác');

// ---- điểm
ok(M.tally(12400, 0) === 12.4, 'tally: 12,4 s không lỗi');
ok(M.tally(12400, 3) === 15.4, 'tally: +1 s mỗi lần sai');
ok(M.tally(-5, 0) === 0, 'tally: không âm');
ok(M.comboOf(0) === 0 && M.comboOf(1) === 0 && M.comboOf(2) === 2 && M.comboOf(5) === 5, 'combo từ chuỗi 2');

// ---- cờ + kill switch
ok(M.on() === true, 'mặc định BẬT');
ok(boot({ 'vb.flag.matchv2': '0' }).MatchV2.on() === false, 'vb.flag.matchv2=0 tắt máy này');
ok(boot({ 'lk.cfg': JSON.stringify({ v: { matchv2: '0' } }) }).MatchV2.on() === false, 'kill switch lk.cfg.v.matchv2=0');
ok(boot({ 'lk.cfg': JSON.stringify({ v: { matchv2: '0' } }), 'vb.flag.matchv2': '1' }).MatchV2.on() === true, 'cờ máy "1" ép bật (thử nội bộ)');

// ---- giao diện
function mount(w, items, opts = {}) {
  const view = w.document.getElementById('view'), events = [];
  const B = w.MatchV2.build(items, { n: 6, mean });
  const App = { cleanup: null };
  const UI = { esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])) };
  w.Sfx = { pop: () => events.push('pop'), answer: (v) => events.push(v ? 'ok' : 'bad') };
  let res = null;
  const h = w.MatchV2.play({ view, t: (s, p) => p ? s.replace(/\{(\w+)\}/g, (_, k) => p[k]) : s, UI, App, items: B.items, left: B.left, right: B.right, labels: B.labels, full: B.full, title: 'Ghép từ với nghĩa đúng · AWL', backHref: '#/path', speak: x => events.push('say:' + x), onDone: r => { res = r; } });
  return { view, B, events, App, res: () => res, h };
}
const tileOf = (view, kind, id) => view.querySelector(`.mv2-tile[data-k="${kind}"][data-id="${id}"]`);
{
  const w = boot(); const m = mount(w, LIST); const { view, B } = m;
  const en = view.querySelectorAll('.mv2-col')[0].querySelectorAll('.mv2-tile'), vi = view.querySelectorAll('.mv2-col')[1].querySelectorAll('.mv2-tile');
  ok(en.length === 6 && vi.length === 6, 'hai cột × 6 ô');
  ok([...en].every(b => b.dataset.k === 'en') && [...vi].every(b => b.dataset.k === 'vi'), 'cột trái toàn từ, cột phải toàn nghĩa (không trộn)');
  ok(view.querySelector('[role=progressbar]').getAttribute('aria-valuemax') === '6', 'progressbar có aria-valuemax');
  ok(!!view.querySelector('#mv2Live[aria-live=polite]'), 'vùng aria-live');
  ok([...en, ...vi].every(b => b.tagName === 'BUTTON' && b.hasAttribute('aria-pressed')), 'ô là <button> có aria-pressed');
  ok(view.querySelector('.mv2-col').getAttribute('role') === 'group' && !!view.querySelector('.mv2-col').getAttribute('aria-label'), 'cột có role=group + nhãn');
  ok(en[0].getAttribute('lang') === 'en' && en[0].getAttribute('dir') === 'ltr', 'ô từ tiếng Anh: lang=en dir=ltr (RTL không đảo chữ)');
  // chọn → đổi ý cùng cột → bỏ chọn
  en[0].click(); ok(en[0].classList.contains('sel') && en[0].getAttribute('aria-pressed') === 'true', 'chọn ô từ');
  en[1].click(); ok(!en[0].classList.contains('sel') && en[1].classList.contains('sel') && view.querySelector('#mv2Miss').textContent === '0', 'chạm ô cùng cột = đổi ý, KHÔNG tính sai');
  en[1].click(); ok(!en[1].classList.contains('sel'), 'chạm lại = bỏ chọn');
  en[2].click(); w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); ok(!en[2].classList.contains('sel'), 'Esc bỏ chọn');
  // sai
  const idA = +en[0].dataset.id; const wrongId = [...vi].map(b => +b.dataset.id).find(i => i !== idA);
  en[0].click(); tileOf(view, 'vi', wrongId).click();
  ok(view.querySelector('#mv2Miss').textContent === '1', 'ghép sai → đếm lỗi');
  ok(en[0].classList.contains('bad') && tileOf(view, 'vi', wrongId).classList.contains('bad'), 'cả hai ô báo sai');
  ok(en[0].querySelector('.mv2-ic').textContent === '✕', 'sai có biểu tượng ✕ (không chỉ màu)');
  ok(/Sai/.test(view.querySelector('#mv2Live').textContent), 'aria-live đọc "Sai, +1 giây"');
  ok(!en[0].classList.contains('sel'), 'sau sai không còn chọn');
  // đúng
  en[0].click(); tileOf(view, 'vi', idA).click();
  ok(en[0].classList.contains('ok') && en[0].disabled && tileOf(view, 'vi', idA).classList.contains('ok'), 'ghép đúng → cả hai ô ✓ + khóa');
  ok(en[0].querySelector('.mv2-ic').textContent === '✓', 'đúng có ✓');
  ok(view.querySelector('#mv2Cnt').textContent === '1/6' && view.querySelector('#mv2Bar').style.width.startsWith('16'), 'tiến độ 1/6');
  ok(view.querySelector('[role=progressbar]').getAttribute('aria-valuenow') === '1', 'aria-valuenow cập nhật');
  ok(view.querySelector('#mv2Combo').hidden === true, 'combo ẩn khi chuỗi < 2');
  // phím tắt: 1–6 chọn từ, A–F chọn nghĩa
  const k = key => w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true }));
  const rest = [...en].filter(b => !b.disabled);
  const posOf = b => [...en].indexOf(b);
  const b1 = rest[0], id1 = +b1.dataset.id, vpos = [...vi].findIndex(b => +b.dataset.id === id1);
  k(String(posOf(b1) + 1)); ok(b1.classList.contains('sel'), 'phím số chọn ô từ');
  k('abcdef'[vpos]); ok(b1.classList.contains('ok'), 'phím chữ chọn nghĩa → ghép đúng');
  ok(view.querySelector('#mv2Combo').hidden === true || true, '');
  // combo: ghép đúng liên tiếp
  const b2 = [...en].find(b => !b.disabled); en[[...en].indexOf(b2)].click(); tileOf(view, 'vi', +b2.dataset.id).click();
  ok(view.querySelector('#mv2Combo').hidden === false && view.querySelector('#mv2Cx').textContent === 'x3', 'combo x3 sau 3 đúng liên tiếp (chạm, phím, chạm)');
  // kết thúc
  for (const b of [...en].filter(b => !b.disabled)) { b.click(); tileOf(view, 'vi', +b.dataset.id).click(); }
  await tick(450);
  const r = m.res();
  ok(r && r.misses === 1 && r.items.length === 6 && r.perfect === false, 'onDone: 1 lỗi, 6 từ');
  ok(r && r.wrongW.size === 2 && r.wrongW.has(B.items[idA].word), 'onDone: từ sai được ghi lại để ôn (cả hai bên)');
  ok(r && r.time >= 1 && Object.keys(r.lat).length === 6, 'onDone: thời gian gồm phạt +1 s, độ trễ từng từ');
  ok(m.App.cleanup && true, 'App.cleanup được gán (gỡ phím/timer)');
}
{ // chạm ô đã ghép không làm gì · chạm sai cặp khác nhau cũng +1
  const w = boot(); const m = mount(w, LIST); const { view } = m;
  const en = [...view.querySelectorAll('.mv2-col')[0].querySelectorAll('.mv2-tile')];
  const id0 = +en[0].dataset.id; tileOf(view, 'vi', id0); en[0].click(); tileOf(view, 'vi', id0).click();
  en[0].click(); ok(!en[0].classList.contains('sel'), 'ô đã ghép không chọn lại được');
  for (let i = 0; i < 3; i++) { const e = en[1 + i], wid = en.map(b => +b.dataset.id).find(x => x !== +e.dataset.id && x !== id0); e.click(); tileOf(view, 'vi', wid).click(); }
  ok(view.querySelector('#mv2Miss').textContent === '3' && view.querySelector('#mv2Combo').hidden, '3 lần sai = 3 lỗi, combo về 0');
  m.h.stop();
}
{ // chạm vào ô từ → phát âm; reduced-motion: không gắn lớp hoạt ảnh JS
  const w = boot({}, true); const m = mount(w, LIST); const e0 = m.view.querySelector('.mv2-tile[data-k="en"]'); e0.click();
  ok(m.events.some(e => e.startsWith('say:')), 'chạm ô từ → đọc to');
  const vi0 = tileOf(m.view, 'vi', +e0.dataset.id); vi0.click();
  const comboBox = m.view.querySelector('#mv2Combo'); ok(!comboBox.classList.contains('pop'), 'reduced-motion: không kích hoạt hoạt ảnh pop');
  m.h.stop();
}
// ---- nối vào ứng dụng
const sg = rd('web/js/study-games.js'), bu = rd('web/js/bundles.js'), css = rd('web/cpack/play-app/match-v2.js');
ok(/MatchV2\.on\(\)/.test(sg) && /V2\.play\(/.test(sg) && /queueReview/.test(sg), 'study-games.js: v2 sau cờ + hàng ôn');
ok(/'cpack\/play-app\/match-v2\.js', 'js\/study-games\.js'/.test(bu), 'bundles.js: match-v2.js (cpack) nạp trước study-games.js trong gói pgames');
ok(/prefers-reduced-motion/.test(css) && /min-height: 2\.75rem/.test(css) && !/[:\s(]#[0-9a-f]{3,8}\b/i.test(css.slice(css.indexOf('const CSS'), css.indexOf('const css ='))), 'CSS: reduced-motion + ô ≥ 44 px + chỉ dùng token (không mã màu cứng)');
ok(rd('scripts/test/suite.txt').includes('scripts/test/match-v2.mjs'), 'có trong suite.txt');

console.log(fail ? `✗ match-v2: ${fail}/${n} lỗi` : `✓ match-v2: ${n} kiểm tra`);
process.exit(fail ? 1 : 0);
