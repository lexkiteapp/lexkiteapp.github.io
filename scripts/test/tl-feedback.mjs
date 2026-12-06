// Phản hồi đúng/sai bài ngôn ngữ đích (web/js/espr.js – audit UI/UX 06/12): dòng phụ (bản dịch câu) nằm TRONG tấm phản hồi, câu từ mới có "từ = nghĩa + câu ví dụ"
// thay cho phần "vì sao" ngữ pháp, số lẻ phương án trong lưới 2 cột thì ô cuối trải hết hàng (không để trống 1 ô). Kiểm tĩnh; hành vi chạy thật: es-practice/es-path (jsdom).
import fs from 'node:fs';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } };
for (const f of ['web/js/espr.js', 'extension/app/js/espr.js']) {
  const s = fs.readFileSync(f, 'utf8');
  ok(/if \(tr\) \(f\.querySelector\('\.lsn-fb'\) \|\| f\)\.insertAdjacentHTML\('afterbegin', tr\)/.test(s) && !/if \(tr\) f\.insertAdjacentHTML/.test(s), `${f}: dòng phụ chèn vào .lsn-fb trong tấm phản hồi, không lên đầu #lsnFoot`);
  ok(/const word = mean \|\| it\[0\] === 'v'/.test(s) && /: word && wg \? `<div class="lsn-fb/.test(s), `${f}: câu từ mới có hộp từ = nghĩa (+ câu ví dụ đủ)`);
  ok(/const tr = !typed && !build && !word && it\[5\]/.test(s), `${f}: câu từ mới không lặp nghĩa ở dòng phụ`);
  ok(/if \(list\.length % 2 && getComputedStyle\(body\)\.gridTemplateColumns\.split\(' '\)\.length === 2\) body\.lastChild\.style\.gridColumn = '1 \/ -1'/.test(s), `${f}: số lẻ phương án → ô cuối trải hết hàng`);
}
console.log(fails ? `✗ tl-feedback: ${fails} lỗi` : '✓ tl-feedback: phản hồi đích gọn trong tấm, có giải thích câu từ mới, lưới không hở');
process.exit(fails ? 1 : 0);
