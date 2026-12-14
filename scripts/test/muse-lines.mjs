// 🎙 Lời giáo viên Muse (docs/specs/muse-teacher-lines.md): teacherLine chỉ trả câu ĐÃ có bản -s3; không có → null (màn giữ lời cũ); kill switch tắt hẳn; mọi câu khớp CSV lô duyệt.
import fs from 'node:fs'; import vm from 'node:vm';
const mk = ls => { const x = { localStorage: { getItem: k => (ls && ls[k]) || null } }; x.self = x; vm.createContext(x); vm.runInContext(fs.readFileSync('web/js/listen/kvoice.js', 'utf8'), x); return x; };
let x = mk(); const K = x.KVoice, errs = [];
const evs = Object.keys(K.TEACHER_LINES); if (evs.join() !== 'greet,praise,fix,pron,streak,remind,roleplay') errs.push('sự kiện: ' + evs);
const csv = ['lo-01', 'lo-02', 'lo-03'].map(f => fs.readFileSync(`docs/muse/${f}.csv`, 'utf8')).join('\n');
for (const [e, L] of Object.entries(K.TEACHER_LINES)) for (const t of L) if (!csv.includes(t.replace('{N}', 'Emma'))) errs.push(`${e}: "${t}" không có trong CSV lô`);
if (K.teacherLine('praise', 'ama', 0) !== null) errs.push('chưa có -s3 mà vẫn trả câu');
x.LISTEN_AUDIO_S3 = new Set([K.lineKey('af_heart', 'Excellent!'), K.lineKey('am_michael', 'Excellent!'), K.lineKey('af_heart', "Hi, I'm Emma! I'll be your English teacher.")]);
const a = K.teacherLine('praise', 'ama', 5), b = K.teacherLine('praise', 'carlos', 0), c = K.teacherLine('greet', 'ama', 0);
if (!a || a.text !== 'Excellent!' || a.voice !== 'af_heart') errs.push('ama praise: ' + JSON.stringify(a));
if (!b || b.voice !== 'am_michael') errs.push('carlos praise: ' + JSON.stringify(b));
if (!c || !/Emma/.test(c.text)) errs.push('{N} → Emma: ' + JSON.stringify(c));
if (K.teacherLine('fix', 'ama', 0) !== null) errs.push('fix chưa có bản thu mà trả câu');
for (const ls of [{ 'lk.tl': '0' }, { 'lk.cfg': '{"v":{"teacher_lines":0}}' }]) { const y = mk(ls); y.LISTEN_AUDIO_S3 = x.LISTEN_AUDIO_S3; if (y.KVoice.teacherLine('praise', 'ama', 0) !== null) errs.push('kill switch không tắt: ' + JSON.stringify(ls)); }
if (errs.length) { console.error('✗ muse-lines:\n  ' + errs.join('\n  ')); process.exit(1); }
console.log('✓ muse-lines: ' + evs.length + ' sự kiện, chỉ phát lời đã có bản thu -s3, kill switch tắt hẳn');
