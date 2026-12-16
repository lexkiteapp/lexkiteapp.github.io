// Cổng kit-check (workflow kit-push): đối chiếu thư mục ảnh Kit với sổ content/brand/empty-state/index.json. Không mạng.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { checkKit } from '../media/kit-check.mjs';
const items = { 'a-one': { webp: 3, avif: 2 }, 'b-two': { webp: 4, avif: 1 } }, d = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-'));
const w = (n, b) => fs.writeFileSync(path.join(d, n), Buffer.alloc(b));
w('a-one.webp', 3); w('a-one.avif', 2);
assert.deepEqual(checkKit(d, items).err, []); assert.equal(checkKit(d, items).missing[0], 'b-two');
assert.match(checkKit(d, items, true).err[0], /thiếu 1 id/);
w('b-two.webp', 9); assert.ok(checkKit(d, items).err.some(e => /≠ sổ 4/.test(e)) && checkKit(d, items).err.some(e => /thiếu avif/.test(e)));
w('zzz.webp', 1); w('X_y.webp', 1); assert.ok(checkKit(d, items).err.some(e => /không có trong sổ: zzz/.test(e)) && checkKit(d, items).err.some(e => /tên lạ: X_y/.test(e)));
fs.rmSync(d, { recursive: true });
// thật: 61 ảnh Kit hiện có trong sổ, mỗi id đủ webp+avif số byte > 0
const real = JSON.parse(fs.readFileSync('content/brand/empty-state/index.json', 'utf8')).items;
for (const [k, v] of Object.entries(real)) assert.ok(v.webp > 0 && v.avif > 0 && /^[a-z0-9-]{3,60}$/.test(k), k);
console.log('kit-check: OK');
