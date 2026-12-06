// Tô sáng màn đọc (#/read/<id>): mỗi từ MỘT kiểu tô, từ quá phổ biến không được tô, mọi lớp có trong chú giải (chip) và chỉ dùng token màu; mức quen mới/đang học/đã thuộc qua cổng tương phản, lưu SRS ≤ 2 chạm.
// Chạy: node scripts/test/read-highlight.mjs  (không mạng, không trình duyệt)
import fs from 'node:fs'; import vm from 'node:vm';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } };
const W = p => fs.readFileSync(new URL('../../web/' + p, import.meta.url), 'utf8');
const g = { console, window: null }; g.window = g; g.self = g; vm.createContext(g);
const run = (src, f) => vm.runInContext(src, g, { filename: f });
run(W('js/data.js'), 'data.js'); run(W('js/lexis.js'), 'lexis.js'); run(W('js/readings.js'), 'readings.js');
run(W('cpack/readings/hl.js'), 'hl.js');
const { LAYERS, COMMON, has } = g.ReadHL;
const span = /<span class="([^"]+)" data-w="([^"]+)"(?: data-ph="([^"]+)")?>/g;
let words = 0;
for (const r of g.READINGS) {
  const html = g.Lexis.markText(r.text, { keywords: new Set(r.keywords.map(k => k.toLowerCase())), mine: () => true }); // mine = mọi từ (xấu nhất)
  const painted = Object.fromEntries(LAYERS.map(l => [l, new Set()]));
  for (const m of html.matchAll(span)) {
    const cls = new Set(m[1].split(' ')), el = { classList: { contains: c => cls.has(c) }, dataset: { w: m[2], ph: m[3] } };
    const k = LAYERS.find(l => has(el, l)); words++;
    if (k) painted[k].add(m[3] || m[2]);
    if (k && k !== 'kw' && !m[3]) ok(!COMMON.has(m[2]), `${r.id}: từ phổ biến "${m[2]}" bị tô lớp ${k}`);
  }
}
ok(words > 1000, 'có dữ liệu để kiểm');
for (const w of ['and', 'for', 'grow', 'the', 'of']) ok(COMMON.has(w), `COMMON thiếu "${w}"`);
// CSS: mỗi lớp có kiểu tô + mẫu trong chip (chú giải), chỉ dùng token màu (không hex/rgb)
const css = W('css/lazy-ui.css'), rules = css.split('\n').filter(l => /^\.hl-(sw|chip|bar)/.test(l)).join('\n');
for (const l of LAYERS) { ok(rules.includes(`.tw[data-l="${l}"]`), `thiếu kiểu tô cho lớp ${l}`); ok(rules.includes(`.hl-sw.${l}`), `chú giải thiếu mẫu lớp ${l}`); }
ok(!/#[0-9a-f]{3,8}\b|rgba?\(/i.test(rules), 'tô sáng màn đọc phải chỉ dùng token màu');
ok(/min-height:\s*44px/.test(rules), 'chip tô sáng ≥ 44 px');
const st = W('css/style.css');
ok(!/\.tw:hover[^}]*primary-soft/.test(st) && !/\.sent\.reading[^}]*primary-soft/.test(st), 'hover/câu đang đọc không dùng nền đỏ san hô');
ok(/hidden = !any\(tws/.test(W('js/reading.js')), 'lớp rỗng phải ẩn chip');
ok(W('js/bundles.js').includes('cpack/readings/hl.js'), 'hl.js phải nằm trong gói readings');
// Mức quen (mới / đang học / đã thuộc): đã thuộc = SRS.mastery 3, từ mới = chưa có trong sổ và không phổ biến; bấm từ → lưu SRS ≤ 2 chạm
const r0 = g.READINGS[0], fam = g.Lexis.markText(r0.text, { keywords: new Set(), mine: w => w.length % 2 === 0, known: w => w.length % 4 === 0 });
let kn = 0, mn = 0;
for (const m of fam.matchAll(span)) { const c = m[1].split(' '), L = m[2].length; if (c.includes('known')) { kn++; ok(L % 4 === 0 && !c.includes('mine'), `"${m[2]}" đã thuộc không kèm lớp mine`); } if (c.includes('mine')) { mn++; ok(L % 2 === 0 && L % 4, `"${m[2]}" đang học sai lớp`); } }
ok(kn > 0 && mn > 0, 'markText gắn lớp known/mine theo mức quen');
const el = (cls, w) => ({ classList: { contains: c => cls.includes(c) }, dataset: { w } });
ok(has(el([], 'photosynthesis'), 'new') && !has(el(['mine'], 'photosynthesis'), 'new') && !has(el(['known'], 'photosynthesis'), 'new') && !has(el([], 'people'), 'new'), 'từ mới: chưa trong sổ, không phổ biến');
ok(LAYERS.indexOf('known') < LAYERS.indexOf('mine') && LAYERS.at(-1) === 'new', 'thứ tự lớp: đã thuộc > đang học > … > từ mới');
const rd = W('js/reading.js');
ok(/known: w => Core\.SRS\.mastery\(state\.cards\[String\(w\)\.toLowerCase\(\)\]\.srs\) === 3/.test(rd), 'đã thuộc dùng chung SRS.mastery (không hằng số riêng)');
ok(/\? 'kw mine known' :/.test(rd), 'mặc định bật tô đang học + đã thuộc');
ok(/addEventListener\('click', e => \{ const t = e\.target\.closest\('\.tw'\); if \(t\) openPop\(t\); \}\)/.test(rd) && /data-save>/.test(rd) && /App\.addWord\(e,/.test(rd), 'chạm 1: mở tra từ · chạm 2: Lưu flashcard (vào SRS)');
const en = fs.readdirSync(new URL('../../web/js/i18n/en/', import.meta.url)).map(f => W('js/i18n/en/' + f)).join('\n');
for (const k of ['Đang học', 'Đã thuộc', 'Từ mới']) { ok(rd.includes(`t('${k}')`) && new RegExp(`["']${k}["'] *:`).test(en), `chip "${k}" dùng khóa đã dịch`); }
const TK = JSON.parse(fs.readFileSync(new URL('../../brand/tokens.json', import.meta.url), 'utf8'));
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
for (const md of ['light', 'dark']) { const v = k => TK[md][k] || TK.light[k]; for (const s of ['--good-soft', '--gold-soft']) ok(cr(v('--text'), v(s)) >= 4.5, `${md}: chữ trên nền ${s} (đang học / từ mới) ≥ 4.5:1`); for (const k of ['--good-text']) ok(cr(v(k), v('--surface')) >= 3, `${md}: gạch chân ${k} ≥ 3:1`); }
console.log(fails ? `FAIL ${fails}` : `OK read-highlight (${g.READINGS.length} bài, ${words} từ)`); process.exit(fails ? 1 : 0);
