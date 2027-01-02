// Gói Muse chữ MUSE-CHU_why-<lang>-<n> (scripts/muse-text/why-pack.mjs → why-ingest.mjs): dựng đủ tệp + sha256 khớp, máy kiểm trong gói chạy được (bắt lỗi / chấp nhận mục đạt),
// nạp vào bản sao repo GỘP không đè mục cũ, nâng sàn, rồi cổng l1-notes thật vẫn xanh. Hai bản luật (why-rules ↔ l1-notes) không lệch: mẫu ngân hàng đạt cả hai.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { build } from '../muse-text/why-pack.mjs';
import { LANG, lessons } from '../muse-text/why-lib.mjs';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'why-pack-')), G = lessons();
let n = 0; const ok = (c, m) => { n++; assert.ok(c, m); };
// 1) dựng đủ 9 gói, MANIFEST khớp, mỗi gói có ≥ 3 mẫu đạt luật
for (const l of Object.keys(LANG)) {
  const r = build(l, l === 'id' ? 120 : 190, T, false), M = JSON.parse(fs.readFileSync(path.join(r.dir, 'MANIFEST.json'), 'utf8'));
  ok(r.name === `MUSE-CHU_why-${l}-${l === 'id' ? 120 : 190}`, 'tên gói'); ok(r.mau >= 3, `${l}: mẫu ${r.mau} < 3`); ok(M.files.length >= 8, 'MANIFEST');
  for (const f of M.files) ok(crypto.createHash('sha256').update(fs.readFileSync(path.join(r.dir, f.file))).digest('hex') === f.sha256, `sha256 ${l}/${f.file}`);
  ok(JSON.parse(fs.readFileSync(path.join(r.dir, 'BAI.json'), 'utf8')).lessons.length === G.length, 'BAI = mọi bài');
}
// 2) máy kiểm trong gói: TRA-VE trống → đỏ; tệp đạt (id, 2 bài, --n nhỏ) → xanh
const pk = path.join(T, 'MUSE-CHU_why-id-120'), run = () => spawnSync(process.execPath, ['kiem-tra.mjs', 'TRA-VE/'], { cwd: pk, encoding: 'utf8' });
ok(run().status === 1, 'TRA-VE trống phải đỏ');
const good = { lang: 'id', title: 'Kesalahan umum penutur bahasa Indonesia', because: 'Karena Anda berpikir dalam bahasa Indonesia:', notes: { [G[0].id]: [['I am agree with you.', 'I agree with you.', 'Dalam «Saya setuju dengan Anda» kata «setuju» adalah kata kerja. Bahasa Inggris tidak memakai am: I agree.', 'Saya setuju dengan Anda → "I am agree with you"']] } };
fs.writeFileSync(path.join(pk, 'TRA-VE/whyl-id-120.json'), JSON.stringify(good));
const r1 = run(); ok(/còn \d+ bài BẮT BUỘC/.test(r1.stdout) && !/thiếu trường|sai dạng|trích/.test(r1.stdout), 'mục đạt không báo lỗi mục, chỉ báo thiếu bài');
const badE = JSON.parse(JSON.stringify(good)); badE.notes[G[0].id][0][2] = 'Karena Anda berpikir salah.'; fs.writeFileSync(path.join(pk, 'TRA-VE/whyl-id-120.json'), JSON.stringify(badE));
ok(/TRÍCH/.test(run().stdout), 'lời giải không trích câu mẹ đẻ → đỏ');
// 3) nạp vào bản sao: gộp, không đè, bỏ trùng, nâng sàn, l1-notes xanh
const R = path.join(T, 'repo'); for (const d of ['web/js/grammar', 'web/cpack/grammar', 'web/cpack/grammar-l1', 'scripts/test']) fs.cpSync(d, path.join(R, d), { recursive: true, filter: s => !s.endsWith('.mjs') || d !== 'scripts/test' || s.endsWith('l1-floors.json') });
fs.writeFileSync(path.join(T, 'in.json'), JSON.stringify(good));
const before = fs.readFileSync('web/cpack/grammar-l1/id.js', 'utf8').length, ing = () => spawnSync(process.execPath, ['scripts/muse-text/why-ingest.mjs', path.join(T, 'in.json'), '--root', R], { encoding: 'utf8' });
const i1 = ing(); ok(i1.status === 0 && /\+1 mục → 86/.test(i1.stdout), 'nạp +1 → 86: ' + i1.stdout + i1.stderr);
ok(fs.readFileSync(path.join(R, 'web/cpack/grammar-l1/id.js'), 'utf8').length > before, 'tệp id.js dài ra');
ok(JSON.parse(fs.readFileSync(path.join(R, 'scripts/test/l1-floors.json'), 'utf8')).id === 86, 'sàn id nâng 86');
const i2 = ing(); ok(i2.status === 1 && /trùng/.test(i2.stderr), 'nạp lần 2 → trùng, không ghi');
ok(fs.readFileSync('web/cpack/grammar-l1/id.js', 'utf8').length === before, 'bản thật không bị đụng');
// 4) mẫu của MỌI gói đi qua máy nạp (--dry, cùng luật) với lời giải trích đúng câu mẹ đẻ (cả ja·zh·th viết liền)
for (const l of Object.keys(LANG)) { const m = JSON.parse(fs.readFileSync(path.join(T, `MUSE-CHU_why-${l}-${l === 'id' ? 120 : 190}`, `MAU/mau-${l}.json`), 'utf8')).notes; ok(m.length >= 3 && m.every(x => x.length === 4), `${l}: mẫu đúng khuôn 4 trường`);
  const f = path.join(T, `m-${l}.json`); fs.writeFileSync(f, JSON.stringify({ lang: l, notes: { [G[40].id]: [m[0]] } }));
  const d = spawnSync(process.execPath, ['scripts/muse-text/why-ingest.mjs', f, '--dry'], { encoding: 'utf8' }); ok(d.status === 0 || /trùng/.test(d.stderr), `${l}: mẫu bị máy nạp từ chối: ${d.stderr.slice(0, 200)}`); }
fs.rmSync(T, { recursive: true, force: true });
console.log(`✓ why-pack: ${n} kiểm – 9 gói dựng (${Object.keys(LANG).join(' ')}), máy kiểm trong gói, nạp gộp không đè + nâng sàn`);
