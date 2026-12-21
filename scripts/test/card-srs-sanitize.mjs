// 🔒 Thẻ nhận từ ngoài (link chuyển máy #/handoff/<mã>.<khóa>, file sao lưu, đồng bộ) không được mang HTML trong trạng thái SRS.
// Gốc 21/12: handoff.js gộp thẳng thẻ của người gửi vào bộ thẻ; Cards.normalize giữ nguyên srs.lapses kiểu chuỗi; study.js in "đã quên {n} lần"
// bằng t() (không escape) vào innerHTML → người lạ gửi link là chèn được HTML vào màn ôn của nạn nhân, lưu lại và hiện mỗi lần ôn.
// Chạy lõi thật web/js/core.js trong vm (như srs-property.mjs), không trình duyệt. Dùng: node scripts/test/card-srs-sanitize.mjs
import fs from 'node:fs';
import vm from 'node:vm';
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗ ' + m); } };
const rd = f => fs.readFileSync(f, 'utf8');
const mem = {};
const sb = { chrome: { storage: { local: { get: async k => (typeof k === 'string' ? (k in mem ? { [k]: mem[k] } : {}) : { ...mem }), set: async o => { Object.assign(mem, o); }, remove: async () => {} } } }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, console };
sb.self = sb; sb.globalThis = sb; vm.createContext(sb); vm.runInContext(rd('web/js/core.js'), sb);
const { Cards, SRS } = sb.Core, EVIL = '<img src=x onerror=alert(1)>';

// Đúng gói mà receive() của handoff.js gộp vào: data.cards[w] = thẻ của người gửi
const mine = await Cards.all();
mine.zqx = { word: 'zqx', vi: 'x', contexts: [], srs: { last: 1, reps: 1, S: 5, interval: 1, due: 0, lapses: EVIL, ef: { toString: () => EVIL }, step: [EVIL], extra: EVIL } };
mine.ok1 = { word: 'ok1', vi: 'y', srs: { last: 1700000000000, reps: 4, S: 12.5, D: 5.1, interval: 12, due: 1700000000000 + 12 * 864e5, lapses: 2, ef: 2.36, step: 0 } };
mine.str = { word: 'str', vi: 'z', srs: EVIL };
await Cards.save(mine);
const got = await Cards.all(), c = got.zqx;
ok(c && typeof c.srs.lapses === 'number' && c.srs.lapses === 0, `srs.lapses chuỗi HTML phải về số 0 (đang: ${JSON.stringify(c && c.srs.lapses)})`);
ok(c && Object.values(c.srs).every(v => v == null || (typeof v === 'number' && isFinite(v))), `mọi trường srs chỉ là số hữu hạn hoặc null (đang: ${JSON.stringify(c && c.srs)})`);
ok(!JSON.stringify(got).includes('onerror'), 'không còn HTML của người gửi trong bộ thẻ đã lưu');
ok(got.str && Object.values(got.str.srs).every(v => v == null || typeof v === 'number'), 'srs không phải object → trạng thái mới');
const g = got.ok1.srs;
ok(g.lapses === 2 && g.reps === 4 && g.S === 12.5 && g.D === 5.1 && g.interval === 12 && g.ef === 2.36 && g.last === 1700000000000, 'thẻ lành giữ nguyên tiến độ');
ok(SRS.retention(c.srs) != null, 'thẻ đã làm sạch vẫn tính được khả năng nhớ (dòng "đã quên {n} lần" vẫn vẽ)');
// Điểm chèn: study.js in số lần quên bằng t() không escape → chỉ được nhận số
const st = rd('web/js/study.js');
ok(!/\bn: c\.srs\.lapses\b/.test(st), 'study.js: "đã quên {n} lần" phải ép số (+c.srs.lapses || 0), không in thẳng giá trị trong thẻ');
if (bad) { console.error(`✗ card-srs-sanitize: ${bad}/${n} lỗi`); process.exit(1); }
console.log(`✓ card-srs-sanitize: ${n} kiểm tra – trạng thái SRS của thẻ nhận từ ngoài chỉ là số`);
