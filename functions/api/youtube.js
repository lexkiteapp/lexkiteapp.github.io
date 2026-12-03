/* YouTube Data API v3 – upload ONLY owner-approved shorts (docs/YOUTUBE-SETUP.md, docs/VIDEO-STORAGE.md).
 * POST /api/youtube { op, ... }
 *   Admin (Firebase ID token, adminGate): status · connect (OAuth in the owner's own browser) · disconnect · approve {ids[], privacy, schedule}
 *     · unqueue {id} · queue · settings {privacy}
 *   CI (HMAC X-Drive-Ts/X-Drive-Sig with LEXKITE_DRIVE_CLI_KEY – same signing as /api/drive): ids · next {max} · session {id, meta} · done {id, video_id} · fail {id, error} · quota
 * Several channels: every channel the owner authorizes is kept (Google's consent covers ONE channel per grant; connect always asks prompt=select_account consent so
 *   the account/brand chooser shows again). yt_meta 'default_channel' = target of packs/Studio links/API uploads; sync reads ALL connected channels and stores the channel a video was found on (yt_queue.channel_id).
 *   Ops: setdefault {channel_id} · disconnect {channel_id} (DANGER: recent sign-in ≤ 15 min; revokes the token and deletes the row).
 * GET /api/youtube/callback – Google returns here → refresh token encrypted AES-GCM with DRIVE_ENC_KEY (AAD 'youtube:<channel>') in D1 yt_channel.
 * Bytes never pass through the Worker: CI PUTs the master straight into the resumable session that `session` opens (like the Drive pool).
 * Privacy: only 'private' (optionally with publishAt from the calendar slot the owner approved) or 'unlisted' – never 'public'.
 * Quota (granular buckets since 01/06/2026, project 813846697347 extension approved 10/11/2026; resets midnight Pacific): videos.insert has its OWN bucket
 *   1,000 calls/day (1 per call); everything else (thumbnails.set 50, videos.list / playlistItems.list 1) shares the default 60,000 units/day → ≤ 1,000 uploads/day.
 * OAuth client: YOUTUBE_CLIENT_ID/SECRET if set, else the Drive pool's client (GOOGLE_DRIVE_CLIENT_ID/SECRET – same Google Cloud project).
 * MODE (yt_meta 'mode', default env YOUTUBE_UPLOAD_MODE || 'manual'): until the API audit passes, uploads from an unverified project are locked
 *   private → 'manual': approve = "Ready to upload" + an upload pack (scripts/video/yt-pack.mjs, Drive pool shorts/_ytpack/<clip>.zip); the owner
 *   uploads in YouTube Studio as Unlisted; `sync` (admin button + youtube-manual.yml cron) reads the uploads playlist with youtube.readonly only,
 *   matches the description marker "lk:<clip>", checks unlisted/public + processing done + duration → status 'done' → op ids → web manifest
 *   embeds YouTube exactly like an API upload. 'api': the resumable upload path above (needs youtube.upload). Never browser bots / cookies. */
import { isD1Limit, D1_LIMIT_BODY } from './_d1limit.js';
import { healthVerdict, localDate, localHM, normCfg, capCfg, pickEmbed, validTz, LANG_TZ, zonedToMs, peakOk, peakSlot, dayCapOf, gapOf } from './_distribution.js';
import { guardBg } from './_d1guard.js';
import { clipLang } from './_social_audit.js';
import { adminGate, adminAudit, adminCors } from './admin.js';
import { limit } from './sync.js';
import { signState, verifyState, encryptToken, decryptToken, cliVerify, driveMedia } from './drive.js';
import { manifest, signedPack } from './admin-shorts.js';
import { setupMgr, ingestYouTube, analyticsAlerts, saveAlerts } from './_social_mgr.js';
import { readText, bodyFail } from './_body.js';

export const REDIRECT = 'https://lexkite.com/api/youtube/callback';
export const SCOPE_UP = 'https://www.googleapis.com/auth/youtube.upload', SCOPE_RO = 'https://www.googleapis.com/auth/youtube.readonly';
export const SCOPE_MANAGE = 'https://www.googleapis.com/auth/youtube.force-ssl'; // 26/11: videos.update (dời publishAt, ẩn video sai ngôn ngữ) – upload+readonly chưa đủ (403)
export const SCOPE = SCOPE_UP + ' ' + SCOPE_RO + ' ' + SCOPE_MANAGE;
/** Kênh có quyền sửa video không? (scope lưu theo kênh lúc nối; kênh nối trước 26/11 không có → 'quyền cũ', phải Nối lại). */
export const canManage = ch => /\/auth\/youtube(\.force-ssl)?(\s|$)/.test(String((ch && ch.scope) || ''));
export const MODES = ['manual', 'api'];
export const scopeFor = mode => (mode === 'api' ? SCOPE : SCOPE_RO);
export const STUDIO = 'https://studio.youtube.com/';
export const QUOTA = { day: 60000, uploads: 1000, insert: 1, thumb: 50, list: 1, update: 50, reserve: 1000 }; // day = default bucket units; uploads = videos.insert bucket (calls)
export const PRIVACY = ['private', 'unlisted'];
const STATE_TTL = 600, SESSION_TTL = 20 * 3600e3, MAX_TRIES = 3;
const json = (req, status, data, extra = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...adminCors(req), ...extra } });
const one = async (db, sql, ...a) => (await db.prepare(sql).bind(...a).first()) || null;
const all = async (db, sql, ...a) => (await db.prepare(sql).bind(...a).all()).results || [];
const run = (db, sql, ...a) => db.prepare(sql).bind(...a).run();
const client = env => ({ id: env.YOUTUBE_CLIENT_ID || env.GOOGLE_DRIVE_CLIENT_ID, secret: env.YOUTUBE_CLIENT_SECRET || env.GOOGLE_DRIVE_CLIENT_SECRET });
const configured = env => { const c = client(env); return { client: !!c.id, secret: !!c.secret, key: !!env.DRIVE_ENC_KEY, db: !!env.DB }; };
const ready = env => Object.values(configured(env)).every(Boolean);
const CLIP = /^[a-z0-9-]{3,120}$/, CHID = /^[A-Za-z0-9_-]{8,64}$/;

const SETUP_DONE = new WeakSet(); // one DDL batch per D1 binding per isolate (it used to run on EVERY request)
export async function setup(db) {
  if (SETUP_DONE.has(db)) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS yt_channel (id INTEGER PRIMARY KEY, channel_id TEXT UNIQUE, title TEXT, email TEXT, enc_token TEXT, iv TEXT, status TEXT, created INTEGER, last_ok INTEGER, err TEXT, by_who TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS yt_queue (clip TEXT PRIMARY KEY, lesson TEXT, status TEXT, privacy TEXT, publish_at TEXT, approved_by TEXT, approved_at INTEGER, video_id TEXT, upload_url TEXT, session_at INTEGER, attempts INTEGER DEFAULT 0, err TEXT, updated INTEGER, thumb INTEGER, title TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS yt_quota (day TEXT PRIMARY KEY, units INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS yt_meta (k TEXT PRIMARY KEY, v TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS yt_nonce (n TEXT PRIMARY KEY, at INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS clip_review (clip TEXT PRIMARY KEY, state TEXT, reason TEXT, web INTEGER, slot_date TEXT, slot_time TEXT, channel_id TEXT, deleted INTEGER DEFAULT 0, updated INTEGER, by_who TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS yt_chan_cfg (channel_id TEXT PRIMARY KEY, cfg TEXT, paused_reason TEXT, updated INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS yt_rules (id INTEGER PRIMARY KEY AUTOINCREMENT, pos INTEGER, name TEXT, cond TEXT, channel_id TEXT, active INTEGER DEFAULT 1)'),
    db.prepare('CREATE TABLE IF NOT EXISTS yt_plan (clip TEXT PRIMARY KEY, channel_id TEXT, slot_ms INTEGER, source TEXT, rule INTEGER, why TEXT, updated INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS yt_pack (clip TEXT PRIMARY KEY, file_id TEXT, drive_id TEXT, sha TEXT, bytes INTEGER, title TEXT, description TEXT, tags TEXT, at INTEGER, retired INTEGER DEFAULT 0, seen TEXT)'),
  ]);
  await addCols(db);
  SETUP_DONE.add(db);
}

let COLS = false; // additive columns (idempotent: duplicate-column errors are expected after the first run)
async function addCols(db) { if (COLS) return; for (const q of ['ALTER TABLE yt_channel ADD COLUMN thumb TEXT', 'ALTER TABLE yt_queue ADD COLUMN channel_id TEXT', 'ALTER TABLE yt_channel ADD COLUMN scope TEXT']) { try { await db.prepare(q).run(); } catch (e) { /* exists */ } } COLS = true; }

// ---------- pure helpers (tested in scripts/test/shorts-scale.mjs) ----------
/** Quota day = calendar date in America/Los_Angeles (YouTube resets at midnight Pacific). */
export const quotaDay = (now = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now));
/** Uploads still possible today: min(videos.insert bucket left, default bucket left ÷ (thumbnail + 2 list calls) after the reserve). */
export const uploadsLeft = (used, inserted = 0) => Math.max(0, Math.min(QUOTA.uploads - (+inserted || 0), Math.floor((QUOTA.day - QUOTA.reserve - (+used || 0)) / (QUOTA.thumb + 2 * QUOTA.list))));
/** Calendar slot {date:'2026-10-25', time:'19:00', tz:'Asia/Ho_Chi_Minh'} → ISO UTC; null when invalid or not ≥ 15 min in the future. */
export function slotToIso(slot, now = Date.now()) {
  if (!slot || !/^\d{4}-\d{2}-\d{2}$/.test(slot.date || '') || !/^\d{2}:\d{2}$/.test(slot.time || '')) return null;
  const tz = slot.tz || 'Asia/Ho_Chi_Minh', guess = Date.parse(`${slot.date}T${slot.time}:00Z`);
  let off = 0;
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(guess)).map(x => [x.type, x.value]));
    off = Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`) - guess;
  } catch (e) { return null; }
  const t = guess - off; if (!(t > now + 15 * 60e3)) return null;
  return new Date(t).toISOString().replace(/\.\d{3}Z$/, '.000Z');
}
const clean = (s, n) => String(s || '').replace(/[<>]/g, '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
/** YouTube video resource for an approved queue row + CI metadata. Enforces: private|unlisted only, #shorts, Education, AI disclosure, not for kids. */
export function videoResource(row, meta = {}) {
  const privacy = PRIVACY.includes(row.privacy) || (row.privacy === 'public' && row.approved_by === 'probe') ? row.privacy : 'private'; // 'public' CHỈ cho hàng do op probe tạo (chủ OK 16/11: thử 1 video public để biết project có bị khoá Private không); mọi đường khác bị ép private
  let title = clean(meta.title, 100) || clean(row.title, 100) || 'English in 30 seconds';
  let desc = clean(meta.description, 4800);
  if (!/https:\/\/lexkite\.com\//.test(desc)) desc += '\n\nPractice it free: https://lexkite.com/';
  if (!/#shorts\b/i.test(desc)) desc += '\n#shorts';
  if (row.clip && !markersOf(desc).includes(row.clip)) desc += '\n' + markerLine(row.clip); // same marker as the manual pack → sync matches both paths
  let tags = (Array.isArray(meta.tags) ? meta.tags : []).map(t => clean(t, 30).replace(/[",]/g, '')).filter(Boolean), total = 0;
  tags = tags.filter(t => (total += t.length + 2) <= 450).slice(0, 30);
  const lang = /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(String(meta.lang || '')) ? String(meta.lang) : 'en';
  const status = { privacyStatus: privacy, selfDeclaredMadeForKids: false, containsSyntheticMedia: true, embeddable: true, license: 'youtube' };
  if (privacy === 'private' && row.publish_at && Date.parse(row.publish_at) > Date.now()) status.publishAt = row.publish_at; // YouTube flips it public at that time (owner-approved schedule)
  return { snippet: { title, description: desc.slice(0, 5000), tags, categoryId: '27', defaultLanguage: lang, defaultAudioLanguage: lang }, status };
}
/** Rows the CI may upload now (oldest approval first), within today's quota. */
export function pickNext(rows, used, now = Date.now(), max = 6, inserted = 0) {
  const n = Math.min(max, uploadsLeft(used, inserted));
  const due = rows.filter(r => r.status === 'queued' || (r.status === 'failed' && (+r.attempts || 0) < MAX_TRIES) || (r.status === 'uploading' && now - (+r.session_at || 0) > 2 * 3600e3));
  // bài hẹn giờ GẦN nhất tải trước (16/11: 132 hàng fill – tải theo thứ tự duyệt thì bài ngày mai có thể còn nằm sau bài 3 tuần nữa); không hẹn giờ (probe, tải ngay) lên đầu; cùng giờ → duyệt cũ trước
  const pa = r => (r.publish_at ? Date.parse(r.publish_at) || 0 : 0);
  return due.sort((a, b) => pa(a) - pa(b) || (+a.approved_at || 0) - (+b.approved_at || 0)).slice(0, n);
}

// ---------- manual path (Studio upload + read-only sync) – pure, tested in scripts/test/yt-manual.mjs ----------
export const markerLine = clip => 'lk:' + clip;
/** Clip ids from "lk:<clip>" marker lines/words in a description (unique, order kept). */
export function markersOf(desc) {
  const out = [], re = /(?:^|[\s(])lk:([a-z0-9-]{3,120})(?=$|[\s).,])/gm; let m;
  while ((m = re.exec(String(desc || '')))) if (!out.includes(m[1])) out.push(m[1]);
  return out;
}
/** YouTube video id from a pasted link (watch, youtu.be, shorts, embed, live, Studio) or a bare 11-char id; '' when none. */
export function ytIdOf(s) {
  const t = String(s || '').trim(); if (/^[A-Za-z0-9_-]{11}$/.test(t)) return t;
  let u; try { u = new URL(/^https?:\/\//i.test(t) ? t : 'https://' + t); } catch (e) { return ''; }
  const h = u.hostname.replace(/^(www|m|music)\./, ''); let id = '';
  if (h === 'youtu.be') id = u.pathname.split('/')[1] || '';
  else if (h === 'youtube.com' || h === 'youtube-nocookie.com') id = u.searchParams.get('v') || ((/^\/(shorts|embed|live|v)\/([^/?#]+)/.exec(u.pathname) || [])[2]) || '';
  else if (h === 'studio.youtube.com') id = (/^\/video\/([^/?#]+)/.exec(u.pathname) || [])[1] || '';
  return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
}
/** ISO-8601 duration (PT1M5.5S) → seconds; NaN when unknown. */
export const isoSecs = d => { const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?$/.exec(String(d || '')); return m && d !== 'P' && d !== 'PT' ? ((+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0)) : NaN; };
export const DUR_TOL = 1.5;
/** Check one video against its clip → { status: 'done'|'detected', err }. Live = unlisted/public + processed + same length (±1.5 s). */
export function checkVideo(v, clipSecs) {
  if (!v) return { status: 'detected', err: 'missing' };
  if (v.privacy === 'private') return { status: 'detected', err: 'private' };
  if (!['unlisted', 'public'].includes(v.privacy)) return { status: 'detected', err: 'privacy-' + (v.privacy || 'unknown') };
  if (v.upload === 'rejected' || v.upload === 'failed' || v.processing === 'failed' || v.processing === 'terminated') return { status: 'detected', err: 'processing-failed' };
  if (v.processing !== 'succeeded' || (v.upload && v.upload !== 'processed')) return { status: 'detected', err: 'processing' };
  if (clipSecs > 0 && Number.isFinite(v.secs) && Math.abs(v.secs - clipSecs) > DUR_TOL) return { status: 'detected', err: 'wrong-file' };
  return { status: 'done', err: null };
}
/** Reconcile channel uploads with manual-path queue rows. uploads: [{video_id, title, description, privacy, at}] (uploads playlist);
 *  videos: {id: {privacy, processing, upload, secs}} (videos.list); secs: {clip: seconds}; manual: Set of clips on the manual path.
 *  complete: whole playlist scanned (→ a live clip whose video vanished is flagged). since: ms – older unmarked uploads are not flagged. */
export function reconcile({ rows = [], uploads = [], videos = {}, secs = {}, manual = new Set(), complete = false, since = 0 }) {
  const by = new Map(rows.map(r => [r.clip, r])), hits = new Map(), issues = [], updates = [], seen = new Set(uploads.map(u => u.video_id));
  for (const u of uploads) {
    const ids = markersOf(u.description);
    if (!ids.length) { if ((+u.at || 0) >= since && since) issues.push({ kind: 'no-marker', video_id: u.video_id, title: String(u.title || '').slice(0, 100) }); continue; }
    for (const c of ids) (hits.get(c) || hits.set(c, []).get(c)).push(u);
  }
  for (const [c, list] of hits) {
    const r = by.get(c);
    if (!r || !manual.has(c)) { if (!r) issues.push({ kind: 'unknown-clip', clip: c, video_id: list[0].video_id }); continue; }
    if (list.length > 1) issues.push({ kind: 'duplicate', clip: c, video_ids: list.map(u => u.video_id) });
  }
  for (const r of rows) {
    if (!manual.has(r.clip) || !['manual', 'detected', 'done'].includes(r.status)) continue;
    const list = hits.get(r.clip) || [];
    // several uploads with one marker → the one that passes the checks, else the newest
    let pick = list.find(u => checkVideo(videos[u.video_id], secs[r.clip]).status === 'done') || list.slice().sort((a, b) => (+b.at || 0) - (+a.at || 0))[0];
    let vid = pick ? pick.video_id : '';
    if (!vid && r.video_id && (videos[r.video_id] || (complete && !seen.has(r.video_id)))) vid = r.video_id; // pasted link / earlier match
    if (!vid) continue;
    const ck = checkVideo(videos[vid] || (pick ? { privacy: pick.privacy } : null), secs[r.clip]);
    if (ck.status !== r.status || ck.err !== (r.err || null) || vid !== r.video_id) updates.push({ clip: r.clip, status: ck.status, video_id: vid, privacy: (videos[vid] || pick || {}).privacy || r.privacy, err: ck.err, was: r.status });
    if (ck.err) issues.push({ kind: ck.err, clip: r.clip, video_id: vid });
  }
  return { updates, issues, matched: [...hits.keys()].filter(c => manual.has(c)).length };
}
/** Pipeline state shown per clip in the admin: ready (pack being made / ready) → uploaded (detected) → live (on the web). */
export function stateOf(row, pack, web = {}) {
  if (!row) return 'none';
  if (row.status === 'done' && row.video_id) return web[row.clip] === row.video_id ? 'live' : 'uploaded';
  if (row.status === 'detected') return 'uploaded';
  if (row.status === 'manual') return pack && pack.file_id ? 'ready' : 'packing';
  return row.status;
}

// ---------- Google ----------
const TOKS = new Map(); // channel_id → {t, exp} – memory only
async function gfetch(url, init) { const r = await fetch(url, init).catch(() => null); if (!r) { const e = new Error('google-network'); e.code = 'google-network'; throw e; } return r; }
/** Connected (ok) channels, default first. */
async function channelsOk(db) {
  const d = await getMeta(db, 'default_channel');
  return (await all(db, "SELECT * FROM yt_channel WHERE status = 'ok' ORDER BY id")).sort((a, b) => (b.channel_id === d) - (a.channel_id === d) || b.id - a.id);
}
/** The selected (default) channel, or a specific connected one by id. */
async function channelRow(db, id) { const l = await channelsOk(db); return id ? l.find(c => c.channel_id === id) || null : l[0] || null; }
async function accessToken(env, db, row) {
  const hit = TOKS.get(row.channel_id); if (hit && hit.exp > Date.now()) return hit.t;
  const c = client(env), refresh = await decryptToken(env, { ...row, email: row.channel_id }, 'youtube');
  const r = await gfetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: c.id, client_secret: c.secret, refresh_token: refresh, grant_type: 'refresh_token' }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) {
    if (j.error === 'invalid_grant') await run(db, "UPDATE yt_channel SET status = 'disconnected', err = ? WHERE id = ?", 'Google revoked access / token expired – click Connect YouTube again', row.id);
    const e = new Error('google-token'); e.code = j.error === 'invalid_grant' ? 'yt-revoked' : 'google-token'; e.status = 409; throw e;
  }
  const t = { t: j.access_token, exp: Date.now() + Math.min((+j.expires_in || 3600) - 60, 50 * 60) * 1000 }; TOKS.set(row.channel_id, t);
  return t.t;
}
const INS = '#insert'; // yt_quota row key suffix for the videos.insert bucket (same table, no migration)
async function spend(db, units, bucket = '', now = Date.now()) {
  const d = quotaDay(now) + bucket;
  await run(db, 'INSERT INTO yt_quota (day, units) VALUES (?, ?) ON CONFLICT(day) DO UPDATE SET units = units + excluded.units', d, units);
}
async function used(db, bucket = '', now = Date.now()) { const r = await one(db, 'SELECT units FROM yt_quota WHERE day = ?', quotaDay(now) + bucket); return r ? +r.units : 0; }
async function quotaInfo(db) { const [u, ins] = await Promise.all([used(db), used(db, INS)]); return { day: quotaDay(), used: u, limit: QUOTA.day, left: Math.max(0, QUOTA.day - u), inserts: ins, insert_limit: QUOTA.uploads, uploads_left: uploadsLeft(u, ins), per_upload: QUOTA.thumb + 2 * QUOTA.list }; }

export async function modeOf(db, env = {}) {
  const r = await one(db, "SELECT v FROM yt_meta WHERE k = 'mode'").catch(() => null);
  return MODES.includes(r && r.v) ? r.v : MODES.includes(env.YOUTUBE_UPLOAD_MODE) ? env.YOUTUBE_UPLOAD_MODE : 'manual';
}
const setMeta = (db, k, v) => run(db, 'INSERT INTO yt_meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, v);
const getMeta = async (db, k) => { const r = await one(db, 'SELECT v FROM yt_meta WHERE k = ?', k); return r ? r.v : null; };
/** Kick a workflow now (pack builder) – best-effort with the existing GH_DISPATCH_TOKEN; the cron catches up otherwise. */
export async function kick(env, wf) {
  if (!env.GH_DISPATCH_TOKEN) return false;
  const r = await fetch(`https://api.github.com/repos/lexkiteapp/lexkiteapp.github.io/actions/workflows/${wf}/dispatches`, { method: 'POST', headers: { Authorization: 'Bearer ' + env.GH_DISPATCH_TOKEN, Accept: 'application/vnd.github+json', 'User-Agent': 'lexkite-youtube', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: 'main' }) }).catch(() => null);
  return !!(r && (r.status === 204 || r.ok));
}
async function clipSecs(env) { try { const m = await manifest(env); return Object.fromEntries((m.items || []).filter(x => +x.duration > 0).map(x => [x.id, +x.duration])); } catch (e) { return {}; } }
async function videosInfo(at, ids, db) {
  const out = {};
  for (let i = 0; i < ids.length; i += 50) {
    const part = ids.slice(i, i + 50);
    const r = await gfetch('https://www.googleapis.com/youtube/v3/videos?part=status,processingDetails,contentDetails,snippet&maxResults=50&id=' + part.map(encodeURIComponent).join(','), { headers: { Authorization: 'Bearer ' + at } });
    await spend(db, QUOTA.list); if (!r.ok) continue;
    for (const v of (await r.json().catch(() => ({}))).items || []) out[v.id] = { privacy: (v.status || {}).privacyStatus, upload: (v.status || {}).uploadStatus, processing: (v.processingDetails || {}).processingStatus || ((v.status || {}).uploadStatus === 'processed' ? 'succeeded' : ''), secs: isoSecs((v.contentDetails || {}).duration), channel: (v.snippet || {}).channelId };
  }
  return out;
}
/** Read-only sync of ALL connected channels (youtube.readonly): uploads playlists (1 unit/50 videos) → markers → videos.list (1 unit/50) → reconcile → queue rows (+ the channel each video was found on). */
export async function syncChannel(env, db, { pages = 4, only = '' } = {}) {
  const chs = (await channelsOk(db)).filter(c => !only || c.channel_id === only); if (!chs.length) return { status: 412, error: 'not-connected' };
  const uploads = [], onCh = new Map(), tokens = new Map(), per = []; let complete = !only; // one channel scanned → never flag other channels' videos as missing
  for (const ch of chs) {
    let at; try { at = await accessToken(env, db, ch); } catch (e) { if (chs.length === 1) throw e; complete = false; per.push({ channel_id: ch.channel_id, title: ch.title, error: e.code || 'error' }); continue; }
    tokens.set(ch.channel_id, at);
    const list = 'UU' + String(ch.channel_id).slice(2), mine = []; let token = '', done = false, err = '';
    for (let p = 0; p < Math.min(Math.max(1, +pages || 4), 40); p++) {
      const r = await gfetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,status,contentDetails&maxResults=50&playlistId=${encodeURIComponent(list)}${token ? '&pageToken=' + encodeURIComponent(token) : ''}`, { headers: { Authorization: 'Bearer ' + at } });
      await spend(db, QUOTA.list);
      if (r.status === 404) { done = true; break; } // channel without uploads yet
      if (!r.ok) { err = r.status === 403 ? 'yt-forbidden' : 'google-list'; if (chs.length === 1) { const e = new Error('google-list'); e.code = err; e.status = 502; throw e; } break; }
      const j = await r.json().catch(() => ({}));
      for (const it of j.items || []) { const sn = it.snippet || {}, vid = (it.contentDetails || {}).videoId || (sn.resourceId || {}).videoId; if (vid) mine.push({ video_id: vid, title: sn.title, description: sn.description, privacy: (it.status || {}).privacyStatus, at: Date.parse(sn.publishedAt || '') || 0, thumb: ((sn.thumbnails || {}).default || {}).url || '' }); }
      token = j.nextPageToken || ''; if (!token) { done = true; break; }
    }
    if (!done) complete = false;
    for (const u of mine) if (!onCh.has(u.video_id)) { onCh.set(u.video_id, ch.channel_id); uploads.push(u); }
    per.push({ channel_id: ch.channel_id, title: ch.title, scanned: mine.length, ...(err ? { error: err } : {}) });
  }
  if (!tokens.size) return { status: 409, error: 'yt-revoked' };
  const rows = await all(db, 'SELECT clip, status, privacy, video_id, err, approved_at FROM yt_queue');
  const manual = new Set((await all(db, 'SELECT clip FROM yt_pack')).map(r => r.clip)), mrows = rows.filter(r => manual.has(r.clip));
  const want = new Set();
  for (const u of uploads) if (markersOf(u.description).some(c => manual.has(c))) want.add(u.video_id);
  for (const r of mrows) if (r.video_id) want.add(r.video_id);
  const videos = {};
  for (const [cid, at] of tokens) {
    const ids = [...want].filter(i => !videos[i]); if (!ids.length) break;
    for (const [id, v] of Object.entries(await videosInfo(at, ids, db))) if (!v.channel || v.channel === cid) { videos[id] = v; onCh.set(id, cid); } // only our own channels count
  }
  const since = Math.min(...mrows.map(r => +r.approved_at || Infinity));
  const rec = reconcile({ rows, uploads, videos, secs: await clipSecs(env), manual, complete, since: Number.isFinite(since) ? since : 0 }), now = Date.now();
  for (const u of rec.updates) await run(db, 'UPDATE yt_queue SET status = ?, video_id = ?, privacy = ?, err = ?, updated = ?, channel_id = COALESCE(?, channel_id) WHERE clip = ?', u.status, u.video_id, u.privacy || 'unlisted', u.err, now, onCh.get(u.video_id) || null, u.clip);
  const plan = await planInfo(db);
  for (const u of rec.updates) { const pl = plan.get(u.clip), found = onCh.get(u.video_id); if (pl && pl.channel_id && found && found !== pl.channel_id) rec.issues.push({ kind: 'wrong-channel', clip: u.clip, video_id: u.video_id, expected: pl.title || pl.channel_id }); }
  const live = rec.updates.filter(u => u.status === 'done' && u.was !== 'done').map(u => u.clip);
  // admin: per-channel "on channel / matched to a Lexkite clip / unmatched (no lk: marker)" + the unmatched uploads (to link by hand → op link)
  const known = new Set([...rows.map(r => r.video_id), ...rec.updates.map(u => u.video_id)].filter(Boolean)), unmatched = uploads.filter(u => !known.has(u.video_id));
  for (const p of per) if (p.scanned != null) { const m = uploads.filter(u => onCh.get(u.video_id) === p.channel_id && known.has(u.video_id)).length; p.matched = m; p.unmatched = Math.max(0, p.scanned - m); }
  const sum = { at: now, scanned: uploads.length, complete, matched: rec.matched, updated: rec.updates.length, live, issues: rec.issues.slice(0, 40), channels: per,
    unmatched: unmatched.sort((x, y) => y.at - x.at).slice(0, 30).map(u => ({ video_id: u.video_id, title: String(u.title || '').slice(0, 140), at: u.at, privacy: u.privacy, channel_id: onCh.get(u.video_id) || null, thumb: /^https:\/\/i\d?\.ytimg\.com\//.test(u.thumb) ? u.thumb : '' })) };
  sum.paused = await healthCheck(db, per);
  await setMeta(db, 'sync', JSON.stringify(sum)); for (const cid of tokens.keys()) await run(db, 'UPDATE yt_channel SET last_ok = ? WHERE channel_id = ?', now, cid);
  return { ok: true, ...sum, quota: await quotaInfo(db) };
}
/** "Post to channel X at HH:mm" for a pack card: slot shown in the channel's own time zone. */
async function planFor(db, p) { if (!p || !p.channel_id) return null; const { cfg } = await chanCfg(db, p.channel_id); return { channel_id: p.channel_id, channel: p.title || p.channel_id, at: p.slot_ms ? localDate(p.slot_ms, cfg.tz) + ' ' + localHM(p.slot_ms, cfg.tz) : '', tz: cfg.tz, studio: `https://studio.youtube.com/channel/${p.channel_id}/videos/upload?d=ud` }; }
async function counts(db) {
  const q = Object.fromEntries((await all(db, 'SELECT status, COUNT(*) AS n FROM yt_queue GROUP BY status')).map(r => [r.status, r.n]));
  const m = (await one(db, "SELECT SUM(q.status = 'manual' AND p.file_id IS NOT NULL) AS ready, SUM(q.status = 'manual' AND p.file_id IS NULL) AS packing, SUM(q.status = 'detected') AS uploaded, SUM(q.status = 'done') AS live, SUM(q.err IS NOT NULL AND q.status != 'done') AS issues FROM yt_pack p JOIN yt_queue q ON q.clip = p.clip")) || {};
  return { queue: q, manual: { ready: +m.ready || 0, packing: +m.packing || 0, uploaded: +m.uploaded || 0, live: +m.live || 0, issues: +m.issues || 0 } };
}

/** Approve clips (admin op + bulk). Review overlay (clip_review) wins over the manifest: rejected / paused / deleted clips are skipped; a bulk-set slot replaces the manifest slot. */
export async function approveClips(db, b, who, env) {
  const ids = (Array.isArray(b.ids) ? b.ids : []).map(String).filter(x => CLIP.test(x)).slice(0, 100);
  if (!ids.length) return { status: 400, error: 'bad-input' };
  const st = await one(db, "SELECT v FROM yt_meta WHERE k = 'privacy'");
  const manual = (await modeOf(db, env)) === 'manual';
  const privacy = manual ? 'unlisted' : PRIVACY.includes(b.privacy) ? b.privacy : (st && st.v) || 'private';
  const m = await manifest(env), by = new Map((m.items || []).map(x => [x.id, { ...x }])), now = Date.now(), out = { queued: [], skipped: [] };
  const rvs = new Map((await all(db, 'SELECT * FROM clip_review WHERE clip IN (' + ids.map(() => '?').join(',') + ')', ...ids)).map(r => [r.clip, r]));
  for (const id of ids) {
    const it = by.get(id), rv = rvs.get(id);
    if (it && rv && rv.slot_date) it.slot = { date: rv.slot_date, time: rv.slot_time || '19:00', tz: 'Asia/Ho_Chi_Minh' };
    if (rv && (rv.deleted || rv.state === 'rejected' || rv.state === 'paused')) { out.skipped.push({ id, why: rv.deleted ? 'deleted' : rv.state }); continue; }
    if (!it || !it.qa || it.qa.status !== 'pass' || it.rejected) { out.skipped.push({ id, why: !it ? 'unknown' : it.rejected ? 'rejected' : 'qa' }); continue; }
    if (!it.drive || !it.drive.video || it.drive.video.retired) { out.skipped.push({ id, why: 'no-master' }); continue; }
    const old = await one(db, 'SELECT status FROM yt_queue WHERE clip = ?', id);
    if (old && (old.status === 'done' || old.status === 'uploading' || (manual && old.status === 'detected'))) { out.skipped.push({ id, why: old.status }); continue; }
    if (manual) { // "Ready to upload": pack (yt-pack.mjs) + owner uploads in Studio as Unlisted; sync detects the marker
      await run(db, `INSERT INTO yt_queue (clip, lesson, status, privacy, approved_by, approved_at, attempts, updated, title) VALUES (?, ?, 'manual', 'unlisted', ?, ?, 0, ?, ?)
        ON CONFLICT(clip) DO UPDATE SET status = 'manual', privacy = 'unlisted', publish_at = NULL, approved_by = excluded.approved_by, approved_at = excluded.approved_at, err = NULL, upload_url = NULL, updated = excluded.updated`,
        id, it.lesson || '', who.email, now, now, String(it.title || '').slice(0, 100));
      await run(db, 'INSERT INTO yt_pack (clip, at) VALUES (?, ?) ON CONFLICT(clip) DO NOTHING', id, now);
      out.queued.push({ id, privacy, manual: true }); continue;
    }
    const pa = privacy === 'private' && b.schedule === 'calendar' ? slotToIso(it.slot, now) : null;
    await run(db, `INSERT INTO yt_queue (clip, lesson, status, privacy, publish_at, approved_by, approved_at, attempts, updated, title) VALUES (?, ?, 'queued', ?, ?, ?, ?, 0, ?, ?)
      ON CONFLICT(clip) DO UPDATE SET status = 'queued', privacy = excluded.privacy, publish_at = excluded.publish_at, approved_by = excluded.approved_by, approved_at = excluded.approved_at, attempts = 0, err = NULL, upload_url = NULL, updated = excluded.updated`,
      id, it.lesson || '', privacy, pa, who.email, now, now, String(it.title || '').slice(0, 100));
    out.queued.push({ id, privacy, publish_at: pa });
  }
  const kicked = manual && out.queued.length ? await kick(env, 'youtube-manual.yml') : false;
  return { ok: true, ...out, mode: manual ? 'manual' : 'api', kicked, quota: await quotaInfo(db) };
}
/** Drop a clip from the YouTube queue while it has not been uploaded yet. */
export async function unqueueClip(db, id) {
  await run(db, "DELETE FROM yt_queue WHERE clip = ? AND status IN ('queued', 'failed', 'manual')", id);
  await run(db, "DELETE FROM yt_pack WHERE clip = ? AND NOT EXISTS (SELECT 1 FROM yt_queue WHERE clip = ?)", id, id);
}

// ---------- distribution hooks (config lives in yt_chan_cfg; engine in _distribution.js, ops in distribution.js) ----------
/** All channel configs in ONE query (the admin list did 1 D1 round trip per channel: ~400 ms each → 16 s for 32 channels). Map id → same shape as chanCfg(). */
export async function chanCfgs(db) { const m = new Map(); for (const r of await all(db, 'SELECT channel_id, cfg, paused_reason FROM yt_chan_cfg')) { let c = {}; try { c = JSON.parse(r.cfg || '{}'); } catch (e) { /* default */ } m.set(r.channel_id, { cfg: capCfg(normCfg(c)), explicit_lang: !!(c && typeof c.lang === 'string' && c.lang.trim()), explicit_tz: !!(c && validTz(c.tz)), paused_reason: r.paused_reason || '' }); } return m; }
export async function chanCfg(db, id) { const r = await one(db, 'SELECT cfg, paused_reason FROM yt_chan_cfg WHERE channel_id = ?', id); let c = {}; try { c = JSON.parse((r && r.cfg) || '{}'); } catch (e) { /* default */ } return { cfg: capCfg(normCfg(c)), explicit_lang: !!(c && typeof c.lang === 'string' && c.lang.trim()), explicit_tz: !!(c && validTz(c.tz)), paused_reason: (r && r.paused_reason) || '' }; } // explicit_lang: chủ đã chọn ngôn ngữ kênh → không đoán theo tên
/** Pause a channel (cfg.active = 0) and raise an admin alert (yt_meta 'alerts', newest first, ≤ 20). */
export async function pauseChannel(db, id, reason) {
  const { cfg } = await chanCfg(db, id), t = await one(db, 'SELECT title FROM yt_channel WHERE channel_id = ?', id);
  await run(db, 'INSERT INTO yt_chan_cfg (channel_id, cfg, paused_reason, updated) VALUES (?, ?, ?, ?) ON CONFLICT(channel_id) DO UPDATE SET cfg = excluded.cfg, paused_reason = excluded.paused_reason, updated = excluded.updated', id, JSON.stringify({ ...cfg, active: 0 }), reason, Date.now());
  let al = []; try { al = JSON.parse((await getMeta(db, 'alerts')) || '[]'); } catch (e) { /* reset */ }
  await setMeta(db, 'alerts', JSON.stringify([{ at: Date.now(), channel_id: id, title: (t && t.title) || id, reason }, ...al].slice(0, 20)));
}
/** After sync: pause channels that errored with forbidden / revoked or have many failed uploads. Returns the channels paused. */
export async function healthCheck(db, per = []) {
  const paused = [];
  for (const p of per) {
    const failed = (await one(db, "SELECT COUNT(*) AS n FROM yt_plan p JOIN yt_queue q ON q.clip = p.clip WHERE p.channel_id = ? AND q.status = 'failed' AND q.attempts >= 3", p.channel_id) || {}).n || 0, why = healthVerdict({ error: p.error, failed });
    if (why && (await chanCfg(db, p.channel_id)).cfg.active) { await pauseChannel(db, p.channel_id, why); paused.push(p.channel_id); }
  }
  return paused;
}
const planInfo = async db => { const m = new Map(); for (const r of await all(db, 'SELECT p.clip, p.channel_id, p.slot_ms, c.title FROM yt_plan p LEFT JOIN yt_channel c ON c.channel_id = p.channel_id')) m.set(r.clip, r); return m; };

// ---------- ops ----------
const ADMIN_OPS = {
  async status(db, b, who, env) {
    const def = await channelRow(db), nv = Object.fromEntries((await all(db, 'SELECT channel_id, COUNT(*) AS n FROM yt_queue WHERE channel_id IS NOT NULL GROUP BY channel_id')).map(r => [r.channel_id, r.n]));
    const channels = (await all(db, 'SELECT channel_id, title, status, thumb, created, last_ok, err, scope FROM yt_channel ORDER BY id')).map(({ scope: sc, ...r }) => ({ ...r, manage: canManage({ scope: sc }), is_default: !!def && r.channel_id === def.channel_id, videos: nv[r.channel_id] || 0 }));
    const ch = channels.find(r => r.is_default) || channels[channels.length - 1] || null; // legacy single-channel field = the selected one
    const c = await counts(db), st = await getMeta(db, 'privacy'), mode = await modeOf(db, env), scope = await getMeta(db, 'scope');
    let sync = null; try { sync = JSON.parse(await getMeta(db, 'sync') || 'null'); } catch (e) { /* bỏ qua */ }
    let alerts = []; try { alerts = JSON.parse((await getMeta(db, 'alerts')) || '[]'); } catch (e) { /* none */ }
    return { configured: configured(env), redirect: REDIRECT, channel: ch, channels, alerts, quota: await quotaInfo(db), queue: c.queue, manual: c.manual, sync, studio: STUDIO,
      settings: { privacy: st || 'private', mode }, scope: { granted: scope || '', needed: scopeFor(mode), ok: !!scope && scopeFor(mode).split(' ').every(x => scope.split(' ').includes(x)) } };
  },
  async connect(db, b, who, env) {
    if (!ready(env)) return { status: 412, error: 'not-configured', configured: configured(env) };
    const { state, nonce } = await signState(env, who.email);
    const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: client(env).id, redirect_uri: REDIRECT, response_type: 'code', scope: scopeFor(await modeOf(db, env)), access_type: 'offline', prompt: 'select_account consent', include_granted_scopes: 'false', state });
    return { url, _cookie: `lk_yt=${nonce}; Path=/api/youtube; Max-Age=${STATE_TTL}; HttpOnly; Secure; SameSite=Lax` };
  },
  /** DANGER (recent sign-in): revoke this channel's Google token and delete its row. */
  async disconnect(db, b, who, env) {
    const id = b.channel_id == null ? '' : String(b.channel_id);
    if (id && !CHID.test(id)) return { status: 400, error: 'bad-input' };
    const ch = id ? await one(db, 'SELECT * FROM yt_channel WHERE channel_id = ?', id) : await channelRow(db); if (!ch) return { ok: true };
    try { const t = await decryptToken(env, { ...ch, email: ch.channel_id }, 'youtube'); await gfetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(t), { method: 'POST' }); } catch (e) { /* revoke best-effort */ }
    await run(db, 'DELETE FROM yt_channel WHERE id = ?', ch.id); TOKS.delete(ch.channel_id);
    if ((await getMeta(db, 'default_channel')) === ch.channel_id) await run(db, "DELETE FROM yt_meta WHERE k = 'default_channel'"); // channelRow falls back to the newest connected one
    return { ok: true };
  },
  /** The channel used for packs, Studio links and API uploads. */
  async setdefault(db, b) {
    const id = String(b.channel_id || ''); if (!CHID.test(id)) return { status: 400, error: 'bad-input' };
    if (!(await channelRow(db, id))) return { status: 404, error: 'not-found' };
    await setMeta(db, 'default_channel', id); return { ok: true, channel_id: id };
  },
  async settings(db, b) {
    if (b.mode != null) { if (!MODES.includes(b.mode)) return { status: 400, error: 'bad-input' }; await setMeta(db, 'mode', b.mode); return { ok: true, mode: b.mode }; } // 'api' only once the audit passed (docs/YOUTUBE-SETUP.md §3)
    if (!PRIVACY.includes(b.privacy)) return { status: 400, error: 'bad-input' };
    await setMeta(db, 'privacy', b.privacy);
    return { ok: true, privacy: b.privacy };
  },
  /** "Duyệt & lên YouTube": owner approval → queue. privacy private|unlisted; schedule 'calendar' → publishAt = the clip's calendar slot (private until then). */
  async approve(db, b, who, env) { return approveClips(db, b, who, env); },
  async unqueue(db, b) { if (!CLIP.test(String(b.id || ''))) return { status: 400, error: 'bad-input' }; await unqueueClip(db, b.id); return { ok: true }; },
  /** Manual path cards: state, pack link (signed, 2 h), texts to copy, issues. */
  async packs(db, b, who, env) {
    const rows = await all(db, `SELECT q.clip, q.lesson, q.status, q.privacy, q.video_id, q.err, q.channel_id, q.approved_at, q.updated, q.title AS qtitle, p.file_id, p.drive_id, p.bytes, p.title, p.description, p.tags, p.at, p.retired
      FROM yt_pack p JOIN yt_queue q ON q.clip = p.clip ORDER BY (q.status = 'done'), q.approved_at DESC LIMIT 300`);
    const out = [], plan = await planInfo(db), only = CHID.test(String(b.channel_id || '')) ? b.channel_id : '';
    for (const r of rows) {
      const pc = (plan.get(r.clip) || {}).channel_id || r.channel_id || null; if (only && pc && pc !== only) continue;
      const url = r.file_id && !r.retired ? await signedPack(env, { fileId: r.file_id, driveId: r.drive_id }, r.clip) : null;
      let tags = []; try { tags = JSON.parse(r.tags || '[]'); } catch (e) { /* bỏ qua */ }
      out.push({ id: r.clip, lesson: r.lesson, status: r.status, video_id: r.video_id, err: r.err, approved_at: r.approved_at, updated: r.updated, pack: url, bytes: r.bytes, ready: !!r.file_id, retired: !!r.retired,
        title: r.title || r.qtitle || '', description: r.description || '', tags, marker: markerLine(r.clip), state: stateOf(r, r), plan: await planFor(db, plan.get(r.clip)) });
    }
    const ch = await channelRow(db, CHID.test(String(b.channel_id || '')) ? b.channel_id : '');
    return { rows: out, studio: ch ? `https://studio.youtube.com/channel/${ch.channel_id}/videos/upload?d=ud` : STUDIO, ...(await counts(db)) };
  },
  /** 25/11 (chủ: video sai ngôn ngữ kênh đã lên): video ĐÃ lên kênh YouTube trực tiếp (yt_queue done, 7 ngày qua) mà clip KHÁC ngôn ngữ kênh → liệt kê (mặc định) hoặc `apply:true` chuyển sang PRIVATE (ẩn, KHÔNG xoá – đảo ngược được) qua videos.update,
   *  ghi sổ vào yt_queue.err ('wrong-lang-hidden <ngày>'). 50 đơn vị/lần, `max` ≤ 40/lượt; chỉ đổi khi còn public/unlisted. b = { apply?, max?, days? (≤ 14, mặc định 7) }. */
  async wronglive(db, b, who, env) {
    if ((await modeOf(db, env)) !== 'api') return { status: 409, error: 'mode-manual' };
    const now = Date.now(), apply = b.apply === true, max = Math.min(40, Math.max(1, +b.max || 20)), days = Math.min(14, Math.max(1, +b.days || 7)), out = { apply, found: 0, hidden: [], skipped: [] };
    const items = new Map(((await manifest(env)).items || []).map(i => [i.id, i])), rows = await all(db, "SELECT clip, channel_id, video_id, publish_at, err FROM yt_queue WHERE status = 'done' AND video_id IS NOT NULL AND channel_id IS NOT NULL AND publish_at BETWEEN ? AND ?", new Date(now - days * 864e5).toISOString(), new Date(now).toISOString());
    const wrong = []; for (const r of rows) { const x = await chanCfg(db, r.channel_id); if (x.explicit_lang && x.cfg.lang && clipLang(items.get(r.clip) || { id: r.clip }) !== x.cfg.lang && !/wrong-lang-hidden/.test(r.err || '')) wrong.push(r); }
    out.found = wrong.length;
    for (const r of wrong.slice(0, max)) {
      const item = { clip: r.clip, channel_id: r.channel_id, video_id: r.video_id, at: r.publish_at };
      if (!apply) { out.hidden.push(item); continue; }
      const q = await quotaInfo(db); if (q.left < QUOTA.update + QUOTA.reserve) { out.skipped.push({ clip: r.clip, why: 'quota' }); break; }
      const ch = await channelRow(db, r.channel_id); if (!ch) { out.skipped.push({ clip: r.clip, why: 'not-connected' }); continue; } if (!canManage(ch)) { out.skipped.push({ clip: r.clip, channel_id: r.channel_id, why: 'old-scope' }); continue; } // quyền cũ: không gọi API, không đốt hạn mức – bấm Nối lại ở admin
      try {
        const at = await accessToken(env, db, ch), g = await gfetch(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${encodeURIComponent(r.video_id)}`, { headers: { Authorization: 'Bearer ' + at } }); await spend(db, QUOTA.list);
        const cur = (((await g.json().catch(() => ({}))).items || [])[0] || {}).status;
        if (!cur) { out.skipped.push({ clip: r.clip, why: 'not-found' }); continue; }
        if (cur.privacyStatus !== 'private') {
          const u = await gfetch('https://www.googleapis.com/youtube/v3/videos?part=status', { method: 'PUT', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify({ id: r.video_id, status: { ...cur, privacyStatus: 'private' } }) }); await spend(db, QUOTA.update);
          if (!u.ok) { out.skipped.push({ clip: r.clip, why: 'yt-' + u.status }); if (u.status === 403) { out.need_scope = 'youtube.force-ssl (token chỉ có upload+readonly: videos.update bị từ chối) – dừng để khỏi đốt hạn mức'; break; } continue; }
        }
        await run(db, 'UPDATE yt_queue SET err = ?, updated = ? WHERE clip = ?', 'wrong-lang-hidden ' + new Date(now).toISOString().slice(0, 10), Date.now(), r.clip); out.hidden.push({ ...item, was: cur.privacyStatus });
      } catch (e) { out.skipped.push({ clip: r.clip, why: 'error' }); }
    }
    out.quota = await quotaInfo(db); return { ok: true, ...out };
  },
  /** 25/11 (chủ: lịch đúng giờ cao điểm thị trường): video ĐÃ tải lên (private + publishAt, status uploading/done) mà giờ hẹn lệch giờ cao điểm → đổi publishAt qua YouTube API (videos.update, 50 đơn vị/lần, chia lượt `max`).
   *  Chỉ video còn PRIVATE và publishAt ở tương lai > 1 giờ (đã công khai thì không đụng); giữ nguyên các trường status khác (đọc trước rồi gộp). apply=false → chỉ liệt kê. b = { apply?, max? (≤ 40, mặc định 20) }. */
  async retime(db, b, who, env) {
    if ((await modeOf(db, env)) !== 'api') return { status: 409, error: 'mode-manual' };
    const now = Date.now(), apply = b.apply === true, max = Math.min(40, Math.max(1, +b.max || 20)), out = { apply, candidates: 0, changed: [], skipped: [], quota_left: null };
    const rows = await all(db, "SELECT clip, channel_id, video_id, publish_at, status FROM yt_queue WHERE status IN ('uploading', 'done') AND video_id IS NOT NULL AND channel_id IS NOT NULL AND publish_at > ? ORDER BY publish_at", new Date(now + 36e5).toISOString());
    const todo = [], byCh = new Map(); for (const r of rows) (byCh.get(r.channel_id) || byCh.set(r.channel_id, []).get(r.channel_id)).push(r);
    for (const [ch, list] of byCh) { const x = await chanCfg(db, ch); todo.push(...retimePlan(list, { tz: x.cfg.tz, lang: x.cfg.lang, daily_cap: x.cfg.daily_cap, now, ch, skipped: out.skipped })); }
    out.candidates = todo.length;
    for (const { r, np } of todo.slice(0, max)) {
      const to = new Date(np).toISOString(), item = { clip: r.clip, channel_id: r.channel_id, video_id: r.video_id, from: r.publish_at, to };
      if (!apply) { out.changed.push(item); continue; }
      const q = await quotaInfo(db); out.quota_left = q.left; if (q.left < QUOTA.update + QUOTA.reserve) { out.skipped.push({ clip: r.clip, why: 'quota' }); break; }
      const ch = await channelRow(db, r.channel_id); if (!ch) { out.skipped.push({ clip: r.clip, why: 'not-connected' }); continue; } if (!canManage(ch)) { out.skipped.push({ clip: r.clip, channel_id: r.channel_id, why: 'old-scope' }); continue; } // quyền cũ: không gọi API, không đốt hạn mức – bấm Nối lại ở admin
      try {
        const at = await accessToken(env, db, ch), g = await gfetch(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${encodeURIComponent(r.video_id)}`, { headers: { Authorization: 'Bearer ' + at } }); await spend(db, QUOTA.list);
        const cur = (((await g.json().catch(() => ({}))).items || [])[0] || {}).status;
        if (!cur || cur.privacyStatus !== 'private' || !cur.publishAt || Date.parse(cur.publishAt) <= now + 36e5) { out.skipped.push({ clip: r.clip, why: 'not-scheduled' }); continue; }
        const u = await gfetch('https://www.googleapis.com/youtube/v3/videos?part=status', { method: 'PUT', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify({ id: r.video_id, status: { ...cur, privacyStatus: 'private', publishAt: to } }) }); await spend(db, QUOTA.update);
        if (!u.ok) { out.skipped.push({ clip: r.clip, why: 'yt-' + u.status }); if (u.status === 403) { out.need_scope = 'youtube.force-ssl (token chỉ có upload+readonly: videos.update bị từ chối) – dừng để khỏi đốt hạn mức'; break; } continue; }
        await run(db, 'UPDATE yt_queue SET publish_at = ?, updated = ? WHERE clip = ?', to, Date.now(), r.clip); out.changed.push(item);
      } catch (e) { out.skipped.push({ clip: r.clip, why: 'error' }); }
    }
    out.quota = await quotaInfo(db); return { ok: true, ...out };
  },
  async sync(db, b, who, env) { return syncChannel(env, db, { pages: b.full ? 40 : 4, only: CHID.test(String(b.channel_id || '')) ? b.channel_id : '' }); }, // "Chọn kênh YouTube" → only that channel
  /** Fallback: paste the YouTube link for a clip (verified on our channel when connected; otherwise trusted as unlisted). */
  async link(db, b, who, env) {
    const id = String(b.id || ''), vid = ytIdOf(b.url);
    if (!CLIP.test(id) || !vid) return { status: 400, error: 'bad-input' };
    const row = await one(db, 'SELECT clip, status FROM yt_queue WHERE clip = ?', id); if (!row) return { status: 404, error: 'not-approved' };
    await run(db, 'INSERT INTO yt_pack (clip, at) VALUES (?, ?) ON CONFLICT(clip) DO NOTHING', id, Date.now());
    const chs = await channelsOk(db); let ck = { status: 'done', err: 'unverified' }, privacy = 'unlisted', found = null;
    if (chs.length) { // selected channel first; the video may live on any connected channel (private ones are only visible to their own token)
      let v = null;
      for (const ch of chs) {
        let x; try { x = (await videosInfo(await accessToken(env, db, ch), [vid], db))[vid]; } catch (e) { continue; }
        if (x && x.channel === ch.channel_id) { v = x; found = ch.channel_id; break; }
        if (x && !v) v = x;
      }
      if (v && v.channel && !found) return { status: 409, error: 'other-channel' };
      ck = checkVideo(v, (await clipSecs(env))[id]); privacy = (v && v.privacy) || 'unknown';
    }
    await run(db, 'UPDATE yt_queue SET status = ?, video_id = ?, privacy = ?, err = ?, updated = ?, channel_id = COALESCE(?, channel_id) WHERE clip = ?', ck.status, vid, PRIVACY.concat('public').includes(privacy) ? privacy : 'unlisted', ck.err, Date.now(), found, id);
    return { ok: true, id, video_id: vid, status: ck.status, err: ck.err, channel_id: found };
  },
  async queue(db) {
    const rows = await all(db, 'SELECT clip, lesson, status, privacy, publish_at, approved_by, approved_at, video_id, attempts, err, updated, thumb FROM yt_queue ORDER BY approved_at DESC LIMIT 500');
    return { rows, quota: await quotaInfo(db) };
  },
};

/** Giờ đăng YouTube trực tiếp = GIỜ ĐỊA PHƯƠNG THẬT của thị trường (LANG_TZ, có DST, đủ 15 ngôn ngữ – trước 23/11: bảng chênh lệch cố định thiếu id/th, es lệch 1 giờ, de/fr không theo mùa hè) và LUÔN trong giờ cao điểm (PEAK_WINDOWS, máy gác _social_audit.js).
 * Kênh bản ngữ 1 bài/ngày: mỗi kênh một giờ cố định trong YT_SLOTS (xoay theo id để các kênh không trùng phút). Kênh chính ≥ 2 bài/ngày: MAIN_SLOTS cách nhau ≥ 4 giờ (MAIN_DAY.gap_min). */
export const YT_SLOTS = [[12, 10], [19, 40], [20, 30], [18, 10], [13, 20], [21, 10]];
export const MAIN_SLOTS = [[12, 0], [17, 40], [21, 50]];
export const ytTz = lang => LANG_TZ[lang] || LANG_TZ.en;
/** i-th clip of a channel → ISO publishAt: perDay clips a day, day d = 1.. (never in the past, theo NGÀY địa phương của kênh), slot rotates per channel so channels do not post at the same minute. */
export function slotAt(i, perDay, lang, now = Date.now(), rot = 0) {
  const n = Math.max(1, Math.min(MAIN_SLOTS.length, perDay | 0)), d = Math.floor(i / n) + 1, tz = ytTz(lang), pad = x => String(x).padStart(2, '0');
  const [h, m0] = n > 1 ? MAIN_SLOTS[i % n] : YT_SLOTS[((i % n) + rot) % YT_SLOTS.length], t = h * 60 + m0 + (n > 1 ? (rot % 6) * 3 : 0);   // kênh chính: lệch phút theo kênh (≤ 15') để không trùng phút
  return new Date(zonedToMs(localDate(now + d * 864e5, tz), pad(Math.floor(t / 60)) + ':' + pad(t % 60), tz)).toISOString();
}
/** The connected channel for a clip language: the channel whose yt_chan_cfg.cfg.lang matches; English falls back to the default channel; other languages without a channel → null (never post a clip on a channel of another language). */
export async function chanForLang(db, lang) {
  const l = await channelsOk(db);
  for (const c of l) { const x = await chanCfg(db, c.channel_id); if (x.explicit_lang && x.cfg.lang === lang) return c; }
  return lang === 'en' ? l.find(c => true) || null : null;
}
/** Clip BẢN NGỮ nhặt cho 1 kênh (hàm thuần, test scripts/test/yt-fill.mjs): đúng ngôn ngữ, qa pass, chưa bị giữ/loại, chưa lên/xếp ở YouTube, có tiêu đề. */
export function fillPick(items, lang, taken, held, need) {
  return (items || []).filter(it => it && String(it.lang || 'en').toLowerCase() === lang && it.qa && it.qa.status === 'pass' && !it.rejected && !it.paused && it.drive && it.drive.video && !it.drive.video.retired && !taken.has(it.id) && CLIP.test(String(it.id)) && (it.title || it.point)
    && !(held.get(it.id) && (held.get(it.id).deleted || ['rejected', 'paused'].includes(held.get(it.id).state)))).slice(0, Math.min(Math.max(0, need), 100)).map(it => ({ id: it.id, lang }));
}
/** Kế hoạch đổi giờ (thuần, test: scripts/test/yt-fill.mjs) cho hàng của MỘT kênh: video lệch giờ cao điểm địa phương HOẶC dư trên ngày đã đủ trần (kênh bản ngữ 1/ngày)
 *  → giờ cao điểm của ngày đó, hoặc ngày kế tiếp còn chỗ (≤ 30 ngày); không trùng phút với video khác của kênh (cách ≥ giãn cách kênh, sàn 60 phút).
 *  03/12: bản cũ gọi peakSlot(…, [], 0) cho từng video → 2 video ko cùng ngày nhận CÙNG phút 09:10Z (over-day vẫn còn). → [{ r, np }]. */
export function retimePlan(list, { tz, lang, daily_cap, now, ch, skipped = [] }) {
  if (!tz) return [];
  const cap = dayCapOf(lang, daily_cap), gap = Math.max(60, gapOf(lang, 0)) * 6e4, day = ms => localDate(ms, tz), next = d => day(zonedToMs(d, '12:00', tz) + 864e5);
  const rows = list.map(r => ({ r, ms: Date.parse(r.publish_at) })).filter(x => x.ms).sort((a, b) => a.ms - b.ms), cnt = {}, times = rows.map(x => x.ms), out = [];
  for (const x of rows) cnt[day(x.ms)] = (cnt[day(x.ms)] || 0) + 1;
  for (const x of rows) {
    let d = day(x.ms); if (peakOk(x.ms, tz) && cnt[d] <= cap) continue;
    cnt[d]--; times.splice(times.indexOf(x.ms), 1);
    let k = 0; while ((cnt[d] || 0) >= cap && k < 30) { d = next(d); k++; }
    const np = (cnt[d] || 0) < cap ? peakSlot(d, tz, ch, times, gap) : null;
    if (np == null || np <= now + 36e5) { skipped.push({ clip: x.r.clip, why: 'no-slot' }); cnt[day(x.ms)]++; times.push(x.ms); continue; }
    cnt[d] = (cnt[d] || 0) + 1; times.push(np); out.push({ r: x.r, np });
  }
  return out;
}
const CLI_OPS = {
  /** approved/uploaded ids (shorts-archive.mjs keeps 2 copies of these; web-rendition.mjs adds youtube_id when the video is watchable). */
  async ids(db) {
    const rows = await all(db, 'SELECT clip, lesson, status, privacy, publish_at, video_id, channel_id FROM yt_queue'), now = Date.now();
    const web = {}, off = new Set((await all(db, 'SELECT clip FROM clip_review WHERE web = 0 OR deleted > 0')).map(r => r.clip));
    const embed = new Set(), okCh = new Set((await all(db, "SELECT channel_id FROM yt_channel WHERE status = 'ok'")).map(r => r.channel_id)); // any active embed channel in good standing; a bad one → its lessons use the self-hosted rendition
    for (const c of await all(db, 'SELECT channel_id, cfg FROM yt_chan_cfg')) { if (!okCh.has(c.channel_id)) continue; try { const x = JSON.parse(c.cfg || '{}'); if (x.role === 'embed' && x.active !== 0) embed.add(c.channel_id); } catch (e) { /* skip */ } }
    for (const r of rows) if (!off.has(r.clip) && embed.has(r.channel_id) && r.status === 'done' && r.video_id && (r.privacy === 'unlisted' || r.privacy === 'public' || (r.publish_at && Date.parse(r.publish_at) <= now))) { web[r.clip] = r.video_id; if (r.lesson) web[r.lesson] = r.video_id; }
    const purge = (await all(db, 'SELECT clip FROM clip_review WHERE deleted = 2')).map(r => r.clip); // "Xóa hẳn" → shorts-archive.mjs trashes Drive files + drops the recipe, then op purged
    return { purge, approved: rows.map(r => r.clip), uploaded: Object.fromEntries(rows.filter(r => r.video_id).map(r => [r.clip, r.video_id])), web };
  },
  /** Daily-reels auto queue (docs/specs/daily-reels.md): clips that already passed QC (manifest qa 'pass') are queued as private + publishAt, spread perDay a day per channel, on the channel of their language. b = { items: [{id, lang}], per_day }. No admin click; the quota log is yt_quota. */
  async autoq(db, b, who, env) {
    if ((await modeOf(db, env)) !== 'api') return { status: 409, error: 'mode-manual' };
    const items = (Array.isArray(b.items) ? b.items : []).filter(x => x && CLIP.test(String(x.id))).slice(0, 100), perDay = Math.min(6, Math.max(1, +b.per_day || 3)), now = Date.now(), out = { queued: [], skipped: [] };
    const used_ = new Map(); let rot = 0;
    for (const it of items) {
      const lang = String(it.lang || 'en').toLowerCase(), ch = await chanForLang(db, lang);
      if (!ch) { out.skipped.push({ id: it.id, why: 'no-channel-' + lang }); continue; }
      const r = await approveClips(db, { ids: [it.id], privacy: 'private' }, { email: 'autopub@lexkite.com' }, env);
      if (!(r.queued || []).length) { out.skipped.push(...(r.skipped || [])); continue; }
      const last = await one(db, "SELECT COUNT(*) AS n FROM yt_queue WHERE channel_id = ? AND status IN ('queued','uploading','done') AND publish_at > ?", ch.channel_id, new Date(now).toISOString());
      const k = used_.get(ch.channel_id) ?? (last ? +last.n : 0); used_.set(ch.channel_id, k + 1); rot = (ch.id || 0) % YT_SLOTS.length;
      const pa = slotAt(k, perDay, lang, now, rot);
      await run(db, 'UPDATE yt_queue SET channel_id = ?, publish_at = ? WHERE clip = ?', ch.channel_id, pa, it.id);
      out.queued.push({ id: it.id, channel_id: ch.channel_id, publish_at: pa });
    }
    return { ok: true, ...out, quota: await quotaInfo(db) };
  },
  /** Lấp lịch YouTube TRỰC TIẾP (owner 16/11: mỗi kênh 1 video/ngày, 30 ngày): mỗi kênh có ngôn ngữ riêng còn thiếu (30 − số bài đã xếp trong tương lai) thì nhặt clip BẢN NGỮ đã đạt QC
   *  (manifest qa 'pass', chưa bị giữ/loại, chưa lên YouTube) và đưa qua autoq (private + publishAt, 1 bài/ngày nối tiếp sau bài đã xếp). Không đủ clip bản ngữ → xếp phần có, báo phần thiếu (không đăng ngôn ngữ khác, không lặp clip).
   *  b = { days? (mặc định 30) }. CI hằng ngày: scripts/social/yt-fill.mjs. */
  async fill(db, b, who, env) {
    if ((await modeOf(db, env)) !== 'api') return { status: 409, error: 'mode-manual' };
    const days = Math.min(60, Math.max(1, +b.days || 30)), now = Date.now(), iso = new Date(now).toISOString(), items = (await manifest(env)).items || [], out = { channels: [], queued: 0 };
    const taken = new Set((await all(db, "SELECT clip FROM yt_queue WHERE status IN ('queued', 'uploading', 'done') OR video_id IS NOT NULL")).map(r => r.clip));
    const held = new Map((await all(db, 'SELECT clip, state, deleted FROM clip_review')).map(r => [r.clip, r])), byId = new Map(items.map(it => [it.id, it]));
    for (const ch of await channelsOk(db)) {
      const x = await chanCfg(db, ch.channel_id); if (!x.explicit_lang || x.cfg.active === 0) continue;
      const lang = x.cfg.lang, tz = ytTz(lang), rot = (ch.id || 0) % YT_SLOTS.length, key = ms => localDate(ms, tz);
      // Lịch theo NGÀY thật trong cửa sổ `days` (không đếm số hàng: hàng hẹn quá cửa sổ / trùng ngày làm 30 ngày đầu vẫn trống – 21/11): ngày trống = ngày mục tiêu chưa có hàng queued/uploading/done.
      const targets = Array.from({ length: days }, (_, i) => { const pa = slotAt(i, 1, lang, now, rot); return { pa, k: key(Date.parse(pa)) }; }), tkeys = new Set(targets.map(t => t.k));
      const rows = await all(db, "SELECT clip, status, publish_at FROM yt_queue WHERE channel_id = ? AND status IN ('queued', 'uploading', 'done') AND publish_at > ? ORDER BY publish_at", ch.channel_id, iso), covered = new Set(), movable = [];
      const retime = []; for (const r of rows) if (r.status === 'queued' && !peakOk(Date.parse(r.publish_at), tz)) { const np = peakSlot(key(Date.parse(r.publish_at)), tz, ch.channel_id, [], 0); if (np != null && np > now + 15 * 6e4) { retime.push(db.prepare("UPDATE yt_queue SET publish_at = ?, updated = ? WHERE clip = ? AND status = 'queued'").bind(new Date(np).toISOString(), now, r.clip)); r.publish_at = new Date(np).toISOString(); } }   // 23/11: hàng chờ tải lệch giờ → dời vào giờ cao điểm địa phương cùng ngày
      if (retime.length) await db.batch(retime);
      for (const r of rows) { const k = key(Date.parse(r.publish_at)); if (tkeys.has(k) && !covered.has(k)) covered.add(k); else if (r.status === 'queued') movable.push(r.clip); } // queued ngoài cửa sổ / trùng ngày → dời vào ngày trống
      const missing = targets.filter(t => !covered.has(t.k)), moved = [];
      for (const t of missing.slice(0, movable.length)) moved.push(db.prepare("UPDATE yt_queue SET publish_at = ?, updated = ? WHERE clip = ? AND status = 'queued'").bind(t.pa, now, movable[moved.length]));
      if (moved.length) await db.batch(moved);
      const open = missing.slice(moved.length), need = open.length;
      const row = { channel_id: ch.channel_id, title: ch.title, lang, have: days - need, need, queued: 0, short: 0, moved: moved.length };
      if (need > 0) {
        const pick = fillPick(items, lang, taken, held, need);
        if (pick.length) { // MỘT lượt D1 cho cả kênh (autoq từng clip = ~6 lượt/clip, 15 kênh × 30 clip vượt 120 s → fetch hết giờ 16/11): mỗi clip vào đúng một ngày trống, 1 bài/ngày
          const ins = pick.map((q, k) => { const it = byId.get(q.id), pa = open[k].pa;
            return db.prepare(`INSERT INTO yt_queue (clip, lesson, status, privacy, publish_at, channel_id, approved_by, approved_at, attempts, updated, title) VALUES (?, ?, 'queued', 'private', ?, ?, 'autopub@lexkite.com', ?, 0, ?, ?)
              ON CONFLICT(clip) DO UPDATE SET status = 'queued', privacy = 'private', publish_at = excluded.publish_at, channel_id = excluded.channel_id, approved_by = excluded.approved_by, approved_at = excluded.approved_at, attempts = 0, err = NULL, upload_url = NULL, updated = excluded.updated
              WHERE yt_queue.status NOT IN ('done', 'uploading', 'queued')`).bind(q.id, it.lesson || '', pa, ch.channel_id, now, now, String(it.title || '').slice(0, 100)); });
          await db.batch(ins); row.queued = pick.length; for (const q of pick) taken.add(q.id); }
        row.short = Math.max(0, need - row.queued);
      }
      out.channels.push(row); out.queued += row.queued;
    }
    return { ok: true, ...out, short: out.channels.reduce((a, c) => a + c.short, 0), quota: await quotaInfo(db) };
  },
  /** Phép thử audit (chủ OK 16/11): đưa 1 clip QC-pass (bản ngữ của kênh) vào hàng tải PUBLIC ngay, không hẹn giờ. youtube-upload.yml tải; op probe_status đọc lại videos.list part=status.
   *  b = { channel_id? (mặc định kênh mặc định), clip? (mặc định clip QC-pass đầu tiên đúng ngôn ngữ kênh) }. Một lượt một clip, không ghi đè hàng đã tải. */
  async probe(db, b, who, env) {
    if ((await modeOf(db, env)) !== 'api') return { status: 409, error: 'mode-manual' };
    const ch = await channelRow(db, b.channel_id ? String(b.channel_id) : ''), x = ch && await chanCfg(db, ch.channel_id); if (!ch) return { status: 412, error: 'not-connected' };
    const lang = x.explicit_lang ? x.cfg.lang : 'en', taken = new Set((await all(db, "SELECT clip FROM yt_queue WHERE status IN ('queued', 'uploading', 'done') OR video_id IS NOT NULL")).map(r => r.clip));
    const held = new Map((await all(db, 'SELECT clip, state, deleted FROM clip_review')).map(r => [r.clip, r])), items = (await manifest(env)).items || [];
    const pick = b.clip ? fillPick(items.filter(i => i && i.id === String(b.clip)), lang, taken, held, 1)[0] : fillPick(items, lang, taken, held, 1)[0];
    if (!pick) { // mọi clip bản ngữ đã xếp lịch (fill) → dùng lại hàng autopub xa nhất của kênh (chưa tải): chỉ đổi sang public tải ngay, hàng được fill bù ở lượt sau
      const re = await one(db, "SELECT clip FROM yt_queue WHERE status = 'queued' AND approved_by = 'autopub@lexkite.com' AND channel_id = ? ORDER BY publish_at DESC LIMIT 1", ch.channel_id); if (!re) return { status: 404, error: 'no-clip', lang };
      await run(db, "UPDATE yt_queue SET privacy = 'public', publish_at = NULL, approved_by = 'probe', approved_at = 1 WHERE clip = ? AND status = 'queued'", re.clip);
      return { ok: true, clip: re.clip, channel_id: ch.channel_id, title: ch.title, lang, reused: true };
    }
    const r = await approveClips(db, { ids: [pick.id], privacy: 'private' }, { email: 'probe@lexkite.com' }, env); if (!(r.queued || []).length) return { status: 409, error: 'not-approved', skipped: r.skipped };
    await run(db, "UPDATE yt_queue SET channel_id = ?, privacy = 'public', publish_at = NULL, approved_by = 'probe', approved_at = 1 WHERE clip = ? AND status = 'queued'", ch.channel_id, pick.id);
    return { ok: true, clip: pick.id, channel_id: ch.channel_id, title: ch.title, lang };
  },
  async probe_status(db, b, who, env) {
    const row = await one(db, 'SELECT clip, video_id, channel_id, privacy, status, err FROM yt_queue WHERE clip = ?', String(b.clip || '')); if (!row) return { status: 404, error: 'no-clip' };
    if (!row.video_id) return { ok: true, uploaded: false, status_row: row.status, err: row.err || null };
    const ch = await channelRow(db, row.channel_id); if (!ch) return { status: 412, error: 'not-connected' };
    let at; try { at = await accessToken(env, db, ch); } catch (e) { return { status: 502, error: e.code || 'token' }; }
    const r = await gfetch('https://www.googleapis.com/youtube/v3/videos?part=status&id=' + encodeURIComponent(row.video_id), { headers: { Authorization: 'Bearer ' + at } }); await spend(db, QUOTA.list);
    const v = r.ok ? (((await r.json().catch(() => ({}))).items || [])[0] || null) : null; if (!v) return { ok: true, uploaded: true, video_id: row.video_id, found: false, http: r.status };
    const st = v.status || {}; return { ok: true, uploaded: true, found: true, video_id: row.video_id, url: 'https://youtu.be/' + row.video_id, privacy: st.privacyStatus, upload: st.uploadStatus, rejection: st.rejectionReason || null, failure: st.failureReason || null, publish_at: st.publishAt || null };
  },
  async quota(db) { return { quota: await quotaInfo(db) }; },
  /** Analytics (read-only, youtube.readonly): statistics of every channel + every uploaded video, snapshot per day in yt_stats (growth 7/30 d = diff of snapshots).
   *  Cost: channels.list 1 + videos.list 1 per 50 ids; stops when the default bucket is ≥ 80 % used (breaker). b = { snapshot: bool (default true) } */
  async stats(db, b, who, env) {
    const q = await quotaInfo(db); if (q.used >= QUOTA.day * 0.8) return { status: 429, error: 'quota-breaker', quota: q };
    await db.prepare('CREATE TABLE IF NOT EXISTS yt_stats (day TEXT, video_id TEXT, channel_id TEXT, views INTEGER, likes INTEGER, comments INTEGER, PRIMARY KEY (day, video_id))').run();
    const day = new Date().toISOString().slice(0, 10), channels = [], videos = [], errors = [];
    const rows = await all(db, "SELECT clip, video_id, channel_id, privacy, publish_at, title FROM yt_queue WHERE video_id IS NOT NULL AND video_id != ''");
    const one_ = async ch => {   // 24/11: kênh chạy SONG SONG (tuần tự 17 kênh × ≥3 lệnh gọi → quá 100 s → Cloudflare 524, social-metrics đỏ 2 ngày)
      const channels = [], videos = [], errors = [];
      let at; try { at = await accessToken(env, db, ch); } catch (e) { errors.push({ channel_id: ch.channel_id, error: e.code || 'token' }); return { channels, videos, errors }; }
      const h = { headers: { Authorization: 'Bearer ' + at } };
      const cr = await gfetch('https://www.googleapis.com/youtube/v3/channels?part=statistics&id=' + encodeURIComponent(ch.channel_id), h); await spend(db, QUOTA.list);
      const cj = cr.ok ? await cr.json().catch(() => ({})) : {}, st = ((cj.items || [])[0] || {}).statistics || {};
      channels.push({ channel_id: ch.channel_id, title: ch.title, subs: st.hiddenSubscriberCount ? null : +st.subscriberCount || 0, views: +st.viewCount || 0, videos: +st.videoCount || 0 });
      const mine = rows.filter(r => r.channel_id === ch.channel_id), ids = mine.map(r => r.video_id);
      for (let i = 0; i < ids.length; i += 50) {
        const part = ids.slice(i, i + 50);
        const r = await gfetch('https://www.googleapis.com/youtube/v3/videos?part=statistics,status,contentDetails&maxResults=50&id=' + part.map(encodeURIComponent).join(','), h); await spend(db, QUOTA.list);
        if (!r.ok) { errors.push({ channel_id: ch.channel_id, error: 'videos-' + r.status }); continue; }
        const seen = new Set();
        for (const v of (await r.json().catch(() => ({}))).items || []) {
          seen.add(v.id); const m = mine.find(x => x.video_id === v.id) || {}, s = v.statistics || {};
          videos.push({ video_id: v.id, clip: m.clip, channel_id: ch.channel_id, privacy: (v.status || {}).privacyStatus, publish_at: m.publish_at || null, secs: isoSecs((v.contentDetails || {}).duration), views: +s.viewCount || 0, likes: +s.likeCount || 0, comments: +s.commentCount || 0 });
        }
        for (const id of part) if (!seen.has(id)) videos.push({ video_id: id, clip: (mine.find(x => x.video_id === id) || {}).clip, channel_id: ch.channel_id, missing: true, views: 0, likes: 0, comments: 0 }); // removed / blocked → alert
      }
      return { channels, videos, errors };
    };
    const res_ = await Promise.all((await channelsOk(db)).map(one_));
    for (const r_ of res_) { channels.push(...r_.channels); videos.push(...r_.videos); errors.push(...r_.errors); }
    if (b.snapshot !== false) {   // một lượt D1 cho 50 dòng (mỗi video một lệnh = hàng trăm lượt chờ)
      const ins = db.prepare('INSERT INTO yt_stats (day, video_id, channel_id, views, likes, comments) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(day, video_id) DO UPDATE SET views = excluded.views, likes = excluded.likes, comments = excluded.comments'), vs = videos.filter(v => !v.missing);
      for (let i = 0; i < vs.length; i += 50) await db.batch(vs.slice(i, i + 50).map(v => ins.bind(day, v.video_id, v.channel_id, v.views, v.likes, v.comments)));
    }
    if (b.snapshot !== false) { try { await setupMgr(db); await ingestYouTube(db, videos); } catch (e) { errors.push({ error: 'ingest' }); } } // vào bảng Phân tích + trọng số tuần sau
    const prev = {}; for (const [d, n] of [[7, 'w'], [30, 'm']]) for (const r of await all(db, 'SELECT video_id, views FROM yt_stats WHERE day = (SELECT MAX(day) FROM yt_stats WHERE day <= date(?, ?))', day, `-${d} day`)) (prev[r.video_id] = prev[r.video_id] || {})[n] = r.views;
    for (const v of videos) { const p = prev[v.video_id] || {}; v.d7 = p.w == null ? null : v.views - p.w; v.d30 = p.m == null ? null : v.views - p.m; }
    const zero3 = []; // kênh có video nhưng 0 view mới trong ≥ 3 ngày (cần snapshot cũ ≥ 3 ngày – không đoán)
    for (const c of channels) {
      const now_ = videos.filter(v => v.channel_id === c.channel_id && !v.missing).reduce((a, v) => a + v.views, 0);
      const old = await one(db, "SELECT SUM(views) AS v, COUNT(*) AS n FROM yt_stats WHERE channel_id = ? AND day = (SELECT MAX(day) FROM yt_stats WHERE channel_id = ? AND day <= date(?, '-3 day'))", c.channel_id, c.channel_id, day);
      if (old && old.n > 0 && now_ - (+old.v || 0) === 0 && videos.some(v => v.channel_id === c.channel_id && !v.missing)) zero3.push(c.channel_id);
    }
    const qi = await quotaInfo(db), alerts = analyticsAlerts({ channels, videos, zero3, quota: qi });
    if (b.snapshot !== false) { try { await saveAlerts(db, alerts); } catch (e) { errors.push({ error: 'alerts' }); } }
    return { ok: true, day, zero3, alerts, scope: await getMeta(db, 'scope'), analytics: /yt-analytics/.test((await getMeta(db, 'scope')) || ''), channels, videos, errors, quota: qi };
  },
  /** shorts-archive.mjs: Drive files of these hard-deleted clips are in the trash and the recipe is gone → deleted = 3 (purged, kept as a tombstone). */
  async purged(db, b) { const ids = (Array.isArray(b.ids) ? b.ids : []).map(String).filter(x => CLIP.test(x)).slice(0, 200); for (const id of ids) await run(db, 'UPDATE clip_review SET deleted = 3, updated = ? WHERE clip = ? AND deleted = 2', Date.now(), id); return { ok: true, count: ids.length }; },
  async next(db, b, who, env) {
    if ((await modeOf(db, env)) !== 'api') return { items: [], quota: await quotaInfo(db), channel: null, mode: 'manual' }; // manual mode: owner uploads in Studio
    const ch = await channelRow(db); if (!ch) return { items: [], quota: await quotaInfo(db), channel: null };
    const rows = await all(db, "SELECT * FROM yt_queue WHERE status IN ('queued', 'failed', 'uploading')");
    const pick = pickNext(rows, await used(db), Date.now(), Math.min(Math.max(1, +b.max || 6), 30), await used(db, INS));
    const counts = Object.fromEntries((await all(db, 'SELECT status, COUNT(*) AS n FROM yt_queue GROUP BY status')).map(r => [r.status, +r.n]));
    return { items: pick.map(r => ({ id: r.clip, lesson: r.lesson, privacy: r.privacy, publish_at: r.publish_at, resume: !!(r.upload_url && Date.now() - r.session_at < SESSION_TTL) })), quota: await quotaInfo(db), channel: { title: ch.title }, counts };
  },
  /** Open (or resume) the resumable upload session → upload_url for CI. Quota is charged once per new session. */
  async session(db, b, who, env) {
    const row = await one(db, 'SELECT * FROM yt_queue WHERE clip = ?', String(b.id || ''));
    if (!row || !['queued', 'failed', 'uploading'].includes(row.status)) return { status: 409, error: 'not-approved' };
    if (row.upload_url && Date.now() - row.session_at < SESSION_TTL) return { upload_url: row.upload_url, resumed: true };
    if (uploadsLeft(await used(db), await used(db, INS)) < 1) return { status: 429, error: 'quota', quota: await quotaInfo(db) };
    const size = Math.floor(+((b.meta || {}).size) || 0); if (!(size > 0 && size < 256 * 1048576)) return { status: 400, error: 'bad-size' };
    const ch = await channelRow(db, row.channel_id || undefined); if (!ch) return { status: 412, error: 'not-connected' };
    const at = await accessToken(env, db, ch), res = videoResource(row, b.meta || {});
    const r = await gfetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', { method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Length': String(size), 'X-Upload-Content-Type': 'video/mp4' }, body: JSON.stringify(res) });
    await spend(db, QUOTA.insert, INS);
    const loc = r.headers.get('Location') || '';
    if (!r.ok || !/^https:\/\/www\.googleapis\.com\/upload\/youtube\/v3\/videos\?/.test(loc)) {
      const j = await r.json().catch(() => ({})), reason = ((((j.error || {}).errors) || [])[0] || {}).reason || String(r.status);
      await run(db, "UPDATE yt_queue SET status = 'failed', attempts = attempts + 1, err = ?, updated = ? WHERE clip = ?", 'session: ' + reason, Date.now(), row.clip);
      return { status: 502, error: 'session-failed', reason };
    }
    await run(db, "UPDATE yt_queue SET status = 'uploading', upload_url = ?, session_at = ?, updated = ?, title = ? WHERE clip = ?", loc, Date.now(), Date.now(), res.snippet.title, row.clip);
    return { upload_url: loc, privacy: res.status.privacyStatus, publish_at: res.status.publishAt || null };
  },
  /** CI finished the PUT: confirm the video on our channel, set the cover as custom thumbnail (if the channel allows), mark done. */
  async done(db, b, who, env) {
    const row = await one(db, 'SELECT * FROM yt_queue WHERE clip = ?', String(b.id || '')), vid = String(b.video_id || '');
    if (!row || !/^[A-Za-z0-9_-]{6,20}$/.test(vid)) return { status: 400, error: 'bad-input' };
    const ch = await channelRow(db, row.channel_id || undefined); if (!ch) return { status: 412, error: 'not-connected' };
    const at = await accessToken(env, db, ch);
    const v = await gfetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,status&id=${encodeURIComponent(vid)}`, { headers: { Authorization: 'Bearer ' + at } }); await spend(db, QUOTA.list);
    const it = ((await v.json().catch(() => ({}))).items || [])[0];
    if (!it || (it.snippet || {}).channelId !== ch.channel_id) return { status: 404, error: 'video-not-found' };
    let thumb = 0, note = null;
    const m = await manifest(env).catch(() => ({ items: [] })), c = ((m.items || []).find(x => x.id === row.clip) || {}).drive;
    if (c && c.cover && c.cover.fileId) {
      try {
        const img = await driveMedia(env, c.cover.driveId, c.cover.fileId);
        if (img.ok) {
          const t = await gfetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(vid)}&uploadType=media`, { method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'image/jpeg' }, body: await img.arrayBuffer() });
          await spend(db, QUOTA.thumb); thumb = t.ok ? 1 : 0; if (!t.ok) note = 'thumbnail ' + t.status + (t.status === 403 ? ' (verify the channel to allow custom thumbnails)' : '');
        }
      } catch (e) { note = 'thumbnail error'; }
    }
    await run(db, "UPDATE yt_queue SET status = 'done', video_id = ?, upload_url = NULL, updated = ?, thumb = ?, err = ? WHERE clip = ?", vid, Date.now(), thumb, note, row.clip);
    await run(db, 'UPDATE yt_channel SET last_ok = ? WHERE id = ?', Date.now(), ch.id);
    return { ok: true, video_id: vid, privacy: (it.status || {}).privacyStatus, thumb, note, quota: await quotaInfo(db) };
  },
  async sync(db, b, who, env) { return syncChannel(env, db, { pages: b.full ? 40 : 4 }); },
  /** Pack builder (scripts/video/yt-pack.mjs): clips waiting for a pack + packs of live clips to retire (Drive trash after 3 days on the web). */
  async packs(db, b, who, env) {
    const todo = await all(db, "SELECT p.clip AS id, q.lesson, pl.channel_id FROM yt_pack p JOIN yt_queue q ON q.clip = p.clip LEFT JOIN yt_plan pl ON pl.clip = p.clip WHERE q.status = 'manual' AND p.file_id IS NULL ORDER BY q.approved_at LIMIT 20");
    const eCfg = {}; for (const c of await all(db, "SELECT channel_id FROM yt_channel WHERE status = 'ok'")) { const x = (await chanCfg(db, c.channel_id)).cfg; if (x.role === 'embed') eCfg[c.channel_id] = x; }
    const cnt = {}; for (const r of await all(db, 'SELECT channel_id, COUNT(*) AS n FROM yt_plan WHERE channel_id IS NOT NULL GROUP BY channel_id')) cnt[r.channel_id] = { today: 0, total: r.n };
    for (const t of todo) { t.role = t.channel_id ? (await chanCfg(db, t.channel_id)).cfg.role : 'embed'; // manual path = unlisted → embed unless planned to a social channel
      if (!t.channel_id && Object.keys(eCfg).length > 1) { const pick = pickEmbed(eCfg, cnt, { id: t.id }); if (pick) { t.channel_id = pick; (cnt[pick] = cnt[pick] || { today: 0, total: 0 }).total++; await run(db, "INSERT INTO yt_plan (clip, channel_id, slot_ms, source, rule, why, updated) VALUES (?, ?, NULL, 'auto', -1, NULL, ?) ON CONFLICT(clip) DO NOTHING", t.id, Date.now()); } } }
    const retire = await all(db, "SELECT p.clip AS id, p.sha FROM yt_pack p JOIN yt_queue q ON q.clip = p.clip WHERE q.status = 'done' AND q.err IS NULL AND p.retired = 0 AND p.sha IS NOT NULL AND q.updated < ? LIMIT 20", Date.now() - 3 * 864e5);
    return { todo, retire, mode: await modeOf(db, env) };
  },
  async pack(db, b) {
    const id = String(b.id || ''); if (!CLIP.test(id)) return { status: 400, error: 'bad-input' };
    if (!(await one(db, 'SELECT clip FROM yt_pack WHERE clip = ?', id))) return { status: 404, error: 'not-found' };
    if (b.retired) { await run(db, 'UPDATE yt_pack SET retired = 1 WHERE clip = ?', id); return { ok: true }; }
    const fid = String(b.file_id || ''), did = String(b.drive_id || ''), sha = String(b.sha || '').toLowerCase();
    if (!/^[A-Za-z0-9_-]{10,120}$/.test(fid) || !/^\d{1,6}$/.test(did) || !/^[0-9a-f]{64}$/.test(sha)) return { status: 400, error: 'bad-input' };
    const tags = (Array.isArray(b.tags) ? b.tags : []).map(t => clean(t, 30)).filter(Boolean).slice(0, 30);
    await run(db, 'UPDATE yt_pack SET file_id = ?, drive_id = ?, sha = ?, bytes = ?, title = ?, description = ?, tags = ?, at = ?, retired = 0 WHERE clip = ?',
      fid, did, sha, Math.floor(+b.bytes || 0), clean(b.title, 100), clean(b.description, 5000), JSON.stringify(tags), Date.now(), id);
    return { ok: true };
  },
  async fail(db, b) {
    const row = await one(db, 'SELECT clip FROM yt_queue WHERE clip = ?', String(b.id || '')); if (!row) return { status: 404, error: 'not-found' };
    const expired = /404|410|expired/i.test(String(b.error || ''));
    await run(db, `UPDATE yt_queue SET status = 'failed', attempts = attempts + 1, err = ?, updated = ?${expired ? ', upload_url = NULL' : ''} WHERE clip = ?`, String(b.error || 'error').slice(0, 200), Date.now(), row.clip);
    return { ok: true };
  },
};
// 26/11: retime/wronglive là việc hàng loạt do CLI ký HMAC chạy (không có phiên admin) – cùng hàm với bản admin, vẫn qua WRITE + kiểm hạn mức.
CLI_OPS.retime = ADMIN_OPS.retime; CLI_OPS.wronglive = ADMIN_OPS.wronglive;
const DANGER = new Set(['disconnect']); // revoke + delete a channel → sign-in ≤ 15 min old (same rule as drive.js)
const WRITE = new Set(['connect', 'disconnect', 'setdefault', 'settings', 'approve', 'unqueue', 'session', 'done', 'fail', 'sync', 'link', 'pack', 'purged', 'fill', 'retime', 'wronglive', 'autoq', 'probe']);


export async function onRequestPost({ request, env }) {
  let text; try { text = await readText(request, 32768); } catch (e) { const f = bodyFail(e); return json(request, f.status, { error: f.error }); }
  let b; try { b = JSON.parse(text || '{}'); } catch (e) { return json(request, 400, { error: 'json' }); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return json(request, 400, { error: 'json' });
  const ip = request.headers.get('CF-Connecting-IP') || '?';
  let who, ops;
  if (request.headers.get('X-Drive-Sig')) {
    if (await limit('ytcli:' + ip, 60, 60)) return json(request, 429, { error: 'too-fast' });
    if (!(await cliVerify(env, request, text)) || !Object.hasOwn(CLI_OPS, b.op)) { await adminAudit(env, request, 'cli', 'youtube.denied', false); return json(request, 403, { error: 'forbidden' }); }
    who = { email: 'cli' }; ops = CLI_OPS;
  } else {
    const g = await adminGate(request, env, 'yt'); if (!g.who) return json(request, g.status, { error: g.error });
    who = g.who; ops = ADMIN_OPS;
    if (DANGER.has(b.op) && Date.now() / 1000 - (+who.auth_time || 0) > 900) { await adminAudit(env, request, who.email, 'youtube.' + b.op, false); return json(request, 401, { error: 'reauth', message: 'Sensitive action: sign out and sign in again, then retry.' }); }
  }
  const fn = Object.hasOwn(ops, b.op) ? ops[b.op] : null; if (!fn) return json(request, 400, { error: 'op' });
  { const gb = await guardBg(request, env, json); if (gb) return gb; } // cầu dao D1 (_d1guard.js): việc nền/quản trị dừng khi tài khoản đã đọc ≥ 50 % hạn mức
  if (!env.DB) return json(request, 412, { error: 'not-configured' });
  try {
    await setup(env.DB);
    const out = await fn(env.DB, b, who, env, request);
    const status = out.status || 200, cookie = out._cookie; delete out.status; delete out._cookie;
    if (WRITE.has(b.op)) await adminAudit(env, request, who.email, 'youtube.' + b.op, status < 400);
    return json(request, status, out, cookie ? { 'Set-Cookie': cookie } : {});
  } catch (e) {
    if (WRITE.has(b.op)) await adminAudit(env, request, who.email, 'youtube.' + b.op, false);
    if (isD1Limit(e)) return json(request, 429, D1_LIMIT_BODY); // D1 hết hạn mức ngày → 429 quota-guard (CI bỏ qua trung tính, mai chạy tiếp), không phải 500
    return json(request, e.status || 500, { error: e.code || 'error' }); // never forward raw Google errors
  }
}

// ---------- GET /api/youtube/callback ----------
/** Avatar URL from channels.list snippet – https on Google image hosts only. */
export const thumbOf = item => { const t = ((item.snippet || {}).thumbnails || {}), u = String((t.default || t.medium || {}).url || ''); return /^https:\/\/[a-z0-9.-]+\.(ggpht|googleusercontent|ytimg)\.com\//.test(u) ? u.slice(0, 300) : null; };
const back = q => new Response(null, { status: 302, headers: { Location: '/admin.html?yt=' + q + '#video', 'Cache-Control': 'no-store', 'Set-Cookie': 'lk_yt=; Path=/api/youtube; Max-Age=0; HttpOnly; Secure; SameSite=Lax' } });
const cookieOf = (req, k) => { const m = (req.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + k + '=([^;]+)')); return m ? m[1] : ''; };
export async function handleCallback(request, env) {
  const u = new URL(request.url), ip = request.headers.get('CF-Connecting-IP') || '?';
  let who = '?'; const fail = async q => { await adminAudit(env, request, who, 'youtube.callback.' + q, false).catch(() => {}); return back(q); }; // every failure is logged with its reason (owner saw only a 2 s toast)
  if (await limit('ytcb:' + ip, 20, 600)) return back('rate');
  if (!ready(env)) return back('not-configured');
  await setup(env.DB);
  const st = await verifyState(env, u.searchParams.get('state') || '');
  const admins = String(env.ADMIN_EMAILS || '').toLowerCase().split(/[,\s]+/).filter(Boolean), ck = cookieOf(request, 'lk_yt');
  if (st) who = st.e;
  if (!st || !admins.includes(st.e) || !ck || ck !== st.n) return fail('bad-state');
  try { await run(env.DB, 'INSERT INTO yt_nonce (n, at) VALUES (?, ?)', st.n, Date.now()); } catch (e) { return fail('replay'); }
  await run(env.DB, 'DELETE FROM yt_nonce WHERE at < ?', Date.now() - 86400e3).catch(() => {});
  if (u.searchParams.get('error') || !u.searchParams.get('code')) return fail('denied');
  try {
    const c = client(env);
    const r = await gfetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: u.searchParams.get('code'), client_id: c.id, client_secret: c.secret, redirect_uri: REDIRECT, grant_type: 'authorization_code' }) });
    const t = await r.json().catch(() => ({}));
    if (!r.ok || !t.access_token) return fail('error');
    const granted = String(t.scope || '').split(' '), mode = await modeOf(env.DB, env);
    if (!scopeFor(mode).split(' ').every(x => granted.includes(x))) return fail('scope'); // manual mode: youtube.readonly only
    if (!t.refresh_token) return fail('no-refresh');
    const ch = await gfetch('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', { headers: { Authorization: 'Bearer ' + t.access_token } });
    const cj = await ch.json().catch(() => ({})), item = (cj.items || [])[0];
    if (!ch.ok) return fail('api-' + String(((((cj.error || {}).errors || [])[0]) || {}).reason || ch.status).replace(/[^\w-]/g, '').slice(0, 30)); // e.g. api-accessNotConfigured = YouTube Data API off in the GCP project
    if (!item || !item.id) return fail('no-channel');
    const e = await encryptToken(env, t.refresh_token, item.id, 'youtube'), now = Date.now();
    await run(env.DB, `INSERT INTO yt_channel (channel_id, title, email, enc_token, iv, status, created, last_ok, by_who, thumb, scope) VALUES (?, ?, NULL, ?, ?, 'ok', ?, ?, ?, ?, ?)
      ON CONFLICT(channel_id) DO UPDATE SET title = excluded.title, thumb = excluded.thumb, enc_token = excluded.enc_token, iv = excluded.iv, status = 'ok', err = NULL, last_ok = excluded.last_ok, by_who = excluded.by_who, scope = excluded.scope`,
      item.id, String((item.snippet || {}).title || '').slice(0, 120), e.enc_token, e.iv, now, now, st.e, thumbOf(item), granted.join(' '));
    const dflt = await getMeta(env.DB, 'default_channel'); if (!dflt || !(await channelRow(env.DB, dflt))) await setMeta(env.DB, 'default_channel', item.id); // first channel becomes the target; later ones are picked in the admin
    await setMeta(env.DB, 'scope', granted.filter(x => /^https:\/\/www\.googleapis\.com\/auth\/youtube/.test(x)).join(' '));
    TOKS.delete(item.id);
    await adminAudit(env, request, st.e, 'youtube.callback', true);
    return back('ok');
  } catch (e) { const why = String((e && (e.code || e.name || e.message)) || 'x').replace(/[^\w.-]+/g, '_').slice(0, 40); await adminAudit(env, request, st.e, 'youtube.callback.exc.' + why, false).catch(() => {}); return back('error'); }
}
