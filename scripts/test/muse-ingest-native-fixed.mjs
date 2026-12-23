// Máy nạp dịch lại nội dung (scripts/muse/ingest-native-fixed.mjs → content/i18n/native-fixed.json): luật bản dịch, cờ --new, định dạng tệp. Không mạng, không ghi vào kho.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { loadEnSrc, hash } from '../i18n-native-score.mjs';
import { checkTr, fixedText, run } from '../muse/ingest-native-fixed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('✗ ' + m); } };
const raw = fs.readFileSync('content/i18n/native-fixed.json', 'utf8'), F = JSON.parse(raw);
ok(fixedText(F) === raw, 'native-fixed.json đúng định dạng chuẩn (JSON thụt 1 + xuống dòng cuối)');
ok(Object.values(F).every(m => Object.values(m).every(v => typeof v.l1 === 'string' && v.l1.trim() && /^[0-9a-f]{12}$/.test(v.en))), 'mọi mục có l1 + dấu hash en 12 hex');
ok(checkTr('Hello there.', '', 'es').length === 1 && checkTr('Hello there.', ' Hola ', 'es').length === 1, 'bắt bản dịch rỗng/thừa khoảng trắng');
ok(checkTr('Use "have booked" here.', 'Usa esto aquí.', 'es').some(x => /ngoặc/.test(x)), 'bắt mất ví dụ Anh trong ngoặc');
ok(checkTr('Use "have booked" here.', 'Usa "have booked" aquí.', 'es').length === 0, 'giữ ví dụ Anh → đạt');
// run(): lấy 1 mục hiện hành còn hash khớp → nạp lại đúng bản đó = "same"; mục lạ ngôn ngữ = bad; không --write nên không ghi
const EN = loadEnSrc().m; let pick; for (const [l, m] of Object.entries(F)) for (const [k, v] of Object.entries(m)) if (!pick && EN[k] && v.en === hash(EN[k]) && checkTr(EN[k], v.l1, l).length === 0) pick = { l, k, tr: v.l1 };
ok(!!pick, 'có ít nhất 1 mục native-fixed còn hợp lệ để thử');
if (pick) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nf-')); fs.writeFileSync(path.join(tmp, `dich-${pick.l}.json`), JSON.stringify({ lang: pick.l, items: [{ k: pick.k, lang: pick.l, tr: pick.tr }, { k: pick.k, lang: 'xx', tr: 'a' }, { k: 'khoá không có en gốc', lang: pick.l, tr: 'a' }] }));
  const lines = []; const log = console.log; console.log = x => lines.push(x); try { run([tmp]); } finally { console.log = log; }
  const r = JSON.parse(lines[0]); ok(r.items === 3 && r.same === 1 && r.bad === 1 && r.noEn === 1 && r.added === 0, 'run: ' + lines[0]);
}
if (bad) process.exit(1); console.log('✓ muse-ingest-native-fixed: máy nạp dịch lại nội dung');
