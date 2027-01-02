// Gói Muse chữ từ vựng de/zh/fi (scripts/muse/ingest-lang-words.mjs) + cổng đo khoảng cách (scripts/target/gap.mjs): kiểm từng loại lỗi, khử trùng, "lỗi ⇒ không ghi", ghi đúng chỗ, SCORE.md thật parse được.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { wordErrors, ingest } from '../muse/ingest-lang-words.mjs'; import { parseGap, pending } from '../target/gap.mjs';
const de = { word: 'Fahrrad', pos: 'n', gender: 'n', plural: 'Fahrräder', level: 'A2', gl: { en: 'bicycle' }, ex: { de: 'Mein Fahrrad steht vor dem Haus.', en: 'My bicycle is in front of the house.' } };
const zh = { word: '图书馆', pos: 'noun', pinyin: 'túshūguǎn', gl: 'library', ex: '我们在图书馆看书。', exEn: 'We read books in the library.', cefr: 'A2', topic: 'places' };
const fi = { word: 'kirjasto', pos: 'noun', gl: 'library', ex: 'Menen kirjastoon lukemaan.', exEn: 'I am going to the library to read.', cefr: 'A2', topic: 'places' };
assert.deepEqual(wordErrors('de', de), []); assert.deepEqual(wordErrors('zh', zh), []); assert.deepEqual(wordErrors('fi', fi), []);
const has = (tl, w, re) => assert.ok(wordErrors(tl, w).some(m => re.test(m)), `${tl} ${JSON.stringify(w).slice(0, 60)} ⇒ ${re}`);
has('de', { ...de, gender: 'x' }, /gender/); has('de', { ...de, word: 'fahrrad' }, /viết hoa/); has('de', { ...de, plural: '' }, /plural/); has('de', { ...de, pos: 'v', word: 'fahren' }, /verb\.praes3/);
assert.deepEqual(wordErrors('de', { ...de, pos: 'v', word: 'sich freuen', verb: { praes3: 'freut sich', perfekt: 'hat sich gefreut' } }), []);
has('de', { ...de, gl: { en: 'Fahrrad của tôi' } }, /nghĩa EN/); has('de', { ...de, ex: { de: 'Kurz', en: 'x' } }, /ví dụ de/); has('de', { ...de, level: 'Z9' }, /cấp/); has('de', { ...de, word: 'Fahr rad' }, /khoảng trắng/);
has('zh', { ...zh, pinyin: '图书馆' }, /pinyin/); has('zh', { ...zh, word: 'library' }, /chữ Hán/); has('zh', { ...zh, ex: '我们在学校看书。' }, /chứa đúng từ/); has('zh', { ...zh, topic: '' }, /topic/);
has('fi', { ...fi, ex: 'Menen kirjastoon lukemaan' }, /ví dụ fi/); has('fi', { ...fi, word: '图书馆' }, /Latinh/); has('fi', { ...fi, exEn: 'Tôi đi thư viện đọc sách.' }, /ví dụ EN/);

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mlw-')), W = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o)); };
W(path.join(root, 'content/target/zh/seed.json'), { words: [{ word: '学校' }] }); W(path.join(root, 'content/target/zh/muse-pending/zh-tu-vung.json'), { words: [{ word: '老师' }] });
const src = path.join(root, 'in.json'), dst = path.join(root, 'content/target/zh/muse-pending/zh-tu-vung-2.json');
W(src, { words: [zh, { ...zh, word: '学校', ex: '我在学校学习。' }, { ...zh, word: '图书馆' }, { ...zh, word: '老师', ex: '老师在教室里。' }] });
let r = ingest('zh', src, { root, apply: true }); assert.equal(r.n, 4); assert.ok(r.errs.some(e => /学校.*đã có trong kho/.test(e)) && r.errs.some(e => /trùng trong tệp/.test(e)) && r.errs.some(e => /老师.*đã có/.test(e)), r.errs.join('|')); assert.ok(!fs.existsSync(dst), 'lỗi ⇒ không ghi');
W(src, [zh, { ...zh, word: '医院', ex: '他在医院工作。', pinyin: 'yīyuàn' }]); r = ingest('zh', src, { root }); assert.deepEqual(r.errs, []); assert.ok(!fs.existsSync(dst), 'chạy thử không ghi');
r = ingest('zh', src, { root, apply: true }); assert.ok(fs.existsSync(dst)); const o = JSON.parse(fs.readFileSync(dst, 'utf8')); assert.equal(o.status, 'cho-dich'); assert.equal(o.words.length, 2); assert.deepEqual(pending('zh', root), { coreUnreviewed: 0, museWaiting: 3 });
assert.ok(ingest('zh', path.join(root, 'khong-co.json'), { root }).errs[0].includes('không đọc được')); fs.rmSync(root, { recursive: true, force: true });

// cổng đo trên SCORE.md thật: 3 ngôn ngữ đều có đủ 7 thành phần; mất điểm lớn nhất của de/zh/fi là kho từ
const md = fs.readFileSync('content/pipeline/SCORE.md', 'utf8');
for (const tl of ['de', 'zh', 'fi']) { const g = parseGap(md, tl); assert.equal(g.length, 7, tl); assert.ok(g.every(x => x.std > 0 && x.lost >= 0)); assert.equal([...g].sort((a, b) => b.lost - a.lost)[0].name.slice(0, 7), 'từ qua '); }
assert.equal(parseGap(md, 'xx'), null);
console.log('✓ muse-lang-words');
