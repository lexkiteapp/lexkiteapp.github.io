// Cổng --local của scripts/audio-cdn-check.mjs (npm test, không mạng) trên cây tạm (LK_AUDIO_ROOT): chỉ mục đọc được, web/audio không còn mp3, web/audio/w/index.txt phải có.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'cdnl-')), C = path.join(process.cwd(), 'scripts/audio-cdn-check.mjs'); let n = 0;
const tree = (name, { keys = ['k1', 'k2'], words = 'apple\nbanana\n', extra = [] } = {}) => {
  const r = path.join(T, name); fs.mkdirSync(path.join(r, 'web/cpack/audio'), { recursive: true });
  fs.writeFileSync(path.join(r, 'web/cpack/audio/audio-index.js'), `self.LISTEN_AUDIO = new Set(${JSON.stringify(keys)});\n`);
  if (words != null) { fs.mkdirSync(path.join(r, 'web/audio/w'), { recursive: true }); fs.writeFileSync(path.join(r, 'web/audio/w/index.txt'), words); }
  for (const f of extra) { fs.mkdirSync(path.dirname(path.join(r, f)), { recursive: true }); fs.writeFileSync(path.join(r, f), 'x'); }
  return r;
};
const run = r => spawnSync(process.execPath, [C, '--local'], { env: { ...process.env, LK_AUDIO_ROOT: r }, encoding: 'utf8', timeout: 20000, cwd: process.cwd() });
const chk = (name, opt, code, out, why) => { const r = run(tree(name, opt)); assert.equal(r.status, code, `${why} (stderr: ${r.stderr.slice(0, 200)})`); if (out) assert.match(r.stdout + r.stderr, out, why); n++; };
try {
  chk('ok', {}, 0, /2 khóa câu · 2 từ · mp3 trong repo chính: 0/, 'cây lành (2 khóa, 2 từ, 0 mp3) → 0');
  chk('ok2', { extra: ['web/audio/readme.txt', 'web/audio/l/x.mp4'] }, 0, /mp3 trong repo chính: 0/, 'tệp không phải .mp3 không bị tính');
  chk('mp3', { extra: ['web/audio/l/ab/deep.mp3'] }, 1, /mp3 trong repo chính: 1[\s\S]*kho media/, 'mp3 lạc trong web/audio (lồng sâu) → 1');
  chk('mp3top', { extra: ['web/audio/top.mp3'] }, 1, /mp3 trong repo chính: 1/, 'mp3 ngay web/audio → 1');
  chk('nowords', { words: null }, 1, /-1 từ[\s\S]*index\.txt phải có/, 'thiếu web/audio/w/index.txt → 1 (-1 từ)');
  chk('nowords-dir', { words: null }, 1, /mp3 trong repo chính: 0/, 'không có cả thư mục web/audio: đếm 0 mp3 (không ném ENOENT), vẫn đỏ vì thiếu chỉ mục từ');
  chk('nokeys', { keys: [] }, 1, /không đọc được LISTEN_AUDIO/, 'chỉ mục câu rỗng → 1');
  assert.ok(!/ENOENT/.test(run(tree('nowords2', { words: null })).stderr), 'thiếu web/audio không ném ENOENT'); n++;
  assert.equal(spawnSync(process.execPath, [C, '--local'], { encoding: 'utf8', timeout: 20000, env: { ...process.env, LK_AUDIO_ROOT: '' } }).status, 0, 'không đặt LK_AUDIO_ROOT → kiểm repo thật (đang xanh)'); n++;
} finally { fs.rmSync(T, { recursive: true, force: true }); }
console.log(`✓ audio-cdn-local: ${n} kiểm cổng --local (mp3 lạc, thiếu chỉ mục từ/câu, gốc mặc định)`);
