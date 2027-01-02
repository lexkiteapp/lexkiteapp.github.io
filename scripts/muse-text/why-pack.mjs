#!/usr/bin/env node
/* Dựng gói Muse chữ MUSE-CHU_why-<lang>-<n>: ghi chú "vì sao sai" theo tiếng mẹ đẻ, KHOÁ = id bài ngữ pháp (vào thẳng web/cpack/grammar-l1/<lang>.js, tính vào whyL1).
 *   node scripts/muse-text/why-pack.mjs <lang|wave1|wave2|all> [--n 190] [--out <thư mục>] [--zip]
 * Mỗi gói: README · PROMPT-MUSE · BRIEFS · SCHEMA · BAI.json (148 bài, bài nào CHƯA có ghi chú = bắt buộc ≥1) · MAU/ · DA-CO/ (tránh trùng) · kiem-tra.mjs (máy kiểm, không cài gì) · MANIFEST · TRA-VE/.
 * Trả về: TRA-VE/whyl-<lang>-<n>.json → why-ingest.mjs. Không gửi lại gói đã làm (~/.config/lexkite/packs-done.txt). docs/L1-NOTES.md §Đo độ phủ. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { ROOT, LANG, lessons, loadL1 } from './why-lib.mjs';
import { checkEntry } from './why-rules.mjs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const rules = fs.readFileSync(path.join(ROOT, 'scripts/muse-text/why-rules.mjs'), 'utf8').split('/*INLINE-START*/')[1].split('/*INLINE-END*/')[0].replace(/^export /gm, '');
const kiemTra = () => `#!/usr/bin/env node
// Máy kiểm gói MUSE-CHU_why: node kiem-tra.mjs TRA-VE/   (Node ≥ 18, không cài gì) → phải 0 LỖI. Cùng luật với cổng l1-notes của app.
import fs from 'node:fs'; import path from 'node:path';
${rules}
const dir = process.argv[2] || 'TRA-VE', here = path.dirname(new URL(import.meta.url).pathname.replace(/^\\/([A-Za-z]:)/, '$1'));
const J = f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8')), BAI = J('BAI.json'), M = J('MANIFEST.json'), L = BAI.lang, ids = new Set(BAI.lessons.map(x => x.id));
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^whyl-[a-z]{2}-\\d+\\.json$/.test(f)) : [];
const err = [], st = { seen: new Set(), pats: [] };
for (const w of fs.readFileSync(path.join(here, 'DA-CO/da-co-' + L + '.txt'), 'utf8').split('\\n').filter(Boolean)) { st.seen.add(norm(w)); st.pats.push({ bt: toks(w), lq: '', at: 'DA-CO' }); }
if (files.length !== 1 || files[0] !== 'whyl-' + L + '-' + M.n + '.json') err.push('cần ĐÚNG 1 tệp ' + 'whyl-' + L + '-' + M.n + '.json trong ' + dir);
let total = 0; const cover = new Set();
for (const f of files) {
  let D; try { D = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { err.push(f + ': JSON hỏng – ' + e.message); continue; }
  if (D.lang !== L) err.push('lang phải là "' + L + '"'); if (!String(D.title || '').trim() || !String(D.because || '').trim()) err.push('thiếu title / because (nhãn dòng l1Form, tiếng mẹ đẻ)');
  if (SCRIPT[L] && !SCRIPT[L].test(D.because || '')) err.push('because phải viết bằng chữ ' + L); if (L !== 'vi' && VI.test((D.title || '') + (D.because || ''))) err.push('title/because lẫn tiếng Việt');
  for (const [id, list] of Object.entries(D.notes || {})) {
    if (!ids.has(id)) { err.push('bài không tồn tại: "' + id + '" (chỉ dùng id trong BAI.json)'); continue; }
    if (!Array.isArray(list) || !list.length || list.length > 3) { err.push(id + ': mỗi bài 1–3 mục'); continue; }
    cover.add(id); for (const [i, x] of list.entries()) { total++; err.push(...checkEntry(L, x, id + '#' + (i + 1), st)); }
  }
}
let miss = BAI.lessons.filter(x => x.can && !cover.has(x.id)).map(x => x.id), skip = [];
const sk = path.join(dir, 'CON-THIEU.txt'); if (fs.existsSync(sk)) skip = fs.readFileSync(sk, 'utf8').split('\\n').map(s => s.trim().split(/\\s+/)[0]).filter(Boolean);
const bad = miss.filter(i => !skip.includes(i)); if (bad.length) err.push('còn ' + bad.length + ' bài BẮT BUỘC chưa có mục (hoặc ghi lý do vào CON-THIEU.txt, tối đa ' + M.maxSkip + '): ' + bad.slice(0, 12).join(', ') + (bad.length > 12 ? ' …' : ''));
if (skip.length > M.maxSkip) err.push('CON-THIEU.txt quá ' + M.maxSkip + ' bài');
if (total < M.n - M.maxSkip) err.push('mới ' + total + ' mục, cần ≥ ' + (M.n - M.maxSkip) + ' (đích ' + M.n + ')');
console.log(err.slice(0, 60).join('\\n') + (err.length > 60 ? '\\n… +' + (err.length - 60) : ''));
console.log(err.length ? '✗ ' + err.length + ' LỖI (' + total + ' mục, ' + cover.size + ' bài)' : '✓ 0 LỖI – ' + total + ' mục, ' + cover.size + ' bài');
process.exit(err.length ? 1 : 0);
`;
const brief = (l, n, has, G) => `# BRIEFS – gói MUSE-CHU_why-${l}-${n}: "vì sao sai" theo ${LANG[l].vn}

**Việc:** soạn ≈${n} mục lỗi tiếng Anh ĐIỂN HÌNH của người nói ${LANG[l].vn}, mỗi mục gắn với MỘT bài ngữ pháp trong BAI.json, lời giải viết bằng CHÍNH ${LANG[l].vn}. Người học đang làm bài đúng bài đó sẽ thấy: câu sai → câu đúng → vì sao, và dòng "${LANG[l].because} <câu mẹ đẻ> → "<dịch sát>"".
Hiện ${l} chỉ có ${has} mục (đích 200/ngôn ngữ). BAI.json có ${G.length} bài; bài nào có \`"can": 1\` là CHƯA có mục nào → BẮT BUỘC ≥ 1 mục. Các bài còn lại: thêm 1–2 mục nếu có lỗi L1 thật. Mỗi bài tối đa 3 mục.

## Từng mục = [câu sai, câu đúng, vì sao, l1Form]  (mảng 4 chuỗi, đúng thứ tự)
1. **Câu sai**: tiếng Anh ASCII, ≥ 2 từ, người nói ${LANG[l].vn} THẬT SỰ hay mắc, chỉ MỘT lỗi, đúng chủ điểm bài. Người bản xứ chuẩn công nhận là sai (không phải biến thể chấp nhận được).
2. **Câu đúng**: bản sửa TỐI THIỂU (chỉ đổi đúng chỗ lỗi), tự nhiên.
3. **Vì sao** (≤ 420 ký tự, ≤ 2 câu, bằng ${LANG[l].vn}): giải thích VÌ SAO người nói ${LANG[l].vn} hay sai (cấu trúc/ từ nào của tiếng mẹ đẻ kéo sang), không chỉ lặp luật. **Bắt buộc TRÍCH đúng một đoạn của câu mẹ đẻ trong l1Form, đặt trong « » hoặc “ ”.** Không lẫn tiếng Việt.
4. **l1Form** (bắt buộc MỌI mục): câu/cấu trúc ${LANG[l].vn} thật sự gây lỗi, dạng \`<câu mẹ đẻ> → "<dịch SÁT từng chữ sang tiếng Anh, đúng như câu SAI>"\`. Phần dịch sát phải chứa ≥ 50% từ của câu sai. Câu mẹ đẻ phải viết bằng chữ ${l} (không phải tiếng Anh).

## Ngoài mảng notes (đầu tệp trả về)
\`"lang": "${l}"\`, \`"title"\`: tiêu đề ngắn bằng ${LANG[l].vn} (gợi ý: ${LANG[l].title}), \`"because"\`: nhãn dòng l1Form, bằng ${LANG[l].vn} (gợi ý: ${LANG[l].because}).

## Cấm / luật
- Không trùng câu sai với DA-CO/da-co-${l}.txt, không hai mục gần trùng (Jaccard ≥ 0,8) hoặc cùng câu mẹ đẻ.
- Tự soạn 100%: không chép sách, đề thi, từ điển, báo; không thương hiệu/tên riêng/số liệu/URL. Nội dung an toàn mọi lứa tuổi.
- Đáp án sai là lỗi nặng nhất: tự giải lại từng câu. Không chắc lỗi này có thật ở ${LANG[l].vn} → BỎ, đừng bịa.
- Bài nào thật sự không có lỗi L1 điển hình: ghi id vào TRA-VE/CON-THIEU.txt (mỗi dòng "id lý do"), tối đa 15 bài.
- Phân bố: ưu tiên lỗi mạo từ, thì, giới từ, trật tự từ, danh từ đếm được, "it/there" chủ ngữ giả, từ giả bạn (false friends), phát âm-chính tả nếu bài nói về đó.
`;
const mkSchema = (l, n) => ({ _doc: 'TRA-VE/whyl-' + l + '-' + n + '.json', lang: l, title: '<tiêu đề ngắn bằng tiếng mẹ đẻ>', because: '<nhãn dòng l1Form bằng tiếng mẹ đẻ>', notes: { '<id bài trong BAI.json>': [['<câu sai ASCII>', '<câu đúng ASCII>', '<vì sao bằng tiếng mẹ đẻ, trích «cụm mẹ đẻ»>', '<câu mẹ đẻ> → "<dịch sát>"']] } });
export function build(l, n, out, zip) {
  if (!LANG[l]) throw new Error('ngôn ngữ chưa hỗ trợ: ' + l); const G = lessons(), D = loadL1(l), name = `MUSE-CHU_why-${l}-${n}`, dir = path.join(out, name), w = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), typeof s === 'string' ? s : JSON.stringify(s, null, 1) + '\n'); };
  fs.rmSync(dir, { recursive: true, force: true });
  const has = Object.values(D.notes).flat().length, bank = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, `content/explain/why-l1/${l}.json`), 'utf8')); } catch { return []; } })();
  const existing = [...Object.values(D.notes).flat().map(x => x[0]), ...bank.map(x => x.wrong)];
  const maxSkip = 15, BAI = { lang: l, n, lessons: G.map(x => ({ id: x.id, level: x.level, unit: x.unit, vi: x.title, en: x.en, has: (D.notes[x.id] || []).length, can: (D.notes[x.id] || []).length ? 0 : 1 })) };
  // MAU: mục ngân hàng why-l1 (Muse đợt 15) đổi sang khuôn 4 trường; chỉ giữ mục đạt luật
  const st = { seen: new Set(), pats: [] }, mau = [];
  const pool = [...bank.filter(x => x.l1form).map(x => [x.wrong, x.right, x.why, x.l1form]), ...Object.values(D.notes).flat().filter(x => x[3])]; // ngân hàng why-l1, rồi mục tay đã có (id/vi/hi)
  for (const e of pool) { if (mau.length >= 5) break; if (!checkEntry(l, e, 'mau', { seen: new Set(st.seen), pats: [...st.pats] }).length) { checkEntry(l, e, 'mau', st); mau.push(e); } }
  w('BAI.json', BAI); w('MANIFEST.json', { pack: name, n, maxSkip, built: new Date().toISOString().slice(0, 10) });
  w('BRIEFS.md', brief(l, n, has, G)); w('SCHEMA.json', mkSchema(l, n)); w(`MAU/mau-${l}.json`, { _doc: 'Mẫu đạt máy kiểm (chỉ để học khuôn, đừng chép)', notes: mau });
  w(`DA-CO/da-co-${l}.txt`, existing.join('\n') + '\n'); w('TRA-VE/.keep', ''); w('kiem-tra.mjs', kiemTra());
  w('README.txt', `GIAO CHO: Muse AI (viết chữ)\nGÓI: ${name}  –  VIỆC: ≈${n} mục "vì sao sai" theo ${LANG[l].vn}, khoá theo bài ngữ pháp\n\nTRONG GÓI\n  BRIEFS.md  SCHEMA.json  BAI.json (148 bài; "can":1 = bắt buộc có mục)  MAU/  DA-CO/ (đã có, tránh trùng)  TRA-VE/\n  PROMPT-MUSE.txt  lệnh có nhãn – dán nguyên văn vào Muse cùng cả thư mục\n  kiem-tra.mjs     máy kiểm (Node ≥ 18, không cài gì): node kiem-tra.mjs TRA-VE/  → phải 0 LỖI\n\nTRẢ VỀ\n  TRA-VE/whyl-${l}-${n}.json (+ CON-THIEU.txt nếu có bài bỏ). Nên nộp theo đợt nhỏ (nửa đầu danh sách bài trước) để sửa sớm khi máy kiểm báo lỗi.\n`);
  w('PROMPT-MUSE.txt', `Bạn là người bản ngữ ${LANG[l].vn} + giáo viên tiếng Anh. Làm theo BRIEFS.md trong gói: soạn tệp TRA-VE/whyl-${l}-${n}.json gồm ≈${n} mục lỗi tiếng Anh điển hình của người nói ${LANG[l].vn}, mỗi mục gắn một bài trong BAI.json, lời giải bằng chính ngôn ngữ đó.\nĐọc BRIEFS.md, SCHEMA.json, BAI.json, MAU/ rồi làm. Đừng trùng DA-CO/.\n\n[LUẬT CHUNG]\n1. Tự soạn 100%, không chép sách/đề thi/từ điển/báo. Không thương hiệu, tên riêng, năm, số liệu, URL.\n2. Tiếng Anh chuẩn, tự nhiên; câu sai là lỗi THẬT của người nói ${LANG[l].vn}, chỉ một lỗi mỗi câu.\n3. Đáp án sai là lỗi nặng nhất: tự giải lại từng mục. Không chắc → bỏ, ghi vào CON-THIEU.txt, KHÔNG bịa cho đủ.\n4. JSON hợp lệ UTF-8, giữ đúng khoá/id như SCHEMA.json và BAI.json; chữ thuần (không markdown/HTML).\n5. Trước khi nộp: node kiem-tra.mjs TRA-VE/  → 0 LỖI.\n`);
  const sums = fs.readdirSync(dir, { recursive: true }).filter(f => fs.statSync(path.join(dir, f)).isFile() && f !== 'MANIFEST.json').sort().map(f => ({ file: f, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex') }));
  const M = JSON.parse(fs.readFileSync(path.join(dir, 'MANIFEST.json'), 'utf8')); M.files = sums; w('MANIFEST.json', M);
  if (zip) execFileSync('zip', ['-qr', path.join(out, name + '.zip'), name], { cwd: out });
  return { name, dir, has, need: BAI.lessons.filter(x => x.can).length, mau: mau.length };
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const who = A[0], n = +opt('n', 190), out = path.resolve(opt('out', 'muse-out')), ls = who === 'all' ? Object.keys(LANG) : /^wave\d$/.test(who) ? Object.keys(LANG).filter(l => LANG[l].wave === +who[4]) : [who];
  for (const l of ls) { const r = build(l, l === 'id' ? 120 : n, out, A.includes('--zip')); console.log(`${r.name}: đã có ${r.has} · bài bắt buộc ${r.need} · mẫu ${r.mau} → ${r.dir}`); }
}
