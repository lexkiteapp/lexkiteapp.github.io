#!/usr/bin/env node
// City (docs/specs/muse-city-voices): dựng CSV nạp Muse từ các tệp txt đã giao Muse ("STT | tên tệp | câu", tiêu đề có mã giọng app) rồi ĐỐI CHIẾU với thư mục mp3 trả về.
//   node scripts/muse/city-csv.mjs <thư-mục-txt> <thư-mục-mp3 (full/<nhân vật>/<khóa>.mp3)> <csv-ra> [báo-cáo.json]
// Mỗi dòng: khoá tính lại lineKey(mã giọng, câu) phải == khoá trong tên tệp (cảnh báo lệch băm); tệp mp3 không có dòng → "thừa"; dòng không có mp3 → "thiếu".
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path';
const [txtDir, mp3Dir, outCsv, rep] = process.argv.slice(2); if (!outCsv) { console.error('dùng: city-csv.mjs <txt> <mp3> <csv-ra> [báo-cáo.json]'); process.exit(1); }
const x = {}; vm.createContext(x); x.self = x; vm.runInContext(fs.readFileSync('web/js/listen/kvoice.js', 'utf8'), x);
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const have = new Set(walk(mp3Dir).filter(f => f.endsWith('.mp3')).map(f => path.relative(mp3Dir, f).replace(/\\/g, '/')));
const esc = v => '"' + String(v).replace(/"/g, '""') + '"'; const out = ['id,cau_EN,giong,ten_tep_dich'], seen = new Set(), R = { dong: 0, khop: 0, thieu: [], lechBam: [], trung: 0, thua: [] };
for (const f of walk(txtDir).filter(f => f.endsWith('.txt')).sort()) {
  const L = fs.readFileSync(f, 'utf8').split('\n'), h = L.find(l => l.startsWith('SERI ')); if (!h) continue;
  const m = /^SERI (S\d+) · nhân vật (.+?) · giọng (?:nữ|nam) \(mã app (\w+)\)/.exec(h); if (!m) { console.error('tiêu đề lạ:', h.slice(0, 80)); process.exit(1); }
  const [, serie, name, voice] = m;
  for (const l of L) { const r = /^(\d+) \| (\S+\.mp3) \| (.+)$/.exec(l.trim()); if (!r) continue; R.dong++;
    const [, no, file, text] = r, fk = /\/([0-9a-z]+)\.mp3$/.exec(file)?.[1], k = x.KVoice.lineKey(voice, text);
    if (fk !== k) { R.lechBam.push({ file, text: text.slice(0, 60), tinh: k }); continue; }
    if (seen.has(file)) { R.trung++; continue; } seen.add(file);
    if (!have.has(file)) { R.thieu.push(file); continue; }
    R.khop++; out.push([`${serie}-${path.basename(f, '.txt')}-${no}`, esc(text), esc(`${name} (${voice === 'af_heart' ? 'nữ' : 'nam'}; ${voice})`), file].join(',')); } }
for (const f of have) if (!seen.has(f)) R.thua.push(f);
fs.writeFileSync(outCsv, '﻿' + out.join('\n') + '\n'); const s = { dong: R.dong, khop: R.khop, thieu: R.thieu.length, lechBam: R.lechBam.length, trung: R.trung, mp3Thua: R.thua.length, mp3: have.size };
if (rep) fs.writeFileSync(rep, JSON.stringify({ ...s, thieu: R.thieu, lechBam: R.lechBam, thua: R.thua }, null, 1)); console.log(JSON.stringify(s));
if (R.lechBam.length || R.thieu.length) console.log('mẫu lệch/thiếu:', JSON.stringify([...R.lechBam.slice(0, 3), ...R.thieu.slice(0, 3)]));
