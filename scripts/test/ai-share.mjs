// Người dùng LUÔN được ưu tiên quota AI (23/11): việc nền khai kho Workers AI (cf_pool) trong sổ, canary, content-factory không đốt quota khi không còn chỗ gộp, cổng phạm vi trên push nhánh. 14/12/2026: Gemini bỏ hẳn → trần/cầu dao Gemini (scripts/lib/ai-share.mjs) gỡ cùng; ai-pool tự giữ ngân sách cf2/gc theo lượt. Thoát 1 nếu sai.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { createPool } from '../lib/ai-pool.mjs';
import { classify, verdict, shouldOpen } from '../ci/ai-canary.mjs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// push: … branches-ignore: [main…] (quét từng dòng, không regex nhiều tầng)
const pushIgnoresMain = y => { const L = y.split('\n'), i = L.findIndex(l => /^  push:\s*$/.test(l)); if (i < 0) return false; for (let k = i + 1; k < L.length && /^\s/.test(L[k]); k++) if (/^\s+branches-ignore:\s*\[?\s*main/.test(L[k])) return true; return false; };
const reg = JSON.parse(fs.readFileSync('infra/jobs.json', 'utf8'));

// ---- 1) mọi workflow CÓ LỊCH mà gọi ai-pool bằng kho CF_POOL phải khai tài nguyên cf_pool trong sổ → jobs-check chặn chồng giờ, không còn việc nền "vô hình" ăn neuron (ai-golden, vocab-img-scene…)
const byWf = Object.fromEntries(reg.jobs.filter(j => j.workflow).map(j => [j.workflow, j]));
ok(reg.resources.cf_pool && !reg.resources.gemini && !JSON.stringify(reg).includes('gemini_calls'), 'sổ: có tài nguyên cf_pool, không còn tài nguyên/ước tính gemini');
for (const f of fs.readdirSync('.github/workflows').filter(f => f.endsWith('.yml'))) {
  const y = fs.readFileSync(path.join('.github/workflows', f), 'utf8');
  if (!/^\s*schedule:/m.test(y) || !/scripts\/lib\/ai-pool\.mjs|AI_POOL_CF2_NEURONS|LEASE_AI_B_NEURONS/.test(y) || !/CF_POOL: \$\{\{ secrets\.CF_POOL \}\}/.test(y)) continue;
  const j = byWf[f]; ok(j && (j.resources || []).includes('cf_pool'), `${f}: có lịch + dùng kho CF_POOL cho ai-pool nhưng chưa khai tài nguyên cf_pool trong infra/jobs.json`);
}
ok((byWf['ai-golden.yml'].resources || []).includes('cf_pool') && (byWf['content-factory.yml'].resources || []).includes('cf_pool'), 'ai-golden + content-factory khai cf_pool → jobs-check chặn chồng giờ với job dùng kho CF khác');
ok(!fs.existsSync('scripts/ai-keys-sync.mjs') && !fs.existsSync('.github/workflows/ai-keys-sync.yml') && !fs.readdirSync('.github/workflows').some(f => /GEMINI_POOL/.test(fs.readFileSync(path.join('.github/workflows', f), 'utf8'))), 'không còn workflow/script đồng bộ khoá Gemini và không workflow nào đọc GEMINI_POOL');

// ---- 2) ai-pool: trần neuron cf2 theo việc – hết trần → dừng nhẹ (null), không gọi thêm
{ const calls = { cf2: 0 };
  const mk = budget => createPool({ env: { CF_POOL: 'b'.repeat(32) + ':t', VIMG_POOL_SKIP: '0' }, budget, log: () => {}, sleep: async () => {},
    fetch: async u => {
      const j = o => ({ ok: true, status: 200, json: async () => o, text: async () => JSON.stringify(o), headers: { get: () => null } });
      if (/api\.cloudflare\.com/.test(u)) { calls.cf2++; return j({ success: true, result: { response: '{"a":{"ok":1}}', usage: { prompt_tokens: 10, completion_tokens: 5 } } }); }
      return { ok: false, status: 404, json: async () => ({}), text: async () => '', headers: { get: () => null } };
    } });
  const req = { mode: 'lxgen', lang: 'vi', items: [{ k: 'a', w: 'a' }] };
  let p = mk({ cf2: 1e6 }); const r = []; for (let i = 0; i < 4; i++) r.push(await p.gen(req));
  ok(calls.cf2 === 4 && r.every(x => x && x.out && x.route === 'cf2'), `đủ neuron: ${calls.cf2} lượt, tuyến cf2`);
  calls.cf2 = 0; p = mk({ cf2: 0 }); ok(await p.gen(req) === null && calls.cf2 === 0, 'trần cf2 = 0 → không gọi Workers AI, kết quả null (bỏ qua trung tính, không ném lỗi)'); }

// ---- 4) canary
ok(classify(200, { out: { w: 1 }, tier: 'high' }) === 'ok' && classify(200, { out: {}, tier: 'low' }) === 'bad' && classify(500, null) === 'bad' && classify(429, { error: 'quota', msg: 'quota.daily' }) === 'skip' && classify(429, { error: 'quota', msg: 'quota.busy' }) === 'bad', 'canary phân loại ok/bad/skip (quota khách ≠ lỗi, báo bận = lỗi)');
ok(!verdict(['ok', 'ok', 'ok', 'ok']).red && verdict(['ok', 'bad', 'ok', 'ok']).red && !verdict(['skip', 'skip']).red && !verdict([]).red && verdict(['bad']).rate === 1, 'canary đỏ khi > 5 % lỗi; mù (không đo) thì không phán');
ok(shouldOpen(true, true, false) && !shouldOpen(true, false, false) && !shouldOpen(true, true, true) && !shouldOpen(false, true, false), 'issue chỉ mở khi đỏ 2 lượt liền, không mở lặp');
const cj = byWf['ai-canary.yml']; ok(cj && cj.cron[0] === '23 */3 * * *' && /issues: write/.test(fs.readFileSync('.github/workflows/ai-canary.yml', 'utf8')), 'ai-canary có lịch 3 giờ trong sổ + quyền issues');

// ---- 5) content-factory: không đốt quota khi không còn chỗ gộp
const cf = fs.readFileSync('.github/workflows/content-factory.yml', 'utf8');
ok(/size-budget\.mjs > sb\.log/.test(cf) && /\{"include":\[\],"parallel":1\}/.test(cf) && /\[ "\$free" -lt 50 \]/.test(cf), 'content-factory: size-budget đỏ/< 50 KB chỗ → plan rỗng, gen không chạy (quota giữ cho người dùng)');

// ---- 6) workflow dùng kho CF_POOL cho ai-pool trên push nhánh ≠ main phải có cổng phạm vi (merge main vào nhánh làm `paths` khớp oan → PR nào cũng đốt quota – 23/11 say-native #1945/#1953)
for (const f of fs.readdirSync('.github/workflows').filter(f => f.endsWith('.yml'))) {
  const y = fs.readFileSync(path.join('.github/workflows', f), 'utf8');
  if (!/secrets\.CF_POOL/.test(y) || !pushIgnoresMain(y)) continue;
  ok(/needs:\s*scope/.test(y) && /merge-base/.test(y) && /needs\.scope\.outputs\.run\s*==\s*'1'/.test(y), `${f}: dùng kho CF_POOL trên push nhánh ≠ main → phải có job \`scope\` (đổi file của nó so với merge-base với main) – không thì mọi PR đốt quota`);
}
{ const sn = fs.readFileSync('.github/workflows/say-native.yml', 'utf8');
  ok(/PIPESTATUS\[0\]/.test(sn) && /khoá liên tiếp 429/.test(sn) && /hết quota AI/.test(sn) && /exit 0/.test(sn), 'say-native: hết quota AI (429 hàng loạt, 0 nghĩa giữ được) → kết thúc trung tính, không đỏ PR');
  ok(/timeout-minutes: 34/.test(sn) && /--max-min "\$LX_MAX"/.test(sn), 'say-native: bước dịch có hạn riêng < 40 phút của job + trần phút ngắn hơn trên nhánh');
  ok(/AbortSignal\.timeout/.test(fs.readFileSync('scripts/lib/ai-pool.mjs', 'utf8')), 'ai-pool: mỗi lần fetch có hạn (socket treo không kéo job tới timeout)');
  ok(/^\s*schedule:/m.test(sn) && byWf['say-native.yml'] && (byWf['say-native.yml'].resources || []).includes('cf_pool'), 'say-native có lịch bù trên main + khai tài nguyên cf_pool trong sổ'); }
console.log(`✓ ai-share: ${n} kiểm tra đạt (khai cf_pool trong sổ, trần neuron cf2, canary AI, content-factory không đốt quota)`);
