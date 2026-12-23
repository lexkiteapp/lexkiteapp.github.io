// Native C07: vectors nguồn từ widget "Từ mỗi giờ" (native/shared/gen/vectors/widget.json) = đúng code web/js/widget-feed.js + bất biến sản phẩm:
// thẻ của người học luôn đứng trước từ mới (đến hạn → đang học → thẻ mới → kho từ đúng trình độ), không lặp từ, cùng ngày cùng bộ từ, chữ cắt gọn không còn HTML.
import fs from 'node:fs';
import { widgetVectors, OUT } from '../native/gen-widget.mjs';
let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.error('✗ ' + m); } };
const s = widgetVectors();
ok(fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === s, 'widget.json cũ – chạy node scripts/native/gen-widget.mjs');
ok(widgetVectors() === s, 'sinh hai lần ra hai kết quả khác nhau (không tất định)');
const d = JSON.parse(s), C = d.consts, low = w => String(w).toLowerCase().trim();
for (const c of d.conf) { const o = c.out; ok(C.intervals.includes(o.intervalMin) && Number.isInteger(o.startHour) && o.startHour >= 0 && o.startHour <= 23 && Number.isInteger(o.endHour) && o.endHour >= 1 && o.endHour <= 24 && typeof o.showMean === 'boolean', `conf hợp lệ: ${JSON.stringify(c.settings)}`); }
ok(JSON.stringify(d.conf[0].out) === JSON.stringify(C.def) && d.conf.find(c => c.settings && c.settings.wordWidget && c.settings.wordWidget.intervalMin === 45).out.intervalMin === C.def.intervalMin, 'thiếu cài đặt / nhịp lạ → mặc định');
ok(d.cefr.every(c => Number.isInteger(c.out) && c.out >= 0 && c.out <= 5) && d.cefr[0].out === 2, 'cefrIndex trong 0…5, mặc định B1');
const mine = d.cards.filter(c => c && c.word && c.srs).map(c => low(c.word)), poolLv = new Map(d.pool.filter(w => w && w.word).map(w => [w.word, C.cefr.indexOf(String(w.level || '').toUpperCase().slice(0, 2))]));
for (const p of d.pick) {
  const o = p.out, cap = p.in.n || C.N;
  ok(o.length <= cap && new Set(o.map(low)).size === o.length, `${p.name}: ≤ ${cap} từ, không lặp`);
  const firstPool = o.findIndex(w => !mine.includes(low(w)));
  if (p.in.cards) ok(firstPool < 0 || o.slice(firstPool).every(w => !mine.includes(low(w))), `${p.name}: thẻ của người học đứng trước từ mới`);
  ok(o.every(w => !/\s{2,}/.test(w) || mine.includes(low(w))), `${p.name}: không lấy từ kho có hai dấu cách liền`);
  if (p.in.cards) ok(o.filter(w => poolLv.has(w)).every(w => !mine.includes(low(w))), `${p.name}: từ kho đã có trong sổ không hiện lại`);
}
const by = Object.fromEntries(d.pick.map(p => [p.name, p.out]));
ok(JSON.stringify(by['cards only']) === JSON.stringify(by['default n 48'].slice(0, by['cards only'].length)) && by['cards only'][0] === 'Overdue' && by['n 1'][0] === 'Overdue', 'thẻ quá hạn lâu nhất đứng đầu');
ok(by['cards only'].indexOf('due-tonight') < by['cards only'].indexOf('due-midnight') && by['cards only'].indexOf('due-midnight') < by['cards only'].indexOf('fresh-old') && !by['cards only'].includes('mature') && !by['cards only'].includes('interval-21'), 'đến hạn hôm nay → đang học (< 21 ngày hoặc từng quên) → thẻ mới; thẻ đã vững không hiện');
ok(by['cards only'].indexOf('fresh-old') < by['cards only'].indexOf('fresh-new'), 'thẻ mới: thêm trước hiện trước');
ok(JSON.stringify(by['pool only B1']) === JSON.stringify(by['pool only B1, same day later']) && JSON.stringify(by['pool only B1']) !== JSON.stringify(by['pool only B1, next day']), 'cùng ngày cùng bộ từ; sang ngày mới đổi bộ');
ok(by['pool only B1'].every(w => [2, 3].includes(poolLv.get(w))) && by['pool only A1'].slice(0, 24).every(w => [0, 1].includes(poolLv.get(w))) && by['pool only C2'].slice(0, 12).every(w => poolLv.get(w) === 5), 'từ mới đúng trình độ (cấp lv hoặc lv+1) trước');
ok(by.nothing.length === 0 && by['pool exhausted (n 200)'].length === d.pool.filter(w => w && w.word && !/\s{2,}/.test(w.word)).length, 'không dữ liệu → rỗng; kho hết → trả hết kho, không lỗi');
for (const i of d.item) { const o = i.out; ok([...o.mean].length <= 80 && o.mean.length <= 80 && o.ex.length <= 120 && !/<[^>]+>/.test(o.mean + o.ex) && !/\s{2,}|^\s|\s$/.test(o.mean + '|' + o.ex) && o.id === String(i.c.word).toLowerCase() && o.w === i.c.word, `toItem ${i.c.word}: cắt gọn, sạch HTML/khoảng trắng`); }
ok(d.item.find(i => i.c.word === 'over').out.mean.endsWith('…') && !d.item.find(i => i.c.word === 'exact').out.mean.endsWith('…'), 'đúng 80 ký tự giữ nguyên, 81 → cắt + …');
ok(d.item.find(i => i.c.word === 'Résumé').out.ipa === '/ˈrez.ə.meɪ/' && d.item[2].out.ipa === '/uk00/' && d.item[3].out.ipa === '/uk01/', 'IPA theo giọng đã chọn, thiếu thì lấy giọng kia');
for (const p of d.payload) { const o = p.out; ok(o.count === o.words.length && o.count <= C.N && C.intervals.includes(o.intervalMin) && o.l.title && o.l.tap && typeof o.rtl === 'boolean' && o.items.every(i => i.w && i.id), `payload ${p.name}: đủ trường`); }
ok(d.payload.find(p => p.name === 'empty state').out.count === C.N && d.payload[1].out.showMean === false && d.payload[1].out.items[0].ipa === '/Overdue/', 'payload: trạng thái rỗng vẫn có từ mới; chế độ đố tắt nghĩa');
ok(!/notif|push|http/i.test(JSON.stringify(d.payload)), 'widget không gửi thông báo, không gọi mạng');
if (fail) { console.error(`✗ native-widget: ${fail}/${n} lỗi`); process.exit(1); }
console.log(`✓ native-widget: ${n} kiểm – ${d.conf.length} cấu hình, ${d.cefr.length} trình độ, ${d.pick.length} ca chọn từ, ${d.item.length} mục, ${d.payload.length} payload khớp web/js/widget-feed.js`);
