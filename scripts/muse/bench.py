# So kết quả cổng người của hai lượt ingest (small.en = chuẩn, base.en = lượt 1 nhanh): bỏ lọt = base đạt mà small trượt (docs/muse/AUDIO-HOSTING.md).
#   python3 scripts/muse/bench.py small/res.json base/res.json
import json, sys
s, b = (json.load(open(f)) for f in sys.argv[1:3])
ok = lambda v: not str(v).startswith('fail')
esc = [k for k in s if ok(b.get(k)) and not ok(s[k])]; miss = [k for k in s if not ok(b.get(k)) and ok(s[k])]
print(f'## Muse bench: {len(s)} khóa · small đạt {sum(map(ok, s.values()))} · base đạt {sum(ok(b.get(k)) for k in s)} · BỎ LỌT (base đạt, small trượt) {len(esc)} · base trượt thừa {len(miss)}')
for k in esc[:30]: print('  bỏ lọt', k, s[k])
sys.exit(1 if esc else 0)
