// 🎬 Video bài học trên web (docs/VIDEO-SCALE-PLAN.md §10): schema manifest + xếp hạng + chọn clip + phụ đề + câu đố + gắn thẻ.
//   node scripts/test/video-web.mjs [--schema-only]
import fs from 'node:fs'; import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { validateManifest, eligible, webScore, sentences, enCues, vtt, wordsOf, wordTokens, validateWords, wordsFailed, wordsPending, WORDS_QA, CAPTIONS_DIR, quizFor, tagLesson, titleOf, slugOf, blogMatch, MANIFEST, readJSON, assetVerdict, verifyAssets } from '../lib/video-web.mjs';
import { appSrc } from './lib/app-src.mjs';
const require = createRequire(import.meta.url);
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.error('✗ ' + m); } };

// 1) manifest thật
const man = readJSON(MANIFEST); ok(man, `${MANIFEST} đọc được`);
const e0 = validateManifest(man); ok(!e0.length, 'manifest hợp lệ: ' + e0.join('; '));
if (process.argv.includes('--schema-only')) { console.log(fail ? `✗ video-web schema: ${fail} lỗi` : `✓ video-web schema: ${man.items.length} clip`); process.exit(fail ? 1 : 0); }

// 2) schema: mẫu đúng qua, mẫu sai bị bắt
const good = { id: 'news_bank_three_15d51e', slug: 'at-the-bank-15d51e', title: 'At the bank', template: 'three', series: 'MONEY ENGLISH', point: 'bank phrases',
  tags: { lex: ['withdraw#v'], words: ['withdraw'], grammar: [], situation: 'bank', cefr: 'B1', exam: 'toeic', skill: 'speaking' }, duration: 21.7,
  src: 'https://media.lexkite.com/video/news_bank_three_15d51e/v-0123abcd.mp4', poster: 'https://media.lexkite.com/video/news_bank_three_15d51e/p-0123abcd.webp',
  vtt_en: 'https://media.lexkite.com/video/news_bank_three_15d51e/en-0123abcd.vtt',
  quiz: { q: 'Which?', options: ['a', 'b'], answer: 1 }, score: 95, test: false };
ok(!validateManifest({ version: 1, items: [good] }).length, 'mẫu manifest đúng phải hợp lệ');
for (const [k, v] of [['score', 80], ['template', 'scene'], ['src', 'http://evil.example/x.mp4'], ['test', 'no'], ['quiz', { q: 'x', options: ['a'], answer: 3 }], ['vtt', { vi: 'https://media.lexkite.com/video/x_123456/vi-0123abcd.vtt' }], ['vtt_en', 'https://evil.example/en.vtt']])
  ok(validateManifest({ version: 1, items: [{ ...good, [k]: v }] }).length > 0, `schema phải bắt lỗi ${k}`);
ok(validateManifest({ version: 1, items: [good, good] }).some(x => /trùng/.test(x)), 'schema bắt id trùng');
// 2b) video nhúng bài học (embeds): 4:5 + 16:9, mp4/jpg/vtt trên media.lexkite.com, mẫu thử phải test: true
const emb = (man.embeds || []); ok(emb.length && emb.every(e => e.test === true), 'embeds: có mẫu và CHƯA duyệt → test: true');
const ge = JSON.parse(JSON.stringify(emb[0] || {}));
for (const [k, f] of [['w', r => { r.sq45.w = 1080; r.sq45.h = 1920; }], ['src', r => { r.wide.src = 'https://evil.example/a.mp4'; }], ['poster', r => { r.sq45.poster = r.sq45.poster.replace('.jpg', '.png'); }], ['fmt', r => { r.short = r.wide; }]]) {
  const b = JSON.parse(JSON.stringify(ge)); f(b.renditions); ok(validateManifest({ version: 1, items: [], embeds: [b] }).length > 0, `embeds phải bắt lỗi ${k}`);
}

// 3) chọn clip: bản tin + QA ≥ 90 + duyệt/mẫu thử; diễn cảnh cũ & bị loại không vào
const qa = (o = {}) => ({ status: 'pass', result: 'ALL PASS', fail: 0, lipsync_ms: 40, cps_max: 15, ...o });
const idx = [
  { id: 'a', lesson: 'news_a_three_aaaaaa', scene: 'news', qa: qa(), created: '2026-10-22' },
  { id: 'a0', lesson: 'news_a_three_aaaaaa', scene: 'news', qa: qa(), created: '2026-10-20' },
  { id: 'b', lesson: 'news_b_fix_bbbbbb', scene: 'news', qa: qa({ fail: 2 }) },
  { id: 'c', lesson: 'cafe_tpl_choose', scene: 'cafe', qa: qa() },
  { id: 'd', lesson: 'news_d_ab_dddddd', scene: 'news', qa: qa(), rejected: true },
  { id: 'e', lesson: 'news_e_ways_eeeeee', scene: 'news', qa: qa({ lipsync_ms: 120, cps_max: 20 }) },
  { id: 'f', lesson: 'news_f_pov_ffffff', scene: 'news', qa: qa() },
];
const el = eligible(idx, { approved: ['news_a_three_aaaaaa', 'cafe_tpl_choose', 'news_d_ab_dddddd', 'news_e_ways_eeeeee', 'news_b_fix_bbbbbb'], test: ['news_f_pov_ffffff'] });
ok(el.map(x => x.lesson).sort().join() === 'news_a_three_aaaaaa,news_e_ways_eeeeee,news_f_pov_ffffff', 'eligible: ' + el.map(x => x.lesson));
ok(el.find(x => x.lesson === 'news_a_three_aaaaaa').id === 'a', 'eligible lấy bản dựng mới nhất');
ok(el.find(x => x.lesson === 'news_f_pov_ffffff').test === true && el.find(x => x.lesson === 'news_a_three_aaaaaa').test === false, 'cờ test');
ok(webScore(qa()) === 100 && webScore(qa({ fail: 1 })) === 90 && webScore({ status: 'fail' }) === 0, 'webScore');

// 4) xếp hạng: khớp thẻ × trình độ × chưa xem × đa dạng; không 2 clip liền nhau cùng template/series
const R = require('../../web/js/lib/video-rank.js');
const mk = (id, template, series, tags) => ({ id, template, series, tags: { lex: [], words: [], grammar: [], situation: '', cefr: 'B1', exam: '', skill: '', ...tags } });
const items = [
  mk('t1', 'three', 'MONEY', { words: ['withdraw', 'fee'], situation: 'bank' }), mk('t2', 'three', 'MONEY', { words: ['withdraw'] }),
  mk('f1', 'fix', 'GRAMMAR FIX', { grammar: ['reported-speech'], words: ['tell'] }), mk('a1', 'ab', 'QUIZ', { cefr: 'A1' }), mk('w1', 'ways', 'POLITE', { cefr: 'C2', words: ['withdraw'] }),
];
let r = R.rank(items, { words: ['withdraw'], level: 'B1' });
ok(r[0].it.id === 't1' || r[0].it.id === 't2', 'khớp từ + đúng trình độ lên đầu: ' + r.map(x => x.it.id));
ok(r.findIndex(x => x.it.id === 'w1') > 0 && R.score(items[4], { words: ['withdraw'], level: 'B1' }) < R.score(items[0], { words: ['withdraw'], level: 'B1' }), 'C2 xa trình độ B1 bị giảm');
for (let i = 1; i < r.length; i++) ok(r[i].it.template !== r[i - 1].it.template || r.slice(i).every(x => x.it.template === r[i - 1].it.template), `không 2 clip liền nhau cùng template (${r.map(x => x.it.template)})`);
r = R.rank(items, { words: ['withdraw'], level: 'B1', seen: { t1: 1, t2: 1 } }); ok(r[0].it.id === 'w1', 'clip chưa xem được ưu tiên: ' + r.map(x => x.it.id));
r = R.rank(items, { grammar: ['reported-speech'], strict: true }); ok(r.length === 1 && r[0].it.id === 'f1', 'strict: chỉ clip khớp chủ điểm ngữ pháp');
r = R.rank(items, { prev: { id: 't1', template: 'three', series: 'MONEY' }, exclude: 't1' }); ok(r[0].it.template !== 'three' && !r.some(x => x.it.id === 't1'), '"video tiếp theo" khác template + bỏ clip vừa xem');
ok(R.rank([], {}).length === 0, 'rỗng');

// 5) phụ đề: câu theo mốc từ, cắt cụm ≤ 42 ký tự, VTT hợp lệ
const text = { n_x_1: 'Could I get some extra towels for the room, please, before dinner tonight?', n_x_2: 'Of course.' };
const tl = { shots: [{ t0: 0, lines: [{ id: 'n_x_1', words: text.n_x_1.split(' ').map((w, i) => [1 + i * 0.3, 1.25 + i * 0.3, 0]) }] }, { t0: 6, lines: [{ id: 'n_x_2', at: 0.2 }] }] };
const ss = sentences(tl, text); ok(ss.length === 2 && ss[0].s === 1 && ss[1].s === 6.2 && ss[0].e < ss[1].s, 'sentences: ' + JSON.stringify(ss.map(x => [x.s, x.e])));
const cs = enCues(ss); ok(cs.length >= 3 && cs.every(c => c.text.length <= 42 && c.e > c.s), 'enCues ≤ 42 ký tự');
const v = vtt(cs); ok(/^WEBVTT\n\n1\n00:00:01\.000 --> /.test(v) && !/-->.*-->/.test(v.split('\n').find(l => l.includes('-->'))) , 'vtt');

// 5b) timing từ (CU1): words.json = [{w,s,e}] ms, khớp token transcript; cổng đo lệch ở caption_words_qa.py (CI)
const text2 = { n_x_1: text.n_x_1, n_x_2: 'Of course, sir.' };
const tl2 = { shots: [{ t0: 0, lines: [{ id: 'n_x_1', words: text.n_x_1.split(' ').map((w, i) => [1 + i * 0.3, 1.25 + i * 0.3, 0]) }] }, { t0: 6, lines: [{ id: 'n_x_2', words: [[6.2, 6.5, 0], [6.55, 6.9, 0], [7, 7.3, 0]] }] }] };
const s2 = sentences(tl2, text2), wd = wordsOf(s2), tok = s2.flatMap(x => wordTokens(x.text));
ok(wd && wd.length === tok.length && wd[0].w === 'Could' && wd[0].s === 1000 && wd.at(-1).w === 'sir.', 'wordsOf: ' + JSON.stringify(wd && wd.slice(-2)));
ok(!validateWords(wd, tok, 8).length, 'validateWords: mẫu đúng hợp lệ: ' + validateWords(wd, tok, 8));
ok(wordsOf(ss) === null, 'wordsOf: thiếu mốc từ ở một câu → null (không karaoke)');
const mut = f => { const b = JSON.parse(JSON.stringify(wd)); f(b); return validateWords(b, tok, 8); };
ok(mut(b => { b[3].s = b[2].s - 10; }).some(x => /đơn điệu|chồng/.test(x)), 'validateWords bắt không đơn điệu');
ok(mut(b => { b[2].e = b[3].s + 50; }).some(x => /chồng/.test(x)), 'validateWords bắt từ chồng nhau');
ok(mut(b => { b.at(-1).e = 9000; }).some(x => /vượt thời lượng/.test(x)), 'validateWords bắt vượt thời lượng');
ok(mut(b => { b.pop(); }).some(x => /≠/.test(x)), 'validateWords bắt thiếu token');
ok(mut(b => { b[1].w = 'extra'; }).some(x => /token/.test(x)), 'validateWords bắt sai chữ');
ok(mut(b => { b[0].s = 1.5; }).some(x => /số nguyên/.test(x)), 'validateWords bắt mốc không phải số nguyên ms');
ok(validateManifest({ version: 1, items: [{ ...good, words_en: 'https://media.lexkite.com/video/news_bank_three_15d51e/words-0123abcd.json' }] }).length === 0, 'manifest nhận words_en hợp lệ');
ok(validateManifest({ version: 1, items: [{ ...good, words_en: 'https://evil.example/words.json' }] }).length > 0, 'manifest bắt words_en lạ');
ok(wordsFailed({ a: { rev: 'r1', ok: false } }, 'a', 'r1') && !wordsFailed({ a: { rev: 'r1', ok: false } }, 'a', 'r2') && !wordsFailed({ a: { rev: 'r1', ok: true } }, 'a', 'r1'), 'sổ cổng: chỉ bản dựng ĐÚNG rev và ok=false bị loại');
ok(wordsPending({}, 'a', 'r1') && wordsPending({ a: { rev: 'r0', ok: true } }, 'a', 'r1') && !wordsPending({ a: { rev: 'r1', ok: false } }, 'a', 'r1'), 'sổ cổng: chưa đo / đổi rev → dựng lại; đã đo (kể cả đỏ) → không dựng lại mỗi ngày');
const led = readJSON(WORDS_QA, {}); ok(Object.values(led).every(e => typeof e.rev === 'string' && typeof e.ok === 'boolean'), 'sổ words-qa.json đúng dạng');
for (const f of fs.existsSync(CAPTIONS_DIR) ? fs.readdirSync(CAPTIONS_DIR).filter(f => /\.words\.json$/.test(f)) : []) {   // tệp thật đã vào kho: khớp transcript + thời lượng, và sổ ghi ok
  const id = f.replace(/\.words\.json$/, ''), cap = readJSON(`${CAPTIONS_DIR}/${id}.json`), it = man.items.find(x => x.id === id);
  ok(cap && it, `${f}: thiếu captions/${id}.json hoặc mục manifest`); if (!cap || !it) continue;
  const e = validateWords(readJSON(`${CAPTIONS_DIR}/${f}`), cap.transcript.flatMap(x => wordTokens(x.text)), it.duration); ok(!e.length, `${f}: ${e.join('; ')}`);
  ok(led[id] && led[id].ok === true, `${f}: sổ words-qa.json phải ghi ok cho ${id}`);
}
const py = spawnSync('python3', ['scripts/video/caption_words_qa.py', '--self-test'], { encoding: 'utf8' });
if (py.error) console.log('⚠ video-web: không có python3 – bỏ qua self-test cổng timing từ'); else ok(py.status === 0, 'caption_words_qa.py --self-test (lệch 300 ms phải làm cổng đỏ): ' + (py.stdout + py.stderr).slice(-300));

// 6) câu đố + thẻ trên kịch bản thật (content/video/cine/news)
const lines = Object.fromEntries((readJSON('content/video/cine/news/lines.json', {}).lines || []).map(l => [l.id, l.text]));
const pool = Object.entries(lines).filter(([k, x]) => /_2$/.test(k) && !/:|^Option|\?$/i.test(x)).map(([, x]) => x);
const files = fs.readdirSync('content/video/cine/news').filter(f => /^news_.*\.json$/.test(f));
let quizzes = 0;
for (const f of files) {
  const L = readJSON('content/video/cine/news/' + f), q = quizFor(L, lines, pool);
  if (q) { quizzes++; ok(q.options.length >= 2 && q.options[q.answer] && new Set(q.options).size === q.options.length, `quiz ${L.id}: ${JSON.stringify(q)}`); }
  ok(/^[a-z0-9-]+-[0-9a-f]{6}$/.test(slugOf(L)) && titleOf(L).length > 3, `slug/title ${L.id}`);
}
ok(quizzes >= files.length * 0.8, `câu đố cho ≥ 80 % kịch bản (${quizzes}/${files.length})`);
const bank = readJSON('content/video/cine/news/news_bank_three_15d51e.json');
const tg = tagLesson(bank, lines, { 'withdraw#v': { w: 'withdraw' }, 'fee#n': { w: 'fee' }, 'open an account#phr': { w: 'open an account' }, 'the#det': { w: 'the' } }, ['modals-ability-permission']);
ok(tg.words.includes('withdraw') && tg.words.includes('fee') && tg.lex.includes('open an account#phr') && !tg.words.includes('the'), 'tagLesson từ: ' + tg.words);
ok(tg.situation === 'bank' && tg.cefr === 'B1' && tg.exam === 'toeic' && tg.skill === 'speaking' && tg.grammar.includes('modals-ability-permission'), 'tagLesson thẻ: ' + JSON.stringify(tg));
const fix = readJSON('content/video/cine/news/news_bookstore_fix_a59145.json'), qf = quizFor(fix, lines, pool);
ok(qf && qf.options[qf.answer] === "I'm looking for a book.", 'quiz fix chọn câu đúng');
const tf = tagLesson(fix, lines, { 'like#v': { w: 'like' }, 'book#n': { w: 'book' } }, []);
ok(!tf.words.includes('like') && !tf.grammar.includes('reported-speech'), 'thẻ không lấy từ phổ thông / lời dẫn "people say": ' + JSON.stringify(tf));

// 7) blog: mẫu thử không bao giờ vào bài; clip thật khớp thẻ thì vào
const post = { lang: 'en', title: 'Bank English: how to withdraw cash and avoid a fee', tags: ['bank'], category: 'giao-tiep' };
ok(!blogMatch(post, [{ ...good, test: true }]), 'blog bỏ mẫu thử');
ok(blogMatch(post, [{ ...good, tags: { ...good.tags, words: ['withdraw', 'fee'] } }]), 'blog khớp clip thật');

// 8) nối dây: gói tải lười + i18n nhóm lười + chỗ đặt
const app = appSrc(), sh = fs.readFileSync('scripts/build-i18n.sh', 'utf8');
ok(/lvideo: \['js\/i18n\/en\/lvideo\.js', 'js\/lib\/video-rank\.js', 'js\/lesson-video\.js'\]/.test(fs.readFileSync('web/js/bundles.js', 'utf8')), 'BUNDLES.lvideo');
ok(/^LAZY="[^"]*\blvideo\b/m.test(sh), 'LAZY có lvideo');
for (const f of ['web/js/wordcard.js', 'web/js/grammar.js', 'web/js/path-day.js']) ok(/lv-slot/.test(fs.readFileSync(f, 'utf8')) && /App\.(need|lazy)\('lvideo'\)/.test(fs.readFileSync(f, 'utf8')), 'chỗ đặt video: ' + f);
ok(/blogVideoBox\(p, VIDEOS, esc\)/.test(fs.readFileSync('scripts/build-blog.mjs', 'utf8')), 'mẫu blog có khối video');

// 9) verify sau publish (1/11: trang /video/ tải poster/VTT khác nguồn – tài nguyên phải 200/206 + CORS; CDN 429/5xx = chưa kiểm được, không phải ok)
ok(assetVerdict(200, '*') === 'ok' && assetVerdict(206, '*') === 'ok' && assetVerdict(200, 'https://lexkite.com') === 'ok', 'assetVerdict ok');
ok(assetVerdict(404, '*') === 'missing' && assetVerdict(403, null) === 'missing', 'assetVerdict thiếu file');
ok(assetVerdict(200, null) === 'nocors' && assetVerdict(200, 'https://evil.example') === 'nocors', 'assetVerdict thiếu CORS');
ok(['down', 'down', 'down', 'down'].join() === [429, 503, 0, 520].map(s => assetVerdict(s, null)).join(), 'assetVerdict 429/5xx/mất kết nối = down');
{
  const H = acao => ({ get: k => (k === 'access-control-allow-origin' ? acao : null) });
  const table = { [good.src]: [200, '*'], [good.poster]: [404, '*'], [good.vtt_en]: [200, null] };
  const r = await verifyAssets([good], { fetchImpl: async u => ({ status: table[u][0], headers: H(table[u][1]) }), tries: 1, waitMs: 0 });
  ok(r.bad.map(x => x.verdict).join() === 'missing,nocors' && !r.down.length, 'verifyAssets bắt poster 404 + VTT thiếu CORS: ' + JSON.stringify(r));
  let n = 0; const flaky = await verifyAssets([good], { fetchImpl: async () => (++n <= 1 ? { status: 429, headers: H(null) } : { status: 200, headers: H('*') }), tries: 2, waitMs: 0 });
  ok(!flaky.bad.length && !flaky.down.length, 'verifyAssets thử lại khi 429 rồi ok');
  const dn = await verifyAssets([good], { fetchImpl: async () => ({ status: 429, headers: H(null) }), tries: 2, waitMs: 0 });
  ok(dn.down.length === 3 && !dn.bad.length, 'verifyAssets CDN hết hạn mức → down (hoãn), không phải ok');
}

console.log(fail ? `✗ video-web: ${fail} lỗi` : `✓ video-web: schema, chọn clip, xếp hạng, phụ đề, câu đố (${quizzes}/${files.length}), thẻ, blog, nối dây`);
process.exit(fail ? 1 : 0);
