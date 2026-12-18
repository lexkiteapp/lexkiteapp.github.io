// Chỉ mục lớp 'long' (nghe thi ls###, hội thoại dA/dB###; docs/specs/long-audio-ingest.md): sổ khóa infra/long-keys.txt → web/cpack/longaudio/keys.js (g.LONG_AUDIO_OK).
// Tách khỏi s3-index (khóa băm câu): khóa đây là id bài, app chỉ phát bài có mp3 thật. Kill switch dùng chung audio_v3=0 (cpack/longaudio/app.js).
import fs from 'node:fs';
export const LONG_KEYS = 'infra/long-keys.txt', LONG_JS = 'web/cpack/longaudio/keys.js', LONG_RE = /^(ls|dA|dB)\d{3}$/;
export const readLong = () => new Set((fs.existsSync(LONG_KEYS) ? fs.readFileSync(LONG_KEYS, 'utf8') : '').split('\n').filter(k => LONG_RE.test(k)));
export function writeLong(keys) {
  const ks = [...keys].filter(k => LONG_RE.test(k)).sort();
  fs.mkdirSync('web/cpack/longaudio', { recursive: true }); fs.writeFileSync(LONG_KEYS, ks.length ? ks.join('\n') + '\n' : '');
  fs.writeFileSync(LONG_JS, `/* Id bài nghe dài đã có bản thu người thật (tự sinh bởi scripts/audio-v3/long.mjs từ infra/long-keys.txt; docs/specs/long-audio-ingest.md). */\n(function (g) { g.LONG_AUDIO_OK = new Set(${JSON.stringify(ks)}); })(typeof self !== 'undefined' ? self : this);\n`);
  return ks.length;
}
if (process.argv[1] && process.argv[1].endsWith('long.mjs') && process.argv.includes('--init')) writeLong(readLong());
