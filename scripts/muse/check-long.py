# Kiểm bản thu Muse DÀI (đoạn nghe thi / hội thoại nhiều giọng, 10–60 s) – chỉ ĐO, không xuất bản (chưa có đường nạp vào app).
# Cổng giữ nguyên ngưỡng của hồ sơ người (docs/MUSE.md): WER ≤ 10 % (Whisper small.en, trượt → medium.en; không nới), SNR ≥ 25 dB (noise.py),
# độ to sau chuẩn hoá −16 LUFS ±0,6 (CÙNG av3lib.encode), không clip, ≥ 0,2 s. KHÔNG áp trần 15 s (đoạn dài là chủ ý) – thay bằng ≤ 90 s.
#   python3 scripts/muse/check-long.py --in .muse-in --out .muse-check
import argparse, csv, glob, json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
for p in ('scripts/tts-bench', 'scripts/word-audio', 'scripts/audio-v3', 'scripts/cine'): sys.path.insert(0, os.path.join(ROOT, p))
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
from av3lib import _wer, encode, pcm16, WER_MAX
from noise import noise_snr, SNR_MIN
from whisper_det import load
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.12,areverse,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=1'
def f32(f, af=None):
    c = ['ffmpeg', '-v', 'error', '-i', f] + (['-af', af] if af else []) + ['-ac', '1', '-ar', '24000' if af else '16000', '-f', 'f32le', '-']
    return np.frombuffer(subprocess.check_output(c), np.float32).copy()
def hear(m, dst):
    w = dst + '.pad.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', dst, '-af', 'adelay=600:all=1,apad=pad_dur=0.6', '-ar', '16000', '-ac', '1', w], check=True)
    seg, _ = m.transcribe(w, language='en', beam_size=5, temperature=0.0, without_timestamps=True, condition_on_previous_text=False); os.remove(w)
    return ' '.join(s.text.strip() for s in seg)
os.makedirs(a.out, exist_ok=True); rows = []
for c in sorted(glob.glob(f'{a.inp}/csv/*.csv')):
    for r in csv.DictReader(open(c, encoding='utf-8-sig')): r['_pack'] = os.path.basename(c)[:-4]; rows.append(r)
ms = load('small.en'); mm = None; res = []
for r in rows:
    f = os.path.join(a.inp, r['ten_tep']); text = r['chu_can_doc']; why = ''; wer = None; heard = ''; dur = None; snr = None
    try:
        if not os.path.exists(f): raise ValueError('thiếu tệp')
        snr = noise_snr(f32(f)); pcm = f32(f, TRIM); dur = len(pcm) / 24000
        if len(pcm) < 4800: raise ValueError('im lặng/quá ngắn')
        dst = os.path.join(a.out, os.path.basename(f)[:-4] + '.s3.mp3')
        if not encode(pcm, dst): raise ValueError('độ to không đạt −16 LUFS ±0,6 / đỉnh')
        if np.abs(pcm16(dst)).max() >= 0.999: raise ValueError('clip')
        if dur > 90: raise ValueError(f'dài {dur:.0f}s')
        heard = hear(ms, dst); wer = _wer(text, heard)[0]
        if wer > WER_MAX:
            if mm is None: mm = load('medium.en')
            h2 = hear(mm, dst); w2 = _wer(text, h2)[0]
            if w2 < wer: heard, wer = h2, w2
        if snr is not None and snr < SNR_MIN: why = f'nhiễu nền SNR {snr:.0f} dB'
        elif wer > WER_MAX: why = f'WER {wer:.2f}'
        os.remove(dst)
    except Exception as e: why = f'lỗi {type(e).__name__}: {str(e)[:80]}'
    res.append(dict(id=r['id'], pack=r['_pack'], file=r['ten_tep'], ok=not why, wer=None if wer is None else round(wer, 3), snr=None if snr is None else round(snr, 1), dur=None if dur is None else round(dur, 1), why=why, text=text, heard=heard))
    print('✓' if not why else '✗', r['ten_tep'], why or f'{wer:.3f}', flush=True)
json.dump(res, open(f'{a.out}/check.json', 'w'), ensure_ascii=False, indent=1)
md = '## Kiểm bản thu dài (không xuất bản)\n| gói | tệp | đạt | WER TB | trượt |\n|---|---|---|---|---|\n'
for p in sorted({x['pack'] for x in res}):
    v = [x for x in res if x['pack'] == p]; w = [x['wer'] for x in v if x['wer'] is not None]
    md += f"| {p} | {len(v)} | {sum(x['ok'] for x in v)} | {sum(w) / max(1, len(w)):.3f} | {', '.join(x['id'] for x in v if not x['ok']) or '-'} |\n"
print(md)
if os.environ.get('GITHUB_STEP_SUMMARY'): open(os.environ['GITHUB_STEP_SUMMARY'], 'a').write(md)
