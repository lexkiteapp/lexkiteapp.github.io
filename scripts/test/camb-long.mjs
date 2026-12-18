// 🎧 Gói giọng nghe Cambridge có clip dài (docs/specs/long-audio-ingest.md §Cambridge): camb-csv.mjs → CSV → plan.mjs: khóa = khóa -s3 THƯỜNG của app (lineKey),
// clip >28 từ mang maxsec 90, clip ngắn giữ 15 s; ingest.py/av3lib.py truyền maxsec vào cổng; id/chữ lệch → đỏ.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { loadCambridge, lineTable, build, LONG_WORDS, LONG_SEC } from '../muse/camb-csv.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('✗', m); } };
const c = loadCambridge(), table = lineTable(c), t6 = [...table].filter(([id, r]) => id.startsWith('a2t6-') && !r.alt);
ok(t6.length > 40, `bảng dòng a2t6 quá ít: ${t6.length}`);
// gói mẫu: 6 dòng đầu + 1 dòng dài (ghép 3 câu) lấy từ chính đề a2t6
const clips = t6.slice(0, 6).map(([id, r]) => ({ id, text: r.text, voice: /^b?f|^a?f/.test(r.voice) ? 'F' : 'M' }));
const [lid, lr] = t6[6], longText = lr.text + ' ' + t6[7][1].text + ' ' + t6[8][1].text + ' ' + t6[9][1].text + ' ' + t6[10][1].text;
const tableLong = new Map(table); tableLong.set(lid, { ...lr, text: longText, key: c.KVoice.lineKey(lr.voice, longText) });
clips.push({ id: lid, text: longText, voice: 'M' }); ok(longText.split(/\s+/).length > LONG_WORDS, 'dòng dài giả lập chưa vượt 28 từ');
const r = build(clips, tableLong); ok(!r.bad.length, 'build báo lỗi: ' + r.bad.join(';'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'camb-')); fs.writeFileSync(`${tmp}/g.csv`, r.csv);
execFileSync('node', ['scripts/muse/plan.mjs', `${tmp}/g.csv`, '--out', `${tmp}/plan.json`], { stdio: 'pipe' }); const plan = JSON.parse(fs.readFileSync(`${tmp}/plan.json`, 'utf8'));
ok(plan.length === 7, 'plan.json phải có 7 tệp, có ' + plan.length);
for (const [i, p] of plan.entries()) { const want = tableLong.get(clips[i].id).key; ok(p.keys.length === 1 && p.keys[0] === want, `khóa ${clips[i].id}: ${p.keys} ≠ ${want}`); ok(!p.long, 'không được vào lớp long (khóa thường)'); ok(i === 6 || p.inApp, `${clips[i].id} phải khớp câu có sẵn trong app (inApp)`); }
ok(plan[6].maxsec === LONG_SEC && plan.slice(0, 6).every(p => !p.maxsec), 'maxsec chỉ ở clip dài');
// id/chữ lệch → đỏ; tran_giay ngoài 16–90 → plan.mjs đỏ
ok(build([{ id: 'a2t99-p1u01l01', text: 'x' }], table).bad.length === 1, 'id lạ phải báo lỗi'); ok(build([{ id: clips[0].id, text: 'khác hẳn' }], table).bad.length === 1, 'chữ lệch phải báo lỗi');
fs.writeFileSync(`${tmp}/b.csv`, r.csv.replace(/,90\n/, ',200\n')); let e = ''; try { execFileSync('node', ['scripts/muse/plan.mjs', `${tmp}/b.csv`, '--out', `${tmp}/p2.json`], { stdio: 'pipe' }); } catch (x) { e = String(x.stderr); } ok(/tran_giay/.test(e), 'tran_giay 200 phải bị từ chối');
// cổng: maxsec chuyển từ plan → ingest.py → av3lib.gate; mặc định 15 s không đổi
const ing = fs.readFileSync('scripts/muse/ingest.py', 'utf8'), lib = fs.readFileSync('scripts/audio-v3/av3lib.py', 'utf8');
ok((ing.match(/maxsec=it\.get\('maxsec', 15\)/g) || []).length === 3, 'ingest.py: 3 lời gọi gate (đường thường) phải truyền maxsec'); ok(/human=False, maxsec=15\)/.test(lib) && /<= maxsec: return/.test(lib), 'av3lib.gate: maxsec mặc định 15');
if (bad) process.exit(1); console.log(`✓ camb-long: ${plan.length} clip mẫu → khóa -s3 thường, clip dài maxsec ${LONG_SEC}, ngắn giữ 15 s, id/chữ lệch đỏ`);
