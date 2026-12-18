// Gói giọng nghe Cambridge (MUSE-GIONG_cambridge-nghe-*): DE-BAI/clips.json → CSV nạp Muse (plan.mjs) với khóa ĐÚNG khóa app tra (-s3 thường, KHÔNG lớp 'long'):
//   node scripts/muse/camb-csv.mjs <clips.json> [--out docs/muse/<tên>.csv]
// Id clip = <cấp><đề>-p<phần>u<bài>l<dòng> (vd a2t7-p1u01l03) = dòng thứ <dòng> của kịch bản bài <bài> phần <phần> đề <cấp><đề> trong web/cpack/cambridge. Giọng app do KVoice.voices(unit) (người dẫn bm_george…),
// khóa = KVoice.lineKey(giọng, chữ) → nạp thành `<khóa>-s3.mp3` nên audio-coverage nâng đúng câu. Clip > 15 s (>28 từ) ghi `tran_giay`=90: plan.mjs → ingest.py nới RIÊNG độ dài (≤ 90 s), SNR/LUFS/WER giữ nguyên.
import fs from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';

export const LONG_WORDS = 28, LONG_SEC = 90;
const q = s => /[",\n]/.test(s) ? '"' + String(s).replace(/"/g, '""') + '"' : String(s);
export function loadCambridge(root = '.') {
  const c = {}; vm.createContext(c); c.self = c; vm.runInContext(fs.readFileSync(`${root}/web/js/listen/kvoice.js`, 'utf8'), c);
  for (const l of ['a2', 'b1', 'b2', 'c1', 'c2']) { const d = `${root}/web/cpack/cambridge/${l}`; if (fs.existsSync(d)) for (const f of fs.readdirSync(d).filter(f => /^t\d+\.js$/.test(f)).sort()) vm.runInContext(fs.readFileSync(`${d}/${f}`, 'utf8'), c); }
  return c;
}
// Bảng id → {voice, text, key} cho mọi dòng nghe Cambridge trong repo (đếm dòng bỏ `pause`; thử thêm cách đếm cả `pause` nếu id không khớp chữ)
export function lineTable(c) {
  const out = new Map();
  for (const T of c.CAMBRIDGE || []) for (const p of (T.listening || {}).parts || []) (p.units || []).forEach((u, ui) => {
    const v = c.KVoice.voices(u); let n = 0, m = 0;
    for (const l of u.script || []) { m++; const text = l.say || l.t; if (!text || l.pause != null) continue; n++;
      const voice = l.say ? v._narrator : (v[l.s] || v._narrator), pad = x => String(x).padStart(2, '0');
      const row = { voice, text: c.KVoice.plain(text).trim(), key: c.KVoice.lineKey(voice, text) };
      out.set(`${T.level}t${T.n}-p${p.n}u${pad(ui + 1)}l${pad(n)}`, row); const alt = `${T.level}t${T.n}-p${p.n}u${pad(ui + 1)}l${pad(m)}`; if (!out.has(alt)) out.set(alt, { ...row, alt: true }); } });
  return out;
}
export function build(clips, table) {
  const rows = [['id', 'cau_EN', 'giong', 'ten_tep_dich', 'khoa', 'tran_giay']], bad = [];
  for (const k of clips) { const t = table.get(k.id), want = String(k.text).trim();
    if (!t) { bad.push(`${k.id}: không có trong web/cpack/cambridge (đề chưa gộp?)`); continue; }
    if (t.text !== want) { bad.push(`${k.id}: chữ lệch (app "${t.text.slice(0, 40)}…" ≠ gói "${want.slice(0, 40)}…")`); continue; }
    const words = want.split(/\s+/).length; rows.push([k.id, want, t.voice, `${k.id}.wav`, t.key, words > LONG_WORDS ? LONG_SEC : '']); }
  return { csv: rows.map(r => r.map(q).join(',')).join('\n') + '\n', bad, n: rows.length - 1 };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const A = process.argv.slice(2), src = A.find(a => /\.json$/.test(a)); if (!src) { console.error('Dùng: node scripts/muse/camb-csv.mjs <clips.json> [--out x.csv]'); process.exit(2); }
  const r = build(JSON.parse(fs.readFileSync(src, 'utf8')), lineTable(loadCambridge())), out = A.includes('--out') ? A[A.indexOf('--out') + 1] : '';
  if (r.bad.length) { console.error(`✗ ${r.bad.length} clip không khớp:\n  ` + r.bad.slice(0, 20).join('\n  ')); process.exit(1); }
  if (out) fs.writeFileSync(out, r.csv); else process.stdout.write(r.csv); console.error(`camb-csv: ${r.n} clip → ${out || 'stdout'}`);
}
