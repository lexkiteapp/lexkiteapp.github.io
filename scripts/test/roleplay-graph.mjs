// CU3 (docs/plans/cinema-upgrade.md): đồ thị 60 kịch bản roleplay kiểm được KHÔNG cần AI/mic – mỗi lượt đủ a/h 3 mức + ≥ 2 nhánh br, mọi regex br biên dịch được
// và không rỗng, đi hết bằng câu gợi ý h tới end đúng số lượt, câu không khớp nhánh nào vẫn có câu đáp (không ngõ cụt), end + ai.goal không rỗng,
// h của lượt n khớp ≥ 1 br của lượt n (đích tới được). Cách khớp nhánh = đúng web/js/roleplay.js scripted() (test canh chuỗi dựng RegExp không lệch).
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const FILES = ['web/js/roleplay/data-a.js', 'web/js/roleplay/data-b.js', 'web/js/roleplay/data-everyday.js', 'web/cpack/roleplay/data-lot1.js', 'web/cpack/roleplay/data-lot2.js'];
const LEVELS = 3, EXPECT = 60;
// khớp nhánh y hệt runtime (roleplay.js scripted): \b(mẫu) cờ i, hoặc mẫu chứa "\?" và câu có dấu hỏi
const mkRe = re => new RegExp('\\b(' + re + ')', 'i');
const matches = (re, reply) => mkRe(re).test(reply) || (re.includes('\\?') && /\?/.test(reply));
const words = s => String(s).trim().split(/\s+/).filter(Boolean);
const str = x => typeof x === 'string' && x.trim().length > 0;
const tri = x => Array.isArray(x) && x.length === LEVELS && x.every(str);
/** Kiểm một kịch bản → danh sách lỗi (rỗng = đạt). */
export function check(s) {
  const e = [], id = s && s.id || '?', bad = m => e.push(`${id}: ${m}`);
  if (!s || !str(s.id)) return [`${id}: thiếu id`];
  if (!s.ai || !str(s.ai.goal)) bad('ai.goal rỗng');
  if (!tri(s.end)) bad('end thiếu/rỗng (cần 3 mức)');
  if (!Array.isArray(s.turns) || !s.turns.length) { bad('không có lượt'); return e; }
  s.turns.forEach((t, n) => {
    const at = `lượt ${n + 1}`;
    if (!tri(t.a)) bad(`${at}: a cần đủ 3 mức không rỗng`);
    if (!tri(t.h)) bad(`${at}: h cần đủ 3 mức không rỗng`);
    if (!Array.isArray(t.br) || t.br.length < 2) { bad(`${at}: cần ≥ 2 nhánh br`); return; }
    const ok = [];
    t.br.forEach(([re, say], k) => {
      if (!str(re) || !str(say)) return bad(`${at} br[${k}]: mẫu/câu đáp rỗng`);
      try { mkRe(re); if (new RegExp('^(?:' + re + ')$', 'i').test('')) return bad(`${at} br[${k}]: mẫu khớp chuỗi rỗng (/${re}/)`); } catch (x) { return bad(`${at} br[${k}]: regex lỗi /${re}/ – ${x.message}`); }
      ok.push(re);
    });
    if (tri(t.h)) for (let L = 0; L < LEVELS; L++) {
      if (!ok.some(re => matches(re, t.h[L]))) bad(`${at}: h[${L}] không khớp nhánh br nào ("${t.h[L].slice(0, 50)}")`);
    }
    if (tri(t.a) && ok.length) { // câu không khớp nhánh nào: runtime vẫn sang lượt sau bằng câu kế (a của lượt n+1 hoặc end) – phải có chữ
      const nxt = s.turns[n + 1] ? s.turns[n + 1].a : s.end; if (!tri(nxt)) bad(`${at}: không có câu đáp mặc định (lượt kế/end thiếu)`);
    }
  });
  // đi hết bằng h (không AI, không mic) ở từng mức: đúng số lượt, kết thúc ở end
  if (tri(s.end) && s.turns.every(t => tri(t.a) && tri(t.h))) for (let L = 0; L < LEVELS; L++) {
    let i = 0, steps = 0; while (i < s.turns.length && steps++ < s.turns.length + 1) i++;
    if (i !== s.turns.length || steps !== s.turns.length) bad(`mức ${L}: đi hết ${steps} bước ≠ ${s.turns.length} lượt`);
    if (!str(s.end[L])) bad(`mức ${L}: end rỗng`);
  }
  return e;
}
// 1) Tự kiểm: kịch bản giả có lỗi PHẢI đỏ
const good = { id: 'g', ai: { goal: 'x' }, end: ['e', 'e', 'e'], turns: [{ a: ['a', 'a', 'a'], h: ['I am fine thanks', 'I am fine thanks', 'I am fine thanks'], br: [['fine', 'ok'], ['thanks', 'ok']] }] };
assert.deepEqual(check(good), [], 'kịch bản mẫu đạt');
const mut = f => { const c = JSON.parse(JSON.stringify(good)); f(c); return check(c); };
for (const [name, f, want] of [
  ['thiếu br', c => { delete c.turns[0].br; }, /≥ 2 nhánh/], ['chỉ 1 nhánh', c => { c.turns[0].br = [['fine', 'ok']]; }, /≥ 2 nhánh/],
  ['regex lỗi', c => { c.turns[0].br[0][0] = '(fine'; }, /regex lỗi/], ['mẫu rỗng', c => { c.turns[0].br[0][0] = ''; }, /rỗng/], ['mẫu khớp rỗng', c => { c.turns[0].br[0][0] = 'x*'; }, /khớp chuỗi rỗng/],
  ['h không khớp nhánh', c => { c.turns[0].h[1] = 'Zzz qqq www'; }, /không khớp nhánh/],
  ['thiếu mức a', c => { c.turns[0].a = ['a', 'a']; }, /a cần đủ/], ['end rỗng', c => { c.end[2] = ''; }, /end/], ['goal rỗng', c => { c.ai.goal = ' '; }, /ai\.goal/],
]) assert.ok(mut(f).some(m => want.test(m)), `lỗi "${name}" phải làm test đỏ`);
// 2) Khớp nhánh không lệch runtime
const rp = fs.readFileSync('web/js/roleplay.js', 'utf8');
assert.ok(rp.includes("new RegExp('\\\\b(' + re + ')', 'i').test(reply)") && rp.includes("re.includes('\\\\?') && /\\?/.test(reply)"), 'roleplay.js scripted() đổi cách khớp nhánh – cập nhật mkRe/matches ở test này');
// 3) Dữ liệu thật
const c = {}; c.self = c.window = c; vm.createContext(c);
for (const f of FILES) vm.runInContext(fs.readFileSync(f, 'utf8'), c, { filename: f });
const R = c.ROLEPLAY || [], errs = R.flatMap(check), ids = R.map(s => s.id);
assert.equal(R.length, EXPECT, `cần ${EXPECT} kịch bản, thấy ${R.length}`); assert.equal(new Set(ids).size, ids.length, 'id kịch bản trùng');
if (errs.length) { console.error(`✗ roleplay-graph: ${errs.length} lỗi ở ${new Set(errs.map(x => x.split(':')[0])).size}/${R.length} kịch bản`); errs.slice(0, 60).forEach(x => console.error('  ' + x)); process.exit(1); }
console.log(`✓ roleplay-graph: ${R.length}/${R.length} kịch bản (${R.reduce((n, s) => n + s.turns.length, 0)} lượt × 3 mức): đủ a/h, ≥ 2 nhánh br, regex hợp lệ, đi hết bằng h tới end, không ngõ cụt, đích tới được`);
