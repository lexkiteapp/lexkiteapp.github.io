// Gác công tắc khẩn: mọi khoá *_kill mà mã máy khách đọc phải (1) được /api/config phát ra, (2) Quản trị ghi được – chạy API THẬT, không soi chữ.
// Vì sao: lv2_kill, sw_kill, wi_kill từng chỉ có ở máy khách → đặt ở Quản trị cũng không tới máy người dùng. Chạy: node scripts/test/kill-keys.mjs
import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url'; import { DatabaseSync } from 'node:sqlite'; import { webcrypto } from 'node:crypto';
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.error('✗', m); } };
const ROOT = fileURLToPath(new URL('../../', import.meta.url));

// 1) Khoá máy khách đọc: web (js, cpack, app, tệp gốc) + app native. extension/app là bản sinh từ web → không quét.
const files = [], SKIP = /(^|\/)(node_modules|i18n|packs|lex|vocab|blog|build|Pods)$/;
const walk = (d, deep = true) => { const abs = path.join(ROOT, d); if (!fs.existsSync(abs)) return; for (const e of fs.readdirSync(abs, { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) { if (deep && !SKIP.test(p)) walk(p); } else if (/\.(m?js|html|swift|kt)$/.test(e.name)) files.push(p); } };
walk('web/js'); walk('web/cpack'); walk('web/app'); walk('web', false); walk('native');
const scan = src => new Set([...src.matchAll(/(?<![A-Za-z0-9_])([a-z][a-z0-9]*(?:_[a-z0-9]+)*_kill)(?![A-Za-z0-9_])/g)].map(m => m[1]));
const keys = new Map();
for (const f of files) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8'); if (!src.includes('_kill')) continue;
  for (const k of scan(src)) keys.set(k, [...(keys.get(k) || []), f]);
  ok(!/['"`]_kill\b|\}_kill\b/.test(src), `${f}: ghép tên khoá động ('…' + '_kill') → cổng này không thấy; viết đủ tên khoá`);
}
ok(scan("v.ab_kill === '1'; x['cd_pct_kill']; skill; ef_killed").size === 2, 'bộ quét nhận đúng tên khoá');
for (const k of ['lv2_kill', 'sw_kill', 'wi_kill', 'ses_kill', 'vd_kill', 'ads_kill', 'es_kill']) ok(keys.has(k), `bộ quét phải thấy ${k} (đã đổi tên/di chuyển? sửa danh sách neo này)`);

// 2) Quản trị ghi (op configSet) → /api/config phát: API thật, D1 = sqlite trong bộ nhớ, token RS256 giả lập
const sql = new DatabaseSync(':memory:');
const run = (q, a = []) => /^\s*(SELECT|WITH)|RETURNING/i.test(q) ? { results: sql.prepare(q).all(...a) } : (sql.prepare(q).run(...a), { results: [] });
const DB = { prepare: q => { const st = { q, args: [], bind: (...a) => ({ ...st, args: a }), async run() { return run(q, this.args); }, async all() { return run(q, this.args); }, async first() { return sql.prepare(q).get(...this.args) || null; } }; return st; }, async batch(l) { const o = []; for (const x of l) o.push(await x.run()); return o; } };
sql.exec('CREATE TABLE config (k TEXT PRIMARY KEY, v TEXT, at INTEGER, by TEXT) WITHOUT ROWID; CREATE TABLE admin_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, email TEXT, op TEXT, ok INTEGER, ip TEXT, country TEXT)');
const kp = await webcrypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await webcrypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1' };
globalThis.fetch = /** @type {any} */ (async () => ({ ok: true, json: async () => ({ keys: [jwk] }) }));
const b64 = b => Buffer.from(b).toString('base64url'), sec = Math.floor(Date.now() / 1000);
const head = b64(JSON.stringify({ alg: 'RS256', kid: 'k1' })) + '.' + b64(JSON.stringify({ aud: 'lexkite-app', iss: 'https://securetoken.google.com/lexkite-app', exp: sec + 3600, iat: sec, auth_time: sec - 60, sub: 'adm', email: 'admin@lexkite.com', email_verified: true }));
const tok = head + '.' + b64(await webcrypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(head)));
const Admin = await import('../../functions/api/admin.js'), Config = await import('../../functions/api/config.js');
const env = { DB, ADMIN_EMAILS: 'admin@lexkite.com' };
const set = values => Admin.onRequestPost({ request: new Request('https://lexkite.com/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://lexkite.com', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ op: 'configSet', values }) }), env });
const res = await set(Object.fromEntries([...keys.keys()].map(k => [k, '1'])));
ok(res.status === 200, 'configSet trả 200 (nhận ' + res.status + ')');
const wrote = new Set(sql.prepare("SELECT k FROM config WHERE v = '1'").all().map(r => r.k));
const pub = await (await Config.onRequestGet({ request: new Request('https://lexkite.com/api/config'), env })).json();
for (const [k, f] of keys) {
  ok(wrote.has(k), `${k} (đọc ở ${f[0]}): Quản trị KHÔNG ghi được → thêm vào CONFIG_KEYS (functions/api/admin.js)`);
  ok(Config.PUBLIC_KEYS.includes(k) && (pub[k] === '1' || !wrote.has(k)), `${k} (đọc ở ${f[0]}): /api/config KHÔNG phát → thêm vào PUBLIC_KEYS (functions/api/config.js)`);
}
// mặc định 100% khi Quản trị chưa đặt; dòng đã đặt ('0') thắng mặc định
for (const k of Object.keys(Config.DEFAULTS)) { sql.exec(`DELETE FROM config WHERE k = '${k}'`); }
const def = await (await Config.onRequestGet({ request: new Request('https://lexkite.com/api/config'), env })).json();
for (const [k, v] of Object.entries(Config.DEFAULTS)) ok(def[k] === v, `${k}: chưa đặt → mặc định ${v}`);
await set({ city: '0', tphoto: '0' });
const off = await (await Config.onRequestGet({ request: new Request('https://lexkite.com/api/config'), env })).json();
ok(off.city === '0' && off.tphoto === '0', 'Quản trị đặt 0 thắng mặc định');
// công tắc kiểu giá trị '0' (không đuôi _kill) – giáo viên ảnh
const SW = ['tphoto', 'tphoto_pct', 'tmotion'];
await set(Object.fromEntries(SW.map(k => [k, '0'])));
const pub2 = await (await Config.onRequestGet({ request: new Request('https://lexkite.com/api/config'), env })).json();
for (const k of SW) ok(pub2[k] === '0', `${k}: đặt ở Quản trị phải tới được máy khách (CONFIG_KEYS + PUBLIC_KEYS)`);
await set({ la_kill: '1' }); ok(!sql.prepare("SELECT 1 FROM config WHERE k = 'la_kill'").get(), 'khoá lạ bị từ chối');
if (bad) { console.error(`✗ kill-keys: ${bad} lỗi`); process.exit(1); }
console.log(`✓ kill-keys: ${n} kiểm tra · ${keys.size} công tắc khẩn (${[...keys.keys()].sort().join(', ')}) đều ghi được ở Quản trị và tới được máy khách`);
