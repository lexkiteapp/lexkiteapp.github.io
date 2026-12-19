// Engine chung đọc hiểu đoạn văn THẬT giấy phép mở (japanese-reading.md, korean-reading.md): MỘT bộ luật 1–8 cho mọi tl, mọi thứ riêng ngôn ngữ ở cấu hình T
// (exam-ja-reading.mjs = JLPT 読解, exam-ko-reading.mjs = TOPIK II 읽기) – không nhánh `if (tl)`. Đoạn văn KHÔNG do AI viết; AI chỉ soạn câu hỏi/lựa chọn/evidence/why.
// T: { tl, exam, D, OUT, cmd, G, file (regex tên lô → [, cấp, lô]), dkRe (tên gói dk), LEN, NQ, KIND { kind: [regex url, giấy phép, cần rev] }, lint, BAN?, sent (regex tách câu),
//      notes (regex đọc của chú thích; null = không cho notes), vocab() → Map từ → cấp, over(cấp từ, cấp lô), seg 'chars'|'eojeol', level?(text, notes, lv, bad), leak?() + leakMsg,
//      cred { title, intro, line(src), shown(src) }, write(api) }
import fs from 'node:fs';
import { existsAny, readText } from '../lib/gz.mjs';

export const L15 = ['en', 'vi', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'];
const str = s => typeof s === 'string' && s.trim().length > 0;
export const nfc = s => String(s).normalize('NFC');
export const nk = s => String(s).normalize('NFKC').replace(/\s+/g, '');
const grams = s => { const t = nk(s), g = new Set(); for (let i = 0; i + 5 <= t.length; i++) g.add(t.slice(i, i + 5)); return g; };
const jac = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / ((a.size + b.size - n) || 1); };

function whyErr(why, ans, all) {
  if (!why || !str(why.en) || !str(why.vi)) return 'thiếu why en+vi';
  const keys = Object.keys(why);
  if ((all || keys.some(k => k !== 'en' && k !== 'vi')) && !L15.every(l => str(why[l]))) return 'why phải đủ 15 ngôn ngữ';
  if (keys.some(k => !L15.includes(k) || !str(why[k]) || why[k].length > 300)) return 'why: khoá lạ, rỗng hoặc > 300 ký tự';
  const bad = keys.find(k => !why[k].trim().startsWith(`(${ans + 1})`)); if (bad) return `why[${bad}] phải mở đầu bằng nhãn đáp án đúng (${ans + 1})`;
  return '';
}

export function reading(T) {
  const { D, OUT } = T, CRED = D + 'CREDITS.md', fileRe = T.file;
  const names = () => (fs.existsSync(D) ? fs.readdirSync(D).filter(f => f.endsWith('.json') && fileRe.test(f.slice(0, -5))).map(f => f.slice(0, -5)).sort() : []);
  const load = () => Object.fromEntries(names().map(n => [n, JSON.parse(fs.readFileSync(`${D}${n}.json`, 'utf8'))]));
  const srcOf = pid => { const f = `${D}src/${pid}.txt`; return existsAny(f) ? nfc(readText(f)) : null; };
  // câu của đoạn trích: tách theo dòng rồi theo dấu hết câu – mỗi câu phải là chuỗi con của nguồn đã lưu (chỉ cắt, không viết lại)
  const units = text => nfc(text).split('\n').flatMap(l => l.split(T.sent)).map(s => s.trim()).filter(Boolean);

  let VT = null;
  const vocab = () => VT || (VT = (() => { const m = T.vocab(); return { m, max: Math.max(...[...m.keys()].map(w => w.length)) }; })());
  // tỉ lệ token vượt cấp: khớp dài nhất trên kho từ (chars: chuỗi bỏ khoảng trắng; eojeol: đầu mỗi 어절, tiểu từ/đuôi dính sau); không khớp thì bỏ qua; phần thuộc notes không tính
  function overRate(text, lv, notes = []) {
    const { m, max } = vocab(); let tok = 0, over = 0;
    const scan = t => {
      for (let i = 0; i < t.length;) {
        const nw = notes.find(x => x && str(x.w) && t.startsWith(x.w, i)); if (nw) { i += nw.w.length; continue; }
        let k = Math.min(max, t.length - i); for (; k > 0 && !m.has(t.slice(i, i + k)); k--);
        if (!k) { if (T.seg === 'eojeol') return; i++; continue; }
        tok++; if (T.over(m.get(t.slice(i, i + k)), lv)) over++; i += k;
        if (T.seg === 'eojeol') return;
      }
    };
    if (T.seg === 'eojeol') for (const w of nfc(text).split(/\s+/)) scan(w.replace(/^[^\p{L}]+/u, ''));
    else scan(nfc(text).replace(/\s+/g, ''));
    return { tok, over, rate: tok ? over / tok : 0 };
  }

  function srcErr(s, year) {
    const K = T.KIND;
    if (!s || !K[s.kind]) return `src.kind phải là ${Object.keys(K).join('|')}`;
    for (const k of ['work', 'url', 'license', 'date', 'edit']) if (!str(s[k])) return `src thiếu ${k}`;
    const [re, lic, rev] = K[s.kind];
    if (!re.test(s.url)) return 'src.url sai miền cho ' + s.kind;
    if (!lic.includes(s.license)) return `src.license "${s.license}" không hợp với ${s.kind}`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date)) return 'src.date phải là ngày ISO';
    if (s.license === 'public-domain' && (!str(s.author) || !Number.isInteger(s.died) || s.died > year - 71)) return `${s.kind}: cần author + died ≤ năm hiện tại − 71`;
    if (rev && (!Number.isInteger(s.rev) || !s.url.includes(`oldid=${s.rev}`))) return 'wiki: cần rev (oldid) và url chứa oldid';
    return '';
  }

  function check(all = load(), { allLangs = false, src = srcOf, year = new Date().getFullYear(), credits: cr = null } = {}) {
    const e = [], pids = new Set(), ids = new Set(), qs = new Set(), lint = T.lint || [], texts = [], per = {};
    const leak = T.leak ? T.leak() : [];
    for (const [name, B] of Object.entries(all)) {
      const m = name.match(fileRe), bad = (id, t) => e.push(`${name} ${id}: ${t}`);
      if (!m || !B || B.v !== 1 || B.exam !== T.exam || B.lv !== m[1] || B.batch !== +m[2] || !['draft', 'reviewed'].includes(B.status) || !Array.isArray(B.passages) || !B.passages.length) { bad('', 'đầu tệp sai (v/exam/lv/batch/status/passages)'); continue; }
      const lv = B.lv, P = per[lv] = per[lv] || { pos: [0, 0, 0, 0], longest: 0, n: 0, tok: 0, over: 0 }, bid = new Set();
      for (const p of B.passages) {
        const pid = p.pid || '?', bp = t => bad(pid, t);
        if (!str(p.pid) || !/^[a-z0-9-]+$/.test(p.pid) || pids.has(p.pid)) bp('pid thiếu/sai/trùng'); pids.add(p.pid);
        if (!T.NQ[p.type] || !T.LEN[p.type][lv]) { bp(`type "${p.type}" không có ở ${lv}`); continue; }
        if (!str(p.text)) { bp('thiếu text'); continue; }
        const text = nfc(p.text), notes = p.notes || [];
        // 6. độ dài theo cấp × dạng
        const [lo, hi] = T.LEN[p.type][lv], partsAB = p.type === 'compare' ? text.split(/^[AB]\n/m).slice(1) : [text];
        if (p.type === 'compare' && (!/^A\n/.test(text) || partsAB.length !== 2)) bp('compare: text phải là "A\\n…\\nB\\n…"');
        for (const x of partsAB) { const n = x.replace(/\s/g, '').length; if (n < lo || n > hi) bp(`độ dài ${n} ngoài ${lo}–${hi} (${p.type} ${lv})`); }
        // 8. lint + danh sách cấm (từng dòng; dòng A/B của compare bỏ qua)
        for (const l of text.split('\n').filter(l => !/^[AB]$/.test(l))) { if (!l || lint.some(re => re.test(l)) || (T.BAN && T.BAN.test(l))) bp(`vi phạm lint TL_RULES.${T.tl} / BAN: ` + l.slice(0, 20)); }
        // 5. notes + cấp chữ (hook theo tl) + tỉ lệ từ vượt cấp
        const nOk = Array.isArray(notes) && (T.notes ? notes.length <= 3 && notes.every(x => x && str(x.w) && T.notes.test(x.r || '') && text.includes(x.w) && (x.gl === undefined || str(x.gl))) : !notes.length);
        if (!nOk) bp(T.notes ? 'notes sai (≤ 3 mục {w trong text, r kana, gl?})' : `notes không dùng cho ${T.tl}`);
        if (T.level) T.level(text, Array.isArray(notes) ? notes : [], lv, bp);
        const o = overRate(text, lv, Array.isArray(notes) ? notes : []); P.tok += o.tok; P.over += o.over;
        if (o.rate > 0.05) bp(`từ vượt cấp ${(o.rate * 100).toFixed(1)}% > 5%`);
        // 8. nguồn: src đủ trường + mỗi câu là chuỗi con của nguồn đã lưu
        const se = srcErr(p.src, year); if (se) bp(se);
        const raw = src(p.pid); if (raw == null) bp(`thiếu ${D}src/${p.pid}.txt`);
        else { const miss = units(text).filter(u => !/^[AB]$/.test(u) && !raw.includes(u)); if (miss.length) bp('câu không có nguyên văn trong nguồn: ' + miss[0].slice(0, 24)); }
        // 7. không trùng: đoạn khác (chuẩn hoá / Jaccard 5-gram), câu của bộ đề cũ cùng tl (lộ đáp án chéo)
        const g = grams(text), key = nk(text);
        for (const t of texts) if (t.key === key || jac(g, t.g) >= 0.6) bp('đoạn trùng/gần trùng với ' + t.pid);
        texts.push({ pid: p.pid, key, g });
        if (leak.some(s => s.length >= 6 && key.includes(s))) bp(T.leakMsg);
        const I = Array.isArray(p.items) ? p.items : [];
        if (I.length < T.NQ[p.type][0] || I.length > T.NQ[p.type][1]) bp(`cần ${T.NQ[p.type].join('–')} câu cho ${p.type}`);
        I.forEach((it, k) => {
          const id = it.id || '?', bi = t => bad(id, t);
          if (it.id !== `${T.tl}-${lv}-${B.batch}-${p.pid}-${k + 1}` || ids.has(it.id)) bi(`id sai mẫu ${T.tl}-<cấp>-<lô>-<pid>-<n> hoặc trùng`); ids.add(it.id); bid.add(it.id);
          if (it.section !== 'read' || it.type !== p.type || !str(it.q)) bi('cần section "read", type = dạng đoạn, q');
          if ('passage' in it) bi('không lặp passage trong câu');
          const qk = nk(it.q) + '|' + key; if (qs.has(qk)) bi('câu hỏi trùng'); qs.add(qk);
          if (!str(it.evidence) || !text.includes(nfc(it.evidence))) bi('evidence không phải chuỗi con của text');
          const op = it.options;
          if (!Array.isArray(op) || op.length !== 4 || !op.every(str) || new Set(op.map(nk)).size !== 4) { bi('cần 4 lựa chọn khác nhau'); return; }
          if (![0, 1, 2, 3].includes(it.answer)) { bi('answer phải 0–3'); return; }
          P.pos[it.answer]++; P.n++;
          if (op.every((x, i) => i === it.answer || x.length < op[it.answer].length)) P.longest++;
          const w = whyErr(it.why, it.answer, allLangs); if (w) bi(w);
        });
      }
      if (B.status === 'reviewed') {
        const r = B.review || {}, need = Math.max(1, Math.ceil(bid.size * 0.1));
        if (!Array.isArray(r.ids) || new Set(r.ids).size < need || r.ids.some(x => !bid.has(x)) || !str(r.by) || !/^\d{4}-\d{2}-\d{2}$/.test(r.date || '')) bad('review', `lô reviewed cần review.ids ≥ ${need} câu của lô + by + date`);
      }
    }
    for (const [lv, P] of Object.entries(per)) {
      if (P.n >= 12 && P.pos.some(x => x < P.n * 0.15 || x > P.n * 0.35)) e.push(`${lv}: vị trí đáp án lệch ${P.pos.join('/')} (mỗi vị trí 15–35%)`);
      if (P.longest > P.n * 0.4) e.push(`${lv}: đáp án dài nhất ${P.longest}/${P.n} > 40%`);
    }
    const want = credits(all); if ((cr ?? (fs.existsSync(CRED) ? fs.readFileSync(CRED, 'utf8') : '')) !== want) e.push(`${CRED} cũ – chạy: ${T.cmd} --write`);
    return e;
  }

  // số đo cho --check (in ra) và content-score: số đoạn reviewed + tỉ lệ token vượt cấp theo cấp
  function stats(all = load()) {
    const o = {};
    for (const B of Object.values(all)) {
      const s = o[B.lv] = o[B.lv] || { passages: 0, reviewed: 0, items: 0, tok: 0, over: 0 };
      for (const p of B.passages || []) { s.passages++; if (B.status === 'reviewed') s.reviewed++; s.items += (p.items || []).length; const r = overRate(p.text || '', B.lv, p.notes || []); s.tok += r.tok; s.over += r.over; }
    }
    return o;
  }
  const reviewedCount = () => Object.values(stats()).reduce((a, s) => a + s.reviewed, 0);

  function credits(all = load()) {
    const rows = [];
    for (const B of Object.values(all)) for (const p of B.passages || []) if (p.src) rows.push(`| ${p.pid} | ${B.lv} | ${p.src.work} | ${T.cred.line(p.src)} | ${p.src.url} | ${p.src.date} | ${p.src.edit} |`);
    return `# ${T.cred.title}\n\n${T.cred.intro} Sinh bởi \`${T.cmd} --write\`.\n\n| Đoạn | Cấp | Tác phẩm / bài | Nguồn, giấy phép | URL | Ngày lấy | Sửa đổi |\n|---|---|---|---|---|---|---|\n` + rows.sort().join('\n') + '\n';
  }

  // Gói (chỉ lô reviewed): <G>.dk[<cấp>] = { e: [[pid, type, text, notes, [[q, options, answer, id], …]], …], cr: { pid: ghi công } }; lời giải → khoá dkwhy của x-ui-<ngôn ngữ>.js; cờ dk: 1 vào x-<cấp>.js
  function pack(all = load()) {
    const by = {}, why = Object.fromEntries(L15.map(l => [l, {}]));
    for (const B of Object.values(all).filter(b => b.status === 'reviewed').sort((a, b) => a.batch - b.batch)) {
      const d = by[B.lv] = by[B.lv] || { e: [], cr: {} };
      for (const p of B.passages) {
        d.e.push([p.pid, p.type, p.text, p.notes || [], p.items.map(i => [i.q, i.options, i.answer, i.id])]);
        d.cr[p.pid] = T.cred.shown(p.src, p.text);
        for (const i of p.items) for (const l of L15) why[l][i.id] = i.why[l] || i.why.en;
      }
    }
    const files = {}, lv = {};
    for (const [l, d] of Object.entries(by)) { files[`x-${l}-dk.js`] = `self.${T.G}=self.${T.G}||{};(${T.G}.dk=${T.G}.dk||{})[${JSON.stringify(l)}]=${JSON.stringify(d)};\n`; lv[l] = { dk: 1 }; }
    return { files, lv, ui: Object.keys(by).length ? Object.fromEntries(L15.map(l => [l, { dkwhy: why[l] }])) : {} };
  }
  const orphans = () => (fs.existsSync(OUT) ? fs.readdirSync(OUT).filter(f => T.dkRe.test(f) && !pack().files[f]) : []);
  const stale = () => {
    const { files, ui } = pack(), e = Object.entries(files).filter(([f, s]) => !fs.existsSync(OUT + f) || fs.readFileSync(OUT + f, 'utf8') !== s).map(([f]) => `${OUT}${f} cũ`);
    for (const f of orphans()) e.push(`${OUT}${f} mồ côi`);
    for (const [l, o] of Object.entries(ui)) { const f = `${OUT}x-ui-${l}.js`; if (!fs.existsSync(f) || !fs.readFileSync(f, 'utf8').includes(`"dkwhy":${JSON.stringify(o.dkwhy)}`)) e.push(`${f} thiếu dkwhy mới`); }
    return e.map(x => `${x} – chạy: ${T.cmd} --write`);
  };

  const api = { D, OUT, CRED, LEN: T.LEN, NQ: T.NQ, names, load, srcOf, units, overRate, check, stats, reviewedCount, credits, pack, stale, orphans };
  // CLI (gọi từ tệp cấu hình khi chạy trực tiếp): --write ghi CREDITS.md + gói (T.write: qua engine đóng gói của tl), --check [--all-langs] in số đo
  api.cli = argv => {
    if (argv.includes('--write')) { fs.writeFileSync(CRED, credits()); T.write(api); }
    if (argv.includes('--check')) {
      const e = check(load(), { allLangs: argv.includes('--all-langs') }); if (!e.length) e.push(...stale());
      if (e.length) { console.error(e.map(x => '✗ ' + x).join('\n')); process.exit(1); }
      const st = stats();
      console.log(`✓ ${T.cmd.split('/').pop().replace(/\.mjs$/, '')}: ${names().length} lô đạt · ` + (Object.entries(st).map(([l, s]) => `${l}: ${s.passages} đoạn (${s.reviewed} reviewed), ${s.items} câu, từ vượt cấp ${s.tok ? (s.over / s.tok * 100).toFixed(1) : 0}% (${s.over}/${s.tok})`).join(' · ') || 'chưa có đoạn'));
    }
  };
  return api;
}
