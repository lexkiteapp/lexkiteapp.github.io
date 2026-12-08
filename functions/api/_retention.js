/* Giữ chân theo nền tảng & quốc gia cho Quản trị → Phân tích (op 'retention' trong admin.js, docs/specs/retention-1211.md).
 * Khác growth.js (D1 · D2–7 · D8–30 gộp): đây là D1 / D7 / D30 CHÍNH XÁC (có phiên đúng ngày +N) tách theo nền tảng và quốc gia, thêm
 * tỉ lệ "chạm thật" ngày đầu (≥ 2 trang hoặc ≥ 60 giây) và số phiên / người / tuần. Chỉ người thật (bot IS NULL, loại vid quản trị do admin.js truyền vào).
 * Không trả email/uid/vid – chỉ số đếm theo nhóm. Chỉ tính nhóm đã đủ tuổi cho từng mốc (D7: ≥ 7 ngày, D30: ≥ 30 ngày). */
import { dayOf as dayStr } from './hit.js';
const DAY = 86400e3;
const all = async (db, sql, ...a) => (await db.prepare(sql).bind(...a).all()).results || [];

/** Nhóm có quá ít người thì gộp vào 'other' (khỏi trả hàng trăm quốc gia 1 người) */
export const MIN_GROUP = 5;

export function shape(rows, weekly) {
  const key = (k, r) => (r[k] || (k === 'plat' ? 'web' : '??'));
  const group = k => {
    const m = new Map();
    for (const r of rows) {
      const g = key(k, r), e = m.get(g) || { k: g, n: 0, eng: 0, n1: 0, r1: 0, n7: 0, r7: 0, n30: 0, r30: 0 };
      for (const f of ['n', 'eng', 'n1', 'r1', 'n7', 'r7', 'n30', 'r30']) e[f] += r[f] || 0;
      m.set(g, e);
    }
    const out = [...m.values()].sort((a, b) => b.n - a.n);
    if (k !== 'country') return out;
    const keep = out.filter(x => x.n >= MIN_GROUP).slice(0, 12), rest = out.filter(x => !keep.includes(x));
    if (rest.length) { const o = { k: 'other', n: 0, eng: 0, n1: 0, r1: 0, n7: 0, r7: 0, n30: 0, r30: 0 }; for (const x of rest) for (const f of Object.keys(o)) if (f !== 'k') o[f] += x[f]; keep.push(o); }
    return keep;
  };
  const total = group('plat').reduce((t, x) => { for (const f of Object.keys(x)) if (f !== 'k') t[f] = (t[f] || 0) + x[f]; return t; }, { k: 'all' });
  const wk = {}; for (const r of weekly) wk[r.plat || 'web'] = r;
  const wAll = weekly.reduce((t, r) => ({ s: t.s + r.s, uw: t.uw + r.uw }), { s: 0, uw: 0 });
  return { total, plats: group('plat').map(x => ({ ...x, spw: wk[x.k] && wk[x.k].uw ? Math.round(wk[x.k].s / wk[x.k].uw * 100) / 100 : null })), countries: group('country'), spw: wAll.uw ? Math.round(wAll.s / wAll.uw * 100) / 100 : null };
}

/** P = số ngày nhóm bắt đầu cần nhìn lại (30/90) */
export async function retentionData(db, P, adminVids = [], now = Date.now()) {
  const today = dayStr(now), d = k => dayStr(now - k * DAY), from = d(P - 1), wk0 = d(27);
  const ex = adminVids.length ? ` AND vid NOT IN (${adminVids.filter(v => /^[a-z0-9]{8,32}$/i.test(v)).map(v => `'${v}'`).join(',') || "''"})` : '';
  const H = `bot IS NULL AND vid <> ''${ex}`;
  // 1 dòng / vid nhóm (ngày phiên đầu có ret = 0); gộp theo nền tảng × quốc gia trong SQL → vài trăm dòng
  const rows = await all(db, `WITH f AS (SELECT vid, MIN(day) AS d, MIN(COALESCE(NULLIF(plat, ''), 'web')) AS plat, MIN(COALESCE(NULLIF(country, ''), '??')) AS country, MAX(pages >= 2 OR dur >= 60) AS eng FROM sessions WHERE ${H} AND ret = 0 AND day >= ?1 GROUP BY vid),
    a AS (SELECT DISTINCT vid, day FROM sessions WHERE ${H} AND day >= ?1),
    x AS (SELECT f.plat, f.country, f.d, f.eng, MAX(julianday(a.day) - julianday(f.d) = 1) AS r1, MAX(julianday(a.day) - julianday(f.d) = 7) AS r7, MAX(julianday(a.day) - julianday(f.d) = 30) AS r30
      FROM f LEFT JOIN a ON a.vid = f.vid AND a.day > f.d GROUP BY f.vid)
    SELECT plat, country, COUNT(*) AS n, SUM(eng) AS eng, SUM(d <= ?2) AS n1, SUM(r1 AND d <= ?2) AS r1, SUM(d <= ?3) AS n7, SUM(r7 AND d <= ?3) AS r7, SUM(d <= ?4) AS n30, SUM(r30 AND d <= ?4) AS r30
    FROM x WHERE d >= ?5 GROUP BY plat, country`, from, d(1), d(7), d(30), d(P - 1));
  // Phiên / người / tuần: tổng phiên chia số (người × tuần có hoạt động) trong 28 ngày – người học đều thì ≥ 3
  const weekly = await all(db, `SELECT COALESCE(NULLIF(plat, ''), 'web') AS plat, COUNT(*) AS s, COUNT(DISTINCT vid || '|' || strftime('%Y-%W', day)) AS uw FROM sessions WHERE ${H} AND day >= ?1 GROUP BY 1`, wk0);
  // Vòng thói quen trang chủ 7 ngày (máy·ngày): thấy kế hoạch → bấm bắt đầu → xong; thấy/bấm "tiếp tục" (hit.js HAB_EV)
  const hab = {}; for (const r of await all(db, "SELECT kind, SUM(n) AS n FROM ext_events WHERE day >= ?1 AND kind >= 'hab:' AND kind < 'hab;' GROUP BY kind", d(6)).catch(() => [])) hab[String(r.kind).slice(4)] = r.n || 0;
  return { at: now, today, days: P, hab, ...shape(rows, weekly) };
}

/* ---------- D0 · bảng theo nhóm cờ (docs/specs/funnel.md §D0) ----------
 * Công thức (ngày địa phương của máy): Dn = Σ min(a<n>, r0) ÷ Σ r0 trên các ngày nhóm c đã đủ n ngày tuổi (c ≤ hôm qua − n), cửa sổ 28 ngày nhóm
 * (kẹp a<n> ≤ r0 theo từng ngày·chiều: beacon r bị mất không đẩy tỉ lệ > 100 %); "học" = ≥ 1 câu được chấm (mở app không tính).
 * Phút chấm bài/ngày = Σ giây giữa hai lần chấm liền nhau ≤ 90 s ÷ Σ máy·ngày học, 7 ngày (câu đầu phiên và phần đọc/giới thiệu = 0 → thấp hơn "thời gian trong phiên");
 * phiên/ngày = Σ phiên có trả lời ÷ Σ máy·ngày học. Đơn vị là máy (vid ẩn danh, đa số người học không đăng nhập) – đo theo tài khoản cần M6. 1 câu đọc theo khoá chính bảng d0_day. */
export function d0Shape(rows, yesterday, win = 28) {
  const back = k => new Date(Date.parse(yesterday + 'T00:00:00Z') - k * DAY).toISOString().slice(0, 10);
  const lim = { a1: [back(win), back(1)], a7: [back(win + 6), back(7)], act: [back(6), yesterday] };
  const g = new Map(), at = k => { if (!g.has(k)) g.set(k, { k, r1: 0, a1: 0, r7: 0, a7: 0, new: 0, u: 0, s: 0, m: 0 }); return g.get(k); };
  const inR = (d, [a, b]) => d >= a && d <= b, v = x => +x || 0;
  for (const r of rows) {
    if (!r || !r.dim) continue;
    const o = at(r.dim), d = r.day, r0 = v(r.r0);
    if (inR(d, lim.a1)) { o.r1 += r0; o.a1 += Math.min(v(r.a1), r0); }
    if (inR(d, lim.a7)) { o.r7 += r0; o.a7 += Math.min(v(r.a7), r0); }
    if (inR(d, lim.act)) { o.new += r0; o.u += v(r.u); o.s += v(r.s); o.m += v(r.m); }
  }
  const pct = (a, b) => (b > 0 ? Math.round((a / b) * 1000) / 10 : null), r2 = x => Math.round(x * 10) / 10;
  const noS = k => /^(l|w):/.test(k); // s/m không ghi theo ngôn ngữ/tuần (_funnel.js d0Rows) → '–', không phải 0
  return [...g.values()].map(o => ({ k: o.k, new: o.new, n1: o.r1, d1: pct(o.a1, o.r1), n7: o.r7, d7: pct(o.a7, o.r7), act: o.u, mins: o.u && !noS(o.k) ? r2(o.m / o.u / 60) : null, spd: o.u && !noS(o.k) ? r2(o.s / o.u) : null }));
}
/** → { from, yesterday, all, w: [...], p: [...], l: [...], f: [...] } – nhóm theo chiều; cờ xếp theo tên (cặp on/off cạnh nhau) */
export async function d0Data(db, now = Date.now()) {
  const yesterday = dayStr(now - DAY), from = dayStr(now - 36 * DAY);
  const rows = await all(db, 'SELECT day, dim, r0, a1, a7, u, s, m FROM d0_day WHERE day >= ?1', from);
  const list = d0Shape(rows, yesterday), by = p => list.filter(x => x.k.startsWith(p + ':')).map(x => ({ ...x, k: x.k.slice(p.length + 1) }));
  const size = x => x.n1 + x.act;
  return { from, yesterday, all: list.find(x => x.k === 'all') || null,
    w: by('w').sort((a, b) => (a.k < b.k ? 1 : -1)).slice(0, 5), p: by('p').sort((a, b) => size(b) - size(a)), l: by('l').sort((a, b) => size(b) - size(a)).slice(0, 6), f: by('f').sort((a, b) => (a.k < b.k ? -1 : 1)) };
}
