#!/usr/bin/env node
// Gói MUSE CHỮ truyện ngắn ngôn ngữ đích (ROADMAP-17-12 #16: "truyện ngắn có câu hỏi" 0/30 → +10 điểm Ngang EN cho ja/ko). Dùng:
//   node scripts/muse/pack-stories.mjs <ja|ko> <thư-mục-ra> [n=30]  → <ra>/MUSE-CHU_lang-<tl>-<n>.zip (BRIEF.md, kiem-tra.py, MAU-es.json, answers/)
// Nạp lại: node scripts/muse/ingest-stories.mjs <zip|thư-mục> <tl> [--write]. Cổng thật: scripts/target/stories-check.mjs --tl <tl> --min <n>. Test: scripts/test/muse-stories-pack.mjs.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';

export const LANG = { ja: { name: 'tiếng Nhật', script: 'chữ Nhật (hiragana/katakana/kanji)', rules: ['Câu chính ở khoá `ja`, văn lịch sự です/ます, chấm câu toàn chiều rộng (、。？！), KHÔNG dấu nửa chiều (, ? !) trong câu Nhật.', 'Không chèn furigana/ruby hay romaji vào chuỗi; kanji vừa sức theo cấp (A1 gần như hiragana + kanji rất cơ bản).', 'Đo "từ" theo cụm chữ liền nhau giữa các dấu câu — vẫn giữ mỗi dòng ngắn (1–2 mệnh đề).'] },
  ko: { name: 'tiếng Hàn', script: 'Hangul', rules: ['Câu chính ở khoá `ko`, văn lịch sự 해요체, **câu kết thúc bằng 요 rồi dấu chấm hoặc dấu hỏi** (…해요. / …예요?).', 'KHÔNG chữ Latin, KHÔNG Hán tự (Hanja), KHÔNG jamo rời trong câu Hàn.', 'Tách từ bằng khoảng trắng chuẩn chính tả; mỗi dòng ≤ 10 "từ".'] } };
export const LEVELS = { A1: 8, A2: 8, B1: 8, B2: 6 };

export const brief = (tl, n) => { const L = LANG[tl]; return `# MUSE CHỮ – truyện ngắn ${L.name} (${n} truyện)

**Việc**: viết ${n} truyện ngắn hội thoại giữa **Ama** (người học) và **Carlos** (người bản xứ) bằng ${L.name}, mỗi truyện kèm bản dịch 14 ngôn ngữ và bài kiểm tra hiểu. Đây là phần "truyện ngắn có câu hỏi" của khoá ${tl} (nay 0/30).

## Trả về
Một tệp \`answers/stories.json\` (UTF-8): \`{ "v": 1, "tl": "${tl}", "items": [ … ${n} truyện … ] }\`. Mẫu lược đồ chính xác: \`MAU-es.json\` (3 truyện tiếng Tây Ban Nha) — thay khoá \`es\` bằng \`${tl}\`. Có thể trả nhiều lần (nối \`items\`).
Trước khi gửi: \`python3 kiem-tra.py answers/stories.json ${tl}\` phải in **OK**.

## Phân cấp
A1 ${LEVELS.A1} · A2 ${LEVELS.A2} · B1 ${LEVELS.B1} · B2 ${LEVELS.B2} = ${n}. Mỗi truyện chủ đề khác nhau (chợ, nhà ga, bệnh viện, thuê nhà, việc làm, lễ hội… tăng dần độ khó); **id** \`${tl}-<slug-chữ-thường-gạch-ngang>\`, không trùng.

## Mỗi truyện (\`items[i]\`)
- \`id\`, \`kind: "story"\`, \`cefr\` (A1|A2|B1|B2), \`em\` (1 emoji), \`title\` (${L.name}), \`titleTr\` (đủ 14 ngôn ngữ: vi en pt fr de id th zh ja ko hi ar ru tr — **trừ ${tl}** chính nó).
- \`lines\`: **8–14 dòng**, mỗi dòng \`{ "who": "ama"|"carlos", "${tl}": "…", "tr": { 14 ngôn ngữ } }\`. Không 3 dòng liền cùng một người nói; mỗi dòng ≤ 10 từ.
- \`checks\` (xem mẫu): ≥ 2 câu \`q\` (3–4 lựa chọn, \`answer\` là chỉ số, \`why\` trích nguyên văn một dòng dạng \`Ama: «…»\`/\`Carlos: «…»\` — **đúng người nói**, \`qTr\` 14 ngôn ngữ), ≥ 1 \`tap\` (câu ≤ 8 từ + ≥ 2 từ nhiễu \`extra\`), ≥ 1 \`match\` (**đúng 4 cặp**, cụm \`${tl}\` phải có nguyên văn trong một dòng, \`m\` = nghĩa 14 ngôn ngữ). \`at\` (vị trí dòng) tăng dần.

## Quy tắc ${L.name}
${L.rules.map(r => '- ' + r).join('\n')}
- Mọi bản dịch đúng chữ viết của ngôn ngữ đó (th=Thái, zh=Hán, ja=Nhật, ko=Hangul, hi=Devanagari, ar=Ả Rập, ru=Kirin); không để trống, không cắt cụt; ja/zh dùng dấu toàn chiều.
- Vui, tự nhiên, an toàn mọi lứa tuổi; không thương hiệu thật; không chép truyện có bản quyền.

## Quy tắc không lặp
Mỗi truyện một tình huống và một "cú ngoặt" khác nhau; không dùng khuôn "Xin chào → hỏi giá → cảm ơn" cho cả bộ; \`why\` của mỗi câu hỏi khác nhau; không hai tiêu đề giống nhau.
`; };

/** Python tự kiểm (không phụ thuộc thư viện): cùng luật chính của stories-check.mjs; cổng thật chạy lúc nạp. */
export const KIEM_TRA_PY = `#!/usr/bin/env python3
# Dùng: python3 kiem-tra.py answers/stories.json <ja|ko>   → in OK hoặc danh sách lỗi (thoát 1)
import json, re, sys
OTHERS = ['vi','en','pt','fr','de','id','th','zh','ja','ko','hi','ar','ru','tr']
SCRIPT = {'th': r'[\\u0e00-\\u0e7f]', 'zh': r'[\\u4e00-\\u9fff]', 'ja': r'[\\u3040-\\u30ff\\u4e00-\\u9fff]', 'ko': r'[\\uac00-\\ud7af]', 'hi': r'[\\u0900-\\u097f]', 'ar': r'[\\u0600-\\u06ff]', 'ru': r'[\\u0400-\\u04ff]'}
LV = {'A1': 8, 'A2': 8, 'B1': 8, 'B2': 6}
f, tl = sys.argv[1], sys.argv[2]
J = json.load(open(f, encoding='utf-8')); bad = []; ids = set(); NON = [l for l in OTHERS if l != tl]
words = lambda s: len(re.findall(r"[^\\W_]+", s))
def tr(e, T, what):
    if not isinstance(T, dict): return e(what + ': thiếu bản dịch')
    for l in NON:
        v = T.get(l)
        if not isinstance(v, str) or not v.strip(): e(f'{what}: thiếu {l}'); continue
        if l in SCRIPT and not re.search(SCRIPT[l], v): e(f'{what}: {l} sai chữ viết')
        if l in ('ja', 'zh') and re.search(r'[\\u3040-\\u30ff\\u4e00-\\u9fff]', v) and re.search(r'[?!,]', v): e(f'{what}: {l} dùng dấu nửa chiều')
    for l in T:
        if l not in NON: e(f'{what}: ngôn ngữ lạ {l}')
if J.get('v') != 1 or J.get('tl') != tl or not isinstance(J.get('items'), list): bad.append('cần {v:1, tl, items[]}')
cnt = {}
for s in J.get('items', []):
    e = lambda m, s=s: bad.append(f"{s.get('id')}: {m}")
    if not re.fullmatch(tl + r'-[a-z0-9-]+', str(s.get('id', ''))) or s['id'] in ids: e('id sai/trùng')
    ids.add(s.get('id')); cnt[s.get('cefr')] = cnt.get(s.get('cefr'), 0) + 1
    if s.get('kind') != 'story' or s.get('cefr') not in LV or not s.get('em') or not s.get('title'): e('kind/cefr/em/title')
    tr(e, s.get('titleTr'), 'titleTr'); L = s.get('lines', [])
    if not 8 <= len(L) <= 14: e(f'cần 8–14 dòng, có {len(L)}')
    for i, l in enumerate(L):
        if l.get('who') not in ('ama', 'carlos'): e(f'dòng {i}: who')
        t = l.get(tl, '')
        if not t or t != t.strip() or '  ' in t: e(f'dòng {i}: thiếu/thừa khoảng trắng')
        elif words(t) > 10: e(f'dòng {i}: quá dài')
        if tl == 'ko' and (re.search(r'[A-Za-z]', t) or re.search(r'[\\u4e00-\\u9fff]', t)): e(f'dòng {i}: ko có chữ Latin/Hán')
        tr(e, l.get('tr'), f'dòng {i}')
        if i > 2 and len(L) > 10 and L[i-1].get('who') == l.get('who') == L[i-2].get('who'): e(f'dòng {i}: 3 dòng liền cùng người')
    nq = nt = nm = 0; last = -1; joined = [l.get(tl, '') for l in L]
    for c in s.get('checks', []):
        if not (0 <= c.get('at', -1) < len(L)) or c['at'] < last: e('check.at sai/không tăng')
        last = c.get('at', last)
        if c.get('type') == 'tap':
            nt += 1
            if len(c.get('extra', [])) < 2: e('tap: cần ≥ 2 từ nhiễu')
        elif c.get('type') == 'q':
            nq += 1; o = c.get('options', [])
            if not c.get('q') or len(o) < 3 or not (0 <= c.get('answer', -1) < len(o)) or len(set(o)) != len(o) or not c.get('why'): e('q: câu hỏi/đáp án/why sai')
            tr(e, c.get('qTr'), 'qTr')
        elif c.get('type') == 'match':
            nm += 1
            if len(c.get('pairs', [])) != 4: e('match: đúng 4 cặp')
            for p in c.get('pairs', []):
                if not any(p.get(tl, '\\0') in t for t in joined): e(f"match: cụm không nằm nguyên văn trong dòng nào: {p.get(tl)}")
                tr(e, p.get('m'), 'match')
        else: e('check.type')
    if nq < 2 or nt < 1 or nm < 1: e(f'cần ≥ 2 q + ≥ 1 tap + ≥ 1 match (có q{nq} tap{nt} match{nm})')
if bad: print('\\n'.join(bad[:60])); print(f'✗ {len(bad)} lỗi'); sys.exit(1)
print('OK', len(J['items']), 'truyện', cnt)
`;

function main() {
  const [tl, out, nA] = process.argv.slice(2), n = +nA || 30; if (!LANG[tl] || !out) { console.error('Dùng: pack-stories.mjs <ja|ko> <thư-mục-ra> [n]'); process.exit(1); }
  const dir = path.join(out, `MUSE-CHU_lang-${tl}-${n}`); fs.mkdirSync(path.join(dir, 'answers'), { recursive: true });
  const es = JSON.parse(fs.readFileSync('content/target/es/stories.json', 'utf8')), pick = ['A1', 'A2', 'B1'].map(c => es.items.find(s => s.cefr === c));
  fs.writeFileSync(path.join(dir, 'MAU-es.json'), JSON.stringify({ v: 1, tl: 'es', items: pick }, null, 1) + '\n');
  fs.writeFileSync(path.join(dir, 'BRIEF.md'), brief(tl, n)); fs.writeFileSync(path.join(dir, 'kiem-tra.py'), KIEM_TRA_PY); fs.writeFileSync(path.join(dir, 'answers', '.keep'), '');
  const z = dir + '.zip'; fs.rmSync(z, { force: true }); if (spawnSync('zip', ['-qr', path.basename(z), path.basename(dir)], { cwd: out }).status !== 0) throw new Error('zip lỗi');
  console.log(JSON.stringify({ zip: z, tl, n }));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
