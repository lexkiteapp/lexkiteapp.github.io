// Test: build-sitemap-index.mjs ghi .seo-urls-static.txt = MỌI URL trong sitemap con có file dist (URL + mainHash, không trùng) và seo-indexnow.yml
// gộp danh sách đó + chạy khi blog/công cụ/authority/landing đổi (trước đây chỉ words/conversations/bài học được báo IndexNow).
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { mainHash } from '../lib/lastmod.mjs';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const S = 'https://lexkite.com/', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'smix-')), D = path.join(tmp, 'dist');
const put = (p, s) => { fs.mkdirSync(path.dirname(path.join(D, p)), { recursive: true }); fs.writeFileSync(path.join(D, p), s); };
const us = locs => `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locs.map(l => `<url><loc>${S}${l}</loc></url>`).join('')}</urlset>`;
put('sitemap.xml', us(['en/', 'go/']));
put('sitemap-tools.xml', us(['en/english-level-test/', 'en/']));
put('sitemap-blog-en.xml', us(['en/blog/ielts-band/', 'en/blog/missing/']));
const pages = { 'en/index.html': '<main>Home</main>', 'go/index.html': '<main>Go</main>', 'en/english-level-test/index.html': '<main>Test <script>x</script></main>', 'en/blog/ielts-band/index.html': '<main>Band</main>' };
for (const [p, s] of Object.entries(pages)) put(p, s);
fs.mkdirSync(path.join(tmp, 'content/seo'), { recursive: true }); fs.writeFileSync(path.join(tmp, 'content/seo/lastmod.json'), '{}');
execFileSync(process.execPath, [path.resolve('scripts/build-sitemap-index.mjs')], { cwd: tmp, stdio: 'pipe', env: { ...process.env, LASTMOD_WRITE: '' } });
const lines = fs.readFileSync(path.join(tmp, '.seo-urls-static.txt'), 'utf8').trim().split('\n'), map = new Map(lines.map(l => l.split(' ')));
ok(lines.length === 4 && map.size === 4, `4 URL có file, không trùng (được ${lines.length})`);
ok(map.get(S + 'en/english-level-test/') === mainHash(pages['en/english-level-test/index.html']), 'băm = mainHash (cùng hàm indexnow-wait so live)');
ok(map.has(S + 'en/blog/ielts-band/') && map.has(S + 'go/'), 'có blog + trang ngoài words (trước đây không báo)');
ok(!map.has(S + 'en/blog/missing/'), 'URL không có file dist → bỏ');
ok(/<sitemapindex/.test(fs.readFileSync(path.join(D, 'sitemap.xml'), 'utf8')), 'sitemap index vẫn sinh như cũ');
const W = fs.readFileSync('.github/workflows/seo-indexnow.yml', 'utf8');
ok(/awk '!s\[\$1\]\+\+' "\$RUNNER_TEMP\/now\.txt" \.seo-urls-static\.txt/.test(W), 'workflow gộp .seo-urls-static.txt (bỏ trùng theo URL)');
for (const p of ['content/blog/**', 'scripts/build-blog.mjs', 'scripts/build-tools.mjs', 'scripts/build-landing.mjs', 'scripts/build-authority.mjs']) ok(W.includes(`'${p}'`), `workflow chạy khi đổi ${p}`);
ok(fs.readFileSync('.gitignore', 'utf8').includes('.seo-urls-static.txt'), '.gitignore bỏ .seo-urls-static.txt');
fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `✗ ${fails}/${n}` : `✓ sitemap-indexnow ${n} kiểm tra`); process.exit(fails ? 1 : 0);
