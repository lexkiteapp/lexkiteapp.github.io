#!/usr/bin/env python3
"""Cổng QA timing từ của bản WEB (CU1, docs/plans/cinema-upgrade.md) – CHỈ chạy trên CI (.github/workflows/video-web.yml).

  python3 scripts/video/caption_words_qa.py [--dir .webvid] [--ledger content/video/web/words-qa.json] [--model base.en]
  python3 scripts/video/caption_words_qa.py --self-test      # phần thuần (không whisper): cổng phải ĐỎ khi lệch 300 ms

Với mỗi .webvid/<bài>/words.json (từ web-rendition.mjs build): nhận dạng lại âm thanh của CHÍNH v.mp4 đã encode bằng faster-whisper
(scripts/cine/whisper_det.py: cùng kết quả mọi runner + snap_onsets dời đầu từ vào khung có tiếng), ghép từ theo trình tự với
transcript rồi đo |đầu từ trong words.json − đầu từ nghe được| (ms). Đạt = median ≤ 100 ms VÀ p95 ≤ 250 ms VÀ khớp ≥ 70 % từ.
Kết quả ghi vào sổ WORDS_QA { <bài>: { rev, ok, n, matched, median, p95 } }: ok=false → bản dựng đó không qua eligible()
(scripts/lib/video-web.mjs wordsFailed). Bài không có words.json (thiếu mốc từ) ghi ok=true, n=0 để không dựng lại mỗi ngày.
Cổng render cũ (qa_news.py 60/80 ms, lipsync_gate.py ±33 ms, qc.py caption_sync) KHÔNG đổi – ngưỡng này chỉ cho tệp timing MỚI của bản web.
"""
import argparse, difflib, json, os, re, sys

MEDIAN_MS, P95_MS, MIN_COVER = 100, 250, 0.7


def norm(w):
    return re.sub(r"[^a-z0-9']", '', str(w).lower().replace('’', "'"))


def pct(v, p):
    s = sorted(v); k = (len(s) - 1) * p / 100; f = int(k); c = min(f + 1, len(s) - 1)
    return s[f] + (s[c] - s[f]) * (k - f)


def match_dev(words, asr):
    """words = [{w,s,e}] (ms), asr = [{w,start,end}] (giây) → danh sách |lệch đầu từ| ms cho các từ ghép được theo trình tự."""
    a = [norm(x['w']) for x in words]; b = [norm(x['w']) for x in asr]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False); devs = []
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            i, j = blk.a + k, blk.b + k
            if a[i]: devs.append(abs(words[i]['s'] - asr[j]['start'] * 1000))
    return devs


def verdict(devs, n):
    out = dict(n=n, matched=len(devs), median=None, p95=None, ok=False, why='')
    if n == 0 or len(devs) < MIN_COVER * n:
        out['why'] = f'chỉ ghép được {len(devs)}/{n} từ (< {int(MIN_COVER * 100)} %) – không đo được'; return out
    out['median'], out['p95'] = round(pct(devs, 50)), round(pct(devs, 95))
    out['ok'] = out['median'] <= MEDIAN_MS and out['p95'] <= P95_MS
    if not out['ok']: out['why'] = f"median {out['median']} ms (≤ {MEDIAN_MS}) · p95 {out['p95']} ms (≤ {P95_MS})"
    return out


def self_test():
    bad = []
    def ck(c, m):
        if not c: bad.append(m)
    W = [{'w': f'w{i}', 's': i * 400, 'e': i * 400 + 300} for i in range(40)]
    asr = lambda off, f=lambda i: 0: [{'w': x['w'], 'start': (x['s'] + off + f(i)) / 1000, 'end': (x['e'] + off) / 1000} for i, x in enumerate(W)]
    v = verdict(match_dev(W, asr(0)), len(W)); ck(v['ok'] and v['median'] == 0, f'khớp hoàn hảo phải đạt: {v}')
    v = verdict(match_dev(W, asr(300)), len(W)); ck(not v['ok'] and v['median'] == 300, f'lệch cố ý 300 ms phải ĐỎ: {v}')
    v = verdict(match_dev(W, asr(90)), len(W)); ck(v['ok'], f'lệch đều 90 ms (≤ 100) phải đạt: {v}')
    v = verdict(match_dev(W, asr(120)), len(W)); ck(not v['ok'], f'median 120 ms phải ĐỎ: {v}')
    v = verdict(match_dev(W, asr(0, lambda i: 400 if i % 5 == 0 else 20)), len(W)); ck(not v['ok'] and v['p95'] > P95_MS, f'median thấp nhưng p95 400 ms phải ĐỎ: {v}')
    v = verdict(match_dev(W, asr(0, lambda i: 240 if i % 10 == 0 else 10)), len(W)); ck(v['ok'], f'p95 240 ms (≤ 250) phải đạt: {v}')
    extra = asr(0); extra.insert(7, {'w': 'um', 'start': 2.9, 'end': 3.0}); del extra[20]
    v = verdict(match_dev(W, extra), len(W)); ck(v['ok'], f'whisper thừa/thiếu vài từ vẫn đo được trên từ ghép: {v}')
    v = verdict(match_dev(W, []), len(W)); ck(not v['ok'] and 'không đo được' in v['why'], f'không nghe ra từ nào phải ĐỎ: {v}')
    v = verdict(match_dev(W, asr(0)[:20]), len(W)); ck(not v['ok'], f'chỉ ghép 50 % từ phải ĐỎ (không đo được): {v}')
    ck(norm('Hello,') == 'hello' and norm("I’m") == "i'm", 'chuẩn hoá token')
    if bad: print('✗ caption_words_qa self-test:\n  ' + '\n  '.join(bad)); sys.exit(1)
    print('✓ caption_words_qa self-test: đạt/đỏ đúng ngưỡng median ≤ 100 ms, p95 ≤ 250 ms, lệch 300 ms → đỏ')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', default='.webvid'); ap.add_argument('--ledger', default='content/video/web/words-qa.json')
    ap.add_argument('--model', default='base.en'); ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test: return self_test()
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cine'))
    from whisper_det import load, DECODE, load_audio, snap_onsets
    ledger = json.load(open(a.ledger)) if os.path.exists(a.ledger) else {}
    model = None; fails = []
    for id_ in sorted(os.listdir(a.dir)) if os.path.isdir(a.dir) else []:
        d = os.path.join(a.dir, id_); mp = os.path.join(d, 'meta.json')
        if not os.path.exists(mp): continue
        rev = json.load(open(mp)).get('rev'); wp = os.path.join(d, 'words.json')
        if not os.path.exists(wp):
            ledger[id_] = dict(rev=rev, ok=True, n=0, matched=0, median=None, p95=None); print(f'– {id_}: không có words.json (thiếu mốc từ) – không đo'); continue
        words = json.load(open(wp)); model = model or load(a.model)
        audio = load_audio(os.path.join(d, 'v.mp4'))
        segs, _ = model.transcribe(audio, language='en', word_timestamps=True, beam_size=1, vad_filter=False,
                                   initial_prompt=' '.join(x['w'] for x in words) or None, condition_on_previous_text=False, **DECODE)
        heard = [{'w': w.word.strip(), 'start': round(w.start, 3), 'end': round(w.end, 3)} for s in segs for w in (s.words or [])]
        v = verdict(match_dev(words, snap_onsets(audio, heard)), len(words)); ledger[id_] = dict(rev=rev, **{k: v[k] for k in ('ok', 'n', 'matched', 'median', 'p95')})
        print(f"{'✓' if v['ok'] else '✗'} {id_}: {v['matched']}/{v['n']} từ · median {v['median']} ms · p95 {v['p95']} ms {v['why']}")
        if not v['ok']: fails.append(id_)
    os.makedirs(os.path.dirname(a.ledger), exist_ok=True)
    with open(a.ledger, 'w') as f: f.write(json.dumps(dict(sorted(ledger.items())), indent=1, ensure_ascii=False) + '\n')
    for i in fails: print(f'::warning title=caption_words_qa::{i}: timing từ không đạt (median ≤ {MEDIAN_MS} ms, p95 ≤ {P95_MS} ms) – bản dựng này không qua eligible()')
    print(f'caption_words_qa: {len(fails)} bài đỏ')


if __name__ == '__main__':
    main()
