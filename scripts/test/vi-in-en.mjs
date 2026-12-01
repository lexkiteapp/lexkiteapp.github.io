// Cổng "tiếng Việt lọt vào giao diện en" (tĩnh, không DOM, không mạng): bài ngữ pháp soạn bằng tiếng Việt, người học chọn en/15 ngôn ngữ thấy chữ Việt khi bản dịch sẵn thiếu
// và dịch máy lúc chạy hỏng (báo lỗi 1/12/2026: Present Simple "Thói quen, hành động lặp lại"…). Luật:
//  1. MỌI chuỗi Việt của bài học phải nằm trong content/i18n/strings.json (danh sách CI dịch sẵn 15 ngôn ngữ) hoặc có en viết tay (content/i18n/en-src, content/seo-en).
//  2. Bản en VIẾT TAY chỉ được tăng: số chuỗi/bài chưa có en tay không vượt scripts/test/vi-in-en.baseline.json (--update chỉ HẠ mức, không nâng); bài đã về 0 thì khóa ở 0.
// Chạy: node scripts/test/vi-in-en.mjs [--update]
import fs from 'node:fs';
import { allViByGroup, enCovered } from '../lib/content-vi.mjs';
const BASE = 'scripts/test/vi-in-en.baseline.json';
const rd = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
const lessons = allViByGroup(), hand = enCovered('.', { hand: true }), listed = new Set(rd('content/i18n/strings.json', []).map(s => s.trim().replace(/\s+/g, ' ')));
const base = rd(BASE, {}), cur = {}; let fails = 0, unlisted = 0, total = 0;
if (Object.keys(lessons).length < 105) { console.log(`✗ chỉ nạp ${Object.keys(lessons).length} bài ngữ pháp (cần ≥ 100) – trình nạp lỗi?`); process.exit(1); }
for (const [id, set] of Object.entries(lessons)) {
  const noHand = [...set].filter(s => !hand.has(s)); cur[id] = noHand.length; total += set.size;
  const nl = noHand.filter(s => !listed.has(s)); if (nl.length) { unlisted += nl.length; fails++; console.log(`✗ ${id}: ${nl.length} chuỗi Việt không có trong strings.json (chạy node scripts/harvest-content.mjs hoặc thêm en-src) · vd “${nl[0].slice(0, 70)}”`); }
  if (base[id] === undefined ? noHand.length > 0 && Object.keys(base).length : noHand.length > base[id]) { fails++; console.log(`✗ ${id}: ${noHand.length} chuỗi chưa có en tay > mức cho phép ${base[id] ?? 0} · vd “${noHand[0].slice(0, 70)}”`); }
}
const left = Object.values(cur).reduce((a, b) => a + b, 0);
if (process.argv.includes('--update')) { const nb = {}; for (const id of Object.keys(cur).sort()) nb[id] = base[id] === undefined ? cur[id] : Math.min(base[id], cur[id]); fs.writeFileSync(BASE, JSON.stringify(nb, null, 0).replace(/,"/g, ',\n"') + '\n'); console.log('✓ cập nhật mức', BASE); process.exit(0); }
console.log(`${fails ? '✗' : '✓'} vi-in-en: ${Object.keys(lessons).length} bài · ${total} chuỗi Việt · còn ${left} chưa có en viết tay (mức cho phép giảm dần) · ${unlisted} chưa vào danh sách dịch sẵn`);
process.exit(fails ? 1 : 0);
