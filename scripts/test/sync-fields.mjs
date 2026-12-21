// Gộp thẻ THEO TRƯỜNG (web/js/sync.js mergeCards + đồng hồ fm/sm do web/js/core.js Cards.add/update/patch đóng dấu) – chạy mã THẬT của hai "máy" trong vm:
// mỗi máy một kho riêng, sửa/ôn bằng Cards.* thật, rồi gộp bằng mergeCards thật. Các ca từng MẤT DỮ LIỆU với luật gộp nguyên thẻ theo hoạt động:
//   1) máy A ôn, máy B (chưa kéo) sửa ghi chú SAU → trước đây mất lượt ôn của A (hạn lùi cả tháng);
//   2) máy A sửa ghi chú, máy B (chưa kéo) ôn SAU → trước đây mất ghi chú của A (mọi lượt ôn đều đẩy mod);
// cùng các ca giữ hành vi đúng: đặt lại/hoàn tác (srs cũ hơn nhưng ghi sau) vẫn thắng, ghi không đổi gì không "sửa" giả, bản app cũ ghi (chỉ đổi mod) rơi về luật cũ,
// bản gộp không bao giờ cũ hơn hai bản gốc theo luật cũ (app bản cũ nhận bản gộp), dấu xóa vẫn theo hoạt động. Đại số (giao hoán/kết hợp/lũy đẳng): sync-algebra.mjs.
import fs from 'node:fs';
import vm from 'node:vm';

let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const CORE = fs.readFileSync('web/js/core.js', 'utf8'), SYNC = fs.readFileSync('web/js/sync.js', 'utf8');
let clock = Date.UTC(2026, 11, 1, 9);
function device() {
  const mem = {}, clone = x => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
  class D extends Date { constructor(...a) { super(...(a.length ? a : [clock])); } static now() { return clock; } }
  const sb = { chrome: { storage: { local: { get: async k => (k in mem ? { [k]: clone(mem[k]) } : {}), set: async o => { Object.assign(mem, clone(o)); }, remove: async () => {} } } }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, console, Date: D, t: s => s };
  sb.self = sb; sb.globalThis = sb; vm.createContext(sb); vm.runInContext(CORE, sb);
  const C = sb.Core.Cards, S = sb.Core.SRS;
  return {
    C, S, cards: () => clone(mem.cards || {}), load: m => { mem.cards = clone(m); },
    review: async (w, g) => { const c = (await C.all())[w]; c.srs = S.review(c.srs, g, clock, true); S.log(c, g, clock); await C.update(c); },
    edit: async (w, patch) => { const c = (await C.all())[w]; Object.assign(c, patch); await C.update(c); },
  };
}
const a0 = SYNC.indexOf('  const stable ='), a1 = SYNC.indexOf('\n', a0), b0 = SYNC.indexOf('  const activity ='), b1 = SYNC.indexOf('  const ord =');
if (a0 < 0 || b0 < 0 || b1 < 0) { console.log('✗ sync-fields: không tách được mergeCards khỏi web/js/sync.js'); process.exit(1); }
const { mergeCards, activity } = vm.runInNewContext(`(() => { ${SYNC.slice(a0, a1)}\n${SYNC.slice(b0, b1)} return { mergeCards, activity }; })()`);
const J = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(y => [y, x[y]])) : x)), MIN = 60000, DAY = 864e5, W = 'resilient';
const both = (x, y) => { const p = mergeCards(x, y), q = mergeCards(y, x); ok(J(p) === J(q), 'gộp hai chiều phải ra cùng kết quả'); return p[W]; };
// hai máy cùng xuất phát từ một thẻ đã ôn vài lần, đã đồng bộ
async function pair() {
  clock = Date.UTC(2026, 11, 1, 9);
  const A = device(), B = device();
  await A.C.add({ word: W, vi: 'kiên cường' }); await A.review(W, 3); clock += 16 * DAY; await A.review(W, 2); clock += 40 * DAY;
  B.load(A.cards());
  return { A, B, base: A.cards()[W] };
}

{ // 1) A ôn trước, B sửa ghi chú sau (md50-3)
  const { A, B, base } = await pair();
  await A.review(W, 2); const rev = A.cards()[W]; clock += 5 * MIN; await B.edit(W, { note: 'mẹo nhớ' });
  const m = both(A.cards(), B.cards());
  ok(J(m.srs) === J(rev.srs) && m.srs.due > base.srs.due, `1) lượt ôn của máy A phải còn sau khi máy B sửa ghi chú (hạn ${new Date(m.srs.due).toISOString().slice(0, 10)}, lẽ ra ${new Date(rev.srs.due).toISOString().slice(0, 10)})`);
  ok(m.note === 'mẹo nhớ', '1) ghi chú của máy B phải còn');
  ok(J(m.rl) === J(rev.rl), '1) nhật ký ôn giữ lượt của máy A');
}
{ // 2) A sửa ghi chú trước, B ôn sau (md50-7)
  const { A, B } = await pair();
  await A.edit(W, { note: 'mẹo nhớ', vi: 'bền bỉ' }); clock += 5 * MIN; await B.review(W, 2); const rev = B.cards()[W];
  const m = both(A.cards(), B.cards());
  ok(m.note === 'mẹo nhớ' && m.vi === 'bền bỉ', `2) phần sửa của máy A phải còn sau khi máy B ôn (ghi chú "${m.note || ''}", nghĩa "${m.vi}")`);
  ok(J(m.srs) === J(rev.srs), '2) lượt ôn của máy B phải còn');
}
{ // 3) cả hai máy cùng ôn: lượt ghi sau thắng; cả hai cùng sửa trường: lần sửa sau thắng
  const { A, B } = await pair();
  await A.review(W, 0); clock += MIN; await B.review(W, 3); const rb = B.cards()[W]; clock += MIN; await B.edit(W, { note: 'B' }); clock += MIN; await A.edit(W, { note: 'A' });
  const m = both(A.cards(), B.cards());
  ok(J(m.srs) === J(rb.srs) && m.note === 'A', '3) srs theo lượt ôn sau (B), ghi chú theo lần sửa sau (A)');
  ok(m.rl.length === rb.rl.length + 1, '3) nhật ký ôn là hợp của hai máy');
}
{ // 4) đặt lại thẻ / hoàn tác: srs "cũ hơn" (last nhỏ hoặc null) nhưng GHI SAU → phải thắng
  const { A, B } = await pair();
  await A.review(W, 2); clock += MIN; await B.edit(W, { srs: B.C.make({ word: W }).srs });
  let m = both(A.cards(), B.cards());
  ok(m.srs.reps === 0 && !m.srs.last, '4) đặt lại thẻ ở máy B (sau lượt ôn của A) phải thắng');
  const P = await pair(); const before = P.A.cards()[W];
  await P.A.review(W, 2); const pushed = P.A.cards(); clock += 3000; await P.A.edit(W, { srs: before.srs, rl: before.rl }); // hoàn tác sau khi đã đẩy
  m = both(P.A.cards(), pushed);
  ok(J(m.srs) === J(before.srs), '4) hoàn tác (ghi sau) phải thắng bản đã đẩy trước đó');
}
{ // 5) đóng dấu: ôn không đổi fm, sửa trường không đổi sm, ghi không đổi gì giữ nguyên mod; mọi lần ghi giữ mod = max(fm, sm)
  const { A } = await pair(); const c0 = A.cards()[W];
  clock += MIN; await A.edit(W, { note: 'x' }); const c1 = A.cards()[W];
  clock += MIN; await A.review(W, 2); const c2 = A.cards()[W];
  clock += MIN; await A.edit(W, {}); const c3 = A.cards()[W];
  ok(c1.fm === c1.mod && c1.sm < c1.fm && c2.fm === c1.fm && c2.sm === c2.mod && c2.mod > c1.mod, '5) fm chỉ đổi khi sửa trường, sm chỉ đổi khi ghi srs');
  ok(J(c3) === J(c2), '5) ghi lại thẻ không đổi gì không được đẩy mod/đồng hồ');
  ok([c1, c2].every(c => c.mod === Math.max(c.fm, c.sm)) && c0.mod >= c0.added, '5) mod = max(fm, sm) sau mỗi lần ghi');
  clock += MIN; await A.C.patch(W, c => { c.ipa = '/rɪˈzɪliənt/'; }); const c4 = A.cards()[W];
  clock += MIN; await A.C.add({ word: W, vi: 'khác' }, { text: 'A resilient economy.' }); const c5 = A.cards()[W];
  ok(c4.fm === c4.mod && c4.sm === c2.sm && c5.fm === c5.mod && c5.fm > c4.fm && c5.sm === c2.sm, '5) patch/add (bổ sung trường, thêm ngữ cảnh) đóng dấu fm, không đụng sm');
}
{ // 5b) như study.js: ôn rồi sửa ghi chú trên CÙNG đối tượng thẻ trong bộ nhớ (thứ tự khóa srs khác bản đã lưu) → sửa ghi chú không được tính là ghi srs
  const { A, B } = await pair(); const c = (await A.C.all())[W], S = A.S;
  c.srs = S.review(c.srs, 2, clock, true); await A.C.update(c); const sm = A.cards()[W].sm;
  clock += MIN; await B.review(W, 3); const rb = B.cards()[W];
  clock += MIN; c.note = 'ghi sau khi ôn'; await A.C.update(c);
  ok(A.cards()[W].sm === sm, '5b) sửa ghi chú trên thẻ vừa ôn (cùng đối tượng) không đổi sm');
  const m = both(A.cards(), B.cards());
  ok(J(m.srs) === J(rb.srs) && m.note === 'ghi sau khi ôn', '5b) lượt ôn sau của máy B còn, ghi chú của máy A còn');
}
{ // 6) bản app cũ (không biết fm/sm, chỉ đổi mod) ghi lên thẻ đã có dấu → mất dấu → luật cũ cho thẻ đó (không dùng đồng hồ đã cũ)
  const { A, B } = await pair();
  await A.edit(W, { note: 'web' }); clock += MIN;
  const old = B.cards(); old[W].note = 'app cũ'; old[W].mod = clock; // app cũ sửa ghi chú, giữ nguyên fm/sm lạ
  const m = both(A.cards(), old);
  ok(m.note === 'app cũ', '6) lần sửa sau của bản app cũ phải thắng (đồng hồ fm cũ trên thẻ không được che nó)');
}
{ // 7) bản gộp không cũ hơn hai bản gốc theo luật cũ (app cũ nhận bản gộp); gộp lại là điểm bất động; dấu xóa vẫn theo hoạt động
  const { A, B } = await pair();
  await A.review(W, 2); clock += MIN; await B.edit(W, { note: 'n' });
  const x = A.cards(), y = B.cards(), m = mergeCards(x, y);
  ok(activity(m[W]) >= Math.max(activity(x[W]), activity(y[W])) && m[W].mod === Math.max(m[W].fm, m[W].sm), '7) hoạt động của bản gộp ≥ hai bản gốc, mod = max(fm, sm)');
  ok(J(mergeCards(m, x)) === J(m) && J(mergeCards(y, m)) === J(m) && J(mergeCards(m, m)) === J(m), '7) gộp lại bản đã gộp không đổi gì');
  ok(!(W in mergeCards(x, y, { [W]: clock + 1 })) && W in mergeCards(x, y, { [W]: clock - 10 * MIN }), '7) dấu xóa mới hơn mọi hoạt động → bỏ thẻ; cũ hơn → giữ');
}
console.log(fails ? `✗ sync-fields: ${fails}/${n} kiểm lỗi` : `✓ sync-fields: ${n} kiểm đạt (gộp thẻ theo trường: ôn ↔ sửa ghi chú hai chiều, đặt lại/hoàn tác, đóng dấu fm/sm, app cũ, dấu xóa)`);
process.exit(fails ? 1 : 0);
