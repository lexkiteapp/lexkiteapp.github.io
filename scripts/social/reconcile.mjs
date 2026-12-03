// CI mỗi giờ (social-reconcile.yml): đối soát lịch hẹn ↔ bài đã đăng. POST /api/social-auto op reconcile (ký HMAC, chỉ đọc D1).
// Bài quá giờ mà chưa lên kênh → chạy 1 lượt autopilot (tự thử lại / chuyển Meta, cùng khóa chống trùng) rồi đo lại; còn lệch → issue social-alert KÈM MÃ LỖI cụ thể.
// GrabCast đang 503 db_budget_guard → không dồn gọi: chỉ báo (autopilot tự chuyển Meta; Neon hồi 00:00Z). Dùng: node scripts/social/reconcile.mjs
import { spawnSync } from 'node:child_process';
import { driveCliKey, driveSign } from '../video/library.mjs';
import { alert } from './alert.mjs';

const BASE = String(process.env.LEXKITE_API_BASE || 'https://lexkite.com').replace(/\/+$/, ''), key = driveCliKey();
export const post = async op => { const text = JSON.stringify({ op }); const r = await fetch(BASE + '/api/social-auto', { method: 'POST', headers: { 'Content-Type': 'application/json', ...driveSign(key, text) }, body: text, signal: AbortSignal.timeout(120e3) }).catch(() => null); return { status: r ? r.status : 0, j: r ? await r.json().catch(() => ({})) : {} }; };
export const codes = by => Object.entries(by || {}).map(([c, n]) => `${c}×${n}`).join(' ') || '-';
export const budgetStop = st => !!(st && st.breaker && st.breaker.until > Date.now() && /db_budget/i.test(String(st.breaker.code || '')));
if (process.argv[1] && process.argv[1].endsWith('reconcile.mjs')) {
  if (!key) { console.log('⏭ chưa có LEXKITE_DRIVE_CLI_KEY – bỏ qua'); process.exit(0); }
  let { status, j } = await post('reconcile');
  if (status === 429) { console.log('⏭ bỏ qua lượt:', j.error || 429); process.exit(0); }
  if (status !== 200) { console.error('✗ reconcile', status, j.error || ''); process.exit(1); }
  console.log(`đối soát: trễ ${j.lag.n} (${codes(j.lag.by_code)}) · published thiếu ID ${j.noid.n}`);
  if (j.lag.n) {
    const st = (await post('status')).j, bud = budgetStop(st && st.state);
    if (bud) console.log('⏸ GrabCast db_budget_guard: không chạy lại lượt (hồi 00:00Z); autopilot tự chuyển Meta cho FB/IG');
    else { const c = spawnSync(process.execPath, ['scripts/social/auto.mjs', 'run'], { stdio: 'inherit', encoding: 'utf8', timeout: 300e3, env: { ...process.env, NO_HEALTH_CHECK: '1' } }); if (c.status) console.log('⚠ lượt autopilot thoát mã', c.status); const r2 = await post('reconcile'); if (r2.j && r2.j.lag) { j = r2.j; console.log(`sau cứu: trễ ${j.lag.n} (${codes(j.lag.by_code)})`); } else console.log('⏭ không đo lại được sau cứu:', r2.status, r2.j.error || ''); }
  }
  if (j.lag.n) await alert({ k: 'reconcile-lag', text: `Lexkite đối soát: ${j.lag.n} bài quá giờ hẹn >30 phút chưa lên kênh. Mã lỗi: ${codes(j.lag.by_code)}.\n` + j.lag.items.slice(0, 8).map(i => `- ${i.clip} @ ${i.ch} (${i.platform}) trễ ${i.late_min}′ ${i.code || i.state}`).join('\n') });
  if (j.noid.n) await alert({ k: 'reconcile-noid', text: `Lexkite đối soát: ${j.noid.n} bài đánh dấu đã đăng nhưng KHÔNG có post_id (không chứng minh được):\n` + j.noid.items.slice(0, 8).map(i => `- ${i.clip} @ ${i.ch}`).join('\n') });
}
