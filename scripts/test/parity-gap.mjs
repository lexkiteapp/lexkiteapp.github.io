// scripts/target/parity-gap.mjs: đọc đúng SCORE.md thật, tổng điểm mất + điểm hiện có ≈ 100, thứ tự giảm dần. Không mạng.
import fs from 'node:fs';
import { parse, gaps } from '../target/parity-gap.mjs';
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.error('✗ ' + m); } };
const P = parse(fs.readFileSync('content/pipeline/SCORE.md', 'utf8'));
ok(['es', 'fr', 'ja', 'ko', 'pt'].every(l => P[l] && P[l].parts.length >= 9 && typeof P[l].score === 'number'), 'đủ 5 ngôn ngữ đích, mỗi nơi ≥ 9 thành phần');
for (const [l, L] of Object.entries(P)) { const lost = L.parts.reduce((a, p) => a + p.lost, 0); ok(L.score <= 100 - lost + 0.01 && 100 - lost - L.score < 4, `${l}: 100 − điểm mất (${lost.toFixed(1)}) xấp xỉ điểm (${L.score}), lệch < 4`); }
const g = gaps({ score: 70, parts: [{ name: 'a', lost: 1 }, { name: 'b', lost: 5 }, { name: 'c', lost: 0 }] }, 85);
ok(g.need === 15 && g.lost.map(p => p.name).join() === 'b,a', 'gaps: bỏ phần đủ điểm, nhiều nhất trước, need = target − điểm');
const T = parse('## Ngang EN xx\n\n| Thành phần | Có / chuẩn | % | Trọng số |\n|---|---|---|---|\n| truyện (chưa làm) | 0 / 30 | 0% | 10 |\n');
ok(T.xx && T.xx.parts[0].name === 'truyện' && T.xx.parts[0].lost === 10, 'parse: bỏ hậu tố (chưa làm), tính lost');
console.log(bad ? `✗ parity-gap: ${bad}/${n} lỗi` : `✓ parity-gap: ${n} kiểm tra`); process.exit(bad ? 1 : 0);
