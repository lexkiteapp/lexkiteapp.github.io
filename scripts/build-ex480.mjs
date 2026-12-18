// Gộp 24 tệp Muse (bt-01..24.json, 480 bài tập tương tác) → 4 gói lười web/cpack/ex480/ex-<loại>.js (nghe-chọn · ghép câu · sửa lỗi · hội thoại).
// Dùng: node scripts/build-ex480.mjs <thư-mục-TRA-VE>   (idempotent; bỏ trường thừa topic/focus để nhẹ).
import fs from 'node:fs';
const src = process.argv[2]; if (!src) { console.error('thiếu thư mục TRA-VE'); process.exit(2); }
const KEEP = { listen_pick: ['listen', ['id', 'level', 'script', 'question_en', 'options', 'answer', 'explain_en', 'viet_errors']], build_sentence: ['build', ['id', 'level', 'prompt_vi', 'target_en', 'chunks', 'distractors', 'explain_en', 'viet_errors']],
  fix_error: ['fix', ['id', 'level', 'wrong_en', 'options', 'answer', 'explain_en', 'viet_errors']], branch_dialog: ['branch', ['id', 'level', 'setting_en', 'npc', 'turns', 'explain_en', 'viet_errors']] };
const out = { listen: [], build: [], fix: [], branch: [] };
for (const f of fs.readdirSync(src).filter(x => /^bt-\d+\.json$/.test(x)).sort()) for (const it of JSON.parse(fs.readFileSync(`${src}/${f}`, 'utf8')).items) {
  const k = KEEP[it.type]; if (!k) throw new Error('loại lạ ' + it.type); out[k[0]].push(Object.fromEntries(k[1].map(p => [p, it[p]])));
}
fs.mkdirSync('web/cpack/ex480', { recursive: true });
for (const [k, arr] of Object.entries(out)) { fs.writeFileSync(`web/cpack/ex480/ex-${k}.js`, `/* 480 bài tập tương tác (Muse) – gói ${k}, sinh bởi scripts/build-ex480.mjs, đừng sửa tay */\n(self.EX480 = self.EX480 || {}).${k} = ${JSON.stringify(arr)};\n`); console.log(k, arr.length); }
