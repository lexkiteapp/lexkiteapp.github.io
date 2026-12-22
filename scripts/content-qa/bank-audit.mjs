#!/usr/bin/env node
// Kiểm toán kho đề/bài tập trắc nghiệm (docs/CONTENT-WORLD-PLAN.md §7, sóng E0). 0 token, chỉ đọc repo, tất định.
// Duyệt đệ quy mọi nội dung nạp bởi loadContent(), gặp đối tượng có `options` (mảng) + đáp án (`a` | `answer`) = 1 câu trắc nghiệm.
// Đo: số câu theo nhóm/cấp/dạng · vị trí đáp án (lệch?) · đáp án dài nhất (mẹo làm bài) · đáp án nhiễu trùng/“all of the above” ·
// câu trùng · lời giải thiếu / ngắn / RẬP KHUÔN (cùng 4 từ đầu lặp ≥ 8 lần) · lời giải không nhắc đáp án đúng.
// Dùng: node scripts/content-qa/bank-audit.mjs [--json]  → ghi reports/bank-audit.json, in bảng; không đổi exit code (đo, chưa chặn).
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { loadContent } from '../lib/content-load.mjs';

const SKIP = new Set(['console', 'Date', 'Math', 'JSON', 'setTimeout', 'clearTimeout', 'localStorage', 'navigator', 'self', 'window', 't', 'GRAMMAR_CHECK', 'DistRules', 'KVoice', 'LKFile', 'LKQR', 'LkVideoRank', 'VBStruct', 'Lexis', 'IELTS_DATA']);
const norm = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();
// Ngữ cảnh của câu không tự đủ nghĩa (chỉ audio / chỗ trống): đoạn kịch bản "Number n." của phần nghe, hoặc đoạn bài đọc quanh "(n)", + gợi ý `cue`.
const lineOf = l => (l && (l.t || l.say)) || '';
export function contextOf(v, anc) {
  const parts = [];
  for (let k = anc.length - 1; k >= 0; k--) {
    const a = anc[k];
    if (Array.isArray(a.script)) {
      const ls = a.script.map(lineOf).filter(Boolean), at = v.n != null ? ls.findIndex(x => new RegExp(`^Number ${v.n}\\b`).test(x)) : -1;
      if (at >= 0) { let end = ls.findIndex((x, i) => i > at && /^Number \d+\b/.test(x)); if (end < 0) end = ls.length; parts.push(ls.slice(at, end).join(' ').slice(0, 900)); }
      else if (ls.join(' ').length <= 1500) parts.push(ls.join(' '));
      break;
    }
    if (typeof a.text === 'string' && a.text.length > 40) {
      const m = v.n != null ? a.text.indexOf(`(${v.n})`) : -1, from = m >= 0 ? Math.max(0, m - 450) : 0;
      parts.push(a.text.slice(from, from + 3000)); break;
    }
  }
  if (v.cue) parts.push(`cue: ${v.cue}`);
  return parts.join(' || ');
}
export function auditBank(C) {
const groups = {}, items = [];
const G = name => (groups[name] ||= { n: 0, pos: [0, 0, 0, 0, 0, 0], nOpt: {}, noExplain: 0, shortExplain: 0, explainNotMention: 0, longestIsAnswer: 0, dupOpts: 0, allAbove: 0, level: {}, kind: {}, q: new Map(), lead: new Map(), expl: new Map() });
const seen = new WeakSet();
// Bài Reading IELTS lưu lời giải ở gói riêng READ_EXPLAIN[testId][số câu].why (không nằm trong câu) → ghép lại để đo/chấm đúng thực tế người học thấy.
const sideExplain = (v, anc) => { const R = C.READ_EXPLAIN || {}; for (let k = anc.length - 1; k >= 0; k--) { const id = anc[k] && anc[k].id; if (id && R[id] && v.n != null && R[id][v.n]) return String(R[id][v.n].why || ''); } return ''; };
function walk(v, path, lvl, anc = []) {
  if (!v || typeof v !== 'object' || seen.has(v)) return; seen.add(v);
  if (Array.isArray(v)) { for (const x of v) walk(x, path, lvl, anc); return; }
  const level = String(v.level || v.cefr || lvl || '').toUpperCase() || '—';
  if (Array.isArray(v.options) && v.options.length >= 2 && (Number.isInteger(v.a) || Number.isInteger(v.answer))) {
    const g = G(path), a = Number.isInteger(v.a) ? v.a : v.answer, opts = v.options.map(String);
    g.n++; items.push({ group: path, level, q: String(v.q || v.text || ''), options: opts, a, explain: Array.isArray(v.explain) ? v.explain.join(' ') : String(v.explain || v.why || v.exp || sideExplain(v, anc)), id: v.id || v.n || '', ctx: contextOf(v, anc), unit: String((anc.find(x => typeof x.id === 'string' && x.id) || {}).id || '') }); // unit = chương/đề gần gốc nhất (bank-lint soi theo bài)
    g.pos[Math.min(a, 5)]++; ((g.posN ||= {})[opts.length] ||= new Array(opts.length).fill(0))[Math.min(a, opts.length - 1)]++; g.nOpt[opts.length] = (g.nOpt[opts.length] || 0) + 1;
    g.level[level] = (g.level[level] || 0) + 1; const kind = v.kind || v.type || '—'; g.kind[kind] = (g.kind[kind] || 0) + 1;
    const lens = opts.map(o => o.length), mx = Math.max(...lens);
    if (lens[a] === mx && lens.filter(l => l === mx).length === 1 && opts.length > 2 && mx - Math.max(...lens.filter((_, i) => i !== a)) >= 4) g.longestIsAnswer++;
    if (new Set(opts.map(norm)).size < opts.length) g.dupOpts++;
    if (opts.some(o => /all of the above|none of the above/i.test(o))) g.allAbove++;
    const k = norm((v.q || v.text || '') + '|' + opts.map(norm).sort().join('|')); if (String(v.q || v.text || '').trim().length >= 12 && opts.some(o => o.trim().length > 1)) g.q.set(k, (g.q.get(k) || 0) + 1);
    const ex = Array.isArray(v.explain) ? v.explain.join(' ') : v.explain || v.why || v.exp || sideExplain(v, anc);
    if (!String(ex).trim()) g.noExplain++;
    else {
      if (String(ex).length < 40) g.shortExplain++;
      const ans = norm(opts[a]); if (ans && ans.length > 1 && !norm(ex).includes(ans)) g.explainNotMention++;
      const lead = norm(ex).split(' ').slice(0, 4).join(' '); if (lead.split(' ').length === 4) g.lead.set(lead, (g.lead.get(lead) || 0) + 1);
      const key = norm(ex); g.expl.set(key, (g.expl.get(key) || 0) + 1);
    }
  }
  for (const [k, x] of Object.entries(v)) if (x && typeof x === 'object') walk(x, path, v.level || lvl, [...anc, v]);
}
for (const [name, val] of Object.entries(C)) {
  if (SKIP.has(name) || !val || typeof val !== 'object') continue;
  if (!Array.isArray(val) && !['TOEIC', 'TOEFL', 'TQH'].includes(name)) { const sub = Object.entries(val); if (sub.length && sub.every(([, x]) => x && typeof x === 'object')) { for (const [k, x] of sub) walk(x, `${name}.${k}`); continue; } }
  if (['TOEIC', 'TOEFL', 'TQH'].includes(name)) { for (const [k, x] of Object.entries(val)) walk(x, `${name}.${k}`); continue; }
  walk(val, name);
}
const out = {}, pc = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : 0);
for (const [name, g] of Object.entries(groups)) {
  const dupQ = [...g.q.values()].filter(x => x > 1).reduce((a, x) => a + x - 1, 0);
  const templated = [...g.lead.values()].filter(x => x >= 8).reduce((a, x) => a + x, 0);
  const dupExpl = [...g.expl.values()].filter(x => x > 1).reduce((a, x) => a + x - 1, 0);
  // lệch vị trí tính RIÊNG theo số phương án (câu 3 phương án không có ô D), rồi lấy trung bình theo số câu
  const posSkewPct = Object.values(g.posN || {}).reduce((t, c) => t + (Math.max(...c) - Math.min(...c)), 0);
  out[name] = { items: g.n, levels: g.level, kinds: g.kind, answerPos: g.pos.slice(0, 4).map(x => pc(x, g.n)), posSkew: pc(posSkewPct, g.n),
    noExplainPct: pc(g.noExplain, g.n), shortExplainPct: pc(g.shortExplain, g.n), explainNotMentionAnsPct: pc(g.explainNotMention, g.n),
    templatedExplainPct: pc(templated, g.n), duplicateExplainPct: pc(dupExpl, g.n), duplicateQuestionPct: pc(dupQ, g.n),
    longestIsAnswerPct: pc(g.longestIsAnswer, g.n), dupOptionPct: pc(g.dupOpts, g.n), allAbovePct: pc(g.allAbove, g.n) };
}
return { out, items };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
const { out } = auditBank(loadContent());
fs.mkdirSync('reports', { recursive: true }); fs.writeFileSync('reports/bank-audit.json', JSON.stringify(out, null, 1));
const tot = Object.values(out).reduce((a, x) => a + x.items, 0);
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 1));
else {
  console.log(`Kho trắc nghiệm đo được: ${tot} câu, ${Object.keys(out).length} nhóm\n`);
  console.log('nhóm | câu | lệch vị trí đ.án % | đ.án dài nhất % | không giải thích % | rập khuôn % | trùng lời giải % | trùng câu %');
  for (const [k, x] of Object.entries(out).sort((a, b) => b[1].items - a[1].items)) console.log([k, x.items, x.posSkew, x.longestIsAnswerPct, x.noExplainPct, x.templatedExplainPct, x.duplicateExplainPct, x.duplicateQuestionPct].join(' | '));
}
}
