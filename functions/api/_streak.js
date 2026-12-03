// Chuỗi ngày học cho trang admin (functions/api/admin.js → user). Cùng luật với app (web/js/core.js Core.Streak):
// ngày tính chuỗi = stats.days > 0 ∪ game.days[].xp > 0 ∪ game.frozen; khóa ngày là NGÀY ĐỊA PHƯƠNG của máy người học.
// Máy chủ không biết múi giờ người học → "hôm nay" của họ nằm trong [ngày(now − 12 h), ngày(now + 14 h)] (UTC−12…UTC+14).
// Chuỗi còn sống nếu ngày gần nhất ≥ (hôm nay sớm nhất có thể) − 1; khi đó chuỗi = đoạn liền kết thúc ở ngày gần nhất.
// (Trước đây: chỉ stats.days + ngày UTC từ toISOString → người học theo game.days / ngày đóng băng / ở UTC+8 bị báo chuỗi 1.)
const HOUR = 36e5;
const ukey = ms => new Date(ms).toISOString().slice(0, 10); // ms là mốc "lịch" (đã cộng lệch múi giờ) → đọc theo UTC là ngày lịch
const prevKey = k => ukey(Date.parse(k + 'T12:00:00Z') - 864e5);
export function learnDays(d) {
  const sd = (d && d.stats && d.stats.days) || {}, g = (d && d.game) || {}, study = new Set();
  for (const [k, v] of Object.entries(sd)) if (v > 0) study.add(k);
  for (const [k, v] of Object.entries(g.days || {})) if (v && v.xp > 0) study.add(k);
  const active = new Set(study); Object.keys(g.frozen || {}).forEach(k => active.add(k));
  return { study, active };
}
export function streakOf(active, now = Date.now()) {
  const last = [...active].filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().pop();
  if (!last || last < prevKey(ukey(now - 12 * HOUR))) return 0;
  let n = 0, k = last; while (active.has(k) && n < 400) { n++; k = prevKey(k); }
  return n;
}
export function learnSummary(d, now = Date.now()) {
  const { study, active } = learnDays(d), days = [...study].sort();
  return { studyDays: days.length, lastStudy: days[days.length - 1] || '', streak: streakOf(active, now) };
}
