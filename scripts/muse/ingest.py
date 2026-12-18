# Nạp bản thu Muse (docs/MUSE.md; CI – audio-v3.yml publish khi có muse_branch; lô CSV: scripts/muse/batches.mjs).
# HỒ SƠ NGƯỜI (không dùng UTMOS – thước TTS): cắt lặng mép → nén nhẹ → −16 LUFS ±0,6 (CÙNG hàm av3lib.encode) → mp3 mono 24 kHz (AV3_BR, mặc định 64k; bulk 40k) `<khóa>-s3.mp3`
# → cổng từng clip (av3lib.gate human=True + noise.py): WER ≤ 10 % (giữ hard), độ to sau chuẩn hoá, clipping, nhiễu nền (SNR ≥ 25 dB, noise.py), độ dài, lặng mép/giữa câu, tốc độ.
# WER trượt → ASR thứ hai (medium.en) + so dạng nói: đồng ý với câu chữ → qua kèm lý do (muse-report.json `asr2`); đọc sai/đánh vần → KHÔNG qua, vào danh sách thu lại (`rerecord`).
# Kết quả: res-muse.json (ok|mos|wer|M | fail:…) – tầng 'M' không tính vào cổng TB-lô TTS (merge.mjs). Trượt → không xuất bản (app giữ giọng cũ).
#   python3 scripts/muse/ingest.py --in .muse-in --plan .muse/plan.json --out .media-out/audio/l --res .media-out/.v3/res-muse.json
import argparse, json, os, re, shutil, subprocess, sys, unicodedata
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
for p in ('scripts/tts-bench', 'scripts/word-audio', 'scripts/audio-v3'): sys.path.insert(0, os.path.join(ROOT, p))
ap = argparse.ArgumentParser(); [ap.add_argument('--' + k, required=True) for k in ('in', 'plan', 'out', 'res')]; ap.add_argument('--asr1', default='small.en'); a = ap.parse_args()   # --asr1: ASR lượt 1 (bulk: base.en nhanh; trượt → small.en → medium.en – ngưỡng WER KHÔNG đổi)
from prosody import normalize, spoken
import asr_lib
from asr_lib import hear
from av3lib import gate, _wer, encode, pcm16, WER_MAX
from noise import noise_snr, SNR_MIN
LONG_MAX = 90   # trần độ dài (giây) của lớp 'long'; các lớp khác giữ 15 s trong av3lib.gate
COMP = 'acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=1'   # nén nhẹ: đỉnh người thu cao hơn TTS → đạt −16 LUFS mà không kẹp mạnh
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.12,areverse,' + COMP
def load(f):
    return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-af', TRIM, '-ac', '1', '-ar', '24000', '-f', 'f32le', '-']), np.float32).copy()
_m2 = None
def hear2(dst):   # ASR thứ hai: Whisper medium.en (lớn hơn small.en của cổng chính), cùng đệm lặng
    global _m2
    if _m2 is None:
        sys.path.insert(0, os.path.join(ROOT, 'scripts/cine')); from whisper_det import load; _m2 = load('medium.en')   # bộ nạp chung (kết quả y hệt giữa các runner)
    w = dst + '.pad.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', dst, '-af', 'adelay=600:all=1,apad=pad_dur=0.6', '-ar', '16000', '-ac', '1', w], check=True)
    seg, _ = _m2.transcribe(w, language='en', beam_size=5, temperature=0.0, without_timestamps=True, condition_on_previous_text=False); os.remove(w)
    return ''.join(s.text for s in seg).strip()
def pad_hear(m, dst):
    w = dst + '.pad.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', dst, '-af', 'adelay=600:all=1,apad=pad_dur=0.6', '-ar', '16000', '-ac', '1', w], check=True)
    seg, _ = m.transcribe(w, language='en', beam_size=5, temperature=0.0, without_timestamps=True, condition_on_previous_text=False); os.remove(w)
    return ''.join(s.text for s in seg).strip()
_sm = None
def small():   # small.en nạp lười (chỉ khi lượt 1 nhanh trượt)
    global _sm
    if _sm is None: _sm = _wload('small.en')
    return _sm
def spelled(heard):   # "B I C Y C E": toàn chữ cái rời → người thu đánh vần thay vì đọc từ
    t = re.findall(r"[A-Za-z0-9]+", heard); return len(t) >= 3 and sum(len(w) == 1 for w in t) / len(t) >= 0.7
sys.path.insert(0, os.path.join(ROOT, 'scripts/cine')); from whisper_det import load as _wload

# ── LÔ THỬ NGÔN NGỮ ĐÍCH (de/es/fr/pt/ja/ko/zh – mục `lang` trong plan): chỉ ĐO, KHÔNG xuất bản (không vào .media-out/audio, không vào chỉ mục). Kết quả → .media-out/.trial/ (artifact) + bảng tóm tắt.
# ASR đa ngữ (Whisper small, language=lang; trượt → medium); WER theo chữ (de/es/fr/pt) hoặc CER theo ký tự (ja/ko/zh); cổng âm thanh (nhiễu/to/clipping/độ dài) y hệt hồ sơ người.
CJK = ('ja', 'ko', 'zh'); _ml = {}
def ml(name):
    if name not in _ml: _ml[name] = _wload(name)
    return _ml[name]
try: from opencc import OpenCC; _t2s = OpenCC('t2s').convert   # Whisper hay trả chữ Phồn thể → CER sai dù đọc đúng: đưa cả hai vế về Giản thể (không nới ngưỡng)
except Exception: _t2s = lambda x: x
def toks(t, lang):
    t = unicodedata.normalize('NFKC', _t2s(t) if lang == 'zh' else t).lower(); t = ''.join(c if not unicodedata.category(c)[0] in 'PSZC' else ' ' for c in t)
    return list(t.replace(' ', '')) if lang in CJK else t.split()
def lwer(ref, hyp, lang):
    r, h = toks(ref, lang), toks(hyp, lang); d = list(range(len(h) + 1))
    for i, x in enumerate(r, 1):
        pv, d[0] = d[0], i
        for j, y in enumerate(h, 1): pv, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, pv + (x != y))
    return d[-1] / max(1, len(r))
def hear_l(m, dst, lang):
    w = dst + '.pad.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', dst, '-af', 'adelay=600:all=1,apad=pad_dur=0.6', '-ar', '16000', '-ac', '1', w], check=True)
    seg, _ = m.transcribe(w, language=lang, beam_size=5, temperature=0.0, without_timestamps=True, condition_on_previous_text=False, initial_prompt='以下是普通话的句子。' if lang == 'zh' else None); os.remove(w)
    return ''.join(s_.text for s_ in seg).strip()
asr_lib._model = _wload(a.asr1); _m1 = a.asr1   # ASR lượt 1
TR = os.path.join(os.path.dirname(os.path.dirname(a.out)), '.trial'); trial = {}   # .media-out/.trial
os.makedirs(a.out, exist_ok=True); os.makedirs(os.path.dirname(a.res) or '.', exist_ok=True); res = {}; ok = n = 0; rep = {'ok': [], 'asr2': [], 'rerecord': [], 'other': []}
for it in json.load(open(a.plan)):
    src = os.path.join(a.__dict__['in'], it['file'])
    if it.get('lang'):   # lô thử ngôn ngữ đích: đo, không xuất bản
        L = it['lang']; n += 1; os.makedirs(f'{TR}/{L}', exist_ok=True); dst = f"{TR}/{L}/{os.path.basename(it['file'])}"; why = ''; wer = None; heard = ''
        try:
            if not os.path.exists(src): raise ValueError('thiếu tệp')
            raw16 = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-']), np.float32); snr = noise_snr(raw16)
            pcm = load(src)
            if not len(pcm): raise ValueError('im lặng sau khi cắt')
            if not encode(pcm, dst): raise ValueError('độ to không đạt −16 LUFS')
            heard = hear_l(ml('small'), dst, L); wer = lwer(it['text'], heard, L)
            if wer > WER_MAX: h2 = hear_l(ml('medium'), dst, L); w2 = lwer(it['text'], h2, L); heard, wer = (h2, w2) if w2 < wer else (heard, wer)
            if snr is not None and snr < SNR_MIN: why = f'nhiễu nền SNR {snr:.0f} dB'
            elif wer > WER_MAX: why = f'{"CER" if L in CJK else "WER"} {wer:.2f}'
            else: why = gate(heard, heard, 5.0, pcm16(dst), human=True)   # cổng âm thanh (ref = điều nghe được: WER 0, còn clipping/độ dài/nghỉ/lặng)
        except Exception as e: why = f'lỗi {type(e).__name__}: {str(e)[:80]}'
        trial.setdefault(L, []).append(dict(file=it['file'], ok=not why, wer=None if wer is None else round(wer, 3), why=why, text=it['text'], heard=heard)); print('✓' if not why else '✗', it['file'], why or f'{wer:.2f}'); ok += not why
        if not why and it.get('pub'): shutil.copyfile(dst, f"{a.out}/{it['keys'][0]}-s3.mp3"); res[it['keys'][0]] = f'ok|5.00|{wer:.3f}|L'   # xuất bản (tầng L = bản ngữ đa ngôn ngữ; không tính vào cổng TB-lô TTS)
        continue
    if it.get('long'):   # lớp 'long' (nghe thi/hội thoại nhiều giọng, 10–90 s; docs/specs/long-audio-ingest.md): CÙNG cổng người (WER ≤ 10 % small→medium, SNR ≥ 25 dB, −16 LUFS ±0,6, clip), chỉ đổi trần độ dài 15 s → 90 s. Ra <id>-s3.mp3, tầng G (nội dung bài cho app: node scripts/muse/long-data.mjs → web/cpack/longaudio/data.js).
        k = it['keys'][0]; dst = f'{a.out}/{k}-s3.mp3'; n += 1; why = ''; wer = 0.0; heard = ''
        try:
            if not os.path.exists(src): raise ValueError('thiếu tệp')
            raw16 = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-']), np.float32); snr = noise_snr(raw16)
            if snr is not None and snr < SNR_MIN: raise ValueError(f'nhiễu nền SNR {snr:.0f} dB')
            pcm = load(src)
            if len(pcm) < 4800: raise ValueError('im lặng sau khi cắt')
            if len(pcm) > LONG_MAX * 24000: raise ValueError(f'dài {len(pcm) / 24000:.0f}s (trần {LONG_MAX} s)')
            if not encode(pcm, dst): raise ValueError('độ to không đạt −16 LUFS ±0,6 / đỉnh')
            if np.abs(pcm16(dst)).max() >= 0.999: raise ValueError('clip')
            heard = hear(dst); wer = _wer(it['text'], heard)[0]
            if wer > WER_MAX and _m1 != 'small.en': heard = pad_hear(small(), dst); wer = _wer(it['text'], heard)[0]
            if wer > WER_MAX: h2 = hear2(dst); w2 = _wer(it['text'], h2)[0]; heard, wer = (h2, w2) if w2 < wer else (heard, wer)
            if wer > WER_MAX: raise ValueError(f'WER {wer:.2f}: "{heard[:60]}"')
        except Exception as e: why = f'lỗi {type(e).__name__}: {str(e)[:100]}' if not isinstance(e, ValueError) else str(e)
        if why:
            if os.path.exists(dst): os.remove(dst)
            res[k] = 'fail:' + why; rep['rerecord'].append(dict(file=it['file'], text=it['text'], heard=heard, why=why)); print('✗', it['file'], why)
        else: res[k] = f'ok|5.00|{wer:.3f}|G'; ok += 1; rep['ok'].append(it['file']); print('✓', it['file'], f'{wer:.3f}')
        continue
    if not os.path.exists(src): print('thiếu', it['file']); continue
    ks = it['keys']; dst = f"{a.out}/{ks[0]}-s3.mp3"; n += 1; why = ''; wer = 0.0; txt = spoken(it['text']); t = normalize(txt)
    try:
        raw16 = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-']), np.float32); snr = noise_snr(raw16)   # nền đo trên bản GỐC (chưa cắt lặng)
        if snr is not None and snr < SNR_MIN: raise ValueError(f'nhiễu nền SNR {snr:.0f} dB')
        pcm = load(src)
        if not len(pcm): raise ValueError('im lặng sau khi cắt')
        if not encode(pcm, dst): raise ValueError('độ to không đạt −16 LUFS ±1 / đỉnh ≤ −1 dBTP')
        x = pcm16(dst); heard = hear(dst); why = gate(t, heard, 5.0, x, orig=txt, human=True, maxsec=it.get('maxsec', 15))
        wer = min(_wer(r_, heard)[0] for r_ in (t, txt))
        if why.startswith('WER'):
            if _m1 != 'small.en' and not spelled(heard):   # lượt 1 nhanh trượt → nghe lại bằng small.en (cổng gốc) trước khi gọi medium
                heard = pad_hear(small(), dst); why = gate(t, heard, 5.0, x, orig=txt, human=True, maxsec=it.get('maxsec', 15)); wer = min(_wer(r_, heard)[0] for r_ in (t, txt))
        if why.startswith('WER'):
            if spelled(heard): rep['rerecord'].append(dict(file=it['file'], text=it['text'], heard=heard, why='đánh vần thay vì đọc từ'))
            else:
                h2 = hear2(dst); w2 = min(_wer(r_, h2)[0] for r_ in (t, txt)); why2 = gate(t, h2, 5.0, x, orig=txt, human=True, maxsec=it.get('maxsec', 15))
                if not why2: rep['asr2'].append(dict(file=it['file'], text=it['text'], heard1=heard, heard2=h2, wer1=round(wer, 3), wer2=round(w2, 3))); why, wer = '', w2
                else: rep['rerecord'].append(dict(file=it['file'], text=it['text'], heard=heard, heard2=h2, why='ASR thứ hai cũng không khớp: ' + why2))
        elif why: rep['other'].append(dict(file=it['file'], text=it['text'], why=why))
    except Exception as e: why = f'lỗi {type(e).__name__}: {str(e)[:80]}'; rep['other'].append(dict(file=it['file'], text=it['text'], why=why))
    if why:
        if os.path.exists(dst): os.remove(dst)
        for k in ks: res[k] = 'fail:' + why
        print('✗', it['file'], why)
    else:
        for k in ks:
            res[k] = f"ok|5.00|{wer:.3f}|{'C' if it.get('tier') == 'C' else 'M'}"
            if k != ks[0]: shutil.copyfile(dst, f'{a.out}/{k}-s3.mp3')   # cùng chữ, khóa khác (Anh/Mỹ…) → cùng bản thu
        ok += 1; rep['ok'].append(it['file'])
json.dump(res, open(a.res, 'w')); json.dump(rep, open(re.sub(r'\.json$', '.report.json', a.res), 'w'), ensure_ascii=False, indent=1)
print(f'✓ Muse: {n} tệp · đạt {ok} (qua nhờ ASR thứ hai {len(rep["asr2"])}) · trượt {n - ok} · THU LẠI {len(rep["rerecord"])} · lỗi khác {len(rep["other"])}')
for r in rep['rerecord']: print('THU LẠI', r['file'], '|', r['text'], '|', r['heard'], '|', r['why'])

if trial:
    os.makedirs(TR, exist_ok=True); json.dump(trial, open(f'{TR}/trial.json', 'w'), ensure_ascii=False, indent=1)
    md = '## Lô thử ngôn ngữ đích (không xuất bản)\n| ngôn ngữ | tệp | đạt | WER/CER TB | lý do trượt chính |\n|---|---|---|---|---|\n'
    for L, v in sorted(trial.items()):
        w = [x['wer'] for x in v if x['wer'] is not None]; bad = [x['why'].split(':')[0][:30] for x in v if not x['ok']]
        md += f"| {L} | {len(v)} | {sum(x['ok'] for x in v)} | {sum(w) / len(w):.3f} | {max(set(bad), key=bad.count) if bad else '-'} |\n" if w else f'| {L} | {len(v)} | 0 | - | {bad[:1]} |\n'
    print(md)
    if os.environ.get('GITHUB_STEP_SUMMARY'): open(os.environ['GITHUB_STEP_SUMMARY'], 'a').write(md)
