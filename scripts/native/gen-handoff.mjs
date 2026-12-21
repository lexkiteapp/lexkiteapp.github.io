/* Native P11 – #/handoff (chuyển thẻ sang máy khác bằng QR, không đăng nhập): vectors sinh từ CODE THẬT web/js/handoff.js (send, receive) chạy NGUYÊN TỆP trong node:vm
 * với WebCrypto / CompressionStream thật của Node; chỉ thay MẠNG (fetch = máy chủ giả giữ blob) và NGẪU NHIÊN (khóa + IV cố định → tất định). Hằng máy chủ (TTL, MAX, ALPHA, newCode)
 * cắt nguyên văn từ functions/api/handoff.js. Không viết lại luật nào.
 * SwiftUI/Compose đọc native/shared/gen/vectors/handoff.json: bản port (LKStore.Handoff / :core Handoff) phải GIẢI đúng mọi blob ở `receive` (web → app) và GỘP ra đúng `out`;
 * chiều app → web: gói theo `format`, test native tự mã hóa rồi giải lại + so `plain` (byte gzip phụ thuộc thư viện nén nên KHÔNG so byte bản mã).
 * Blob mẫu dùng gzip khối "stored" viết tay → byte giống nhau trên mọi máy. Chạy: node scripts/native/gen-handoff.mjs (ghi) · --check. docs/plans/NATIVE-PARITY.md mục P11. */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { webcrypto } from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { pick } from './web-ref.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = 'native/shared/gen/vectors/handoff.json';
const src = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), plain = x => JSON.parse(JSON.stringify(x));
const NOW = Date.UTC(2026, 2, 10, 9, 0, 0), DAY = 864e5;
const KEY = Uint8Array.from({ length: 32 }, (_, i) => (i * 7 + 3) & 255), IV = Uint8Array.from({ length: 12 }, (_, i) => (i * 11 + 5) & 255), KEY2 = Uint8Array.from({ length: 32 }, (_, i) => 255 - i);
const b64 = u8 => Buffer.from(u8).toString('base64'), b64url = u8 => Buffer.from(u8).toString('base64url');
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = u8 => { let c = 0xffffffff; for (const b of u8) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const le = (n, w) => Array.from({ length: w }, (_, i) => (n >>> (8 * i)) & 255);
/** gzip hợp lệ chỉ gồm khối deflate "stored" (không nén) – byte không phụ thuộc phiên bản zlib. */
function gzipStored(u8, block = 65535) {
  const out = [0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 0, 255];
  for (let i = 0; i < u8.length || i === 0; i += block) { const part = u8.subarray(i, i + block), fin = i + block >= u8.length ? 1 : 0; out.push(fin, ...le(part.length, 2), ...le(~part.length & 0xffff, 2), ...part); }
  out.push(...le(crc32(u8), 4), ...le(u8.length >>> 0, 4)); return Uint8Array.from(out);
}
async function seal(bytes, key = KEY, iv = IV) {
  const k = await webcrypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt']), enc = new Uint8Array(await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, bytes));
  const blob = new Uint8Array(12 + enc.length); blob.set(iv); blob.set(enc, 12); return blob;
}
const pack = async (doc, o = {}) => b64(await seal(gzipStored(new TextEncoder().encode(typeof doc === 'string' ? doc : JSON.stringify(doc)), o.block), o.key, o.iv));

/** Một "máy" chạy web/js/handoff.js thật; `server` = { code: blob } dùng chung giữa máy gửi và máy nhận. */
function device(cards, server, o = {}) {
  const view = { innerHTML: '' }, log = { saved: null, sync: 0, url: null, link: null, posts: [], msgs: [] };
  const crypto = { getRandomValues: a => { a.set(IV.subarray(0, a.length)); return a; },
    subtle: { generateKey: () => webcrypto.subtle.importKey('raw', KEY, 'AES-GCM', true, ['encrypt']), importKey: (...a) => webcrypto.subtle.importKey(...a), exportKey: (...a) => webcrypto.subtle.exportKey(...a), encrypt: (...a) => webcrypto.subtle.encrypt(...a), decrypt: (...a) => webcrypto.subtle.decrypt(...a) } };
  const fetch = async (url, init) => { const body = JSON.parse(init.body); log.posts.push({ url, op: body.op, code: body.code });
    const res = (status, j) => ({ ok: status === 200, status, json: async () => j });
    if (o.status) return res(o.status, { error: 'x' });
    if (body.op === 'put') { server[o.code || 'ABCDEFGH23'] = body.blob; return res(200, { code: o.code || 'ABCDEFGH23', exp: NOW + 6e5 }); }
    const code = String(body.code || '').toUpperCase(), blob = server[code]; delete server[code]; return blob ? res(200, { blob }) : res(404, { error: 'expired' }); };
  const sb = { UI: { $: () => ({}), esc: s => s, toast() {}, dev: () => 'dev-test', quota() {} }, App: { state: { cards: {} }, routes: {} }, document: { getElementById: () => view },
    location: { hostname: 'lexkite.com', pathname: '/app/', search: '' }, history: { replaceState: (a, b, u) => { log.url = u; } }, navigator: {}, LKQR: { svg: l => { log.link = l; return ''; } }, Sync: { schedule: () => { log.sync++; } },
    Core: { Cards: { all: async () => cards, save: async m => { log.saved = plain(m); }, mine: async () => cards } }, t: (k, v) => { log.msgs.push(v ? { k, v: plain(v) } : { k }); return k; },
    fetch, crypto, Response, Blob, CompressionStream, DecompressionStream, TextEncoder, TextDecoder, Uint8Array, btoa, atob, JSON, Math, String, Object, Date, Error, Promise, setInterval: () => 0, clearInterval() {}, console };
  sb.window = sb; vm.createContext(sb); vm.runInContext(src('web/js/handoff.js'), sb);
  return { go: arg => sb.App.routes.handoff(arg), log, view };
}
const card = (word, o = {}) => ({ word, meaning: o.meaning || 'nghĩa của ' + word, ...(o.added ? { added: o.added } : {}), ...(o.mod ? { mod: o.mod } : {}), ...(o.last !== undefined ? { srs: { last: o.last, reps: o.reps || 1, s: 2.5, d: 5 } } : {}) });
const deck = list => Object.fromEntries(list.map(c => [c.word.toLowerCase(), c]));

async function receive(name, mine, incoming, o = {}) {
  const code = 'QRSTUV2345', blob = o.blob !== undefined ? o.blob : await pack(o.doc !== undefined ? o.doc : { v: 1, cards: incoming }, o), server = o.gone ? {} : { [code]: blob };
  const arg = o.arg !== undefined ? o.arg : (o.lower ? code.toLowerCase() : code) + '.' + b64url(o.key2 ? KEY2 : KEY), d = device(plain(mine), server, o);
  await d.go(arg);
  const res = d.log.msgs.find(m => m.k === '{a} thẻ mới · {u} thẻ cập nhật tiến độ.'), err = d.log.msgs.find(m => /^(Mã đã hết hạn|Không giải mã được)/.test(m.k));
  return { name, arg, blob: o.gone ? null : blob, ...(o.status ? { status: o.status } : {}), mine: plain(mine),
    out: res ? { ok: true, added: res.v.a, updated: res.v.u, cards: d.log.saved, url: d.log.url, sync: d.log.sync } : { ok: false, error: /^Mã đã hết hạn/.test(err.k) ? 'expired' : 'decode', message: err.k, cards: d.log.saved } };
}
async function send(name, cards, code) {
  const server = {}, d = device(plain(cards), server, { code }); await d.go();
  const link = d.log.link || null, n = d.log.msgs.find(m => m.v && m.v.n !== undefined);
  const blob = server[code] || null, back = {}; let round = null;
  if (blob) { const r = device(back, { [code]: blob }); await r.go(link.split('#/handoff/')[1]); round = r.log.saved; }
  return { name, cards: plain(cards), out: { link, n: n ? n.v.n : 0, posts: d.log.posts.length, ivB64: blob ? blob.slice(0, 16) : null, plain: blob ? JSON.stringify({ v: 1, cards }) : null }, _round: round };
}

export async function handoffVectors() {
  const API = src('functions/api/handoff.js'), sv = {}; vm.createContext(sv);
  vm.runInContext(pick(API, /const TTL = /) + '\nthis.K = { TTL, MAX, ALPHA };', sv);
  if (!API.includes("if (!/^[A-Z2-9]{10}$/.test(code))") || !API.includes("const code = String(req.code || '').toUpperCase();")) throw new Error('gen-handoff: functions/api/handoff.js đã đổi luật mã – cập nhật generator + _doc');
  const code = bytes => [...bytes].map(x => sv.K.ALPHA[x % sv.K.ALPHA.length]).join('');
  if (!API.includes("return [...b].map(x => ALPHA[x % ALPHA.length]).join('');")) throw new Error('gen-handoff: newCode đã đổi');
  const A = NOW - 30 * DAY, B = NOW - 3 * DAY, C = NOW - DAY;
  const mine = deck([card('apple', { added: A, last: B }), card('bridge', { added: A, last: C, reps: 4 }), card('cloud', { added: B }), card('delta', { added: A, mod: C })]);
  const recv = [
    await receive('new device: every card is added', {}, deck([card('apple', { added: A, last: B }), card('bridge', { added: A })])),
    await receive('merge: newer activity replaces, older and equal keep mine, unknown words are added', mine, deck([
      card('apple', { added: A, last: C, reps: 3, meaning: 'quả táo (bản mới hơn)' }), card('bridge', { added: A, last: B, reps: 2, meaning: 'cũ hơn → bỏ' }), card('cloud', { added: B, meaning: 'bằng nhau → giữ của máy' }),
      card('delta', { added: A, mod: C + 1, meaning: 'mod mới hơn' }), card('echo', { added: C })])),
    await receive('activity = max(srs.last, added, mod); a card without any stamp never replaces', deck([card('one', {}), card('two', { added: 5 }), card('three', { last: 0, added: 7 })]), deck([card('one', { meaning: 'không mốc' }), card('two', { last: 6, meaning: 'srs.last 6 > added 5' }), card('three', { mod: 7, meaning: 'mod 7 = added 7 → giữ' })])),
    await receive('unicode keys and text survive (UTF-8)', {}, deck([card('café', { added: A, meaning: 'quán cà phê ☕ – “nơi gặp gỡ”' }), card('naïve', { added: A, meaning: 'ngây thơ' }), card('日本語', { added: A, meaning: 'tiếng Nhật 🇯🇵' })])),
    await receive('payload split over several stored deflate blocks', {}, deck(Array.from({ length: 40 }, (_, i) => card('word' + i, { added: A + i }))), { block: 700 }),
    await receive('lower-case code typed by hand (server upper-cases)', {}, deck([card('apple', { added: A })]), { lower: true }),
    await receive('document without cards: nothing changes', mine, null, { doc: { v: 1 } }),
    await receive('empty cards', mine, {}),
    await receive('unknown version is still merged (v is informative)', {}, null, { doc: { v: 2, cards: deck([card('apple', { added: A })]), extra: true } }),
    await receive('wrong key → cannot decode, nothing saved', mine, deck([card('echo', { added: C })]), { key2: true }),
    await receive('link without the key part', mine, deck([card('echo', { added: C })]), { arg: 'QRSTUV2345' }),
    await receive('tampered ciphertext (auth tag fails)', mine, null, { blob: await (async () => { const u = Buffer.from(await pack({ v: 1, cards: {} }), 'base64'); u[20] ^= 1; return b64(u); })() }),
    await receive('blob shorter than IV + tag', mine, null, { blob: b64(IV) }),
    await receive('decrypts but is not gzip', mine, null, { blob: b64(await seal(new TextEncoder().encode('{"v":1,"cards":{}}'))) }),
    await receive('gzip of invalid JSON', mine, null, { doc: '{"v":1,"cards":' }),
    await receive('code expired or already used (404)', mine, deck([card('echo', { added: C })]), { gone: true }),
    await receive('server error (500) reads as decode/network', mine, deck([card('echo', { added: C })]), { status: 500 }),
  ];
  const sent = [await send('three cards', deck([card('apple', { added: A, last: B }), card('café', { added: A, meaning: 'quán cà phê ☕' }), card('cloud', { added: B })]), 'ABCDEFGH23'), await send('no cards: nothing is uploaded', {}, 'ABCDEFGH23')];
  for (const s of sent) { if (s.out.plain && JSON.stringify(s._round) !== JSON.stringify(s.cards)) throw new Error('gen-handoff: send → receive không khép vòng: ' + s.name); delete s._round; }
  const codes = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [30, 31, 32, 61, 62, 255, 254, 100, 200, 17], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255]].map(bytes => ({ bytes, out: code(bytes) }));
  return JSON.stringify({ _doc: 'GENERATED by scripts/native/gen-handoff.mjs – the WHOLE web/js/handoff.js runs in node:vm with real WebCrypto + CompressionStream; only the network (in-memory one-time server) and randomness (fixed key/IV) are replaced. Port: LKStore.Handoff / :core Handoff. format: the QR link is linkPrefix + CODE + "." + base64url(raw 256-bit AES key, no padding) – the key never reaches the server; server blob = standard base64 of [12-byte IV | AES-256-GCM ciphertext | 16-byte tag] (no AAD) over gzip(UTF-8 JSON {"v":1,"cards":{word: card}}). receive[]: decode `blob` with the key in `arg` and merge into `mine` → out (added / updated counts, cards saved; on success the route becomes `url` so the key leaves the address bar, and a sync is scheduled). Merge rule: unknown word → added; known word → replaced only when activity(incoming) > activity(mine), activity = max(srs.last, added, mod, 0). error "expired" = HTTP 404 (TTL passed or code already read – one-time), "decode" = anything else (bad key, tampered data, bad gzip/JSON, network). Sample blobs use hand-written gzip "stored" blocks so the bytes are identical on every machine; a port must accept ANY valid gzip. send[]: `plain` is the exact JSON to gzip + encrypt (key order = card order of the store); ciphertext bytes are NOT compared (they depend on the gzip library and the random key/IV) – a native test encrypts, decrypts again and compares with `plain`; nothing is uploaded when there are no cards. server: code = 10 chars of `alphabet` (byte % alphabet length), accepted case-insensitively; blob ≤ maxBlob base64 chars; kept ttlMs, deleted on first read.',
    now: NOW, format: { linkPrefix: 'https://lexkite.com/app/#/handoff/', api: 'https://lexkite.com/api/handoff', iv: 12, tag: 16, key: 32, cipher: 'AES-256-GCM', compress: 'gzip', doneUrl: '/app/#/handoff/done' },
    server: { ttlMs: sv.K.TTL, maxBlob: sv.K.MAX, alphabet: sv.K.ALPHA, codeRe: '^[A-Z2-9]{10}$', codes }, receive: recv, send: sent }, null, 1) + '\n';
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const s = await handoffVectors(), p = path.join(ROOT, OUT);
  if (process.argv.includes('--check')) { const ok = fs.existsSync(p) && fs.readFileSync(p, 'utf8') === s; console.log(ok ? '✓ handoff.json mới' : '✗ handoff.json cũ – chạy node scripts/native/gen-handoff.mjs'); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(p, s); console.log('ghi', OUT, s.length, 'B');
}
