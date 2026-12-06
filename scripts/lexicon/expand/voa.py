#!/usr/bin/env python3
"""Câu NGƯỜI VIẾT từ VOA Learning English (public domain – ghi công "VOA Learning English"). Loại cả bài có nhắc AP/Reuters/AFP (nội dung bên thứ ba).
  python3 scripts/lexicon/expand/voa.py --out voa.tsv [--max 4000]
TSV cùng dạng Tatoeba: voa<bài>.<n><TAB>eng<TAB>câu. Chỉ lọc hình thức (examples.py); đúng nghĩa do cổng quyết như mọi câu."""
import argparse, gzip, html, re, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True); ap.add_argument('--max', type=int, default=4000)
a = ap.parse_args()
UA = {'User-Agent': 'LexkiteBot/1.0 (https://lexkite.com/credits/; build-time text ingest)'}
BASE = 'https://learningenglish.voanews.com/'
WIRE = re.compile(r'\bReuters\b|\bAssociated Press\b|\bAgence France\b|\bAFP\b|\bAP\b')

def get(u):
    for i in range(3):
        try:
            b = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read()
            return (gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b).decode('utf-8', 'replace')
        except Exception:
            time.sleep(2 * (i + 1))
    return ''

def locs(x): return [html.unescape(s) for s in re.findall(r'<loc>([^<]+)</loc>', x)]

urls = {}
for sm in locs(get(BASE + 'sitemap.xml')):
    for u in locs(get(sm)):
        m = re.match(re.escape(BASE) + r'a/(?:[^/]+/)?(\d+)\.html$', u)
        if m: urls[int(m.group(1))] = u
ids = sorted(urls, reverse=True)[:a.max]

def article(i):
    t = get(urls[i])
    m = re.search(r'<div[^>]+id="article-content"[^>]*>(.*?)(?:Words in This Story|<div[^>]+class="[^"]*comments|</main>|$)', t, re.S)
    if not m: return i, None, False
    body = re.sub(r'<(script|style|figure|figcaption)\b.*?</\1>', ' ', m.group(1), flags=re.S)
    ps = [html.unescape(re.sub(r'<[^>]+>', '', p)) for p in re.findall(r'<p\b[^>]*>(.*?)</p>', body, re.S)]
    ps = [re.sub(r'\s+', ' ', p.replace('’', "'")).strip() for p in ps]
    if WIRE.search(' '.join(ps)): return i, None, True
    return i, [s for p in ps for s in re.split(r'(?<=[.!?])\s+', p)], False

n = wire = used = 0
seen = set()
with ThreadPoolExecutor(6) as ex, open(a.out, 'w', encoding='utf-8') as f:
    for i, ss, w in ex.map(article, ids):
        wire += w
        if not ss: continue
        used += 1
        for k, s in enumerate(ss):
            if 20 <= len(s) <= 110 and s.isascii() and s not in seen:
                seen.add(s); n += 1; f.write(f'voa{i}.{k}\teng\t{s}\n')
print(f'✓ voa: {len(urls)} URL bài · đọc {len(ids)} · dùng {used} · loại vì hãng tin {wire} · {n} câu')
