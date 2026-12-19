/* Phễu kênh (docs/specs/funnel.md): mã kênh/bài → vào trang đích → quiz → vào app → bài đầu → quay lại D1/D7+.
 * Module thuần (không route). Ghi: hit.js gọi attrStmts (bảng vid_attr, 1 dòng/máy mới có UTM) + funStmt (đếm go_* theo kênh trong ext_events 'fun:<sự kiện>:<nguồn>|<chiến dịch>|<mã>').
 * Đọc: channelData → op 'channels' của admin.js (đệm 10 phút). Không IP/URL/dữ liệu cá nhân; chỉ giá trị khớp ATTR_RE; bot/CI/quản trị đã bị hit.js loại trước khi gọi. */
const DAY = 86400e3;
export const ATTR_RE = /^[A-Za-z0-9._~-]{1,40}$/;
const FUN_CAP = 600; // số tổ hợp nguồn|chiến dịch|mã tối đa mỗi ngày (chống phình ext_events nếu ai đó gửi giá trị ngẫu nhiên)
const STAGES = ['go_view', 'go_start', 'go_done', 'go_cta'];
export const DDL = [
  'CREATE TABLE IF NOT EXISTS vid_attr (vid TEXT PRIMARY KEY, day TEXT NOT NULL, src TEXT, med TEXT, camp TEXT, code TEXT, lang TEXT, plat TEXT, fl TEXT, d1 TEXT, d7 TEXT) WITHOUT ROWID',
  'CREATE INDEX IF NOT EXISTS vid_attr_day ON vid_attr (day)',
  'CREATE INDEX IF NOT EXISTS vid_attr_code ON vid_attr (code)',
];
// Phễu theo nguồn cho MỌI máy mới (W1-1, 06/12): fl (giữ nghĩa cũ – có hoạt động học đầu tiên = câu được chấm đầu; refCount dùng) · l1 = xong bài 1 (lk.fw) · sh = lần chia sẻ đầu · ld = ngày địa phương của máy lúc mở đầu (D1/D7 theo lịch của người học,
// không theo giờ VN) · org = 1 khi máy không mang UTM (nguồn suy từ referrer: direct|store|site|<tên miền>) – bảng kênh (channelData, refCount) bỏ qua dòng org.
export const ALTER = ['l1 TEXT', 'sh TEXT', 'ld TEXT', 'org INTEGER'].map(c => 'ALTER TABLE vid_attr ADD COLUMN ' + c);
/** Nguồn của máy không UTM từ referrer đã gộp (hit.js normRef): '' → direct (app native → store) · site:<trang> → site · tên miền → giữ (khớp ATTR_RE) */
export function orgSrc(ref, plat) {
  const r = String(ref || '');
  if (!r) return /^(android|ios)$/.test(plat || '') ? 'store' : 'direct';
  if (r.startsWith('site:')) return 'site';
  return ATTR_RE.test(r) ? r : 'other';
}
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/, dAdd = (d, k) => new Date(Date.parse(d + 'T00:00:00Z') + k * DAY).toISOString().slice(0, 10);
/** Ngày địa phương máy gửi (YYYY-MM-DD) chỉ nhận khi lệch ngày VN ≤ 1 (UTC−12…+14 so với UTC+7); sai → '' (dùng ngày VN). */
export const okLd = (ld, day) => (DAY_RE.test(ld || '') && ld >= dAdd(day, -1) && ld <= dAdd(day, 1) ? ld : '');

/** Khoá ngắn s/m/c/k (nguồn, phương tiện, chiến dịch, mã) từ client → object sạch hoặc null (cần ít nhất nguồn hoặc mã). */
export function attrOf(x) {
  if (!x || typeof x !== 'object') return null;
  const o = {}; for (const k of ['s', 'm', 'c', 'k']) { const v = x[k]; if (typeof v === 'string' && ATTR_RE.test(v)) o[k] = v; }
  return o.s || o.k ? o : null;
}
const keyOf = a => [a.s || '', a.c || '', a.k || ''].join('|');

/** Lệnh ghi cho 1 beacon phiên: máy MỚI (ret = 0) có UTM → dòng đầu tiên (INSERT OR IGNORE: lượt đầu thắng = đếm 1 lần/thiết bị); máy mới KHÔNG UTM nhưng có ld
 *  (bản app mới) → dòng org với nguồn suy từ referrer; máy cũ → D1/D7+ theo ngày địa phương (ld; bản cũ không gửi ld → ngày VN) – điều kiện ngày nằm trong WHERE
 *  nên chỉ ghi khi THẬT SỰ đổi (máy lỡ D1 không bị ghi lại mỗi phiên); máy khách chỉ gửi ld ở phiên đầu mỗi ngày.
 *  fl / l1 / sh = câu được chấm đầu (nghĩa cũ) / xong bài 1 / chia sẻ đầu – chỉ lần đầu; l1 kéo theo fl. Cả vòng đời ≤ 6 lượt ghi/máy. Không khớp → 0 dòng ghi. */
export function attrStmts(db, { vid, day, ret, at, fl, l1, sh, ld, ref, plat, lang }) {
  const a = attrOf(at), s = [], L = okLd(ld, day);
  if (!vid) return s;
  if (!ret && (a || L)) s.push(db.prepare('INSERT OR IGNORE INTO vid_attr (vid, day, src, med, camp, code, lang, plat, ld, org) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)').bind(vid, day, a ? a.s || '' : orgSrc(ref, plat), a ? a.m || '' : '', a ? a.c || '' : '', a ? a.k || '' : '', String(lang || '').slice(0, 8), String(plat || '').slice(0, 8), L || null, a ? null : 1));
  const D1 = "d1 IS NULL AND ?3 = date(COALESCE(ld, day), '+1 day')", D7 = "d7 IS NULL AND ?3 >= date(COALESCE(ld, day), '+7 day')";
  if (ret && (a || L)) s.push(db.prepare(`UPDATE vid_attr SET d1 = CASE WHEN ${D1} THEN ?2 ELSE d1 END, d7 = CASE WHEN ${D7} THEN ?2 ELSE d7 END WHERE vid = ?1 AND ((${D1}) OR (${D7}))`).bind(vid, day, L || day));
  if (fl || l1 || sh) s.push(db.prepare('UPDATE vid_attr SET fl = COALESCE(fl, ?2), l1 = COALESCE(l1, ?3), sh = COALESCE(sh, ?4) WHERE vid = ?1 AND ((fl IS NULL AND ?2 IS NOT NULL) OR (l1 IS NULL AND ?3 IS NOT NULL) OR (sh IS NULL AND ?4 IS NOT NULL))').bind(vid, fl || l1 ? day : null, l1 ? day : null, sh ? day : null));
  return s;
}

/** Đếm sự kiện trang đích theo kênh (go_view|go_start|go_done|go_cta). null nếu không có UTM hợp lệ. */
export function funStmt(db, day, ev, at) {
  const a = attrOf(at); if (!a || !STAGES.includes(ev)) return null;
  const kind = `fun:${ev}:${keyOf(a)}`;
  return db.prepare("INSERT INTO ext_events (day, kind, n) SELECT ?1, ?2, 1 WHERE EXISTS (SELECT 1 FROM ext_events WHERE day = ?1 AND kind = ?2) OR (SELECT COUNT(*) FROM ext_events WHERE day = ?1 AND kind LIKE 'fun:go_view:%') < ?3 ON CONFLICT (day, kind) DO UPDATE SET n = n + 1").bind(day, kind, FUN_CAP);
}

const dayOf = ms => new Date(ms + 7 * 3600e3).toISOString().slice(0, 10); // ngày giờ Việt Nam (khớp hit.js dayOf)
const pct = (a, b) => (b > 0 ? Math.round((a / b) * 1000) / 10 : null);

/** Bảng phễu theo kênh/mã trong P ngày + tóm tắt hôm qua so với hôm kia. D1 = quay lại đúng ngày kế; D7+ = quay lại từ ngày thứ 7 trở đi (chỉ tính nhóm đã đủ 7 ngày). */
export async function channelData(db, P, now = Date.now()) {
  P = [7, 30, 90].includes(+P) ? +P : 30;
  const from = dayOf(now - (P - 1) * DAY), today = dayOf(now), cut7 = dayOf(now - 7 * DAY), cut1 = dayOf(now - DAY);
  const [att, fun, dd, cta] = await Promise.all([
    db.prepare("SELECT src, camp, code, COUNT(*) AS app, SUM(fl IS NOT NULL) AS fl, SUM(CASE WHEN day <= ?2 THEN 1 ELSE 0 END) AS n1, SUM(CASE WHEN day <= ?2 AND d1 IS NOT NULL THEN 1 ELSE 0 END) AS d1, SUM(CASE WHEN day <= ?3 THEN 1 ELSE 0 END) AS n7, SUM(CASE WHEN day <= ?3 AND d7 IS NOT NULL THEN 1 ELSE 0 END) AS d7 FROM vid_attr WHERE day >= ?1 AND org IS NULL GROUP BY src, camp, code").bind(from, cut1, cut7).all(),
    db.prepare("SELECT day, kind, n FROM ext_events WHERE day >= ?1 AND kind LIKE 'fun:%'").bind(from).all(),
    db.prepare('SELECT day, COUNT(*) AS app, SUM(fl IS NOT NULL) AS fl FROM vid_attr WHERE day >= ?1 AND org IS NULL GROUP BY day').bind(dayOf(now - 2 * DAY)).all(),
    db.prepare("SELECT kind, SUM(n) AS n FROM ext_events WHERE day >= ?1 AND kind LIKE 'cta:%' AND kind NOT LIKE '%:lang:%' AND kind NOT LIKE '%:page:%' GROUP BY kind").bind(from).all(),
  ]);
  const rows = new Map(), row = (s, c, k) => { const id = [s, c, k].join('|'); if (!rows.has(id)) rows.set(id, { src: s, camp: c, code: k, go_view: 0, go_start: 0, go_done: 0, go_cta: 0, app: 0, fl: 0, n1: 0, d1: 0, n7: 0, d7: 0 }); return rows.get(id); };
  const byDay = {};
  for (const r of att.results || []) Object.assign(row(r.src || '', r.camp || '', r.code || ''), { app: r.app, fl: r.fl, n1: r.n1, d1: r.d1, n7: r.n7, d7: r.d7 });
  for (const r of fun.results || []) {
    const m = /^fun:(go_\w+):([^|]*)\|([^|]*)\|(.*)$/.exec(r.kind); if (!m) continue;
    row(m[2], m[3], m[4])[m[1]] += r.n; (byDay[r.day] ||= { go_view: 0, go_cta: 0 })[m[1]] = ((byDay[r.day] || {})[m[1]] || 0) + r.n;
  }
  const list = [...rows.values()].sort((a, b) => (b.go_view + b.app) - (a.go_view + a.app)).slice(0, 80)
    .map(r => ({ ...r, startPct: pct(r.go_start, r.go_view), donePct: pct(r.go_done, r.go_start), ctaPct: pct(r.go_cta, r.go_done), flPct: pct(r.fl, r.app), d1Pct: pct(r.d1, r.n1), d7Pct: pct(r.d7, r.n7) }));
  const tot = [...rows.values()].reduce((t, r) => { for (const k of ['go_view', 'go_start', 'go_done', 'go_cta', 'app', 'fl', 'n1', 'd1', 'n7', 'd7']) t[k] = (t[k] || 0) + r[k]; return t; }, {});
  const y = dayOf(now - DAY), y2 = dayOf(now - 2 * DAY), A = Object.fromEntries((dd.results || []).map(r => [r.day, r]));
  return { days: P, today, install: installData(cta.results || []), share: shareData(cta.results || [], list), rows: list, total: { ...tot, flPct: pct(tot.fl, tot.app), d1Pct: pct(tot.d1, tot.n1), d7Pct: pct(tot.d7, tot.n7) }, summary: { day: y, views: (byDay[y] || {}).go_view || 0, prevViews: (byDay[y2] || {}).go_view || 0, ctas: (byDay[y] || {}).go_cta || 0, prevCtas: (byDay[y2] || {}).go_cta || 0, app: (A[y] || {}).app || 0, prevApp: (A[y2] || {}).app || 0, fl: (A[y] || {}).fl || 0, prevFl: (A[y2] || {}).fl || 0 } };
}

/** Phễu theo nguồn cho bản tóm tắt ngày (W1-1): máy mới ngày `day` → câu đầu → xong bài 1 → chia sẻ; D1 = nhóm `day`−1 (quay lại đúng ngày địa phương kế);
 *  D7+ = nhóm `day`−7 (quay lại từ ngày thứ 7). Gồm kênh UTM + org; trừ máy tự động (sessions.bot, chỉ mục sessions_day). 1 câu đọc theo chỉ mục day. Top 8 nguồn + other. */
export async function sourceFunnel(db, day, top = 8) {
  const c1 = dAdd(day, -1), c7 = dAdd(day, -7);
  const r = await db.prepare('SELECT day, src, COUNT(*) AS n, SUM(fl IS NOT NULL) AS fa, SUM(l1 IS NOT NULL) AS l1, SUM(sh IS NOT NULL) AS sh, SUM(d1 IS NOT NULL) AS d1, SUM(d7 IS NOT NULL) AS d7 FROM vid_attr WHERE day IN (?1, ?2, ?3) AND vid NOT IN (SELECT vid FROM sessions WHERE day IN (?1, ?2, ?3) AND bot IS NOT NULL) GROUP BY day, src').bind(day, c1, c7).all();
  const by = new Map(), at = s => { if (!by.has(s)) by.set(s, { src: s, new: 0, fa: 0, l1: 0, sh: 0, n1: 0, d1: 0, n7: 0, d7: 0 }); return by.get(s); };
  for (const x of r.results || []) {
    const o = at(x.src || 'direct');
    if (x.day === day) { o.new += x.n; o.fa += x.fa || 0; o.l1 += x.l1 || 0; o.sh += x.sh || 0; }
    if (x.day === c1) { o.n1 += x.n; o.d1 += x.d1 || 0; }
    if (x.day === c7) { o.n7 += x.n; o.d7 += x.d7 || 0; }
  }
  const K = ['new', 'fa', 'l1', 'sh', 'n1', 'd1', 'n7', 'd7'], sum = (a, b) => { for (const k of K) a[k] += b[k]; return a; }, z = s => Object.fromEntries([['src', s], ...K.map(k => [k, 0])]);
  const all = [...by.values()].sort((a, b) => (b.new + b.n1 + b.n7) - (a.new + a.n1 + a.n7) || (a.src < b.src ? -1 : 1));
  const rows = all.slice(0, top), rest = all.slice(top);
  if (rest.length) rows.push(rest.reduce(sum, z('other')));
  return { day, c1, c7, rows, total: all.reduce(sum, z('all')) };
}

export const REF_PER_DAY = 3, REF_TOTAL = 10; // chống lạm dụng: mỗi mã mời được thưởng tối đa 3 bạn/ngày, 10 bạn tổng
/** Số bạn mới (máy mới, nguồn 'ref', mã này) đã học xong bài đầu, áp trần ngày/tổng. Mã sai định dạng → 0. */
export async function refCount(db, code) {
  if (!/^[a-z0-9]{8}$/.test(String(code || ''))) return 0;
  const r = await db.prepare("SELECT fl AS d, COUNT(*) AS n FROM vid_attr WHERE code = ?1 AND src = 'ref' AND org IS NULL AND fl IS NOT NULL GROUP BY fl").bind(code).all();
  return Math.min(REF_TOTAL, (r.results || []).reduce((s, x) => s + Math.min(REF_PER_DAY, x.n), 0));
}

/** Phễu cài app theo nền tảng: lời mời (inst_*_v xem · _c bấm · _x để sau) + nút "Tải app" (app_*) / add-on (ext_*). Lượt cài thật nằm ở store (App Store Connect / Play Console), không đo được ở đây. */
export function installData(rows) {
  const out = {}, at = k => (out[k] ||= { seen: 0, click: 0, later: 0, btn: 0 });
  for (const r of rows) {
    let m;
    if ((m = /^cta:inst_\w+?_([vcx])_(play|ios|desk)$/.exec(r.kind))) at(m[2])[{ v: 'seen', c: 'click', x: 'later' }[m[1]]] += r.n;
    else if ((m = /^cta:app_\w+?_(cws|play|ios|a2hs|dock|web)$/.exec(r.kind))) at(m[1]).btn += r.n;
    else if (/^cta:ext_\w+$/.test(r.kind)) at('ext').btn += r.n;
  }
  return Object.entries(out).map(([plat, v]) => ({ plat, ...v, clickPct: pct(v.click, v.seen) })).sort((a, b) => (b.seen + b.btn) - (a.seen + a.btn));
}

/** Thẻ chia sẻ: mở · gửi · tải ảnh · mời (cta:share_*) → lượt về trang /go từ link chia sẻ/QR/mời (utm_source share|qr|ref) → mở app → xong bài đầu. Tỷ lệ: gửi/mở, về/gửi. */
export function shareData(rows, list = []) {
  const o = { open: 0, send: 0, dl: 0, inv: 0 }, by = {}; let m;
  for (const r of rows) if ((m = /^cta:share_(open|send|dl|inv)_(streak|result|goal|day|m7|m30|m100)$/.exec(r.kind))) { o[m[1]] += r.n; (by[m[2]] ||= { open: 0, send: 0, dl: 0, inv: 0 })[m[1]] += r.n; }
  const ms = {}; for (const r of rows) if ((m = /^cta:shms_([vcx])_(7|30|100)$/.exec(r.kind))) (ms[m[2]] ||= { v: 0, c: 0, x: 0 })[m[1]] += r.n; // hộp khoe mốc chuỗi: xem · khoe · để sau theo mốc
  const back = { views: 0, app: 0, fl: 0 };
  for (const r of list) if (r.src === 'share' || r.src === 'qr' || r.src === 'ref') { back.views += r.go_view; back.app += r.app; back.fl += r.fl; }
  const out = o.send + o.dl + o.inv;
  return { ...o, byKind: by, ms, ...back, sendPct: pct(out, o.open), backPct: pct(back.views, out) };
}

/* ---------- D0 · Đo theo nhóm cờ (docs/specs/funnel.md §D0) ----------
 * Beacon t:'d0' từ web/js/d0.js (tải lười, chỉ máy trong mẫu hit_rate): chỉ SỐ ĐẾM gộp trong bảng d0_day (day, dim) – không vid, không IP, không nội dung trả lời.
 *   e:'r' máy mới (1 lần/máy)             → r0 ở ngày nhóm c
 *   e:'a' câu được chấm đầu tiên của ngày d → u (máy·ngày học) ở ngày d; a<n> ở ngày nhóm c khi n = d − c ∈ {0, 1, 7} (a0 kéo theo r0 nếu beacon r bị mất: b.r = 1)
 *   e:'s' giây học của phiên (gộp ở máy, ≤ 1 lần/5 phút + lúc rời trang), n:1 = lần đầu của phiên trong ngày → s (phiên) + m (giây)
 * c, d = ngày ĐỊA PHƯƠNG của máy (Core.todayKey); d lệch ngày VN ≤ 1, c ∈ [d − 60, d]. Máy có lịch sử trước D0: c = 'old' → chỉ u/s/m.
 * Chiều: all · p:<nền tảng> · l:<ngôn ngữ> · w:<tuần ISO của c> · f:<cờ>_<on|off> (≤ 4). Cờ của chỉ số NHÓM (r0, a<n>) = fc (chốt lúc vào nhóm), của u/s/m = f (hiện tại).
 * s/m chỉ ghi chiều all · p · f. Mỗi (ngày, chiều) = 1 dòng (UPSERT cộng cột) → ≤ 8 dòng ghi/beacon a, ≤ 6 dòng/beacon s. */
export const D0_PLAT = ['web', 'pwa', 'ext', 'ios', 'android', 'app'], D0_LANG = ['vi', 'en', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'], D0_N = [0, 1, 7];
export const D0_COLS = ['r0', 'a0', 'a1', 'a7', 'u', 's', 'm'];
export const D0_DDL = 'CREATE TABLE IF NOT EXISTS d0_day (day TEXT NOT NULL, dim TEXT NOT NULL, r0 INTEGER NOT NULL DEFAULT 0, a0 INTEGER NOT NULL DEFAULT 0, a1 INTEGER NOT NULL DEFAULT 0, a7 INTEGER NOT NULL DEFAULT 0, u INTEGER NOT NULL DEFAULT 0, s INTEGER NOT NULL DEFAULT 0, m INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, dim)) WITHOUT ROWID';
export const D0_UPSERT = `INSERT INTO d0_day (day, dim, ${D0_COLS.join(', ')}) VALUES (?1, ?2, ${D0_COLS.map((_, i) => '?' + (i + 3)).join(', ')}) ON CONFLICT (day, dim) DO UPDATE SET ${D0_COLS.map(c => `${c} = ${c} + excluded.${c}`).join(', ')}`;
const FLAG_RE = /^[a-z0-9]{1,12}_(on|off)$/;
/** Trần số cờ mỗi beacon (chống rác) – cao hơn hẳn số cờ thật của web/js/d0.js flags(); scripts/test/d0.mjs đọc d0.js và đòi số cờ ≤ trần này (cờ thứ 5+ trước đây bị .slice(0, 4) cắt mất khỏi phễu). */
export const D0_FLAG_MAX = 12;
/** Tuần ISO (YYYY-Www) của ngày YYYY-MM-DD */
export function isoWeek(d) {
  const t = new Date(d + 'T00:00:00Z'), wd = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - wd + 3);
  const y = t.getUTCFullYear(), w1 = new Date(Date.UTC(y, 0, 4)), n = 1 + Math.round(((t - w1) / DAY - 3 + ((w1.getUTCDay() + 6) % 7)) / 7);
  return `${y}-W${String(n).padStart(2, '0')}`;
}
const flagDims = f => [...new Set(Array.isArray(f) ? f.filter(x => typeof x === 'string' && FLAG_RE.test(x)) : [])].slice(0, D0_FLAG_MAX).map(x => 'f:' + x);
/** Beacon d0 → [[ngày, chiều, {cột: số}]] (rỗng nếu sai). vnDay = ngày VN lúc nhận (hit.js dayOf). */
export function d0Rows(b, vnDay) {
  if (!b || !['r', 'a', 's'].includes(b.e)) return [];
  const d = okLd(b.d, vnDay); if (!d) return [];
  const old = b.c === 'old', c = old ? '' : (DAY_RE.test(b.c || '') && b.c <= d && b.c >= dAdd(d, -60) ? b.c : null);
  if (c === null) return [];
  const base = ['all', ...(D0_PLAT.includes(b.p) ? ['p:' + b.p] : [])], lw = [...(D0_LANG.includes(b.l) ? ['l:' + b.l] : []), 'w:' + (old ? 'old' : isoWeek(c))];
  const cohortDims = [...base, ...lw, ...flagDims(b.fc || b.f)], dayDims = [...base, ...lw, ...flagDims(b.f)], sDims = [...base, ...flagDims(b.f)];
  const out = new Map(), put = (day, dims, col, n) => { for (const x of dims) { const k = day + '|' + x; if (!out.has(k)) out.set(k, [day, x, {}]); const o = out.get(k)[2]; o[col] = (o[col] || 0) + n; } };
  if (b.e === 'r') { if (old || c !== d) return []; put(c, cohortDims, 'r0', 1); }
  if (b.e === 'a') {
    put(d, dayDims, 'u', 1);
    const n = old ? -1 : Math.round((Date.parse(d) - Date.parse(c)) / DAY);
    if (D0_N.includes(n)) put(c, cohortDims, 'a' + n, 1);
    if (n === 0 && b.r) put(c, cohortDims, 'r0', 1); // beacon r chưa chắc tới: gửi kèm a0 (máy khách đặt r:1 khi chưa ghi nhận r)
  }
  if (b.e === 's') { const m = Math.min(Math.max(Math.round(+b.m || 0), 0), 4 * 3600); if (!m) return []; if (b.n) put(d, sDims, 's', 1); put(d, sDims, 'm', m); }
  return [...out.values()];
}
/** Lệnh UPSERT cho các dòng d0Rows */
export const d0Stmts = (db, rows) => rows.map(([day, dim, o]) => db.prepare(D0_UPSERT).bind(day, dim, ...D0_COLS.map(c => o[c] || 0)));
