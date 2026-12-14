# Chấm khách quan bộ 12 câu (chỉ CI – tts-bench.yml job score): UTMOS22 (MOS dự đoán, tarepan/SpeechMOS, MIT), WER Whisper small.en,
# ngữ điệu (f0: dải lên xuống tính bằng nửa cung; độ lên giọng cuối câu hỏi có/không), lặng đầu/cuối, quãng nghỉ giữa câu dài nhất, LUFS, clipping.
#   python3 scripts/tts-bench/score.py --audio .tts-bench/audio --out .tts-bench/score.json
import argparse, json, os, re, statistics as st, subprocess, sys
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--audio', default='.tts-bench/audio'); ap.add_argument('--out', default='.tts-bench/score.json'); a = ap.parse_args()
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, os.path.join(ROOT, 'scripts', 'word-audio'))
S = {i['id']: i for i in json.load(open(os.path.join(HERE, 'sentences.json')))['items']}
import torch, librosa
from asr_lib import hear
from whisper_normalizer.english import EnglishTextNormalizer
NORM = EnglishTextNormalizer()
def wer(ref, hyp):
    r, h = NORM(ref).split(), NORM(hyp).split(); d = list(range(len(h) + 1))
    for i, x in enumerate(r, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(h, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1] / max(1, len(r))
utmos = torch.hub.load('tarepan/SpeechMOS:v1.2.0', 'utmos22_strong', trust_repo=True).eval()
def pcm(f, sr):
    return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(sr), '-']), np.float32).copy()
def lufs(f):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', o); return float(i[-1]) if i else None
def prosody(x16, yn):
    f0, vf, _ = librosa.pyin(x16, fmin=65, fmax=450, sr=16000, frame_length=1024, hop_length=160)   # 10 ms
    v = f0[vf & ~np.isnan(f0)]
    if len(v) < 20: return dict(f0_range_st=None, f0_sd_st=None, rise_st=None)
    st_ = 12 * np.log2(f0 / 100.0); sv = st_[vf & ~np.isnan(st_)]
    out = dict(f0_range_st=round(float(np.percentile(sv, 95) - np.percentile(sv, 5)), 2), f0_sd_st=round(float(sv.std()), 2), rise_st=None)
    if yn:                                                   # độ lên giọng cuối câu: 250 ms cuối − 250 ms liền trước (chỉ khung có giọng)
        idx = np.where(vf & ~np.isnan(f0))[0]; end = idx[-1]
        tail = st_[max(0, end - 25):end + 1]; prev = st_[max(0, end - 60):max(0, end - 25)]
        tail, prev = tail[~np.isnan(tail)], prev[~np.isnan(prev)]
        if len(tail) > 5 and len(prev) > 5: out['rise_st'] = round(float(np.median(tail) - np.median(prev)), 2)
    return out
rows = []
for cfg in sorted(os.listdir(a.audio)):
    d = os.path.join(a.audio, cfg)
    if not os.path.isdir(d): continue
    for fn in sorted(os.listdir(d)):
        if not fn.endswith('.mp3'): continue
        iid = fn[:-4]; f = os.path.join(d, fn); meta = json.load(open(os.path.join(d, iid + '.json'))); it = S.get(iid) or dict(text=meta['text'], cat='muse'); x16 = pcm(f, 16000)
        with torch.no_grad(): mos = float(utmos(torch.from_numpy(x16)[None], 16000)[0])
        heard = hear(f); w = wer(it['text'], heard)
        e = librosa.feature.rms(y=x16, frame_length=320, hop_length=160)[0]; db = 20 * np.log10(e + 1e-9) - 20 * np.log10(e.max() + 1e-9)
        on = np.where(db > -40)[0]; lead = on[0] / 100 if len(on) else 0; tail = (len(db) - 1 - on[-1]) / 100 if len(on) else 0
        gaps, run = [], 0                                    # quãng lặng liên tục giữa 2 đoạn có tiếng (> 0,1 s)
        for i in range(on[0] if len(on) else 0, (on[-1] if len(on) else 0) + 1):
            if db[i] <= -40: run += 1
            else:
                if run > 10: gaps.append(run / 100)
                run = 0
        rows.append(dict(cfg=cfg, id=iid, cat=it['cat'], mos=round(mos, 3), wer=round(w, 3), heard=heard, dur=round(len(x16) / 16000, 2), lead=round(lead, 2), tail=round(tail, 2),
                         max_gap=max(gaps) if gaps else 0, n_gaps=len(gaps), lufs=lufs(f), clip=int((np.abs(pcm(f, 24000)) >= 0.999).sum()), rtf=meta.get('rtf'), **prosody(x16[int(max(0, on[0] - 5) * 160): int((on[-1] + 5) * 160)] if len(on) else x16, it.get('yn'))))
        print(f"{cfg:<26} {iid} MOS {mos:.2f} WER {w:.2f} range {rows[-1]['f0_range_st']} rise {rows[-1]['rise_st']} gap {rows[-1]['max_gap']}")
def agg(rs):
    m = lambda k: round(st.mean(v), 3) if (v := [r[k] for r in rs if r.get(k) is not None]) else None
    return dict(n=len(rs), mos=m('mos'), mos_min=min(r['mos'] for r in rs), wer=m('wer'), asr_pass=round(sum(r['wer'] <= 0.10 for r in rs) / len(rs), 3), f0_range_st=m('f0_range_st'), f0_sd_st=m('f0_sd_st'),
                rise_st=m('rise_st'), max_gap=round(max(r['max_gap'] for r in rs), 2), lead=m('lead'), tail=m('tail'), lufs=m('lufs'), clip_files=sum(r['clip'] > 0 for r in rs), rtf=m('rtf'))
cfgs = sorted({r['cfg'] for r in rows}); BY = {c: agg([r for r in rows if r['cfg'] == c]) for c in cfgs}
json.dump(dict(rows=rows, by_cfg=BY), open(a.out, 'w'), indent=1)
L = ['## Bench giọng – 12 câu · UTMOS (cao = tự nhiên) · WER Whisper small.en · ngữ điệu f0', '| cấu hình | n | MOS tb | MOS min | WER tb | ASR ≤10% | dải f0 (nửa cung) | sd f0 | lên giọng câu hỏi (nửa cung) | nghỉ dài nhất (s) | lặng đầu/cuối | LUFS | RTF |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|']
for c, s in sorted(BY.items(), key=lambda kv: -(kv[1]['mos'] or 0)):
    L.append(f"| {c} | {s['n']} | {s['mos']} | {s['mos_min']} | {s['wer']} | {s['asr_pass']:.0%} | {s['f0_range_st']} | {s['f0_sd_st']} | {s['rise_st']} | {s['max_gap']} | {s['lead']}/{s['tail']} | {s['lufs']} | {s['rtf']} |")
txt = '\n'.join(L); print(txt)
if os.environ.get('GITHUB_STEP_SUMMARY'): open(os.environ['GITHUB_STEP_SUMMARY'], 'a').write(txt + '\n')
