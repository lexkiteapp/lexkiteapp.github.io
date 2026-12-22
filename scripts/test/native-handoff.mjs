// Native P11: vectors #/handoff (native/shared/gen/vectors/handoff.json) = đúng code web/js/handoff.js + bất biến sản phẩm, giải lại ĐỘC LẬP bằng node:crypto + zlib:
// blob = base64(IV 12 | AES-256-GCM | tag 16) của gzip(JSON); khóa chỉ nằm trong link; gộp không bao giờ làm mất thẻ hay lùi tiến độ; sai khóa / sửa dữ liệu / hết hạn → không ghi gì.
import fs from 'node:fs'; import zlib from 'node:zlib'; import { createDecipheriv } from 'node:crypto';
import { handoffVectors, OUT } from '../native/gen-handoff.mjs';
let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.error('✗ ' + m); } };
const s = await handoffVectors();
ok(fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === s, 'handoff.json cũ – chạy node scripts/native/gen-handoff.mjs');
ok(await handoffVectors() === s, 'sinh hai lần ra hai kết quả khác nhau (không tất định)');
const d = JSON.parse(s), F = d.format, act = c => Math.max((c.srs && c.srs.last) || 0, c.added || 0, c.mod || 0);
const open = (blob, arg) => { const u = Buffer.from(blob, 'base64'), key = Buffer.from((arg.split('.')[1] || ''), 'base64url'), de = createDecipheriv('aes-256-gcm', key, u.subarray(0, F.iv));
  de.setAuthTag(u.subarray(u.length - F.tag)); return JSON.parse(zlib.gunzipSync(Buffer.concat([de.update(u.subarray(F.iv, u.length - F.tag)), de.final()])).toString('utf8')); };
ok(F.iv === 12 && F.tag === 16 && F.key === 32 && d.server.ttlMs === 6e5 && d.server.alphabet.length === 31 && !/[ILO01]/.test(d.server.alphabet) && d.server.codes.every(c => new RegExp(d.server.codeRe).test(c.out) && c.out.length === 10), 'định dạng: IV 12, tag 16, khóa 32 byte; mã 10 ký tự không có I/L/O/0/1; giữ 10 phút');
for (const r of d.receive) {
  const o = r.out, tag = `receive "${r.name}"`; let doc = null, err = null;
  if (r.blob && !r.status) try { doc = open(r.blob, r.arg); } catch (e) { err = e; }
  ok(/^[A-Za-z0-9+/=]*$/.test(r.blob || '') && (r.blob || '').length <= d.server.maxBlob, tag + ': blob là base64 chuẩn, trong giới hạn máy chủ');
  if (o.ok) {
    const exp = JSON.parse(JSON.stringify(r.mine)); let a = 0, u = 0;
    for (const [w, c] of Object.entries((doc && doc.cards) || {})) { if (!exp[w]) { exp[w] = c; a++; } else if (act(c) > act(exp[w])) { exp[w] = c; u++; } }
    ok(!!doc && o.added === a && o.updated === u && JSON.stringify(o.cards) === JSON.stringify(exp), tag + ': giải độc lập + gộp ra đúng kết quả của web');
    ok(Object.keys(r.mine).every(w => o.cards[w] && act(o.cards[w]) >= act(r.mine[w])) && o.url === F.doneUrl && !o.url.includes(r.arg.split('.')[1]) && o.sync === 1, tag + ': không mất thẻ, không lùi tiến độ; khóa rời thanh địa chỉ; hẹn đồng bộ');
  } else {
    ok(o.cards === null && (o.error === 'expired') === (r.blob === null) && (r.blob === null || r.status || !doc || err), tag + ': lỗi → không ghi gì; "expired" chỉ khi máy chủ trả 404');
  }
}
const R = Object.fromEntries(d.receive.map(r => [r.name.split(':')[0].split(' (')[0], r.out]));
ok(R['merge'].added === 1 && R['merge'].updated === 2 && R['merge'].cards.bridge.srs.reps === 4 && R['merge'].cards.cloud.meaning === 'nghĩa của cloud', 'gộp: mới hơn thay, cũ hơn / bằng nhau giữ của máy');
ok(R['unicode keys and text survive'].cards['日本語'].meaning === 'tiếng Nhật 🇯🇵' && R['payload split over several stored deflate blocks'].added === 40 && R['lower-case code typed by hand'].added === 1, 'UTF-8 nguyên vẹn; gzip nhiều khối; mã gõ chữ thường');
ok(['wrong key → cannot decode, nothing saved', 'link without the key part', 'tampered ciphertext', 'blob shorter than IV + tag', 'decrypts but is not gzip', 'gzip of invalid JSON', 'server error'].every(k => R[k] && R[k].error === 'decode') && R['code expired or already used'].error === 'expired', 'đủ 7 ca hỏng → "decode", 404 → "expired"');
const [S, E] = d.send, m = /^https:\/\/lexkite\.com\/app\/#\/handoff\/([A-Z2-9]{10})\.([A-Za-z0-9_-]{43})$/.exec(S.out.link || '');
ok(!!m && S.out.link.startsWith(F.linkPrefix) && Buffer.from(m[2], 'base64url').length === 32 && Buffer.from(S.out.ivB64, 'base64').length === 12 && S.out.posts === 1 && S.out.n === Object.keys(S.cards).length, 'gửi: link = tiền tố + mã + "." + khóa base64url 32 byte (không đệm), 1 lần tải lên');
ok(S.out.plain === JSON.stringify({ v: 1, cards: S.cards }) && E.out.link === null && E.out.posts === 0 && E.out.plain === null, 'gửi: bản rõ = {"v":1,"cards":…}; không có thẻ → không tải gì lên');
if (fail) { console.error(`✗ native-handoff: ${fail}/${n} lỗi`); process.exit(1); }
console.log(`✓ native-handoff: ${n} kiểm – ${d.receive.length} ca nhận (giải lại độc lập) + ${d.send.length} ca gửi khớp web/js/handoff.js`);
