// extr.mjs (exTr bằng ai-pool): phần thuần – ứng viên, ghép + cổng validate, shed. Không gọi mạng/AI. Chạy: node scripts/test/target-extr.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { candidates, build, wantLangs, shedding } from '../target/extr.mjs';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const c = candidates('fr', 5); ok(c.length === 5 && c.every(x => x.w && !x.w.exTr && x.ex && x.en), 'ứng viên fr: chưa có exTr, có ex+en');
ok(candidates('fr', 2, new Set([`${c[0].word}\t${c[0].pos}`])).every(x => x.word !== c[0].word), 'skip loại mục đã có');
const L = wantLangs('fr'); ok(L.length === 13 && !L.includes('fr') && !L.includes('en'), 'fr cần 13 ngôn ngữ');
const T = { vi: 'Họ sắp cưới nhau vào tháng sau.', es: 'Se van a casar el mes próximo.', pt: 'Eles vão se casar no mês que vem.', de: 'Sie werden nächsten Monat heiraten.', id: 'Mereka akan menikah bulan depan.', th: 'พวกเขาจะแต่งงานกันเดือนหน้า', zh: '他们下个月要结婚。', ja: '彼らは来月結婚します。', ko: '그들은 다음 달에 결혼해요.', hi: 'वे अगले महीने शादी करने वाले हैं।', ar: 'سيتزوجون الشهر القادم.', ru: 'Они поженятся в следующем месяце.', tr: 'Önümüzdeki ay evlenecekler.' };
ok(Object.keys(T).sort().join() === [...L].sort().join(), 'mẫu đủ 13');
const w = c[0].w; const r = build('fr', w, T); ok(r.exTr && r.exTr.fr === w.ex.fr && r.exTr.en === w.ex.en && !r.bad, 'build đạt cổng: ' + JSON.stringify(r.bad));
const miss = { ...T }; delete miss.ja; ok(build('fr', w, miss).bad, 'thiếu ja → trượt');
ok(build('fr', w, { ...T, zh: 'They will marry next month.' }).bad, 'zh không có chữ Hán → trượt');
ok(build('fr', w, { ...T, de: 'Họ sắp cưới nhau vào tháng sau.' }).bad, 'de lẫn tiếng Việt → trượt');
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'extr-')); fs.mkdirSync(path.join(d, 'web'));
fs.writeFileSync(path.join(d, 'web/free-tier-state.json'), JSON.stringify({ mode: 'shed', level: 'alert' })); ok(shedding(d) && shedding(d).level === 'alert', 'shed → chặn');
fs.writeFileSync(path.join(d, 'web/free-tier-state.json'), JSON.stringify({ mode: 'normal' })); ok(!shedding(d), 'normal → cho chạy');
console.log(fails ? `✗ ${fails}/${n}` : `✓ ${n} ca extr`); process.exit(fails ? 1 : 0);
