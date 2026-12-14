// Hồi quy "monitor mù" 14/12: content-score đọc stories.json bằng .stories nên fr/pt luôn 0 truyện (stories.json = {items:[…]}).
// Cổng: mọi content/target/<tl>/stories.json có đủ dạng đọc được và scorer đọc đúng .items.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync('scripts/content-score.mjs', 'utf8');
assert.match(src, /st\?\.items/, 'content-score phải đọc stories.json qua .items');
let n = 0;
for (const tl of fs.readdirSync('content/target')) {
  const f = `content/target/${tl}/stories.json`;
  if (!fs.existsSync(f)) continue;
  const j = JSON.parse(fs.readFileSync(f, 'utf8')), arr = Array.isArray(j) ? j : j.items || j.stories;
  assert.ok(Array.isArray(arr) && arr.length > 0, `${f}: không đọc được danh sách truyện`);
  n += arr.length;
}
console.log(`✓ parity-stories: ${n} truyện đọc được, scorer dùng .items`);
