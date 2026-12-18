import assert from 'node:assert/strict';
// Câu rất dài (độc thoại Cambridge 90–150 chữ) đọc theo cụm câu ≤ 35 chữ rồi nối lặng 0,25 s (scripts/sentence-audio/speech.mjs generateLong) – đọc một mạch trượt ASR/cấu trúc ở mọi tốc độ
{
  const { chunkText, generateLong, LONG_WORDS, LONG_CHUNK, GAP_S } = await import('../sentence-audio/speech.mjs');
  const long = Array.from({ length: 12 }, (_, i) => `This is sentence number ${i} of a very long monologue about nothing at all.`).join(' ');
  const cs = chunkText(long); assert.ok(cs.length >= 3 && cs.every(c => c.split(/\s+/).length <= LONG_CHUNK + 14), 'chunkText: cụm không dài quá');
  assert.equal(cs.join(' '), long, 'chunkText: ghép lại đúng chữ gốc');
  const calls = [], tts = { generate: async (t) => { calls.push(t); return { audio: new Float32Array(2400).fill(0.1), sampling_rate: 24000 }; } };
  const a = await generateLong(tts, long, {}); assert.equal(calls.length, cs.length, 'câu dài → mỗi cụm một lượt generate');
  assert.equal(a.audio.length, 2400 * cs.length + Math.round(GAP_S * 24000) * (cs.length - 1), 'nối cụm bằng lặng GAP_S');
  calls.length = 0; await generateLong(tts, 'Short one.', {}); assert.deepEqual(calls, ['Short one.'], `câu ≤ ${LONG_WORDS} chữ giữ nguyên một lượt`);
}
console.log('✓ render-long: câu dài đọc theo cụm, câu ngắn giữ nguyên');
