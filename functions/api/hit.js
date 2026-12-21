/* Thống kê truy cập tự xây (thay Google Analytics – không cookie, không lưu IP, miễn phí trên D1).
 * POST /api/hit (navigator.sendBeacon):
 *   { t:'s', sid, vid, ret, path, cur, ref, lang, dev, plat, dur, pages, lcp, pv }  → 1 dòng/phiên (ghi đè khi phiên cập nhật)
 *     late:1 + t0 = phiên gửi bù sau khi /api chết (web/js/app.js lk.hitq) → ghi vào ngày gốc t0 (lateAt), đếm ext_events 'hit:late'
 *     cur = trang đang xem (→ last_path, last = lúc nhận → "đang online"); pv = { route: số lượt xem mới từ lần gửi trước } (≤ 20 trang) → pageviews_day
 *   { t:'l', ref, p, lang }                                           → khách từ NGOÀI vào trang tĩnh (js/site-ui.js SRC_JS, ≤ 1 lần/nguồn/30 phút/máy): chỉ đếm, ext_events 'land:<nguồn>:<nước>:<loại trang>:<ngôn ngữ trang>'. Tắt: biến Pages HIT_LAND=0
 *   { t:'vo', c:{f,k,s,s_off,s_wait,s_load,s_fail,s_lang,s_pref,s_part,s_off_{user,probe,ios,mem,cores,remote,state}}, p:'web'|'app'|'ext' } → nguồn giọng THỰC phát (web/js/audio.js flushVo): f file Kokoro dựng sẵn ·
 *     k Kokoro trên máy · s giọng máy (+ lý do) → ext_events 'vo:<k>' + 'vo:<f|k|s>:<p>' (chỉ số đếm; tỷ lệ giọng máy = s/(f+k+s), docs/specs/kokoro-on-device.md §Số đo)
 *   { t:'mw', ev, eid, c:'y', fbp?, fbc?, url }                                    → Conversions API cho Meta Pixel web (_meta_web.js; cờ meta_pixel, mặc định trống)
 *   { t:'ma', ev:'install'|'activate', iid, ref, c:'y'|'u' }                → đo cài/kích hoạt quảng cáo Meta (_meta_capi.js; cờ ads_meta_capi, mặc định TẮT)
 *   { t:'e', msg, src, line, path, ver }                              → gộp lỗi giống nhau thành 1 dòng + đếm
 *   { t:'x', vid, day, ev:{lookup,save,popup,newtab}, prev:{day, ev}, ver, lang } → add-on Chrome: 1 lượt/ngày/máy → ext_daily (lấy MAX, gửi lại không cộng trùng)
 *   { t:'x', vid, ev:{install|update|uninstall:1}, reason }           → ext_events (đếm theo ngày; lý do gỡ = kind 'uninstall:<lý do>')
 *   { t:'q', ev:'ext_land'|'ext_feat'|'ext_blog'|'ext_app'|'ext_set'|'ext_nudge' }        → bấm nút cài add-on: ext_events kind 'cta:<ev>' (chỉ đếm)
 *   { t:'q', ev:'app_<head|foot|menu|me|top|rail|inst|get|bar>_<cws|play|ios|edge|firefox|a2hs|dock|web>' }             → nút "Tải app" (web/js/get-app.js): ext_events kind 'cta:<ev>' (chỉ đếm)
 *   { t:'q', ev:'inst_<first|streak|words>_<v|c|x>_<play|ios|desk>' }       → lời mời cài app ở khoảnh khắc giá trị (web/js/install-sheet.js; v xem · c bấm · x để sau): kind 'cta:<ev>'
 *   { t:'q', ev:'ga_<v|c|x>_<ios|play|cws>' }                           → băng rôn Tải app đầu trang (web/js/getapp-bar.js; v xem ≤1/ngày · c bấm · x đóng): kind 'cta:<ev>'
 *   { t:'q', ev:'share_<open|send|dl|inv>_<streak|result|goal|day>' }   → thẻ chia sẻ (web/js/share-card.js): kind 'cta:<ev>'
 *   { t:'q', ev:'ret_<on|off>_<seen|d7>' }                              → thử nghiệm cờ ret: ext_events kind 'ret:<ev>' (1 lượt/máy/sự kiện)
 *   { t:'q', ev:'plan_seen'|'plan_start'|'plan_done'|'off_pre'|'off_done'|'resume_seen'|'resume_click' } → vòng thói quen trang chủ: ext_events kind 'hab:<ev>' (1 lượt/máy/ngày)
 *   { t:'d0', e:'r'|'a'|'s', c, d, p, l, f, fc, m, n, r }               → D0 đo theo nhóm cờ (web/js/d0.js): bảng d0_day (day, chiều) – _funnel.js d0Rows, chỉ đếm
 *   { t:'q', ev:'quiz_view'|'quiz_done'|'quiz_cta' }                     → mini-quiz cuối bài blog: ext_events kind 'blog:<ev>' (chỉ đếm, không lưu bài/IP; 30 lượt/giờ/IP)
 * Quốc gia lấy từ Cloudflare (request.cf.country). vid = mã ngẫu nhiên trên máy người dùng, không gắn danh tính.
 * Định nghĩa (đồng bộ với Quản trị): khách = vid khác nhau · lượt xem = SUM(pages) · "ngày" = giờ Việt Nam (TZ, UTC+7) ·
 * máy tự động (CI, bot, máy chủ đám mây) vẫn ghi 1 dòng phiên nhưng có cột bot = loại → Quản trị tách riêng "đã loại", không cộng vào số người thật. */
import { limit } from './sync.js';
import { gate } from './_quota.js';
import { once } from './_schema.js';
import { adRows, guardOf } from './_ads.js';
import { purgeConfig } from './config.js';
import { readJSON } from './_body.js';
import { landKey, normRef } from './_cpm.js';
import { DDL as FUN_DDL, ALTER as FUN_ALTER, attrStmts, funStmt, d0Rows, d0Stmts, D0_DDL } from './_funnel.js';
import { usagePeek } from './_d1guard.js';
import { handleMa } from './_meta_capi.js';
import { handleMw } from './_meta_web.js';
const QUIZ_EV = ['quiz_view', 'quiz_done', 'quiz_cta'];
// Phễu lần đầu (docs/specs/retention-1211.md §22/11): Welcome → từng bước thiết lập → xong thiết lập → xong bài đầu → quay lại D1/D7 sau bài đầu (welcome.js, onboard.js, remind.js qua App.habTrack, 1 lượt/máy/ngày)
const ONB_EV = ['onb_welcome', ...['lang', 'goal', 'level', 'target', 'pace', 'ready'].map(k => 'onb_s_' + k), 'onb_done', 'first_win', 'fw_d1', 'fw_d7', 'onb_fl_start', 'onb_fl_done', 'onb_fl_skip', ...['on', 'off'].flatMap(a => ['seen', 'fw'].map(e => `fl60_${a}_${e}`))]; // onb_fl_*: bài 60 giây (firstlesson.js) · fl60_<nhóm>_seen|fw: thử nghiệm fl60 (app.js/welcome-page.js) – first_win theo nhóm
const RET_EV = ['ret_on_seen', 'ret_off_seen', 'ret_on_d7', 'ret_off_d7']; // thử nghiệm cờ ret (web/js/app.js retTrack): nhóm bật/đối chứng – đã thấy / chuỗi chạm 7 → kind 'ret:<ev>' (D7 = d7/seen)
const UX1_EV = ['on', 'off'].flatMap(a => ['seen', 'd1', 'd7'].map(e => `ux1_${a}_${e}`)); // thử nghiệm cờ ux1 (web/js/app.js ux1Track) → kind 'ux1:<ev>' (D1 = d1/seen, D7 = d7/seen)
const HAB_EV = ['plan_seen', 'plan_start', 'plan_done', 'off_pre', 'off_done', 'resume_seen', 'resume_click', 'back_seen', 'back_go', 'recap_seen', 'recap_go', 'mini_start', 'mini_done', 'acc_ease', 'acc_ok', 'acc_push', 'lsn_start', 'lsn_done', 'lsn_quit', 'exam_plan_seen', 'exam_plan_open', ...ONB_EV]; // vòng thói quen trang chủ (web/js/plan.js App.habTrack, 1 lượt/máy/ngày/sự kiện) → kind 'hab:<ev>' – chỉ số đếm, không định danh
const VID_EV = ['view', 'done', 'quiz_ok', 'quiz_no', 'yt_fallback']; // t:'v' – video bài học (lesson-video.js)
const CTA_EV = ['ext_land', 'ext_feat', 'ext_blog', 'ext_app', 'ext_set', 'ext_nudge',
  ...['head', 'foot', 'menu', 'me', 'top', 'rail', 'inst', 'get', 'bar'].flatMap(p => ['cws', 'play', 'ios', 'edge', 'firefox', 'a2hs', 'dock', 'web'].map(k => `app_${p}_${k}`))]; // bấm "Thêm vào Chrome" (web/js/ext-cta.js) → kind 'cta:<ev>'
const INST_EV = ['first', 'streak', 'words'].flatMap(m => ['v', 'c', 'x'].flatMap(a => ['play', 'ios', 'desk'].map(k => `inst_${m}_${a}_${k}`))); // mời cài app ở khoảnh khắc giá trị (web/js/install-sheet.js): xem · bấm · để sau → kind 'cta:<ev>'
const GA_EV = ['v', 'c', 'x'].flatMap(a => ['ios', 'play', 'cws'].map(k => `ga_${a}_${k}`)); // băng rôn Tải app đầu trang (web/js/getapp-bar.js): xem ≤1/ngày · bấm · đóng → kind 'cta:<ev>'
const SHARE_EV = ['open', 'send', 'dl', 'inv'].flatMap(a => ['streak', 'result', 'goal', 'day', 'm7', 'm30', 'm100'].map(k => `share_${a}_${k}`)).concat(['v', 'c', 'x'].flatMap(a => [7, 30, 100].map(m => `shms_${a}_${m}`))); // + thẻ mốc chuỗi m7|m30|m100 và hộp khoe mốc shms_<xem|khoe|để sau>_<mốc> (web/js/share-moment.js) // thẻ chia sẻ (web/js/share-card.js): mở · gửi · tải ảnh · mời, theo loại thẻ → kind 'cta:<ev>' (chỉ đếm; tỷ lệ chia sẻ → lượt về: utm_source share|qr|ref ở bảng kênh)
export const VD_EV = ['view', 'start', 'rec', 'ms', 'share', 'shared', 'dl', 'del', 'cview', 'cta', 'cstart', 'cdone', 'join'].map(a => `vd_${a}`); // 🎙️ Nhật ký giọng nói (web/cpack/diary-app/diary.js, functions/c/[[path]].js – docs/specs/voice-diary.md): chỉ đếm → kind 'cta:<ev>'
const SC_EV = ['view', 'start', 'done', 'share', 'dl', 'cview', 'cstart', 'cdone', 'cta'].map(a => `sc_${a}`).concat(VD_EV); // 🎤 thẻ điểm nói 30 giây + link thử thách (web/js/score30.js, functions/c/[[path]].js): chỉ đếm → kind 'cta:<ev>'
const CTA_LANGS = ['vi', 'en', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr']; // 15 ngôn ngữ – chặn giá trị lạ làm phình bảng ext_events
const CTA_PAGES = ['vocab', 'samples', 'speaking', 'grammar', 'letters', 'blog', 'go'];
const SMART_CTA_EV = ['cta_addon_view', 'cta_addon_click', 'cta_pwa_view', 'cta_pwa_click', 'cta_topic_click', 'go_view', 'go_start', 'go_done', 'go_cta']; // CTA trang tĩnh/từ vựng (scripts/lib/site-layout.mjs)

// Nguồn giọng (t:'vo'): khóa cố định, số đếm chặn trần → ≤ 12 dòng ext_events/beacon, không phình bảng
export const VO_KEYS = ['f', 'k', 's', 's_off', 's_wait', 's_load', 's_fail', 's_lang', 's_pref', 's_part', 's_off_user', 's_off_probe', 's_off_ios', 's_off_mem', 's_off_cores', 's_off_remote', 's_off_state', 'kp_r06', 'kp_r10', 'kp_r15', 'kp_r25', 'kp_rhi', 'kp_to', 'kp_g06', 'kp_g10', 'kp_gto', ...['ok', 'nospeech', 'silent', 'srfail', 'notallowed', 'audiocapture', 'svcblocked', 'network', 'other'].map(k => 'mic_' + k)], VO_PLAT = ['web', 'app', 'ext'];
export function voRows(b) {
  const c = b && b.c && typeof b.c === 'object' ? b.c : null; if (!c) return [];
  const n = k => Math.min(Math.max(Math.floor(+c[k] || 0), 0), 500), p = VO_PLAT.includes(b.p) ? b.p : 'web', rows = [];
  for (const k of VO_KEYS) if (n(k) > 0) rows.push(['vo:' + k, n(k)]);
  for (const k of ['f', 'k', 's']) if (n(k) > 0) rows.push([`vo:${k}:${p}`, n(k)]);
  return rows;
}
// Câu rơi giọng máy (beacon t:'vo' kèm m = { khóa băm: số lần } ≤ 20, r = { trang: số lần } ≤ 8): 'vm:<khóa>' / 'vr:<trang>' – chỉ khóa băm, không văn bản.
// Đọc: /api/vmiss (CI ký HMAC) → scripts/sentence-audio/misses.mjs dựng sẵn file Kokoro cho câu hay rơi nhất.
export function vmRows(b) {
  const rows = [], take = (o, re, pre, cap) => { if (!o || typeof o !== 'object' || Array.isArray(o)) return; let i = 0;
    for (const [k, v] of Object.entries(o)) { if (i >= cap) break; const n = Math.min(Math.max(Math.floor(+v || 0), 0), 50); if (re.test(k) && n > 0) { rows.push([pre + k, n]); i++; } } };
  take(b && b.m, /^[0-9a-z]{1,8}$/, 'vm:', 20); take(b && b.r, /^[a-z][a-z0-9-]{0,23}$/, 'vr:', 8);
  return rows;
}
let ready = false;
const ok = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
const cut = (v, n) => String(v == null ? '' : v).slice(0, n);
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
const DAY = 86400e3;
// "Ngày" thống kê = lịch Việt Nam (khán giả chính) – mọi nơi ghi/đọc sessions.day, pageviews_day dùng chung hàm này
/* ---------- Analytics Engine (docs/CAPACITY.md §Kiến trúc A2) ----------
 * Binding HITS (wrangler.toml, dataset lexkite_hits). Điểm: blobs [sid, vid, day, country, ref, dev, lang, plat, path, cur, bot, kind 's'|'hb'],
 * doubles [dur, pages, ret, lcp, at], indexes [vid]. Ghi KÉP với D1 khi HIT_STORE = d1 (tích lũy lịch sử AE trước khi chuyển).
 * hitMode: 'hybrid' = nhịp hb chỉ vào AE (D1 bớt ~70 % dòng ghi thống kê) – cần binding HITS + khoá đọc AE (CF_ANALYTICS_TOKEN + CF_ACCOUNT_ID) để Quản trị đọc "đang online".
 * Cờ HIT_STORE: 'd1' (ép như cũ – rollback) · 'hybrid' (ép) · trống = tự bật khi đủ binding + khoá. */
export const aeReadable = env => !!(env && (env.CF_ANALYTICS_TOKEN || env.CF_API_TOKEN) && env.CF_ACCOUNT_ID);
const aeOn = env => !!(env && env.HITS && typeof env.HITS.writeDataPoint === 'function');
export function hitMode(env) { const m = env && env.HIT_STORE; if (m === 'd1') return 'd1'; if (m === 'hybrid') return aeOn(env) ? 'hybrid' : 'd1'; return aeOn(env) && aeReadable(env) ? 'hybrid' : 'd1'; }
export function aeHit(env, x) {
  if (!aeOn(env)) return false;
  try { env.HITS.writeDataPoint({ blobs: [x.sid, x.vid, x.day, x.country, x.ref, x.dev, x.lang, x.plat, x.path, x.cur, x.bot, x.kind], doubles: [x.dur, x.pages, x.ret, x.lcp, x.at], indexes: [x.vid || x.sid] }); return true; } catch (e) { return false; }
}
export const AE_DATASET = 'lexkite_hits';
/** Truy vấn SQL Analytics Engine (chỉ đọc) → mảng dòng; lỗi → null (Quản trị lùi về D1). */
export async function aeQuery(env, sql, fetcher = fetch) {
  if (!aeReadable(env)) return null;
  try {
    const r = await fetcher(`https://api.cloudflare.com/client/v4/accounts/${String(env.CF_ACCOUNT_ID).replace(/[^a-f0-9]/gi, '')}/analytics_engine/sql`, { method: 'POST', headers: { Authorization: 'Bearer ' + (env.CF_ANALYTICS_TOKEN || env.CF_API_TOKEN) }, body: sql + ' FORMAT JSON' });
    if (!r.ok) return null; const j = await r.json(); return Array.isArray(j.data) ? j.data : null;
  } catch (e) { return null; }
}
/** "Đang online" trong 5 phút (người thật, trừ vid quản trị) từ AE → { n, viewing:[{k,n}] } | null */
export async function aeOnline(env, now = Date.now(), skipVids = [], fetcher = fetch) {
  const rows = await aeQuery(env, `SELECT blob2 AS vid, blob10 AS cur, double5 AS at FROM ${AE_DATASET} WHERE double5 > ${Math.floor(now - 5 * 60e3)} AND blob11 = '' ORDER BY double5 DESC LIMIT 20000`, fetcher);
  if (!rows) return null;
  const skip = new Set(skipVids), last = new Map();
  for (const r of rows) if (r.vid && !skip.has(r.vid) && !last.has(r.vid)) last.set(r.vid, r.cur || 'home');
  const by = {}; for (const c of last.values()) if (c !== 'admin') by[c] = (by[c] || 0) + 1;
  return { n: last.size, viewing: Object.entries(by).map(([k, n]) => ({ k, n })).sort((a, b) => b.n - a.n).slice(0, 10) };
}
export const TZ = 'Asia/Ho_Chi_Minh', TZ_OFF = 7 * 3600e3;
export const dayOf = t => new Date(t + TZ_OFF).toISOString().slice(0, 10);
const VID = /^[a-z0-9]{8,32}$/i, REASONS = ['notuse', 'noisy', 'bugs', 'privacy', 'alt', 'other'];
const cnt = v => Math.min(Math.max(Math.floor(+v || 0), 0), 5000);
// Ngày máy khách gửi (giờ địa phương của máy): nhận YYYY-MM-DD trong [hôm nay − back ngày, hôm nay + 1] – múi giờ UTC+8…+14 đã sang ngày mới trước VN
const okDay = (d, now, back) => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && d <= dayOf(now + DAY) && d >= dayOf(now - back * DAY) ? d : '';
// Máy tự động: UA bot/công cụ, header CI của mình, bot đã xác minh (Cloudflare), mạng máy chủ đám mây (ASN) – runner GitHub Actions
// (kể cả Android emulator / iOS Simulator trong android.yml, ios.yml) đi ra Internet qua Azure AS8075.
export const BOT = /(?<!cu)bot\b|bot\/|crawl|spider|slurp|lighthouse|headless|playwright|puppeteer|selenium|webdriver|phantom|preview|curl\/|wget|python|go-http-client|node-fetch|undici|axios|okhttp|java\/|libwww|httpclient|scrapy|lexkite-bot|^node$|^$/i;
export const DC_ASN = new Set([
  8075, 8068, 8069, 8070, 12076,       // Microsoft / Azure (runner GitHub Actions)
  36459,                               // GitHub
  16509, 14618, 8987,                  // Amazon AWS
  15169, 396982, 19527, 36040, 43515,  // Google / Google Cloud (Googlebot dựng JS, Play pre-launch, Firebase Test Lab)
  714, 6185,                           // Apple (App Review)
  14061, 16276, 24940, 63949, 20473, 31898, 45102, 132203, 37963, 51167, 9009, 212238, // DigitalOcean, OVH, Hetzner, Linode, Vultr, Oracle, Alibaba, Tencent, Contabo, M247, Datacamp
]);
// → null (người thật) | 'ci' | 'ua' | 'bot' | 'dc'
export function automation(request) {
  const h = request.headers, cf = request.cf || {};
  if ((h.get('x-lexkite-ci') || '').trim()) return 'ci';
  if (BOT.test((h.get('User-Agent') || '').trim())) return 'ua';
  const bm = cf.botManagement || {};
  if (bm.verifiedBot || cf.verifiedBotCategory || (bm.score && bm.score < 10)) return 'bot';
  if (DC_ASN.has(+cf.asn)) return 'dc';
  return null;
}
// Lỗi JS từ bản dev/preview (không phải code đang chạy cho người học): máy dev http://localhost:<cổng> / 127.0.0.1, bản preview nhánh
// <nhánh|hash>.lexkite.pages.dev (dùng chung Functions + D1). Ví dụ 31/10: nhánh say-native chưa gộp ghi lỗi '#/say' vào bảng admin.
// Giữ: lexkite.com, lexkite.pages.dev (bản chính), add-on chrome-extension://, app native (https://localhost, capacitor://localhost – không cổng).
export function devOrigin(request) {
  const h = request.headers, hosts = [];
  for (const v of [h.get('Origin'), h.get('Referer'), request.url]) { try { if (v && v !== 'null') hosts.push(new URL(v)); } catch (e) { /* bỏ qua */ } }
  return hosts.some(u => /^[a-z0-9-]+\.lexkite\.pages\.dev$/.test(u.hostname) || (u.protocol === 'http:' && !!u.port && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname)));
}
// Phiên gửi bù (b.late = 1, b.t0 = lúc mở trang): máy khách gửi lúc /api chết (01/11 16:22→00:00 UTC hạn mức Workers 100k/ngày cạn →
// Functions 0 lượt, bảng Live traffic về 0) nên giữ lại trong lk.hitq và gửi lại ở lần mở sau. Ghi vào ngày/giờ gốc t0 (≤ 36 giờ trước),
// không tính "đang online"; quá hạn/sai → bỏ (không dồn vào hôm nay). Trả 0 = phiên thường, −1 = bỏ, > 0 = thời điểm gốc.
export const LATE_MAX = 36 * 3600e3;
export const lateAt = (b, now) => { if (!b || !b.late) return 0; const t = Math.floor(+b.t0 || 0); return t > now - LATE_MAX && t <= now - 60e3 ? t : -1; };
// INP (ms) / CLS × 1000 từ web-vitals (web/js/app.js): số nguyên 0 ≤ v < max, còn lại NULL (thiếu/hỏng không ghi đè số đã có – COALESCE(MAX…) trong upsert)
export const vital = (v, max) => (typeof v === 'number' && v >= 0 && v < max ? Math.round(v) : null);
const NOT_ROUTE = new Set(['admin']); // trang quản trị không phải "trang của người dùng" – không ghi vào lượt xem/đang xem

export async function setup(db) {
  if (ready) return;
  await once(db, 'hit', 6, async () => { // lược đồ: chỉ chạy khi đổi phiên bản (_schema.js) – sửa CREATE/ALTER ở đây thì TĂNG số 1
    await db.batch([
      db.prepare('CREATE TABLE IF NOT EXISTS sessions (sid TEXT PRIMARY KEY, vid TEXT, day TEXT NOT NULL, at INTEGER NOT NULL, country TEXT, ref TEXT, dev TEXT, lang TEXT, plat TEXT, path TEXT, dur INTEGER, pages INTEGER, ret INTEGER) WITHOUT ROWID'),
      db.prepare('CREATE INDEX IF NOT EXISTS sessions_day ON sessions (day)'),
      db.prepare('CREATE TABLE IF NOT EXISTS errors (h TEXT PRIMARY KEY, msg TEXT, src TEXT, path TEXT, ver TEXT, n INTEGER NOT NULL, first INTEGER NOT NULL, last INTEGER NOT NULL) WITHOUT ROWID'),
      db.prepare('CREATE TABLE IF NOT EXISTS pageviews_day (day TEXT NOT NULL, path TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, path)) WITHOUT ROWID'),
      db.prepare('CREATE TABLE IF NOT EXISTS ext_daily (day TEXT NOT NULL, vid TEXT NOT NULL, lookup INTEGER, save INTEGER, popup INTEGER, newtab INTEGER, ver TEXT, PRIMARY KEY (day, vid)) WITHOUT ROWID'),
      db.prepare('CREATE TABLE IF NOT EXISTS ext_events (day TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, kind)) WITHOUT ROWID'),
      db.prepare('CREATE TABLE IF NOT EXISTS vid_uid (vid TEXT PRIMARY KEY, uid TEXT NOT NULL, at INTEGER NOT NULL) WITHOUT ROWID'),
      db.prepare('CREATE TABLE IF NOT EXISTS hit_meta (k TEXT PRIMARY KEY, at INTEGER) WITHOUT ROWID'),
      ...FUN_DDL.map(q => db.prepare(q)),
      db.prepare(D0_DDL), // D0 đo theo nhóm cờ (_funnel.js d0Rows) – v6
    ]);
    await db.prepare('ALTER TABLE sessions ADD COLUMN lcp INTEGER').run().catch(() => {}); // LCP thật (ms) – thêm sau
    await db.prepare('ALTER TABLE sessions ADD COLUMN last INTEGER').run().catch(() => {}); // lần cuối nhận tín hiệu (ms) – "đang online"
    await db.prepare('ALTER TABLE sessions ADD COLUMN last_path TEXT').run().catch(() => {}); // trang đang xem lúc gửi gần nhất
    await db.prepare('CREATE INDEX IF NOT EXISTS sessions_last ON sessions (last)').run().catch(() => {});
    await db.prepare('ALTER TABLE sessions ADD COLUMN bot TEXT').run().catch(() => {}); // loại máy tự động (NULL = người thật)
    await db.prepare('ALTER TABLE sessions ADD COLUMN inp INTEGER').run().catch(() => {}); // INP thật (ms, web-vitals) – cùng dòng phiên, không thêm lượt ghi
    await db.prepare('ALTER TABLE sessions ADD COLUMN cls INTEGER').run().catch(() => {}); // CLS thật × 1000 (web-vitals)
    for (const q of FUN_ALTER) await db.prepare(q).run().catch(() => {}); // vid_attr: l1/sh/ld/org – phễu theo nguồn (_funnel.js)
    await migrate(db).catch(() => {});
  });
  ready = true;
}

/* Di chuyển 1 lần (bảng hit_meta giữ dấu; cả lô là 1 giao dịch – dòng dấu bị trùng khóa → cả lô huỷ, không chạy 2 lần):
 * mig-bot-1: từ 16/10 04:00 UTC (commit 98a98e9a: android.yml/ios.yml chụp màn hình trên emulator mỗi lần push) mỗi lần build
 *   mở app Capacitor mới cài trên runner GitHub (Mỹ) → 1 phiên giả. Đánh dấu bot = 'ci-app' cho phiên app (android/ios) ngoài VN
 *   trong khoảng đó, trừ lượt xem home/welcome mà các phiên đó đã cộng vào pageviews_day.
 * mig-tz-1: sessions.day đổi từ ngày UTC sang ngày giờ Việt Nam (pageviews_day cũ giữ nguyên ngày UTC – không tách lại được). */
export const CI_APP_FROM = Date.UTC(2026, 9, 16, 4, 0, 0);
async function migrate(db) {
  const done = new Set(((await db.prepare('SELECT k FROM hit_meta').all()).results || []).map(r => r.k)), now = Date.now();
  if (!done.has('mig-bot-1')) {
    const W = "bot = 'ci-app' AND day = pageviews_day.day";
    await db.batch([
      db.prepare("INSERT INTO hit_meta (k, at) VALUES ('mig-bot-1', ?1)").bind(now),
      db.prepare("UPDATE sessions SET bot = 'ci-app' WHERE bot IS NULL AND plat IN ('android', 'ios') AND COALESCE(country, '') <> 'VN' AND at >= ?1 AND at <= ?2").bind(CI_APP_FROM, now),
      db.prepare(`UPDATE pageviews_day SET n = MAX(0, n - (SELECT COUNT(*) FROM sessions WHERE ${W} AND path = 'home')) WHERE path = 'home' AND day >= '2026-10-16'`),
      db.prepare(`UPDATE pageviews_day SET n = MAX(0, n - (SELECT COUNT(*) FROM sessions WHERE ${W} AND last_path = 'welcome')) WHERE path = 'welcome' AND day >= '2026-10-16'`),
    ]);
  }
  if (!done.has('mig-tz-1')) await db.batch([
    db.prepare("INSERT INTO hit_meta (k, at) VALUES ('mig-tz-1', ?1)").bind(now),
    db.prepare(`UPDATE sessions SET day = strftime('%Y-%m-%d', (at + ${TZ_OFF}) / 1000, 'unixepoch')`),
  ]);
}

/** Cổng giữ chân quảng cáo (functions/api/_ads.js guardOf): nhóm có quảng cáo tụt > X % D1/D7/thời lượng phiên so với đối chứng → giảm tần suất (config ads_guard) + ghi lịch sử 'adg:<%>'. */
export async function adsGuard(db, now = Date.now()) {
  const today = dayOf(now), from = dayOf(now - 30 * DAY);
  const [rs, cs] = await db.batch([
    db.prepare("SELECT day, kind, n FROM ext_events WHERE day >= ?1 AND kind >= 'adc:' AND kind < 'adc;'").bind(from),
    db.prepare("SELECT k, v FROM config WHERE k IN ('ads_guard', 'ads_guard_pct', 'ads_guard_min')"),
  ]);
  const cfg = Object.fromEntries((cs.results || []).map(r => [r.k, r.v]));
  const g = guardOf(rs.results || [], today, { pct: cfg.ads_guard_pct, min: cfg.ads_guard_min, prev: cfg.ads_guard || 1 });
  if (String(g.factor) === String(+cfg.ads_guard || 1)) return g;
  await db.batch([
    db.prepare("INSERT INTO config (k, v, at, by) VALUES ('ads_guard', ?1, ?2, 'auto-guard') ON CONFLICT (k) DO UPDATE SET v = ?1, at = ?2, by = 'auto-guard'").bind(String(g.factor), now),
    db.prepare('INSERT INTO ext_events (day, kind, n) VALUES (?1, ?2, 1) ON CONFLICT (day, kind) DO UPDATE SET n = n + 1').bind(today, 'adg:' + Math.round(g.factor * 100)),
  ]);
  await purgeConfig();
  return g;
}

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.DB) return ok();
  if ((await gate(request, env, 'hit', { who: null })).res) return ok(); // 1 IP gửi dồn dập → bỏ qua im lặng (thống kê không bao giờ làm hỏng app)
  let b; try { b = await readJSON(request, 65536); } catch (e) { return ok(); } // beacon thật chỉ vài KB; vượt trần/Content-Length giả → bỏ qua im lặng
  if (!b || typeof b !== 'object') return ok();
  const auto = automation(request);
  if (auto && b && b.t !== 's') return ok(); // máy tự động: chỉ đếm phiên (để Quản trị hiện "đã loại"), không ghi lỗi JS / add-on
  try {
    await setup(env.DB);
    const now = Date.now();
    if (b.t === 's' && /^[a-z0-9]{8,32}$/i.test(b.sid || '')) {
      const ref = normRef(cut(b.ref, 200)); // nguồn gộp (google.com, bing.com…), site:<loại trang> = đi từ trang tĩnh của mình; '' = trực tiếp
      const late = lateAt(b, now); if (late < 0) return ok();
      const at = late || now, day = dayOf(at), route = v => /^[a-z0-9-]{1,40}$/.test(v) && !NOT_ROUTE.has(v) ? v : '';
      // Phiên mở thẳng trang quản trị (#/admin) → coi là nội bộ, đếm riêng như máy tự động
      const bot = auto || (NOT_ROUTE.has(cut(b.path, 60)) ? 'admin' : null);
      // ON CONFLICT: COALESCE(bot, ?16) – một khi đã là máy tự động thì giữ nguyên (không "hoá người" ở nhịp gửi sau)
      const sid = cut(b.sid, 32), vid = cut(b.vid, 32), country = cut(request.cf && request.cf.country, 2) || 'XX', hb = !!b.hb;
      // Analytics Engine (miễn phí, hạn mức riêng, 0 dòng D1): mọi beacon phiên → 1 điểm. Bố cục: aeHit() / docs/CAPACITY.md §Kiến trúc A2
      if (!late) aeHit(env, { sid, vid, day, country, ref, dev: cut(b.dev, 10), lang: cut(b.lang, 8), plat: cut(b.plat, 8), path: cut(b.path, 60), cur: route(cut(b.cur || b.path, 40)), bot: bot || '', kind: hb ? 'hb' : 's', dur: +b.dur || 0, pages: +b.pages || 0, ret: b.ret ? 1 : 0, lcp: +b.lcp || 0, at: now });
      if (hb && !late && hitMode(env) === 'hybrid') return ok(); // nhịp "đang online" 3 phút: chỉ AE (Quản trị đọc "đang online" từ AE) – D1 chỉ ghi lúc vào + lúc rời trang
      // Gửi bù: đếm 'hit:late' 1 lần/phiên (chỉ khi sid chưa có) – chạy trước lệnh ghi phiên trong cùng lô
      const batch = late && !bot ? [env.DB.prepare("INSERT INTO ext_events (day, kind, n) SELECT ?1, 'hit:late', 1 WHERE NOT EXISTS (SELECT 1 FROM sessions WHERE sid = ?2) ON CONFLICT (day, kind) DO UPDATE SET n = n + 1").bind(day, sid)] : [];
      batch.push(env.DB.prepare('INSERT INTO sessions (sid, vid, day, at, country, ref, dev, lang, plat, path, dur, pages, ret, lcp, last, last_path, bot, inp, cls) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?17, ?15, ?16, ?18, ?19) ON CONFLICT (sid) DO UPDATE SET dur = MAX(COALESCE(dur, 0), ?11), pages = MAX(COALESCE(pages, 0), ?12), lcp = COALESCE(lcp, ?14), inp = COALESCE(MAX(inp, ?18), inp, ?18), cls = COALESCE(MAX(cls, ?19), cls, ?19), last = MAX(COALESCE(last, 0), ?17), last_path = COALESCE(?15, last_path), bot = COALESCE(bot, ?16)')
        .bind(cut(b.sid, 32), cut(b.vid, 32), day, at, cut(request.cf && request.cf.country, 2) || 'XX', ref, cut(b.dev, 10), cut(b.lang, 8), cut(b.plat, 8), cut(b.path, 60), Math.min(Math.max(+b.dur || 0, 0), 86400), Math.min(Math.max(Math.floor(+b.pages || 1), 1), 999), b.ret ? 1 : 0, +b.lcp > 0 && +b.lcp < 60000 ? Math.round(+b.lcp) : null, route(cut(b.cur || b.path, 40)) || null, bot, late ? Math.min(now, late + Math.min(Math.max(+b.dur || 0, 0), 86400) * 1000) : now, vital(b.inp, 6e4), vital(b.cls, 1e5)));
      // Lượt xem theo trang/ngày: chỉ phần tăng thêm từ lần gửi trước (tối đa 20 trang, mỗi trang ≤ 200) – cùng 1 lượt gọi D1. Máy tự động: bỏ.
      if (!bot && !hb && b.pv && typeof b.pv === 'object') for (const [k, v] of Object.entries(b.pv).slice(0, 20)) {
        const n = Math.min(Math.floor(+v || 0), 200); if (n > 0 && route(k)) batch.push(env.DB.prepare('INSERT INTO pageviews_day (day, path, n) VALUES (?1, ?2, ?3) ON CONFLICT (day, path) DO UPDATE SET n = n + ?3').bind(day, k, n));
      }
      await env.DB.batch(batch);
      if (!bot && !late && (b.at || b.fl || b.l1 || b.sh || b.ld) && !(await limit('at:' + await sha('ip|' + (request.headers.get('CF-Connecting-IP') || '?')), 40, 3600))) { // phễu kênh (_funnel.js)
        const st = attrStmts(env.DB, { vid, day, ret: b.ret, at: b.at, fl: b.fl, l1: b.l1, sh: b.sh, ld: b.ld, ref, plat: b.plat, lang: b.lang }); if (st.length) await env.DB.batch(st);
      }
      // Lưu giữ: ~1/500 lượt ghi phiên dọn số liệu quá 400 ngày (Quản trị xem tối đa 365 ngày) – chính sách riêng tư "chỉ giữ khi cần"
      if (Math.random() < 0.002) await env.DB.batch([env.DB.prepare('DELETE FROM sessions WHERE day < ?').bind(dayOf(now - 400 * DAY)), /* theo chỉ mục sessions_day – at không có chỉ mục → quét cả bảng (docs/CAPACITY.md) */ env.DB.prepare('DELETE FROM vid_attr WHERE day < ?').bind(dayOf(now - 400 * DAY)), env.DB.prepare('DELETE FROM vid_attr WHERE org = 1 AND day < ?').bind(dayOf(now - 120 * DAY)), env.DB.prepare('DELETE FROM d0_day WHERE day < ?').bind(dayOf(now - 400 * DAY)), /* dòng org (máy không UTM, W1-1): phễu theo nguồn chỉ cần 8 ngày, giữ 120 */ env.DB.prepare('DELETE FROM pageviews_day WHERE day < ?').bind(dayOf(now - 400 * DAY))]);
    } else if (b.t === 'l') {
      // Khách từ ngoài vào trang tĩnh: sessions chỉ ghi app nên lượt Google vào blog/từ điển trước đây không để lại dấu. Không lưu URL/IP/vid; 1 dòng ghi/lượt, số dòng/ngày theo lượng khách thật.
      if (env.HIT_LAND === '0' || devOrigin(request)) return ok();
      const kind = landKey(b, request.cf && request.cf.country); if (!kind) return ok();
      if (await limit('hl:' + await sha('ip|' + (request.headers.get('CF-Connecting-IP') || '?')), 30, 3600)) return ok();
      await env.DB.prepare('INSERT INTO ext_events (day, kind, n) VALUES (?1, ?2, 1) ON CONFLICT (day, kind) DO UPDATE SET n = n + 1').bind(dayOf(now), kind).run();
    } else if (b.t === 'q' && (QUIZ_EV.includes(b.ev) || CTA_EV.includes(b.ev) || INST_EV.includes(b.ev) || GA_EV.includes(b.ev) || SC_EV.includes(b.ev) || SHARE_EV.includes(b.ev) || SMART_CTA_EV.includes(b.ev) || RET_EV.includes(b.ev) || HAB_EV.includes(b.ev) || UX1_EV.includes(b.ev))) {
      if (await limit('hq:' + await sha('ip|' + (request.headers.get('CF-Connecting-IP') || '?')), 60, 3600)) return ok();
      const today = dayOf(now);
      if (SMART_CTA_EV.includes(b.ev)) {
        const batch = [env.DB.prepare('INSERT INTO ext_events (day, kind, n) VALUES (?1, ?2, 1) ON CONFLICT (day, kind) DO UPDATE SET n = n + 1').bind(today, 'cta:' + b.ev)];
        const lang = CTA_LANGS.includes(String(b.lang || '').toLowerCase().slice(0, 2)) ? String(b.lang).toLowerCase().slice(0, 2) : '';
        if (lang) batch.push(env.DB.prepare('INSERT INTO ext_events (day, kind, n) VALUES (?1, ?2, 1) ON CONFLICT (day, kind) DO UPDATE SET n = n + 1').bind(today, `cta:${b.ev}:lang:${lang}`));
        const page = CTA_PAGES.includes(String(b.page || '').toLowerCase()) ? String(b.page).toLowerCase() : '';
        if (page) batch.push(env.DB.prepare('INSERT INTO ext_events (day, kind, n) VALUES (?1, ?2, 1) ON CONFLICT (day, kind) DO UPDATE SET n = n + 1').bind(today, `cta:${b.ev}:page:${page}`));
        const fs_ = b.ev.startsWith('go_') && funStmt(env.DB, today, b.ev, b.at); if (fs_) batch.push(fs_);
        await env.DB.batch(batch);
      } else {
        await env.DB.prepare('INSERT INTO ext_events (day, kind, n) VALUES (?1, ?2, 1) ON CONFLICT (day, kind) DO UPDATE SET n = n + 1').bind(today, ((CTA_EV.includes(b.ev) || INST_EV.includes(b.ev) || GA_EV.includes(b.ev) || SC_EV.includes(b.ev)) ? 'cta:' : RET_EV.includes(b.ev) ? 'ret:' : UX1_EV.includes(b.ev) ? 'ux1:' : HAB_EV.includes(b.ev) ? 'hab:' : 'blog:') + b.ev).run();
      }
    } else if (b.t === 'd0') {
      // 📏 D0 – đo D1/D7/phút·ngày theo nhóm cờ (web/js/d0.js → _funnel.js d0Rows): số đếm gộp bảng d0_day, ≤ 8 dòng/beacon, 40 beacon/giờ/IP.
      // Thống kê không thiết yếu: D1 dùng ≥ 50 % hạn mức (usagePeek, không chờ mạng) → bỏ ghi như việc nền (_d1guard)
      const rows = d0Rows(b, dayOf(now)); if (!rows.length || devOrigin(request)) return ok();
      const u = usagePeek(env, env.DB, now); if (u && u.block) return ok();
      if (await limit('hd0:' + await sha('ip|' + (request.headers.get('CF-Connecting-IP') || '?')), 40, 3600)) return ok();
      await env.DB.batch(d0Stmts(env.DB, rows));
    } else if (b.t === 'v' && VID_EV.includes(b.ev) && /^[a-z0-9_]{6,80}$/.test(b.id || '')) {
      // 🎬 Video bài học trên web (web/js/lesson-video.js): lượt xem / xem hết / câu đố đúng-sai theo clip → kind 'vid:<ev>:<id>' (Quản trị → Thư viện video → Web)
      if (await limit('hv:' + await sha('ip|' + (request.headers.get('CF-Connecting-IP') || '?')), 60, 3600)) return ok();
      await env.DB.prepare('INSERT INTO ext_events (day, kind, n) VALUES (?1, ?2, 1) ON CONFLICT (day, kind) DO UPDATE SET n = n + 1').bind(dayOf(now), `vid:${b.ev}:${b.id}`).run();
    } else if (b.t === 'x' && b.ev && typeof b.ev === 'object') {
      // Add-on Chrome: giới hạn 20 lượt/giờ cho mỗi máy (vid) hoặc mỗi IP (trang gỡ cài đặt) – chỉ ở bộ đệm biên, không lưu IP
      const vid = VID.test(b.vid || '') ? String(b.vid).toLowerCase() : '';
      if (await limit('hx:' + (vid || await sha('ip|' + (request.headers.get('CF-Connecting-IP') || '?'))), 20, 3600)) return ok();
      const today = dayOf(now), ver = /^[0-9.]{1,20}$/.test(b.ver || '') ? b.ver : '', ev = b.ev, batch = [];
      const daily = (day, e) => env.DB.prepare('INSERT INTO ext_daily (day, vid, lookup, save, popup, newtab, ver) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7) ON CONFLICT (day, vid) DO UPDATE SET lookup = MAX(lookup, ?3), save = MAX(save, ?4), popup = MAX(popup, ?5), newtab = MAX(newtab, ?6), ver = ?7')
        .bind(day, vid, cnt(e.lookup), cnt(e.save), cnt(e.popup), cnt(e.newtab), ver);
      const event = kind => env.DB.prepare('INSERT INTO ext_events (day, kind, n) VALUES (?1, ?2, 1) ON CONFLICT (day, kind) DO UPDATE SET n = n + 1').bind(today, kind);
      if (vid && ['lookup', 'save', 'popup', 'newtab'].some(k => cnt(ev[k]) > 0)) batch.push(daily(okDay(b.day, now, 1) || today, ev));
      const p = b.prev && typeof b.prev === 'object' ? b.prev : null, pd = p && p.ev && typeof p.ev === 'object' ? okDay(p.day, now, 30) : '';
      if (vid && pd && pd !== (okDay(b.day, now, 1) || today)) batch.push(daily(pd, p.ev));
      if (ev.install) batch.push(event('install')); else if (ev.update) batch.push(event('update'));
      if (ev.uninstall) batch.push(event('uninstall'));
      if (REASONS.includes(b.reason)) batch.push(event('uninstall:' + b.reason));
      if (batch.length) await env.DB.batch(batch);
    } else if (b.t === 'ad') {
      // 💰 Quảng cáo (web/js/ads/run.js, docs/ADS.md): 1 beacon/phiên – số đếm theo vị trí, nhóm a/h, đồng ý theo vùng → ext_events (PK day,kind; ≤ 30 dòng/beacon)
      if (await limit('had:' + await sha('ip|' + (request.headers.get('CF-Connecting-IP') || '?')), 30, 3600)) return ok();
      const day = dayOf(now), rows = adRows(b, request.cf && request.cf.country);
      if (rows.length) await env.DB.batch(rows.map(([kind, n]) => env.DB.prepare('INSERT INTO ext_events (day, kind, n) VALUES (?1, ?2, ?3) ON CONFLICT (day, kind) DO UPDATE SET n = n + ?3').bind(day, kind, n)));
      // Cổng giữ chân: tối đa 1 lần/giờ/trung tâm dữ liệu, chỉ đọc khoảng ngày (SEARCH theo PK) – không quét bảng
      if (!(await limit('ads-guard', 1, 3600))) await adsGuard(env.DB, now).catch(() => {});
    } else if (b.t === 'vo' && !automation(request) && !devOrigin(request)) {
      // 🔊 Nguồn giọng (web/js/audio.js flushVo): 1 beacon/lần ẩn tab – giám sát tỷ lệ rơi về giọng máy (Quản trị + health)
      if (await limit('hvo:' + await sha('ip|' + (request.headers.get('CF-Connecting-IP') || '?')), 30, 3600)) return ok();
      const rows = [...voRows(b), ...vmRows(b)];
      if (rows.length) await env.DB.batch(rows.map(([kind, n]) => env.DB.prepare('INSERT INTO ext_events (day, kind, n) VALUES (?1, ?2, ?3) ON CONFLICT (day, kind) DO UPDATE SET n = n + ?3').bind(dayOf(now), kind, n)));
    } else if (b.t === 'ma' && !devOrigin(request)) {
      // 📣 Đo cài đặt/kích hoạt cho quảng cáo Meta (functions/api/_meta_capi.js, docs/META-ADS.md): cờ ads_meta_capi mặc định TẮT → không ghi gì
      await handleMa(b, { env, db: env.DB, country: request.cf && request.cf.country, now, day: dayOf(now), limited: async () => !!(await limit('hma:' + await sha('ip|' + (request.headers.get('CF-Connecting-IP') || '?')), 20, 3600)) });
    } else if (b.t === 'mw' && !devOrigin(request)) {
      // 📣 Conversions API web (functions/api/_meta_web.js, docs/META-WEB.md): cờ config meta_pixel (mã Pixel) mặc định trống → không gửi gì
      const mw = handleMw(b, { env, db: env.DB, now, hdr: { ip: request.headers.get('CF-Connecting-IP') || '', ua: request.headers.get('User-Agent') || '' }, limited: async () => !!(await limit('hmw:' + await sha('ip|' + (request.headers.get('CF-Connecting-IP') || '?')), 40, 3600)) });
      if (waitUntil) waitUntil(mw); else await mw; // không giữ phản hồi beacon chờ Graph API
    } else if (b.t === 'e' && b.msg && !devOrigin(request)) {
      const msg = cut(b.msg, 300), src = cut(b.src, 200) + (b.line ? ':' + (+b.line || 0) : '');
      await env.DB.prepare('INSERT INTO errors (h, msg, src, path, ver, n, first, last) VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?6) ON CONFLICT (h) DO UPDATE SET n = n + 1, last = ?6, path = ?4, ver = ?5')
        .bind(await sha(msg + '|' + src), msg, src, cut(b.path, 60), cut(b.ver, 30), now).run();
    }
  } catch (e) { /* thống kê không bao giờ được làm hỏng app */ }
  return ok();
}
