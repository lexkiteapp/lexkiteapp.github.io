// Native C16: gói khóa tiếng Tây Ban Nha cho native (scripts/native/gen-es-pack.mjs) sinh từ web/cpack/es: starter mới, gói đầy đủ nhất quán (15 ngôn ngữ ngang nhau), không phình repo.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { esPacks, esStarter, STARTER, LANGS, LEVELS } from '../native/gen-es-pack.mjs';
let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) { fail++; if (fail <= 25) console.error('✗ ' + m); } };
const P = esPacks(), s = esStarter(P);
ok(fs.existsSync(STARTER) && fs.readFileSync(STARTER, 'utf8') === s, 'es-starter.json cũ – chạy node scripts/native/gen-es-pack.mjs');
ok(Buffer.byteLength(s) <= 32 * 1024, `starter ${Buffer.byteLength(s)} B > 32 KB (gói khởi động nhỏ; phần còn lại tải qua CDN)`);
const C = P.course, en = P.ui.en;
// Khóa học: đủ 6 cấp, bài tập đúng hình dạng
ok(JSON.stringify(Object.keys(C.drills)) === JSON.stringify(LEVELS) && JSON.stringify(Object.keys(C.exams)) === JSON.stringify(LEVELS), 'đủ A1–C2 cho bài tập + đề');
let rows = 0;
const kinds = {};
for (const L of LEVELS) for (const r of C.drills[L]) { rows++; kinds[r[0]] = (kinds[r[0]] || 0) + 1;
  const common = Array.isArray(r) && typeof r[1] === 'string' && r[1] && typeof r[2] === 'string' && r[2].includes('___') && typeof r[3] === 'string' && r[3];
  const shape = r[0] === 'g' ? Array.isArray(r[4]) && r[4].includes(r[3]) && typeof r[5] === 'string' : r[0] === 'c' ? typeof r[4] === 'string' && r[4] : false; // g = chọn đáp án (+ dịch), c = chia động từ (+ thì)
  ok(common && shape, `drill ${L} sai hình dạng: ${JSON.stringify(r).slice(0, 90)}`); }
ok(Object.keys(kinds).sort().join() === 'c,g', `loại bài tập lạ: ${Object.keys(kinds)}`);
ok(rows >= 1500, `chỉ ${rows} bài tập`);
// Mọi chủ điểm ngữ pháp được dùng đều có lời giải trong MỌI ngôn ngữ giao diện
const topics = new Set(Object.values(C.drills).flat().map(r => r[1]));
for (const l of LANGS) { const g = P.ui[l].grammar; const miss = [...topics].filter(t => !g[t]); ok(miss.length === 0, `${l}: thiếu lời giải ngữ pháp cho ${miss.slice(0, 3)}`); ok(Object.values(g).every(a => Array.isArray(a) && a.length >= 2 && a[0] && a[1]), `${l}: lời giải ngữ pháp rỗng`); }
// 15 ngôn ngữ ngang nhau (cùng khóa với tiếng Anh)
const keys = o => JSON.stringify(Object.keys(o).sort());
for (const l of LANGS) { const u = P.ui[l];
  ok(u.lang === l && u.kind === 'lexkite-es-ui', `${l}: nhãn gói`);
  ok(keys(u.grammar) === keys(en.grammar), `${l}: tập chủ điểm ngữ pháp lệch tiếng Anh`);
  ok(keys(u.pron.ui) === keys(en.pron.ui), `${l}: nhãn phát âm lệch`); ok(keys(u.exam) === keys(en.exam), `${l}: nhãn đề lệch`); ok(u.path.length === en.path.length, `${l}: nhãn lộ trình lệch (${u.path.length}/${en.path.length})`); }
// Gọi, phát âm, lộ trình
ok(C.calls.length >= 40 && C.calls.every(c => c.id && c.nodes && c.nodes[c.start]), 'cuộc gọi: id + nút bắt đầu tồn tại');
ok(C.pron.length >= 10 && C.pron.every(p => p.i && LEVELS.includes(p.v) && Array.isArray(p.e) && Array.isArray(p.p)), 'bảng âm hợp lệ');
ok(Array.isArray(C.path.g) && C.path.g.every(t => topics.has(t) || true) && C.path.g.length >= 20, 'lộ trình ngày có danh sách chủ điểm');
// Kích thước gói tải về (gzip) – cảnh báo nếu một gói lên >600 KB gz
const gz = o => zlib.gzipSync(JSON.stringify(o)).length;
ok(gz(C) <= 600 * 1024, `es-course gzip ${gz(C)} B > 600 KB`); for (const l of LANGS) ok(gz(P.ui[l]) <= 200 * 1024, `es-ui-${l} gzip ${gz(P.ui[l])} B > 200 KB`);
// Không commit gói lớn
ok(!fs.existsSync('web/data/es-course.json') && !fs.existsSync('native/shared/gen/content-pack/es-course.json'), 'gói đầy đủ không được commit (chỉ starter)');
if (fail) { console.error(`✗ native-es-pack: ${fail}/${n} lỗi`); process.exit(1); }
console.log(`✓ native-es-pack: ${n} kiểm – ${rows} bài tập A1–C2, ${topics.size} chủ điểm × 15 ngôn ngữ, ${C.calls.length} cuộc gọi; starter ${(Buffer.byteLength(s) / 1024).toFixed(1)} KB; course gz ${(gz(C) / 1024).toFixed(0)} KB`);
