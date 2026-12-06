// Test màn xếp lớp khóa đích (web/js/tlpl.js): thang bậc, cấp kết quả, chọn câu; nối route #/placement → #/practice/<tl>l, bundle, MODES, day-ui mở từ cấp đã xếp.
import fs from 'node:fs';
let bad = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) bad++; };
await import('../../web/js/tlpl.js'); const P = globalThis.TlPl;
ok(P && P.LV.join() === 'A1,A2,B1,B2' && P.N === 20 && P.START === 1, 'TlPl: 4 cấp, 20 câu, bắt đầu A2');
const r = (l, ok) => ({ l, ok });
ok(P.levelOf([]) === 'A1' && P.levelOf([r('A1', false), r('A1', false)]) === 'A1', 'không đủ bằng chứng / sai hết → A1');
ok(P.levelOf([r('A1', true), r('A1', true), r('A2', true), r('A2', true), r('B1', true), r('B1', false), r('B2', false), r('B2', false)]) === 'A2', 'B1 đúng 1/2 = 50 % < 60 % và B2 sai hết → dừng ở A2');
ok(P.levelOf([r('A2', true), r('A2', true), r('B1', true), r('B1', true), r('B1', false), r('B2', true), r('B2', true), r('B2', true)]) === 'B2', 'cấp cao nhất đạt ≥ 60 % và ≥ 2 câu');
ok(P.levelOf([r('B2', true)]) === 'A1', 'một câu B2 đúng không đủ (cần ≥ 2 câu)');
ok(P.nextIdx(1, true) === 2 && P.nextIdx(1, false) === 0 && P.nextIdx(3, true) === 3 && P.nextIdx(0, false) === 0, 'đúng +1, sai −1, kẹp A1…B2');
const items = ['A1', 'A2', 'B1', 'B2'].flatMap(l => [1, 2].map(i => ({ id: l + i, l })));
const used = new Set(), a = P.take(items, 1, used, () => 0), b = P.take(items, 1, used, () => 0), c = P.take(items, 1, used, () => 0);
ok(a.l === 'A2' && b.l === 'A2' && c.l === 'A1' && used.size === 3, 'take: hết A2 thì lấy cấp gần nhất (thấp trước), không lặp câu');
ok(P.take([], 0, new Set(), () => 0) === null, 'hết câu → null');
const rd = f => fs.readFileSync(f, 'utf8');
const tg = rd('web/js/target.js'), bu = rd('web/js/bundles.js'), st = rd('web/js/study.js'), dy = rd('web/cpack/es-app/day-ui.js');
for (const t of ['es', 'fr', 'pt']) {
  ok(tg.includes(`placement: '#/practice/${t}l'`), `target.js: routes.placement ${t}`);
  ok(new RegExp(`\\b${t}l: \\['js/i18n/en/espr\\.js', 'js/tlpl\\.js', 'cpack/tl-placement/${t}\\.js'\\]`).test(bu), `bundles.js: gói ${t}l = tlpl.js + câu hỏi ${t}`);
  ok(st.includes(`App.need('${t}l')`) && st.includes(`App.tlpl('${t}')`), `study.js: MODES ${t}l`);
}
ok(/EN_ONLY = \/\^\(placement\|/.test(tg), 'target.js: placement ∈ EN_ONLY (tl ≠ en đi qua màn đích)');
ok(dy.includes('placementTl') && dy.includes('plAt'), 'day-ui.js: mở lộ trình từ cấp đã xếp (settings.placementTl)');
process.exit(bad ? 1 : 0);
