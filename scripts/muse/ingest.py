# Nạp bản thu Muse (docs/MUSE.md; CI – audio-v3.yml job muse; lô CSV: scripts/muse/batches.mjs): mp3 người thu → cắt lặng mép → −16 LUFS ±0,6 (CÙNG hàm với audio-v3: av3lib.encode) → mp3 mono 24 kHz 64 kbps
# `<khóa>-s3.mp3` + cổng chất lượng như câu TTS (UTMOS ≥ 3,5, WER ≤ 10 %, lặng mép, độ to). Trượt → không xuất bản (app giữ giọng cũ). Kết quả: res-muse.json (ok|mos|wer|1 | fail:…).
#   python3 scripts/muse/ingest.py --in .muse-in --plan .muse/plan.json --out .media-out/audio/l --res .media-out/.v3/res-muse.json
import argparse, json, os, shutil, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
for p in ('scripts/tts-bench', 'scripts/word-audio', 'scripts/audio-v3'): sys.path.insert(0, os.path.join(ROOT, p))
ap = argparse.ArgumentParser(); [ap.add_argument('--' + k, required=True) for k in ('in', 'plan', 'out', 'res')]; a = ap.parse_args()
import torch
from prosody import normalize, spoken
from asr_lib import hear
from av3lib import gate, _wer, encode, pcm16
utmos = torch.hub.load('tarepan/SpeechMOS:v1.2.0', 'utmos22_strong', trust_repo=True).eval()
COMP = 'acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=1'   # nén nhẹ (đề của chủ): đỉnh người thu cao hơn TTS → độ to đạt −16 LUFS mà không kẹp mạnh
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.12,areverse,' + COMP
def load(f):
    return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-af', TRIM, '-ac', '1', '-ar', '24000', '-f', 'f32le', '-']), np.float32).copy()
os.makedirs(a.out, exist_ok=True); os.makedirs(os.path.dirname(a.res) or '.', exist_ok=True); res = {}; ok = n = 0
for it in json.load(open(a.plan)):
    src = os.path.join(a.__dict__['in'], it['file'])
    if not os.path.exists(src): print('thiếu', it['file']); continue
    ks = it['keys']; dst = f"{a.out}/{ks[0]}-s3.mp3"; n += 1
    try:
        pcm = load(src)
        if not len(pcm): raise ValueError('im lặng sau khi cắt')
        if not encode(pcm, dst): raise ValueError('độ to không đạt −16 LUFS ±1 / đỉnh ≤ −1 dBTP')
        x = pcm16(dst)
        with torch.no_grad(): mos = float(utmos(torch.from_numpy(x)[None], 16000)[0])
        heard = hear(dst); t = normalize(spoken(it['text'])); why = gate(t, heard, mos, x, orig=spoken(it['text']))
        wer = min(_wer(r_, heard)[0] for r_ in (t, spoken(it['text'])))
    except Exception as e: why = f'lỗi {type(e).__name__}: {str(e)[:80]}'
    if why:
        if os.path.exists(dst): os.remove(dst)
        for k in ks: res[k] = 'fail:' + why
        print('✗', it['file'], why)
    else:
        for k in ks:
            res[k] = f'ok|{mos:.2f}|{wer:.3f}|1'
            if k != ks[0]: shutil.copyfile(dst, f'{a.out}/{k}-s3.mp3')   # cùng chữ, khóa khác (Anh/Mỹ…) → cùng bản thu
        ok += 1
json.dump(res, open(a.res, 'w')); print(f'✓ Muse: {n} tệp · đạt {ok} · trượt {n - ok}')
