// 🎙 Khóa `<lang>:muse` (bản thu người bản ngữ, tầng L) nối vào app: KVoice.langKey trả khóa chỉ khi đã có -s3, mặc định bật, kill switch riêng; ui.js phát và lùi về giọng máy khi lỗi; khóa == khóa plan.mjs.
import fs from 'node:fs'; import vm from 'node:vm';
const ui = fs.readFileSync('web/js/ui.js', 'utf8'), plan = fs.readFileSync('scripts/muse/plan.mjs', 'utf8'), errs = [];
if (!/lineKey\(`\$\{L\}:muse`, text\)/.test(plan)) errs.push('plan.mjs đổi dạng khóa lang:muse → app lệch');
if (!/const v = g\.KVoice\.vOf\(accent, kvoice, text\)/.test(ui)) errs.push('ui.js không dùng KVoice.vOf cho khóa -s3');
if (!/noHq: true, gender \}\); \},\n/.test(ui)) errs.push('lỗi tải không lùi về giọng máy');
const mk = ls => { const x = { localStorage: { getItem: k => (ls && ls[k]) || null } }; x.self = x; vm.createContext(x); vm.runInContext(fs.readFileSync('web/js/listen/kvoice.js', 'utf8'), x); return x; };
const x = mk(), K = x.KVoice, T = 'Xin chào.';
for (const l of ['de', 'es', 'fr', 'pt', 'ja', 'ko', 'zh']) if (K.vOf(l + '-XX', 'bf_emma', T) !== 'bf_emma') errs.push(l + ': chưa có bản thu phải giữ giọng cũ');
x.LISTEN_AUDIO_S3 = new Set(['de', 'fr', 'zh'].map(l => K.lineKey(l + ':muse', T)));
for (const l of ['de', 'fr', 'zh']) if (K.vOf(l + '-XX', 'fr_siwis', T) !== l + ':muse') errs.push(l + ': có bản thu phải đổi sang lang:muse');
if (K.vOf('es-ES', 'x', T) !== 'x' || K.vOf('fr-FR', 'x', 'Câu khác.') !== 'x') errs.push('thiếu bản thu của ngôn ngữ/câu đó phải giữ giọng cũ');
for (const a of ['en-US', 'en-GB', 'it-IT']) if (K.vOf(a, 'af_heart', T) !== 'af_heart') errs.push(a + ': phải giữ giọng en');
for (const ls of [{ 'lk.vl': '0' }, { 'lk.cfg': '{"v":{"audio_lang":0}}' }]) { const y = mk(ls); y.LISTEN_AUDIO_S3 = x.LISTEN_AUDIO_S3; if (y.KVoice.vOf('de-DE', 'x', T) !== 'x') errs.push('kill switch không tắt: ' + JSON.stringify(ls)); }
if (errs.length) { console.error('✗ muse-lang-app:\n  ' + errs.join('\n  ')); process.exit(1); }
console.log('✓ muse-lang-app: vOf khớp khóa plan, chỉ phát khi đã có -s3, bật mặc định, kill switch, lỗi → giọng máy');
