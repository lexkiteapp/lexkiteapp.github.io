// Lấp lịch YouTube trực tiếp (functions/api/youtube.js op fill + fillPick, scripts/social/yt-fill.mjs): clip đúng ngôn ngữ, đạt QC, không bị giữ, chưa dùng; nối dây workflow + HMAC.
// Chạy: node scripts/test/yt-fill.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fillPick, videoResource, PRIVACY, QUOTA, SCOPE, scopeFor, canManage, retimePlan } from '../../functions/api/youtube.js';
import { peakOk, localDate } from '../../functions/api/_distribution.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const it = (id, lang, o = {}) => ({ id, lang, title: 't ' + id, qa: { status: 'pass' }, drive: { video: { fileId: 'f' } }, ...o });
const items = [it('de-aaa', 'de'), it('de-bbb', 'de'), it('de-rej', 'de', { rejected: true }), it('de-qa', 'de', { qa: { status: 'fail' } }), it('de-pause', 'de', { paused: true }), it('de-notitle', 'de', { title: '' }), it('de-nomaster', 'de', { drive: null }), it('de-retired', 'de', { drive: { video: { retired: true } } }), it('vi-aaa', 'vi'), it('en-aaa', undefined), it('de-held', 'de'), it('de-used', 'de'), it('bad id!', 'de')];
const held = new Map([['de-held', { state: 'rejected', deleted: 0 }], ['de-del', { deleted: 1 }]]), taken = new Set(['de-used']);
const de = fillPick(items, 'de', taken, held, 30).map(x => x.id);
ok(de.join() === 'de-aaa,de-bbb', 'chỉ clip tiếng Đức đạt QC, chưa bị loại/giữ/xoá/dùng, có tiêu đề, id hợp lệ: ' + de);
ok(fillPick(items, 'vi', taken, held, 30).length === 1 && fillPick(items, 'en', taken, held, 30)[0].id === 'en-aaa', 'clip không ghi lang tính là en; không lẫn ngôn ngữ');
ok(fillPick(items, 'de', taken, held, 1).length === 1 && fillPick(items, 'de', taken, held, 0).length === 0 && fillPick(items, 'ja', taken, held, 30).length === 0, 'cắt theo số còn thiếu; không có clip bản ngữ → rỗng (không mượn ngôn ngữ khác)');
const yt = fs.readFileSync('functions/api/youtube.js', 'utf8'), wf = fs.readFileSync('.github/workflows/social-coverage.yml', 'utf8'), sc = fs.readFileSync('scripts/social/yt-fill.mjs', 'utf8');
ok(/await db\.batch\(ins\)/.test(yt) && !/CLI_OPS\.autoq\(db, \{ items: pick/.test(yt), 'fill ghi cả kênh bằng 1 lượt db.batch (không gọi autoq từng clip – quá 120 s)');
ok(/covered = new Set\(\)/.test(yt) && /movable\.push\(r\.clip\)/.test(yt) && /open\[k\]\.pa/.test(yt) && !/slotAt\(\(have/.test(yt), 'fill xếp theo NGÀY trống thật trong cửa sổ + dời hàng queued ngoài cửa sổ/trùng ngày vào ngày trống (không đếm hàng)');
ok(/async fill\(db, b, who, env\)/.test(yt.slice(yt.indexOf('const CLI_OPS'))), 'op fill nằm trong CLI_OPS (chỉ CI có chữ ký HMAC)');
ok(/yt-fill\.mjs/.test(wf) && wf.indexOf('yt-fill.mjs') < wf.indexOf('coverage.mjs'), 'workflow lấp lịch trước khi máy gác đo');
ok(/driveSign/.test(sc) && /op: 'fill'/.test(sc), 'yt-fill ký HMAC và gọi op fill');
ok(/status IN \('queued','uploading','done'\) AND publish_at > \?", ch\.channel_id/.test(yt), 'autoq đếm cả bài đã upload (done) còn hẹn giờ để không trùng ngày');
// probe: 'public' chỉ cho đường tải (videoResource); duyệt/autoq vẫn chỉ private|unlisted
ok(!PRIVACY.includes('public') && videoResource({ clip: 'x', privacy: 'public' }, {}).status.privacyStatus === 'private', "duyệt chỉ private|unlisted; hàng 'public' không do probe tạo bị ép private");
const vr = videoResource({ clip: 'en-aaa', privacy: 'public', approved_by: 'probe', publish_at: new Date(Date.now() + 864e5).toISOString(), title: 't' }, {}), vp = videoResource({ clip: 'en-aaa', privacy: 'private', publish_at: new Date(Date.now() + 864e5).toISOString(), title: 't' }, {});
ok(vr.status.privacyStatus === 'public' && !vr.status.publishAt && vp.status.privacyStatus === 'private' && vp.status.publishAt, 'public tải ngay không publishAt; private giữ publishAt');
ok(videoResource({ clip: 'x', privacy: 'bogus' }, {}).status.privacyStatus === 'private', 'giá trị lạ → private');
ok(/async probe\(db, b, who, env\)/.test(yt) && /async probe_status/.test(yt) && /yt-probe\.mjs/.test(wf) && /driveSign/.test(fs.readFileSync('scripts/social/yt-probe.mjs', 'utf8')), 'op probe + probe_status trong CLI_OPS, workflow gọi yt-probe');
// uploader: clip không có kịch bản cine-news vẫn tải được (metadata từ manifest), thiếu tiêu đề thì nêu lý do
import { pickNext } from '../../functions/api/youtube.js';
{ const now = Date.now(), iso = d => new Date(now + d * 864e5).toISOString(), rows = [{ clip: 'far', status: 'queued', publish_at: iso(20), approved_at: 1 }, { clip: 'tomorrow', status: 'queued', publish_at: iso(1), approved_at: 9 }, { clip: 'probe', status: 'queued', publish_at: null, approved_at: 1 }, { clip: 'day2', status: 'queued', publish_at: iso(2), approved_at: 5 }, { clip: 'old', status: 'queued', approved_at: 3 }];
  ok(pickNext(rows, 0, now, 30).map(r => r.clip).join() === 'probe,old,tomorrow,day2,far', 'pickNext: không hẹn giờ (probe/tải ngay) trước, rồi hẹn giờ gần nhất trước (bài ngày mai không đứng sau bài 3 tuần nữa)'); }
const { metaFromItem } = await import('../video/yt-upload.mjs');
const mi = metaFromItem({ id: 't2-l1-de-since', lang: 'de', point: 'since', publish: { title: 'Since oder for?', value: 'Seit = since.', keyword: 'since', hashtags: ['#learnenglish', 'Deutsch'] }, link: 'https://lexkite.com/de/' });
ok(mi && mi.title === 'Since oder for?' && mi.lang === 'de' && /#shorts/.test(mi.description) && /#learnenglish/.test(mi.description) && /lexkite\.com\/de\//.test(mi.description) && /AI-generated/.test(mi.description) && mi.tags[0] === 'since', 'metaFromItem: tiêu đề/mô tả/hashtag/ngôn ngữ từ publish của manifest');
ok(mi.description.includes('https://lexkite.com/api/go/yt/bio?l=de'), 'metaFromItem: link kênh → /api/go/yt/bio?l=<lang> (đếm click, đích /go/<lang>/ + UTM)');
ok(metaFromItem({ id: 'x' }) === null && metaFromItem({ id: 'x', title: 'Só título' }).title === 'Só título', 'không có tiêu đề → null (uploader nêu lý do), có it.title thì dùng');
const ytsrc = fs.readFileSync('scripts/video/yt-upload.mjs', 'utf8');
ok(/Hàng đợi tải trống/.test(ytsrc) && /bỏ qua \$\{q\.id\}/.test(ytsrc), 'uploader in lý do khi hàng đợi trống / bỏ qua từng clip (không im 0)');
ok(videoResource({ clip: 'x', privacy: 'private' }, { lang: 'de' }).snippet.defaultLanguage === 'de' && videoResource({ clip: 'x', privacy: 'private' }, { lang: 'zz!' }).snippet.defaultLanguage === 'en', 'ngôn ngữ video theo clip, giá trị lạ → en');
ok(/approved_by = 'probe', approved_at = 1/.test(yt), 'probe có approved_at nhỏ nhất → được tải trước hàng fill');
{ const wl = yt.slice(yt.indexOf('async wronglive(')), body2 = wl.slice(0, wl.indexOf('async sync('));
  ok(/clipLang\(items\.get\(r\.clip\)/.test(body2) && /cfg\.lang/.test(body2) && /status = 'done'/.test(body2), 'wronglive: video đã lên mà clip khác ngôn ngữ kênh');
  ok(/privacyStatus: 'private'/.test(body2) && !/privateStatus: 'public'|deleteVideo|method: 'DELETE'/.test(body2) && /wrong-lang-hidden/.test(body2) && /apply = b\.apply === true/.test(body2), 'wronglive: chỉ chuyển PRIVATE (không xoá), ghi sổ, mặc định chỉ liệt kê'); }
{ const rt = yt.slice(yt.indexOf('async retime(')); const body = rt.slice(0, rt.indexOf('async sync('));
  ok(/'uploading', 'done'/.test(body) && /retimePlan\(/.test(body) && /peakOk\(x\.ms, tz\)/.test(String(retimePlan)) && /peakSlot\(/.test(String(retimePlan)), 'retime: chỉ hàng đã tải lên có giờ lệch giờ cao điểm → xếp lại vào giờ cao điểm thị trường');
  ok(/cur\.privacyStatus !== 'private'/.test(body) && /not-scheduled/.test(body) && /\.\.\.cur, privacyStatus: 'private', publishAt: to/.test(body), 'retime: chỉ video còn private + publishAt tương lai, giữ nguyên các trường status khác (không công khai)');
  ok(/QUOTA\.update \+ QUOTA\.reserve/.test(body) && /apply = b\.apply === true/.test(body) && /'retime'/.test(yt) && QUOTA.update === 50, 'retime: đếm hạn mức 50/lần + chừa dự trữ, mặc định chỉ liệt kê (apply mới ghi), nằm trong WRITE (ký HMAC)'); }
ok(/CLI_OPS\.retime = ADMIN_OPS\.retime; CLI_OPS\.wronglive = ADMIN_OPS\.wronglive/.test(yt), 'retime/wronglive gọi được bằng CLI ký HMAC (không chỉ phiên admin)');
ok(/youtube\.force-ssl/.test(SCOPE) && /youtube\.upload/.test(SCOPE) && /youtube\.readonly/.test(SCOPE) && scopeFor('api') === SCOPE && !/force-ssl/.test(scopeFor('manual')), 'mode api xin thêm youtube.force-ssl (giữ upload + readonly); manual vẫn chỉ readonly');
ok(canManage({ scope: SCOPE }) && canManage({ scope: 'https://www.googleapis.com/auth/youtube' }) && !canManage({ scope: 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly' }) && !canManage({ scope: null }) && !canManage(null), 'canManage: chỉ kênh có force-ssl (hoặc youtube) mới sửa được video; kênh quyền cũ/không ghi scope → false');
{ const body3 = yt.slice(yt.indexOf('async wronglive(')); ok((body3.match(/!canManage\(ch\)\) \{ out\.skipped\.push\(\{ clip: r\.clip, channel_id: r\.channel_id, why: 'old-scope'/g) || []).length === 2 && yt.indexOf("why: 'old-scope'") < yt.indexOf('gfetch(`https://www.googleapis.com/youtube/v3/videos?part=status&id='), 'retime + wronglive: kênh quyền cũ → bỏ qua, ghi lý do old-scope TRƯỚC khi gọi API (không đốt hạn mức)'); }
ok(/scope = excluded\.scope/.test(yt) && /ALTER TABLE yt_channel ADD COLUMN scope/.test(yt) && /manage: canManage/.test(yt), 'nối kênh lưu scope theo kênh; admin nhận cờ manage');
const av = fs.readFileSync(new URL('../../web/js/admin-video.js', import.meta.url), 'utf8');
ok(/x\.manage === false/.test(av) && /V\('Quyền cũ'\)/.test(av) && /V\('Nối lại'\)/.test(av) && /'Nối lại': 'Reconnect'/.test(av), 'admin: kênh quyền cũ hiện huy hiệu + nút Nối lại (data-connect), có bản EN');
ok((yt.match(/need_scope = 'youtube\.force-ssl/g) || []).length === 2, 'retime/wronglive: 403 từ videos.update (thiếu scope) → dừng ngay, không đốt hạn mức');
// 03/12 retime: 2 video ko cùng ngày Seoul lúc 02:09 + 08:01 (giờ New York cũ) → cả hai vào giờ cao điểm Seoul, KHÁC ngày (kênh bản ngữ 1/ngày), không trùng phút; video đúng giờ giữ nguyên
{ const tz = 'Asia/Seoul', now = Date.parse('2026-12-03T12:00:00Z'), row = (clip, iso) => ({ clip, publish_at: iso });
  const list = [row('ko-tohome', '2026-12-05T17:09:00.000Z'), row('ko-mistake', '2026-12-05T23:01:00.000Z'), row('ko-good', '2026-12-08T11:00:00.000Z')], sk = [];
  const plan = retimePlan(list, { tz, lang: 'ko', daily_cap: 2, now, ch: 'UCko', skipped: sk }), days = plan.map(p => localDate(p.np, tz));
  ok(plan.length === 2 && plan.every(p => peakOk(p.np, tz, 0)) && new Set(days).size === 2 && !days.includes(localDate(Date.parse('2026-12-08T11:00:00Z'), tz)) && !sk.length, `retime: lệch giờ → giờ cao điểm địa phương, mỗi ngày 1 video (${days})`);
  const en = retimePlan([row('a', '2026-12-05T07:00:00.000Z'), row('b', '2026-12-05T08:00:00.000Z')], { tz: 'America/New_York', lang: 'en', daily_cap: 2, now, ch: 'UCen' });
  ok(en.length === 2 && Math.abs(en[0].np - en[1].np) >= 4 * 36e5 && en.every(p => peakOk(p.np, 'America/New_York', 0)), 'retime kênh chính: ≤ 2/ngày, cách ≥ 4 giờ, giờ cao điểm');
  ok(!retimePlan([row('x', '2026-12-05T11:00:00.000Z')], { tz, lang: 'ko', now, ch: 'UCko' }).length, 'video đã đúng giờ → không đổi'); }
console.log(`✓ yt-fill: ${n} kiểm`);
