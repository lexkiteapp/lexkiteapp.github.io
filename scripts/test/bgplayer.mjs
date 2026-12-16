// LKBg (web/cpack/bg/bgplayer.js): hàng đợi ended→câu kế, Media Session handlers, hẹn giờ theo mốc thời gian (không timer), nhớ vị trí, nạp trước ≤1 tệp, cờ tắt.
import fs from 'node:fs'; import vm from 'node:vm';
let bad = 0; const t = (n, ok) => { if (!ok) { bad++; console.error('✗', n); } };
const store = {}; const handlers = {}; let created = 0, timers = 0;
class A { constructor() { created++; this.L = {}; this.currentTime = 0; this.duration = 100; this.paused = true; this.ended = false; this.playbackRate = 1; }
  addEventListener(e, f) { (this.L[e] = this.L[e] || []).push(f); } setAttribute() {} removeAttribute() { delete this.src; } load() {}
  play() { this.paused = false; (this.L.play || []).forEach(f => f()); return Promise.resolve(); } pause() { this.paused = true; (this.L.pause || []).forEach(f => f()); }
  fire(e) { if (e === 'ended') this.ended = true; (this.L[e] || []).forEach(f => f()); } }
const g = { document: { visibilityState: 'visible', addEventListener() {}, body: { classList: { toggle() {}, remove() {} } } }, Audio: A, MediaMetadata: class { constructor(o) { Object.assign(this, o); } },
  navigator: { mediaSession: { setActionHandler: (n, f) => { handlers[n] = f; }, setPositionState() {} } }, CustomEvent: class {}, dispatchEvent() {},
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  setTimeout: () => { timers++; }, setInterval: () => { timers++; } };
g.window = g; vm.createContext(g); vm.runInContext(fs.readFileSync('web/cpack/bg/bgplayer.js', 'utf8'), g);
const B = g.LKBg; const items = [1, 2, 3].map(n => ({ url: `https://x/${n}.mp3`, title: 'T' + n }));
let idx = [], ended = 0; t('enabled mặc định', B.enabled());
B.start({ id: 'dlg1', items, onIndex: i => idx.push(i), onEnd: () => ended++ });
t('1 phần tử Audio cho cả hàng đợi (+1 nạp trước, không new Audio mỗi câu)', created <= 2);
t('đang phát câu 0', B.state().playing && B.state().i === 0);
for (const h of ['play', 'pause', 'nexttrack', 'previoustrack', 'seekto', 'seekbackward', 'seekforward', 'stop']) t('handler ' + h, typeof handlers[h] === 'function');
handlers.nexttrack(); t('next → 1', B.state().i === 1);
handlers.previoustrack(); t('prev → 0', B.state().i === 0);
B.setRate(5); t('tốc độ kẹp ≤1.25', B.state().rate === 1.25); B.setRate(0.1); t('tốc độ kẹp ≥0.75', B.state().rate === 0.75); B.setRate(1);
t('hẹn giờ 15 phút', B.setSleep(15) > Date.now() && B.setSleep(7) === 0);
B.next(); B.next(); B.next(); t('hết hàng đợi → onEnd', ended === 1);
t('không dùng timer nền', timers === 0);
t('vị trí xoá khi hết', !store['lk.bg:dlg1']);
B._reset(); B.start({ id: 'dlg2', items, from: 2 }); t('from=2', B.state().i === 2); B.pause();
t('nhớ vị trí', JSON.parse(store['lk.bg:dlg2']).i === 2);
B._reset(); B.start({ id: 'dlg2', items }); t('khôi phục từ vị trí đã lưu', B.state().i === 2);
store['lk.cfg'] = '{"bgaudio":0}'; t('kill switch bgaudio=0', !B.enabled());
const src = fs.readFileSync('web/cpack/bg/bgplayer.js', 'utf8'); t('không setTimeout/Wake Lock/AudioContext', !/setTimeout|setInterval|wakeLock|AudioContext/.test(src.replace(/\/\*[\s\S]*?\*\//, '')));
t('mountListen có (nút Nghe liên tục nằm ở gói lười, không ở khung)', typeof B.mountListen === 'function');
if (bad) process.exit(1); console.log('✓ bgplayer: hàng đợi, Media Session, hẹn giờ, nhớ vị trí, kill switch');
