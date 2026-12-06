// D11a – cổng trước xuất bản cho audio câu (scripts/audio/clip-gate.mjs + audio.yml): ngưỡng không được nới, thứ tự bước đúng
// (nghe ASR → cấu trúc → render lại → cấu trúc -s2 → chặn → upload artifact → publish đẩy lên CDN), câu trượt không bao giờ tới kho media.
import fs from 'node:fs'; import assert from 'node:assert/strict';
import { GAP_MAX, SIL_DB, EDGE_DB, parseSilence, parseMean, clipVerdict, held } from '../audio/clip-gate.mjs';
let n = 0; const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
eq([GAP_MAX, SIL_DB, EDGE_DB], [0.4, -45, -30], 'ngưỡng cấu trúc (im lặng ≤ 400 ms, sàn −45 dB, mép ≤ −30 dB) không được nới');
const S = `[silencedetect @ 0x1] silence_start: -0.0021
[silencedetect @ 0x1] silence_end: 0.21 | silence_duration: 0.2121
[silencedetect @ 0x1] silence_start: 1.4
[silencedetect @ 0x1] silence_end: 2.0 | silence_duration: 0.6
[silencedetect @ 0x1] silence_start: 3.9`;
eq(parseSilence(S, 4.0), [{ start: 0, end: 0.21 }, { start: 1.4, end: 2.0 }, { start: 3.9, end: 4.0 }], 'đọc silencedetect, đuôi không có silence_end chạy tới hết file');
eq(parseMean('[Parsed_volumedetect_0 @ 0x1] mean_volume: -38.2 dB'), -38.2); eq(parseMean('mean_volume: -inf dB'), -Infinity); eq(parseMean('x'), null);
const ok = { dur: 4, silences: [{ start: 0, end: 0.21 }, { start: 3.9, end: 4 }], head: -60, tail: -55 };
eq(clipVerdict(ok), '', 'câu bình thường (lặng đầu/đuôi ngắn) đạt');
eq(clipVerdict({ ...ok, head: -12 }).startsWith('cắt đầu'), true); eq(clipVerdict({ ...ok, tail: -20 }).startsWith('cắt đuôi'), true);
eq(clipVerdict({ ...ok, head: -30 }), '', 'đúng ngưỡng −30 dB vẫn đạt'); eq(clipVerdict({ ...ok, head: -29.9 }) !== '', true);
eq(clipVerdict({ ...ok, silences: [...ok.silences, { start: 1.4, end: 1.81 }] }).startsWith('im lặng 410 ms'), true, '410 ms giữa câu trượt');
eq(clipVerdict({ ...ok, silences: [...ok.silences, { start: 1.4, end: 1.8 }] }), '', 'đúng 400 ms vẫn đạt');
eq(clipVerdict({ ...ok, silences: [{ start: 0, end: 0.9 }, { start: 3.0, end: 4 }] }), '', 'lặng dài ở ĐẦU/ĐUÔI không tính là im lặng giữa câu');
eq(clipVerdict({ dur: 0, silences: [] }), 'rỗng/quá ngắn');
eq(held([{ key: 'a' }, { key: 'b' }, { key: 'c' }, { key: 'd' }], { a: 'ok', b: 's2', c: 'pending: x' }), ['c', 'd'], 'chỉ ok/s2 được xuất bản; pending và chưa nghe (hết giờ) bị giữ');
// Đường ống: thứ tự bước trong audio.yml
const wf = fs.readFileSync('.github/workflows/audio.yml', 'utf8'), at = s => { const i = wf.indexOf(s); assert.ok(i > 0, 'audio.yml thiếu: ' + s); return i; };
const seq = ['Tạo âm thanh', 'scripts/sentence-audio/todo.mjs --fresh', 'sentence-asr.py --todo .sa/todo.json --local', 'clip-gate.mjs check .sa/todo.json .media-out/audio/l --res $R --fail .sa/fail.json\n', 'sentence-audio/render.mjs .sa/fail.json', 'sentence-asr.py --cands', '--suffix -s2', 'clip-gate.mjs prune', 'actions/upload-artifact@v4', 'Đẩy mp3 lên kho media', 'sentence-audio/merge.mjs .media-out/.sa/res-*.json'];
seq.reduce((p, s) => { const i = at(s); assert.ok(i > p, `thứ tự sai tại "${s}"`); n++; return i; }, 0);
assert.match(wf, /gen-audio\.mjs --index-only && node scripts\/sentence-audio\/merge\.mjs/, 'merge chạy SAU index-only (merge bỏ khóa chưa có trong chỉ mục)'); n++;
const py = fs.readFileSync('scripts/sentence-asr.py', 'utf8');
assert.match(py, /WER_MAX = 0\.10/); assert.match(py, /--local/); n += 2;
console.log(`✓ audio-clip-gate: ${n} kiểm (ngưỡng cấu trúc, thứ tự cổng trước xuất bản, câu trượt không tới CDN)`);
