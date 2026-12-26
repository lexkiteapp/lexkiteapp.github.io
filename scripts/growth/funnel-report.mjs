// Báo cáo tuần của phễu (docs/RETENTION.md §10): gom 7 tin hằng ngày (<!-- fdj:{…} -->, chỉ số đếm) → bảng máy mới → câu đầu → xong bài 1 → D1 → D7 + "điểm gãy lớn nhất" + 3 ngưỡng cảnh báo.
// node scripts/growth/funnel-report.mjs [--dry]   (chạy sau funnel-digest; mỗi tuần ISO đăng đúng 1 lần, khi đã đủ 7 ngày liên tiếp; cần GITHUB_TOKEN)
import { isMain } from '../lib/is-main.mjs';
import { GATE } from './funnel-digest.mjs';
import { isoWeek } from '../../functions/api/_funnel.js'; // một nguồn tuần ISO với phễu D0
// 3 ngưỡng cảnh báo – chỉ được NÂNG (docs/RETENTION.md §10); thiếu mẫu (< MIN_N máy) → "chưa đủ mẫu", không cảnh báo giả.
export const ALERT = { fa: 30, d1: 15, d7: 8 }, MIN_N = 30; // % máy mới có câu đầu · D1 · D7+
const pct = (a, b) => (b > 0 ? Math.round((a / b) * 1000) / 10 : null), show = p => (p == null ? '–' : p + '%');
const dAdd = (day, n) => new Date(Date.parse(day + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
/** Rút các khối <!-- fdj:{…} --> từ bình luận (mới → cũ); trùng ngày giữ bản đầu; bỏ khối hỏng. */
export function parseDays(comments) {
  const by = new Map();
  for (const c of comments || []) for (const m of String(c.body || c).matchAll(/<!-- fdj:(\{.*?\}) -->/g)) {
    try { const o = JSON.parse(m[1]); if (/^\d{4}-\d{2}-\d{2}$/.test(o.day) && !by.has(o.day)) by.set(o.day, o); } catch { /* bỏ */ }
  }
  return [...by.values()].sort((a, b) => (a.day < b.day ? -1 : 1));
}
/** Chọn 7 ngày liên tiếp kết thúc ở ngày mới nhất; null nếu thiếu ngày (không điền số giả). */
export function lastWeek(days) {
  if (!days.length) return null;
  const end = days[days.length - 1].day, want = Array.from({ length: 7 }, (_, i) => dAdd(end, i - 6)), m = new Map(days.map(d => [d.day, d]));
  return want.every(d => m.has(d)) ? want.map(d => m.get(d)) : null;
}
export function rollup(week) {
  const t = { views: 0, ctas: 0, app: 0, fl: 0, new: 0, fa: 0, l1: 0, n1: 0, d1: 0, n7: 0, d7: 0 };
  for (const d of week) for (const k in t) t[k] += d[k] || 0;
  return { ...t, from: week[0].day, to: week[week.length - 1].day, fa_p: pct(t.fa, t.new), l1_p: pct(t.l1, t.new), d1_p: pct(t.d1, t.n1), d7_p: pct(t.d7, t.n7) };
}
/** Điểm gãy lớn nhất = bước có tỉ lệ giữ thấp nhất trong chuỗi máy mới → câu đầu → xong bài 1 (theo máy mới) → D1 → D7 (theo nhóm tuổi). */
export function breakpoint(r) {
  const steps = [['máy mới → câu đầu', r.fa_p, r.new], ['máy mới → xong bài 1', r.l1_p, r.new], ['D1', r.d1_p, r.n1], ['D7+', r.d7_p, r.n7]].filter(s => s[1] != null && s[2] >= MIN_N);
  if (!steps.length) return null;
  return steps.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
}
export function alerts(r) {
  const chk = (name, p, n, min) => (p == null || n < MIN_N ? `${name}: chưa đủ mẫu (${n} máy < ${MIN_N})` : p < min ? `⚠ ${name} ${p}% < ngưỡng ${min}%` : `✓ ${name} ${p}% ≥ ${min}%`);
  return [chk('Câu đầu', r.fa_p, r.new, ALERT.fa), chk('D1', r.d1_p, r.n1, ALERT.d1), chk('D7+', r.d7_p, r.n7, ALERT.d7)];
}
export function report(week) {
  const r = rollup(week), bp = breakpoint(r);
  const L = [`**Phễu tuần ${isoWeek(r.to)}** (${r.from} → ${r.to}, 7 ngày liên tiếp, người thật – số đếm theo thiết bị)`, '',
    '| Ngày | Máy mới | Câu đầu | Xong bài 1 | D1 | D7+ |', '|---|--:|--:|--:|--:|--:|',
    ...week.map(d => `| ${d.day} | ${d.new} | ${show(pct(d.fa, d.new))} | ${show(pct(d.l1, d.new))} | ${show(pct(d.d1, d.n1))} (${d.n1}) | ${show(pct(d.d7, d.n7))} (${d.n7}) |`),
    `| **Tuần** | **${r.new}** | **${show(r.fa_p)}** | **${show(r.l1_p)}** | **${show(r.d1_p)}** (${r.n1}) | **${show(r.d7_p)}** (${r.n7}) |`, '',
    `Điểm gãy lớn nhất: **${bp || 'chưa đủ mẫu'}**.`, '', ...alerts(r).map(x => '- ' + x),
    '', `_Cổng xong bài đầu / mở app ≥ ${GATE.fl}% (GROWTH-1M §0). Mẫu số D1 = máy mới hôm trước, D7+ = máy mới 7 ngày trước. Mốc cũ 6/12: D1 21%, D7 16%._`, `<!-- fw:${isoWeek(r.to)} -->`];
  return L.join('\n');
}
async function main() {
  const dry = process.argv.includes('--dry'), E = process.env, { ghApi } = await import('../ci/gh-api.mjs'), R = `/repos/${E.GITHUB_REPOSITORY || 'lexkiteapp/lexkiteapp.github.io'}`;
  const gh = async p => { const x = await ghApi('GET', R + p, {}); if (x.status >= 400) throw new Error(`GET ${p.slice(0, 50)} → ${x.status}`); return typeof x.body === 'string' ? JSON.parse(x.body) : x.body; };
  const issue = ((await gh('/issues?state=open&labels=growth-funnel&per_page=20')) || []).find(i => (i.body || '').includes('<!-- growth-funnel -->'));
  if (!issue) return console.log('chưa có issue phễu');
  const comments = (await gh(`/issues/${issue.number}/comments?per_page=100&sort=created&direction=desc`)) || [];
  const week = lastWeek(parseDays(comments));
  if (!week) return console.log('::notice::funnel-report: chưa đủ 7 ngày liên tiếp – bỏ lượt');
  const md = report(week); console.log(md);
  if (dry || comments.some(c => (c.body || '').includes(`<!-- fw:${isoWeek(week[6].day)} -->`))) return;
  const x = await ghApi('POST', `${R}/issues/${issue.number}/comments`, { data: JSON.stringify({ body: md }) });
  if (x.status >= 400) throw new Error('POST → ' + x.status);
}
if (isMain(import.meta.url)) main().catch(e => { console.error(e.message); process.exit(1); });
