// 🧪 Cổng GEO (ROADMAP S8): web/llms.txt – chỉ trỏ tới URL lexkite.com có thật (công cụ/uy tín lấy từ nguồn một-chỗ), có mô tả, nói rõ cấm huấn luyện AI,
// KHÔNG nới robots.txt/ai.txt, và chỉ-tăng: số liên kết không giảm dưới sàn scripts/test/seo-llms.floor. Không mạng.
import fs from 'node:fs';
import { toolPath } from '../lib/tools-links.mjs'; import { authPath } from '../lib/authority-links.mjs';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗ ' + m); } };
const T = fs.readFileSync('web/llms.txt', 'utf8'), O = 'https://lexkite.com';
const links = [...T.matchAll(/^- \[([^\]]+)\]\((https?:[^)]+)\)(?::\s*(\S.*))?$/gm)];
ok(/^# Lexkite\n> \S/.test(T), 'llms.txt: thiếu "# Lexkite" + dòng tóm tắt "> …"');
ok(/NOT be used to train/i.test(T) && /\/ai\.txt/.test(T), 'llms.txt: phải nói rõ cấm huấn luyện AI + trỏ /ai.txt');
ok(/^## /m.test(T), 'llms.txt: thiếu mục "## "');
const want = new Set([toolPath('en', 'test'), toolPath('en', 'toeic'), toolPath('en', 'band'), ...['hub', 'policy', 'corrections', 'sources', 'research'].map(k => authPath('en', k))].map(p => O + p));
const have = new Set(links.map(m => m[2]));
for (const u of want) ok(have.has(u), `llms.txt: thiếu ${u}`);
for (const m of links) {
  ok(m[2].startsWith(O + '/en/') && m[2].endsWith('/'), `llms.txt: URL phải ở ${O}/en/…/: ${m[2]}`);
  ok(m[3] && m[3].length >= 10, `llms.txt: liên kết "${m[1]}" thiếu mô tả`);
}
ok(have.size === links.length, 'llms.txt: trùng URL');
const floor = +fs.readFileSync('scripts/test/seo-llms.floor', 'utf8').trim();
ok(links.length >= floor, `llms.txt: ${links.length} liên kết < sàn ${floor} (chỉ-tăng; muốn tăng sàn thì sửa seo-llms.floor)`);
const robots = fs.readFileSync('web/robots.txt', 'utf8'), ai = fs.readFileSync('web/ai.txt', 'utf8');
ok(!/GPTBot|CCBot|ClaudeBot|Google-Extended|Bytespider/i.test(robots) || /Disallow: \//.test(robots), 'robots.txt: không mở bot huấn luyện');
ok(/^User-Agent: \*\nDisallow: \/$/m.test(ai), 'ai.txt: giữ cấm dùng nội dung cho AI');
console.log(fails ? `✗ seo-llms: ${fails}/${n} lỗi` : `✓ seo-llms: ${n} kiểm tra, ${links.length} liên kết`);
process.exit(fails ? 1 : 0);
