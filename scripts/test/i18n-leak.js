// Rà soát LẪN TIẾNG tự động: chạy app (jsdom) ở từng ngôn ngữ giao diện ≠ vi, đi qua mọi trang chính, báo mọi chữ tiếng Việt còn hiện ra.
//   node scripts/test/i18n-leak.js web [lang,lang…]   (mặc định: en,zh,ar – npm test; GitHub Action chạy đủ 14 ngôn ngữ)
// Mô phỏng dịch máy lúc chạy (contentTranslate) để chỉ còn lại lỗi THẬT: chữ không qua t(), vùng không được dịch, dữ liệu lưu sẵn bằng tiếng Việt…
// Bỏ qua phần cố ý giữ tiếng gốc: [translate="no"], [data-keep-vi], ô nhập. Thoát mã 1 nếu có lỗi (chặn ship).
const { JSDOM } = require('jsdom');
const fs = require('fs'), path = require('path');
const WEB = process.argv[2] || 'web';
const LANGS = (process.argv[3] || 'en,zh,ar').split(',');
// --gtx-down: mô phỏng dịch máy lúc chạy KHÔNG dùng được (Google 429/CORS, mất mạng) – chỉ còn bản dịch sẵn
//   (bản dịch sẵn web/i18n/content/<lang>.json vẫn dùng như trên mạng thật) – nội dung học vẫn KHÔNG được hiện tiếng Việt (docs/I18N-PIPELINE.md §2 quy tắc 6): chờ dịch thì ẩn (.tr-wait), lỗi thì về tiếng Anh.
const DOWN = process.argv.includes('--gtx-down');
// --slow-pre (cùng --gtx-down): bản dịch sẵn về MUỘN (8 s, mạng điện thoại chậm) sau khi trang đã vẽ và lượt dịch máy đã hỏng → khi bản dịch sẵn về phải tự dịch lại (27/10: #/letters, #/pron lộ tiếng Việt trên mobile ở e2e)
const DEEP = +((process.argv.find(a => /^--deep=\d+$/.test(a)) || '').slice(7)) || 0; // --deep=300
const SLOW = process.argv.includes('--slow-pre'), PRE_MS = 8000; let preT0 = 0;
const VI = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
const ROUTES = ['#/irregular', '#/confidence', '#/confidence/cafe', '#/confidence/toolkit', '#/confidence/daily', '#/home', '#/vocab', '#/library', '#/review', '#/practice', '#/path', '#/stats', '#/settings', '#/me', '#/skills', '#/tests', '#/phrases', '#/models', '#/grammar', '#/grammar/present-simple', '#/grammar/present-simple?view=full', '#/grammar/articles', '#/day/1', '#/day/2', '#/pron', '#/listening', '#/reading', '#/speaking', '#/write', '#/task1', '#/letters', '#/toeic', '#/toefl', '#/contact', '#/placement', '#/dict/sustainable', '#/topic/ngsl1', '#/topic/office-email', '#/model/t1-travel', '#/handsfree', '#/reflex', '#/courses', '#/course/ielts-writing', '#/paraphrase', '#/verb', '#/verb/went', '#/verb/can', '#/fix', '#/usage', '#/usage/interested', '#/usage/stop', '#/usage?c=verb', '#/usage/hardly', '#/usage/affect-effect', '#/home'];
const INDEX = fs.existsSync(path.join(WEB, 'app', 'index.html')) ? path.join(WEB, 'app', 'index.html') : path.join(WEB, 'index.html'); // WEB=extension/app → index.html nằm ngay trong đó
const html = fs.readFileSync(INDEX, 'utf8').replace(/<!--hero-->[\s\S]*?<!--\/hero-->/, '');
const scripts = [...html.matchAll(/<script(?: defer)? src="([^"]+)"><\/script>/g)].map(m => m[1]);
const tick = (ms = 40) => new Promise(r => setTimeout(r, ms));

const FULL = {}; // LEAK_OUT=<tệp>: ghi NGUYÊN VĂN từng chuỗi lọt (khóa cho en-src) để dịch theo lô
async function run(lang) {
  const dom = new JSDOM(html.replace(/<script(?: defer)? src="[^"]+"><\/script>/g, '').replace(/<link[^>]+>/g, ''), { url: 'http://localhost/app/?sandbox=1#/home', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, errors = [];
  w.localStorage.setItem('vb.uiLang', lang); w.localStorage.setItem('vb.geo', '-');
  w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.matchMedia = () => ({ matches: false });
  w.CSS = { escape: s => s }; w.console.error = () => {};
  // Dịch máy giả lập: mọi dòng → "⟦T⟧" (để chỉ còn lỗi không qua đường dịch nào)
  w.fetch = async url => {
    const u = String(url);
    if (DOWN && /\/api\/dictlookup\?src=gtx/.test(u)) return { ok: true, status: 200, json: async () => null, text: async () => 'null' }; // proxy khi Google 429/lỗi: 200 + null
    if (DOWN && /translate\.googleapis/.test(u)) return { ok: false, status: 429, json: async () => { throw new Error('429'); }, text: async () => '' };
    const cx = DOWN && u.match(/\/i18n\/content\/([a-z]{2})\.json$/), cf = cx && path.join(WEB, 'i18n', 'content', cx[1] + '.json');
    if (cf && fs.existsSync(cf)) { const j = JSON.parse(fs.readFileSync(cf, 'utf8')); if (SLOW) { preT0 = Date.now(); await new Promise(r => setTimeout(r, PRE_MS)); } return { ok: true, json: async () => j }; }
    if (/translate\.googleapis|\/api\/dictlookup\?src=gtx/.test(u)) { const q = decodeURIComponent((u.match(/[?&]q=([^&]*)/) || [])[1] || ''); const out = q.split('\n').map(() => 'T').join('\n'); return { ok: true, json: async () => (/dj=1/.test(u) ? { sentences: [{ trans: out }] } : [[[out]]]) }; }
    return { ok: false, json: async () => ({}), text: async () => '' };
  };
  for (const f of scripts) {
    try { w.eval(fs.readFileSync(path.join(WEB, f), 'utf8')); } catch (e) { errors.push(f + ': ' + e.message); }
    if (/i18n\.js$/.test(f)) for (const d of ['en', lang].filter((x, i, a) => a.indexOf(x) === i)) { const p = path.join(WEB, 'js/i18n', d + '.js'); if (fs.existsSync(p)) w.eval(fs.readFileSync(p, 'utf8')); }
  }
  if (!w.App) { console.log('nạp lỗi:', errors.slice(0, 5).join(' | ')); process.exit(2); }
  require('./lazyfix.js')(w, fs, path, WEB, errors);
  await tick(300); w.location.hash = '#/welcome/setup'; await tick(120); const q = s => w.document.querySelector(s); for (let i = 0; i < 60 && !q('#go'); i++) { if (q('#obNext')) q('#obNext').click(); await tick(100); } const go = q('#go'); if (go) go.click(); await tick(1500); // thiết lập từng bước (onboard.js): Tiếp tục tới màn cuối rồi Bắt đầu
  const leaks = new Map();
  const scan = route => {
    const tw = w.document.createTreeWalker(w.document.body, w.NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      const s = n.nodeValue.replace(/\s+/g, ' ').trim(); if (!s || !VI.test(s)) continue;
      const el = n.parentElement; if (!el || el.closest('script,style,[translate="no"],[data-keep-vi],textarea,[hidden],.tr-wait,.wn-tr')) continue;
      const where = (el.closest('[id]') || el).id || el.className || el.tagName;
      const k = s.slice(0, 80); if (!leaks.has(k)) leaks.set(k, `${route} · ${String(where).slice(0, 40)} · “${k}”`); if (process.env.LEAK_OUT) (FULL[lang] = FULL[lang] || new Map()).set(s, route);
    }
    w.document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => ['placeholder', 'title', 'aria-label'].forEach(a => { const v = el.getAttribute(a); if (v && VI.test(v) && !el.closest('[translate="no"],[data-keep-vi]')) { const k = a + ':' + v.slice(0, 60); if (!leaks.has(k)) leaks.set(k, `${route} · [${a}] · “${v.slice(0, 60)}”`); } }));
  };
  if (SLOW) { // vẽ trang TRƯỚC khi bản dịch sẵn về, đợi lượt dịch máy hỏng, rồi đợi bản dịch sẵn về → quét
    w.location.hash = '#/letters'; await tick(2200);
    const left = PRE_MS - (Date.now() - preT0); if (left > 0) await tick(left + 700); scan('#/letters (bản dịch sẵn về muộn)');
    w.location.hash = '#/pron'; await tick(700); scan('#/pron');
    return { leaks: [...leaks.values()], errors };
  }
  // --deep N: sau các route cố định, đi theo mọi liên kết #/… (BFS, tối đa N trang, như harvest-content) → bài học/đề/bước nằm sâu cũng bị quét (1/12/2026: bài ngữ pháp + Day 1 lọt tiếng Việt vì chỉ quét trang mục lục)
  const queue = [...(process.env.ROUTES ? process.env.ROUTES.split(',') : ROUTES)], seen = new Set(queue), SKIP = /^#\/(welcome|admin|logout|signin|auth|play|session|quiz\/|exam\/run)/; let visited = 0;
  while (queue.length && visited < 1 + (DEEP || queue.length)) {
    const r = queue.shift(); visited++; w.location.hash = r; await tick(DOWN ? 450 : 250); scan(r); w.document.body.classList.remove('bare');
    if (DEEP) w.document.querySelectorAll('a[href^="#/"]').forEach(a => { const h = a.getAttribute('href'); if (!seen.has(h) && !SKIP.test(h) && !(process.env.DEEP_SKIP && new RegExp(process.env.DEEP_SKIP).test(h)) && !/\/(dict|usage)\//.test(h)) { seen.add(h); queue.push(h); } });
  }
  return { leaks: [...leaks.values()], errors };
}

(async () => {
  let total = 0;
  for (const l of LANGS) {
    const { leaks, errors } = await run(l);
    total += leaks.length;
    console.log(`${leaks.length ? '✗' : '✓'} ${l}: ${leaks.length} chỗ lẫn tiếng Việt${errors.length ? ` · ${errors.length} lỗi nạp` : ''}`);
    const by = {}; leaks.forEach(x => { const [r, kind] = x.split(' · '); const k = r + ' ' + (kind.startsWith('[') ? kind : 'text'); by[k] = (by[k] || 0) + 1; }); console.log('   theo trang: ' + Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + '=' + v).join(', ')); leaks.filter(x => !/ · \[/.test(x)).slice(0, process.env.N ? +process.env.N : 40).forEach(x => console.log('   ' + x));
  }
  if (process.env.LEAK_OUT) fs.writeFileSync(process.env.LEAK_OUT, JSON.stringify(Object.fromEntries(Object.entries(FULL).map(([l, m]) => [l, Object.fromEntries(m)])), null, 1));
  console.log(total ? `✗ i18n-leak: ${total} chỗ lẫn tiếng` : '✓ i18n-leak: không lẫn tiếng Việt');
  process.exit(total && process.argv.includes('--strict') ? 1 : 0);
})();
