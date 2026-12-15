// Lộ trình ngày ngôn ngữ đích W4 (spanish-course.md §10 · french-course.md §10; MỘT engine, bảng TLP của drill-lib truyền T = { tl, D, G }): dựng web/cpack/<tl>/{cl,dy,dy-<ngôn ngữ>}.js + web/packs/<tl>/{wd,wd-<ngôn ngữ>}.json từ NGUỒN
//   content/target/<tl>/{seed.json, core-*.json (status reviewed), calls/*.json, drills.json+grammar-inventory (qua drill-lib), pron.json (nếu tl có), path-ui.json}.
// Mỗi ngày = ~4 từ mới (theo rank) + 1 điểm ngữ pháp (drill-lib pts) + 1 chủ đề phát âm + cứ 5 ngày 1 cuộc gọi (nhiều cuộc hơn ô → thêm ngày gọi cùng cấp). Số ngày = số điểm ngữ pháp A1–B1 (mỗi điểm đúng 1 ngày).
// Dùng bởi drill-lib.build() → drill-pack.mjs (ghi/--check, mồ côi) và corpus âm thanh.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { readJSON, coreFiles } from './lib.mjs';
import { levelsOf } from './drill-lib.mjs';

const ES = { tl: 'es', D: 'content/target/es/', G: 'ESX' }, LANGS = ['en', 'vi', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'];
export const DAY_UI = 'ti sub dy w g p c go pr mk fin td sv wk mn ok lk rv rw cl cd sk wt nw xw xa xd sg1 sg2 sg3 sg4 sc1 sc2 sc3 sc4 sd sn sgo sh ob o1 o2 o3 stt stp stk rvn rv0 rvg'.split(' '), CALL_EVERY = 5, WORDS_MAX = 8;
// Nhãn khung bài 3a–3c (day-ui.js, cờ `shell` ở bảng TLD + TLP): CHỈ ghi vào dy-<ngôn ngữ>.js của tl có T.shell (ko, ja) → gói es/fr/pt giữ nguyên từng byte; day-ui.js LABEL nối đúng thứ tự này sau DAY_UI
export const SHELL_UI = 'cdq own ownh ck1 ck2 ck3 fq fok fno'.split(' '); // ≤ 8 từ mới/ngày (kho 3.000 không dồn 24 từ/ngày); phần còn lại học qua Ôn tập

/** Từ học theo thứ tự: seed (A1 nền) trước, rồi lô lõi đã duyệt theo rank. Lô chưa duyệt không vào lộ trình. */
export function pathWords(T = ES) {
  const seed = readJSON(T.D + 'seed.json').words.map(w => ({ ...w, rank: -1 }));
  const core = coreFiles(T.tl).flatMap(f => { const d = readJSON(f); return d.status === 'reviewed' ? d.words : []; }).sort((a, b) => a.rank - b.rank || a.word.localeCompare(b.word));
  return [...seed, ...core];
}

/** Kế hoạch một ngày – hàm thuần, MỘT nguồn: build dùng trực tiếp, trình duyệt nhận đúng mã này qua dy.js (Function.toString) → không lệch.
 *  D = { g: [điểm ngữ pháp theo ngày], l: [[cấp, số điểm]], t: [[chủ đề, 1 nếu có cặp tối thiểu]], n: số từ, c: [id cuộc gọi dễ→khó, '' = ô không gọi], x?: { ngày: id cuộc gọi thêm } }; trả [từ đầu, từ cuối, điểm, cấp, chủ đề, chế độ, id cuộc gọi?] */
export function planDay(i, D) {
  const G = D.g.length, tp = D.t[i % D.t.length], ci = Math.floor(i / 5); let k = i, lv = '';
  for (const [l, c] of D.l) if (!lv) { if (k < c) lv = l; else k -= c; }
  const per = Math.min(D.k || 1e9, D.n / G); // D.k = trần từ mới/ngày (WORDS_MAX)
  const r = [Math.round(i * per), Math.round((i + 1) * per), D.g[i], lv, tp[0], i % 3 === 0 && tp[1] ? 'pp' : i % 2 ? 'sy' : 'dc'];
  const call = i % 5 === 4 ? D.c[ci] : D.x && D.x[i];
  if (call) r.push(call);
  return r;
}

/** Hàng từ trong wd.js: [từ, loại, IPA, ví dụ, giống?, số nhiều bất quy tắc?, 'a' nếu h aspiré (fr)?] – giống để hiện mạo từ (danh từ học kèm mạo từ), số nhiều chỉ khi ≠ từ+s ('' khi chỉ cần cờ h). */
export const wdRow = (w, tl = 'es') => { const r = [w.word, w.pos, w.ipa, w.ex[tl]]; if (w.pos === 'n' && w.gender) { r.push(w.gender); const irr = w.plural && w.plural !== w.word + 's', asp = w.h === 'aspire'; if (irr || asp) r.push(irr ? w.plural : ''); if (asp) r.push('a'); } return r; };

export function buildPath(pts, px, T = ES) {
  const D = T.D, X = T.G, words = pathWords(T), calls = fs.readdirSync(D + 'calls').filter(f => /^calls-\d+\.json$/.test(f)).sort().flatMap(f => readJSON(D + 'calls/' + f)), files = {}, ui = readJSON(D + 'path-ui.json');
  const lvRank = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 }, order = [...calls].sort((a, b) => lvRank[a.lv] - lvRank[b.lv]); // cuộc gọi dễ → khó theo ngày
  // Cuộc C2 vào đúng ngày cấp C2. Nhiều cuộc hơn ô 5 ngày → cuộc C1 dư được thêm NGÀY GỌI riêng (x: ngày → id), rải đều trên ngày cùng cấp ngoài ô 5 ngày; không cuộc nào mất ngày
  const slots = Math.floor(pts.length / CALL_EVERY), x = {}, place = (extra) => extra.forEach((c, k) => { const free = pts.flatMap((p, i) => (p.level === c.lv && i % CALL_EVERY !== CALL_EVERY - 1 && !x[i] ? [i] : [])); x[free[Math.floor(free.length / (extra.length - k + 1))]] = c.id; });
  // Cuộc C2 nhiều hơn ô 5 ngày của cấp C2 → phần dư (cuối danh sách) cũng được NGÀY GỌI riêng trên ngày C2, để mọi cuộc C2 vẫn đúng ngày cấp C2
  const nC2 = order.filter(c => c.lv === 'C2').length, c2slots = pts.filter((p, i) => p.level === 'C2' && i % CALL_EVERY === CALL_EVERY - 1).length, over2 = Math.max(0, nC2 - c2slots);
  if (over2 > 0) place(order.splice(order.length - over2, over2));
  const over = order.length - slots, c2 = order.findIndex(c => c.lv === 'C2');
  if (over > 0 && c2 >= over) {
    const extra = order.splice(c2 - over, over);
    place(extra);
  }
  const ids = order.map(c => c.id), at = order.findIndex(c => c.lv === 'C2'), gap = pts.findIndex((p, i) => i % CALL_EVERY === CALL_EVERY - 1 && p.level === 'C2');
  if (at >= 0 && gap >= 0) ids.splice(at, 0, ...Array(Math.max(0, Math.min(Math.floor(gap / CALL_EVERY) - at, slots - ids.length))).fill(''));
  const lvs = [...new Set(pts.map(p => p.level))], plan = { g: pts.map(p => p.id), l: lvs.map(l => [l, pts.filter(p => p.level === l).length]), t: (px && px.length ? px : [{ i: '', p: [] }]).map(t => [t.i, t.p.length ? 1 : 0]), n: words.length, k: WORDS_MAX, c: ids, ...(Object.keys(x).length ? { x } : {}) };
  const days = pts.map((p, i) => planDay(i, plan));
  // Từ của lộ trình (lớn dần tới 3.000 lemma/ngôn ngữ) = JSON ở web/packs/<tl>/ (khóa '@packs/'), tải như App.loadPack: cùng tên miền trên web,
  // https://lexkite.com ở add-on/app gốc – không nằm trong web/cpack (không nâng trần cpackTotal mỗi lô). <G>.wdv = băm nội dung (dy.js tên băm) → bỏ cache khi đổi.
  files['@packs/wd.json'] = JSON.stringify(words.map(w => wdRow(w, T.tl))) + '\n';
  const CD = fs.existsSync(D + 'cando.json') ? readJSON(D + 'cando.json') : null; // mục tiêu "học xong làm được gì" mỗi ngày (15 ngôn ngữ, theo thứ tự ngày) → packs/<tl>/cd-<ngôn ngữ>.json
  for (const l of LANGS) {
    files[`@packs/wd-${l}.json`] = JSON.stringify(words.map(w => w.gl[l] || w.gl.en)) + '\n';
    if (CD) files[`@packs/cd-${l}.json`] = JSON.stringify(pts.map(p => (CD[l] || {})[p.id] || CD.en[p.id])) + '\n'; // mục tiêu theo thứ tự ngày; gói lười ngoài web/cpack (như wd-*.json)
    files[`dy-${l}.js`] = `self.${X}=self.${X}||{};(${X}.dyl=${X}.dyl||{})[${JSON.stringify(l)}]=${JSON.stringify([...DAY_UI, ...(T.shell ? SHELL_UI : [])].map(k => ui[l][k]))};\n`;
  }
  // gói nhỏ gọn: bỏ kind/tr (không dùng ở màn gọi); tl gắn lúc nạp (call.js lọc theo tl)
  const wdv = createHash('sha1').update(Object.keys(files).filter(f => f.startsWith('@packs/')).sort().map(f => files[f]).join('')).digest('hex').slice(0, 10);
  files['dy.js'] = `self.${X}=self.${X}||{};${X}.dy=${JSON.stringify(plan)};${X}.dyp=${planDay.toString()};${X}.wdv=${JSON.stringify(wdv)};\n`;
  if (!T.noCl) files['cl.js'] = `self.CALLS=(self.CALLS||[]).concat(${JSON.stringify(calls.map(({ kind, tr, ...c }) => ({ ...c, tl: T.tl })))});\n`;
  return { files, days, words, calls, plan };
}

// Mọi câu/từ cần giọng đọc → [chữ, vai]: từ + ví dụ = ama (ef_dora), lời cuộc gọi theo vai c.who (Ama ef_dora / Carlos em_alex) – corpus Kokoro (gen-audio --tl es)
export function pathLines(T = ES) {
  const inv = readJSON(T.D + 'grammar-inventory.json').points, lvs = levelsOf(inv, readJSON(T.D + 'drills.json').cloze);
  const { words, calls } = buildPath(inv.filter(p => lvs.includes(p.level)), [{ i: 'x', p: [] }], T);
  const cl = calls.flatMap(c => Object.values(c.nodes).flatMap(n => [n.m, n.re, ...n.o, ...(n.br || []).map(b => b[1])]).concat(c.end || []).filter(Boolean).map(x => [x, c.who]));
  return [...words.flatMap(w => [w.word, w.ex[T.tl]].map(x => [x, 'ama'])), ...cl].filter(([x]) => x);
}
