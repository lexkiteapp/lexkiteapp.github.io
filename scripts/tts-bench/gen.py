# Sinh bộ 12 câu thử bằng MỘT engine TTS miễn phí (chỉ CI – .github/workflows/tts-bench.yml, docs/TTS-BENCH.md).
#   python3 scripts/tts-bench/gen.py --engine kokoro|piper|kitten|styletts2|chatterbox|melo|pocket|chatterbox-clone|chatterbox-muse [--out .tts-bench/audio] [--modes plain,prosody]
# plain = nguyên câu đưa thẳng engine; prosody = normalize + tách cụm ý + nghỉ theo dấu câu (prosody.py). Mỗi bản: loudnorm −16 LUFS rồi mp3 64 kbps mono
# (đúng cách sản xuất lưu) → <out>/<cfg>/<id>.mp3 + <id>.json (rtf, giọng). Engine lỗi không làm hỏng các engine khác (mỗi engine một job).
import argparse, json, os, subprocess, sys, time, wave
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from prosody import normalize, chunks, assemble
ap = argparse.ArgumentParser(); ap.add_argument('--engine', required=True); ap.add_argument('--out', default='.tts-bench/audio')
ap.add_argument('--modes', default='plain,prosody'); ap.add_argument('--models', default='/tmp/piper')
a = ap.parse_args(); HERE = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(HERE, 'sentences.json')))['items']
def encode(pcm, sr, dst, norm=True):
    af = ['-af', 'loudnorm=I=-16:TP=-1.5:LRA=11'] if norm else []
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', *af, '-ac', '1', '-ar', '24000', '-b:a', '64k', dst],
                   input=np.asarray(pcm, np.float32).tobytes(), check=True)
def to_np(x):
    try: x = x.detach().cpu().numpy()
    except AttributeError: pass
    return np.asarray(x, np.float32).reshape(-1)

# ---- engine: (who) → synth(text, speed) → (pcm, sr). CFG: tên → (hàm dựng synth theo who, speed cơ sở)
CFGS = {}
if a.engine == 'kokoro':
    from kokoro import KPipeline
    P = {'a': KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M')}
    def mk(voices, speed=1.0):
        def f(who):
            v = voices[who]
            return lambda t, sp=speed: (np.concatenate([to_np(au) for _, _, au in P['a'](t, voice=v, speed=sp) if au is not None]), 24000)
        return f
    APP = {'ama': 'af_heart', 'carlos': 'am_michael'}
    CFGS = {'kokoro': mk(APP), 'kokoro-blend': mk({'ama': 'af_heart,af_bella', 'carlos': 'am_michael,am_fenrir'})}
elif a.engine == 'piper':
    from piper import PiperVoice
    V = {'ama': 'en_US-lessac-high', 'carlos': 'en_US-ryan-high'}; vs = {}
    for w, n in V.items():
        vs[w] = PiperVoice.load(f'{a.models}/{n}.onnx')
    def piper(who):
        v = vs[who]
        def f(t, sp=1.0):
            p = f'/tmp/pp-{os.getpid()}.wav'
            with wave.open(p, 'wb') as wf: v.synthesize_wav(t, wf)
            with wave.open(p) as r: sr = r.getframerate(); raw = r.readframes(r.getnframes())
            return np.frombuffer(raw, np.int16).astype(np.float32) / 32768, sr
        return f
    CFGS = {'piper': piper}
elif a.engine == 'kitten':
    from kittentts import KittenTTS
    m = KittenTTS(os.environ.get('KITTEN_MODEL', 'KittenML/kitten-tts-mini-0.8')); print('voices:', getattr(m, 'available_voices', '?'))
    KV = {'ama': os.environ.get('KITTEN_F', 'Bella'), 'carlos': os.environ.get('KITTEN_M', 'Jasper')}
    CFGS = {'kitten': lambda who: (lambda t, sp=1.0: (to_np(m.generate(t, voice=KV[who])), 24000))}
elif a.engine == 'styletts2':
    from styletts2 import tts
    m = tts.StyleTTS2()
    CFGS = {'styletts2': lambda who: (lambda t, sp=1.0: (to_np(m.inference(t, diffusion_steps=8, embedding_scale=1.3)), 24000))}
elif a.engine == 'chatterbox':
    import torch
    from chatterbox.tts import ChatterboxTTS
    m = ChatterboxTTS.from_pretrained(device='cpu')
    CFGS = {'chatterbox': lambda who: (lambda t, sp=1.0: (to_np(m.generate(t, exaggeration=0.6, cfg_weight=0.4)), m.sr))}
elif a.engine in ('pocket', 'chatterbox-clone'):
    # pocket-tts (Kyutai, ~100M, CPU) – giọng dựng sẵn + nhân bản từ clip tham chiếu do Kokoro đọc (giữ Ama/Carlos nhất quán).
    import torch, soundfile as sf
    REF = '/tmp/refs'; os.makedirs(REF, exist_ok=True)
    from kokoro import KPipeline
    kp = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M')
    RT = 'Hello, my name is here to help you learn English. Speak slowly, listen carefully, and practise every single day, because small steps lead to big progress.'
    for w, v in {'ama': 'af_heart', 'carlos': 'am_michael'}.items():
        sf.write(f'{REF}/{w}.wav', np.concatenate([to_np(au) for _, _, au in kp(RT, voice=v) if au is not None]), 24000)
    del kp
    if a.engine == 'pocket':
        from pocket_tts import TTSModel
        m = TTSModel.load_model(); sr0 = m.sample_rate
        BV = {'ama': 'alba', 'carlos': 'marius'}
        def pk(prompt):
            def build(who):
                st = m.get_state_for_audio_prompt(prompt(who))
                return lambda t, sp=1.0: (to_np(m.generate_audio(st, t)), sr0)
            return build
        CFGS = {'pocket': pk(lambda w: BV[w]), 'pocket-clone': pk(lambda w: f'{REF}/{w}.wav')}
    else:
        from chatterbox.tts import ChatterboxTTS
        m = ChatterboxTTS.from_pretrained(device='cpu')
        CFGS = {'chatterbox-clone': lambda who: (lambda t, sp=1.0: (to_np(m.generate(t, audio_prompt_path=f'{REF}/{who}.wav', exaggeration=0.5, cfg_weight=0.4)), m.sr))}
elif a.engine == 'chatterbox-muse':
    # chatterbox nhân bản từ CHÍNH bản thu Muse Emma/James (scripts/audio-v3/ref/): thử giọng Muse làm tham chiếu (LX-1016, docs/MUSE.md). Thêm các câu Muse đã thu (không nằm trong mẫu tham chiếu) để nghe so với bản thật.
    import torch, subprocess
    from chatterbox.tts import ChatterboxTTS
    R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio-v3', 'ref'); m = ChatterboxTTS.from_pretrained(device='cpu'); CD = {}
    for w in ('emma', 'james'):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/{w}.mp3', '-ac', '1', '-ar', '24000', f'/tmp/mref-{w}.wav'], check=True); m.prepare_conditionals(f'/tmp/mref-{w}.wav', exaggeration=0.5); CD[w] = m.conds
    MUSE = [('pr01', 'Nice!'), ('pr04', 'Perfect!'), ('pr05', 'Well done!'), ('pr07', 'Good work. Keep going!'), ('co01', 'Almost!'), ('co03', "Let's try again."), ('ph01', 'Listen first, then say it after me.'), ('ph02', 'Try it once more, a little slower.'), ('ph03', 'Watch my mouth, and say it with me.'), ('ob03', "Welcome back! Ready for today's lesson?"), ('st01', 'Another day, another win. See you tomorrow!')]
    S += [dict(id=f'mu_{i}_{w}', cat='muse', who={'emma': 'ama', 'james': 'carlos'}[w], yn=False, text=t) for i, t in MUSE for w in ('emma', 'james')]
    def cm(who):
        w = {'ama': 'emma', 'carlos': 'james'}[who]
        def f(t, sp=1.0):
            m.conds = CD[w]
            with torch.no_grad(): return to_np(m.generate(t, cfg_weight=0.4)), m.sr
        return f
    CFGS = {'chatterbox-muse': cm}
elif a.engine == 'melo':
    from melo.api import TTS
    m = TTS(language='EN', device='cpu'); ids = m.hps.data.spk2id
    def melo(who):
        def f(t, sp=1.0):
            p = f'/tmp/ml-{os.getpid()}.wav'; m.tts_to_file(t, ids['EN-US'], p, speed=sp)
            with wave.open(p) as r: sr = r.getframerate(); raw = r.readframes(r.getnframes())
            return np.frombuffer(raw, np.int16).astype(np.float32) / 32768, sr
        return f
    CFGS = {'melo': melo}
else: sys.exit(f'engine lạ: {a.engine}')

for name, build in CFGS.items():
    for mode in a.modes.split(','):
        cfg = f'{name}-{mode}'; d = f'{a.out}/{cfg}'; os.makedirs(d, exist_ok=True); ok = 0
        for it in S:
            try:
                syn = build(it['who']); t0 = time.time()
                if mode == 'plain': pcm, sr = syn(it['text'])
                else:
                    ps = []; sr = 24000
                    for txt, kind, gap in chunks(normalize(it['text']), whole_up_to=22 if mode == 'prosody' else 0):
                        pc, sr = syn(txt, 0.97 if kind == 'q' else 1.0)
                        ps.append((pc, gap))
                    pcm = assemble(ps, sr)
                ms = (time.time() - t0) * 1000; encode(pcm, sr, f'{d}/{it["id"]}.mp3')
                json.dump(dict(text=it['text'], who=it['who'], ms=round(ms), rtf=round(ms / 1000 / max(0.1, len(pcm) / sr), 3), sr=sr, engine=a.engine), open(f'{d}/{it["id"]}.json', 'w')); ok += 1
            except Exception as e: print(f'✗ {cfg} {it["id"]}: {type(e).__name__} {str(e)[:200]}')
        print(f'✓ {cfg}: {ok}/{len(S)}')
