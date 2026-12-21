// Fuzz / thuộc tính (seed cố định, không mạng) cho bộ làm sạch & đọc thân request ở functions/api – nơi nhận dữ liệu thô từ người dùng:
//  class.js  cleanCode / cleanName / cleanRef / newCode: không bao giờ ném lỗi với đầu vào bất kỳ (chuỗi unicode lạ, số, mảng, đối tượng, null), kết quả luôn thuộc đúng tập cho phép, chạy lại không đổi (idempotent).
//  _body.js  readBytes / readText / readJSON / bodyFail: chia khúc ngẫu nhiên vẫn ra đúng byte; vượt trần → BodyError 413 và dừng kéo sớm; JSON hỏng → 400; Content-Length nói dối không làm vượt trần.
// Chạy: node scripts/test/api-fuzz.mjs
import assert from 'node:assert/strict';
import { cleanCode, cleanName, cleanRef, newCode, ALPHABET } from '../../functions/api/class.js';
import { BodyError, readBytes, readText, readJSON, bodyFail } from '../../functions/api/_body.js';

let seed = 20261221; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = n => Math.floor(rnd() * n), pick = a => a[ri(a.length)];
const POOL = ['a', 'Z', '7', '0', 'O', '1', 'I', ' ', '-', '\t', '\n', '.', "'", '’', '(', ')', '_', '@', ':', '/', 'é', 'ñ', 'Ư', 'ơ', '日', '本', '한', 'ก', 'ع', 'я', '́', '​', '‮', '😀', '👨‍👩‍👧', '\ud800', '\0', '<', '>', '%', 'https://', 'www.', 'http:'];
const str = (max = 60) => { let s = ''; for (let i = ri(max + 1); i > 0; i--) s += pick(POOL); return s; };
const weird = () => pick([null, undefined, 0, 1, -1, NaN, Infinity, true, false, [], ['a'], {}, { a: 1 }, 12345678, () => 1, Symbol.iterator.description, str(), str(8), 'ABCDEF', 'abc-dfg', 'topic:x', 'toeic:12', 'il:999', 'topic:' + 'a'.repeat(61), new String('ABCDEF')]);
let n = 0; const N = 3000;

// ---------- class.js ----------
const CODE = new RegExp(`^[${ALPHABET}]{6}$`), REF = /^(topic:[a-z0-9_-]{1,60}|(il|ir|toeic):\d{1,3})$/;
for (let i = 0; i < N; i++) {
  const x = i % 3 ? weird() : str(80); n++;
  let c, nm, r;
  assert.doesNotThrow(() => { c = cleanCode(x); nm = cleanName(x); r = cleanRef(x); }, `ném lỗi với ${JSON.stringify(String(x))}`);
  assert.ok(c === '' || CODE.test(c), `cleanCode ra ngoài bảng chữ: ${c}`); assert.equal(cleanCode(c), c, 'cleanCode không idempotent');
  assert.ok(r === '' || REF.test(r), `cleanRef lạ: ${r}`); assert.equal(cleanRef(r), r);
  assert.equal(typeof nm, 'string');
  if (nm) {
    assert.ok(nm.length >= 1 && nm.length <= 40, `tên sai độ dài: ${nm}`); assert.equal(nm, nm.trim()); assert.ok(!/\s{2}|[\t\n\r]/.test(nm), 'tên còn khoảng trắng kép/điều khiển');
    assert.ok(!/@|https?:|www\./i.test(nm), `tên chứa email/link: ${nm}`); assert.equal(cleanName(nm), nm, 'cleanName không idempotent'); assert.equal(nm, nm.normalize('NFC'));
    assert.ok(!/[\0-\x1f​‮\ud800-\udfff]/.test(nm), `tên chứa ký tự điều khiển/đơn lẻ: ${JSON.stringify(nm)}`);
  }
}
// tên "sạch" (chỉ chữ/dấu/khoảng trắng, hay gặp thật): nhiều tổ hợp dấu rời → phải ra dạng NFC, độ dài tính sau chuẩn hoá
{ const LET = ['a', 'e', 'o', 'u', 'n', 'N', 'ư', 'ơ', '日', '한', 'я', ' ', ' ', '\u0301', '\u0303', '\u0323', '\u0302', '-', "'"];
  for (let i = 0; i < 1500; i++) { n++; let s = ''; for (let k = 1 + ri(30); k > 0; k--) s += pick(LET); const nm = cleanName(s);
    if (nm) { assert.equal(nm, nm.normalize('NFC'), `tên chưa NFC: ${JSON.stringify(nm)}`); assert.equal(cleanName(nm), nm); assert.equal(nm, s.normalize('NFC').replace(/\s+/g, ' ').trim()); }
  } }
for (let i = 0; i < 500; i++) { n++; const c = newCode(); assert.match(c, CODE); assert.equal(cleanCode(c.toLowerCase().replace(/^(.{3})/, '$1-')), c, 'mã gõ thường/có gạch phải về đúng mã'); }
// rand cực đoan (toàn 0 / toàn 255) vẫn ra mã hợp lệ
for (const v of [0, 255, 31, 32]) assert.match(newCode(k => new Uint8Array(k).fill(v)), CODE);

// ---------- _body.js ----------
const stream = (u8, chunk, st) => new ReadableStream({ pull(c) { if (st.p >= u8.length) return c.close(); const part = u8.slice(st.p, st.p + chunk); st.p += part.length; c.enqueue(part); }, cancel() { st.cancelled = true; } }, { highWaterMark: 0 });
const req = (u8, chunk, cl) => { const st = { p: 0, cancelled: false }; const h = new Headers(); if (cl != null) h.set('Content-Length', String(cl)); return { r: { headers: h, body: stream(u8, chunk, st) }, st }; };
const enc = s => new TextEncoder().encode(s);
for (let i = 0; i < 400; i++) {
  n++;
  const text = JSON.stringify({ q: str(200), n: ri(1e6), a: [str(5), null, true] }), u8 = enc(text), chunk = 1 + ri(Math.max(1, u8.length + 5)), max = pick([u8.length, u8.length + 1, u8.length - 1, 64, 4096]);
  const lie = pick([null, null, 1, String(u8.length), String(u8.length * 3), 'abc', '']); // header khai bậy
  const { r, st } = req(u8, chunk, lie);
  let out, err;
  try { out = await readBytes(r, max); } catch (e) { err = e; }
  const clBad = lie != null && lie !== '' && !(+lie <= max);
  if (u8.length > max || clBad) { assert.ok(err instanceof BodyError && err.status === 413, `phải 413 (len ${u8.length}, max ${max}, cl ${lie})`); assert.ok(st.p <= max + chunk, `kéo quá trần: ${st.p} > ${max}+${chunk}`); }
  else { assert.ok(!err, `không được lỗi: ${err && err.message}`); assert.deepEqual([...out], [...u8], 'byte đọc về khác byte gửi'); }
}
for (let i = 0; i < 300; i++) { // JSON hỏng/lạ: chỉ ném BodyError 400 (hoặc 413), không bao giờ lỗi khác
  n++;
  const bytes = new Uint8Array(ri(120)).map(() => ri(256)), u8 = rnd() < .5 ? bytes : enc(pick(['{', '{"a":', '[1,2', 'nul', '', ' ', '{"a":1}x', str(30), '{"a":"\\ud800"}', '"\u0000"']));
  const { r } = req(u8, 1 + ri(16)); let e = null, v;
  try { v = await readJSON(r, 4096); } catch (x) { e = x; }
  if (e) { assert.ok(e instanceof BodyError && (e.status === 400 || e.status === 413), `lỗi lạ: ${e}`); const f = bodyFail(e, 'big'); assert.ok(f.status === e.status && (f.error === 'json' || f.error === 'big')); }
  else { assert.doesNotThrow(() => JSON.stringify(v === undefined ? null : v)); }
}
{ const { r } = req(enc('héllo 日本 😀'), 1); assert.equal(await readText(r, 100), 'héllo 日本 😀', 'UTF-8 bị cắt giữa ký tự phải ghép lại đúng'); n++; }
assert.deepEqual(bodyFail(new Error('x')), { status: 400, error: 'json' }); assert.deepEqual(bodyFail(null), { status: 400, error: 'json' });
await assert.rejects(() => readBytes({ headers: new Headers(), body: null }, 0), /max/); assert.equal((await readBytes({ headers: new Headers(), body: null }, 10)).length, 0);
console.log(`✓ api-fuzz: ${n} ca ngẫu nhiên (seed cố định) – class.js làm sạch + _body.js đọc thân đạt các bất biến`);
