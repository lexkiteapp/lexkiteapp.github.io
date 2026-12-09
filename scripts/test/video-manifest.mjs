// CU2: soát lô manifest video + gỡ xuất bản / khôi phục (scripts/video/web-manifest.mjs, hàm thuần ở scripts/lib/video-web.mjs).
//   node scripts/test/video-manifest.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { MANIFEST, RETIRED, readJSON, checkBatch, applyBatch, unpublishItem, restoreItem, stringifyManifest, BATCH_MAX_FIRST, MANIFEST_MAX } from '../lib/video-web.mjs';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.error('✗ ' + m); } };
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), CLI = path.join(ROOT, 'scripts/video/web-manifest.mjs');

const cur = readJSON(MANIFEST); ok(cur && cur.items.length, `${MANIFEST} đọc được`);
const mk = (n, o = {}) => { const h = (n.toString(16) + 'abcdef').slice(0, 6); const id = `news_bank_three_${h}`, d = `https://media.lexkite.com/video/${id}/`;
  return { id, slug: `at-the-bank-${h}`, title: 'At the bank', template: 'three', series: 'MONEY ENGLISH', point: 'bank', tags: { lex: ['withdraw#v'], words: ['withdraw'], grammar: [], situation: 'bank', cefr: 'B1', exam: '', skill: 'speaking' },
    duration: 21.7, src: d + 'v-0123abcd.mp4', poster: d + 'p-0123abcd.webp', vtt_en: d + 'en-0123abcd.vtt', quiz: { q: 'Which?', options: ['a', 'b'], answer: 1 }, score: 95, test: true, ...o }; };
const batch = (...items) => ({ version: 1, items });
const errs = (b, c = cur) => checkBatch(b, c).errors;

// 1) lô tốt qua, có thống kê
const g = checkBatch(batch(mk(1), mk(2, { tags: { ...mk(2).tags, cefr: 'A2' }, template: 'fix' })), cur);
ok(!g.errors.length, 'lô đúng phải qua: ' + g.errors.join('; '));
ok(g.added.length === 2 && g.byCefr.B1 === 1 && g.byCefr.A2 === 1 && g.byTemplate.three === 1 && g.byTemplate.fix === 1 && g.total === cur.items.length + 2, 'đếm theo CEFR/mẫu/tổng');
// 2) lỗi phải bị bắt
ok(errs(batch({ ...mk(3), id: cur.items[0].id })).some(e => /đã có trong/.test(e)), 'bắt id trùng manifest');
ok(errs(batch({ ...mk(3), slug: cur.items[0].slug })).some(e => /slug/.test(e)), 'bắt slug trùng manifest');
ok(errs(batch(mk(4), mk(4))).some(e => /trùng/.test(e)), 'bắt id trùng trong lô');
ok(errs(batch({ ...mk(5), src: 'https://evil.example/v.mp4' })).length > 0, 'bắt src ngoài media.lexkite.com');
ok(errs(batch({ ...mk(5), youtube_id: 'abcdefghijk', extra: 'https://evil.example/x' })).some(e => /URL ngoài/.test(e)), 'bắt URL ngoài ở trường bất kỳ');
ok(errs(batch({ ...mk(6), score: 89 })).some(e => /score/.test(e)), 'bắt score < 90');
ok(errs({ version: 2, items: [] }).length > 0, 'bắt manifest sai phiên bản');
// 3) trần lô
const many = n => batch(...Array.from({ length: n }, (_, i) => mk(100 + i)));
ok(errs(many(BATCH_MAX_FIRST)).length === 0, `lô ${BATCH_MAX_FIRST} mục được`);
ok(errs(many(BATCH_MAX_FIRST + 1)).some(e => /chia lô/.test(e)), `lô > ${BATCH_MAX_FIRST} bị chặn khi mới < ${BATCH_MAX_FIRST} mục thật`);
const realCur = { version: 1, items: Array.from({ length: BATCH_MAX_FIRST }, (_, i) => mk(300 + i, { test: false })) };
ok(!errs(many(BATCH_MAX_FIRST + 1), realCur).some(e => /chia lô/.test(e)), 'đủ mục thật thì lô lớn không bị chặn bởi luật lô đầu');
const full = { version: 1, items: Array.from({ length: MANIFEST_MAX }, (_, i) => mk(500 + i, { test: false })) };
ok(errs(batch(mk(900)), full).some(e => /trần/.test(e)), `tổng > ${MANIFEST_MAX} bị chặn`);
// 4) gỡ → khôi phục = đúng byte cũ (hàm thuần, mục giữa danh sách)
const base = { version: 1, updated: '2026-12-01T00:00:00Z', items: [mk(11), mk(12), mk(13)] }, before = stringifyManifest(base), ret0 = { version: 1, items: [] };
const u = unpublishItem(base, ret0, base.items[1].id, 'lỗi âm thanh', '2026-12-08T00:00:00Z');
ok(u.manifest.items.length === 2 && !u.manifest.items.some(x => x.id === base.items[1].id), 'unpublish bỏ mục');
ok(u.retired.items.length === 1 && u.retired.items[0].reason === 'lỗi âm thanh' && u.retired.items[0].at, 'sổ gỡ ghi lý do + thời điểm');
const r = restoreItem(u.manifest, u.retired, base.items[1].id);
ok(stringifyManifest(r.manifest) === before, 'unpublish rồi restore trả đúng byte cũ');
ok(r.retired.items.length === 0, 'restore xoá mục khỏi sổ gỡ');
for (const f of [() => unpublishItem(base, ret0, 'khong_co_id', 'x', 'n'), () => unpublishItem(base, ret0, base.items[0].id, '  ', 'n'), () => restoreItem(base, ret0, base.items[0].id), () => restoreItem(u.manifest, u.retired, 'khong_co_id')])
  { let t = false; try { f(); } catch { t = true; } ok(t, 'lỗi đầu vào phải ném'); }
ok(applyBatch(base, batch(mk(14)), '2026-12-09T00:00:00Z').items.length === 4, 'applyBatch nối lô');

// 5) CLI trong thư mục tạm: check chỉ đọc, apply cần CI, unpublish/restore byte-exact trên manifest thật
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmanifest-'));
try {
  fs.mkdirSync(path.join(tmp, path.dirname(MANIFEST)), { recursive: true }); fs.mkdirSync(path.join(tmp, path.dirname(RETIRED)), { recursive: true });
  fs.copyFileSync(path.join(ROOT, MANIFEST), path.join(tmp, MANIFEST));
  const real = fs.readFileSync(path.join(tmp, MANIFEST), 'utf8');
  const run = (args, env = {}) => spawnSync(process.execPath, [CLI, ...args], { cwd: tmp, encoding: 'utf8', env: { ...process.env, CI: '', ...env } });
  fs.writeFileSync(path.join(tmp, 'lo.json'), JSON.stringify(batch(mk(21))));
  fs.writeFileSync(path.join(tmp, 'xau.json'), JSON.stringify(batch({ ...mk(22), score: 50 })));
  let o = run(['check', 'lo.json']); ok(o.status === 0 && /\+ 1 mục/.test(o.stdout), 'CLI check lô tốt: thoát 0 và in diff');
  ok(fs.readFileSync(path.join(tmp, MANIFEST), 'utf8') === real, 'check không ghi gì');
  o = run(['check', 'xau.json']); ok(o.status === 1, 'CLI check lô xấu: thoát 1');
  o = run(['apply', 'lo.json']); ok(o.status === 1 && /CI/.test(o.stderr) && fs.readFileSync(path.join(tmp, MANIFEST), 'utf8') === real, 'apply ngoài CI bị từ chối, không ghi');
  o = run(['apply', 'xau.json'], { CI: 'true' }); ok(o.status === 1 && fs.readFileSync(path.join(tmp, MANIFEST), 'utf8') === real, 'apply lô xấu trên CI không ghi');
  o = run(['apply', 'lo.json'], { CI: 'true' }); ok(o.status === 0 && readJSON(path.join(tmp, MANIFEST)).items.length === cur.items.length + 1, 'apply lô tốt trên CI ghi thêm 1 mục');
  fs.writeFileSync(path.join(tmp, MANIFEST), real);
  const id = cur.items[0].id;
  o = run(['unpublish', id]); ok(o.status === 1, 'unpublish thiếu --reason bị từ chối');
  o = run(['unpublish', id, '--reason', 'thử']); ok(o.status === 0 && !readJSON(path.join(tmp, MANIFEST)).items.some(x => x.id === id), 'unpublish gỡ mục');
  ok(readJSON(path.join(tmp, RETIRED)).items[0].id === id, 'retired.json ghi mục bị gỡ');
  o = run(['restore', id]); ok(o.status === 0 && fs.readFileSync(path.join(tmp, MANIFEST), 'utf8') === real, 'restore trả videos.json về đúng byte cũ');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

if (fail) { console.error(`✗ video-manifest: ${fail} lỗi`); process.exit(1); }
console.log('✓ video-manifest: soát lô (id/slug/URL/score/trần) + gỡ/khôi phục đúng byte + CLI');
