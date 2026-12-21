// 🔊 Thuộc tính của hàng phát LKAudio.play (web/js/audio.js) – máy trạng thái thuần, Audio + đồng hồ giả, kịch bản ngẫu nhiên có hạt giống.
// audio-play.mjs (Chromium) kiểm vài đường thật; file này quét MỌI thứ tự sự kiện (lỗi / phát / hết / từ chối / bị ngắt / quá giờ / stop / lượt mới) và đối chiếu mô hình:
//  • mỗi lượt phát kết thúc ĐÚNG MỘT lần (onEnd hoặc onFail), không gọi lại sau stop() / lượt mới;
//  • lỗi mạng GIỮA CHỪNG (đã phát rồi mới lỗi) phải báo onFail – trước đây im lặng, bài học chờ onEnd mãi;
//  • bị giọng khác ngắt lúc đang tải (AbortError) thì thôi hẳn – trước đây đồng hồ 7 giây vẫn chạy rồi phát lại "tiếng ma" đè lên giọng mới.
// Chạy: node scripts/test/audio-queue-props.mjs
import fs from 'node:fs'; import vm from 'node:vm';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; if (fails <= 10) console.log('✗', m); } };
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = rng(20261221), int = k => Math.floor(R() * k), pick = a => a[int(a.length)];

// ---------- Môi trường giả ----------
let clock = 0, tid = 0; const timers = new Map(), els = [];
const advance = ms => { const end = clock + ms; for (;;) { let best = null; for (const t of timers.values()) if (t.at <= end && (!best || t.at < best.at || (t.at === best.at && t.id < best.id))) best = t; if (!best) break; timers.delete(best.id); clock = best.at; best.fn(); } clock = end; };
class FakeAudio {
  constructor() { this.paused = true; this.dataset = {}; this._rej = null; els.push(this); }
  play() { this.paused = false; const el = this; return { catch(fn) { el._rej = fn; return this; }, then() { return this; } }; }
  pause() { this.paused = true; } load() {} removeAttribute() {}
}
const g = { Audio: FakeAudio, setTimeout: (fn, ms) => { timers.set(++tid, { id: tid, at: clock + (ms || 0), fn }); return tid; }, clearTimeout: id => timers.delete(id),
  addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, CustomEvent: function () {}, console: { info() {}, log() {} }, navigator: {}, Date, Math, JSON, Object, Promise,
  localStorage: { getItem: () => null, setItem() {} } };
g.self = g; vm.createContext(g);
vm.runInContext(fs.readFileSync(new URL('../../web/js/audio.js', import.meta.url), 'utf8'), g);
const A = g.LKAudio;

// ---------- Kịch bản ngẫu nhiên đối chiếu mô hình ----------
const TIMEOUT = 7000, LOADING = ['error', 'playing', 'reject', 'notallowed', 'abort', 'timeout', 'wait'], PLAYING = ['ended', 'error', 'wait', 'wait'];
let terminals = 0, mid = 0, aborts = 0;
for (let trial = 0; trial < 4000 && fails < 10; trial++) {
  timers.clear(); els.length = 0;
  const plays = [], steps = [];
  const start = () => {
    for (const p of plays) if (p.phase === 'loading' || p.phase === 'playing' || p.phase === 'aborted') p.phase = 'dead'; // lượt mới thay lượt cũ
    const urls = Array.from({ length: 1 + int(3) }, (_, i) => `https://cdn${i}.test/audio/l/t${trial}.mp3`), p = { urls, i: 0, phase: 'loading', got: [], want: [], el: null };
    plays.push(p);
    p.h = A.play(urls, { onStart: (u, i) => p.got.push('start ' + i + ' ' + (u === urls[i])), onEnd: () => p.got.push('end'), onFail: w => p.got.push('fail ' + w), onBase: (i, w) => p.got.push('base ' + i + ' ' + w) });
    p.el = els[els.length - 1]; steps.push('play×' + urls.length);
  };
  const live = p => p.phase === 'loading' || p.phase === 'playing';
  const nextBase = (p, why, at) => { p.want.push('base ' + p.i + ' ' + why); if (p.i + 1 < p.urls.length) { p.i++; p.el = els[els.length - 1]; p.deadline = at + TIMEOUT; } else { p.want.push('fail all'); p.phase = 'done'; terminals++; } };
  // Đồng hồ chạy: lượt đang tải quá 7 giây → sang gốc kế (đồng hồ mới tính từ lúc nổ)
  const tick = ms => { advance(ms); const p = plays[plays.length - 1]; while (p.phase === 'loading' && p.deadline <= clock) nextBase(p, 'timeout', p.deadline); };
  // Sự kiện lạc trên phần tử ĐÃ BỎ (lượt cũ, gốc CDN đã thử xong): không được gọi lại gì
  const stray = () => { const p = plays[plays.length - 1]; for (const e of els) { if (live(p) && e === p.el) continue; if (e.onerror) e.onerror(); if (e.onended) e.onended(); if (e.onplaying) e.onplaying(); } };
  start(); plays[0].deadline = clock + TIMEOUT;
  for (let s = 0, len = 2 + int(10); s < len; s++) {
    const p = plays[plays.length - 1], a = int(12) === 0 ? 'stop' : int(14) === 0 ? 'newplay' : p.phase === 'loading' ? pick(LOADING) : p.phase === 'playing' ? pick(PLAYING) : pick(['wait', 'stray']);
    steps.push(a);
    if (a === 'stop') { p.h.stop(); if (p.phase !== 'done') p.phase = 'dead'; }
    else if (a === 'newplay') { start(); plays[plays.length - 1].deadline = clock + TIMEOUT; }
    else if (a === 'wait') tick(pick([10, 3000, TIMEOUT, 20000]));
    else if (a === 'stray') { stray(); tick(30000); stray(); }
    else if (p.phase === 'loading') {
      const el = p.el;
      if (a === 'error') { el.onerror(); nextBase(p, 'error', clock); }
      else if (a === 'reject') { el._rej({ name: 'NotSupportedError' }); nextBase(p, 'reject', clock); }
      else if (a === 'timeout') tick(p.deadline - clock);
      else if (a === 'playing') { el.onplaying(); p.want.push('start ' + p.i + ' true'); p.phase = 'playing'; }
      else if (a === 'notallowed') { el._rej({ name: 'NotAllowedError' }); p.want.push('fail blocked'); p.phase = 'done'; terminals++; }
      else if (a === 'abort') { el.pause(); el._rej({ name: 'AbortError' }); p.phase = 'aborted'; aborts++; } // giọng khác chen vào lúc đang tải
    } else if (p.phase === 'playing') {
      const el = p.el;
      if (a === 'ended') { el.onended(); p.want.push('end'); p.phase = 'done'; terminals++; }
      else if (a === 'error') { if (el.onerror) el.onerror(); p.want.push('fail error'); p.phase = 'done'; terminals++; mid++; } // mạng rớt giữa chừng
    }
  }
  tick(60000); stray(); tick(60000); // sau cùng: không còn gì được phép nổ
  for (const [k, p] of plays.entries()) {
    const term = p.got.filter(x => x === 'end' || x.startsWith('fail')).length, starts = p.got.filter(x => x.startsWith('start')).length;
    ok(term <= 1 && starts <= 1, `#${trial}.${k} ${steps.join(',')}: tối đa 1 kết thúc + 1 bắt đầu (${p.got.join(' | ')})`);
    ok(p.got.join(' | ') === p.want.join(' | '), `#${trial}.${k} ${steps.join(',')}: được [${p.got.join(' | ')}] mong [${p.want.join(' | ')}] (pha ${p.phase})`);
  }
}
// ---------- Bể 4 phần tử sau unlock(): đồng hồ của lượt ĐÃ DỪNG không được cắt lượt khác đang mượn lại đúng phần tử đó ----------
// Mạng chậm: A đang tải thì người học bấm tiếp → A.stop(); B phát xong; C mượn lại phần tử của A. Đúng 7 giây sau lúc A bắt đầu, đồng hồ quá giờ của A
// từng pause() + gỡ src phần tử ấy → câu C tắt giữa chừng và không bao giờ có onEnd (bài học đứng hình).
{
  timers.clear(); els.length = 0; clock = 0;
  let loads = 0;
  class PoolAudio { constructor() { this.paused = true; this.dataset = {}; this.tagName = 'AUDIO'; this.src = ''; els.push(this); }
    play() { this.paused = false; const el = this; return { then(f) { if (el.src.startsWith('data:')) f(); return this; }, catch(fn) { el._rej = fn; return this; } }; }
    pause() { this.paused = true; } load() { loads++; } removeAttribute(k) { if (k === 'src') this.src = ''; } }
  const g2 = { ...g, Audio: PoolAudio, HTMLMediaElement: PoolAudio, LKAudio: undefined }; g2.self = g2; vm.createContext(g2);
  vm.runInContext(fs.readFileSync(new URL('../../web/js/audio.js', import.meta.url), 'utf8'), g2);
  const B = g2.LKAudio, log = [], U = k => [`https://cdn0.test/audio/l/${k}.mp3`, `https://cdn1.test/audio/l/${k}.mp3`], cb = k => ({ onStart: () => log.push(k + ' start'), onEnd: () => log.push(k + ' end'), onFail: w => log.push(k + ' fail ' + w), onBase: (i, w) => log.push(k + ' base ' + w) });
  B.unlock(); ok(B.poolSize() === 4 && els.every(e => e.paused), 'unlock: bể 4 phần tử, đã mồi xong');
  const hA = B.play(U('a'), cb('a')), elA = hA.el; advance(1000); hA.stop();                       // A tải chậm, bị dừng ở giây 1
  const hB = B.play(U('b'), cb('b')), elB = hB.el; elB.onplaying(); advance(2000); elB.onended();     // B phát xong ở giây 3
  const hC = B.play(U('c'), cb('c')), elC = hC.el; elC.onplaying(); loads = 0;                         // C bắt đầu ở giây 3
  ok(elB !== elA && elC === elA, 'bể: B dùng phần tử khác, C mượn lại phần tử của A (đúng tình huống thật)');
  advance(5000);                                                                                       // giây 8: đồng hồ 7 giây của A đã nổ
  ok(!elC.paused && /\/c\.mp3$/.test(elC.src) && loads === 0, `giây 8: câu C vẫn đang phát, không bị đồng hồ của A tắt (paused=${elC.paused}, src=${elC.src}, load=${loads})`);
  if (elC.onended) elC.onended();
  ok(log.join(' | ') === 'b start | b end | c start | c end', `nhật ký: ${log.join(' | ')} (không có "a …" sau stop, C kết thúc bình thường)`);
}
ok(terminals > 1500 && mid > 100 && aborts > 200, `kịch bản đủ đa dạng (${terminals} kết thúc, ${mid} lỗi giữa chừng, ${aborts} lần bị ngắt)`);
console.log(fails ? `✗ audio-queue-props: ${fails}/${n} lỗi` : `✓ audio-queue-props: ${n} kiểm tra – mỗi lượt phát kết thúc đúng một lần, không tiếng ma sau khi bị ngắt/dừng`);
process.exit(fails ? 1 : 0);
