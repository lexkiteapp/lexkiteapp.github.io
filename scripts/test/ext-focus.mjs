// Cổng bàn phím của add-on (CWS Featured – trợ năng): popup và tab mới phải có vòng focus thấy được cho nút/liên kết/tóm tắt,
// và mọi `outline: none` phải đi kèm thay thế (box-shadow/border/viền ở :focus-within) – không để người dùng bàn phím "mất dấu".
// Tĩnh, không mạng. Chạy: node scripts/test/ext-focus.mjs
import fs from 'node:fs';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const rd = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const rules = css => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ sel: m[1].trim(), body: m[2] }));

for (const [f, scope] of [['extension/popup.css', 'popup'], ['extension/newtab.css', 'newtab']]) {
  const rs = rules(rd(f));
  const ring = rs.filter(r => /:focus-visible/.test(r.sel) && /outline\s*:\s*(?!none|0)/.test(r.body));
  const sels = ring.map(r => r.sel).join(',');
  for (const t of ['button', 'a', 'summary']) {
    ok(new RegExp(`(^|[\\s,(:])${t}(\\[|[\\s,):.]|$)`).test(sels) || /(^|,)\s*:focus-visible/.test(sels) || /(^|,)\s*\.popup\s+:focus-visible/.test(sels), `${f}: chưa có vòng :focus-visible cho <${t}>`);
  }
  for (const r of rs) {
    if (!/outline\s*:\s*(none|0)\b/.test(r.body)) continue;
    if (/:focus:not\(:focus-visible\)/.test(r.sel)) continue; // chuột bấm: bỏ vòng, bàn phím vẫn có vòng riêng
    const alt = /box-shadow\s*:\s*(?!none)/.test(r.body) || /border(-color)?\s*:/.test(r.body) && /:focus/.test(r.sel);
    const wrapped = rs.some(x => /:focus-within/.test(x.sel) && x.sel.includes(r.sel.split(/\s+/)[0]) && /box-shadow|outline/.test(x.body));
    const parentRing = /^\.nt-search\b/.test(r.sel) && rs.some(x => /^\.nt-search:focus-within/.test(x.sel) && /box-shadow/.test(x.body));
    ok(alt || wrapped || parentRing, `${f}: "${r.sel.slice(0, 60)}" tắt outline mà không có thay thế thấy được`);
  }
}
console.log(`${fails ? '✗' : '✓'} ext-focus: ${n - fails}/${n}`);
process.exit(fails ? 1 : 0);
