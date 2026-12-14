// Mọi dấu `CSS-NOTES §n` trong web/css/*.css phải có mục "## §n" trong docs/CSS-NOTES.md (chú thích dài sống ở docs, không mất kiến thức) và ngược lại.
// Cùng luật cho web/js/app.js ↔ docs/APP-NOTES.md (BA7), cộng: chú thích mới > 120 ký tự trong app.js phải chuyển vào APP-NOTES (khung app chỉ giữ đầu + dấu).
import fs from 'fs';
import { appParts } from './lib/app-src.mjs';
import { createRequire } from 'module';
const bad = [], have = {};
const check = (doc, tag, files) => {
  const h = have[tag] = new Set([...fs.readFileSync(doc, 'utf8').matchAll(/^## §(\d+) /gm)].map(m => m[1])), used = new Set();
  for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(new RegExp(`${tag} §(\\d+)`, 'g'))) { used.add(m[1]); if (!h.has(m[1])) bad.push(`${f}: §${m[1]} thiếu trong ${doc}`); }
  for (const n of h) if (!used.has(n)) bad.push(`${doc} §${n} không còn dấu trong ${files[0].endsWith('.css') ? 'CSS' : 'app.js + tệp tách'}`);
};
check('docs/CSS-NOTES.md', 'CSS-NOTES', fs.readdirSync('web/css').filter(f => f.endsWith('.css')).map(f => `web/css/${f}`));
check('docs/APP-NOTES.md', 'APP-NOTES', appParts()); // dấu đi theo mã khi một khối tách sang tệp lười (BA8)
const app = fs.readFileSync(appParts()[0], 'utf8'); // BA0: chú thích của CHÍNH app.js (phần tử đầu) – không đọc thẳng đường dẫn
createRequire(import.meta.url)('acorn').parse(app, { ecmaVersion: 'latest', onComment: (b, text, s) => { const t = text.trim(); if (t.length > 120 && !/APP-NOTES §/.test(t)) bad.push(`web/js/app.js dòng ${app.slice(0, s).split('\n').length}: chú thích ${t.length} ký tự > 120 – giữ đầu + "… APP-NOTES §n", phần dài vào docs/APP-NOTES.md`); } });
if (bad.length) { console.error('✗ css-notes:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`✓ css-notes: ${have['CSS-NOTES'].size} chú thích dài CSS + ${have['APP-NOTES'].size} của app.js khớp dấu`);
