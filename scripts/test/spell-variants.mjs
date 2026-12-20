// Cổng ASR audio-v3: biến thể chính tả đồng nghĩa (scripts/audio-v3/spellvar.py) – đúng 6 mục cố định, hai chiều, từ sai thật vẫn trượt; ngưỡng WER không đổi.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('✗ ' + m); } };
const py = `
import sys, json; sys.path.insert(0, 'scripts/audio-v3'); from spellvar import canon, VARIANTS
C = lambda s: canon(s.split())
def wer(a, b):
    r, h = C(a), C(b); d = list(range(len(h) + 1))
    for i, x in enumerate(r, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(h, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1] / max(1, len(r))
pairs = [('ok what is it', 'okay what is it'), ('i will e mail you now', 'i will email you now'), ('it does not work any more', 'it does not work anymore'),
         ('see our web site today', 'see our website today'), ('all right go ahead', 'alright go ahead'), ('mostly post graduates and workers', 'mostly postgraduates and workers')]
out = {'n': len(VARIANTS), 'tos': [v[1] for v in VARIANTS], 'seqs': [list(v[0]) for v in VARIANTS]}
out['pairs'] = [[wer(a, b), wer(b, a)] for a, b in pairs]           # hai chiều
out['miss1'] = wer('it does not work any more at all', 'it does not work anymore all')   # thiếu "at" → vẫn lỗi
out['miss2'] = wer('it does not work any more', 'it does not anymore')                  # thiếu "work" → vẫn lỗi
out['wrong'] = wer('see our web site today', 'see our website tomorrow')                 # từ khác thật → lỗi
out['name'] = wer('thank you ms lindqvist', 'thank you ms lindquist')                    # tên riêng KHÔNG alias
out['plain'] = [C('okay go'), C('ok go'), C('any more'), C('any'), C('web'), C('post graduates'), C('post')]
print(json.dumps(out))`;
const o = JSON.parse(execFileSync('python3', ['-c', py], { encoding: 'utf8' }));
ok(o.n === 6 && JSON.stringify(o.tos) === JSON.stringify(['okay', 'email', 'anymore', 'website', 'alright', 'postgraduates']), 'đúng 6 mục cố định, không mở rộng');
ok(JSON.stringify(o.seqs) === JSON.stringify([['ok'], ['e', 'mail'], ['any', 'more'], ['web', 'site'], ['all', 'right'], ['post', 'graduates']]), 'dạng nguồn của 6 mục');
ok(o.pairs.every(p => p[0] === 0 && p[1] === 0), 'mỗi alias có ca đạt, cả hai chiều: ' + JSON.stringify(o.pairs));
ok(o.miss1 > 0.10 && o.miss2 > 0.10, '"any more"→"anymore" không làm lọt câu thiếu từ thật: ' + o.miss1 + ' ' + o.miss2);
ok(o.wrong > 0.10, 'từ khác thật vẫn trượt: ' + o.wrong);
ok(o.name > 0.10, 'tên riêng Lindqvist≠Lindquist vẫn trượt: ' + o.name);
ok(JSON.stringify(o.plain) === JSON.stringify([['okay', 'go'], ['okay', 'go'], ['anymore'], ['any'], ['web'], ['postgraduates'], ['post']]), 'chỉ gộp đúng chuỗi, từ lẻ không đổi');
const lib = fs.readFileSync('scripts/audio-v3/av3lib.py', 'utf8');
ok(/from spellvar import wrap as _spellwrap/.test(lib) && /N = _spellwrap\(EnglishTextNormalizer\(\)\)/.test(lib), 'av3lib bọc bộ chuẩn hoá bằng spellvar');
ok(/MOS_MIN, WER_MAX, EDGE_MAX, GAP_MAX, WPS = 3\.5, 0\.10, 0\.35, 0\.8, \(0\.9, 5\.0\)/.test(lib), 'WER_MAX giữ 0,10');
if (bad) { console.error(`✗ spell-variants: ${bad} lỗi`); process.exit(1); }
console.log('✓ spell-variants: 6 biến thể cố định hai chiều; thiếu/sai từ thật và tên riêng vẫn trượt; WER_MAX 0,10');
