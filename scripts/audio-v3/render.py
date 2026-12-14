# Render lại câu bằng Kokoro-82M (mặc định) hoặc chatterbox-clone (--engine; giọng nhân bản từ clip Kokoro; chủ chọn 14/12) + xử lý prosody + cổng chất lượng (chỉ CI – audio-v3.yml, docs/TTS-BENCH.md).
#   python3 scripts/audio-v3/render.py --todo .v3/todo.json --out .media-out/audio/l --res .v3/res.json [--minutes 150]
# Mỗi câu: spoken() → normalize() (số/tiền/giờ/viết tắt thành chữ) → câu ≤ 22 chữ đọc NGUYÊN khối, câu dài tách cụm ý + nghỉ theo dấu câu (bench: tách mọi câu làm hẹp ngữ điệu)
# → gọt lặng mép → chuẩn hoá −16 LUFS 2 lượt (đỉnh ≤ −1,5 dBTP) → mp3 mono 24 kHz 64 kbps `<khóa>-s3.mp3`.
# Cổng (KHÔNG nới): UTMOS ≥ 3,5 · WER ≤ 10 % (cùng chuẩn hoá bench; câu ≤ 3 chữ: đúng từ) · lặng đầu/cuối ≤ 0,35 s · nghỉ giữa câu ≤ 0,8 s · không clip · tốc độ 0,9–5 chữ/s (không cắt cụt).
# Trượt → file bị xoá, KHÔNG xuất bản (giữ bản cũ). Kết quả cuối từng khóa: ok|mos|wer|tầng | fail:<lý do> trong --res.
import argparse, json, os, re, subprocess, sys, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'scripts', 'tts-bench')); sys.path.insert(0, os.path.join(ROOT, 'scripts', 'word-audio'))
from prosody import normalize, chunks, assemble, spoken, trim
ap = argparse.ArgumentParser(); ap.add_argument('--todo', required=True); ap.add_argument('--out', default='.media-out/audio/l'); ap.add_argument('--res', default='.v3/res.json')
ap.add_argument('--minutes', type=float, default=150); ap.add_argument('--engine', default='kokoro', choices=['kokoro', 'chatterbox-clone']); ap.add_argument('--selftest', action='store_true'); a = ap.parse_args()
MOS_MIN, WER_MAX, EDGE_MAX, GAP_MAX, WPS = 3.5, 0.10, 0.35, 0.8, (0.9, 5.0)
from whisper_normalizer.english import EnglishTextNormalizer
N = EnglishTextNormalizer()
def _num(t):
    """7:45 / 7.45 / $1,250.99 / 3rd: Whisper và văn bản viết số khác nhau → bỏ dấu ngăn trong số và hậu tố thứ tự trước khi so (không đổi ngưỡng WER)."""
    return re.sub(r'\b(\d+)(?:st|nd|rd|th)\b', r'\1', re.sub(r'(?<=\d)[:.,](?=\d)', '', t))
def _wer(ref, hyp):
    r, h = N(_num(ref)).split(), N(_num(hyp)).split(); d = list(range(len(h) + 1))
    for i, x in enumerate(r, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(h, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1] / max(1, len(r)), r, h
def gate(ref, heard, mos, x16, orig=None, sr=16000):
    """→ '' nếu đạt, ngược lại lý do. x16: pcm 16 kHz của file mp3 đã chuẩn hoá. WER lấy bản tốt hơn của (chữ đã đọc thành lời, chữ gốc có số/ký hiệu): Whisper viết "7:45", "$1,250" bằng chữ số."""
    w, r, h = min((_wer(x, heard) for x in (ref, orig or ref)), key=lambda t: t[0])
    if w > WER_MAX and not (len(r) <= 3 and ''.join(r) == ''.join(h)): return f'WER {w:.2f}: "{heard[:60]}"'
    if mos < MOS_MIN: return f'MOS {mos:.2f}'
    if np.abs(x16).max() >= 0.999: return 'clip'
    e = np.sqrt(np.convolve(x16 ** 2, np.ones(160) / 160, 'same')[::160]); db = 20 * np.log10(e + 1e-9) - 20 * np.log10(e.max() + 1e-9); on = np.where(db > -40)[0]
    if not len(on): return 'im lặng'
    lead, tail = on[0] / 100, (len(db) - 1 - on[-1]) / 100
    if lead > EDGE_MAX or tail > EDGE_MAX: return f'lặng mép {lead:.2f}/{tail:.2f}'
    run, gap = 0, 0
    for v in db[on[0]:on[-1] + 1]:
        run = run + 1 if v <= -40 else 0; gap = max(gap, run)
    if gap / 100 > GAP_MAX: return f'nghỉ giữa câu {gap / 100:.2f}s'
    sp = (on[-1] - on[0] + 1) / 100; nw = len(ref.split())
    if nw >= 4 and not WPS[0] <= nw / sp <= WPS[1]: return f'tốc độ {nw / sp:.1f} chữ/s'
    return ''
if a.selftest:                                                   # cổng phải bắt được: lặng dài, câu cụt, im lặng; và cho qua câu bình thường
    t = np.arange(16000 * 3) / 16000; v = (np.sin(2 * np.pi * 150 * t) * (0.5 + 0.4 * np.sin(2 * np.pi * 3 * t))).astype(np.float32) * 0.5
    ok = gate('one two three four five six', 'one two three four five six', 4.2, v); assert ok == '' or 'tốc độ' in ok, ok
    assert gate('hello there my friend', 'goodbye', 4.2, v).startswith('WER'); assert gate('hello', 'hello', 2.0, v).startswith('MOS')
    assert 'lặng mép' in gate('hello there friend ok', 'hello there friend ok', 4.2, np.concatenate([np.zeros(16000, np.float32), v])), 'lặng đầu'
    print('selftest ok'); sys.exit(0)
import torch
from kokoro import KPipeline
from asr_lib import hear
utmos = torch.hub.load('tarepan/SpeechMOS:v1.2.0', 'utmos22_strong', trust_repo=True).eval()
P = {}
def pipe(voice):
    L = 'b' if voice[0] == 'b' else 'a'
    if L not in P: P[L] = KPipeline(lang_code=L, repo_id='hexgrad/Kokoro-82M')
    return P[L]
REFTXT = 'Hello, my name is here to help you learn English. Speak slowly, listen carefully, and practise every single day, because small steps lead to big progress.'
CB = {}; CONDS = {}
def kokoro_synth(text, voice):
    return np.concatenate([np.asarray(au.detach().cpu().numpy() if hasattr(au, 'detach') else au, np.float32).reshape(-1) for _, _, au in pipe(voice)(text, voice=voice, speed=1.0) if au is not None])
def synth(text, voice):
    if a.engine == 'kokoro': return kokoro_synth(text, voice)
    # chatterbox-clone (LX-1016, chủ chọn 14/12): nhân bản từ clip tham chiếu do chính Kokoro đọc bằng giọng đó → Ama/Carlos (và giọng Anh) nhất quán, ngữ điệu tự nhiên hơn
    if 'm' not in CB:
        from chatterbox.tts import ChatterboxTTS
        CB['m'] = ChatterboxTTS.from_pretrained(device='cpu')
    m = CB['m']
    if voice not in CONDS:
        import soundfile as sf, tempfile
        ref = os.path.join(tempfile.gettempdir(), f'ref-{voice}.wav'); sf.write(ref, kokoro_synth(REFTXT, voice), 24000)
        m.prepare_conditionals(ref, exaggeration=0.5); CONDS[voice] = m.conds
    m.conds = CONDS[voice]
    with torch.no_grad(): w = m.generate(text, cfg_weight=0.4)
    w = np.asarray(w.detach().cpu().numpy() if hasattr(w, 'detach') else w, np.float32).reshape(-1)
    if m.sr == 24000: return w
    return np.interp(np.linspace(0, len(w) - 1, int(len(w) * 24000 / m.sr)), np.arange(len(w)), w).astype(np.float32)
def render(text, voice):
    t = normalize(spoken(text)); cs = chunks(t, whole_up_to=22)
    return assemble([(synth(c, voice), g) for c, _, g in cs], 24000)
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
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-af', af, '-ac', '1', '-ar', '24000', '-b:a', '64k', dst], input=raw, check=True)
def encode(pcm, dst):
    """Mã hoá rồi ĐO LẠI chính file mp3 bằng phép đo của cổng (mp3 thêm đỉnh liên mẫu): đỉnh thật > −1,3 dBTP hoặc lệch > 0,6 LU → thử lại với limiter, trần 0,8 → 0,7 → 0,6 → 0,5 (cổng publish −1 dBTP ±1 LU không đổi)."""
    raw = np.asarray(pcm, np.float32).tobytes()
    for ceil in (1, 0.8, 0.7, 0.6, 0.5):
        _enc(raw, dst, ceil); I, TP = _gm(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', dst, '-f', 'f32le', '-ac', '1', '-ar', '24000', '-']))
        if TP <= -1.3 and abs(I + 16) <= 0.6: return True
    return False   # clip quá nhọn: không đạt −16 LUFS ±1 mà vẫn đỉnh ≤ −1 dBTP → render.py loại (giữ bản cũ), không xuất bản clip lệch
def pcm16(f):
    return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-']), np.float32).copy()
todo = json.load(open(a.todo)); os.makedirs(a.out, exist_ok=True); os.makedirs(os.path.dirname(a.res) or '.', exist_ok=True)
res = json.load(open(a.res)) if os.path.exists(a.res) else {}; deadline = time.time() + a.minutes * 60; n = ok = 0
for it in todo:
    k = it['key']
    if k in res: continue
    if time.time() > deadline: break                       # chưa làm → không có kết quả → lượt sau làm lại
    dst = f'{a.out}/{k}-s3.mp3'
    try:
        torch.manual_seed(int(re.sub(r'\D', '', k)[:9] or 1))   # cùng khóa → cùng bản (chạy lại ổn định)
        if not encode(render(it['text'], it['voice']), dst): raise ValueError('độ to không đạt −16 LUFS ±1 / đỉnh ≤ −1 dBTP')
        x = pcm16(dst)
        with torch.no_grad(): mos = float(utmos(torch.from_numpy(x)[None], 16000)[0])
        heard = hear(dst); why = gate(normalize(spoken(it['text'])), heard, mos, x, orig=spoken(it['text']))
        wer = min(_wer(r_, heard)[0] for r_ in (normalize(spoken(it['text'])), spoken(it['text'])))
    except Exception as e: why = f'lỗi {type(e).__name__}: {str(e)[:80]}'
    if why:
        if os.path.exists(dst): os.remove(dst)
        res[k] = 'fail:' + why
    else: res[k] = f"ok|{mos:.2f}|{wer:.3f}|{it.get('tier', 3)}"; ok += 1
    n += 1
    if n % 25 == 0: json.dump(res, open(a.res, 'w')); print(f'{n}/{len(todo)} · đạt {ok}', flush=True)
json.dump(res, open(a.res, 'w')); print(f'✓ {n} câu · đạt {ok} · trượt {n - ok}')
