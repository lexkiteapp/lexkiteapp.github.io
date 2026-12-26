#!/usr/bin/env python3
"""Máy kiểm gói MUSE-CHU_kho-tu-<n>. Chạy:  python3 kiem-tra.py <thư mục TRA-VE>   (đọc kho-tu-in.json cạnh tệp này)
Mỗi tệp trả về kt<n>-NN.json = {"items":[{"k","syn":[..],"col":[..],"ex_en","vi"}]} ĐÚNG thứ tự và ĐÚNG các trường mà mục đầu vào cần (need)."""
import json, re, sys, os
here = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1] if len(sys.argv) > 1 else '.'
IN = json.load(open(os.path.join(here, 'kho-tu-in.json')))['items']; byk = {x['k']: x for x in IN}; order = [x['k'] for x in IN]
VI = re.compile(r'[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹẠ-ỹ]', re.I); BAD = re.compile(r'[^\x00-\x7f’‘“”—–…]|https?:|www\.|\d')
WC = lambda s: len(re.findall(r"[A-Za-z][A-Za-z'’-]*", s)); errs = []; seen = []
files = sorted(f for f in os.listdir(D) if re.match(r'^kt\d+-\d+\.json$', f))
if not files: errs.append('không có tệp kt<n>-NN.json')
for f in files:
    try: items = json.load(open(os.path.join(D, f)))['items']
    except Exception as e: errs.append(f'{f}: JSON hỏng ({e})'); continue
    for r in items:
        k = r.get('k'); tag = f'{f} {k}'; seen.append(k)
        if k not in byk: errs.append(f'{tag}: khoá lạ'); continue
        it = byk[k]; need = it['need']; w = it['w'].lower(); allowed = {'k'} | {n for n in ('syn', 'col') if need[n]} | ({'ex_en', 'vi'} if need['ex'] else set())
        extra = set(r) - allowed; miss = allowed - set(r)
        if extra: errs.append(f'{tag}: thừa trường {sorted(extra)}')
        if miss: errs.append(f'{tag}: thiếu trường {sorted(miss)}')
        if need['syn'] and isinstance(r.get('syn'), list):
            s = [x.strip() for x in r['syn']]
            if not 1 <= len(s) <= 4: errs.append(f'{tag}: syn cần 1–4 mục, có {len(s)}')
            for x in s:
                if not re.match(r"^[a-z][a-z' -]{1,24}$", x) or x == w or BAD.search(x): errs.append(f'{tag}: syn xấu "{x}"')
            if len(set(s)) != len(s): errs.append(f'{tag}: syn trùng nhau')
        if need['col'] and isinstance(r.get('col'), list):
            c = [x.strip() for x in r['col']]; stem = w[:max(3, len(w) - 2)]
            if len(c) != 3 or len(set(c)) != 3: errs.append(f'{tag}: col cần đúng 3 cụm khác nhau')
            for x in c:
                if not 2 <= WC(x) <= 5 or BAD.search(x) or stem not in x.lower(): errs.append(f'{tag}: col "{x}" phải 2–5 từ, chứa từ gốc, chữ thường a–z')
        if need['ex']:
            e = r.get('ex_en', ''); n = WC(e)
            if not 6 <= n <= 18 or not re.search(r'[.?!]$', e) or e != e.strip() or BAD.search(e): errs.append(f'{tag}: ex_en 6–18 từ, kết thúc . ? !, không ký tự lạ')
            elif w[:max(3, len(w) - 2)] not in e.lower(): errs.append(f'{tag}: ex_en không chứa từ gốc')
            if e in (it.get('ex_cu') or ''): errs.append(f'{tag}: ex_en chép lại ví dụ cũ')
            if not VI.search(r.get('vi', '')) or WC(r.get('vi', '')) < 2 and len(r.get('vi', '')) < 6: errs.append(f'{tag}: vi thiếu/không dấu')
if len(seen) != len(set(seen)): errs.append('mục lặp giữa các tệp')
if seen and seen != [k for k in order if k in set(seen)]: errs.append('sai thứ tự so với kho-tu-in.json')
if set(order) - set(seen): errs.append(f'thiếu {len(set(order) - set(seen))} mục (ví dụ {sorted(set(order) - set(seen))[:3]})')
print(f'Đã kiểm {len(seen)}/{len(order)} mục trong {len(files)} tệp.'); [print('✗', x) for x in errs[:40]]
print(f'{len(errs)} LỖI'); sys.exit(1 if errs else 0)
