// Khoá cách đọc khi render: ký hiệu không đọc thành lời, quãng nghỉ giữa câu ≤ ngưỡng cổng cấu trúc.
import assert from 'node:assert/strict';
import { spoken, squeeze, KEEP_S } from '../sentence-audio/speech.mjs';
import { GAP_MAX } from '../audio/clip-gate.mjs';
assert.equal(spoken("/ I'd say not."), "I'd say not.");
assert.equal(spoken('→ The rise led to crime.'), 'The rise led to crime.');
assert.equal(spoken('employed → unemployed;'), 'employed, unemployed;');
assert.equal(spoken('= I have left.'), 'I have left.');
assert.equal(spoken('in / on / at'), 'in, on, at');
assert.equal(spoken('and/or 24/7'), 'and/or 24/7');
assert.equal(spoken('employed ⇒ unemployed'), 'employed, unemployed', '⇒ cũng không đọc thành lời');
assert.ok(KEEP_S < GAP_MAX);
const sr = 1000, part = (s, v) => Array(Math.round(s * sr)).fill(v);
const src = Float32Array.from([...part(0.5, 0), ...part(0.2, 0.5), ...part(0.48, 0), ...part(0.2, 0.5), ...part(0.2, 0), ...part(0.2, 0.5), ...part(0.6, 0)]);
const out = squeeze(src, sr);
assert.equal(src.length - out.length, 180, 'chỉ rút quãng 0,48 s → 0,3 s; lặng đầu/cuối và nghỉ ngắn giữ nguyên');
assert.equal(out.filter(x => x).length, 600, 'không mất mẫu tiếng');
// tiếng nhỏ (−35 dB, trên sàn lặng −42 dB) giữa câu là TIẾNG, không phải lặng: không được rút
const qs = Float32Array.from([...part(0.5, 0), ...part(0.2, 0.5), ...part(0.48, 0.0178), ...part(0.2, 0.5), ...part(0.5, 0)]);
assert.equal(squeeze(qs, sr).length, qs.length, 'đoạn −35 dB giữa câu không bị coi là lặng (sàn −42 dB)');
const ql = Float32Array.from([...part(0.5, 0), ...part(0.2, 0.5), ...part(0.48, 0.0063), ...part(0.2, 0.5), ...part(0.5, 0)]);
assert.equal(ql.length - squeeze(ql, sr).length, 180, 'đoạn −44 dB (dưới sàn) vẫn là lặng và bị rút 0,48 → 0,3 s');
console.log('✓ audio-speech');
