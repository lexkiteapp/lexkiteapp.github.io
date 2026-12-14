// AI pool chung cho MỌI việc nền (lexicon-expand, explain, script-bank, vocab-img judge, content-qa) – docs/API-KEYS.md §8.
// Một client, không phụ thuộc nhà cung cấp: chuỗi dự phòng theo thứ tự cho từng loại việc (soạn / chấm), 2 giám khảo khác HỌ mô hình,
// nghỉ (cooldown) theo TỪNG (tuyến, mô hình) – 429/403 của một mô hình không bao giờ làm cả tuyến/khóa nghỉ –, ngân sách theo điều phối,
// nhật ký "ai đã trả lời", và bỏ qua trung tính khi mọi tuyến đều hỏng (trả null → việc KHÔNG xuất nội dung chưa chấm, lượt sau làm lại).
//
// Tuyến (theo thứ tự ưu tiên mặc định):
//   gc-cf     GrabCast provider=cloudflare: @cf/openai/gpt-oss-120b · @cf/meta/llama-3.3-70b-instruct-fp8-fast
//             25/10: TẮT mặc định – neuron bể CF GrabCast (~70 tài khoản × 10k/ngày, về 0 lúc 00:00 UTC) dành cho ẢNH; văn bản CF làm cạn bể và chặn lượt ảnh.
//             Chỉ bật khi AI_POOL_CF_TEXT=1 (dự phòng cuối chuỗi).
//   cf2       Workers AI kho CF_POOL (xoay vòng, 4006 → tài khoản kế) + TÀI KHOẢN 2 (CF_AI_TOKEN_2 + CF_ACCOUNT_2); neuron = phần cấp LEASE_AI_B_NEURONS
//   gc-vision GrabCast /api/owner-ai/vision (CF Llama 4 Scout) cho giám khảo ảnh
// Workers AI TÀI KHOẢN CHÍNH bị CẤM cho việc nền: không có tuyến nào tới nó (test ai-pool khẳng định).
// Lời nhắn (prompt) có MỘT nguồn: functions/api/_lexprompt.js build() (dựng tại chỗ, không qua mạng). 14/12/2026: Gemini + Groq đã bỏ hẳn – chỉ còn Workers AI.
import fs from 'fs';
import { poolAccounts } from './cf-pool.mjs';

// ---------- mô hình: họ + hạng (chất lượng) ----------
// L = soạn + chấm · M = CHỈ chấm · S = cấm (quá nhỏ). Mô hình lạ = S (phải thêm vào đây sau khi đo).
const TIERS = [
  [/gpt-oss-120b/i, 'gpt-oss', 'L'],
  [/gpt-oss-20b/i, 'gpt-oss', 'M'],
  [/llama-3\.3-70b|llama-4-maverick/i, 'llama', 'L'],
  [/llama-4-scout|llama-3\.2-(90|11)b-vision/i, 'llama', 'M'],
  [/llama/i, 'llama', 'S'],
  [/qwen3-235b|qwen3-coder-480b/i, 'qwen', 'L'],
  [/qwen3-32b|qwq-32b|qwen2\.5-72b|qwen3\.\d+-(2[4-9]|[3-9]\d|1\d\d)b/i, 'qwen', 'M'], // 30/10 Groq chỉ còn qwen3.8-27b (họ thứ ba cho giám khảo C)
  [/qwen/i, 'qwen', 'S'],
  [/kimi-k2/i, 'kimi', 'L'],
  [/mistral-small-3|mistral-large/i, 'mistral', 'M'],
  // DI SẢN (14/12/2026 Gemini bỏ hẳn: không tuyến nào còn sinh ra các mô hình này). Giữ để phiếu chấm đã lưu (qa.j 'gemini:…' / 'gemma:…' trong content/) vẫn được
  // content-qa/lib.mjs agree() nhận là giám khảo đủ chuẩn – xoá dòng là hàng nghìn mục đã đạt cổng bị coi "giám khảo lạ" và rớt lại hàng duyệt.
  [/gemini-[\d.]+-flash-lite/i, 'gemini', 'M'],
  [/gemini-[\d.]+(-flash|-pro)|gemini-3-flash-preview/i, 'gemini', 'L'],
  [/gemma-3-27b/i, 'gemma', 'M'],
  [/gemma/i, 'gemma', 'S'],
  [/^gemini(:|$)/i, 'gemini', 'M'],
];
export function modelInfo(model) {
  const m = String(model || '');
  for (const [re, fam, tier] of TIERS) if (re.test(m)) return { fam, tier };
  return { fam: 'other', tier: 'S' };
}
export const familyOf = m => modelInfo(m).fam;
/** khóa giám khảo chuẩn cho qa.j: '<họ>:<mô hình>' */
export const judgeKey = m => familyOf(m) + ':' + String(m || '?').replace(/^@cf\/[^/]+\//, '').replace(/^@cf\//, '');

// ---------- loại việc + danh sách mô hình đủ tốt ----------
// kind gen = soạn nội dung (chỉ hạng L, trừ mô hình đã đo là kém cho việc đó) · judge = chấm (L hoặc M).
// Đo 22/10: Llama 3.3 70B soạn lời giải sai ~13/30 → cấm soạn xgen/xtr. 24/10: Llama 70B bỏ trống ja/th/hi/ar khi dịch 13 ngôn ngữ → cấm lxtr.
export const TASKS = {
  lxgen: { kind: 'gen', deny: [] },
  lxtr: { kind: 'gen', deny: ['llama'] },
  lxdef: { kind: 'gen', deny: ['llama'] }, // source-first 24/10: viết lại gloss WordNet (cấm đổi nghĩa)
  lxex: { kind: 'gen', deny: ['llama'] },  // ví dụ AI CHỈ khi không có câu người viết
  lxsrc: { kind: 'judge', deny: [] },
  lxwsd: { kind: 'judge', deny: [] },      // trắc nghiệm nghĩa (29/10): mỗi câu/vi/bản dịch → số nghĩa WordNet, 3 giám khảo phải cùng chọn nghĩa khoá
  lxvi: { kind: 'judge', deny: [] },       // nguồn vi thứ hai (họ khác lxtr) – vi chỉ nhận khi ≥ 2 nguồn độc lập trùng      // giám khảo nguồn: def ≡ gloss, câu nào đúng nghĩa, bảng dịch nào khớp
  xgen: { kind: 'gen', deny: ['llama'] },
  xtr: { kind: 'gen', deny: ['llama'] },
  vgen: { kind: 'gen', deny: [] },
  translate: { kind: 'gen', deny: ['llama'] },
  lxjudge: { kind: 'judge', deny: [] },
  lxaudit: { kind: 'judge', deny: [] },  // soát mẫu lô chờ trước khi xuất (scripts/lexicon/expand/audit.mjs, 31/10) – prompt cục bộ
  xjudge: { kind: 'judge', deny: [] },
  vjudge: { kind: 'judge', deny: [] },
  judge: { kind: 'judge', deny: [] },
  vision: { kind: 'judge', deny: [] },
  vscene: { kind: 'gen', deny: [] },
  cfgen: { kind: 'gen', deny: ['llama'] },   // xưởng nội dung (scripts/factory/lib.mjs – prompt cục bộ theo kind): soạn
  cfjudge: { kind: 'judge', deny: [] },      // xưởng: 2 giám khảo (judgePair)
  cfaudit: { kind: 'judge', deny: [] },
  nsback: { kind: 'judge', deny: [] },       // O5 native-score (scripts/i18n-native-score.mjs – prompt cục bộ): giám khảo A dịch ngược L1 → en
  nsjudge: { kind: 'judge', deny: [] },      // O5: giám khảo B khác họ chấm 1–5 (nghĩa khớp en gốc + tự nhiên)
  nsgen: { kind: 'gen', deny: ['llama'] },   // O5 --fix: viết lại L1 thẳng từ en gốc (Llama bỏ trống ja/th/hi/ar – đo 24/10)      // xưởng: soát mẫu lô ≥ 5 % (giám khảo thứ ba khác mô hình) // thẻ cảnh ảnh minh hoạ (scripts/vocab-img/scene.mjs – prompt cục bộ, không qua /api/lexai)
};
export function allowed(mode, model) {
  const t = TASKS[mode]; if (!t) return false;
  const { fam, tier } = modelInfo(model);
  if (tier === 'S' || t.deny.includes(fam)) return false;
  return t.kind === 'judge' ? true : tier === 'L';
}

// ---------- chuỗi theo loại việc ----------
// 14/12/2026: Groq + Gemini đã bỏ hẳn → mọi chuỗi chỉ còn Workers AI (cf2); 2 giám khảo khác HỌ (gpt-oss / llama / mistral / qwen) trong cùng kho, B với LỜI NHẮN KHÁC
// (người soát thứ hai, tìm lỗi trước – JUDGE_B_SYS). Cùng họ gpt-oss chỉ được phép cho cặp 120b + 20b (SAME_FAM_PAIR, docs/CONTENT-QA.md §2 lớp 3).
// gc-cf luôn ở CUỐI và chỉ sống khi AI_POOL_CF_TEXT=1; cf2 = Workers AI kho CF_POOL.
// đứng ĐẦU mọi chuỗi văn bản → văn bản không còn ăn neuron CF của ảnh; chỉ sống khi việc có secret (env) – việc khác giữ nguyên chuỗi cũ.
export const CHAINS = {
  // 25/11: GrabCast (gc-*) dùng chung ngân sách DB với ĐĂNG BÀI (503 db_budget_guard dừng cả 15 FB + IG + TikTok) → việc nền thử Workers AI kho CF_POOL (cf2) TRƯỚC, GrabCast chỉ là dự phòng sau
  gen: ['cf2', 'gc-cf'],
  judgeA: ['cf2', 'gc-cf'],
  judgeB: ['cf2', 'gc-cf'], // khác MÔ HÌNH của A; khác họ trừ cặp gpt-oss 120b/20b
  vision: ['gc-vision', 'cf2-vision'],
};
/** văn bản Cloudflare qua GrabCast (bể neuron ảnh) – TẮT trừ khi AI_POOL_CF_TEXT=1 */
export const cfTextOn = (env = process.env) => /^(1|true|yes|on)$/i.test(String(env.AI_POOL_CF_TEXT || ''));
/** họ được phép làm CẢ hai giám khảo khi khác mô hình + khác lời nhắn: chỉ gpt-oss 120b + 20b (Groq) */
export const SAME_FAM_PAIR = { 'gpt-oss': ['gpt-oss-120b', 'gpt-oss-20b'] };
const bareModel = m => String(m || '').replace(/^.*\//, '');
/** hai giám khảo cùng họ có hợp lệ không (cặp đã khai, khác mô hình) */
export function sameFamOk(m1, m2) { const f = familyOf(m1), ok = SAME_FAM_PAIR[f], a = bareModel(m1), b = bareModel(m2); return !!ok && f === familyOf(m2) && a !== b && ok.includes(a) && ok.includes(b); }
// lời nhắn RIÊNG cho giám khảo B (khác A): soát đối nghịch – tìm lỗi trước, rồi chấm CÙNG thang điểm/khuôn JSON
export const JUDGE_B_SYS = 'You are the SECOND, independent reviewer; another model already scored these items and you must not trust it. ' +
  'Before scoring, actively look for a concrete error in each item: wrong sense or part of speech, a definition or example that does not fit the headword, unnatural or ungrammatical English, ' +
  'a translation that changes the meaning, a missing target word. Only give 4-5 when you find no such error. Use exactly the same scale and JSON format as below.\n\n';
// Mô hình GrabCast theo vai (allowlist GrabCast 24/10)
const GC_MODELS = {
  cloudflare: { gen: ['@cf/openai/gpt-oss-120b', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'], judge: ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/openai/gpt-oss-120b', '@cf/openai/gpt-oss-20b'] },
};
const CF2_MODELS = ['@cf/openai/gpt-oss-120b', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'];
// giám khảo C (27/10, chủ chọn đồng thuận 3 giám khảo cho kho từ): họ THỨ BA trên kho CF – khác gpt-oss và llama
export const CF2_JUDGE_C = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/qwen/qwq-32b']; // 30/10: llama 70B trước – mistral-small chê oan 145/169 def đúng (pilot 7)
const CF2_VISION = '@cf/meta/llama-4-scout-17b-16e-instruct';
// neuron/token ước lượng (bảng giá Workers AI) – để trừ ngân sách tài khoản 2
const NEURON = { 'gpt-oss-120b': { in: 31818 / 1e6, out: 68182 / 1e6 }, 'llama-3.3-70b': { in: 26668 / 1e6, out: 204805 / 1e6 }, 'llama-4-scout': { in: 24545 / 1e6, out: 77273 / 1e6 } };
const neuronsOf = (model, u) => { const k = Object.keys(NEURON).find(x => String(model).includes(x)) || 'llama-3.3-70b', r = NEURON[k]; return Math.round((u.in || 3000) * r.in + (u.out || 800) * r.out); };

// ---------- nghỉ ----------
export const untilUtcMidnight = (now = Date.now()) => { const d = new Date(now); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1) - now + 60e3; };

// mô hình hay trả sai hình: 1 mục trần { k, … } hoặc mảng [{ k, … }] → chuẩn { k: … }
export function normOut(out, items) {
  out = normOut0(out, items);
  // 30/10: gpt-oss (Groq) trả mảng [{"<k>": {…}}, …] → ghép theo vị trí thành {"<k>": {"<k>": {…}}} – mọi phiếu giám khảo A rỗng. Gỡ tầng bọc trùng khoá.
  if (out && typeof out === 'object' && !Array.isArray(out) && Array.isArray(items)) for (const x of items) { const v = x && out[x.k];
    if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 1 && v[x.k] && typeof v[x.k] === 'object') out[x.k] = v[x.k]; }
  // pilot 8: giám khảo trả khóa lệch (từ không kèm #loại, bọc 1 lớp {"results": {…}}, mảng không có "k") → khớp lại theo k / w
  if (out && typeof out === 'object' && Array.isArray(items) && items.length && !items.some(x => x && x.k in out)) {
    const vals = Object.values(out), one = vals.length === 1 && vals[0] && typeof vals[0] === 'object' ? normOut0(vals[0], items) : null;
    if (one && items.some(x => x && x.k in one)) return one;
    const byW = {}; for (const x of items) if (x && x.w != null && x.k != null) { const v = out[x.w] || out[String(x.k).split('#')[0]]; if (v && typeof v === 'object') byW[x.k] = v; }
    if (Object.keys(byW).length) return byW;
    if (Array.isArray(vals) && vals.length === items.length && vals.every(v => v && typeof v === 'object' && !Array.isArray(v))) return Object.fromEntries(items.map((x, i) => [x.k, vals[i]]));
  }
  return out;
}
function normOut0(out, items) {
  // pilot 8b: llama trả 1 mục TRẦN không có khóa k ({"sense":…, "s":…}) khi lô chỉ 1 mục → gói lại theo k
  if (out && typeof out === 'object' && !Array.isArray(out) && Array.isArray(items) && items.length === 1 && items[0] && !(items[0].k in out) && out.k == null && ('s' in out || 'def' in out || 'es' in out || 'ex' in out || 'vi' in out || 'ts' in out || 'sc' in out || 'skip' in out)) return { [items[0].k]: out };
  if (Array.isArray(out) && Array.isArray(items) && out.length && out.every(x => x && typeof x === 'object' && !Array.isArray(x) && x.k == null && Object.keys(x).length === 1 && items.some(i => i && i.k === Object.keys(x)[0]))) return Object.assign({}, ...out);
  if (Array.isArray(out) && Array.isArray(items) && out.length === items.length && out.every(x => x && typeof x === 'object' && x.k == null)) return Object.fromEntries(items.map((x, i) => [x.k, out[i]]));
  if (Array.isArray(out)) return Object.fromEntries(out.filter(x => x && x.k != null).map(({ k, ...v }) => [k, v]));
  if (out && typeof out === 'object' && typeof out.k === 'string' && !(out.k in out) && Array.isArray(items) && items.some(x => x && x.k === out.k)) { const { k, ...v } = out; return { [k]: v }; }
  if (out && Array.isArray(out.items)) return normOut0(out.items, items);
  return out;
}
class PoolErr extends Error { constructor(kind, msg, ms, raw) { super(msg); this.kind = kind; this.ms = ms; this.raw = raw; } }
// kind: model (chỉ mô hình này nghỉ ms) · route (cả tuyến nghỉ: hết khóa/không quyền) · budget (hết ngân sách lượt này) · bad (trả lời hỏng/không đủ chuẩn – thử tuyến kế, không nghỉ) · net (tạm thời)
const parseJSON = t => { if (t && typeof t === 'object') return t; const s = String(t || '').replace(/```(?:json)?/gi, ' ').trim(), tryP = x => { try { const v = JSON.parse(x); return v && typeof v === 'object' ? v : null; } catch { return null; } };
  let v = tryP(s); if (v) return v; const a = s.search(/[{[]/); if (a < 0) return null; // bóc rào ```json, rồi cắt dần từ khối {…}/[…] cuối (lời dẫn/đuôi chứa dấu ngoặc không làm hỏng)
  for (let e = s.length; (e = Math.max(s.lastIndexOf('}', e - 1), s.lastIndexOf(']', e - 1))) > a; ) { v = tryP(s.slice(a, e + 1)); if (v) return v; } return null; };

/**
 * createPool(opts)
 *  opts.env       biến môi trường (mặc định process.env)
 *  opts.fetch     fetch (test mock)
// opts.gcBase
 *  opts.budget    { gc: số lần gọi GrabCast, cf2: neuron tài khoản 2 } (mặc định từ env: AI_POOL_GC_MAX, LEASE_AI_B_NEURONS)
 *  opts.log       (line) => void; opts.now() → ms; opts.sleep(ms)
 */
export function createPool(opts = {}) {
  const env = opts.env || process.env, F = opts.fetch || ((u, o = {}) => globalThis.fetch(u, o.signal ? o : { ...o, signal: AbortSignal.timeout(+env.AI_POOL_FETCH_MS || 120e3) })),   // 24/11: socket treo = không bao giờ lỗi → job say-native chạm 40 phút; mỗi lần gọi có hạn 120 s (lỗi → 'net', pool thử tuyến kế)
       now = opts.now || Date.now, sleep = opts.sleep || (ms => new Promise(r => setTimeout(r, ms)));
  const log = opts.log || (l => console.log(l));
  const GC = String(opts.gcBase || env.GRABCAST_API_BASE || 'https://grabcast-api-342720596878.us-central1.run.app').replace(/\/+$/, '');
  const budget = { gc: +(opts.budget?.gc ?? env.AI_POOL_GC_MAX ?? 10000), cf2: +(opts.budget?.cf2 ?? env.AI_POOL_CF2_NEURONS ?? env.LEASE_AI_B_NEURONS ?? 0)   /* AI_POOL_CF2_NEURONS: việc dùng kho CF_POOL tự đặt trần (lease ghi đè LEASE_AI_B_NEURONS=0) */ };
  const used = { gc: 0, cf2: 0 };
  const cool = new Map(); // `${route}|${model}` hoặc `${route}|*` → hết nghỉ lúc
  const stats = {}; // route|model → { ok, fail, bad }

  const hit = (route, model, k) => { const s = stats[route + '|' + model] = stats[route + '|' + model] || { ok: 0, fail: 0, bad: 0 }; s[k]++; };
  const cooling = (route, model) => (cool.get(route + '|*') || 0) > now() || (cool.get(route + '|' + model) || 0) > now();
  const rest = (route, model, ms, why) => { const k = route + '|' + (model || '*'); cool.set(k, now() + ms); log(`[ai-pool] nghỉ ${k} ${Math.round(ms / 60e3)} phút (${why})`); };

  /** { sys, user } – một nguồn prompt (functions/api/_lexprompt.js build) */
  async function promptFor(req) {
    if (opts.prompt) return opts.prompt(req);
    // mặc định: dựng prompt TẠI CHỖ từ cùng nguồn (functions/api/_lexprompt.js build) – không phụ thuộc mạng
    try { const { build } = await import('../../functions/api/_lexprompt.js').catch(() => import('../../functions/api/lexai.js')); /* chuyển tiếp: lexai.js → _lexprompt.js (PR site Gemini-removal); bỏ nhánh catch sau khi gộp */ const p = build(req); if (p) return { sys: p.sys + '\nReply with ONE valid JSON object only, no markdown.', user: p.user, temp: p.temp }; } catch { /* rơi về máy chủ */ }
    throw new PoolErr('bad', 'không dựng được prompt cho ' + req.mode);
  }

  /** sys theo vai: giám khảo B nhận thêm JUDGE_B_SYS (lời nhắn khác A) */
  const sysFor = (p, req) => (req && (req._slot === 'B' || req._slot === 'C') && TASKS[req.mode] && TASKS[req.mode].kind === 'judge' ? JUDGE_B_SYS : '') + p.sys;
  const CF_TEXT = cfTextOn(env);
  // ---------- tuyến ----------
  const R = {};
  // Nhịp theo xô route GrabCast (theo IP, 24/10 MAX): generate 300/phút · vision 120/phút → chừa ~10 % (270 · 108). Khóa: 1.500/phút, 115.000/ngày.
  const RATE = { generate: +(env.AI_POOL_GC_RPM || 270), vision: +(env.AI_POOL_GC_VISION_RPM || 108) }, nextAt = { generate: 0, vision: 0 };
  async function pace(bucket) { const gap = 60e3 / RATE[bucket], t = Math.max(now(), nextAt[bucket]); nextAt[bucket] = t + gap; if (t > now()) await sleep(t - now()); }
  const retryAfter = r => { const v = +(r.headers && r.headers.get && r.headers.get('Retry-After')); return Number.isFinite(v) && v > 0 ? Math.min(600, v) * 1e3 : 65e3; };
  const GC_MAX_CHARS = 7900;
  // GrabCast cắt câu trả lời ≈ 1–2 nghìn ký tự với gpt-oss (đo 24/10: lxtr 10 mục bị cụt) → số mục tối đa mỗi lượt theo cỡ đầu ra; cụt nữa → chia đôi
  const GC_ITEMS = { lxgen: 3, lxtr: 3, lxjudge: 1, lxdef: 5, lxsrc: 2, lxex: 3, xgen: 2, xtr: 2, xjudge: 10, vgen: 1, vjudge: 6, cfgen: 2, cfjudge: 6, cfaudit: 5, translate: 10, judge: 15, vscene: 2, nsback: 10, nsjudge: 6, nsgen: 4 }; // GrabCast: prompt ≤ 8.000 ký tự (422 string_too_long) → chia đôi lô mục cho tới khi vừa
  const gcRoute = provider => {
    async function one(req, model, depth = 0) {
      const cap = GC_ITEMS[req.mode];
      if (depth === 0 && cap && Array.isArray(req.items) && req.items.length > cap) {
        const parts = []; for (let i = 0; i < req.items.length; i += cap) parts.push(req.items.slice(i, i + cap));
        const rs = await Promise.all(parts.map(it => one({ ...req, items: it }, model, 1).catch(e => e)));
        const good = rs.filter(r => !(r instanceof Error)); if (!good.length) throw rs[0];
        return { ...good[good.length - 1], out: Object.assign({}, ...good.map(r => normOut(r.out, req.items) || {})), fellBack: good.some(r => r.fellBack) };
      }
      try { return await one1(req, model, depth); }
      catch (e) { // câu trả lời cụt (không phải JSON) → chia đôi
        if (!(e instanceof PoolErr && e.kind === 'bad' && /JSON/.test(e.message)) || !Array.isArray(req.items) || req.items.length < 2 || depth > 4) throw e;
        const h = Math.ceil(req.items.length / 2), rs = await Promise.all([one({ ...req, items: req.items.slice(0, h) }, model, depth + 1).catch(e2 => e2), one({ ...req, items: req.items.slice(h) }, model, depth + 1).catch(e2 => e2)]);
        const good = rs.filter(r => !(r instanceof Error)); if (!good.length) throw e;
        return { ...good[good.length - 1], out: Object.assign({}, ...good.map(r => normOut(r.out, req.items) || {})), fellBack: good.some(r => r.fellBack) };
      }
    }
    async function one1(req, model, depth) {
      const p = await promptFor(req), prompt = sysFor(p, req) + '\n\nINPUT:\n' + p.user;
      if (prompt.length > GC_MAX_CHARS) {
        if (!Array.isArray(req.items) || req.items.length < 2 || depth > 5) throw new PoolErr('bad', `prompt ${prompt.length} > ${GC_MAX_CHARS} ký tự`);
        const h = Math.ceil(req.items.length / 2), x = await one({ ...req, items: req.items.slice(0, h) }, model, depth + 1), y = await one({ ...req, items: req.items.slice(h) }, model, depth + 1);
        return { ...y, out: { ...(normOut(x.out, req.items) || {}), ...(normOut(y.out, req.items) || {}) }, fellBack: x.fellBack || y.fellBack };
      }
      if (used.gc >= budget.gc) throw new PoolErr('budget', 'GrabCast budget'); used.gc++;
      await pace('generate');
      const r = await F(GC + '/api/owner-ai/generate', { method: 'POST', headers: { 'X-API-Key': env.GRABCAST_AI_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, provider, ...(model ? { model } : {}) }) }).catch(() => null);
      if (!r) throw new PoolErr('net', 'grabcast net');
      if (r.status === 429) throw new PoolErr('route', 'GrabCast 429 (Retry-After)', retryAfter(r)); // trần khóa/IP: cả tuyến chờ đúng Retry-After
      if (r.status === 401 || r.status === 403) throw new PoolErr('route', 'GrabCast ' + r.status, 6 * 3600e3);
      const j = await r.json().catch(() => ({})), code = (j.detail && j.detail.code) || (j.error && j.error.code) || '';
      // GrabCast 24/10 (sửa 500): 503 ai_busy (Retry-After 20) · ai_exhausted / ai_unavailable (Retry-After 60) – luôn theo Retry-After, không còn 500 trần
      const ra = r.headers && r.headers.get && +r.headers.get('Retry-After') > 0 ? retryAfter(r) : 0;
      if (code === 'db_budget_guard') throw new PoolErr('route', 'GrabCast db_budget_guard (ngân sách DB cạn – dành cho đăng bài FB/IG, việc nền nghỉ)', ra || 3 * 3600e3); // 26/11: đừng đập thêm vào ngân sách đang cạn
      if (code === 'ai_busy' || (r.status === 503 && !code)) throw new PoolErr('model', 'GrabCast 503 ai_busy (Retry-After)', ra || 20e3);
      if (code === 'ai_exhausted') throw new PoolErr('route', 'GrabCast ai_exhausted (mọi nhà cung cấp hết lượt)', ra || 10 * 60e3);
      if (code === 'ai_unavailable') throw new PoolErr('model', 'GrabCast ai_unavailable ' + JSON.stringify((j.detail && j.detail.tried) || []).slice(0, 80), ra || 5 * 60e3);
      const why = j.error && j.error.code || (Array.isArray(j.detail) ? j.detail.map(d => d.msg).join('; ') : j.detail) || '';
      if (!r.ok || !j.text) throw new PoolErr(r.status >= 500 ? 'net' : 'bad', `GrabCast ${r.status} ${String(why).slice(0, 80)}`);
      const out = parseJSON(j.text); if (!out) throw new PoolErr('bad', `không phải JSON (${String(j.text).length} ký tự: …${String(j.text).slice(-40).replace(/\s+/g, ' ')})`);
      return { out, model: j.model || model || provider, via: j.provider, fellBack: (!!j.provider && j.provider !== provider) || (!!model && !!j.model && j.model !== model) };
    }
    return { ok: () => !!env.GRABCAST_AI_KEY && CF_TEXT, models: (role, slot) => (role !== 'gen' && slot === 'B' && GC_MODELS[provider].judgeB) || GC_MODELS[provider][role === 'gen' ? 'gen' : 'judge'], call: (m, req) => one(req, m) };
  };
  R['gc-cf'] = gcRoute('cloudflare');
  // cf2 = kho tài khoản Workers AI (secret CF_POOL, scripts/lib/cf-pool.mjs) + tài khoản 2 cuối; KHÔNG BAO GIỜ tài khoản chính.
  // Xoay vòng từng lần gọi (chia tải); 4006/hết neuron → bỏ tài khoản đó tới 00:00 UTC; 401/403/10000 → bỏ tài khoản đó; hết tài khoản sống → cả tuyến nghỉ.
  const CF2 = poolAccounts(env).map(a => ({ ...a, dead: 0 })); let cf2i = Math.floor(CF2.length * Math.min(1, +(env.AI_POOL_CF_START ?? 0.5))); used.cf2Dead = [];   // 26/10: văn bản bắt đầu sau 50 % đầu kho (phần vẽ ảnh, VIMG_DRAW_SHARE) – vẽ không làm đói kho từ
  const cf2Live = () => CF2.filter(a => a.dead <= now());
  async function cf2Run(model, input) {
    for (let tries = 0; tries < CF2.length; tries++) {
      const live = cf2Live(); if (!live.length) { const ms = Math.max(5e3, Math.min(...CF2.map(x => x.dead)) - now()); throw new PoolErr('route', `kho CF: không còn tài khoản sống (${CF2.length}; ${used.cf2Dead.filter(x => /4006/.test(x)).length} hết neuron)`, ms); }
      const a = live[cf2i++ % live.length];
      const r = await F(`https://api.cloudflare.com/client/v4/accounts/${a.acct}/ai/run/${model}`, { method: 'POST', headers: { Authorization: 'Bearer ' + a.tok, 'Content-Type': 'application/json' }, body: JSON.stringify(input) }).catch(() => null);
      if (!r) throw new PoolErr('net', 'cf2 net');
      const j = await r.json().catch(() => ({})), code = ((j.errors || [])[0] || {}).code;
      // nhật ký lỗi gốc (≤ 3 mẫu mỗi mã) – 27/10: 121/121 tài khoản "4006" ngay sau 00:00 UTC, cần xem Cloudflare thật sự trả gì
      if (!r.ok || j.success === false) { const ek = r.status + ':' + (code ?? '-'), E = used.cf2Err = used.cf2Err || {}; E[ek] = E[ek] || []; if (E[ek].length < 3) E[ek].push(a.id + ' ' + model.replace(/^@cf\//, '') + ' ' + JSON.stringify(j.errors || j).slice(0, 220)); }
      if (code === 10000 || r.status === 401 || r.status === 403) { a.dead = now() + 6 * 3600e3; used.cf2Dead.push(a.id + ' auth'); continue; }
      if (code === 4006 || /neuron/i.test(JSON.stringify(j.errors || ''))) { a.dead = now() + untilUtcMidnight(now()); used.cf2Dead.push(a.id + ' 4006'); continue; }
      if (r.status === 429) { a.dead = now() + 65e3; continue; } // trần nhịp của MỘT tài khoản → tài khoản kế
      if (!r.ok || !j.result) throw new PoolErr(r.status >= 500 ? 'net' : 'bad', 'cf2 ' + r.status);
      const res = j.result, u = res.usage || {};
      let text = res.response ?? (res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content);
      if (text == null && Array.isArray(res.output)) text = res.output.filter(o => o.type === 'message').flatMap(o => o.content || []).map(c => c.text || '').join('');
      used.cf2 += neuronsOf(model, { in: u.prompt_tokens || u.input_tokens, out: u.completion_tokens || u.output_tokens });
      return text;
    }
    throw new PoolErr('route', CF2.length ? `mọi tài khoản kho CF bị từ chối (${CF2.length})` : 'chưa có CF_POOL/CF_AI_TOKEN_2', untilUtcMidnight(now()));
  }
  R.cf2 = {
    ok: () => CF2.length > 0 && budget.cf2 > 0, models: (role, slot) => (slot === 'C' ? CF2_JUDGE_C : CF2_MODELS),
    async call(model, req) {
      if (used.cf2 >= budget.cf2) throw new PoolErr('budget', 'neuron tài khoản 2 (phần cấp điều phối) đã hết');
      // pilot 11 (26/10): gpt-oss-120b tính cả suy luận vào max_tokens → lxjudge 10 mục × 14 ngôn ngữ bị cắt ở 4096 = JSON hỏng (120/120 lượt giám khảo B).
      // Trần 16k + JSON hỏng → chia đôi lô (tối đa 2 tầng) rồi gộp; vẫn hỏng → 'bad' như cũ (không bao giờ nhận nửa câu trả lời).
      const one = async r => { const p = await promptFor(r); return parseJSON(await cf2Run(model, { messages: [{ role: 'system', content: sysFor(p, r) }, { role: 'user', content: p.user }], max_tokens: 16384, temperature: p.temp ?? 0.2, response_format: { type: 'json_object' } })); };
      const whole = (o, r) => (o && typeof o === 'object' ? o : null);
      const go = async (r, depth) => { const o = whole(await one(r), r); if (o || depth >= 2 || !Array.isArray(r.items) || r.items.length < 2) return o;
        used.cf2Split = (used.cf2Split || 0) + 1; const h = Math.ceil(r.items.length / 2), a = await go({ ...r, items: r.items.slice(0, h) }, depth + 1); if (!a) return null;
        const b = await go({ ...r, items: r.items.slice(h) }, depth + 1); return b ? { ...a, ...b } : null; };
      return { out: await go(req, 0), model };
    },
  };
  // thị giác (vocab-img giám khảo gọi tên): GrabCast vision (khi có URL) → tài khoản 2 Llama 4 Scout
  R['gc-vision'] = {
    ok: () => !!env.GRABCAST_AI_KEY, models: () => ['vision'],
    async call(_m, req) {
      if (used.gc >= budget.gc) throw new PoolErr('budget', 'GrabCast budget'); used.gc++;
      await pace('vision');
      const r = await F(env.GRABCAST_AI_VISION_URL || GC + '/api/owner-ai/vision', { method: 'POST', headers: { 'X-API-Key': env.GRABCAST_AI_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: req.question, image_b64: req.image, mime: 'image/jpeg' }) }).catch(() => null);
      if (!r) throw new PoolErr('net', 'gc-vision net'); if (r.status === 429) throw new PoolErr('route', 'GrabCast vision 429', retryAfter(r));
      const j = await r.json().catch(() => ({})), code = (j.detail && j.detail.code) || '';
      if (code === 'ai_exhausted') throw new PoolErr('route', 'GrabCast vision ai_exhausted', 10 * 60e3);
      if (!r.ok || !j.text) throw new PoolErr(r.status >= 500 ? 'net' : 'bad', 'GrabCast vision ' + r.status + ' ' + code);
      if (/no image provided/i.test(j.text || '')) throw new PoolErr('route', 'endpoint bỏ qua ảnh', 24 * 3600e3);
      return { out: parseJSON(j.text), model: j.model || 'vision', text: j.text };
    },
  };
  R['cf2-vision'] = {
    ok: () => CF2.length > 0 && budget.cf2 > 0, models: () => [CF2_VISION],
    async call(model, req) {
      if (used.cf2 >= budget.cf2) throw new PoolErr('budget', 'neuron tài khoản 2 đã hết');
      const text = await cf2Run(model, { messages: [{ role: 'user', content: [{ type: 'text', text: req.question }, { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + req.image } }] }], max_tokens: 300, temperature: 0 });
      return { out: parseJSON(text), model, text };
    },
  };
  if (opts.routes) Object.assign(R, opts.routes); // test: tuyến giả

  /**
   * Chạy một yêu cầu qua chuỗi. req = { mode, lang?, items } (hoặc vision: { question, ask, image }).
   * exclude = tập họ mô hình không được trả lời (giám khảo B ≠ họ A). Trả { out, model, route, fam } hoặc null (mọi tuyến hỏng → bỏ qua trung tính).
   */
  async function run(chain, req, o = {}) {
    const r = await runWait(chain, req, o);
    // mô hình bỏ sót mục (hoặc nửa lô chia đôi hỏng) → hỏi lại MỘT lần riêng các mục thiếu (cùng ràng buộc họ)
    if (r && Array.isArray(req.items) && !o._again) {
      const miss = req.items.filter(x => x && x.k != null && !(x.k in r.out));
      if (miss.length === req.items.length) log(`[ai-pool] ${req.mode}: ${r.model} trả khóa lạ ${JSON.stringify(Object.keys(r.out || {}).slice(0, 4))} ${JSON.stringify(r.out).slice(0, 160)}`);
      if (miss.length && miss.length < req.items.length + 1) {
        const r2 = await runWait(chain, { ...req, items: miss }, { ...o, _again: true });
        if (r2 && (o.role !== 'judge' || r2.model === r.model || (r2.fam === r.fam && !SAME_FAM_PAIR[r.fam]))) r.out = { ...r.out, ...r2.out };
        log(`[ai-pool] ${req.mode}: thiếu ${miss.length}/${req.items.length} mục → hỏi lại ${r2 ? 'được ' + miss.filter(x => x.k in r.out).length : 'không được'}`);
      }
    }
    return r;
  }
  async function runWait(chain, req, o = {}) {
    for (let w = 0; ; w++) {
      const r = await run1(chain, req, o); if (r || w >= 8) return r; // 30/10: 3 lần chờ không đủ khi nhiều tuyến cùng nghỉ theo phút → bỏ qua hàng loạt
      // mọi tuyến/mô hình phù hợp đang nghỉ NGẮN (≤ 2 phút) → chờ rồi thử lại thay vì bỏ qua ngay
      const soon = [...cool.entries()].filter(([k, t]) => chain.some(id => k.startsWith(id + '|')) && t > now()).map(([, t]) => t - now()).sort((a, b) => a - b)[0];
      if (!soon || soon > 120e3 || r === undefined) return r ?? null;
      await sleep(soon + 500);
    }
  }
  async function run1(chain, req, { exclude = [], role, slot, excludeModels = [] } = {}) {
    const exM = excludeModels.map(bareModel), sameM = m => exM.includes(bareModel(m));
    const mode = req.mode, why = [];
    role = role || (TASKS[mode] && TASKS[mode].kind) || 'gen';
    for (const id of chain) {
      const route = R[id]; if (!route) continue; if (!route.ok()) { if (id === 'cf2') why.push(`cf2 tắt (CF2=${CF2.length} tài khoản, neuron ${used.cf2}/${budget.cf2})`); continue; }
      for (const model of route.models(role, slot)) {
        if (cooling(id, model)) { if (id === 'cf2') why.push(`cf2:${model} đang nghỉ`); continue; }
        // lọc trước theo mô hình dự kiến (tuyến GrabCast tự chọn mô hình → lọc theo câu trả lời thật)
        if (!/^vision$/.test(model) && (!allowed(mode, model) || exclude.includes(familyOf(model)) || sameM(model))) continue;
        const t0 = now();
        try {
          const r = await route.call(model, slot ? { ...req, _slot: slot } : req); r.out = normOut(r.out, req.items);
          const fam = familyOf(r.model);
          if (r.fellBack) rest(id, model, 60e3, `GrabCast ${id} ${model} tự rơi về ${r.via} ${r.model}`); // chỉ mô hình đó nghỉ ngắn (thường là trần phút của nhà cung cấp)
          if (!r.out || typeof r.out !== 'object') throw new PoolErr('bad', 'không phải JSON');
          if (!allowed(mode, r.model)) { hit(id, r.model, 'bad'); why.push(`${id}:${r.model} không đủ chuẩn cho ${mode}`); continue; }
          if (exclude.includes(fam)) { hit(id, r.model, 'bad'); why.push(`${id}:${r.model} cùng họ ${fam}`); continue; }
          if (sameM(r.model)) { hit(id, r.model, 'bad'); why.push(`${id}:${r.model} trùng mô hình giám khảo A`); continue; }
          hit(id, r.model, 'ok');
          log(`[ai-pool] ✓ ${mode}${req.lang ? '/' + req.lang : ''} ← ${id} ${r.model} (${Math.round((now() - t0) / 1e3)} s)`);
          return { out: r.out, model: r.model, route: id, fam, text: r.text };
        } catch (e) {
          const k = e instanceof PoolErr ? e.kind : 'net';
          hit(id, model, 'fail'); why.push(`${id}:${model} ${k} ${String(e.message).slice(0, 80)}`);
          if (k === 'budget') log(`[ai-pool] ℹ ${mode} ${id}: hết ngân sách lượt này (bình thường, không phải lỗi)`); else if (stats[id + '|' + model].fail <= 2) log(`[ai-pool] ✗ ${mode} ${id} ${model} ${k} ${String(e.message).slice(0, 200)}`); // 2 lỗi đầu mỗi mô hình – thấy lý do mà không ngập nhật ký
          if (k === 'route') { rest(id, null, e.ms || 30 * 60e3, e.message); break; }
          if (k === 'budget') break;
          if (k === 'model') rest(id, model, e.ms || 65e3, e.message);
          if (k === 'net') { const n = (stats[id + '|' + model].fail); if (n % 3 === 0) rest(id, model, 15 * 60e3, '3 lỗi mạng/5xx'); else await sleep(3000); }
        }
      }
    }
    if (!why.length && [...cool.values()].some(t => t > now())) return null; // chỉ vì đang nghỉ → run() có thể chờ
    log(`[ai-pool] ⏭ ${mode}${req.lang ? '/' + req.lang : ''}: không tuyến nào trả lời (${why.slice(-6).join(' · ') || 'không tuyến khả dụng'}) → bỏ qua trung tính`);
    return null;
  }
  /** chia nhỏ cho tuyến yếu: items > max → nhiều lượt, gộp out */
  async function runSplit(chain, req, o = {}, max = 10) {
    if (!Array.isArray(req.items) || req.items.length <= max) return run(chain, req, o);
    let res = null;
    for (let i = 0; i < req.items.length; i += max) { const r = await run(chain, { ...req, items: req.items.slice(i, i + max) }, o); if (!r) return res && { ...res, partial: true }; res = res ? { ...res, out: { ...res.out, ...r.out } } : r; }
    return res;
  }
  const api = {
    /** soạn: chuỗi gen */
    gen: (req, o = {}) => run(o.chain || CHAINS.gen, req, { ...o, role: 'gen' }),
    /** một giám khảo (exclude: họ cấm, vd họ của mô hình soạn) */
    judge: (req, o = {}) => run(o.chain || CHAINS.judgeA, req, { ...o, role: 'judge' }),
    /** HAI giám khảo khác họ. { a, b } – b null khi không còn họ khác → người gọi KHÔNG xuất (bỏ qua trung tính, lượt sau chấm lại). */
    async judgePair(req, o = {}) {
      const a = await run(CHAINS.judgeA, req, { exclude: o.exclude || [], role: 'judge', slot: 'A' });
      if (!a) return { a: null, b: null };
      // B: luôn khác MÔ HÌNH + lời nhắn khác (slot B); khác HỌ trừ cặp gpt-oss 120b/20b (SAME_FAM_PAIR)
      const b = await run(CHAINS.judgeB, req, { exclude: [...(o.exclude || []), ...(SAME_FAM_PAIR[a.fam] ? [] : [a.fam])], excludeModels: [a.model], role: 'judge', slot: 'B' });
      if (b && b.fam === a.fam && !sameFamOk(a.model, b.model)) return { a, b: null };
      return { a, b };
    },
    vision: (req) => run(CHAINS.vision, { mode: 'vision', ...req }, { role: 'judge' }),
    /** kiểm sức khỏe rẻ: 1 lời nhắn nhỏ mỗi tuyến GrabCast (khi bật)/tài khoản 2 */
    async health({ grabcast = true } = {}) {
      const h = {};
      if (grabcast && env.GRABCAST_AI_KEY) for (const p of CF_TEXT ? ['cloudflare'] : []) {
        const r = await F(GC + '/api/owner-ai/generate', { method: 'POST', headers: { 'X-API-Key': env.GRABCAST_AI_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: 'Reply with JSON {"ok":1} only.', provider: p, model: GC_MODELS[p].gen[0] }) }).catch(() => null);
        const j = r ? await r.json().catch(() => ({})) : {}; used.gc++;
        const ok = !!(r && r.ok && j.provider === p); h['gc-' + (p === 'cloudflare' ? 'cf' : p)] = { ok, model: j.model || '', fellBack: (j.fallback_from || []).map(f => f.code).slice(0, 3) };
        if (!ok) rest('gc-' + (p === 'cloudflare' ? 'cf' : p), null, 30 * 60e3, `health: ${p} trả lời qua ${j.provider || r && r.status || 'net'}`);
      }
      if (CF2.length) { try { await cf2Run('@cf/meta/llama-3.1-8b-instruct-fast', { messages: [{ role: 'user', content: 'ok' }], max_tokens: 2 }); h.cf2 = { ok: true, accounts: CF2.length }; } catch (e) { h.cf2 = { ok: false, err: e.message, sample: used.cf2Err }; if (e.kind === 'route') rest('cf2', null, e.ms, e.message); } }
      else h.cf2 = { ok: false, err: 'chưa có CF_POOL/CF_AI_TOKEN_2' };
      log('[ai-pool] sức khỏe ' + JSON.stringify(h)); return h;
    },
    /** ms tới lúc tuyến nghỉ SỚM NHẤT hết nghỉ (0 = không tuyến nào đang nghỉ) – để việc nền lùi đúng cầu dao/Retry-After thay vì chờ mù */
    nextReadyMs: () => { const t = [...cool.values()].filter(x => x > now()).map(x => x - now()); return t.length ? Math.min(...t) : 0; },
    stats: () => ({ used: { ...used }, budget: { ...budget }, by: JSON.parse(JSON.stringify(stats)) }),
    /** ghi nhật ký ai đã trả lời (reports/ai-pool-<job>.json) */
    report(job, file = `reports/ai-pool-${job}.json`) { try { fs.mkdirSync('reports', { recursive: true }); fs.writeFileSync(file, JSON.stringify({ job, at: new Date(now()).toISOString(), ...api.stats() }, null, 1)); } catch { /* bỏ */ } },
  };
  return api;
}
