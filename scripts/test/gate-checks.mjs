// Cổng av3lib.gate không được MẤT kiểm tra nào (PR #4217 từng lỡ xoá "lặng mép" → issue #4391): mỗi lý do trượt bắt buộc phải còn trong mã, và edge-audit đo đúng ngưỡng.
import fs from 'node:fs'; import { edges } from '../audio-v3/edge-audit.mjs';
let bad = 0; const t = (n, ok) => { if (!ok) { bad++; console.error('✗', n); } };
const src = fs.readFileSync('scripts/audio-v3/av3lib.py', 'utf8'), g = src.slice(src.indexOf('def gate('), src.indexOf('def _measure'));
for (const [name, re] of [['WER', /return f'WER /], ['MOS (TTS)', /return f'MOS /], ['clip', /return 'clip'/], ['im lặng', /return 'im lặng'/], ['độ dài (người)', /return f'độ dài /],
  ['lặng mép', /if lead > EDGE_MAX or tail > EDGE_MAX: return f'lặng mép/], ['nghỉ giữa câu', /return f'nghỉ giữa câu/], ['tốc độ', /return f'tốc độ /]]) t('gate còn kiểm: ' + name, re.test(g));
t('EDGE_MAX = 0,35', /EDGE_MAX[^=\n]*=[^\n]*0\.35|0\.35[^\n]*EDGE_MAX/.test(src.split('\n').find(l => /^MOS_MIN/.test(l)) || ''));
const ing = fs.readFileSync('scripts/muse/ingest.py', 'utf8'); t('ingest gọi noise (SNR) trong hồ sơ người', /noise|SNR/.test(ing));
const sr = 16000, tone = n => Float32Array.from({ length: n }, (_, i) => 0.4 * Math.sin(2 * Math.PI * 150 * i / sr)), z = n => new Float32Array(n), cat = (...a) => { const o = new Float32Array(a.reduce((s, x) => s + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
const e1 = edges(cat(z(sr), tone(sr * 2), z(sr / 10))); t('edge-audit: đầu 1 s', Math.abs(e1.lead - 1) < 0.02 && e1.tail < 0.2);
const e2 = edges(cat(tone(sr * 2), z(sr))); t('edge-audit: đuôi 1 s', Math.abs(e2.tail - 1) < 0.02 && e2.lead < 0.02);
if (bad) process.exit(1); console.log('✓ gate-checks: cổng audio-v3 đủ kiểm tra bắt buộc; edge-audit đo đúng');
