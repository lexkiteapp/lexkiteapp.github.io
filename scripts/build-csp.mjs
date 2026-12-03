// 🔒 CSP app /app/ không 'unsafe-inline' cho script (PROJECT_STATUS P1-5, 04/12).
// dist/app/index.html có ~10 script nội tuyến (chống nháy theme, khung tĩnh, hero, lk-boot của app-loader…) bị biến đổi lúc build
// → băm SHA-256 từng script nội tuyến chạy được + handler nội tuyến (onerror=… trong document.write) TRÊN BẢN DIST CUỐI, ghi vào dist/_headers.
// Cách ghép: khối /* giữ CSP chung (có 'unsafe-inline', cho ~20k trang tĩnh); khối /app/ và /app/* THÊM một policy thứ hai gồm script-src (+ worker-src chép từ CSP chung)
// = cùng nguồn ngoài như CSP chung + các mã băm. Cloudflare Pages nối header trùng tên bằng dấu phẩy = HAI policy độc lập, trình duyệt áp CẢ HAI
// → script nội tuyến phải khớp mã băm (policy 2), script ngoài vẫn theo danh sách host (cả hai). Dòng CSP chung đã ~1.900 ký tự, sát trần 2.000/dòng
// của _headers → không nhồi mã băm vào đó. Có mã băm thì trình duyệt CSP2+ bỏ qua 'unsafe-inline' (giữ trong policy 1 cho trang tĩnh).
// Dùng: node scripts/build-csp.mjs [dist]   ·   --check: kiểm dist đã gắn đúng (mã băm khớp bản HTML hiện tại). Test: scripts/test/app-csp.mjs
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

export const MARK = '# build-csp: policy script-src theo mã băm (sinh lúc build, không sửa tay)';
const NON_EXEC = /^(application\/(ld\+)?json|importmap|text\/template|text\/html|text\/plain)$/i;
export const sha = s => `'sha256-${crypto.createHash('sha256').update(s, 'utf8').digest('base64')}'`;

/** HTML → { scripts: [nội dung script nội tuyến chạy được], handlers: [mã handler on*= nội tuyến] } (thuần). */
export function inlineCode(html) {
  const scripts = [], handlers = new Set();
  for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1] || '';
    if (/\ssrc\s*=/i.test(attrs)) continue;
    const t = (attrs.match(/\stype\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
    if (t && NON_EXEC.test(t)) continue;
    scripts.push(m[2]);
  }
  // handler nội tuyến kể cả nằm trong chuỗi JS (document.write('<script … onerror=__lkSkOff()>')): thêm thừa vô hại, thiếu thì handler bị chặn
  for (const m of html.matchAll(/\son[a-z]+=(?:"([^"]*)"|'([^']*)'|([^\s>"'\\]+))/gi)) handlers.add(m[1] ?? m[2] ?? m[3]);
  return { scripts, handlers: [...handlers] };
}

/** script-src của CSP chung (khối /*) → danh sách nguồn (bỏ 'unsafe-inline'). Thuần. */
export function sources(globalCsp) {
  const d = (globalCsp.split(';').map(x => x.trim()).find(x => /^script-src\s/.test(x)) || '').split(/\s+/).slice(1);
  if (!d.length) throw new Error('CSP chung không có script-src');
  return d.filter(x => x !== "'unsafe-inline'");
}

/** → giá trị policy 2 cho /app/ (thuần). */
export function appPolicy(html, globalCsp) {
  const { scripts, handlers } = inlineCode(html);
  const hs = [...new Set(scripts.map(sha))], hh = [...new Set(handlers.map(sha))];
  // worker-src thiếu → rơi về script-src của CHÍNH policy này (không có blob:) → worker blob (pdf.js, transformers) bị chặn (csp-probe preview 04/12): chép nguyên từ CSP chung
  const w = directive(globalCsp, 'worker-src');
  return `script-src ${[...sources(globalCsp), ...(hh.length ? ["'unsafe-hashes'"] : []), ...hs, ...hh].join(' ')}${w ? `; ${w}` : ''}`;
}
export const directive = (csp, name) => csp.split(';').map(x => x.trim()).find(x => x.startsWith(name + ' ')) || '';

/** Nội dung _headers + policy → _headers mới: chèn (hoặc thay) dòng CSP sau dòng `/app/` và `/app/*`. Thuần. */
export function inject(headers, policy) {
  const out = []; let cur = '';
  for (const l of headers.split('\n')) {
    if (!/^\s/.test(l) && l.trim() && !l.startsWith('#')) cur = l;
    const app = cur === '/app/' || cur === '/app/*';
    if (app && (l.trim() === MARK || /^\s+Content-Security-Policy:/i.test(l))) continue; // chạy lại = thay, không nhân đôi
    out.push(l);
    if (app && l === cur) out.push(`  ${MARK}`, `  Content-Security-Policy: ${policy}`);
  }
  return out.join('\n');
}

export const globalCspOf = headers => {
  let inAll = false;
  for (const l of headers.split('\n')) {
    if (!/^\s/.test(l) && l.trim() && !l.startsWith('#')) inAll = l === '/*';
    else if (inAll && /^\s+Content-Security-Policy:/i.test(l)) return l.replace(/^\s+Content-Security-Policy:\s*/i, '');
  }
  throw new Error('_headers: khối /* không có Content-Security-Policy');
};

/** dist/_headers → [giá trị CSP thêm cho /app/ (theo dòng)] (thuần, cho --check/test). */
export const appCspLines = headers => {
  const res = []; let cur = '';
  for (const l of headers.split('\n')) {
    if (!/^\s/.test(l) && l.trim() && !l.startsWith('#')) cur = l;
    else if ((cur === '/app/' || cur === '/app/*') && /^\s+Content-Security-Policy:/i.test(l)) res.push(l.replace(/^\s+Content-Security-Policy:\s*/i, ''));
  }
  return res;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = process.argv.slice(2).find(a => !a.startsWith('--')) || 'dist';
  const H = path.join(dist, '_headers'), A = path.join(dist, 'app/index.html');
  const headers = fs.readFileSync(H, 'utf8'), html = fs.readFileSync(A, 'utf8');
  const policy = appPolicy(html, globalCspOf(headers)), n = inlineCode(html);
  if (process.argv.includes('--check')) {
    const got = appCspLines(headers);
    if (got.length !== 2 || got.some(v => v !== policy)) { console.error(`✗ build-csp: ${H} chưa gắn CSP mã băm khớp ${A} (chạy node scripts/build-csp.mjs ${dist})`); process.exit(1); }
    console.log(`✓ build-csp: /app/ CSP khớp ${n.scripts.length} script + ${n.handlers.length} handler nội tuyến`); process.exit(0);
  }
  const next = inject(headers, policy);
  if (next.split('\n').some(l => l.length > 2000)) { console.error('✗ build-csp: dòng _headers > 2.000 ký tự (trần Cloudflare Pages)'); process.exit(1); }
  fs.writeFileSync(H, next);
  console.log(`✓ build-csp: /app/ script-src không 'unsafe-inline' – ${n.scripts.length} script + ${n.handlers.length} handler nội tuyến đã băm (${policy.length} ký tự)`);
}
