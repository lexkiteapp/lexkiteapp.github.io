#!/usr/bin/env node
// Nạp gói Muse "đồng nghĩa bù" (MUSE-CHU_dong-nghia-bu-N: TRA-VE/syn-N.json = {items:[{k:"từ#loại", syn:[…]}]}) vào content/lexicon/syn.json { "từ#loại": "a|b" }.
// CHỈ ô trống: khoá phải có trong kho (loadAllPlus), ô syn của dòng kho còn rỗng và syn.json chưa có khoá đó → chỉ tăng, không ghi đè. Mục syn:[] (Muse để trống) bỏ qua.
// Luật mỗi từ: chữ thường tiếng Anh, ≤ 2 từ, 1–4 từ, không lặp, không phải từ gốc/biến thể của từ gốc (cùng máy kiểm trong gói). Chèn theo DÒNG, giữ thứ tự khoá (diff nhỏ).
//   node scripts/muse/ingest-syn.mjs <gói|tệp>... [--write]     Sau --write: node scripts/lexicon/kho-thieu.mjs --write (hạ sàn).
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const SYN = 'content/lexicon/syn.json';
const stem = s => s.replace(/(ing|ed|es|s|e|d)$/, '');
/** Thuần: kiểm danh sách đồng nghĩa của từ#loại k → danh sách lỗi (rỗng = đạt). */
export function checkSyn(k, s) {
  const e = [], w = String(k).split('#')[0].toLowerCase();
  if (!Array.isArray(s)) return ['syn phải là mảng']; if (!s.length) return [];
  if (s.length > 4) e.push('> 4 từ'); if (new Set(s).size !== s.length) e.push('lặp từ');
  for (const t of s) { if (typeof t !== 'string' || !/^[a-z][a-z' -]*$/.test(t)) { e.push(`"${t}" không phải chữ thường tiếng Anh`); continue; } if (t.split(' ').length > 2) e.push(`"${t}" > 2 từ`); if (t === w || stem(t) === stem(w)) e.push(`"${t}" trùng/biến thể của từ gốc`); }
  return e;
}
const KEY = /^\s*("(?:[^"\\]|\\.)*"):/, one = (k, v) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`;
/** Chèn theo dòng vào tệp {"k": "v", …} đã xếp theo khoá (mã ký tự). */
export function insertSorted(text, add) {
  const L = text.split('\n'), a = L.indexOf('{'), z = L.lastIndexOf('}'), body = L.slice(a + 1, z).filter(Boolean).map(l => l.replace(/,$/, ''));
  for (const [k, v] of Object.entries(add)) body.push(one(k, v));
  body.sort((x, y) => { const kx = JSON.parse(KEY.exec(x)[1]), ky = JSON.parse(KEY.exec(y)[1]); return kx < ky ? -1 : kx > ky ? 1 : 0; });
  return [...L.slice(0, a + 1), ...body.map((l, i) => l + (i < body.length - 1 ? ',' : '')), ...L.slice(z)].join('\n');
}
const walk = p => fs.statSync(p).isDirectory() ? fs.readdirSync(p).sort().flatMap(n => walk(path.join(p, n))) : /^syn-.*\.json$/.test(path.basename(p)) ? [p] : [];
export async function run(argv) {
  const W = argv.includes('--write'), src = argv.filter(x => !x.startsWith('--'));
  if (!src.length) throw new Error('Dùng: ingest-syn.mjs <gói|tệp>... [--write]');
  const { loadAllPlus, key } = await import('../lexicon/lib.mjs'); const rows = new Map(); for (const e of await loadAllPlus()) { const k = key(e.row); if (!rows.has(k)) rows.set(k, e.row); }
  const have = JSON.parse(fs.readFileSync(SYN, 'utf8')), add = {}, rep = { items: 0, empty: 0, added: 0, haveSyn: 0, noKey: [], bad: [], dup: 0 };
  for (const f of src.flatMap(walk)) for (const it of JSON.parse(fs.readFileSync(f, 'utf8')).items || []) {
    rep.items++; const k = it.k, r = rows.get(k);
    if (!r) { rep.noKey.push(k); continue; } if (!Array.isArray(it.syn) || !it.syn.length) { rep.empty++; continue; }
    const er = checkSyn(k, it.syn); if (er.length) { rep.bad.push(k + ': ' + er.join('; ')); continue; }
    if (have[k] || String(r[7] || '').trim()) { rep.haveSyn++; continue; } if (add[k]) { rep.dup++; continue; }
    add[k] = it.syn.join('|'); rep.added++;
  }
  console.log(JSON.stringify({ ...rep, noKey: rep.noKey.length, noKeyEx: rep.noKey.slice(0, 5), bad: rep.bad.length, badEx: rep.bad.slice(0, 8) }));
  if (W && rep.added) fs.writeFileSync(SYN, insertSorted(fs.readFileSync(SYN, 'utf8'), add));
  return 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run(process.argv.slice(2)).then(c => process.exit(c), e => { console.error('✗ ' + e.message); process.exit(2); });
