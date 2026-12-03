// Unit: Speak.score (web/js/speak/score.js) – căn từ, ý định, luật đạt, hợp đồng §5 (docs/specs/play-and-speak.md) với UI.recognize giả.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const ctx = { self: {}, Date, Math, Promise, setTimeout }; ctx.self = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('web/js/speak/score.js', 'utf8'), ctx);
const S = ctx.Speak; let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const A = S.align('Could I get a medium latte, please?', 'could i get a meeting latte please');
ok(A.length === 7 && A[4].w === 'medium' && !A[4].ok && A.filter(w => w.ok).length === 6, 'align đánh dấu đúng từ sai');
ok(S.align("I'd like two, please.", "i'd like two please").every(w => w.ok), 'dấu câu / nháy không làm sai');
ok(S.align('a b c', '').every(w => !w.ok), 'không nghe được → mọi từ sai');
ok(S.intentOf('how much is it all together', [{ id: 'pay', keywords: ['how much', 'the bill'] }]) === 'pay', 'ý định theo từ khoá');
ok(S.intentOf('hello there', [{ id: 'pay', keywords: ['how much'] }]) === null, 'không khớp → null');
ok(S.pass({ text: 0.86 }) && !S.pass({ text: 0.5 }) && !S.pass({ text: 1, unclear: true }), 'luật đạt + không rõ không đạt');
// Hợp đồng: UI.recognize giả trả về câu nghe được
ctx.UI = { recognize: (t, acc, cb) => { cb.start(); setTimeout(() => { cb.end(); cb.result({ heard: 'could i get a medium latte please', score: 92 }); }, 5); return { stop() {} }; } };
const r = await S.score({ target: 'Could I get a medium latte, please?', mode: 'drill', intents: [{ id: 'order', keywords: ['latte'] }] });
for (const k of ['engine', 'text', 'words', 'fluency', 'conf', 'ms']) ok(k in r, 'hợp đồng có ' + k);
ok(r.engine === 'webspeech' && r.text === 1 && r.intent === 'order' && r.conf === 0.92 && typeof r.fluency.wpm === 'number', 'kết quả đúng');
ctx.UI = { recognize: (t, acc, cb) => { setTimeout(() => cb.error('no-speech'), 1); return { stop() {} }; } };
const u = await S.score({ target: 'Hi there', mode: 'drill' });
ok(u.unclear && u.error === 'no-speech' && u.text === 0 && !S.pass(u), 'không rõ → unclear, không đạt');
ctx.UI = { recognize: () => null }; ok((await S.score({ target: 'Hi' })).error === 'unsupported', 'không có mic → unsupported');
// Đọc dài (Thử thách 30 giây, iOS): Web Speech chỉ nghe 1 câu rồi tự dừng → phiên liên tục phải mở lại + gom mọi câu; lỗi quyền micro báo ĐÚNG mã
let starts = 0; const mkSR = script => class { constructor() { this.lang = ''; } start() { starts++; const i = starts; setTimeout(() => script(this, i), 3); } stop() { setTimeout(() => this.onend && this.onend(), 1); } abort() { this.stop(); } };
const fin = t => ({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: true })] });
ctx.UI = { recognize: () => { throw new Error('đọc dài không được dùng recognize 1 câu'); }, similarity: () => 0.9 };
ctx.SpeechRecognition = mkSR((r, i) => { if (i === 1) { r.onresult(fin('my favourite place in the city')); r.onend(); } else if (i === 2) { r.onresult(fin('is a quiet library near the river')); r.onend(); } });
const LP = 'My favourite place in the city is a quiet library near the river.';
const lp = S.score({ target: LP, mode: 'free', long: true, maxMs: 30000 }); setTimeout(S.stop, 80); const L = await lp;
ok(starts >= 2 && !L.unclear && L.heard.includes('quiet library near the river') && L.heard.includes('favourite place') && L.text > 0.8 && L.engine === 'webspeech' && !L.error, 'đọc dài: mở lại sau mỗi câu + gom hết transcript: ' + JSON.stringify(L.heard));
ctx.SpeechRecognition = mkSR(r => r.onerror({ error: 'not-allowed' }));
const P = await S.score({ target: LP, mode: 'free', long: true }); ok(P.unclear && P.error === 'not-allowed', 'đọc dài: thiếu quyền micro → error not-allowed (không phải "không nghe rõ")');
ctx.SpeechRecognition = mkSR((r, i) => { if (i < 3) r.onerror({ error: 'no-speech' }), r.onend(); });
const q = S.score({ target: LP, mode: 'free', long: true }); setTimeout(S.stop, 60); const Q = await q; ok(Q.unclear && !Q.error, 'đọc dài: im lặng thật → unclear, không mã lỗi');
delete ctx.SpeechRecognition; let mm = 0; ctx.UI = { recognize: (t, a, cb) => { mm = cb.maxMs; setTimeout(() => cb.result({ heard: 'x', score: 1 }), 1); return { stop() {} }; } };
await S.score({ target: LP, mode: 'free', long: true, maxMs: 30000 }); ok(mm === 30000, 'không có Web Speech (WKWebView) → Whisper trên máy thu đủ 30 s (maxMs)');
console.log(`speak: ${n} ok`);
