#!/usr/bin/env node
// Nạp lại gói Muse đợt 18 (ROADMAP-17-12 #7/#8): ảnh DET "About the Photo", ảnh khẩu hình L1 (26 âm), chữ mẹo khẩu hình L1 (150 mục).
//   node scripts/muse/ingest-dot18.mjs det      --src <thư mục ảnh> --out .media-out            # kiểm 4:3 + nén WebP ≤ 40 KB → .media-out/det/det-wpN.webp
//   node scripts/muse/ingest-dot18.mjs det      --apply [--out .media-out]                      # SAU khi đẩy kho media: điền img ở web/cpack/det/wp.js
//   node scripts/muse/ingest-dot18.mjs pron-img --src <thư mục ảnh> --out .media-out            # kiểm 1:1 + nén WebP 480 ≤ 30 KB → .media-out/pron/l1mouth/NN.webp
//   node scripts/muse/ingest-dot18.mjs pron-img --apply [--out .media-out]                      # điền img vào content/pron/l1-hard/*.json (rồi chạy scripts/pron/build-l1-pack.mjs)
//   node scripts/muse/ingest-dot18.mjs pron-text --src <thư mục tra-ve>                         # kiểm + ghi mouth_l1 vào content/pron/l1-hard/<l1>.json
// Thêm --root <thư mục> (mặc định gốc repo) để chạy trên bản sao/fixture; --dry chỉ kiểm, không ghi. Cần `cwebp` (gói webp) cho bước nén ảnh. Gói gốc: side-session-notes/…/muse-dot18/.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const CDN = 'https://lexkiteapp.github.io/lexkite-media-4/';
/** id âm → [số thứ tự theo bản prompt khẩu hình gốc (web/js/pron.js MOUTH_NN), tên ngắn trong tên tệp] */
export const SOUNDS = { p: [21, 'p'], v: [28, 'v'], 'ŋ': [40, 'ng'], 'tʃ': [36, 'ch'], 'ɪ': [2, 'ih'], e: [3, 'e'], 'æ': [4, 'ae'], 'ɒ': [6, 'o'], 'ʌ': [10, 'uh'], 'əʊ': [17, 'ow'], 'θ': [29, 'th'], 'ð': [30, 'dh'], w: [43, 'w'], r: [42, 'r'], z: [32, 'z'], 'dʒ': [37, 'j'], 'eɪ': [13, 'ay'], 'ɜː': [11, 'er'], 'ʃ': [33, 'sh'], h: [35, 'h'], 'ʊ': [8, 'u'], 'ʒ': [34, 'zh'], 'ə': [12, 'schwa'], l: [41, 'l'], f: [27, 'f'], s: [31, 's'] };
export const DET_IDS = ['wp1', 'wp2', 'wp3', 'wp4', 'wp5', 'wp6', 'wp7', 'wp8'];
const SCRIPT = { ja: /[぀-ヿ一-鿿]/, ko: /[가-힯]/, zh: /[一-鿿]/, ar: /[؀-ۿ]/, hi: /[ऀ-ॿ]/, ru: /[Ѐ-ӿ]/, th: /[฀-๿]/ };
export const MOUTH_MIN = 20, MOUTH_MAX = 150;

/** Kích thước ảnh PNG / JPEG / WebP từ đầu tệp → [w, h] | null */
export function imgSize(b) {
  if (b.length > 24 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.length > 30 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const k = b.toString('latin1', 12, 16);
    if (k === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (k === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  }
  if (b[0] === 0xff && b[1] === 0xd8) { let i = 2; while (i + 9 < b.length) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } }
  return null;
}
/** Kiểm khung: đúng tỉ lệ rw:rh (±2 %) và rộng ≥ minW → thông báo lỗi | '' */
export function frameError(size, rw, rh, minW) {
  if (!size) return 'không đọc được kích thước';
  const [w, h] = size;
  if (Math.abs(w * rh - h * rw) > 0.02 * w * rh) return `${w}x${h} (phải ${rw}:${rh})`;
  return w < minW ? `${w}px (< ${minW})` : '';
}
/** Kiểm một mẹo khẩu hình L1 → thông báo lỗi | '' */
export function mouthError(l1, s) {
  const m = String(s == null ? '' : s).trim();
  if (!m) return 'trống';
  if (m.length < MOUTH_MIN) return 'quá ngắn';
  if (m.length > MOUTH_MAX) return `${m.length} ký tự (> ${MOUTH_MAX})`;
  if (/[\n\r]|\*\*|`/.test(m)) return 'có xuống dòng/markdown';
  if (SCRIPT[l1] && !SCRIPT[l1].test(m)) return `không có chữ ${l1} (sai ngôn ngữ?)`;
  return '';
}

const findImg = (src, base) => ['png', 'jpg', 'jpeg', 'webp'].map(e => path.join(src, `${base}.${e}`)).find(p => fs.existsSync(p)) || '';
/** Nén bằng cwebp: thu nhỏ rồi hạ chất lượng tới khi ≤ maxKB. → { ok, kb, q } */
function toWebp(srcFile, dst, w, h, maxKB) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  for (const q of [82, 74, 66, 58, 50, 42, 34]) {
    const r = spawnSync('cwebp', ['-quiet', '-q', String(q), '-resize', String(w), String(h), srcFile, '-o', dst], { encoding: 'utf8' });
    if (r.error || r.status !== 0) return { ok: false, err: r.error ? 'thiếu cwebp (cài gói webp)' : (r.stderr || 'cwebp lỗi').trim() };
    const kb = fs.statSync(dst).size / 1024; if (kb <= maxKB) return { ok: true, kb: Math.round(kb * 10) / 10, q };
  }
  return { ok: false, err: `> ${maxKB} KB dù hạ chất lượng – nhờ Muse đơn giản hóa ảnh` };
}
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const wr = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 1) + '\n');

/** Bước nén ảnh dùng chung: items = [{ base, outRel, rw, rh, minW, w, h, maxKB }] → { done, errs } */
function stageImages(src, outDir, items) {
  const errs = [], done = [];
  for (const it of items) {
    const f = findImg(src, it.base); if (!f) { errs.push(`${it.base}: thiếu tệp`); continue; }
    const fe = frameError(imgSize(fs.readFileSync(f)), it.rw, it.rh, it.minW); if (fe) { errs.push(`${path.basename(f)}: ${fe}`); continue; }
    const r = toWebp(f, path.join(outDir, it.outRel), it.w, it.h, it.maxKB);
    if (!r.ok) errs.push(`${it.base}: ${r.err}`); else done.push(`${it.outRel} ${r.kb} KB (q${r.q})`);
  }
  return { done, errs };
}
export function stageDet(src, outDir) {
  const items = DET_IDS.map(k => ({ base: `det-${k}`, outRel: `det/det-${k}.webp`, rw: 4, rh: 3, minW: 1200, w: 1024, h: 768, maxKB: 40 }));
  return stageImages(src, outDir, items);
}
export function stagePronImg(src, outDir) {
  const errs = [], items = [];
  const files = fs.readdirSync(src).filter(n => /\.(png|jpe?g|webp)$/i.test(n)).map(n => n.replace(/\.[^.]+$/, ''));
  const want = Object.values(SOUNDS).map(([n, s]) => `l1mouth-${String(n).padStart(2, '0')}_${s}`);
  for (const f of files) if (!want.includes(f)) errs.push(`${f}: tên lạ`);
  for (const b of want) items.push({ base: b, outRel: `pron/l1mouth/${b.slice(8, 10)}.webp`, rw: 1, rh: 1, minW: 1200, w: 480, h: 480, maxKB: 30 });
  const r = stageImages(src, outDir, items); r.errs.unshift(...errs); return r;
}
/** Điền img ở web/cpack/det/wp.js cho ảnh đã có trong outDir/det (chưa có trường img thì thêm sau id). → số mục đã điền */
export function applyDet(root, outDir) {
  const f = path.join(root, 'web/cpack/det/wp.js'); let s = fs.readFileSync(f, 'utf8'), n = 0;
  for (const k of DET_IDS) {
    if (!fs.existsSync(path.join(outDir, `det/det-${k}.webp`))) continue;
    const url = `${CDN}det/det-${k}.webp`, re = new RegExp(`(\\{ id: '${k}',)( img: '[^']*',)?`);
    if (!re.test(s)) continue; const before = s; s = s.replace(re, `$1 img: '${url}',`); if (s !== before) n++;
  }
  fs.writeFileSync(f, s); return n;
}
const l1Files = root => { const d = path.join(root, 'content/pron/l1-hard'); return fs.existsSync(d) ? fs.readdirSync(d).filter(n => n.endsWith('.json')).map(n => path.join(d, n)) : []; };
/** Điền img (URL kho media) vào mọi mục content/pron/l1-hard/*.json có ảnh đã nén. → số mục */
export function applyPronImg(root, outDir) {
  let n = 0;
  for (const f of l1Files(root)) {
    const j = rd(f); let ch = false;
    for (const it of j.items || []) { const s = SOUNDS[it.id]; if (!s) continue; const nn = String(s[0]).padStart(2, '0'); if (!fs.existsSync(path.join(outDir, `pron/l1mouth/${nn}.webp`))) continue; const url = `${CDN}pron/l1mouth/${nn}.webp`; if (it.img !== url) { it.img = url; ch = true; n++; } }
    if (ch) wr(f, j);
  }
  return n;
}
/** Kiểm + ghi mouth_l1 từ thư mục Muse trả về (<l1>.json: { items:[{ id, mouth_l1 }] }). → { n, errs } (có lỗi thì KHÔNG ghi gì) */
export function applyPronText(root, src, dry = false) {
  const errs = [], plan = [];
  for (const f of l1Files(root)) {
    const l1 = path.basename(f, '.json'), p = path.join(src, l1 + '.json');
    if (!fs.existsSync(p)) { errs.push(`${l1}.json: thiếu tệp`); continue; }
    let out; try { out = rd(p).items || []; } catch (e) { errs.push(`${l1}.json: JSON lỗi`); continue; }
    const by = new Map(out.map(x => [x.id, x.mouth_l1])), j = rd(f);
    for (const it of j.items || []) { const e = by.has(it.id) ? mouthError(l1, by.get(it.id)) : 'thiếu mục'; if (e) errs.push(`${l1} ${it.id}: ${e}`); else plan.push([f, j, it, String(by.get(it.id)).trim()]); }
  }
  if (errs.length) return { n: 0, errs };
  if (!dry) { const touched = new Map(); for (const [f, j, it, m] of plan) { it.mouth_l1 = m; touched.set(f, j); } for (const [f, j] of touched) wr(f, j); }
  return { n: plan.length, errs };
}

function main() {
  const A = process.argv.slice(2), cmd = A[0], opt = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
  const root = path.resolve(opt('root', path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'))), out = path.resolve(opt('out', '.media-out')), src = opt('src', ''), apply = A.includes('--apply');
  const fail = errs => { console.error(errs.map(e => '✗ ' + e).join('\n')); process.exit(1); };
  if (cmd === 'det' || cmd === 'pron-img') {
    if (apply) { const n = cmd === 'det' ? applyDet(root, out) : applyPronImg(root, out); console.log(`✓ ${cmd}: điền ${n} mục img`); return; }
    if (!src) fail(['thiếu --src <thư mục ảnh>']);
    const r = (cmd === 'det' ? stageDet : stagePronImg)(path.resolve(src), out); r.done.forEach(x => console.log('  ' + x));
    if (r.errs.length) fail(r.errs); console.log(`✓ ${cmd}: ${r.done.length} ảnh → ${out} (kế: node scripts/media/push.mjs --kind img --src ${path.relative(process.cwd(), out) || '.'}, rồi --apply)`); return;
  }
  if (cmd === 'pron-text') {
    if (!src) fail(['thiếu --src <thư mục tra-ve>']);
    const r = applyPronText(root, path.resolve(src), A.includes('--dry')); if (r.errs.length) fail(r.errs); console.log(`✓ pron-text: ${r.n} mẹo khẩu hình${A.includes('--dry') ? ' (dry)' : ' đã ghi – chạy node scripts/pron/build-l1-pack.mjs'}`); return;
  }
  console.error('Dùng: ingest-dot18.mjs det|pron-img|pron-text … (xem đầu tệp)'); process.exit(2);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
