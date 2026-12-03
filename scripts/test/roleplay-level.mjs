// 🎭 Trình độ chọn sẵn ở brief nhập vai (#/roleplay/<id>) – chạy roleplay.js + roleplay-hub.js + khung sinh st/v2/roleplay-brief.js thật với kịch bản thật (salary).
// Hồi quy #2891: Stitch A4 (#2821) đổi brief sang khung v2 (không còn .rp-seg) → e2e Journey J2 tìm sai chỗ. Ở đây canh HÀNH VI (không phụ thuộc class):
// máy mới = B2 chọn sẵn (đúng một nút aria-pressed="true" trong nhóm role="group"), mức đã lưu được giữ khi quay lại, bấm mức khác → dựng lại + lưu, "Bắt đầu" dùng đúng mức.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const read = f => fs.readFileSync(f, 'utf8');
const mk = (stored) => {
  const ls = {}; if (stored !== undefined) ls['vb.rp.level'] = JSON.stringify(stored);
  const log = { chat: [], html: '' }, routes = {}, handlers = [];
  const view = { set innerHTML(v) { log.html = v; }, get innerHTML() { return log.html; },
    querySelectorAll: sel => sel === '[data-lv]' ? [...log.html.matchAll(/data-lv="(\d)"/g)].map(m => ({ getAttribute: () => m[1], addEventListener: (n, f) => handlers.push([m[1], f]) })) : [],
    querySelector: sel => sel === '#rpGo' ? { addEventListener: (n, f) => { log.go = f; } } : null };
  const c = { console, Date, Math, JSON, Object, Array, Set, Map, String, Number, RegExp, Promise, Error, setTimeout, clearTimeout };
  c.self = c.window = c; c.t = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
  c.localStorage = { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); } };
  c.location = { hash: '#/roleplay/salary', hostname: 'localhost' }; c.navigator = {};
  c.I18N = { lang: () => 'vi' }; c.UI = { $: () => ({}), $$: () => [], esc: s => String(s), toast() {}, icon: n => n };
  c.document = { body: { classList: { remove() {} } }, createElement: () => ({}), head: { appendChild() {} } };
  c.App = { state: { settings: {} }, routes, view, ux1On: () => true, loadCss: async () => {}, bindCommon() {}, need: async () => {} };
  vm.createContext(c);
  for (const f of ['web/js/roleplay/data-a.js', 'web/js/st/v2/roleplay-list.js', 'web/js/st/v2/roleplay-brief.js', 'web/js/roleplay.js', 'web/js/roleplay-hub.js']) vm.runInContext(read(f), c, { filename: f });
  c.ST2.mount = (v, k, d) => { const tpl = c.ST2[k](d); v.innerHTML = tpl.header + tpl.main + tpl.nav; };
  return { c, routes, log, ls, handlers };
};
const pressed = html => [...html.matchAll(/<button[^>]*data-lv="(\d)"[^>]*aria-pressed="true"[^>]*><span>([^<]*)<\/span>/g)].map(m => m[2]);
const flush = () => new Promise(r => setTimeout(r, 0));

// 1. Máy mới (chưa lưu mức): brief công sở chọn sẵn B2, đúng một nút được nhấn, nằm trong nhóm role="group"
{ const { routes, log } = mk(); await routes.roleplay('salary'); await flush();
  assert.deepEqual(pressed(log.html), ['B2'], 'máy mới: B2 chọn sẵn (một nút aria-pressed="true")');
  assert.match(log.html, /role="group"[^>]*>[^]*?data-lv="1" aria-pressed="true"/, 'nút chọn sẵn ở trong nhóm role="group" (hook e2e Journey J2)'); }

// 2. Đã lưu C1 → quay lại brief vẫn C1; mức hỏng trong bộ nhớ → về B2
{ const { routes, log } = mk(2); await routes.roleplay('salary'); await flush(); assert.deepEqual(pressed(log.html), ['C1'], 'mức đã lưu được giữ khi quay lại');
  const b = mk('x'); await b.routes.roleplay('salary'); await flush(); assert.deepEqual(pressed(b.log.html), ['B2'], 'mức hỏng → mặc định B2'); }

// 3. Bấm B1 → lưu + dựng lại với B1; "Bắt đầu hội thoại" dùng mức đang chọn
{ const { c, routes, log, ls, handlers } = mk(); await routes.roleplay('salary'); await flush();
  handlers.find(h => h[0] === '0')[1](); await flush();
  assert.equal(ls['vb.rp.level'], '0', 'bấm B1 → lưu mức'); assert.deepEqual(pressed(log.html), ['B1'], 'dựng lại với B1');
  let got = null; c.App.rp.chat = (s, L) => { got = [s.id, L]; }; log.go(); assert.deepEqual(got, ['salary', 0], 'Bắt đầu → chat với mức đang chọn'); }
console.log('✓ roleplay-level: B2 chọn sẵn, giữ mức đã lưu, đổi mức + bắt đầu đúng mức');
