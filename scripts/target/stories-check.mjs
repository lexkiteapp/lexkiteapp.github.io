#!/usr/bin/env node
// Cổng máy cho truyện ngắn ngôn ngữ đích (docs/specs/target-stories.md; TARGET-PARITY P7). 0 mạng (LanguageTool chỉ khi có LT_URL / --lt).
// Dùng: node scripts/target/stories-check.mjs --tl fr [--lt] [--min N]   (--min: số truyện tối thiểu, mặc định 1 → đích 30 = 8+8+8+6 theo cấp)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { MEAN_LANGS, TL_RULES, ltErrors, ltPrefetch } from './lib.mjs'; import { TL_GEN } from './tl-gen.mjs';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const TL = arg('--tl') || 'fr', MIN = +(arg('--min') || 1), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
if (!/^[a-z]{2}$/.test(TL)) { console.error('✗ --tl phải là mã 2 chữ cái'); process.exit(2); }
const F = path.join(ROOT, `content/target/${TL}/stories.json`);
if (!fs.existsSync(F)) { console.error(`✗ thiếu ${path.relative(ROOT, F)}`); process.exit(1); }
const J = JSON.parse(fs.readFileSync(F, 'utf8')), bad = [], R = TL_RULES[TL] || {}, ids = new Set();
const NON = MEAN_LANGS.filter(l => l !== TL), CEFR = ['A1', 'A2', 'B1', 'B2'], words = s => TL === 'zh' ? (String(s).match(/[\p{Script=Han}\p{N}]/gu) || []).length : (String(s).match(/[\p{L}\p{N}’']+/gu) || []).length; // zh: đếm chữ (không có khoảng trắng giữa từ)
if (J.v !== 1 || J.tl !== TL || !Array.isArray(J.items)) bad.push('v=1, tl, items[] bắt buộc');
const SCRIPT = { th: /\p{Script=Thai}/u, zh: /\p{Script=Han}/u, ja: /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u, ko: /\p{Script=Hangul}/u, hi: /\p{Script=Devanagari}/u, ar: /\p{Script=Arabic}/u, ru: /\p{Script=Cyrillic}/u };
const trOk = (e, T, what) => { // bản dịch đủ ngôn ngữ, đúng chữ viết, không rỗng/cắt
  if (!T || typeof T !== 'object') return e(what + ': thiếu bản dịch');
  for (const l of NON) { const v = T[l]; if (typeof v !== 'string' || !v.trim()) { e(`${what}: thiếu ${l}`); continue; } if (SCRIPT[l] && !SCRIPT[l].test(v)) e(`${what}: ${l} sai chữ viết: ${v}`); if ((l === 'ja' || l === 'zh') && /[\u3040-\u30ff\u4e00-\u9fff]/.test(v) && /[?!,]/.test(v)) e(`${what}: ${l} dùng dấu nửa-rộng (? ! ,) – dùng ？ ！ ${l === 'zh' ? '，' : '、'}: ${v}`); if (/[\s,;:…(«“]$/.test(v) || /\.\.\.$/.test(v)) e(`${what}: ${l} có vẻ bị cắt: ${v}`); }
  for (const l of Object.keys(T)) if (!NON.includes(l)) e(`${what}: ngôn ngữ lạ ${l}`);
};
const texts = [];
for (const s of J.items || []) {
  const e = m => bad.push(`${s.id}: ${m}`);
  if (!(typeof s.id === 'string' && s.id.startsWith(TL + '-') && /^[a-z0-9-]+$/.test(s.id)) || ids.has(s.id)) e('id sai/trùng'); ids.add(s.id);
  if (s.kind !== 'story') e('kind phải là story'); if (!CEFR.includes(s.cefr)) e('cefr'); if (!s.em || !s.title) e('thiếu em/title');
  trOk(e, s.titleTr, 'titleTr'); texts.push(s.title);
  const L = s.lines || [];
  if (L.length < 8 || L.length > 14) e(`cần 8–14 dòng, có ${L.length}`);
  L.forEach((l, i) => {
    if (!['ama', 'carlos'].includes(l.who)) e(`dòng ${i}: who`);
    if (!l[TL] || /\s{2}|^\s|\s$/.test(l[TL])) e(`dòng ${i}: thiếu/thừa khoảng trắng`); else { if (words(l[TL]) > (TL === 'zh' ? 14 : 10)) e(`dòng ${i}: quá dài`); texts.push(l[TL]); if ((R.lint || []).some(r => r.test(l[TL]))) e(`dòng ${i}: lệch chuẩn ${TL}`); if (/\p{Script=Latin}/u.test(l[TL]) && /(?<!\p{L})(the|and|you|is)(?!\p{L})/iu.test(l[TL])) e(`dòng ${i}: lẫn tiếng Anh`); }
    trOk(e, l.tr, `dòng ${i}`);
    if (i && L[i - 1].who === l.who && L.length > 10 && i > 2 && L[i - 2].who === l.who) e(`dòng ${i}: 3 dòng liền cùng người nói`);
  });
  const cs = s.checks || []; let last = -1, nq = 0, nt = 0, nm = 0;
  if (R.mix) { const ss = L.map(l => l[TL] || ''), inf = ss.find(x => R.mix.informal.test(x)), fo = ss.find(x => R.mix.formal.test(x)); if (inf && fo) e(`trộn tu + vous: «${inf}» / «${fo}»`); }
  for (const c of cs) {
    if (!(c.at >= 0 && c.at < L.length) || c.at < last) e(`check.at ${c.at} ngoài câu/không tăng`); last = c.at;
    if (c.type === 'tap') { nt++; const l = L[c.line]; if (!l || c.line > c.at) e('tap.line'); else if (words(l[TL]) > 8) e('tap: câu > 8 từ'); if (!Array.isArray(c.extra) || c.extra.length < 2) e('tap: cần ≥ 2 từ nhiễu'); }
    else if (c.type === 'q') { nq++; if (!c.q || (c.options || []).length < 3 || !(c.answer >= 0 && c.answer < c.options.length) || new Set(c.options).size !== c.options.length) e('q: câu hỏi/đáp án sai'); if (!c.why) e('q: thiếu why'); trOk(e, c.qTr, 'qTr'); texts.push(c.q, c.why, ...(c.options || []));
      // người nói đúng: why trích "Ama : « … »" / "Carlos : « … »" → câu trích phải nằm trong dòng của đúng người đó
      const m = /(Ama|Carlos)\s*:\s*[«"“]\s*([^»"”]+?)\s*[»"”]/.exec(c.why || ''); if (m) { const who = m[1].toLowerCase(), q = m[2].replace(/\s+/g, ' ').trim(); const line = L.find(l => (l[TL] || '').replace(/\s+/g, ' ').includes(q)); if (!line) e(`q: câu trích trong why không có trong truyện: ${q}`); else if (line.who !== who) e(`q: why gán nhầm người nói (${m[1]} ≠ ${line.who}): ${q}`); } else e('q: why phải trích đúng dạng Ama|Carlos : « câu »'); }
    else if (c.type === 'match') { nm++; if ((c.pairs || []).length !== 4) e('match: đúng 4 cặp'); for (const p of c.pairs || []) { if (!L.some(l => (l[TL] || '').includes(p[TL]))) e(`match: cụm không có nguyên văn trong dòng nào: ${p[TL]}`); trOk(e, p.m, `match "${p[TL]}"`); } }
    else e('check.type');
  }
  if (nq < 2 || nt < 1 || nm < 1) e(`cần ≥ 2 q + ≥ 1 tap + ≥ 1 match (có q${nq} tap${nt} match${nm})`);
}
const byLv = {}; for (const s of J.items || []) byLv[s.cefr] = (byLv[s.cefr] || 0) + 1;
if ((J.items || []).length < MIN) bad.push(`cần ≥ ${MIN} truyện, có ${(J.items || []).length}`);
if (process.env.LT_URL || process.argv.includes('--lt')) {
  if (!process.env.LT_URL) bad.push('thiếu LT_URL – cổng LanguageTool bắt buộc cho truyện ' + TL);
  else { // tên riêng nhân vật (Ama) không có trong từ điển LT → FR_SPELLING_RULE; hỏi LT với tên thay thế CÙNG giới (Emma) – ngữ pháp/chính tả phần còn lại vẫn kiểm đủ, không tắt luật, không bỏ câu
    const NAME = { fr: [[/\bAma\b/g, 'Emma']], pt: [[/\bAma\b/g, 'Ana']] }[TL] || [], ask = x => NAME.reduce((t, [re, to]) => t.replace(re, to), x);
    const u = [...new Set(texts.filter(Boolean))]; await ltPrefetch(process.env.LT_URL, TL_GEN[TL].lt, u.map(ask));
    for (const x of u) for (const m of await ltErrors(process.env.LT_URL, TL_GEN[TL].lt, ask(x))) bad.push(`LanguageTool – ${m}: ${x}`); console.log(`LanguageTool: ${u.length} câu của truyện ${TL}`); }
} else console.log('(bỏ qua LanguageTool – chưa có LT_URL; CI chạy đủ)');
if (bad.length) { console.error(bad.join('\n')); console.error(`✗ ${bad.length} lỗi`); process.exit(1); }
console.log(`✓ ${(J.items || []).length} truyện ${TL} OK`, JSON.stringify(byLv));
