// LX-1015 "too much same question": hàng "Lỗi cũ" của bài học (#/lesson/go) không hỏi lại cùng đề liền nhau, không 2 bài cùng từ liền nhau,
// mỗi từ tối đa 3 lần/bài, sai giữa bài vẫn được gặp lại (giữ giá trị học). Chạy: node scripts/test/lesson-repeat.mjs (thuần Node, không mạng)
import fs from 'node:fs'; import vm from 'node:vm';
const ctx = {}; ctx.self = ctx; vm.createContext(ctx); vm.runInContext(fs.readFileSync('web/js/lesson/engine.js', 'utf8'), ctx);
const E = ctx.LessonEngine; let fails = 0, total = 0;
const ok = (c, m) => { total++; if (!c) { fails++; console.error('✗', m); } else console.log('✓', m); };
// bài chủ đề 4 từ × 2 dạng (giống E.build: vòng 1 rồi vòng 2), từ 'equipment' có dạng dịch 'tr'
const W = ['equipment', 'device', 'tool', 'machine'], T = [['tr', 'gap'], ['build', 'type'], ['gap', 'say'], ['type', 'tr']];
const mk = () => { let id = 0; const a = []; for (let r = 0; r < 2; r++) W.forEach((w, i) => a.push({ id: ++id, type: T[i][r], word: w, answer: w, prompt: w + ':' + T[i][r], retry: 0, card: { word: w } })); return a; };
function run(wrongIf) {
  const s = new E.Session(mk()), seen = []; let guard = 0;
  while (!s.done && guard++ < 200) { const it = s.cur; seen.push(it); s.answer(!wrongIf(it, seen.length)); }
  return { s, seen, guard };
}
for (const [name, wrongIf] of [['sai mọi câu', () => true], ['sai mọi câu dịch (tr)', it => it.type === 'tr'], ['sai 1 câu cuối', (it, n) => n === 8], ['sai riêng equipment', it => it.word === 'equipment']]) {
  const { s, seen, guard } = run(wrongIf);
  ok(s.done && guard < 200, name + ': bài kết thúc (không kẹt)');
  const dupAdj = seen.findIndex((x, i) => i && x.word === seen[i - 1].word);
  ok(dupAdj < 0, name + ': không 2 bài cùng từ liền nhau' + (dupAdj < 0 ? '' : ' – lặp ở bước ' + dupAdj + ' (' + seen[dupAdj].prompt + ')'));
  const per = {}; seen.forEach(x => { per[x.word] = (per[x.word] || 0) + 1; });
  ok(Object.values(per).every(n => n <= 3), name + ': mỗi từ tối đa 3 lần/bài ' + JSON.stringify(per));
  const types = {}; seen.forEach(x => { (types[x.word] = types[x.word] || new Set()).add(x.type); });
  ok(W.every(w => types[w].size >= 2), name + ': mỗi từ gặp ≥ 2 dạng bài khác nhau');
}
{ // giá trị học: sai giữa bài → câu đó quay lại sau (giãn cách), có nhãn Lỗi cũ
  const { seen } = run((it, n) => n === 2);
  const i = seen.findIndex((x, k) => k > 1 && x.retry === 1);
  ok(i > 2 && seen[i].id === seen[1].id, 'sai giữa bài: câu được hỏi lại sau ≥ 1 bài khác ("Lỗi cũ")');
}
console.log(`${fails ? '✗' : '✓'} lesson-repeat: ${total - fails}/${total}`);
process.exit(fails ? 1 : 0);
