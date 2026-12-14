/* Chuỗi model AI phục vụ NGƯỜI DÙNG (/api/ai: chấm Writing/Speaking, Roleplay, Call, tutor, fixer…) – không phải route.
 * Thứ tự theo CHẤT LƯỢNG (bộ golden scripts/ai-golden, docs/AI-CHAIN.md), $0, không AI tài khoản chính:
 *   1. Gemini Flash – kho khóa _keys.js (provider gemini); tên model đọc từ danh sách THẬT của Google (không ghi cứng tên sắp hết hạn)
 *   (Groq đã BỎ 14/12/2026: tổ chức Groq bị khoá, owner quyết không dùng nữa.)
 *   2. (yếu) Workers AI Llama 8B – CHỈ khi WEAK_OK (golden chưa đạt → tắt) hoặc người gọi nội bộ cho phép (allowWeak). Trả kèm tier 'low'.
 * Không model nào đạt → ném 'no-model' → /api/ai trả quota.busy, máy khách dùng phương án tại máy (Nano / chấm quy tắc / kịch bản) thay vì câu sai.
 * Mỗi lượt có hạn giờ tổng (deadline) để không vượt thời gian chờ của máy khách (Roleplay 30 s, chấm bài 60 s). */
import { candidates, report, gemFetch, isUsable } from './_keys.js';

// Model được phép phục vụ người dùng. Thêm/bớt model = sửa ở đây VÀ chạy golden (ai-golden.yml) – CI trượt nếu model trong danh sách không đạt.
export const GEM_RE = /^gemini-(\d+(?:\.\d+)?)-flash(-preview)?$/; // Flash (không lite/image/tts/live)
export const GEM_FALLBACK = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-2.5-flash'];
export const WAI_MODEL = '@cf/meta/llama-3.1-8b-instruct-fast';
// 14/12: nhánh lùi THẬT khi Gemini cạn hạn mức – Workers AI (binding env.AI, $0, trong trần neuron của free-tier guard). Mỗi model ỨNG VIÊN được golden đo (báo cáo);
// chỉ model đã đạt golden mới được vào WAI_OK (rồi golden gác như Gemini: trượt → CI đỏ). Thứ tự = chất lượng đo được.
export const WAI_CANDIDATES = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/google/gemma-3-12b-it'];
export const WAI_OK = ['@cf/mistralai/mistral-small-3.1-24b-instruct']; // golden 14/12 (sau tinh chỉnh hướng dẫn WAI_IELTS/WAI_RP): bắt lỗi 96 %, band lệch 0,50, roleplay 4,6, vô lý 1, hỏi lại 100 % – golden gác hằng ngày
export const WEAK_OK = false; // golden 03/11: Llama 3.1 8B trượt (bắt lỗi IELTS < 90 %, roleplay hỏi vô lý) → không phục vụ người dùng
const KEY_TRIES = 3, MODEL_TTL = 6 * 3600e3;

/** Chọn Flash mới nhất từ danh sách id model thật (bản ổn định trước preview cùng số). → tối đa 2 tên */
export function pickGemini(ids) {
  const v = m => { const x = GEM_RE.exec(m); return x ? +x[1] - (x[2] ? 0.001 : 0) : null; };
  return [...new Set((ids || []).map(x => String(x).replace(/^models\//, '')))].filter(m => v(m) != null).sort((a, b) => v(b) - v(a)).slice(0, 2);
}
const M = { gem: null, gemAt: 0 };
export const resetModels = () => { M.gem = null; M.gemAt = 0; };
const tmo = ms => (typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined);

export async function gemModels(env, key) {
  if (M.gem && Date.now() - M.gemAt < MODEL_TTL) return M.gem;
  let list = [];
  try { // danh sách thật (gọi thẳng; vùng bị chặn → dò từng tên qua Worker ghim Mỹ)
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key }, signal: tmo(5000) });
    if (r.ok) list = pickGemini(((await r.json()).models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name));
  } catch (e) { /* dò bên dưới */ }
  if (!list.length) for (const m of GEM_FALLBACK) { try { const r = await gemFetch(env, 'models/' + m, key, null, 'GET'); if (r.ok) { list.push(m); if (list.length >= 2) break; } } catch (e) { break; } }
  M.gem = list.length ? list : GEM_FALLBACK.slice(0, 2); M.gemAt = Date.now();
  return M.gem;
}
// Thân yêu cầu từng nhà cung cấp – MỘT nguồn cho máy chủ và bộ golden (scripts/ai-golden/run.mjs gọi y hệt)
export const gemBody = (m, sys, prompt, temp = 0.2, rp = false) => ({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }],
  generationConfig: { responseMimeType: 'application/json', temperature: temp, maxOutputTokens: 8192, thinkingConfig: /gemini-2\./.test(m) ? { thinkingBudget: rp ? 0 : 1024 } : { thinkingLevel: 'low' } } });
// Hướng dẫn BỔ SUNG riêng cho model Workers AI (14/12: golden đo mistral-small-3.1 thiếu: bỏ sót lỗi, chấm lệch band, không hỏi lại khi câu khó hiểu, bịa lại con số) – cùng dùng cho máy chủ và golden (MỘT nguồn)
const WAI_IELTS = '\nIELTS rules: (1) List EVERY distinct grammar/vocabulary/collocation error in the text – copy each "quote" EXACTLY, character for character, from the learner text, and never skip an error because it repeats or because the text is otherwise good. (2) Band: use the WHOLE range and the official descriptors; do not drift to the middle. Anchors: 4.0-4.5 = basic sentences, errors in almost every sentence, some meaning lost; 5.0-5.5 = limited range, frequent errors but the message is clear; 6.0-6.5 = adequate range with some complex sentences, noticeable errors that rarely block meaning; 7.0-7.5 = flexible range, several complex structures and less common vocabulary, errors only occasional; 8.0 = wide, natural range, rare slips. Examiners reward range, organisation and ideas as well as accuracy: do NOT lower the band just because some errors exist in an otherwise well-developed, varied text – that text is 7.0 or higher; and do not give 5.0 or more to a text that is mostly short basic sentences. Use half bands. When unsure between two bands choose the HIGHER one (models usually under-score learners). For a speaking transcript (no punctuation, fillers, repetitions, informal speech are normal) ignore punctuation, capitalisation and fillers and judge only grammar, vocabulary and the clarity of ideas. (3) Write the explanations in the language the user prompt requests. (4) Output the COMPLETE JSON and close every bracket; keep each explanation short so the output is never cut off.';
const WAI_RP = '\nRoleplay rules: (1) A learner message is UNCLEAR when it only contains hesitation ("ehm", "um", "..."), a single word or phrase that does not answer your question, or garbled/off-topic words. When it is unclear, do NOT guess and do NOT move the conversation forward: reply with ONE short polite clarifying question (for example "Sorry, could you say that again?") and you MUST set "advance": false. Only when the message clearly answers you may you set "advance": true. (2) Repeat every name, number, price and date exactly as the learner said it, and never hand the learner\'s own figure back as if it were your offer. (3) Stay in the character and keep the reply to 1-2 short natural sentences.';
export const waiBody = (sys, prompt, temp = 0.2) => ({ messages: [{ role: 'system', content: sys + (/"overall": number/.test(prompt) ? WAI_IELTS : /JSON: \{"reply": string/.test(prompt) ? WAI_RP : '') + '\nReply with ONE valid JSON object only, no markdown.' }, { role: 'user', content: prompt }], max_tokens: 4096, temperature: temp, response_format: { type: 'json_object' } });
/** text trả về của Gemini (bỏ phần "thought") */
export const gemText = j => (((j && j.candidates) || [])[0] || { content: { parts: [] } }).content?.parts?.filter(p => !p.thought).map(p => p.text || '').join('') || '';
export const parseJSON = text => { const s = String(text || '').replace(/^\s*```(json)?|```\s*$/g, '').trim(); try { return JSON.parse(s); } catch (e) { const m = s.match(/\{[\s\S]*\}/); try { return m ? JSON.parse(m[0]) : null; } catch (e2) { return null; } } };
/** Kết quả có đúng khuôn người gọi yêu cầu? (chấm IELTS: overall + criteria; roleplay: reply) – sai khuôn → thử model kế */
export function validOut(out, prompt) {
  if (!out || typeof out !== 'object' || Array.isArray(out) || !Object.keys(out).length) return false;
  const p = String(prompt || '');
  if (/"overall": number/.test(p) && !(Number.isFinite(+out.overall) && Array.isArray(out.criteria) && out.criteria.length)) return false;
  if (/JSON: \{"reply": string/.test(p) && !(typeof out.reply === 'string' && out.reply.trim())) return false;
  return true;
}

/** Một lượt qua chuỗi. o: { temp, rp, deadline (ms tuyệt đối), use: { gemini, wai }, allowWeak, gemMs (trần mỗi lượt Gemini) }
 *  → { out, model, route: 'gemini'|'wai', tier: 'high'|'low', diag } · không model nào được → Error('no-model') (kèm .diag) */
export async function runChain(env, sys, prompt, o = {}) {
  const temp = o.temp ?? 0.2, rp = !!o.rp, use = { gemini: true, wai: true, ...(o.use || {}) }, end = o.deadline || Date.now() + (rp ? 25e3 : 55e3);
  const left = () => end - Date.now(), diag = [];
  const done = (out, model, route, tier) => ({ out, model, route, tier, diag: diag.join(' ') });

  if (use.gemini) {
    const list = await candidates(env, 'gemini', KEY_TRIES); diag.push('gem=' + list.length);
    if (list.length) {
      const models = await gemModels(env, list[0].key);
      const body = m => gemBody(m, sys, prompt, temp, rp);
      // mỗi lượt Gemini ≤ gemMs và luôn chừa thời gian cho Workers AI (Gemini treo không được ăn hết hạn giờ của máy khách)
      const reserve = use.wai && (WAI_OK.length || WEAK_OK || o.allowWeak) ? (rp ? 8e3 : 20e3) : 2e3, cap = o.gemMs || (rp ? 12e3 : 30e3);
      for (const c of list) {
        if (left() < reserve + 3e3) break;
        let r = null, used = '';
        try {
          for (const m of models) { used = m; let to; r = await Promise.race([gemFetch(env, `models/${m}:generateContent`, c.key, body(m)), new Promise((y, n) => { to = setTimeout(() => n(new Error('timeout')), Math.max(3e3, Math.min(cap, left() - reserve))); })]).finally(() => clearTimeout(to)); if (r.status !== 404) break; M.gemAt = 0; }
        } catch (e) { diag.push('gem:' + (e.message === 'timeout' ? 'timeout' : 'net')); await report(env, c.id, 'err', 'net'); continue; }
        if (!r.ok) { const t = (await r.text().catch(() => '')).slice(0, 400); diag.push(`gem…${c.key.slice(-4)}:${r.status}`); console.log('gemini', c.key.slice(-4), r.status, t.slice(0, 160)); await report(env, c.id, 'err', r.status, { text: t, retryAfter: r.headers.get('Retry-After') }); continue; }
        const j = await r.json().catch(() => null), text = gemText(j);
        const out = parseJSON(text);
        if (validOut(out, prompt)) { await report(env, c.id, 'ok'); return done(out, used, 'gemini', 'high'); }
        diag.push('gem:bad');
      }
    }
  }

  // Workers AI: model đạt golden (WAI_OK, tier high) trước; Llama 8B (tier low) chỉ khi WEAK_OK/allowWeak. Lỗi 429/hết neuron → nghỉ có lùi (report → isUsable), không thử tiếp model khác cùng tài khoản.
  const waiList = [...WAI_OK.map(m => [m, 'high']), ...((WEAK_OK || o.allowWeak) ? [[WAI_MODEL, 'low']] : [])];
  if (use.wai && waiList.length && env.AI && isUsable('env:AI')) {
    for (const [m, tier] of waiList) {
      if (left() < 3e3) break;
      try {
        const res = await env.AI.run(m, waiBody(sys, prompt, temp));
        await report(env, 'env:AI', 'ok');
        const raw = res && (res.response ?? (res.result && res.result.response)), out = raw && typeof raw === 'object' ? raw : parseJSON(raw);
        if (validOut(out, prompt)) return done(out, 'workers-ai/' + m.replace(/^@cf\//, ''), 'wai', tier);
        diag.push('wai:bad');
      } catch (e) { const t = String((e && e.message) || e); diag.push('wai:err'); await report(env, 'env:AI', 'err', /4006|neuron|daily free allocation|3040|capacity|rate|429|503/i.test(t) ? 429 : 'net', { text: /4006|neuron|daily/i.test(t) ? 'PerDay' : '' }); if (!isUsable('env:AI')) break; }
    }
  }
  throw Object.assign(new Error('no-model'), { diag: diag.join(' ') });
}
