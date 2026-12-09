// Test: D7 nói và viết có phản hồi trong phiên (web/cpack/speakwrite/sw.js) – cờ sw (nhóm thử/đối chứng/công tắc tắt), chấm từng từ lời nói,
// nghe mẫu ↔ nghe lại mình (bản ghi chỉ là blob URL trên máy), micro từ chối → xếp câu, sửa câu viết bằng luật trên máy + AI trên máy KHÔNG tải mô hình,
// câu thiếu từ/ngắn → nhắc, không sửa gì → câu mẫu để so; lesson/ui.js nối đủ các điểm gọi; d0.js + bundles có cờ/gói.
// Chạy: node scripts/test/speak-write.mjs
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const SW_SRC = fs.readFileSync('web/cpack/speakwrite/sw.js', 'utf8'), WC = fs.readFileSync('web/js/writecheck-rules.js', 'utf8'), ENG = fs.readFileSync('web/js/lesson/engine.js', 'utf8');
function boot({ url = 'https://lk.test/app/#/lesson/go', cfg, swb, ai, rules = true } = {}) {
  const dom = new JSDOM('<!doctype html><div id="b"></div><div id="f"><div class="lsn-nextrow"><button id="lsnNext">Next</button></div></div>', { url, runScripts: 'outside-only' });
  const g = dom.window, hab = [], needs = [], played = [];
  Object.defineProperty(g.navigator, 'userAgent', { get: () => 'Mozilla/5.0 (Macintosh) Test' }); // jsdom bỏ qua tùy chọn userAgent
  if (cfg) g.localStorage.setItem('lk.cfg', JSON.stringify({ v: cfg })); if (swb != null) g.localStorage.setItem('lk.swb', String(swb));
  g.t = (s, p) => String(s).replace(/\{(\w+)\}/g, (_, k) => (p && p[k] != null ? p[k] : '{' + k + '}'));
  g.Audio = function (u) { this.src = u; this.play = () => { played.push(u); return Promise.resolve(); }; this.pause = () => {}; };
  g.App = { habTrack: e => hab.push(e), need: name => { needs.push(name); if (name === 'fixer' && rules) g.eval(WC); if (name === 'ailocal' && ai) g.AILocal = ai; return Promise.resolve(); } };
  g.eval(ENG); g.eval(SW_SRC);
  return { g, hab, needs, played, S: g.SpeakWrite, E: g.LessonEngine };
}
// ---- cờ ----
{ const { S, g } = boot({ swb: 10 }); ok(S.arm() === 'on' && S.on(), 'swb 10 → nhóm thử on'); ok(g.App.swArm === S.arm, 'App.swArm cho d0.js flags'); }
{ const { S } = boot({ swb: 60 }); ok(S.arm() === 'off' && !S.on(), 'swb 60 → đối chứng off (D0 nhận _on|_off)'); }
{ const { S } = boot({ swb: 30, cfg: { sw_pct: 20 } }); ok(S.arm() === '' && !S.on(), 'sw_pct 20: 30 ngoài cả hai nhóm'); }
{ const { S } = boot({ swb: 10, cfg: { sw_kill: '1' } }); ok(S.arm() === '' && !S.on(), 'sw_kill tắt hẳn'); }
{ const { S } = boot({ swb: 10, cfg: { sw: '0' } }); ok(!S.on(), "sw='0' tắt"); }
{ const { S } = boot({ swb: 90, cfg: { sw: '1' } }); ok(S.on() && S.arm() === '', "sw='1' bật mọi người, không nhóm"); }
{ const { S } = boot({ swb: 90, url: 'https://lk.test/app/#/lesson/go?ses=1&sw=1' }); ok(S.on(), '?sw=1 ghim máy (QC)'); }
{ const { S } = boot({ swb: 10, url: 'https://lk.test/app/#/lesson/go?sw=1', cfg: { sw_kill: true } }); ok(!S.on(), 'sw_kill thắng cả ?sw=1'); }
{ const { S } = boot({ swb: 10, url: 'https://lk.test/app/?demo=1#/lesson/go' }); ok(S.arm() === '', 'demo không vào nhóm đo'); }
{ const { S, hab } = boot({ swb: 60 }); S.track('seen'); S.track('said'); ok(hab.join() === 'sw_off_seen,sw_off_said', 'đo cả nhóm đối chứng: sw_off_seen/_said'); }
// ---- nói: từng từ ----
{ const { S } = boot({ swb: 10 }), w = S.words('I drink coffee every morning.', 'i drink tea every morning');
  ok(w.map(x => x.ok ? 1 : 0).join('') === '11011', 'từng từ: coffee chưa rõ, còn lại rõ (không phân biệt hoa/thường, bỏ dấu câu)');
  ok(S.words('Good morning', '').every(x => !x.ok), 'không nghe được gì → mọi từ chưa rõ');
  ok(S.words('see you see', 'see you').map(x => x.ok).join() === 'true,true,false', 'đúng thứ tự: từ lặp chỉ khớp một lần'); }
{ const { S, g, played } = boot({ swb: 10 }), el = g.document.getElementById('b'), said = [];
  const r = S.speak(el, { target: 'I drink coffee', heard: 'I drink', audio: 'blob:https://lk.test/1', say: s => said.push(s), note: 'Thử lại' });
  ok(r.ok === 2 && r.total === 3, 'speak trả 2/3');
  ok(el.querySelectorAll('.sw-w.ok').length === 2 && el.querySelector('.sw-w.bad').textContent === 'coffee', 'chip xanh/đỏ theo từ');
  ok(el.querySelector('.sw-ws').getAttribute('lang') === 'en', 'câu tiếng Anh có lang=en');
  ok(/2\/3/.test(el.querySelector('.sw-sum').textContent) && /Thử lại/.test(el.querySelector('.sw-sum').textContent), 'dòng tóm tắt + lời nhắc');
  el.querySelector('[data-sw="m"]').click(); ok(said[0] === 'I drink coffee', 'Nghe mẫu → đọc câu mẫu');
  el.querySelector('[data-sw="me"]').click(); ok(played[0] === 'blob:https://lk.test/1', 'Nghe lại mình → phát bản ghi trên máy (blob)');
  el.querySelectorAll('button').forEach(b => ok(b.type === 'button', 'nút type=button'));
  S.speak(el, { target: 'Hi there', heard: 'hi', audio: '', say: () => {} }); ok(!el.querySelector('[data-sw="me"]'), 'không có bản ghi → không nút Nghe lại mình');
  const f = g.document.getElementById('f'); S.sheet(f, { target: 'I drink coffee', heard: 'I drink coffee', audio: '', say: () => {} });
  ok(f.firstElementChild.classList.contains('sw-fb') && f.querySelector('.lsn-nextrow').previousElementSibling.classList.contains('sw-fb'), 'tấm phản hồi: khối nói nằm trước hàng Tiếp tục'); }
// ---- micro từ chối → xếp câu ----
{ const { S, E } = boot({ swb: 10 });
  const say = { id: 5, type: 'say', word: 'coffee', card: { word: 'coffee', ex: 'I drink coffee every morning.' }, answer: 'I like hot coffee', sent: 'I like hot coffee', alt: { type: 'gap', tr: 'Tôi thích cà phê nóng' }, retry: 0 };
  const b = S.toBuild(say, E);
  ok(b && b.type === 'build' && b.answer === 'I like hot coffee' && b.tiles.slice().sort().join() === ['I', 'like', 'hot', 'coffee'].sort().join(), 'câu nói ≥ 3 từ → xếp chính câu đó');
  ok(b.prompt === 'Tôi thích cà phê nóng' && !('alt' in b) && b.id === 5 && b.swMic === 1, 'giữ id, đề = bản dịch, bỏ alt');
  ok(E.check(b, b.answer.split(' ')) === true, 'chấm được bằng engine (xếp đúng = đúng)');
  const w = S.toBuild(Object.assign({}, say, { answer: 'coffee', sent: 'coffee', alt: { type: 'mean' } }), E);
  ok(w && w.answer === 'I drink coffee every morning.'.replace(/\.$/, '') && w.prompt === '', 'nói 1 từ → xếp câu ví dụ của thẻ');
  ok(S.toBuild(Object.assign({}, say, { answer: 'coffee', card: { word: 'coffee' } }), E) === null, 'không có câu → null (ui.js dùng đường cũ)'); }
// ---- viết ----
const card = { word: 'coffee' };
{ const { S, needs } = boot({ swb: 10 });
  ok((await S.fix('I like tea a lot', 'coffee')).state === 'noword', 'thiếu từ đích → noword');
  ok((await S.fix('coffee please', 'coffee')).state === 'short', '< 3 từ → short');
  ok(!needs.length, 'chưa đủ điều kiện thì không nạp gói nào'); }
{ const { S, needs } = boot({ swb: 10 }), r = await S.fix('i drink coffee every morning', 'coffee');
  ok(r.state === 'fixed' && r.fixed === 'I drink coffee every morning' && r.src === 'rules', 'luật trên máy sửa "i" → "I"');
  ok(/Viết hoa/.test(r.why), 'Vì sao = tên luật (một dòng)'); ok(needs.includes('fixer') && needs.includes('ailocal'), 'nạp lười gói fixer + ailocal'); }
{ const { S } = boot({ swb: 10 }), r = await S.fix('I could of bought coffee', 'coffee'); ok(r.fixed === 'I could have bought coffee', '“could of” → “could have”'); }
{ const { S } = boot({ swb: 10 }), r = await S.fix('i could of used coffee yesterday', 'coffee'); ok(r.fixed === 'I could have used coffee yesterday', 'sửa cả viết hoa lẫn could of'); ok(/could have/.test(r.why) && !/Viết hoa/.test(r.why), 'Vì sao = lỗi ngữ pháp (could have), không phải viết hoa “I”: ' + r.why); }
{ const { S } = boot({ swb: 10 }), r = await S.fix('I drink coffee every morning.', 'coffee'); ok(r.state === 'ok', 'câu đúng → ok'); }
{ const calls = [], ai = { proofread: (txt, o) => { calls.push(o); return Promise.resolve({ corrected: 'She drinks coffee every day.' }); } };
  const { S } = boot({ swb: 10, ai }), r = await S.fix('She drink coffee every day.', 'coffee');
  ok(r.state === 'fixed' && r.src === 'ai' && r.fixed === 'She drinks coffee every day.' && r.why, 'AI trên máy (đã có mô hình) sửa phần luật bỏ sót');
  ok(calls.length === 1 && !calls[0].allowDownload, 'gọi AI KHÔNG cho phép tải mô hình'); }
{ const ai = { proofread: () => Promise.resolve({ corrected: 'She drinks tea every day.' }) };
  const { S } = boot({ swb: 10, ai }), r = await S.fix('She drink coffee every day.', 'coffee'); ok(r.state === 'ok' && r.src === '', 'AI làm mất từ đích → bỏ bản AI'); }
{ const ai = { proofread: () => Promise.reject(new Error('x')) };
  const { S } = boot({ swb: 10, ai, rules: false }), r = await S.fix('i drink coffee daily', 'coffee'); ok(r.state === 'ok', 'không luật + AI lỗi → ok (hiện câu mẫu để so), không ném lỗi'); }
{ const { S, g } = boot({ swb: 10 }), el = g.document.getElementById('b');
  S.writeFb(el, { state: 'noword' }, { word: 'coffee', text: 'x', sample: 'S' }); ok(/“coffee”/.test(el.textContent) && !/S$/.test(el.textContent), 'noword → nhắc có từ, chưa hiện câu mẫu');
  S.writeFb(el, { state: 'short' }, { word: 'coffee', text: 'x', sample: 'S' }); ok(/3/.test(el.textContent), 'short → nhắc ≥ 3 từ');
  S.writeFb(el, { state: 'ok', fixed: 'I drink coffee.' }, { word: 'coffee', text: 'I drink coffee.', sample: 'I drink coffee every morning.' });
  ok(el.querySelector('.sw-wr.ok') && /every morning/.test(el.querySelector('.sw-smp').textContent), 'ok → Câu tốt + câu mẫu để so');
  S.writeFb(el, { state: 'fixed', fixed: 'She drinks coffee <b>.', why: 'Chia động từ' }, { word: 'coffee', text: 'She drink coffee <b>.', sample: '' });
  ok(el.querySelector('mark.sw-fix').textContent === 'drinks' && el.querySelectorAll('mark').length === 1, 'câu đã sửa: chỉ từ đổi được tô');
  ok(!el.querySelector('b:not(:first-child)') && /&lt;b&gt;|<b>/.test(el.querySelector('.sw-fixed').textContent), 'thoát HTML chữ người học');
  ok(/Chia động từ/.test(el.querySelector('.sw-why').textContent) && !el.querySelector('.sw-smp'), 'Vì sao một dòng; không câu mẫu khi rỗng'); }
// ---- nối dây: lesson/ui.js, d0.js, bundles, CSS ----
const UI = fs.readFileSync('web/js/lesson/ui.js', 'utf8'), D0 = fs.readFileSync('web/js/d0.js', 'utf8'), BU = fs.readFileSync('web/js/bundles.js', 'utf8'), CSS = fs.readFileSync('web/css/lesson-ex.css', 'utf8');
ok(/\['sw', App\.swArm\]/.test(D0), 'd0.js flags có dòng sw');
for (const b of ['lesson', 'espr']) ok(new RegExp(`\\b${b}: \\[[^\\]]*'cpack/speakwrite/sw\\.js'`).test(BU), `gói ${b} nạp cpack/speakwrite/sw.js`);
ok(/SpeakWrite\.track\('seen'\)/.test(UI) && /SpeakWrite\.track\('said'\)/.test(UI), 'ui.js đo seen/said cho cả hai nhóm');
ok(/SpeakWrite\.speak\(out/.test(UI) && /SpeakWrite\.sheet\(/.test(UI), 'ui.js vẽ phản hồi nói (thân + tấm)');
ok(/SpeakWrite\.toBuild\(it, E\)/.test(UI) && /not-allowed\|audio-capture/.test(UI), 'ui.js: micro từ chối → xếp câu');
ok(/it\.type === 'say' && SW\(\)\) \{ SpeakWrite\.track\('skip'\); L\.sess\.skip\(\)/.test(UI), 'ui.js: bỏ bước nói không trừ điểm');
ok(/SpeakWrite\.fix\(v, it\.word/.test(UI) && /SpeakWrite\.writeFb\(/.test(UI), 'ui.js: bước viết sửa câu + vì sao');
ok(!/allowDownload/.test(SW_SRC), 'sw.js không bao giờ cho tải mô hình');
ok(!/fetch\(|XMLHttpRequest|sendBeacon/.test(SW_SRC), 'sw.js không gửi âm thanh/chữ lên máy chủ');
ok(/\.sw-w\.ok/.test(CSS) && /\.sw-fix/.test(CSS), 'CSS phản hồi nói/viết trong lesson-ex.css');
const EN = fs.readFileSync('web/js/i18n/en/firstlesson.js', 'utf8');
for (const k of [...SW_SRC.matchAll(/\bt\('([^']+)'/g)].map(m => m[1]).filter(k => !['Bạn nói: {s}', 'Nghe mẫu', 'Câu mẫu', 'Vì sao?'].includes(k))) ok(EN.includes(JSON.stringify(k)), `chuỗi "${k}" có bản tiếng Anh`);
console.log(fails ? `✗ speak-write: ${fails}/${n} lỗi` : `✓ speak-write: ${n} kiểm tra`);
process.exit(fails ? 1 : 0);
