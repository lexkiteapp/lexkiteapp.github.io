// Kiểm tra chất lượng bản dịch giao diện cho MỌI ngôn ngữ (chạy trong ship & GitHub Action):
//   1. Đủ khóa: mỗi chuỗi tiếng Anh (en.js) phải có bản dịch ở từng ngôn ngữ
//   2. Giữ nguyên biến {n} và thẻ HTML <b>…</b>
//   3. Không lẫn tiếng: bản dịch không được còn chữ tiếng Việt có dấu
//   4. Không mắc lỗi dịch máy đã biết (CV/Lebenslauf cho "Resume", "nhìn lên" cho "Look up"…)
//   5. Nội dung học tiếng Anh trong khóa (“could of”, so + adj + that, câu mẫu, tiêu đề cấu trúc…) còn NGUYÊN VĂN trong bản dịch
//      (ngoặc kiểu 「」 « » „“ đều được) – quy tắc trích đoạn ở scripts/i18n-english.mjs, dùng chung với gen-i18n.mjs
//   6. Nhãn ngắn (≤ 3 từ) phải có bản dịch tay trong scripts/i18n-fixed.json (cảnh báo – dịch máy hay sai nghĩa chữ ngắn)
// Dùng: node scripts/i18n-qa.mjs            → báo lỗi, thoát mã 1 nếu có lỗi nghiêm trọng (1–5)
//       node scripts/i18n-qa.mjs --short    → liệt kê nhãn ngắn chưa có bản dịch tay
import fs from 'fs';
import { missingSegments } from './i18n-english.mjs';
import { VI, BAD, BAD_ES, INFORMAL } from './lib/i18n-rules.mjs';
const R = process.env.LK_I18N_ROOT ? new URL('file://' + process.env.LK_I18N_ROOT.replace(/\/?$/, '/')) : null, S = R ? new URL('scripts/', R) : new URL('./', import.meta.url); // LK_I18N_ROOT: chỉ cho test (mẫu giả); không đặt = chạy repo thật
const root = R ? new URL('web/js/i18n/', R) : new URL('../web/js/i18n/', import.meta.url), src = R ? new URL('i18n/ui/', R) : new URL('../i18n/ui/', import.meta.url); // en: web/js/i18n · 13 ngôn ngữ: NGUỒN i18n/ui (gói chạy khóa băm kiểm riêng ở dưới)
const langs = fs.readFileSync(new URL('i18n-langs.txt', S), 'utf8').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));
const fixed = JSON.parse(fs.readFileSync(new URL('i18n-fixed.json', S), 'utf8'));
const load = (f, base = root) => { const g = {}; new Function('self', fs.readFileSync(new URL(f, base), 'utf8'))(g); return g.I18N_DICT; };
const EN = load('en.js').en;
const lazyGroups = ((fs.readFileSync(new URL('build-i18n.sh', S), 'utf8').match(/^LAZY="([^"]*)"/m) || [])[1] || '').split(/\s+/).filter(Boolean);
for (const g of lazyGroups) Object.assign(EN, load(`en/${g}.js`).en);
const vars = s => (String(s).match(/\{[a-zA-Z0-9_]+\}/g) || []).sort().join(',');
const tags = s => (String(s).match(/<\/?[a-z]+/gi) || []).map(x => x.toLowerCase()).sort().join(',');
const short = k => String(EN[k]).trim().split(/\s+/).length <= 3 && !/[{<]/.test(EN[k]) && /[a-z]/i.test(EN[k]) && !/^[A-Z0-9 &–-]+$/.test(EN[k]) && !/IELTS|TOEIC|TOEFL|Part|Task/.test(EN[k]); // tên riêng/thuật ngữ thi giữ nguyên tiếng Anh
const legacy = JSON.parse(fs.readFileSync(new URL('i18n-register-legacy.json', S), 'utf8'));
let errors = 0; const report = [];
for (const l of langs) {
  let D;
  try {
    D = load(l + '.js', src)[l] || {};
    for (const g of lazyGroups) {
      const gf = `${l}/${g}.js`;
      if (fs.existsSync(new URL(gf, src))) Object.assign(D, load(gf, src)[l] || {});
    }
  } catch (e) { report.push(`✗ ${l}: không đọc được (${e.message})`); errors++; continue; }
  const miss = [], mix = [], bad = [], ph = [], eng = [], reg = [];
  for (const k of Object.keys(EN)) {
    const v = D[k];
    if (v == null) { miss.push(k); continue; }
    if (vars(v) !== vars(EN[k]) || tags(v) !== tags(EN[k])) ph.push(k);
    if (VI.test(v) && !VI.test(EN[k])) mix.push(k);
    if (BAD.test(v) || (l === 'es' && BAD_ES.test(v))) bad.push(k);
    if (INFORMAL[l] && INFORMAL[l].test(v) && !(legacy[l] || []).includes(k)) reg.push(k); // giọng lẫn: xưng thân mật giữa app dùng Sie/vous
    const lost = missingSegments(k, EN[k], v); if (lost.length) eng.push(`${k} ⇢ ${lost.join(' | ')}`);
  }
  const shortMissing = Object.keys(EN).filter(k => short(k) && !(fixed[k] && fixed[k][l]));
  // Nguồn bản dịch tay phải đúng Sie/vous cho khóa đang dùng: bot i18n áp lại i18n-fixed.json mỗi lần chạy, sửa ở ui/<lang> mà quên nguồn thì main đỏ lại (16/11: #1419 → bot ghi lại "du")
  if (INFORMAL[l]) for (const [k, v] of Object.entries(fixed)) if (v[l] && k in D && INFORMAL[l].test(v[l]) && !(legacy[l] || []).includes(k) && !reg.includes(k)) { reg.push(k); console.log(`  ↳ ${l}: i18n-fixed.json còn xưng thân mật (sửa ở nguồn này): ${JSON.stringify(k.slice(0, 50))}`); }
  const line = `${l}: thiếu ${miss.length} · sai biến/thẻ ${ph.length} · lẫn tiếng Việt ${mix.length} · dịch sai đã biết ${bad.length} · mất tiếng Anh mẫu ${eng.length} · lẫn xưng hô ${reg.length} · nhãn ngắn chưa dịch tay ${shortMissing.length}`;
  report.push((miss.length + ph.length + mix.length + bad.length + eng.length + reg.length ? '✗ ' : '✓ ') + line);
  for (const [name, arr] of [['thiếu', miss], ['sai biến/thẻ', ph], ['lẫn tiếng', mix], ['dịch sai', bad], ['mất tiếng Anh mẫu', eng], ['lẫn xưng hô', reg]]) if (arr.length) report.push(`   ${name}: ${arr.slice(0, 5).map(k => JSON.stringify(k)).join(', ')}${arr.length > 5 ? ' …' : ''}`);
  errors += miss.length + ph.length + mix.length + bad.length + eng.length + reg.length;
}
if (process.argv.includes('--short')) {
  const ks = Object.keys(EN).filter(short).filter(k => langs.some(l => !(fixed[k] && fixed[k][l])));
  console.log(ks.map(k => JSON.stringify(k) + ' → ' + JSON.stringify(EN[k])).join('\n')); console.log(ks.length + ' nhãn ngắn chưa đủ bản dịch tay');
  process.exit(0);
}
// Gói chạy (khóa băm) phải khớp nguồn từng chuỗi – lệch là người học thấy bản cũ/thiếu (scripts/lib/i18n-pack.mjs)
if (!R) { const { packAll } = await import('./lib/i18n-pack.mjs'); const r = packAll({ check: true }); const n = r.stale.length + r.removed.length; if (n) { report.push(`✗ gói chạy web/js/i18n lệch nguồn i18n/ui: ${n} tệp (vd. ${[...r.stale, ...r.removed][0]}) – chạy node scripts/i18n-pack.mjs`); errors += n; } }
console.log(report.join('\n'));
console.log(errors ? `✗ i18n-qa: ${errors} lỗi bản dịch` : '✓ i18n-qa: mọi ngôn ngữ đủ khóa, đúng biến, không lẫn tiếng, giữ nguyên tiếng Anh mẫu');
process.exit(errors && process.argv.includes('--strict') ? 1 : 0);
