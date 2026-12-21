// 🔁 Bất biến hàng ôn (web/js/study.js buildQueue ↔ App.state.cards): MỌI thẻ đến hạn đều vào phiên ôn và mọi khóa trong hàng đều mở được thẻ.
// Lỗi thật bắt được: kho thẻ đánh khóa bằng Core.keyOf (nháy cong ’ → ', gộp khoảng trắng) nhưng hàng ôn + App.inDeck dùng word.toLowerCase().
// Thẻ "don’t", "l’eau", "ice  cream" (rất hay gặp khi nhập Anki/CSV) → đếm là "đến hạn" trên Today nhưng phiên ôn lặng lẽ bỏ qua: không bao giờ ôn được, số thẻ đến hạn không bao giờ về 0.
// APP THẬT trong jsdom, từ ngẫu nhiên có hạt giống. Chạy: node scripts/test/review-queue-props.mjs
import { bootApp } from './lib/app-dom.mjs';
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; if (bad <= 12) console.log('✗', m); } };
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = rng(20261221), int = k => Math.floor(R() * k), pick = a => a[int(a.length)];
const { w, errors, tick, go } = await bootApp({ ls: { 'lk.ux1': '0' } }), App = w.App, Core = w.Core, DAY = 864e5;
const STEM = ['don', 'l', 'ice', 'New', 'o', 'can', 'rock', 'qu', 'Mother', 'well'], TAIL = ['t', 'eau', 'cream', 'York', 'clock', 'not', 'n roll', 'est-ce', 's Day', 'known'], JOIN = ['’', '‘', '`', "'", '  ', ' ', '-', '  '];
const words = new Set(['plain', 'Résumé', 'don’t', 'l’eau', 'ice  cream']); while (words.size < 60) words.add(pick(STEM) + pick(JOIN) + pick(TAIL) + (int(3) ? '' : ' ' + int(90)));
const list = [...words], now = Date.now();
for (const word of list) await App.addWord({ word, vi: 'nghĩa ' + word, pos: 'n' }, null, { silent: true }); // đường thêm thẻ thật của app
// một nửa đã học và đến hạn, một phần chưa tới hạn, phần còn lại là thẻ mới
const all = await Core.Cards.all(); let i = 0;
for (const c of Object.values(all)) { const k = i++ % 4; if (k < 2) c.srs = { ...c.srs, reps: 2, last: now - 3 * DAY, due: now - (1 + int(5)) * 36e5 }; else if (k === 2) c.srs = { ...c.srs, reps: 1, last: now - DAY, due: now + 9 * DAY }; }
await Core.Store.set('cards', all);
for (const round of ['sau khi thêm (cùng phiên)', 'sau khi mở lại app']) {
  if (round !== 'sau khi thêm (cùng phiên)') App.state.cards = await Core.Cards.mine();
  else for (const c of Object.values(all)) { const k = Object.keys(App.state.cards).find(x => App.state.cards[x].word === c.word); if (k) App.state.cards[k] = c; }
  const st = App.state; st.settings.sessionCap = 0; st.settings.dailyNew = 50;
  const due = Core.Cards.dueList(st.cards), fresh = Core.Cards.newToday(st.cards, st.settings, st.stats);
  ok(due.length >= 15 && fresh.length >= 8, `${round}: tiền đề – có thẻ đến hạn và thẻ mới (${due.length}/${fresh.length})`);
  await go('#/review', 150); await tick(150);
  const s = App.currentSession(); ok(s && Array.isArray(s.queue), `${round}: phiên ôn mở`);
  const q = (s && s.queue) || [], lost = q.filter(k => !st.cards[k]);
  ok(!lost.length, `${round}: ${lost.length} khóa trong hàng ôn không mở được thẻ (sẽ bị bỏ qua lặng lẽ): ${lost.slice(0, 5).map(x => JSON.stringify(x)).join(' ')}`);
  ok(new Set(q).size === q.length, `${round}: hàng ôn không trùng thẻ`);
  const inQ = new Set(q.map(k => st.cards[k]).filter(Boolean));
  const miss = [...due, ...fresh].filter(c => !inQ.has(c));
  ok(!miss.length, `${round}: ${miss.length}/${due.length + fresh.length} thẻ đến hạn/mới không ôn được: ${miss.slice(0, 5).map(c => JSON.stringify(c.word)).join(' ')}`);
  ok(q.length === due.length + fresh.length && s.total === q.length, `${round}: số thẻ trong phiên = đến hạn + mới (${q.length} vs ${due.length}+${fresh.length})`);
  for (const word of list) ok(App.inDeck(word), `${round}: App.inDeck(${JSON.stringify(word)}) phải đúng (thẻ đã có trong kho)`);
  await go('#/home', 100);
}
ok(!errors.length, 'không lỗi console: ' + errors.slice(0, 2).join(' | '));
console.log(bad ? `✗ review-queue-props: ${bad}/${n} lỗi` : `✓ review-queue-props: ${n} kiểm tra – mọi thẻ đến hạn/mới đều vào phiên ôn, kể cả từ có nháy cong / khoảng trắng kép`);
process.exit(bad ? 1 : 0);
