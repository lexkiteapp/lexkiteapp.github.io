// Cổng dữ liệu "Âm khó của bạn theo tiếng mẹ đẻ" (content/pron/l1-hard/<l1>.json, Muse đợt 15; 15 nhóm × 10 âm): id âm ∈ web/cpack/pron/sounds.js, 3 cặp tối thiểu có IPA /…/,
// mẹo miệng đúng chữ viết của L1 + độ dài, lỗi thường gặp EN thuần, câu luyện 4–10 từ chứa từ của cặp, không trùng mẹo, không thương hiệu/URL.
import fs from 'node:fs';
const IDS = new Set([...fs.readFileSync('web/cpack/pron/sounds.js', 'utf8').matchAll(/\bid:\s*'([^']+)'/g)].map(m => m[1]));
const L1 = ['vi', 'ja', 'ko', 'zh', 'es', 'fr', 'pt', 'de', 'ar', 'th', 'hi', 'id', 'ru', 'tr', 'it'];
const SCRIPT = { ja: /[぀-ヿ一-鿿]/, ko: /[가-힯]/, zh: /[一-鿿]/, ar: /[؀-ۿ]/, th: /[฀-๿]/, hi: /[ऀ-ॿ]/, ru: /[Ѐ-ӿ]/ };
const VI = /[ăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, BAN = /(duolingo|babbel|busuu|memrise|chatgpt|gemini|claude|google|facebook|youtube|tiktok|\bhttps?:\/\/|www\.)/i;
const wc = s => (String(s).match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu) || []).length, cjk = l => ['ja', 'zh', 'th'].includes(l);
const errs = [], bad = (id, m) => errs.push(id + ': ' + m), tips = new Set(); let n = 0;
for (const l of L1) {
  const a = JSON.parse(fs.readFileSync(`content/pron/l1-hard/${l}.json`, 'utf8')).items, seen = new Set(); if (a.length !== 10) bad(l, 'cần 10 mục');
  for (const x of a) { n++; const at = l + ':' + x.id; if (x.l1 !== l || !IDS.has(x.id) || x.ipa !== '/' + x.id + '/' || seen.has(x.id)) bad(at, 'l1/id/ipa'); seen.add(x.id);
    if (!Array.isArray(x.pairs) || x.pairs.length !== 3) bad(at, '3 cặp'); else for (const p of x.pairs) { if (!/^[a-z' -]+$/.test(p.a + p.b) || p.a === p.b) bad(at, 'cặp ' + p.a + '/' + p.b); for (const k of ['ipa_a', 'ipa_b']) if (!/^\/[^\/\s]+\/$/.test(p[k] || '')) bad(at, k); }
    const t = x.tip_l1, tn = cjk(l) ? [...String(t).replace(/\s/g, '')].length : wc(t); if (!t || tn < (cjk(l) ? 15 : 8)) bad(at, 'tip_l1 quá ngắn/rỗng'); else {
      if (SCRIPT[l] && !SCRIPT[l].test(t)) bad(at, 'tip_l1 sai chữ viết'); if (l === 'vi' && !VI.test(t)) bad(at, 'tiếng Việt phải có dấu'); if (l !== 'vi' && VI.test(t)) bad(at, 'lẫn tiếng Việt');
      if (BAN.test(t) || tips.has(t.toLowerCase())) bad(at, 'tip cấm/trùng'); tips.add(t.toLowerCase()); }
    if (x.mouth_l1 != null) { const m = x.mouth_l1, mn = cjk(l) ? [...String(m).replace(/\s/g, '')].length : wc(m); // khẩu hình L1 (tùy chọn): đúng chữ viết, khác mẹo chung, ≤ 260 ký tự
      if (typeof m !== 'string' || mn < (cjk(l) ? 15 : 8) || m.length > 260 || m === t || BAN.test(m)) bad(at, 'mouth_l1 ngắn/dài/trùng/cấm');
      else { if (SCRIPT[l] && !SCRIPT[l].test(m)) bad(at, 'mouth_l1 sai chữ viết'); if (l === 'vi' && !VI.test(m)) bad(at, 'mouth_l1 vi phải có dấu'); if (l !== 'vi' && VI.test(m)) bad(at, 'mouth_l1 lẫn tiếng Việt'); } }
    if (!x.loi_en || wc(x.loi_en) < 5 || wc(x.loi_en) > 30 || /[^\x00-\x7f’‘“”–—]/.test(x.loi_en) || BAN.test(x.loi_en)) bad(at, 'loi_en');
    const ly = x.luyen_en, words = new Set((ly || '').toLowerCase().match(/[a-z']+/g) || []); if (!ly || wc(ly) < 4 || wc(ly) > 10 || !/[.!?]$/.test(ly) || /[^\x00-\x7f’‘“”]/.test(ly) || !x.pairs.some(p => words.has(p.a) || words.has(p.b))) bad(at, 'luyen_en'); }
}
if (errs.length) { console.error('✗ pron-l1-data: ' + errs.length + ' lỗi\n' + errs.slice(0, 20).join('\n')); process.exit(1); }
console.log(`✓ pron-l1-data: ${n} âm khó × 15 ngôn ngữ mẹ đẻ`);
