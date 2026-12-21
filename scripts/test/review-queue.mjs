// Hàng ôn (study.js buildQueue/gradeDue) phải tra thẻ bằng ĐÚNG khoá của kho thẻ (Core.keyOf: chữ thường, nháy cong → nháy thẳng, gộp khoảng trắng).
// Lỗi cũ: hàng ôn dùng word.toLowerCase() → thẻ "don’t" (nhập Anki/bộ thẻ chia sẻ/gõ trên iOS) có khoá kho "don't" nhưng khoá hàng ôn "don’t"
// → showCard không thấy thẻ, lặng lẽ bỏ qua: thẻ đến hạn KHÔNG BAO GIỜ được ôn (đói), huy hiệu vẫn đếm; gradeDue cũng không chấm.
// Chạy mã thật: lõi core.js trong vm + thân hàm cắt từ study.js. Chạy: node scripts/test/review-queue.mjs
import fs from 'node:fs';
import vm from 'node:vm';

let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗ ' + m); } };
const mem = {};
const sb = { chrome: { storage: { local: { get: async k => (typeof k === 'string' ? (k in mem ? { [k]: mem[k] } : {}) : { ...mem }), set: async o => { Object.assign(mem, o); }, remove: async () => {} } } }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, console };
sb.self = sb; sb.globalThis = sb; sb.window = sb; vm.createContext(sb);
vm.runInContext(fs.readFileSync('web/js/core.js', 'utf8'), sb);
const SRC = fs.readFileSync('web/js/study.js', 'utf8');
const cut = (name, re) => { const m = SRC.match(re); if (!m) { console.log(`✗ review-queue: không cắt được ${name} từ study.js (đổi tên?)`); process.exit(1); } return m[0]; };
const fnQueue = cut('buildQueue', /function buildQueue\(ahead = 0\) \{[\s\S]*?\n  \}/);
const fnDue = cut('gradeDue', /async function gradeDue\(w, ok, run\) \{[\s\S]*?\n  \}/);
vm.runInContext(`var state = { cards: {}, settings: { ...Core.DEFAULT_SETTINGS }, stats: { days: {}, newToday: { day: '', n: 0 } } };
  var { SRS, Cards, Stats, endOfToday, DAY } = Core; ${fnQueue}\n${fnDue}\nself.T = { buildQueue, gradeDue };`, sb);
const { Core, T } = sb, now = Date.now();
const card = (word, srs) => ({ ...Core.Cards.make({ word, vi: 'nghĩa' }), srs: { ...Core.SRS.newState(), ...srs } });
const dueSrs = { S: 5, D: 5, interval: 5, reps: 2, last: now - 6 * Core.DAY, due: now - Core.DAY };
// từ có nháy cong / dấu huyền / khoảng trắng thừa / chữ hoa – đều là từ hợp lệ người học nhập được
const WORDS = ['don’t', 'o‘clock', 'it`s', 'look  forward to', ' trailing ', 'Resilient', "can't", 'plain'];
await Core.Cards.save(Object.fromEntries(WORDS.map((w, i) => ['raw' + i, card(w, i % 2 ? dueSrs : {})]))); // thẻ đến hạn xen thẻ mới
const map = await Core.Cards.all();
ok(Object.keys(map).length === WORDS.length, 'kho giữ đủ thẻ sau chuẩn hoá');
vm.runInContext('state', sb).cards = Core.Cards.view(map, 'en');
vm.runInContext('state', sb).settings.sessionCap = 0;
const cards = vm.runInContext('state', sb).cards, q = T.buildQueue();
ok(q.length === WORDS.length, `hàng ôn có ${q.length}/${WORDS.length} thẻ (đến hạn + mới)`);
for (const k of q) ok(!!cards[k], `khoá hàng ôn ${JSON.stringify(k)} không khớp thẻ nào trong kho → thẻ bị bỏ qua mãi mãi`);
for (const w of WORDS) ok(q.some(k => cards[k] && cards[k].word === w), `thẻ ${JSON.stringify(w)} không tới được phiên ôn (đói)`);
// gradeDue (nguồn luyện 'due'): câu đầu của thẻ đến hạn phải chấm được FSRS dù từ có nháy cong
const due = Object.values(cards).find(c => c.word === 'o‘clock'), last0 = due.srs.last;
await T.gradeDue(due, true, {});
ok(cards[Core.keyOf('o‘clock')].srs.last > last0, 'gradeDue không chấm thẻ đến hạn có nháy cong (tra sai khoá)');
console.log(`review-queue: ${n} kiểm – ${bad ? bad + ' vi phạm' : 'đạt'}`);
process.exit(bad ? 1 : 0);
