/* Vòng lan truyền đo được theo TUẦN (ROADMAP-17-12 #9, docs/specs/referral.md §Số đo): chia sẻ/DAU và hệ số K.
 * Nguồn (đều đã có, không thêm beacon/ghi D1): DAU/WAU = người THẬT từ bản tổng hợp ngày (_rollup.js loadDays/merge, loại máy quản trị) ·
 * chia sẻ = ext_events 'cta:share_<open|send|dl|inv>_<loại thẻ>' · bạn được mời = vid_attr nguồn 'ref' (máy mới, lượt đầu thắng) và `fl` = xong bài đầu.
 * Chỉ số tuần (thứ Hai–Chủ nhật, ngày VN):
 *   dau   = trung bình người dùng/ngày          · wau = người khác nhau trong tuần
 *   shares= gửi + tải ảnh + mời (send+dl+inv)   · sharePct = shares ÷ Σ DAU các ngày × 100 (đích ≥ 5 %: "share/DAU")
 *   joins = máy mới đến từ link mời             · fl = trong đó đã xong bài đầu · convPct = fl ÷ joins
 *   k     = fl ÷ wau  (bạn MỚI học được trên mỗi người dùng tuần – K của GROWTH-1M, đích ≥ 0,4; 0 khi chưa có người dùng)
 * Không IP, không PII. 8 tuần ≈ 3 câu đọc (stats_day đã chốt + ext_events + vid_attr). */
import { loadDays, merge, addDays } from './_rollup.js';

const DAY = 86400e3, VN = 7 * 3600e3;
const dayOf = ms => new Date(ms + VN).toISOString().slice(0, 10);
const mondayOf = d => addDays(d, -((new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7));
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;

/** weekRows({ weeks: [thứ Hai], dauByDay, wauByWeek, shareByDay, refByDay }) → bảng tuần (thuần, test được) */
export function weekRows(o) {
  return o.weeks.map(wk => {
    const days = Array.from({ length: 7 }, (_, i) => addDays(wk, i));
    const dauSum = days.reduce((s, d) => s + (o.dauByDay[d] || 0), 0), act = days.filter(d => o.dauByDay[d] > 0).length;
    const sh = days.reduce((a, d) => { const x = o.shareByDay[d] || {}; for (const k of ['open', 'send', 'dl', 'inv']) a[k] += x[k] || 0; return a; }, { open: 0, send: 0, dl: 0, inv: 0 });
    const ref = days.reduce((a, d) => { const x = o.refByDay[d] || {}; a.joins += x.joins || 0; a.fl += x.fl || 0; return a; }, { joins: 0, fl: 0 });
    const wau = o.wauByWeek[wk] || 0, shares = sh.send + sh.dl + sh.inv;
    return { wk, dau: act ? r1(dauSum / act) : 0, wau, open: sh.open, shares, inv: sh.inv, sharePct: dauSum ? r1(shares / dauSum * 100) : null,
      joins: ref.joins, fl: ref.fl, convPct: ref.joins ? r1(ref.fl / ref.joins * 100) : null, k: wau ? r2(ref.fl / wau) : null };
  });
}

/** viralData(db, now, adm:Set<vid quản trị>, weeks = 8) → { weeks:[…], cur, target:{ sharePct: 5, k: 0.4 } } – tuần cuối là tuần đang chạy (chưa đủ 7 ngày) */
export async function viralData(db, now = Date.now(), adm = new Set(), weeks = 8) {
  const today = dayOf(now), last = mondayOf(today), first = addDays(last, -7 * (weeks - 1)), list = Array.from({ length: weeks }, (_, i) => addDays(first, 7 * i));
  const [days, ev, ref] = await Promise.all([
    loadDays(db, first, adm, now),
    db.prepare("SELECT day, kind, n FROM ext_events WHERE day >= ?1 AND kind LIKE 'cta:share\\_%' ESCAPE '\\'").bind(first).all(),
    db.prepare("SELECT day, COUNT(*) AS joins, SUM(fl IS NOT NULL) AS fl FROM vid_attr WHERE day >= ?1 AND src = 'ref' AND org IS NULL GROUP BY day").bind(first).all(),
  ]);
  const dauByDay = {}, wauByWeek = {}, shareByDay = {}, refByDay = {};
  for (let d = first; d <= today; d = addDays(d, 1)) dauByDay[d] = merge(days, d, d).vids.size;
  for (const wk of list) wauByWeek[wk] = merge(days, wk, addDays(wk, 6)).vids.size;
  let m; for (const r of ev.results || []) if ((m = /^cta:share_(open|send|dl|inv)_\w+$/.exec(r.kind))) { const o = shareByDay[r.day] || (shareByDay[r.day] = {}); o[m[1]] = (o[m[1]] || 0) + r.n; }
  for (const r of ref.results || []) refByDay[r.day] = { joins: r.joins || 0, fl: r.fl || 0 };
  const rows = weekRows({ weeks: list, dauByDay, wauByWeek, shareByDay, refByDay });
  return { weeks: rows, cur: rows[rows.length - 1], target: { sharePct: 5, k: 0.4 } };
}
