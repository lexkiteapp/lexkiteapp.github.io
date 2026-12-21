#!/usr/bin/env python3
"""Cổng nhẹ cho scripts/muse/lang-recover.py (không chạy Whisper): kho câu đủ lớn, khớp 1–1 tự đối chiếu, mơ hồ bị loại."""
import importlib.util, os, random, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sp = importlib.util.spec_from_file_location('lr', f'{R}/scripts/muse/lang-recover.py'); lr = importlib.util.module_from_spec(sp); sys.path.insert(0, f'{R}/scripts/cine'); sp.loader.exec_module(lr)
errs = []; random.seed(7)
for L, mn in (('de', 2000), ('es', 2000), ('fr', 2000), ('pt', 2000), ('ja', 800), ('ko', 800)):
    cs = lr.corpus(L)
    if len(cs) < mn: errs.append(f'{L}: kho câu {len(cs)} < {mn}'); continue
    cn = [lr.norm(s, L) for s in cs]; ok = 0; N = 60
    for s in random.sample(cs, N):
        noisy = s[:-1] if len(s) > 20 and L not in lr.CJK else s   # ASR đúng, rớt dấu cuối
        top = lr.best2(noisy, cn, L)
        if top[0][1] >= lr.ACCEPT and top[0][1] - (top[1][1] if len(top) > 1 else 0) >= lr.MARGIN and cn[top[0][2]] == lr.norm(s, L): ok += 1
    if ok < N * 0.9: errs.append(f'{L}: tự khớp chỉ {ok}/{N}')
if lr.lwer('a b c d', 'a b x d', 'de') != 0.25: errs.append('lwer sai')
if errs: print('LỖI:\n' + '\n'.join(errs)); sys.exit(1)
print('muse-lang-recover ok')
