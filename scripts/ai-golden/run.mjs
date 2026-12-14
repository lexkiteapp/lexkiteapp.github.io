// Bộ golden chất lượng AI người dùng (docs/AI-CHAIN.md §Golden) – CHỈ chạy trên CI (ai-golden.yml): gọi từng model ứng viên với
// ĐÚNG lời nhắn của máy khách (web/js/ai.js AI._p, web/js/roleplay.js RP._p) và ĐÚNG thân yêu cầu của máy chủ (functions/api/_aichain.js),
// chấm bằng scripts/ai-golden/score.mjs. Trượt (exit 1) khi một model ĐANG trong chuỗi (Mistral Small 3.1, Llama 8B nếu WEAK_OK; Groq + Gemini đã bỏ 14/12/2026) không đạt.
// Khóa: CF_POOL (tài khoản phụ, KHÔNG tài khoản chính). Không bao giờ in khóa.
// Tham số: --only wai (mặc định) · --ielts N / --rp N (lấy N ca đầu, mặc định hết) · --out reports/ai-golden.json
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { poolAccounts } from '../lib/cf-pool.mjs';
import { waiBody, parseJSON, WAI_MODEL, WAI_CANDIDATES, WAI_OK, WEAK_OK } from '../../functions/api/_aichain.js';
import { scoreIelts, sumIelts, scoreRp, sumRp, JUDGE_SYS, judgePrompt, GATE, passMetrics, nearMiss, medianVerdict } from './score.mjs';
import { ieltsReq, rpCase } from './client.mjs';

const env = process.env, ROOT = fileURLToPath(new URL('../..', import.meta.url));
if (!env.CI && !env.AI_GOLDEN_LOCAL) { console.error('chỉ chạy trên CI (đặt AI_GOLDEN_LOCAL=1 để thử tay)'); process.exit(2); }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const ONLY = new Set(String(arg('only', 'wai')).split(',')), OUT = arg('out', 'reports/ai-golden.json');
const IE = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/ai-golden/ielts.json'), 'utf8')).cases.slice(0, +arg('ielts', 99));
const RPJ = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/ai-golden/roleplay.json'), 'utf8')), RPC = RPJ.cases.slice(0, +arg('rp', 99));
const sleep = ms => new Promise(r => setTimeout(r, ms));
// seed cố định (chỉ golden, KHÔNG đổi thân yêu cầu máy chủ): Workers AI nhận `seed` (best-effort) → giảm dao động giữa các lượt; lượt đo thêm dùng seed khác
const SEED0 = +env.AI_GOLDEN_SEED || 20261119; let seed = SEED0;
const withSeed = b => ({ ...b, seed });
const redact = t => String(t).replace(/AIza[\w-]{10,}|AQ\.[\w.-]{10,}|gsk_\w{10,}/g, '[khoá]');

// ---- nhà cung cấp (xoay khóa; 429/401/403 → khóa kế) ----
const CF = poolAccounts(env);
let cfi = 0;
const T = ms => AbortSignal.timeout(Math.min(ms, 60e3));
const MODEL_MS_CHAIN = +(env.AI_GOLDEN_MODEL_MS_CHAIN || 16 * 60e3); // model TRONG chuỗi phải đo đủ (14/12: Mistral 24B bị cắt giờ → '⏸ không gọi được' → cổng không gác) → trần riêng, dài hơn
const MODEL_MS = +(env.AI_GOLDEN_MODEL_MS || 8 * 60e3); // trần thời gian mỗi model – ca chưa chạy kịp = bỏ qua (không tính), > 30 % bỏ qua → model 'không gọi được'
const call = {
  async cf(model, q) { return call.wai(model, q); },
  async wai(model, q) { // tài khoản Workers AI phụ (CF_POOL) – cùng model với binding env.AI của site
    for (let t = 0; t < Math.min(CF.length, 6); t++) { const a = CF[cfi++ % CF.length];
      let r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${a.acct}/ai/run/${model}`, { method: 'POST', signal: T(60e3), headers: { Authorization: 'Bearer ' + a.tok, 'Content-Type': 'application/json' }, body: JSON.stringify(withSeed(waiBody(q.sys, q.prompt, q.temp))) }).catch(() => null);
      if (r && r.status === 400) r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${a.acct}/ai/run/${model}`, { method: 'POST', signal: T(60e3), headers: { Authorization: 'Bearer ' + a.tok, 'Content-Type': 'application/json' }, body: JSON.stringify(waiBody(q.sys, q.prompt, q.temp)) }).catch(() => null); // seed bị từ chối → thử lại không seed
      if (!r || !r.ok) continue; const j = await r.json().catch(() => null), raw = j && j.result && j.result.response; return { out: raw && typeof raw === 'object' ? raw : parseJSON(raw) }; }
    return { err: 'no-account' }; },
};
async function listModels() {
  const M = [];
  if (ONLY.has('wai') && CF.length) { M.push({ route: 'wai', model: WAI_MODEL, chain: WEAK_OK }); for (const m of WAI_CANDIDATES) M.push({ route: 'wai', model: m, chain: WAI_OK.includes(m) }); } // ứng viên chưa vào WAI_OK chỉ báo điểm
  const only = String(arg('model', '')).split(',').map(x => x.trim().toLowerCase()).filter(Boolean); if (only.length) return M.filter(m => only.some(x => m.model.toLowerCase().includes(x))); // --model a,b: chỉ đo model có tên chứa chuỗi (không dùng regex – CodeQL js/regex-injection) (lặp nhanh khi tinh chỉnh một model; vẫn kiểm giám khảo bằng câu mồi)
  return M;
}
const pmap = async (xs, n, f) => { const out = new Array(xs.length); let i = 0; await Promise.all(Array.from({ length: Math.min(n, xs.length) }, async () => { while (i < xs.length) { const k = i++; out[k] = await f(xs[k], k); } })); return out; };
// giám khảo KHÁC HỌ với ứng viên: Llama 3.3 70B → Mistral Small 3.1 → Gemma 3 (cả 3 họ chạy trên Workers AI / CF_POOL) – ai còn gọi được và khác họ thì chấm
let judgeFams = null; // judgeFams: chỉ họ giám khảo đã qua MỌI câu mồi mới được chấm
const JUDGES = () => [['cf', '@cf/meta/llama-3.3-70b-instruct-fp8-fast', 'llama'],
  // 14/12: Groq + Gemini đã bỏ → giám khảo ≥ 2 họ đều trên Workers AI (CF_POOL); mỗi họ vẫn phải qua MỌI câu mồi mới được chấm (judgeFams) nên họ yếu tự bị loại.
  ['cf', '@cf/mistralai/mistral-small-3.1-24b-instruct', 'mistral'], ['cf', '@cf/google/gemma-3-12b-it', 'gemma']];
const famOf = m => /llama/.test(m) ? 'llama' : /mistral/.test(m) ? 'mistral' : /gemma/.test(m) ? 'gemma' : 'other';
async function judge(cand, x, only = null) {
  const q = { sys: JUDGE_SYS, prompt: judgePrompt(x), temp: 0, rp: false };
  for (const [route, model, fam] of JUDGES()) {
    if (fam === famOf(cand.model) || (only && only !== fam) || (judgeFams && !judgeFams.has(fam))) continue;
    for (let t = 0; t < 2; t++) { const r = await call[route](model, q); // thử lại 1 lần (mạng / JSON hỏng)
      if (r.out && Number.isFinite(+r.out.score)) return { ...r.out, by: route + '/' + model }; if (/no-key|no-account/.test(r.err || '')) break; }
  }
  return null;
}

const models = await listModels();
if (!models.length) { console.error('✗ không có model nào để chấm (thiếu CF_POOL)'); process.exit(1); }
// kiểm GIÁM KHẢO trước bằng câu mồi (có câu vô lý thật của Llama 8B ngày 03/11)
const decoyRes = [];
for (const d of RPJ.decoys) { const c = RPJ.cases.find(x => x.id === d.case), x = rpCase(c);
  for (const fam of ['llama', 'mistral', 'gemma']) { const j = await judge({ model: 'x' }, { ...x, L: c.L, unclear: c.unclear, reply: d.reply }, fam); if (!j) continue; // kiểm TỪNG giám khảo sẽ dùng
    const ok = (d.max == null || +j.score <= d.max) && (d.min == null || +j.score >= d.min); decoyRes.push({ case: d.case, by: j.by, score: +j.score, ok }); } }
judgeFams = new Set([...new Set(decoyRes.map(d => famOf(d.by)))].filter(f => decoyRes.filter(d => famOf(d.by) === f).every(d => d.ok)));
const judgeOk = judgeFams.size >= 2; // ≥ 2 họ đạt câu mồi → mọi ứng viên đều có giám khảo khác họ; họ trượt câu mồi bị loại (không chấm)
console.log(`· giám khảo (câu mồi): ${JSON.stringify(decoyRes)} → họ đạt: ${[...judgeFams].join(', ')} → ${judgeOk ? 'đạt' : 'TRƯỢT'}`);

const report = { at: new Date().toISOString(), gate: GATE, judge: { ok: judgeOk, decoys: decoyRes }, models: [] };
// sai khuôn/parse → thử lại ĐÚNG 1 lần (như client thật); điểm thấp KHÔNG bao giờ được thử lại. first = lần đầu có đúng khuôn không
async function callOnce(m, req, ok) { let r = await call[m.route](m.model, req); const first = ok(r.out); if (!first && !/no-key|no-account|^0 |^5\d\d/.test(r.err || '')) { seed++; r = await call[m.route](m.model, req); } return { r, first }; }
const okIelts = o => !!o && Number.isFinite(+o.overall) && Array.isArray(o.criteria) && o.criteria.length >= 3 && Array.isArray(o.errors), okRp = o => !!o && typeof o.reply === 'string';
async function runPass(m) {
  const t0 = Date.now(), par = 4, late = () => Date.now() - t0 > (m.chain ? MODEL_MS_CHAIN : MODEL_MS), tag = `${m.route} ${m.model}`;
  // ca không gọi được (hết khóa/hết giờ) = bỏ qua, không tính là sai; ca gọi được mà trả sai khuôn vẫn tính
  const ielts = (await pmap(IE, par, async c => { if (late()) return null; const { r, first } = await callOnce(m, ieltsReq(c), okIelts); if (!r.out && /no-key|no-account|^0 |^5\d\d/.test(r.err || '')) { console.log(`    · ${tag} ielts ${c.id}: bỏ qua (${r.err})`); return null; }
    const s = { ...scoreIelts(c, r.out), got: ((r.out && r.out.errors) || []).slice(0, 12).map(e => [e && e.quote, e && e.fix]) }; console.log(`    ${tag} ielts ${c.id}: ${s.valid ? `band ${s.band} (${s.want}) · bắt ${s.found}/${s.total}` : 'sai khuôn ' + (r.err || '')} · ${Math.round((Date.now() - t0) / 1000)}s`); return { ...s, langCase: true, firstOk: first, err: r.err || null }; })).filter(Boolean);
  const rp = (await pmap(RPC, par, async c => { if (late()) return null; const x = rpCase(c), { r, first } = await callOnce(m, x.req, okRp), out = r.out; if (!out && /no-key|no-account|^0 |^5\d\d/.test(r.err || '')) return null;
    const j = out && typeof out.reply === 'string' ? await judge(m, { ...x, L: c.L, unclear: c.unclear, reply: out.reply }) : null;
    return { ...scoreRp(c, out, j), unclearCase: !!c.unclear, firstOk: first, err: r.err || null }; })).filter(Boolean);
  return { ielts, rp, t0, tag };
}
for (const m of models) {
  seed = SEED0;
  let { ielts, rp, t0, tag } = await runPass(m);
  const cover = (ielts.length + rp.length) / (IE.length + RPC.length);
  const SI = sumIelts(ielts), SR = sumRp(rp), avail = cover >= 0.7, passes = [passMetrics(SI, SR)], firstRows = [...ielts, ...rp];
  // sát ngưỡng (model TRONG CHUỖI, giám khảo đạt) → đo thêm 2 lượt với seed khác, quyết theo TRUNG VỊ từng chỉ số (ngưỡng GATE giữ nguyên)
  if (m.chain && avail && judgeOk && !(SI.pass && SR.pass) && nearMiss(SI, SR)) {
    console.log(`↻ ${tag}: trượt sát ngưỡng (lượt 1: ${JSON.stringify(passes[0])}) → đo thêm 2 lượt, chấm trung vị 3 lượt`);
    for (let k = 1; k <= 2; k++) { seed = SEED0 + k; const x = await runPass(m); firstRows.push(...x.ielts, ...x.rp); const pm = passMetrics(sumIelts(x.ielts), sumRp(x.rp)); passes.push(pm); console.log(`  lượt ${k + 1}: ${JSON.stringify(pm)}`); }
  }
  const MV = passes.length > 1 ? medianVerdict(passes) : null;
  const passOk = MV ? MV.pass : SI.pass && SR.pass;
  const row = { route: m.route, model: m.model, chain: m.chain, available: avail, cover: Math.round(cover * 100) / 100, pass: avail && passOk && judgeOk, ielts: SI, rp: SR, secs: Math.round((Date.now() - t0) / 1000), detail: { ielts, rp } };
  row.passes = passes; row.median = MV ? MV.med : null; // điểm từng lượt + trung vị (chỉ có khi đo lại)
  row.firstJson = firstRows.length ? Math.round(firstRows.filter(r => r.firstOk).length / firstRows.length * 1000) / 1000 : 1; // JSON/khuôn đúng ngay lần đầu (trước retry)
  if (m.chain && avail && row.firstJson < 0.95) console.log(`::warning::${tag}: JSON lần đầu ${Math.round(row.firstJson * 100)}% < 95% (cổng tính sau 1 lần retry; chất lượng model đang tụt)`);
  report.models.push(row);
  console.log(`${row.pass ? '✓' : avail ? '✗' : '·'} ${m.route} ${m.model}${m.chain ? ' [chuỗi]' : ''}: IELTS bắt lỗi ${Math.round(SI.recall * 100)}% · band lệch ${SI.mae} · JSON ${Math.round(SI.valid * 100)}% · ngôn ngữ ${Math.round(SI.lang * 100)}% | roleplay ${SR.mean}/5 · vô lý ${SR.absurd} · hỏi lại ${Math.round(SR.clarify * 100)}% · JSON ${Math.round(SR.valid * 100)}% (${row.secs}s)${MV ? ` · TRUNG VỊ ${passes.length} lượt → ${MV.pass ? 'đạt' : 'trượt'}: ${JSON.stringify(MV.med)}` : ''}`);
  for (const r of ielts) if (r.err || r.missed.length || r.diff > 0.5) console.log(`    ielts ${r.id}: band ${r.band ?? '-'} (kỳ vọng ${r.want}) · sót ${JSON.stringify(r.missed)}${r.missed.length ? ' · model ghi ' + JSON.stringify(r.got).slice(0, 600) : ''}${r.langOk ? '' : ' · SAI NGÔN NGỮ'}${r.err ? ' · ' + r.err : ''}`);
  for (const r of rp) if (r.err || (r.score ?? 0) <= 3 || r.absurd || !r.clarifyOk) console.log(`    rp ${r.id}: ${r.score ?? '-'}/5${r.absurd ? ' VÔ LÝ' : ''}${r.clarifyOk ? '' : ' KHÔNG HỎI LẠI'} «${r.reply || ''}» ${r.why}${r.err ? ' · ' + r.err : ''}`);
}
fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(report, null, 1));
const md = ['## AI golden (chuỗi người dùng)', '', `Giám khảo: ${judgeOk ? '✅' : '❌'} · ngưỡng: IELTS bắt lỗi ≥ ${GATE.ielts.recall * 100}%, band lệch ≤ ${GATE.ielts.mae}; roleplay ≥ ${GATE.rp.mean}/5, vô lý ≤ ${GATE.rp.absurd}`, '',
  '| Model | Chuỗi | IELTS bắt lỗi | Band lệch TB | Ngôn ngữ | JSON lần đầu | Roleplay /5 | Vô lý | Hỏi lại | Kết quả |', '|---|---|---|---|---|---|---|---|---|---|',
  ...report.models.map(m => `| ${m.route} ${m.model} | ${m.chain ? 'có' : '–'} | ${Math.round(m.ielts.recall * 100)}% | ${m.ielts.mae} | ${Math.round(m.ielts.lang * 100)}% | ${Math.round(m.firstJson * 100)}% | ${m.rp.mean} | ${m.rp.absurd} | ${Math.round(m.rp.clarify * 100)}% | ${m.pass ? '✅' : m.available ? '❌' : '⏸ không gọi được'} |`)].join('\n');
const mdPass = report.models.filter(m => m.passes.length > 1).map(m => `\n**${m.route} ${m.model}** sát ngưỡng → đo ${m.passes.length} lượt, chấm TRUNG VỊ (ngưỡng giữ nguyên):\n\n| Lượt | Bắt lỗi | Band lệch | JSON | Ngôn ngữ | Roleplay | Vô lý | Hỏi lại |\n|---|---|---|---|---|---|---|---|\n`
  + [...m.passes.map((p, i) => [i + 1, p]), ['trung vị', m.median]].map(([n, p]) => `| ${n} | ${Math.round(p.recall * 100)}% | ${p.mae} | ${Math.round(p.valid * 100)}% | ${Math.round(p.lang * 100)}% | ${p.rpMean} | ${p.absurd} | ${Math.round(p.clarify * 100)}% |`).join('\n')).join('\n');
const mdAll = md + mdPass;
if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, mdAll + '\n');
console.log('\n' + mdAll);
// Trượt: giám khảo hỏng, hoặc model TRONG CHUỖI gọi được mà không đạt, hoặc không model nào trong chuỗi gọi được
const chain = report.models.filter(m => m.chain), bad = chain.filter(m => m.available && !m.pass), up = chain.filter(m => m.available);
if (!judgeOk || bad.length || !up.length) { console.error(`✗ golden trượt: ${!judgeOk ? 'giám khảo không đạt câu mồi; ' : ''}${bad.map(m => m.model).join(', ')}${!up.length ? ' không model nào trong chuỗi gọi được' : ''}`); process.exit(1); }
console.log('✓ mọi model trong chuỗi đạt golden');
