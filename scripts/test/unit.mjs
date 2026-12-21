// Test riêng cho phần dễ gây mất dữ liệu học nhất: thuật toán ôn thẻ FSRS (web/js/core.js) và API đồng bộ D1 (functions/api/sync.js).
// Chạy: node scripts/test/unit.mjs  (không cần thư viện ngoài; CI chạy mỗi lần đẩy code)
import fs from 'node:fs'; import vm from 'node:vm'; import { webcrypto } from 'node:crypto';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } };
const DAY = 864e5, MIN = 6e4;

// ---------- FSRS ----------
const ctx = { console, Date, Math, JSON, setTimeout, clearTimeout, t: (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o || {})[k]), localStorage: { getItem: () => null, setItem() {} }, navigator: {} };
ctx.self = ctx; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../../web/js/data.js', import.meta.url), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(new URL('../../web/js/core.js', import.meta.url), 'utf8'), ctx);
const { SRS } = ctx.Core;
const t0 = new Date('2026-01-10T09:00:00').getTime();
let s = SRS.newState();
s = SRS.review(s, 2, t0, true); ok(s.reps === 0 && s.due === t0 + 10 * MIN, 'thẻ mới "Nhớ" lần 1 → ôn lại sau 10 phút');
s = SRS.review(s, 2, t0 + 10 * MIN, true); ok(s.reps === 1 && s.interval >= 1, 'thẻ mới "Nhớ" lần 2 → tốt nghiệp, khoảng ≥ 1 ngày');
const i1 = s.interval; s = SRS.review(s, 2, s.due, true); ok(s.interval > i1, 'ôn đúng hạn "Nhớ" → khoảng cách tăng');
const easy = SRS.review({ ...s }, 3, s.due, true), hard = SRS.review({ ...s }, 1, s.due, true);
ok(easy.interval > hard.interval, '"Dễ" cho khoảng dài hơn "Khó"');
const lapse = SRS.review({ ...s }, 0, s.due, true); ok(lapse.reps === 0 && lapse.lapses === 1 && lapse.due === s.due + MIN, '"Quên" → về học lại, đếm lapse, ôn sau 1 phút');
ok(lapse.S < s.S, '"Quên" → độ ổn định giảm');
let big = SRS.newState(); let now = t0; for (let i = 0; i < 40; i++) { big = SRS.review(big, 3, now, true); now = Math.max(now + MIN, big.due); }
ok(big.interval <= 36500 && Number.isFinite(big.S) && Number.isFinite(big.D), 'ôn "Dễ" 40 lần → khoảng không vượt giới hạn, số hữu hạn');
ok(big.D >= 1 && big.D <= 10, 'độ khó D luôn trong [1, 10]');
SRS.retentionTarget = 0.95; const r95 = SRS.review({ ...s }, 2, s.due, true); SRS.retentionTarget = 0.85; const r85 = SRS.review({ ...s }, 2, s.due, true); SRS.retentionTarget = 0.9;
ok(r95.interval < r85.interval, 'mục tiêu ghi nhớ 95% → khoảng ngắn hơn 85%');
const fz = Array.from({ length: 30 }, () => SRS.review({ ...s }, 2, s.due).interval); ok(Math.max(...fz) - Math.min(...fz) <= Math.ceil(r85.interval * 0.2) + 2, 'giãn ngẫu nhiên nhỏ (±5%)');
const d = new Date(SRS.review({ ...s }, 2, s.due, true).due); ok(d.getHours() === 4, 'hạn ôn đặt lúc 4 giờ sáng (qua ngày mới là ôn được)');

// ---------- Đóng băng chuỗi: freezeInfo đọc từ dữ liệu game (nguồn duy nhất) ----------
{
  const fi = ctx.Core.Stats.freezeInfo({ freezes: 2, frozen: { '2026-10-01': 1, '2026-09-20': 1 }, freezeSaved: '2026-10-02' });
  ok(fi.left === 2 && fi.max === 2 && fi.used.join() === '2026-09-20,2026-10-01' && fi.lastSave === '2026-10-02', 'freezeInfo đọc game.freezes/frozen/freezeSaved');
  ok(ctx.Core.Stats.freezeInfo(null).left === 0, 'freezeInfo(null) an toàn');
}

// ---------- API đồng bộ (functions/api/sync.js) với D1 giả lập ----------
const { DatabaseSync } = await import('node:sqlite');
const mod = await import(new URL('../../functions/api/sync.js', import.meta.url));
const sql = new DatabaseSync(':memory:');
const DB = { prepare(q) { const st = { args: [], bind(...a) { return { ...st, args: a }; }, async run() { sql.prepare(q).run(...this.args); return {}; }, async all() { return { results: sql.prepare(q).all(...this.args) }; }, async first() { return sql.prepare(q).get(...this.args) ?? null; } }; return st; }, async batch(list) { for (const x of list) await x.run(); } };
const kp = await webcrypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await webcrypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1' };
const b64u = b => Buffer.from(b).toString('base64url'), sec = Math.floor(Date.now() / 1000);
const tok = async (sub, extra = {}) => { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), p = b64u(JSON.stringify({ aud: 'lexkite-app', iss: 'https://securetoken.google.com/lexkite-app', exp: sec + 3600, iat: sec, sub, ...extra })); return h + '.' + p + '.' + b64u(await webcrypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + p))); };
globalThis.fetch = async () => ({ ok: true, json: async () => ({ keys: [jwk] }) });
const call = async (tk, body, origin = 'https://lexkite.com') => { const r = await mod.onRequestPost({ request: new Request('https://lexkite.com/api/sync', { method: 'POST', headers: { Authorization: 'Bearer ' + tk, Origin: origin }, body: JSON.stringify(body) }), env: { DB } }); return { s: r.status, j: await r.json(), h: r.headers }; };
const A = await tok('alice'), B = await tok('bob');
ok((await call('x.y.z', { op: 'pull' })).s === 401, 'token giả → 401');
ok((await call(await tok('a', { exp: sec - 5 }), { op: 'pull' })).s === 401, 'token hết hạn → 401');
ok((await call(await tok('a', { aud: 'other' }), { op: 'pull' })).s === 401, 'token dự án khác → 401');
let r = await call(A, { op: 'push', docs: { meta: { h: 'm1', body: '{"chunks":1}' }, cards_0: { h: 'c1', body: '{}' } } }); ok(r.s === 200 && r.j.n === 2, 'ghi 2 tài liệu');
r = await call(A, { op: 'pull', have: { cards_0: 'c1' } }); ok(Object.keys(r.j.docs).join() === 'meta', 'chỉ tải tài liệu đã đổi');
ok(Object.keys((await call(B, { op: 'pull', have: {} })).j.docs).length === 0, 'người khác không đọc được dữ liệu');
ok((await call(A, { op: 'push', docs: { '../x': { h: 'a', body: '{}' } } })).s === 400, 'chặn khóa lạ');
ok((await call(A, { op: 'pull' }, 'https://evil.example')).h.get('Access-Control-Allow-Origin') === null, 'CORS chặn trang lạ');
// [N2] Quản trị khóa đồng bộ (users.blocked) → kéo/đẩy đều 403 'blocked'; người khác không bị ảnh hưởng; mở khóa → đồng bộ lại
sql.prepare('UPDATE users SET blocked = 1 WHERE uid = ?').run('bob');
{ const p1 = await call(B, { op: 'pull', have: {} }), p2 = await call(B, { op: 'push', docs: { meta: { h: 'x', body: '{}' } } });
  ok(p1.s === 403 && p1.j.error === 'blocked' && p2.s === 403, 'tài khoản bị khóa → kéo/đẩy 403 blocked');
  ok(!sql.prepare("SELECT 1 FROM docs WHERE uid = 'bob'").get(), 'tài khoản bị khóa không ghi được dữ liệu');
  ok((await call(A, { op: 'pull', have: {} })).s === 200, 'khóa 1 người không ảnh hưởng người khác'); }
sql.prepare('UPDATE users SET blocked = 0 WHERE uid = ?').run('bob');
ok((await call(B, { op: 'pull', have: {} })).s === 200, 'mở khóa → đồng bộ lại bình thường');

// Lời giải dịch sẵn (QE.exT): đổi chữ cái đáp án theo vị trí đã xoay, dùng bản dịch khi có, giữ bản gốc khi chưa có
{
  const fsm = await import('fs'), src = fsm.readFileSync(new URL('../../web/js/qengine.js', import.meta.url), 'utf8');
  const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const orig = 'Chọn B vì (C) sai', mv = L => 'ABCD'[('ABCD'.indexOf(L) + 1) % 4];
  const mk = async (lang, tr) => { const g = { I18N: { learnLang: () => lang }, document: {}, location: { protocol: 'https:' }, fetch: async () => ({ ok: !!tr, json: async () => tr }) }; new Function('self', 'I18N', 'document', 'location', 'fetch', src)(g, g.I18N, g.document, g.location, g.fetch); await new Promise(r => setTimeout(r, 5)); return g.QE; };
  ok((await mk('vi')).exT(orig, mv) === 'Chọn C vì (D) sai', 'lời giải: đổi chữ cái theo vị trí xoay');
  ok((await mk('en', { [fnv(orig)]: 'Pick {B} since ({C}) is wrong' })).exT(orig, mv) === 'Pick C since (D) is wrong', 'lời giải: bản dịch + đổi chữ cái');
  ok((await mk('ja', null)).exT(orig) === orig, 'lời giải: chưa có bản dịch → giữ bản gốc');
}

// ---------- ✍️ Soát lỗi viết (web/js/writecheck-rules.js + bản tiếng Anh cho add-on) ----------
{
  const w = { console }; w.self = w; vm.createContext(w);
  vm.runInContext(fs.readFileSync(new URL('../../web/js/writecheck-rules.js', import.meta.url), 'utf8'), w);
  const W = w.LK_WRITE, fix = t => { let out = t; for (const x of W.check(t).reverse()) out = out.slice(0, x.s) + (x.reps[0] ?? '') + out.slice(x.e); return out; };
  const CASES = [['She have a apple.', 'She has an apple.'], ['I recieve your email.', 'I receive your email.'], ['You should to study more harder then me.', 'You should study harder than me.'],
    ['Although it rained, but we went out.', 'Although it rained, we went out.'], ['I enjoy to read and look forward to meet you.', 'I enjoy reading and look forward to meeting you.'], ['I have went there and he don\'t know.', 'I have gone there and he doesn\'t know.'],
    ['It depends of the weather.', 'It depends on the weather.'], ['If it will rain, we stay.', 'If it rains, we stay.'], ['i think its a good idea.', 'I think it\'s a good idea.']];
  for (const [a, b] of CASES) ok(fix(a) === b, `soát lỗi viết: "${a}" → "${b}" (nhận "${fix(a)}")`);
  for (const good of ['An hour ago, a university student met an MBA graduate.', 'The house had had a fire. E.g. this is fine.', 'They are happy and she has a lot.'.replace(' a lot', ' plenty'), 'He was interested in it and arrived at the station.'])
    ok(!W.check(good).filter(x => x.type !== 'style').length, `soát lỗi viết: câu đúng không bị gạch "${good}" (${JSON.stringify(W.check(good).map(x => x.rule))})`);
  ok(W.check('This is very important.').some(x => x.rule === 'lk:upgrade' && x.reps.includes('crucial') && x.levels[0]), 'soát lỗi viết: gợi ý nâng cấp từ vựng kèm cấp CEFR');
  // service worker đọc bản tiếng Anh bằng JSON.parse (background.js uiDict) → phải là JSON một dòng & đủ khóa
  const src = fs.readFileSync(new URL('../../web/js/i18n/en/writecheck.js', import.meta.url), 'utf8');
  let EN = {}; try { EN = JSON.parse(src.slice(src.indexOf('{"', src.indexOf('Object.assign(')), src.lastIndexOf('});') + 1)); } catch (e) { ok(false, 'soát lỗi viết: en/writecheck.js không đọc được bằng JSON.parse – ' + e.message); }
  const keys = new Set(W.rules.flatMap(r => [r.title, r.why]));
  for (const f of ['../../extension/writecheck.js']) for (const m of fs.readFileSync(new URL(f, import.meta.url), 'utf8').matchAll(/\btx\('((?:[^'\\]|\\.)*)'/g)) keys.add(m[1]);
  const miss = [...keys].filter(k => !EN[k]); ok(!miss.length, 'soát lỗi viết: thiếu bản tiếng Anh ' + JSON.stringify(miss.slice(0, 5)));
}

// ---------- 📦 Xuất Excel .xlsx [X1] (web/js/export.js + AnkiKit.zipWrite) ----------
{
  const xc = { console, TextEncoder, TextDecoder, Uint8Array, Uint32Array, DataView, ArrayBuffer, Blob, Response, CompressionStream, DecompressionStream, Date, Math, JSON, String, Number, Object, Array, Promise, Error, Map, Set, RegExp, isNaN };
  xc.self = xc; vm.createContext(xc);
  vm.runInContext(fs.readFileSync(new URL('../../web/js/anki.js', import.meta.url), 'utf8'), xc);
  vm.runInContext(fs.readFileSync(new URL('../../web/js/export.js', import.meta.url), 'utf8'), xc);
  const { Export, AnkiKit: K } = xc;
  const cards = [{ word: 'résumé', ipa: '/ˈrez.ə.meɪ/', pos: 'noun', vi: 'sơ yếu lý lịch <b>&</b> "CV"', def: 'a summary', ex: '=SUM(A1) is not a formula', contexts: [{ text: 'Send your résumé\u0007 today' }], level: 'b2', topic: 'mine', srs: { due: Date.UTC(2026, 9, 20, 5), last: 1, reps: 3 } }];
  const rows = Export.rowsOf(cards);
  ok(rows.length === 1 && rows[0][0] === 'résumé' && rows[0][8] === 'B2' && rows[0][9] === '2026-10-20' && rows[0][10] === 3, 'X1: rowsOf đúng cột (từ, CEFR, ngày ôn ISO, số lần ôn) ' + JSON.stringify(rows[0]));
  const bytes = await Export.buildXlsx(Export.HEAD(), rows, 'Sổ từ: a/b');
  const z = await K.zipOpen(bytes), want = ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml', 'xl/worksheets/sheet1.xml'];
  ok(want.every(n => z.has(n)), 'X1: .xlsx đủ phần OpenXML ' + JSON.stringify(z.names));
  // CRC32 trong từng local header phải khớp dữ liệu giải nén (Excel báo "file hỏng" nếu sai)
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); let off = 0, crcOk = 0;
  while (dv.getUint32(off, true) === 0x04034b50) { const nl = dv.getUint16(off + 26, true), csz = dv.getUint32(off + 18, true), name = new TextDecoder().decode(bytes.subarray(off + 30, off + 30 + nl)); if (K.crc32(await z.get(name)) === dv.getUint32(off + 14, true)) crcOk++; off += 30 + nl + dv.getUint16(off + 28, true) + csz; }
  ok(crcOk === want.length, `X1: CRC32 khớp ${crcOk}/${want.length} phần`);
  const sheet = new TextDecoder().decode(await z.get('xl/worksheets/sheet1.xml')), wb = new TextDecoder().decode(await z.get('xl/workbook.xml'));
  ok(sheet.includes('sơ yếu lý lịch &lt;b&gt;&amp;&lt;/b&gt; &quot;CV&quot;') && !/[\x00-\x08]/.test(sheet), 'X1: ký tự XML được thoát, ký tự điều khiển bị bỏ');
  ok(/<row r="2">/.test(sheet) && /<c r="K2"><v>3<\/v><\/c>/.test(sheet) && /<autoFilter ref="A1:L2"\/>/.test(sheet), 'X1: 2 dòng, cột số dạng số, có lọc');
  ok(/<sheet name="Sổ từ  a b"/.test(wb), 'X1: tên trang tính bỏ ký tự cấm của Excel (: / ? * [ ])');
}

// ---------- 🔥 Lỗi chính tả nhỏ trong bài gõ (web/js/lesson-fx.js, dùng Levenshtein UI.similarity của ui.js) ----------
{
  const ui = fs.readFileSync(new URL('../../web/js/ui.js', import.meta.url), 'utf8'), a = ui.indexOf('function similarity('), b = ui.indexOf('\n  }\n', a);
  const lc = { console, Math, Date, JSON, Set, Object, String, UI: { similarity: new Function(ui.slice(a, b + 4) + '; return similarity;')() } };
  lc.self = lc; vm.createContext(lc);
  vm.runInContext(fs.readFileSync(new URL('../../web/js/lesson-fx.js', import.meta.url), 'utf8'), lc);
  const { typo } = lc.LessonFx;
  const r1 = typo('enviroment', 'environment'); ok(r1.ok && r1.typo && r1.marks[0].fix, 'typo: thiếu 1 chữ ở từ ≥ 4 chữ cái → đúng, đánh dấu từ cần sửa');
  ok(typo('Environment', 'environment').ok && !typo('environment.', 'environment').typo, 'typo: khác hoa/thường, dấu chấm cuối → đúng, không tính lỗi');
  ok(!typo('enviromnent', 'environment').ok, 'typo: đảo 2 chữ = 2 lần sửa → sai');
  ok(!typo('cst', 'cat').ok && !typo('teh', 'the').ok, 'typo: từ < 4 chữ cái không được nới');
  ok(!typo('enviroment', 'environment', { strict: true }).ok, 'typo: strict (bài chính tả / dạng từ đang kiểm) → sai');
  const r2 = typo('take into acount', 'take into account'); ok(r2.ok && r2.marks.map(m => !!m.fix).join() === 'false,false,true', 'typo: cụm nhiều từ – chỉ gạch chân từ sai');
  ok(typo('studys hard', 'studies hard').ok === false, 'typo: 2 lần sửa trong 1 từ → sai');
  ok(!typo('She has workd here', 'She has worked here', { protect: ['worked'] }).ok, 'typo: từ được bảo vệ (dạng ngữ pháp đang kiểm) phải đúng tuyệt đối');
  ok(typo('Lan swims fsst', 'Lan swims fast', { protect: ['swims'] }).ok, 'typo: từ chép lại từ đề vẫn được nới khi có từ bảo vệ khác');
  ok(!typo('then', 'than', { isWord: w => w === 'then' }).ok, 'typo: gõ thành một từ có thật khác → sai');
  ok(!typo('take account', 'take into account').ok && !typo('', 'word').ok, 'typo: thiếu từ / để trống → sai');
  ok(!typo('1234', '1235').ok, 'typo: số không được nới');
}

// ---------- Widget "Từ mỗi giờ": chọn từ (web/js/widget-feed.js) ----------
{
  const wc = { console, Date, Math, JSON, Object, Array, Set, Promise, setTimeout, t: (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o || {})[k]) };
  wc.self = wc; vm.createContext(wc);
  vm.runInContext(fs.readFileSync(new URL('../../web/js/widget-feed.js', import.meta.url), 'utf8'), wc);
  const WF = wc.WidgetFeed, now = new Date('2026-10-22T10:00:00').getTime();
  const card = (word, srs, extra = {}) => ({ word, ipa: '/x/', vi: 'nghĩa ' + word, def: 'def ' + word, ex: 'An example with ' + word + '.', level: 'B2', added: 1, srs: { ef: 2.5, interval: 0, reps: 0, lapses: 0, due: now, last: null, ...srs }, ...extra });
  const cards = [
    card('mature', { reps: 9, interval: 90, last: now - 90 * DAY, due: now + 30 * DAY }),
    card('due2', { reps: 3, interval: 4, last: now - 4 * DAY, due: now - DAY }),
    card('due1', { reps: 2, interval: 2, last: now - 3 * DAY, due: now - 2 * DAY }),
    card('learn', { reps: 1, interval: 3, last: now - DAY, due: now + 2 * DAY }),
    card('fresh', {}),
  ];
  const pool = ['a1w|A1', 'b1w|B1', 'b2w|B2', 'c1w|C1', 'c2w|C2', 'Due1|B2', ...Array.from({ length: 80 }, (_, i) => `p${i}|${['A2', 'B1', 'B2', 'C1'][i % 4]}`)]
    .map(s => { const [word, level] = s.split('|'); return { word, level, ipa: '', vi: 'v', def: 'd', ex: '' }; });
  const out = WF.pickWords({ cards, pool, level: 2, now, n: 48 });
  ok(out.length === 48, 'widget: chọn đủ 48 từ khi kho đủ lớn');
  ok(out.slice(0, 4).map(c => c.word).join() === 'due1,due2,learn,fresh', 'widget: thẻ đến hạn (sớm nhất trước) → đang học → thẻ mới của người học');
  ok(!out.some(c => c.word === 'mature'), 'widget: thẻ đã thuộc lâu (chưa đến hạn) không chiếm chỗ');
  ok(new Set(out.map(c => c.word.toLowerCase())).size === out.length && !out.slice(4).some(c => c.word === 'Due1'), 'widget: không trùng từ (kể cả khác hoa/thường với thẻ đã có)');
  const lvOf = c => c.level;
  ok(out.slice(4, 30).every(c => lvOf(c) === 'B1' || lvOf(c) === 'B2'), 'widget: từ mới ưu tiên đúng trình độ (B1) và cao hơn 1 bậc (B2)');
  ok(JSON.stringify(WF.pickWords({ cards, pool, level: 2, now, n: 48 }).map(c => c.word)) === JSON.stringify(out.map(c => c.word)), 'widget: cùng ngày → cùng bộ từ (ổn định)');
  const tmr = WF.pickWords({ cards: [], pool, level: 2, now: now + DAY, n: 10 }).map(c => c.word).join(), tdy = WF.pickWords({ cards: [], pool, level: 2, now, n: 10 }).map(c => c.word).join();
  ok(tmr !== tdy, 'widget: ngày mới → từ mới khác');
  ok(WF.pickWords({ cards: [], pool: [], now }).length === 0, 'widget: không có dữ liệu → danh sách rỗng, không lỗi');
  ok(WF.cefrIndex({ goal: { exam: 'general', target: 4 } }) === 3 && WF.cefrIndex({ placement: { vCefr: 'C1' } }) === 4 && WF.cefrIndex({ goal: { exam: 'ielts', target: 7.5 } }) === 4 && WF.cefrIndex({}) === 2, 'widget: trình độ theo mục tiêu / kiểm tra đầu vào / band, mặc định B1');
  const c0 = WF.conf({}), c1 = WF.conf({ wordWidget: { intervalMin: 45, startHour: -3, endHour: 99, showMean: false } });
  ok(c0.intervalMin === 60 && c0.startHour === 7 && c0.endHour === 22 && c0.showMean === true, 'widget: mặc định 1 giờ, 7–22, hiện nghĩa');
  ok(c1.intervalMin === 60 && c1.startHour === 0 && c1.endHour === 24 && c1.showMean === false, 'widget: cấu hình sai → về giá trị hợp lệ');
  const p = WF.payload({ settings: { accent: 'en-US', wordWidget: { intervalMin: 30 } }, cards: { a: card('due1', { reps: 2, last: now - DAY, due: now - DAY }, { ipaUS: '/us/', ex: 'x'.repeat(300) }) } }, [], c => c.vi, now);
  ok(p.items.length === 1 && p.items[0].id === 'due1' && p.items[0].ipa === '/us/' && p.items[0].mean === 'nghĩa due1' && p.items[0].ex.length <= 120 && p.intervalMin === 30, 'widget: payload { w, ipa (theo giọng), mean (ngôn ngữ giao diện), ex (cắt ngắn), id }');
}

// ---------- Thẻ đến hạn: dueCount & nguồn luyện 'due' dùng CHUNG một định nghĩa (bug: bước "Ôn nhanh từ cũ" mở màn rỗng) ----------
{
  const C = ctx.Core.Cards, now = Date.now(), st = { newToday: { day: '', n: 0 } }, set = { dailyNew: 10 };
  const mk = (w, srs, vi) => ({ word: w, vi, srs });
  const fresh = ctx.Core.SRS.newState();
  ok(C.dueList({}).length === 0 && C.dueCount({}, set, st).total === 0, 'due: người dùng mới (0 thẻ) → không có thẻ đến hạn');
  const onlyNew = {}; for (let i = 0; i < 12; i++) onlyNew['n' + i] = mk('n' + i, { ...fresh }, 'nghĩa');
  const cn = C.dueCount(onlyNew, set, st);
  ok(cn.total === 10 && cn.due === 0 && C.dueList(onlyNew).length === 0 && C.dueList(onlyNew, { practicable: true }).length === 0, 'due: chỉ có thẻ mới → total>0 (huy hiệu) nhưng KHÔNG có thẻ đến hạn để ôn');
  const mixed = { a: mk('a', { ...fresh, reps: 2, last: now - 3 * DAY, due: now - DAY }, 'x'), b: mk('b', { ...fresh, reps: 2, last: now, due: now + 30 * DAY }, 'y'), c: mk('c', { ...fresh, reps: 2, last: now - 3 * DAY, due: now - DAY }, '') };
  ok(C.dueList(mixed).length === 2 && C.dueList(mixed, { practicable: true }).length === 1 && C.dueCount(mixed, set, st).due === 2, 'due: dueCount.due = dueList; practicable bỏ thẻ không có nghĩa');
  { const nm = {}; for (let i = 0; i < 12; i++) nm['n' + i] = { ...mk('n' + i, { ...fresh }, 'x'), added: 100 - i }; const nt = C.newToday(nm, set, st);
    ok(nt.length === C.dueCount(nm, set, st).newCount && nt.length === 10 && nt[0].word === 'n11' && nt.every((c, i) => !i || nt[i - 1].added <= c.added), 'due: newToday = đúng newCount thẻ mới, cũ nhất trước (phiên ôn và màn Ôn dùng chung)');
    { const L = {}, old = ctx.localStorage; ctx.localStorage = { getItem: k => (k in L ? L[k] : null), setItem: (k, v) => { L[k] = v; } };
      const first = C.newToday(nm, set, st).map(c => c.word); first.slice(0, 3).forEach(w => C.markSeen(w)); const next = C.newToday(nm, set, st).map(c => c.word);
      ok(!first.slice(0, 3).some(w => next.slice(0, next.length - 3).includes(w)) && next[0] === first[3] && next.length === first.length, 'new: thẻ đã xem chưa chấm xuống cuối hàng, vào lại gặp từ chưa xem');
      for (let i = 0; i < 12; i++) C.markSeen('n' + i); ok(C.newToday(nm, set, st).length === first.length, 'new: xem hết vẫn đủ số thẻ, xoay vòng');
      ctx.localStorage = old; }
    ok(C.newToday(nm, set, { newToday: { day: ctx.Core.todayKey(), n: 10 } }).length === 0, 'due: đã giới thiệu đủ thẻ mới hôm nay → newToday rỗng'); }
  const pd = fs.readFileSync(new URL('../../web/js/path-day.js', import.meta.url), 'utf8'), sy = fs.readFileSync(new URL('../../web/js/study.js', import.meta.url), 'utf8');
  ok(/dueList\(state\.cards, \{ practicable: true \}\)/.test(pd) && !/Cards\.dueCount/.test(pd), 'due: kế hoạch ngày quyết định bước ôn bằng dueList (không dùng total gồm thẻ mới)');
  ok(/src === 'due'\) list = Cards\.dueList\(state\.cards, \{ practicable: true \}\)/.test(sy), 'due: nguồn luyện due dùng cùng dueList');
}

// Khoá thẻ: mọi chỗ tra state.cards phải qua Core.keyOf (chữ thường, nháy cong → nháy thẳng, gộp khoảng trắng) – toLowerCase() lệch khoá với thẻ "don’t", "look  forward to"
// (nhập Anki, bộ thẻ chia sẻ, gõ iOS): addWord từng ghi sai khoá trong bộ nhớ → inDeck = false, sửa/xoá thẻ không mở, "từ khó nhất phiên"/tiến độ lộ trình bỏ sót thẻ.
{
  const dir = new URL('../../web/js/', import.meta.url), rd = f => fs.readFileSync(new URL(f, dir), 'utf8');
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js') && x !== 'app-demo.js')) rd(f).split('\n').forEach((line, i) => { if (/state\.cards\[[^\]]*toLowerCase\(\)/.test(line)) ok(false, `khoá thẻ: web/js/${f}:${i + 1} tra state.cards bằng toLowerCase() – dùng Core.keyOf`); });
  const WORDS = ['don’t', 'o‘clock', 'it`s', 'look  forward to', ' trailing ', 'Resilient', "can't", 'plain'], K = ctx.Core.keyOf;
  ctx.state = { cards: Object.fromEntries(WORDS.map(w => [K(w), { word: w, srs: { lapses: w === 'don’t' ? 9 : 0 } }])) };
  const inDeckSrc = (rd('app.js').match(/const inDeck = w => [^;]+;/) || [])[0], hardSrc = (rd('study.js').match(/function hardestOf\(missed\) \{[\s\S]*?\n  \}/) || [])[0];
  ok(!!inDeckSrc && !!hardSrc, 'khoá thẻ: cắt được inDeck (app.js) và hardestOf (study.js)');
  if (inDeckSrc && hardSrc) {
    const inDeck = vm.runInContext(`(() => { ${inDeckSrc} return inDeck; })()`, ctx), hard = vm.runInContext(`(() => { ${hardSrc} return hardestOf; })()`, ctx);
    for (const w of WORDS) ok(inDeck(w) === true, `khoá thẻ: inDeck(${JSON.stringify(w)}) = false dù thẻ đã có trong sổ`);
    ok((hard(['plain', 'don’t']) || {}).w === 'don’t', 'khoá thẻ: hardestOf không tìm thấy thẻ có nháy cong → chọn sai "từ khó nhất phiên"');
  }
  delete ctx.state;
}

console.log(fails ? `✗ unit: ${fails} lỗi`: '✓ unit: FSRS, API đồng bộ & xuất Excel – tất cả đạt'); process.exit(fails ? 1 : 0);
