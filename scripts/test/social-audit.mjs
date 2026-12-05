// Test máy gác đúng page · ngôn ngữ · giờ (functions/api/_social_audit.js, chủ 23/11). Chạy: node scripts/test/social-audit.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { auditPosts, postViolation, clipLang, purgeWrongLang, healChanCfg, dedupePlan, dedupeYt, auditDb } from '../../functions/api/_social_audit.js';
import { peakOk, peakSlot, zonedToMs, LANG_TZ, schedule, capCfg, normCfg } from '../../functions/api/_distribution.js';
import { slotAt, YT_SLOTS, MAIN_SLOTS } from '../../functions/api/youtube.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const T = 'Asia/Ho_Chi_Minh', at = (d, hm, tz = T) => zonedToMs(d, hm, tz);
ok(clipLang({ id: 't2_l1_ar_x' }) === 'ar' && clipLang({ id: 'x', lang: 'VI' }) === 'vi' && clipLang({ id: 'reel1' }) === 'en', 'clipLang: manifest > id t2_l1_<lang> > en');
ok(peakOk(at('2026-12-01', '12:10'), T) && peakOk(at('2026-12-01', '20:30'), T) && !peakOk(at('2026-12-01', '03:00'), T) && !peakOk(at('2026-12-01', '15:30'), T), 'peakOk: trưa + tối địa phương, 03:00 và 15:30 sai giờ');
ok(!peakOk(at('2026-12-01', '10:00', 'Europe/Berlin'), 'Europe/Berlin') && peakOk(at('2026-07-01', '19:40', 'Europe/Berlin'), 'Europe/Berlin'), 'peakOk theo giờ địa phương có DST (Berlin mùa hè)');
ok(postViolation({ lang: 'vi', tz: T }, { id: 't2_l1_de_a' }, at('2026-12-01', '19:40')).code === 'wrong-lang', 'clip de lên kênh vi → wrong-lang');
ok(postViolation({ lang: 'vi', tz: T }, { id: 't2_l1_vi_a' }, at('2026-12-01', '04:00')).code === 'off-peak', 'giờ 04:00 → off-peak');
ok(postViolation({ lang: 'vi', tz: T }, { id: 't2_l1_vi_a' }, at('2026-12-01', '19:40')) === null, 'đúng ngôn ngữ + giờ → sạch');
const now = at('2026-12-01', '00:00'), chans = new Map([['ch-vi', { platform: 'facebook_page', title: 'Lexkite - Học Tiếng Anh', cfg: { lang: 'vi', tz: T } }], ['ch-ja', { platform: 'youtube', title: 'Lexkite - 英語学習', cfg: { lang: 'ja', tz: 'Asia/Tokyo' } }]]);
const clips = new Map([['t2_l1_vi_a', { id: 't2_l1_vi_a', title: 'Nghĩa A' }], ['t2_l1_vi_b', { id: 't2_l1_vi_b', title: 'Nghĩa A' }], ['t2_l1_ja_a', { id: 't2_l1_ja_a' }]]);
const r = auditPosts({ now, chans, clips, posts: [
  { channel_id: 'ch-vi', clip: 't2_l1_vi_a', ms: at('2026-12-02', '19:40') }, { channel_id: 'ch-vi', clip: 't2_l1_vi_b', ms: at('2026-12-03', '19:40') },   // trùng tiêu đề
  { channel_id: 'ch-vi', clip: 't2_l1_ja_a', ms: at('2026-12-04', '19:40') },                                                                       // sai ngôn ngữ
  { channel_id: 'ch-ja', clip: 't2_l1_ja_a', ms: at('2026-12-02', '03:00', 'Asia/Tokyo') },                                                         // sai giờ
  { channel_id: 'ch-ja', clip: 't2_l1_ja_a', ms: at('2026-12-05', '12:00', 'Asia/Tokyo') }, { channel_id: 'ch-ja', clip: 't2_l1_ja_a', ms: at('2026-12-05', '19:00', 'Asia/Tokyo') }]  // 2 bài/ngày + cùng clip
});
ok(r.summary['dup-title'] === 1 && r.summary['wrong-lang'] === 1 && r.summary['off-peak'] === 1 && r.summary['over-day'] === 1 && r.summary['dup-clip'] >= 1, 'auditPosts bắt: trùng tiêu đề, sai ngôn ngữ, sai giờ, quá bài/ngày, trùng clip – ' + JSON.stringify(r.summary));
const bad = auditPosts({ now, chans: new Map([['x', { platform: 'facebook_page', title: 'Lexkite - 英語学習', cfg: { lang: 'vi', tz: 'America/New_York' } }]]), clips, posts: [] });
ok(bad.summary['map-lang'] === 1 && bad.summary['map-tz'] === 1, 'bảng map: tên kênh Nhật nhưng cấu hình vi + múi giờ NY → map-lang + map-tz');
ok(auditPosts({ now, chans, clips, posts: [{ channel_id: 'ch-vi', clip: 't2_l1_vi_a', ms: at('2026-12-02', '19:40') }] }).n_bad === 0, 'bài đúng → 0 lệch');
// bộ xếp lịch YouTube trực tiếp: MỌI ngôn ngữ × MỌI vị trí xoay × 30 ngày đều rơi vào giờ cao điểm địa phương (kể cả đổi giờ mùa hè), kênh chính cách ≥ 4 giờ
const now0 = Date.parse('2026-03-20T00:00:00Z');
for (const lang of Object.keys(LANG_TZ)) for (let rot = 0; rot < YT_SLOTS.length; rot++) for (let i = 0; i < 30; i++) { const ms = Date.parse(slotAt(i, 1, lang, now0, rot)); if (!peakOk(ms, LANG_TZ[lang], 0)) assert.fail(`slotAt ${lang} rot ${rot} #${i} ngoài giờ cao điểm ${new Date(ms).toISOString()}`); }
n++;
for (let rot = 0; rot < 6; rot++) { const a = [0, 1, 2].map(i => Date.parse(slotAt(i, 3, 'en', now0, rot))); ok(a.every(ms => peakOk(ms, LANG_TZ.en, 0)) && a[1] - a[0] >= 4 * 36e5 && a[2] - a[1] >= 4 * 36e5, 'kênh chính 3 bài/ngày: đúng giờ cao điểm, cách ≥ 4 giờ (rot ' + rot + ')'); }
ok(YT_SLOTS.length >= 6 && MAIN_SLOTS.length === 3, 'bảng slot đủ');
ok(new Set(Object.keys(LANG_TZ).map(l => slotAt(0, 1, l, now0, 0).slice(11, 16))).size > 8, 'giờ UTC khác nhau theo múi giờ thật (id/th/es không còn rơi về UTC)');
// schedule() với cấu hình CŨ lệch (page tiếng Việt múi NY, cửa sổ 09–21 h) → capCfg ép múi giờ thị trường + giờ cao điểm: mọi bài rơi đúng giờ địa phương
{ const cfg = capCfg(normCfg({ lang: 'vi', tz: 'America/New_York', windows: [{ from: '09:00', to: '21:00' }] })), r = schedule({ clips: Array.from({ length: 20 }, (_, i) => ({ id: 'c' + i, title: 'T' + i })), cfg, now: now0 });
  ok(cfg.tz === 'Asia/Ho_Chi_Minh' && r.slots.length === 20 && r.slots.every(x => peakOk(x.ms, cfg.tz)), 'schedule: cấu hình cũ lệch vẫn ra 20 bài đúng giờ cao điểm giờ Việt Nam'); }
// peakSlot: luôn trong giờ cao điểm, tránh bài đã có ≥ gap, mỗi kênh một giờ riêng
{ const tz = 'Asia/Tokyo', a = peakSlot('2026-12-01', tz, 'ch-a'), b = peakSlot('2026-12-01', tz, 'ch-b'), c = peakSlot('2026-12-01', tz, 'ch-a', [a], 4 * 36e5);
  ok(peakOk(a, tz, 0) && peakOk(b, tz, 0) && peakOk(c, tz, 0) && Math.abs(c - a) >= 4 * 36e5, 'peakSlot: trong giờ cao điểm + cách bài đã có ≥ 4 giờ'); ok(peakSlot('2026-12-01', tz, 'x', [zonedToMs('2026-12-01', '12:00', tz), zonedToMs('2026-12-01', '20:00', tz)], 24 * 36e5) === null, 'peakSlot: hết chỗ → null'); }
// cổng thật sự được nối vào đường đẩy bài / dời bài / xếp hàng YouTube / CI (không chỉ có hàm)
{ const au = fs.readFileSync('functions/api/_social_auto.js', 'utf8'), yt = fs.readFileSync('functions/api/youtube.js', 'utf8'), cv = fs.readFileSync('scripts/social/coverage.mjs', 'utf8');
  ok(/postViolation\(/.test(au) && /gate-wrong-lang/.test(au), 'đẩy bài: sai ngôn ngữ page bị chặn trước khi gọi GrabCast');
  ok(/peakOk\(ms, tz\)/.test(au) && /peakSlot\(/.test(au), 'rebalanceDays dời bài lệch giờ vào giờ cao điểm');
  ok(/peakSlot\(/.test(yt) && /retime/.test(yt), 'op fill dời hàng chờ YouTube lệch giờ');
  ok(/audit\(14\)/.test(cv) && /bad2/.test(cv), 'social-coverage chạy audit và đỏ khi còn lệch'); }
{ // purge: chỉ gỡ bài TƯƠNG LAI sai ngôn ngữ chưa lên nền tảng; bài đã đẩy/đã tải lên chỉ đếm
  const { DatabaseSync } = await import('node:sqlite'), sql = new DatabaseSync(':memory:');
  const db = { prepare: q => ({ bind: (...p) => ({ all: async () => ({ results: sql.prepare(q).all(...p) }), run: async () => sql.prepare(q).run(...p) }) }) };
  for (const q of ['CREATE TABLE yt_chan_cfg (channel_id TEXT, cfg TEXT)', 'CREATE TABLE dist_ext (channel_id TEXT, platform TEXT, title TEXT, status TEXT)', 'CREATE TABLE yt_channel (channel_id TEXT, title TEXT, status TEXT)', 'CREATE TABLE dist_social (clip TEXT, channel_id TEXT, platform TEXT, slot_ms INTEGER, source TEXT, rule INTEGER, state TEXT, post_id TEXT, err TEXT, updated INTEGER)', 'CREATE TABLE yt_plan (clip TEXT, channel_id TEXT, slot_ms INTEGER)', 'CREATE TABLE yt_queue (clip TEXT, channel_id TEXT, status TEXT, publish_at TEXT)']) sql.exec(q);
  const now = Date.parse('2026-12-01T00:00:00Z'), f = now + 864e5;
  sql.prepare("INSERT INTO dist_ext VALUES ('gc-facebook_page-1','facebook_page','Lexkite.com','ok'), ('gc-facebook_page-2','facebook_page','Lexkite - Học Tiếng Anh','ok')").run();
  sql.prepare("INSERT INTO yt_chan_cfg VALUES ('gc-facebook_page-1','{\"lang\":\"en\"}'), ('gc-facebook_page-2','{\"lang\":\"vi\"}')").run();
  const ins = sql.prepare('INSERT INTO dist_social (clip, channel_id, platform, slot_ms, state) VALUES (?, ?, ?, ?, ?)');
  ins.run('a', 'gc-facebook_page-1', 'facebook_page', f, 'planned'); ins.run('b', 'gc-facebook_page-1', 'facebook_page', f, 'planned'); ins.run('c', 'gc-facebook_page-1', 'facebook_page', f, 'pushed'); ins.run('d', 'gc-facebook_page-2', 'facebook_page', f, 'planned');
  const clips = [{ id: 'a', lang: 'ja' }, { id: 'b', lang: 'en' }, { id: 'c', lang: 'de' }, { id: 'd', lang: 'vi' }];
  const dry = await purgeWrongLang(db, clips, now, false); ok(dry.cancelled_social === 1 && dry.kept_pushed === 1 && !dry.apply && sql.prepare("SELECT COUNT(*) n FROM dist_social WHERE state = 'planned'").get().n === 3, 'purge dry-run: đếm, không ghi');
  const run = await purgeWrongLang(db, clips, now, true), st = Object.fromEntries(sql.prepare('SELECT clip, state FROM dist_social').all().map(r => [r.clip, r.state]));
  ok(run.cancelled_social === 1 && st.a === 'skipped' && st.b === 'planned' && st.c === 'pushed' && st.d === 'planned' && run.by_lang['ja→en'] === 1, 'purge: gỡ clip ja khỏi page EN; giữ en/vi đúng ngôn ngữ và bài đã đẩy'); }
// audit không đếm bài đã gỡ khỏi lịch (state 'skipped' do purge/rebalance) – tránh báo lệch ảo sau purge
ok(/state NOT IN \('failed', 'cancelled', 'skipped'\)/.test(fs.readFileSync('functions/api/_social_audit.js', 'utf8')), "auditDb bỏ bài state 'skipped' (đã gỡ khỏi lịch)");
{ const xa = auditPosts({ now, chans: new Map([['a', { platform: 'youtube', title: 'Lexkite English', cfg: { lang: 'en', tz: 'America/New_York' } }], ['b', { platform: 'youtube', title: 'Lexkite app', cfg: { lang: 'en', tz: 'America/New_York' } }], ['c', { platform: 'tiktok', title: 'Lexkite', cfg: { lang: 'en', tz: 'America/New_York' } }]]), clips: new Map(), posts: [{ channel_id: 'a', clip: 'x1', ms: at('2026-12-02', '19:40') }, { channel_id: 'b', clip: 'x1', ms: at('2026-12-03', '19:40') }, { channel_id: 'c', clip: 'x1', ms: at('2026-12-02', '19:40') }] });
  ok(xa.xchan_n === 1 && xa.xchan[0].platform === 'youtube' && xa.xchan[0].channels === 2 && !xa.summary['dup-clip'], 'đo trùng chéo kênh: cùng clip 2 kênh cùng nền tảng (khác nền tảng thì không) – chỉ báo, không vào n_bad'); }
{ // dedupe: yt_plan trùng clip / trùng ngày với hàng tải yt_queue → xoá dòng kế hoạch (hàng tải thắng), không đụng dòng hợp lệ
  const { DatabaseSync } = await import('node:sqlite'), sql = new DatabaseSync(':memory:');
  const db = { prepare: q => ({ bind: (...p) => ({ all: async () => ({ results: sql.prepare(q).all(...p) }), run: async () => sql.prepare(q).run(...p) }) }) };
  for (const q of ['CREATE TABLE yt_chan_cfg (channel_id TEXT, cfg TEXT)', 'CREATE TABLE yt_queue (clip TEXT, channel_id TEXT, status TEXT, publish_at TEXT)', 'CREATE TABLE yt_plan (clip TEXT, channel_id TEXT, slot_ms INTEGER, source TEXT)']) sql.exec(q);
  const nowD = Date.parse('2026-12-01T00:00:00Z'), d1 = nowD + 864e5, d2 = nowD + 2 * 864e5;
  sql.prepare("INSERT INTO yt_queue VALUES ('a','UC1','queued',?), ('b','UC1','done',?)").run(new Date(d1 + 17 * 36e5).toISOString(), new Date(d2 + 17 * 36e5).toISOString());
  const pl = sql.prepare("INSERT INTO yt_plan VALUES (?, 'UC1', ?, ?)"); pl.run('a', d2 + 18 * 36e5, 'auto'); pl.run('c', d1 + 20 * 36e5, 'auto'); pl.run('d', nowD + 3 * 864e5 + 18 * 36e5, 'auto'); pl.run('e', d1 + 19 * 36e5, 'manual');
  const dry = await dedupePlan(db, nowD, false); ok(dry.dup_clip === 1 && dry.over_day === 1 && dry.removed === 2 && sql.prepare('SELECT COUNT(*) n FROM yt_plan').get().n === 4, 'dedupe dry-run: 1 trùng clip + 1 trùng ngày, không ghi');
  await dedupePlan(db, nowD, true); ok(JSON.stringify(sql.prepare('SELECT clip FROM yt_plan ORDER BY clip').all().map(r => r.clip)) === '["d","e"]', 'dedupe apply: giữ dòng hợp lệ + dòng thủ công, xoá 2 dòng trùng'); }
{ // heal: cấu hình kênh LƯU đúng ngôn ngữ + múi giờ thị trường (map-tz), giữ các trường khác
  const { DatabaseSync } = await import('node:sqlite'), sql = new DatabaseSync(':memory:');
  const db = { prepare: q => ({ bind: (...p) => ({ all: async () => ({ results: sql.prepare(q).all(...p) }), run: async () => sql.prepare(q).run(...p) }) }) };
  for (const q of ['CREATE TABLE yt_chan_cfg (channel_id TEXT PRIMARY KEY, cfg TEXT, paused_reason TEXT, updated INTEGER)', 'CREATE TABLE dist_ext (channel_id TEXT, platform TEXT, title TEXT, status TEXT)', 'CREATE TABLE yt_channel (channel_id TEXT, title TEXT, status TEXT)']) sql.exec(q);
  sql.prepare("INSERT INTO dist_ext VALUES ('gc-facebook_page-1','facebook_page','Lexkite.com','ok'), ('gc-youtube-27','youtube','Lexkite – Học Tiếng Anh','ok')").run();
  sql.prepare("INSERT INTO yt_channel VALUES ('UCzh','Lexkite – 学英语','ok')").run();
  sql.prepare("INSERT INTO yt_chan_cfg VALUES ('UCzh','{\"lang\":\"zh\",\"tz\":\"Asia/Taipei\",\"active\":0}','x',1)").run();
  const d0 = await healChanCfg(db, false); ok(d0.fixed === 3 && !d0.apply && sql.prepare('SELECT COUNT(*) n FROM yt_chan_cfg').get().n === 1, 'heal dry-run: đếm 3 kênh lệch (trống ×2 + Taipei), không ghi');
  const d1 = await healChanCfg(db, true), c = id => JSON.parse(sql.prepare('SELECT cfg FROM yt_chan_cfg WHERE channel_id = ?').get(id).cfg);
  ok(d1.fixed === 3 && c('UCzh').tz === 'Asia/Shanghai' && c('UCzh').active === 0 && c('gc-youtube-27').tz === 'Asia/Ho_Chi_Minh' && c('gc-youtube-27').lang === 'vi' && c('gc-facebook_page-1').tz === 'America/New_York', 'heal apply: tz = múi giờ thị trường, lang theo tên kênh, giữ active=0');
  ok((await healChanCfg(db, true)).fixed === 0 && d1.relang.length === 0, 'heal chạy lại → 0 (idempotent)');
  sql.prepare("INSERT INTO dist_ext VALUES ('gc-youtube-39','youtube','Lexkite – تعلّم الإنجليزية','ok')").run(); sql.prepare("INSERT INTO yt_chan_cfg VALUES ('gc-youtube-39','{\"lang\":\"en\"}','',1)").run();
  const d2 = await healChanCfg(db, true); ok(d2.relang.join() === 'gc-youtube-39' && c('gc-youtube-39').lang === 'ar', 'heal: kênh Ả Rập lưu en → ar, báo relang để gỡ bài cũ');
  for (const q of ['CREATE TABLE dist_social (clip TEXT, channel_id TEXT, slot_ms INTEGER, state TEXT, err TEXT, updated INTEGER)', 'CREATE TABLE yt_plan (clip TEXT, channel_id TEXT, slot_ms INTEGER)', 'CREATE TABLE yt_queue (clip TEXT, channel_id TEXT, status TEXT, publish_at TEXT)']) sql.exec(q);
  sql.prepare("INSERT INTO dist_social VALUES ('reel-en','gc-youtube-39',?,'planned',NULL,0), ('reel-en','gc-youtube-27',?,'planned',NULL,0)").run(Date.now() + 36e5, Date.now() + 36e5);
  const pg = await purgeWrongLang(db, [], Date.now(), true, new Set(d2.relang)); ok(pg.cancelled_social === 1 && sql.prepare("SELECT state FROM dist_social WHERE channel_id = 'gc-youtube-27'").get().state === 'planned', 'purge only: chỉ đụng kênh vừa đổi ngôn ngữ'); }
{ const ch = (id, plat, title) => [id, { platform: plat, title, cfg: { lang: 'en', tz: 'America/New_York' } }], xa = auditPosts({ now, chans: new Map([ch('UC1', 'youtube', 'Lexkite English'), ch('gc-youtube-25', 'youtube', 'Lexkite English'), ch('UC2', 'youtube', 'Lexkite app')]), clips: new Map(), posts: [{ channel_id: 'UC1', clip: 'y1', ms: at('2026-12-02', '19:40') }, { channel_id: 'gc-youtube-25', clip: 'y1', ms: at('2026-12-02', '19:40') }, { channel_id: 'UC1', clip: 'y2', ms: at('2026-12-02', '19:40') }, { channel_id: 'UC2', clip: 'y2', ms: at('2026-12-03', '19:40') }] });
  ok(xa.xchan_n === 1 && xa.xchan[0].clip === 'y2', 'trùng chéo kênh gộp bí danh: UC… và gc-youtube-N cùng tên = MỘT kênh thật (y1 không tính), y2 trên 2 kênh thật (tính)'); }
// 03/12: reup YouTube (cine-news-library/living-room/supermarket trên 2–3 kênh) – giữ 1 bản: đã tải lên > đã gửi GrabCast > queued > kế hoạch > planned sớm nhất; chỉ gỡ bản TƯƠNG LAI
{ const { DatabaseSync } = await import('node:sqlite'), sql = new DatabaseSync(':memory:'), db = { prepare: q => { const st = sql.prepare(q); return { bind: (...p) => ({ all: async () => ({ results: st.all(...p) }), run: async () => st.run(...p), first: async () => st.get(...p) }) }; } };
  sql.exec("CREATE TABLE dist_social (clip TEXT, channel_id TEXT, platform TEXT, slot_ms INTEGER, source TEXT, rule INTEGER, state TEXT, err TEXT, updated INTEGER, PRIMARY KEY (clip, channel_id)); CREATE TABLE yt_plan (clip TEXT PRIMARY KEY, channel_id TEXT, slot_ms INTEGER, source TEXT); CREATE TABLE yt_queue (clip TEXT PRIMARY KEY, channel_id TEXT, status TEXT, video_id TEXT, publish_at TEXT)");
  const nowY = Date.parse('2026-12-03T12:00:00Z'), H = 36e5, ds = sql.prepare("INSERT INTO dist_social (clip, channel_id, platform, slot_ms, source, rule, state, updated) VALUES (?, ?, 'youtube', ?, 'auto', 0, ?, 1)");
  sql.prepare("INSERT INTO yt_queue VALUES ('lib', 'UCen', 'done', 'kGBZ2WISKwM', '2026-11-28T17:12:00.000Z')").run(); ds.run('lib', 'gc-youtube-25', nowY + 72 * H, 'planned'); ds.run('lib', 'gc-youtube-26', nowY + 48 * H, 'planned');
  ds.run('sup', 'gc-youtube-25', nowY + 10 * H, 'pushed'); ds.run('sup', 'gc-youtube-26', nowY + 5 * H, 'planned'); ds.run('sup', 'gc-youtube-30', nowY + 5 * 60e3, 'planned');   // bản đã gửi GrabCast thắng; bản sắp tới < 15 phút không đụng
  ds.run('ok1', 'gc-youtube-25', nowY + 24 * H, 'planned'); sql.prepare("INSERT INTO yt_plan VALUES ('ok1', 'gc-youtube-25', ?, 'auto')").run(nowY + 24 * H);   // cùng kênh = một bài, không phải reup
  ds.run('pl', 'gc-youtube-26', nowY + 30 * H, 'planned'); sql.prepare("INSERT INTO yt_plan VALUES ('pl', 'UCen', ?, 'auto')").run(nowY + 20 * H);
  const dry = await dedupeYt(db, nowY, false); ok(dry.clips === 3 && dry.cancelled_social === 4 && dry.removed_plan === 0 && dry.kept_live === 1 && sql.prepare("SELECT COUNT(*) n FROM dist_social WHERE state = 'skipped'").get().n === 0, `reup dry-run: 3 clip, 4 bài tương lai sẽ gỡ, 1 bản không gỡ được, không ghi (${JSON.stringify(dry)})`);
  await dedupeYt(db, nowY, true); const st = (c, ch) => sql.prepare('SELECT state, err FROM dist_social WHERE clip = ? AND channel_id = ?').get(c, ch);
  ok(st('lib', 'gc-youtube-25').err === 'reup-yt' && st('lib', 'gc-youtube-26').state === 'skipped' && st('sup', 'gc-youtube-25').state === 'pushed' && st('sup', 'gc-youtube-26').state === 'skipped' && st('sup', 'gc-youtube-30').state === 'planned' && st('ok1', 'gc-youtube-25').state === 'planned' && st('pl', 'gc-youtube-26').state === 'skipped' && sql.prepare("SELECT COUNT(*) n FROM yt_plan WHERE clip = 'pl'").get().n === 1, 'reup apply: giữ bản đã tải/gửi/kế hoạch, gỡ bản GrabCast YouTube tương lai, cùng kênh không tính');
  ok((await dedupeYt(db, nowY, true)).cancelled_social === 0, 'reup chạy lại → 0 (idempotent)'); }
{ // yt_plan + yt_queue cùng kênh cùng clip = một bài (không phải dup-clip); hai bài thật (dist_social + kế hoạch khác clip cùng tiêu đề) vẫn bị bắt
  const { DatabaseSync } = await import('node:sqlite'); const sql = new DatabaseSync(':memory:');
  sql.exec('CREATE TABLE yt_chan_cfg (channel_id TEXT, cfg TEXT); CREATE TABLE dist_ext (channel_id TEXT, platform TEXT, title TEXT, status TEXT); CREATE TABLE yt_channel (channel_id TEXT, title TEXT, status TEXT); CREATE TABLE dist_social (clip TEXT, channel_id TEXT, slot_ms INTEGER, state TEXT); CREATE TABLE yt_plan (clip TEXT, channel_id TEXT, slot_ms INTEGER); CREATE TABLE yt_queue (clip TEXT, channel_id TEXT, publish_at TEXT, status TEXT)');
  const db = { prepare: q => ({ bind: (...p) => ({ all: async () => ({ results: sql.prepare(q).all(...p) }) }) }) }, t = Date.parse('2026-12-05T22:00:00Z');
  sql.prepare("INSERT INTO yt_channel VALUES ('UC1', 'Lexkite English', 'ok')").run();
  sql.prepare("INSERT INTO yt_queue VALUES ('a', 'UC1', ?, 'queued')").run(new Date(t).toISOString()); sql.prepare("INSERT INTO yt_plan VALUES ('a', 'UC1', ?)").run(t);
  const one = await auditDb(db, [{ id: 'a', title: 'A' }, { id: 'b', title: 'A' }], t - 864e5);
  ok(one.posts === 1 && !one.summary['dup-clip'] && !one.summary['dup-title'] && !one.summary['over-day'], `kế hoạch + hàng tải = một bài (${JSON.stringify(one.summary)})`);
  sql.prepare("INSERT INTO yt_plan VALUES ('b', 'UC1', ?)").run(t + 36e5);
  const two = await auditDb(db, [{ id: 'a', title: 'A' }, { id: 'b', title: 'A' }], t - 864e5); ok(two.posts === 2 && two.summary['dup-title'] === 1, 'bài thứ hai thật vẫn bị bắt'); }
console.log(`✓ social-audit: ${n} kiểm`);
