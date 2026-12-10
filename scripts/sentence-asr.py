# Cổng ASR audio câu (chỉ CI – sentence-audio-asr.yml, docs/WORD-AUDIO.md mục "Audio câu"). Dùng chung Whisper với từ đơn (scripts/word-audio/asr_lib.py).
# Tiêu chí KHÔNG được nới: sau chuẩn hoá Whisper (EnglishTextNormalizer: chữ thường, bỏ dấu câu, số/tiền tệ/chính tả Anh–Mỹ về một dạng),
#   WER(chữ gốc, chữ Whisper nghe) ≤ WER_MAX. Từ/cụm ≤ 3 chữ: đạt thêm nếu đúng tiêu chí từ đơn (asr_lib.heard_ok – đồng âm thật trong HOMO).
#  --todo .sa/todo.json: tải file đang phục vụ (audio.lexkite.com/audio/l/<khóa>.mp3) và nghe → --res {"khóa": "ok" | "pending: …"}; trượt → .sa/fail.json
#  --local DIR: (với --todo) nghe <DIR>/<khóa>.mp3 vừa render thay vì tải từ CDN – cổng TRƯỚC xuất bản (audio.yml, D11a); trượt → .sa/fail.json như thường
#  --cands .sa/cands.json (render.mjs): mỗi câu chọn bản thử đầu tiên đạt → .media-out/audio/l/<khóa>-s2.mp3 (mono 24 kHz 64 kbps), res "s2";
#     không bản nào đạt → res = lý do (câu giữ bản cũ, vào web/audio/l/asr-fail.tsv).
import argparse, json, os, re, shutil, subprocess, sys, tempfile, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'word-audio'))
from asr_lib import fetch, hear, heard_ok, prepare, ORIGINS_L
WER_MAX = 0.10  # ≤ 10 % – scripts/test/sentence-asr.mjs giữ hằng này khớp tài liệu; chỉ được siết, không nới
_N = None
def norm(s):
    global _N
    if _N is None:
        from whisper_normalizer.english import EnglishTextNormalizer
        _N = EnglishTextNormalizer()
    # EnglishTextNormalizer XOÁ chữ trong (…) / […] (coi là chú thích), nhưng Kokoro đọc to: "(D) A man…" → gốc mất "D", WER 0,17 dù đọc đúng
    # (129/450 câu trượt 1/11 là nhãn đáp án TOEIC). Bỏ dấu ngoặc, giữ chữ – áp cho cả hai bên, ngưỡng giữ nguyên.
    s = re.sub(r'[()\[\]{}]', ' ', s)
    # Ký hiệu không phải lời: "…", "=", "→", "–" còn sót thành "chữ" trong chữ gốc → WER 0,2 dù đọc đúng (10/12). "°C" đọc là "degrees C". Áp cả hai bên.
    s = re.sub(r'…|\.\.\.|[=→⇒–—/]', ' ', s.replace('°', ' degrees '))
    s = re.sub(r'(?i)\b7[- ]?ish\b', 'sevenish', s)  # bộ chuẩn hoá tách "7ish" thành hai chữ nên đổi trước nó
    s = re.sub(r'(?i)\bused to\b', 'use to', s)  # "did you use(d) to" đọc y hệt nhau
    return ' '.join(CANON.get(w, w) for w in _N(s).split()).split()
# Chuẩn hoá ĐỐI XỨNG (áp cho cả chữ gốc lẫn chữ nghe) các cách viết cùng một lời đọc – lượt thử 31/10: "Web site"/"website", "OK"/"Okay",
# "any more"/"anymore", đáp án "C."/"See", adviser/advisor. Không phải nới: hai bên cùng đổi về một dạng, ngưỡng WER giữ nguyên.
CANON = {'website': 'web site', 'websites': 'web sites', 'okay': 'ok', 'anymore': 'any more', 'alright': 'all right', 'cannot': 'can not',
         'advisor': 'adviser', 'advisors': 'advisers', 'see': 'c', 'sea': 'c', 'bee': 'b', 'be': 'b',
         # cùng một lời đọc, khác cách viết (từ ghép, chính tả Anh/Mỹ, tên riêng đồng âm) – 10/12
         'everyday': 'every day', 'healthcare': 'health care', 'fivefold': '5 fold', 'hometown': 'home town', 'danang': 'da nang',
         'mum': 'mom', 'fuelled': 'fueled', 'hugh': 'hue',
         # đồng âm hoàn toàn (nghe không phân biệt được), gồm tên Việt – 11/12
         'pseudoscientific': 'pseudo scientific', 'hai': 'hi', 'kiem': 'keem', 'minh': 'min', 'whether': 'weather', 'rota': 'rotor'}
def wer(ref, hyp):
    r, h = norm(ref), norm(hyp)
    if not r: return 0.0 if not h else 1.0
    d = list(range(len(h) + 1))  # khoảng cách sửa theo chữ (Levenshtein)
    for i in range(1, len(r) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (r[i - 1] != h[j - 1]))
    return d[len(h)] / len(r)
def judge(text, f):
    t = hear(f); w = wer(text, t); short = len(text.split()) <= 3
    return (w <= WER_MAX or (short and heard_ok(text, t))), t, w
# Tự kiểm (sentence-audio-asr.yml chạy trước khi nghe): các ca chuẩn hoá đã từng làm trượt oan + ca đọc sai thật vẫn phải trượt
if '--selftest' in sys.argv:
    for ref, hyp, want in [('(D) A man is closing a door.', 'D. A man is closing a door.', True), ('(B) Two men are looking at a laptop together.', 'B. Two men are looking at a laptop together.', True),
                           ('[A] The office opens at 9.', 'A. The office opens at nine.', True), ('The OK website is open.', 'The okay web site is open.', True),
                           ('(C) She is reading.', 'He is reading.', False), ('A man is closing a door.', 'A man is closing the floor.', False)]:
        w = wer(ref, hyp); assert (w <= WER_MAX) == want, f'selftest: {ref!r} vs {hyp!r} WER {w:.2f}'
    for ref, hyp, want in [('If water reaches 100°C, it boils.', 'If water reaches 100 degrees C, it boils.', True), ('It is conceivable that…', 'It is conceivable that...', True),
                           ('= I have left.', 'I have left.', True), ('Cooking every day at my home town in Da Nang.', 'Cooking everyday at my hometown in Danang.', True),
                           ('A fivefold rise in health care.', 'A five-fold rise in healthcare.', True), ('My mum visited Hue.', 'My mom visited Hugh.', True),
                           ('The figure remained stable.', 'The figure remains stable.', False),
                           ('Did your town use to have a cinema?', 'Did your town used to have a cinema?', True), ('We arrive sevenish, Mr Hai.', 'We arrive 7ish, Mr Hi.', True),
                           ('A pseudo-scientific claim.', 'A pseudoscientific claim.', True)]:
        w = wer(ref, hyp); assert (w <= WER_MAX) == want, f'selftest: {ref!r} vs {hyp!r} WER {w:.2f}'
    print('✓ sentence-asr selftest'); sys.exit(0)
ap = argparse.ArgumentParser()
ap.add_argument('--todo', default=''); ap.add_argument('--cands', default=''); ap.add_argument('--res', default='.sa/res.json')
ap.add_argument('--minutes', type=float, default=1e6); ap.add_argument('--base', default=ORIGINS_L)
ap.add_argument('--out', default='.media-out/audio/l'); ap.add_argument('--local', default='')
a = ap.parse_args(); t0 = time.time(); tmp = tempfile.mkdtemp(); out = []
res = json.load(open(a.res)) if os.path.exists(a.res) else {}
save = lambda: (os.makedirs(os.path.dirname(a.res) or '.', exist_ok=True), json.dump(res, open(a.res, 'w'), ensure_ascii=False, indent=0))
late = lambda: time.time() - t0 > a.minutes * 60  # hết giờ: câu chưa nghe → không ghi kết quả → lượt sau làm lại
if a.todo and os.path.exists(a.todo):
    rows = json.load(open(a.todo)); fail, n, n_ok, ws = [], 0, 0, []
    for r in rows:
        if late(): break
        f = os.path.join(a.local, r['key'] + '.mp3') if a.local else os.path.join(tmp, 'old.mp3')
        if a.local and not os.path.exists(f): continue
        if not a.local and not fetch(a.base + r['key'] + '.mp3', f): continue  # tải lỗi (mạng) → lượt sau
        ok, t, w = judge(r['text'], f); n += 1; ws.append(w)
        if ok: res[r['key']] = 'ok'; n_ok += 1
        else: res[r['key']] = f'pending: bản cũ "{t}" WER {w:.2f}'; fail.append(r)
    save(); json.dump(fail, open(os.path.join(os.path.dirname(a.todo), 'fail.json'), 'w'))
    out.append(f'## Bản đang phục vụ: {n_ok}/{n} câu đạt (WER ≤ {WER_MAX:.0%})' + (f' · {len(rows) - n} chưa nghe' if n < len(rows) else '')
               + (f' · WER trung bình {sum(ws) / len(ws):.3f}' if ws else '') + f' · {time.time() - t0:.0f}s')
if a.cands and os.path.exists(a.cands):
    rows = json.load(open(a.cands)); n, n_ok, t1 = 0, 0, time.time(); os.makedirs(a.out, exist_ok=True)
    for r in rows:
        if late(): break
        tried, pick = [], None
        for c in r['cands']:
            fs, why = prepare(r['text'], c['f'], c['m'])
            if not fs: tried.append(f'{c["m"]}: {why}'); continue
            for f in fs:
                ok, t, w = judge(r['text'], f); tried.append(f'{c["m"]}: "{t}" WER {w:.2f}')
                if ok: pick = f; break
            if pick: break
        n += 1; prev = res.get(r['key'], '').replace('pending: ', '')
        if pick:
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pick, '-ac', '1', '-ar', '24000', '-b:a', '64k', os.path.join(a.out, r['key'] + '-s2.mp3')], check=True)
            res[r['key']] = 's2'; n_ok += 1
        else: res[r['key']] = ' · '.join(x for x in [prev] + tried if x) or 'không tạo được bản thử'
    save(); out.append(f'## Render lại: {n_ok}/{n} câu đạt → -s2 · {n - n_ok} vẫn trượt (giữ bản cũ) · {time.time() - t1:.0f}s')
txt = '\n'.join(out); print(txt)
if os.environ.get('GITHUB_STEP_SUMMARY'): open(os.environ['GITHUB_STEP_SUMMARY'], 'a').write(txt + '\n')
shutil.rmtree(tmp, ignore_errors=True)
