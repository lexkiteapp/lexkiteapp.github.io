// Mở rộng kho từ – cổng + nạp mục đã xuất (một nguồn: content/lexicon/expand/<lô>.json). docs/LEXICON.md §Mở rộng 20k.
// Mọi giao diện/việc hạ nguồn đọc mục mở rộng QUA ĐÂY (loadExpand / expandRows) – test scripts/test/lexicon-consumers.mjs chặn việc bỏ sót.
import fs from 'fs';
import { ROOT, rd, loadAll, colExtra } from '../lib.mjs';
import { synFor } from '../syn-file.mjs';
import { readQueue, writeQueue } from '../../lib/review-queue.mjs';
import { badChars, ukStyleBad } from '../ipa.mjs';
import { agree, trIssues, VI, CE, SCRIPT } from '../../content-qa/lib.mjs';
export const LANGS = ['es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'];
export const QUEUE = 'content/qa/review-queue';   // thư mục tách theo lô – đọc/ghi qua readQ/writeQ (scripts/lib/review-queue.mjs)
export const readQ = () => readQueue(ROOT), writeQ = q => writeQueue(ROOT, q);
const DIR = 'content/lexicon/expand/';
// chủ đề sẵn có (bộ theo chủ đề) + bộ mới cho từ mở rộng (xw-*)
export const TOPIC_CHOICES = ['education', 'environment', 'technology', 'health', 'work', 'society', 'crime', 'media', 'urban', 'travel', 'culture', 'sport', 'science', 'government', 'economy', 'energy', 'wildlife', 'architecture', 'consumerism', 'space', 'language', 'food',
  'office-it', 'office-hr', 'us-housing', 'us-money', 'us-health', 'dom-it', 'dom-biz', 'dom-med', 'dom-eng', 'dom-law', 'dom-mkt', 'dom-env', 'dom-hosp', 'dom-edu', 'dom-log',
  'xw-people', 'xw-feelings', 'xw-body', 'xw-home', 'xw-nature', 'xw-objects', 'xw-actions', 'xw-qualities', 'xw-time-place', 'xw-arts', 'xw-religion-history', 'xw-military', 'xw-everyday'];
const ex = p => fs.existsSync(new URL(p, ROOT));
const J = p => JSON.parse(rd(p));
const words = s => String(s || '').toLowerCase().match(/[a-z]+/g) || [];
// dịch ngược khớp: bản dịch ngược chứa từ đầu mục / đồng nghĩa / cùng gốc 5 chữ / lồng nhau ≥ 4 chữ (after ⊂ afterwards, claim ⊂ reclaim, clean ⊂ cleanse)
const STOP = new Set('that this with from into onto than then them they their there what when which while where your have been being very some something someone thing things person people make made used using part kind type often usually especially other another about over under after before more most less such each every much many only also just like feel feeling become state quality act action way ways able something'.split(' '));
export function btMatch(bt, w, syn = []) {
  const T = new Set([...words(w), ...syn.flatMap(words)].filter(Boolean)), stem = x => x.slice(0, Math.max(4, Math.min(5, x.length - 1)));
  const S = new Set([...T].map(stem)), H = words(w).filter(x => x.length >= 4);
  // lồng nhau: bản dịch ngược NGẮN hơn đầu mục (after ⊂ afterwards) được; DÀI hơn chỉ khi phần thêm là phụ tố (reclaim, cleanse) – trump ⊄ trumpet (pilot 7)
  return words(bt).some(t => T.has(t) || (t.length >= 4 && S.has(stem(t))) || (t.length >= 4 && H.some(h => h.includes(t) || (t.includes(h) && affixOnly(t, h)))));
}
const PRE = ['re', 'un', 'dis', 'in', 'im', 'mis', 'over', 'out', 'up', 'de', 'be', 'en'], SUF = ['s', 'es', 'd', 'ed', 'ing', 'er', 'ers', 'ly', 'ness', 'ment', 'ments', 'ation', 'ion', 'ity', 'ful', 'less', 'able', 'ible', 'al', 'ize', 'ise', 'se', 'ive', 'y', 'ic', 'ical', 'wards', 'ward'];
const affixOnly = (t, h) => { const i = t.indexOf(h), pre = t.slice(0, i), suf = t.slice(i + h.length); return (!pre || PRE.includes(pre)) && (!suf || SUF.includes(suf)); };
// Dung sai dịch ngược THEO NGÔN NGỮ (pilot 40077853589: 140 mục trượt dịch ngược, phần lớn dịch đúng nhưng dịch ngược ra từ rộng hơn:
// savor→'taste', bureau→'office', enchantment→'charm'). Ngôn ngữ xa tiếng Anh (khác họ/chữ viết) được khớp 'lỏng' = dịch ngược trùng
// một từ nội dung của định nghĩa – CHỈ khi cả 2 giám khảo chấm bản dịch ≥ 4. es/pt/fr/de/ru giữ khớp chặt.
export const BT_LOOSE = new Set(['id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'tr']);
export function btOk(e, l) {
  const bts = (e.qa.btw || {})[l] || [];
  if (bts.some(b => btMatch(b, e.w, e.syn))) return true;
  const sc = (e.qa.tr || {})[l] || [];
  if (!BT_LOOSE.has(l) || sc.length < 2 || Math.min(...sc) < 4) return false;
  const D = new Set(words(e.def).filter(x => x.length >= 4 && !STOP.has(x)));
  return bts.some(b => words(b).some(t => t.length >= 4 && !STOP.has(t) && D.has(t)));
}
// vi do AI lấp (pilot 20261028 lần 2: bight "cúm", caucus "bầu chọn", recollection "kỷ niệm", heighten "tăng cường" – cả 3 giám khảo cho 5):
// dịch ngược vi→Anh của giám khảo (qa.viBtw) phải khớp ở ≥ 2 giám khảo: đầu mục / đồng nghĩa / lemma WordNet (btMatch) hoặc cùng gốc 5 chữ với 1 từ nội dung của def.
export function viBtOk(e) {
  const bts = (e.qa && e.qa.viBtw) || [], syn = [...(e.syn || []), ...((e.qa && e.qa.viLem) || [])], st = x => x.slice(0, 5);
  // gốc def: chỉ 3 từ nội dung ĐẦU (lõi nghĩa) – bequest "…left in a will": "will" ở đuôi def không chứng minh "di chúc" đúng nghĩa
  const D = new Set(words(e.def).filter(x => x.length >= 4 && !STOP.has(x)).slice(0, 3).map(st));
  return bts.filter(b => btMatch(b, e.w, syn) || words(b).some(t => t.length >= 4 && !STOP.has(t) && D.has(st(t)))).length >= 2;
}
// Lỗ dữ liệu NGUỒN (IPA từ Wiktionary/CMUdict/espeak – không do AI soạn) ≠ lỗi nội dung → không bao giờ vào hàng duyệt; lượt sau làm lại.
// 'ipa: lệch Britfone/CMU' (ipa-check.mjs checkEntry) KHÔNG phải lỗ: sinh lại vẫn ra cùng IPA nguồn → hàng duyệt (người soát sửa/giữ)
const GAP = /^ipa(?=[ :])(?!: lệch Britfone)|^dịch vi: thiếu dịch ngược/; // thiếu dịch ngược vi = giám khảo bỏ sót trường → lượt sau sinh lại
export const sourceGap = r => !!(r && !r.ok && r.why.length && r.why.every(x => GAP.test(x)));
// Có ÍT NHẤT 1 lỗ nguồn (kể cả kèm lỗi nội dung) → không vào hàng duyệt (người soát không sửa được IPA nguồn); lượt sau sinh lại cả mục – cùng luật requeue.mjs --gaps
export const hasGap = r => !!(r && !r.ok && (r.why || []).some(x => GAP.test(x)));
const formOf = (w, s) => { const t = words(s), st = w.split('-')[0].slice(0, Math.min(w.length, 4)); return t.some(x => x === w || x.startsWith(st)); }; // biến tố/bất quy tắc (forsook) vẫn khớp 4 chữ đầu
// Cổng 1 mục (CỨNG): lược đồ · IPA hợp lệ (Anh từ Wiktionary, Mỹ từ CMUdict) · 2 giám khảo khác họ ≥ 4 lệch ≤ 1 · CEFR · dịch (≥ 4 cả 2 giám khảo, đúng chữ viết, không lẫn tiếng Việt, dịch ngược ≥ 0.8)
// định nghĩa đúng HÌNH từ loại (quy ước kho, đo 26/10: v 1348/1348 "to …", adj/adv 0 mạo từ/"to", n 0 "to") – pilot 11: purple#adj "a colour that…"
export const DEF_POS_FIX = { v: 'a verb definition must start with "to …"', adj: 'an adjective definition must describe a quality (no "a/an/the …" noun phrase, no "to …")', adv: 'an adverb definition must not start with "a/an/the" or "to"', n: 'a noun definition must not start with "to …"' };
/** NGỮ PHÁP def tất định (soát Sonnet pilot 31/10: resuscitate "to restore consciousness, energy, or life to" – giới từ cụt; orphan "a child whose both parents have died" – lượng từ sau "whose").
 *  Trả lý do (tiếng Anh, đưa vào lxdef viết lại 1 lần) hoặc ''. */
export function defGrammarBad(def) {
  const d = String(def || '').trim().toLowerCase().replace(/[.;:,\s]+$/, '');
  if (/\b(to|of|with|from|a|an|the|and|or)$/.test(d)) return 'the definition must not end with a dangling "' + d.split(/\s+/).pop() + '" – give the object or rephrase';
  if (/\bwhose (both|all|each|every|either|neither)\b/.test(d)) return 'ungrammatical quantifier after "whose" – e.g. "whose parents have both died"';
  return '';
}
export function defPosOk(def, pos) {
  const d = String(def || '').trim().toLowerCase();
  if (pos === 'v') return /^to /.test(d);
  if (pos === 'adj' || pos === 'adv') return !/^(to|a|an|the) /.test(d);
  if (pos === 'n') return !/^to /.test(d);
  return true;
}
export const SENSITIVE = /\b(muslims?|islam(ic|ists?)?|jews?|jewish|christians?|christianity|hindus?|buddhists?|catholics?|protestants?|atheists?|gays?|lesbians?|homosexuals?|transgender|blacks|whites|negro(es)?|arabs?|immigrants?|refugees?|terrorists?)\b/i;
// ví dụ cho người học tuổi teen: không nội dung tình dục (pilot 20261028: virgin "I am still a virgin.") → hàng duyệt
export const ADULT = /\b(virgins?|virginity|sex|sexual(ly)?|sexy|intercourse|naked|nude|porn\w*|erotic|condoms?|prostitut\w*|orgasm\w*)\b/i;
// ví dụ phải là CÂU hoàn chỉnh (pilot 20261028: ballet "a classically-trained ballet dancer" – cụm danh từ, không phải câu)
export const isSentence = x => /^["'“‘(]?[A-Z0-9]/.test(String(x || '').trim()) && /[.!?]["'”’)]?$/.test(String(x || '').trim());
/** biến tố của từ (không phái sinh): s/es/ed/d/ing/er/est, y→ies/ied, e câm, phụ âm đôi; bất quy tắc qua 4 chữ đầu chỉ khi từ ≥ 5 chữ và đuôi ngắn (forsook) */
export function inflRe(w) { const b = String(w).toLowerCase().replace(/[^a-z-]/g, ''), st = b.replace(/e$/, ''), y = b.replace(/y$/, ''), dbl = b + b.slice(-1);
  return new RegExp(`\\b(${b}(s|es|d|ed|ing|er|est)?|${st}(ed|ing|er|est)|${y}(ies|ied|ier|iest)|${dbl}(ed|ing|er|est))\\b`, 'i'); }
// ---- "RA LÀ OK" (29/10): trắc nghiệm nghĩa 3 giám khảo (lxwsd) – một luật cho mọi trường (docs/LEXICON.md §Mở rộng 20k)
/** probe đạt khi CẢ 3 giám khảo (khác họ) chọn đúng số nghĩa khoá (1-based); thiếu phiếu = không đạt */
export const wsdOk = (votes, lock) => Array.isArray(votes) && votes.length >= 3 && votes.every(v => Number(v) === lock);
/** KHÓA NGHĨA THÔNG DỤNG (lớp L3): nghĩa 1 của Wiktionary (xếp theo độ thông dụng) → số nghĩa WordNet mà CẢ 3 giám khảo chọn.
 *  Không đồng thuận → chấp nhận nghĩa SemCor chỉ khi nghĩa 2 Wiktionary được cả 3 chọn ĐÚNG nghĩa đó (nghĩa phổ biến thật); còn lại null = bỏ từ (hàng duyệt). */
export function lockSense(v1, v2, semIdx, n) {
  const one = v => Array.isArray(v) && v.length >= 3 && v.every(x => Number(x) === Number(v[0])) && Number(v[0]) >= 1 && Number(v[0]) <= n ? Number(v[0]) : 0;
  if (one(v1)) return { idx: one(v1), by: 'wiktionary-1' };
  if (one(v2) && one(v2) === semIdx) return { idx: semIdx, by: 'wiktionary-2+semcor' };
  // 2/3 giám khảo chọn nghĩa 1 Wiktionary = ĐÚNG nghĩa SemCor (tần suất ngữ liệu) → hai tín hiệu độc lập cùng chỉ một nghĩa (pilot 29/10: expel, transcend)
  const maj = v => (Array.isArray(v) && v.length >= 3 ? [...new Set(v.map(Number))].find(x => x >= 1 && v.filter(y => Number(y) === x).length >= 2) : 0) || 0;
  if (maj(v1) && maj(v1) === semIdx) return { idx: semIdx, by: 'wiktionary-1-2of3+semcor' };
  return null;
}
/** vi chuẩn hoá để so nguồn: thường, bỏ ngoặc, NFC */
export const viNorm = v => String(v || '').toLowerCase().normalize('NFC').replace(/\([^)]*\)/g, '').split(/[;,]/).map(x => x.trim().replace(/\s+/g, ' ')).filter(Boolean);
/** vi HAI NGUỒN ĐỘC LẬP (lớp L1): nguồn = { wk: Wiktionary (bảng khớp nghĩa ∪ mục vi cùng từ loại), wv: Wiktionary tiếng Việt (31/10), a: lxtr, b: lxvi (họ khác) }.
 *  Trả [{ v, src: [...] }] theo thứ tự wk → a → b, chỉ phương án có ≥ 2 nguồn. */
// khoá so khớp vi (pilot 29/10: "khinh bỉ" ≠ "sự khinh bỉ" → trượt oan): bỏ từ chỉ loại đầu (sự/việc/cái/con/nỗi/niềm/cuộc/chiếc; "tính" chỉ khi còn ≥ 2 âm tiết – tính toán ≠ toán; KHÔNG bỏ "lòng": lòng bàn tay ≠ bàn tay),
// giữ thứ tự âm tiết (đảo = đổi nghĩa). Phương án hiển thị = dạng gặp đầu tiên (Wiktionary trước).
// dấu thanh kiểu cũ/mới (31/10 pilot phễu: witch "phù thuỷ" ≠ "phù thủy"): oa/oe/uy không phụ âm cuối → dấu về nguyên âm cuối (hoà = hòa, thuỷ = thủy)
const TONE = /[\u0300\u0301\u0303\u0309\u0323]/;
export const viTone = v => String(v || '').normalize('NFD').split(' ').map(w => { const t = w.match(TONE); if (!t) return w; const b = w.replace(TONE, ''); return /(o[ae]|uy)$/.test(b) ? b + t[0] : w; }).join(' ').normalize('NFC');
export const viKey = v => viNorm(v)[0] ? viTone(viNorm(v)[0]).replace(/^(sự|việc|cái|con|nỗi|niềm|cuộc|chiếc|thói) (?=\S)/, '').replace(/^tính (?=\S+ \S)/, '') : ''; // KHÔNG đảo âm tiết: thần tượng ≠ tượng thần
export function viAgreeSources(srcs) {
  const m = new Map(), { g = [], ...own } = srcs; srcs = own;
  for (const s of Object.keys(srcs)) for (const v of [].concat(srcs[s] || []).flatMap(viNorm)) { const k = viKey(v); if (!k) continue; const o = m.get(k) || m.set(k, { v, src: [] }).get(k); if (!o.src.includes(s)) o.src.push(s); }
  // khớp ĐẦU NGỮ (31/10 pilot phễu: doze "giấc ngủ ngắn" ⊂ "giấc ngủ ngắn lơ mơ", toss "ném" ⊂ "ném lên"): tiếng Việt đầu ngữ đứng trước → từ người viết = phương án AI
  // + ≤ 2 âm tiết bổ nghĩa SAU thì phương án AI (rộng hơn) được nguồn người viết đỡ. KHÔNG khớp đuôi (lòng bàn tay ≠ bàn tay). Trắc nghiệm 3/3 vẫn chấm CHÍNH phương án AI.
  // 17/11 PHIẾU ĐỐI CHIẾU GPL (từ điển Hồ Ngọc Đức, chủ duyệt: chỉ làm phiếu trong CI, KHÔNG lưu chữ nào): `g` chỉ THÊM nhãn 'gpl' vào khoá ĐÃ CÓ từ nguồn khác – không bao giờ tạo phương án mới
  // → chữ hiển thị/lưu luôn là dạng của Wiktionary/AI, không bao giờ là chữ GPL; một mình GPL không đủ (cần ≥ 2 nguồn gồm nguồn khác).
  for (const v of [].concat(g || []).flatMap(viNorm)) { const o = m.get(viKey(v)); if (o && !o.src.includes('gpl')) o.src.push('gpl'); }
  const HUMS = ['wk', 'wv'], all = [...m.entries()], hum = all.filter(([, o]) => o.src.some(x => HUMS.includes(x)));
  for (const [k, o] of all) if (!o.src.some(x => HUMS.includes(x))) for (const [hk, h] of hum) if (hk.startsWith(k + ' ') && hk.split(' ').length - k.split(' ').length <= 2) for (const x of h.src) if (HUMS.includes(x) && !o.src.includes(x)) o.src.push(x);
  return [...m.values()].filter(o => o.src.length >= 2);
}
/** vi BỊ PHẢN BÁC (lớp L1, pilot 31/10 peel#v "gọt": Wiktionary + lxtr trùng, qua trắc nghiệm 3/3 nhưng sai – lxtr nhận câu ví dụ "peel apples" nên neo vào từ hẹp).
 *  ai = { a, b, c }: câu trả lời vi của từng AI. Phương án c (từ viAgreeSources) chỉ nhận khi số AI ỦNG HỘ > số AI PHẢN BÁC
 *  (AI có trả lời mà không phương án nào trùng khoá / bao nhau với c: "múa ba lê" ⊃ "ba lê" = không phản bác). */
export function viContested(c, ai) {
  const k = viKey(c.v), sup = c.src.filter(s => s !== 'wk' && s !== 'wv' && ai[s]).length;
  const dis = Object.keys(ai).filter(s => !c.src.includes(s) && viNorm(ai[s]).length && !viNorm(ai[s]).some(v => { const q = viKey(v); return q && (q === k || q.includes(k) || k.includes(q)); })).length;
  return sup <= dis;
}
/** từ nội dung (5 chữ đầu) để so nhãn bảng dịch Wiktionary với gloss/def */
export const CW = t => new Set((String(t).toLowerCase().match(/[a-z]{3,}/g) || []).filter(x => !['the', 'and', 'for', 'with', 'that', 'which', 'from', 'into', 'something', 'someone', 'used', 'especially', 'usually', 'often', 'having', 'being', 'etc', 'one', 'other', 'any', 'such', 'are', 'not', 'its', 'has'].includes(x)).map(x => x.slice(0, 5)));
export const ov = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n; };
/** bảng dịch đã chọn (chỉ số ti) MƠ HỒ khi một bảng khác khớp NGUỒN NGƯỜI VIẾT (gloss + lemma WordNet – không def AI) ngang hoặc hơn (lớp D1: razor "shaving knife" ↔ "shaving instrument" → pt navalha = dao cạo thẳng) */
export function trTableAmbiguous(labels, ti, text) { const T = CW(text), m = ov(CW(labels[ti] || ''), T); return labels.some((g, j) => j !== ti && ov(CW(g), T) >= m); }
/** bản dịch 12 ngôn ngữ cũng cần ≥ 2 nguồn độc lập (pilot 29/10: detriment ko 상해 – chỉ bảng Wiktionary + trắc nghiệm nghĩa vẫn lọt) */
// soát 50 mẫu pilot 29/10: 9/11 bản dịch sai chỉ 1 nguồn; 2 còn lại khớp Wiktionary ∩ OMW nhưng không tự nhiên (pt surpresa, zh 蚤) → AI họ A xác nhận + nguồn người viết;
export const TR2 = /^wiktionary\+omw\+ai$/; // soát pilot 2: 5/7 lỗi dịch chỉ 2 nguồn (omw+ai, wiktionary+ai) → cần ĐỦ 3 nguồn
export function trNorm(l, t) { return String(t || '').split(/\s*;\s*/)[0].toLowerCase().trim().replace(/[\u064B-\u0652\u0670]/g, '').replace(/[+_]/g, l === 'ja' ? '' : ' ').replace(/\s+/g, ' ').replace(l === 'ja' ? /する$/ : /$^/, ''); }
export const trIn = (l, t, list) => { const T = trNorm(l, t); return !!T && [].concat(list || []).flatMap(x => String(x || '').split(/\s*;\s*/)).some(x => trNorm(l, x) === T); };
// HÌNH TỪ LOẠI của bản dịch (lớp D3: carelessly es "descuidado" tính từ, dizzy tr danh từ) – luật tất định cho đuôi rõ ràng; không có luật → đạt (giám khảo lxwsd chặn tiếp)
export function posShapeOk(l, pos, t, w = '') {
  const x = String(t || '').trim().split(/\s*;\s*/)[0] || '', f = x.split(/\s+/)[0], last = x.split(/\s+/).pop();
  if (!x) return false;
  if (pos === 'adv' && /ly$/.test(w)) { if (['es', 'pt'].includes(l)) return /mente$/.test(last); if (l === 'fr') return /ment$/.test(last); if (l === 'ru') return /[оеи]$/.test(f); }
  if (pos === 'v') { if (['es', 'pt'].includes(l)) return /(r|rse|r-se)$/.test(f); if (l === 'fr') return /^(se |s')?\S*(er|ir|re|oir)$/.test(x.replace(/^(se |s')/, '')) || /(er|ir|re|oir)$/.test(f); if (l === 'ru') return /(ть|ти|чь)(ся|сь)?$/.test(f); if (l === 'tr') return /(mak|mek)$/.test(last); if (l === 'de') return /n$/.test(last); if (l === 'ko') return /다$/.test(last); }
  if (pos === 'adj') { if (l === 'ru') return /(ый|ий|ой|ая|яя|ое|ее|ые|ие)$/.test(f); if (l === 'ko') return /(다|운|은|는|한|인|른|된)$/.test(last); }
  if (pos === 'n' && l === 'de') return /^[A-ZÄÖÜ]/.test(last);
  return true;
}
/** khớp OMW (lớp D1): bản dịch (từ đầu) có trong lemma OMW của CHÍNH synset (chuẩn hoá: thường, bỏ harakat, bỏ "する" đuôi tiếng Nhật) */
export const omwHas = (l, t, list) => trIn(l, t, list);
export function gateEntry(e, { keep } = {}) {
  // mục ĐÃ QUA cổng và đã lưu (qa.trKeep, perLang bị xoá, ngôn ngữ trượt bị bỏ, qa.btw gộp vào qa.bt) – xét lại theo đúng dạng lưu:
  // ngôn ngữ còn lại vẫn phải đủ mọi điều kiện, dịch ngược dùng kết quả đã chấm (qa.bt). Trước 30/10 chưa từng có lô xuất nên test chưa chạm tới.
  const stored = !!(e && !e.perLang && e.qa && Array.isArray(e.qa.trKeep));
  if (stored) e = { ...e, perLang: true, _stored: true };
  const why = [];
  if (!e) return { ok: false, why: ['gen: không sinh được'] };
  if (keep === false) return { ok: false, why: ['keep: không phải mục từ chuẩn'] };
  if (!['n', 'v', 'adj', 'adv'].includes(e.pos)) why.push('schema: pos');
  if (!e.ipa) why.push('ipa: thiếu IPA Anh (Wiktionary + espeak)'); else if (badChars(e.ipa).length) why.push('ipa: ký hiệu ngoài bảng ' + badChars(e.ipa).join(''));
  if (e.ipa && ukStyleBad(e.ipa)) why.push('ipa: Anh sai kiểu kho (a đơn / ký hiệu tuỳ chọn) ' + e.ipa);
  // IPA lệch Britfone (Anh) / CMUdict (Mỹ) mà không tự sửa được (job.mjs chạy ipa-check.mjs checkEntry trước cổng) – chủ 28/10: không ghi IPA lệch vào kho
  for (const b of [].concat(e.ipaBad || [])) why.push('ipa: lệch Britfone/CMU ' + b);
  if (!e.ipaUS) why.push('ipa: thiếu IPA Mỹ'); else if (badChars(e.ipaUS).length) why.push('ipa: Mỹ ngoài bảng ' + badChars(e.ipaUS).join(''));
  if (!e.def || words(e.def).length > 18 || words(e.def).includes(e.w)) why.push('schema: định nghĩa');
  else if (!defPosOk(e.def, e.pos)) why.push('schema: định nghĩa sai hình từ loại ' + e.pos);
  else if (defGrammarBad(e.def)) why.push('schema: định nghĩa sai ngữ pháp – ' + defGrammarBad(e.def));
  if (!Array.isArray(e.ex) || e.ex.length !== 2 || e.ex[0] === e.ex[1] || e.ex.some(s => !formOf(e.w, s))) why.push('schema: 2 ví dụ chứa từ');
  else if (e.ex.some(x => !isSentence(x))) why.push('ví dụ: không phải câu hoàn chỉnh (viết hoa đầu, có dấu câu cuối)');
  if (!Array.isArray(e.col)) why.push('schema: cụm từ'); // source-first: cụm chỉ từ nguồn (WordNet/Tatoeba) – không có thì để trống, không bịa
  if (e.trBad && !e.perLang) for (const [l, w] of Object.entries(e.trBad)) why.push(`dịch ${l}: từ không có thật trong ngôn ngữ (wordfreq: ${[].concat(w).join(', ')})`);
  if (e.defChanged) why.push('def: viết lại khác nghĩa gloss WordNet (' + String(e.defChanged).slice(0, 80) + ')');
  if (!CE.includes(e.level)) why.push('cefr: cấp');
  else if ((e.cefrSrc || 'freq') === 'freq' && Math.abs(CE.indexOf(e.level) - CE.indexOf(e.cefrF || e.level)) > 2) why.push('cefr: lệch tần suất > 2 bậc');
  if (!e.vi || !VI.test(e.vi) && !/[àáâãèéêìíòóôõùúýđ]/i.test(e.vi)) why.push('dịch vi: không phải tiếng Việt');
  const a = agree(e.qa); if (!a.ok) why.push('giám khảo: ' + a.why);
  // đồng thuận 3 giám khảo khác họ (chủ 27/10): mục ghi qa.n = 3 phải đủ 3 điểm, mỗi bản dịch đủ 3 điểm
  if (e.qa.n === 3 && new Set(Object.keys(e.qa.j || {}).map(k => k.split(':')[0])).size < 3) why.push('giám khảo: cần 3 giám khảo khác họ đồng thuận');
  // pilot 20261027 (soát tay 7/50 sai): giám khảo đã NÊU lỗi cụ thể ("Vietnamese translation incorrect", "synonym … unrelated") mà điểm vẫn 4 → mục lọt. Có lý do = có lỗi → hàng duyệt.
  const fl = (Array.isArray(e.qa.f) ? e.qa.f : [e.qa.f]).filter(x => x && String(x).trim()); if (fl.length) why.push('giám khảo nêu lỗi: ' + fl.join(' · ').slice(0, 120));
  // ví dụ cho người học tuổi teen: không nhắc nhóm tôn giáo/sắc tộc/xu hướng (pilot 20261027: categorize "…all Muslims as murderers")
  if (Array.isArray(e.ex) && e.ex.some(x => SENSITIVE.test(x))) why.push('ví dụ: nhắc nhóm tôn giáo/sắc tộc – không hợp người học teen');
  if ([e.def].concat(e.ex || []).some(x => ADULT.test(String(x || '')))) why.push('ví dụ/định nghĩa: nội dung tình dục – không hợp người học teen');
  // KHÓA NGHĨA (pilot 7: prop/tweet lệch nghĩa): cả 2 giám khảo phải trả lời "yes" – thiếu = trượt
  if (Array.isArray(e.qa.sense) && !(e.qa.sense.length >= 2 && e.qa.sense.every(x => x === 'yes'))) why.push('nghĩa: ví dụ/dịch không đúng nghĩa khóa (' + e.qa.sense.join('/') + ')');
  if (e.posDrift) why.push('nghĩa: đổi từ loại ' + e.pos + '→' + e.posDrift);
  // khoá nghĩa thông dụng (lớp L3) + trắc nghiệm nghĩa 3 giám khảo (lớp L1/L2): thiếu đồng thuận = trượt, không bao giờ nhận
  if (e.senseLock === false) why.push('nghĩa: không khoá được nghĩa thông dụng (nghĩa 1 Wiktionary ↔ WordNet, 3 giám khảo)');
  const W = e.qa.wsd;
  if (W) { if (!Array.isArray(W.ex) || W.ex.length !== 2 || !W.ex.every(Boolean)) why.push('nghĩa: ví dụ chưa qua trắc nghiệm nghĩa 3 giám khảo');
    if (W.vi !== true) why.push('dịch vi: chưa qua trắc nghiệm nghĩa 3 giám khảo');
    if (!Array.isArray(e.qa.viSrc) || e.qa.viSrc.length < 2 || !(e.qa.viSrc.includes('wk') || e.qa.viSrc.includes('wv') || ['a', 'b', 'c'].every(x => e.qa.viSrc.includes(x)))) why.push('dịch vi: cần Wiktionary (en/vi) + ≥ 1 nguồn khác trùng (2 nguồn độc lập), hoặc CẢ 3 họ AI (làn vi-AI3 02/12, kèm dịch ngược + từ điển Việt)'); }
  if (e.ipaPos === false) why.push('ipa-pos: không có IPA Anh khớp từ loại (cặp đổi trọng âm danh–động)');
  // CEFR: nguồn kiểu EVP (CEFR-J/Octanove) thắng; chỉ dải tần suất → giám khảo kiểm, lệch ≥ 2 bậc → trượt (pilot 7: assault A2)
  if (CE.includes(e.level) && (e.cefrSrc || 'freq') === 'freq' && Array.isArray(e.qa.cefrJ)) { const off = e.qa.cefrJ.filter(x => CE.includes(x)).map(x => Math.abs(CE.indexOf(x) - CE.indexOf(e.level))); if (off.some(d => d >= 2)) why.push('cefr: giám khảo lệch ≥ 2 bậc (' + e.qa.cefrJ.join('/') + ' ≠ ' + e.level + ')'); }
  // vi khác Wiktionary → giám khảo phân xử: cả 2 "ok" (giữ) hoặc đã sửa theo Wiktionary; còn lại → hàng duyệt
  if (Array.isArray(e.qa.vi) && !(e.qa.vi.every(x => x === 'ok') || e.qa.vi.every(x => x === 'fixed'))) why.push('dịch vi: khác Wiktionary, giám khảo chưa chắc (' + e.qa.vi.join('/') + ')');
  // vi Wiktionary cũng dịch ngược (pilot 20261028@13:31Z: vanity "tính hư ảo", sway "đu" – Wiktionary đúng nghĩa KHÁC của từ)
  if (e.qa.viBtw) { const ai = ((e.src && e.src.tr) || {}).vi === 'ai'; if (e.qa.viBtw.length < 2) why.push('dịch vi: thiếu dịch ngược (giám khảo bỏ sót bt_vi)');
    else if (!viBtOk(e)) why.push('dịch vi: ' + (ai ? 'AI lấp' : 'Wiktionary') + ', dịch ngược không khớp (' + e.qa.viBtw.join(' / ').slice(0, 80) + ')'); }
  let bt = 0; const drop = {};
  for (const l of LANGS) {
    const t = (e.m || {})[l], sc = (e.qa.tr || {})[l] || [];
    if (e._stored && !t && !e.qa.trKeep.includes(l)) continue; // dạng lưu: ngôn ngữ đã bỏ ở cổng (qa.trDrop) – không có bản dịch là đúng
    const is = trIssues(e.w, t, l); if (t && SCRIPT[l] && !SCRIPT[l].test(t)) is.push('không có chữ bản địa'); if (t && String(t).toLowerCase().trim() === e.w && !['es', 'pt', 'fr', 'de', 'id', 'tr'].includes(l)) is.push('chép nguyên từ tiếng Anh');
    if (e.qa.bad && e.qa.bad[l]) is.push(/translit/.test(e.qa.bad[l]) ? 'phiên âm tiếng Anh' : 'khác từ loại/khác từ');
    if (e.perLang) {
      // CỔNG THEO TRƯỜNG (chủ 27/10): ngôn ngữ chỉ HIỆN khi bản dịch đó đạt – nguồn người viết (bảng Wiktionary khớp nghĩa chắc chắn), đủ 3 giám khảo ≥ 4,
      // từ có thật (trcheck), dịch ngược khớp; trượt → bỏ ngôn ngữ đó khỏi mục (app dùng đường dịch hiện có của kho), KHÔNG làm trượt cả mục.
      if (t && !/^(wiktionary|omw)/.test(((e.src && e.src.tr) || {})[l] || '')) is.push('không phải nguồn người viết (Wiktionary/OMW)');
      else if (t && W && !TR2.test(((e.src && e.src.tr) || {})[l] || '')) is.push('cần 2 nguồn độc lập (Wiktionary / OMW / AI)');
      if (t && W && !(W.tr && W.tr[l] === true)) is.push('chưa qua trắc nghiệm nghĩa 3 giám khảo');
      if (t && !posShapeOk(l, e.pos, t, e.w)) is.push('sai hình từ loại ' + e.pos);
      if (t && e.trBad && e.trBad[l]) is.push('từ không có thật (wordfreq: ' + [].concat(e.trBad[l]).join(', ') + ')');
      if (t && !is.length && (sc.length < 3 || Math.min(...sc) < 4)) is.push('giám khảo < 4 (' + sc.join('/') + ')');
      if (t && !is.length && !e._stored && !btOk(e, l)) is.push('dịch ngược không khớp');
      if (t && e._stored && !e.qa.trKeep.includes(l)) is.push('ngôn ngữ không nằm trong trKeep');
      if (is.length) drop[l] = is.join(', '); else bt++;
      continue;
    }
    if (is.length) { why.push(`dịch ${l}: ${is.join(', ')}`); continue; }
    if (sc.length < (e.qa.n || 2) || Math.min(...sc) < 4) why.push(`dịch ${l}: giám khảo < 4 (${sc.join('/')})`);
    if (btOk(e, l)) bt++;
  }
  if (e._stored) for (const [l, d] of Object.entries(drop)) why.push(`dịch ${l}: ${d}`); // dạng lưu: không còn quyền bỏ ngôn ngữ – mọi bản dịch còn lại phải đạt
  if (e.perLang) return why.length ? { ok: false, why } : { ok: true, bt: +(bt / LANGS.length).toFixed(2), keep: LANGS.filter(l => !(l in drop)), drop };
  const btr = e.qa.btw ? bt / LANGS.length : e.qa.bt;
  if (!(btr >= 0.8)) why.push(`dịch ngược ${btr && btr.toFixed(2)} < 0.8`);
  return why.length ? { ok: false, why } : { ok: true, bt: +btr.toFixed(2) };
}
const files = sub => ex(DIR + sub) ? fs.readdirSync(new URL(DIR + sub, ROOT)).filter(f => /^[\w.-]+\.json$/.test(f) && f !== 'candidates.json').map(f => DIR + sub + f) : [];
// MỤC đã xử lý (đã xuất + chờ soát + hàng duyệt) theo khoá `từ#loại` – để chạy lại không làm trùng. 30/10 (đa từ loại): trước đây khoá theo TỪ
// nên kho có duck#n thì duck#v không bao giờ được làm → trần ~11–12k. Mục hàng duyệt 'keep: … từ loại khác' KHÔNG tính (requeue.mjs --pos đưa về retry).
export const OTHER_POS = /^keep: từ đã có trong kho với từ loại khác/;
// queue: false = chỉ mục đã xuất/chờ soát (requeue.mjs – 01/11: tính cả hàng duyệt thì --funnel ra 0 mục mà vẫn xoá 8.937 mục khỏi hàng duyệt)
export function doneWords({ queue = true } = {}) {
  const s = new Set();
  for (const f of [...files(''), ...files('pending/')]) for (const k of Object.keys(J(f).items || {})) s.add(k);
  if (queue) for (const q of readQ().items || []) if (q.src === 'lexicon-expand' && !sourceGap({ ok: false, why: q.why || [] }) && !OTHER_POS.test((q.why || [])[0] || '')) s.add(String(q.id));
  return s;
}
// Mục ĐÃ XUẤT: lô ở content/lexicon/expand/<lô>.json có tệp kiểm mẫu content/qa/batches/lx-<lô>.json đạt (status published)
// Từ KHÔNG dấu trùng dạng gấp dấu của một từ gốc CÓ dấu (cafe ↔ café) là bản trùng: mục đứng riêng chặn lối tra "không dấu → có dấu" (lex.mjs) → không xuất
const foldW = w => String(w).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase();
let accentedFolds;
const accentDup = w => (accentedFolds ||= new Set(loadAll().map(r => String(r.row[0]).normalize('NFC').toLowerCase()).filter(w2 => foldW(w2) !== w2).map(foldW))).has(String(w).normalize('NFC').toLowerCase());
export function loadExpand() {
  const COL = colExtra(); // cụm hay gặp viết tay (content/lexicon/col.json) lấp ô col còn trống – không ghi đè cụm từ nguồn
  const out = [];
  for (const f of files('')) {
    const b = J(f), bf = `content/qa/batches/lx-${b.id}.json`;
    if (!ex(bf) || J(bf).status !== 'published') continue;
    for (const [k, e] of Object.entries(b.items)) { if (accentDup(e.w)) continue; if (!(e.col || []).length && COL[k]) e.col = COL[k].split('|'); if (!(e.syn || []).length) { const sy = synFor(k); if (sy) e.syn = sy.split('|'); } out.push({ k, e, batch: b.id, file: f }); }
  }
  return out;
}
// Dạng INDEX (giống IELTS_DATA.INDEX của trình duyệt) cho mảnh tra từ
export const toIndex = e => ({ word: e.w, ipa: e.ipa, pos: e.pos, vi: e.vi, def: e.def, ex: e.ex[0], col: e.col, syn: e.syn, level: e.level, emoji: e.emoji || '', ipaUS: e.ipaUS === e.ipa ? '' : e.ipaUS, topic: e.topic || '', ex2: e.ex[1], ...(e.note_vi ? { note: e.note_vi } : {}), x: 1 });
// Từ loại PHỤ của một từ đã có mục (30/10 đa từ loại: kho có duck#n, mở rộng thêm duck#v) → INDEX[duck].more[] – mảnh tra từ chở theo mục chính,
// từ điển hiện ở khối đúng từ loại (dictionary.js build). Nghĩa 13 ngôn ngữ ở mảnh ngôn ngữ, khoá `từ#loại` (như gói web/packs).
export const toMore = e => { const { word, emoji, note, ...m } = toIndex(e); return m; };
// Dạng dòng kho (scripts/lexicon/lib.mjs loadAll) cho việc Node hạ nguồn (âm thanh, kịch bản, dist/lexicon.json…)
export const expandRows = () => loadExpand().map(({ e, batch, file }) => ({ file, line: -1, set: e.topic || 'xw-everyday', x: 1, batch, row: [e.w, e.ipa, e.pos, e.vi, e.def, e.ex[0], e.col.join('|'), e.syn.join('|'), e.level, e.emoji || '', e.ipaUS === e.ipa ? '' : e.ipaUS] }));

// ---- lỗi hạ tầng ≠ lỗi nội dung (pilot 40070729116: kho Gemini 1 khóa hết hạn mức ngày → 503 no-model keys=0 → 500 từ bị đẩy nhầm vào hàng duyệt
// và doneWords() loại chúng vĩnh viễn). Hạ tầng hỏng → dừng gọi (cầu dao), KHÔNG ghi hàng duyệt, job đỏ với lý do rõ.
/** Phản hồi /api/lexai cho biết kho khóa rỗng/hết hạn mức (không phải lỗi mục) */
export function poolEmpty(status, body) { return (status === 503 || status === 429) && /no-model/.test(String(body || '')) && /keys=0\b/.test(String(body || '')); }
/** Mục chỉ vào hàng duyệt khi lỗi do NỘI DUNG; gen hỏng vì gọi API thất bại (callOk=false) → bỏ qua, lượt sau thử lại */
export function queueable(r, callOk) { return !r.ok && !(callOk === false && /^gen:/.test(r.why[0] || '')); }
/** Cầu dao: sau `max` lần liên tiếp kho rỗng thì mở (ngừng gọi) */
export function breaker(max = 3) { let n = 0; const b = { open: false, hit(empty) { n = empty ? n + 1 : 0; if (n >= max) b.open = true; return b.open; } }; return b; }

/** câu trả lời trắc nghiệm nghĩa của 1 mục → {probeId: số}. Mô hình hay bọc thêm 1 tầng ({probes:{…}}, {answers:{…}}, [{id, sense}]) – 30/10 gpt-oss trên Groq
 *  trả khuôn bọc nên giám khảo A luôn "null" → khoá nghĩa trượt hàng loạt. null = không đọc được (ghi nhật ký, không đoán). */
export function wsdUnwrap(o, ids) {
  const num = v => (typeof v === 'number' || (typeof v === 'string' && /^\d+$/.test(v.trim())) ? Number(v) : (v && typeof v === 'object' && !Array.isArray(v) && ['sense', 'n', 'answer', 'value'].some(x => x in v) ? num(v.sense ?? v.n ?? v.answer ?? v.value) : undefined));
  const flat = x => { if (!x || typeof x !== 'object') return null;
    if (Array.isArray(x)) { const r = {}; for (const y of x) if (y && typeof y === 'object') { const id = y.id ?? y.probe ?? y.k; if (id != null) r[id] = num(y.sense ?? y.n ?? y.answer ?? y.value); } return r; }
    const r = {}; for (const id of ids) if (id in x) r[id] = num(x[id]); return Object.values(r).some(v => v !== undefined) ? r : null; };
  const d = flat(o); if (d) return d;
  if (o && typeof o === 'object') for (const key of ['probes', 'answers', 'senses', 'result', 'results', 'out']) { const r = flat(o[key]); if (r && Object.values(r).some(v => v !== undefined)) return r; }
  return null;
}

// 03/11 hạn ngạch retry: mục làm lại (rớt vi/ví dụ, đã thử một lần với nguồn hiện tại) chỉ chiếm ≤ share × N để ứng viên MỚI luôn được xử lý;
// ứng viên mới ít hơn phần còn lại → retry lấp chỗ trống (không bỏ phí lượt). Thứ tự giữ nguyên (tần suất giảm dần). Thuần hàm, có test.
export const RETRY_SHARE = 0.25;
/** shard của mục (FNV-1a trên từ#loại) – job.mjs --shard i/n: các shard song song không trùng mục */
export const shardOf = (k, n) => { let h = 2166136261; for (const c of String(k)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h % n; };
// 13/11 rescue hàng duyệt (9.750 mục «dịch vi» từ lô 10/11, trước nguồn Wikidata-vi #980): CHỌN mục làm lại theo lớp lỗi, cổng KHÔNG đổi (retry chạy lại đúng gateEntry).
//  wd      = chỉ rớt vi/ví dụ VÀ nguồn mới (Wikidata) có nhãn vi cho mục đó VÀ rớt trước ngày nguồn vào (--before) → có thông tin mới để thử; mục không có nhãn Wikidata KHÔNG đổi nguồn → retry chỉ tốn neuron.
//  rewrite = chỉ rớt nghĩa/def/ví dụ (không vi/IPA/CEFR/giám khảo): retry viết lại def/ví dụ qua AI rồi qua lại cổng.
//  `done` = id đã rescue một lần (retry/rescued.json) → không vòng lặp; `limit` = cỡ pilot; thứ tự id tăng dần (tất định).
export const RESCUE_ONLY = { wd: /^(dịch vi|ví dụ):/, rewrite: /^(nghĩa|def|ví dụ)(\/định nghĩa)?:/ };
export function rescueSelect(items, mode, { wd = {}, before = '', done = {}, limit = Infinity } = {}) {
  const re = RESCUE_ONLY[mode]; if (!re) throw new Error('rescue mode: wd | rewrite');
  return items.filter(x => x.src === 'lexicon-expand' && (x.why || []).length > 0 && x.why.every(y => re.test(y)) && !done[x.id]
    && (mode !== 'wd' || ((wd[x.id] || []).length > 0 && x.why.some(y => /^dịch vi:/.test(y)))) && (!before || String(x.at || '') < before))
    .sort((a, b) => (a.id < b.id ? -1 : 1)).slice(0, limit);
}
export function mixPool(retryList, fresh, N, share = RETRY_SHARE) {
  const cap = Math.max(0, Math.min(retryList.length, Math.ceil(N * Math.min(1, Math.max(0, share)))));
  const f = fresh.slice(0, N - cap), r = retryList.slice(0, Math.max(cap, N - f.length));
  return [...r, ...f].slice(0, N);
}
// sản lượng tách theo nguồn mục: mới vs làm lại (cầu dao chuỗi đo trên mục MỚI – mục retry là phần còn lại khó, không đại diện cho kho ứng viên)
/** Hạn mức AI cạn (07/11, lexicon-expand đỏ 4 lượt liền: mọi khoá Gemini 429 → AI.gen trả null): 0 mục đạt mà MỌI lệnh gọi AI đều thất bại = hết hạn mức, KHÔNG phải lỗi thật (cảnh báo vàng, lịch 3 giờ thử lại).
 *  Có lệnh gọi thành công mà 0 mục đạt = lỗi chất lượng/cổng → vẫn đỏ. */
export function quotaDry(stat, pass) { return !pass && (stat.calls || 0) > 0 && (stat.fail || 0) >= stat.calls; }
// 08/11 (run 42457106947: 4 shard, mỗi shard 5–8 mục còn lại đều «gap» → 0 đạt → đỏ giả): dưới cỡ mẫu tối thiểu của cầu dao chuỗi thì 0 đạt chưa kết luận được gì. Từ 50 mục trở lên vẫn đỏ.
export const MIN_SAMPLE = 50;
/** câu trả lời lxvi của một mục: {vi:"…"} hoặc chuỗi trần (một số mô hình bỏ tầng bọc) */
export const viAnswer = o => { const v = typeof o === 'string' ? o : o && o.vi; return typeof v === 'string' ? v.trim() : ''; };
export function thinPool(n, infra, pass) { return !pass && n - (infra || 0) < MIN_SAMPLE; }
export function yieldSplit(rows) {
  const o = { fresh: { judged: 0, pass: 0, yield: 0 }, retry: { judged: 0, pass: 0, yield: 0 } };
  for (const r of rows) { const g = o[r.retry ? 'retry' : 'fresh']; if (r.judged) g.judged++; if (r.pass) g.pass++; }
  for (const g of Object.values(o)) g.yield = +(g.pass / Math.max(1, g.judged)).toFixed(3);
  return o;
}

/** 08/11 lọc trước AI (job.mjs --no-prefilter để tắt): cận TRÊN số nguồn NGƯỜI VIẾT của một ứng viên – vi (Wiktionary en vi/bảng dịch · Wiktionary vi) và câu chứa từ
 *  (examples.py · ví dụ Wiktionary · ví dụ WordNet mọi nghĩa). vi = 0 hoặc ex < 2 → chắc trượt cổng (viKeep cần nguồn người viết; ví dụ cần 2 câu người viết). */
/** gộp các bảng {word#pos:[vi…]} của nguồn đối chiếu, không trùng */
export const mergeViSources = (...maps) => { const o = {}; for (const m of maps) for (const [k, v] of Object.entries(m)) o[k] = [...new Set([...(o[k] || []), ...v])]; return o; };
/** Lượt gần như rỗng → không thuê runner / không dispatch (ci-filler, cron, bước plan của workflow, left.mjs).
 *  11/11 (48 h: mọi lượt nFresh 0, 4,2 % đạt, ~35 phút × 4 shard cho 7–16 mục/shard): cộng CÁC SHARD CỦA CÙNG MỘT LƯỢT (last-run/s*.json có `run`) – trước đây s0 của lượt mới
 *  trộn với s1–s3 của lượt cũ nên tổng vượt ngưỡng; ngưỡng 40 → 100 (4,2 % đạt ⇒ dưới 100 mục chỉ ~4 mục nhận). Retry tăng ≥ 50 hoặc kết quả > 24 h → chạy lại. */
export const EMPTY_RUN = 100;
export const laneEmpty = (runs, retryNow, now = Date.now()) => {
  const a = runs.filter(r => r && now - Date.parse(r.at) < 864e5); if (!a.length) return false;
  const last = a.reduce((m, r) => (Date.parse(r.at) > Date.parse(m.at) ? r : m)), g = a.filter(r => (r.run || '') === (last.run || ''));
  return g.reduce((t, r) => t + r.n, 0) < EMPTY_RUN && retryNow <= Math.max(...g.map(r => r.retry)) + 50; };
export const humanSrc = (e, k, wv, ext) => { if (k.err) return { vi: 1, ex: 2 }; const re = inflRe(e.w); // kaikki lỗi mạng = hạ tầng → không lọc (luồng cũ xử lý)
  const vi = (k.vi || []).length + (wv || []).length + (k.trg || []).reduce((n, g) => n + ((g.tr || {}).vi || []).length, 0);
  const ex = ((ext || {}).ex || []).length + (k.exs || []).filter(x => re.test(x.t)).length + Math.max(0, ...(e.senses && e.senses.length ? e.senses : [e]).map(s => (s.wnex || []).length));
  return { vi, ex }; }; // cận TRÊN số nguồn (không lọc nghĩa) – chỉ loại mục chắc chắn trượt
