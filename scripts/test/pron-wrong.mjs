// Phát âm – màn chi tiết TỪ SAI (web/js/pron/wrong.js): ARPAbet→IPA phủ đủ 39 âm của Gop và mọi id có trong thư viện âm, detail luôn mở được (mọi từ sai),
// gói L1 (web/cpack/pron-l1) khớp nguồn content/pron/l1-hard + định dạng nạp gói Muse (img/mouth_l1 tùy chọn), lộ trình 10 âm, điểm âm theo tuần. Chạy: node scripts/test/pron-wrong.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process';
const c = { localStorage: null }; vm.createContext(c); c.self = c; c.window = c;
for (const f of ['cpack/pron/sounds', 'js/pron/wrong']) vm.runInContext(fs.readFileSync(`web/${f}.js`, 'utf8'), c);
for (const l of ['vi', 'ja']) vm.runInContext(fs.readFileSync(`web/cpack/pron-l1/${l}.js`, 'utf8'), c);
const W = c.PronWrong, J = o => JSON.parse(JSON.stringify(o)); let n = 0;
const ok = (v, m) => { assert.ok(v, m || 'lỗi'); n++; }, eq = (a, b, m) => { assert.deepEqual(J(a), J(b), m); n++; };

// 1. ARPAbet → IPA: đủ 39 âm của Gop, mỗi id đều có trong thư viện âm; chịu số nhấn / chữ thường
const gop = fs.readFileSync('scripts/pron/gop.mjs', 'utf8'), arpa = [...gop.match(/ARPA39 = \[([^\]]+)\]/)[1].matchAll(/'([A-Z]+)'/g)].map(m => m[1]);
eq(arpa.length, 39); const ids = new Set(c.PRON.map(x => x.id));
for (const p of arpa) ok(W.ipaOf(p) && ids.has(W.ipaOf(p)), 'ARPA ' + p + ' → ' + W.ipaOf(p));
eq([W.ipaOf('th'), W.ipaOf('AH0'), W.ipaOf('??'), W.ipaOf(null)], ['θ', 'ʌ', '', '']);

// 2. detail: từ có âm yếu → âm đó (không trùng) + mẹo L1 + cặp; từ không âm → gợi ý theo cặp L1; vô phương → generic (vẫn mở được)
const vi = c.PRON_L1.vi, d1 = W.detail({ w: 'Think!', st: 'weak', ph: ['TH', 'IH', 'TH'] }, { sounds: c.PRON, l1: vi });
eq(d1.sounds.map(s => s.id), ['θ', 'ɪ']); ok(d1.sounds[0].l1 && d1.sounds[0].tip && d1.sounds[0].pairs.length === 3 && d1.sounds[0].how, 'θ có mẹo L1 + khẩu hình'); ok(d1.sounds[1].how, 'âm có khẩu hình');
const d2 = W.detail({ w: 'three', st: 'miss', ph: [] }, { sounds: c.PRON, l1: vi }); eq(d2.sounds.map(s => s.id), ['θ']); ok(!d2.generic);
const d3 = W.detail({ w: 'banana', st: 'miss' }, { sounds: c.PRON, l1: vi }); ok(d3.generic && d3.sounds.length === 0 && d3.word === 'banana');
ok(W.detail(null).generic && W.detail({ w: 'x', st: 'miss' }, {}).generic, 'đầu vào rỗng không vỡ');
eq(W.detail({ w: 'x', ph: [], ids: ['r'] }, { sounds: c.PRON, l1: vi }).sounds.map(s => s.id), ['r']);

// 3. Gói L1 khớp nguồn; mỗi L1 đủ 10 âm, id ∈ thư viện; định dạng nạp Muse: trường img/mouth_l1 tùy chọn đi vào detail
execFileSync('node', ['scripts/pron/build-l1-pack.mjs', '--check']); n++;
for (const l of ['vi', 'ja']) { const a = c.PRON_L1[l]; eq(a.length, 10); ok(a.every(r => ids.has(r[0]) && r[3] && r[2].length === 3)); }
const muse = [['θ', '/θ/', [['think', 'sink']], 'mẹo', 'err', 'I think so.', 'img/th.webp', 'Lưỡi giữa răng']];
const dm = W.detail({ w: 'think', ph: ['TH'] }, { sounds: c.PRON, l1: muse }); eq([dm.sounds[0].img, dm.sounds[0].mouth], ['img/th.webp', 'Lưỡi giữa răng']);

// 3b. Khẩu hình L1: mouthFor lấy trường thứ 8; vi đã có đủ 10 âm; thiếu → '' (không vỡ)
eq(W.mouthFor(muse, 'θ'), 'Lưỡi giữa răng'); eq([W.mouthFor(muse, 'z'), W.mouthFor(null, 'θ'), W.mouthFor([['θ']], 'θ')], ['', '', '']);
ok(vi.every(r => r[7] && r[7] !== r[3]), 'vi: 10 âm đều có khẩu hình L1 khác mẹo chung'); n++;

// 4. Lộ trình: giữ thứ tự gói, "đã xong" khi ≥ 80, next = âm đầu chưa xong
const p0 = W.path(vi, {}); eq([p0.items.length, p0.next, p0.doneN], [10, vi[0][0], 0]);
const p1 = W.path(vi, { [vi[0][0]]: 80, [vi[1][0]]: 79 }); eq([p1.doneN, p1.next], [1, vi[1][0]]); eq(W.path(null).items, []);
eq(W.path(vi, Object.fromEntries(vi.map(r => [r[0], 100]))).next, null);

// 5. GOP theo tuần: tuần bắt đầu thứ Hai; điểm sai kiểu bị bỏ; trung bình làm tròn; weekly lấp tuần trống
const T = new Date(2026, 11, 16, 10).getTime(); // thứ Tư 16/12/2026
eq([W.weekKey(T), W.weekKey(new Date(2026, 11, 20, 23).getTime()), W.weekKey(new Date(2026, 11, 21, 0, 5).getTime())], ['2026-12-14', '2026-12-14', '2026-12-21']);
const st = {}; W.record(st, [80, 60, null, 'x', 101, -1, NaN], T); W.record(st, [70], T + 86400000); W.record(st, [], T); W.record(st, 'sai', T); eq(st, { '2026-12-14': { n: 3, sum: 210 } });
W.record(st, [50], new Date(2026, 11, 2).getTime());
const wk = W.weekly(st, 4, T); eq(wk.map(w => w.wk), ['2026-11-23', '2026-11-30', '2026-12-07', '2026-12-14']); eq(wk.map(w => w.avg), [null, 50, null, 70]); eq(W.weekly({}, 3, T).every(w => w.avg === null && w.n === 0), true);
console.log(`✓ pron-wrong: ${n} kiểm`);
