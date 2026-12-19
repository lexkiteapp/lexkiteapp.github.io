// Dựng gói web/cpack/pron-l1/<l1>.js từ content/pron/l1-hard/<l1>.json (nguồn duy nhất; Muse thêm mục/trường → chạy lại).
// Gói gọn: [id, ipa, [[a,b]…], mẹo L1, lỗi EN, câu luyện, ảnh? , mẹo khẩu hình L1?] – 2 trường cuối tùy chọn (img, mouth_l1) để nạp gói Muse sau mà không đổi mã.
// Chạy: node scripts/pron/build-l1-pack.mjs [--check]  (--check: lỗi nếu gói lệch nguồn)
import fs from 'node:fs';
const L1 = ['vi', 'ja', 'ko', 'zh', 'es', 'fr', 'pt', 'de', 'ar', 'th', 'hi', 'id', 'ru', 'tr', 'it'];
export const pack = l => {
  const a = JSON.parse(fs.readFileSync(`content/pron/l1-hard/${l}.json`, 'utf8')).items;
  const items = a.map(x => { const r = [x.id, x.ipa, x.pairs.map(p => [p.a, p.b]), x.tip_l1, x.loi_en, x.luyen_en]; if (x.img || x.mouth_l1) r.push(x.img || '', x.mouth_l1 || ''); return r; });
  return `/* Âm khó theo tiếng mẹ đẻ (${l}) – SINH từ content/pron/l1-hard/${l}.json bằng scripts/pron/build-l1-pack.mjs, đừng sửa tay. */\n(window.PRON_L1=window.PRON_L1||{})[${JSON.stringify(l)}]=${JSON.stringify(items)};\n`;
};
if (process.argv[1] && process.argv[1].endsWith('build-l1-pack.mjs')) {
  const chk = process.argv.includes('--check'); let bad = 0;
  for (const l of L1) { const f = `web/cpack/pron-l1/${l}.js`, s = pack(l); if (chk) { if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) { console.error('✗ lệch nguồn: ' + f); bad++; } } else fs.writeFileSync(f, s); }
  if (bad) process.exit(1); console.log(chk ? '✓ pron-l1 pack khớp nguồn' : '✓ đã dựng 15 gói');
}
