#!/usr/bin/env python3
"""Nạp ảnh nghĩa từ do CHỦ gửi (ChatGPT gói vimgpack: PNG tên theo `n`; Muse gói muse-pack.mjs: tên `<từ>__<loại>.png`, `n` = tên không đuôi) trong part-N.json – cùng khung nén với scene_final.py, KHÔNG R2.
  python3 scripts/vocab-img/owner_import.py stage --src <thư mục PNG> --pack <thư mục vimgpack> --out m [--drop 062,113]
      → m/final/<h>.webp|.avif (nền kem → alpha, ≤ 6 KB), m/entries.json {khoá: {h, n, ...}}, m/stage/vimg/ (cho scripts/media/push.mjs --kind img)
  python3 scripts/vocab-img/owner_import.py index --out m
      → SAU khi đẩy kho media thành công: content/lexicon/img.json (src.by = --by: ChatGPT|Muse, q.by owner, kho theo media-repo.mjs pick)
Ảnh thay ảnh cũ của cùng nghĩa (đổi h; tệp cũ vẫn nằm ở kho, không xoá). Bỏ ảnh nào ghi vào --drop (lý do ghi trong PR). PNG gốc: backup ngoài repo (offsite-sync), không commit."""
import argparse, json, os, shutil, subprocess, sys, datetime
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image
import scene_final as SF

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
IMG = os.path.join(ROOT, 'content/lexicon/img.json')

def load_pack(pack):
    M = {}
    for f in sorted(os.listdir(pack)):
        if f.startswith('part-') and f.endswith('.json'):
            for e in json.load(open(os.path.join(pack, f))): M[e['n']] = e
    return M

def encode2(im, dst):
    """scene_final.encode trước; trượt → thêm bậc thu nhỏ/gom màu (hộp hiển thị ≤ 160 CSS px nên 256 vẫn đủ @1x) – KHÔNG nới trần 6 KB."""
    r = SF.encode(im, dst)
    if r: return r
    for side, colors in ((320, 32), (288, 32), (256, 40), (256, 32), (256, 24), (224, 24)):
        s = SF.flat(im.resize((side, side), Image.LANCZOS), colors)
        w, qw = SF.enc(s, 'WEBP', (70, 60, 50, 42, 35))
        try: av, qa = SF.enc(s, 'AVIF', (60, 50, 40, 32, 25))
        except Exception: av = None
        if w and av:
            open(dst + '.webp', 'wb').write(w); open(dst + '.avif', 'wb').write(av)
            return {'side': side, 'webp': len(w), 'avif': len(av), 'q': qw, 'flat': colors}
    return None

def stage(a):
    M, drop = load_pack(a.pack), set(filter(None, (a.drop or '').split(',')))
    os.makedirs(os.path.join(a.out, 'final'), exist_ok=True); ent, bad = {}, {}
    prev = json.load(open(os.path.join(a.out, 'entries.json')))['entries'] if a.resume and os.path.exists(os.path.join(a.out, 'entries.json')) else {}
    done = {v['n']: k for k, v in prev.items()}; ent.update(prev)
    for n, e in sorted(M.items()):
        if n in done: continue
        if n in drop: bad[n] = 'bỏ (soát tay)'; continue
        p = next((q for q in (os.path.join(a.src, n + x) for x in ('.png', '.jpg', '.jpeg', '.webp')) if os.path.exists(q)), None)
        if not p: bad[n] = 'thiếu tệp'; continue
        im = Image.open(p)
        if im.width != im.height or im.width < 384: bad[n] = f'khung {im.size}'; continue
        k, alpha = SF.keyed(im.convert('RGB'))
        tmp = os.path.join(a.out, 'final', 'tmp-' + n)
        r = encode2(k, tmp) if alpha else encode2(k.convert('RGB'), tmp)
        if not r: bad[n] = '> 6 KB'; continue
        h = SF.h16(tmp + '.webp')
        os.replace(tmp + '.webp', os.path.join(a.out, 'final', h + '.webp')); os.replace(tmp + '.avif', os.path.join(a.out, 'final', h + '.avif'))
        ent[e['id']] = {'h': h, 'n': n, 'alpha': bool(alpha), **r}
    json.dump({'entries': ent, 'dropped': bad}, open(os.path.join(a.out, 'entries.json'), 'w'), ensure_ascii=False, indent=1)
    dst = os.path.join(a.out, 'stage', 'vimg'); os.makedirs(dst, exist_ok=True)
    for v in ent.values():
        for x in ('webp', 'avif'): shutil.copy(os.path.join(a.out, 'final', f"{v['h']}.{x}"), dst)
    print(f'✓ {len(ent)} ảnh · bỏ {len(bad)}: {bad}')

def index(a):
    E = json.load(open(os.path.join(a.out, 'entries.json')))['entries']; d = json.load(open(IMG)); now = datetime.date.today().isoformat(); n = 0
    for k, v in sorted(E.items()):
        if k in d['rejected']: continue
        repo = json.loads(subprocess.check_output(['node', os.path.join(ROOT, 'scripts/vocab-img/media-repo.mjs'), 'pick', f"vimg/{v['h']}.webp"]))['id']
        prev = d['items'].get(k, {})
        d['items'][k] = {'h': v['h'], 'url': d['base'] + v['h'] + '.webp', 'alt': k.split('#')[0], 'sv': d['style']['v'], 'fmt': ['webp', 'avif'], 'kind': 'scene',
                         **({'bg': 'alpha'} if v['alpha'] else {}), 'src': {'tier': 'ai', 'lic': 'own', 'by': a.by}, 'q': {'score': 0, 'by': 'owner'}, 'at': now, 'repo': repo,
                         **({'photo': prev['photo']} if prev.get('photo') else {})}
        n += 1
    # giữ nguyên thứ tự khoá sẵn có (thay tại chỗ); khoá mới nối cuối – lượt scene-publish sau sẽ sắp lại như cũ
    open(IMG, 'w').write(json.dumps(d, indent=1, ensure_ascii=False) + '\n'); print(f'✓ img.json: {n} nghĩa')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('cmd', choices=['stage', 'index']); ap.add_argument('--src'); ap.add_argument('--pack'); ap.add_argument('--out', default='m'); ap.add_argument('--drop'); ap.add_argument('--resume', action='store_true'); ap.add_argument('--by', default='ChatGPT')
    a = ap.parse_args(); (stage if a.cmd == 'stage' else index)(a)
