// 🧪 Vòng GSC (scripts/seo/gsc.mjs) với dữ liệu giả – không gọi API thật, không cần secret. Chạy trong npm test.
// Kiểm: chuẩn hoá/khớp truy vấn đa ngôn ngữ, (a) gom cụm + khớp brief, (b) striking distance + gợi ý title,
// (c) cannibalization, (d) tụt hiển thị, xếp ưu tiên, JWT RS256 hợp lệ, phân trang API, thiếu secret → exit 0,
// và KHÔNG BAO GIỜ ghi khoá ra file.
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { execFileSync, spawnSync } from 'child_process';
import * as G from '../seo/gsc.mjs';

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error(`  ✗ ${m}`); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);

// --- chuẩn hoá, khớp, ngôn ngữ ---
eq(G.norm('Cách học  TỪ VỰNG'), 'cach hoc tu vung', 'norm bỏ dấu Việt');
ok(G.matches('fsrs la gi', 'fsrs là gì'), 'khớp không dấu ↔ có dấu');
ok(G.matches('ielts speaking part 3 tips', 'ielts speaking part 3'), 'khớp truy vấn dài hơn từ khoá');
ok(!G.matches('speaking', 'ielts speaking part 3'), 'không khớp truy vấn quá ngắn');
ok(G.matches('雅思口语part 3 技巧', '雅思口语part 3 技巧'), 'khớp CJK theo cặp ký tự');
eq(G.clusterKey('How to learn IELTS vocabulary'), G.clusterKey('ielts vocabulary learn'), 'gom biến thể cùng cụm');
eq(G.detectLang('토익 공부법', 'usa', ''), 'ko', 'Hangul → ko');
eq(G.detectLang('câu bị động', 'usa', ''), 'vi', 'dấu Việt → vi');
eq(G.detectLang('ielts tips', 'vnm', ''), 'vi', 'nước VNM → vi');
eq(G.detectLang('voz pasiva', 'zzz', 'https://lexkite.com/es/blog/x/'), 'es', 'thư mục trang → es');
eq(G.lookupTerm('resilient là gì'), 'resilient', 'tách từ tra (vi)');
eq(G.lookupTerm('meaning of resilient'), 'resilient', 'tách từ tra (en)');
eq(G.lookupTerm('ielts speaking part 3'), null, 'không phải truy vấn tra từ');
eq(G.intentOf('lexkite app'), 'brand', 'truy vấn thương hiệu');
eq(G.ranges('2026-10-26'), { range: { startDate: '2026-09-26', endDate: '2026-10-23' }, prevRange: { startDate: '2026-08-29', endDate: '2026-09-25' }, week: { startDate: '2026-10-17', endDate: '2026-10-23' }, prevWeek: { startDate: '2026-10-10', endDate: '2026-10-16' } }, '28 ngày kết thúc D-3 + 28 ngày trước');
ok(G.expectedCtr(8) > G.expectedCtr(20), 'đường CTR giảm theo hạng');

// --- repo giả ---
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gsc-'));
const md = (lang, slug, fm) => { fs.mkdirSync(path.join(root, 'content/blog', lang), { recursive: true }); fs.writeFileSync(path.join(root, 'content/blog', lang, slug + '.md'), `---\n${Object.entries({ slug, lang, ...fm }).map(([k, v]) => `${k}: ${Array.isArray(v) ? `[${v.join(', ')}]` : JSON.stringify(v)}`).join('\n')}\n---\nNội dung.\n`); };
md('vi', 'fsrs-la-gi', { title: 'FSRS là gì? Thuật toán flashcard giúp ôn ít mà nhớ lâu', description: 'FSRS là gì, khác SM-2 ra sao? Giải thích dễ hiểu độ khó, độ ổn định, khả năng nhớ và mục tiêu ghi nhớ.', keyword: 'fsrs là gì', status: 'ready', tags: ['fsrs', 'anki'] });
md('vi', 'cau-bi-dong', { title: 'Câu bị động tiếng Anh: công thức và bài tập', description: 'Câu bị động: công thức theo từng thì, cách chuyển câu chủ động sang bị động và bài tập có đáp án cho người Việt.', keyword: 'câu bị động', status: 'ready' });
md('vi', 'cau-bi-dong-nang-cao', { title: 'Bị động nâng cao: have something done', description: 'Cấu trúc nhờ vả have/get something done và bị động với động từ tường thuật, kèm ví dụ dễ nhớ cho người học.', keyword: 'have something done', status: 'ready' });
md('en', 'make-vs-do', { title: 'Make vs Do: the difference with examples', description: 'Make or do? Clear rules, common collocations and a short quiz so you stop mixing them up in speaking and writing.', keyword: 'make vs do', status: 'ready' });
fs.writeFileSync(path.join(root, 'content/blog/briefs.json'), JSON.stringify({ briefs: [
  { slug: 'menh-de-quan-he', lang: 'vi', keyword: 'mệnh đề quan hệ', cluster: 'relative-clauses' },
  { slug: 'fsrs-la-gi', lang: 'vi', keyword: 'fsrs là gì' },
] }));
const U = (l, s) => `https://lexkite.com/${l}/blog/${s}/`;
const R = (keys, impressions, clicks, position) => ({ keys, impressions, clicks, ctr: clicks / impressions, position });
const fx = {
  qpc: [
    R(['mệnh đề quan hệ', 'https://lexkite.com/vi/', 'vnm'], 300, 3, 22),     // (a) brief có sẵn chưa viết
    R(['menh de quan he', 'https://lexkite.com/vi/', 'vnm'], 120, 1, 25),     //     biến thể không dấu → cùng cụm
    R(['phrasal verbs list', 'https://lexkite.com/en/', 'ind'], 200, 1, 35),  // (a) chưa có bài/brief
    R(['fsrs là gì', U('vi', 'fsrs-la-gi'), 'vnm'], 500, 40, 4),             // có bài, hạng tốt → không phải gap
    R(['câu bị động', U('vi', 'cau-bi-dong'), 'vnm'], 600, 3, 12),           // (b) + (c)
    R(['câu bị động', U('vi', 'cau-bi-dong-nang-cao'), 'vnm'], 90, 0, 18),
    R(['lexkite', 'https://lexkite.com/', 'vnm'], 900, 300, 1),               // thương hiệu → bỏ
    R(['resilient là gì', 'https://lexkite.com/vi/words/resilient', 'vnm'], 80, 0, 15), // hàng đợi từ điển
    R(['make vs do', U('en', 'make-vs-do'), 'ind'], 12, 0, 50),              // dưới ngưỡng sàn 20 → bỏ
  ],
  pageCur: [R([U('vi', 'fsrs-la-gi')], 520, 40, 4), R([U('vi', 'cau-bi-dong')], 600, 3, 12), R([U('en', 'make-vs-do')], 40, 0, 50)],
  pagePrev: [R([U('vi', 'fsrs-la-gi')], 560, 41, 4), R([U('en', 'make-vs-do')], 400, 12, 9), R([U('vi', 'cau-bi-dong')], 90, 1, 20)],
};
fx.qp = []; // để trống → script tự gộp từ qpc (đường dự phòng)
const rep = G.analyze(fx, G.loadContent(root));

const gap = q => rep.gaps.find(g => g.query === q || g.variants.includes(q));
ok(gap('mệnh đề quan hệ') && gap('mệnh đề quan hệ').kind === 'brief-unwritten', '(a) brief chưa viết được nhận ra');
ok(gap('mệnh đề quan hệ') && gap('mệnh đề quan hệ').impressions === 420, '(a) gộp biến thể có/không dấu (300+120)');
ok(gap('phrasal verbs list') && gap('phrasal verbs list').kind === 'no-post' && gap('phrasal verbs list').lang === 'en', '(a) chưa có bài → new-brief, ngôn ngữ theo nước IND → en');
ok(!gap('fsrs là gì'), '(a) có bài đúng ý hạng ≤ 30 → không phải gap');
ok(!gap('lexkite'), '(a) bỏ truy vấn thương hiệu');
ok(!gap('make vs do'), '(a) dưới ngưỡng hiển thị');
eq(rep.gaps[0].query, 'mệnh đề quan hệ', '(a) brief có sẵn xếp đầu');

const sd = rep.striking.find(s => s.slug === 'cau-bi-dong');
ok(sd && sd.queries[0].query === 'câu bị động' && sd.queries[0].position === 12, '(b) bắt trang hạng 12 CTR 0,5 %');
ok(sd && sd.hints.some(h => /KHÔNG đổi slug/.test(h)), '(b) nhắc không đổi slug');
ok(sd && sd.suggestedTitle === null, '(b) tiêu đề đã chứa truy vấn → không đề xuất đổi');
ok(!G.analyze({ qpc: [R(['x y', U('vi', 'cau-bi-dong'), 'vnm'], 12, 0, 14)] }, G.loadContent(root)).striking.length, '(b) dưới sàn 20 hiển thị → bỏ');

// --- site nhỏ, đuôi dài (số liệu thật 16/11: 10.860 hiển thị, mỗi cặp truy vấn×trang 1–5 hiển thị): trước đây ra 0 mục ---
const tail = [];
for (let i = 0; i < 40; i++) tail.push(R([`từ khoá đuôi ${i} ielts`, 'https://lexkite.com/th/words/criteria', 'tha'], 3, 0, 9 + (i % 3)));   // 120 hiển thị, hạng ~10, 0 bấm
for (let i = 0; i < 30; i++) tail.push(R([`ielts writing task ${i}`, 'https://lexkite.com/en/speaking/', 'usa'], 2, 0, 60));
const small = G.analyze({ qpc: tail, qp: [], pageCur: tail.map(r => ({ keys: [r.keys[1]], clicks: r.clicks, impressions: r.impressions, position: r.position })), pagePrev: [R(['https://lexkite.com/en/speaking/'], 2, 0, 5)] }, G.loadContent(root));
const tp = small.striking.find(x => x.page.endsWith('/th/words/criteria'));
ok(tp && tp.impressions === 120 && tp.lang === 'th', '(b) gộp đuôi dài theo trang: 40 truy vấn × 3 hiển thị → 1 trang 120 hiển thị');
ok(small.priority.length > 0 && small.priority[0].type === 'refresh-title', 'ưu tiên ≠ 0 trên dữ liệu đuôi dài');
ok(small.noBaseline === true, 'kỳ trước không có dữ liệu → noBaseline (d = 0 là đúng, có ghi chú)');
ok(G.clusterKey('detect meaning') === G.clusterKey('define detect') && G.clusterKey('detect meaning') === 'detect', 'cụm bỏ từ "meaning/define"');
const gm = G.analyze({ qpc: [R(['detect meaning', 'https://lexkite.com/en/words/detect', 'usa'], 12, 0, 20), R(['define detect', 'https://lexkite.com/en/words/detect', 'gbr'], 12, 0, 22)] }, G.loadContent(root));
ok(gm.dictQueue.some(d => d.term === 'detect' && d.impressions === 24), 'biến thể tra nghĩa gộp vào một từ trong hàng đợi từ điển');
const sdHint = G.analyze({ qpc: [R(['passive voice exercises', U('vi', 'cau-bi-dong'), 'vnm'], 400, 1, 14)] }, G.loadContent(root)).striking[0];
ok(sdHint && /^Passive voice exercises: /.test(sdHint.suggestedTitle) && [...sdHint.suggestedTitle].length <= 61, `(b) gợi ý tiêu đề mới chứa truy vấn, ≤ 60 ký tự: ${sdHint && sdHint.suggestedTitle}`);
ok(sdHint && sdHint.suggestedDescription && sdHint.suggestedDescription.length <= 161, '(b) gợi ý mô tả ≤ 160 ký tự');

const can = rep.cannibal.find(c => c.query === 'câu bị động');
ok(can && can.sameLang && can.winner === U('vi', 'cau-bi-dong') && can.pages.length === 2, '(c) 2 URL cùng truy vấn, chọn trang thắng');

const dec = rep.declines.find(d => d.slug === 'make-vs-do');
ok(dec && dec.change < -0.8 && /Tụt hạng/.test(dec.hint), '(d) make-vs-do tụt 400 → 40, hạng 9 → 50');
ok(!rep.declines.some(d => d.slug === 'fsrs-la-gi'), '(d) giảm nhẹ 7 % → bỏ');
ok(!rep.declines.some(d => d.slug === 'cau-bi-dong'), '(d) trang tăng → bỏ');

ok(rep.dictQueue.some(d => d.term === 'resilient'), 'hàng đợi từ điển có "resilient"');
ok(!gap('resilient là gì'), '(a) truy vấn tra từ → chỉ vào hàng đợi từ điển, không đề xuất blog');
ok(rep.priority.length >= 4 && rep.priority.every((x, i) => x.rank === i + 1 && (i === 0 || rep.priority[i - 1].gain >= x.gain)), 'ưu tiên xếp giảm dần theo gain');
ok(new Set(rep.priority.map(x => x.type)).size >= 4, 'ưu tiên có đủ loại việc');

// --- CLI với fixture: ghi báo cáo + plan, cắt báo cáo cũ ---
const fxFile = path.join(root, 'fx.json'); fs.writeFileSync(fxFile, JSON.stringify(fx));
fs.mkdirSync(path.join(root, 'reports/seo'), { recursive: true });
fs.writeFileSync(path.join(root, 'reports/seo/gsc-2026-01-05.json'), '{}'); fs.writeFileSync(path.join(root, 'reports/seo/gsc-2026-09-28.json'), '{}');
execFileSync(process.execPath, ['scripts/seo/gsc.mjs', '--fixture', fxFile, '--root', root, '--date', '2026-10-26'], { stdio: 'pipe', env: { ...process.env, GITHUB_OUTPUT: '' } });
const J = JSON.parse(fs.readFileSync(path.join(root, 'reports/seo/gsc-2026-10-26.json'), 'utf8'));
const MD = fs.readFileSync(path.join(root, 'reports/seo/gsc-2026-10-26.md'), 'utf8');
const P = JSON.parse(fs.readFileSync(path.join(root, 'content/blog/plan/gsc-priority.json'), 'utf8'));
ok(J.site === 'sc-domain:lexkite.com' && J.rows.qpc === fx.qpc.length, 'báo cáo JSON đúng thuộc tính + số dòng');
ok(/## \(a\)/.test(MD) && /## \(b\)/.test(MD) && /## \(c\)/.test(MD) && /## \(d\)/.test(MD), 'tóm tắt markdown đủ 4 phần');
ok(P.items.length === J.priority.length && P.source === 'reports/seo/gsc-2026-10-26.json', 'plan gsc-priority.json trỏ về báo cáo');
ok(!fs.existsSync(path.join(root, 'reports/seo/gsc-2026-01-05.json')) && fs.existsSync(path.join(root, 'reports/seo/gsc-2026-09-28.json')), 'cắt báo cáo > 26 tuần, giữ bản mới');
ok(Buffer.byteLength(JSON.stringify(J)) < 1e6, 'báo cáo < 1 MB');

// --- thiếu secret → hướng dẫn, exit 0, không ghi file ---
const env = { ...process.env }; delete env.GSC_SA_JSON; delete env.GITHUB_OUTPUT;
const root2 = fs.mkdtempSync(path.join(os.tmpdir(), 'gsc2-'));
const r0 = spawnSync(process.execPath, ['scripts/seo/gsc.mjs', '--root', root2], { env, encoding: 'utf8' });
ok(r0.status === 0 && /GSC_SA_JSON/.test(r0.stdout) && /vintagezulilyjewelry/.test(r0.stdout), 'thiếu secret → in hướng dẫn, exit 0');
ok(!fs.existsSync(path.join(root2, 'reports')), 'thiếu secret → không ghi báo cáo');
const rBad = spawnSync(process.execPath, ['scripts/seo/gsc.mjs', '--root', root2], { env: { ...env, GSC_SA_JSON: '{"private_key":"SECRETXYZ"' }, encoding: 'utf8' });
ok(rBad.status === 1 && !/SECRETXYZ/.test(rBad.stdout + rBad.stderr), 'secret hỏng → exit 1, không in nội dung khoá');

// --- JWT + API giả (phân trang, token, không lộ khoá) ---
const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const sa = { client_email: 'gsc-bot@demo.iam.gserviceaccount.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) };
const jwt = G.signJwt(sa, 1_800_000_000), [h, b, s] = jwt.split('.');
ok(crypto.createVerify('RSA-SHA256').update(`${h}.${b}`).verify(publicKey, Buffer.from(s, 'base64url')), 'JWT RS256 ký đúng');
const claims = JSON.parse(Buffer.from(b, 'base64url').toString());
ok(claims.scope === 'https://www.googleapis.com/auth/webmasters.readonly' && claims.exp - claims.iat === 3600 && claims.aud === 'https://oauth2.googleapis.com/token', 'JWT: scope chỉ đọc, hạn 1 giờ');
const calls = [];
const fake = async (url, init) => {
  calls.push({ url, body: String(init.body || '') });
  const json = o => ({ ok: true, status: 200, json: async () => o, text: async () => JSON.stringify(o) });
  if (url.includes('oauth2')) return json({ access_token: 'tok-1', expires_in: 3600 });
  const q = JSON.parse(init.body); ok(init.headers.authorization === 'Bearer tok-1', 'API dùng Bearer token');
  ok(url.includes('sc-domain%3Alexkite.com') && q.dataState === 'final' && q.type === 'web', 'API đúng thuộc tính + dataState final');
  const n = q.dimensions.length === 3 && q.startRow === 0 ? G.T.rowLimit : q.dimensions.length === 3 ? 7 : 2;
  return json({ rows: Array.from({ length: n }, (_, i) => R([`q${q.startRow + i}`, U('vi', 'p'), 'vnm'].slice(0, q.dimensions.length), 10, 1, 5)) });
};
const pulled = await G.pull(sa, '2026-10-26', fake);
ok(pulled.qpc.length === G.T.rowLimit + 7, `phân trang startRow tới khi hết (${pulled.qpc.length})`);
ok(pulled.pageCur.length === 2 && pulled.pagePrev.length === 2, 'kéo đủ page hiện tại + 28 ngày trước');
const prevCall = calls.filter(c => c.body.includes('"dimensions":["page"]')).pop();
ok(prevCall && prevCall.body.includes('"startDate":"2026-08-29"'), 'kỳ trước đúng ngày');
ok(calls.filter(c => c.url.includes('oauth2')).length === 1, 'chỉ xin token 1 lần');
ok(pulled.daily.length === 2 && calls.some(c => c.body.includes('"dimensions":["date"]') && c.body.includes('"startDate":"2026-08-29"') && c.body.includes('"endDate":"2026-10-23"')), 'kéo chuỗi ngày đủ 56 ngày (kỳ trước + kỳ này)');
{ const d = (k, c, i, p) => ({ keys: [k], clicks: c, impressions: i, position: p });
  const w = G.weekly([d('2026-10-26', 1, 3000, 30), d('2026-10-30', 2, 1000, 10), d('2026-11-02', 3, 10, 2), d('2026-10-25', 0, 5, 40)]);
  eq(w.map(x => [x.week, x.days, x.clicks, x.impressions]), [['2026-10-19', 1, 0, 5], ['2026-10-26', 2, 3, 4000], ['2026-11-02', 1, 3, 10]], 'gộp ngày → tuần thứ Hai UTC');
  eq(w[1].position, 25, 'hạng TB tuần có trọng số hiển thị');
  const md = G.markdown({ date: '2026-11-30', site: 'sc-domain:lexkite.com', range: { startDate: 'a', endDate: 'b' }, prevRange: { startDate: 'c', endDate: 'd' }, totals: { current: { clicks: 1, impressions: 2, ctr: 0.5, position: 1 }, previous: { clicks: 1, impressions: 2, ctr: 0.5, position: 1 } }, weekly: w, priority: [], gaps: [], striking: [], cannibal: [], declines: [], dictQueue: [] });
  ok(/### Theo tuần/.test(md) && /\| 2026-10-26 \| 2 \| 3 \| 4000 \| 25 \|/.test(md), 'markdown có bảng theo tuần'); }

// --- điểm ưu tiên theo nhóm CPM: cùng gain, truy vấn nước CPM cao xếp trên; VN không bị loại ---
{ const q = (k, c) => R([k, U('en', 'nope'), c], 200, 0, 40);
  const a = G.analyze({ qpc: [q('alpha vietnam query', 'vnm'), q('beta usa query', 'usa')] }, { posts: [], briefs: [] });
  const [x, y] = a.priority;
  eq([x.query, y.query], ['beta usa query', 'alpha vietnam query'], 'cùng gain: nhóm CPM cao đứng trước');
  eq([x.cpmShare, y.cpmShare], [1, 0], 'cpmShare theo nước của truy vấn'); ok(x.score === x.gain * 2 || Math.abs(x.score - x.gain * 2) < 0.11, 'score = gain × (1 + 1 × cpmShare)'); eq(y.score, y.gain, 'VN giữ nguyên gain');
  const b = G.analyze({ qpc: [R(['big vietnam query', U('en', 'nope'), 'vnm'], 1000, 0, 40), q('small usa query', 'usa')] }, { posts: [], briefs: [] });
  eq(b.priority[0].query, 'big vietnam query', 'nhu cầu VN lớn hơn hẳn vẫn đứng trên – trọng số không che nội dung tiếng Việt'); }

// --- theo nước & nhóm CPM ---
ok(pulled.countryCur.length === 2 && pulled.countryWeek.length === 2 && pulled.countryPrevWeek.length === 2, 'kéo country 28 ngày + 7 ngày + tuần trước');
ok(calls.some(c => c.body.includes('"dimensions":["country"]') && c.body.includes('"startDate":"2026-10-10"') && c.body.includes('"endDate":"2026-10-16"')), '7 ngày trước đúng ngày');
const cc = (k, c, i, p) => ({ keys: [k], clicks: c, impressions: i, position: p });
const cp = G.cpmReport({ countryCur: [cc('usa', 3, 100, 10), cc('deu', 1, 100, 30), cc('vnm', 4, 200, 5), cc('bra', 0, 100, 40)], countryWeek: [cc('usa', 2, 50, 10), cc('vnm', 2, 50, 5)], countryPrevWeek: [cc('usa', 1, 25, 10), cc('vnm', 3, 75, 5)] });
eq(cp.tiers.high.clicks, 4, 'nhóm CPM gộp usa + deu'); eq(cp.tiers.high.position, 20, 'hạng nhóm theo trọng số hiển thị'); eq(cp.tiers.high.imprShare, 0.4, '% hiển thị nhóm cao');
eq(cp.tiers.vn.clickShare, 0.5, '% bấm VN'); eq(cp.tiers.other.impressions, 100, 'nước khác');
eq(cp.week.cur.high.imprShare, 0.5, 'tuần này'); eq(cp.week.prev.high.imprShare, 0.25, 'tuần trước'); eq(cp.countries[0].country, 'vnm', 'xếp theo bấm');
const cp2 = G.cpmReport({ qpc: [R(['a', U('en', 'p'), 'usa'], 10, 1, 5), R(['b', U('en', 'q'), 'usa'], 10, 1, 15)] });
eq(cp2.tiers.high.impressions, 20, 'thiếu dòng country → gộp từ qpc'); eq(cp2.tiers.high.position, 10, 'hạng gộp qpc'); eq(cp2.week, null, 'không có tuần → null');
const cmd = G.markdown({ date: '2026-10-26', site: G.SITE, range: { startDate: 'a', endDate: 'b' }, prevRange: { startDate: 'c', endDate: 'd' }, totals: { current: { clicks: 0, impressions: 0, ctr: 0, position: 0 }, previous: { clicks: 0, impressions: 0, ctr: 0, position: 0 } }, gaps: [], striking: [], cannibal: [], declines: [], dictQueue: [], priority: [], cpm: cp });
ok(cmd.includes('Nhóm CPM cao') && cmd.includes('+25.0 điểm') && cmd.includes('| USA | Nhóm CPM cao | 3 | 100 | 10 |'), 'báo cáo có bảng nhóm + so tuần trước + bảng nước');

// --- không bao giờ ghi khoá ra file ---
const keyFrag = sa.private_key.split('\n')[1];
const scan = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? scan(path.join(d, e.name)) : [path.join(d, e.name)]);
ok(scan(root).every(f => !fs.readFileSync(f, 'utf8').includes(keyFrag) && !fs.readFileSync(f, 'utf8').includes('private_key')), 'không file nào chứa khoá');
const src = fs.readFileSync('scripts/seo/gsc.mjs', 'utf8');
ok(!/writeFileSync\([^)]*(sa|raw|private_key)/.test(src) && !/console\.(log|error)\([^)]*(raw|private_key|sa\b)/.test(src), 'mã nguồn không ghi/in biến khoá');

// --- khách thật từ tìm kiếm (D1 land:* → /api/seo-visits → báo cáo tuần) ---
{
  const { searchDaily } = await import('../../functions/api/_cpm.js');
  const rows = [{ day: '2026-11-10', kind: 'land:google.com:US:words:th', n: 3 }, { day: '2026-11-10', kind: 'land:google.com:VN:blog:vi', n: 2 }, { day: '2026-11-10', kind: 'land:bing.com:TH:words:th', n: 1 },
    { day: '2026-11-10', kind: 'land:facebook.com:US:blog:en', n: 9 }, { day: '2026-11-11', kind: 'land:google.com:DE:words:de', n: 4 }, { day: '2026-11-11', kind: 'cta:x', n: 5 }];
  const d = searchDaily(rows);
  eq(d, [{ day: '2026-11-10', search: 6, google: 5, high: 3, vn: 2, other: 1 }, { day: '2026-11-11', search: 4, google: 4, high: 4, vn: 0, other: 0 }], 'searchDaily: chỉ công cụ tìm kiếm, nhóm theo nước, bỏ mạng xã hội');
  const vs = G.visitsSummary({ from: '2026-10-15', to: '2026-11-11', days: d });
  ok(vs && vs.perDay7.search === 1.4 && vs.perDay28.search === 0.4 && vs.last7.length === 2, 'visitsSummary: TB 7/28 ngày');
  ok(G.visitsSummary({ from: 'a', to: 'b', days: [] }) === null, 'không có dữ liệu → null');
  const md = G.markdown({ date: '2026-11-12', site: G.SITE, range: { startDate: 'a', endDate: 'b' }, prevRange: { startDate: 'c', endDate: 'd' }, totals: { current: { clicks: 0, impressions: 0, ctr: 0, position: 0 }, previous: { clicks: 0, impressions: 0, ctr: 0, position: 0 } }, gaps: [], striking: [], cannibal: [], declines: [], dictQueue: [], priority: [], visits: vs });
  ok(/Khách thật từ tìm kiếm/.test(md) && /TB 7 ngày \| 1.4/.test(md), 'markdown có mục khách từ tìm kiếm + số nền');
  const src = fs.readFileSync(new URL('../../functions/api/seo-visits.js', import.meta.url), 'utf8');
  ok(/X-Studio-Secret/.test(src) && /secretOk/.test(src), 'endpoint seo-visits cần bí mật');
}

fs.rmSync(root, { recursive: true, force: true }); fs.rmSync(root2, { recursive: true, force: true });
if (fails) { console.error(`✗ gsc: ${fails} kiểm tra hỏng`); process.exit(1); }
console.log('✓ gsc: chuẩn hoá/khớp đa ngôn ngữ, (a)(b)(c)(d), ưu tiên, JWT, phân trang API giả, thiếu secret → exit 0, không lộ khoá');

