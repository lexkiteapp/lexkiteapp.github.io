// Bài học dùng được chỉ bằng bàn phím + trình đọc màn hình (LEARN-UX-GAP #1): mọi bài (EN lesson/ui.js, ngôn ngữ đích espr.js, phát âm pron-ui, đề thi exam-ui)
// đọc kết quả đúng/sai + đáp án qua MỘT vùng aria-live (Sfx.verdict trong game.js, cũng là đường của Sfx.answer); bài đích có phím 1–9 / Enter như bài tiếng Anh.
// Kiểm tĩnh (add-on cùng bản); hành vi thật + tắt mạng: scripts/test/learn-walk.mjs (Playwright, workflow Learn walk).
import fs from 'node:fs';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
for (const root of ['web', 'extension/app']) {
  const rd = p => fs.readFileSync(`${root}/${p}`, 'utf8');
  const game = rd('js/game.js');
  ok(/const verdict = Sfx\.verdict = \(ok, a\) => say\(ok \? tt\('Chính xác!'\) : a \? `\$\{tt\('Chưa đúng'\)\}\. \$\{tt\('Đáp án'\)\}: \$\{a\}` : tt\('Chưa đúng'\)\)/.test(game), `${root}: Sfx.verdict đọc "Chính xác!" / "Chưa đúng. Đáp án: …"`);
  ok(/r\.setAttribute\('aria-live', 'polite'\)/.test(game) && /verdict\(ok, o\.answer\)/.test(game), `${root}: say() là vùng aria-live polite; Sfx.answer dùng chung verdict (không lặp chuỗi)`);
  ok(/react\(ok, r\.combo\); try \{ Sfx\.verdict\(ok, it\.type === 'match' \? '' : it\.answer\); \}/.test(rd('js/lesson/ui.js')), `${root}: bài tiếng Anh đọc đúng/sai + đáp án`);
  const es = rd('js/espr.js');
  ok(/\(ok \? Sfx\.correct : Sfx\.wrong\)\(\); Sfx\.verdict\(ok, ans\);/.test(es), `${root}: bài đích đọc đúng/sai + đáp án`);
  ok(/Sfx\.verdict\(ok, it\.a\)/.test(rd('cpack/es-app/pron-ui.js')) && /Sfx\.verdict\(ok, ans\)/.test(rd('cpack/es-app/exam-ui.js')), `${root}: phát âm + đề thi đích đọc đúng/sai`);
  ok(/kbBody = body; kbPick = pick; if \(!kbOn\) \{ kbOn = 1; document\.addEventListener\('keydown', kb\); \}/.test(es), `${root}: opts() gắn một bộ nghe phím duy nhất (bài ngày, phát âm, đề thi dùng chung)`);
  ok(/if \(!kbBody \|\| !kbBody\.isConnected \|\| e\.defaultPrevented \|\| e\.isComposing \|\| e\.ctrlKey \|\| e\.metaKey \|\| e\.altKey \|\| tg\.closest\('input,textarea,select'\)\) return;/.test(es), `${root}: phím chỉ chạy khi câu đích đang hiện, không cướp ô gõ/phím tắt/IME`);
  ok(/\/\^\[1-9\]\$\/\.test\(e\.key\) && !nx/.test(es) && /o && !o\.disabled/.test(es), `${root}: 1–9 chọn phương án (khoá sau khi chấm)`);
  ok(/if \(nx\) \{ if \(!tg\.closest\('button,a'\)\) \{ e\.preventDefault\(\); nx\.click\(\); \} return; \}/.test(es), `${root}: Enter ở tấm phản hồi = Tiếp tục`);
  ok(/chk && !chk\.disabled && chk\.offsetParent && \(!tg\.closest\('button,a'\) \|\| \(tg\.closest\('\[data-o\]'\) \|\| \{\}\)\.dataset\?\.o === kbPick\)/.test(es), `${root}: Enter = Kiểm tra, cả khi đang đứng trên phương án vừa chọn`);
}
const walk = fs.readFileSync('scripts/test/learn-walk.mjs', 'utf8');
ok(/await ctx\.setOffline\(true\)/.test(walk) && /kbRun\('offline-es'\)/.test(walk) && /aria-live đọc đúng\/sai/.test(walk), 'learn-walk đo bàn phím + aria-live + bài ngày khi tắt mạng');
console.log(fails ? `✗ lesson-a11y: ${fails}/${n} lỗi` : `✓ lesson-a11y: ${n} kiểm tra (aria-live đúng/sai mọi bài, bàn phím bài đích, learn-walk tắt mạng)`);
process.exit(fails ? 1 : 0);
