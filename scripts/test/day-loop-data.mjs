// Cổng dữ liệu "vòng ngày nói + viết" (content/outcomes/day-loop/<A1..C1>.json, Muse đợt 15): khuôn, độ dài theo cấp, 3 lỗi khác loại, EN thuần/VI có dấu,
// không thương hiệu/văn mẫu AI, id + topic + câu nói không trùng, KHÔNG trùng ngữ nghĩa với tiêu đề roleplay/đề write/ideas đã có (chồng ≥ 80 % từ khóa).
import fs from 'node:fs'; import path from 'node:path';
const LV = { A1: { sp: [3, 8], md: [5, 25] }, A2: { sp: [4, 10], md: [8, 35] }, B1: { sp: [5, 12], md: [12, 45] }, B2: { sp: [6, 14], md: [18, 60] }, C1: { sp: [7, 14], md: [22, 75] } };
const TYPES = new Set(['article','tense','preposition','plural','word-order','subject-verb','word-choice','missing-subject','collocation','pronoun','other']);
const VI = /[àáâãèéêìíòóôõùúýăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, BAN = /(duolingo|babbel|busuu|memrise|rosetta|chatgpt|gemini|claude|midjourney|muse ai|google|facebook|youtube|tiktok|netflix|\bhttps?:\/\/|www\.)/i, FORB = /\b(delve|tapestry|game[- ]changer|ultimate guide|studies show|research shows)\b/i;
const wc = s => (String(s).match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu) || []).length, norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const isEn = s => typeof s === 'string' && s.trim() === s && s && !VI.test(s) && !/[^\x00-\x7f’‘“”—–…]/.test(s), str = s => typeof s === 'string' && s.trim() === s && s.length > 0;
const stop = new Set('a an the to of in on at for and or with my your you i is are be do does can how what why please about from this that it as by'.split(' '));
const tok = s => new Set(String(s).toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !stop.has(w)));
const ex = []; const grab = (f, re) => { for (const m of fs.readFileSync(f, 'utf8').matchAll(re)) ex.push(m[1]); };
for (const f of fs.readdirSync('web/cpack/roleplay')) grab('web/cpack/roleplay/' + f, /title:\s*'([^']{6,120})'/g);
grab('web/cpack/write/ideas.js', /\bq:\s*'([^']{10,200})'/g);
for (const f of fs.readdirSync('web/cpack/write')) if (/^(models|gt-)/.test(f)) grab('web/cpack/write/' + f, /(?:title|prompt|q|topic):\s*['"]([^'"]{10,240})['"]/g);
const exT = ex.map(tok).filter(b => b.size >= 3);
const errs = []; const bad = (id, m) => errs.push(id + ': ' + m); const ids = new Set(), tops = new Set(), sps = new Set(); let n = 0;
for (const lv of Object.keys(LV)) {
  const j = JSON.parse(fs.readFileSync(`content/outcomes/day-loop/${lv}.json`, 'utf8')), L = LV[lv];
  for (const s of j.sets) { n++; const id = s.id;
    if (!new RegExp('^' + lv + '-\\d{3}$').test(id) || s.level !== lv || ids.has(id)) bad(id, 'id/level sai hoặc trùng'); ids.add(id);
    if (!['daily', 'work', 'exam'].includes(s.theme)) bad(id, 'theme');
    if (!isEn(s.topic) || tops.has(norm(s.topic))) bad(id, 'topic EN thuần, không trùng'); tops.add(norm(s.topic));
    const sp = s.speak || {}; if (!isEn(sp.en) || wc(sp.en) < L.sp[0] || wc(sp.en) > L.sp[1] || !/[.?!]$/.test(sp.en) || !str(sp.vi) || !VI.test(sp.vi) || BAN.test(sp.en) || FORB.test(sp.en) || sps.has(norm(sp.en))) bad(id, 'speak'); sps.add(norm(sp.en));
    const w = s.write || {}; if (!isEn(w.prompt) || wc(w.prompt) < 5 || wc(w.prompt) > 40 || !str(w.vi) || !VI.test(w.vi) || !Array.isArray(w.models) || w.models.length !== 2 || w.models.some(m => !isEn(m) || wc(m) < L.md[0] || wc(m) > L.md[1] || BAN.test(m) || FORB.test(m)) || norm(w.models[0]) === norm(w.models[1])) bad(id, 'write');
    const er = s.errors; if (!Array.isArray(er) || er.length !== 3 || new Set(er.map(e => e.type)).size !== 3) bad(id, '3 lỗi khác loại');
    else for (const e of er) if (!TYPES.has(e.type) || !isEn(e.wrong) || !isEn(e.right) || norm(e.wrong) === norm(e.right) || !str(e.vi) || !VI.test(e.vi) || wc(e.vi) < 5) bad(id, 'lỗi ' + e.type);
    const a = tok(s.topic + ' ' + (w.prompt || '')); if (a.size >= 3) for (const b of exT) { let c = 0; for (const x of a) if (b.has(x)) c++; if (c / Math.min(a.size, b.size) >= 0.8) { bad(id, `trùng ngữ nghĩa kho roleplay/write (${s.topic})`); break; } } }
}
if (errs.length) { console.error('✗ day-loop-data: ' + errs.length + ' lỗi\n' + errs.slice(0, 20).join('\n')); process.exit(1); }
console.log(`✓ day-loop-data: ${n} bộ nói+viết (A1–C1), không trùng kho`);
