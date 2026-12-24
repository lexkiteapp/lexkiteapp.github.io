// Khoá: lời giải tiếng Việt của bài tự luận không vào kho giọng tiếng Anh; mọi ex khác giữ nguyên; app không đọc d.ex.
import fs from 'node:fs'; import { drillNote, collect } from '../sentence-audio/corpus.mjs';
const bad = [], ok = (c, m) => { if (!c) bad.push(m); };
ok(drillNote({ t: 'fill', q: 'x' }, 'cut down on = giảm bớt, cụm ba thành phần.'), 'lời giải tiếng Việt của drill phải bị loại');
ok(!drillNote({ t: 'fill', q: 'x' }, 'Use "does" with a singular subject.'), 'ex tiếng Anh của drill phải giữ');
ok(drillNote({ t: 'combine', q: 'x' }, 'Sau want to dùng be able to, không dùng can.'), 'lời giải chỉ có dấu huyền/mũ cũng phải bị loại');
ok(drillNote({ t: 'fill', parts: ['a', 'b'] }, 'Sau want to dùng be able to.') && drillNote({ t: 'fill', start: 'x' }, 'Sau want to dùng be able to.'), 'bài có parts/start (không có q) cũng là drill: lời giải tiếng Việt bị loại');
ok(!drillNote({ t: 'fill', q: 'x' }, 'Use "a" before café.'), 'é trong tiếng Anh không tính là tiếng Việt');
ok(!drillNote({ title: 'x' }, 'Câu ví dụ có dấu'), 'ex không thuộc drill không bị loại');
const n = collect().jobs.size;
ok(n > 65000, 'kho câu hụt bất thường: ' + n);
const src = fs.readFileSync('web/js/grammar.js', 'utf8');
ok(!/(speak|tts|sayLine|sayBtn)\([^;\n]{0,80}\bd\.ex\b/.test(src), 'grammar.js đọc to d.ex → phải thu giọng, bỏ luật loại');
if (bad.length) { console.error('✗ audio-drill-note:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('✓ audio-drill-note');
