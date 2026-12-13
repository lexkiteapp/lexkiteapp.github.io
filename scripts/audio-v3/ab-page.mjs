// Dựng trang nghe so sánh A/B cũ ↔ mới (12 câu): web/ab/tts/index.html + old/ + new/ (mp3 nhỏ ~40 KB/câu). Đầu vào = artifact của tts-bench.yml (cấu hình old-prod, new-v3) + score.json.
//   node scripts/audio-v3/ab-page.mjs <thư mục audio của bench> <score.json> [web/ab/tts]
import fs from 'node:fs';
const [AUD, SC, OUT = 'web/ab/tts'] = process.argv.slice(2), S = JSON.parse(fs.readFileSync(new URL('../tts-bench/sentences.json', import.meta.url))).items;
const rows = JSON.parse(fs.readFileSync(SC, 'utf8')).rows, by = (cfg, id) => rows.find(r => r.cfg === cfg && r.id === id) || {};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
for (const d of ['old', 'new']) fs.mkdirSync(`${OUT}/${d}`, { recursive: true });
const avg = cfg => { const r = rows.filter(x => x.cfg === cfg), m = k => (r.reduce((a, x) => a + (x[k] || 0), 0) / Math.max(1, r.length)).toFixed(2); return { mos: m('mos'), wer: (100 * m('wer')).toFixed(1), lufs: m('lufs') }; };
const A = avg('old-prod'), B = avg('new-v3'), cell = (cfg, id, dir) => { const r = by(cfg, id); return fs.existsSync(`${AUD}/${cfg}/${id}.mp3`) ? (fs.copyFileSync(`${AUD}/${cfg}/${id}.mp3`, `${OUT}/${dir}/${id}.mp3`), `<audio controls preload="none" src="${dir}/${id}.mp3"></audio><small>MOS ${r.mos} · WER ${(100 * r.wer).toFixed(0)}% · ${r.lufs} LUFS · nghỉ ≤ ${r.max_gap}s</small>`) : '<small>không có (trượt cổng)</small>'; };
const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Nghe so sánh giọng cũ ↔ mới</title>
<style>body{font:16px/1.5 system-ui,sans-serif;margin:0 auto;max-width:960px;padding:16px;color:#16202a;background:#fff}h1{font-size:22px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #d9e0e6;padding:10px 8px;vertical-align:top;text-align:left}audio{width:100%;min-width:200px;display:block}small{color:#4a5864;display:block;margin-top:4px}.s{font-weight:600}.k{color:#4a5864;font-size:14px}.sum td{font-weight:700}@media(prefers-color-scheme:dark){body{background:#101820;color:#e8eef3}td,th{border-color:#2a3744}small,.k{color:#a9b6c2}}</style></head><body>
<h1>Nghe so sánh giọng đọc: cũ ↔ mới (LX-1016)</h1>
<p class="k">12 câu cố định, cùng giọng Ama/Carlos. <b>Cũ</b> = đường ống hiện tại (kokoro-js q8, mọi quãng nghỉ ≤ 0,3 s, chưa chuẩn hoá độ to). <b>Mới</b> = audio-v3 (số/viết tắt thành chữ, câu ngắn đọc nguyên khối, câu dài tách cụm ý, chuẩn hoá −16 LUFS, qua cổng MOS/WER/lặng). MOS = UTMOS22 dự đoán (cao = tự nhiên). Chi tiết: docs/TTS-BENCH.md.</p>
<table><thead><tr><th>Câu</th><th>Cũ</th><th>Mới</th></tr></thead><tbody>
${S.map(i => `<tr><td><span class="s">${esc(i.id)} · ${esc(i.who)}</span><br>${esc(i.text)}<small>${esc(i.cat)}</small></td><td>${cell('old-prod', i.id, 'old')}</td><td>${cell('new-v3', i.id, 'new')}</td></tr>`).join('\n')}
<tr class="sum"><td>Trung bình 12 câu</td><td>MOS ${A.mos} · WER ${A.wer}% · ${A.lufs} LUFS</td><td>MOS ${B.mos} · WER ${B.wer}% · ${B.lufs} LUFS</td></tr></tbody></table></body></html>
`;
fs.writeFileSync(`${OUT}/index.html`, html); console.log(`✓ ${OUT}/index.html · cũ MOS ${A.mos} → mới ${B.mos}`);
