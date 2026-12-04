// Bộ đếm học tập (game.total) – Bài đọc & Phần nghe: tăng đúng khi nộp bài, bản lưu cũ thiếu total.listens được cộng lại từ ngày,
// và số liệu đi tới trang Thống kê của người học + hàng hồ sơ admin. 0 mạng, chạy: node scripts/test/learn-counters.mjs
import fs from 'node:fs'; import vm from 'node:vm';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.error('✗ ' + m); } };
const rd = f => fs.readFileSync(f, 'utf8');

// ---- 1) game.js thật trong vm, Store giả ----
function boot(stored) {
  const kv = new Map(stored ? [['game', JSON.parse(JSON.stringify(stored))]] : []);
  const Store = { async get(k, d) { return kv.has(k) ? JSON.parse(JSON.stringify(kv.get(k))) : d; }, async set(k, v) { kv.set(k, JSON.parse(JSON.stringify(v))); } };
  const ctx = { Core: { Store, todayKey: () => '2026-12-03' }, console, Date, Math, Promise, Object, JSON, Set, Array, Number, String };
  ctx.self = ctx; vm.createContext(ctx); vm.runInContext(rd('web/js/game.js'), ctx, { filename: 'game.js' });
  return { Game: ctx.Game, kv };
}
{
  const { Game, kv } = boot(null);
  const g0 = await Game.get();
  ok(g0.total.listens === 0 && g0.total.readings === 0, 'EMPTY().total có readings & listens = 0');
  await Game.track({ listens: 1, quizzes: 1, xp: 10 });
  await Game.track({ listens: 4, quizzes: 1, xp: 10 });
  await Game.track({ readings: 1, quizzes: 1, xp: 10 });
  const s = kv.get('game');
  ok(s.total.listens === 5, `nộp phần nghe → total.listens cộng dồn (được ${s.total.listens})`);
  ok(s.total.readings === 1, `nộp bài đọc → total.readings tăng (được ${s.total.readings})`);
  ok(s.days['2026-12-03'].listens === 5 && s.days['2026-12-03'].readings === 1, 'số theo ngày vẫn ghi như cũ');
  ok(s.total.quizzes === 3, 'quizzes không đổi cách đếm');
}
{ // bản lưu cũ: total không có listens, phần nghe nằm rải ở days
  const old = { xp: 50, days: { '2026-11-01': { listens: 2, xp: 20 }, '2026-11-02': { listens: 1, quizzes: 1 }, '2026-11-03': { xp: 5 } }, total: { reviews: 3, newWords: 0, quizzes: 26, perfect: 0, matches: 0, spoken: 23, readings: 0, lookups: 0 }, best: {}, badges: {}, questsDone: {} };
  const { Game, kv } = boot(old);
  ok((await Game.get()).total.listens === 3, 'bản cũ thiếu total.listens → cộng lại từ days[*].listens (3)');
  await Game.track({ listens: 1, xp: 5 });
  ok(kv.get('game').total.listens === 4, 'lượt nộp kế tiếp ghi total.listens = cũ + 1 (4) vào bản lưu');
  ok(kv.get('game').total.spoken === 23 && kv.get('game').total.quizzes === 26, 'các bộ đếm khác giữ nguyên');
}
{ // đã có total.listens → không cộng lại từ ngày (tránh đếm đôi)
  const { Game } = boot({ xp: 0, days: { '2026-11-01': { listens: 9 } }, total: { listens: 2 }, best: {}, badges: {}, questsDone: {} });
  ok((await Game.get()).total.listens === 2, 'total.listens có sẵn → giữ nguyên, không đếm đôi');
}

// ---- 2) các màn nộp bài gọi đúng bộ đếm (chỉ móc điểm nộp, không đụng phát âm thanh) ----
const src = f => rd('web/js/' + f);
ok(/App\.reward\(\{ quizzes: 1, listens: 1,/.test(src('listening.js')), 'listening.js: nộp 1 phần nghe → listens: 1');
ok(/App\.reward\(\{ quizzes: 1, listens: 4,/.test(src('listening.js')), 'listening.js: nộp cả đề nghe → listens: 4');
ok(/App\.reward\(\{ readings: first \? 1 : 0,/.test(src('reading.js')), 'reading.js: bài đọc lần đầu → readings: 1');
ok(/\[p === 'listening' \? 'listens' : 'readings'\]: 1/.test(src('cambridge.js')), 'cambridge.js: Listening → listens, Reading & Writing → readings');
ok(/finish\(task, right, total, listening \? 'listens' : 'readings'\)/.test(src('toefl.js')), 'toefl.js: phần nghe/đọc đếm đúng loại');
ok(/readings: rs\.length/.test(src('cbt.js')), 'cbt.js (đề đọc trên máy) đếm bài đọc');

// ---- 3) đồng bộ → admin → trang thống kê ----
const api = rd('functions/api/admin.js');
const m = api.match(/learn\.listens = (tot\.listens != null \? .*?\.reduce\(.*?, 0\));/);
ok(m, 'functions/api/admin.js: learn có listens (fallback cộng từ days)');
if (m) {
  const f = new Function('tot', 'g', 'return ' + m[1]);
  ok(f({ listens: 7 }, { days: { a: { listens: 99 } } }) === 7, 'admin: dùng total.listens khi có');
  ok(f({}, { days: { a: { listens: 2 }, b: { listens: 3 }, c: {} } }) === 5, 'admin: bản cũ → cộng days[*].listens');
  ok(f({}, {}) === 0, 'admin: không có gì → 0');
}
const adm = rd('web/js/admin.js');
ok(/\['🎧', L\('Phần nghe'\), num\(LR\.listens\)\]/.test(adm) && /'Phần nghe': 'Listening parts'/.test(adm), 'admin hồ sơ: ô Phần nghe (vi/en)');
ok(/tl\.listens/.test(src('stats-page.js')), 'stats-page.js: hiện số phần nghe');
ok(/g\.total\.listens/.test(rd('web/cpack/ux1/stats.js')) && /d\.tl\[3\]\.s/.test(rd('web/cpack/st2/stats.js')), 'Thống kê v2: dòng phụ ô Bài đọc = số phần nghe');
ok(/'Phần nghe: \{n\}': 'Listening parts: \{n\}'/.test(rd('web/js/i18n/en/lazyui.js')), 'en: khóa "Phần nghe: {n}"');
const fx = JSON.parse(rd('scripts/i18n-fixed.json'))['Phần nghe: {n}'] || {};
const langs = rd('scripts/i18n-langs.txt').split('\n').map(l => l.trim()).filter(l => /^[a-z]{2}$/.test(l));
ok(langs.length >= 13 && langs.every(l => fx[l] && fx[l].includes('{n}')), 'i18n-fixed: "Phần nghe: {n}" đủ 13 ngôn ngữ, giữ {n}');

console.log(fails ? `✗ learn-counters: ${fails}/${n} lỗi` : `✓ learn-counters: ${n} kiểm tra`);
process.exit(fails ? 1 : 0);
