// 🏙️ Truyện tranh LexKite City (docs/specs/lexkite-city.md): nội dung S01 (12 tập × 4 chương × 12 khung), gói tách riêng, cờ + công tắc khẩn, luồng thật trong jsdom (ui.js + comic.js THẬT):
// thư viện → chọn tập → lật khung → chạm từ → nghe tự lật → nói mẫu → quiz → tổng kết. Chạy: node scripts/test/stories-city.mjs
import fs from 'node:fs'; import vm from 'node:vm';
import { PUBLIC_KEYS } from '../../functions/api/config.js';
const rd = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('✗', m); process.exit(1); } };
const tick = (ms = 20) => new Promise(r => setTimeout(r, ms));

// ---- 1) Nội dung ----
const src = fs.readdirSync(new URL('../../content/stories/', import.meta.url)).filter(f => /^city-s01-e\d\d\.json$/.test(f)).map(f => JSON.parse(rd('content/stories/' + f)));
ok(src.length === 12, 'đủ 12 tập');
const c = {}; c.self = c; vm.createContext(c); vm.runInContext(rd('web/cpack/stories/city.js'), c); vm.runInContext(rd('web/cpack/stories/lib.js'), c);
const CITY = c.STORIES_CITY;
ok(CITY.map(x => x.no).join() === '1,2,3,4,5,6,7,8,9,10,11,12' && !c.STORIES_LIB.some(x => x.kind === 'comic'), 'gói city.js đúng thứ tự tập, lib.js (Truyện & podcast) không mang truyện tranh');
ok(src.map(x => x.level).join() === 'A1,A1,A1,A1,A2,A2,A2,A2,B1,B1,B1,B1', 'cấp tăng dần A1 → B1');
const imgs = new Set();
for (const x of CITY) {
  ok(x.chapters.length === 4 && x.chapters.every(h => h.sentences.length === 12), `${x.id}: 4 chương × 12 khung`);
  for (const [i, h] of x.chapters.entries()) {
    h.sentences.forEach((s, k) => { ok(s.img.startsWith(`c${i + 1}-p${String(k + 1).padStart(2, '0')}-`), `${x.id}: ảnh đúng khung c${i + 1}/${k + 1}`); imgs.add(x.id + s.img); });
    ok(new Set(h.quiz.map(q => q.answer)).size === 3, `${x.id} c${i + 1}: đáp án rải đủ 3 vị trí`);
  }
}
ok(imgs.size === 576, 'mỗi khung một ảnh riêng (576)');
ok(!fs.readdirSync(new URL('../../web/cpack/stories/', import.meta.url)).some(f => /\.(png|webp|jpe?g|avif)$/.test(f)), 'không có tệp ảnh trong repo');

// ---- 2) Cờ ở máy chủ ----
ok(['city', 'city_pct', 'city_kill'].every(k => PUBLIC_KEYS.includes(k)) && /CONFIG_KEYS\.push\('city', 'city_pct', 'city_kill'\)/.test(rd('functions/api/admin.js')), '/api/config phát cờ + Quản trị đặt được');

// ---- 3) Luồng thật ----
const { JSDOM } = await import('jsdom');
async function app({ hash, cfg, ls = {} }) {
  const dom = new JSDOM('<!doctype html><base href="/"><main id="view"></main>', { runScripts: 'outside-only', url: 'https://lexkite.com/app/' + hash, pretendToBeVisual: true }), w = dom.window, log = { need: [], tts: [], add: [], reward: [] };
  if (cfg) w.localStorage.setItem('lk.cfg', JSON.stringify({ v: cfg }));
  for (const [k, v] of Object.entries(ls)) w.localStorage.setItem(k, v);
  w.CSS = { escape: x => x }; w.matchMedia = () => ({ matches: true }); w.Element.prototype.scrollIntoView = () => {}; w.t = (k, v) => k.replace(/\{(\w+)\}/g, (m, x) => (v && v[x] != null ? v[x] : m));
  const d = w.document, esc = x => String(x).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q])), ends = [];
  w.UI = { $: (q, r) => (r || d).querySelector(q), $$: (q, r) => [...(r || d).querySelectorAll(q)], esc, icon: i => `<svg data-i="${i}"></svg>`, ipaHtml: () => '', tts: (s, a, r, o) => { log.tts.push([s, o && o.who]); if (o && o.onEnd) ends.push(o.onEnd); }, stopSpeak() {} };
  w.Core = {}; w.I18N = { learnLang: () => 'vi' }; w.Dict = { quick: async x => ({ found: true, word: x, vi: 'nghĩa' }), translateVi: async () => 'câu' };
  const state = { settings: {}, game: {}, cards: {} }, routes = {};
  w.Game = { mutate: async f => { f(state.game); return state.game; }, xpFor: () => 5 };
  w.App = { state, routes, view: d.getElementById('view'), inDeck: () => false, addWord: async e => log.add.push(e.word), reward: async r => log.reward.push(r), need: async g => { log.need.push(g); if (g === 'city' && !w.StoriesComic) { w.eval(rd('web/cpack/stories/city.js')); w.eval(rd('web/cpack/stories/comic.js')); } } };
  for (const f of ['core', 'lib', 'ui']) w.eval(rd(`web/cpack/stories/${f}.js`));
  const go = async h => { if (h) w.location.hash = h; await tick(); routes.stories(w.location.hash.replace(/^#\/stories\/?/, '')); await tick(); };
  return { w, d, log, go, ends, state, $: q => d.querySelector(q), $$: q => [...d.querySelectorAll(q)] };
}
{
  const A = await app({ hash: '#/stories' }); await A.go();
  ok(!A.$('.cm-entry') && A.$('.st-card') && !A.log.need.length, 'mặc định TẮT: không lối vào, không tải gói city');
  await A.go('#/stories/city-s01-e01/0/0'); ok(!A.log.need.length && !A.$('#cmStage'), 'cờ tắt: link sâu không mở, không tải');
}
{ const A = await app({ hash: '#/stories', cfg: { city: '1', city_kill: '1' }, ls: { 'lk.city': '1' } }); await A.go(); ok(!A.$('.cm-entry'), 'city_kill=1 thắng cờ bật và cả ghim máy'); }
for (const [cfg, b, on] of [[{ city_pct: '30' }, '29', true], [{ city_pct: '30' }, '30', false], [{ city: '0', city_pct: '100' }, '0', false]]) {
  const A = await app({ hash: '#/stories', cfg, ls: { 'lk.cityb': b } }); await A.go(); ok(!!A.$('.cm-entry') === on, `cờ ${JSON.stringify(cfg)} nhóm ${b} → ${on}`);
}
{
  const A = await app({ hash: '#/stories', cfg: { city: '1' } }); await A.go();
  ok(A.$('.cm-entry[href="#/stories/city"]') && !A.log.need.length, 'cờ bật: có lối vào, chưa tải gói cho tới khi mở');
  await A.go('#/stories/city'); ok(A.log.need.join() === 'city' && A.$$('.cm-ep').length === 12, 'chọn tập: 12 tập');
  ok(A.$$('.cm-ep img[loading="lazy"]').length === 8 && A.$('.cm-ep img').src.startsWith('https://lexkiteapp.github.io/lexkite-media-4/city/s01/e01/cover-'), 'bìa tải lười, từ kho media');
  await A.go('#/stories/city-s01-e01/0/0'); const ch = CITY[0].chapters[0], s0 = ch.sentences[0];
  ok(A.$('.cm-fig p').textContent === s0.text && A.$('.cm-who').textContent === 'Emma' && A.$$('#cmStage img').length === 1 && A.$('#cmN').textContent === '1/12', 'khung 1: chữ HTML + đúng 1 ảnh');
  ok(A.$('#cmPrev').disabled && A.$$('.st-w.st-new').length >= 3, 'khung đầu: không lùi được, từ mục tiêu gạch chân');
  const im = A.$('#cmStage img');
  im.onerror(); ok(im.src.startsWith('https://raw.githubusercontent.com/'), 'ảnh lỗi → CDN dự phòng');
  im.onerror(); ok(im.classList.contains('cm-noimg') && A.$('.cm-fig p').textContent === s0.text, 'CDN dự phòng cũng lỗi → ẩn ảnh, chữ còn');
  A.$('.st-w[data-w="envelope"]').click(); await tick(); ok(A.$('#stSheet [data-learn]'), 'chạm từ → thẻ nghĩa');
  A.$('#stSheet [data-learn]').click(); await tick(); ok(A.log.add[0] === 'envelope' && A.state.game.story.learn.envelope, 'Học → vào sổ + game.story');
  A.$('#cmNext').click(); ok(A.$('#cmN').textContent === '2/12' && !A.$('#stSheet') && A.w.location.hash === '#/stories/city-s01-e01/0/1' && A.w.location.pathname === '/app/', 'lật khung: đóng thẻ từ, link nhớ khung, vẫn ở /app/ dù có <base>');
  A.d.dispatchEvent(new A.w.KeyboardEvent('keydown', { key: 'ArrowRight' })); ok(A.$('#cmN').textContent === '3/12', 'phím → lật khung');
  A.$('#cmPlay').click(); ok(A.log.tts.at(-1)[0] === ch.sentences[2].text && A.log.tts.at(-1)[1] === 'ama', 'Nghe: đọc khung hiện tại, Emma = giọng Ama');
  A.ends.at(-1)(); await tick(560); ok(A.$('#cmN').textContent === '4/12' && A.log.tts.at(-1)[1] === 'carlos', 'đọc xong tự lật, James = giọng Carlos');
  A.$('#cmPlay').click(); const k = A.log.tts.length; A.ends.at(-1)(); await tick(560); ok(A.$('#cmN').textContent === '4/12' && A.log.tts.length === k, 'Dừng → không tự lật nữa');
  for (let i = 0; i < 7; i++) A.$('#cmNext').click();
  ok(A.$('#cmN').textContent === '11/12' && /blue cup/.test(A.$('.cm-clue').textContent), 'khung có câu đố tìm vật');
  A.$('#cmNext').click(); A.$('#cmNext').click(); ok(A.$('#cmQuiz') && A.$('#cmNext').disabled, 'hết 12 khung → nói thử + quiz');
  A.$('#cmSay').click(); ok(A.$$('#cmA [data-a]').length === 2, 'xem câu mẫu');
  A.$('#cmQuiz').click(); for (let i = 0; i < 3; i++) { A.$$('.st-opt')[ch.quiz[i].answer].click(); A.$('#stNext').click(); }
  await tick(40);
  ok(A.$('.st-score').textContent === '3/3' && A.state.game.story.done['city-s01-e01#0'] === '3/3' && A.log.reward.length === 1, 'quiz 3/3 → ghi tiến độ + thưởng');
  ok(A.$('.st-sum-acts a.primary').getAttribute('href') === '#/stories/city-s01-e01/1', 'tổng kết → chương kế');
  await A.go('#/stories/city-s01-e99/0'); ok(A.w.location.hash === '#/stories/city', 'tập không có → về danh sách');
}
console.log(`✓ stories-city: ${n} kiểm tra (12 tập · 576 khung, gói tách riêng, cờ/công tắc khẩn, e2e chọn tập → đọc → quiz)`); process.exit(0);
