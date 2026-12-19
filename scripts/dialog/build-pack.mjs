// Dựng gói web/cpack/dialog/<cấp>.js từ content/muse-text/hoi-thoai/*.json (nguồn duy nhất, Muse 120 hội thoại) – cho "Hội thoại nghe-hiểu + nói" trong luồng ngày (#/dialog/<id>).
// Mỗi hội thoại cắt còn 6 lượt đầu (4–6 lượt, ROADMAP-17-12 #13). Gói A2 + B1 (cấp lộ trình ngày); B2/C1 thêm vào LEVELS khi cần.
// Mục: [id, tiêu đề, bối cảnh EN, bối cảnh VI, tên AI, vai AI, [[lời AI, [đáp A, đáp B], best 0|1, [giải thích A, B]] × 6]]
// Chạy: node scripts/dialog/build-pack.mjs [--check]  (--check: lỗi nếu gói lệch nguồn)
import fs from 'node:fs';
export const LEVELS = ['A2', 'B1'], TURNS = 6, DIR = 'content/muse-text/hoi-thoai/';
export const load = lv => fs.readdirSync(DIR).filter(f => new RegExp(`^hoithoai-${lv}-\\d+\\.json$`).test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  .flatMap(f => JSON.parse(fs.readFileSync(DIR + f, 'utf8')).dialogues).sort((a, b) => a.id.localeCompare(b.id));
export const pack = lv => {
  const a = load(lv).map(d => [d.id, d.title, d.setting, d.settingVi, d.ai.name, d.ai.role, d.turns.slice(0, TURNS).map(u => [u.ai, u.options.map(o => o.text), u.best, u.options.map(o => o.why)])]);
  return `/* Hội thoại nghe-hiểu + nói ${lv} – SINH từ content/muse-text/hoi-thoai bằng scripts/dialog/build-pack.mjs, đừng sửa tay. */\n(window.DLG=window.DLG||{})[${JSON.stringify(lv)}]=${JSON.stringify(a)};\n`;
};
if (process.argv[1] && process.argv[1].endsWith('build-pack.mjs')) {
  const chk = process.argv.includes('--check'); let bad = 0;
  for (const lv of LEVELS) { const f = `web/cpack/dialog/${lv}.js`, s = pack(lv); if (chk) { if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) { console.error('✗ lệch nguồn: ' + f); bad++; } } else fs.writeFileSync(f, s); }
  if (bad) process.exit(1); console.log(chk ? '✓ dialog pack khớp nguồn' : '✓ đã dựng ' + LEVELS.length + ' gói');
}
