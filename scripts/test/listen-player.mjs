// LX-1014 "nghe vài câu đầu rồi hết tiếng": trình phát Luyện nghe (web/js/listening.js Player) phải đi hết bài dù có câu
// không bao giờ báo xong – mp3 kẹt mạng (không playing/ended/error), mp3 đứng giữa chừng, utterance giọng máy mất onend (Chrome thu gom).
// Đồng hồ ảo + Audio/speechSynthesis giả, nạp file thật trong vm. Chạy: node scripts/test/listen-player.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const SRC = fs.readFileSync(new URL('../../web/js/listening.js', import.meta.url), 'utf8');

function world({ files, stuck = new Set(), stall = new Set(), lostEnd = new Set(), pauseAt = -1, deadHost = false, noSound = false }) {
  let now = 0, id = 0, failCount = 0; const timers = new Map();
  const setTimeout = (f, ms = 0) => { timers.set(++id, { at: now + ms, f }); return id; }, clearTimeout = k => timers.delete(k);
  const run = limit => { while (now < limit) { let best = null; for (const [k, v] of timers) if (!best || v.at < best[1].at) best = [k, v]; if (!best || best[1].at > limit) { now = limit; break; } timers.delete(best[0]); now = best[1].at; best[1].f(); } };
  const heard = [];
  class Audio {
    constructor() { this.paused = true; this.ended = false; this.src = ''; }
    get currentSrc() { return this.src; }
    play() {
      const line = +/l(\d+)\.mp3$/.exec(this.src)[1]; this.paused = false; this.ended = false;
      if (stuck.has(line) || (deadHost && this.src.includes('dead.test'))) return Promise.resolve(); // không bao giờ có sự kiện (gốc CDN không trả 206 → WebKit đứng im)
      setTimeout(() => {
        heard.push('f' + line); if (this.onplaying) this.onplaying();
        if (line === pauseAt) { setTimeout(() => this.pause(), 500); return; } // bị dừng từ ngoài (phím media / giọng khác)
        if (stall.has(line)) return; // phát rồi đứng yên
        setTimeout(() => { this.paused = true; this.ended = true; if (this.onpause) this.onpause(); if (this.onended) this.onended(); }, 1500);
      }, 50);
      return Promise.resolve();
    }
    pause() { if (!this.paused) { this.paused = true; if (this.onpause) this.onpause(); } }
  }
  let q = [], cur = 0;
  const speechSynthesis = {
    speaking: false,
    cancel() { const old = q; q = []; old.forEach(u => u.onerror && u.onerror({ error: 'canceled' })); },
    speak(u) {
      if (noSound) return; q.push(u); const line = u._line;
      setTimeout(() => {
        if (!q.includes(u)) return; heard.push('s' + line); if (u.onstart) u.onstart();
        if (lostEnd.has(line)) return; // Chrome thu gom utterance → không bao giờ có onend
        setTimeout(() => { q = q.filter(x => x !== u); if (u.onend) u.onend(); }, 1200);
      }, 30);
    },
  };
  class SpeechSynthesisUtterance { constructor(t) { this.text = t; this._line = cur; } }
  const N = 12, script = Array.from({ length: N }, (_, i) => ({ s: 'A', t: 'Line number ' + i + ' of the listening test.' }));
  const win = {
    setTimeout, clearTimeout, Audio, speechSynthesis, SpeechSynthesisUtterance, LISTENING: [],
    KVoice: { voices: () => ({ A: 'af', _narrator: 'bf' }), lineKey: (v, t) => 'l' + /number (\d+)/.exec(t)[1] },
    LISTEN_AUDIO: new Set(files.map(i => 'l' + i)), audioUrl: k => 'https://cdn.test/audio/l/' + k + '.mp3', audioFail: () => { failCount++; },
    ...(deadHost ? { audioUrls: k => ['https://dead.test/audio/l/' + k + '.mp3', 'https://cdn.test/audio/l/' + k + '.mp3'] } : {}),
    UI: { $: () => null, $$: () => [], esc: s => s, toast: () => {}, voicesFor: () => [], splitSentences: s => [s] },
    QE: { collect() {}, questionsHtml() {}, bandOf() {} }, App: { state: { settings: {} }, routes: {}, view: {} }, t: s => s,
  };
  win.window = win; vm.createContext(win); vm.runInContext(SRC, win);
  let ended = false, stalled = false; const states = [];
  const p = win.App.listening.Player({ speakers: { A: { accent: 'en-GB', gender: 'f' } }, script },
    { onLine: i => { cur = i; }, onEnd: () => { ended = true; }, onState: s => states.push(s), onStall: () => { stalled = true; } });
  p.play(); run(5 * 60 * 1000);
  return { heard, ended, states, p, stalled, fails: failCount };
}
const all = n => Array.from({ length: n }, (_, i) => i);

// 1) bình thường: 12 câu, file + giọng máy xen kẽ → đủ 12 câu
let r = world({ files: [0, 1, 2, 4, 5, 7, 8, 10, 11] });
assert.equal(r.ended, true); assert.equal(r.heard.length, 12, r.heard.join());
// 2) mp3 kẹt (không sự kiện) ở câu 3 → câu 3 đọc giọng máy, chuỗi đi tiếp tới hết
r = world({ files: all(12), stuck: new Set([3]) });
assert.equal(r.ended, true, 'mp3 kẹt làm dừng chuỗi: ' + r.heard.join()); assert.ok(r.heard.includes('s3')); assert.ok(r.heard.includes('f11'));
// 3) mp3 phát rồi đứng yên ở câu 5 → bỏ sang câu 6
r = world({ files: all(12), stall: new Set([5]) });
assert.equal(r.ended, true, 'mp3 đứng yên làm dừng chuỗi: ' + r.heard.join()); assert.ok(r.heard.includes('f6'));
// 4) utterance mất onend (Chrome) ở câu 4 → câu 5 vẫn đọc, đủ 12 câu đúng thứ tự
r = world({ files: [], lostEnd: new Set([4]) });
assert.equal(r.ended, true, 'giọng máy mất onend làm dừng chuỗi: ' + r.heard.join()); assert.deepEqual(r.heard, all(12).map(i => 's' + i));
// 5) bị dừng từ ngoài ở câu 2 → trình phát báo đã dừng (hiện ▶), không im lặng mà vẫn "đang phát"; giữ vị trí câu 2
r = world({ files: all(12), pauseAt: 2 });
assert.equal(r.ended, false); assert.equal(r.p.playing, false); assert.equal(r.states.at(-1), false); assert.equal(r.p.pos, 2);
// 6) gốc CDN chính đứng im (không 206) → thử gốc kế TRƯỚC giọng máy: mọi câu phát bằng file (f), 0 giọng máy (s), gốc chính bị đánh dấu hỏng
r = world({ files: all(12), deadHost: true });
assert.equal(r.ended, true, r.heard.join()); assert.deepEqual(r.heard, all(12).map(i => 'f' + i), 'phải phát file từ gốc kế, không lùi giọng máy: ' + r.heard.join()); assert.ok(r.fails >= 2); assert.equal(r.stalled, false);
// 7) KHÔNG có âm thanh nào (mọi gốc đứng im + giọng máy câm) → báo onStall (UI hiện thông báo + nút thử lại), không "Tạm dừng" im lặng mãi
r = world({ files: all(12), stuck: new Set(all(12)), noSound: true });
assert.equal(r.stalled, true, 'không báo khi hoàn toàn im lặng'); assert.equal(r.ended, false); assert.equal(r.p.playing, false); assert.equal(r.states.at(-1), false);
console.log('✓ listen-player: 12 câu liên tiếp đi hết bài dù mp3 kẹt / đứng yên / giọng máy mất onend; dừng từ ngoài → hiện ▶ (LX-1014)');
