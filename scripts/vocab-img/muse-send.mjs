#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
// Đóng GÓI GỬI CHỦ cho Muse AI: README tiếng Việt (số lượng + tên tệp + tỉ lệ ghi to), prompt, lot-NN.txt, tiêu chí QA, kiem-tra.py (soát thư mục trả về), nap-kho.md (đường nạp).
//   node scripts/vocab-img/muse-send.mjs lot  --src <thư mục muse-pack.mjs> --lot 01 --out <thư mục> [--note 'dòng ghi chú']
//   node scripts/vocab-img/muse-send.mjs rows --rows <rows.json [{file,id,word,pos,prompt}]> --name TL1 --title '…' --out <thư mục>
// Ra: <out>/<tên gói>/ + <tên gói>.zip. Không mạng, không credit.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
const arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };

const QA = `# Tiêu chí duyệt ảnh (MEDIA-QA-RUBRIC, thang 100 – chỉ nhận ≥ 90)
Mỗi ảnh tự chấm trước khi gửi; dưới 90 → tạo lại.

| Tiêu chí | Điểm | Đạt khi |
|---|---|---|
| Đúng NGHĨA của từ (không nhầm nghĩa khác) | 30 | nhìn 1 giây đoán đúng từ; có ví dụ trong prompt để chọn nghĩa |
| KHÔNG chữ/số/logo/bóng thoại/watermark | 20 | 0 ký tự trong ảnh (kể cả biển, nhãn, sách có chữ) |
| Đúng phong cách: phẳng, nét viền sạch, bảng màu teal–cam–vàng–hồng–kem, nền KEM trơn | 15 | đặt cạnh ảnh cũ trong kho không lệch |
| Đơn giản, đọc được khi thu nhỏ 96–160 px (≤ ~12 vật, mảng màu lớn, không hoạ tiết nhỏ) | 15 | ảnh nén ≤ 6 KB vẫn rõ |
| Giải phẫu / lỗi AI (tay 5 ngón, không thừa chi, không méo mặt; tối đa 2 người) | 10 | 0 lỗi |
| Đúng tỉ lệ khung (1:1 ảnh nghĩa từ; 16:9 hero blog), vật trọn khung, chừa lề, không cắt | 10 | đúng tỉ lệ, không crop |
Nhạy cảm (bạo lực, thân thể, tôn giáo/sắc tộc, chính trị): KHÔNG vẽ → ghi vào bo.txt kèm lý do.
Phía repo còn chạy: soát tay → nén WebP/AVIF ≤ 6 KB → đẩy kho media GitHub (m4, KHÔNG R2, KHÔNG vào dist) → img.json → gate coverage.`;

const CHECK = (ratio) => `#!/usr/bin/env python3
"""Soát thư mục ảnh Muse trả về TRƯỚC khi gửi: python3 kiem-tra.py <thư mục ảnh> [part.json ...]
Báo: thiếu tệp, thừa tệp (tên lạ), ảnh sai tỉ lệ, quá nhỏ (<384 px). Chỉ cần Pillow."""
import sys, os, json, glob
from PIL import Image
d = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
parts = sys.argv[2:] or sorted(glob.glob(os.path.join(here, 'part-*.json')))
want = {e['n'] for p in parts for e in json.load(open(p))}
have = {f.rsplit('.', 1)[0]: f for f in os.listdir(d) if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp'))}
miss = sorted(want - set(have)); extra = sorted(set(have) - want); bad = []
for n, f in have.items():
    if n in want:
        w, h = Image.open(os.path.join(d, f)).size
        if abs(w * ${ratio[1]} - h * ${ratio[0]}) > 0.02 * w * ${ratio[1]}: bad.append(f'{f}: {w}x{h} (phải ${ratio[0]}:${ratio[1]})')
        elif w < 384: bad.append(f'{f}: {w}px (<384)')
print(f'Cần {len(want)} · có {len(want & set(have))} · thiếu {len(miss)} · thừa {len(extra)} · lỗi khung {len(bad)}')
for t, L in (('THIẾU', miss), ('TÊN LẠ (đổi tên đúng hoặc bỏ)', extra), ('KHUNG', bad)):
    if L: print(t + ':', *L[:40], sep='\\n  ')
sys.exit(1 if miss or extra or bad else 0)
`;

const WHO = (arg('who') || 'MUSE').toUpperCase();
function pack({ ratio = [1, 1], name, title, count, big, rows, notes, steps }) {
  const dir = path.join(arg('out'), name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const w = (f, s) => fs.writeFileSync(path.join(dir, f), s);
  w('prompts.txt', rows.map((r, i) => `${String(i + 1).padStart(4, '0')} | ${r.file} | ${r.prompt}`).join('\n') + '\n');
  w('part-01.json', JSON.stringify(rows.map(r => ({ n: r.file.replace(/\.png$/, ''), id: r.id, word: r.word, pos: r.pos })), null, 1) + '\n');
  w('DANH-SACH-TEN-TEP.txt', rows.map(r => r.file).join('\n') + '\n');
  w('TIEU-CHI-QA.md', QA + '\n'); w('kiem-tra.py', CHECK(ratio));
  w('00_DOC_TRUOC.md', `# GIAO CHO: ${WHO}\n\n**Việc:** ${title}  ·  **Số ảnh:** ${count}  ·  **Tỉ lệ:** ${ratio.join(':')}  ·  **Tên tệp trả về:** ${rows[0].file} … (đủ ${count} tên trong DANH-SACH-TEN-TEP.txt)\n\n# ${title}\n\n## ⚠️ ${big}\n\n**SỐ ẢNH CẦN TẠO: ${count}  ·  KHUNG ${ratio[0] === ratio[1] ? 'VUÔNG 1:1 (không phải 4:5, không phải huy hiệu/avatar)' : 'NGANG ' + ratio.join(':')}  ·  TÊN TỆP = đúng cột giữa của prompts.txt**\n\n${notes}\n\n## Cách làm\n1. Mở \`prompts.txt\`. Mỗi dòng: \`STT | TÊN TỆP | prompt\`. Chỉ dán phần **prompt** (sau dấu | thứ hai) vào Muse AI. Mỗi prompt → MỘT ảnh.\n2. Lưu ảnh đúng **TÊN TỆP** ở cột giữa (vd. \`apple__n.png\`). Không đổi tên, không thêm hậu tố \`(1)\`, \`_v2\`.\n3. Đối chiếu \`DANH-SACH-TEN-TEP.txt\` – gói này gồm **${count}** tên, không hơn.\n4. Tự chấm bằng \`TIEU-CHI-QA.md\` (≥ 90). Không vẽ được hoặc nhạy cảm → ghi \`bo.txt\` (tên tệp + lý do).\n5. Chạy \`python3 kiem-tra.py <thư mục ảnh>\` (cần Pillow) – phải báo 0 thiếu / 0 thừa / 0 lỗi khung.\n6. Nén thư mục ảnh thành \`${name}_TRA-VE.zip\` rồi gửi lại (cùng bo.txt nếu có).\n\n## Ảnh trả về → vào kho thế nào\n${steps}\n`);
  w('PROMPT-CHUNG.txt', `GIAO CHO: ${WHO} – ${title} – ${count} ảnh\n\nMỗi dòng prompt trong prompts.txt đã đủ: phong cách, nghĩa, ví dụ, quy tắc "không chữ". Chỉ cần dán nguyên văn.\n`);
  const zip = path.join(arg('out'), name + '.zip'); fs.rmSync(zip, { force: true });
  execFileSync('zip', ['-qr', zip, name], { cwd: arg('out') }); console.log(`✓ ${zip} (${count} ảnh)`);
}

const STEPS = `Phía repo (người nhận ảnh, KHÔNG phải Muse): \`python3 scripts/vocab-img/owner_import.py stage --src <thư mục ảnh> --pack <thư mục có part-01.json> --out m\` → soát tay + tiêu chí QA → \`scripts/media/push.mjs --kind img\` (kho m4, KHÔNG R2, KHÔNG vào dist) → \`owner_import.py index --out m\` → \`node scripts/build-lexicon.mjs --write\` → nâng mốc \`scripts/test/vocab-img-coverage.mjs\` → PR. PNG gốc: release \`vimg-chatgpt-originals\`/\`vimg-muse-originals\` (backup offsite).`;

const cmd = process.argv[2];
if (cmd === 'lot' && process.argv[1] === fileURLToPath(import.meta.url)) {
  const nn = arg('lot'), src = arg('src'), L = fs.readFileSync(path.join(src, `lot-${nn}.txt`), 'utf8').trim().split('\n');
  const rows = L.map(l => { const [stt, file, ...p] = l.split(' | '); return { file, prompt: p.join(' | '), stt }; });
  const part = JSON.parse(fs.readFileSync(path.join(src, `part-${nn}.json`), 'utf8')), by = Object.fromEntries(part.map(e => [e.n, e]));
  for (const r of rows) { const e = by[r.file.replace(/\.png$/, '')]; r.id = e.id; r.word = e.word; r.pos = e.pos; }
  const first = rows[0].stt, last = rows[rows.length - 1].stt;
  pack({ name: arg('name') || `LexKite_MUSE_lot${nn}`, title: `LexKite · Muse AI · LÔ ${nn} (STT ${first}–${last})`, count: rows.length, big: `LÔ ${nn}: ĐÚNG ${rows.length} ẢNH, theo prompts.txt trong gói NÀY – không dùng gói/lô cũ`,
    notes: `Lần trước nhận nhầm 100 ảnh "Muse_100_Part_1" (huy hiệu 4:5) – KHÔNG khớp. Lần này mỗi ảnh là **minh hoạ nghĩa của một từ tiếng Anh**, nền kem phẳng, vuông 1:1, tên tệp \`từ__loại.png\` (ví dụ \`${rows[0].file}\`, \`${rows[1].file}\`).\n\nNhóm: ${arg('note') || 'nâng ảnh icon thành ảnh cảnh'}.`, rows, steps: STEPS });
} else if (cmd === 'rows') {
  const rows = JSON.parse(fs.readFileSync(arg('rows'), 'utf8')); pack({ ratio: (arg('ratio') || '1:1').split(':').map(Number), name: arg('name'), title: arg('title'), count: rows.length, big: `ĐÚNG ${rows.length} ẢNH, theo prompts.txt trong gói này`, notes: arg('note') || '', rows, steps: arg('steps') || STEPS });
}
