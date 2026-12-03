// Test dữ liệu chữ viết ja (W1a/W1b): kana có nét + ghi công KanjiVG, kanji N5–N1 đủ bộ/nét/cách đọc/ví dụ, cặp dễ lẫn hợp lệ, dung lượng gói lazy trong ngân sách.
import fs from 'node:fs';
import { check, OUT, LV, kanaList, CONFUSE } from '../target/ja-kanji.mjs';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('✗', m); } else console.log('✓', m); };
const e = check(); ok(!e.length, 'ja-kanji --check' + (e.length ? ' – ' + e.slice(0, 3).join('; ') : ''));
const k = JSON.parse(fs.readFileSync(OUT + 'kana.json', 'utf8'));
ok(Object.keys(k.hira).length === kanaList().base.length && Object.keys(k.kata).length === kanaList().base.length, 'hiragana + katakana đủ 46 + dakuten + chữ nhỏ');
ok(k.hira['し'].r === 'shi' && k.hira['ん'].r === 'n' && k.kata['ツ'].s.length === 3, 'romaji/nét mẫu: し=shi, ん=n, ツ 3 nét');
ok(k.yoon.length === 33 && k.yoon.some(y => y.h === 'きゃ' && y.r === 'kya'), 'yōon 33 tổ hợp, きゃ=kya');
ok(CONFUSE.length >= 15, 'cặp dễ lẫn ≥ 15');
const sz = fs.readdirSync(OUT).filter(f => /^(kana|kanji-N\d)\.json$/.test(f)).reduce((a, f) => a + fs.statSync(OUT + f).size, 0);
ok(sz < 300 * 1024, `gói kana+kanji ${Math.round(sz / 1024)} KB < 300 KB (lazy, ngoài cpack)`);
const n5 = JSON.parse(fs.readFileSync(OUT + 'kanji-N5.json', 'utf8')).kanji;
ok(n5['日'] && n5['日'].rad === 72 && n5['日'].st === 4, 'kanji 日: bộ 72, 4 nét');
if (fails) { console.error(`✗ ja-kanji: ${fails} lỗi`); process.exit(1); } console.log('✓ ja-kanji: đạt');
