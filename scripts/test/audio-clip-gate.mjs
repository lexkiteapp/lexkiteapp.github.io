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
eq(clipVerdict({ ...ok, tail: null }), 'không đo được mép đầu/đuôi', 'không có số đo = trượt (fail-closed)'); eq(clipVerdict({ ...ok, head: null }) !== '', true);
eq(held([{ key: 'a' }, { key: 'b' }, { key: 'c' }, { key: 'd' }], { a: 'ok', b: 's2', c: 'pending: x' }), ['c', 'd'], 'chỉ ok/s2 được xuất bản; pending và chưa nghe (hết giờ) bị giữ');
eq(clipVerdict({ ...ok, dur: 0.04 }), 'rỗng/quá ngắn', 'clip 40 ms (≤ 50 ms) = rỗng dù mép đo được'); eq(clipVerdict({ ...ok, dur: 0.06, silences: [] }), '', '60 ms đo được thì không bị coi là rỗng');
eq(clipVerdict({ ...ok, silences: [{ start: 1, end: 1.1 }, { start: 2, end: 2.5 }] }).startsWith('im lặng 500 ms'), true, 'nhiều quãng lặng: lấy quãng DÀI NHẤT (không phải ngắn nhất)');
// main() không cần ffmpeg: PATH rỗng → inspect đo ra dur 0 → mọi clip "rỗng/quá ngắn" (trượt) – kiểm scan/check/prune trên tệp giả
{
  const { spawnSync: sp } = await import('node:child_process'), os2 = await import('node:os'), pa = await import('node:path'), G = pa.join(process.cwd(), 'scripts/audio/clip-gate.mjs');
  const T = fs.mkdtempSync(pa.join(os2.tmpdir(), 'cgm-')), env = { ...process.env, CI: '1', PATH: '/nonexistent', GITHUB_STEP_SUMMARY: '' }, w = (f, c = 'x') => fs.writeFileSync(pa.join(T, f), c), has = f => fs.existsSync(pa.join(T, f));
  const run = (...a) => sp(process.execPath, [G, ...a], { env, encoding: 'utf8', timeout: 20000 });
  try {
    for (const f of ['k9x2qz.mp3', 'A1.mp3', 'ab.txt', 'ab-s2.mp3']) w(f);
    let r = run('scan', T);
    eq([r.status, r.stdout.includes('0/1 đạt · 1 bị giữ lại'), has('k9x2qz.mp3'), has('A1.mp3'), has('ab.txt'), has('ab-s2.mp3')], [0, true, false, true, true, true], 'scan: chỉ <khóa a-z0-9>.mp3 được quét (6 ký tự, không hoa, không -s2); clip trượt bị XOÁ');
    // check: không hậu tố → ghi res "pending" + fail.json, KHÔNG xoá; có hậu tố -s2 → xoá bản hỏng
    w('todo.json', JSON.stringify([{ key: 'c1' }, { key: 'c2' }])); w('c1.mp3'); w('c1-s2.mp3'); fs.writeFileSync(pa.join(T, 'res.json'), '{}');
    const R = pa.join(T, 'res.json'), F = pa.join(T, 'fail.json'), todo = pa.join(T, 'todo.json');
    r = run('check', todo, T, '--res', R, '--fail', F);
    eq([r.status, JSON.parse(fs.readFileSync(R, 'utf8')), JSON.parse(fs.readFileSync(F, 'utf8')), has('c1.mp3')], [0, { c1: 'pending: cấu trúc – rỗng/quá ngắn' }, [{ key: 'c1' }], true], 'check: câu trượt → res pending (không còn "ok") + vào fail.json, tệp gốc giữ');
    r = run('check', todo, T, '--res', R, '--fail', F, '--suffix', '-s2');
    eq([r.status, JSON.parse(fs.readFileSync(R, 'utf8')).c1, has('c1-s2.mp3')], [0, 'pending: cấu trúc-s2 – rỗng/quá ngắn', false], 'check --suffix -s2: bản -s2 hỏng cấu trúc bị xoá, res ghi hậu tố');
    // prune: câu chưa ok/s2 → xoá cả mp3 gốc lẫn -s2 mồ côi; câu ok giữ
    for (const f of ['p1.mp3', 'p1-s2.mp3', 'p2.mp3', 'p2-s2.mp3']) w(f);
    w('todo2.json', JSON.stringify([{ key: 'p1' }, { key: 'p2' }])); fs.writeFileSync(R, JSON.stringify({ p2: 'ok' }));
    r = run('prune', pa.join(T, 'todo2.json'), T, '--res', R);
    eq([r.status, has('p1.mp3'), has('p1-s2.mp3'), has('p2.mp3'), has('p2-s2.mp3'), r.stdout.includes('xoá 2 tệp')], [0, false, false, true, true, true], 'prune: câu giữ lại mất cả bản gốc và -s2; câu ok nguyên vẹn');
    eq(run('scan', T).status, 0); eq(spawnSync(process.execPath, [G, 'scan', T], { env: { ...env, CI: '' }, encoding: 'utf8' }).status, 2, 'ngoài CI: từ chối chạy (thoát 2)');
  } finally { fs.rmSync(T, { recursive: true, force: true }); }
}
// Đường ống: thứ tự bước trong audio.yml
const wf = fs.readFileSync('.github/workflows/audio.yml', 'utf8'), at = s => { const i = wf.indexOf(s); assert.ok(i > 0, 'audio.yml thiếu: ' + s); return i; };
const seq = ['Tạo âm thanh', 'scripts/sentence-audio/todo.mjs --fresh', 'sentence-asr.py --todo .sa/todo.json --local', 'clip-gate.mjs check .sa/todo.json .media-out/audio/l --res $R --fail .sa/fail.json\n', 'sentence-audio/render.mjs .sa/fail.json', 'sentence-asr.py --cands', '--suffix -s2', 'clip-gate.mjs prune', 'clip-gate.mjs scan .media-out/audio/l', 'touch .media-out/.sa/gate-ok', "[ -f .media-out/.sa/gate-ok ] || rm -rf .media-out/audio/l", 'actions/upload-artifact@v4', 'Đẩy mp3 lên kho media', 'sentence-audio/merge.mjs .media-out/.sa/res-*.json'];
seq.reduce((p, s) => { const i = at(s); assert.ok(i > p, `thứ tự sai tại "${s}"`); n++; return i; }, 0);
assert.match(wf, /gen-audio\.mjs --index-only && node scripts\/sentence-audio\/merge\.mjs/, 'merge chạy SAU index-only (merge bỏ khóa chưa có trong chỉ mục)'); n++;
// fail-closed: bước đóng dấu chạy always() và nằm TRƯỚC upload; scan chạy cho mọi lượt (không if engine); timeout đủ cho render 150' + cổng
assert.match(wf, /Chặn xuất bản nếu cổng không xong[^\n]*\n\s+if: always\(\)/); n++;
assert.ok(!/clip-gate\.mjs scan[\s\S]{0,200}if: \$\{\{ needs\.plan\.outputs\.engine/.test(wf.split('Cổng cấu trúc cho MỌI lượt')[1].slice(0, 200)), 'scan không được gắn if engine'); n++;
assert.ok(+wf.match(/timeout-minutes: (\d+)   # render AUDIO_MIN=150/)[1] >= 150 + 45 + 25 + 30 + 20, 'timeout gen < tổng render + cổng'); n++;
const py = fs.readFileSync('scripts/sentence-asr.py', 'utf8');
assert.match(py, /WER_MAX = 0\.10/); assert.match(py, /--local/); n += 2;
console.log(`✓ audio-clip-gate: ${n} kiểm (ngưỡng cấu trúc, thứ tự cổng trước xuất bản, câu trượt không tới CDN)`);

// ffmpeg thật trên 3 tệp mẫu nhỏ (bỏ qua nếu máy không có ffmpeg – CI luôn có): lành / cắt đuôi / im lặng giữa câu
import { execFileSync, spawnSync } from 'node:child_process'; import os from 'node:os'; import path from 'node:path';
import { inspect } from '../audio/clip-gate.mjs';
if (spawnSync('ffmpeg', ['-version']).status === 0) {
  const d = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'cg-')), mk = (name, af) => { const f = path.join(d, name); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=f=300:d=1.2', '-af', af, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '64k', f]); return f; };
  const good = mk('good.mp3', 'afade=t=in:d=0.1,afade=t=out:st=1.0:d=0.2,adelay=200:all=1,apad=pad_dur=0.2'), cut = mk('cut.mp3', 'afade=t=in:d=0.1,adelay=200:all=1'),
    gap = mk('gap.mp3', 'afade=t=in:d=0.1,volume=enable=\'between(t,0.4,0.9)\':volume=0,adelay=200:all=1,apad=pad_dur=0.2');
  eq(await inspect(good), '', 'câu lành (lặng đầu/đuôi, mờ dần) đạt'); eq((await inspect(cut)).startsWith('cắt đuôi'), true, 'tiếng còn nguyên tới hết file = cắt đuôi'); eq((await inspect(gap)).startsWith('im lặng'), true, 'lặng 500 ms giữa câu trượt');
  fs.rmSync(d, { recursive: true });
}
console.log(`✓ audio-clip-gate (kèm ffmpeg thật): ${n} kiểm`);
