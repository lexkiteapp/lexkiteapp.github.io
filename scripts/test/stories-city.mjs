// 🏙️ Truyện tranh LexKite City (docs/specs/lexkite-city.md): nội dung từng seri (12 tập × 4 chương × 12 khung), gói tách riêng, cờ + công tắc khẩn, luồng thật trong jsdom (ui.js + comic.js THẬT):
// thư viện → chọn tập → lật khung → chạm từ → nghe tự lật → nói mẫu → quiz → tổng kết. Chạy: node scripts/test/stories-city.mjs
import fs from 'node:fs'; import vm from 'node:vm';
import { PUBLIC_KEYS, DEFAULTS } from '../../functions/api/config.js'; import { wanted, audit, webpSize, coolMs } from '../stories/check-media.mjs';
const rd = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('✗', m); process.exit(1); } };
const tick = (ms = 20) => new Promise(r => setTimeout(r, ms));

// ---- 1) Nội dung ----
const PACK = {
  'city-s01': 'city',
  'city-s02': 'city-s02',
  'city-s03': 'city-s03',
  'city-s04': 'city-s04',
  'city-s05': 'city-s05',
  'city-s06': 'city-s06',
  'city-s07': 'city-s07',
  'city-s08': 'city-s08',
  'city-s09': 'city-s09',
  'city-s10': 'city-s10',
}, KEYS = {
  city_s02: '1',
  city_s03: '1',
  city_s04: '1',
  city_s05: '1',
  city_s06: '1',
  city_s07: '1',
  city_s08: '1',
  city_s09: '1',
  city_s10: '1',
}; // seri → tệp gói; công tắc riêng → mặc định ('1' đã mở cho mọi người, undefined chưa mở)
const WAIT = {
  'city-s02': [2, 4, 6],
}; // tập còn chờ ảnh đúng – seri đó PHẢI tắt, TRỪ khi nằm trong PARTIAL (owner duyệt bật khi chưa đủ 12); đủ 12 tập mới được xoá khỏi đây
const PARTIAL = {
  'city-s02': 'owner duyệt 14/12/2026: bật 9/12 tập, tập 2, 4, 6 chưa có ảnh nên chưa có trong app (không có tập nào thiếu ảnh)',
}; // chỉ cho bật khi MỌI tập đang có đều đủ ảnh (check-media) và các tập thiếu vẫn nằm trong WAIT
const all = fs.readdirSync(new URL('../../content/stories/', import.meta.url)).filter(f => /^city-/.test(f)).map(f => JSON.parse(rd('content/stories/' + f)));
ok([...new Set(all.map(x => x.series))].sort().join() === Object.keys(PACK).join() && all.every(x => x.id.startsWith(x.series + '-e')), 'mỗi seri có gói riêng đã khai');
const c = {}; c.self = c; vm.createContext(c); vm.runInContext(rd('web/cpack/stories/lib.js'), c);
for (const [se, f] of Object.entries(PACK)) {
const src = all.filter(x => x.series === se); const nos = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(i => !(WAIT[se] || []).includes(i)); ok(src.length === nos.length, `${se}: đủ ${nos.length} tập`); ok(!WAIT[se] || ('city_' + se.slice(5) in KEYS && (!DEFAULTS['city_' + se.slice(5)] || PARTIAL[se])), se + ': chưa đủ 12 tập → không được bật (trừ PARTIAL)');
const before = (c.STORIES_CITY || []).length; vm.runInContext(rd(`web/cpack/stories/${f}.js`), c); const CITY = c.STORIES_CITY.slice(before); ok(before === all.filter(x => x.series < se).length, 'nạp gói seri sau không đè seri trước');
ok(CITY.map(x => x.no).join() === nos.join() && !c.STORIES_LIB.some(x => x.kind === 'comic'), se + ': gói đúng thứ tự tập, lib.js (Truyện & podcast) không mang truyện tranh');
ok(src.map(x => x.level).join() === nos.map(i => ['A1', 'A2', 'B1'][Math.floor((i - 1) / 4)]).join(), 'cấp tăng dần A1 → B1');
const imgs = new Set();
for (const x of CITY) {
  ok(x.chapters.length === 4 && x.chapters.every(h => h.sentences.length === 12), `${x.id}: 4 chương × 12 khung`);
  for (const [i, h] of x.chapters.entries()) {
    h.sentences.forEach((s, k) => { ok(s.img.startsWith(`c${i + 1}-p${String(k + 1).padStart(2, '0')}-`), `${x.id}: ảnh đúng khung c${i + 1}/${k + 1}`); imgs.add(x.id + s.img); });
    ok(new Set(h.quiz.map(q => q.answer)).size === 3, `${x.id} c${i + 1}: đáp án rải đủ 3 vị trí`);
  }
}
ok(imgs.size === nos.length * 48, `${se}: mỗi khung một ảnh riêng (${nos.length * 48})`);
}
const src = all.filter(x => x.series === 'city-s01'), CITY = c.STORIES_CITY.filter(x => x.id.startsWith('city-s01-'));
ok(/push-main\.sh .*web\/cpack\/stories\/city\*\.js/.test(rd('.github/workflows/stories-audio.yml')), 'stories-audio lưu chỉ mục giọng của MỌI gói seri (thiếu → seri mới đọc bằng TTS)');
ok(!fs.readdirSync(new URL('../../web/cpack/stories/', import.meta.url)).some(f => /\.(png|webp|jpe?g|avif)$/.test(f)), 'không có tệp ảnh trong repo');

// Cổng đủ ảnh theo kịch bản (check-media.mjs; bản chạy với kho THẬT: .github/workflows/city-media.yml)
{
  const w = wanted(src), full = new Map(w.map(([p]) => [p, 50 * 1024])); ok(w.length === 576 * 2 + 12 && full.size === w.length, 'cần đúng 576 khung × 2 cỡ + 12 bìa, không trùng tên');
  ok(!audit(w, full).bad.length, 'đủ tệp → xanh'); const miss = new Map(full); miss.delete(w[5][0]); ok(audit(w, miss).bad.length === 1, 'thiếu 1 tệp → đỏ');
  ok(audit(w, new Map(full).set(w[2][0], 150 * 1024)).bad.length === 1 && audit(w, new Map([...full].map(([k]) => [k, 95 * 1024]))).bad.length === 1, 'cỡ 720 quá nặng / một seri > 100 MB → đỏ');
  const w2 = wanted(all), mb = new Map(w2.map(([p]) => [p, 60 * 1024])); ok(w2.length === all.length * 97 && w2.some(([p]) => p.startsWith('city/s04/e07/')) && !audit(w2, mb).bad.length, 'nhiều seri: đúng thư mục, trần 100 MB tính theo từng seri');
  const b = Buffer.alloc(30); b.write('RIFF', 0); b.write('WEBPVP8 ', 8); b.writeUInt16LE(720, 26); b.writeUInt16LE(400, 28); ok(webpSize(b).join() === '720,400' && webpSize(Buffer.from('<html>'.padEnd(40))) === null, 'đọc cỡ WebP; trang HTML → không phải ảnh');
  ok(coolMs('45', 1) === 45000 && coolMs(null, 2) === 60000 && coolMs('999', 1) === 120000, '429: nghỉ theo Retry-After, có trần');
}

// ---- 2) Cờ ở máy chủ ----
ok(['city', 'city_pct', 'city_kill', ...Object.keys(KEYS)].every(k => PUBLIC_KEYS.includes(k) && /CONFIG_KEYS\.push\('city'.*/.exec(rd('functions/api/admin.js'))[0].includes(`'${k}'`)) && Object.entries(KEYS).every(([k, v]) => DEFAULTS[k] === v), '/api/config phát cờ + Quản trị đặt được');

// ---- 3) Luồng thật ----
const { JSDOM } = await import('jsdom');
const bsrc = rd('web/js/bundles.js'), BUNDLE = g => (new RegExp(`\\n    ${g}: \\[([^\\]]*)\\]`).exec(bsrc)[1].match(/'[^']+'/g) || []).map(x => x.slice(1, -1)); // gói THẬT trong bundles.js
async function app({ hash, cfg, ls = {} }) {
  const pre = [], dom = new JSDOM('<!doctype html><base href="/"><main id="view"></main>', { runScripts: 'outside-only', url: 'https://lexkite.com/app/' + hash, pretendToBeVisual: true }), w = dom.window, log = { need: [], tts: [], add: [], reward: [] };
  if (cfg) w.localStorage.setItem('lk.cfg', JSON.stringify({ v: cfg }));
  for (const [k, v] of Object.entries(ls)) w.localStorage.setItem(k, v);
  w.Image = function () { const im = w.document.createElement('img'); pre.push(im); return im; }; w.CSS = { escape: x => x }; w.matchMedia = () => ({ matches: true }); w.Element.prototype.scrollIntoView = () => {}; w.t = (k, v) => k.replace(/\{(\w+)\}/g, (m, x) => (v && v[x] != null ? v[x] : m));
  const d = w.document, esc = x => String(x).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q])), ends = [];
  w.UI = { $: (q, r) => (r || d).querySelector(q), $$: (q, r) => [...(r || d).querySelectorAll(q)], esc, icon: i => `<svg data-i="${i}"></svg>`, ipaHtml: () => '', tts: (s, a, r, o) => { log.tts.push([s, o && o.who]); if (o && o.onEnd) ends.push(o.onEnd); }, stopSpeak() {} };
  w.Core = {}; w.I18N = { learnLang: () => 'vi' }; w.Dict = { quick: async x => ({ found: true, word: x, vi: 'nghĩa' }), translateVi: async () => 'câu' };
  const state = { settings: {}, game: {}, cards: {} }, routes = {};
  w.Game = { mutate: async f => { f(state.game); return state.game; }, xpFor: () => 5 };
  w.App = { state, routes, view: d.getElementById('view'), inDeck: () => false, addWord: async e => log.add.push(e.word), reward: async r => log.reward.push(r), need: async g => { log.need.push(g); if (log.need.indexOf(g) === log.need.length - 1) for (const f of BUNDLE(g)) w.eval(rd('web/' + f)); } };
  for (const f of ['core', 'lib', 'ui']) w.eval(rd(`web/cpack/stories/${f}.js`));
  const go = async h => { if (h) w.location.hash = h; await tick(); routes.stories(w.location.hash.replace(/^#\/stories\/?/, '')); await tick(); };
  return { w, d, log, pre, go, ends, state, $: q => d.querySelector(q), $$: q => [...d.querySelectorAll(q)] };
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
  await A.go('#/stories/city'); ok(A.log.need.join() === 'city,city1' && A.$$('.cm-ep').length === 12 && !A.$('.cm-ses'), 'chọn tập: 12 tập; một seri → không hiện nút chọn seri');
  ok(A.$$('.cm-ep img[loading="lazy"]').length === 8 && A.$('.cm-ep img').src.startsWith('https://lexkiteapp.github.io/lexkite-media-4/city/s01/e01/cover-'), 'bìa tải lười, từ kho media');
  for (const x of A.w.STORIES_CITY) x.audio = {}; // khối này thử đường TTS, không phụ thuộc mp3 đã dựng hay chưa
  await A.go('#/stories/city-s01-e01/0/0'); const ch = CITY[0].chapters[0], s0 = ch.sentences[0];
  ok(A.$('.cm-fig p').textContent === s0.text && A.$('.cm-who').textContent === 'Emma' && A.$$('#cmStage img').length === 1 && A.$('#cmN').textContent === '1/12', 'khung 1: chữ HTML + đúng 1 ảnh');
  ok(A.$('#cmPrev').disabled && A.$$('.st-w.st-new').length >= 3, 'khung đầu: không lùi được, từ mục tiêu gạch chân');
  const im = A.$('#cmStage img'), box = im.parentNode, re = box.querySelector('.cm-re'), two = (o, f) => `${o}${f}-720.webp 720w, ${o}${f}.webp 1280w`, P = 'https://lexkiteapp.github.io/lexkite-media-4/city/s01/e01/', R = 'https://raw.githubusercontent.com/lexkiteapp/lexkite-media-4/main/city/s01/e01/';
  ok(im.srcset === two(P, s0.img) && im.sizes && im.src === `${P}${s0.img}-720.webp`, 'khung: srcset 720 + 1280');
  ok(box.style.aspectRatio.replace(/ /g, '') === `1080/${s0.h}`, 'giữ đúng tỉ lệ khung trước khi ảnh về (không nhảy bố cục)');
  ok(A.pre.length === 2 && A.pre[0].srcset === two(P, ch.sentences[1].img) && A.pre[1].srcset === two(P, ch.sentences[2].img), 'đón trước đúng 2 khung kế');
  im.onerror(); ok(im.srcset === two(R, s0.img) && re.hidden, 'ảnh lỗi → kho dự phòng');
  im.onerror(); ok(im.classList.contains('cm-noimg') && !re.hidden && A.$('.cm-fig p').textContent === s0.text, 'cả hai kho lỗi → chữ còn + nút Thử lại');
  re.click(); ok(im.srcset === two(P, s0.img) && re.hidden && !im.classList.contains('cm-noimg'), 'Thử lại → nạp lại từ kho chính');
  im.onerror(); im.onerror(); A.w.dispatchEvent(new A.w.Event('online')); ok(im.srcset === two(P, s0.img) && re.hidden, 'có mạng lại → tự nạp lại');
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
// nhiều seri: công tắc riêng mặc định tắt; chỉ tải gói của seri đang mở
{
  const A = await app({ hash: '#/stories/city/s04', cfg: { city: '1' } }); await A.go(); ok(A.w.location.hash === '#/stories/city' && !A.log.need.length, 'S04 chưa bật: link thẳng về danh sách, không tải');
  await A.go('#/stories/city-s04-e01/0/0'); ok(!A.$('#cmStage') && !A.log.need.includes('city4'), 'S04 chưa bật: link sâu không mở');
}
for (const [cfg, ls, on] of [[{ city: '1', city_s04: '1', city_kill: '1' }, { 'lk.city_s04': '1' }, false], [{ city: '0', city_s04: '1' }, {}, false], [{ city: '1' }, { 'lk.city_s04': '1' }, true], [{ city: '1', city_s04: '1' }, { 'lk.city_s04': '0' }, false], [{ city: '1', city_s04: '0' }, {}, false]]) {
  const A = await app({ hash: '#/stories/city-s04-e01/0/0', cfg, ls }); await A.go(); ok(!!A.$('#cmStage') === on, `S04 ${JSON.stringify({ cfg, ls })} → ${on}`);
}
{
  const A = await app({ hash: '#/stories', cfg: { city: '1', city_s04: '1' } }); await A.go(); ok(/24/.test(A.$('.cm-entry').textContent), 'lối vào đếm đủ tập hai seri');
  await A.go('#/stories/city'); ok(A.$$('.cm-ses [role=radio]').length === 2 && A.$('.cm-ses [aria-checked="true"]').textContent === 'The Last Envelope' && A.log.need.join() === 'city,city1', 'hai seri: nút chọn, mở S01 trước, chưa tải S04');
  { const B = await app({ hash: '#/stories/city-s02-e01/0/0', cfg: { city: '1', city_s02: '1' } }); await B.go(); ok(B.$('#cmStage img').src.includes('/city/s02/e01/c1-p01-') && B.log.need.join() === 'city,city2', 'S02: công tắc riêng, chỉ tải gói S02'); const D = await app({ hash: '#/stories/city-s02-e01/0/0', cfg: { city: '1', city_s04: '1' } }); await D.go(); ok(!D.$('#cmStage'), 'bật S04 không mở S02'); }
  { const B = await app({ hash: '#/stories/city-s10-e01/0/0', cfg: { city: '1', city_s10: '1' } }); await B.go(); ok(B.$('#cmStage img').src.includes('/city/s10/e01/c1-p01-') && B.log.need.join() === 'city,city10', 'S10: công tắc riêng, chỉ tải gói S10'); const D = await app({ hash: '#/stories/city-s10-e01/0/0', cfg: { city: '1', city_s04: '1' } }); await D.go(); ok(!D.$('#cmStage'), 'bật S04 không mở S10'); }
  { const B = await app({ hash: '#/stories/city-s05-e01/0/0', cfg: { city: '1', city_s05: '1' } }); await B.go(); ok(B.$('#cmStage img').src.includes('/city/s05/e01/c1-p01-') && B.log.need.join() === 'city,city5', 'S05: công tắc riêng, chỉ tải gói S05'); const D = await app({ hash: '#/stories/city-s05-e01/0/0', cfg: { city: '1', city_s04: '1' } }); await D.go(); ok(!D.$('#cmStage'), 'bật S04 không mở S05'); }
  { const B = await app({ hash: '#/stories/city-s03-e01/0/0', cfg: { city: '1', city_s03: '1' } }); await B.go(); ok(B.$('#cmStage img').src.includes('/city/s03/e01/c1-p01-') && B.log.need.join() === 'city,city3', 'S03: công tắc riêng, chỉ tải gói S03'); const D = await app({ hash: '#/stories/city-s03-e01/0/0', cfg: { city: '1', city_s04: '1' } }); await D.go(); ok(!D.$('#cmStage'), 'bật S04 không mở S03'); }
  { const B = await app({ hash: '#/stories/city-s08-e01/0/0', cfg: { city: '1', city_s08: '1' } }); await B.go(); ok(B.$('#cmStage img').src.includes('/city/s08/e01/c1-p01-') && B.log.need.join() === 'city,city8', 'S08: công tắc riêng, chỉ tải gói S08'); const D = await app({ hash: '#/stories/city-s08-e01/0/0', cfg: { city: '1', city_s04: '1' } }); await D.go(); ok(!D.$('#cmStage'), 'bật S04 không mở S08'); }
  { const B = await app({ hash: '#/stories/city-s09-e01/0/0', cfg: { city: '1', city_s09: '1' } }); await B.go(); ok(B.$('#cmStage img').src.includes('/city/s09/e01/c1-p01-') && B.log.need.join() === 'city,city9', 'S09: công tắc riêng, chỉ tải gói S09'); const D = await app({ hash: '#/stories/city-s09-e01/0/0', cfg: { city: '1', city_s04: '1' } }); await D.go(); ok(!D.$('#cmStage'), 'bật S04 không mở S09'); }
  { const B = await app({ hash: '#/stories/city-s06-e02/0/0', cfg: { city: '1', city_s06: '1' } }); await B.go(); ok(B.$('#cmStage img').src.includes('/city/s06/e02/c1-p01-') && B.log.need.join() === 'city,city6', 'S06: công tắc riêng, chỉ tải gói S06'); const D = await app({ hash: '#/stories/city-s06-e02/0/0', cfg: { city: '1', city_s06: '0' } }); await D.go(); ok(!D.$('#cmStage'), 'tắt S06 (city_s06=0) thì link sâu không mở'); }
  { const B = await app({ hash: '#/stories/city-s07-e02/0/0', cfg: { city: '1', city_s07: '1' } }); await B.go(); ok(B.$('#cmStage img').src.includes('/city/s07/e02/c1-p01-') && B.log.need.join() === 'city,city7', 'S07: công tắc riêng, chỉ tải gói S07'); const D = await app({ hash: '#/stories/city-s07-e02/0/0', cfg: { city: '1', city_s07: '0' } }); await D.go(); ok(!D.$('#cmStage'), 'tắt S07 (city_s07=0) thì link sâu không mở'); }
  A.$('.cm-ses [data-s="s04"]').click(); ok(A.w.location.hash === '#/stories/city/s04', 'bấm chọn seri → đổi địa chỉ'); await A.go();
  ok(A.log.need.includes('city4') && A.$$('.cm-ep').length === 12 && A.$('.st-ttl .muted').textContent === 'The Midnight Café' && A.$('.cm-ep').getAttribute('href').startsWith('#/stories/city-s04-e01/') && A.$('.cm-ep img').src.includes('/city/s04/e01/cover-'), 'danh sách S04: đúng 12 tập, bìa đúng thư mục');
  await A.go('#/stories/city-s04-e12/3/11'); ok(A.$('.cm-fig p').textContent === c.STORIES_CITY.find(x => x.id === 'city-s04-e12').chapters[3].sentences[11].text && A.$('#cmStage img').src.includes('/city/s04/e12/c4-p12-'), 'đọc S04: khung cuối đúng chữ, đúng ảnh');
  for (const id of ['city-s01-e01', 'city-s04-e01']) { // cả hai gói đã nạp: hết tập → tập kế CÙNG seri
    await A.go(`#/stories/${id}/3/12`); A.$('#cmQuiz').click(); for (const q of c.STORIES_CITY.find(x => x.id === id).chapters[3].quiz) { A.$$('.st-opt')[q.answer].click(); A.$('#stNext').click(); } await tick(40);
    ok(A.$('.st-sum-acts a.primary').getAttribute('href') === `#/stories/${id.replace('e01', 'e02')}/0`, id + ': tập tiếp theo cùng seri');
  }
  await A.go('#/stories/city'); ok(A.$('.st-ttl .muted').textContent === 'The Midnight Café', 'quay lại danh sách → về seri vừa đọc');
}
{
  const A = await app({ hash: '#/stories/city-s01-e01/0/0', cfg: { city: '1' } }); Object.defineProperty(A.w.navigator, 'connection', { value: { saveData: true } });
  await A.go(); ok(A.$('#cmStage img') && !A.pre.length, 'tiết kiệm dữ liệu → không đón trước');
}
ok(!/city|comic/.test(rd('web/sw.js').match(/const SHELL[\s\S]*?\];/)?.[0] || 'city'), 'SW không precache gói/ảnh truyện tranh');
// mp3 theo chương: nguồn lỗi → nguồn kế; hết nguồn → TTS cho MỌI khung sau (trước đây khung 2 trở đi đứng im)
{
  const A = await app({ hash: '#/stories/city-s01-e01/0/0', cfg: { city: '1' } }), au = []; A.w.UI.audioUrls = f => ['a', 'b'].map(h => `https://${h}.test/${f}.mp3`);
  A.w.Audio = function () { const o = { readyState: 0, currentTime: 0, error: null, loads: 0, plays: 0, load() { this.loads++; }, pause() {}, play() { this.plays++; return Promise.resolve(); } }; au.push(o); return o; };
  await A.w.App.need('city1'); const x = A.w.STORIES_CITY[0], mk = x.chapters[0].sentences.map((_, i) => i * 3); x.audio = { files: ['f1'], marks: [mk] };
  await A.go(); ok(!au.length, 'giọng đọc chỉ tải khi bấm Nghe');
  A.$('#cmPlay').click(); const o = au[0]; ok(o.src === 'https://a.test/f1.mp3' && o.loads === 1, 'bấm Nghe → tải nguồn chính ngay trong cú chạm (iOS)');
  o.onerror(); ok(o.src === 'https://b.test/f1.mp3' && !A.log.tts.length, 'nguồn chính lỗi → nguồn dự phòng'); o.readyState = 1; o.onloadedmetadata(); ok(o.plays === 1 && o.currentTime === 0, 'nguồn dự phòng phát');
  o.currentTime = 2.9; o.ontimeupdate(); await tick(560); ok(A.$('#cmN').textContent === '2/12' && o.plays === 2 && o.currentTime === 3 && au.length === 1, 'hết khung → lật và tua đúng mốc khung 2, vẫn một file');
  o.onerror(); ok(A.log.tts.length === 1 && A.log.tts[0][0] === x.chapters[0].sentences[1].text, 'mọi nguồn lỗi → TTS khung đang đọc');
  A.ends.at(-1)(); await tick(560); ok(A.$('#cmN').textContent === '3/12' && A.log.tts.length === 2, 'khung sau tiếp tục bằng TTS, không đứng im');
}
console.log(`✓ stories-city: ${n} kiểm tra (${all.length} tập · ${all.length * 48} khung, mỗi seri một gói, cờ/công tắc khẩn, e2e chọn tập → đọc → quiz)`); process.exit(0);
