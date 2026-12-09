#!/usr/bin/env python3
"""ft_pilot.py - Muse teacher footage (FT0xx) -> lean web renditions + QA (0 credits, CI only: ft-pilot.yml).

  prep <src.mp4> <work> --id ID --app-s 8 --play LOOP|ONCE   -> <work>/anchor/tools/dl24/ID.mp4 (trimmed, 4:4:4 near-lossless) + ID.prep.json
  post <work> <out> --id ID --play LOOP|ONCE [--w 480 --h 600 --kbps 450]  (after matte_pro.py) -> webm alpha, mp4 opaque, poster, QA sheets

prep: drops Muse's leading reference frame(s) (white plate before the key plate), picks the app_s window. LOOP: searches start/length
(app_s +/- 0.5 s) for the closest first/last frame pair (downscaled luma MAE) so the loop seam does not jump. Audio dropped.
post: alpha WebM VP9 (yuva420p, 2-pass at --kbps), opaque H.264 fallbacks on light/dark app backgrounds, WebP alpha poster (frame 0),
contact sheets: 5 frames x 4 backgrounds (white, black, red, checker) and 4x zooms of hair / shoulders / hands, loop seam diff.
"""
import argparse, json, os, subprocess, sys
import numpy as np, cv2


def sh(*c, **k): return subprocess.run(list(c), check=True, capture_output=True, **k)


def probe(p):
    o = sh('ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', p, text=True).stdout.strip().split(',')
    return int(o[0]), int(o[1])


def decode(p, pix='rgb24'):
    W, H = probe(p)
    raw = sh('ffmpeg', '-nostdin', '-v', 'error', '-i', p, '-sws_flags', 'spline+accurate_rnd+full_chroma_int+full_chroma_inp',
             '-f', 'rawvideo', '-pix_fmt', pix, '-').stdout
    c = 1 if pix == 'gray' else 3
    return np.frombuffer(raw, np.uint8).reshape((-1, H, W) if c == 1 else (-1, H, W, 3))


def small(f):
    g = cv2.resize(cv2.cvtColor(f, cv2.COLOR_RGB2GRAY), (208, 260), interpolation=cv2.INTER_AREA).astype(np.float32)
    g[:130] *= 2.0   # top half (face: blinks, mouth) weighs double so the loop overlap never pairs open with closed eyes
    return g


XF = 10   # crossfade frames at the loop seam (8-12)


def prep(a):
    R = decode(a.src); N = len(R)
    lead = 0
    while lead < min(6, N) and min(np.median(R[lead][:8, :8].reshape(-1, 3), axis=0)) > 200: lead += 1
    want = int(round(a.app_s * 24)); avail = N - lead
    S = [small(f) for f in R]
    if a.play == 'LOOP':
        # export want + XF frames: post crossfades the last XF into the first XF -> delivered loop = want frames, seam = adjacent-frame motion.
        # pick the window whose overlap pairs (i+j, i+want+j) look most alike (face-weighted), so the blend never ghosts.
        best = None; n = min(avail, want + XF)
        for m in range(max(24, n - 12), n + 1):
            for i in range(lead, N - m + 1):
                d = float(np.mean([np.abs(S[i + j] - S[i + m - XF + j]).mean() for j in range(XF)]))
                if best is None or d < best[0]: best = (d, i, m)
        seam, i0, n = best
    elif a.play == 'PING':
        # ping-pong loop (F + reversed F): seam = two adjacent frames -> no crossfade ghost even when the head moves a lot (r1 lô 2: LOOP seam 11-17 MAE ghosted).
        # export half the loop. The window must START near the rest pose (median small frame: poster/still side of the bounce) and still CARRY the clip's
        # action (r2 lô 2: "closest to rest over the whole window" kept only calm smiling and lost the thinking look-up) -> among starts within 30 % of the
        # best rest distance, take the window with the most motion away from its start; it bounces back at the action's peak.
        n = min(avail, want // 2 + 1); med = np.median(np.stack(S[lead:]), axis=0); I = list(range(lead, N - n + 1))
        r0 = [float(np.abs(S[i] - med).mean()) for i in I]; lim = min(r0) * 1.3 + 0.5
        mo = [float(np.mean([np.abs(S[i + j] - S[i]).mean() for j in range(0, n, 3)])) if r <= lim else -1 for i, r in zip(I, r0)]
        i0 = I[int(np.argmax(mo))]; seam = 0.0
    else:
        i0, n = lead, min(want, avail); seam = None
    os.makedirs(f'{a.work}/anchor/tools/dl24', exist_ok=True); os.makedirs(f'{a.work}/anchor/green', exist_ok=True)
    out = f'{a.work}/anchor/tools/dl24/{a.id}.mp4'
    H, W = R.shape[1:3]
    p = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '24', '-i', '-',
                          '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '4', '-pix_fmt', 'yuv444p', out], stdin=subprocess.PIPE)
    p.stdin.write(np.ascontiguousarray(R[i0:i0 + n]).tobytes()); p.stdin.close(); p.wait()
    adj = float(np.mean([np.abs(S[k] - S[k + 1]).mean() for k in range(i0, i0 + n - 1)]))
    info = dict(xfade=XF if a.play == 'LOOP' else 0, id=a.id, src_frames=N, lead_ref_frames=lead, start=i0, frames=n, secs=round(n / 24, 3), play=a.play, size=[W, H],
                seam_mae=None if seam is None else round(seam, 3), adjacent_mae=round(adj, 3))
    json.dump(info, open(f'{a.work}/{a.id}.prep.json', 'w'), indent=1); print(json.dumps(info))


def checker(h, w, s=16):
    y, x = np.mgrid[0:h, 0:w]; c = (((y // s) + (x // s)) % 2).astype(np.float32)
    return np.stack([c * 60 + 160] * 3, -1)


def comp(F, a, B): return (F.astype(np.float32) * a[..., None] + B * (1 - a[..., None])).clip(0, 255).astype(np.uint8)


def post(a):
    G = f'{a.work}/anchor/green'; col, msk = f'{G}/kfull_pro/{a.id}.mp4', f'{G}/kmask_pro/{a.id}.mkv'
    os.makedirs(a.out, exist_ok=True)
    F = decode(col); A = decode(msk, 'gray').astype(np.float32) / 255; N = min(len(F), len(A)); H, W = F.shape[1:3]
    if a.play == 'PING': F, A = bounce(F, A); N = len(F)
    if a.play == 'LOOP' and N > 3 * XF:   # crossfade (premultiplied) last XF frames into the first XF: out = F[XF:N-XF] + blend
        Fp = F.astype(np.float32) * A[..., None]; body = list(range(XF, N - XF)); oF, oA = [], []
        for k in body: oF.append(Fp[k]); oA.append(A[k])
        for j in range(XF):
            w = (j + 1) / (XF + 1); oF.append(Fp[N - XF + j] * (1 - w) + Fp[j] * w); oA.append(A[N - XF + j] * (1 - w) + A[j] * w)
        A = np.stack(oA); F = (np.stack(oF) / np.maximum(A, 1e-4)[..., None]).clip(0, 255).astype(np.uint8); N = len(F)
    # lossless intermediates of exactly what ships (colour FFV1 rgb24, alpha FFV1 gray)
    col, msk = f'{a.work}/{a.id}-ship.mkv', f'{a.work}/{a.id}-ship-a.mkv'
    for path_, fmt, data in ((col, 'rgb24', F), (msk, 'gray', (A * 255 + .5).astype(np.uint8))):
        p = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', fmt, '-s', f'{W}x{H}', '-r', '24', '-i', '-',
                              '-c:v', 'ffv1', '-level', '3', '-pix_fmt', fmt if fmt == 'gray' else 'bgr0', path_], stdin=subprocess.PIPE)
        p.stdin.write(np.ascontiguousarray(data).tobytes()); p.stdin.close(); p.wait()
    sc = f'scale={a.w}:{a.h}:flags=lanczos'
    # alpha WebM: VP9 constant quality (alpha plane coded too) - lowest CRF whose file is <= --max-kb (target size, not bitrate)
    wb = f'{a.out}/{a.id}.webm'; vf = f'[0:v][1:v]alphamerge,{sc},format=yuva420p'; crf_used = None
    for crf in (30, 33, 36, 39, 42, 45):
        sh('ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', col, '-i', msk, '-filter_complex', vf, '-an', '-c:v', 'libvpx-vp9', '-crf', str(crf), '-b:v', '0',
           '-auto-alt-ref', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '1', '-g', '240', '-metadata:s:v:0', 'alpha_mode=1', wb)
        crf_used = crf
        if os.path.getsize(wb) <= a.max_kb * 1000: break
    # opaque H.264 fallbacks on the app lesson backgrounds (light / dark)
    mp = {}
    for nm, bg in (('light', '0xFFFFFF'), ('dark', '0x0F1A1A')):
        o = f'{a.out}/{a.id}-{nm}.mp4'; mp[nm] = o
        sh('ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'color=c={bg}:s={W}x{H}:r=24', '-i', col, '-i', msk, '-filter_complex',
           f'[1:v][2:v]alphamerge[fg];[0:v][fg]overlay=shortest=1,{sc},format=yuv420p', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24',
           '-maxrate', f'{a.kbps + 150}k', '-bufsize', f'{a.kbps * 2}k', '-movflags', '+faststart', o)
    # poster (frame 0, alpha) WebP
    po = f'{a.out}/{a.id}-poster.webp'
    rgba = np.dstack([F[0], (A[0] * 255 + .5).astype(np.uint8)])
    small_rgba = cv2.resize(rgba, (a.w, a.h), interpolation=cv2.INTER_AREA)
    cv2.imwrite(po, cv2.cvtColor(small_rgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 82])
    # decode the webm back (alpha!) to prove the delivered file carries alpha, sample its corners
    dec = sh('ffmpeg', '-nostdin', '-v', 'error', '-c:v', 'libvpx-vp9', '-i', wb, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-').stdout
    d0 = np.frombuffer(dec, np.uint8).reshape(a.h, a.w, 4)
    # QA sheets on the delivered size
    BG = dict(white=np.full((H, W, 3), 255, np.float32), black=np.zeros((H, W, 3), np.float32),
              red=np.tile(np.array([229, 72, 77], np.float32), (H, W, 1)), checker=checker(H, W))
    idx = sorted(set([0, N // 4, N // 2, 3 * N // 4, N - 1]))
    rows = []
    for nm, B in BG.items():
        rows.append(np.hstack([cv2.resize(comp(F[i], A[i], B), (W * 300 // H, 300), interpolation=cv2.INTER_AREA) for i in idx]))
    cv2.imwrite(f'{a.out}/{a.id}-sheet.png', cv2.cvtColor(np.vstack(rows), cv2.COLOR_RGB2BGR))
    # zooms: hair top-left / top / top-right, both shoulders, lowest hand-ish region at mid + any frame with most edge motion
    def bbox(al):
        ys, xs = np.where(al > 0.5); return ys.min(), ys.max(), xs.min(), xs.max()
    zr = []
    for i in idx[1:4]:
        y0, y1, x0, x1 = bbox(A[i]); hy = y0 + 20
        hair_l = int(np.argmax(A[i][hy] > 0.5)); hair_r = W - 1 - int(np.argmax(A[i][hy][::-1] > 0.5))
        sy = y0 + int(0.42 * (y1 - y0)); sl = int(np.argmax(A[i][sy] > 0.5)); sr = W - 1 - int(np.argmax(A[i][sy][::-1] > 0.5))
        pts = [(hair_l, hy), ((x0 + x1) // 2, y0), (hair_r, hy), (sl, sy), (sr, sy)]
        tiles = []
        for cx, cy in pts:
            s = 40; cx, cy = int(np.clip(cx, s, W - s)), int(np.clip(cy, s, H - s))
            for B in (BG['black'], BG['red']):
                t = comp(F[i][cy - s:cy + s, cx - s:cx + s], A[i][cy - s:cy + s, cx - s:cx + s], B[cy - s:cy + s, cx - s:cx + s])
                tiles.append(cv2.resize(t, (160, 160), interpolation=cv2.INTER_NEAREST))
        zr.append(np.hstack(tiles))
    cv2.imwrite(f'{a.out}/{a.id}-zoom.png', cv2.cvtColor(np.vstack(zr), cv2.COLOR_RGB2BGR))
    # loop seam on the delivered alpha + colour
    seam = float(np.abs(comp(F[0], A[0], BG['red']).astype(np.float32) - comp(F[N - 1], A[N - 1], BG['red'])).mean())
    adj = float(np.mean([np.abs(comp(F[k], A[k], BG['red']).astype(np.float32) - comp(F[k + 1], A[k + 1], BG['red'])).mean() for k in range(0, N - 1, 6)]))
    seam_strip = np.hstack([cv2.resize(comp(F[k], A[k], BG['checker']), (W * 300 // H, 300)) for k in (N - 2, N - 1, 0, 1)])
    cv2.imwrite(f'{a.out}/{a.id}-seam.png', cv2.cvtColor(seam_strip, cv2.COLOR_RGB2BGR))
    def pr(p):
        j = json.loads(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration,bit_rate,size:stream=codec_name,width,height,pix_fmt',
                          '-of', 'json', p, text=True).stdout)
        return dict(kb=round(int(j['format']['size']) / 1000, 1), kbps=round(int(j['format'].get('bit_rate', 0)) / 1000), dur=float(j['format']['duration']),
                    codec=j['streams'][0]['codec_name'], wh=[j['streams'][0]['width'], j['streams'][0]['height']])
    res = dict(id=a.id, frames=N, webm_crf=crf_used, xfade=XF if a.play == 'LOOP' else 0, webm=pr(wb), mp4_light=pr(mp['light']), mp4_dark=pr(mp['dark']), poster_kb=round(os.path.getsize(po) / 1000, 1),
               webm_alpha_decoded=dict(corner_alpha=int(d0[:8, :8, 3].max()), centre_alpha=int(d0[a.h // 2, a.w // 2, 3])),
               seam_mae_red=round(seam, 3), adjacent_mae_red=round(adj, 3), loop_ok=(a.play != 'LOOP') or seam <= 1.0)
    json.dump(res, open(f'{a.out}/{a.id}.web.json', 'w'), indent=1); print(json.dumps(res))


def bounce(F, A):
    """ping-pong loop: F[0..n-1] + F[n-2..1] -> 2n-2 frames, every step (seam included) is one source frame apart"""
    k = list(range(len(F))) + list(range(len(F) - 2, 0, -1)); return F[k], A[k]

def xfade(F, A):
    """loop seam: crossfade (premultiplied) the last XF frames into the first XF -> F[XF:N-XF] + blend"""
    N = len(F)
    if N <= 3 * XF: return F, A
    Fp = F.astype(np.float32) * A[..., None]; oF = [Fp[k] for k in range(XF, N - XF)]; oA = [A[k] for k in range(XF, N - XF)]
    for j in range(XF):
        w = (j + 1) / (XF + 1); oF.append(Fp[N - XF + j] * (1 - w) + Fp[j] * w); oA.append(A[N - XF + j] * (1 - w) + A[j] * w)
    A2 = np.stack(oA); return (np.stack(oF) / np.maximum(A2, 1e-4)[..., None]).clip(0, 255).astype(np.uint8), A2


def hexrgb(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)


def app(a):
    """lesson renditions: video registered onto the still's frame (same canvas/aspect as cpack/teacher/<p>/neutral-640.webp, so the app can
    swap still <-> video without a jump), composited OPAQUE on each lesson background, H.264 <= --max-kb, opaque WebP poster = frame 0."""
    G = f'{a.work}/anchor/green'
    F = decode(f'{G}/kfull_pro/{a.id}.mp4'); A = decode(f'{G}/kmask_pro/{a.id}.mkv', 'gray').astype(np.float32) / 255
    n = min(len(F), len(A)); F, A = xfade(F[:n], A[:n]) if a.play == 'LOOP' else bounce(F[:n], A[:n]) if a.play == 'PING' else (F[:n], A[:n]); N = len(F)
    S = cv2.cvtColor(cv2.imread(a.still, cv2.IMREAD_UNCHANGED), cv2.COLOR_BGRA2RGBA); Hs, Ws = S.shape[:2]; Sa = S[..., 3].astype(np.float32) / 255
    def gray_on(rgb, al):   # same neutral backdrop for both -> features only from the person
        return cv2.cvtColor((rgb.astype(np.float32) * al[..., None] + 128 * (1 - al[..., None])).astype(np.uint8), cv2.COLOR_RGB2GRAY)
    def face_mask(al):
        m = (al > 0.5).astype(np.uint8); ys = np.where(m.any(1))[0]; out = np.zeros_like(m)
        if len(ys): out[ys[0]: ys[0] + int(0.55 * (ys[-1] - ys[0]))] = 255
        return out & (m * 255)
    orb = cv2.ORB_create(6000); g1, g2 = gray_on(F[0], A[0]), gray_on(S[..., :3], Sa)
    k1, d1 = orb.detectAndCompute(g1, face_mask(A[0])); k2, d2 = orb.detectAndCompute(g2, face_mask(Sa))
    M = None; inl = 0
    if d1 is not None and d2 is not None:
        mt = sorted(cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(d1, d2), key=lambda m: m.distance)[:800]
        if len(mt) >= 12:
            P1, P2 = np.float32([k1[m.queryIdx].pt for m in mt]), np.float32([k2[m.trainIdx].pt for m in mt])
            M, ok = cv2.estimateAffinePartial2D(P1, P2, method=cv2.RANSAC, ransacReprojThreshold=2.5)
            inl = int(ok.sum()) if ok is not None else 0
            if M is not None and inl:
                # static camera -> keep the frame UPRIGHT: drop rotation (a head tilt in frame 0 rotated the whole body + padded corners, lô 2 r2 James),
                # keep the similarity scale, refit translation on the inliers
                sc_ = float(np.hypot(M[0, 0], M[1, 0])); k_ = ok.ravel().astype(bool); t_ = (P2[k_] - sc_ * P1[k_]).mean(0)
                M = np.float32([[sc_, 0, t_[0]], [0, sc_, t_[1]]])
    def bbox_fit(al):   # fallback: head top + shoulder width
        ys, xs = np.where(al > 0.5); y0 = ys.min(); yy = y0 + int(0.62 * (ys.max() - y0)); row = np.where(al[yy] > 0.5)[0]
        return y0, row.min(), row.max()
    if M is None or inl < 25:
        (vy, vl, vr), (sy, sl, sr) = bbox_fit(A[0]), bbox_fit(Sa); sc = (sr - sl) / max(1, vr - vl)
        M = np.float32([[sc, 0, (sl + sr) / 2 - sc * (vl + vr) / 2], [0, sc, sy - sc * vy]]); how = 'bbox'
    else: how = 'orb'
    scale = float(np.hypot(M[0, 0], M[1, 0]))
    OW = a.ow; OH = int(round(OW * Hs / Ws / 2)) * 2
    def warp(f, al):
        # the clip ends a few px above the still's bottom edge -> extend ONLY downward (pad source bottom by replicating its last row; r4 replicate on all
        # sides smeared the torso sideways), everything else outside the source = background (alpha 0)
        pad = 160; fpm = cv2.copyMakeBorder(f.astype(np.float32) * al[..., None], 0, pad, 0, 0, cv2.BORDER_REPLICATE); alm = cv2.copyMakeBorder(al, 0, pad, 0, 0, cv2.BORDER_REPLICATE)
        fp = cv2.warpAffine(fpm, M, (Ws, Hs), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        aw = cv2.warpAffine(alm, M, (Ws, Hs), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0).clip(0, 1)
        fp = cv2.resize(fp, (OW, OH), interpolation=cv2.INTER_AREA); aw = cv2.resize(aw, (OW, OH), interpolation=cv2.INTER_AREA)
        return fp, aw   # premultiplied colour, alpha
    W0 = [warp(F[i], A[i]) for i in range(N)]
    Sm = cv2.resize(Sa, (OW, OH), interpolation=cv2.INTER_AREA)
    # the loop is seamless -> rotate it so frame 0 (= poster, first frame after the still) is the frame closest to the still (eyes open, same pose)
    Sg = cv2.resize(S[..., :3].astype(np.float32) * Sa[..., None], (OW, OH), interpolation=cv2.INTER_AREA) + 128 * (1 - Sm[..., None])
    # + eye band x3 (rows 15-27 %, middle 30-70 % of the still canvas): a blink frame must never become the poster (r3 lô 2: James listening f0 eyes shut)
    ey0, ey1, ex0, ex1 = int(OH * .15), int(OH * .27), int(OW * .3), int(OW * .7)
    def dist(fp, aw):
        D_ = np.abs(fp + 128 * (1 - aw[..., None]) - Sg); return float(D_[: OH // 2].mean() + 3 * D_[ey0:ey1, ex0:ex1].mean())
    d = [dist(fp, aw) for fp, aw in W0]
    # eyes OPEN test on the frame itself (r4: distance alone still chose a shut-eye frame): contrast (std of luma) in the eye band; candidates = top 40 %
    def eye_open(fp, aw):
        g_ = (fp + 128 * (1 - aw[..., None]))[ey0:ey1, ex0:ex1].mean(2); return float(g_.std())
    eo = np.array([eye_open(fp, aw) for fp, aw in W0]); okk = eo >= np.percentile(eo, 60)
    # r5: contrast still picked shut eyes (eyebrows/hair dominate the band) -> Haar eye detector on the FULL-RES source frame, face = top 40 % of the
    # person's alpha bbox; >= 2 eyes found = open. Candidates = open frames (fallback: contrast set above when the detector finds none).
    cas = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_eye.xml')
    def n_eyes(i):
        al = A[i]; ys, xs = np.where(al > 0.5)
        if not len(ys): return 0
        y0, y1 = ys.min(), ys.min() + int(0.4 * (ys.max() - ys.min())); x0, x1 = xs.min(), xs.max()
        g_ = cv2.cvtColor((F[i][y0:y1, x0:x1].astype(np.float32) * al[y0:y1, x0:x1, None] + 128 * (1 - al[y0:y1, x0:x1, None])).astype(np.uint8), cv2.COLOR_RGB2GRAY)
        return len(cas.detectMultiScale(cv2.equalizeHist(g_), scaleFactor=1.08, minNeighbors=6, minSize=(18, 18)))
    ne = np.array([n_eyes(i) for i in range(N)])
    if (ne >= 2).sum() >= 3: okk = ne >= 2
    k0 = int(np.argmin([x if o else 1e9 for x, o in zip(d, okk)])) if a.play in ('LOOP', 'PING') else 0
    once = None
    if a.play == 'ONCE':
        # lô 2B: ONCE plays once and the app HOLDS its last frame -> first frame (= poster) and last frame must both have open eyes (Haar >= 2):
        # start = first open frame in the first 12, end = last open frame in the final 24 (no detection -> keep the edge frame, reported)
        s0 = next((i for i in range(min(12, N)) if ne[i] >= 2), 0); e0 = next((i for i in range(N - 1, max(s0, N - 24) - 1, -1) if ne[i] >= 2), N - 1)
        W0 = W0[s0:e0 + 1]; once = dict(start=s0, end=e0, eyes_first=int(ne[s0]), eyes_last=int(ne[e0])); N = len(W0)
    W0 = W0[k0:] + W0[:k0]; a0 = W0[0][1]
    iou = float(((a0 > 0.5) & (Sm > 0.5)).sum() / max(1, ((a0 > 0.5) | (Sm > 0.5)).sum()))
    os.makedirs(a.out, exist_ok=True); res = dict(id=a.id, person=a.person, state=a.state, still=os.path.basename(a.still), start_frame=k0, still_mae=round(d[k0], 2), eye_open=round(float(eo[k0]), 2), eyes_found=int(ne[k0]), open_frames=int((ne >= 2).sum()), eye_open_p50=round(float(np.median(eo)), 2), align=how, inliers=inl, scale=round(scale, 4), iou_vs_still=round(iou, 4), frames=N, size=[OW, OH], once=once, themes={})
    Sp = cv2.resize(S[..., :3].astype(np.float32) * Sa[..., None], (OW, OH), interpolation=cv2.INTER_AREA)
    for th, hx in (('light', a.light), ('dark', a.dark)):
        B = hexrgb(hx)
        fr = [(fp + B * (1 - aw[..., None])).clip(0, 255).astype(np.uint8) for fp, aw in W0]
        mp = f'{a.out}/{a.person}-{a.state}-{th}.mp4'; crf_used = None
        for crf in (22, 24, 26, 28, 30, 32):
            p = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', '24', '-i', '-',
                                  '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-an', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', str(crf),
                                  '-profile:v', 'high', '-g', '48', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
                                  '-movflags', '+faststart', mp], stdin=subprocess.PIPE)
            p.stdin.write(np.ascontiguousarray(np.stack(fr)).tobytes()); p.stdin.close(); p.wait(); crf_used = crf
            if os.path.getsize(mp) <= a.max_kb * 1000: break
        po = f'{a.out}/{a.person}-{a.state}-{th}.webp'
        cv2.imwrite(po, cv2.cvtColor(fr[0], cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 84])
        dec = sh('ffmpeg', '-nostdin', '-v', 'error', '-i', mp, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-').stdout
        d0 = np.frombuffer(dec, np.uint8).reshape(OH, OW, 3).astype(np.float32)
        corner = d0[2:12, 2:12].reshape(-1, 3).mean(0)
        seam = float(np.abs(fr[0].astype(np.float32) - fr[-1]).mean()); adj = float(np.mean([np.abs(fr[k].astype(np.float32) - fr[k + 1]).mean() for k in range(0, N - 1, 6)]))
        res['themes'][th] = dict(bg=hx, crf=crf_used, kb=round(os.path.getsize(mp) / 1000, 1), poster_kb=round(os.path.getsize(po) / 1000, 1),
                                 decoded_corner=[round(float(v), 1) for v in corner], corner_delta=round(float(np.abs(corner - B).max()), 2),
                                 seam_mae=round(seam, 3), adjacent_mae=round(adj, 3))
        # alignment sheet: still | video f0 | 50/50 blend | still alpha edge (red) on video f0 ; plus 6 frames strip
        st = (Sp + B * (1 - Sm[..., None])).clip(0, 255).astype(np.uint8)
        bl = ((st.astype(np.float32) + fr[0]) / 2).astype(np.uint8)
        ed = fr[0].copy(); e = cv2.Canny((Sm > 0.5).astype(np.uint8) * 255, 50, 150) > 0; ed[e] = [255, 0, 0]
        strip = np.hstack([fr[k] for k in np.linspace(0, N - 1, 6).astype(int)])
        top = np.hstack([st, fr[0], bl, ed]); strip = cv2.resize(strip, (top.shape[1], int(strip.shape[0] * top.shape[1] / strip.shape[1])))
        cv2.imwrite(f'{a.out}/{a.person}-{a.state}-align-{th}.png', cv2.cvtColor(np.vstack([top, strip]), cv2.COLOR_RGB2BGR))
    json.dump(res, open(f'{a.out}/{a.person}-{a.state}.json', 'w'), indent=1); print(json.dumps(res))


ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest='cmd', required=True)
p1 = sp.add_parser('prep'); p1.add_argument('src'); p1.add_argument('work'); p1.add_argument('--id', required=True)
p1.add_argument('--app-s', type=float, required=True); p1.add_argument('--play', default='LOOP')
p2 = sp.add_parser('post'); p2.add_argument('work'); p2.add_argument('out'); p2.add_argument('--id', required=True); p2.add_argument('--play', default='LOOP')
p2.add_argument('--w', type=int, default=480); p2.add_argument('--h', type=int, default=600); p2.add_argument('--kbps', type=int, default=450); p2.add_argument('--max-kb', type=int, default=450)
p3 = sp.add_parser('app'); p3.add_argument('work'); p3.add_argument('out'); p3.add_argument('--id', required=True); p3.add_argument('--person', required=True)
p3.add_argument('--still', required=True); p3.add_argument('--play', default='LOOP'); p3.add_argument('--ow', type=int, default=360); p3.add_argument('--max-kb', type=int, default=230)
p3.add_argument('--state', default='idle'); p3.add_argument('--light', default='#FBF7F1'); p3.add_argument('--dark', default='#091416')
a = ap.parse_args()
{'prep': prep, 'post': post, 'app': app}[a.cmd](a)
