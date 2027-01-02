// Nạp lại gói Muse đợt 18 (scripts/muse/ingest-dot18.mjs): đọc kích thước ảnh, kiểm khung, kiểm mẹo khẩu hình L1, nén WebP (nếu có cwebp), điền img DET / L1, ghi mouth_l1 – trên fixture tạm, không đụng repo.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { imgSize, frameError, mouthError, SOUNDS, DET_IDS, CDN, stageDet, stagePronImg, applyDet, applyPronImg, applyPronText } from '../muse/ingest-dot18.mjs';

const crc = (() => { const t = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }); return b => { let c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), o = Buffer.alloc(4); o.writeUInt32BE(data.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(b)); return Buffer.concat([o, b, c]); };
const png = (w, h) => { const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2; const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 0xf0)]); return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(Buffer.concat(Array.from({ length: h }, () => row)))), chunk('IEND', Buffer.alloc(0))]); };

// kích thước + khung
assert.deepEqual(imgSize(png(1600, 1200)), [1600, 1200]);
assert.equal(frameError([1600, 1200], 4, 3, 1200), ''); assert.match(frameError([1600, 1600], 4, 3, 1200), /phải 4:3/); assert.match(frameError([800, 600], 4, 3, 1200), /< 1200/); assert.match(frameError(null, 1, 1, 1), /không đọc/);
// mẹo khẩu hình
const ok = 'Đặt đầu lưỡi giữa hai hàm răng rồi thổi hơi; đừng rụt lưỡi vào như khi đọc s.';
assert.equal(mouthError('vi', ok), ''); assert.match(mouthError('vi', ''), /trống/); assert.match(mouthError('vi', 'ngắn'), /ngắn/); assert.match(mouthError('vi', 'a'.repeat(151)), /> 150/);
assert.match(mouthError('vi', ok + '\nxuống dòng'), /markdown/); assert.match(mouthError('ja', ok), /sai ngôn ngữ/); assert.equal(mouthError('ja', '舌先を上下の歯の間に軽く出して息を吹き出します。think のように発音しましょう。'), '');
// bảng âm khớp bản prompt khẩu hình gốc của app (web/js/pron.js MOUTH_NN) + 26 âm duy nhất
const pj = fs.readFileSync('web/js/pron.js', 'utf8'), nn = Object.fromEntries([...(/const MOUTH_NN = \{([^}]+)\}/.exec(pj)[1]).matchAll(/'?([^\s',:]+)'?:\s*(\d+)/g)].map(m => [m[1], +m[2]]));
assert.equal(Object.keys(SOUNDS).length, 26); for (const [id, [n]] of Object.entries(SOUNDS)) assert.equal(nn[id], n, `MOUTH_NN khác bảng âm ở /${id}/`);
assert.equal(new Set(Object.values(SOUNDS).map(x => x[0])).size, 26, 'số thứ tự không trùng'); assert.equal(new Set(Object.values(SOUNDS).map(x => x[1])).size, 26, 'tên ngắn không trùng');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dot18-')), W = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const hasCwebp = !spawnSync('cwebp', ['-version']).error;
const root = path.join(tmp, 'root'), out = path.join(tmp, 'out');
W(path.join(root, 'web/cpack/det/wp.js'), `g.DET_WP = [\n${DET_IDS.map(k => `  { id: '${k}', lv: 1, alt: 'x', kw: [] },`).join('\n')}\n];\n`);
for (const l of ['vi', 'ja']) W(path.join(root, `content/pron/l1-hard/${l}.json`), JSON.stringify({ items: ['θ', 's', 'æ'].map(id => ({ id, ipa: `/${id}/`, pairs: [], tip_l1: 'x' })) }));
{ // DET
  const src = path.join(tmp, 'det'); DET_IDS.slice(0, 7).forEach(k => W(path.join(src, `det-${k}.png`), png(1600, 1200))); W(path.join(src, 'det-wp8.png'), png(1600, 1600));
  const r = stageDet(src, out);
  if (hasCwebp) { assert.equal(r.done.length, 7, '7 ảnh đạt'); assert.ok(r.errs.length === 1 && /det-wp8.*phải 4:3/.test(r.errs[0]), 'wp8 sai khung bị chặn'); assert.ok(fs.statSync(path.join(out, 'det/det-wp1.webp')).size <= 40 * 1024); assert.deepEqual(imgSize(fs.readFileSync(path.join(out, 'det/det-wp1.webp'))), [1024, 768]); }
  else { assert.ok(r.errs.some(e => /cwebp/.test(e)), 'thiếu cwebp báo rõ'); DET_IDS.slice(0, 7).forEach(k => W(path.join(out, `det/det-${k}.webp`), 'x')); }
  assert.equal(applyDet(root, out), 7, 'điền img cho 7 mục có ảnh'); const wp = fs.readFileSync(path.join(root, 'web/cpack/det/wp.js'), 'utf8');
  assert.ok(wp.includes(`{ id: 'wp1', img: '${CDN}det/det-wp1.webp', lv: 1`) && !wp.includes("id: 'wp8', img"), 'img đúng chỗ, wp8 chưa có ảnh thì để trống'); assert.equal(applyDet(root, out), 0, 'chạy lại không đổi');
}
{ // ảnh khẩu hình L1
  const src = path.join(tmp, 'pron'), names = Object.values(SOUNDS).map(([n, s]) => `l1mouth-${String(n).padStart(2, '0')}_${s}`); names.forEach(b => W(path.join(src, b + '.png'), png(1600, 1600))); W(path.join(src, 'la-la.png'), png(1600, 1600));
  if (hasCwebp) { const r = stagePronImg(src, out); assert.equal(r.done.length, 26); assert.ok(r.errs.length === 1 && /la-la: tên lạ/.test(r.errs[0])); assert.deepEqual(imgSize(fs.readFileSync(path.join(out, 'pron/l1mouth/29.webp'))), [480, 480]); }
  else for (const [n] of Object.values(SOUNDS)) W(path.join(out, `pron/l1mouth/${String(n).padStart(2, '0')}.webp`), 'x');
  assert.equal(applyPronImg(root, out), 6, '3 âm × 2 ngôn ngữ'); const vi = JSON.parse(fs.readFileSync(path.join(root, 'content/pron/l1-hard/vi.json'), 'utf8')).items;
  assert.equal(vi.find(x => x.id === 'θ').img, `${CDN}pron/l1mouth/29.webp`); assert.equal(applyPronImg(root, out), 0);
}
{ // chữ: lỗi ở đâu cũng KHÔNG ghi gì
  const src = path.join(tmp, 'txt'), jaOk = '舌先を上下の歯の間に軽く出して息を吹き出します。強く噛まないでください。', good = (l, id) => ({ id, mouth_l1: l === 'ja' ? jaOk : ok }), read = l => JSON.parse(fs.readFileSync(path.join(root, `content/pron/l1-hard/${l}.json`), 'utf8')).items;
  W(path.join(src, 'vi.json'), JSON.stringify({ items: ['θ', 's', 'æ'].map(id => good('vi', id)) }));
  W(path.join(src, 'ja.json'), JSON.stringify({ items: ['θ', 's', 'æ'].map(id => (id === 's' ? { id, mouth_l1: 'English only tip that is long enough to pass' } : good('ja', id))) }));
  const bad = applyPronText(root, src); assert.ok(bad.errs.length === 1 && /ja s: không có chữ ja/.test(bad.errs[0]), 'sai ngôn ngữ bị bắt'); assert.equal(read('vi')[0].mouth_l1, undefined, 'có lỗi → không ghi gì');
  W(path.join(src, 'ja.json'), JSON.stringify({ items: ['θ', 's', 'æ'].map(id => good('ja', id)) }));
  assert.equal(applyPronText(root, src, true).n, 6, '--dry đếm đủ'); assert.equal(read('vi')[0].mouth_l1, undefined, '--dry không ghi');
  assert.equal(applyPronText(root, src).n, 6); assert.equal(read('ja')[1].mouth_l1, jaOk); assert.equal(read('vi')[2].mouth_l1, ok);
  fs.rmSync(path.join(src, 'vi.json')); assert.ok(applyPronText(root, src).errs.some(e => /vi.json: thiếu tệp/.test(e)), 'thiếu tệp');
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`✓ muse-dot18${hasCwebp ? '' : ' (không có cwebp: bỏ qua phần nén ảnh)'}`);
