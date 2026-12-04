// Phần thuần của embed-publish (không mạng, không ffmpeg): từ khoá, mục embed hợp lệ, gộp, đo phủ.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { videoAsset } from '../cdn/hosts.mjs';
import { assetName, wordsOf, idOf, embedEntry, mergeEmbeds, coverage } from '../lib/embed-publish.mjs';
const ep = JSON.parse(fs.readFileSync('content/video/teach2d/eps/t2_l1_ar_ajob.json', 'utf8'));
assert.deepEqual(wordsOf(ep).includes('teacher'), true);
assert.equal(idOf('t2_l1_ar_ajob'), 't2e_l1_ar_ajob');
const names = { mp4: assetName('wide.mp4', 'aaaaaaaa'), poster: assetName('wide.poster.jpg', 'bbbbbbbb'), vtt: assetName('wide.en.vtt', 'cccccccc') };
assert.deepEqual(Object.values(names), ['wide-aaaaaaaa.mp4', 'wide-poster-bbbbbbbb.jpg', 'wide-en-cccccccc.vtt']);
// CDN phải phục vụ được đúng tên này (lượt 47228390913: poster/vtt 404) – bản chép R2 và Worker
for (const n of Object.values(names)) assert.ok(videoAsset('wv-t2e_l1_ar_ajob', n), 'cdn-mirror: ' + n);
{ const { default: w } = await import('data:text/javascript;base64,' + fs.readFileSync(new URL('../../workers/media/index.js', import.meta.url)).toString('base64')), old = globalThis.fetch; globalThis.fetch = async () => new Response('x', { status: 200 });
  try { for (const n of Object.values(names)) { const r = await w.fetch(new Request('https://media.lexkite.com/video/t2e_l1_ar_ajob/' + n)); assert.equal(r.status, 200, 'worker: ' + n); assert.ok(r.headers.get('content-type'), n); } } finally { globalThis.fetch = old; } }
const e = embedEntry(ep, { score: 100 }, names, 24.04);
const m = mergeEmbeds([], [e]); assert.deepEqual(m.errors, []);
assert.equal(mergeEmbeds(m.embeds, [{ ...e, title: 'x' }]).embeds.length, 1, 'cùng id → thay, không nhân đôi');
assert.ok(mergeEmbeds([], [{ ...e, renditions: { wide: { ...e.renditions.wide, src: 'https://evil.example/x.mp4' } } }]).errors.length, 'src ngoài CDN bị chặn');
assert.deepEqual(coverage([{ words: ['teacher'] }, { words: ['zebra'] }], m.embeds), { lessons: 2, covered: 1, pct: 50 });
console.log('✓ embed-publish');
