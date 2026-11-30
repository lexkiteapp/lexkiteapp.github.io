// Dựng content/target/ja/placement.json (kiểm tra cấp độ N5→N2) từ tệp nguồn gọn: dòng "JLPT/CEFR/câu có ___/đáp án/sai1/sai2/sai3/en"
// Dùng: node scripts/target/ja-placement-build.mjs <tệp nguồn>
import fs from 'node:fs';

const items = [];
fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').forEach((l, i) => {
  const p = l.split('/'), [jlpt, level, s, a] = p, en = p[p.length - 1], wr = p.slice(4, -1);
  if (!s.includes('___') || new Set([a, ...wr]).size !== wr.length + 1 || wr.length < 2) throw new Error('dòng lỗi: ' + l);
  const o = [...wr]; o.splice((i * 3 + 1) % (o.length + 1), 0, a);
  items.push({ id: `pl-${String(i + 1).padStart(2, '0')}`, jlpt, level, s, a, o, en });
});
fs.writeFileSync('content/target/ja/placement.json', JSON.stringify({ _doc: 'Kiểm tra cấp độ trong khóa Nhật: câu điền từ N5→N2 (A1→B2), dễ → khó', items }, null, 1) + '\n');
console.log('✓ placement', items.length);
