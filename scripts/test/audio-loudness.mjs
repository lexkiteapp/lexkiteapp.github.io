// Chuẩn độ to giọng nói (scripts/audio/norm.mjs) – không dùng ffmpeg, chạy trong npm test:
// hằng số chuẩn KHÔNG được nới (−16 LUFS, ±1 LU, đỉnh ≤ −1 dBTP); đọc đúng kết quả ebur128; phân loại clip; mọi đường ống sinh giọng chuẩn hoá TRƯỚC khi đẩy lên kho media.
import fs from 'node:fs'; import assert from 'node:assert/strict';
import { TARGET_LUFS, MAX_TP, TOL_LU, parseSummary, inSpec } from '../audio/norm.mjs';
import { verdict, summarize } from '../audio/loudness.mjs';
let n = 0; const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
eq([TARGET_LUFS, TOL_LU, MAX_TP], [-16, 1, -1], 'chuẩn −16 LUFS ±1 LU, TP ≤ −1 dBTP không được nới');
const E = `[Parsed_ebur128_0 @ 0x1] t: 1.2 M: -20.0 S:-120.7 I: -19.0 LUFS
[Parsed_ebur128_0 @ 0x1] Summary:

  Integrated loudness:
    I:         -21.3 LUFS
    Threshold: -31.6 LUFS

  Loudness range:
    LRA:         2.4 LU
    Threshold: -41.4 LUFS
    LRA low:   -22.6 LUFS
    LRA high:  -20.2 LUFS

  True peak:
    Peak:       -3.7 dBFS`;
eq(parseSummary(E), { I: -21.3, TP: -3.7, LRA: 2.4 }, 'đọc phần Summary cuối, không lấy số đo tức thời');
eq(parseSummary(E.replace('-21.3', '-inf').replace('-3.7', '-inf')).I, -Infinity);
eq(verdict({ I: -16.9, TP: -1.2 }), 'ok'); eq(verdict({ I: -17.1, TP: -3 }), 'off'); eq(verdict({ I: -14.9, TP: -3 }), 'off');
eq(verdict({ I: -16, TP: -0.5 }), 'peak'); eq(verdict({ I: -Infinity, TP: null }), 'silent'); eq(verdict({ err: 'x' }), 'error');
eq(inSpec({ I: -15.2, TP: -1 }), true); eq(inSpec({ I: -18, TP: -2 }), false);
eq(summarize([{ f: 'a/l/x.mp3', I: -16, TP: -2 }, { f: 'a/l/y.mp3', I: -20, TP: -2 }]).l.verdicts, { ok: 1, off: 1 });
eq([inSpec({ I: -16, TP: -0.9 }), inSpec({ I: -16, TP: -0.95 }), inSpec({ I: -16, TP: -0.5 }), inSpec({ I: -16, TP: null })], [false, true, false, true], 'inSpec: đỉnh trần −1 dBTP (+0,05 bù làm tròn); chưa đo đỉnh (null) không làm trượt');
eq([inSpec({ I: -17, TP: -3 }), inSpec({ I: -17.1, TP: -3 }), inSpec({ I: -15, TP: -3 }), inSpec({ I: -14.9, TP: -3 }), inSpec({ I: -Infinity, TP: -3 }), inSpec({ I: -9, TP: -3 })], [true, false, true, false, false, false], 'inSpec: ±1 LU hai phía, -inf trượt');
eq([verdict({ I: -16, TP: null }), verdict({ I: -16, TP: -0.9 }), verdict({ I: -16, TP: -0.95 }), verdict({ I: -14, TP: -0.5 }), verdict({ err: 'x', I: -16 })], ['ok', 'peak', 'ok', 'off', 'error'], 'verdict: TP null không phải peak; lệch I ưu tiên trước peak; err ưu tiên nhất');
// CLI không cần ffmpeg: gate đọc báo cáo JSON; measure/normalize chạy với PATH rỗng (ffmpeg không tồn tại → mọi tệp lỗi/không đo được)
{
  const { spawnSync } = await import('node:child_process'), os = await import('node:os'), pa = await import('node:path'), L = pa.join(process.cwd(), 'scripts/audio/loudness.mjs');
  const T = fs.mkdtempSync(pa.join(os.tmpdir(), 'ld-')), env = { ...process.env, CI: '1', PATH: '/nonexistent' }, sh = (...a) => spawnSync(process.execPath, [L, ...a], { env, encoding: 'utf8', timeout: 20000 });
  const rep = (...vs) => { const f = pa.join(T, 'r' + Math.random() + '.json'); fs.writeFileSync(f, JSON.stringify({ summary: {}, rows: vs.map((v, i) => ({ f: `a/l/${i}.mp3`, I: -16, TP: -2, v })) })); return f; };
  try {
    eq(sh('gate', rep('ok', 'ok')).status, 0, 'gate: mọi clip ok → 0');
    for (const v of ['off', 'peak', 'silent', 'error']) { const r = sh('gate', rep('ok', v)); eq([r.status, r.stderr.includes('1/2 clip lệch chuẩn')], [1, true], `gate: 1 clip "${v}" → thoát 1`); }
    for (const f of ['x.mp3', 'y.WAV', 'z.m4a', 'w.ogg', 'v.opus', 'n.txt', 'n.json']) fs.writeFileSync(pa.join(T, f), 'x');
    const out = pa.join(T, 'o.json'), r = sh('measure', T, '--out', out), rows = JSON.parse(fs.readFileSync(out, 'utf8')).rows.map(x => pa.basename(x.f));
    eq([r.status, rows], [0, ['v.opus', 'w.ogg', 'x.mp3', 'y.WAV', 'z.m4a']], 'measure quét đúng đuôi mp3/wav/m4a/ogg/opus (không phân biệt hoa/thường), bỏ tệp khác');
    const D = pa.join(T, 'd'); fs.mkdirSync(D); fs.writeFileSync(pa.join(D, 'a.mp3'), 'x');
    let n = sh('normalize', D); eq([n.status, n.stderr.includes('a.mp3')], [1, true], 'normalize: clip lỗi → thoát 1 (không đẩy clip lệch chuẩn)');
    n = sh('normalize', D, '--only-off'); eq([n.status, n.stdout.includes('0 đã đạt chuẩn')], [1, true], '--only-off vẫn phải ĐO từng tệp (không đo được → lỗi, không coi là đã đạt)');
    eq(spawnSync(process.execPath, [L, 'normalize', D], { env: { ...env, CI: '' }, encoding: 'utf8' }).status, 2, 'ngoài CI: thoát 2');
  } finally { fs.rmSync(T, { recursive: true, force: true }); }
}
// Đường ống sinh giọng: bước chuẩn hoá nằm TRƯỚC bước đẩy mp3 lên kho media
for (const [wf, dir] of [['audio.yml', 'audio/l'], ['word-audio.yml', 'audio/w']]) {
  const y = fs.readFileSync('.github/workflows/' + wf, 'utf8'), a = y.indexOf(`loudness.mjs normalize .media-out/${dir}`), b = y.indexOf('node scripts/media/push.mjs');
  assert.ok(a > 0 && a < b, `${wf}: thiếu bước chuẩn hoá độ to trước khi đẩy lên kho media`); n++;
}
console.log(`✓ audio-loudness: ${n} kiểm – chuẩn −16 LUFS ±1 LU / TP ≤ −1 dBTP, đường ống chuẩn hoá trước khi đẩy`);
