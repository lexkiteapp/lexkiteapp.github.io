/* Chuỗi model AI phục vụ NGƯỜI DÙNG (/api/ai: chấm Writing/Speaking, Roleplay, Call, tutor, fixer…) – không phải route.
 * 14/12/2026: Groq và Gemini đã BỎ HẲN (owner quyết định) → nguồn duy nhất là Workers AI (binding env.AI, $0, trong trần neuron của free-tier guard), không AI tài khoản chính ngoài binding.
 *   1. Workers AI – CHỈ model đã đạt bộ golden thật (WAI_OK; scripts/ai-golden, docs/AI-CHAIN.md). Trả kèm tier 'high'.
 *   2. (yếu) Workers AI Llama 8B – CHỈ khi WEAK_OK (golden chưa đạt → tắt) hoặc người gọi nội bộ cho phép (allowWeak). Trả kèm tier 'low'.
 * Không model nào đạt → ném 'no-model' → /api/ai trả quota.busy, máy khách dùng phương án tại máy (chấm quy tắc / Nano / kịch bản ngoại tuyến, có nhãn) thay vì câu sai.
 * Mỗi lượt có hạn giờ tổng (deadline) để không vượt thời gian chờ của máy khách (Roleplay 30 s, chấm bài 60 s). */
import { report, isUsable } from './_keys.js';

// Model được phép phục vụ người dùng. Thêm/bớt model = sửa ở đây VÀ chạy golden (ai-golden.yml) – CI trượt nếu model trong danh sách không đạt.
export const WAI_MODEL = '@cf/meta/llama-3.1-8b-instruct-fast';
// Mỗi model ỨNG VIÊN được golden đo (báo cáo); chỉ model đã đạt golden mới được vào WAI_OK (rồi golden gác hằng ngày: trượt → CI đỏ). Thứ tự = chất lượng đo được.
export const WAI_CANDIDATES = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct'];
export const WAI_OK = ['@cf/mistralai/mistral-small-3.1-24b-instruct']; // golden 14/12 (sau tinh chỉnh hướng dẫn WAI_IELTS/WAI_RP): bắt lỗi 96 %, band lệch 0,50, roleplay 4,6, vô lý 1, hỏi lại 100 % – golden gác hằng ngày
export const WEAK_OK = false; // golden 03/11: Llama 3.1 8B trượt (bắt lỗi IELTS < 90 %, roleplay hỏi vô lý) → không phục vụ người dùng

// Hướng dẫn BỔ SUNG riêng cho model Workers AI (14/12: golden đo mistral-small-3.1 thiếu: bỏ sót lỗi, chấm lệch band, không hỏi lại khi câu khó hiểu, bịa lại con số) – cùng dùng cho máy chủ và golden (MỘT nguồn)
const WAI_IELTS = '\nIELTS rules: (1) List EVERY distinct grammar/vocabulary/collocation error in the text – copy each "quote" EXACTLY, character for character, from the learner text, and never skip an error because it repeats or because the text is otherwise good. (2) Band: use the WHOLE range and the official descriptors; do not drift to the middle. Anchors: 4.0-4.5 = basic sentences, errors in almost every sentence, some meaning lost; 5.0-5.5 = limited range, frequent errors but the message is clear; 6.0-6.5 = adequate range with some complex sentences, noticeable errors that rarely block meaning; 7.0-7.5 = flexible range, several complex structures and less common vocabulary, errors only occasional; 8.0 = wide, natural range, rare slips. Examiners reward range, organisation and ideas as well as accuracy: do NOT lower the band just because some errors exist in an otherwise well-developed, varied text – that text is 7.0 or higher; and do not give 5.0 or more to a text that is mostly short basic sentences. Use half bands. When unsure between two bands choose the HIGHER one (models usually under-score learners). For a speaking transcript (no punctuation, fillers, repetitions, informal speech are normal) ignore punctuation, capitalisation and fillers and judge only grammar, vocabulary and the clarity of ideas. (3) Write the explanations in the language the user prompt requests. (4) Output the COMPLETE JSON and close every bracket; keep each explanation short so the output is never cut off.';
const WAI_RP = '\nRoleplay rules: (1) A learner message is UNCLEAR when it only contains hesitation ("ehm", "um", "..."), a single word or phrase that does not answer your question, or garbled/off-topic words. When it is unclear, do NOT guess and do NOT move the conversation forward: reply with ONE short polite clarifying question (for example "Sorry, could you say that again?") and you MUST set "advance": false. Only when the message clearly answers you may you set "advance": true. (2) Repeat every name, number, price and date exactly as the learner said it, and never hand the learner\'s own figure back as if it were your offer. (3) Stay in the character and keep the reply to 1-2 short natural sentences.';
export const waiBody = (sys, prompt, temp = 0.2) => ({ messages: [{ role: 'system', content: sys + (/"overall": number/.test(prompt) ? WAI_IELTS : /JSON: \{"reply": string/.test(prompt) ? WAI_RP : '') + '\nReply with ONE valid JSON object only, no markdown.' }, { role: 'user', content: prompt }], max_tokens: 4096, temperature: temp, response_format: { type: 'json_object' } });
export const parseJSON = text => { const s = String(text || '').replace(/^\s*```(json)?|```\s*$/g, '').trim(); try { return JSON.parse(s); } catch (e) { const m = s.match(/\{[\s\S]*\}/); try { return m ? JSON.parse(m[0]) : null; } catch (e2) { return null; } } };
/** Kết quả có đúng khuôn người gọi yêu cầu? (chấm IELTS: overall + criteria; roleplay: reply) – sai khuôn → thử model kế */
export function validOut(out, prompt) {
  if (!out || typeof out !== 'object' || Array.isArray(out) || !Object.keys(out).length) return false;
  const p = String(prompt || '');
  if (/"overall": number/.test(p) && !(Number.isFinite(+out.overall) && Array.isArray(out.criteria) && out.criteria.length)) return false;
  if (/JSON: \{"reply": string/.test(p) && !(typeof out.reply === 'string' && out.reply.trim())) return false;
  return true;
}

/** Một lượt qua chuỗi. o: { temp, rp, deadline (ms tuyệt đối), use: { wai }, allowWeak }
 *  → { out, model, route: 'wai', tier: 'high'|'low', diag } · không model nào được → Error('no-model') (kèm .diag) */
export async function runChain(env, sys, prompt, o = {}) {
  const temp = o.temp ?? 0.2, rp = !!o.rp, use = { wai: true, ...(o.use || {}) }, end = o.deadline || Date.now() + (rp ? 25e3 : 55e3);
  const left = () => end - Date.now(), diag = [];
  // o.fit (functions/api/_aischema.js): chuẩn hoá theo lược đồ tác vụ; null = sai lược đồ → coi như model trả sai khuôn (thử model kế)
  const fit = out => (validOut(out, prompt) ? (o.fit ? o.fit(out) : out) : null);
  const done = (out, model, route, tier) => ({ out, model, route, tier, diag: diag.join(' ') });

  // Workers AI: model đạt golden (WAI_OK, tier high) trước; Llama 8B (tier low) chỉ khi WEAK_OK/allowWeak. Lỗi 429/hết neuron → nghỉ có lùi (report → isUsable), không thử tiếp model khác cùng tài khoản.
  const waiList = [...WAI_OK.map(m => [m, 'high']), ...((WEAK_OK || o.allowWeak) ? [[WAI_MODEL, 'low']] : [])];
  if (use.wai && waiList.length && env.AI && isUsable('env:AI')) {
    for (const [m, tier] of waiList) {
      if (left() < 3e3) break;
      try {
        const res = await env.AI.run(m, waiBody(sys, prompt, temp));
        await report(env, 'env:AI', 'ok');
        const raw = res && (res.response ?? (res.result && res.result.response)), out = raw && typeof raw === 'object' ? raw : parseJSON(raw);
        const ok = fit(out); if (ok) return done(ok, 'workers-ai/' + m.replace(/^@cf\//, ''), 'wai', tier);
        diag.push('wai:bad');
      } catch (e) { const t = String((e && e.message) || e); diag.push('wai:err'); await report(env, 'env:AI', 'err', /4006|neuron|daily free allocation|3040|capacity|rate|429|503/i.test(t) ? 429 : 'net', { text: /4006|neuron|daily/i.test(t) ? 'PerDay' : '' }); if (!isUsable('env:AI')) break; }
    }
  }
  throw Object.assign(new Error('no-model'), { diag: diag.join(' ') });
}
