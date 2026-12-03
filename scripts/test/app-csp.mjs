// 🔒 CSP /app/ không 'unsafe-inline' (P1-5): scripts/build-csp.mjs băm đủ script/handler nội tuyến của bản dist, policy 2 giữ đúng nguồn ngoài như CSP chung.
// Chạy trên bản sao tạm: web/_headers + web/app/index.html → app-loader (như build-web.sh) → build-csp → --check. Không cần dựng cả dist.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { inlineCode, sources, appPolicy, inject, appCspLines, globalCspOf, sha, MARK, directive } from '../build-csp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const errs = [], ok = (c, m) => { if (!c) errs.push(m); };

// 1) hàm thuần
const H = '<script>a()</script><script src="x.js"></script><script type="application/ld+json">{}</script><script type="speculationrules">{"x":1}</script><script data-k>b()</script><img src=x onerror="c()"><script>document.write(\'<script src=y.js onerror=d()><\\/script>\')</script>';
const ic = inlineCode(H);
ok(ic.scripts.length === 4, `inlineCode: cần 4 script chạy được (gồm speculationrules), có ${ic.scripts.length}`);
ok(ic.handlers.includes('c()') && ic.handlers.includes('d()'), 'inlineCode: thiếu handler nội tuyến (thuộc tính / trong document.write)');
const G = "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://a.example; object-src 'none'";
ok(JSON.stringify(sources(G)) === JSON.stringify(["'self'", "'wasm-unsafe-eval'", 'https://a.example']), 'sources: phải giữ nguồn, bỏ unsafe-inline');
const P = appPolicy(H, G);
ok(!P.includes("'unsafe-inline'") && P.includes(sha('a()')) && P.includes(sha('c()')) && P.includes("'unsafe-hashes'"), 'appPolicy: thiếu mã băm hoặc còn unsafe-inline');
const HD = '/*\n  X: 1\n/app/\n  Cache-Control: no-cache\n/app/*\n  Cache-Control: no-cache\n/b\n  Y: 2';
const once = inject(HD, P), twice = inject(once, P);
ok(once === twice, 'inject: chạy lại phải thay, không nhân đôi');
ok(appCspLines(once).length === 2 && appCspLines(once).every(v => v === P), 'inject: cần đúng 1 dòng CSP ở /app/ và /app/*');
ok(once.includes(MARK) && !/\/b\n[^/]*Content-Security-Policy/.test(once), 'inject: chỉ chèn vào khối /app/');

// 2) bản thật
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'app-csp-'));
try {
  fs.mkdirSync(path.join(tmp, 'app'));
  fs.copyFileSync(path.join(ROOT, 'web/_headers'), path.join(tmp, '_headers'));
  fs.copyFileSync(path.join(ROOT, 'web/app/index.html'), path.join(tmp, 'app/index.html'));
  const run = (...a) => execFileSync(process.execPath, a, { cwd: ROOT, stdio: 'pipe' }).toString();
  run('scripts/app-loader.mjs', path.join(tmp, 'app/index.html'));
  run('scripts/build-csp.mjs', tmp);
  run('scripts/build-csp.mjs', tmp, '--check');
  const hd = fs.readFileSync(path.join(tmp, '_headers'), 'utf8'), html = fs.readFileSync(path.join(tmp, 'app/index.html'), 'utf8');
  const [v] = appCspLines(hd), n = inlineCode(html);
  ok(v && !v.includes("'unsafe-inline'"), "/app/ policy 2 còn 'unsafe-inline'");
  ok(n.scripts.length >= 5 && n.scripts.every(s => v.includes(sha(s))), '/app/: có script nội tuyến chưa được băm');
  ok(sources(globalCspOf(hd)).every(s => v.split(/\s+/).includes(s)), '/app/: policy 2 thiếu nguồn ngoài của CSP chung (script ngoài sẽ bị chặn)');
  ok(directive(v, 'worker-src') === directive(globalCspOf(hd), 'worker-src') && /blob:/.test(directive(v, 'worker-src')), '/app/: policy 2 thiếu worker-src của CSP chung (worker blob rơi về script-src → bị chặn)');
  ok(hd.split('\n').every(l => l.length <= 2000), 'dist/_headers có dòng > 2.000 ký tự (trần Cloudflare Pages)');
  ok(/node scripts\/build-csp\.mjs dist/.test(fs.readFileSync(path.join(ROOT, 'scripts/build-web.sh'), 'utf8')), 'build-web.sh không gọi build-csp');
} catch (e) { errs.push('chạy build-csp lỗi: ' + String(e.stderr || e.message).slice(0, 300)); }
finally { fs.rmSync(tmp, { recursive: true, force: true }); }

if (errs.length) { console.error('✗ app-csp:\n  - ' + errs.join('\n  - ')); process.exit(1); }
console.log("✓ app-csp: /app/ script-src không 'unsafe-inline', mọi script/handler nội tuyến có mã băm");
