// Máy nạp từ vựng ngôn ngữ đích (scripts/muse/ingest-lang-words.mjs): luật cấu trúc từng mục + loại trùng lõi/seed/hàng chờ + chỉ nhận tệp từ vựng của gói. Không mạng, không ghi vào kho.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { checkWord, run } from '../muse/ingest-lang-words.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('✗ ' + m); } };
const de = { word: 'Schlafzimmer', pos: 'n', level: 'A2', gender: 'n', gl: { en: 'bedroom' }, ex: { de: 'Das Schlafzimmer ist klein, aber sehr hell.', en: 'The bedroom is small but very bright.' } };
ok(checkWord(de, 'de').length === 0, 'de: mục đúng phải đạt');
ok(checkWord({ ...de, pos: 'xx' }, 'de').some(e => /pos sai/.test(e)), 'bắt pos sai');
ok(checkWord({ ...de, word: 'schlafzimmer' }, 'de').some(e => /viết hoa/.test(e)), 'de: danh từ phải viết hoa');
ok(checkWord({ ...de, ex: { de: 'Das Zimmer ist klein', en: 'x.' } }, 'de').some(e => /dấu kết câu/.test(e)), 'bắt ví dụ thiếu dấu kết câu');
ok(checkWord({ ...de, gl: {} }, 'de').some(e => /thiếu nghĩa en/.test(e)), 'bắt thiếu nghĩa en');
ok(checkWord({ ...de, level: 'D9' }, 'de').some(e => /cấp sai/.test(e)), 'bắt cấp sai');
ok(checkWord({ word: '二', pos: 'num', pinyin: 'èr', gl: 'two', ex: '我家住在二楼。', exEn: 'My family lives on the second floor.', cefr: 'A1' }, 'zh').length === 0, 'zh: dạng phẳng đạt');
ok(checkWord({ word: '二', pos: 'num', gl: 'two', ex: '我家住在二楼。', exEn: 'x.' }, 'zh').some(e => /pinyin/.test(e)), 'zh: bắt thiếu pinyin');
ok(checkWord({ word: '双', pos: 'measure', pinyin: 'shuāng', gl: 'pair', ex: '我买了一双鞋。', exEn: 'I bought a pair of shoes.' }, 'zh').length === 0, 'zh: nhận loại measure');
ok(checkWord({ word: '洗濯物', pos: 'noun', kana: 'せんたくもの', level: 'B1', gl: { en: 'laundry', vi: 'đồ giặt' }, ex: { ja: '洗濯物が乾きにくいです。', en: 'Laundry is hard to dry.', vi: 'Đồ giặt khó khô.' } }, 'ja').length === 0, 'ja: dạng lồng đạt');
ok(checkWord({ word: 'fahren', pos: 'v', gl: { en: 'drive' }, ex: { de: 'Er fährt jeden Tag zur Arbeit.', en: 'He drives to work every day.' } }, 'de').length === 0, 'de: động từ biến đổi (fahren→fährt) đạt qua so tiền tố bỏ dấu');
// run(): gói giả ghi vào TMPDIR, chỉ kiểm (không --write)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lw-')); fs.mkdirSync(path.join(tmp, 'vao'));
const koPend = JSON.parse(fs.readFileSync('content/target/ko/muse-pending/ko-tu-vung.json', 'utf8')).words[0];
fs.writeFileSync(path.join(tmp, 'vao', 'tu-ko-1.json'), JSON.stringify({ v: 1, tl: 'ko', words: [koPend, { ...koPend, word: '아무거나', pos: 'noun', gl: { en: 'anything' }, ex: { ko: '아무거나 괜찮아요.', en: 'Anything is fine.' } }, { word: 'x', pos: 'bad' }] }));
fs.writeFileSync(path.join(tmp, 'vao', 'calls.json'), '{"not":"words"}');
const lines = []; const log = console.log; console.log = x => lines.push(x); let rc; try { rc = run(['ko', tmp]); } finally { console.log = log; }
const r = JSON.parse(lines[0]); ok(rc === 0 && r.items === 3 && r.ok === 1 && r.dupHave === 1 && r.bad === 1, 'run: 3 mục → 1 nhận, 1 trùng hàng chờ, 1 lỗi; bỏ calls.json: ' + lines[0]);
console.log = () => {}; let rs; try { rs = run(['ko', tmp, '--strict']); } finally { console.log = log; } ok(rs === 1, 'run --strict: có mục lỗi → mã 1');
if (bad) process.exit(1); console.log('✓ muse-lang-words: máy nạp từ vựng đích');
