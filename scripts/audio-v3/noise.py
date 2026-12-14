# Nhiễu nền của bản thu người (docs/MUSE.md): sàn nhiễu đo trong đoạn KHÔNG-NÓI ≥ 150 ms (VAD năng lượng khung 20 ms), tín hiệu = mức đoạn có tiếng nói.
# → SNR (dB) hoặc None khi clip không có đoạn lặng đủ dài (nói liền: không kết luận). Đo trên bản GỐC chưa cắt lặng (cắt rồi thì hết chỗ đo).
import numpy as np
SNR_MIN = 25   # dB: dưới mức này = nhiễu nền đáng kể (hồ sơ người)
FRAME, HOP, MIN_QUIET, SPEECH_DROP = 0.02, 0.01, 0.15, 10.0
def noise_snr(x, sr=16000):
    f, h = int(sr * FRAME), int(sr * HOP)
    if len(x) < 2 * f: return None
    p = np.array([np.mean(x[i:i + f] ** 2) for i in range(0, len(x) - f + 1, h)]) + 1e-12; db = 10 * np.log10(p)
    sp = 10 * np.log10(np.mean(p[db > db.max() - 15]))                  # mức lời = công suất TB các khung trong 15 dB dưới đỉnh
    q = db < sp - SPEECH_DROP                                          # khung không-nói
    need = int(round(MIN_QUIET / HOP)); runs, i = [], 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if j - i >= need: runs.append((i, j))
            i = j
        else: i += 1
    if not runs: return None
    nz = np.concatenate([db[a:b] for a, b in runs])
    return float(sp - np.percentile(nz, 10))   # phân vị THẤP của khung lặng: đuôi vang/giảm dần không bị tính là nhiễu, sàn nhiễu phẳng thì bắt được

if __name__ == '__main__':   # python3 scripts/audio-v3/noise.py --selftest (CI: bước Muse trước ingest) – tín hiệu tổng hợp: sạch / nhiễu −30 / −20 / −15 dB, nói liền
    rng = np.random.default_rng(1); sr = 16000
    t = np.arange(int(sr * 1.5)) / sr; env = (np.sin(2 * np.pi * 3 * t) > -0.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)); ph = np.cumsum(2 * np.pi * (120 + 20 * np.sin(2 * np.pi * 0.7 * t)) / sr)
    sp = env * sum(np.sin(k * ph) / k for k in range(1, 8)); sp = 0.9 * sp / np.abs(sp).max(); rms = np.sqrt(np.mean(sp[np.abs(sp) > 0.01] ** 2)); z = np.zeros(int(sr * 0.4))
    def clip(nd): x = np.concatenate([z, sp, z]); return x + (rng.standard_normal(len(x)) * rms * 10 ** (nd / 20) if nd is not None else 0)
    r = {nd: noise_snr(clip(nd)) for nd in (None, -45, -30, -20, -15)}
    assert r[None] > 60 and r[-45] > SNR_MIN and r[-30] > SNR_MIN, r      # sạch / nhiễu thấp phải QUA
    assert r[-20] < SNR_MIN and r[-15] < SNR_MIN, r                       # nhiễu −20 / −15 dB phải TRƯỢT
    assert noise_snr(sp) is None, 'nói liền: không kết luận'
    print('noise selftest ok', {k: round(v, 1) for k, v in r.items()})
