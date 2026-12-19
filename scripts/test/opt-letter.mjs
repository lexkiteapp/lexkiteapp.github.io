// Cổng ASR audio-v3: tiền tố phương án đề thi ("C." → máy nghe "See,") khớp phát âm; CHỈ ở tiền tố, ngưỡng WER chung không đổi (scripts/audio-v3/optletter.py).
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('✗ ' + m); } };
const py = `
import sys, json; sys.path.insert(0, 'scripts/audio-v3'); from optletter import align, prefix_letter
T = lambda s: s.lower().replace(',', '').replace('.', '').replace('(', '').replace(')', '').split()
out = {}
out['c_see'] = align('C. Not until next Monday.', T('c not until next monday'), T('see, not until next monday'))
out['a_ay'] = align('A. Yes, I live nearby.', T('a yes i live nearby'), T('ay, yes i live nearby'))
out['paren'] = align('(C) Some customers are waiting in line.', T('c some customers are waiting in line'), T('see some customers are waiting in line'))
out['b_bee'] = align('B. One of the women.', T('b one of the women'), T('bee one of the women'))
out['d_dee'] = align('D. They are.', T('d they are'), T('dee they are'))
out['real_word'] = align('C. Not until next Monday.', T('c not until next monday'), T('sea shells not until next monday'))
out['wrong_letter'] = align('C. Not until next Monday.', T('c not until next monday'), T('bee not until next monday'))
out['no_prefix'] = align('See you on Thursday.', T('see you on thursday'), T('see you on thursday'))
out['sea_noprefix'] = align('Sea water is cold.', T('sea water is cold'), T('see water is cold'))
out['lower_prefix'] = align('c. not', T('c not'), T('see not'))
out['paren_a'] = align('(A) The women are shaking hands.', T('the women are shaking hands'), T('a the women are shaking hands'))
out['paren_c'] = align('(C) Some customers wait.', T('some customers wait'), T('see some customers wait'))
out['paren_wrong'] = align('(C) Some customers wait.', T('some customers wait'), T('bee some customers wait'))
out['paren_aa'] = align('(A) A man is watering a plant.', T('a man is watering a plant'), T('a a man is watering a plant'))
out['paren_aa0'] = align('(A) A man is watering a plant.', T('a man is watering a plant'), T('a man is watering a plant'))
out['pl'] = [prefix_letter(x) for x in ('A. x', '(B) x', 'Hi. x', 'C.x', 'A', 'See, x')]
print(json.dumps(out))`;
const o = JSON.parse(execFileSync('python3', ['-c', py], { encoding: 'utf8' }));
ok(o.c_see[0] === 'c' && o.c_see.join(' ') === 'c not until next monday', '"See, …" khớp "C. …"');
ok(o.a_ay[0] === 'a', '"Ay, …" khớp "A. …"');
ok(o.paren[0] === 'c', '"(C) …" ← "see"');
ok(o.paren_a.join(' ') === 'the women are shaking hands' && o.paren_c[0] === 'some', '"(A) …": ref mất chữ cái (chuẩn hoá xoá ngoặc) → bỏ tên chữ cái ở bản nghe');
ok(o.paren_aa.join(' ') === 'a man is watering a plant' && o.paren_aa0.join(' ') === 'a man is watering a plant', '"(A) A man…": nghe "A. A man" → bỏ chữ cái thừa; nghe "A man" giữ nguyên');
ok(o.paren_wrong[0] === 'bee', '"(C)" nghe "bee" vẫn trượt');
ok(o.b_bee[0] === 'b' && o.d_dee[0] === 'd', 'B→bee, D→dee');
ok(o.real_word[0] === 'c' && o.real_word[1] === 'shells' && o.real_word.length === 6, 'chỉ đổi tên chữ cái; từ thừa/khác thật sự vẫn còn → vẫn tính lỗi');
ok(o.wrong_letter[0] === 'bee', 'chữ cái KHÁC ("C." nghe "bee") vẫn trượt');
ok(o.no_prefix[0] === 'see' && o.sea_noprefix[0] === 'see', 'không có tiền tố phương án → không đụng');
ok(o.lower_prefix[0] === 'see', 'chỉ chữ HOA + dấu chấm/ngoặc mới là tiền tố');
ok(JSON.stringify(o.pl) === JSON.stringify(['a', 'b', '', '', '', '']), 'prefix_letter ' + JSON.stringify(o.pl));
const lib = fs.readFileSync('scripts/audio-v3/av3lib.py', 'utf8');
ok(/from optletter import align as _optalign/.test(lib) && /h = _optalign\(ref, r, h\)/.test(lib), '_wer gọi optletter.align');
ok(/WER_MAX = 0\.10|WER_MAX = 0.10/.test(lib) || /, 0\.10,/.test(lib), 'ngưỡng WER_MAX giữ 0,10');
if (bad) process.exit(1); console.log('✓ opt-letter: tiền tố phương án khớp tên chữ cái, từ khác vẫn trượt, ngưỡng không đổi');
