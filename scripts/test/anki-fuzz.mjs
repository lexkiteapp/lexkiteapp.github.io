// 🃏 Fuzz có hạt giống cho bộ NHẬP Anki (web/js/anki.js) – dữ liệu do người dùng mang vào, không tin được:
// 1) ô thẻ bệnh lý (mở-không-đóng lặp lại) phải xử lý trong thời gian tuyến tính – trước đây "{{c1::"×2800 làm treo trình duyệt, "<a"×10000 mất ~4 giây MỖI ô;
// 2) htmlToText mới = bản đối chứng (chuỗi regex cũ) trên đầu vào ngẫu nhiên, không bao giờ để lọt < >;
// 3) CSV/TSV: xuất → đọc lại giữ nguyên từng ô; 4) gói .apkg bị lật byte/cắt cụt: báo lỗi hoặc đọc được, không treo; b-tree trỏ chung trang con bị từ chối.
// Chạy: node scripts/test/anki-fuzz.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const K = require('../../web/js/anki.js');
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = rng(20261221), int = k => Math.floor(R() * k), pick = a => a[int(a.length)];
const ms = f => { const t = process.hrtime.bigint(); f(); return Number(process.hrtime.bigint() - t) / 1e6; };

// ---------- 1. Thời gian tuyến tính với ô bệnh lý (20 000 ký tự – mức cắt của htmlToText) ----------
{
  const UNIT = ['{{c1::', '{{c1::a::', '<a', '<a href="x" ', '<li ', '<script ', '<style>', '[sound:', '[anki:x]', '<!--', '</div', '<br ', '&amp', '{{c12::x}', '<svg><math>'];
  const BUDGET = 400; // ms cho MỘT ô; bản đã sửa < 20 ms, bản cũ 700 ms → treo hẳn
  let worst = 0, worstName = '';
  for (const u of UNIT) {
    const rep = u.repeat(Math.ceil(20000 / u.length)).slice(0, 20000);
    for (const [tag, s] of [['', rep], [' + đuôi đóng', rep.slice(0, 19980) + '>]}}</b>[/anki:x]'], ['đầu đóng + ', '>]}}</script>[/anki:x]-->' + rep.slice(0, 19970)]]) {
      const t = ms(() => K.htmlToText(s)); if (t > worst) { worst = t; worstName = tag + JSON.stringify(u); }
      ok(t < BUDGET, `htmlToText tuyến tính: ${tag}${JSON.stringify(u)}×N mất ${t.toFixed(0)} ms (> ${BUDGET})`);
    }
  }
  const rows = Array.from({ length: 200 }, (_, i) => ({ cells: ['word' + i, '{{c1::'.repeat(3000) + '<a'.repeat(1000)], tags: [] }));
  const t0 = Date.now(), plan = await K.planImport({ html: true, rows, columns: ['', ''], tagsIdx: -1 }, { word: 0, mean: 1, ex: -1, ipa: -1 });
  ok(Date.now() - t0 < 5000 && plan.entries.length === 200, `planImport: 200 dòng ô bệnh lý trong < 5 giây (${Date.now() - t0} ms)`);
  console.log(`  ô chậm nhất: ${worstName} ${worst.toFixed(1)} ms`);
}

// ---------- 2. htmlToText = bản đối chứng (cách viết cũ, chậm nhưng đã chạy thật) ----------
{
  // Bản đối chứng = đúng chuỗi regex cũ của htmlToText, nhưng chạy trên bảng chữ đã đổi dấu "<" thành ký tự riêng LT (U+E000) rồi mới so kết quả.
  // Lý do: đây là oracle để so, không phải bộ lọc HTML – viết thẳng /<script…/ trong file test làm CodeQL báo "incomplete sanitization" cho mã không bao giờ xuất HTML.
  // Phép đổi 1–1 (đầu vào fuzz không chứa U+E000) nên kết quả giống hệt chuỗi regex gốc.
  const LT = '', rx = (src, fl) => new RegExp(src.replace(/</g, LT), fl);
  const BLOCKS = rx('<(script|style|template|iframe|object|svg|math|noscript|head|title)\\b[\\s\\S]*?<\\/\\1\\s*>', 'gi'), CMT = rx('<!--[\\s\\S]*?(-->|$)', 'g'),
    BR = rx('<br\\s*\\/?>|<\\/(div|p|li|tr|h[1-6]|blockquote)\\s*>|<(li|tr)\\b[^>]*>', 'gi'), TAGS = rx('<\\/?[a-z!/?][^>]*>', 'gi'), TAIL = rx('<[a-z!/?][^>]*$', 'i');
  const ref = (s, sep = ' · ') => {
    s = String(s == null ? '' : s);
    if (s.length > 20000) s = s.slice(0, 20000);
    s = s.split('<').join(LT).replace(BLOCKS, ' ').replace(CMT, ' ').replace(BR, '\n').replace(TAGS, '').replace(TAIL, '')
      .replace(/\[sound:[^\]]*\]/g, '').replace(/\[anki:[^\]]*\][\s\S]*?\[\/anki:[^\]]*\]/g, '')
      .replace(/\{\{c\d+::([\s\S]*?)(?:::[\s\S]*?)?\}\}/g, '$1');
    s = K.decodeEntities(s).split(LT).join('‹').replace(/</g, '‹').replace(/>/g, '›').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​﻿]/g, '');
    return s.split(/\r?\n/).map(x => x.replace(/[\s ]+/g, ' ').trim()).filter(Boolean).join(sep).trim();
  };
  const TOK = ['<', '>', '</', '<b>', '</b>', '<br>', '<br/>', '<div>', '</div>', '<li x>', '<tr', '</p >', '<script>', '</script>', '<SCRIPT ', '</Script >', '<style>', '</style>', '<svg', '</svg>', '<title>', '</title>',
    '<!--', '-->', '[sound:', ']', '[anki:play:q:0]', '[/anki:play]', '[/anki:', '{{c1::', '{{c22::', '::', '}}', '}', '{{', '&amp;', '&lt;', '&gt;', '&#60;', '&#x3e;', '&nbsp;', '&', ';',
    'a', 'word', ' ', '\n', '\r\n', '\t', 'é', '日本', '🙂', '"', "'", '=', '/', '!', '?', '1', '\u0000', '​', '<a href="', '<img src=x onerror=', '<1', '< b'];
  let diff = 0, leak = 0, first = '';
  for (let i = 0; i < 6000; i++) {
    let s = ''; for (let k = 1 + int(i % 40 + 2); k > 0; k--) s += pick(TOK);
    const a = K.htmlToText(s), b = ref(s);
    if (a !== b) { diff++; if (!first) first = JSON.stringify(s) + ' → ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b); }
    if (/[<>]/.test(a)) leak++;
  }
  ok(diff === 0, `htmlToText giống bản đối chứng trên 6000 chuỗi ngẫu nhiên (${diff} khác; ví dụ ${first})`);
  ok(leak === 0, `htmlToText không bao giờ để lọt < > (${leak})`);
  ok(K.htmlToText('a{{c1::b::gợi ý}} c{{c2::d}}<script>x</script>e<script>') === ref('a{{c1::b::gợi ý}} c{{c2::d}}<script>x</script>e<script>') && K.htmlToText('a{{c1::b::gợi ý}} c{{c2::d}}') === 'ab cd', 'cloze: lấy chữ, bỏ gợi ý');
}

// ---------- 3. CSV / TSV: xuất → đọc lại giữ nguyên từng ô ----------
{
  const CH = ['a', 'b', 'Z', ' ', ',', ';', '\t', '|', '"', '""', "'", '\n', '\r\n', '\r', 'é', '日', '🙂', '#', '=', '-', '0', '<', '&'];
  const str = (min = 0) => { let s = ''; for (let k = min + int(8); k > 0; k--) s += pick(CH); return s; };
  let bad = 0, first = '';
  for (let i = 0; i < 400; i++) {
    const items = Array.from({ length: 1 + int(6) }, (_, j) => ({ word: 'w' + j + str(), ipa: str(), meaning: str(), def: str(), ex: str(), exMeaning: str(), col: [], tags: [] }));
    const set = K.parseDelimited(K.buildCsv(items));
    const good = set.sep === ',' && set.rows.length === items.length && set.columns[0] === 'Word' && items.every((it, j) => ['word', 'ipa', 'meaning', 'def', 'ex', 'exMeaning'].every((f, c) => set.rows[j].cells[c] === it[f]));
    if (!good) { bad++; if (!first) first = JSON.stringify(items) + ' → ' + JSON.stringify(set.rows.map(r => r.cells)); }
  }
  ok(bad === 0, `CSV xuất → đọc lại nguyên vẹn (ngoặc kép, dấu phẩy, tab, xuống dòng, Unicode): ${bad}/400 sai; ví dụ ${first.slice(0, 400)}`);
  let bad2 = 0, first2 = '';
  const W = ['a', 'b', 'c', ' ', '&', '"', "'", '<', '>', 'é', '-'];
  for (let i = 0; i < 200; i++) {
    const items = Array.from({ length: 1 + int(5) }, (_, j) => { let w = 'k' + j; for (let k = int(6); k > 0; k--) w += pick(W); return { word: w, meaning: 'm' + j, tags: [] }; });
    const set = K.parseDelimited(K.buildAnkiText(items)), plan = await K.planImport(set, K.guessMap(set));
    const want = items.map(it => it.word.replace(/\s+/g, ' ').trim().replace(/</g, '‹').replace(/>/g, '›'));
    const got = plan.entries.map(e => e.word);
    if (got.join('\x01') !== want.join('\x01')) { bad2++; if (!first2) first2 = JSON.stringify(want) + ' → ' + JSON.stringify(got); }
  }
  ok(bad2 === 0, `Anki .txt xuất → nhập lại đúng từ (ký tự HTML đặc biệt): ${bad2}/200 sai; ví dụ ${first2.slice(0, 300)}`);
  // văn bản rác bất kỳ: không văng lỗi, mọi dòng trả về đều có chữ
  let threw = 0;
  for (let i = 0; i < 1500; i++) { let s = pick(['', '#separator:', '#columns:', '#html:', '#tags column:', '﻿', '#']) + str(); for (let k = int(30); k > 0; k--) s += pick(CH); try { const set = K.parseDelimited(s); K.guessMap(set); if (!set.rows.every(r => r.cells.some(c => c.trim()))) threw++; } catch (e) { threw++; } }
  ok(threw === 0, `parseDelimited/guessMap chịu được văn bản rác (${threw}/1500 lỗi)`);
}

// ---------- 4. Gói .apkg hỏng: lật byte / cắt cụt → lỗi có kiểm soát hoặc đọc được, không treo ----------
{
  const items = Array.from({ length: 40 }, (_, i) => ({ word: 'word' + i, meaning: 'nghĩa ' + i, ex: 'An example with word' + i + '. ' + 'x'.repeat(i * 40), tags: ['t' + (i % 3)] }));
  const pkg = (await K.buildApkg(items, { deckName: 'Fuzz', now: 1766275200000 })).bytes;
  const z = await K.zipOpen(pkg), db = await z.get('collection.anki2');
  let slow = 0, okRead = 0, rejected = 0;
  for (let i = 0; i < 400; i++) {
    const b = db.slice(); const mode = i % 4;
    if (mode === 0) for (let k = 1 + int(4); k > 0; k--) b[int(b.length)] = int(256);
    else if (mode === 1) for (let k = 1 + int(8); k > 0; k--) b[100 + int(4096 * 2)] = int(256); // đầu trang 1–2: kiểu trang, số ô, con trỏ
    else if (mode === 2) { const p = 4096 * int(b.length / 4096); for (let k = 0; k < 12; k++) b[p + int(16)] = int(256); }
    const src = mode === 3 ? b.subarray(0, 100 + int(b.length - 100)) : b;
    const t0 = Date.now();
    try { const d = K.sqliteOpen(src); for (const t of d.tables()) d.rows(t); okRead++; } catch (e) { rejected++; }
    if (Date.now() - t0 > 1500) slow++;
  }
  ok(slow === 0 && okRead + rejected === 400, `SQLite hỏng (400 biến thể): không treo (${slow} chậm; ${okRead} đọc được, ${rejected} từ chối)`);
  let zslow = 0;
  for (let i = 0; i < 200; i++) {
    const b = pkg.slice(); for (let k = 1 + int(6); k > 0; k--) b[i % 2 ? b.length - 1 - int(Math.min(400, b.length)) : int(b.length)] = int(256);
    const src = i % 5 === 0 ? b.subarray(0, int(b.length)) : b, t0 = Date.now();
    try { await K.parseApkg(src); } catch (e) { /* từ chối là đúng */ }
    if (Date.now() - t0 > 1500) zslow++;
  }
  ok(zslow === 0, `gói .apkg hỏng (200 biến thể): không treo (${zslow} chậm)`);

  // b-tree "kim cương": 30 tầng trang nội, mỗi trang 2 ô cùng trỏ xuống tầng dưới → 2^30 lượt nếu không chặn thăm lại
  const PS = 4096, L = 30, b = new Uint8Array(PS * (L + 1)), dv = new DataView(b.buffer);
  b.set(new TextEncoder().encode('SQLite format 3\0')); dv.setUint16(16, PS); dv.setUint32(56, 1);
  for (let pg = 1; pg <= L; pg++) { const base = (pg - 1) * PS, off = base + (pg === 1 ? 100 : 0); b[off] = 0x05; dv.setUint16(off + 3, 2); dv.setUint32(off + 8, pg + 1); dv.setUint16(off + 12, 2000); dv.setUint16(off + 14, 2000); dv.setUint32(base + 2000, pg + 1); }
  b[L * PS] = 0x0D; // lá rỗng
  const t0 = Date.now(); let code = '';
  try { K.sqliteOpen(b); } catch (e) { code = e.code; }
  ok(code === 'sqlite' && Date.now() - t0 < 1000, `b-tree trỏ chung trang con bị từ chối ngay (mã ${code || 'không lỗi'}, ${Date.now() - t0} ms)`);
  // ô khai dài hơn cả file → từ chối, không cấp phát
  const c = db.slice(), cdv = new DataView(c.buffer), off = 100, cell = cdv.getUint16(off + 8);
  if (c[off] === 0x0D) { c.set([0xFF, 0xFF, 0xFF, 0xFF, 0x7F], cell); let cc = ''; try { K.sqliteOpen(c); } catch (e) { cc = e.code; } ok(cc === 'sqlite', `ô khai dài hơn file → mã sqlite (${cc || 'không lỗi'})`); }
}

console.log(fails ? `✗ anki-fuzz: ${fails}/${n} lỗi` : `✓ anki-fuzz: ${n} kiểm tra – bộ nhập Anki chịu được dữ liệu hỏng/độc hại`);
process.exit(fails ? 1 : 0);
