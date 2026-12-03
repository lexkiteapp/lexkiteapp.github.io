#!/usr/bin/env python3
"""Meta Muse intake (docs/specs/muse-intake.md): clips the owner makes in the Meta AI app (no API) and drops into lexkite-shorts/inbox/
-> QC (format, length, resolution, duplicate, publish metadata + YPP/Meta policy, AI label) -> shorts store + shorts/index.json.
From there the existing pipeline takes over: drive-shorts.yml (Drive + admin manifest) -> social autopilot (autoQueue, ledger gap, day cap).
  inbox/<lang>-<topic>.mp4   lang = 2-letter channel language, topic = a-z0-9- (e.g. vi-coffee-order.mp4)
  inbox/<lang>-<topic>.txt   line 1 = title (8-60 chars, channel language) · line 2 = one-line value for the caption · line 3 (optional) = topic for hashtags
A clip below MIN_SCORE moves to inbox/_rejected/ with <name>.why.txt; nothing half-done stays in inbox/. Idempotent by video sha256.
  intake.py <shorts_checkout> <run> [--dry-run]"""
import glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.path[:0] = [f'{ROOT}/scripts/cine', f'{ROOT}/scripts/video/tpl']
import publish_meta as PM   # noqa: E402
import shorts_index   # noqa: E402

MIN_SCORE = 95
NAME = re.compile(r'^([a-z]{2})-([a-z0-9][a-z0-9-]{1,58})\.mp4$')
LANGS = ('vi', 'en', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr')
# Weights add up to 100; every gate is hard in practice (one miss < 95), the score is what the report shows.
W = dict(name=10, video=10, length=10, vertical=10, resolution=10, dup=20, publish=20, ai_label=10)
# First comment per channel language (publish_meta.fc_errors: one {link}, own script, no bait). Same sentence every clip: the title differs.
FC = {
    'vi': 'Luyện câu tiếng Anh này miễn phí với bài học và bài kiểm tra ngắn: {link}',
    'en': 'Practise this English phrase for free with a short lesson and quiz: {link}',
    'es': 'Practica esta frase en inglés gratis con una lección corta y un quiz: {link}',
    'pt': 'Pratique esta frase em inglês de graça com uma lição curta e um quiz: {link}',
    'fr': 'Entraîne-toi gratuitement sur cette phrase en anglais avec une courte leçon : {link}',
    'de': 'Übe diesen englischen Satz kostenlos mit einer kurzen Lektion und einem Quiz: {link}',
    'id': 'Latih kalimat bahasa Inggris ini gratis dengan pelajaran singkat dan kuis: {link}',
    'th': 'ฝึกประโยคภาษาอังกฤษนี้ฟรีด้วยบทเรียนสั้นๆ และแบบทดสอบ: {link}',
    'zh': '用简短的课程和小测验免费练习这句英语：{link}',
    'ja': 'この英語フレーズを短いレッスンとクイズで無料で練習しよう：{link}',
    'ko': '짧은 레슨과 퀴즈로 이 영어 표현을 무료로 연습해 보세요: {link}',
    'hi': 'इस अंग्रेज़ी वाक्य का मुफ़्त अभ्यास छोटे पाठ और क्विज़ के साथ करें: {link}',
    'ar': 'تدرّب على هذه العبارة الإنجليزية مجانًا مع درس قصير واختبار: {link}',
    'ru': 'Потренируйте эту английскую фразу бесплатно в коротком уроке с тестом: {link}',
    'tr': 'Bu İngilizce ifadeyi kısa bir ders ve testle ücretsiz çalış: {link}',
}
AI_TAG = '#aigenerated'   # language-neutral AI disclosure in every caption; FB/IG/YouTube labels on top (spec §4)


def sha256(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()


def probe(p):
    """ffprobe → {w, h, dur, video}. Missing ffprobe/unreadable file → video False (gate fails, never crashes the batch)."""
    try:
        j = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', p], capture_output=True, text=True, timeout=60).stdout or '{}')
    except Exception: return dict(video=False, w=0, h=0, dur=0)
    v = next((s for s in j.get('streams', []) if s.get('codec_type') == 'video'), None)
    if not v: return dict(video=False, w=0, h=0, dur=0)
    w, h = int(v.get('width') or 0), int(v.get('height') or 0)
    if str((v.get('tags') or {}).get('rotate') or '') in ('90', '-90', '270'): w, h = h, w
    return dict(video=True, w=w, h=h, dur=float((j.get('format') or {}).get('duration') or v.get('duration') or 0))


def frames(p, dur, out):
    """8 frames at fixed positions (same sampling idea as series_dedupe) → pHash list; [] when ffmpeg/numpy is unavailable."""
    try:
        import series_dedupe as SD
        hs = []
        for i in range(8):
            f = f'{out}/t{i}.jpg'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{dur * (i + 0.5) / 8:.2f}', '-i', p, '-frames:v', '1', f], check=True, timeout=60)
            hs.append(SD.phash(f))
        return hs
    except Exception: return []


def near(a, b):
    try:
        import series_dedupe as SD
        return SD.near(a, b)
    except Exception: return False


def caption(txt):
    L = [l.strip() for l in open(txt, encoding='utf-8').read().splitlines() if l.strip()] if os.path.exists(txt) else []
    return (L + ['', '', ''])[:3]


def publish_of(lang, topic, lines):
    title, value, tp = lines
    tags = [t for t in PM.tags_for((tp or '').lower(), None) if t != '#speakenglish'][:3] + [AI_TAG]
    return dict(title=title, keyword=topic.replace('-', ' ')[:40], value=value, hashtags=tags, first_comment=FC.get(lang, ''), lang=lang, ai_content=True, ai_label=True)


def gate(path, lang, topic, pr, sha, ph, pub, seen):
    """Pure-ish: score + reasons for one clip. seen = [{sha, phash, id}] of stored muse clips (and earlier clips of this batch)."""
    why = []
    if lang not in LANGS: why.append('name')
    if not pr['video']: why.append('video')
    if not 3 <= pr['dur'] <= 90: why.append(f"length:{pr['dur']:.1f}s")
    if not (pr['h'] > pr['w'] and 0.5 <= pr['w'] / max(pr['h'], 1) <= 0.6): why.append(f"vertical:{pr['w']}x{pr['h']}")
    if min(pr['w'], pr['h']) < 720: why.append(f"resolution:{pr['w']}x{pr['h']}")
    d = next((s['id'] for s in seen if s.get('sha') == sha or (ph and s.get('phash') and near(ph, s['phash']))), None)
    if d: why.append(f'dup:{d}')
    pe = PM.validate(pub)
    if pe: why.append('publish:' + ','.join(pe))
    if not (pub.get('ai_content') and pub.get('ai_label') and AI_TAG in pub.get('hashtags', [])): why.append('ai_label')
    lost = {k for k in W for w in why if w.split(':')[0] == k}
    return dict(ok=not why and 100 - sum(W[k] for k in lost) >= MIN_SCORE, score=100 - sum(W[k] for k in lost), why=why)


def seen_of(repo):
    out = []
    for mp in glob.glob(f'{repo}/shorts/muse/*/meta.json'):
        for base, r in (json.load(open(mp)).get('renders') or {}).items():
            ix = r.get('index') or {}; out.append(dict(id=base, sha=ix.get('sha'), phash=ix.get('phash')))
    return out


def reject(repo, mp4, txt, why, dry):
    d = f'{repo}/inbox/_rejected'; n = os.path.basename(mp4)
    print('rejected', n, why)
    if dry: return
    os.makedirs(d, exist_ok=True); shutil.move(mp4, f'{d}/{n}')
    if os.path.exists(txt): shutil.move(txt, f'{d}/{os.path.basename(txt)}')
    open(f'{d}/{n[:-4]}.why.txt', 'w', encoding='utf-8').write('\n'.join(why) + '\n')


def store(repo, lang, topic, mp4, txt, pr, sha, ph, pub, score, run):
    id_ = f'{topic}-{sha[:8]}'; base = f'muse-{id_}-{lang}'; rel = f'shorts/muse/{id_}'; d = f'{repo}/{rel}'; os.makedirs(d, exist_ok=True)
    shutil.move(mp4, f'{d}/{base}.mp4')
    try: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{min(1.0, pr["dur"] / 2):.2f}', '-i', f'{d}/{base}.mp4', '-frames:v', '1', '-q:v', '3', f'{d}/{base}.jpg'], check=True, timeout=60); cover = f'{rel}/{base}.jpg'
    except Exception: cover = None
    if os.path.exists(txt): os.remove(txt)
    now = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    index = dict(format='muse', template='muse', series='', area='', cefr='', lang=lang, point=pub['keyword'], title=pub['title'], description=pub['value'], hashtags=pub['hashtags'],
                 first_comment=pub['first_comment'], publish=pub, ai=True, source='meta-ai', sha=sha, phash=ph, qa=dict(status='pass', score=score, gates=sorted(W)))
    meta = dict(scene='muse', lesson=id_, renders={base: dict(run=run, duration=round(pr['dur'], 2), bytes=os.path.getsize(f'{d}/{base}.mp4'), qa='ALL PASS', created=now,
                                                           video=f'{rel}/{base}.mp4', cover=cover, master_sha256=sha, index=index)})
    json.dump(meta, open(f'{d}/meta.json', 'w'), indent=1, ensure_ascii=False)
    print('stored', base, score)
    return shorts_index.entry('muse', id_, base, meta['renders'][base], '', now)


def run_intake(repo, run, dry=False):
    seen, new, rej = seen_of(repo), [], 0
    for mp4 in sorted(glob.glob(f'{repo}/inbox/*.mp4')):
        n = os.path.basename(mp4); txt = mp4[:-4] + '.txt'; m = NAME.match(n)
        lang, topic = (m.group(1), m.group(2)) if m else ('', '')
        if not m: reject(repo, mp4, txt, ['name: dùng <ngôn ngữ>-<chủ đề>.mp4, vd vi-coffee-order.mp4'], dry); rej += 1; continue
        pr, sha = probe(mp4), sha256(mp4)
        with tempfile.TemporaryDirectory() as t: ph = frames(mp4, pr['dur'], t) if pr['video'] else []
        pub = publish_of(lang, topic, caption(txt)); g = gate(mp4, lang, topic, pr, sha, ph, pub, seen)
        if not g['ok']: reject(repo, mp4, txt, [f"score {g['score']} < {MIN_SCORE}"] + g['why'], dry); rej += 1; continue
        seen.append(dict(id=n, sha=sha, phash=ph))
        if dry: print('would store', n, g['score']); continue
        new.append(store(repo, lang, topic, mp4, txt, pr, sha, ph, pub, g['score'], run))
    if new: print('index', shorts_index.update(repo, new), len(new))
    print(f'muse intake: stored {len(new)} · rejected {rej}')
    return new, rej


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if len(a) < 2: sys.exit(__doc__)
    run_intake(a[0], int(a[1]), '--dry-run' in sys.argv)
