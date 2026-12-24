// Khoá: chữ có dấu tô sáng [[…]] và chữ app thực sự đọc (đã bỏ dấu) phải cùng khóa giọng; kho giọng không còn dấu.
import fs from 'node:fs'; import assert from 'node:assert/strict'; import { collect } from '../sentence-audio/corpus.mjs';
const g = {}; new Function('self', fs.readFileSync('web/js/listen/kvoice.js', 'utf8'))(g); const K = g.KVoice;
for (const t of ["I[['ll open]] the window.", 'Mai is [[the tallest]] in our class. [[My]] friend lives in [[Hue]].']) {
  const app = t.replace(/\[\[|\]\]/g, '');
  assert.equal(K.lineKey('af_heart', t), K.lineKey('af_heart', app), 'khóa lệch: ' + t);
  assert.deepEqual(K.split(t), K.split(app), 'tách câu lệch: ' + t);
}
assert.equal(K.lineKey('af_heart', '  I like tea.  '), K.lineKey('af_heart', 'I like tea.'), 'khoảng trắng đầu/cuối không đổi khóa giọng');
const bad = [...collect().jobs.values()].filter(j => /\[\[|\]\]/.test(j.text));
assert.equal(bad.length, 0, 'kho giọng còn dấu [[ ]]: ' + bad.slice(0, 3).map(j => j.text).join(' | '));
console.log('✓ audio-brackets');
