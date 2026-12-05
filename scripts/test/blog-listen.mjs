// 🎧 "Nghe bài viết" (blog) – kiểm không cần mạng/mô hình: chia câu + khóa, chọn khối trên trang build thật, gọt lặng/fade,
// nút + loader chỉ ở bài có tiếng (0 byte bài khác), nhãn đủ 15 ngôn ngữ, CSP cho Release, trình phát không bao giờ dùng giọng máy mặc định.
// e2e có tiếng thật (WebKit/iPhone/Pixel): scripts/test/blog-listen-e2e.mjs trong blog-listen.yml. Chạy: node scripts/test/blog-listen.mjs
import { JSDOM } from 'jsdom';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
import { VOICE, VOICE_NAME, ENGINE, sentences, key, norm, textHash, listenOf, labels, I18N, SEL, PILOT, LISTEN_LOADER, audioUrl, jsonPath, release, releaseOfSrc } from '../blog-listen/lib.mjs';
import { blocksOfHtml, trimPcm } from '../blog-listen/render.mjs';
import { pending, shardsFor, split, PER_SHARD } from '../blog-listen/plan.mjs';
import { SR } from '../word-audio/kokoro.mjs';
import { execFileSync } from 'node:child_process';
// plan.mjs nạp render.mjs: tham số của plan (hàng đợi "vi", "en,vi") không được làm sập lúc nạp
for (const a of ['vi', 'en,vi']) execFileSync(process.execPath, ['--input-type=module', '-e', "await import('./scripts/blog-listen/render.mjs')", '--', a], { stdio: 'pipe' });
import { CANDIDATE, voiceOf, CPS } from '../blog-listen/lib.mjs';
// ứng viên: có engine + tên giọng nhưng KHÔNG vào hàng đợi tự động (nút vẫn "Sắp có") tới khi nghe đạt
for (const l of Object.keys(CANDIDATE)) { assert.ok(!VOICE[l], `${l}: đã duyệt thì bỏ khỏi CANDIDATE`); assert.equal(voiceOf(l), 'F1'); assert.equal(ENGINE[l], 'supertonic'); }
assert.ok(!voiceOf('zh') && !voiceOf('th'));
assert.deepEqual(CPS.default, [7, 25]);
assert.equal(sentences('これは文です。次の文です！').length, 2); assert.equal(sentences('यह वाक्य है। दूसरा वाक्य।').length, 2);
import { problems, parseMeasure, encodeWithinPeak, TP_STEPS, MAX_TP } from '../blog-listen/qc.mjs';
import { stale } from '../blog-listen/prune.mjs';

// QC: bản tốt qua; lệch thời lượng, độ to, lặng, mốc → trượt
const good = { lufs: -16.2, tp: 1.1, silence: 1.2, dur: 10, expect: 10.05, meta: [['k', [[0, 5, 0, 400], [6, 9, 420, 990]]]], sentences: 2 };
assert.deepEqual(problems(good), []);
for (const bad of [{ dur: 12 }, { lufs: -30 }, { lufs: NaN }, { tp: 4 }, { silence: 9 }, { sentences: 3 }, { meta: [['k', [[0, 5, 500, 400], [6, 9, 420, 990]]]] }, { meta: [['k', [[0, 5, 0, 400], [6, 9, 420, 1200]]]] }]) assert.equal(problems({ ...good, ...bad }).length, 1, JSON.stringify(bad));
assert.deepEqual(parseMeasure('silence_duration: 1.5\n    I:         -16.2 LUFS\n    Peak:        1.1 dBFS\nsilence_duration: 2.25'), { lufs: -16.2, tp: 1.1, silence: 2.25 });
// dọn Release: chỉ bài đã gỡ hoặc bản thừa ở Release cũ; danh sách bài rỗng → không xoá
const as = [{ name: 'a.m4a', rel: 'listen-en' }, { name: 'gone.m4a', rel: 'listen-en' }, { name: 'b.m4a', rel: 'listen-en' }, { name: 'c.m4a', rel: 'listen-en' }];
assert.deepEqual(stale(as, new Set(['a', 'b', 'c']), s => ({ a: 'listen-en', b: 'listen-en-2', c: null })[s]).map(a => a.name), ['gone.m4a', 'b.m4a']);
assert.deepEqual(stale(as, new Set(), () => null), []);

// chia câu: vị trí ký tự trên chữ đã chuẩn hoá, câu dài cắt ≤ 280
const t = 'Hello   there. Is it "OK"? Yes… fine';
assert.deepEqual(sentences(t).map(([a, b]) => norm(t).slice(a, b)), ['Hello there.', 'Is it "OK"?', 'Yes…', 'fine']);
const long = ('word '.repeat(120) + 'end.').trim();
assert.ok(sentences(long).every(([a, b]) => b - a <= 280) && sentences(long).length >= 2, 'câu dài phải cắt ≤ 280 ký tự');
{ // dấu bản quyền ẩn dài giữa hai câu không được thành "câu" riêng (không có tiếng → mốc câu rỗng)
  const wm = '\u2060' + '\u200B\u2063'.repeat(300) + '\u2060', x = `Run nghĩa là chạy.${wm} Nhưng câu này khác.${wm}`;
  assert.deepEqual(sentences(x).map(([a, b]) => x.slice(a, b)), ['Run nghĩa là chạy.', `${wm} Nhưng câu này khác.`.slice(wm.length + 1)]);
  assert.deepEqual(sentences(wm), []);
  const y = 'However*, it can blur.* As a result*.*';
  assert.deepEqual(sentences(y).map(([a, b]) => y.slice(a, b)), ['However*, it can blur.', '* As a result*.*']); assert.deepEqual(sentences('* …'), []);
}
assert.equal(key(' A, an​ & The! '), 'aanthe'); // bỏ dấu, khoảng trắng, ký tự ẩn (dấu bản quyền)
assert.notEqual(textHash('en', ['a']), textHash('en', ['b'])); assert.equal(textHash('en', ['a  b']), textHash('en', ['a b']));

// khối đọc = con trực tiếp của article.post (bỏ meta, mục lục, hộp, bản quyền, nút nghe)
const html = `<main><article class="post"><h1>Title here</h1><div class="meta">Grammar · 5 min</div><button data-listen>Listen</button>
<details class="toc"><summary>Contents</summary><ol><li>x</li></ol></details><p>First para. Second sentence!</p><h2>Part</h2><ul><li>One item</li></ul>
<section class="trybox"><h2>Try</h2><p>CTA</p></section><p class="copy">© 2026</p></article><aside><p>side</p></aside></main>`;
assert.deepEqual(blocksOfHtml(html).map(b => b.text), ['Title here', 'First para. Second sentence!', 'Part', 'One item']);
assert.equal(blocksOfHtml(html)[1].s.length, 2);

// gọt lặng + fade: bỏ lặng đầu/cuối, mẫu đầu/cuối ≈ 0 (không lách cách khi nối)
const pcm = new Float32Array(SR * 2); for (let i = SR * 0.5; i < SR * 1.5; i++) pcm[i] = 0.5 * Math.sin(i / 5);
const tr = trimPcm(pcm);
assert.ok(tr.length < SR * 1.2 && tr.length > SR * 0.95, `gọt lặng: ${tr.length / SR}s`);
assert.ok(Math.abs(tr[0]) < 1e-3 && Math.abs(tr[tr.length - 1]) < 1e-3, 'fade đầu/cuối');

// nút chỉ ở bài có tiếng; thời lượng "~N min"; nhãn đúng ngôn ngữ; loader tạo <audio> trong cú chạm
for (const bad of [null, '{', '{}']) { const s = listenOf({ lang: 'vi', slug: 'x' }, () => bad); assert.match(s.button, /disabled/); assert.match(s.button, /Sắp có/); assert.doesNotMatch(s.button, /data-listen|data-src/); assert.equal(s.json, null, 'chưa có tiếng → không mốc, không loader'); }
const doc = JSON.stringify({ v: 1, src: audioUrl('en', 'x'), dur: 437, b: [] }), ls = listenOf({ lang: 'vi', slug: 'x' }, () => doc);
assert.match(ls.button, /data-listen/); assert.match(ls.button, /~7 phút/); assert.match(ls.button, /Nghe bài/);
assert.match(ls.button, /data-src="https:\/\/github\.com\/lexkiteapp\/lexkiteapp\.github\.io\/releases\/download\/listen-en\/x\.m4a"/);
assert.ok(ls.button.includes(`data-sel="${SEL.replace(/>/g, '&gt;').replace(/&gt;/g, '>')}"`) || ls.button.includes('data-sel="article.post>h1'), 'bộ chọn khối truyền cho trình phát');
assert.match(LISTEN_LOADER, /new Audio\(\)/); assert.match(LISTEN_LOADER, /\.play\(\)/); assert.match(LISTEN_LOADER, /blog-listen\.js/);
assert.ok(LISTEN_LOADER.indexOf('.play()') < LISTEN_LOADER.indexOf('createElement'), 'play() trước khi nạp script (iOS: trong cú chạm)');
const LANGS = ['vi', 'en', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'];
for (const l of LANGS) for (const k of Object.keys(I18N.en)) assert.ok(I18N[l] && I18N[l][k], `thiếu nhãn ${l}.${k}`);
assert.equal(labels('xx').listen, 'Listen');
for (const l of LANGS) assert.ok(I18N[l].left.includes('{t}') && I18N[l].voice.includes('{n}'), `nhãn ${l}: thiếu chỗ điền {t}/{n}`);
for (const l of Object.keys(VOICE)) assert.ok(VOICE_NAME[l], `thiếu tên giọng hiển thị cho ${l}`);
assert.ok(ls.button.includes('data-voice="Hải Đăng"'), 'trình phát hiện đúng tên giọng');
for (const l of Object.keys(VOICE)) assert.ok(ENGINE[l], `thiếu engine cho ${l}`);
assert.equal(textHash('en', ['a']), '8a3423d65504142a', 'thêm ngôn ngữ không được làm dựng lại bài en');

// trình phát (jsdom + âm thanh giả): "Nghe lại từ đầu" về 0:00, xoá vị trí đã lưu, phát luôn; nghe hết rồi bấm play cũng từ đầu
{
  const dom = new JSDOM('<article class="post"><h1>Title here</h1></article><button data-listen data-sel="article.post>h1" data-lang="vi" data-json="listen.json"><span class="lk-lbl"></span></button>', { url: 'https://lexkite.com/vi/blog/x/', runScripts: 'outside-only' });
  const w = dom.window; w.fetch = () => Promise.resolve({ ok: false });
  w.eval(fs.readFileSync('web/js/blog-listen.js', 'utf8'));
  const btn = w.document.querySelector('[data-listen]'), on = {};
  let plays = 0;
  const a = btn._a = { paused: false, ended: false, currentTime: 200, duration: 600, readyState: 0, addEventListener: (n, f) => { (on[n] ||= []).push(f); }, play() { plays++; this.paused = false; this.ended = false; return Promise.resolve(); }, pause() { this.paused = true; } };
  btn.setAttribute('data-l', JSON.stringify(labels('vi')));
  w.LKListen(btn);
  const again = w.document.querySelector('.lk-restart');
  assert.equal(again.getAttribute('aria-label'), 'Nghe lại từ đầu');
  w.localStorage.setItem('lk.listen:/vi/blog/x/', '200'); a.paused = true;
  again.click();
  assert.deepEqual([a.currentTime, a.paused, plays, w.localStorage.getItem('lk.listen:/vi/blog/x/')], [0, false, 1, null]);
  Object.assign(a, { paused: true, ended: true, currentTime: 600 });
  w.document.querySelector('.lk-pp').click();
  assert.deepEqual([a.currentTime, a.paused, plays], [0, false, 2], 'nghe hết → play phát lại từ đầu');
}

// build-blog nối đủ: nút, CSS, loader, chép listen.json
const bb = fs.readFileSync('scripts/build-blog.mjs', 'utf8');
for (const s of ['listenOf(p)', 'listen.button', 'listen.css', 'listen.json ? LISTEN_LOADER', 'LISTEN_LOADER', "'listen.json'"]) assert.ok(bb.includes(s), `build-blog thiếu ${s}`);
for (const s of PILOT.en) assert.ok(fs.existsSync(`content/blog/en/${s}.md`), `bài thử nghiệm không tồn tại: ${s}`);
assert.equal(jsonPath('en', 'a'), 'content/blog/listen/en/a.json');

// chia việc: chỉ bài đã đăng, bỏ bài chữ không đổi; ≤8 shard, chừa ≥16 runner; Release đầy → listen-en-2
const posts = ['old', 'new', 'future', 'done'].map((slug, i) => ({ lang: 'en', slug, publishAt: ['2026-01-01', '2026-02-01', '2030-01-01', '2026-01-02'][i] }));
const page = '<article class="post"><h1>Hi there</h1></article>';
const read = f => (f.endsWith('.html') ? page : f === jsonPath('en', 'done') ? JSON.stringify({ h: textHash('en', ['Hi there']) }) : null);
assert.deepEqual(pending('en', 'd', { now: Date.parse('2026-12-03'), posts, read }), ['new', 'old']);
assert.equal(shardsFor(0, 0), 0); assert.equal(shardsFor(160, 0), 8); assert.equal(shardsFor(160, 20), 4); assert.equal(shardsFor(160, 40), 1); assert.equal(shardsFor(3, 0), 1);
const all = Array.from({ length: 60 }, (_, i) => `s${i}`);
assert.equal(split(all, 2).flatMap(x => x.slugs.split(',')).length, 2 * PER_SHARD);
assert.equal(release('en', 2), 'listen-en-2'); assert.equal(releaseOfSrc(audioUrl('en', 'x', 'listen-en-2')), 'listen-en-2'); assert.equal(releaseOfSrc(undefined), null);

// CSP: Release (302 → release-assets) được phép phát; mốc câu cùng gốc
const csp = fs.readFileSync('web/_headers', 'utf8').match(/media-src[^;]*/)[0];
for (const h of ['https://github.com', 'https://release-assets.githubusercontent.com']) assert.ok(csp.split(/\s+/).includes(h), `media-src thiếu ${h}`);

// trình phát: không giọng máy mặc định (chỉ giọng tên Natural/Neural/Premium/Enhanced), giữ cao độ, nhớ vị trí, giữ tham chiếu utterance
const pj = fs.readFileSync('web/js/blog-listen.js', 'utf8');
new vm.Script(pj); // cú pháp
assert.match(pj, /NAT = \/natural\|neural\|premium\|enhanced\/i/); assert.match(pj, /NAT\.test\(v\.name\)/);
assert.match(pj, /L\.soon/); assert.match(pj, /preservesPitch = /); assert.match(pj, /localStorage/); assert.match(pj, /utt = new SpeechSynthesisUtterance/);
assert.ok(!/speechSynthesis\.speak\(new SpeechSynthesisUtterance/.test(pj), 'không đọc bằng giọng mặc định');
{ // đỉnh thật sau mã hoá vượt trần → mã hoá lại thấp hơn; đạt ngay thì không làm lại; vẫn vượt thì trả số đo để QC trượt
  const run = tps => { const used = []; let k = 0; const m = encodeWithinPeak(t => used.push(t), () => ({ tp: tps[k++] })); return [used, m.tp]; };
  assert.deepEqual(run([1]), [[TP_STEPS[0]], 1]);
  assert.deepEqual(run([3.1, 0.5]), [TP_STEPS.slice(0, 2), 0.5]);
  assert.deepEqual(run([3, 3, 3]), [TP_STEPS, 3]); assert.equal(MAX_TP, 2);
}
console.log(`✓ blog-listen: chia câu/khóa/băm, chọn khối trang build, gọt lặng + fade, nút chỉ ở bài có tiếng, ${LANGS.length} ngôn ngữ nhãn, CSP Release, không giọng máy mặc định`);
