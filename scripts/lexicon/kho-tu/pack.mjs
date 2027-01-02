#!/usr/bin/env node
// Dựng gói giao Muse MUSE-CHU_kho-tu-<n> (hạng mục #22): 2.000 từ#loại ĐÃ CÓ trong kho nhưng thiếu đồng nghĩa / collocation / ví dụ yếu, chia lô 500.
//   node scripts/lexicon/kho-tu/pack.mjs --out <thư mục> [--write-manifest]
// Ưu tiên: thuộc NGSL/AWL/BSL → cấp thấp trước → A–Z. Mục đã nằm trong gói "ví dụ tự nhiên 1200" thì KHÔNG xin ví dụ lần nữa.
// Mỗi gói: BRIEF.md (VN) + kho-tu-in.json (đầu vào) + kiem-tra.py. Trả về kt<n>-NN.json (50 mục/tệp) → scripts/lexicon/kho-tu/apply.mjs.
import fs from 'node:fs'; import path from 'node:path';
import { rd, key, loadAllPlus } from '../lib.mjs';
const a = process.argv.slice(2), OUT = a[a.indexOf('--out') + 1], PACKS = 4, PER = 500, FILE = 50;
if (!a.includes('--out') || !OUT) { console.error('Dùng: node scripts/lexicon/kho-tu/pack.mjs --out <thư mục> [--write-manifest]'); process.exit(2); }
const all = await loadAllPlus(), rows = new Map(), files = new Map();
for (const e of all) { const k = key(e.row); if (!rows.has(k)) rows.set(k, e.row); (files.get(k) || files.set(k, new Set()).get(k)).add(String(e.file || '').split('/').pop()); }
const SYNL = fs.existsSync('content/lexicon/syn-lazy.json') ? JSON.parse(rd('content/lexicon/syn-lazy.json')) : {}, img = {};
const wc = s => (String(s).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length, stem = w => { const s = w.toLowerCase().replace(/(e|y)$/, ''); return s.slice(0, Math.max(3, s.length - 1)); };
const MUSE = new Set(); const vd = 'content/muse-text/vi-du'; if (fs.existsSync(vd)) for (const f of fs.readdirSync(vd).filter(f => /^ex-\d+\.json$/.test(f))) for (const r of JSON.parse(rd(`${vd}/${f}`)).items) MUSE.add(r.k);
const LV = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 }, inList = k => [...(files.get(k) || [])].some(f => /^(ngsl|awl|nawl|bsl|office)/.test(f));
const weak = r => { const ex = String(r[5] || '').trim(); if (!ex) return true; const w = wc(ex); return !ex.toLowerCase().includes(stem(r[0])) || w <= 5 || (w <= 6 && ['B2', 'C1', 'C2'].includes(r[8])); };
const cand = [];
for (const [k, r] of rows) { const FN = /^(det|conj|prep|pron|excl|num|abbr|phrase|idiom|phr|phrv|collocation)$/.test(k.split('#')[1]), MW = /\s/.test(r[0].trim()), need = { syn: !FN && !MW && !String(r[7] || '').trim() && !SYNL[k], col: !MW && !String(r[6] || '').trim(), ex: weak(r) && !MUSE.has(k) }; if (!need.syn && !need.col && !need.ex) continue;
  cand.push({ k, w: r[0], pos: k.split('#')[1], level: r[8], vi: r[3], def: r[4], ex_cu: r[5] || '', syn_cu: r[7] || '', col_cu: r[6] || '', need, list: inList(k) }); }
cand.sort((x, y) => (+y.list - +x.list) || ((LV[x.level] ?? 9) - (LV[y.level] ?? 9)) || x.k.localeCompare(y.k));
const pick = cand.slice(0, PACKS * PER), tpl = fs.readFileSync(new URL('./kiem-tra.py', import.meta.url), 'utf8'), manifest = [];
for (let n = 1; n <= PACKS; n++) { const part = pick.slice((n - 1) * PER, n * PER).sort((x, y) => x.k.localeCompare(y.k)); if (!part.length) break;
  const d = path.join(OUT, `MUSE-CHU_kho-tu-${n}`); fs.mkdirSync(d, { recursive: true }); manifest.push({ n, keys: part.map(x => x.k) });
  const c = { syn: part.filter(x => x.need.syn).length, col: part.filter(x => x.need.col).length, ex: part.filter(x => x.need.ex).length };
  fs.writeFileSync(path.join(d, 'kho-tu-in.json'), JSON.stringify({ items: part.map(({ list, ...x }) => x) }, null, 1) + '\n'); fs.writeFileSync(path.join(d, 'kiem-tra.py'), tpl);
  fs.writeFileSync(path.join(d, 'BRIEF.md'), `# MUSE-CHU_kho-tu-${n} — ${part.length} từ#loại: bổ sung đồng nghĩa / collocation / ví dụ

Kho Lexkite đã có các từ#loại dưới đây (nghĩa, định nghĩa, cấp CEFR cho sẵn trong \`kho-tu-in.json\`). Mỗi mục còn THIẾU một số trường — chỉ viết đúng trường mục đó cần (\`need\`).
Gói này: đồng nghĩa ${c.syn} mục · collocation ${c.col} mục · ví dụ mới ${c.ex} mục.

## Việc
Trả về ${Math.ceil(part.length / FILE)} tệp \`kt${n}-01.json\` … (mỗi tệp ≤${FILE} mục), cùng thứ tự với \`kho-tu-in.json\`:
\`{"items":[{"k":"abide#v","syn":["comply","obey"],"col":["abide by the rules","abide by a decision","cannot abide"],"ex_en":"...","vi":"..."}]}\`
- Chỉ ghi trường mà \`need\` = true: \`need.syn\` → \`syn\`; \`need.col\` → \`col\`; \`need.ex\` → \`ex_en\` + \`vi\`. Trường không cần thì KHÔNG ghi (máy kiểm báo "thừa trường").
- \`syn\` (1–4 mục): đồng nghĩa ĐÚNG NGHĨA VÀ ĐÚNG TỪ LOẠI của \`def\`/\`vi\` đã cho (không phải nghĩa khác của từ), chữ thường a–z, 1–3 từ mỗi mục, không lặp từ gốc. Không có đồng nghĩa thật (danh từ cụ thể/thuật ngữ) → ghi từ gần nghĩa rộng/hẹp nhất; đừng bịa.
- \`col\` (ĐÚNG 3 cụm khác nhau): cụm hay đi cùng từ, 2–5 từ, CHỨA từ gốc (hoặc dạng chia), tự nhiên với người bản ngữ, đúng nghĩa đã cho; tránh cụm hiếm.
- \`ex_en\` (6–18 từ) + \`vi\`: một câu ví dụ TỰ NHIÊN, đúng cấp \`level\`, chứa từ gốc đúng nghĩa/loại, KHÔNG chép \`ex_cu\`; bản dịch Việt ngắn, có dấu, không dịch máy cứng.
- Không tên thương hiệu, không URL, không số, không emoji; câu kết thúc . ? !; không nội dung nhạy cảm/chính trị/tôn giáo.
- Giữ nguyên khoá \`k\`, đủ ${part.length} mục, đúng thứ tự.

## Tự kiểm trước khi gửi
\`python3 kiem-tra.py <thư mục chứa kt${n}-*.json>\` → phải ra \`0 LỖI\`.

## Nghiệm thu (bên Lexkite)
Máy kiểm trên + cổng \`muse-kho-tu-data\` (khớp thứ tự/trường theo manifest) + soát mẫu 5 %: đồng nghĩa đúng nghĩa/loại ≥90 %, col tự nhiên ≥90 %, ví dụ đúng cấp ≥90 %.
`); }
console.log(`ứng viên thiếu ${cand.length} → giao ${pick.length} (${manifest.length} gói)`);
if (a.includes('--write-manifest')) fs.writeFileSync('content/lexicon/kho-tu/manifest.json', JSON.stringify({ _doc: 'Danh sách khoá giao Muse theo gói (scripts/lexicon/kho-tu/pack.mjs). Cổng muse-kho-tu-data đối chiếu thứ tự.', packs: manifest }) + '\n');
