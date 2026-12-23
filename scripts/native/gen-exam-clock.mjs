/* Native P10 – đồng hồ phòng thi: vectors sinh từ CODE THẬT web/js/exam-clock.js (ExamClock.STD, fmt, core, saved, mount) chạy NGUYÊN TỆP trong node:vm
 * với đồng hồ điều khiển được, localStorage trong bộ nhớ và một DOM tối giản (chỉ đủ cho mount: classList, textContent, hẹn giờ gọi tay). Không viết lại luật nào.
 * SwiftUI/Compose đọc native/shared/gen/vectors/exam-clock.json: bản port (LKStore.ExamClock / :core ExamClock) phải ra ĐÚNG từng ảnh chụp sau mỗi thao tác
 * → đồng hồ thi thử trên app đếm theo MỐC KẾT THÚC (không trôi khi app xuống nền), nhắc 5′/1′ đúng một lần, tự nộp khi hết giờ, không tự nộp bài cũ quá 12 giờ.
 * Chạy: node scripts/native/gen-exam-clock.mjs (ghi) · --check (so byte; scripts/test/native-exam-clock.mjs gọi). docs/plans/NATIVE-PARITY.md mục P10. */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = 'native/shared/gen/vectors/exam-clock.json';
const NOW = Date.UTC(2026, 2, 10, 9, 0, 0), plain = x => JSON.parse(JSON.stringify(x));

/** Sandbox mới = một lần "mở app": cùng `mem` (localStorage) thì là tải lại trang. */
function boot(mem, clock) {
  const store = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  const el = () => { const cls = new Set(), kids = {}, e = { isConnected: true, textContent: '', innerHTML: '', title: '', style: { setProperty() {} }, attrs: {}, cls,
    classList: { toggle: (c, on) => { on ? cls.add(c) : cls.delete(c); } }, setAttribute: (k, v) => { e.attrs[k] = v; }, appendChild: c => c,
    querySelector: s => (/data-a="p"/.test(s) && !e.practice ? null : (kids[s] ||= el())) }; return e; };
  const timers = { fn: null }, toasts = [];
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(clock.t); } static now() { return clock.t; } }
  const sb = { localStorage: store, Date: D, JSON, Math, String, Object, Array, Number, console,
    setTimeout: fn => { timers.fn = fn; return 1; }, clearTimeout: () => { timers.fn = null; }, addEventListener() {}, removeEventListener() {},
    document: { createElement: el, getElementById: () => ({}), head: { appendChild() {} }, addEventListener() {}, removeEventListener() {}, visibilityState: 'visible' },
    UI: { toast: m => toasts.push(m), esc: s => s }, t: (k, v) => (v ? k.replace(/\{(\w+)\}/g, (_, n) => v[n]) : k) };
  sb.self = sb; vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'web/js/exam-clock.js'), 'utf8'), sb);
  return { X: sb.ExamClock, store, timers, toasts, el };
}
const KEY = 'lk.xclk.', stored = (mem, key) => (KEY + key in mem ? JSON.parse(mem[KEY + key]) : null);

/** Lõi: chuỗi thao tác trên ExamClock.core(key, { store, now }) – ảnh chụp sau MỖI thao tác. */
function runCore(name, ops, mem0 = {}) {
  const mem = { ...mem0 }, clock = { t: NOW }, key = 'ielts.L'; let b = boot(mem, clock), c = b.X.core(key, { store: b.store, now: () => clock.t });
  const steps = ops.map(op => {
    const [o, a, f, l] = op;
    if (o === 'start') c.start(a, f, l); else if (o === 'adv') clock.t += a; else if (o === 'pause') c.pause(); else if (o === 'resume') c.resume();
    else if (o === 'warn') c.warn(a); else if (o === 'clear') c.clear(); else if (o === 'reload') { b = boot(mem, clock); c = b.X.core(key, { store: b.store, now: () => clock.t }); }
    else throw new Error('op ' + o);
    return { op: plain(op), at: clock.t - NOW, out: { started: c.started, paused: c.paused, secs: c.secs, leftMs: c.leftMs(), left: c.left(), warned5: c.warned(1), warned1: c.warned(2), stored: stored(mem, key) } };
  });
  return { name, key, mem: plain(mem0), steps };
}

/** Màn: ExamClock.mount – vẽ lại khi "hẹn giờ" nổ (adv = trôi thời gian rồi vẽ một lần, như app quay lại từ nền). */
function runMount(name, opt, ops, mem0 = {}) {
  const mem = { ...mem0 }, clock = { t: NOW }, key = 'mock.R', ev = { ends: 0, pauses: [] }; let b, k, host, seen = 0;
  const mountNow = o => { b = boot(mem, clock); seen = 0; host = b.el(); host.appendChild = c => { c.practice = !!opt.practice; host.kid = c; return c; }; // nút tạm dừng chỉ có ở chế độ luyện tập
    k = b.X.mount(host, Object.assign({ key, onEnd: () => ev.ends++, onPause: p => ev.pauses.push(p) }, opt, o)); };
  mountNow({ fresh: true });
  const snap = op => { const e = host.kid, fresh = b.toasts.slice(seen); seen = b.toasts.length;
    return { op: plain(op), at: clock.t - NOW, out: { text: e.querySelector('.xclk-t').textContent, left: k.left(), warn: e.cls.has('w1') ? 1 : e.cls.has('w5') ? 5 : 0, paused: !!k.paused, ended: k.ended, ends: ev.ends, toasts: fresh, stored: stored(mem, key) } }; };
  const steps = [snap(['mount', true])];
  for (const op of ops) {
    const [o, a] = op;
    if (o === 'adv') { clock.t += a; const f = b.timers.fn; b.timers.fn = null; if (f) f(); }
    else if (o === 'pause') k.pause(); else if (o === 'resume') k.resume(); else if (o === 'cap') k.cap(a); else if (o === 'done') k.done();
    else if (o === 'reload') { k.stop(); mountNow(a || {}); } else throw new Error('op ' + o);
    steps.push(snap(op));
  }
  return { name, key, opt: plain(opt), steps };
}

export function examClockVectors() {
  const X = boot({}, { t: NOW }).X, S = 1000, M = 60 * S, H = 60 * M;
  const fmt = [-5, 0, 0.2, 1, 59, 59.01, 60, 61, 299.5, 600, 3599, 3600, 3661, 4500, 36000, 86399].map(sec => ({ sec, out: X.fmt(sec) }));
  const core = [
    runCore('not started', [['adv', 5 * S], ['pause'], ['resume'], ['warn', 1]]),
    runCore('start → count down by wall clock', [['start', 1800, true], ['adv', 1], ['adv', 999], ['adv', 1], ['adv', 29 * M], ['adv', 59 * S], ['adv', 1], ['adv', 10 * M]]),
    runCore('reload keeps the end stamp', [['start', 1800, true], ['adv', 7 * M], ['reload'], ['start', 1800], ['adv', 3 * M], ['reload'], ['start', 1800]]),
    runCore('fresh=true restarts', [['start', 1800, true], ['adv', 7 * M], ['warn', 1], ['start', 1800, true]]),
    runCore('other duration under the same key restarts', [['start', 1800, true], ['adv', 7 * M], ['start', 3600]]),
    runCore('pause freezes, resume moves the end', [['start', 600, true], ['adv', 100 * S + 400], ['pause'], ['adv', 2 * H], ['pause'], ['reload'], ['start', 600], ['adv', 13 * H], ['start', 600], ['resume'], ['resume'], ['adv', 499 * S + 600], ['adv', 1]]),
    runCore('ended < 12 h ago → resumes at 0 (auto-submit)', [['start', 1800, true], ['adv', 30 * M + 12 * H], ['reload'], ['start', 1800]]),
    runCore('ended > 12 h ago → new attempt', [['start', 1800, true], ['adv', 30 * M + 12 * H + 1], ['reload'], ['start', 1800]]),
    runCore('warn bits persist', [['start', 1800, true], ['warn', 1], ['reload'], ['start', 1800], ['warn', 2], ['warn', 3], ['reload']]),
    runCore('legacy left seconds (pre-ExamClock save)', [['start', 1800, true, 500], ['adv', 500 * S]]),
    runCore('legacy left above the duration is capped', [['start', 1800, true, 9999]]),
    runCore('legacy left ≤ 0 ignored', [['start', 1800, true, 0], ['start', 1800, true, -3]]),
    runCore('clear removes the stamp', [['start', 1800, true], ['clear'], ['reload'], ['start', 1800]]),
    runCore('stored: wrong version is ignored', [['start', 1800]], { [KEY + 'ielts.L']: JSON.stringify({ v: 2, secs: 1800, end: NOW + 5 * M, paused: null, warned: 0 }) }),
    runCore('stored: secs 0 is ignored', [['start', 1800]], { [KEY + 'ielts.L']: JSON.stringify({ v: 1, secs: 0, end: NOW + 5 * M, paused: null, warned: 0 }) }),
    runCore('stored: broken JSON is ignored', [['start', 1800]], { [KEY + 'ielts.L']: '{oops' }),
    runCore('stored: valid stamp is resumed', [['start', 1800], ['adv', 4 * M]], { [KEY + 'ielts.L']: JSON.stringify({ v: 1, secs: 1800, end: NOW + 5 * M, paused: null, warned: 1 }) }),
    runCore('stored: paused stamp is resumed paused', [['start', 1800], ['adv', 20 * H], ['resume']], { [KEY + 'ielts.L']: JSON.stringify({ v: 1, secs: 1800, end: NOW - H, paused: 123456, warned: 0 }) }),
  ];
  const saved = [
    ['nothing saved', {}, 0], ['running', { v: 1, secs: 1800, end: NOW + 750 * S, paused: null, warned: 0 }, 0], ['running, 400 ms later', { v: 1, secs: 1800, end: NOW + 750 * S, paused: null, warned: 0 }, 400],
    ['ended', { v: 1, secs: 1800, end: NOW - 5 * S, paused: null, warned: 3 }, 0], ['paused', { v: 1, secs: 1800, end: NOW - H, paused: 90500, warned: 0 }, 0], ['paused at 0', { v: 1, secs: 1800, end: NOW - H, paused: 0, warned: 0 }, 0],
  ].map(([name, st, adv]) => { const mem = st.v ? { [KEY + 'toeic.T']: JSON.stringify(st) } : {}, b = boot(mem, { t: NOW + adv }); return { name, key: 'toeic.T', state: st.v ? st : null, at: adv, out: b.X.saved('toeic.T') }; });
  const mount = [
    runMount('30 min exam: 5′ and 1′ reminders once, auto-submit at 0', { secs: 1800 }, [['adv', 1499 * S - 1], ['adv', 1], ['adv', S], ['adv', S], ['adv', 238 * S], ['adv', S], ['adv', S], ['adv', 58 * S], ['adv', 999], ['adv', 1], ['adv', 5 * S]]),
    runMount('10 min section (not > 10 min): no 5′ reminder, 1′ only', { secs: 600 }, [['adv', 300 * S], ['adv', 240 * S], ['adv', 60 * S]]),
    runMount('3 min section (not > 3 min): no reminders', { secs: 180 }, [['adv', 120 * S], ['adv', 59 * S], ['adv', S]]),
    runMount('back from background past both marks: only the 1′ reminder', { secs: 1800 }, [['adv', 20 * M], ['adv', 9 * M + 30 * S], ['adv', 10 * S]]),
    runMount('time ran out in the background: submits on return', { secs: 1800 }, [['adv', 10 * M], ['adv', 45 * M]]),
    runMount('reload after the 5′ reminder: not repeated', { secs: 1800 }, [['adv', 25 * M + 10 * S], ['reload'], ['adv', 60 * S], ['reload'], ['adv', 3 * M], ['reload'], ['adv', 30 * S]]),
    null, // thay bên dưới
    runMount('practice: pause holds the time, no reminder while paused', { secs: 1800, practice: true }, [['adv', 24 * M + 59 * S], ['pause'], ['adv', 3 * H], ['reload'], ['adv', H], ['resume'], ['adv', S], ['adv', 4 * M], ['adv', M]]),
    runMount('cap: listening audio ended → 2 min review, no reminders', { secs: 1800 }, [['adv', 12 * M], ['cap', 120], ['adv', 61 * S], ['adv', 59 * S]]),
    runMount('cap above the time left does nothing', { secs: 1800 }, [['adv', 29 * M], ['cap', 120], ['adv', S]]),
    runMount('done (submitted early) clears the stamp', { secs: 1800 }, [['adv', 12 * M], ['done']]),
    runMount('legacy left seconds', { secs: 3600, left: 290 }, [['adv', S], ['adv', 229 * S], ['adv', 60 * S]]),
  ];
  // "tải lại sau khi hết giờ" cần trôi thời gian TRƯỚC khi mount lại → ca riêng
  mount[6] = (() => { const mem = {}, clock = { t: NOW }, ev = { ends: 0 }, key = 'mock.R'; const go = () => { const b = boot(mem, clock), host = b.el(); host.appendChild = c => (host.kid = c); const k = b.X.mount(host, { key, secs: 1800, onEnd: () => ev.ends++ }); return { b, host, k }; };
    const out = (r, op) => ({ op, at: clock.t - NOW, out: { text: r.host.kid.querySelector('.xclk-t').textContent, left: r.k.left(), warn: r.host.kid.cls.has('w1') ? 1 : r.host.kid.cls.has('w5') ? 5 : 0, paused: !!r.k.paused, ended: r.k.ended, ends: ev.ends, toasts: r.b.toasts.slice(), stored: stored(mem, key) } });
    const a = go(), s0 = out(a, ['mount', false]); a.k.stop(); clock.t += 31 * M; const b2 = go(), s1 = out(b2, ['adv+reload', 31 * M]); b2.k.stop(); clock.t += 13 * H; mem[KEY + key] = JSON.stringify({ v: 1, secs: 1800, end: NOW, paused: null, warned: 3 }); const c = go(), s2 = out(c, ['stale stamp (13 h) + reload', 13 * H]);
    return { name: 'reload after time ran out: < 12 h submits at once, > 12 h starts a new attempt', key, opt: { secs: 1800 }, steps: [s0, s1, s2] }; })();
  return JSON.stringify({ _doc: 'GENERATED by scripts/native/gen-exam-clock.mjs – the WHOLE web/js/exam-clock.js runs in node:vm (controlled clock, in-memory localStorage, minimal DOM for mount). Port: LKStore.ExamClock / :core ExamClock. State per key (storage key = prefix + key): { v: 1, secs, end (epoch ms), paused (ms left or null), warned (bit 1 = 5′ told, bit 2 = 1′ told) }. core[].steps: op = [name, a, fresh, legacyLeft]; "adv" moves the clock by a ms; "reload" = app restart on the same storage; `at` = ms since `now`; out = snapshot AFTER the op (left = ceil(leftMs / 1000)). mount[].steps: "adv" = time passes then ONE repaint (a throttled/background app repaints late – the result must only depend on the clock); warn = 5 (amber, 60 < left ≤ 300), 1 (red, left ≤ 60), 0; toasts = reminders shown by THIS step (Vietnamese i18n keys, at most once per mark and attempt: 5′ only if secs > 600, 1′ only if secs > 180, never while paused); ends = onEnd calls so far (auto-submit, exactly once); after "done" only left/stored matter (the label is no longer repainted); stale = a stamp that ended more than staleMs ago starts a new attempt instead of auto-submitting. saved[] = seconds for the "Continue (12:30 left)" button, null when nothing is stored.',
    now: NOW, prefix: KEY, staleMs: 12 * H, warn5: 300, warn1: 60, minSecs5: 600, minSecs1: 180, STD: plain(X.STD), fmt, core, saved, mount }, null, 1) + '\n';
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const s = examClockVectors(), p = path.join(ROOT, OUT);
  if (process.argv.includes('--check')) { const ok = fs.existsSync(p) && fs.readFileSync(p, 'utf8') === s; console.log(ok ? '✓ exam-clock.json mới' : '✗ exam-clock.json cũ – chạy node scripts/native/gen-exam-clock.mjs'); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(p, s); console.log('ghi', OUT, s.length, 'B');
}
