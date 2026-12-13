# Xử lý trước/sau cho TTS (một nguồn cho bench và pipeline sinh lại audio – docs/TTS-BENCH.md):
#   normalize(text)  – số/ngày/tiền/viết tắt → chữ (engine không phải đoán)
#   chunks(text)     – tách cụm ý theo dấu câu: [(chữ, loại, nghỉ_sau_giây)] (loại: c , m ;: s . q ? e !)
#   assemble(...)    – ghép các đoạn + khoảng nghỉ theo dấu câu, gọt lặng đầu/cuối, fade
import re
import numpy as np
try:
    from num2words import num2words
except Exception:                        # bench vẫn chạy được không có num2words (số để nguyên)
    num2words = None
ABBR = [(r'\bDr\.', 'Doctor'), (r'\bMr\.', 'Mister'), (r'\bMrs\.', 'Missus'), (r'\bMs\.', 'Miz'), (r'\bSt\.', 'Saint'), (r'\bvs\.', 'versus'),
        (r'\bi\.e\.', 'that is,'), (r'\be\.g\.', 'for example,'), (r'\betc\.', 'et cetera'), (r'\ba\.m\.', 'A M'), (r'\bp\.m\.', 'P M'), (r'\bNo\. (?=\d)', 'number ')]
def _w(n, **k):
    return num2words(n, **k).replace('-', ' ').replace(' and ', ' ') if num2words else str(n)
def normalize(t):
    t = t.replace('’', "'").replace('“', '"').replace('”', '"').replace('—', ', ').replace('–', ' to ')
    for a, b in ABBR: t = re.sub(a, b, t)
    def money(m):
        whole = int(m.group(1).replace(',', '')); cents = m.group(2)
        s = f"{_w(whole)} dollar{'' if whole == 1 else 's'}"
        return s + (f" and {_w(int(cents))} cents" if cents and int(cents) else '')
    t = re.sub(r'\$(\d[\d,]*)(?:\.(\d{2}))?', money, t)
    t = re.sub(r'(\d+(?:\.\d+)?)\s?%', lambda m: _w(float(m.group(1)) if '.' in m.group(1) else int(m.group(1))) + ' percent', t)
    t = re.sub(r'\b(\d{1,2}):(\d{2})\b', lambda m: _w(int(m.group(1))) + (' o\'clock' if m.group(2) == '00' else (' oh ' + _w(int(m.group(2))) if m.group(2)[0] == '0' else ' ' + _w(int(m.group(2))))), t)
    t = re.sub(r'\b(\d+)(st|nd|rd|th)\b', lambda m: _w(int(m.group(1)), to='ordinal'), t)
    t = re.sub(r'\b(\d{1,3}(?:,\d{3})+|\d+)\b', lambda m: _w(int(m.group(1).replace(',', ''))), t)
    return re.sub(r'\s+', ' ', t).strip()
PAUSE = {'c': 0.18, 'm': 0.28, 's': 0.38, 'q': 0.42, 'e': 0.36}
def chunks(text, min_words=3):
    out = []
    for sent in re.split(r'(?<=[.!?…])["”]?\s+(?=["“]?[A-Z0-9])', text.strip()):
        sent = sent.strip()
        if not sent: continue
        end = re.search(r'([.!?…])["”]*$', sent); kind = {'?': 'q', '!': 'e'}.get(end.group(1), 's') if end else 's'
        if not end: sent += '.'
        parts = [p.strip() for p in re.split(r'(?<=[,;:])\s+', sent) if p.strip()]
        merged = []
        for p in parts:                              # cụm quá ngắn (< min_words) dính vào cụm sau
            if merged and len(merged[-1].split()) < min_words and merged[-1][-1] in ',': merged[-1] += ' ' + p
            else: merged.append(p)
        if len(merged) > 1 and len(merged[-1].split()) < min_words: merged[-2] += ' ' + merged.pop()
        for i, p in enumerate(merged):
            last = i == len(merged) - 1; k = kind if last else {',': 'c', ';': 'm', ':': 'm'}.get(p[-1], 'c')
            out.append((p, k, PAUSE[k]))
    if out: out[-1] = (out[-1][0], out[-1][1], 0.0)
    return out
def assemble(pieces, sr, lead=0.06, tail=0.12):
    """pieces: [(pcm float32, nghỉ_sau_giây)] → pcm; gọt lặng đầu/cuối còn lead/tail."""
    segs = []
    for pcm, gap in pieces:
        pcm = trim(np.asarray(pcm, np.float32), sr).copy(); f = int(sr * 0.008)
        if len(pcm) > 2 * f: pcm[:f] *= np.linspace(0, 1, f); pcm[-f:] *= np.linspace(1, 0, f)
        segs += [pcm, np.zeros(int(sr * gap), np.float32)]
    x = np.concatenate(segs) if segs else np.zeros(1, np.float32)
    thr = 10 ** (-45 / 20) * max(1e-6, float(np.abs(x).max())); idx = np.where(np.abs(x) > thr)[0]
    if len(idx): x = x[max(0, idx[0] - int(sr * lead)): idx[-1] + int(sr * tail)]
    return x

def trim(x, sr, keep=0.03, thr_db=-42):
    """Gọt lặng đầu/cuối MỖI đoạn còn `keep` giây (engine tự thêm 0,1–0,9 s lặng ở mép → nghỉ giữa cụm bị dài gấp đôi ý định)."""
    if len(x) == 0: return x
    idx = np.where(np.abs(x) > 10 ** (thr_db / 20) * max(1e-6, float(np.abs(x).max())))[0]
    return x[max(0, idx[0] - int(sr * keep)): idx[-1] + int(sr * keep)] if len(idx) else x
YN = re.compile(r"^[\"']?(are|is|am|was|were|do|does|did|can|could|will|would|should|shall|may|might|must|have|has|had|isn't|aren't|don't|doesn't|didn't|can't|couldn't|won't|wouldn't|shouldn't)\b", re.I)
def is_yn(chunk):
    """Câu hỏi có/không (lên giọng cuối): kết thúc ?, mở bằng trợ động từ, không có 'or' chọn lựa."""
    c = chunk.strip(); return c.rstrip('"\u201d').endswith('?') and bool(YN.match(c)) and not re.search(r'\bor\b', c, re.I)
def rise(x, sr, st=6.0, tail=0.7, ramp=0.35):
    """Nâng f0 dần ở cuối câu hỏi (Kokoro hay hạ giọng cuối câu hỏi): WORLD chỉ trên `tail` giây cuối, f0 tăng dần tới +st nửa cung ở mép, ghép crossfade 25 ms."""
    import pyworld as pw
    n = min(len(x), int(sr * tail)); head, seg = x[:-n], x[-n:].astype(np.float64)
    f0, t = pw.harvest(seg, sr, f0_floor=65, f0_ceil=450, frame_period=5.0)
    v = np.where(f0 > 0)[0]
    if len(v) < 8: return x
    end = v[-1]; a = max(0, end - int(ramp / 0.005)); g = np.ones_like(f0)
    g[a:end + 1] = 2 ** (st * np.linspace(0, 1, end - a + 1) ** 1.6 / 12); g[end + 1:] = g[end]
    sp = pw.cheaptrick(seg, f0, t, sr); ap = pw.d4c(seg, f0, t, sr); y = pw.synthesize(f0 * g, sp, ap, sr, frame_period=5.0).astype(np.float32)[:n]
    y = np.pad(y, (0, n - len(y))); f = int(sr * 0.025); w = np.linspace(0, 1, f)
    y[:f] = y[:f] * w + x[-n:][:f] * (1 - w)
    return np.concatenate([head, y])
