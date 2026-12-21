/* Native C07 – nguồn từ cho widget "Từ mỗi giờ" (WidgetKit / Glance): vectors sinh từ CODE THẬT web/js/widget-feed.js
 * (WidgetFeed.conf / cefrIndex / pickWords / toItem / payload), đồng hồ cố định, TZ=UTC. SwiftUI/Compose đọc native/shared/gen/vectors/widget.json:
 * bản port (LKStore.WidgetFeed / :core WidgetFeed) phải ra ĐÚNG out – cùng thứ tự từ như bản Capacitor đang live (đến hạn → đang học → thẻ mới → từ đúng trình độ).
 * Thuần dữ liệu: không WidgetKit/Glance, không mạng, không thông báo. Chữ tiêu đề = khóa tiếng Việt → L10n sinh.
 * Chạy: node scripts/native/gen-widget.mjs (ghi) · --check (so byte; scripts/test/native-widget.mjs gọi). docs/plans/NATIVE-PARITY.md lát C07-V. */
process.env.TZ = 'UTC'; // "hết hôm nay" và hạt giống xáo trộn theo ngày LỊCH địa phương → vector cố định UTC
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = 'native/shared/gen/vectors/widget.json';
const DAY = 864e5, H = 3600e3, NOW = Date.UTC(2026, 11, 1, 9, 0); // 2026-12-01 09:00 UTC
const load = () => { const g = {}; g.self = g; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'web/js/widget-feed.js'), 'utf8'), g, { filename: 'web/js/widget-feed.js' }); return g.WidgetFeed; };
const plain = x => JSON.parse(JSON.stringify(x));
// Kho từ mẫu tự chứa (không phụ thuộc nội dung thật → vector không trôi khi kho từ đổi): 12 từ × 6 cấp + ca biên
const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const STEMS = ['river', 'garden', 'journey', 'evidence', 'resilient', 'ubiquitous', 'window', 'borrow', 'habit', 'sustain', 'nuance', 'ephemeral'];
const POOL = [];
for (let l = 0; l < 6; l++) for (let i = 0; i < 12; i++) POOL.push({ word: `${STEMS[(i + l) % 12]}${l}${i}`, level: LV[l], ipa: `/uk${l}${i}/`, ipaUS: i % 3 ? `/us${l}${i}/` : '', def: `nghĩa ${LV[l]} ${i}`, ex: `Example ${l}-${i} with the word in a sentence.` });
POOL.push({ word: 'take  off', level: 'B1', def: 'hai dấu cách → loại' }, { word: 'no level', def: 'không có cấp' }, { word: 'lower b2', level: 'b2 upper', def: 'cấp viết thường' }, null, { def: 'thiếu word' }, { word: '' });
const card = (word, srs, extra = {}) => ({ word, srs, ipa: `/${word}/`, def: `nghĩa của ${word}`, ex: `A sentence with ${word}.`, ...extra });
const CARDS = [
  card('overdue', { reps: 3, last: NOW - 9 * DAY, due: NOW - 2 * DAY, interval: 7, lapses: 0 }), card('due-now', { reps: 1, last: NOW - DAY, due: NOW, interval: 1, lapses: 0 }),
  card('due-tonight', { reps: 2, last: NOW - 3 * DAY, due: NOW + 14 * H + 59 * 60e3, interval: 3, lapses: 0 }), card('due-midnight', { reps: 2, last: NOW - 3 * DAY, due: NOW + 15 * H, interval: 3, lapses: 0 }),
  card('learning-soon', { reps: 2, last: NOW - DAY, due: NOW + 2 * DAY, interval: 3, lapses: 0 }), card('learning-lapsed', { reps: 9, last: NOW - DAY, due: NOW + 40 * DAY, interval: 41, lapses: 2 }),
  card('mature', { reps: 8, last: NOW - 10 * DAY, due: NOW + 30 * DAY, interval: 40, lapses: 0 }), card('interval-21', { reps: 5, last: NOW - DAY, due: NOW + 20 * DAY, interval: 21, lapses: 0 }), card('interval-20', { reps: 5, last: NOW - DAY, due: NOW + 19 * DAY, interval: 20, lapses: 0 }),
  card('fresh-old', { reps: 0, last: 0, due: NOW }, { added: NOW - 5 * DAY }), card('fresh-new', { reps: 0, last: 0, due: NOW }, { added: NOW - DAY }), card('fresh-no-date', { reps: 0, last: 0, due: NOW }),
  card('seen-once-no-reps', { reps: 0, last: NOW - H, due: NOW - 1 }), card('Overdue', { reps: 1, last: NOW - DAY, due: NOW - 3 * DAY, interval: 1, lapses: 0 }), card(' river00 ', { reps: 0, last: 0, due: NOW }, { added: NOW - 9 * DAY }),
  { word: 'no-srs' }, null, { srs: { reps: 1, due: 0 } },
];
export function widgetVectors() {
  const W = load();
  const conf = [undefined, null, {}, { wordWidget: {} }, { wordWidget: { intervalMin: 30 } }, { wordWidget: { intervalMin: '120' } }, { wordWidget: { intervalMin: 45 } }, { wordWidget: { intervalMin: 180, startHour: 6, endHour: 23, showMean: false } },
    { wordWidget: { startHour: -3, endHour: 99 } }, { wordWidget: { startHour: 23.6, endHour: 0 } }, { wordWidget: { startHour: '9', endHour: '21.4' } }, { wordWidget: { startHour: 'abc', endHour: null } }, { wordWidget: { showMean: 0 } }, { wordWidget: { showMean: null } },
    { wordWidget: { startHour: 22, endHour: 7 } }].map(settings => ({ settings: settings ?? null, out: plain(W.conf(settings)) }));
  const cefr = [undefined, {}, { goal: { exam: 'general', target: 1 } }, { goal: { exam: 'general', target: 4 } }, { goal: { exam: 'general', target: 9 } }, { goal: { exam: 'general', target: 0 } }, { goal: { exam: 'general', target: '3' }, placement: { vCefr: 'C1' } },
    { placement: { vCefr: 'A1' } }, { placement: { vCefr: 'b2' } }, { placement: { vCefr: 'B2+' } }, { placement: { vCefr: 'X9' }, goal: { exam: 'ielts', target: '7.5' } }, { goal: { exam: 'ielts', target: '5.0' } }, { goal: { exam: 'ielts', target: '5.5' } },
    { goal: { exam: 'ielts', target: '6.5' } }, { goal: { exam: 'ielts', target: '7.0' } }, { goal: { exam: 'ielts', target: '9' } }, { goal: { exam: 'ielts', target: '2.5' } }, { goal: { target: '6.0' } }, { examTarget: '8.0' }, { goal: { exam: 'toeic', target: '750' } },
    { goal: { exam: 'toeic', target: '7' } }, { goal: { exam: 'toefl', target: '90' }, placement: { vCefr: 'C2' } }].map(settings => ({ settings: settings ?? null, out: W.cefrIndex(settings) }));
  const P = (name, o) => ({ name, in: { cards: o.cards ? 'CARDS' : null, pool: o.pool ? 'POOL' : null, level: o.level ?? null, now: o.now ?? NOW, n: o.n ?? null }, out: W.pickWords({ ...o, now: o.now ?? NOW }).map(c => c.word) });
  const pick = [P('cards fill first (n 6)', { cards: CARDS, pool: POOL, level: 2, n: 6 }), P('cards then pool (n 20)', { cards: CARDS, pool: POOL, level: 2, n: 20 }), P('default n 48', { cards: CARDS, pool: POOL, level: 2 }), P('cards only', { cards: CARDS, n: 48 }),
    P('pool only B1', { pool: POOL, level: 2, n: 12 }), P('pool only B1, same day later', { pool: POOL, level: 2, n: 12, now: NOW + 14 * H }), P('pool only B1, next day', { pool: POOL, level: 2, n: 12, now: NOW + 15 * H }), P('pool only A1', { pool: POOL, level: 0, n: 30 }),
    P('pool only C2', { pool: POOL, level: 5, n: 30 }), P('pool level default', { pool: POOL, n: 8 }), P('pool exhausted (n 200)', { pool: POOL, level: 3, n: 200 }), P('nothing', {}), P('n 1', { cards: CARDS, pool: POOL, n: 1 })];
  const meanOf = c => c.def || '';
  const item = [[CARDS[0], {}], [POOL[1], { accent: 'en-US' }], [POOL[0], { accent: 'en-US' }], [POOL[1], { accent: 'en-GB' }], [{ word: 'NoIpa', def: 'x' }, {}],
    [{ word: 'html', def: '<b>đậm</b>  và\n<i>nghiêng</i>', ex: 'She  said <mark>hello</mark>\tto   me.' }, {}], [{ word: 'long', def: 'đ'.repeat(79) + ' cuối cùng', ex: 'word '.repeat(30) }, {}],
    [{ word: 'exact', def: 'm'.repeat(80), ex: 'e'.repeat(120) }, {}], [{ word: 'over', def: 'm'.repeat(81), ex: 'e'.repeat(121) }, {}], [{ word: 'Résumé', ipa: '/ˈrez.juː.meɪ/', ipaUS: '/ˈrez.ə.meɪ/', def: 'sơ yếu lý lịch 📄', ex: null }, { accent: 'en-US' }]]
    .map(([c, settings]) => ({ c, settings, out: plain(W.toItem(c, settings, meanOf)) }));
  const state = s => ({ settings: s, cards: Object.fromEntries(CARDS.filter(c => c && c.word).map(c => [c.word, c])) });
  const payload = [['default', state({})], ['us accent, quiz mode, C1', state({ accent: 'en-US', wordWidget: { intervalMin: 30, startHour: 8, endHour: 20, showMean: false }, placement: { vCefr: 'C1' } })], ['no cards, IELTS 5.0', { settings: { goal: { exam: 'ielts', target: '5.0' } }, cards: {} }], ['empty state', null]]
    .map(([name, st]) => { const o = plain(W.payload(st, POOL, meanOf, NOW)); return { name, settings: st ? st.settings : null, cards: st && Object.keys(st.cards).length ? 'CARDS' : null, out: { ...o, items: o.items.length > 8 ? [...o.items.slice(0, 6), o.items[o.items.length - 1]] : o.items, count: o.items.length, words: o.items.map(i => i.w) } }; });
  return JSON.stringify({ _doc: 'GENERATED by scripts/native/gen-widget.mjs from web/js/widget-feed.js (REAL code in node:vm, TZ=UTC). Pure data for C07 "word of the hour" – no WidgetKit/Glance, no network. conf(settings) → normalised settings.wordWidget (intervalMin ∈ 30|60|120|180 else 60; startHour round, clamp 0…23; endHour round, clamp 1…24; showMean false only when exactly false). cefr: cefrIndex(settings) → 0…5 (general goal target−1 → placement.vCefr → IELTS target band <5.5 → 2, <7 → 3, else 4 → 2). pick: pickWords({cards, pool, level, now, n}) → words in order: reviewed cards due by the end of the local day (due asc) → reviewed, later, interval < 21 or lapses > 0 (due asc) → never reviewed (added asc) → pool words not owned, tier 1 level lv|lv+1, tier 2 lv−1|lv+2, tier 3 any; each tier shuffled with xorshift32 (13, 17, 5; Fisher–Yates from the end, j = x mod (i+1)) seeded by floor(UTC ms of the LOCAL calendar date / 86400000); duplicates by lowercased trimmed word dropped; reviewed = srs.reps > 0 or srs.last set; in.cards "CARDS" / in.pool "POOL" = the fixtures below (null entries and entries without word/srs are skipped by the port too). item: toItem(card, settings, meanOf = card.def) → {w, ipa (US first when accent en-US, each falling back to the other), mean ≤ 80, ex ≤ 120, id = lowercased word}; clip = strip HTML tags, collapse whitespace, trim, cut to n−1 chars + trim + "…" (lengths in UTF-16 units). payload(state, pool, meanOf, now): out.items abbreviated to first 6 + last when > 8 (count + words give the full order); rtl/lang come from the app locale (web default here: false / "vi"); l = Vietnamese L10n keys.',
    now: NOW, consts: { N: W.N, intervals: [30, 60, 120, 180], def: plain(W.conf({})), cefr: LV }, cards: CARDS, pool: POOL, conf, cefr, pick, item, payload }, null, 1) + '\n';
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const s = widgetVectors(), p = path.join(ROOT, OUT);
  if (process.argv.includes('--check')) { const ok = fs.existsSync(p) && fs.readFileSync(p, 'utf8') === s; console.log(ok ? '✓ widget.json mới' : '✗ widget.json cũ – chạy node scripts/native/gen-widget.mjs'); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(p, s); console.log('ghi', OUT, s.length, 'B');
}
