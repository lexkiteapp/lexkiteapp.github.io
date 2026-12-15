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
from av3lib import gate, _wer, encode, pcm16
if a.selftest:                                                   # cổng phải bắt được: lặng dài, câu cụt, im lặng; và cho qua câu bình thường
    t = np.arange(16000 * 3) / 16000; v = (np.sin(2 * np.pi * 150 * t) * (0.5 + 0.4 * np.sin(2 * np.pi * 3 * t))).astype(np.float32) * 0.5
    ok = gate('one two three four five six', 'one two three four five six', 4.2, v); assert ok == '' or 'tốc độ' in ok, ok
    assert gate('hello there my friend', 'goodbye', 4.2, v).startswith('WER'); assert gate('hello', 'hello', 2.0, v).startswith('MOS')
    assert 'lặng mép' in gate('hello there friend ok', 'hello there friend ok', 4.2, np.concatenate([np.zeros(16000, np.float32), v])), 'lặng đầu'
    assert 'lặng mép' in gate('hello there friend ok', 'hello there friend ok', 4.2, np.concatenate([v, np.zeros(16000, np.float32)])), 'lặng đuôi'
    assert 'lặng mép' in gate('hello there friend ok', 'hello there friend ok', 4.2, np.concatenate([np.zeros(16000, np.float32), v]), human=True), 'lặng đầu (hồ sơ người)'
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
        ref = os.path.join(tempfile.gettempdir(), f'ref-{voice}.wav'); mref = os.path.join(HERE, 'ref', ('emma' if voice[1] == 'f' else 'james') + '.mp3')
        if os.environ.get('LX_MUSE_REF') == '1' and voice[0] == 'a' and os.path.exists(mref): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mref, '-ac', '1', '-ar', '24000', ref], check=True)   # giọng Mỹ: mẫu = bản Muse Emma/James (ref/)
        else: sf.write(ref, kokoro_synth(REFTXT, voice), 24000)
        m.prepare_conditionals(ref, exaggeration=0.5); CONDS[voice] = m.conds
    m.conds = CONDS[voice]
    with torch.no_grad(): w = m.generate(text, cfg_weight=0.4)
    w = np.asarray(w.detach().cpu().numpy() if hasattr(w, 'detach') else w, np.float32).reshape(-1)
    if m.sr == 24000: return w
    return np.interp(np.linspace(0, len(w) - 1, int(len(w) * 24000 / m.sr)), np.arange(len(w)), w).astype(np.float32)
def render(text, voice):
    t = normalize(spoken(text)); cs = chunks(t, whole_up_to=22)
    return assemble([(synth(c, voice), g) for c, _, g in cs], 24000)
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
