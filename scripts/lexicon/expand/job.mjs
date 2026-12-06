#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
// Mở rộng kho từ tới 20k (docs/LEXICON.md §Mở rộng 20k) – việc nền `lexicon-expand` (infra/jobs.json), chạy trên CI, tiếp tục được, idempotent.
//   node scripts/lexicon/expand/job.mjs --candidates <candidates.json> --cmu <cmudict.dict> [--britfone <britfone.main.csv>] [--n 400] [--pilot] [--calls 400] [--batch <id>] [--dry] [--no-retry]
// Mỗi từ: IPA Mỹ CMUdict (BSD-2) · IPA Anh Wiktionary qua kaikki.org (CC BY-SA 4.0, ghi công) · nghĩa WordNet làm khung
//   → /api/lexai lxgen (Gemini: định nghĩa ≤ B1, 2 ví dụ, cụm, đồng nghĩa, CEFR, chủ đề, vi, lỗi hay gặp vi) → lxtr (13 ngôn ngữ)
//   → 2 giám khảo KHÁC HỌ (gemini + gemma) chấm mục + từng bản dịch + dịch ngược → cổng (scripts/lexicon/expand/lib.mjs gateEntry).
// Đạt → content/lexicon/expand/pending/<lô>.json (CHƯA xuất). Trượt → content/qa/review-queue/<lô>.json.gz (src lexicon-expand). Không bao giờ xuất thẳng:
// xuất = `promote.mjs` sau khi soát mẫu ≥ 5 % (docs/CONTENT-QA.md lớp 6) → content/lexicon/expand/<lô>.json + content/qa/batches/lx-<lô>.json.
import fs from 'fs';
import { execFileSync } from 'child_process';
import { arpaToIpa, badChars, ukStyle } from '../ipa.mjs';
import { ROOT, rd, wr, loadAll } from '../lib.mjs';
import { assignTopics, buildTopicSets, TAX } from './topics.mjs';
import { mergeViSources, shardOf, mixPool, RETRY_SHARE, yieldSplit, quotaDry, viAnswer, thinPool, MIN_SAMPLE, inflRe, gateEntry, defPosOk, defGrammarBad, DEF_POS_FIX, doneWords, LANGS, TOPIC_CHOICES, readQ, writeQ, queueable, hasGap, wsdOk, lockSense, viAgreeSources, viContested, humanSrc, trTableAmbiguous, CW, ov, viNorm, omwHas, trIn, wsdUnwrap } from './lib.mjs';
import { createPool, judgeKey, familyOf } from '../../lib/ai-pool.mjs';
import { kaikki, clean, pmap } from './wikt.mjs';
import { espeakUK } from './espeak.mjs';
import { parseCmu, pickPron, heteronym, ipaAgrees } from './cmu.mjs';
import { loadRefs, checkEntry } from '../ipa-check.mjs';
// nguồn câu NGƯỜI VIẾT theo tiền tố id TSV (tatoeba-native/simplewiki.py --prefix/commonvoice.py) – 08/11 thêm Wikivoyage/Wikinews/Wikibooks
const EX_SRC = [[/^\d+$/, 'tatoeba'], [/^cv/, 'commonvoice'], [/^wv\d/, 'wikivoyage'], [/^wnw\d/, 'wikinews'], [/^wb\d/, 'wikibooks'], [/^wvs\d/, 'wikiversity'], [/^ew\d/, 'wikipedia'], [/^voa\d/, 'voa'], [/^sw\d/, 'simplewiki']];
const exSrc = id => (EX_SRC.find(([r]) => r.test(String(id))) || [0, 'simplewiki'])[1];
const VI_AI3 = process.env.LX_VI_AI3 === '1';   // làn vi-AI3 (xem HUM bên dưới)
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('--n', 400), CALLS = +arg('--calls', 400), PILOT = process.argv.includes('--pilot'), DRY = process.argv.includes('--dry'), NORETRY = process.argv.includes('--no-retry'); // --no-retry: lượt kiểm nhỏ, không đụng danh sách làm lại
const API = process.env.LEXAI_URL || 'https://lexkite.com/api/lexai';
// --words <tệp>: MẪU PILOT CỐ ĐỊNH (content/lexicon/expand/pilot/hard.json – mọi từ đã soát + mọi từ từng lỗi, QUALITY-PIPELINE bước 3): xử lý đúng các từ đó
// (kể cả đã làm), KHÔNG ghi lô chờ/hàng duyệt/retry – chỉ reports/pilot-hard-out.json để grade.mjs chấm theo content/lexicon/expand/pilot/labels.json.
const WORDS = arg('--words');
const BATCH = arg('--batch', WORDS ? 'pilothard-' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') : new Date().toISOString().slice(0, 10).replace(/-/g, '') + (PILOT ? '-pilot' : ''));
const C = JSON.parse(fs.readFileSync(arg('--candidates'), 'utf8'));
const t0 = Date.now(), stat = { calls: 0, fail: 0, kaikki: 0, ukMiss: 0 };

// ---- chọn từ: nối tiếp (theo tần suất) hoặc pilot rải đều dải tần suất × nhóm WordNet
const done = doneWords();
const RETRY = 'content/lexicon/expand/retry/words.json', retry = fs.existsSync(new URL(RETRY, ROOT)) ? JSON.parse(rd(RETRY)) : { _doc: 'Từ làm lại ở lượt kế (lỗ dữ liệu nguồn – không vào hàng duyệt). job.mjs tự thêm/bớt.', items: [] };
const kk = e => e.w + '#' + e.pos; // khoá trùng = từ#loại (30/10 đa từ loại: kho có duck#n vẫn làm duck#v)
// 08/11 --shard i/n (ci-filler lấp runner rảnh): mỗi shard nhận phần ứng viên + retry theo băm từ#loại – không trùng mục giữa shard; gộp lô qua save-merge 3 chiều
const [SI, SN] = String(arg('--shard', '0/1')).split('/').map(Number);
if (SN > 1) C.items = C.items.filter(e => shardOf(kk(e), SN) === SI);
// mục retry khớp ĐÚNG từ#loại; khoá cũ không còn ứng viên cùng loại (ứng viên đổi từ loại chính) → ứng viên cùng từ chưa làm (như trước, không mất mục)
const CK = new Set(C.items.map(kk)), byW = new Map(); for (const e of C.items) if (!done.has(kk(e)) && !byW.has(e.w)) byW.set(e.w, kk(e));
retry.items = [...new Set(retry.items.map(k => SN > 1 && shardOf(k, SN) !== SI ? k : CK.has(k) ? k : byW.get(k.split('#')[0]) || k))]; // mục của shard khác giữ nguyên khoá // đổi khoá cũ ngay → lưu lại đúng khoá, gỡ được khi đạt
const want = new Set(retry.items.filter(k => CK.has(k)));
// owner 6/12: đích 12–13k – đuôi C2 xếp SAU mọi cấp A1–C1 (ổn định, chỉ đổi thứ tự; cổng không đổi)
const c2Last = l => [...l].sort((a, b) => (a.cefr === 'C2') - (b.cefr === 'C2'));
let pool = c2Last(C.items.filter(e => !done.has(kk(e)) && !want.has(kk(e)))); // từ làm lại KHÔNG tính vào N từ mới
const FRESH_ALL = pool; let RT_ALL = [];
if (WORDS) { const want = JSON.parse(fs.readFileSync(WORDS, 'utf8')).items, miss = [];
  pool = want.map(k => { const [w, p] = k.split('#'); return C.items.find(e => e.w === w && e.pos === p) || C.items.find(e => e.w === w) || (miss.push(k), null); }).filter(Boolean);
  pool = [...new Map(pool.map(e => [e.w + '#' + e.pos, e])).values()]; if (miss.length) console.log(`⚠ pilot cố định: ${miss.length} từ không còn trong ứng viên (${miss.slice(0, 12).join(', ')})`);
} else if (PILOT) {
  const by = new Map(); for (const e of pool) { const b = Math.min(5.5, Math.max(2.5, e.band)); (by.get(b) || by.set(b, []).get(b)).push(e); }
  const bands = [...by.keys()].sort((a, b) => b - a), pick = [];
  for (const b of bands) { const l = by.get(b), lx = new Map(); for (const e of l) (lx.get(e.lex) || lx.set(e.lex, []).get(e.lex)).push(e); by.set(b, [...lx.values()]); }
  for (let r = 0; pick.length < N; r++) { let any = false; for (const b of bands) { const groups = by.get(b), g = groups[r % groups.length]; const e = g && g.shift(); if (e) { pick.push(e); any = true; } if (pick.length >= N) break; } if (!any && r > 5000) break; }
  pool = pick;
} else pool = pool.slice(0, N);
// làm lại TRƯỚC: lỗ dữ liệu nguồn + mục đưa về chờ (content/lexicon/expand/retry/words.json) – TÍNH TRONG N (30/10: 2.701 mục requeue + N mới
// trong 1 lượt ≈ 20 giờ ≫ timeout 200 phút → mất cả lượt); retry nhiều hơn N thì lượt sau làm tiếp
// 03/11 (sản lượng 336 → 35 → 15 mục/ngày): retry đứng TRƯỚC và chiếm trọn N – 3.641 mục rớt-vi/ví-dụ làm lại (requeue --funnel 01/11) nuốt cả lượt, ứng viên MỚI không bao giờ tới
// (cùng dải Zipf 3,5: 0,67 ở 30/10 → 0,11 ở 01/11 → 0,06 ở 02/11). Hạn ngạch: retry ≤ RETRY_SHARE × N (lib.mjs mixPool); thiếu ứng viên mới thì retry lấp chỗ trống, không bỏ phí lượt.
if (!NORETRY && !WORDS) { const inPool = new Set(pool.map(kk)); const seenW = new Set(); const rt = c2Last(C.items.filter(e => want.has(kk(e)) && !done.has(kk(e)) && !inPool.has(kk(e)) && !seenW.has(kk(e)) && seenW.add(kk(e))).map(e => (e._retry = true, e))); RT_ALL = rt;
  pool = mixPool(rt, pool, N, +arg('--retry-share', process.env.LX_RETRY_SHARE || RETRY_SHARE)); stat.retry = pool.filter(e => e._retry).length; stat.retryWait = rt.length - stat.retry; }
console.log(`lexicon-expand ${BATCH}: ${pool.length} từ (đã có ${done.size}) · bands ${JSON.stringify(pool.reduce((o, e) => (o[e.band] = (o[e.band] || 0) + 1, o), {}))}`);

// ---- IPA: CMUdict (Mỹ) + Wiktionary/kaikki (Anh, Mỹ dự phòng)
const CMU = parseCmu(fs.readFileSync(arg('--cmu'), 'latin1'));
// Kiểm IPA trước khi ghi lô (ipa-check.mjs checkEntry): Anh ↔ Britfone (MIT), Mỹ ↔ CMUdict; thiếu --britfone → tải 1 lần (BRITFONE_URL)
const REFS = { cmu: CMU, bf: (await loadRefs({ britfone: arg('--britfone'), cmu: arg('--cmu') })).bf };
// Mỹ: biến thể CMUdict THEO TỪ LOẠI (cmu.mjs pickPron – reuse#v /riˈjuːz/). Anh: Wiktionary theo từ loại; từ đổi trọng âm/hữu thanh danh–động
// (heteronym) → chọn ứng viên Anh KHỚP biến thể Mỹ đã chọn (ipaAgrees); không ứng viên nào khớp → trượt 'ipa-pos' (hàng duyệt, không đoán).
// UK: Wiktionary → (thiếu) espeak-ng en-gb đã hiệu chuẩn (espeak-calib.mjs: 300 từ, khớp gần 94 % ≥ 90 %) → src.ipaUK = 'espeak'.
// Vẫn thiếu = lỗ dữ liệu nguồn → bỏ qua (KHÔNG vào hàng duyệt), lượt sau làm lại.
const VIW = {};
// nghĩa vi NGƯỜI VIẾT thứ hai: Wiktionary tiếng Việt (viwikt.py, CC BY-SA 4.0) – phủ 94 % mục rớt vì thiếu vi Wiktionary tiếng Anh (31/10); chỉ là nguồn đối chiếu
// + nhãn Wikidata theo WordNet (wikidata_vi.py, CC0): đối chiếu thêm cho mục không có nguồn thứ hai, cổng giữ nguyên
const readWV = f => { try { return f && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; } catch { return {}; } };
// 17/11 phiếu đối chiếu GPL (Hồ Ngọc Đức; tệp TẠM trong $RUNNER_TEMP, tải + tách ở workflow, KHÔNG commit/artifact): chỉ đưa vào viAgreeSources({ g }) – lib.mjs không bao giờ lưu chữ GPL
const GP = readWV(arg('--gpl'));
const WV = mergeViSources(readWV(arg('--viwk')), readWV(fileURLToPath(new URL('../../../content/lexicon/expand/wikidata-vi.json', import.meta.url))));
// câu NGƯỜI VIẾT (examples.py: Tatoeba + Simple Wiki + Common Voice + Wikivoyage/Wikinews/Wikibooks) – chạy cả ở bước lọc trước AI, kết quả dùng lại
const TAT = arg('--tatoeba', process.env.TATOEBA || ''), EXT = {};
function runExamples(list) { if (!list.length || !TAT || !fs.existsSync(TAT)) return; const tmp = (process.env.RUNNER_TEMP || process.env.TMPDIR || '/tmp') + '/lx-ex-' + process.pid;
  fs.writeFileSync(tmp + '.in.json', JSON.stringify(list.map(x => ({ k: kk(x), w: x.w, pos: x.pos }))));
  try { console.log(execFileSync('python3', [fileURLToPath(new URL('examples.py', import.meta.url)), '--words', tmp + '.in.json', '--tatoeba', TAT, '--out', tmp + '.out.json', ...(arg('--bad') ? ['--bad', arg('--bad')] : [])], { encoding: 'utf8', maxBuffer: 1 << 26 }).trim()); Object.assign(EXT, JSON.parse(fs.readFileSync(tmp + '.out.json', 'utf8'))); for (const x of list) EXT[kk(x)] ||= { ex: [], col: [] }; }
  catch (e) { console.error('✗ examples.py', String(e.stderr || e.message).slice(-400)); } }
// 08/11 LỌC TRƯỚC AI (lượt 4 shard 08/11: 2.400 mục → 84 đạt; trượt «ví dụ» 995 + «dịch vi» 1.782 – phần lớn THIẾU NGUỒN NGƯỜI VIẾT ngay từ đầu, vẫn tiêu ~10 lượt AI/mục):
// mục không có vi người viết nào (Wiktionary en: bảng dịch/vi · Wiktionary vi) hoặc < 2 câu người viết chứa từ CHẮC trượt cổng (viKeep cần HUM, ví dụ cần 2 câu người viết)
// → không gọi AI, không vào hàng duyệt, giữ nguyên trong ứng viên/retry (nguồn tăng thì lượt sau tự qua). Quét tiếp tới khi đủ N (≤ --pre-scan × N). Cổng KHÔNG đổi. Tắt: --no-prefilter.
const KC = new Map(); const kaikkiC = async e => { if (!KC.has(kk(e))) KC.set(kk(e), await kaikki(e.w, e.pos, stat)); return KC.get(kk(e)); };
const PRE = !WORDS && !PILOT && !DRY && !process.argv.includes('--no-prefilter'), PRE_SCAN = +arg('--pre-scan', 6);
// --count (6/12): CHỈ ĐẾM ứng viên đủ nguồn người viết theo CEFR rồi thoát (không AI, không ghi repo); --extra <tsv> = đo thêm một nguồn câu mới trên cùng mẫu
if (process.argv.includes('--count')) {
  const all = [...RT_ALL, ...FRESH_ALL]; await pmap(all, 10, kaikkiC);
  const measure = () => { for (const k of Object.keys(EXT)) delete EXT[k]; runExamples(all); const t = {}, ok = [];
    for (const e of all) { const h = humanSrc(e, KC.get(kk(e)) || {}, WV[kk(e)], EXT[kk(e)]), r = t[e.cefr] ||= { n: 0, vi: 0, ex2: 0, both: 0, profile: 0 };
      r.n++; if (h.vi) r.vi++; if (h.ex >= 2) r.ex2++; if (h.vi && h.ex >= 2) { r.both++; if (e.cefrSrc !== 'freq') r.profile++; ok.push(kk(e)); } }
    return { t, ok }; };
  const base = measure(); console.log(`count base: ${all.length} ứng viên (retry ${RT_ALL.length}) · đủ nguồn ${base.ok.length} · ${JSON.stringify(base.t)}`);
  const out = { n: all.length, retry: RT_ALL.length, base };
  if (arg('--extra')) { fs.appendFileSync(TAT, fs.readFileSync(arg('--extra'))); const x = measure(), had = new Set(base.ok), gained = x.ok.filter(k => !had.has(k));
    console.log(`count extra: đủ nguồn ${x.ok.length} (+${gained.length}) · ${JSON.stringify(x.t)}`); console.log(`count gained: ${gained.join(',')}`); out.extra = x; out.gained = gained; }
  fs.mkdirSync('reports', { recursive: true }); fs.writeFileSync('reports/lexicon-count.json', JSON.stringify(out)); process.exit(0);
}
if (PRE) { stat.pre = { scanned: 0, noVi: 0, noEx: 0 };
  const scan = async (list, need) => { const keep = []; let i = 0;
    while (keep.length < need && i < list.length && i < need * PRE_SCAN) { const ch = list.slice(i, i + Math.max(2 * (need - keep.length), 100)); i += ch.length;
      await pmap(ch, 10, kaikkiC); runExamples(ch.filter(e => !EXT[kk(e)]));
      for (const e of ch) { const h = humanSrc(e, KC.get(kk(e)) || {}, WV[kk(e)], EXT[kk(e)]); stat.pre.scanned++;
        if (!h.vi && !VI_AI3) stat.pre.noVi++; else if (h.ex < 2) stat.pre.noEx++; else keep.push(e); } }
    return keep.slice(0, need); };
  const share = +arg('--retry-share', process.env.LX_RETRY_SHARE || RETRY_SHARE), cap = NORETRY ? 0 : Math.ceil(N * share);
  let rtK = await scan(RT_ALL, cap); const frK = await scan(FRESH_ALL, N - rtK.length);
  if (rtK.length + frK.length < N) rtK = await scan(RT_ALL, N - frK.length);
  pool = mixPool(rtK, frK, N, share); stat.retry = pool.filter(e => e._retry).length; stat.retryWait = RT_ALL.length - stat.retry;
  console.log(`lọc trước AI: quét ${stat.pre.scanned} · thiếu vi người viết ${stat.pre.noVi} · thiếu 2 câu người viết ${stat.pre.noEx} → ${pool.length} mục (retry ${stat.retry})`); }
const KK = {}; // Wiktionary (kaikki): ví dụ dùng + bảng dịch theo nghĩa – nguồn người viết
const ipa = await pmap(pool, 10, async e => { const k = await kaikkiC(e); VIW[e.w + '#' + e.pos] = k.vi || []; KK[e.w + '#' + e.pos] = { exs: k.exs || [], trg: k.trg || [], g1: k.g1 || [], err: !!k.err }; // g1: trước 29/10 KHÔNG lưu → khoá nghĩa theo Wiktionary chưa từng chạy (gốc lớp L3)
  const vs = CMU.get(e.w) || [], arp = pickPron(vs, e.pos), het = heteronym(vs);
  const us = arp ? '/' + arpaToIpa(arp) + '/' : clean(k.us);
  const cands = [...(k.ukAll || []), ...(het ? k.ukNoRegion || [] : [])].map(clean).filter(Boolean);
  const uk = het ? cands.find(c => ipaAgrees(c, vs, arp)) || '' : cands[0] || '';
  if (!uk) stat.ukMiss++; return { uk, us, ukSrc: uk ? 'wiktionary' : '', het, vs, arp, posBad: het && !uk && cands.length > 0 }; });
{ const miss = pool.map((e, i) => (!ipa[i].uk ? i : -1)).filter(i => i >= 0), es = espeakUK(miss.map(i => pool[i].w));
  for (const i of miss) { const c = es[pool[i].w]; if (!c) continue; if (ipa[i].het && !ipaAgrees(c, ipa[i].vs, ipa[i].arp)) { ipa[i].posBad = true; continue; }
    ipa[i].uk = c; ipa[i].ukSrc = 'espeak'; ipa[i].posBad = false; stat.ukEspeak = (stat.ukEspeak || 0) + 1; } }
stat.heteronym = ipa.filter(x => x.het).length;
// vi đối chiếu Wiktionary: trùng 1 nghĩa tương đương (chuẩn hoá) = đồng ý; khác → giám khảo nhận cả 2 ứng viên (vi_wikt) và chọn
// viNorm: lib.mjs (chung với viAgreeSources)
const viAgree = (vi, wk) => { const A = new Set(viNorm(vi)); return wk.some(x => viNorm(x.w).some(y => A.has(y))); };

// ---- AI qua ai-pool (scripts/lib/ai-pool.mjs): Gemini kho Lexkite → GrabCast Cloudflare → Workers AI tài khoản 2 → GrabCast Groq;
// soạn chỉ mô hình hạng L (lxtr cấm Llama), 2 giám khảo KHÁC HỌ; mọi tuyến hỏng → null = bỏ qua trung tính (không vào hàng duyệt, lượt sau làm lại).
const AI = createPool({ budget: { lexai: CALLS } }), callOk = new Map();
const used = new Set();
async function call(mode, items) { stat.calls++; const r = await AI.gen({ mode, items }); if (!r) { stat.fail++; stat.pool = 'empty'; } else used.add(r.route + ':' + r.model); return r; }
const H0 = await AI.health({ probeGem: !WORDS });
// kho khoá cạn (30/10 lượt 41065198770: Gemini ~20 lượt/khoá/ngày đã dùng hết cho pilot → 2.175/2.400 mục "hạ tầng" sau 166 phút) → dừng NGAY, không ghi gì;
// giám khảo B/C cần họ Gemini hoặc llama (kho CF chung với ảnh). Ngưỡng: ≥ 25 % khoá Gemini sống. --words (pilot) vẫn chạy để thấy lỗi.
{ const K = AI.stats().keys || {}, g = K.gem || { size: 0, live: 0 };
  const pr = (H0.gem || {}).probe; // ≥ 6/8 khoá thăm dò cạn hạn mức ngày ≈ cả kho cạn
  if (!WORDS && g.size && (g.live < g.size / 4 || (pr && pr.n >= 4 && pr.day / pr.n >= 0.75))) { const r = { batch: BATCH, n: 0, pass: 0, yield: 0, why: { infra: 0 }, pool: 'low', keys: K };
    fs.mkdirSync(new URL('reports/', ROOT), { recursive: true }); fs.writeFileSync(new URL('reports/lexicon-expand.json', ROOT), JSON.stringify(r));
    console.log(`⏹ kho khoá Gemini cạn (${g.live}/${g.size} sống, thăm dò ${pr ? pr.day + '/' + pr.n + ' cạn ngày' : '–'}) – dừng lượt, không ghi lô (lượt cron sau làm tiếp)`); process.exit(0); } }
// CW / ov: lib.mjs (chung với trTableAmbiguous)
const chunks = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
const strip = x => { const { _c, _ipa, ...r } = x; return r; };
// ---- TRẮC NGHIỆM NGHĨA 3 GIÁM KHẢO (lxwsd, "ra là ok" 29/10): mỗi probe (nghĩa Wiktionary, câu, vi, bản dịch) → số nghĩa WordNet; nhận khi cả 3 cùng chọn nghĩa khoá.
// Trả { k: { probeId: [a, b, c] } }; lô thiếu giám khảo → không có k (hạ tầng, lượt sau làm lại – không bao giờ nhận với < 3 phiếu).
const senseList = e => (e.senses && e.senses.length ? e.senses : [{ syn: e.syn, gloss: e.gloss, lemmas: e.lemmas, wnex: e.wnex, syns: e.syns, lex: e.lex, cnt: e.cnt }]);
const sensesTxt = e => senseList(e).map((s, i) => `${i + 1}. ${s.gloss}${s.lemmas && s.lemmas.length ? ' (= ' + s.lemmas.slice(0, 3).join(', ') + ')' : ''}`);
const lockIdx = e => senseList(e).findIndex(s => s.syn === e.syn) + 1;
stat.wsd = { calls: 0, probes: 0, ok: 0 };
const wsdShapeLogged = {};
async function wsd3(list) { const out = {};
  await pmap(chunks(list, 8), 6, async ch => { stat.wsd.calls++; const { a, b, c } = await pairWait({ mode: 'lxwsd', items: ch.map(r => ({ k: r.k, w: r.w, pos: r.pos, senses: r.senses, probes: r.probes })) });
    if (!a || !b || !c) return;
    for (const r of ch) { const A = a.out[r.k], B = b.out[r.k], Z = c.out[r.k]; if (!A || !B || !Z) continue;
      const ids = Object.keys(r.probes), [pa, pb, pc] = [[A, a], [B, b], [Z, c]].map(([o, j]) => { const u = wsdUnwrap(o, ids); if (!u && !wsdShapeLogged[j.model]) { wsdShapeLogged[j.model] = 1; console.log(`⚠ lxwsd ${j.model}: khuôn lạ ${JSON.stringify(o).slice(0, 240)}`); } return u || {}; });
      out[r.k] = Object.fromEntries(ids.map(id => [id, [pa[id], pb[id], pc[id]].map(v => (v == null || v === '' ? NaN : Number(v)))])); stat.wsd.probes += ids.length; } });
  return out; }
// KHÓA NGHĨA THÔNG DỤNG cho MỌI từ (lớp L3, 29/10 – thay luật cũ chỉ khi SemCor < 2): nghĩa 1 (và 2) của Wiktionary – xếp theo độ thông dụng – là nghĩa
// WordNet số mấy (lib.mjs lockSense: cả 3 giám khảo cùng số; nghĩa 2 chỉ xác nhận nghĩa SemCor). Không khoá được → hàng duyệt (bỏ từ), không đoán.
// Wiktionary không có từ loại này → giữ nghĩa SemCor chỉ khi SemCor đủ chắc (cnt ≥ 2), còn lại cũng bỏ.
stat.resense = 0; stat.lock = { 'wiktionary-1': 0, 'wiktionary-2+semcor': 0, 'wiktionary-1-2of3+semcor': 0, semcor: 0, fail: 0, infra: 0 };
if (DRY) for (const e of pool) e._lock = 'dry'; else { const req = [];
  for (const e of pool) { const g1 = (KK[e.w + '#' + e.pos] || {}).g1 || [];
    if (!g1.length && (KK[e.w + '#' + e.pos] || {}).err) { e._lock = null; stat.lock.infra++; continue; } // kaikki lỗi mạng = hạ tầng, lượt sau làm lại
    if (!g1.length) { e._lock = e.cnt >= 2 ? 'semcor' : false; stat.lock[e._lock || 'fail']++; continue; }
    req.push({ k: e.w + '#' + e.pos, w: e.w, pos: e.pos, senses: sensesTxt(e), probes: { wk1: g1[0], ...(g1[1] ? { wk2: g1[1] } : {}) }, e }); }
  const V = await wsd3(req);
  for (const r of req) { const e = r.e, v = V[r.k]; if (!v) { e._lock = null; stat.lock.infra++; continue; }
    const L = senseList(e), got = lockSense(v.wk1, v.wk2, lockIdx(e), L.length);
    if (!got) { e._lock = false; e._lockVotes = v; stat.lock.fail++; continue; }
    const t = L[got.idx - 1]; if (t.syn !== e.syn) { Object.assign(e, { syn: t.syn, gloss: t.gloss, lemmas: t.lemmas, wnex: t.wnex, syns: t.syns, lex: t.lex }); stat.resense++; }
    e._lock = got.by; stat.lock[got.by]++; e._wk = (KK[r.k].g1 || [])[got.by === 'wiktionary-2+semcor' ? 1 : 0] || ''; } } // e._wk: định nghĩa Wiktionary CỦA ĐÚNG nghĩa khoá (3 giám khảo đã xác nhận)
// cầu dao giữa lượt (31/10 run 41172371298: thăm dò đầu lượt qua – Gemini chưa cạn hẳn trước giờ đặt lại 07:00 UTC – rồi 2 giờ ra 600/600 "hạ tầng", 0 đạt):
// ≥ ½ mục thiếu phiếu khoá nghĩa = kho AI cạn → dừng NGAY, không ghi gì (retry giữ nguyên, lượt cron sau làm lại); --words (pilot) vẫn chạy để thấy lỗi.
if (!WORDS && pool.length >= 20 && stat.lock.infra >= pool.length / 2) { const r = { batch: BATCH, n: 0, pass: 0, yield: 0, why: { infra: 0 }, pool: 'low', lock: stat.lock, keys: AI.stats().keys || {} };
  fs.mkdirSync(new URL('reports/', ROOT), { recursive: true }); fs.writeFileSync(new URL('reports/lexicon-expand.json', ROOT), JSON.stringify(r));
  console.log(`⏹ khoá nghĩa thiếu giám khảo ${stat.lock.infra}/${pool.length} – kho AI cạn giữa lượt, dừng, không ghi lô (lượt cron sau làm tiếp)`); process.exit(0); }
const items = pool.map((e, i) => ({ k: e.w + '#' + e.pos, w: e.w, pos: e.pos, gloss: e.gloss, ...(e._wk ? { wk: e._wk } : {}), lemmas: e.lemmas || [], wnex: e.wnex || [], cefr: e.cefr, lex: e.lex, topics: TOPIC_CHOICES, _c: e, _ipa: ipa[i] }));
const locked = x => !!x._c._lock;
// ---- SOURCE-FIRST (24/10, pilot 8 soát 50 → ~10 sai): mỗi trường lấy từ NGUỒN NGƯỜI VIẾT, AI chỉ viết lại gloss + chấm + lấp chỗ trống.
//   nghĩa/def: WordNet (SemCor) → lxdef viết lại ≤ B1 (cấm đổi nghĩa) → lxsrc 2 giám khảo: def ≡ gloss
//   ví dụ: Tatoeba (CC BY 2.0 FR, examples.py: lemma + từ loại + câu dễ) + Wiktionary (CC BY-SA) → lxsrc chọn câu ĐÚNG nghĩa (giao 2 giám khảo); thiếu → lxex (AI) + chấm nghiêm
//   dịch: bảng dịch Wiktionary theo nghĩa (lxsrc khớp nhãn bảng ↔ gloss, 2 giám khảo trùng chỉ số) → thiếu ngôn ngữ → lxtr chỉ phần thiếu; mọi bản dịch qua lxjudge 2 họ + dịch ngược
//   CEFR: CEFR-J/Octanove → dải tần suất (AI chỉ cờ lệch) · đồng nghĩa: lemma cùng synset · cụm: từ ghép WordNet + đồng xuất hiện Tatoeba, giám khảo lọc – không đủ → bỏ trống
const VIOK = new Set(); { const f = arg('--viwords'); if (f && fs.existsSync(f)) for (const l of fs.readFileSync(f, 'utf8').split('\n')) if (l.trim()) VIOK.add(l.trim().toLowerCase().normalize('NFC'));
  if (VIOK.size) for (const r of loadAll()) for (const v of String(r.row[3] || '').split(/[;,]/)) if (v.trim()) VIOK.add(v.replace(/\([^)]*\)/g, '').trim().toLowerCase().normalize('NFC')); console.log('vi từ điển kiểm: ' + VIOK.size); }
if (TAT && fs.existsSync(TAT)) runExamples(items.filter(x => !EXT[x.k]));
else console.warn('⚠ không có Tatoeba (--tatoeba) – ví dụ chỉ từ Wiktionary/AI');
// dữ liệu người viết theo SYNSET đã khoá (synset.py): lemma OMW 8 ngôn ngữ (lớp D1) + ví dụ WordNet của chính synset (lớp L2)
const SY = {}; if (!DRY) { const tmp = (process.env.RUNNER_TEMP || process.env.TMPDIR || '/tmp') + '/lx-syn-' + process.pid;
  fs.writeFileSync(tmp + '.in.json', JSON.stringify(items.filter(locked).map(x => ({ k: x.k, w: x.w, pos: x.pos, syn: x._c.syn, wnex: x.wnex }))));
  try { console.log(execFileSync('python3', [fileURLToPath(new URL('synset.py', import.meta.url)), '--in', tmp + '.in.json', '--out', tmp + '.out.json'], { encoding: 'utf8', maxBuffer: 1 << 26 }).trim()); Object.assign(SY, JSON.parse(fs.readFileSync(tmp + '.out.json', 'utf8'))); }
  catch (e) { console.error('✗ synset.py', String(e.stderr || e.message).slice(-400)); } }
const formRe = w => inflRe(w); // CHỈ biến tố của từ (soát pilot 3: demography – câu chỉ có "demographers")
if (DRY) { console.log(JSON.stringify(items.slice(0, 3).map(x => ({ ...strip(x), tat: EXT[x.k], wk: KK[x.k] }))), stat); process.exit(0); }
// pilot 9: giám khảo B (họ khác – Llama CF) hay nghỉ 1 phút → 35/36 lô lxsrc bỏ qua. Chờ và hỏi lại CHỈ giám khảo B (vẫn bắt buộc khác họ A), tối đa 5 lần.
async function pairWait(req) { let { a, b } = await AI.judgePair(req);
  for (let i = 0; a && !b && i < 5; i++) { await new Promise(r => setTimeout(r, 70e3)); b = await AI.judge(req, { exclude: [a.fam] }); stat.pairWait = (stat.pairWait || 0) + 1; }
  // ĐỒNG THUẬN 3 GIÁM KHẢO (chủ 27/10, soát pilot 2: ~9/50 sai qua 2 giám khảo): C = họ thứ ba (mistral/qwen trên kho CF), lời nhắn soát đối nghịch như B.
  // Thiếu C = bỏ qua trung tính (hạ tầng, lượt sau làm lại) – không bao giờ nhận với 2 giám khảo.
  let c = null; if (a && b) { c = await AI.judge(req, { chain: ['groq', 'gem', 'cf2'], slot: 'C', exclude: [a.fam, b.fam], excludeModels: [a.model, b.model] }); if (!c) stat.judgeCMiss = (stat.judgeCMiss || 0) + 1; }
  return { a, b, c }; }
const D = {}, S = {}, X = {}, T = {}, JA = {}, JB = {}, JC = {}; let mGen = '', mA = '', mB = ''; const GM = {};
// 1. định nghĩa: viết lại gloss
await pmap(chunks(items.filter(locked), 10), 8, async ch => { const r = await call('lxdef', ch.map(strip)); for (const x of ch) callOk.set(x.k, !!r); if (r) { mGen = r.model; for (const x of ch) if (r.out[x.k]) { D[x.k] = r.out[x.k]; GM[x.k] = r.model; } } });
// 2. ứng viên người viết + giám khảo nguồn (2 họ)
for (const x of items) { const k = KK[x.k] || {}, re = formRe(x.w);
  const GW = CW(x.gloss + ' ' + x.lemmas.join(' ')), WK = x.wk ? String(x.wk).slice(0, 140) : '', wk = (k.exs || []).filter(e => re.test(e.t) && ((WK && e.g === WK) || ov(CW(e.g), GW) >= 1)).sort((p, q) => (q.g === WK) - (p.g === WK)).slice(0, 4).map(e => ({ t: e.t, src: 'wiktionary' })), tt = ((EXT[x.k] || {}).ex || []).map(e => ({ t: e.t, src: exSrc(e.id) + ':' + e.id }));
  // 31/10 (phễu 600: thiếu 2 câu người viết 230): câu Wiktionary của ĐÚNG nghĩa khoá (e._wk = gloss Wiktionary 3 giám khảo đã xác nhận) đứng đầu – trước chỉ nhận khi gloss trùng từ với WordNet
  const wx = ((SY[x.k] || {}).wx || []).filter(t => re.test(t)).map(t => ({ t, src: 'wordnet:' + x._c.syn })); // ví dụ của CHÍNH synset (lớp L2)
  // ví dụ WordNet xếp CUỐI (soát pilot 3: moonlight "…the smuggler's enemy", despair – câu châm ngôn/trích dẫn)
  x._cand = [...tt.slice(0, 10 - wk.length - wx.length), ...wk, ...wx]; x._cols = [...new Set([...(x._c.comp || []), ...((EXT[x.k] || {}).col || [])])].slice(0, 8); x._trg = k.trg || []; }
const live = items.filter(x => D[x.k] && D[x.k].keep !== false && D[x.k].def);
stat.defNo = {};
async function srcPass(list) {
await pmap(chunks(list, 10), 6, async ch => {
  const req = { mode: 'lxsrc', items: ch.map(x => ({ k: x.k, w: x.w, pos: x.pos, gloss: x.gloss, ...(x.wk ? { wk: x.wk } : {}), lemmas: x.lemmas, def: D[x.k].def, cand: x._cand.map(c => c.t), cols: x._cols, ts: x._trg.map(g => g.g) })) };
  const { a, b, c } = await pairWait(req);
  if (!a || !b || !c) return; for (const x of ch) if (a.out[x.k] && b.out[x.k] && c.out[x.k]) { S[x.k] = { a: a.out[x.k], b: b.out[x.k], c: c.out[x.k] }; for (const j of [a, b, c]) if (j.out[x.k].def !== 'same') stat.defNo[j.model] = (stat.defNo[j.model] || 0) + 1; } }); // defNo: giám khảo nào chê def (chẩn đoán)
for (const x of list) { const s = S[x.k]; if (!s) continue;
  // câu cả 3 giám khảo nguồn chọn → ỨNG VIÊN; chọn 2 câu SAU trắc nghiệm nghĩa (pickEx): WordNet trước, rồi ngắn nhất, không trùng ý
  const A = new Set(idx(s.a.ex)), exAll = x._cand.filter((c, i) => A.has(i) && idx(s.b.ex).includes(i) && idx(s.c.ex).includes(i));
  const col = (Array.isArray(s.a.col) ? s.a.col : []).filter(c => x._cols.includes(c) && (s.b.col || []).includes(c) && (s.c.col || []).includes(c)).slice(0, 3);
  // bảng dịch Wiktionary CHỈ khi khớp nghĩa CHẮC CHẮN (chủ 27/10): cả 3 giám khảo cùng chỉ số + nhãn bảng chung ≥ 1 từ nội dung với gloss/def/lemma
  // (soát pilot 2: idol "representation of anything revered" → vi "thần tượng" cho nghĩa TƯỢNG thờ). Không chắc → không dùng bảng, ngôn ngữ đó do lxtr + 3 giám khảo.
  const ti = Number(s.a.ts), same3 = Number.isInteger(ti) && ti >= 0 && ti === Number(s.b.ts) && ti === Number(s.c.ts);
  const lab = same3 && x._trg[ti] ? x._trg[ti].g : '', labOk = lab && ov(CW(lab), CW(x.gloss + ' ' + D[x.k].def + ' ' + x.lemmas.join(' '))) >= 1;
  // bảng MƠ HỒ (lớp D1, pilot 31/10 razor pt "navalha": chọn bảng "shaving knife" trong khi gloss WordNet "edge tool used in shaving" khớp ngang "shaving instrument") → không dùng bảng
  const amb = labOk && trTableAmbiguous(x._trg.map(g => g.g), ti, x.gloss + ' ' + x.lemmas.join(' ')); if (amb) stat.tsAmbiguous = (stat.tsAmbiguous || 0) + 1;
  const grp = same3 && labOk && !amb ? x._trg[ti] : null; if (same3 && !labOk) stat.tsLabelReject = (stat.tsLabelReject || 0) + 1;
  X[x.k] = { defOk: s.a.def === 'same' && s.b.def === 'same' && s.c.def === 'same', defWhy: [s.a, s.b, s.c].filter(j => j.def !== 'same').map(j => j.f || 'changed').join(' / '), exAll, ex: [], col, tr: grp ? grp.tr : {}, tg: grp ? grp.g : '' }; }
}
const idx = v => (Array.isArray(v) ? v : []).map(Number).filter(Number.isInteger);
const cov = { def: { wordnet: 0 }, ex: { wordnet: 0, tatoeba: 0, simplewiki: 0, commonvoice: 0, wikivoyage: 0, wikinews: 0, wikibooks: 0, wiktionary: 0, ai: 0 }, tr: { wiktionary: 0, ai: 0 }, vi: { wiktionary: 0, ai: 0 }, col: { src: 0, none: 0 }, syn: { wordnet: 0, none: 0 }, cefr: {} };
await srcPass(live);
// def bị giám khảo bác → viết lại 1 lần theo lý do (gần chữ gloss hơn) rồi chấm lại; vẫn bác → hàng duyệt
// + định nghĩa sai hình từ loại (defPosOk – pilot 11 purple#adj "a colour…") hoặc sai ngữ pháp (defGrammarBad – soát 31/10 resuscitate/orphan) cũng viết lại 1 lần với lý do cụ thể
{ const posBad = x => !defPosOk(D[x.k].def, x.pos) || !!defGrammarBad(D[x.k].def), redo = live.filter(x => X[x.k] && (!X[x.k].defOk || posBad(x))); stat.defRedo = redo.length; stat.defPosRedo = redo.filter(posBad).length;
  await pmap(chunks(redo, 10), 8, async ch => { const r = await call('lxdef', ch.map(x => ({ ...strip(x), fix: [X[x.k].defOk ? '' : X[x.k].defWhy || 'meaning changed', !defPosOk(D[x.k].def, x.pos) ? DEF_POS_FIX[x.pos] : '', defGrammarBad(D[x.k].def)].filter(Boolean).join('; ') }))); if (r) for (const x of ch) { const o = r.out[x.k]; if (o && o.def && o.keep !== false) { D[x.k] = { ...D[x.k], def: o.def }; delete S[x.k]; delete X[x.k]; } } });
  await srcPass(redo.filter(x => !X[x.k])); stat.defRedoOk = redo.filter(x => X[x.k] && X[x.k].defOk).length; } // KHÔNG lấy nguyên gloss WordNet làm def (soát pilot 2 29/10: sulfur "tasteless odorless multivalent…" – thô, sai với người học)

// 3. "RA LÀ OK" (29/10) – mỗi trường nhận khi qua TRẮC NGHIỆM NGHĨA 3 giám khảo (wsd3) + nguồn độc lập:
//   vi (lớp L1): ≥ 2 nguồn trùng trong { Wiktionary (bảng khớp nghĩa ∪ vi cùng từ loại), lxtr (họ A), lxvi (họ khác) } – lib.mjs viAgreeSources
//   12 ngôn ngữ (lớp D1–D3): bảng Wiktionary ∩ lemma OMW của synset (8 ngôn ngữ có OMW), không khớp → lemma OMW; ngôn ngữ không có OMW → bảng + từ có thật (trcheck --exist) + hình từ loại
//   ví dụ (lớp L2): ứng viên giám khảo nguồn đã chọn → trắc nghiệm nghĩa; thiếu = hàng duyệt (KHÔNG ví dụ AI từ 29/10 – pilot 4), không lặp vô hạn
const okDef = live.filter(x => X[x.k] && X[x.k].defOk), VA = {}, VB = {}, VC = {}, FA = {}, AT = {};
// lxtr (họ A): vi + 12 ngôn ngữ – bản AI chỉ là NGUỒN KIỂM CHỨNG thứ hai (pilot 29/10: detriment ko 상해 lọt khi bảng Wiktionary là nguồn duy nhất), không bao giờ nguồn duy nhất
await pmap(chunks(okDef, 10), 8, async ch => { const r = await call('lxtr', ch.map(x => ({ k: x.k, w: x.w, pos: x.pos, gloss: x.gloss, lemmas: x.lemmas, def: D[x.k].def, ex: X[x.k].exAll.slice(0, 2).map(e => e.t), need: ['vi', ...LANGS] })));
  if (r) for (const x of ch) { const o = r.out[x.k] || {}; AT[x.k] = o; if (typeof o.vi === 'string' && o.vi.trim()) { VA[x.k] = o.vi.trim(); FA[x.k] = r.fam || familyOf(r.model); } } });
// lxvi: HAI họ khác (llama + mistral) – vi nhận khi ≥ 2 trong 4 nguồn trùng (Wiktionary · A · B · C)
const viReq = ch => ({ mode: 'lxvi', items: ch.map(x => ({ k: x.k, w: x.w, pos: x.pos, gloss: x.gloss, lemmas: x.lemmas, def: D[x.k].def })) });
await pmap(chunks(okDef, 10), 6, async ch => { const fa = ch.map(x => FA[x.k]).find(Boolean) || 'gpt-oss'; stat.calls += 2;
  /* B = Gemini (chủ 30/10: Gemini dịch vi), họ khác bản lxtr */ const b = await AI.judge(viReq(ch), { chain: ['gem', 'groq', 'cf2'], exclude: [fa] }), c = b && await AI.judge(viReq(ch), { chain: ['groq', 'gem', 'cf2'], slot: 'C', exclude: [fa, b.fam], excludeModels: [b.model] });
  for (const [slot, r, V] of [['b', b, VB], ['c', c, VC]]) if (r) { used.add(r.route + ':' + r.model); let got = 0; for (const x of ch) { const v = viAnswer(r.out[x.k]); if (v) { V[x.k] = v; got++; } }
    const S = (stat.viSlot ||= {}), m = (S[slot + ':' + r.model] ||= { items: 0, got: 0 }); m.items += ch.length; m.got += got; if (got < ch.length && !m.sample) m.sample = JSON.stringify(r.out).slice(0, 400); } });
const OMWL = ['ja', 'zh', 'th', 'id', 'fr', 'es', 'pt', 'ar'];
stat.vi = { agree: 0, none: 0 }; stat.tr = { 'wiktionary+omw+ai': 0, 'omw+ai': 0, 'wiktionary+ai': 0 };
const probe = {};
for (const x of okDef) { const P = {}, X1 = X[x.k], om = (SY[x.k] || {}).omw || {};
  X1.exAll.slice(0, 8).forEach((c, i) => { P['ex' + i] = c.t; });
  X1.viC = viAgreeSources({ wk: [...(X1.tr.vi || []), ...(VIW[x.k] || []).map(v => v.w)], wv: WV[x.k] || [], a: VA[x.k] || '', b: VB[x.k] || '', c: VC[x.k] || '', g: GP[x.k] || [] }).slice(0, 3); stat.vi[X1.viC.length ? 'agree' : 'none']++;
  X1.viC.forEach((c, i) => { P['vi' + i] = c.v; });
  // vi Wiktionary lẻ (để kiểm phương án sửa vi_fix của lxjudge – chỉ nhận vi_fix đã qua trắc nghiệm nghĩa)
  X1.viW = [...new Set((VIW[x.k] || []).map(v => viNorm(v.w)[0]).filter(v => v && !X1.viC.some(c => c.v === v)))].slice(0, 3); X1.viW.forEach((v, i) => { P['vw' + i] = v; });
  X1.trC = {};
  // HAI nguồn độc lập cho mỗi bản dịch (lib.mjs TR2): bảng Wiktionary ∩ OMW synset · OMW ∩ AI · Wiktionary ∩ AI; một nguồn = bỏ ngôn ngữ
  for (const l of LANGS) { const t = (X1.tr[l] || [])[0] || '', O = om[l] || [], ai = (AT[x.k] || {})[l] || '';
    // phương án = tương đương AI (thứ tự AI: thông dụng trước) ĐẦU TIÊN có trong nguồn người viết (bảng Wiktionary khớp nghĩa / lemma OMW của synset)
    const hit = String(ai).split(/\s*;\s*/).filter(Boolean).find(a => (t && trIn(l, a, t)) || trIn(l, a, O));
    if (hit) { const inW = !!t && trIn(l, hit, t), inO = trIn(l, hit, O); X1.trC[l] = { t: inW ? t : O.find(o => trIn(l, o, hit)), src: [inW && 'wiktionary', inO && 'omw', 'ai'].filter(Boolean).join('+') }; }
    if (X1.trC[l]) P['tr_' + l] = X1.trC[l].t; }
  probe[x.k] = P; }
const W1 = await wsd3(okDef.map(x => ({ k: x.k, w: x.w, pos: x.pos, senses: sensesTxt(x._c), probes: probe[x.k] })));
const bagOf = t => new Set(t.toLowerCase().match(/[a-z']+/g) || []), dup = (p, c) => { const b = bagOf(c.t), q = bagOf(p.t); return [...b].filter(y => q.has(y)).length / new Set([...b, ...q]).size >= 0.5; };
function pickEx(X1, cands) { for (const c of cands.filter(c => c.ok).sort((p, q) => (/^wordnet/.test(p.src) - /^wordnet/.test(q.src)) || p.t.split(' ').length - q.t.split(' ').length)) if (X1.ex.length < 2 && !X1.ex.some(p => dup(p, c))) X1.ex.push(c); }
for (const x of okDef) { const X1 = X[x.k], v = W1[x.k], L = lockIdx(x._c); if (!v) { X1.wsdInfra = true; continue; }
  X1.dbg = { lock: L, vi: X1.viC.map((c, i) => [c.v, [].concat(c.src).join('+'), v['vi' + i]]), vw: X1.viW.map((w, i) => [w, v['vw' + i]]), ex: X1.exAll.slice(0, 8).map((c, i) => [c.src, v['ex' + i]]) }; // tờ pilot: phiếu trắc nghiệm từng phương án (chẩn đoán trượt)
  const ok = id => { const r = wsdOk(v[id], L); if (r) stat.wsd.ok++; return r; };
  pickEx(X1, X1.exAll.slice(0, 8).map((c, i) => ({ ...c, ok: ok('ex' + i) })));
  const viOk = X1.viC.filter((c, i) => ok('vi' + i));
  X1.viOkSet = new Set([...viOk.map(c => c.v), ...X1.viW.filter((w, i) => ok('vw' + i))]);
  // vi chỉ AI (2 họ trùng, không Wiktionary): phải có trong từ điển tiếng Việt (Viet74K ∪ vi kho) – như cũ
  // vi PHẢI có nguồn người viết (Wiktionary) + ≥ 1 AI (soát pilot 2 29/10: vi chỉ AI đồng thuận – expel "trục xuất", congregate "tập trung" – sai nghĩa)
  const viAI = { a: VA[x.k] || '', b: VB[x.k] || '', c: VC[x.k] || '' }; X1.dbg.viAI = viAI;
  // AI họ khác phản bác (peel#v "gọt" 31/10 – wk + lxtr đồng ý, llama/mistral "bóc vỏ") → không nhận: ủng hộ phải NHIỀU HƠN phản bác (lib.mjs viContested)
  // 02/12 làn vi-AI3 (LX_VI_AI3=1, chủ duyệt: nghĩa vi thiếu nguồn người viết vào làn bổ sung bằng AI, KHÔNG hạ chuẩn): chỉ nhận khi CẢ 3 họ AI (a lxtr · b · c) trùng nhau + trắc nghiệm nghĩa 3/3 (viOk) + có trong từ điển tiếng Việt (VIOK) + không bị phản bác (viContested) – chặt hơn bản «≥ 2 họ trùng» từng sai (expel «trục xuất»)
  const AI3 = c => VI_AI3 && ['a', 'b', 'c'].every(s => c.src.includes(s)) && VIOK.has(viNorm(c.v)[0] || c.v.toLowerCase().normalize('NFC'));
  const HUM = c => c.src.includes('wk') || c.src.includes('wv') || AI3(c); // nguồn người viết: Wiktionary tiếng Anh (bảng dịch/vi) hoặc Wiktionary tiếng Việt
  const viKeep = viOk.filter(c => HUM(c) && !viContested(c, viAI)).sort((p, q) => q.src.length - p.src.length); // nhiều nguồn trùng nhất đứng đầu (soát pilot 3: cassette "hộp băng" trước "băng cát-sét")
  X1.m = {}; X1.trSrc = {}; X1.wsdTr = {};
  if (viKeep.length) { X1.m.vi = viKeep.map(c => c.v).join('; '); X1.trSrc.vi = viKeep[0].src.includes('wk') ? 'wiktionary' : viKeep[0].src.includes('wv') ? 'wiktionary-vi' : 'ai3'; X1.viSrc = viKeep[0].src; }
  else X1.viFail = viOk.some(HUM) ? 'dịch vi: phương án Wiktionary bị AI họ khác phản bác (ủng hộ ≤ phản bác)' : X1.viC.length ? 'dịch vi: không phương án nào qua trắc nghiệm nghĩa 3 giám khảo' : 'dịch vi: không có ≥ 2 nguồn độc lập trùng (Wiktionary / AI họ A / AI họ B)';
  for (const l of LANGS) if (X1.trC[l] && ok('tr_' + l)) { X1.m[l] = X1.trC[l].t; X1.trSrc[l] = X1.trC[l].src; X1.wsdTr[l] = true; stat.tr[X1.trC[l].src]++; } }
// ví dụ CHỈ từ nguồn người viết (Tatoeba / Wiktionary / WordNet) – soát pilot 4 (29/10): ví dụ AI chiếm 12/69 mục đạt nhưng gây 3/5 lỗi LÕI
// (coffin "onto the church altar", demography "demography reports", succulent dùng tính từ) dù đã qua trắc nghiệm nghĩa 3 giám khảo → thiếu 2 câu = hàng duyệt
const needEx = okDef.filter(x => !X[x.k].wsdInfra && X[x.k].ex.length < 2); stat.exShort = needEx.length;
for (const x of needEx) X[x.k].exFail = 'ví dụ: không đủ 2 câu NGƯỜI VIẾT đúng nghĩa khoá (Tatoeba/Wiktionary/WordNet, trắc nghiệm nghĩa 3 giám khảo)';
const ready = okDef.filter(x => !X[x.k].wsdInfra && X[x.k].ex.length === 2 && X[x.k].m.vi);
// CỔNG TỪ CÓ THẬT: lẫn ngôn ngữ (trcheck.py – pilot 11 pt "inyectar") cho mọi bản dịch + (lớp D2) bản dịch CHỈ có nguồn Wiktionary phải có trong kho tần suất
function trCheck(list, exist) { const tmp = (process.env.RUNNER_TEMP || process.env.TMPDIR || '/tmp') + '/lx-tr-' + process.pid, inp = {};
  for (const x of list) inp[x.k] = exist ? Object.fromEntries(Object.entries(X[x.k].m).filter(([l]) => !/omw/.test(X[x.k].trSrc[l] || '') && l !== 'vi')) : X[x.k].m; fs.writeFileSync(tmp + '.in.json', JSON.stringify(inp));
  try { console.log(execFileSync('python3', [fileURLToPath(new URL('trcheck.py', import.meta.url)), '--in', tmp + '.in.json', '--out', tmp + '.out.json', ...(exist ? ['--exist'] : [])], { encoding: 'utf8' }).trim()); return JSON.parse(fs.readFileSync(tmp + '.out.json', 'utf8')); }
  catch (e) { console.error('✗ trcheck.py', String(e.stderr || e.message).slice(-300)); return null; } }
{ const bad = trCheck(ready, false), bad2 = trCheck(ready, true);
  if (!bad || !bad2) { stat.trCheck = 'unavailable'; for (const x of ready) X[x.k].trBad = Object.fromEntries(LANGS.map(l => [l, ['trcheck.py lỗi']])); } // không kiểm được = KHÔNG nhận ngôn ngữ nào (an toàn)
  else { for (const x of ready) { const m = { ...(bad[x.k] || {}) }; for (const [l, w] of Object.entries(bad2[x.k] || {})) m[l] = [...(m[l] || []), ...w]; if (Object.keys(m).length) X[x.k].trBad = m; }
    stat.trBad = ready.filter(x => X[x.k].trBad).length; } }
for (const x of ready) T[x.k] = Object.fromEntries(LANGS.filter(l => X[x.k].m[l]).map(l => [l, X[x.k].m[l]])); // vi bắt buộc (lõi); 12 ngôn ngữ: có thì chấm, thiếu thì thôi
const G = Object.fromEntries(live.filter(x => X[x.k]).map(x => [x.k, { keep: true, pos: x.pos, def: D[x.k].def, ex: X[x.k].ex.map(e => e.t), col: X[x.k].col, syn: x._c.syns || [], vi: (X[x.k].m || {}).vi || '', note_vi: '', emoji: '', topic: D[x.k].topic || '' }]));
for (const x of items) if (D[x.k] && (D[x.k].keep === false || !D[x.k].def)) G[x.k] = { keep: false, why: D[x.k].why, def: '' };
const kept = items.filter(x => G[x.k] && G[x.k].keep !== false && G[x.k].def);
const viAlt = x => { const wk = VIW[x.k] || []; return wk.length && !viAgree(G[x.k].vi, wk) ? wk.map(v => v.w + (v.sense ? ' (' + v.sense + ')' : '')) : null; };
const forJudge = x => ({ k: x.k, w: x.w, pos: G[x.k].pos || x.pos, gloss: x.gloss, lemmas: x.lemmas, wnex: x.wnex, ...(viAlt(x) ? { vi_wikt: viAlt(x) } : {}), def: G[x.k].def, ex: G[x.k].ex, col: G[x.k].col, syn: G[x.k].syn, cefr: x._c.cefr, vi: G[x.k].vi, note_vi: '', tr: T[x.k] || {} });
const judged = kept.filter(x => T[x.k] && X[x.k] && X[x.k].defOk);
const JK = {}; // k → { a: '<họ>:<mô hình>', b }
await pmap(chunks(judged, 10), 6, async ch => {
  const { a, b, c } = await pairWait({ mode: 'lxjudge', items: ch.map(forJudge) });
  if (!a || !b || !c) return; // thiếu giám khảo khác họ (A, B hoặc C) → KHÔNG ghi điểm nào (bỏ qua trung tính)
  for (const x of ch) if (a.out[x.k] && b.out[x.k] && c.out[x.k]) { JA[x.k] = a.out[x.k]; JB[x.k] = b.out[x.k]; JC[x.k] = c.out[x.k]; JK[x.k] = { a: judgeKey(a.model), b: judgeKey(b.model), c: judgeKey(c.model) }; }
  mA = a.model; mB = b.model;
});

// ---- cổng + ghi
const PEND = `content/lexicon/expand/pending/${BATCH}.json`;
const pend = !WORDS && fs.existsSync(new URL(PEND, ROOT)) ? JSON.parse(rd(PEND)) : { id: BATCH, at: new Date().toISOString(), items: {} };
const queue = readQ();
const why = {}, gaps = new Set(), OUT = {}; // OUT: kết quả từng mục cho chế độ mẫu cố định (--words)
for (const x of items) {
  const g = G[x.k], c = x._c;
  const ent = g ? { w: x.w, pos: g.pos || x.pos, ipa: x._ipa.uk && ukStyle(x._ipa.uk), ipaUS: x._ipa.us, def: g.def || '', ex: g.ex || [], col: g.col || [], syn: g.syn || [], level: c.cefr, // CEFR: CEFR-J/Octanove → dải tần suất; AI KHÔNG đặt cấp (chỉ cờ lệch ở cổng)
     cefrF: c.cefrZ || c.cefr, cefrSrc: c.cefrSrc || 'freq', perLang: true, ...(X[x.k] && X[x.k].trBad ? { trBad: X[x.k].trBad } : {}), z: c.z, emoji: g.emoji || '', topic: g.topic || '', vi: g.vi || '', note_vi: g.note_vi || '', m: T[x.k] || {},
    src: { freq: 'wordfreq-3.1', sense: 'wordnet-3.0:' + c.syn, def: (D[x.k] || {}).src || 'wordnet-gloss+ai-simplify', defGen: GM[x.k] || mGen, ipaUS: CMU.has(x.w) ? 'cmudict' : 'wiktionary', ipaUK: x._ipa.ukSrc, cefr: c.cefrSrc || 'freq',
      ex: X[x.k] ? X[x.k].ex.map(e => e.src) : [], tr: X[x.k] ? X[x.k].trSrc || {} : {}, trSense: X[x.k] ? X[x.k].tg : '', col: g.col && g.col.length ? 'wordnet/tatoeba' : '', syn: g.syn && g.syn.length ? 'wordnet' : '',
      lic: 'WordNet 3.0 (Princeton licence) · Tatoeba CC BY 2.0 FR · Simple English Wikipedia CC BY-SA 4.0 · Common Voice en sentences CC0 · English Wikivoyage CC BY-SA 4.0 · English Wikinews CC BY 2.5/4.0 · English Wikibooks CC BY-SA 4.0 · English Wikiversity CC BY-SA 4.0 · English Wikipedia CC BY-SA 4.0 · Wiktionary en + vi CC BY-SA 4.0 · Wikidata CC0 (kaikki.org) · CMUdict BSD-2 · CEFR-J 1.5 / Octanove CC BY-SA 4.0 · wordfreq CC BY-SA 4.0' }, qa: {} } : null;
  if (ent && X[x.k] && !X[x.k].defOk) ent.defChanged = X[x.k].defWhy || 'changed';
  if (ent) { ent.senseLock = c._lock || false; ent.src.senseLock = c._lock || ''; }
  if (ent && g.pos && g.pos !== x.pos) ent.posDrift = g.pos; // khóa nghĩa: từ loại cố định theo nghĩa WordNet đã chọn
  if (ent && x._ipa.posBad) ent.ipaPos = false; // heteronym: không có IPA Anh khớp từ loại
  if (ent && JK[x.k]) { const a = JA[x.k], b = JB[x.k], c = JC[x.k], J3 = [a, b, c];
    ent.qa = { n: 3, j: { ...(a ? { [JK[x.k].a]: +a.s } : {}), ...(b ? { [JK[x.k].b]: +b.s } : {}), ...(c ? { [JK[x.k].c]: +c.s } : {}) }, f: J3.map(j => j && j.f).filter(Boolean), tr: {}, bt: null };
    for (const l of LANGS) ent.qa.tr[l] = J3.map(j => j && j.tr && +j.tr[l]).filter(Number.isFinite);
    ent.qa.btw = Object.fromEntries(LANGS.map(l => [l, J3.map(j => j && j.bt && j.bt[l]).filter(Boolean)]));
    { ent.qa.viBtw = J3.map(j => j && typeof j.bt_vi === 'string' && j.bt_vi.trim()).filter(Boolean); ent.qa.viLem = x.lemmas || []; } // cổng dịch ngược vi (lib.mjs viBtOk) – mọi nguồn vi (AI lấp + Wiktionary)
    // khóa nghĩa · CEFR độc lập · cờ phiên âm/khác từ loại · vi đối chiếu Wiktionary (lib.mjs gateEntry)
    ent.qa.sense = J3.map(j => j && (j.sense === true || /^\s*yes/i.test(String(j.sense))) ? 'yes' : String((j && j.sense) ?? 'missing').toLowerCase());
    ent.qa.cefrJ = J3.map(j => String((j && j.cefr) || '').toUpperCase());
    ent.qa.bad = {}; for (const j of J3) for (const [l, v] of Object.entries((j && j.bad) || {})) if (LANGS.includes(l) && /translit|pos/.test(v)) ent.qa.bad[l] = String(v);
    if (viAlt(x)) { const vv = J3.map(j => String((j && j.vi) || 'unsure').toLowerCase()), fx = J3.map(j => String((j && j.vi_fix) || '').trim()), wk = (VIW[x.k] || []).map(v => v.w);
      ent.qa.vi = vv; ent.qa.viWikt = wk; // sửa theo Wiktionary CHỈ khi phương án đó đã qua trắc nghiệm nghĩa (idol "thần tượng" – 29/10)
      if (vv.every(v => v === 'alt') && fx[0] && wk.includes(fx[0]) && fx.every(f => f === fx[0] || wk.includes(f)) && fx.every(f => !wk.includes(f) || (X[x.k].viOkSet || new Set()).has(viNorm(f)[0]))) { ent.qa.viGen = ent.vi; ent.vi = [...new Set(fx.filter(f => wk.includes(f)))].join('; '); ent.qa.vi = vv.map(() => 'fixed'); } } }
  if (ent && JK[x.k] && X[x.k]) { /* trắc nghiệm nghĩa: chỉ trường đã qua mới vào mục (lib.mjs gateEntry kiểm lại) */ ent.qa.wsd = { ex: (X[x.k].ex || []).map(() => true), vi: !!(X[x.k].m && X[x.k].m.vi), tr: X[x.k].wsdTr || {} }; ent.qa.viSrc = X[x.k].viSrc || []; }
  // khoá nghĩa / ví dụ / vi không qua trắc nghiệm nghĩa = lỗi NỘI DUNG → hàng duyệt (không bỏ qua hạ tầng – trước 29/10 mục thiếu ví dụ bị chọn lại mãi)
  { const cf = c._lock === false ? ['nghĩa: không khoá được nghĩa thông dụng (nghĩa 1 Wiktionary ↔ WordNet, 3 giám khảo' + (c._lockVotes ? ' ' + JSON.stringify(c._lockVotes) : '') + ')']
      : X[x.k] && !X[x.k].wsdInfra ? [X[x.k].exFail, X[x.k].viFail].filter(Boolean) : [];
    if (cf.length && c._lock !== null) { why[cf[0].split(':')[0]] = (why[cf[0].split(':')[0]] || 0) + 1; OUT[x.k] = { pass: false, why: cf, ...(X[x.k] && X[x.k].dbg ? { dbg: X[x.k].dbg } : {}) };
      if (!WORDS) { queue.items = queue.items.filter(q => !(q.src === 'lexicon-expand' && q.id === x.k)); queue.items.push({ src: 'lexicon-expand', id: x.k, batch: BATCH, why: cf, at: new Date().toISOString().slice(0, 10), ...(ent ? { data: ent } : {}) }); }
      continue; } }
  if (c._lock === null || (X[x.k] && X[x.k].wsdInfra)) { why.infra = (why.infra || 0) + 1; continue; } // trắc nghiệm nghĩa thiếu giám khảo = hạ tầng
  if (ent) ent.tp = assignTopics(ent); // chủ đề: miền → chủ đề → tiểu chủ đề (content/lexicon/topics.json)
  // hạ tầng (không sinh được / không dịch được / thiếu 2 giám khảo) ≠ lỗi nội dung → bỏ qua, lượt sau làm lại
  if (ent && ent.defChanged) { /* nội dung: viết lại đổi nghĩa → cổng */ } else if ((ent && g.keep !== false && g.def && (!T[x.k] || !JK[x.k] || ent.ex.length !== 2)) || !g) { // !g: gọi lỗi HOẶC mô hình bỏ sót mục → lượt sau làm lại (không đốt từ vào hàng duyệt)
    why.infra = (why.infra || 0) + 1; continue; }
  // IPA khớp nguồn (chủ 28/10, pilot 20261028 uninteresting US /əˈnɪntrəstɪŋ/): lệch → sửa theo Britfone/CMU (1 phương án) hoặc trượt 'ipa: lệch Britfone/CMU …'
  if (ent) { const c = checkEntry(ent, REFS);
    if (c.fix.length) { ent.ipa = c.ipa; ent.ipaUS = c.ipaUS; ent.src.ipaFix = c.fix; if (c.fix.some(f => /ukToUs/.test(f))) ent.src.ipaUS = 'ukToUs'; stat.ipaFix = (stat.ipaFix || 0) + 1; }
    if (c.bad.length) { ent.ipaBad = c.bad; stat.ipaBad = (stat.ipaBad || 0) + 1; } }
  const r = gateEntry(ent, { keep: g ? g.keep !== false : null, keepWhy: g && g.why });
  OUT[x.k] = { pass: !!r.ok, why: r.why || [], ...(ent ? { ent } : {}), ...(X[x.k] && X[x.k].dbg ? { dbg: X[x.k].dbg } : {}) }; // dbg cả mục ĐẠT (tờ soát: nguồn vi từng AI)
  if (hasGap(r)) { why.gap = (why.gap || 0) + 1; gaps.add(x.k); continue; } // có lỗ dữ liệu nguồn (thiếu IPA…, kể cả kèm lỗi nội dung – vd. 20261027-pilot) → không vào hàng duyệt, lượt sau sinh lại
  if (r.ok) { ent.qa.bt = r.bt; delete ent.qa.btw; /* GIỮ qa.viLem: bằng chứng viBtOk – xoá thì mục đã đạt trượt khi cổng lại (descend#v 31/10: "go down" là lemma WordNet) */ if (r.drop) { for (const l of Object.keys(r.drop)) delete ent.m[l]; ent.qa.trDrop = r.drop; ent.qa.trKeep = r.keep.filter(l => ent.m[l]); delete ent.perLang; } pend.items[x.k] = ent; }
  else if (!queueable(r, callOk.get(x.k))) { why.infra = (why.infra || 0) + 1; }
  else if (WORDS) why[r.why[0].split(':')[0]] = (why[r.why[0].split(':')[0]] || 0) + 1;
  else { why[r.why[0].split(':')[0]] = (why[r.why[0].split(':')[0]] || 0) + 1; queue.items = queue.items.filter(q => !(q.src === 'lexicon-expand' && q.id === x.k)); queue.items.push({ src: 'lexicon-expand', id: x.k, batch: BATCH, why: r.why.slice(0, 4), at: new Date().toISOString().slice(0, 10), ...(ent ? { data: ent } : {}) }); }
}
// lưới cuối: KHÔNG bao giờ ghi IPA lệch vào lô chờ (kể cả mục cũ của cùng lô) – cùng kiểm với promote.mjs
for (const [k, e] of Object.entries(pend.items)) { const c = checkEntry(e, REFS); if (c.bad.length || c.fix.length) { console.error(`✗ ${k}: IPA lệch nguồn – bỏ khỏi lô (${[...c.fix, ...c.bad].join(' · ')})`); delete pend.items[k]; if (OUT[k]) OUT[k] = { ...OUT[k], pass: false, why: ['ipa: lệch Britfone/CMU (lưới cuối)'] }; stat.ipaDrop = (stat.ipaDrop || 0) + 1; } }
// lưới cuối 2: dạng LƯU phải qua lại cổng y như test/promote (descend#v 31/10: bỏ trường bằng chứng → mục đạt trượt khi cổng lại) – trượt → hàng duyệt
for (const [k, e] of Object.entries(pend.items)) { const r2 = gateEntry(e); if (r2.ok) continue; console.error(`✗ ${k}: dạng lưu trượt cổng – bỏ khỏi lô (${r2.why.join(' · ')})`); delete pend.items[k];
  if (OUT[k]) OUT[k] = { ...OUT[k], pass: false, why: r2.why }; stat.storeDrop = (stat.storeDrop || 0) + 1;
  if (!WORDS) { queue.items = queue.items.filter(q => !(q.src === 'lexicon-expand' && q.id === k)); queue.items.push({ src: 'lexicon-expand', id: k, batch: BATCH, why: ['dạng lưu trượt cổng: ' + r2.why[0]].concat(r2.why.slice(1, 4)), at: new Date().toISOString().slice(0, 10), data: e }); } }
pend.n = Object.keys(pend.items).length;
if (WORDS) { fs.mkdirSync(new URL('reports/', ROOT), { recursive: true }); wr('reports/pilot-hard-out.json', JSON.stringify({ batch: BATCH, at: new Date().toISOString(), words: WORDS, items: OUT })); }
else { fs.mkdirSync(new URL('content/lexicon/expand/pending/', ROOT), { recursive: true });
if (pend.n) wr(PEND, JSON.stringify(pend, null, 0).replace(/,"(?=[^"]+#(n|v|adj|adv)":)/g, ',\n"') + '\n');
writeQ(queue);
{ const settled = new Set([...Object.keys(pend.items), ...queue.items.filter(q => q.src === 'lexicon-expand').map(q => q.id)]); // chỉ bỏ khỏi retry khi ĐÃ đạt hoặc vào hàng duyệt (hạ tầng hỏng → giữ; run 40080132264 xóa nhầm)
  retry.items = [...new Set([...retry.items.filter(k => !settled.has(k)), ...gaps])].sort();
  fs.mkdirSync(new URL('content/lexicon/expand/retry/', ROOT), { recursive: true }); wr(RETRY, JSON.stringify(retry, null, 1) + '\n'); } }
// độ phủ theo trường: nguồn người viết vs AI (mục ĐẠT của lượt này)
for (const x of items) { const e = pend.items[x.k]; if (!e || !e.src || !e.src.ex) continue; cov.def.wordnet++;
  for (const s of e.src.ex) cov.ex[s.split(':')[0]] = (cov.ex[s.split(':')[0]] || 0) + 1;
  for (const l of LANGS) { const t = (e.src.tr || {})[l]; if (t && e.m[l]) cov.tr[t] = (cov.tr[t] || 0) + 1; else cov.tr.none = (cov.tr.none || 0) + 1; } { const v = (e.src.tr || {}).vi; cov.vi[v === 'wiktionary' || v === 'wiktionary-vi' ? v : 'ai'] = (cov.vi[v === 'wiktionary' || v === 'wiktionary-vi' ? v : 'ai'] || 0) + 1; }
  cov.col[e.col.length ? 'src' : 'none']++; cov.syn[e.syn.length ? 'wordnet' : 'none']++; cov.cefr[e.cefrSrc] = (cov.cefr[e.cefrSrc] || 0) + 1; }
// pass = mục đạt CỦA LƯỢT NÀY (31/10: trước đếm cả lô ngày cộng dồn → yield ảo 0,59 khi lượt thật 14/600, cầu dao "< ½ pilot" không bao giờ ngắt); batchPass = cả lô
const sec = (Date.now() - t0) / 1000, batchPass = Object.keys(pend.items).length, pass = items.filter(x => pend.items[x.k] && OUT[x.k] && OUT[x.k].pass).length;
const ys = yieldSplit(items.map(x => ({ retry: !!x._c._retry, pass: !!(pend.items[x.k] && OUT[x.k] && OUT[x.k].pass), judged: !!OUT[x.k] && !gaps.has(x.k) })));
const rep = { batch: BATCH, n: items.length, pass, batchPass, yieldFresh: ys.fresh.yield, nFresh: ys.fresh.judged, passFresh: ys.fresh.pass, yieldRetry: ys.retry.yield, nRetry: ys.retry.judged, passRetry: ys.retry.pass, retryWait: stat.retryWait || 0, exShort: stat.exShort || 0, yield: +(pass / Math.max(1, items.length - (why.infra || 0) - (why.gap || 0))).toFixed(3), lock: stat.lock, resense: stat.resense, defNo: stat.defNo, defRedo: stat.defRedo, defRedoOk: stat.defRedoOk, wsd: stat.wsd, vi: stat.vi, tr: stat.tr, trBad: stat.trBad || 0, cov, tatoeba: items.filter(x => ((EXT[x.k] || {}).ex || []).length >= 2).length, pre: stat.pre || null, viSlot: stat.viSlot || null, review: items.length - pass - (why.infra || 0) - (why.gap || 0), skipped: why.infra || 0, gap: why.gap || 0, pool: stat.pool || 'ok', why, calls: stat.calls, fail: stat.fail, retry: stat.retry || 0, ukMiss: stat.ukMiss, ukEspeak: stat.ukEspeak || 0, ipaFix: stat.ipaFix || 0, ipaBad: stat.ipaBad || 0, ipaDrop: stat.ipaDrop || 0, sec: Math.round(sec), perHour: Math.round(items.length / sec * 3600), models: { gen: mGen, a: mA, b: mB }, ai: { routes: [...used], ...AI.stats() }, topics: buildTopicSets(Object.entries(pend.items).map(([k, e]) => ({ k, e })), TAX()).stats };
AI.report('lexicon-expand'); fs.mkdirSync(new URL('reports/', ROOT), { recursive: true }); wr('reports/lexicon-expand.json', JSON.stringify(rep, null, 1));
if (!WORDS && !DRY) { fs.mkdirSync(new URL('content/lexicon/expand/last-run/', ROOT), { recursive: true }); wr(`content/lexicon/expand/last-run/s${SI}.json`, JSON.stringify({ n: rep.n, retry: retry.items.length, run: process.env.GITHUB_RUN_ID || '', at: new Date().toISOString() }) + '\n'); } // ci-filler (left.mjs) không thuê runner khi lượt gần nhất gần rỗng
console.log('✓ lexicon-expand ' + JSON.stringify(rep));
// kho AI cạn hoàn toàn (mọi mục bỏ qua hạ tầng, không mục nào vào hàng duyệt) = KHÔNG phải lỗi: lịch 3 giờ thử lại (27/10 – kho CF cửa sổ 24 giờ trượt)
if (!pass && (why.infra || 0) >= items.length && items.length) { console.log('::warning::lexicon-expand: kho AI cạn (' + (why.infra || 0) + '/' + items.length + ' bỏ qua hạ tầng) – lượt sau thử lại'); process.exit(0); }
if (quotaDry(stat, pass)) { console.log(`::warning::lexicon-expand: hết hạn mức AI (${stat.fail}/${stat.calls} lệnh gọi thất bại – mọi tuyến 429/từ chối) – lượt sau thử lại, không tính lỗi`); process.exit(0); }
if (!WORDS && !PILOT && thinPool(items.length, why.infra, pass)) { console.log(`::notice::lexicon-expand: hết ứng viên đủ nguồn – còn ${items.length} mục (< ${MIN_SAMPLE}), 0 đạt, chưa đủ mẫu để kết luận; chuỗi tự dừng, cầu dao giữ nguyên`); process.exit(0); }
if (!pass) { console.error('✗ lexicon-expand: 0 mục đạt' + (stat.pool ? ' – mọi tuyến AI hỏng/hết hạn mức (xem Quản trị › Khóa API › Sức chứa)' : '')); process.exit(1); }
