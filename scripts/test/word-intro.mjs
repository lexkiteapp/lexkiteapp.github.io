// Test: D6 thẻ âm–hình–câu (web/cpack/wordintro/wi.js + khuôn Stitch cpack/st/v2/word-intro.js) – cờ wi (nhóm thử/đối chứng/công tắc tắt),
// thẻ thiếu ảnh → icon lớp từ, IPA, nghĩa trống thì ẩn, câu ví dụ in đậm từ, âm tự phát MỘT lần (không khi tắt tự phát âm / đang "không nghe được"), lưu câu của mình.
// Chạy: node scripts/test/word-intro.mjs
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const SRC = ['web/cpack/st/v2/word-intro.js', 'web/cpack/wordintro/wi.js'].map(f => fs.readFileSync(f, 'utf8'));
const wait = ms => new Promise(r => setTimeout(r, ms));
function boot({ url = 'https://lk.test/app/#/lesson/go', cfg, wib, settings = { autoSpeak: true }, off } = {}) {
  const dom = new JSDOM('<!doctype html><div class="lsn-tchw" id="seat"></div><div id="b"></div><div id="f"></div>', { url, runScripts: 'outside-only' });
  const g = dom.window, said = [], added = [];
  Object.defineProperty(g.navigator, 'userAgent', { get: () => 'Mozilla/5.0 (Macintosh) Test' }); // jsdom bỏ qua tùy chọn userAgent; người thật không có 'jsdom' trong UA
  if (cfg) g.localStorage.setItem('lk.cfg', JSON.stringify({ v: cfg })); if (wib != null) g.localStorage.setItem('lk.wib', String(wib));
  if (off) g.localStorage.setItem('lk.lsn.off', JSON.stringify(off));
  g.t = (s, p) => String(s).replace(/\{(\w+)\}/g, (_, k) => (p && p[k] != null ? p[k] : '{' + k + '}'));
  g.ST = { esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])) };
  g.App = { state: { settings }, habTrack: () => {}, addWord: (e, ctx, o) => { added.push({ e, ctx, o }); return Promise.resolve(e); } };
  for (const s of SRC) g.eval(s);
  return { g, said, added, W: g.WordIntro };
}
// ---- cờ: [0,50) on · [50,100) đối chứng · kill/'0'/'1' → không chia nhóm; ?wi= ghim máy ----
{ const { W, g } = boot({ wib: 10 }); ok(W.arm() === 'on' && W.on() === true, 'wib 10 → nhóm thử on'); ok(g.App.wiArm === W.arm, 'App.wiArm cho d0.js flags'); }
{ const { W } = boot({ wib: 60 }); ok(W.arm() === 'off' && W.on() === false, 'wib 60 → đối chứng off (không bật; D0 nhận _on|_off)'); }
{ const { W } = boot({ wib: 10, cfg: { wi_pct: 20 } }); ok(W.arm() === 'on', 'wi_pct 20: 10 < 20 → on'); }
{ const { W } = boot({ wib: 30, cfg: { wi_pct: 20 } }); ok(W.arm() === '' && !W.on(), 'wi_pct 20: 30 ngoài cả hai nhóm'); }
{ const { W } = boot({ wib: 10, cfg: { wi_kill: '1' } }); ok(W.arm() === '' && W.on() === false, 'wi_kill tắt hẳn'); }
{ const { W } = boot({ wib: 10, cfg: { wi: '0' } }); ok(W.on() === false, "wi='0' tắt"); }
{ const { W } = boot({ wib: 90, cfg: { wi: '1' } }); ok(W.on() === true && W.arm() === '', "wi='1' bật mọi người, không nhóm"); }
{ const { W } = boot({ wib: 90, url: 'https://lk.test/app/#/lesson/go?ses=1&wi=1' }); ok(W.on() === true, '?wi=1 ghim máy (QC)'); }
{ const { W } = boot({ wib: 10, url: 'https://lk.test/app/#/lesson/go?wi=1', cfg: { wi_kill: true } }); ok(W.on() === false, 'wi_kill thắng cả ?wi=1'); }
{ const { W } = boot({ wib: 10, url: 'https://lk.test/app/?sandbox=1#/lesson/go' }); ok(W.arm() === '', 'sandbox không vào nhóm đo'); }
// ---- vẽ thẻ: thiếu ảnh → icon lớp từ; IPA; nghĩa trống ẩn; câu ví dụ in đậm; tự phát 1 lần; Got it → done ----
const card = { word: 'coffee', pos: 'noun', ipa: 'ˈkɒfi', ex: 'I drink coffee every morning.' };
async function draw(env, c = card, mean = 'cà phê') {
  const { g, said } = env, b = g.document.getElementById('b'), f = g.document.getElementById('f'); let done = 0;
  const r = env.W.mount(c, { body: b, foot: f, hide: [g.document.getElementById('seat'), null], mean, n: 2, total: 4, who: 'ama', say: (w, slow) => said.push([w, !!slow]), cur: () => true, done: () => done++ });
  await wait(400); return { r, b, f, done: () => done };
}
{ const env = boot({ wib: 10 }), { r, b, f, done } = await draw(env);
  ok(r === true && env.W.usable(), 'mount vẽ được bằng khuôn Stitch');
  ok(b.firstElementChild.classList.contains('v2s-word-intro') && f.querySelector('.v2s-word-intro #lsnGo'), 'thân + chân thẻ bọc .v2s-word-intro (CSS mẫu scope theo lớp này)');
  ok(env.g.document.getElementById('seat').classList.contains('wi-hide'), 'ẩn sân khấu giáo viên của khung ex (không đè nhãn)');
  ok(b.querySelector('.wi-pic').classList.contains('wi-noimg'), 'thiếu ảnh → ô gọn wi-noimg');
  ok(/Từ mới 2\/4/.test(b.querySelector('.wi-lbl').textContent), 'nhãn "Từ mới 2/4"');
  ok(b.querySelector('#wiW').textContent.trim() === 'coffee' && b.querySelector('#wiW').getAttribute('lang') === 'en', 'từ + lang=en');
  ok(b.querySelector('#wiIpa').textContent.trim() === '/ˈkɒfi/', 'IPA bọc /…/');
  ok(b.querySelector('.wi-pic .wi-ic') && b.querySelector('.wi-pic .wi-ic').textContent === 'category' && !b.querySelector('.wi-pic img'), 'thiếu ảnh → icon lớp từ (danh từ), không ảnh');
  ok(b.querySelector('#wiMean').textContent.trim() === 'cà phê' && !b.querySelector('#wiMean').hidden, 'nghĩa tiếng người học');
  ok(b.querySelector('#wiEx strong') && b.querySelector('#wiEx strong').textContent === 'coffee' && b.querySelector('#wiEx').textContent.replace(/\s+/g, ' ').trim() === 'I drink coffee every morning.', 'câu ví dụ in đậm đúng từ');
  ok(env.said.length === 1 && env.said[0][0] === 'coffee' && !env.said[0][1], 'âm từ tự phát đúng MỘT lần');
  b.querySelector('#wiSlow').click(); ok(env.said.at(-1)[0] === 'coffee' && env.said.at(-1)[1], 'nút Chậm');
  b.querySelector('#wiEx').click(); ok(env.said.at(-1)[0] === card.ex, 'chạm câu ví dụ = nghe câu');
  f.querySelector('#lsnGo').click(); ok(done() === 1, 'Got it → bước kế');
  ok(!/coffee|cà phê/.test(b.querySelector('.wi-coach').textContent) && b.querySelector('.wi-coach').textContent.includes('Nghe rồi nói theo'), 'bong bóng giáo viên đúng chữ'); }
{ const env = boot({ wib: 10 }), { b } = await draw(env, { word: 'run', pos: 'verb', ex: '' }, '');
  ok(b.querySelector('#wiMean').hidden && b.querySelector('#wiEx').hidden && b.querySelector('#wiIpa').hidden, 'nghĩa/câu/IPA trống → ẩn khối');
  ok(b.querySelector('.wi-pic .wi-ic').textContent === 'bolt', 'động từ → icon bolt'); }
{ const env = boot({ wib: 10, settings: { autoSpeak: false } }); await draw(env); ok(env.said.length === 0, 'tắt tự phát âm → không tự phát'); }
{ const env = boot({ wib: 10, off: { listen: Date.now() + 36e5 } }); await draw(env); ok(env.said.length === 0, '"không nghe được" (listen off) → không tự phát'); }
{ const env = boot({ wib: 10 }); env.g.App.vimgReady = () => Promise.resolve({}); env.g.App.vimg = (w, p) => (w === 'coffee' && p === 'noun' ? '<span class="vimg"><img src="x.webp" alt="coffee – cà phê"></span>' : '');
  const { b } = await draw(env); ok(b.querySelector('.wi-pic img') && !b.querySelector('.wi-pic .wi-ic') && !b.querySelector('.wi-pic').classList.contains('wi-noimg'), 'có ảnh đúng word#pos → thay icon, ô đầy đủ'); }
{ const env = boot({ wib: 10 }); env.g.App.vimgReady = () => Promise.resolve({}); env.g.App.vimg = () => ''; const { b } = await draw(env); ok(b.querySelector('.wi-pic .wi-ic') && !b.querySelector('.wi-pic img'), 'không có ảnh đúng nghĩa → giữ icon (không ảnh loại từ khác)'); }
// ---- bước Viết: câu có từ → lưu vào ngữ cảnh thẻ; thiếu từ / rỗng → không lưu ----
{ const env = boot({ wib: 10 });
  ok(await env.W.save(card, 'I like tea.') === false && env.added.length === 0, 'câu thiếu từ → không lưu');
  ok(await env.W.save(card, '   ') === false, 'câu rỗng → không lưu');
  ok(await env.W.save(card, 'I need coffee before work.') === true && env.added.length === 1 && env.added[0].ctx.text === 'I need coffee before work.' && env.added[0].ctx.title === 'Câu của tôi' && env.added[0].o.silent, 'câu có từ → App.addWord kèm ngữ cảnh "Câu của tôi" (im lặng)'); }
// ---- đo "đúng lần ôn đầu sau 1 ngày": đánh dấu ở bước giới thiệu (cả đối chứng) → ôn ≥ 20 giờ sau → wi_<nhóm>_r1ok|r1bad, mỗi từ một lần ----
{ const env = boot({ wib: 60 }), ev = []; env.g.App.habTrack = e => ev.push(e); const T0 = Date.now(), H = 36e5;
  env.W.mark({ word: 'Apple' }); env.W.mark({ word: 'house' }); env.W.mark({ word: 'apple' });
  const int = JSON.parse(env.g.localStorage.getItem('lk.wi.int')); ok(Object.keys(int).length === 2 && int.apple[0] === 'off', 'đánh dấu theo nhóm (off), không trùng từ');
  env.g.App.state.cards = { apple: { srs: { last: T0, lapses: 0 } }, house: { srs: { last: T0, lapses: 1 } } }; env.W.sweep(T0 + H); ok(ev.length === 0, 'chưa ôn lại → chưa đo (ghi mốc số lần quên)');
  env.g.App.state.cards = { apple: { srs: { last: T0 + 26 * H, lapses: 0 } }, house: { srs: { last: T0 + 26 * H, lapses: 2 } } }; env.W.sweep(T0 + 27 * H);
  ok(ev.includes('wi_off_r1ok') && ev.includes('wi_off_r1bad') && ev.length === 2, 'ôn sau 1 ngày: đúng → r1ok · quên thêm → r1bad');
  env.W.sweep(T0 + 28 * H); ok(ev.length === 2 && JSON.parse(env.g.localStorage.getItem('lk.wi.int')) && !Object.keys(JSON.parse(env.g.localStorage.getItem('lk.wi.int'))).length, 'mỗi từ đo một lần rồi xoá'); }
{ const env = boot({ wib: 30, cfg: { wi_pct: 20 } }); env.W.mark({ word: 'x' }); ok(!env.g.localStorage.getItem('lk.wi.int'), 'ngoài nhóm đo → không đánh dấu'); }
console.log(fails ? `✗ word-intro: ${fails}/${n} lỗi` : `✓ word-intro: ${n} kiểm tra`); process.exit(fails ? 1 : 0);
