// exTr bằng ai-pool (ROADMAP-17-12 #16): dịch câu ví dụ ĐÃ CÓ (ex[tl] + ex.en) sang mọi ngôn ngữ nghĩa còn lại, cổng giữ nguyên ngưỡng gen.mjs:
// người dịch (lxtr, cf2) → 2 giám khảo khác họ (lxaudit, score ≥ 4 cả hai) → dịch ngược về EN (lxjudge, mọi ngôn ngữ same=true) → validate() (exTr: đủ ngôn ngữ, đúng chữ viết, không lẫn vi).
// CHỈ chạy tay (workflow_dispatch target-content / CI), CHỈ khi web/free-tier-state.json hết "shed" (mặc định thoát 75 nếu đang shed; không có cờ bỏ qua). Không đổi lịch, không bật workflow.
// Dùng: node scripts/target/extr.mjs --tl fr --n 60 [--dry] [--out f]   → f = {v,tl,patches:[{word,pos,exTr,qa}]} (artifact);  --apply f → ghi exTr vào core-NN (cục bộ, thuần).
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT, MEAN_LANGS, validate, readJSON, coreFiles } from './lib.mjs';

export const wantLangs = tl => MEAN_LANGS.filter(L => L !== 'en' && L !== tl);
const key = w => `${w.word}\t${w.pos}`;
/** Thuần: mục có ex[tl]+ex.en mà chưa có exTr (tối đa n, bỏ mục trong skip). */
export function candidates(tl, n, skip = new Set()) {
  const out = [];
  for (const f of coreFiles(tl)) for (const w of readJSON(f).words) {
    if (out.length >= n) return out;
    if (w.exTr || !w.ex || !w.ex[tl] || !w.ex.en || skip.has(key(w))) continue;
    out.push({ k: `${w.word}|${w.pos}`, word: w.word, pos: w.pos, ex: w.ex[tl], en: w.ex.en, w });
  }
  return out;
}
/** Thuần: ghép exTr = {tl: ex, en: ex.en, ...dịch}; trả {exTr} hoặc {bad:[lý do]} qua cổng validate() của lib. */
export function build(tl, w, tr) {
  const exTr = { [tl]: w.ex[tl], en: w.ex.en };
  for (const L of wantLangs(tl)) exTr[L] = typeof (tr || {})[L] === 'string' ? tr[L].trim() : '';
  const bad = validate({ v: 1, tl, variant: (w._variant || undefined), words: [{ ...w, exTr }] });
  return bad.length ? { bad } : { exTr };
}
/** Thuần: ghi patches vào các core-NN (chỉ thêm exTr cho mục chưa có); trả số mục đã ghi. */
export function apply(tl, patches) {
  const P = new Map(patches.map(p => [`${p.word}\t${p.pos}`, p])); let n = 0;
  for (const f of coreFiles(tl)) { const d = readJSON(f); let ch = 0;
    for (const w of d.words) { const p = P.get(key(w)); if (p && !w.exTr) { w.exTr = p.exTr; ch++; } }
    if (ch) { fs.writeFileSync(f, JSON.stringify(d, null, 1) + '\n'); n += ch; } }
  return n;
}
export const shedding = (root = ROOT) => { try { const s = JSON.parse(fs.readFileSync(path.join(root, 'web/free-tier-state.json'), 'utf8')); return s.mode === 'shed' ? s : null; } catch { return null; } };

async function main() {
  const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
  const tl = arg('tl', 'fr'), N = +arg('n', 60), out = arg('out', `content/target/${tl}/extr-out.json`);
  if (arg('apply')) { const j = JSON.parse(fs.readFileSync(arg('apply'), 'utf8')); console.log(`✓ ${apply(j.tl, j.patches)} exTr ghi vào core`); return; }
  const items = candidates(tl, N); console.log(`ứng viên ${items.length}`);
  if (A.includes('--dry')) { console.log(items.slice(0, 10).map(i => i.k + ' ← ' + i.ex).join('\n')); process.exit(items.length ? 0 : 1); }
  if (!process.env.CI) { console.error('Chỉ chạy trên CI (workflow_dispatch)'); process.exit(75); }
  const sh = shedding(); if (sh) { console.error(`✗ free-tier đang shed (${sh.level}) – chỉ chạy khi hết shed (docs/FREE-TIER.md §3)`); process.exit(75); }
  const L = wantLangs(tl).join(', ');
  const SYS = {
    lxtr: `You are a professional translator for language learners. Each item k has a ${tl} sentence "ex" (and its English "en", the intended meaning) using the word "word". Translate the sentence naturally and faithfully into EACH of: ${L}. Use the correct native script (zh = Simplified), keep one sentence with normal final punctuation, no notes, no brackets, never leave English, never mix Vietnamese into other languages. Return ONE JSON object keyed by k: {"<k>": {"<lang>": "<translation>", …}}.`,
    lxaudit: `You review translations of a ${tl} example sentence. Each item k has "ex", "en" and "tr" {lang: text}. Return ONE JSON object keyed by k: {"<k>": {"ok": true|false, "score": 1-5, "why": short reason}}. ok=false if ANY translation is wrong-language/script, unnatural, changes the meaning, omits or adds information, or leaves English.`,
    lxjudge: `Back-translation check. Each item k has English "en" and translations "tr" {lang: text}. Translate EACH translation back to English literally, then decide if it means the same as "en". Return ONE JSON object keyed by k: {"<k>": {"bt": {lang: english}, "same": {lang: true|false}}}.`,
  };
  const { createPool } = await import('../lib/ai-pool.mjs');
  const AI = createPool({ budget: { cf2: +(process.env.AI_POOL_CF2_NEURONS || 0) }, prompt: req => ({ sys: req.sys + '\nReply with ONE valid JSON object only, no markdown.', user: JSON.stringify(req.items), temp: 0.1 }) });
  const patches = [], rejected = []; const BATCH = 5;
  for (let i = 0; i < items.length; i += BATCH) {
    const part = items.slice(i, i + BATCH), g = await AI.gen({ mode: 'lxtr', sys: SYS.lxtr, items: part.map(({ k, word, ex, en }) => ({ k, word, ex, en })) }, { chain: ['cf2', 'gc-cf'] });
    if (!g) { console.log('ai-pool hết tuyến dịch → dừng (lượt sau làm tiếp)'); break; }
    const draft = part.map(it => ({ it, tr: g.out[it.k] })).filter(x => x.tr && typeof x.tr === 'object'); if (!draft.length) continue;
    const req = (sys, mode) => ({ mode, sys, items: draft.map(({ it, tr }) => ({ k: it.k, ex: it.ex, en: it.en, tr })) }), ex = { exclude: [g.fam].filter(Boolean) };
    const { a, b } = await AI.judgePair(req(SYS.lxaudit, 'lxaudit'), ex);
    if (!a || !b) { console.log('thiếu giám khảo khác họ → dừng (không xuất mục chưa chấm)'); break; }
    const bt = await AI.judge(req(SYS.lxjudge, 'lxjudge'), ex);
    for (const { it, tr } of draft) {
      const ja = a.out[it.k], jb = b.out[it.k], t = bt && bt.out[it.k], why = [];
      if (!ja || !ja.ok || ja.score < 4) why.push('giám khảo A: ' + (ja ? ja.why : 'không trả'));
      if (!jb || !jb.ok || jb.score < 4) why.push('giám khảo B: ' + (jb ? jb.why : 'không trả'));
      const off = t && t.same ? wantLangs(tl).filter(l => t.same[l] !== true) : ['dịch ngược không trả']; if (off.length) why.push('dịch ngược lệch: ' + off.join(','));
      const r = build(tl, it.w, tr); if (r.bad) why.push(...r.bad);
      if (why.length) rejected.push({ k: it.k, why }); else patches.push({ word: it.word, pos: it.pos, exTr: r.exTr, qa: { exTr: { gen: g.model, judges: [a.model, b.model], bt: bt.model } } });
    }
    console.log(`lô ${i / BATCH + 1}: nhận ${patches.length} · loại ${rejected.length}`);
  }
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(path.resolve(out), JSON.stringify({ v: 1, tl, patches, rejected }, null, 1) + '\n');
  console.log(`✓ ${patches.length} exTr, loại ${rejected.length} → ${out}`); process.exit(patches.length ? 0 : 1);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
