// docs/muse/long-*.csv (kịch bản 160 bài nghe dài: ls### nghe thi, dA/dB### hội thoại) → web/cpack/longaudio/data.js (g.LONG_AUDIO = { ls:[…], d:[…] }). docs/specs/long-audio-ingest.md
//   node scripts/muse/long-data.mjs          (ghi)        node scripts/muse/long-data.mjs --check   (đỏ nếu tệp lệch CSV)
import fs from 'node:fs';
const parse = s => { const rows = []; let f = [], q = false, c = '';
  for (let i = 0; i <= s.length; i++) { const ch = s[i]; if (q) { if (ch === '"' && s[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { f.push(c); c = ''; } else if (ch === '\n' || ch === undefined) { f.push(c.replace(/\r$/, '')); if (f.some(x => x)) rows.push(f); f = []; c = ''; } else c += ch; }
  return rows; };
const ACC = { UK: 'en-GB', US: 'en-US', AU: 'en-AU' };
const out = { ls: [], d: [] };
for (const f of fs.readdirSync('docs/muse').filter(f => /^long-.*\.csv$/.test(f)).sort()) {
  const rows = parse(fs.readFileSync(`docs/muse/${f}`, 'utf8').replace(/^﻿/, '')), H = rows.shift(), ix = k => H.indexOf(k);
  for (const r of rows) {
    const id = r[ix('id')].trim(), lines = r[ix('kich_ban')].split('\n').map(l => /^([FM]-(?:UK|US|AU)):\s*(.+)$/.exec(l.trim())).filter(Boolean).map(m => [m[1], m[2]]);
    if (!lines.length) throw new Error(`${id}: kịch bản rỗng`);
    const who = [...new Set(lines.map(l => l[0]))];
    (id.startsWith('ls') ? out.ls : out.d).push({ id, g: r[ix('nhom')].trim(), t: r[ix('muc_tieu')].trim(), w: who, a: [...new Set(who.map(x => ACC[x.slice(2)]))], l: lines });
  }
}
for (const k of Object.keys(out)) out[k].sort((a, b) => a.id < b.id ? -1 : 1);
const js = `/* 160 bài nghe dài có bản thu người thật (Muse): ls### nghe thi (Cambridge/IELTS/TOEIC), dA/dB### hội thoại A2–B1. TỰ SINH: node scripts/muse/long-data.mjs từ docs/muse/long-*.csv (docs/specs/long-audio-ingest.md). l = [[người nói "F-UK"…, lời]]. Âm thanh: <id>-s3.mp3, chỉ phát id có trong LONG_AUDIO_OK (keys.js). */\n(function (g) { g.LONG_AUDIO = ${JSON.stringify(out)}; })(typeof self !== 'undefined' ? self : this);\n`;
const P = 'web/cpack/longaudio/data.js';
if (process.argv.includes('--check')) { if (!fs.existsSync(P) || fs.readFileSync(P, 'utf8') !== js) { console.error(`✗ ${P} lệch docs/muse/long-*.csv – chạy node scripts/muse/long-data.mjs`); process.exit(1); } console.log(`✓ longaudio/data.js khớp CSV (${out.ls.length} nghe thi · ${out.d.length} hội thoại)`); }
else { fs.mkdirSync('web/cpack/longaudio', { recursive: true }); fs.writeFileSync(P, js); console.log(`longaudio/data.js: ${out.ls.length} nghe thi · ${out.d.length} hội thoại · ${(js.length / 1024).toFixed(0)} KB`); }
