// Tóm tắt phễu hằng ngày → 1 comment vào issue "Phễu tăng trưởng – hằng ngày" (nhãn growth-funnel; chủ nhận qua thông báo GitHub như ci-queue-report).
// Mỗi ngày đúng 1 tin (dấu ngày <!-- fd:YYYY-MM-DD --> chống trùng khi chạy lại), gửi lúc 08:05 giờ VN (ngoài giờ yên lặng). Chỉ số đếm tổng hợp.
// node scripts/growth/funnel-digest.mjs [--dry]   (cần STUDIO_CALLBACK_SECRET, LEXKITE_CI_HEADER)
import { isMain } from '../lib/is-main.mjs';
const arrow = (a, b) => (b > 0 ? (a >= b ? '▲' : '▼') + ' ' + Math.abs(Math.round(((a - b) / b) * 100)) + '%' : (a > 0 ? '▲ mới' : '–'));
const pct = (a, b) => (b > 0 ? Math.round((a / b) * 1000) / 10 + '%' : '–');
// Cổng tuần của kế hoạch 30 ngày (docs/GROWTH-1M.md §0) – đổi ngưỡng ở đây khi §0 đổi.
export const GATE = { start: 40, fl: 20 }; // % làm quiz / xem /go · % xong bài đầu / máy mới vào app
export function weekLine(w) {
  if (!w) return '';
  const ok = (a, b, min) => (b > 0 ? (a / b) * 100 >= min ? '✓' : '✗' : '–');
  return `- 7 ngày từ ${w.from}: /go **${w.views}** → làm quiz **${w.starts}** (${pct(w.starts, w.views)} ${ok(w.starts, w.views, GATE.start)} cổng ≥ ${GATE.start}%) → mở app **${w.app}** → xong bài đầu **${w.fl}** (${pct(w.fl, w.app)} ${ok(w.fl, w.app, GATE.fl)} cổng ≥ ${GATE.fl}%)`;
}
/** Bảng phễu theo nguồn (W1-1): máy mới → câu đầu → xong bài 1 → D1 → D7+ (+ chia sẻ). Số đếm theo thiết bị; D1/D7+ theo ngày địa phương của máy. */
export function srcTable(f) {
  if (!f || !f.rows || !f.rows.length) return [];
  const c = (a, b) => `${a}${b > 0 ? ` (${pct(a, b)})` : ''}`;
  const line = r => `| ${r.src} | ${r.new} | ${c(r.fa, r.new)} | ${c(r.l1, r.new)} | ${c(r.d1, r.n1)} / ${r.n1} | ${c(r.d7, r.n7)} / ${r.n7} | ${c(r.sh, r.new)} |`;
  return ['', `Phễu theo nguồn – máy mới ${f.day} (D1: nhóm ${f.c1} · D7+: nhóm ${f.c7}):`, '', '| Nguồn | Máy mới | Câu đầu | Xong bài 1 | D1 | D7+ | Chia sẻ |', '|---|--:|--:|--:|--:|--:|--:|', ...f.rows.map(line), line({ ...f.total, src: '**Tổng**' })];
}
/** Bảng D0 (docs/specs/funnel.md §D0): Dn = máy học ở ngày nhóm + n ÷ máy mới ngày đó (nhóm đủ tuổi, 28 ngày) · phút/phiên mỗi ngày học (7 ngày). Ngày địa phương. */
export function d0Table(x) {
  if (!x || !x.all) return [];
  const v = (p, n) => (p == null ? '–' : `${p}%`) + ` / ${n}`, f = a => (a == null ? '–' : a);
  const line = (k, r) => `| ${k} | ${r.new} | ${v(r.d1, r.n1)} | ${v(r.d7, r.n7)} | ${f(r.mins)} | ${f(r.spd)} | ${r.act} |`;
  const sec = (arr, pre) => (arr && arr.length ? arr.map(r => line(pre + r.k, r)) : []);
  return ['', `D0 – theo nhóm (máy, ngày địa phương; D1/D7 nhóm đủ tuổi trong 28 ngày tới ${x.yesterday}, phút/phiên 7 ngày):`, '',
    '| Nhóm | Máy mới 7 ngày | D1 / nhóm | D7 / nhóm | Phút chấm bài/ngày | Phiên/ngày học | Máy·ngày học |', '|---|--:|--:|--:|--:|--:|--:|',
    line('**Tất cả**', x.all), ...sec(x.w, 'tuần '), ...sec(x.p, 'nền tảng '), ...sec(x.l, 'ngôn ngữ '), ...sec(x.f, 'cờ '), '', '_D7 ở bảng này = học đúng ngày thứ 7 (bảng nguồn: D7+ = mở lại từ ngày 7). Phút chấm bài chỉ cộng khoảng giữa hai lần chấm ≤ 90 s – không so thẳng với đích "phiên 5 phút"._'];
}
/** Bản gọn số đếm cho sổ tuần (docs/RETENTION.md §10): chỉ số đếm tổng hợp, KHÔNG vid/email/nguồn chi tiết. Đi kèm mỗi tin hằng ngày dưới dạng <!-- fdj:{…} -->. */
export function compact(d) {
  const t = (d.src && d.src.total) || {}, a = (d.d0 && d.d0.all) || {}, n = x => (Number.isFinite(x) ? x : 0);
  return { day: d.day, views: n(d.views), ctas: n(d.ctas), app: n(d.app), fl: n(d.fl), new: n(t.new), fa: n(t.fa), l1: n(t.l1), n1: n(t.n1), d1: n(t.d1), n7: n(t.n7), d7: n(t.d7), mins: a.mins == null ? null : a.mins, spd: a.spd == null ? null : a.spd };
}
export function format(d) {
  const L = [`**Phễu ${d.day}** (người thật, so với hôm trước)`, '',
    `- Xem trang /go: **${d.views}** ${arrow(d.views, d.prevViews)} · bấm tải: **${d.ctas}** ${arrow(d.ctas, d.prevCtas)} (${pct(d.ctas, d.views)})`,
    `- Mở app từ link kênh: **${d.app}** ${arrow(d.app, d.prevApp)} · xong bài đầu: **${d.fl}** ${arrow(d.fl, d.prevFl)} (${pct(d.fl, d.app)})`];
  if (d.week) L.push(weekLine(d.week));
  L.push(...srcTable(d.src));
  L.push(...d0Table(d.d0));
  if (d.install && d.install.length) L.push('', '| Cài app | xem lời mời | bấm | tỷ lệ | nút Tải |', '|---|--:|--:|--:|--:|', ...d.install.map(r => `| ${r.plat} | ${r.seen} | ${r.click} | ${r.clickPct == null ? '–' : r.clickPct + '%'} | ${r.btn} |`));
  if (d.share && d.share.open) L.push('', `Chia sẻ (7 ngày): mở thẻ **${d.share.open}** → gửi **${d.share.send}** (${d.share.sendPct == null ? '–' : d.share.sendPct + '%'}) · tải ảnh ${d.share.dl} · mời ${d.share.inv} · về /go từ share/QR/mời **${d.share.views}** → app ${d.share.app} → xong bài đầu ${d.share.fl}`);
  if (d.top && d.top.length) L.push('', 'Kênh/mã đứng đầu (7 ngày): ' + d.top.map(r => `${r.src || '?'}/${r.code || r.camp || '-'} (${r.views}→${r.app}→${r.fl})`).join(' · '));
  L.push('', '_Lượt cài thật xem ở App Store Connect / Play Console. Chi tiết: Admin › Kênh._', `<!-- fd:${d.day} -->`, `<!-- fdj:${JSON.stringify(compact(d))} -->`);
  return L.join('\n');
}
async function main() {
  const dry = process.argv.includes('--dry'), E = process.env;
  const r = await fetch(E.FUNNEL_API || 'https://lexkite.com/api/funnel-digest', { headers: { 'X-Studio-Secret': E.STUDIO_CALLBACK_SECRET || '', 'User-Agent': 'lexkite-ci', ...(E.LEXKITE_CI_HEADER ? { 'X-Lexkite-CI': E.LEXKITE_CI_HEADER } : {}) } });
  if (r.status === 429) return console.log('::notice::funnel-digest: D1 quota-guard – bỏ lượt hôm nay'); // _d1guard: không thử lại
  if (!r.ok) throw new Error('funnel-digest ' + r.status);
  const d = await r.json(), md = format(d);
  console.log(md);
  if (dry) return;
  const { ghApi } = await import('../ci/gh-api.mjs'), R = `/repos/${E.GITHUB_REPOSITORY || 'lexkiteapp/lexkiteapp.github.io'}`;
  const gh = async (m, p, data) => { const x = await ghApi(m, R + p, data ? { data: JSON.stringify(data) } : {}); if (x.status >= 400) throw new Error(`${m} ${p.slice(0, 50)} → ${x.status}`); return typeof x.body === 'string' ? JSON.parse(x.body || '{}') : x.body; };
  const LABEL = 'growth-funnel', MARK = '<!-- growth-funnel -->';
  let issue = ((await gh('GET', `/issues?state=open&labels=${LABEL}&per_page=20`)) || []).find(i => (i.body || '').includes(MARK));
  if (!issue) issue = await gh('POST', '/issues', { title: 'Phễu tăng trưởng – hằng ngày', labels: [LABEL], body: `${MARK}\nMỗi ngày 1 comment (funnel-digest.yml): xem /go → bấm tải → mở app → xong bài đầu, và bảng cài app theo nền tảng.` });
  const seen = ((await gh('GET', `/issues/${issue.number}/comments?per_page=100&sort=created&direction=desc`)) || []).some(c => (c.body || '').includes(`<!-- fd:${d.day} -->`));
  if (seen) return console.log('đã đăng ngày này');
  await gh('POST', `/issues/${issue.number}/comments`, { body: md });
}
if (isMain(import.meta.url)) main().catch(e => { console.error(e.message); process.exit(1); });
