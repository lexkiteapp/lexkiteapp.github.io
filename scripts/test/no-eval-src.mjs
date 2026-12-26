// Cổng "không eval" (ROADMAP-17-12 #24, tĩnh): mã web của mình không được dùng eval( / new Function( / Function( / setTimeout|setInterval("chuỗi").
// Lý do: CSP bản live còn Report-Only vì lo `unsafe-eval` (open-followups 15/11); mã của mình sạch (0 chỗ 19/12) thì phần còn lại để bật enforce chỉ là thư viện bên thứ ba
// (csp-probe). Cổng giữ mức 0 – thêm 1 chỗ eval là CSP enforce sau này vỡ ngay trên máy người dùng. Bỏ qua web/cpack (dữ liệu), thư viện vendor/*.min.js.
import fs from 'node:fs';
import path from 'node:path';
const SKIP = /(^|\/)(vendor|node_modules|cpack)(\/|$)|\.min\.js$/;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => { const p = path.join(d, e.name).split(path.sep).join('/'); return e.isDirectory() ? (SKIP.test(p) ? [] : walk(p)) : /\.(m?js|html)$/.test(e.name) && !SKIP.test(p) ? [p] : []; });
const BAD = [/(^|[^\w$.])eval\s*\(/, /new\s+Function\s*\(/, /(^|[^\w$.])Function\s*\(\s*['"`]/, /\bset(Timeout|Interval)\s*\(\s*['"`]/];
/** Số lần vi phạm theo dòng (bỏ dòng chú thích // và * ). */
const hits = (src) => src.split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => !/^\s*(\/\/|\*|\/\*)/.test(l) && BAD.some(r => r.test(l)));
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('✗ ' + m); } };
ok(hits('x = eval("1")').length === 1 && hits('new Function("a","return a")').length === 1 && hits('setTimeout("go()", 5)').length === 1 && hits('Function("return this")()').length === 1, 'bộ nhận dạng bắt eval/new Function/setTimeout chuỗi');
ok(hits('retrieval(x); obj.eval(y); setTimeout(fn, 5);\n// eval(x)\n * eval(y)').length === 0, 'không báo nhầm (retrieval, method .eval, setTimeout hàm, chú thích)');
const found = walk('web').flatMap(f => hits(fs.readFileSync(f, 'utf8')).map(([n, l]) => `${f}:${n}: ${l.trim().slice(0, 80)}`));
ok(!found.length, `mã web dùng eval/new Function/setTimeout chuỗi (chặn CSP enforce):\n  ${found.slice(0, 10).join('\n  ')}`);
console.log(bad ? `✗ no-eval-src: ${bad} lỗi` : `✓ no-eval-src: web/ không có eval / new Function / setTimeout chuỗi (mức 0, giữ)`);
process.exit(bad ? 1 : 0);
