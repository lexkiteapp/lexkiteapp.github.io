// 🧪 scripts/seo/index-coverage.mjs với dữ liệu giả – không gọi API: chọn mẫu, gộp nhóm/ước tính, máy gác tụt/cũ, markdown.
import fs from 'fs';
import os from 'os';
import path from 'path';
import * as I from '../seo/index-coverage.mjs';

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error(`  ✗ ${m}`); } };
const O = 'https://lexkite.com';
const maps = [
  { sitemap: `${O}/sitemap-words-th.xml`, urls: Array.from({ length: 900 }, (_, i) => `${O}/th/words/w${i}`) },
  { sitemap: `${O}/sitemap-blog-en.xml`, urls: Array.from({ length: 30 }, (_, i) => `${O}/en/blog/p${i}/`) },
  { sitemap: `${O}/sitemap-dict-en-1.xml`, urls: Array.from({ length: 70 }, (_, i) => `${O}/en/dict/d${i}`) },
];
ok(I.group(`${O}/sitemap-words-th.xml`) === 'words-th' && I.group(`${O}/sitemap-dict-en-1.xml`) === 'dict-en', 'tên nhóm sitemap');
const s = I.sample(maps, 100, '2026-11-23');
ok(s.length >= 100 && s.length <= 106, `cỡ mẫu ${s.length}`);
ok(s.filter(x => x.group === 'blog-en').length === I.MIN_PER, 'nhóm nhỏ vẫn có tối thiểu MIN_PER');
ok(JSON.stringify(s) === JSON.stringify(I.sample(maps, 100, '2026-11-23')), 'cùng ngày → cùng mẫu');
ok(JSON.stringify(s) !== JSON.stringify(I.sample(maps, 100, '2026-11-30')), 'tuần khác → mẫu khác');
const checked = s.map((x, i) => i % 7 === 0 ? { ...x, error: 'HTTP 500' } : { ...x, result: i % 2 ? { verdict: 'PASS', coverageState: 'Submitted and indexed', googleCanonical: x.url, userCanonical: x.url }
  : { verdict: 'NEUTRAL', coverageState: 'Discovered - currently not indexed', googleCanonical: i % 4 ? x.url : `${O}/en/x`, userCanonical: x.url } });
const sum = I.summarize(maps, checked);
ok(sum.urls === 1000, 'tổng URL');
ok(sum.sampled + checked.filter(c => c.error).length === s.length, 'lỗi không tính vào mẫu');
ok(sum.groups['words-th'].estIndexed > 300 && sum.groups['words-th'].estIndexed < 600, `ước tính words-th ${sum.groups['words-th'].estIndexed}`);
ok(sum.states['Discovered - currently not indexed'] > 0, 'đếm trạng thái');
ok(I.weekOf('2026-10-24T14:17:10Z') === '2026-10-19' && I.weekOf('2026-10-19') === '2026-10-19', 'tuần thứ Hai UTC');
{ const cs = [{ url: `${O}/th/words/x`, group: 'words-th', result: { coverageState: 'Crawled - currently not indexed', lastCrawlTime: '2026-10-24T14:00:00Z', pageFetchState: 'SUCCESSFUL' } }, { url: `${O}/th/words/x`, group: 'words-th', result: { coverageState: 'Crawled - currently not indexed', lastCrawlTime: '2026-10-25T01:00:00Z', pageFetchState: 'SUCCESSFUL' } },
    { url: `${O}/th/words/x`, group: 'words-th', result: { coverageState: 'Submitted and indexed', lastCrawlTime: '2026-11-26T01:00:00Z', pageFetchState: 'SUCCESSFUL' } }, { url: `${O}/th/words/x`, group: 'words-th', result: { coverageState: 'URL is unknown to Google', pageFetchState: 'PAGE_FETCH_STATE_UNSPECIFIED' } }];
  const sm = I.summarize(maps, cs), cd = I.crawlDemand('2026-11-30', sm.crawl);
  ok(sm.crawl['2026-10-19'] === 2 && sm.crawl['2026-11-23'] === 1 && sm.crawl['chưa từng'] === 1 && sm.fetch.SUCCESSFUL === 3 && !sm.fetch.PAGE_FETCH_STATE_UNSPECIFIED, 'đếm lần thu thập theo tuần + trạng thái tải');
  ok(cd.seen === 3 && cd.stale === 2 && cd.never === 1 && Math.abs(cd.staleShare - 2 / 3) < 1e-9, 'nhu cầu crawl: 2/3 URL lần cuối > 21 ngày');
  const md0 = I.markdown({ date: '2026-11-30', summary: sm, checked: cs, alerts: [], sitemaps: [] });
  ok(/Google thu thập lần cuối/.test(md0) && /⚠ 2\/3 URL/.test(md0) && /không phải lỗi kỹ thuật/.test(md0), 'markdown: bảng tuần + chẩn đoán nhu cầu crawl'); }
ok(I.isIndexed({ coverageState: 'Indexed, not submitted in sitemap' }) && !I.isIndexed({ verdict: 'NEUTRAL', coverageState: 'Crawled - currently not indexed' }), 'isIndexed');

// máy gác
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'idxcov-')), dir = path.join(root, 'reports/seo'); fs.mkdirSync(dir, { recursive: true });
const gsc = (d, clicks, pages) => fs.writeFileSync(path.join(dir, `gsc-${d}.json`), JSON.stringify({ totals: { current: { clicks } }, rows: { pageCur: pages } }));
ok(I.alerts(root, '2026-11-23', null).some(a => /Chưa có báo cáo GSC/.test(a)), 'không có báo cáo → cảnh báo');
gsc('2026-11-09', 100, 2000); gsc('2026-11-16', 110, 2100);
ok(I.alerts(root, '2026-11-23', null).length === 0, 'báo cáo 7 ngày, không tụt → yên');
ok(I.alerts(root, '2026-11-30', null).some(a => /ngày/.test(a)), 'báo cáo 14 ngày → cảnh báo cũ');
gsc('2026-11-23', 60, 2100);
ok(I.alerts(root, '2026-11-23', null).some(a => /Lượt bấm/.test(a)), 'click tụt 45 % → cảnh báo');
gsc('2026-11-23', 105, 1000);
ok(I.alerts(root, '2026-11-23', null).some(a => /hiển thị/.test(a)), 'số trang có hiển thị tụt + click không tăng → cảnh báo');
gsc('2026-11-23', 120, 1000);
ok(I.alerts(root, '2026-11-23', null).length === 0, 'trang hiển thị tụt nhưng click tăng (đỉnh hiển thị trôi khỏi cửa sổ) → yên');
gsc('2026-11-23', 120, 2200);
fs.writeFileSync(path.join(dir, 'index-2026-11-16.json'), JSON.stringify({ summary: { estIndexed: 5000 } }));
ok(I.alerts(root, '2026-11-23', { estIndexed: 3000 }).some(a => /index ước tính/.test(a)), 'index tụt 40 % → cảnh báo');
ok(I.alerts(root, '2026-11-23', { estIndexed: 4500 }).length === 0, 'index tụt 10 % → yên');
// nhiễu mẫu (4/343 → 1/344, đúng ca 22–23/11) → yên; tụt thật 120/343 → 30/344 → cảnh báo
fs.writeFileSync(path.join(dir, 'index-2026-11-16.json'), JSON.stringify({ summary: { estIndexed: 156, sampled: 343, indexed: 4 } }));
ok(I.alerts(root, '2026-11-23', { estIndexed: 12, sampled: 344, indexed: 1 }).length === 0, 'nhiễu mẫu 4→1 → yên');
fs.writeFileSync(path.join(dir, 'index-2026-11-16.json'), JSON.stringify({ summary: { estIndexed: 7000, sampled: 343, indexed: 120 } }));
ok(I.alerts(root, '2026-11-23', { estIndexed: 1800, sampled: 344, indexed: 30 }).some(a => /index ước tính/.test(a)), 'tụt thật → cảnh báo');

const rep = I.build(root, '2026-11-23', { maps, checked, sitemaps: [{ path: `${O}/sitemap.xml`, lastDownloaded: '2026-11-20T01:00:00Z', errors: '0', warnings: '1', contents: [{ type: 'web', submitted: '1000' }] }] });
I.write(root, '2026-11-23', rep);
const md = fs.readFileSync(path.join(dir, 'index-2026-11-23.md'), 'utf8');
ok(/Ước tính đã index/.test(md) && /words-th/.test(md) && /Sitemap Google đã đọc/.test(md), 'markdown đủ mục');
let threw = false; try { I.build(root, '2026-11-23', { maps, checked: s.map(x => ({ ...x, error: 'HTTP 403' })) }); } catch { threw = true; }
ok(threw, 'mọi lượt lỗi → đỏ');
fs.rmSync(root, { recursive: true, force: true });

// Tầng index (docs/specs/seo-index-tiers.md): maps mọi tầng, tỉ lệ theo tầng, mốc tầng A, lượt thêm không làm lệch tỉ lệ nhóm
{ const tj = { open: 1, n: { A: 2, B: 1 }, files: { 'sitemap-words-en.xml': { A: ['/en/words/a', '/en/words/b'], B: ['/en/words/c'] } } }, T = I.tierMaps(tj);
  ok(T.maps[0].urls.length === 3 && T.aMaps[0].urls.length === 2 && T.tierOf.get(`${O}/en/words/c`) === 'B', 'tierMaps: họ trang gồm mọi tầng, tầng A riêng, tầng từng URL');
  ok(I.tierMaps({ ...tj, open: 2 }).aMaps[0].urls.join() === `${O}/en/words/c`, 'tierMaps: đã mở B → lượt thêm dồn cho tầng B (đủ mẫu quyết mở C)');
  const IX = { verdict: 'PASS', coverageState: 'Submitted and indexed' }, NO = { verdict: 'NEUTRAL', coverageState: 'Crawled - currently not indexed' };
  const ck = [{ url: `${O}/en/words/a`, tier: 'A', group: 'words-en', result: IX }, { url: `${O}/en/words/b`, tier: 'A', group: 'words-en', result: NO, extra: true }, { url: `${O}/en/words/c`, tier: 'B', group: 'words-en', result: NO }];
  const ts = I.tierSummary(tj.n, ck); ok(ts.A.sampled === 2 && ts.A.indexed === 1 && ts.A.est === 1 && ts.B.rate === 0, 'tierSummary: tỉ lệ + ước tính theo tầng');
  ok(I.summarize(T.maps, ck).groups['words-en'].sampled === 2, 'lượt thêm của tầng A không tính vào tỉ lệ nhóm');
  const s1 = I.indexStatus(null, '2026-12-08', 1, ts, '2026-12-07'), s2 = I.indexStatus(s1, '2026-12-15', 1, { A: { est: 9 } }, '2026-12-07');
  ok(s1.base.A === 1 && s2.base.A === 1 && s2.base.date === '2026-12-08', 'indexStatus: mốc tầng A giữ từ lần đo đầu sau since');
  ok(I.indexStatus(null, '2026-12-01', 1, ts, '2026-12-07').base === null, 'indexStatus: trước since chưa có mốc'); }

if (fails) { console.error(`✗ index-coverage: ${fails} lỗi`); process.exit(1); }
console.log('✓ index-coverage: mẫu, ước tính, máy gác, markdown');
