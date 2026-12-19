// Cổng ASR audio-v3: số điện thoại đọc từng chữ số vs máy ghi liền/nhóm khác → gộp token toàn chữ số trước khi so; chuỗi chữ số vẫn phải khớp (scripts/audio-v3/av3lib.py _dig). Ngưỡng WER không đổi.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('✗ ' + m); } };
const src = fs.readFileSync('scripts/audio-v3/av3lib.py', 'utf8');
const m = /def _dig\(t\):[\s\S]*?\n    return [^\n]*\n/.exec(src); ok(!!m, 'có _dig trong av3lib.py');
const pd = /def phone_dash\(t\):[\s\S]*?\n    return [^\n]*\n/.exec(src); ok(!!pd, 'có phone_dash'); ok(/phone_dash\(it\['text'\]\)/.test(fs.readFileSync('scripts/muse/ingest.py', 'utf8')), 'ingest.py gọi phone_dash trước spoken()');
const py = `import re\n${pd ? pd[0] : ''}${m ? m[0] : ''}
import json
print(json.dumps([_dig('it s 0 7 7 3 4 5 9 2 6 1 8'.split()), _dig('it s 07734 592618'.split()), _dig('it s 07 945 318 662'.split()), _dig('it s 07945 318 662'.split()), _dig('room 12 at 5 pm'.split()), _dig('07734 592619'.split()), _dig('it s 7734 592618'.split()), _dig('it s 07734592618'.split()), phone_dash('It s 0, 7, 7, 3, 4 – 5, 9, 2, 6, 1, 8.'), phone_dash('Pages 5–10 and 2 – 3'), phone_dash('Open 9 – 5, Monday')]))`;
const o = JSON.parse(execFileSync('python3', ['-c', py], { encoding: 'utf8' }));
ok(o[0].join(' ') === o[1].join(' ') && o[1].join(' ') === o[6].join(' ') && o[6].join(' ') === o[7].join(' '), 'đọc từng chữ số ≙ ghi liền ≙ Whisper bỏ số 0 đầu ("7734 592618")');
ok(o[2].join(' ') === o[3].join(' '), '"07 945 318 662" ≙ "07945 318 662"');
ok(o[4].join(' ') === 'room 12 at 5 pm', 'số rời bị chữ ngăn → giữ nguyên');
ok(o[8] === 'It s 0, 7, 7, 3, 4 5, 9, 2, 6, 1, 8.', 'gạch ngang giữa hai nhóm chữ số đọc từng chữ → khoảng ngắt'); ok(o[9] === 'Pages 5–10 and 2 – 3' && o[10] === 'Open 9 – 5, Monday', 'khoảng "5–10", "9 – 5, …" giữ nguyên (đọc "to")');
ok(o[5][0] !== o[1][1], 'sai một chữ số vẫn khác');
ok(/h = _optalign\(ref, r, h\)/.test(src) && /WER_MAX, EDGE_MAX, GAP_MAX, WPS = 3\.5, 0\.10,/.test(src), 'nối _dig vào _wer; WER_MAX giữ 0.10');
if (bad) process.exit(1); console.log('✓ digit-join: gộp chữ số liền nhau khi chấm WER, ngưỡng giữ nguyên');
