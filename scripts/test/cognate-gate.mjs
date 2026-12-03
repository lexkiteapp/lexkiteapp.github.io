// Cổng từ đồng gốc của hàng đợi ext (scripts/lib/cognate.mjs, docs/SEO-ARCH.md §4c): cả hai nhánh + sổ thật hợp lệ. Không mạng.
import assert from 'node:assert/strict'; import fs from 'node:fs';
import { nativeGlossOk, wiktConfirms, loadCog, COG_FILE } from '../lib/cognate.mjs';
const cog = { fr: { 'influence#n': 1 } };
// nghĩa khác chữ gốc: đạt như cũ; dịch nhanh (cờ 0) / thiếu: loại như cũ
assert.equal(nativeGlossOk('de', 'influence', 'n', ['Einfluss', 2], cog), true);
assert.equal(nativeGlossOk('de', 'influence', 'n', ['Einfluss', 0], cog), false);
assert.equal(nativeGlossOk('de', 'influence', 'n', null, cog), false);
// trùng chữ gốc + Wiktionary xác nhận (có trong sổ, đúng ngôn ngữ, đúng từ loại): đạt
assert.equal(nativeGlossOk('fr', 'Influence', 'n', ['influence', 2], cog), true);
// trùng chữ gốc nhưng KHÔNG có trong sổ (ngôn ngữ khác / từ loại khác / từ khác): vẫn loại
assert.equal(nativeGlossOk('es', 'influence', 'n', ['influence', 2], cog), false);
assert.equal(nativeGlossOk('fr', 'influence', 'v', ['influence', 2], cog), false);
assert.equal(nativeGlossOk('fr', 'symptom', 'n', ['symptom', 2], cog), false);
// trùng chữ gốc nhưng cờ 0 (dịch nhanh): loại dù có trong sổ
assert.equal(nativeGlossOk('fr', 'influence', 'n', ['influence', 0], cog), false);
// wiktConfirms: đúng từ loại + đúng mã ngôn ngữ + đúng chữ
const E = [{ pos: 'noun', translations: [{ code: 'fr', word: 'influence' }, { code: 'de', word: 'Einfluss' }] }, { pos: 'verb', translations: [{ code: 'fr', word: 'influencer' }] }];
assert.equal(wiktConfirms(E, 'fr', 'influence', 'n'), true);
assert.equal(wiktConfirms(E, 'de', 'influence', 'n'), false);
assert.equal(wiktConfirms(E, 'fr', 'influence', 'v'), false);
assert.equal(wiktConfirms([], 'fr', 'influence', 'n'), false);
// sổ thật: { lang: { "từ#gpos": 1 } }, khoá chữ thường
const C = loadCog();
if (fs.existsSync(COG_FILE)) for (const [l, m] of Object.entries(C)) { assert.match(l, /^[a-z]{2}$/); for (const [k, v] of Object.entries(m)) { assert.equal(v, 1); assert.match(k, /^[^A-Z#\s]+#[a-z]+$/, `${l}/${k}`); } }
console.log(`✓ cognate-gate: 2 nhánh (đồng gốc có/không xác nhận Wiktionary) + sổ ${Object.values(C).reduce((s, m) => s + Object.keys(m).length, 0)} khoá`);
