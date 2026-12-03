// Sổ lastmod theo nội dung (scripts/lib/lastmod.mjs): khung/asset/thủy ấn đổi → giữ ngày; nội dung chính đổi → hôm nay;
// URL mới → ngày dự phòng; build thường không ghi sổ, LASTMOD_WRITE=1 mới ghi; bỏ URL đã gỡ theo tiền tố.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import assert from 'node:assert/strict';
import { lastmodStore, mainHash, LM_V } from '../lib/lastmod.mjs';
const today = new Date().toISOString().slice(0, 10);
const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lm-')), 'lastmod.json');
const pg = (body, shell = 'a', v = '1') => `<html><head><link href="/x.css?v=${v}"></head><body><nav>${shell}</nav><main id="nd">${body}<script>var t=${v}</script><img src="/i.png?v=${v}"></main></body></html>`;

assert.equal(mainHash(pg('hello', 'a', '1')), mainHash(pg('hello', 'b', '2')), 'khung + ?v= + script đổi không tính');
assert.equal(mainHash(pg('hel⁠⁠​⁣⁠⁠lo')), mainHash(pg('hello')), 'thủy ấn vô hình không tính');
assert.notEqual(mainHash(pg('hello')), mainHash(pg('hello world')), 'nội dung chính đổi phải tính');
// v2 (P1-10): khối dẫn xuất data-lmx (quiz nhiễu, từ liên quan, trước/sau) và thẻ/href không tính; chữ ngoài khối vẫn tính
const wd = (quiz, rel, syn) => pg(`<h1>Resolve</h1><p>to find a solution</p><p class="chips">${syn}</p><section class="qz" data-lmx aria-labelledby="h-qz"><h2>Quiz</h2><ul class="opts"><li>${quiz}</li></ul></section><section data-lmx aria-labelledby="h-r"><p class="chips">${rel}</p></section><nav class="pager" data-lmx aria-label="x"><a href="/en/words/${rel}">${rel}</a></nav>`);
assert.equal(mainHash(wd('A. settle', 'fix', '<span lang="en">settle</span>')), mainHash(wd('A. lend', 'mend', '<a href="/en/words/settle" lang="en">settle</a>')), 'kho từ thêm mục: nhiễu quiz/từ liên quan/trước-sau/span→link đổi → giữ băm');
assert.notEqual(mainHash(wd('A', 'b', 'settle')), mainHash(wd('A', 'b', 'decide')), 'từ đồng nghĩa đổi chữ → đổi băm');
assert.notEqual(mainHash(wd('A', 'b', 'x').replace('to find a solution', 'to decide firmly')), mainHash(wd('A', 'b', 'x')), 'nghĩa đổi → đổi băm');

fs.writeFileSync(f, JSON.stringify({ '/en/words/a': [mainHash(pg('A')), '2026-01-02', LM_V], '/en/words/b': [mainHash(pg('B')), '2026-01-03', LM_V], '/en/words/gone': ['x', '2026-01-01', LM_V], '/vi/blog/k': ['y', '2026-01-01'], '/en/words/old': ['băm-v1', '2026-02-02'] }));
let s = lastmodStore(f);
assert.equal(s.date('/en/words/a', pg('A', 'new shell', '9'), '2026-05-05'), '2026-01-02', 'không đổi nội dung → giữ ngày cũ');
assert.equal(s.date('/en/words/b', pg('B changed'), '2026-05-05'), today, 'đổi nội dung → hôm nay');
assert.equal(s.date('/en/words/new', pg('N'), '2026-05-05'), '2026-05-05', 'URL mới → ngày dự phòng');
assert.equal(s.date('/en/words/new2', pg('N'), '2999-01-01'), today, 'không bao giờ ở tương lai');
assert.equal(s.hash('/en/words/a'), mainHash(pg('A')));
assert.equal(s.date('/en/words/old', pg('O'), '2026-05-05'), '2026-02-02', 'mục ghi bằng băm v1 → đổi cách băm giữ ngày cũ (không đẩy cả site về hôm nay)');
delete process.env.LASTMOD_WRITE;
assert.equal(s.save({ prefixes: ['/en/words/'] }), false, 'build thường không ghi sổ');
process.env.LASTMOD_WRITE = '1';
assert.equal(s.save({ prefixes: ['/en/words/'] }), true);
const b = JSON.parse(fs.readFileSync(f, 'utf8'));
assert.equal(b['/en/words/gone'], undefined, 'URL đã gỡ trong tiền tố → xóa');
assert.ok(b['/vi/blog/k'], 'mục ngoài tiền tố (script khác) giữ nguyên');
assert.equal(b['/en/words/b'][1], today);
assert.deepEqual(b['/en/words/old'], [mainHash(pg('O')), '2026-02-02', LM_V], 'mục v1 ghi lại băm v2 + giữ ngày');
// lần build sau cùng nội dung: ngày "hôm nay" hôm trước được giữ cố định, không trôi
s = lastmodStore(f); assert.equal(s.date('/en/words/new', pg('N'), today), '2026-05-05');
assert.equal(s.date('/en/words/old', pg('O changed'), '2026-05-05'), today, 'sau khi chuyển v2: nội dung đổi thật → hôm nay');
console.log('✓ lastmod: sổ ngày sửa theo nội dung (13 trường hợp, gồm băm v2 bỏ khối dẫn xuất)');
