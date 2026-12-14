// 🛡️ CỔNG QA NỘI DUNG – bắt buộc cho MỌI nguồn nội dung học (docs/CONTENT-QA.md). Chạy trong npm test + .github/workflows/content-qa.yml.
//   node scripts/content-qa/gate.mjs                 kiểm; đỏ khi lỗi CỨNG hoặc số lỗi cũ (baseline) TĂNG
//   node scripts/content-qa/gate.mjs --json          + ghi reports/content-qa.json (bản tin / admin Chất lượng)
//   node scripts/content-qa/gate.mjs --lower-baseline   chỉ HẠ baseline khi đã sửa bớt lỗi (không bao giờ nâng)
// Lỗi CỨNG (không bao giờ vào baseline): nguồn chưa đăng ký · mục sinh tự động xuất ra mà chưa có 2 giám khảo đồng ý ·
//   mục trong hàng duyệt bị xuất · lô thiếu kiểm mẫu 5% / sai > 2% mà chưa "rejected" · dịch sinh tự động hỏng biến/ô/chữ viết · thẻ lời giải không lọc mục bị báo lỗi.
// Lỗi CŨ (nội dung soạn tay trước cổng): đếm theo nguồn × loại kiểm → content/qa/baseline.json, chỉ được giảm (sửa theo LOẠI, METHODS "Làm đúng 1 lần").
import fs from 'node:fs';
import { SCAN_ROOTS } from '../lib/scan-roots.mjs';
import { readQueue } from '../lib/review-queue.mjs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { CE, VI, lvOk, pairOk, agree, trIssues, spot, cefrOver, norm, ipaDoubleStress, viHomographs, viDup, verbDefOk, ipaOptR, ipaWeakCitation, usPrefixI } from './lib.mjs';
import { stressIndex } from '../lexicon/ipa.mjs';
import { loadAll } from '../lexicon/lib.mjs';
import { loadContent } from '../lib/content-load.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const P = (...a) => path.join(ROOT, ...a), ex = f => fs.existsSync(P(f)), J = f => JSON.parse(fs.readFileSync(P(f), 'utf8'));
const ARG = new Set(process.argv.slice(2));
const hard = [], cnt = {}, sample = {}, info = {};
const H = (src, m) => hard.push(`${src}: ${m}`);
const C = (src, chk, where) => { const k = src + '/' + chk; cnt[k] = (cnt[k] || 0) + 1; (sample[k] = sample[k] || []).length < 3 && sample[k].push(where); };
const LANGS = ['en', ...fs.readFileSync(P('scripts/i18n-langs.txt'), 'utf8').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'))];

// ---------- 0) Sổ đăng ký nguồn: MỌI thư mục nội dung phải có chủ + cách kiểm (thư mục mới chưa đăng ký → đỏ) ----------
const REG = J('content/qa/sources.json');
const dirs = [...fs.readdirSync(P('content'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => 'content/' + d.name),
  ...SCAN_ROOTS.filter(r => fs.existsSync(P(r))).flatMap(r => fs.readdirSync(P(r), { withFileTypes: true }).filter(d => d.isDirectory() && !['vendor', 'i18n'].includes(d.name)).map(d => r + '/' + d.name))]; // web/js + gói tải lười web/cpack
for (const d of dirs) if (!REG.sources.some(s => (s.paths || []).some(p => p === d || p.startsWith(d + '/') || d.startsWith(p + '/'))) && !(REG.skip || {})[d]) H('đăng ký', `${d} chưa có trong content/qa/sources.json (thêm nguồn + cách kiểm, hoặc "skip" kèm lý do)`);
const NPM_TEST = fs.readFileSync(P('package.json'), 'utf8') + (fs.existsSync(P('scripts/test/suite.txt')) ? fs.readFileSync(P('scripts/test/suite.txt'), 'utf8') : ''); // npm test = package.json "test" + danh sách scripts/test/suite.txt (run-suite)
for (const s of REG.sources) { if (!s.owner || !s.checks || !s.checks.length) H('đăng ký', `${s.id}: thiếu owner/checks`); for (const t of s.delegate || []) if (!NPM_TEST.includes(t)) H('đăng ký', `${s.id}: test uỷ quyền "${t}" không có trong npm test`); }

// ---------- Kho từ (đối chiếu từ + CEFR) ----------
const LEX = new Map();
const STRESS_OK = new Set(Object.keys(J('content/qa/ipa-us-stress-ok.json').words || {}));
for (const { row, file, line } of loadAll()) {
  const [w, , pos, vi, , , , , level] = row, where = `${path.basename(file)}:${line + 1} ${w}`;
  if (!w || !pos || !vi) C('vocab', 'schema', where);
  if (level && !lvOk(level)) C('vocab', 'cefr', where + ' (' + level + ')');
  const k = String(w || '').toLowerCase(); if (k && !LEX.has(k)) LEX.set(k, level || '');
  // kiểm định 25/10/2026 – lỗi CỨNG (đã sửa hết theo lớp; mục mới phải sạch ngay)
  const us = row[10] || '';
  for (const s of [row[1], us]) if (ipaDoubleStress(w, s)) H('vocab', `${where}: IPA từ đơn có 2 trọng âm chính ${s}`);
  if (viHomographs(vi, w).length) H('vocab', `${where}: nghĩa vi "${vi}" có khúc trùng chữ tiếng Anh (${viHomographs(vi, w).join(', ')}) – viết rõ nghĩa tiếng Việt`);
  if (ipaOptR(row[1])) H('vocab', `${where}: IPA Anh có "(r)" tuỳ chọn ${row[1]} – bỏ (r)`);
  for (const s of [row[1], us]) if (ipaWeakCitation(w, s)) H('vocab', `${where}: đầu mục hư từ ghi dạng yếu ${s} – dùng dạng trích dẫn (mạnh)`);
  if (usPrefixI(row[1], us)) H('vocab', `${where}: IPA Mỹ tiền tố /i/ ${us} ≠ Anh ${row[1]} – dùng /ɪ/`);
  if (viDup(vi)) H('vocab', `${where}: nghĩa vi lặp khúc "${vi}"`);
  if (pos === 'v' && !verbDefOk(row[4])) H('vocab', `${where}: mục động từ nhưng định nghĩa không phải nghĩa động từ ("${row[4]}")`);
  if (!/\s/.test(String(w).trim()) && row[1] && us && /ˈ/.test(row[1]) && /ˈ/.test(us) && stressIndex(row[1]) !== stressIndex(us) && !STRESS_OK.has(k)) H('vocab', `${where}: trọng âm Anh ${row[1]} ≠ Mỹ ${us} – sửa (content/lexicon/overrides.json / ipaus-manual.json) hoặc thêm vào content/qa/ipa-us-stress-ok.json nếu là khác biệt Anh–Mỹ thật`);
}
info.vocab = LEX.size;
const known = w => LEX.has(String(w).toLowerCase());

// ---------- Ngữ pháp · đọc · phát âm (dữ liệu soạn tay trong web/js) ----------
const K = loadContent();
for (const x of K.GRAMMAR || []) {
  if (!lvOk(x.level)) C('grammar', 'cefr', x.id);
  for (const [i, q] of [...(x.quiz || []), ...(x.extra?.quiz || [])].entries()) {
    const opts = q.options || [];
    if (!q.q || opts.length < 2 || !(q.answer >= 0 && q.answer < opts.length) || new Set(opts.map(norm)).size !== opts.length) C('grammar', 'schema', `${x.id}#${i}`);
    if (!q.explain || !String(q.explain).trim()) C('grammar', 'explain', `${x.id}#${i}`);
  }
}
for (const r of K.READINGS || []) {
  if (!lvOk(r.level)) C('reading', 'cefr', r.id);
  for (const [i, q] of (r.questions || []).entries()) if (q.answer == null || !q.explain) C('reading', 'schema', `${r.id}#${i}`);
}
{ const g = {}; g.self = g; g.window = g; vm.createContext(g); for (const f of ['web/cpack/pron/sounds.js', 'web/cpack/pron/skills.js']) vm.runInContext(fs.readFileSync(P(f), 'utf8'), g);
  for (const x of g.PRON || []) { if (!lvOk(x.level)) C('pron', 'cefr', x.id); for (const w of (x.words || []).map(v => v.w || v)) if (typeof w === 'string' && /^[a-z]+$/i.test(w) && !known(w)) C('pron', 'lexicon', `${x.id}:${w}`); } }

// ---------- Cách dùng từ: cặp ✗/✓ + đối chiếu kho từ + độ phủ ghi chú ----------
{ const g = { console }; g.self = g; g.window = g; vm.createContext(g);
  for (const f of fs.readdirSync(P('web/cpack/usage'))) vm.runInContext(fs.readFileSync(P('web/cpack/usage', f), 'utf8'), g);
  vm.runInContext(fs.readFileSync(P('web/js/usage-core.js'), 'utf8'), g);
  let n = 0, noted = 0;
  for (const [k, src] of Object.entries(g.LK_USAGE_SRC || {})) {
    const r = g.LK_USAGE.parse(k, src); for (const e of r.errors || []) C('usage', 'schema', `${k}: ${e}`);
    for (const e of r.entries) {
      n++; if ((e.notes || []).length || (e.mis || []).length) noted++;
      if (!/\s/.test(e.key) && /^[a-z-]+$/i.test(e.key) && !known(e.key)) C('usage', 'lexicon', `${k}:${e.key}`);
      for (const m of e.mis || []) { if (!pairOk(m.w, m.r)) C('usage', 'pair', `${k}:${e.key} “${m.w}”`); if (!m.en) C('usage', 'explain-en', `${k}:${e.key}`); }
      for (const it of e.items || []) for (const s of it.ex || []) if (!/\[[^\]]+\]/.test(s)) C('usage', 'schema', `${k}:${e.key} ví dụ thiếu [đáp án]`);
    }
  }
  info.usage = { entries: n, withNotes: noted, pct: n ? Math.round(noted / n * 100) : 0 };
}

// ---------- Truyện & podcast theo cấp (docs/STORIES.md §3–4) – nguồn mới → mọi lỗi CỨNG ----------
{ const { createRequire } = await import('node:module'); const S = createRequire(import.meta.url)('../../web/cpack/stories/core.js');
  const wctx = { console }; wctx.self = wctx; vm.createContext(wctx); vm.runInContext(fs.readFileSync(P('web/js/writecheck-rules.js'), 'utf8'), wctx);
  const dir = 'content/stories', files = ex(dir) ? fs.readdirSync(P(dir)).filter(f => f.endsWith('.json')) : [], ids = new Set();
  for (const f of files) {
    const x = J(dir + '/' + f);
    if (x.id + '.json' !== f) H('stories', `${f}: tên file phải = id + .json`);
    if (ids.has(x.id)) H('stories', `${x.id}: trùng id`); ids.add(x.id);
    for (const m of S.validate(x)) H('stories', m);
    (x.chapters || []).forEach((ch, ci) => {
      const allow = new Set((ch.words || []).map(S.base)), where = `${x.id}#ch${ci + 1}`;
      for (const w of ch.words || []) if (!known(S.base(w))) H('stories', `${where}: từ tô sáng "${w}" không có trong kho từ (IPA/nghĩa lấy từ kho)`);
      for (const s of S.sentencesOf(ch)) {
        const over = S.words(s).filter(w => !S.lemmas(w).some(l => allow.has(l)) && !S.lemmas(w).some(l => LEX.has(l) && !cefrOver(l, x.level, LEX).length));
        const hi = [...new Set(over.filter(w => S.lemmas(w).some(l => LEX.has(l))))];
        if (hi.length) H('stories', `${where}: từ cao hơn ${x.level} > 1 bậc chưa có trong words: ${hi.join(', ')} – "${s}"`);
        const bad = wctx.LK_WRITE.check(s).filter(h => h.type === 'grammar' || h.type === 'spelling');
        if (bad.length) H('stories', `${where}: soát lỗi ${bad.map(h => h.type + ':' + s.slice(h.s, h.e)).join(', ')} – "${s}"`);
      }
    });
  }
  info.stories = files.length;
}

// ---------- Giao tiếp tự tin: CEFR bài + cặp ✗/✓ (not → say) + nghĩa/lý do đủ en ----------
for (const f of fs.readdirSync(P('content/confidence/units')).filter(f => f.endsWith('.json'))) {
  const u = J('content/confidence/units/' + f);
  if (!['A1', 'A2', 'B1', 'B2'].includes(u.level)) C('confidence', 'cefr', u.id);
  for (const p of u.phrases || []) {
    if (p.not && !pairOk(p.not, p.say, p.gap)) C('confidence', 'pair', `${u.id}:${p.id}`);
    if (!p.mean || !p.mean.en || !p.why || !p.why.en) C('confidence', 'schema', `${u.id}:${p.id}`);
    if (cefrOver(p.say, u.level, LEX, new Set(norm(p.gap || '').split(' '))).length > 1) C('confidence', 'cefr-fit', `${u.id}:${p.id}`);
  }
}

// ---------- Mini-quiz blog (kiểm định 25/10/2026): đáp án trong phạm vi, phương án không trùng (so cả dấu câu), có lời giải – lỗi CỨNG ----------
{ const { loadPosts } = await import('../lib/blog-content.mjs'); const raw = x => String(x ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
  for (const p of loadPosts()) { const items = Array.isArray(p.quiz) ? p.quiz : (p.quiz && p.quiz.items) || [];
    items.forEach((q, i) => { const o = q.options || [], at = `${p.lang}/${p.slug} câu ${i + 1}`;
      if (o.length < 2 || !(q.answer >= 0 && q.answer < o.length)) H('blog', `${at}: thiếu phương án hoặc đáp án ngoài phạm vi`);
      if (new Set(o.map(raw)).size !== o.length) H('blog', `${at}: phương án trùng nhau`);
      if (!q.explain || !String(q.explain).trim()) H('blog', `${at}: thiếu lời giải`); }); } }

// ---------- Lời giải sinh tự động (content/explain/<bộ>.json): 2 giám khảo + dịch – lỗi CỨNG ----------
const queue = readQueue(ROOT);
const queued = new Set([...(queue.items || []).map(x => x.src + '|' + x.id + '|' + (x.lang || '')), ...(ex('content/explain/review.json') ? J('content/explain/review.json') : []).map(x => 'explain|' + x.id + '|' + x.lang)]);
const XDB = {}; for (const f of fs.readdirSync(P('content/explain')).filter(f => f.endsWith('.json') && f !== 'review.json')) Object.assign(XDB, J('content/explain/' + f));
for (const sub of ex('web/js/explain') ? fs.readdirSync(P('web/js/explain'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name) : []) {
  for (const l of LANGS) {
    const out = P('web/js/explain', sub, l + '.json'); if (!fs.existsSync(out)) continue;
    const pub = JSON.parse(fs.readFileSync(out, 'utf8'));
    for (const [id, row] of Object.entries(pub)) {
      const d = XDB[id], fb = Array.isArray(row) && row[5] === 1, ll = fb ? 'en' : l, qa = d && d.qa && d.qa[ll]; // cờ 1 = phần giải thích tiếng Anh dự phòng → xét giám khảo bản en
      if (!d) { H('explain', `${sub}/${l} xuất mục không có nguồn: ${id}`); continue; }
      const a = agree(qa); if (!a.ok) H('explain', `${sub}/${l} ${id}: ${a.why} – phải vào hàng duyệt, không xuất`);
      if (queued.has('explain|' + id + '|' + ll)) H('explain', `${sub}/${l} ${id}: đang ở hàng duyệt nhưng đã xuất`);
      if (fb) continue;
      if (l !== 'en' && d[l] && d.en) { const is = trIssues(d.en.why, d[l].why, l, { bt: qa && qa.bt }); if (is.length) H('explain', `${sub}/${l} ${id}: dịch – ${is.join(', ')}`); }
    }
  }
}
// thẻ lời giải phải lọc mục bị học viên báo sai (api/report op 'hidden')
if (!/op":"hidden"/.test(fs.readFileSync(P('web/js/explain-card.js'), 'utf8')) || !/flagContent/.test(fs.readFileSync(P('functions/api/report.js'), 'utf8'))) H('báo lỗi', 'mất cơ chế tự ẩn mục bị báo sai (report.js flagContent + explain-card.js hidden)');

// ---------- Lời giải đề thi dịch sẵn (web/i18n/explain/<lang>.json – bot dịch đêm): QA dịch, lỗi CŨ theo ngôn ngữ ----------
{ const en = J('web/i18n/explain/en.json');
  for (const l of LANGS.filter(l => l !== 'en')) { const f = `web/i18n/explain/${l}.json`; if (!ex(f)) continue; const d = J(f);
    for (const [k, v] of Object.entries(d)) { if (!en[k]) continue; /* chưa có bản en (đang chờ dịch/viết tay) → không có gì để so, tránh báo số 'không khớp' giả (13/11) */ const is = trIssues(en[k], v, l); for (const i of is) C('explain-i18n', `${l}:${i}`, k); } } }

// ---------- Lô nội dung (content/qa/batches/*.json): kiểm mẫu ≥ 5%, sai ≤ 2% – lỗi CỨNG ----------
if (ex('content/qa/batches')) for (const f of fs.readdirSync(P('content/qa/batches')).filter(f => f.endsWith('.json'))) {
  const b = J('content/qa/batches/' + f), s = spot(b);
  if (!b.source || !REG.sources.some(x => x.id === b.source)) H('lô', `${f}: source "${b.source}" chưa đăng ký`);
  if (!s.ok && b.status !== 'rejected') H('lô', `${f}: ${s.why} – đánh dấu "rejected" và gỡ mục khỏi nguồn`);
  if (s.ok && b.status === 'rejected') H('lô', `${f}: đạt kiểm mẫu nhưng ghi "rejected" – kiểm lại`);
}

// ---------- Mở rộng kho từ (content/lexicon/expand): mục đã xuất phải qua lại cổng + không ở hàng duyệt – lỗi CỨNG ----------
{ const { loadExpand, gateEntry } = await import('../lexicon/expand/lib.mjs');
  const q = new Set((queue.items || []).filter(x => x.src === 'lexicon-expand').map(x => x.id));
  for (const { k, e, batch } of loadExpand()) { const g = gateEntry(e); if (!g.ok) H('lexicon-expand', `${batch} ${k}: ${g.why.slice(0, 2).join('; ')} – không được xuất`); if (q.has(k)) H('lexicon-expand', `${batch} ${k}: đang ở hàng duyệt nhưng đã xuất`); } }

// ---------- So baseline (chỉ được giảm) ----------
const BF = 'content/qa/baseline.json', base = ex(BF) ? J(BF).counts || {} : {};
const up = Object.entries(cnt).filter(([k, n]) => n > (base[k] || 0)), down = Object.entries(base).filter(([k, n]) => (cnt[k] || 0) < n);
for (const [k, n] of up) H('baseline', `${k}: ${n} > ${base[k] || 0} (lỗi MỚI cùng loại – sửa nội dung, không nâng baseline). Ví dụ: ${(sample[k] || []).join(' · ')}`);
if (ARG.has('--init-baseline') && !ex(BF)) { fs.mkdirSync(P('content/qa'), { recursive: true }); fs.writeFileSync(P(BF), JSON.stringify({ _doc: 'Số lỗi CŨ theo nguồn/loại kiểm (scripts/content-qa/gate.mjs). Chỉ được GIẢM: --lower-baseline. Không sửa tay để nâng.', at: new Date().toISOString().slice(0, 10), counts: cnt }, null, 1) + '\n'); console.log('baseline khởi tạo:', Object.keys(cnt).length, 'loại'); process.exit(0); }
if (ARG.has('--lower-baseline')) {
  const next = {}; for (const [k, n] of Object.entries(base)) if (cnt[k]) next[k] = Math.min(n, cnt[k]);
  fs.writeFileSync(P(BF), JSON.stringify({ _doc: 'Số lỗi CŨ theo nguồn/loại kiểm (scripts/content-qa/gate.mjs). Chỉ được GIẢM: --lower-baseline. Không sửa tay để nâng.', at: new Date().toISOString().slice(0, 10), counts: next }, null, 1) + '\n');
}
if (ARG.has('--json')) { fs.mkdirSync(P('reports'), { recursive: true }); fs.writeFileSync(P('reports/content-qa.json'), JSON.stringify({ at: new Date().toISOString(), hard, counts: cnt, base, info }, null, 1)); }
const tot = Object.values(cnt).reduce((a, b) => a + b, 0);
if (hard.length) { console.error('✗ content-qa:\n  ' + hard.slice(0, 40).join('\n  ') + (hard.length > 40 ? `\n  … +${hard.length - 40}` : '')); process.exit(1); }
console.log(`✓ content-qa: ${REG.sources.length} nguồn đăng ký · ${info.vocab} từ · lỗi cũ ${tot} (≤ baseline${down.length ? `, ${down.length} loại đã giảm → chạy --lower-baseline` : ''}) · cách dùng từ có ghi chú ${info.usage.pct}%`);
