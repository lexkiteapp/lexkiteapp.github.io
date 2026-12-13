// Bản "cũ" = đúng cách sản xuất hiện tại (scripts/gen-audio.mjs): kokoro-js q8, spoken(), tốc độ 1, squeeze() quãng lặng ≤ 0,3 s, mp3 64 kbps, KHÔNG chuẩn hoá độ to.
//   NODE_PATH=/tmp/kk/node_modules node scripts/tts-bench/old.mjs [.tts-bench/audio]
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
import { spoken, squeeze } from '../sentence-audio/speech.mjs';
const OUT = (process.argv[2] || '.tts-bench/audio') + '/old-prod', S = JSON.parse(fs.readFileSync(new URL('./sentences.json', import.meta.url))).items;
const require = createRequire(process.env.NODE_PATH.split(':')[0] + '/'), { KokoroTTS } = require('kokoro-js');
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' });
fs.mkdirSync(OUT, { recursive: true }); const V = { ama: 'af_heart', carlos: 'am_michael' };
for (const it of S) {
  const t0 = Date.now(), a = await tts.generate(spoken(it.text), { voice: V[it.who], speed: 1 }), pcm = squeeze(a.audio), ms = Date.now() - t0;
  const b = Buffer.from(new Float32Array(pcm).buffer);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-ac', '1', '-ar', '24000', '-b:a', '64k', `${OUT}/${it.id}.mp3`], { input: b });
  fs.writeFileSync(`${OUT}/${it.id}.json`, JSON.stringify({ text: it.text, who: it.who, ms, rtf: +(ms / 1000 / (pcm.length / 24000)).toFixed(3), sr: 24000, engine: 'kokoro-js-q8' }));
}
console.log(`✓ old-prod: ${S.length}`);
