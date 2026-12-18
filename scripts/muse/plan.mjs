// Lô thu Muse (docs/MUSE.md): CSV kịch bản → kế hoạch nạp .muse/plan.json = [{file, keys, text, inApp}] (CI: audio-v3.yml job muse).
//   node scripts/muse/plan.mjs docs/muse/lo-01.csv [more.csv…] [--out .muse/plan.json]     |     node scripts/muse/plan.mjs --scan .muse-in   (mọi *.csv trong nhánh trung chuyển: nhiều lô một lần nạp)
// Cột `khoa` (lô sinh từ corpus – batches.mjs): các khóa dùng chung MỘT bản thu (Anh/Mỹ, giọng khác nhau cùng chữ) → bản thu nạp thành MỖI khóa một tệp -s3.
// Giọng Muse → giọng app: Emma → af_heart (Ama US), James → am_michael (Carlos). Khóa = KVoice.lineKey(giọng, câu) – ĐÚNG khóa app tra (UI.tts), nên tệp nạp thành `<khóa>-s3.mp3`
// dùng lại nguyên cơ chế -s3 (lười, đường lùi về giọng cũ, kill switch lk.cfg.v.audio_v3=0, hoàn tác theo tầng). inApp=false: câu chưa có trong app (đề xuất) – vẫn nạp, chờ nối lời.
import fs from 'node:fs'; import vm from 'node:vm'; import { collect } from '../sentence-audio/corpus.mjs';

const A = process.argv.slice(2), out = A.includes('--out') ? A[A.indexOf('--out') + 1] : '.muse/plan.json', VOICE = { emma: 'af_heart', james: 'am_michael' }, LANG = { de: 'de', deutsch: 'de', es: 'es', 'español': 'es', fr: 'fr', 'français': 'fr', pt: 'pt', 'português': 'pt', ja: 'ja', '日本語': 'ja', ko: 'ko', '한국어': 'ko', zh: 'zh', '中文': 'zh', en: 'en' };
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : /\.csv$/i.test(e.name) ? [`${d}/${e.name}`] : []);
const files = A.includes('--scan') ? walk(A[A.indexOf('--scan') + 1]).sort() : A.filter((a, i) => /\.csv$/i.test(a) && A[i - 1] !== '--out');
if (!files.length) { console.error('không có CSV'); process.exit(1); }
const parse = csv => { const rows = [], s = fs.readFileSync(csv, 'utf8').replace(/^\uFEFF/, ''); let f = [], q = false, c = '';
  for (let i = 0; i <= s.length; i++) { const ch = s[i]; if (q) { if (ch === '"' && s[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { f.push(c); c = ''; } else if (ch === '\n' || ch === undefined) { f.push(c.replace(/\r$/, '')); c = ''; if (f.length > 1) rows.push(f); f = []; } else c += ch; }
  return rows; };
const x = {}; vm.createContext(x); x.self = x; vm.runInContext(fs.readFileSync('web/js/listen/kvoice.js', 'utf8'), x);
const { jobs } = collect(), seen = new Set(), plan = [];
for (const csv of files) { const rows = parse(csv), H = rows.shift(), ix = k => H.indexOf(k);
  for (const r of rows) { const file = r[ix('ten_tep_dich') >= 0 ? ix('ten_tep_dich') : ix('ten_tep')]; if (seen.has(file)) continue; seen.add(file);
    const cEN = ix('cau_EN') >= 0 ? ix('cau_EN') : ix('chu_can_doc'), cFile = ix('ten_tep_dich') >= 0 ? ix('ten_tep_dich') : ix('ten_tep'); 
    const L = ix('ngon_ngu') >= 0 ? LANG[(r[ix('ngon_ngu')] || '').trim().toLowerCase()] : '', who = r[ix('giong')].toLowerCase(), text = r[cEN].trim();
    if (ix('kich_ban') >= 0) { const id = r[ix('id')].trim(); if (!/^(ls|dA|dB)\d{3}$/.test(id)) { console.error(`khóa lớp long không hợp lệ: "${id}" (${r[cFile]})`); process.exit(1); } plan.push({ file, keys: [id], text, inApp: false, long: true }); continue; }   // lớp 'long' (nghe thi ls###, hội thoại dA/dB###; docs/specs/long-audio-ingest.md): khóa = id, KHÔNG phải lineKey; trần 90 s, tầng G
    if (L && L !== 'en') { const k = x.KVoice.lineKey(`${L}:muse`, text); plan.push({ file: r[cFile], keys: [k], text, inApp: false, lang: L, pub: !/lang-C-trial/.test(csv) }); continue; }   // ngôn ngữ đích: khoá lang|giọng|chữ (không đụng khoá en); lô thử (lang-C-trial*.csv) chỉ đo; CSV khác (pub) → clip đạt xuất bản vào -s3 theo khoá lang:muse, tầng L
    const voice = VOICE[who] || (/\b(af_\w+|am_\w+|bf_\w+|bm_\w+)\b/.exec(who) || [])[1];   // City: "Tên (nữ|nam; mã app af_heart|am_michael)" → mã giọng của app; không phải Emma/James mà không có mã → lỗi (không đoán)
    if (!voice) { console.error(`giọng không rõ: "${r[ix('giong')]}" (${r[cFile]})`); process.exit(1); }
    const fk = /(?:^|\/)([0-9a-z]+)\.mp3$/.exec(r[cFile] || '')?.[1], wantK = x.KVoice.lineKey(voice, text);
    if (ix('giong') >= 0 && !VOICE[who] && fk && fk !== wantK) { console.error(`khóa tên tệp ${fk} ≠ khóa tính lại ${wantK} (${r[cFile]}) – lệch băm/chữ`); process.exit(1); }   // gói City đặt tên tệp = khóa: bắt lệch
    const ms = ix('tran_giay') >= 0 ? Number(r[ix('tran_giay')]) : 0, maxsec = ms > 15 && ms <= 90 ? ms : 0;   // lớp 'dài' của khóa thường (bài nghe Cambridge): nới RIÊNG độ dài ≤ ms giây (15 < ms ≤ 90), mọi ngưỡng khác giữ
    if (ms && !maxsec) { console.error(`tran_giay phải 16–90: "${r[ix('tran_giay')]}" (${r[cFile]})`); process.exit(1); }
    const kc = ix('khoa') >= 0 ? r[ix('khoa')] : '', keys = kc ? kc.split(';') : [wantK];
    plan.push({ file, keys, text, inApp: keys.every(k => jobs.has(k)), ...(VOICE[who] ? {} : { tier: 'C' }), ...(maxsec ? { maxsec } : {}) }); } }   // tier C = giọng nhân vật City (hoàn tác riêng: rollback.mjs --tier C)

fs.mkdirSync(out.replace(/\/[^/]*$/, '') || '.', { recursive: true }); fs.writeFileSync(out, JSON.stringify(plan));
console.log(`muse plan: ${plan.length} tệp · khớp câu có sẵn trong app ${plan.filter(p => p.inApp).length} · ${plan.reduce((n, p) => n + p.keys.length, 0)} khóa · đề xuất (chưa có trong app) ${plan.filter(p => !p.inApp).length}`);
