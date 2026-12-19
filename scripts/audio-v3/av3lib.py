# Dùng chung audio-v3: cổng chất lượng từng clip (UTMOS/WER/lặng/độ to) + mã hoá −16 LUFS ±0,6 (render.py sinh bằng TTS, ingest.py nhận bản thu Muse). Một nguồn – docs/TTS-BENCH.md, docs/MUSE.md.
import os, json, re, subprocess
import numpy as np
MOS_MIN, WER_MAX, EDGE_MAX, GAP_MAX, WPS = 3.5, 0.10, 0.35, 0.8, (0.9, 5.0)
from whisper_normalizer.english import EnglishTextNormalizer
from optletter import align as _optalign
N = EnglishTextNormalizer()
def _num(t):
    """7:45 / 7.45 / $1,250.99 / 3rd: Whisper và văn bản viết số khác nhau → bỏ dấu ngăn trong số và hậu tố thứ tự trước khi so (không đổi ngưỡng WER)."""
    return re.sub(r'\b(\d+)(?:st|nd|rd|th)\b', r'\1', re.sub(r'(?<=\d)[:.,](?=\d)', '', t))
def phone_dash(t):
    """Dãy chữ số đọc từng chữ ("0, 7, 7, 3, 4 – 5, 9, 2, 6, 1, 8"): gạch ngang giữa hai nhóm là chỗ NGẮT, không phải khoảng ("to" do spoken()) → thay bằng dấu cách. Chỉ khi hai bên là danh sách chữ số cách bằng dấu phẩy; "5–10" vẫn đọc "to"."""
    return re.sub(r'(\d,\s*\d)\s*[–—]\s*(\d,)', r'\1 \2', t)
def _dig(t):
    """Chuỗi số đọc từng chữ ("0, 7, 7, 3, 4 – 5, 9…") và máy ghi liền/nhóm khác nhau ("07734 592618", "07 945 318") → gộp các token toàn chữ số liền nhau thành một: chuỗi chữ số vẫn phải khớp từng chữ (trừ số 0 đầu dãy – chuẩn hoá Whisper bỏ), không đổi ngưỡng WER."""
    o = []
    for w in t:
        if o and w.isdigit() and o[-1].isdigit(): o[-1] += w
        else: o.append(w)
    return [x.lstrip('0') or '0' if x.isdigit() else x for x in o]   # Whisper bỏ số 0 đầu của "07734" → "7734" khi nghe/ghi chữ số; so không tính số 0 đầu
def _wer(ref, hyp):
    r, h = _dig(N(_num(ref)).split()), _dig(N(_num(hyp)).split()); h = _optalign(ref, r, h); d = list(range(len(h) + 1))
    for i, x in enumerate(r, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(h, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1] / max(1, len(r)), r, h
def gate(ref, heard, mos, x16, orig=None, sr=16000, human=False):
    """→ '' nếu đạt, ngược lại lý do. x16: pcm 16 kHz của file mp3 đã chuẩn hoá. WER lấy bản tốt hơn của (chữ đã đọc thành lời, chữ gốc có số/ký hiệu): Whisper viết "7:45", "$1,250" bằng chữ số."""
    w, r, h = min((_wer(x, heard) for x in (ref, orig or ref)), key=lambda t: t[0])
    if w > WER_MAX and not (len(r) <= 3 and ''.join(r) == ''.join(h)): return f'WER {w:.2f}: "{heard[:60]}"'
    if not human and mos < MOS_MIN: return f'MOS {mos:.2f}'   # hồ sơ người (docs/MUSE.md): UTMOS là thước TTS → thay bằng kiểm khách quan: clipping, nhiễu nền (SNR), độ dài, lặng mép/giữa câu, tốc độ, WER
    if np.abs(x16).max() >= 0.999: return 'clip'
    e = np.sqrt(np.convolve(x16 ** 2, np.ones(160) / 160, 'same')[::160]); db = 20 * np.log10(e + 1e-9) - 20 * np.log10(e.max() + 1e-9); on = np.where(db > -40)[0]
    if not len(on): return 'im lặng'
    lead, tail = on[0] / 100, (len(db) - 1 - on[-1]) / 100
    if human:
        if not 0.2 <= len(x16) / sr <= 15: return f'độ dài {len(x16) / sr:.2f}s'
    if lead > EDGE_MAX or tail > EDGE_MAX: return f'lặng mép {lead:.2f}/{tail:.2f}'   # (PR #4217 lỡ xoá dòng này khi dời SNR sang noise.py → selftest 'lặng đầu' đỏ, issue #4391)
    run, gap = 0, 0
    for v in db[on[0]:on[-1] + 1]:
        run = run + 1 if v <= -40 else 0; gap = max(gap, run)
    if gap / 100 > GAP_MAX: return f'nghỉ giữa câu {gap / 100:.2f}s'
    sp = (on[-1] - on[0] + 1) / 100; nw = len(ref.split())
    if nw >= 4 and not WPS[0] <= nw / sp <= WPS[1]: return f'tốc độ {nw / sp:.1f} chữ/s'
    return ''
def _measure(raw, chain):
    """loudnorm (chỉ đo) sau chuỗi lọc `chain` → (I, TP) của kết quả."""
    F = ['ffmpeg', '-v', 'info', '-hide_banner', '-nostats', '-y', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-af', (chain + ',' if chain else '') + 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']
    m = subprocess.run(F, input=raw, capture_output=True).stderr.decode(); j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
    return float(j['input_i']), float(j['input_tp']), j
def _gm(raw, chain=''):
    """ĐÚNG phép đo của cổng publish (scripts/audio/norm.mjs MEASURE_AF: apad 0,5 s + ebur128 peak=true) → (I LUFS, đỉnh thật dBTP) của kết quả sau `chain`. loudnorm đo lệch ≤ 1 LU với clip ngắn/đỉnh nhọn (CI 14/12)."""
    F = ['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-af', (chain + ',' if chain else '') + 'apad=whole_dur=0.5,ebur128=peak=true', '-f', 'null', '-']
    e = subprocess.run(F, input=raw, capture_output=True).stderr.decode(); sm = e[e.rindex('Summary:'):]
    return float(re.search(r'I:\s+(-?[\d.]+) LUFS', sm).group(1)), float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', sm).group(1))
def _enc(raw, dst, ceil):
    I, TP, j = _measure(raw, ''); g = -16 - I
    if ceil < 1 or TP + g > -1.6:
        # đỉnh nhọn (chatterbox: crest > 14 dB): loudnorm tuyến tính không đạt −16 LUFS mà vẫn giữ đỉnh ≤ −1,5 dBTP → tăng gain rồi limiter (trần tuyến tính), đo theo cổng, chỉnh gain ≤ 4 lượt
        g = -16 - _gm(raw)[0]
        for _ in range(6):
            chain = f'volume={g:.2f}dB,alimiter=limit={ceil if ceil < 1 else 0.8}:attack=2:release=50:level=false'; Io, _tp = _gm(raw, chain)
            if abs(Io + 16) < 0.25: break
            g += -16 - Io
        af = chain
    else:
        af = f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-af', af, '-ac', '1', '-ar', '24000', '-b:a', os.environ.get('AV3_BR', '64k'), dst], input=raw, check=True)
def encode(pcm, dst):
    """Mã hoá rồi ĐO LẠI chính file mp3 bằng phép đo của cổng (mp3 thêm đỉnh liên mẫu): đỉnh thật > −1,3 dBTP hoặc lệch > 0,6 LU → thử lại với limiter, trần 0,8 → 0,7 → 0,6 → 0,5 (cổng publish −1 dBTP ±1 LU không đổi)."""
    raw = np.asarray(pcm, np.float32).tobytes()
    for ceil in (1, 0.8, 0.7, 0.6, 0.5):
        _enc(raw, dst, ceil); I, TP = _gm(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', dst, '-f', 'f32le', '-ac', '1', '-ar', '24000', '-']))
        if TP <= -1.3 and abs(I + 16) <= 0.6: return True
    return False   # clip quá nhọn: không đạt −16 LUFS ±1 mà vẫn đỉnh ≤ −1 dBTP → render.py loại (giữ bản cũ), không xuất bản clip lệch
def pcm16(f):
    return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-']), np.float32).copy()
