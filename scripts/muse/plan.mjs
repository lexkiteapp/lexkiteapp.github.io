// Lô thu Muse (docs/MUSE.md): CSV kịch bản → kế hoạch nạp .muse/plan.json = [{file, keys, text, inApp}] (CI: audio-v3.yml job muse).
//   node scripts/muse/plan.mjs docs/muse/lo-01.csv [--out .muse/plan.json]
// Cột `khoa` (lô sinh từ corpus – batches.mjs): các khóa dùng chung MỘT bản thu (Anh/Mỹ, giọng khác nhau cùng chữ) → bản thu nạp thành MỖI khóa một tệp -s3.
// Giọng Muse → giọng app: Emma → af_heart (Ama US), James → am_michael (Carlos). Khóa = KVoice.lineKey(giọng, câu) – ĐÚNG khóa app tra (UI.tts), nên tệp nạp thành `<khóa>-s3.mp3`
// dùng lại nguyên cơ chế -s3 (lười, đường lùi về giọng cũ, kill switch lk.cfg.v.audio_v3=0, hoàn tác theo tầng). inApp=false: câu chưa có trong app (đề xuất) – vẫn nạp, chờ nối lời.
import fs from 'node:fs'; import vm from 'node:vm'; import { collect } from '../sentence-audio/corpus.mjs';
const A = process.argv, csv = A[2], out = A.includes('--out') ? A[A.indexOf('--out') + 1] : '.muse/plan.json', VOICE = { emma: 'af_heart', james: 'am_michael' };
const rows = []; { const s = fs.readFileSync(csv, 'utf8').replace(/^﻿/, ''); let f = [], q = false, c = '';
  for (let i = 0; i <= s.length; i++) { const ch = s[i]; if (q) { if (ch === '"' && s[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { f.push(c); c = ''; } else if (ch === '\n' || ch === undefined) { f.push(c.replace(/\r$/, '')); c = ''; if (f.length > 1) rows.push(f); f = []; } else c += ch; } }
const H = rows.shift(), ix = k => H.indexOf(k), x = {}; vm.createContext(x); x.self = x; vm.runInContext(fs.readFileSync('web/js/listen/kvoice.js', 'utf8'), x);
const { jobs } = collect(), plan = rows.map(r => { const who = r[ix('giong')].toLowerCase(), voice = VOICE[who], text = r[ix('cau_EN')].trim(), kc = ix('khoa') >= 0 ? r[ix('khoa')] : '',
  keys = kc ? kc.split(';') : [x.KVoice.lineKey(voice, text)]; return { file: r[ix('ten_tep_dich')], keys, text, inApp: keys.every(k => jobs.has(k)) }; });
fs.mkdirSync(out.replace(/\/[^/]*$/, '') || '.', { recursive: true }); fs.writeFileSync(out, JSON.stringify(plan));
console.log(`muse plan: ${plan.length} tệp · khớp câu có sẵn trong app ${plan.filter(p => p.inApp).length} · ${plan.reduce((n, p) => n + p.keys.length, 0)} khóa · đề xuất (chưa có trong app) ${plan.filter(p => !p.inApp).length}`);
