/* Báo lỗi ("⚑ Report a problem") – web, app, add-on. Tài liệu: docs/REPORTS.md
 * POST /api/report  { op, ... }
 *   Công khai (không cần đăng nhập; có Firebase ID token thì gắn uid):
 *     create { cat, msg, email?, notify?, ctx, errs[], shot?, hp, ms, ts? } → { ok, id: 'LX-1234', token }
 *     status { t }            → trạng thái 1 báo lỗi theo mã riêng (không email/uid/ngữ cảnh/IP)
 *     mine   { ts: [≤20] }    → trạng thái nhiều báo lỗi của chính máy này (để nhắc khi đổi trạng thái)
 *     seen   { t }            → máy người báo đã hiện cập nhật mới nhất (quản trị thấy "đã xem"; tối đa 1 lần ghi/lần cập nhật)
 *   Quản trị (Authorization: Bearer <Firebase ID token>, cổng adminGate – ADMIN_EMAILS), mọi lệnh đều ghi admin_log ('report:<op>'):
 *     list · get · shot · set · act (thao tác nhanh/hàng loạt + mẫu trả lời theo ngôn ngữ người báo) · merge · spam · export · stats · cfg
 * Chống lạm dụng: _quota.js gate('report') (thiết bị/IP/uid, phút + ngày) + ≤ 5 báo/giờ/IP (D1) + ô bẫy + gửi quá nhanh + điểm spam.
 * Ảnh chụp (đã nén ở máy): NHỊ PHÂN trong R2 riêng (binding REPORT_SHOTS, khóa report/<id>, cột shot_b = số byte) – không bao giờ công khai; quản trị xem qua URL ký 5 phút
 *   (/api/report-shot). Chưa gắn binding → data URL trong D1 report_shots như cũ (op shots-migrate chuyển dần sang R2). Xóa 60 ngày sau khi đóng (fixed/wontfix/dup).
 * Thư: báo lỗi mới → quản trị (Worker lexkite-mail, /send; REPORT_NOTIFY_EMAIL nếu có) theo chế độ config 'report_notify' (instant|digest|off);
 *      đổi trạng thái/phản hồi → người báo (nếu đã đồng ý) qua /user của Worker (Resend/Brevo). Trong app: trang #/report/<token> + nhắc khi mở app. */
import { coordDb, d1bReady } from './_d1b.js';
import { PUSH_NOW_SQL, fcmOn } from './push.js';
import { claims } from './sync.js';
import { guardBg } from './_d1guard.js';
import { adminGate, adminAudit } from './admin.js';
import { gate, DEFAULTS } from './_quota.js';
import { triage, errSig, createIssue, scrub, SEVS, translate, LANG_NAME } from './_triage.js';
import { moderate, mask, defang } from './_abuse.js';
import { readText, bodyFail } from './_body.js';
import { humanGate } from './_human.js';
import { MAIL_KEYS, MAIL_I18N } from './_report-i18n.js';

// Ngân sách mặc định cho tính năng 'report' (đăng ký tại đây để không phải sửa _quota.js; quản trị vẫn đè được qua quota_config)
if (!DEFAULTS.report) DEFAULTS.report = { anon: [2, 6], free: [3, 12], ipx: 2, store: 'd1', providers: ['mail', 'ai'] };

const ORIGINS = /^(https:\/\/((www\.)?lexkite\.com|([a-z0-9-]+\.)?lexkite\.pages\.dev)|https?:\/\/localhost(:\d+)?|capacitor:\/\/localhost|chrome-extension:\/\/[a-z]{32})$/;
const SITE = 'https://lexkite.com';
export const STATUSES = ['new', 'ack', 'prog', 'fixed', 'wontfix', 'dup'];
export const CATS = ['bug', 'content', 'i18n', 'audio', 'account', 'idea'];
export const AREAS = ['vocab', 'grammar', 'pron', 'reading', 'listening', 'writing', 'speaking', 'tests', 'account', 'addon', 'other'];
export const LIM = { body: 600000, msg: 4000, shot: 420000, errs: 20, err: 300, perHour: 5 };
const PLATS = ['web', 'pwa', 'ext', 'ios', 'android', 'app'];
const DAY = 864e5;
export const tid = id => 'LX-' + (1000 + (+id || 0));
// 'LX-1234' → id 234 · số trần → id nội bộ (máy khách Quản trị luôn gửi 'LX-…')
const rid = s => { const m = String(s == null ? '' : s).trim().match(/^(LX-)?(\d{1,9})$/i); return m ? (m[1] ? +m[2] - 1000 : +m[2]) : 0; };

const cors = req => { const o = req.headers.get('Origin') || ''; return ORIGINS.test(o) ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Lexkite-Device, X-Lexkite-Human', 'Access-Control-Allow-Methods': 'POST, OPTIONS', Vary: 'Origin' } : {}; };
const json = (req, status, data) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(req) } });
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const token = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18)))).replace(/\+/g, '-').replace(/\//g, '_'); // 144 bit, 24 ký tự
const TOK = /^[A-Za-z0-9_-]{24}$/;
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i;

let ready = false;
export async function setup(db) {
  if (ready) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY AUTOINCREMENT, tok TEXT NOT NULL UNIQUE, at INTEGER NOT NULL, upd INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'new', cat TEXT, area TEXT, msg TEXT, email TEXT, notify INTEGER DEFAULT 0, uid TEXT, who TEXT, lang TEXT, plat TEXT, ver TEXT, route TEXT, ctx TEXT, errs TEXT, has_shot INTEGER DEFAULT 0, spam INTEGER DEFAULT 0, sandbox INTEGER DEFAULT 0, asg TEXT, reply TEXT, note TEXT, dup_of INTEGER, fixed_at INTEGER, sev TEXT, sig TEXT, ai TEXT, issue TEXT, feat TEXT, fix_ver TEXT)"),
    db.prepare('CREATE INDEX IF NOT EXISTS reports_st ON reports (status, at)'),
    db.prepare('CREATE INDEX IF NOT EXISTS reports_who ON reports (who, at)'),
    db.prepare('CREATE TABLE IF NOT EXISTS report_shots (rid INTEGER PRIMARY KEY, mime TEXT, data TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS report_events (id INTEGER PRIMARY KEY AUTOINCREMENT, rid INTEGER NOT NULL, at INTEGER NOT NULL, by TEXT, act TEXT, note TEXT)'),
    db.prepare('CREATE INDEX IF NOT EXISTS report_events_rid ON report_events (rid)'),
    db.prepare('CREATE TABLE IF NOT EXISTS admin_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, email TEXT, op TEXT, ok INTEGER, ip TEXT, country TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS config (k TEXT PRIMARY KEY, v TEXT, at INTEGER, by TEXT) WITHOUT ROWID'),
    // Cổng QA nội dung (docs/CONTENT-QA.md §7): 1 phiếu "nội dung sai"/thiết bị/mục; đủ HIDE_N thiết bị → mục vào config 'content_hidden' (1 dòng, client đọc 1 lần/phiên)
    db.prepare('CREATE TABLE IF NOT EXISTS content_flags (cid TEXT NOT NULL, who TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (cid, who)) WITHOUT ROWID'),
  ]);
  for (const c of ['sev TEXT', 'sig TEXT', 'ai TEXT', 'issue TEXT', 'feat TEXT', 'fix_ver TEXT', 'eta_x TEXT', 'pid TEXT', 'shot_b INTEGER', 'seen_at INTEGER', 'country TEXT', 'ulang TEXT']) await db.prepare('ALTER TABLE reports ADD COLUMN ' + c).run().catch(() => {}); // bảng tạo trước bản AI
  await db.prepare('CREATE INDEX IF NOT EXISTS reports_sig ON reports (sig, at)').run().catch(() => {});
  ready = true;
}
// ---------- Báo lỗi nội dung → tự ẩn mục sau HIDE_N thiết bị khác nhau (không quét bảng: đếm theo khóa chính cid) ----------
export const HIDE_N = 3, HIDE_MAX = 2000, HIDE_KEY = 'content_hidden';
const CID = /^[a-z][a-z0-9-]{1,20}:[^\s]{1,100}$/;
async function hiddenList(db) { const r = await db.prepare('SELECT v FROM config WHERE k = ?').bind(HIDE_KEY).first(); try { const a = JSON.parse((r && r.v) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
export async function flagContent(db, env, cid, who, now) {
  if (!CID.test(cid || '')) return false;
  const ins = await db.prepare('INSERT OR IGNORE INTO content_flags (cid, who, at) VALUES (?, ?, ?)').bind(cid, who, now).run();
  if (!ins || !ins.meta || !ins.meta.changes) return false; // thiết bị này đã báo mục này
  const n = ((await db.prepare('SELECT COUNT(*) AS n FROM content_flags WHERE cid = ?').bind(cid).first()) || {}).n || 0;
  if (n < (+(env && env.CONTENT_HIDE_N) || HIDE_N)) return false;
  const cur = await hiddenList(db); if (cur.includes(cid)) return false;
  const v = JSON.stringify([cid, ...cur].slice(0, HIDE_MAX));
  await db.prepare('INSERT INTO config (k, v, at, by) VALUES (?, ?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, at = excluded.at, by = excluded.by').bind(HIDE_KEY, v, now, 'auto-hide').run();
  return true;
}
// Chỉ LỖI mới vào hàng tự xử lý của Claude Code; 'idea' (đề xuất) cần admin Duyệt; 'account' (dữ liệu/tài khoản) luôn cần người
export const AUTO_CATS = ['bug', 'content', 'i18n', 'audio'];
const SEV_RANK = { P0: 0, P1: 1, P2: 2, P3: 3 };
const PEOPLE = '(1 + (SELECT COUNT(*) FROM reports d WHERE d.dup_of = reports.id))';

// Khu vực (công cụ) theo trang đang mở – để lọc trong Quản trị
const AREA_RE = [
  ['tests', /^(mock|tests|toeic|toeic-r|toeic-sw|toeic-test|toefl|toefl-p|rtype|placement-test)$/], ['grammar', /^(grammar|placement|structures)$/], ['pron', /^pron$/],
  ['reading', /^(reading|read|cbt|method|skill)$/], ['listening', /^(listening|listen|listen-test|dictation)$/], ['writing', /^(write|task1|model|models|letters|ideas|paraphrase|phrases)$/],
  ['speaking', /^(speaking|call|roleplay|reflex|handsfree)$/], ['vocab', /^(home|vocab|library|topic|practice|review|deck|dict|path|stats|plan|goal|courses|course)$/],
  ['account', /^(settings|me|sync|handoff|welcome|contact)$/],
];
export function areaOf(route, plat, dom) {
  if (plat === 'ext' && (dom || /^popup/.test(route || ''))) return 'addon';
  const n = String(route || '').split('/')[0] || 'home';
  for (const [a, re] of AREA_RE) if (re.test(n)) return a;
  return 'other';
}

// Ngữ cảnh: chỉ giữ trường cho phép, cắt độ dài. Add-on: chỉ tên miền (không URL đầy đủ). route bỏ phần ?query.
export function cleanCtx(c) {
  c = c && typeof c === 'object' ? c : {};
  const dom = str(c.dom, 100).toLowerCase();
  return {
    route: str(c.route, 120).split('?')[0].replace(/^report\/.*/, 'report'), lang: str(c.lang, 8), ver: str(c.ver, 40), plat: PLATS.includes(c.plat) ? c.plat : 'web',
    vw: /^\d{2,5}x\d{2,5}$/.test(c.vw || '') ? c.vw : '', dpr: Math.min(8, Math.max(0, +c.dpr || 0)) || undefined, ua: str(c.ua, 300), sandbox: !!c.sandbox,
    cid: str(c.cid, 120), dom: /^[a-z0-9.-]{1,100}$/.test(dom) && dom.includes('.') ? dom : '', tz: str(c.tz, 40), online: c.online === false ? false : undefined,
  };
}

// Điểm spam (≥ 2 → đánh dấu spam: vẫn lưu, ẩn khỏi danh sách mặc định, không gửi thư)
export function spamScore(msg, email) {
  let s = 0; const m = String(msg || '');
  const links = (m.match(/https?:\/\/|www\./gi) || []).length;
  if (links >= 3) s += 2; else if (links) s += 0.5;
  if (/(.)\1{14,}/.test(m)) s += 1;
  if (/\b(viagra|casino|crypto|bitcoin|forex|loan|seo services?|backlinks?|porn|sex|escort|betting|bet88|slot gacor)\b/i.test(m)) s += 2;
  if (m.length > 30 && !/[\s]/.test(m)) s += 1;
  if (/<a\s+href|\[url=/i.test(m)) s += 2;
  if (email && /\.(ru|cn|xyz|top|click)$/i.test(email) && links) s += 1;
  return s;
}

// Mốc xử lý dự kiến (giờ) – quản trị đổi được (config 'report_eta'): nghiêm trọng · lỗi thường · nội dung/dịch/âm thanh; đề xuất = không hẹn giờ
export const ETA_DEFAULT = { serious: 24, normal: 72, content: 168 };
async function etaCfg(db) { try { const r = await db.prepare("SELECT v FROM config WHERE k = 'report_eta'").first(); const o = r ? JSON.parse(r.v) : {}; const ok = v => Number.isInteger(v) && v >= 1 && v <= 2160; return { serious: ok(o.serious) ? o.serious : ETA_DEFAULT.serious, normal: ok(o.normal) ? o.normal : ETA_DEFAULT.normal, content: ok(o.content) ? o.content : ETA_DEFAULT.content }; } catch (e) { return { ...ETA_DEFAULT }; } }
// Lúc gửi (chưa có AI): theo loại người dùng chọn · sau AI: theo mức P0–P3
export function etaOf(cat, sev, E = ETA_DEFAULT) {
  if (cat === 'idea') return { kind: 'feature' };
  if (sev === 'P0') return { kind: 'serious', h: E.serious };
  if (sev === 'P1') return { kind: 'normal', h: E.normal };
  if (sev === 'P2' || sev === 'P3') return ['content', 'i18n', 'audio'].includes(cat) || sev === 'P3' ? { kind: 'content', h: E.content } : { kind: 'normal', h: E.normal };
  return cat === 'account' ? { kind: 'serious', h: E.serious } : cat === 'bug' ? { kind: 'normal', h: E.normal } : { kind: 'content', h: E.content };
}
const median = a => { if (!a.length) return null; a = [...a].sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
// Mốc thông minh (giờ): mốc gốc theo mức/loại, ≥ trung vị thời gian sửa thật của cùng mức (90 ngày, ≥ 3 phiếu), cộng thêm 10 % cho mỗi phiếu
// đang mở cùng mức hoặc gấp hơn xếp trước (tối đa 30 phiếu); ≥ 48 giờ làm tròn lên theo ngày; tối đa 90 ngày. Sau AI lưu ảnh chụp đầu vào
// eta_x = {m: trung vị giờ, a: số phiếu trước} → quản trị đổi mốc gốc (config 'report_eta') vẫn áp ngay cho phiếu cũ.
export function smartH(base, medH, ahead) {
  let h = Math.max(base, medH > 0 ? medH : 0) * (1 + Math.min(Math.max(ahead | 0, 0), 30) / 10);
  h = Math.min(2160, Math.ceil(h)); return h < 48 ? h : Math.min(2160, Math.ceil(h / 24) * 24);
}
async function smartEta(db, cat, sev, E, id = 0) {
  const e = etaOf(cat, sev, E); if (!e.h) return e;
  const rank = SEV_RANK[sev] ?? 9, higher = SEVS.filter(x => SEV_RANK[x] <= rank);
  const ahead = (((await db.prepare(`SELECT COUNT(*) AS n FROM reports WHERE status IN ('new', 'ack', 'prog') AND dup_of IS NULL AND spam = 0 AND sandbox = 0 AND cat != 'idea' AND id != ?${higher.length ? ` AND (sev IS NULL OR sev IN (${higher.map(() => '?').join(', ')}))` : ''}`).bind(id, ...higher).first()) || {}).n) || 0;
  const fx = sev ? ((await db.prepare("SELECT fixed_at - at AS dt FROM reports WHERE status = 'fixed' AND sev = ? AND spam = 0 AND sandbox = 0 AND fixed_at > ? LIMIT 500").bind(sev, Date.now() - 90 * DAY).all()).results || []).map(r => r.dt).filter(x => x >= 0) : [];
  const med = fx.length >= 3 ? median(fx) / 36e5 : 0;
  return { ...e, h: smartH(e.h, med, ahead), ahead, x: JSON.stringify({ m: Math.round(med * 10) / 10, a: ahead }) };
}
const etaPub = (r, E) => { const e = etaOf(r.cat, r.sev, E); let x = null; try { x = r.eta_x ? JSON.parse(r.eta_x) : null; } catch (er) { /* bỏ qua */ } return e.h && x ? { ...e, h: smartH(e.h, +x.m || 0, +x.a || 0) } : e; };
const pub = (r, E) => r && ({ id: tid(r.id), status: r.status, cat: r.cat, at: r.at, upd: r.upd, reply: r.reply || '', dup: r.dup_of ? tid(r.dup_of) : '', fixed_at: r.fixed_at || 0, fix_ver: r.fix_ver || '', eta: etaPub(r, E), triaged: !!r.sev });
const ev = (db, id, by, act, note = '') => db.prepare('INSERT INTO report_events (rid, at, by, act, note) VALUES (?, ?, ?, ?, ?)').bind(id, Date.now(), str(by, 120), act, str(note, 500));
async function cfgGet(db) { try { const r = await db.prepare("SELECT v FROM config WHERE k = 'report_notify'").first(); return ['instant', 'digest', 'off'].includes(r && r.v) ? r.v : 'instant'; } catch (e) { return 'instant'; } }

let MAIL_ST = 0; // mã HTTP lần gửi gần nhất (501 = Worker thư chưa có khóa nhà cung cấp) → ghi vào sự kiện mail-failed → thẻ Chất lượng báo "chưa có khóa"
async function mail(env, path, payload) {
  if (!env.MAIL) { MAIL_ST = 0; return false; }
  const r = await env.MAIL.fetch('https://mail/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).catch(() => null);
  MAIL_ST = r ? r.status : 0;
  return !!(r && r.ok);
}
// ---------- Ảnh chụp: R2 nhị phân (REPORT_SHOTS) – D1 chỉ khi chưa gắn binding ----------
export const R2_FREE = 10 * 1024 ** 3;
export const SHOT_KEY = id => 'report/' + (+id || 0), SHOT_TTL = 300e3, SHOT_KEEP = 60 * DAY;
const MIMES = ['image/jpeg', 'image/webp', 'image/png'];
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
/** data URL → { mime, bytes } (đã kiểm định dạng ở create). */
export const fromDataUrl = d => { const i = String(d).indexOf(','), mime = String(d).slice(5, String(d).indexOf(';')); return { mime: MIMES.includes(mime) ? mime : 'image/jpeg', bytes: unb64(String(d).slice(i + 1)) }; };
async function shotPut(env, id, data) {
  const { mime, bytes } = fromDataUrl(data);
  await env.REPORT_SHOTS.put(SHOT_KEY(id), bytes, { httpMetadata: { contentType: mime } });
  return bytes.length;
}
/** Ảnh dạng data URL (cho AI phân loại lại / quản trị khi chưa có khóa ký): R2 trước, rồi D1. */
async function shotData(env, db, id) {
  const r = await db.prepare('SELECT has_shot, shot_b FROM reports WHERE id = ?').bind(id).first(); if (!r || !r.has_shot) return '';
  if (r.shot_b && env.REPORT_SHOTS) { const o = await env.REPORT_SHOTS.get(SHOT_KEY(id)); if (o) { const ct = (o.httpMetadata && o.httpMetadata.contentType) || 'image/jpeg'; return `data:${MIMES.includes(ct) ? ct : 'image/jpeg'};base64,` + b64(new Uint8Array(await o.arrayBuffer())); } }
  return ((await db.prepare('SELECT data FROM report_shots WHERE rid = ?').bind(id).first()) || {}).data || '';
}
async function shotDel(env, db, ids, by, act) {
  if (!ids.length) return;
  if (env.REPORT_SHOTS) await env.REPORT_SHOTS.delete(ids.map(SHOT_KEY)).catch(() => {});
  await db.batch([db.prepare(`DELETE FROM report_shots WHERE rid IN (${ids.map(() => '?').join(', ')})`).bind(...ids), db.prepare(`UPDATE reports SET has_shot = 0, shot_b = NULL WHERE id IN (${ids.map(() => '?').join(', ')})`).bind(...ids), ...ids.map(id => ev(db, id, by, act))]);
}
/** Xóa ảnh của phiếu đã đóng (fixed/wontfix/dup) > 60 ngày (mốc: fixed_at, không có thì upd). */
async function shotExpire(env, db, now = Date.now(), n = 50) {
  const ids = ((await db.prepare("SELECT id FROM reports WHERE has_shot = 1 AND status IN ('fixed', 'wontfix', 'dup') AND COALESCE(fixed_at, upd) < ? LIMIT ?").bind(now - SHOT_KEEP, n).all()).results || []).map(r => r.id);
  await shotDel(env, db, ids, 'system', 'shot-expired'); return ids.length;
}
const shotKey = env => env.REPORT_SHOT_KEY || env.LEXKITE_REPORT_CLI_KEY || '';
export async function shotSig(key, id, exp) { return (await cliSign(key, 'shot', id + '.' + exp)).slice(0, 32); }
/** URL xem ảnh ký HMAC, sống 5 phút: /api/report-shot?id=…&e=…&s=… (functions/api/report-shot.js kiểm). */
export async function shotUrl(env, id, now = Date.now()) { const k = shotKey(env); if (!k) return ''; const e = now + SHOT_TTL; return `/api/report-shot?id=${id}&e=${e}&s=${await shotSig(k, id, e)}`; }
export async function shotOk(env, id, e, s, now = Date.now()) {
  const k = shotKey(env); if (!k || !(+id > 0) || !(+e > now) || +e > now + SHOT_TTL + 60e3 || !/^[0-9a-f]{32}$/.test(String(s || ''))) return false;
  const want = await shotSig(k, +id, +e); let d = 0; for (let i = 0; i < 32; i++) d |= want.charCodeAt(i) ^ String(s).charCodeAt(i); return d === 0;
}

// Phiếu sang Đã sửa + máy báo có bật nhắc học (pid = id thiết bị push_subs) → hàng đợi push_now ở D1 nội bộ; cron workers/push gửi ≤ 10 phút sau.
// Chưa cấu hình D1 nội bộ (D1B_*) hoặc phiếu không có pid → bỏ qua (thư/nhắc trong app vẫn chạy).
async function pushFixed(env, db, id) {
  const r = await db.prepare('SELECT pid, spam, sandbox FROM reports WHERE id = ?').bind(id).first();
  if (!r || !r.pid || r.spam || r.sandbox || !d1bReady(env)) return false;
  try { const c = coordDb(env); await c.batch([c.prepare(PUSH_NOW_SQL), c.prepare('INSERT OR IGNORE INTO push_now (sid, rid, at) VALUES (?, ?, ?)').bind(r.pid, id, Date.now())]); await ev(db, id, 'system', 'push-queued').run(); return true; }
  catch (e) { await ev(db, id, 'system', 'push-failed', String(e && e.message || e).slice(0, 80)).run().catch(() => {}); return false; }
}
// Thư cho quản trị khi có báo lỗi mới: tóm tắt + liên kết Quản trị (không chứa mã riêng của người báo)
export function adminMail(row, ctx, env) {
  const to = String(env.REPORT_NOTIFY_EMAIL || '').trim();
  const lines = [
    `${tid(row.id)} · ${row.cat} · ${row.area}${row.has_shot ? ' · 📎' : ''}`, '', defang(mask(String(row.msg || ''))).slice(0, 1500), '',
    `Route: #/${ctx.route || ''}${ctx.cid ? ' · content: ' + ctx.cid : ''}${ctx.dom ? ' · site: ' + ctx.dom : ''}`,
    `Platform: ${ctx.plat} ${ctx.ver || ''} · UI: ${ctx.lang} · ${ctx.vw || ''}`, `Errors: ${row.nerr || 0}`, '',
    `Admin: ${SITE}/admin.html?r=${row.id}#reports`,
  ];
  if (row.tri) lines.splice(2, 0, `AI (${row.tri.by}${row.tri.confidence ? ' ' + Math.round(row.tri.confidence * 100) + '%' : ''}): ${row.tri.summary_vi || ''}`, row.tri.suggested_fix ? 'Fix: ' + row.tri.suggested_fix : '', '');
  return { subject: `[Lexkite]${row.sev ? ' [' + row.sev + ']' : ''} ${tid(row.id)} ${row.cat}: ${defang(mask(String(row.msg || ''))).replace(/\s+/g, ' ').slice(0, 60)}`, text: lines.filter(x => x != null).join('\n'), ...(EMAIL.test(to) ? { to } : {}), ...(row.notify && EMAIL.test(row.email || '') ? { replyTo: row.email } : {}) };
}
// Thư cho người báo đúng ngôn ngữ giao diện lúc gửi (15 ngôn ngữ, chữ lấy từ nhóm dịch 'report' của app – _report-i18n.js sinh tự động); mã lạ → tiếng Anh
const fill = (s, v = {}) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export function mailT(lang) {
  const L = String(lang || '').toLowerCase().slice(0, 2), d = L === 'vi' ? null : MAIL_I18N[L] || MAIL_I18N.en;
  return (k, v) => { const i = MAIL_KEYS.indexOf(k); return fill(d && i >= 0 ? d[i] : k, v); };
}
// Cùng cách nói mốc với màn cảm ơn trong app (web/js/report.js etaText)
export const etaText = (e, t) => !e ? '' : e.kind === 'feature' ? t('Đội ngũ sẽ xem xét đề xuất – bạn sẽ được báo nếu tính năng được làm.') : t('Dự kiến xử lý: {t}', { t: e.h < 48 ? t('trong {n} giờ', { n: e.h }) : e.h === 168 ? t('trong 1 tuần') : e.h % 24 === 0 && e.h <= 120 ? t('trong {a}–{b} ngày', { a: e.h / 24 - 1, b: e.h / 24 }) : t('trong {n} ngày', { n: Math.ceil(e.h / 24) }) });
// Mẫu trả lời bấm một phát (Quản trị › Báo lỗi): chữ theo ngôn ngữ của NGƯỜI BÁO (nhóm dịch 'report', 15 ngôn ngữ), kèm trạng thái đi cùng khi gửi từ ô trả lời
export const REPLY_TPL = {
  thanks: { vi: 'Cảm ơn bạn đã báo! Đội ngũ đã nhận được và sẽ xem sớm.', status: 'ack' },
  prog: { vi: 'Đội ngũ đang xử lý vấn đề này và sẽ báo bạn ngay khi xong.', status: 'prog' },
  fixed: { vi: 'Vấn đề này đã được sửa. Cảm ơn bạn đã báo! Hãy tải lại app để dùng bản mới.', status: 'fixed' },
  more: { vi: 'Đội ngũ cần thêm chút thông tin: bạn đang làm gì khi lỗi xảy ra, và lỗi có lặp lại không? Hãy gửi một báo lỗi mới kèm ảnh chụp nếu được.', status: 'ack' },
};
// Ngôn ngữ trả lời cho người báo: ngôn ngữ thật của nội dung họ viết (ulang, AI phát hiện) nếu biết, không thì ngôn ngữ giao diện lúc gửi
export const replyLang = r => { const u = String((r && r.ulang) || '').toLowerCase(); return LANG_NAME[u] ? u : String((r && r.lang) || 'en').toLowerCase().slice(0, 2); };
const tplKeyFor = st => (st === 'fixed' ? 'fixed' : st === 'prog' ? 'prog' : 'thanks');
export const tplText = (lang, k) => mailT(lang)(REPLY_TPL[k].vi);
const ST_KEY = { new: 'Mới', ack: 'Đã tiếp nhận', prog: 'Đang xử lý', fixed: 'Đã sửa', wontfix: 'Không sửa', dup: 'Trùng lặp' };
// Thư cho người báo khi đổi trạng thái / có phản hồi (chỉ khi họ đã đồng ý nhận thư)
export function userMail(row) {
  const t = mailT(replyLang(row)), link = `${SITE}/app/#/report/${row.tok}`, head = t('Báo lỗi {id}: {s}', { id: tid(row.id), s: t(ST_KEY[row.status] || row.status) });
  const L = [head];
  if (row.status === 'fixed') L.push('', t('Cảm ơn bạn đã giúp Lexkite tốt hơn!'), ...(row.fix_ver ? [t('Đã sửa trong phiên bản {v}', { v: row.fix_ver })] : []));
  if (row.reply) L.push('', t('Phản hồi từ Lexkite'), row.reply);
  if (row.dup_of) L.push('', t('Trùng với {id}', { id: tid(row.dup_of) }));
  L.push('', t('Xem trạng thái'), link, '', '— Lexkite · ' + t('Bạn nhận thư này vì đã chọn nhận cập nhật khi gửi báo lỗi.'));
  return { to: row.email, subject: '[Lexkite] ' + head, text: L.join('\n') };
}

// Thư cảm ơn ngay khi tạo phiếu (chỉ khi người báo để email + đồng ý): mã LX, mốc dự kiến (đã có mức AI nếu kịp), liên kết riêng #/report/<mã>
export function thanksMail(row, eta) {
  const t = mailT(replyLang(row)), head = t('Báo lỗi {id}: {s}', { id: tid(row.id), s: t('Đã nhận') });
  const L = [head, '', t('Cảm ơn bạn đã giúp Lexkite tốt hơn!'), ...(eta ? [etaText(eta, t)] : []), '', t('Lưu đường dẫn riêng này để theo dõi trạng thái:'), `${SITE}/app/#/report/${row.tok}`, '', '— Lexkite · ' + t('Bạn nhận thư này vì đã chọn nhận cập nhật khi gửi báo lỗi.')];
  return { to: row.email, subject: '[Lexkite] ' + head, text: L.join('\n') };
}
export const THANKS_IP = 2;
async function thank(env, db, q, id, own) {
  const r = await db.prepare('SELECT id, tok, cat, sev, eta_x, lang, ulang, email, notify, spam, sandbox, who FROM reports WHERE id = ?').bind(id).first();
  if (!r || !r.notify || r.spam || r.sandbox || !EMAIL.test(r.email || '')) return false;
  // Rà bảo mật 21/12: địa chỉ KHÔNG phải email đã xác minh của tài khoản đang đăng nhập (khách gõ tay) → tối đa THANKS_IP thư cảm ơn/IP/ngày và 1 thư/địa chỉ/ngày.
  // Trước đây 1 IP không Origin gửi được 24 thư/ngày tới địa chỉ bất kỳ (thư rác mang tên Lexkite) và ~4 IP làm cạn cầu dao thư (80/ngày) của form liên hệ + thư trạng thái.
  if (!own) {
    const c = await db.prepare("SELECT COALESCE(SUM(r.who = ?1), 0) AS ip, COALESCE(SUM(r.email = ?2), 0) AS addr FROM report_events e JOIN reports r ON r.id = e.rid WHERE e.act = 'mailed' AND e.note = 'thanks' AND e.at > ?3 AND (r.who = ?1 OR r.email = ?2)").bind(r.who || '', r.email, Date.now() - DAY).first() || {};
    if (c.ip >= THANKS_IP || c.addr >= 1) { await ev(db, id, 'system', 'mail-skipped', 'limit').run(); return false; }
  }
  if (q.near('mail')) { await ev(db, id, 'system', 'mail-skipped', 'quota').run(); return false; }
  const ok = await mail(env, 'user', thanksMail(r, etaPub(r, await etaCfg(db))));
  await db.batch([ev(db, id, 'system', ok ? 'mailed' : 'mail-failed', ok ? 'thanks' : 'thanks · ' + MAIL_ST), ...(ok ? [q.use('mail')] : [])]).catch(() => {});
  return ok;
}

// Sau khi tạo: chữ ký lỗi → phiếu gốc trùng (7 ngày) · số phiếu tương tự · AI/luật phân loại · thư quản trị theo mức · Issue cho Claude Code
async function after(env, db, q, r) {
  if (r.spam) return;
  const now = Date.now(), sig = await errSig(r.errs, r.area);
  const sim = await db.prepare(`SELECT COUNT(*) AS n FROM reports WHERE id != ?1 AND spam = 0 AND at > ?2 AND (area = ?3 OR (?4 != '' AND sig = ?4))`).bind(r.id, now - 7 * DAY, r.area, sig).first() || {};
  const root = sig ? await db.prepare("SELECT id FROM reports WHERE sig = ? AND id < ? AND dup_of IS NULL AND spam = 0 AND sandbox = 0 AND status IN ('new', 'ack', 'prog') AND at > ? ORDER BY id LIMIT 1").bind(sig, r.id, now - 7 * DAY).first() : null;
  const cands = ((await db.prepare(`SELECT id, status, substr(msg, 1, 160) AS msg FROM reports WHERE id != ?1 AND spam = 0 AND dup_of IS NULL AND at > ?2 AND (area = ?3 OR (?4 != '' AND sig = ?4)) ORDER BY id DESC LIMIT 5`).bind(r.id, now - 7 * DAY, r.area, sig).all()).results || []).map(c => ({ tid: tid(c.id), status: c.status, msg: c.msg }));
  const sameSig = sig ? ((await db.prepare('SELECT COUNT(*) AS n FROM reports WHERE sig = ? AND spam = 0 AND at > ?').bind(sig, now - 7 * DAY).first()) || {}).n || 0 : 0;
  const tri = await triage(env, { msg: r.msg, cat: r.cat, area: r.area, route: r.ctx.route, plat: r.ctx.plat, ver: r.ctx.ver, lang: r.ctx.lang, errs: r.errs, shot: r.shot, similar: sim.n || 0, same: Math.max(0, sameSig - 1), cands, deploy: env.CF_PAGES_COMMIT_SHA ? String(env.CF_PAGES_COMMIT_SHA).slice(0, 10) : '' }, { noAI: r.ctx.sandbox || q.near('ai') });
  if (root) tri.duplicate_of = tid(root.id);
  // Ảnh 18+/bạo lực/máu me/thù ghét (AI soi) → xóa ảnh ngay, ẩn phiếu, không thư, không Issue
  if (tri.image_safety && !['ok', 'none'].includes(tri.image_safety)) {
    if (env.REPORT_SHOTS) await env.REPORT_SHOTS.delete(SHOT_KEY(r.id)).catch(() => {});
    await db.batch([db.prepare('DELETE FROM report_shots WHERE rid = ?').bind(r.id), db.prepare('UPDATE reports SET has_shot = 0, shot_b = NULL, spam = 1, sev = ?, ai = ? WHERE id = ?').bind(tri.severity, JSON.stringify(tri), r.id), ev(db, r.id, 'ai', 'shot-removed', tri.image_safety)]);
    return;
  }
  const eh = (await smartEta(db, r.cat, tri.severity, await etaCfg(db), r.id)).x || null; // mốc chính xác sau AI (trang trạng thái + thư cảm ơn)
  const w = [db.prepare(`UPDATE reports SET sev = ?, sig = ?, ai = ?, eta_x = ?, ulang = COALESCE(NULLIF(?, ''), ulang)${root ? ", dup_of = ?, status = 'dup'" : ''} WHERE id = ?`).bind(...[tri.severity, sig, JSON.stringify(tri), eh, tri.ulang || '', ...(root ? [root.id] : []), r.id]), ev(db, r.id, 'ai', 'triage', `${tri.severity} · ${tri.by}${root ? ' · dup ' + tid(root.id) : ''}`)];
  if (root) w.push(db.prepare('UPDATE reports SET upd = upd WHERE id = ?').bind(root.id), ev(db, root.id, 'ai', 'merged', tid(r.id) + ' (auto)'));
  if (tri.by === 'ai') w.push(q.use('ai', q.cost || 60));
  await db.batch(w);
  if (r.ctx.sandbox) return;
  // Thư: P0 → ngay ([P0]) · P1 → ngay nếu chế độ 'instant' · P2/P3 → chỉ bản tóm tắt ngày · phiếu trùng tự gom (không P0) → không thư
  const mode = await cfgGet(db);
  if (mode !== 'off' && !q.near('mail') && (tri.severity === 'P0' || (tri.severity === 'P1' && mode === 'instant' && !root))) {
    const m = adminMail({ id: r.id, cat: r.cat, area: r.area, msg: r.msg, email: r.email, notify: r.notify, has_shot: !!r.shot, nerr: r.errs.length, sev: tri.severity, tri }, r.ctx, env);
    const ok = (m.to && await mail(env, 'user', m)) || await mail(env, 'send', { ...m, to: undefined });
    if (ok) await db.batch([q.use('mail')]).catch(() => {});
  }
  // P0/P1 là LỖI (không phải đề xuất/tài khoản), không trùng → GitHub Issue cho Claude Code
  if ((tri.severity === 'P0' || tri.severity === 'P1') && AUTO_CATS.includes(r.cat) && !root) await toClaude(env, db, r.id, 'ai');
}

// Tạo GitHub Issue (đã làm sạch) cho 1 phiếu; đề xuất chỉ khi admin đã Duyệt (label feature-approved)
async function toClaude(env, db, id, by) {
  const r = await db.prepare('SELECT * FROM reports WHERE id = ?').bind(id).first(); if (!r) throw new Error('not-found');
  if (r.issue) return { url: r.issue, existed: true };
  if (r.cat === 'idea' && r.feat !== 'approved') return { error: 'idea-needs-approval' };
  let tri = {}, errs = []; try { tri = JSON.parse(r.ai || '{}'); errs = JSON.parse(r.errs || '[]'); } catch (e) { /* bỏ qua */ }
  if (!tri.severity) tri = { severity: r.sev || 'P2', area: r.area, type: r.cat, summary_vi: '', confidence: 0, needs_human: true };
  const res = await createIssue(env, { ...r, errs }, tri, r.cat === 'idea' ? ['feature-request', 'feature-approved'] : ['bug-report', 'claude']);
  if (res.url) await db.batch([db.prepare('UPDATE reports SET issue = ? WHERE id = ?').bind(res.url, id), ev(db, id, by, 'issue', res.url)]);
  else await ev(db, id, by, 'issue-failed', res.error || '').run();
  return res;
}

async function create(request, env, b, bg) {
  const db = env.DB, now = Date.now();
  if (b.hp || !(+b.ms >= 2500)) return json(request, 200, { ok: true }); // máy spam: giả vờ thành công, không lưu
  const cat = CATS.includes(b.cat) ? b.cat : '', msg = str(b.msg, LIM.msg);
  if (!cat) return json(request, 400, { error: 'cat' });
  if (msg.length < 10) return json(request, 400, { error: 'short' });
  let email = str(b.email, 200).toLowerCase(), notify = !!b.notify;
  const tk = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const who0 = tk ? await claims(tk).catch(() => null) : null;
  // Người thật (02/11, fail closed): có TURNSTILE_SECRET_KEY → khách BẮT BUỘC token Turnstile (b.ts) hoặc vé X-Lexkite-Human; đăng nhập thì khỏi; siteverify lỗi → 503
  { const hg = await humanGate(request, env, { who: who0, token: b.ts }); if (!hg.ok) return json(request, hg.status, { error: hg.error }); }
  if (notify && !email && who0 && who0.email_verified && who0.email) email = String(who0.email).toLowerCase();
  if (notify && !EMAIL.test(email)) return json(request, 400, { error: 'email' });
  if (!notify) email = '';
  const shot = typeof b.shot === 'string' && b.shot ? b.shot : '';
  if (shot && (shot.length > LIM.shot || !/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/.test(shot))) return json(request, 413, { error: 'shot' });
  const who = (await sha('lexkite-report|' + (request.headers.get('CF-Connecting-IP') || ''))).slice(0, 24);
  await setup(db);
  // Người đã bị ẩn ≥ 2 phiếu (chửi bới/đe dọa/link độc/ảnh xấu) trong 7 ngày → nhận im lặng, không lưu
  if ((((await db.prepare("SELECT COUNT(*) AS n FROM reports WHERE who = ? AND spam = 1 AND at > ?").bind(who, now - 7 * DAY).first()) || {}).n || 0) >= 2) return json(request, 200, { ok: true });
  const q = await gate(request, env, 'report', { who: who0, json }); if (q.res) return q.res;
  const n = (await db.prepare('SELECT COUNT(*) AS n FROM reports WHERE who = ? AND at > ?').bind(who, now - 3600e3).first() || {}).n || 0;
  if (n >= LIM.perHour) return json(request, 429, { error: 'rate' });
  if ((await q.take()).res) return q.res;
  const ctx = cleanCtx(b.ctx), errs = (Array.isArray(b.errs) ? b.errs : []).slice(-LIM.errs).map(e => str(e, LIM.err)).filter(Boolean);
  const mod = moderate(msg);
  let spam = mod.hide || spamScore(msg, email) >= 2 ? 1 : 0;
  if (!spam && (await db.prepare('SELECT id FROM reports WHERE who = ? AND msg = ? AND at > ? LIMIT 1').bind(who, msg, now - DAY).first())) spam = 1; // gửi lặp y hệt
  const area = areaOf(ctx.route, ctx.plat, ctx.dom), tok = token();
  const cc = String((request.cf && request.cf.country) || '').toUpperCase(), country = /^[A-Z]{2}$/.test(cc) && cc !== 'XX' ? cc : ''; // chỉ mã nước 2 ký tự (không IP) – quản trị thấy người báo từ đâu
  const ulang = String(ctx.lang || '').toLowerCase().slice(0, 2); // tạm = ngôn ngữ giao diện; AI phân loại ghi đè bằng ngôn ngữ thật của nội dung
  const pid = /^[a-f0-9]{32}$/.test(String(b.pid || '')) ? String(b.pid) : ''; // id thiết bị nhắc học (nếu đã bật) → báo đẩy khi Đã sửa
  const row = await db.prepare('INSERT INTO reports (tok, at, upd, status, cat, area, msg, email, notify, uid, who, lang, plat, ver, route, ctx, errs, has_shot, spam, sandbox, pid, country, ulang) VALUES (?, ?, ?, \'new\', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id')
    .bind(tok, now, now, cat, area, msg, email, notify ? 1 : 0, (who0 && who0.sub) || '', who, ctx.lang, ctx.plat, ctx.ver, ctx.route, JSON.stringify(ctx), JSON.stringify(errs), shot ? 1 : 0, spam, ctx.sandbox ? 1 : 0, pid, country, ulang).first();
  const id = row.id, w = [ev(db, id, 'reporter', 'create', spam ? 'spam' + (mod.why.length ? ' · ' + mod.why.join(', ') : '') : '')];
  if (shot) { // R2 nhị phân (không base64 trong D1); R2 lỗi/chưa gắn → D1 như cũ
    let nb = 0; if (env.REPORT_SHOTS) nb = await shotPut(env, id, shot).catch(() => 0);
    w.push(nb ? db.prepare('UPDATE reports SET shot_b = ? WHERE id = ?').bind(nb, id) : db.prepare('INSERT INTO report_shots (rid, mime, data) VALUES (?, ?, ?)').bind(id, shot.slice(5, shot.indexOf(';')), shot));
  }
  // Dọn lười (≈1% lượt gửi): xóa báo lỗi > 24 tháng (chính sách quyền riêng tư) – kèm ảnh & lịch sử
  if (Math.random() < 0.01) { const old = now - 730 * DAY; if (env.REPORT_SHOTS) { const o = ((await db.prepare('SELECT id FROM reports WHERE at < ? AND shot_b > 0 LIMIT 200').bind(old).all()).results || []).map(r => SHOT_KEY(r.id)); if (o.length) await env.REPORT_SHOTS.delete(o).catch(() => {}); } w.push(db.prepare('DELETE FROM report_shots WHERE rid IN (SELECT id FROM reports WHERE at < ?)').bind(old), db.prepare('DELETE FROM report_events WHERE rid IN (SELECT id FROM reports WHERE at < ?)').bind(old), db.prepare('DELETE FROM reports WHERE at < ?').bind(old)); }
  await db.batch(w);
  if (Math.random() < 0.02) await shotExpire(env, db, now).catch(() => {}); // ảnh phiếu đã đóng > 60 ngày (≈ 2 % lượt gửi; op shots-migrate cũng dọn)
  if (cat === 'content' && ctx.cid && !spam && !ctx.sandbox) await flagContent(db, env, ctx.cid, who, now).catch(() => {});
  // AI phân loại + gom trùng + thư quản trị + GitHub Issue: chạy nền (waitUntil) – người dùng nhận mã ngay
  // Thư cảm ơn chạy sau AI phân loại (mốc theo mức P0–P3 nếu kịp); AI lỗi vẫn gửi (mốc theo loại)
  const p = after(env, db, q, { id, cat, area, msg, email, notify, shot, errs, ctx, spam }).catch(() => {}).then(() => notify && thank(env, db, q, id, !!(who0 && who0.email_verified && who0.email && String(who0.email).toLowerCase() === email))).catch(() => {});
  if (bg) bg(p); else await p;
  const { x: _x, ...e0 } = await smartEta(db, cat, null, await etaCfg(db), id).catch(() => etaOf(cat, null)); // trước AI: theo loại + hàng đợi
  return json(request, 200, { ok: true, id: tid(id), token: tok, eta: e0 });
}

// ---------- Quản trị ----------
const LIST_COLS = 'id, at, upd, status, cat, area, substr(msg, 1, 240) AS msg, email, notify, lang, country, ulang, plat, ver, route, has_shot, spam, sandbox, asg, dup_of, (uid != \'\') AS signed, sev, feat, issue, seen_at, ' + PEOPLE + ' AS people, json_extract(ai, \'$.summary_vi\') AS ai_sum';
function where(b) {
  const w = [], a = [];
  // 'open' = lỗi đang mở (không gồm đề xuất) · 'ideas' = mục Đề xuất (chờ duyệt/để sau)
  if (STATUSES.includes(b.status)) { a.push(b.status); w.push('status = ?' + a.length); } else if (b.status === 'open') w.push("status IN ('new', 'ack', 'prog') AND cat != 'idea'");
  else if (b.status === 'ideas') w.push("cat = 'idea' AND dup_of IS NULL AND status NOT IN ('wontfix', 'fixed') AND COALESCE(feat, '') != 'rejected'");
  if (SEVS.includes(b.sev)) { a.push(b.sev); w.push('sev = ?' + a.length); }
  if (CATS.includes(b.cat)) { a.push(b.cat); w.push('cat = ?' + a.length); }
  if (AREAS.includes(b.area)) { a.push(b.area); w.push('area = ?' + a.length); }
  if (/^[A-Za-z]{2}$/.test(b.country || '')) { a.push(String(b.country).toUpperCase()); w.push('country = ?' + a.length); } else if (b.country === '-') w.push("COALESCE(country, '') = ''");
  if (PLATS.includes(b.plat)) { a.push(b.plat); w.push('plat = ?' + a.length); }
  w.push(b.spam ? 'spam = 1' : 'spam = 0');
  if (!b.sandbox) w.push('sandbox = 0');
  const q = str(b.q, 100).toLowerCase();
  if (q) { const id = /^(lx-?)?\d{4,9}$/.test(q) ? +q.replace(/\D/g, '') - 1000 : 0; if (id > 0) { a.push(id); w.push('id = ?' + a.length); } else { a.push('%' + q.replace(/[\\%_]/g, c => '\\' + c) + '%'); w.push(`(lower(msg) LIKE ?${a.length} ESCAPE '\\' OR lower(email) LIKE ?${a.length} ESCAPE '\\' OR lower(route) LIKE ?${a.length} ESCAPE '\\' OR lower(ver) LIKE ?${a.length} ESCAPE '\\')`); } }
  return { sql: ' WHERE ' + w.join(' AND '), a };
}
const csvCell = v => { const s = String(v == null ? '' : v); const x = /^[=+\-@\t\r]/.test(s) ? "'" + s : s; return /[",\n\r]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }; // chống CSV injection

async function notifyReporter(env, db, id) {
  const r = await db.prepare('SELECT id, tok, status, reply, dup_of, fix_ver, email, notify, lang, ulang, spam, sandbox FROM reports WHERE id = ?').bind(id).first();
  if (!r || !r.notify || r.spam || r.sandbox || !EMAIL.test(r.email || '')) return false; // báo lỗi thử/spam không bao giờ gửi thư thật
  const ok = await mail(env, 'user', userMail(r));
  await ev(db, id, 'system', ok ? 'mailed' : 'mail-failed', ok ? '' : String(MAIL_ST)).run();
  return ok;
}

// Thẻ Chất lượng: bí mật/khóa còn thiếu (chủ app nhập) – không lộ giá trị, chỉ cờ
export async function secrets(env, db) {
  const last = await db.prepare("SELECT act, note FROM report_events WHERE act IN ('mailed', 'mail-failed') ORDER BY id DESC LIMIT 1").first().catch(() => null);
  const mailSt = !env.MAIL ? 'no-binding' : !last ? 'unknown' : last.act === 'mailed' ? 'ok' : /\b501\b/.test(last.note || '') ? 'no-key' : 'failing';
  const push = !d1bReady(env) ? 'no-d1b' : !(+env.PUSH_PCT > 0 || fcmOn(env)) ? 'off' : 'ok';
  return { mail_st: mailSt, push, r2: !!env.REPORT_SHOTS, shot_sign: !!shotKey(env) };
}
const OPS = {
  async unhide(env, db, b) { // quản trị: hiện lại 1 mục đã sửa (xoá phiếu cũ để đếm lại từ 0)
    const cid = String(b.cid || ''); if (!CID.test(cid)) return { status: 400, error: 'cid' };
    const v = JSON.stringify((await hiddenList(db)).filter(x => x !== cid));
    await db.batch([db.prepare('UPDATE config SET v = ?, at = ? WHERE k = ?').bind(v, Date.now(), HIDE_KEY), db.prepare('DELETE FROM content_flags WHERE cid = ?').bind(cid)]);
    return { ok: true };
  },
  async list(env, db, b) {
    const { sql, a } = where(b), lim = Math.min(200, Math.max(10, Math.floor(+b.limit) || 50)), off = Math.min(1e6, Math.max(0, Math.floor(+b.offset) || 0)); // số nguyên hữu hạn (nối vào SQL)
    const rows = (await db.prepare(`SELECT ${LIST_COLS} FROM reports${sql} ORDER BY ${b.sort === 'old' ? 'at ASC' : b.sort === 'upd' ? 'upd DESC' : b.sort === 'sev' || b.status === 'ideas' ? (b.status === 'ideas' ? 'people DESC, at ASC' : "COALESCE(sev, 'P9'), people DESC, at ASC") : 'at DESC'} LIMIT ${lim} OFFSET ${off}`).bind(...a).all()).results || [];
    const total = (await db.prepare(`SELECT COUNT(*) AS n FROM reports${sql}`).bind(...a).first() || {}).n || 0;
    const counts = Object.fromEntries(((await db.prepare("SELECT status, COUNT(*) AS n FROM reports WHERE spam = 0 AND sandbox = 0 AND cat != 'idea' GROUP BY status").all()).results || []).map(r => [r.status, r.n]));
    counts.ideas = (await db.prepare("SELECT COUNT(*) AS n FROM reports WHERE spam = 0 AND sandbox = 0 AND cat = 'idea' AND dup_of IS NULL AND status NOT IN ('wontfix', 'fixed') AND COALESCE(feat, '') NOT IN ('rejected')").first() || {}).n || 0;
    const sevs = Object.fromEntries(((await db.prepare("SELECT sev, COUNT(*) AS n FROM reports WHERE spam = 0 AND sandbox = 0 AND cat != 'idea' AND status IN ('new', 'ack', 'prog') GROUP BY sev").all()).results || []).map(r => [r.sev || '-', r.n]));
    const areas = Object.fromEntries(((await db.prepare("SELECT area, COUNT(*) AS n FROM reports WHERE spam = 0 AND sandbox = 0 AND status IN ('new', 'ack', 'prog') GROUP BY area").all()).results || []).map(r => [r.area, r.n]));
    const countries = Object.fromEntries(((await db.prepare("SELECT COALESCE(NULLIF(country, ''), '-') AS c, COUNT(*) AS n FROM reports WHERE spam = 0 AND sandbox = 0 AND status IN ('new', 'ack', 'prog') GROUP BY c ORDER BY n DESC LIMIT 40").all()).results || []).map(r => [r.c, r.n]));
    const spam = (await db.prepare('SELECT COUNT(*) AS n FROM reports WHERE spam = 1').first() || {}).n || 0;
    return { rows: rows.map(r => ({ ...r, tid: tid(r.id), dup: r.dup_of ? tid(r.dup_of) : '' })), total, counts, sevs, areas, countries, spam, gh: !!env.GH_ISSUES_TOKEN, admins: String(env.ADMIN_EMAILS || '').toLowerCase().split(/[,\s]+/).filter(Boolean) };
  },
  async get(env, db, b) {
    const id = rid(b.id); const r = await db.prepare('SELECT * FROM reports WHERE id = ?').bind(id).first(); if (!r) throw new Error('not-found');
    const { tok, who, uid, pid, ...rest } = r; // mã riêng, IP băm, uid, id thiết bị không trả về
    const events = (await db.prepare('SELECT at, by, act, note FROM report_events WHERE rid = ? ORDER BY id DESC LIMIT 50').bind(id).all()).results || [];
    const dups = ((await db.prepare('SELECT id FROM reports WHERE dup_of = ?').bind(id).all()).results || []).map(x => tid(x.id));
    let ctx = {}, errs = [], ai = null; try { ctx = JSON.parse(r.ctx || '{}'); errs = JSON.parse(r.errs || '[]'); ai = r.ai ? JSON.parse(r.ai) : null; } catch (e) { /* bỏ qua */ }
    return { ...rest, tid: tid(id), signed: !!uid, ctx, errs, ai, events, dups, people: 1 + dups.length, dup: r.dup_of ? tid(r.dup_of) : '', gh: !!env.GH_ISSUES_TOKEN, rl: replyLang(r), tpl: Object.fromEntries(Object.keys(REPLY_TPL).map(k => [k, tplText(replyLang(r), k)])), tpl_vi: Object.fromEntries(Object.entries(REPLY_TPL).map(([k, v]) => [k, v.vi])) };
  },
  // Ảnh trong R2 → URL ký 5 phút (không qua JSON); chưa có khóa ký hoặc ảnh còn ở D1 → data URL
  async shot(env, db, b) { const id = rid(b.id), r = await db.prepare('SELECT has_shot, shot_b FROM reports WHERE id = ?').bind(id).first(); if (!r || !r.has_shot) return { data: '' };
    const url = r.shot_b && env.REPORT_SHOTS ? await shotUrl(env, id) : ''; return url ? { url } : { data: await shotData(env, db, id) }; },
  async set(env, db, b, who) { const { reply, ...rest } = b; return apply(env, db, rid(b.id), reply != null ? { ...rest, reply_raw: reply } : rest, who.email); },
  // Xem trước bản dịch trả lời (chưa gửi gì): chữ quản trị → ngôn ngữ người báo
  async xlate(env, db, b) {
    const id = rid(b.id), r = await db.prepare('SELECT id, lang, ulang FROM reports WHERE id = ?').bind(id).first(); if (!r) throw new Error('not-found');
    const L = replyLang(r), text = str(b.text, 2000); if (!text) throw new Error('text');
    if (L === 'vi') return { ok: true, lang: L, text };
    try { return { ok: true, lang: L, text: await translate(env, text, L) }; } catch (e) { return { ok: false, lang: L, error: 'translate' }; }
  },
};
async function apply(env, db, id0, b, by) {
  {
    const id = id0, r = await db.prepare('SELECT id, status, reply, asg, lang, ulang FROM reports WHERE id = ?').bind(id).first(); if (!r) throw new Error('not-found');
    const now = Date.now(), sets = [], a = [], evs = []; let tell = false;
    if (b.status != null && b.status !== r.status) {
      if (!STATUSES.includes(b.status)) throw new Error('status');
      sets.push('status = ?', 'fixed_at = ?'); a.push(b.status, b.status === 'fixed' ? now : null); evs.push(['status', r.status + ' → ' + b.status]); tell = true;
      if (b.status !== 'dup') { sets.push('dup_of = NULL'); }
    }
    // Chữ trả lời: b.reply = đã đúng ngôn ngữ (mẫu); b.reply_raw = chữ quản trị gõ (tiếng Việt hay bất kỳ) → dịch sang ngôn ngữ người báo trước khi lưu/gửi.
    // Anh đã xem trước/sửa tay bản dịch (b.reply_t) → dùng đúng bản đó. Dịch lỗi → mẫu REPLY_TPL đúng ngôn ngữ (không bao giờ gửi tiếng Việt cho người không-vi) + cảnh báo quản trị
    let pubReply = b.reply != null ? str(b.reply, 2000) : null, srcReply = '', warn = '';
    if (b.reply_raw != null) {
      const raw = str(b.reply_raw, 2000), L = replyLang(r), sfx = String(b.reply_sfx || '').slice(0, 60); srcReply = raw;
      if (!raw) pubReply = '';
      else if (L === 'vi') pubReply = raw + sfx;
      else if (str(b.reply_t, 2000)) pubReply = str(b.reply_t, 2000) + sfx;
      else { try { pubReply = (await translate(env, raw, L)) + sfx; } catch (e) { pubReply = tplText(L, tplKeyFor(b.status || r.status)); warn = 'translate-failed'; } }
    }
    if (pubReply != null && pubReply !== (r.reply || '')) { sets.push('reply = ?'); a.push(pubReply); evs.push(['reply', pubReply.slice(0, 500)]); if (srcReply && srcReply !== pubReply) evs.push(['reply-src', srcReply.slice(0, 500)]); if (warn) evs.push([warn, replyLang(r)]); tell = true; }
    if (b.note != null) { sets.push('note = ?'); a.push(str(b.note, 2000)); evs.push(['note', '']); }
    if (b.asg != null) { const e = str(b.asg, 120).toLowerCase(); const adm = String(env.ADMIN_EMAILS || '').toLowerCase().split(/[,\s]+/); if (e && !adm.includes(e)) throw new Error('asg'); sets.push('asg = ?'); a.push(e); evs.push(['assign', e || '—']); }
    if (!sets.length) return { ok: true, changed: false };
    // Chỉ đổi trạng thái/phản hồi mới làm "upd" thay đổi (máy người báo sẽ nhắc); ghi chú nội bộ/giao việc thì không
    if (tell) { sets.push('upd = ?'); a.push(now); }
    await db.batch([db.prepare(`UPDATE reports SET ${sets.join(', ')} WHERE id = ?`).bind(...a, id), ...evs.map(([act, note]) => ev(db, id, by, act, note))]);
    const mailed = tell && b.mail !== false ? await notifyReporter(env, db, id) : false;
    const pushed = b.status === 'fixed' && r.status !== 'fixed' ? await pushFixed(env, db, id) : false;
    return { ok: true, changed: true, mailed, pushed, ...(warn ? { warn } : {}) };
  }
}
// Đã sửa cho cả nhóm: phiếu gốc + các phiếu trùng còn mở, mỗi người báo nhận đúng ngôn ngữ của mình (replyOf(lang))
async function fixGroup(env, db, id, replyOf, by) {
  const rs = ((await db.prepare("SELECT id, lang, ulang, status FROM reports WHERE id = ? OR dup_of = ?").bind(id, id).all()).results || []).filter(x => x.id === id || x.status !== 'fixed');
  let mailed = 0, pushed = 0, changed = false, warns = 0;
  for (const x of rs) { const o = await apply(env, db, x.id, { status: 'fixed', ...replyOf(x) }, by); if (o.warn) warns++; if (o.mailed) mailed++; if (o.pushed) pushed++; if (x.id === id) changed = !!o.changed; }
  return { changed, mailed, pushed, warns, dups: rs.filter(x => x.id !== id).length };
}
// Trần mỗi lệnh act: mỗi phiếu tốn vài lệnh D1 + thư, Pages giới hạn số subrequest → máy khách chia lô
export const ACT_MAX = 10;
Object.assign(OPS, {
  // Thao tác nhanh trên dòng/hàng loạt: { ids, status?, tpl?, reply? } – tpl → chữ mẫu theo ngôn ngữ từng người báo; reply → đúng chữ quản trị đã sửa
  async act(env, db, b, who) {
    const ids = [...new Set((Array.isArray(b.ids) ? b.ids : []).map(rid))].filter(x => x > 0);
    if (!ids.length || ids.length > ACT_MAX) throw new Error('ids');
    if (b.status != null && (!STATUSES.includes(b.status) || b.status === 'dup')) throw new Error('status'); // Trùng lặp cần phiếu gốc → op merge
    if (b.tpl != null && !Object.hasOwn(REPLY_TPL, b.tpl)) throw new Error('tpl');
    const replyOf = x => (b.reply != null ? { reply_raw: str(b.reply, 2000), ...(ids.length === 1 && x.id === ids[0] && b.reply_t ? { reply_t: b.reply_t } : {}) } : b.tpl != null ? { reply: tplText(replyLang(x), b.tpl) } : {}), rows = [];
    for (const id of ids) {
      const r = await db.prepare('SELECT id, lang, ulang FROM reports WHERE id = ?').bind(id).first();
      if (!r) { rows.push({ id: tid(id), skip: 'not-found' }); continue; }
      const o = b.status === 'fixed' ? await fixGroup(env, db, id, replyOf, who.email) : await apply(env, db, id, { status: b.status, ...replyOf(r) }, who.email);
      rows.push({ id: tid(id), changed: !!o.changed, mailed: +o.mailed || 0, pushed: +o.pushed || 0, dups: o.dups || 0, warns: +o.warns || (o.warn ? 1 : 0) });
    }
    return { ok: true, rows };
  },
  async merge(env, db, b, who) {
    const into = rid(b.into), ids = [...new Set((Array.isArray(b.ids) ? b.ids : []).map(rid))].filter(x => x > 0 && x !== into).slice(0, 50);
    if (!into || !ids.length) throw new Error('ids');
    const t = await db.prepare('SELECT id, dup_of FROM reports WHERE id = ?').bind(into).first(); if (!t) throw new Error('not-found'); if (t.dup_of) throw new Error('into-is-dup');
    const now = Date.now();
    await db.batch([...ids.map(id => db.prepare("UPDATE reports SET status = 'dup', dup_of = ?, upd = ? WHERE id = ?").bind(into, now, id)), db.prepare('UPDATE reports SET dup_of = ? WHERE dup_of IN (' + ids.map(() => '?').join(', ') + ')').bind(into, ...ids), ...ids.map(id => ev(db, id, who.email, 'merge', '→ ' + tid(into))), ev(db, into, who.email, 'merged', ids.map(tid).join(', '))]);
    let mailed = 0; for (const id of ids) if (await notifyReporter(env, db, id)) mailed++;
    return { ok: true, merged: ids.length, mailed };
  },
  async spam(env, db, b, who) { const id = rid(b.id); await db.batch([db.prepare('UPDATE reports SET spam = ? WHERE id = ?').bind(b.spam ? 1 : 0, id), ev(db, id, who.email, b.spam ? 'spam' : 'not-spam')]); return { ok: true }; },
  async export(env, db, b) {
    const { sql, a } = where(b);
    const rows = (await db.prepare(`SELECT id, at, upd, status, cat, area, plat, ver, lang, country, ulang, route, msg, email, asg, dup_of, fixed_at, reply FROM reports${sql} ORDER BY at DESC LIMIT 5000`).bind(...a).all()).results || [];
    const H = ['ticket', 'created', 'updated', 'status', 'category', 'area', 'platform', 'version', 'ui_lang', 'country', 'reporter_lang', 'route', 'description', 'email', 'assignee', 'duplicate_of', 'fixed', 'reply'];
    const iso = t => t ? new Date(t).toISOString() : '';
    const csv = [H.join(','), ...rows.map(r => [tid(r.id), iso(r.at), iso(r.upd), r.status, r.cat, r.area, r.plat, r.ver, r.lang, r.country, r.ulang, r.route, r.msg, r.email, r.asg, r.dup_of ? tid(r.dup_of) : '', iso(r.fixed_at), r.reply].map(csvCell).join(','))].join('\r\n');
    return { csv, n: rows.length };
  },
  async stats(env, db) {
    const now = Date.now(), base = 'spam = 0 AND sandbox = 0';
    const byStatus = Object.fromEntries(((await db.prepare(`SELECT status, COUNT(*) AS n FROM reports WHERE ${base} GROUP BY status`).all()).results || []).map(r => [r.status, r.n]));
    const byArea = ((await db.prepare(`SELECT area, COUNT(*) AS n, SUM(status IN ('new', 'ack', 'prog')) AS open FROM reports WHERE ${base} AND at > ? GROUP BY area ORDER BY n DESC`).bind(now - 30 * DAY).all()).results || []);
    const start = new Date(now - 6 * DAY).setUTCHours(0, 0, 0, 0);
    const d = Object.fromEntries(((await db.prepare(`SELECT strftime('%Y-%m-%d', at / 1000, 'unixepoch') AS day, COUNT(*) AS n, SUM(status = 'fixed') AS fixed FROM reports WHERE ${base} AND at >= ? GROUP BY day`).bind(start).all()).results || []).map(r => [r.day, r]));
    const days7 = Array.from({ length: 7 }, (_, i) => { const k = new Date(start + i * DAY).toISOString().slice(0, 10); return { day: k, n: (d[k] || {}).n || 0, fixed: (d[k] || {}).fixed || 0 }; });
    const fx = ((await db.prepare(`SELECT fixed_at - at AS dt FROM reports WHERE ${base} AND status = 'fixed' AND fixed_at > ? LIMIT 2000`).bind(now - 90 * DAY).all()).results || []).map(r => r.dt).filter(x => x >= 0);
    const m = median(fx);
    const sh = (await db.prepare('SELECT COALESCE(SUM(shot_b), 0) AS b, COUNT(shot_b) AS n FROM reports WHERE has_shot = 1 AND shot_b > 0').first()) || {}, d1n = ((await db.prepare('SELECT COUNT(*) AS n FROM report_shots').first()) || {}).n || 0;
    const shots = { r2: !!env.REPORT_SHOTS, bytes: sh.b || 0, n: sh.n || 0, d1: d1n, freeB: R2_FREE, pct: Math.round((sh.b || 0) / R2_FREE * 1e4) / 100 }; // R2 Free 10 GB/tài khoản (chung các bucket)
    const byCountry = ((await db.prepare(`SELECT country AS c, COUNT(*) AS n FROM reports WHERE ${base} AND at > ? AND COALESCE(country, '') != '' GROUP BY c ORDER BY n DESC LIMIT 10`).bind(now - 30 * DAY).all()).results || []);
    return { shots, byCountry, byStatus, byArea, days7, medianFixH: m == null ? null : Math.round(m / 36e5 * 10) / 10, fixedN: fx.length, open: (byStatus.new || 0) + (byStatus.ack || 0) + (byStatus.prog || 0) };
  },
  async cfg(env, db, b, who) {
    if (b.eta && typeof b.eta === 'object') { const e = {}; for (const k of ['serious', 'normal', 'content']) { const v = Math.round(+b.eta[k]); if (!(v >= 1 && v <= 2160)) throw new Error('eta'); e[k] = v; } await db.prepare("INSERT OR REPLACE INTO config (k, v, at, by) VALUES ('report_eta', ?, ?, ?)").bind(JSON.stringify(e), Date.now(), who.email).run(); }
    if (b.notify != null) { if (!['instant', 'digest', 'off'].includes(b.notify)) throw new Error('notify'); await db.prepare("INSERT OR REPLACE INTO config (k, v, at, by) VALUES ('report_notify', ?, ?, ?)").bind(b.notify, Date.now(), who.email).run(); }
    return { notify: await cfgGet(db), eta: await etaCfg(db), gh: !!env.GH_ISSUES_TOKEN, cli: !!env.LEXKITE_REPORT_CLI_KEY, ai: !!(env.AI || env.CF_AI_TOKEN), to: env.REPORT_NOTIFY_EMAIL ? 'REPORT_NOTIFY_EMAIL' : 'default', user: !!env.MAIL, ...(await secrets(env, db)) };
  },
  // AI phân loại lại (nút trong Quản trị)
  async retriage(env, db, b, who) {
    const id = rid(b.id), r = await db.prepare('SELECT * FROM reports WHERE id = ?').bind(id).first(); if (!r) throw new Error('not-found');
    let ctx = {}, errs = []; try { ctx = JSON.parse(r.ctx || '{}'); errs = JSON.parse(r.errs || '[]'); } catch (e) { /* bỏ qua */ }
    const shot = r.has_shot ? await shotData(env, db, id).catch(() => '') : ''; // R2 hoặc D1
    const sim = (await db.prepare(`SELECT COUNT(*) AS n FROM reports WHERE id != ?1 AND spam = 0 AND at > ?2 AND (area = ?3 OR (?4 != '' AND sig = ?4))`).bind(id, Date.now() - 7 * DAY, r.area, r.sig || '').first() || {}).n || 0;
    const tri = await triage(env, { msg: r.msg, cat: r.cat, area: r.area, route: r.route, plat: r.plat, ver: r.ver, lang: r.lang, errs, shot, similar: sim, cands: [] });
    const eh = (await smartEta(db, r.cat, tri.severity, await etaCfg(db), id)).x || null;
    await db.batch([db.prepare('UPDATE reports SET sev = ?, ai = ?, eta_x = ?, ulang = COALESCE(NULLIF(?, \'\'), ulang) WHERE id = ?').bind(tri.severity, JSON.stringify(tri), eh, tri.ulang || '', id), ev(db, id, who.email, 'triage', tri.severity + ' · ' + tri.by)]);
    return { ok: true, ai: tri };
  },
  // "Giao Claude Code": tạo GitHub Issue (đề xuất phải được Duyệt trước)
  async claude(env, db, b, who) { const res = await toClaude(env, db, rid(b.id), who.email); if (res.error) throw new Error(res.error); return { ok: true, ...res }; },
  // Mục Đề xuất: approve (→ Issue feature-approved, xếp sau mọi lỗi) · reject (→ Không sửa) · later (để sau)
  async idea(env, db, b, who) {
    const id = rid(b.id), r = await db.prepare('SELECT id, cat FROM reports WHERE id = ?').bind(id).first(); if (!r) throw new Error('not-found');
    if (r.cat !== 'idea') throw new Error('not-idea');
    const d = { approve: 'approved', reject: 'rejected', later: 'later' }[b.decision]; if (!d) throw new Error('decision');
    await db.batch([db.prepare('UPDATE reports SET feat = ? WHERE id = ?').bind(d, id), ev(db, id, who.email, 'idea', d)]);
    const st = d === 'approved' ? 'ack' : d === 'rejected' ? 'wontfix' : null;
    const out = st ? await apply(env, db, id, { status: st, reply_raw: b.reply }, who.email) : { ok: true };
    if (d === 'approved') out.issue = await toClaude(env, db, id, who.email);
    return { ok: true, feat: d, ...out };
  },
  // Hàng đợi cho phiên Claude Code (HMAC LEXKITE_REPORT_CLI_KEY hoặc quản trị): LỖI đang mở P0→P1→P2→P3, cùng mức theo số người gặp rồi thời gian;
  // đề xuất đã Duyệt xếp sau mọi lỗi. Đã làm sạch: không email/IP/uid/mã riêng/ảnh.
  async queue(env, db, b) {
    const rows = (await db.prepare(`SELECT id, at, status, cat, area, sev, msg, route, plat, ver, lang, errs, ai, issue, has_shot, feat, ${PEOPLE} AS people FROM reports
      WHERE spam = 0 AND sandbox = 0 AND dup_of IS NULL AND status IN ('new', 'ack', 'prog') AND (cat IN ('bug', 'content', 'i18n', 'audio') OR (cat = 'idea' AND feat = 'approved')) LIMIT 500`).all()).results || [];
    const kind = r => (r.cat === 'idea' ? 1 : 0);
    rows.sort((x, y) => kind(x) - kind(y) || (SEV_RANK[x.sev] ?? 9) - (SEV_RANK[y.sev] ?? 9) || y.people - x.people || x.at - y.at);
    const lim = Math.min(100, Math.max(1, +b.limit || 30));
    return { rows: rows.slice(0, lim).map(r => { let ai = {}, errs = []; try { ai = JSON.parse(r.ai || '{}'); errs = JSON.parse(r.errs || '[]'); } catch (e) { /* bỏ qua */ }
      return { id: tid(r.id), kind: kind(r) ? 'feature' : 'bug', sev: r.sev || '', people: r.people, status: r.status, cat: r.cat, area: r.area, at: r.at, route: scrub(r.route), plat: r.plat, ver: r.ver, lang: r.lang,
        msg: scrub(r.msg).slice(0, 1500), errs: errs.map(e => scrub(e)), ai: { summary_vi: ai.summary_vi || '', type: ai.type || '', likely_cause: ai.likely_cause || '', suggested_fix: ai.suggested_fix || '', confidence: ai.confidence || 0, needs_human: ai.needs_human !== false || r.cat === 'account', by: ai.by || '' },
        issue: r.issue || '', screenshot: !!r.has_shot, admin: `${SITE}/admin.html?r=${r.id}#reports` }; }), total: rows.length };
  },
  // Chuyển ảnh cũ D1 → R2 theo lô (workflow report-shots.yml, HMAC): dọn ảnh hết hạn trước; hết lô + vacuum → VACUUM D1 (D1 từ chối thì báo lại, không lỗi)
  async 'shots-migrate'(env, db, b) {
    if (!env.REPORT_SHOTS) return { ok: false, error: 'no-r2-binding', left: ((await db.prepare('SELECT COUNT(*) AS n FROM report_shots').first()) || {}).n || 0 };
    const expired = await shotExpire(env, db), n = Math.min(50, Math.max(1, Math.floor(+b.n) || 20)), rows = (await db.prepare('SELECT rid, data FROM report_shots ORDER BY rid LIMIT ?').bind(n).all()).results || [];
    let moved = 0, bytes = 0, failed = 0;
    for (const x of rows) {
      let nb = 0; try { nb = /^data:image\/(jpeg|webp|png);base64,/.test(x.data || '') ? await shotPut(env, x.rid, x.data) : 0; } catch (e) { failed++; continue; }
      await db.batch([nb ? db.prepare('UPDATE reports SET shot_b = ? WHERE id = ?').bind(nb, x.rid) : db.prepare('UPDATE reports SET has_shot = 0 WHERE id = ?').bind(x.rid), db.prepare('DELETE FROM report_shots WHERE rid = ?').bind(x.rid), ev(db, x.rid, 'system', nb ? 'shot-r2' : 'shot-bad')]);
      if (nb) { moved++; bytes += nb; }
    }
    const left = ((await db.prepare('SELECT COUNT(*) AS n FROM report_shots').first()) || {}).n || 0;
    let vacuum = '';
    if (!left && b.vacuum) { try { await db.prepare('VACUUM').run(); vacuum = 'ok'; } catch (e) { vacuum = String(e && e.message || e).slice(0, 80); } }
    return { ok: true, moved, bytes, failed, expired, left, vacuum };
  },
  // PR có mã LX-xxxx vừa gộp (workflow report-autofix.yml) → Đang xử lý + ghi commit chờ lên live (event 'pr'); lặp lại cùng commit = bỏ qua
  async progress(env, db, b, who) {
    const commit = /^[0-9a-f]{40}$/i.test(b.commit || '') ? String(b.commit).toLowerCase() : ''; if (!commit) throw new Error('commit');
    const pr = Math.max(0, Math.floor(+b.pr) || 0), ids = [...new Set((Array.isArray(b.ids) ? b.ids : []).map(rid))].filter(x => x > 0).slice(0, 20), out = [];
    for (const id of ids) {
      const r = await db.prepare('SELECT id, status, dup_of FROM reports WHERE id = ?').bind(id).first();
      if (!r) { out.push({ id: tid(id), skip: 'not-found' }); continue; }
      const root = r.dup_of && r.status === 'dup' ? r.dup_of : id; // PR ghi mã phiếu trùng → áp cho phiếu gốc (resolve kéo theo cả nhóm)
      const st = root === id ? r.status : ((await db.prepare('SELECT status FROM reports WHERE id = ?').bind(root).first()) || {}).status;
      if (['fixed', 'wontfix'].includes(st)) { out.push({ id: tid(root), skip: st }); continue; }
      if (await db.prepare("SELECT id FROM report_events WHERE rid = ? AND act = 'pr' AND note LIKE ?").bind(root, commit + '%').first()) { out.push({ id: tid(root), skip: 'same-commit' }); continue; }
      const o = st === 'prog' ? { mailed: false } : await apply(env, db, root, { status: 'prog' }, who.email);
      await ev(db, root, who.email, 'pr', commit + (pr ? ' #' + pr : '')).run();
      out.push({ id: tid(root), prog: true, mailed: !!o.mailed });
    }
    return { ok: true, rows: out };
  },
  // Phiếu Đang xử lý có commit đã gộp, chờ bản live chứa commit (workflow so tổ tiên git với CF_PAGES_COMMIT_SHA rồi gọi resolve)
  async pending(env, db) {
    const rows = (await db.prepare("SELECT r.id, e.note FROM reports r JOIN report_events e ON e.id = (SELECT MAX(id) FROM report_events WHERE rid = r.id AND act = 'pr') WHERE r.status = 'prog' AND r.dup_of IS NULL ORDER BY r.id LIMIT 100").all()).results || [];
    return { rows: rows.map(r => ({ id: tid(r.id), commit: String(r.note || '').slice(0, 40) })).filter(r => /^[0-9a-f]{40}$/.test(r.commit)), live: /^[0-9a-f]{7,40}$/i.test(env.CF_PAGES_COMMIT_SHA || '') ? String(env.CF_PAGES_COMMIT_SHA).toLowerCase() : '' };
  },
  // Claude Code sửa & ship xong → Đã sửa + báo người báo (và các phiếu trùng). Đã sửa rồi → bỏ qua (không thư lặp – workflow gọi lại an toàn)
  async resolve(env, db, b, who) {
    const id = rid(b.id), commit = /^[0-9a-f]{7,40}$/i.test(b.commit || '') ? String(b.commit).slice(0, 12) : '', note = str(b.note, 1500);
    const r = await db.prepare('SELECT id, cat, status FROM reports WHERE id = ?').bind(id).first(); if (!r) throw new Error('not-found');
    if (r.status === 'fixed') return { ok: true, id: tid(id), skipped: 'already-fixed', dups: 0, mailed: 0 };
    const replyOf = x => (note ? { reply_raw: note, reply_sfx: commit ? ` (commit ${commit})` : '' } : { reply: tplText(replyLang(x), 'fixed') }); // không ghi chú → mẫu đúng ngôn ngữ từng người báo (commit vẫn ở fix_ver + lịch sử)
    const fv = str(b.ver, 40) || commit;
    if (fv) await db.prepare('UPDATE reports SET fix_ver = ? WHERE id = ? OR dup_of = ?').bind(fv, id, id).run(); // trước khi gửi thư → thư ghi đúng phiên bản
    const out = await fixGroup(env, db, id, replyOf, who.email);
    await ev(db, id, who.email, 'resolve', commit).run();
    return { ok: true, id: tid(id), dups: out.dups, mailed: out.mailed, ...(out.warns ? { warns: out.warns } : {}) };
  },
});
export const ADMIN_OPS = Object.keys(OPS);

export const CLI_OPS = ['queue', 'resolve', 'progress', 'pending', 'shots-migrate'];
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export async function cliSign(key, ts, raw) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(ts + '.' + raw))); }
async function cliOk(env, h, raw) {
  const key = env.LEXKITE_REPORT_CLI_KEY; if (!key || String(key).length < 32) return false;
  const m = String(h).match(/^(\d{10,13})\.([0-9a-f]{64})$/); if (!m || Math.abs(Date.now() - +m[1]) > 300e3) return false;
  const want = await cliSign(key, m[1], raw); let d = 0; for (let i = 0; i < 64; i++) d |= want.charCodeAt(i) ^ m[2].charCodeAt(i); return d === 0; // so sánh thời gian hằng
}

export const onRequestOptions = ({ request }) => new Response(null, { status: 204, headers: cors(request) });

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env || !env.DB) return json(request, 500, { error: 'no-db' });
  let raw; try { raw = await readText(request, LIM.body); } catch (e) { const f = bodyFail(e, 'too-big'); return json(request, f.status, { error: f.error }); }
  let b; try { b = JSON.parse(raw); } catch (e) { return json(request, 400, { error: 'json' }); }
  if (!b || typeof b !== 'object') return json(request, 400, { error: 'json' });
  try {
    if (b.op === 'create') return await create(request, env, b, typeof waitUntil === 'function' ? waitUntil : null);
    if (b.op === 'hidden') { await setup(env.DB); return new Response(JSON.stringify({ cids: await hiddenList(env.DB) }), { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=600', ...cors(request) } }); } // công khai: chỉ mã nội dung
    // Màn cảm ơn: "Báo cho tôi khi sửa xong" → gắn id thiết bị (đăng ký /api/push vừa tạo) vào phiếu; chỉ người giữ mã riêng, chỉ khi chưa có
    if (b.op === 'pid') {
      const t0 = String(b.t || ''), pid = String(b.pid || ''); if (!TOK.test(t0) || !/^[a-f0-9]{32}$/.test(pid)) return json(request, 400, { error: 'pid' });
      await setup(env.DB);
      const r0 = await env.DB.prepare("UPDATE reports SET pid = ? WHERE tok = ? AND COALESCE(pid, '') = '' AND status NOT IN ('fixed', 'wontfix')").bind(pid, t0).run();
      return json(request, 200, { ok: true, set: !!(r0.meta && r0.meta.changes) });
    }
    // Máy người báo đã hiện cập nhật mới nhất → quản trị thấy "đã xem". Chỉ người giữ mã riêng; không có gì mới thì không ghi
    if (b.op === 'seen') {
      const t0 = String(b.t || ''); if (!TOK.test(t0)) return json(request, 400, { error: 't' });
      await setup(env.DB);
      await env.DB.prepare('UPDATE reports SET seen_at = ? WHERE tok = ? AND COALESCE(seen_at, 0) < upd').bind(Date.now(), t0).run();
      return json(request, 200, { ok: true });
    }
    if (b.op === 'status' || b.op === 'mine') {
      const ts = (b.op === 'status' ? [b.t] : Array.isArray(b.ts) ? b.ts.slice(0, 20) : []).filter(x => TOK.test(String(x || '')));
      if (!ts.length) return json(request, b.op === 'status' ? 404 : 200, b.op === 'status' ? { error: 'not-found' } : { rows: [] });
      await setup(env.DB);
      const E = await etaCfg(env.DB), rows = (await env.DB.prepare(`SELECT id, tok, status, cat, sev, eta_x, at, upd, reply, dup_of, fixed_at, fix_ver FROM reports WHERE tok IN (${ts.map(() => '?').join(', ')})`).bind(...ts).all()).results || [];
      if (b.op === 'status') return rows[0] ? json(request, 200, pub(rows[0], E)) : json(request, 404, { error: 'not-found' });
      return json(request, 200, { rows: rows.map(r => ({ t: r.tok, ...pub(r, E) })) });
    }
    const fn = Object.hasOwn(OPS, b.op) ? OPS[b.op] : null; if (!fn) return json(request, 400, { error: 'op' }); // hasOwn: 'constructor' → Object(env) sẽ trả cả env
  { const gb = await guardBg(request, env, json); if (gb) return gb; } // cầu dao D1 (_d1guard.js): việc nền/quản trị dừng khi tài khoản đã đọc ≥ 50 % hạn mức
    // Phiên Claude Code / workflow report-autofix (scripts/report-cli.mjs): chỉ CLI_OPS, ký HMAC-SHA256 bằng LEXKITE_REPORT_CLI_KEY: X-Lexkite-Cli: <ts>.<hex(HMAC(key, ts + '.' + body))>, lệch ≤ 5 phút
    let g;
    const cli = request.headers.get('X-Lexkite-Cli');
    if (cli && CLI_OPS.includes(b.op)) { g = (await cliOk(env, cli, raw)) ? { who: { email: 'claude-code' } } : { status: 403, error: 'forbidden' }; }
    else g = await adminGate(request, env, 'rep');
    if (!g.who) return json(request, g.status, { error: g.error });
    await setup(env.DB);
    let out, ok = true;
    try { out = await fn(env, env.DB, b, g.who); } catch (e) { ok = false; out = { error: String(e && e.message || e).slice(0, 120) }; }
    await adminAudit(env, request, g.who.email, 'report:' + b.op, ok);
    return json(request, ok ? 200 : 400, out);
  } catch (e) {
    return json(request, 503, { error: 'server' });
  }
}
