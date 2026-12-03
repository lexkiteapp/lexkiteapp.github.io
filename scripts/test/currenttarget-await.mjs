// Chặn tái phát lỗi JS production "Cannot set properties of null (setting 'textContent')" (#/review, nút Lưu câu của tôi – 150+ lượt/30 ngày):
// trong trình xử lý sự kiện async, ev.currentTarget = null ngay khi sự kiện phát xong → đọc nó SAU await luôn ra null. Giữ phần tử vào biến trước await.
// Kiểm tĩnh mọi web/js + extension (bỏ bản sinh), kèm tự kiểm bộ quét bằng mẫu sai/đúng.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('../../', import.meta.url));
let fail = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} currenttarget-await: ${m}`); if (!c) fail++; };
const SKIP = /(^|\/)(i18n|vendor|node_modules)$|^extension\/app$/; // bản sinh/thư viện ngoài
function block(s, i) { // i = vị trí '{' mở thân hàm → trả thân (bỏ qua chuỗi/template)
  let d = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === '"' || c === "'") { j++; while (j < s.length && s[j] !== c && s[j] !== '\n') { if (s[j] === '\\') j++; j++; } continue; }
    if (c === '`') { j++; let td = 0; while (j < s.length && !(s[j] === '`' && !td)) { if (s[j] === '\\') j++; else if (s[j] === '$' && s[j + 1] === '{') { td++; j++; } else if (s[j] === '}' && td) td--; j++; } continue; }
    if (c === '{') d++; else if (c === '}' && --d === 0) return s.slice(i, j + 1);
  }
  return s.slice(i);
}
export function lateCurrentTarget(src) { // → số dòng các hàm async đọc <ev>.currentTarget sau await đầu tiên
  const re = /async\s*(?:function\s*\w*\s*)?\(?\s*(\w+)\s*\)?\s*(?:=>\s*)?\{/g, out = []; let m;
  while ((m = re.exec(src))) {
    const b = block(src, m.index + m[0].length - 1), a = b.search(/\bawait\b/);
    if (a >= 0 && new RegExp(`\\b${m[1]}\\.currentTarget\\b`).test(b.slice(a))) out.push(src.slice(0, m.index).split('\n').length);
  }
  return out;
}
ok(lateCurrentTarget("b.onclick = async ev => { await x(); ev.currentTarget.textContent = 'ok'; };").length === 1, 'bộ quét bắt mẫu sai (currentTarget sau await)');
ok(lateCurrentTarget("b.onclick = async ev => { const btn = ev.currentTarget; await x(); btn.textContent = `{${1}}`; };").length === 0, 'bộ quét bỏ qua mẫu đúng (giữ phần tử trước await)');
const bad = [];
const walk = d => { for (const f of fs.readdirSync(R + d, { withFileTypes: true })) { const p = path.posix.join(d, f.name); if (f.isDirectory()) { if (!SKIP.test(p)) walk(p); } else if (p.endsWith('.js')) for (const n of lateCurrentTarget(fs.readFileSync(R + p, 'utf8'))) bad.push(`${p}:${n}`); } };
walk('web/js'); walk('extension');
ok(!bad.length, `không hàm async nào đọc ev.currentTarget sau await${bad.length ? ' → ' + bad.join(', ') : ''}`);
{ const st = fs.readFileSync(R + 'web/js/study.js', 'utf8'), g = st.slice(st.indexOf("$('#genSave').onclick"), st.indexOf("$('#flipBtn').onclick"));
  ok(/const btn = ev\.currentTarget;[\s\S]*await Cards\.update[\s\S]*btn\.textContent = '✓ ' \+ t\('Đã lưu'\)/.test(g), '#/review nút Lưu câu: giữ nút trước await rồi mới ghi "✓ Đã lưu"'); }
if (fail) process.exit(1);
