#!/usr/bin/env python3
"""Dựng lại CSV id→chữ cho gói giọng ngôn ngữ đích của Muse (lo1–5, thu-lai6) khi CSV gốc đã mất (21/12).
Zip Muse chỉ có <lang>/<id>.mp3. Mỗi clip: ASR đa ngữ (Whisper small, trượt → medium) → khớp 1–1 với kho câu app web/js/i18n/<lang>/*.js
bằng khoảng cách chuỗi. Chỉ nhận khi KHỚP CHẶT và DUY NHẤT (điểm ≥ ACCEPT, hơn câu thứ hai ≥ MARGIN, WER/CER ≤ LWER_MAX); mơ hồ/không khớp/trùng câu
→ ĐỂ RA NGOÀI (báo số lượng, không đoán chữ). Cổng nghe-kiểm của ingest.py vẫn gác sau đó, không hạ ngưỡng.
Dùng (CI: .github/workflows/muse-lang-recover.yml): python3 scripts/muse/lang-recover.py --in .muse-in --lang de --out .lr [--name lang-de-recovered]
Ra: <out>/csv/<name>.csv (cột như plan.mjs: id,ngon_ngu,chu_can_doc,so_ky_tu,giong,ten_tep) + <out>/report.json (khớp/ngoài/lý do)."""
import argparse, csv, glob, json, os, re, subprocess, sys, unicodedata
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'scripts/cine'))
CJK = ('ja', 'ko', 'zh'); ACCEPT = 92.0; MARGIN = 4.0; LWER_MAX = 0.20   # ACCEPT/MARGIN: thang 0–100 của rapidfuzz.fuzz.ratio

def unescape(s):
    s = re.sub(r'\\u\{([0-9a-fA-F]+)\}', lambda m: chr(int(m.group(1), 16)), s)
    s = re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), s)
    return s.replace('\\"', '"').replace("\\'", "'").replace('\\n', ' ').replace('\\\\', '\\')

def corpus(lang):
    """Mọi chuỗi ≥ 12 ký tự trong web/js/i18n/<lang>/*.js + <lang>.js, bỏ chuỗi có {biến}/thẻ/URL (không đọc thành tiếng được)."""
    S = {}
    for f in sorted(glob.glob(f'{ROOT}/web/js/i18n/{lang}/*.js') + [f'{ROOT}/web/js/i18n/{lang}.js']):
        if not os.path.exists(f): continue
        for m in re.finditer(r'"((?:[^"\\\n]|\\.)*)"|\'((?:[^\'\\\n]|\\.)*)\'', open(f, encoding='utf8').read()):
            s = unescape(m.group(1) if m.group(1) is not None else m.group(2)).strip()
            if len(s) >= (6 if lang in CJK else 12) and not re.search(r'[{}<>|\\]|https?:', s): S[s] = 1
    return list(S)

try: from opencc import OpenCC; _t2s = OpenCC('t2s').convert
except Exception: _t2s = lambda x: x
def norm(t, lang):
    t = unicodedata.normalize('NFKC', _t2s(t) if lang == 'zh' else t).lower()
    t = ''.join(' ' if unicodedata.category(c)[0] in 'PSZC' else c for c in t)
    return t.replace(' ', '') if lang in CJK else ' '.join(t.split())
def lwer(ref, hyp, lang):
    r, h = (list(ref), list(hyp)) if lang in CJK else (ref.split(), hyp.split()); d = list(range(len(h) + 1))
    for i, x in enumerate(r, 1):
        pv, d[0] = d[0], i
        for j, y in enumerate(h, 1): pv, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, pv + (x != y))
    return d[-1] / max(1, len(r))

def hear(model, src, lang, tmp):
    w = tmp + '.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', 'adelay=600:all=1,apad=pad_dur=0.6', '-ar', '16000', '-ac', '1', w], check=True)
    seg, _ = model.transcribe(w, language=lang, beam_size=5, temperature=0.0, without_timestamps=True, condition_on_previous_text=False,
                              initial_prompt='以下是普通话的句子。' if lang == 'zh' else None)
    t = ''.join(s.text for s in seg).strip(); os.remove(w); return t

def best2(heard, cands, lang):
    """[(câu chuẩn hoá, điểm 0–100, chỉ số)] hai câu gần nhất. rapidfuzz nếu có (CI), không thì difflib (chậm hơn, cùng thang điểm)."""
    h = norm(heard, lang)
    try:
        from rapidfuzz import fuzz, process
        return process.extract(h, cands, scorer=fuzz.ratio, limit=2)
    except ImportError:
        import difflib
        sm = difflib.SequenceMatcher(None, autojunk=False); sm.set_seq2(h); r = []
        for i, c in enumerate(cands):
            sm.set_seq1(c)
            if sm.real_quick_ratio() < .8 or sm.quick_ratio() < .8: continue
            r.append((c, 100 * sm.ratio(), i))
        return sorted(r, key=lambda x: -x[1])[:2]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--lang', required=True)
    ap.add_argument('--out', required=True); ap.add_argument('--name', default=None); ap.add_argument('--limit', type=int, default=0)
    a = ap.parse_args(); L = a.lang; name = a.name or f'lang-{L}-recovered'
    from whisper_det import load
    cs = corpus(L); cn = [norm(s, L) for s in cs]; print(f'kho câu {L}: {len(cs)}')
    files = sorted(glob.glob(f'{a.inp}/{L}/*.mp3')); files = files[:a.limit] if a.limit else files
    models = {}; M = lambda n: models.setdefault(n, load(n))
    tmpd = os.path.join(a.out, 'tmp'); os.makedirs(tmpd, exist_ok=True); os.makedirs(f'{a.out}/csv', exist_ok=True)
    got = {}; out = []; why = {'khop': 0, 'khong-khop': 0, 'mo-ho': 0, 'trung-cau': 0}
    for i, f in enumerate(files):
        cid = os.path.splitext(os.path.basename(f))[0]; row = None
        for mname in ('small', 'medium'):
            heard = hear(M(mname), f, L, f'{tmpd}/{cid}')
            top = best2(heard, cn, L)
            if not top: continue
            s1, i1 = top[0][1], top[0][2]; s2 = top[1][1] if len(top) > 1 else 0
            w = lwer(cn[i1], norm(heard, L), L); row = dict(id=cid, heard=heard, best=cs[i1], score=round(s1, 1), second=round(s2, 1), wer=round(w, 3), model=mname, idx=i1)
            if s1 >= ACCEPT and s1 - s2 >= MARGIN and w <= LWER_MAX: break
            row['why'] = 'mo-ho' if s1 >= ACCEPT and w <= LWER_MAX else 'khong-khop'
        if row is None: out.append(dict(id=cid, why='khong-khop', heard='')); why['khong-khop'] += 1; continue
        if 'why' in row and not (row['score'] >= ACCEPT and row['score'] - row['second'] >= MARGIN and row['wer'] <= LWER_MAX):
            out.append(row); why[row['why']] += 1
        else: got.setdefault(row['idx'], []).append(row)
        if i % 50 == 0: print(f'{i + 1}/{len(files)} khớp {sum(len(v) for v in got.values())}', flush=True)
    keep = []   # một câu chỉ được MỘT clip: trùng → bản WER thấp hơn (hòa → id lớn hơn = thu lại sau); các bản còn lại ra ngoài
    for idx, rows in got.items():
        rows.sort(key=lambda r: (r['wer'], [-ord(c) for c in r['id']])); keep.append(rows[0])
        for r in rows[1:]: r['why'] = 'trung-cau'; out.append(r); why['trung-cau'] += 1
    keep.sort(key=lambda r: r['id']); why['khop'] = len(keep)
    with open(f'{a.out}/csv/{name}.csv', 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.writer(fh, lineterminator='\n'); w.writerow(['id', 'ngon_ngu', 'chu_can_doc', 'so_ky_tu', 'giong', 'ten_tep'])
        for r in keep: w.writerow([r['id'], L, r['best'], len(r['best']), 'Muse (bản ngữ)', f"{L}/{r['id']}.mp3"])
    rate = len(keep) / max(1, len(files))
    json.dump(dict(lang=L, clips=len(files), matched=len(keep), rate=round(rate, 3), why=why, outside=out), open(f'{a.out}/report-{L}.json', 'w'), ensure_ascii=False, indent=1)
    print(f'{L}: {len(files)} clip → khớp {len(keep)} ({rate:.0%}) · ngoài {why}')
    if rate < 0.40: print(f'::error::{L}: tỉ lệ khớp {rate:.0%} < 40 % → dừng ngôn ngữ này, báo coordinator'); sys.exit(3)

if __name__ == '__main__': main()
