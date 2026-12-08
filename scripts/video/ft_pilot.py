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


ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest='cmd', required=True)
p1 = sp.add_parser('prep'); p1.add_argument('src'); p1.add_argument('work'); p1.add_argument('--id', required=True)
p1.add_argument('--app-s', type=float, required=True); p1.add_argument('--play', default='LOOP')
p2 = sp.add_parser('post'); p2.add_argument('work'); p2.add_argument('out'); p2.add_argument('--id', required=True); p2.add_argument('--play', default='LOOP')
p2.add_argument('--w', type=int, default=480); p2.add_argument('--h', type=int, default=600); p2.add_argument('--kbps', type=int, default=450); p2.add_argument('--max-kb', type=int, default=450)
a = ap.parse_args()
prep(a) if a.cmd == 'prep' else post(a)
