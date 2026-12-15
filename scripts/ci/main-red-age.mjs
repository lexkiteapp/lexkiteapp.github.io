#!/usr/bin/env node
// Health sweep (23/11, máy gác main đỏ): workflow nào ĐỎ trên main quá 24 giờ mà chưa ai xử lý → tự mở issue nhãn `main-red` (teacher-motion đỏ 3 ngày không ai thấy).
// Hết đỏ → tự đóng issue. Không mở lặp (1 issue mở / workflow). Chạy cùng main-red-retry.yml (nhịp 30 phút).
//   node scripts/ci/main-red-age.mjs [--dry]     Env: GITHUB_TOKEN, GITHUB_REPOSITORY.   Test thuần: scripts/test/main-guards.mjs (redSince, issueFor).
import { isMain } from '../lib/is-main.mjs';
import { ghFetch, yieldToGate } from './gh-api.mjs';
import { AUTO_EVENTS } from './main-red-sweep.mjs';

export const LABEL = 'main-red', STALE_LABEL = 'main-red-stale', ESCALATE_H = 48, MAX_AGE_H = 24, MIN_REDS = 2, SKIP = new Set(['cancelled', 'skipped']);
/** Hàm thuần: chỉ giữ lượt TỰ ĐỘNG (push/schedule/workflow_run, như main-red-sweep). Chỉ đếm push thì workflow đã bỏ trigger push (word-audio) hoặc đã xanh ở lượt lịch (teacher-motion, i18n) kẹt "main đỏ" mãi. Lượt tay không tính. */
export const autoRuns = runs => (runs || []).filter(r => AUTO_EVENTS.includes(r.event));
/** Hàm thuần: runs tự động trên main của 1 workflow (mọi trạng thái, mới→cũ) → mốc ISO lượt đỏ ĐẦU TIÊN của chuỗi đỏ hiện tại; null nếu lượt xong gần nhất không đỏ. */
export function redSince(runs) {
  const done = (runs || []).filter(r => r.status === 'completed' && !SKIP.has(r.conclusion));
  if (!done.length || done[0].conclusion !== 'failure') return null;
  let since = done[0];
  for (const r of done) { if (r.conclusion === 'failure') since = r; else break; }
  return since.created_at;
}
/** Hàm thuần: số lượt đỏ LIỀN của chuỗi đỏ hiện tại (bỏ huỷ/skip); 0 nếu lượt xong gần nhất không đỏ. */
export function redCount(runs) {
  const done = (runs || []).filter(r => r.status === 'completed' && !SKIP.has(r.conclusion)); let n = 0;
  for (const r of done) { if (r.conclusion === 'failure') n++; else break; }
  return n;
}
/** Hàm thuần: lượt đỏ ĐẦU của chuỗi hiện tại (commit gây lỗi) hoặc null. */
export function firstRedRun(runs) {
  const done = (runs || []).filter(r => r.status === 'completed' && !SKIP.has(r.conclusion)); let f = null;
  for (const r of done) { if (r.conclusion === 'failure') f = r; else break; }
  return f;
}
/** Hàm thuần: issue main-red còn mở, workflow vẫn đỏ > ESCALATE_H giờ mà chưa có nhãn main-red-stale → cần nhắc (1 lần). */
export const needsEscalation = (since, issue, now = Date.now()) => !!issue && stale(since, now, ESCALATE_H) && !(issue.labels || []).some(l => (l.name || l) === STALE_LABEL);
/** Hàm thuần: có phải mở issue không = đỏ ≥ MIN_REDS lượt tự động liền (chặn mù 24/11: frame-consistency đỏ 3 lượt, 0 issue) HOẶC đỏ > 24 giờ. */
export const reportable = (runs, now = Date.now()) => redCount(runs) >= MIN_REDS || stale(redSince(runs), now);
/** Hàm thuần: đỏ từ `since` tới `now` có quá maxH giờ không. */
export const stale = (since, now = Date.now(), maxH = MAX_AGE_H) => !!since && now - Date.parse(since) > maxH * 36e5;
/** 05/12 (403 rate limit): hỏi lịch sử TỪNG workflow (~290 lệnh/lượt × 6 lượt/giờ ≈ 1.800 lệnh/giờ GITHUB_TOKEN) → lượt thường chỉ hỏi workflow có lượt đỏ gần đây trên main hoặc đang có issue mở;
 *  quét ĐỦ mọi workflow vẫn chạy mỗi 6 giờ (10 phút đầu của giờ chia hết cho 6) để bắt workflow thưa đã đỏ ngoài cửa sổ liệt kê. */
export const fullSweepDue = (now = Date.now()) => { const d = new Date(now); return d.getUTCHours() % 6 === 0 && d.getUTCMinutes() < 15; };
export const toCheck = (wfs, failed, issues, full) => { if (full) return wfs; const ids = new Set(failed.map(r => r.workflow_id)), titles = new Set(issues.map(i => i.title)); return wfs.filter(w => ids.has(w.id) || titles.has(issueTitle(w.name)) || titles.has(legacyTitle(w.name))); };
export const issueTitle = name => `main đỏ: ${name}`;
const legacyTitle = name => `main đỏ > ${MAX_AGE_H} giờ: ${name}`;   // issue cũ vẫn khớp, không mở lặp
/** Hàm thuần: issue mở của workflow này đã có chưa (khớp tiêu đề). */
export const hasIssue = (issues, name) => (issues || []).some(i => i.title === issueTitle(name) || i.title === legacyTitle(name));

async function main() {
  const dry = process.argv.includes('--dry'), repo = process.env.GITHUB_REPOSITORY, tok = process.env.GITHUB_TOKEN;
  if (!repo || !tok) { console.error('thiếu GITHUB_REPOSITORY / GITHUB_TOKEN'); process.exit(2); }
  if (!dry && await yieldToGate(tok)) return;
  const api = async (p, init = {}) => { const r = await ghFetch(`https://api.github.com/repos/${repo}${p}`, { ...init, headers: { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json', ...(init.body ? { 'content-type': 'application/json' } : {}) } }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
  const wfs = []; for (let p = 1; p <= 5; p++) { const j = (await api(`/actions/workflows?per_page=100&page=${p}`)).json.workflows || []; wfs.push(...j.filter(w => w.state === 'active')); if (j.length < 100) break; }
  const open = ((await api(`/issues?state=open&labels=${LABEL}&per_page=100`)).json || []).filter(i => !i.pull_request);
  if (!dry) await api('/labels', { method: 'POST', body: JSON.stringify({ name: LABEL, color: 'b60205' }) });   // đã có → 422, bỏ qua
  let red = 0, opened = 0, closed = 0, escalated = 0;
  const full = process.argv.includes('--full') || fullSweepDue(), failed = [];
  if (!full) for (let p = 1; p <= 5; p++) { const r = await api(`/actions/runs?branch=main&status=failure&per_page=100&page=${p}`); if (r.status !== 200) throw new Error(`liệt kê lượt đỏ → ${r.status}`); const a = r.json.workflow_runs || []; failed.push(...a); if (a.length < 100) break; }
  const check = toCheck(wfs, failed, open, full);
  for (const w of check) {
    const runs = autoRuns((await api(`/actions/workflows/${w.id}/runs?branch=main&status=completed&per_page=50`)).json.workflow_runs);
    const since = redSince(runs), issue = open.find(i => i.title === issueTitle(w.name) || i.title === legacyTitle(w.name));
    if (!since) { if (issue) { closed++; console.log(`${w.name}: hết đỏ → đóng #${issue.number}`); if (!dry) { await api(`/issues/${issue.number}/comments`, { method: 'POST', body: JSON.stringify({ body: 'Workflow đã xanh lại trên main → tự đóng.' }) }); await api(`/issues/${issue.number}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed' }) }); } } continue; }
    red++;
    if (issue && needsEscalation(since, issue)) {   // 15/12: font-audit/stitch-diff đỏ 2–3 ngày dù issue đã mở (#4106, #3959) – issue mở mà không ai xử lý → gắn nhãn + nhắc 1 lần, bảng sức khoẻ/điều phối thấy
      escalated++; console.log(`::error title=main đỏ > ${ESCALATE_H} giờ::${w.name} đỏ từ ${since}, issue #${issue.number} chưa xử lý`);
      if (!dry) { await api('/labels', { method: 'POST', body: JSON.stringify({ name: STALE_LABEL, color: '5319e7' }) }); await api(`/issues/${issue.number}/labels`, { method: 'POST', body: JSON.stringify({ labels: [STALE_LABEL] }) });
        await api(`/issues/${issue.number}/comments`, { method: 'POST', body: JSON.stringify({ body: `⏰ **${w.name}** vẫn đỏ trên main từ ${since} (> ${ESCALATE_H} giờ), issue chưa có người xử lý. Cổng 'main đỏ – chờ' đang chặn các PR chạm workflow này → ưu tiên P0 (PR gắn \`main-red-fix\`).` }) }); }
    }
    if (!reportable(runs) || issue) continue;
    const first = firstRedRun(runs), pr = first ? ((await api(`/commits/${first.head_sha}/pulls`)).json || [])[0] : null, owner = pr && pr.user && pr.user.type !== 'Bot' ? pr.user.login : null;
    console.log(`::warning title=main đỏ::${w.name} đỏ từ ${since} (${redCount(runs)} lượt liền)`);
    opened++;
    if (!dry) await api('/issues', { method: 'POST', body: JSON.stringify({ title: issueTitle(w.name), labels: [LABEL], ...(owner ? { assignees: [owner] } : {}), body: `Workflow **${w.name}** (\`${w.path}\`) đỏ trên main từ ${since} (${redCount(runs)} lượt tự động liền hoặc > ${MAX_AGE_H} giờ), chưa ai xử lý.\n\nChủ: ${pr ? `PR gây lỗi #${pr.number} (@${owner || 'bot'}) – commit \`${first.head_sha.slice(0, 8)}\`` : first ? `commit \`${first.head_sha.slice(0, 8)}\` (không thấy PR)` : 'không rõ'}.\n\nChủ workflow/điều phối: sửa gốc (không nới ngưỡng) hoặc giao phiên sửa. Issue tự đóng khi workflow xanh lại.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)` }) });
  }
  console.log(`main-red-age: ${check.length}/${wfs.length} workflow${full ? ' (quét đủ)' : ''}, ${red} đỏ, ${opened} issue mở mới, ${closed} đóng, ${escalated} nhắc quá hạn`);
}
if (isMain(import.meta.url)) main().catch(e => { console.error(e); process.exit(1); });
