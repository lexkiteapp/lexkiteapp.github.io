#!/usr/bin/env node
// Test ai-pool (scripts/lib/ai-pool.mjs) – ngoại tuyến, mọi nhà cung cấp giả (fetch mock). docs/API-KEYS.md §8.
import fs from 'fs';
import { createPool, allowed, familyOf, judgeKey, modelInfo, CHAINS, untilPacificMidnight, JUDGE_B_SYS, sameFamOk, cfTextOn, pickModels, normOut } from '../lib/ai-pool.mjs';
import { agree } from '../content-qa/lib.mjs';
import { parseKeys, keyRing } from '../lib/key-pool.mjs';
import { build } from '../../functions/api/lexai.js';

let n = 0; const ok = (c, m) => { if (!c) { console.error('✗ ' + m); process.exit(1); } n++; };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
const GC = 'https://gc.test', LX = 'https://lex.test/api/lexai';
const ITEMS = [{ k: 'apple#n', w: 'apple' }];
// mock: lexai { mode, model, prompt } · GrabCast { provider } · cf2 REST
function mock(h) {
  const calls = [];
  const f = async (url, init = {}) => {
    const body = init.body ? JSON.parse(init.body) : {}; calls.push({ url, body });
    if (url === LX) return body.prompt ? J({ sys: 'SYS', user: JSON.stringify(body.items), temp: 0.1 }) : body.mode === 'ping' ? J({ gemini: h.geminiKeys ?? 1 }) : h.lexai(body);
    if (url.startsWith(GC)) return h.gc ? h.gc(body) : J({ detail: 'x' }, 500);
    if (url.includes('api.cloudflare.com')) return h.cf2 ? h.cf2(url, body) : J({ success: false, errors: [{ code: 10000 }] }, 403);
    throw new Error('unexpected ' + url);
  };
  return { f, calls };
}
const env = extra => ({ GRABCAST_AI_KEY: 'gk', ...extra });
const mk = (m, o = {}) => createPool({ fetch: m.f, env: env(o.env), lexaiUrl: LX, gcBase: GC, oidc: async () => 't', log: () => {}, sleep: async () => {}, budget: o.budget, now: o.now });
const gcLlama = () => J({ text: JSON.stringify({ 'apple#n': { s: 5, def: 'a fruit' } }), provider: 'cloudflare', model: '@cf/meta/llama-3.3-70b-instruct-fp8-fast' });
// GrabCast nâng cấp: tôn trọng provider + model
const gcEcho = b => J({ text: JSON.stringify({ 'apple#n': { s: 5, def: 'a fruit' } }), provider: b.provider, model: b.model });

// 1) mô hình / chuẩn chất lượng
ok(familyOf('gemini-3.5-flash') === 'gemini' && familyOf('gemma-3-27b-it') === 'gemma' && familyOf('@cf/openai/gpt-oss-120b') === 'gpt-oss' && familyOf('@cf/meta/llama-3.3-70b-instruct-fp8-fast') === 'llama', 'họ mô hình');
ok(allowed('lxgen', 'gemini-3.6-flash') && allowed('lxgen', '@cf/meta/llama-3.3-70b-instruct-fp8-fast') && !allowed('xgen', '@cf/meta/llama-3.3-70b-instruct-fp8-fast') && !allowed('lxtr', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'), 'Llama 70B: soạn lxgen được, cấm xgen/lxtr (đo 22/10, 24/10)');
ok(!allowed('lxgen', 'gemma-3-27b-it') && allowed('lxjudge', 'gemma-3-27b-it') && !allowed('lxgen', 'gemini-3.5-flash-lite') && allowed('xjudge', 'gemini-3.5-flash-lite'), 'hạng M: chỉ chấm');
ok(!allowed('lxjudge', '@cf/meta/llama-3.1-8b-instruct') && !allowed('lxjudge', 'mystery-7b') && modelInfo('x').tier === 'S', 'hạng S/lạ: cấm cả soạn lẫn chấm');
ok(judgeKey('@cf/openai/gpt-oss-120b') === 'gpt-oss:gpt-oss-120b' && judgeKey('gemini-3.5-flash') === 'gemini:gemini-3.5-flash', 'khóa giám khảo qa.j');
ok(agree({ j: { 'gemini:gemini-3.5-flash': 5, 'llama:llama-3.3-70b-instruct-fp8-fast': 4 } }).ok && !agree({ j: { 'gemini:gemini-3.5-flash': 5, 'llama:llama-3.1-8b-instruct': 5 } }).ok, 'content-qa: giám khảo nhỏ không được tính');
ok(untilPacificMidnight(Date.UTC(2026, 9, 24, 7, 30)) > 23 * 3600e3 - 120e3, 'nghỉ tới nửa đêm Pacific');

// 2) dự phòng: kho Gemini rỗng → GrabCast Cloudflare trả lời; lexai nghỉ CẢ tuyến (keys=0), lượt sau không gọi lại
{
  const m = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: gcEcho }); const P = mk(m);
  const r = await P.gen({ mode: 'lxgen', items: ITEMS });
  ok(r && r.route === 'gc-gemini' && r.model === 'gemini-2.5-flash' && r.out['apple#n'], 'lxgen: Gemini rỗng → GrabCast Gemini');
  ok(m.calls.some(c => c.url.startsWith(GC) && c.body.provider === 'gemini' && c.body.model === 'gemini-2.5-flash'), 'gửi provider + model tới GrabCast');
  const before = m.calls.filter(c => c.url === LX && !c.body.prompt).length; await P.gen({ mode: 'lxgen', items: ITEMS });
  ok(m.calls.filter(c => c.url === LX && !c.body.prompt).length === before, 'keys=0 → cả tuyến lexai nghỉ, không gọi lại');
  ok(m.calls.some(c => c.url.startsWith(GC) && c.body.prompt.startsWith(build({ mode: 'lxgen', items: ITEMS }).sys)) && !m.calls.some(c => c.body.prompt === true), 'tuyến GrabCast dùng prompt của lexai build() dựng tại chỗ (không gọi mạng)');
}
// 3) 429 / PerDay theo mô hình → chỉ mô hình đó nghỉ, mô hình kế trong CÙNG tuyến trả lời; 403 một mô hình không giết cả khóa
{
  const m = mock({ lexai: b => b.model === 'gemini-3.6-flash' ? J({ error: 'no-model', diag: 'keys=1 429:PerDay quota' }, 503) : b.model === 'gemini-3.5-flash' ? J({ error: 'no-model', diag: 'keys=1 403:denied' }, 503) : J({ out: { 'apple#n': { def: 'x' } }, model: b.model }) });
  const P = mk(m); const r = await P.gen({ mode: 'lxgen', items: ITEMS });
  ok(r && r.route === 'lexai' && r.model === 'gemini-3-flash-preview', 'PerDay/403 ở 3.6 + 3.5 → 3-flash-preview cùng kho trả lời');
  const c0 = m.calls.length; await P.gen({ mode: 'lxgen', items: ITEMS });
  const tried = m.calls.slice(c0).filter(c => c.url === LX).map(c => c.body.model);
  ok(tried.length === 1 && tried[0] === 'gemini-3-flash-preview', 'mô hình đang nghỉ bị bỏ qua, tuyến vẫn sống');
}
// 4) 2 giám khảo khác họ: A = Workers AI kho CF_POOL (cf2), B = họ khác (cf2 / Gemini) với lời nhắn soát đối nghịch; hết nguồn khác họ → b null
{
  const A = 'a'.repeat(32), sysB = [];
  const m = mock({ lexai: b => { sysB.push(b.prompt ? '' : b.mode); return J({ out: { 'apple#n': { s: 5 } }, model: b.model }); }, cf2: (url, body) => J({ success: true, result: { response: JSON.stringify({ 'apple#n': { s: 5 } }), usage: { prompt_tokens: 100, completion_tokens: 20 } } }) });
  const { a, b } = await mk(m, { env: { GRABCAST_AI_KEY: '', CF_POOL: `${A}:t`, VIMG_POOL_SKIP: '0' }, budget: { cf2: 1e6 } }).judgePair({ mode: 'lxjudge', items: ITEMS });
  ok(a && b && a.route === 'cf2' && a.fam !== b.fam && agree({ j: { [judgeKey(a.model)]: 5, [judgeKey(b.model)]: 5 } }).ok, `judgePair: A = Workers AI (cf2), B khác họ (B=${b && b.route}/${b && b.fam})`);
  ok(!m.calls.some(c => c.url.startsWith(GC)), 'không gọi GrabCast khi cf2 + lexai đủ hai họ');
  ok(agree({ j: { [judgeKey(a.model)]: 5, [judgeKey(b.model)]: 4 } }).ok && !agree({ j: { 'gpt-oss:gpt-oss-120b': 5, 'gpt-oss:openai/gpt-oss-120b': 5 } }).ok && !agree({ j: { 'qwen:qwen3-235b': 5, 'qwen:qwen3-32b': 5 } }).ok, 'content-qa: hai họ khác nhau đạt; cùng mô hình / họ khác cùng họ thì không');
  ok(sameFamOk('openai/gpt-oss-120b', 'openai/gpt-oss-20b') && !sameFamOk('openai/gpt-oss-120b', '@cf/openai/gpt-oss-120b') && !cfTextOn({}) && cfTextOn({ AI_POOL_CF_TEXT: '1' }), 'cặp cùng họ hợp lệ; cờ văn bản CF mặc định TẮT');
}
{ // không có cf2/GrabCast: chỉ kho Gemini qua lexai → A gemini, B là họ khác của kho (gemma) hoặc null – không bao giờ cùng họ A
  const m = mock({ lexai: b => J({ out: { 'apple#n': { s: 5 } }, model: b.model }), gc: gcEcho });
  const { a, b } = await mk(m).judgePair({ mode: 'lxjudge', items: ITEMS });
  ok(a && a.fam === 'gemini' && (b === null || b.fam !== a.fam) && !m.calls.some(c => c.url.startsWith(GC) && c.body.provider === 'gemini' && b && b.route === 'gc-gemini'), 'judgePair: không có cf2 → B khác họ A (gemma của kho) hoặc null');
}
{ // GrabCast tự trả lời yêu cầu gemini bằng Cloudflare → bỏ (neuron ảnh) + tuyến nghỉ; cờ AI_POOL_CF_TEXT=1 → nhận
  const m = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: gcLlama }); const P = mk(m);
  ok(await P.gen({ mode: 'lxgen', items: ITEMS }) === null && P.stats().used.cfLeak >= 1, 'GrabCast gemini → CF: câu trả lời bị bỏ, đếm cfLeak');
  const k = m.calls.filter(c => c.url.startsWith(GC)).length; await P.gen({ mode: 'lxgen', items: ITEMS });
  ok(m.calls.filter(c => c.url.startsWith(GC)).length === k, 'sau rò CF: các tuyến GrabCast nghỉ 30 phút, không gọi lại');
  const m2 = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: gcLlama }); const r2 = await mk(m2, { env: { AI_POOL_CF_TEXT: '1' } }).gen({ mode: 'lxgen', items: ITEMS });
  ok(r2 && r2.fam === 'llama', 'cờ AI_POOL_CF_TEXT=1: văn bản CF được dùng (dự phòng cuối)');
}
{ // B chỉ còn cùng họ → b null (bỏ qua trung tính, không ghi điểm)
  const m = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: gcLlama }); // GrabCast mọi yêu cầu đều rơi về Llama
  const { a, b } = await mk(m, { env: { AI_POOL_CF_TEXT: '1' } }).judgePair({ mode: 'lxjudge', items: ITEMS });
  ok(a && a.fam === 'llama' && b === null, 'judgePair: chỉ còn 1 họ (không phải cặp gpt-oss) → b = null');
}
{ // GrabCast gemini rơi về cloudflare (bad_request) → mô hình thật = llama; khi llama bị loại (exclude) → không nhận
  const m = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: gcLlama });
  const r = await mk(m, { env: { AI_POOL_CF_TEXT: '1' } }).judge({ mode: 'lxjudge', items: ITEMS }, { exclude: ['llama'] });
  ok(r === null, 'GrabCast tự rơi về họ bị loại → không nhận (kiểm theo mô hình THẬT trả lời)');
}
// 5) chuẩn chất lượng: xgen khi chỉ còn Llama → null (không soạn bằng mô hình kém)
{
  const m = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: gcLlama });
  ok(await mk(m, { env: { AI_POOL_CF_TEXT: '1' } }).gen({ mode: 'xgen', lang: 'en', items: ITEMS }) === null, 'xgen: chỉ còn Llama 70B → bỏ qua trung tính');
}
// 6) tất cả hỏng → null, không ném lỗi
{
  const m = mock({ lexai: () => J({ error: 'x' }, 500), gc: () => J({ detail: 'down' }, 500) });
  ok(await mk(m).gen({ mode: 'lxgen', items: ITEMS }) === null, 'mọi tuyến hỏng → null (job không xuất gì)');
}
// 7) tài khoản 2: chỉ khi điều phối cấp neuron; 10000 = chưa có quyền → nghỉ cả tuyến; gpt-oss trả lời → họ gpt-oss
{
  const m0 = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: () => J({ detail: 'x' }, 500), cf2: () => J({ success: true, result: { response: '{"apple#n":{"s":5}}', usage: { prompt_tokens: 1000, completion_tokens: 200 } } }) });
  ok(await mk(m0, { env: { CF_AI_TOKEN_2: 't', CF_ACCOUNT_2: 'a' }, budget: { cf2: 0 } }).gen({ mode: 'lxgen', items: ITEMS }) === null && !m0.calls.some(c => c.url.includes('cloudflare.com')), 'cf2: phần cấp 0 neuron → không gọi');
  const P = mk(m0, { env: { CF_AI_TOKEN_2: 't', CF_ACCOUNT_2: 'a' }, budget: { cf2: 1500 } }); const r = await P.gen({ mode: 'xgen', lang: 'en', items: ITEMS });
  ok(r && r.route === 'cf2' && r.fam === 'gpt-oss' && P.stats().used.cf2 > 0, 'cf2 gpt-oss-120b soạn xgen + trừ neuron');
  const m1 = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: () => J({ detail: 'x' }, 500) });
  const P1 = mk(m1, { env: { CF_AI_TOKEN_2: 't', CF_ACCOUNT_2: 'a' }, budget: { cf2: 1500 } }); await P1.gen({ mode: 'lxgen', items: ITEMS });
  const k = m1.calls.filter(c => c.url.includes('cloudflare.com')).length; await P1.gen({ mode: 'lxgen', items: ITEMS });
  ok(k === 1 && m1.calls.filter(c => c.url.includes('cloudflare.com')).length === 1, 'cf2 10000 (chưa có quyền) → nghỉ cả tuyến sau 1 lần');
}
// 7b) kho CF_POOL (26/10, GrabCast hỏng): xoay vòng tài khoản; 4006 → bỏ tài khoản tới 00:00 UTC, gọi ngay tài khoản kế; không tài khoản chính; 2 giám khảo khác họ chỉ bằng kho
{
  const A = 'a'.repeat(32), B = 'b'.repeat(32), M = 'c'.repeat(32), seen = [];
  const m = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), cf2: (url, body) => { const acct = url.split('/accounts/')[1].split('/')[0]; seen.push(acct);
    if (acct === A) return J({ success: false, errors: [{ code: 4006, message: 'daily free allocation of 10,000 neurons' }] }, 429);
    const model = url.split('/ai/run/')[1]; return J({ success: true, result: { response: JSON.stringify({ 'apple#n': { s: 5, def: 'a fruit' } }), usage: { prompt_tokens: 500, completion_tokens: 100 } }, model }); } });
  const P = mk(m, { env: { GRABCAST_AI_KEY: '', CF_POOL: `${A}:ta\n${B}:tb\n${M}:tm`, CF_ACCOUNT_1: M, VIMG_POOL_SKIP: '0' }, budget: { cf2: 1e6 } });
  const r1 = await P.gen({ mode: 'lxdef', items: ITEMS }), r2 = await P.gen({ mode: 'lxdef', items: ITEMS });
  ok(r1 && r2 && r1.route === 'cf2' && seen.filter(x => x === A).length === 1 && !seen.includes(M), 'kho CF: 4006 → tài khoản kế ngay, không gọi lại tài khoản hết neuron, không tài khoản chính');
  ok(P.stats().used.cf2Dead.some(x => /4006/.test(x)), 'kho CF: ghi tài khoản hết neuron');
  const { a, b } = await P.judgePair({ mode: 'lxjudge', items: ITEMS });
  ok(a && b && a.fam === 'gpt-oss' && b.fam === 'llama', 'kho CF: giám khảo A gpt-oss-120b, B llama-3.3-70b (khác họ)');
  const m2 = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), cf2: () => J({ success: false, errors: [{ code: 4006 }] }, 429) });
  const P2 = mk(m2, { env: { GRABCAST_AI_KEY: '', CF_POOL: `${A}:ta\n${B}:tb`, VIMG_POOL_SKIP: '0' }, budget: { cf2: 1e6 } });
  ok(await P2.gen({ mode: 'lxdef', items: ITEMS }) === null && await P2.gen({ mode: 'lxdef', items: ITEMS }) === null && m2.calls.filter(c => c.url.includes('cloudflare.com')).length === 2, 'kho CF: mọi tài khoản 4006 → cả tuyến nghỉ, không gọi thêm');
}
// 7c) pilot 11: gpt-oss trên kho CF trả JSON bị cắt khi lô lớn → chia đôi lô, gộp kết quả
{
  const A = 'a'.repeat(32), I2 = [{ k: 'apple#n', w: 'apple' }, { k: 'pear#n', w: 'pear' }];
  const m = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), cf2: (url, body) => { const u = JSON.parse(body.messages[1].content || '[]'), ks = (Array.isArray(u) ? u : []).map(x => x.k);
    return J({ success: true, result: { response: ks.length > 1 ? '{"apple#n":{"s":5},"pear#n":{"s"' : JSON.stringify({ [ks[0]]: { s: 4 } }), usage: { prompt_tokens: 100, completion_tokens: 50 } } }); } });
  const P = createPool({ fetch: m.f, env: { CF_POOL: `${A}:t`, VIMG_POOL_SKIP: '0' }, lexaiUrl: LX, gcBase: GC, oidc: async () => 't', log: () => {}, sleep: async () => {}, budget: { cf2: 1e6 }, prompt: async r => ({ sys: 'S', user: JSON.stringify(r.items) }) });
  const r = await P.gen({ mode: 'lxdef', items: I2 });
  ok(r && r.out['apple#n'] && r.out['pear#n'] && P.stats().used.cf2Split === 1, 'kho CF: JSON bị cắt → chia đôi lô, gộp đủ mục');
}
// 7d) giám khảo C (27/10, đồng thuận 3): kho CF chọn họ THỨ BA (mistral) khi loại gpt-oss + llama, lời nhắn soát đối nghịch
{
  const A = 'a'.repeat(32), seenM = [], sys = [];
  const m = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), cf2: (url, body) => { const model = url.split('/ai/run/')[1]; seenM.push(model); sys.push(body.messages[0].content);
    return J({ success: true, result: { response: JSON.stringify({ 'apple#n': { s: 5 } }), usage: { prompt_tokens: 100, completion_tokens: 50 } } }); } });
  const P = createPool({ fetch: m.f, env: { CF_POOL: `${A}:t`, VIMG_POOL_SKIP: '0' }, lexaiUrl: LX, gcBase: GC, oidc: async () => 't', log: () => {}, sleep: async () => {}, budget: { cf2: 1e6 }, prompt: async r => ({ sys: 'S', user: JSON.stringify(r.items) }) });
  const c = await P.judge({ mode: 'lxjudge', items: ITEMS }, { chain: ['cf2'], slot: 'C', exclude: ['gpt-oss', 'llama'] });
  ok(c && c.fam === 'mistral' && /mistral-small-3\.1/.test(seenM.at(-1)) && sys.at(-1).startsWith(JUDGE_B_SYS.slice(0, 30)), 'giám khảo C: họ mistral trên kho CF, lời nhắn soát đối nghịch');
}
// 8) ngân sách GrabCast
{
  const m = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: gcEcho }); const P = mk(m, { budget: { gc: 1 } });
  ok(await P.gen({ mode: 'lxgen', items: ITEMS }) && await P.gen({ mode: 'lxgen', items: ITEMS }) === null, 'trần GrabCast lượt này');
}
// 8b) GrabCast ≤ 8.000 ký tự: lô dài bị chia đôi, gộp out
{
  const big = Array.from({ length: 8 }, (_, i) => ({ k: 'w' + i, gloss: 'x'.repeat(1500) }));
  const m = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: b => b.prompt.length > 8000 ? J({ detail: [{ msg: 'too long' }] }, 422) : J({ text: JSON.stringify(Object.fromEntries(JSON.parse(b.prompt.split('INPUT:\n')[1]).map(x => [x.k, { def: 'd' }]))), provider: b.provider, model: b.model }) });
  const r = await mk(m).gen({ mode: 'lxgen', items: big });
  ok(r && Object.keys(r.out).length === 8 && m.calls.filter(c => c.url.startsWith(GC)).every(c => c.body.prompt.length <= 8000), 'GrabCast: chia lô cho vừa 8.000 ký tự, đủ 8 mục');
}
// 8b2) 26/11: db_budget_guard (ngân sách DB GrabCast cạn, dành cho đăng bài FB/IG) → mọi tuyến GrabCast nghỉ ngay, không đập thêm
{
  const m = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: () => J({ error: { code: 'db_budget_guard' } }, 503) });
  const P = mk(m); await P.gen({ mode: 'lxgen', items: ITEMS }).catch(() => null); const k = m.calls.filter(c => c.url.includes('/api/owner-ai/generate')).length; await P.gen({ mode: 'lxgen', items: ITEMS }).catch(() => null);
  ok(k >= 1 && k <= 3 && m.calls.filter(c => c.url.includes('/api/owner-ai/generate')).length === k, 'db_budget_guard: mỗi tuyến GrabCast chỉ thử 1 lần rồi nghỉ (lượt sau không gọi thêm): ' + k);
}
// 8c) ai_exhausted → cả tuyến nghỉ; vision qua /api/owner-ai/vision
{
  const m = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: b => b.provider === 'gemini' ? J({ detail: { code: 'ai_exhausted' } }, 503) : gcEcho(b) });
  const P = mk(m); const r = await P.gen({ mode: 'lxgen', items: ITEMS }); const k = m.calls.filter(c => c.body.provider === 'gemini').length; await P.gen({ mode: 'lxgen', items: ITEMS });
  ok(r === null && k === 1 && !m.calls.some(c => c.body.provider === 'cloudflare') && m.calls.filter(c => c.body.provider === 'gemini').length === k, 'ai_exhausted GrabCast Gemini → không văn bản CF (cờ tắt), tuyến nghỉ, lượt sau không gọi lại');
  const mc = mock({ lexai: () => J({ error: 'no-model', diag: 'keys=0' }, 503), gc: b => b.provider !== 'cloudflare' ? J({ detail: { code: 'ai_exhausted' } }, 503) : gcEcho(b) });
  const rc = await mk(mc, { env: { AI_POOL_CF_TEXT: '1' } }).gen({ mode: 'lxgen', items: ITEMS });
  ok(rc && rc.route === 'gc-cf' && rc.model === '@cf/openai/gpt-oss-120b', 'cờ bật: CF gpt-oss-120b là dự phòng CUỐI chuỗi');
  const mv = mock({ gc: b => J({ text: '{"name":"apple"}', provider: 'cloudflare', model: '@cf/meta/llama-4-scout-17b-16e-instruct' }) });
  const v = await mk(mv).vision({ question: 'q', image: 'AAAA' });
  ok(v && v.route === 'gc-vision' && mv.calls[0].url === GC + '/api/owner-ai/vision' && mv.calls[0].body.image_b64 === 'AAAA' && mv.calls[0].body.mime === 'image/jpeg' && v.out.name === 'apple', 'vision: GrabCast /api/owner-ai/vision');
}
// 8d) chuẩn hình trả lời
{ const { normOut } = await import('../lib/ai-pool.mjs');
  ok(JSON.stringify(normOut({ k: 'a#n', s: 5 }, [{ k: 'a#n' }])) === '{"a#n":{"s":5}}' && JSON.stringify(normOut([{ k: 'a#n', s: 4 }], [{ k: 'a#n' }])) === '{"a#n":{"s":4}}' && normOut({ 'a#n': { s: 3 } }, [{ k: 'a#n' }])['a#n'].s === 3, 'normOut: mục trần / mảng → { k: … }'); }
// 9) Workers AI TÀI KHOẢN CHÍNH bị cấm: ai-pool không có tuyến tới nó
{
  const src = fs.readFileSync(new URL('../lib/ai-pool.mjs', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  ok(!/env\.AI\b|CLOUDFLARE_API_TOKEN|CF_AI_TOKEN(?!_2)|CF_ACCOUNT_ID|CF_ACCOUNT(?!_2)/.test(src), 'không tham chiếu Workers AI / token tài khoản chính');
  ok(['gen', 'judgeA', 'judgeB'].every(k => CHAINS[k].indexOf('cf2') > -1 && CHAINS[k].indexOf('cf2') < CHAINS[k].indexOf('gc-gemini')), 'chuỗi nền: Workers AI kho CF_POOL (cf2) trước GrabCast – dành ngân sách DB GrabCast cho đăng bài (25/11)');
ok(Object.values(CHAINS).flat().every(r => ['gem', 'lexai', 'gc-cf', 'cf2', 'gc-gemini', 'gc-vision', 'studio', 'cf2-vision'].includes(r)) && !JSON.stringify(CHAINS).includes('groq'), 'chuỗi chỉ gồm tuyến được phép (không còn Groq)');
  const lx = fs.readFileSync(new URL('../../functions/api/lexai.js', import.meta.url), 'utf8');
  ok(/stripBackgroundAI\(env\)/.test(lx) && !/env\.AI\.run/.test(lx), 'lexai: không gọi env.AI (tài khoản chính)');
}
// 10) lexai build = một nguồn prompt
{
  const p = build({ mode: 'lxjudge', items: [{ k: 'a#n', w: 'a', pos: 'n', def: 'x', ex: ['e'], tr: { es: 'b' } }] });
  ok(p && /lexicographer/.test(p.sys) && p.temp === 0.1 && JSON.parse(p.user)[0].k === 'a#n', 'build lxjudge');
  ok(build({ mode: 'xgen', lang: 'vi', items: [{ k: 1 }] }) === null && build({ mode: 'nope' }) === null, 'build từ chối yêu cầu sai');
  ok(build({ mode: 'vjudge', items: [{ k: 'x' }] }).models.includes('gemma-3-27b-it'), 'vjudge chấm được bằng Gemini/Gemma kho Lexkite');
}
// 11) các việc nền đã chuyển sang ai-pool
for (const f of ['../lexicon/expand/job.mjs', '../explain/job.mjs', '../scriptbank/job.mjs', '../vocab-img/judge.mjs']) {
  const s = fs.readFileSync(new URL(f, import.meta.url), 'utf8');
  ok(/from '(\.\.\/)+lib\/ai-pool\.mjs'/.test(s) && !/fetch\(API/.test(s), f + ' dùng ai-pool');
}
// 30/10: kho khoá GEMINI_POOL – đọc đúng loại, xoay khoá, 429 ngày → khoá nghỉ tới lượt đặt lại, 429 phút → Retry-After, không bao giờ ghi khoá ra nhật ký
{ const G1 = 'AIza' + 'a'.repeat(35), G2 = 'AQ.' + 'b'.repeat(30), Q1 = 'gsk_' + 'c'.repeat(40);
  ok(parseKeys(`# kho\n${G1}\n\n${G2}\n${G1}\n${Q1}`, 'gemini').join() === [G1, G2].join() && parseKeys(`${Q1}\n${G1}`, 'gemini').join() === G1, 'parseKeys: đúng loại (khoá gsk_ cũ bị bỏ), bỏ trùng/dòng lạ');
  let t = 1e6; const ring = keyRing([G1, G2], { now: () => t }); const a = ring.next(), b = ring.next(); ok(a.key === G1 && b.key === G2, 'keyRing xoay vòng');
  ring.park('k0', 60e3, 'minute'); ok(ring.next().key === G2 && ring.next().key === G2 && ring.live() === 1, 'keyRing: khoá nghỉ bị bỏ qua'); t += 61e3; ok(ring.live() === 2, 'keyRing: hết nghỉ thì dùng lại');
  const logs = [], seen = [];
  const f = async (url, init = {}) => { const body = init.body ? JSON.parse(init.body) : {}, h = init.headers || {}; seen.push(h['x-goog-api-key'] || h.Authorization);
    if (url.includes('generativelanguage') && url.includes('/models?')) return J({ models: [{ name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-3.8-flash-lite', supportedGenerationMethods: ['generateContent'] }] });
    if (url.includes('generativelanguage')) { if (h['x-goog-api-key'] === G1) return new Response('{"error":{"message":"Quota exceeded for metric generate_content_free_tier_requests, limit 250 PerDay"}}', { status: 429 });
      return J({ candidates: [{ content: { parts: [{ text: JSON.stringify({ 'apple#n': { s: 5 } }) }] } }] }); }
    if (url === LX && body.mode === 'ping') return J({ gemini: 0 });
    throw new Error('unexpected ' + url); };
  const P = createPool({ fetch: f, env: { GEMINI_POOL: `${G1}\n${G2}` }, lexaiUrl: LX, gcBase: GC, oidc: async () => 't', log: l => logs.push(l), sleep: async () => {}, now: () => t, prompt: async r => ({ sys: 'S', user: JSON.stringify(r.items) }) });
  const g = await P.gen({ mode: 'lxdef', items: ITEMS }); ok(g && g.route === 'gem' && /gemini-3\.8-flash/.test(g.model) && g.out['apple#n'].s === 5, 'gem: soạn bằng Gemini Flash mới nhất (đọc danh sách mô hình thật), khoá hết hạn mức ngày → khoá kế');
  const st = P.stats().keys; ok(st.gem.live === 1 && st.gem.parked.day === 1, 'gem: khoá hết hạn mức NGÀY nghỉ (không thử lại trong lượt)');
  const j = await P.judge({ mode: 'lxjudge', items: ITEMS }); ok(j && j.route === 'gem' && j.fam === 'gemini', 'gem: giám khảo A trả lời khi không còn tuyến khác');
  ok(!logs.join('\n').includes(G1) && !JSON.stringify(P.stats()).includes(G1) && !JSON.stringify(P.stats()).includes(G2), 'không bao giờ ghi khoá ra nhật ký/thống kê'); }
{ const g = pickModels('gem', ['models/gemini-2.5-flash', 'models/gemini-3.8-flash', 'models/gemini-3.8-flash-lite', 'models/gemini-4-flash-preview', 'models/gemini-3.6-flash', 'models/gemini-3.8-flash-image']);
  ok(g && g.gen[0] === 'gemini-4-flash-preview' && g.gen[1] === 'gemini-3.8-flash' && !g.gen.some(m => /lite|image/.test(m)), 'pickModels gem: Flash bản mới nhất từ danh sách thật, bỏ lite/image');
  ok(modelInfo('qwen/qwen3.8-27b').tier === 'M' && allowed('lxwsd', 'qwen/qwen3.8-27b') && !allowed('lxwsd', 'allam-2-7b'), 'qwen3.8-27b đủ chuẩn giám khảo C; allam-7b thì không');
  { const I = [{ k: 'a#n' }, { k: 'b#v' }], o1 = normOut([{ 'b#v': { ex0: 2 } }, { 'a#n': { ex0: 1 } }], I), o2 = normOut({ 'a#n': { 'a#n': { wk1: 1 } }, 'b#v': { wk1: 3 } }, I);
    ok(o1['a#n'].ex0 === 1 && o1['b#v'].ex0 === 2 && o2['a#n'].wk1 === 1 && o2['b#v'].wk1 === 3, 'normOut: mảng [{k:{…}}] (gpt-oss Groq) và tầng bọc trùng khoá → đúng mục'); }
  ok(pickModels('gem', []) === null && pickModels('khac', ['whisper-large-v3']) === null, 'pickModels: danh sách rỗng → giữ mặc định'); }
{ const G = 'AIza' + 'e'.repeat(35); let n503 = 0, slept = 0;
  const f = async url => { if (url.includes('/models?')) return J({ models: [{ name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] }] });
    if (url.includes('generativelanguage') && n503++ < 2) return new Response('{"error":{"code":503,"message":"The model is overloaded"}}', { status: 503 });
    if (url.includes('generativelanguage')) return J({ candidates: [{ content: { parts: [{ text: JSON.stringify({ 'apple#n': { s: 5 } }) }] } }] });
    if (url === LX) return J({ gemini: 0 }); throw new Error('unexpected ' + url); };
  const P = createPool({ fetch: f, env: { GEMINI_POOL: G }, lexaiUrl: LX, gcBase: GC, oidc: async () => 't', log: () => {}, sleep: async ms => { slept += ms; }, now: () => 1e12, prompt: async r => ({ sys: 'S', user: JSON.stringify(r.items) }) });
  const g = await P.gen({ mode: 'lxdef', items: ITEMS }, { chain: ['gem'] }); ok(g && g.route === 'gem' && n503 === 3 && slept >= 24e3 && slept <= 40e3, 'gem 503 quá tải: chờ rồi thử lại (không rơi ngay sang giám khảo yếu)'); }
// 23/11 (ja lô 1): parseJSON bền; lexai hết ngân sách chỉ ghi chú (Groq json_validate_failed đã gỡ cùng Groq 14/12)
{ let calls = 0; const f = async url => { if (url === LX) { calls++; return J({ gemini: 0 }); } throw new Error('x'); }, logs = [];
  const P = createPool({ fetch: f, env: {}, lexaiUrl: LX, gcBase: GC, oidc: async () => 't', log: l => logs.push(l), sleep: async () => {}, budget: { lexai: 0 }, prompt: async r => ({ sys: 'S', user: '[]' }) });
  await P.judge({ mode: 'lxjudge', items: ITEMS }, { chain: ['lexai'] }); ok(logs.some(l => /ℹ lxjudge lexai: hết ngân sách/.test(l)) && !logs.some(l => /✗ lxjudge lexai/.test(l)), 'lexai hết ngân sách → ghi chú ℹ, không phải ✗ lỗi'); }
// 13) hồi quy fr lô 3 (run 45729251346: 18/900 từ): mọi khoá Gemini 429 và GrabCast tắt (target-content gc=0, để dành đăng bài) → soạn + hai giám khảo
//     khác họ đều chạy bằng kho CF_POOL (cf2), không dừng shard, 0 lượt GrabCast (14/12: Groq đã bỏ, cf2 thay chỗ)
{ const A = 'a'.repeat(32), seen = [];
  const f = async (url, init = {}) => { seen.push(url);
    if (url.includes('generativelanguage') && url.includes('/models?')) return J({ models: [{ name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] }] });
    if (url.includes('generativelanguage')) return J({ error: { code: 429, message: 'Resource exhausted PerMinute' } }, 429);
    if (url.includes('api.cloudflare.com')) return J({ success: true, result: { response: JSON.stringify({ 'apple#n': { ok: true, score: 5 } }), usage: { prompt_tokens: 100, completion_tokens: 20 } } });
    if (url.startsWith(GC)) return J({ detail: 'GrabCast không được gọi' }, 500);
    throw new Error('unexpected ' + url); };
  const P = createPool({ fetch: f, env: { GRABCAST_AI_KEY: 'gk', GEMINI_POOL: Array.from({ length: 30 }, (_, i) => 'AIza' + 'g'.repeat(30) + i).join(','), CF_POOL: `${A}:t`, VIMG_POOL_SKIP: '0' },
    lexaiUrl: LX, gcBase: GC, oidc: async () => 't', log: () => {}, sleep: async () => {}, budget: { lexai: 0, gc: 0, cf2: 1e6 }, prompt: async () => ({ sys: 'S', user: 'U' }) });
  const g = await P.gen({ mode: 'lxgen', items: ITEMS }, { chain: ['cf2'] }); // như gen.mjs GEN_CHAIN khi bật trần neuron
  const { a } = await P.judgePair({ mode: 'lxaudit', items: ITEMS }, { exclude: [g && g.fam] });
  const b = a && await P.judge({ mode: 'lxaudit', items: ITEMS }, { chain: ['cf2'], slot: 'C', exclude: [g && g.fam, a.fam] }); // họ thứ ba (mistral) trên cùng kho
  ok(g && g.route === 'cf2' && a && a.route === 'cf2' && b && b.route === 'cf2' && new Set([g.fam, a.fam, b.fam]).size === 3 && !seen.some(u => u.startsWith(GC)),
    `mọi khoá Gemini 429 + GrabCast tắt → soạn + A + B đều cf2, 3 họ khác nhau, 0 lượt GrabCast (gen=${g && g.fam}, A=${a && a.route}/${a && a.fam}, B=${b && b.route}/${b && b.fam})`); }
console.log(`✓ ai-pool test: ${n} kiểm tra`);
