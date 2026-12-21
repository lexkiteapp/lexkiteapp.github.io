// 🧪 Đầu vào bất thường ở API công khai (không đăng nhập): thân JSON hợp lệ nhưng sai kiểu (null, số, mảng, đối tượng có toString hỏng…)
// phải nhận 4xx, KHÔNG ném ngoại lệ (Pages trả 500/1101) và KHÔNG 5xx. Gốc 22/12 (fuzz 10.797 lượt trên mọi endpoint): String({toString:1}) ném TypeError
// ngoài try ở /api/ai, /api/contact, /api/notices; thân `null` và mã/id kiểu đối tượng ở /api/challenge, /api/handoff rơi vào catch chung → 500.
// Chạy mã thật trên node:sqlite, không mạng. Dùng: node scripts/test/api-odd-input.mjs
import { sqliteD1, meter } from '../capacity/meter.mjs';
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗ ' + m); } };
globalThis.fetch = async () => { throw new TypeError('offline'); };
const env = { DB: meter(sqliteD1().raw).db };
const API = {}; for (const f of ['ai', 'contact', 'notices', 'challenge', 'handoff']) API[f] = await import(`../../functions/api/${f}.js`);
let ip = 0;
const post = async (f, body) => {
  const request = new Request('https://lexkite.com/api/' + f, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://lexkite.com', 'CF-Connecting-IP': '198.51.' + ((ip >> 8) & 255) + '.' + (ip++ & 255) }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  try { return (await API[f].onRequestPost({ request, env, waitUntil() {} })).status; } catch (e) { return 'ném ' + e.name; }
};
const WEIRD = [null, 0, -1, 1e308, 1.5, true, '', [], [[]], {}, { length: 5 }, { toString: 1 }, { valueOf: 1, toString: null }, '\u0000', '__proto__'];
const FIELDS = { ai: ['prompt', 'task', 'sys', 'lang', 'mode'], contact: ['name', 'email', 'msg', 'lang', 'hp', 'ms'], notices: ['id', 'act'], challenge: ['id', 'fl', 'pr', 'pid', 'lang'], handoff: ['blob', 'code'] };
const OPS = { ai: [undefined], contact: [undefined], notices: [undefined], challenge: ['create', 'reply'], handoff: ['put', 'get'] };
for (const f of Object.keys(API)) {
  for (const raw of ['null', '123', '"x"', 'true', '[]', '{}', '{"op":null}', '{"op":{"toString":1}}', '{"op":"__proto__"}']) { const s = await post(f, raw); ok(typeof s === 'number' && s < 500, `/api/${f} thân ${raw} → ${s} (cần 4xx)`); }
  for (const op of OPS[f]) for (const w of WEIRD) {
    const b = op ? { op } : {}; for (const k of FIELDS[f]) b[k] = w;
    const s = await post(f, b); ok(typeof s === 'number' && s < 500, `/api/${f}${op ? ' op ' + op : ''} mọi trường = ${JSON.stringify(w)} → ${s} (cần < 500)`);
  }
}
// Yêu cầu hợp lệ vẫn chạy như cũ
const blob = 'QUJDRA==', put = new Request('https://lexkite.com/api/handoff', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://lexkite.com', 'CF-Connecting-IP': '203.0.113.5' }, body: JSON.stringify({ op: 'put', blob }) });
const pr = await API.handoff.onRequestPost({ request: put, env, waitUntil() {} }), pj = await pr.json();
ok(pr.status === 200 && /^[A-Z2-9]{10}$/.test(pj.code || ''), 'handoff put hợp lệ → mã 10 ký tự: ' + pr.status);
const get = new Request('https://lexkite.com/api/handoff', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://lexkite.com', 'CF-Connecting-IP': '203.0.113.6' }, body: JSON.stringify({ op: 'get', code: String(pj.code).toLowerCase() }) });
const gr = await API.handoff.onRequestPost({ request: get, env, waitUntil() {} });
ok(gr.status === 200 && (await gr.json()).blob === blob, 'handoff get (mã chữ thường) → đúng gói: ' + gr.status);
if (bad) { console.error(`✗ api-odd-input: ${bad}/${n} lỗi`); process.exit(1); }
console.log(`✓ api-odd-input: ${n} kiểm tra – đầu vào sai kiểu ở API công khai không gây 5xx`);
process.exit(0);
