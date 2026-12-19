#!/usr/bin/env node
// Gói MUSE CHỮ đợt 18 – làm giàu trang từ EN (content/dict/enrich/en-b29NN.json): ghi chú dùng từ + collocation + 2–3 ví dụ cho từ NGSL/AWL còn thiếu.
// Dùng: node scripts/muse/pack-enrich.mjs <thư-mục-ra> [n=300]  → <ra>/MUSE-CHU_d18_enrich-en_<n>.zip (BRIEF.md + queue/part-NN.json ×50 từ + VI-DU-MAU.json).
// Nạp lại: node scripts/muse/ingest-enrich.mjs <zip|thư-mục> [--write]. Test thuần: scripts/test/muse-enrich-pack.mjs. Quy trình: docs/SEO-DICT-PAGES.md §11.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';

export const PART = 50, NOTE = [45, 110], EX = [25, 170], LISTS = ['ngsl', 'ngsl2', 'ngsl3', 'awl', 'nawl'];

/** Tập từ NGSL/AWL (viết thường) từ web/cpack/lib/<list>.js: mỗi dòng dữ liệu bắt đầu bằng ['từ', '/ipa/' … */
export function listWords(root = '.') {
  const s = new Map();
  for (const l of LISTS) { const f = path.join(root, `web/cpack/lib/${l}.js`); if (!fs.existsSync(f)) continue;
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/^\['([^'\\]+)',\s*'\//gm)) s.set(m[1].toLowerCase(), l.startsWith('ngsl') ? 'NGSL' : 'AWL'); }
  return s;
}
/** Ưu tiên từ thuộc NGSL/AWL (giữ thứ tự hàng đợi GSC trong từng nhóm), bỏ từ nhiều từ ghép dài, lấy n. */
export function pick(queue, lists, n) {
  const tag = q => ({ ...q, list: lists.get(String(q.word).toLowerCase()) || null });
  const all = queue.filter(q => q && q.word && !/\s.*\s/.test(q.word)).map(tag);
  return [...all.filter(q => q.list), ...all.filter(q => !q.list)].slice(0, n);
}
export const parts = (rows, size = PART) => Array.from({ length: Math.ceil(rows.length / size) }, (_, i) => rows.slice(i * size, (i + 1) * size));

export const brief = (n, np) => `# MUSE CHỮ – đợt 18: làm giàu trang từ tiếng Anh (${n} từ, ${np} phần)

**Việc**: với mỗi từ trong \`queue/part-NN.json\`, viết (1) một ghi chú dùng từ bằng tiếng Anh và (2) 2–3 câu ví dụ. Đây là nội dung THẬT hiện trên trang \`/en/words/<từ>\` (SEO), nên phải hữu ích cho người học B1–C1, không phải khuôn mẫu.

## Trả về
Mỗi \`part-NN.json\` trả lại **một tệp cùng tên** trong thư mục \`answers/\`, dạng:
\`\`\`json
{ "dubious": { "n": "Ghi chú …", "x": [["Câu ví dụ 1.", ""], ["Câu ví dụ 2.", ""]] } }
\`\`\`
Khoá = từ viết thường đúng như trong queue. \`x\` = 2–3 cặp \`[câu EN, ""]\` (EN không cần bản dịch, để chuỗi rỗng). Mẫu: \`VI-DU-MAU.json\`.

## Chuẩn đầu ra (cổng máy sẽ chặn nếu sai)
- **n** (ghi chú): ${NOTE[0]}–${NOTE[1]} chữ, tiếng Anh. Gồm: nghĩa dùng thực tế/sắc thái, **3–5 collocation thật** (in nghiêng bằng chữ thường, vd. *dubious claim*, *of dubious value*), một lỗi người học hay mắc hoặc cặp dễ nhầm. Không HTML, không URL, không ký tự lạ, không emoji.
- **x**: 2–3 câu, mỗi câu ${EX[0]}–${EX[1]} ký tự, **chứa đúng từ đó** (có thể chia động từ), kết thúc bằng dấu câu, tự nhiên, khác \`ex\` có sẵn trong queue (không chép lại), mỗi câu một ngữ cảnh khác nhau (đời sống / công việc / học thuật).
- Không tiếng Việt trong ghi chú và ví dụ.

## Quy tắc không lặp (lỗi đợt 16 là lời giải khuôn)
- Mỗi ghi chú **mở đầu khác nhau**: không bắt đầu nhiều ghi chú bằng cùng 4 chữ đầu ("The word X is…" cấm). Trong một phần, một kiểu mở đầu tối đa 4 lần.
- Không hai ghi chú trùng nhau; không dùng câu khung điền từ. Đổi cấu trúc: có ghi chú mở bằng tình huống, có bằng so sánh với từ gần nghĩa, có bằng lỗi hay gặp.
- Collocation phải thật (kiểm bằng trí nhớ về corpus/từ điển Cambridge/Oxford); không bịa. Không chép nguyên định nghĩa \`def\` trong queue.

## Ưu tiên & cỡ
Từ có \`list\` = NGSL hoặc AWL làm trước (đã xếp đầu). Làm theo thứ tự phần; xong phần nào trả phần đó, không cần đủ ${np}.

## Mẫu cấp độ chất lượng
Xem \`VI-DU-MAU.json\` (2 từ). Độ dài mục tiêu ≈ 70–90 chữ/ghi chú.
`;
export const SAMPLE = {
  dubious: { n: 'Dubious describes something you doubt is true, honest or reliable, and it often carries a mild accusation. You will meet it in a dubious claim, dubious figures, a dubious reputation and of dubious value; it is stronger than uncertain but gentler than fraudulent. Learners sometimes say a dubious person when they mean a suspicious one: dubious usually attaches to things, decisions or motives rather than to a person directly. The closer synonyms are questionable and doubtful, but dubious sounds more critical in news or business writing.', x: [['The newspaper repeated a dubious claim about the company without checking the source.', ''], ['She had serious doubts, so she looked at the dubious figures twice before signing.', ''], ['Using a free trial to collect personal data is of dubious ethical value.', '']] },
  'due to': { n: 'Due to introduces the cause of something and is followed by a noun phrase, as in due to bad weather, due to a lack of funds or due to the delay. Many careful writers keep it after the verb be (The delay was due to snow) and prefer because of or owing to at the start of a clause, though due to is now common everywhere. Do not follow it with a full clause: say due to the fact that or simply because. Also notice that due can mean expected or scheduled, which is a different meaning.', x: [['Several flights were cancelled due to heavy fog over the airport this morning.', ''], ['His absence was due to a family emergency, not to any lack of interest.', ''], ['The project fell behind schedule due to a shortage of qualified engineers.', '']] },
};

/** Gom queue qua enrich-queue.mjs (đúng bộ lọc: chưa đủ DEPTH_MIN, chưa có trong enrich/en*.json). */
export function loadQueue(lang = 'en', n = 800) {
  const r = spawnSync(process.execPath, ['scripts/dict/enrich-queue.mjs', lang, String(n)], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error('enrich-queue lỗi: ' + (r.stderr || '').slice(0, 200)); return JSON.parse(r.stdout);
}

function main() {
  const out = process.argv[2], n = +process.argv[3] || 300; if (!out) { console.error('Dùng: pack-enrich.mjs <thư-mục-ra> [n]'); process.exit(1); }
  const rows = pick(loadQueue('en', Math.max(800, n * 2)), listWords(), n), ps = parts(rows), dir = path.join(out, 'MUSE-CHU_d18_enrich-en_' + rows.length);
  fs.mkdirSync(path.join(dir, 'queue'), { recursive: true }); fs.mkdirSync(path.join(dir, 'answers'), { recursive: true });
  ps.forEach((p, i) => fs.writeFileSync(path.join(dir, 'queue', `part-${String(i + 1).padStart(2, '0')}.json`), JSON.stringify(p, null, 1) + '\n'));
  fs.writeFileSync(path.join(dir, 'BRIEF.md'), brief(rows.length, ps.length)); fs.writeFileSync(path.join(dir, 'VI-DU-MAU.json'), JSON.stringify(SAMPLE, null, 1) + '\n'); fs.writeFileSync(path.join(dir, 'answers', '.keep'), '');
  const z = dir + '.zip'; fs.rmSync(z, { force: true }); const r = spawnSync('zip', ['-qr', path.basename(z), path.basename(dir)], { cwd: out }); if (r.status !== 0) throw new Error('zip lỗi');
  console.log(JSON.stringify({ zip: z, words: rows.length, parts: ps.length, ngslAwl: rows.filter(x => x.list).length }));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
