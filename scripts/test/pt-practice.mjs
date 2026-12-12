// Test luyện ngữ pháp + phát âm pt-BR (portuguese-course.md W2/W3/W7; CÙNG js/espr.js bảng TLC.pt và cpack/es-app/pron-ui.js bảng TLX.pt, gói thật web/packs/tl/pt):
// (a) bảng App.ptGx/ptPx 15 ngôn ngữ trỏ web/packs (ngoài cpack), bundle ptpr/ptpx, route pt/ptp; (b) jsdom: phiên ngữ pháp A1 + B2 (cấp riêng của pt) trên khung Stitch;
// (c) phát âm: danh sách 12 chủ đề → cặp tối thiểu (pt-BR, phương án lang=pt) → chính tả thiếu dấu vẫn đúng kèm nhắc; khoá lk.pt.* không đụng es/fr.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import jsdom from 'jsdom';
const require = createRequire(import.meta.url), WEB = 'web', L15 = ['en', 'vi', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'];
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('✗', m); } else console.log('✓', m); };
const html = fs.readFileSync(path.join(WEB, 'app', 'index.html'), 'utf8'), scripts = [...html.matchAll(/<script(?: defer)? src="([^"]+)"><\/script>/g)].map(m => m[1]);
const vc = new jsdom.VirtualConsole(), errors = []; vc.on('jsdomError', e => { if (!/Not implemented|Could not parse CSS/.test(e.message)) errors.push(e.message); });
const dom = new jsdom.JSDOM(html.replace(/<!--hero-->[\s\S]*?<!--\/hero-->/, '').replace(/<script(?: defer)? src="[^"]+"><\/script>/g, '').replace(/<link[^>]+>/g, ''), { url: 'http://localhost/app/#/practice', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.CSS = { escape: s => s };
w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
for (const f of scripts) { try { w.eval(fs.readFileSync(path.join(WEB, f), 'utf8')); } catch (e) { errors.push(f + ': ' + e.message); } }
require('./lazyfix.js')(w, fs, path, WEB, errors);
const tick = (ms = 20) => new Promise(r => setTimeout(r, ms)); for (let k = 0; k < 100 && !w.document.querySelector('#modeGrid'); k++) await tick(100);
ok(!errors.length, 'nạp mã + bundle không lỗi' + (errors.length ? ': ' + errors.join(' | ') : ''));
const { App, UI } = w, $ = s => w.document.querySelector(s), $$ = s => [...w.document.querySelectorAll(s)];

// (a) bảng + bundle + route
ok(L15.every(l => App.ptGx[l] === `packs/tl/pt/drill/gx-${l}.js` && App.ptPx[l] === `packs/tl/pt/px-${l}.js` && fs.existsSync(path.join(WEB, App.ptGx[l])) && fs.existsSync(path.join(WEB, App.ptPx[l]))) && Object.keys(App.ptGx).length === 15 && Object.keys(App.ptPx).length === 15, 'App.ptGx/ptPx: 15 ngôn ngữ, gói có thật trong web/packs/tl/pt');
const bun = fs.readFileSync(path.join(WEB, 'js/bundles.js'), 'utf8'), study = fs.readFileSync(path.join(WEB, 'js/study.js'), 'utf8');
ok(/ptpr: \['packs\/tl\/pt\/drill\/dr\.js'\]/.test(bun) && /ptpx: \['packs\/tl\/pt\/px\.js'\]/.test(bun), 'bundle ptpr/ptpx trỏ web/packs (không thêm byte cpack)');
ok(/\n {4}pt: \{[^\n]*App\.espr\(q\.get\('lv'\), q\.get\('p'\), 'pt'\)/.test(study) && /\n {4}ptp: \{[^\n]*App\.espron\(q\.get\('tp'\), q\.get\('m'\), 'pt'\)/.test(study), 'study.js: MODES.pt → espr(…, pt), MODES.ptp → espron(…, pt)');

const loaded = []; App.loadScript = async src => { loaded.push(src); w.eval(fs.readFileSync(path.join(WEB, src), 'utf8')); };
const spoken = [], accents = [], rewards = []; UI.tts = (t, a) => { spoken.push(t); accents.push(a); }; App.reward = async d => { rewards.push(d); };

// Xếp câu (b, docs/TARGET-PARITY.md P1): tìm câu theo bản dịch + bộ thẻ, xếp đúng (hoặc giữ thứ tự xáo khi cố sai)
const fullOf = it => it[2].replace('___', it[3]).replace(/\s*\([^)]*\)/, '').trim(), sortT = a => a.slice().sort().join('|');
const solveBuild = (DR, wrong) => {
  const bub = $('#lsnBub').textContent, tiles = [...w.document.querySelectorAll('#lsnBank [data-i]')], bank = sortT(tiles.map(x => x.textContent.trim()));
  const it = DR.find(i => i[0] === 'g' && i[5] && bub.includes(i[5]) && sortT(fullOf(i).split(/\s+/)) === bank); if (!it) return null;
  const used = new Set(), order = wrong ? tiles : fullOf(it).split(/\s+/).map(x => tiles.find(b => !used.has(b) && b.textContent.trim() === x && used.add(b)));
  order.forEach(b => b && b.click()); $('#lsnCheck').click(); return it;
};
// (b) ngữ pháp: A1 rồi B2 (pt có thêm B2 so với es/fr)
for (const lv of ['A1', 'B2']) {
  rewards.length = 0; spoken.length = 0; accents.length = 0;
  await App.espr(lv, undefined, 'pt'); await tick(60);
  ok(w.PTX && w.PTX.dr && w.PTX.dr[lv] && $('#lsn.lsn-v2') && $('#lsnBub') && $('#lsnCheck'), `${lv}: gói câu pt + khung Stitch lesson-question`);
  // khớp CẢ câu (vế trước rồi vế sau ___) + đúng bộ phương án đang hiện: có câu khuyết ở đầu/cuối (vế rỗng khớp mọi câu) và câu cùng khung khác đáp án ("São ___ horas.")
  const DR = w.PTX.dr[lv], sq = x => x.replace(/\s+/g, ''), find = () => { const txt = sq($('#lsnBub').textContent), shown = $$('#lsnBody .lsn-opt').map(o => o.dataset.o).sort().join('|'); const all = DR.filter(it => { const [a, b] = it[2].split('___'), i = txt.indexOf(sq(a)); return i >= 0 && txt.indexOf(sq(b), i + sq(a).length) >= 0 && [...it[4]].sort().join('|') === shown; }), opts = [...w.document.querySelectorAll('#lsnBody .lsn-opt')].map(o => o.dataset.o); return (opts.length ? all.find(it => opts.includes(it[3])) : null) || all[0]; }; // cùng khung câu có thể khớp nhiều mục → chọn mục có đáp án trong phương án
  let wrongSeen = false, whySeen = false, built = 0;
  for (let q = 0; q < 10; q++) {
    const wrong = q === 3;
    if ($('#lsnBank')) { const it = solveBuild(DR, wrong); ok(!!it && $('#lsnAns').lang === 'pt', `${lv} câu ${q + 1}: xếp câu (thẻ lang=pt) tìm thấy trong dữ liệu`); if (!it) break; built++; await tick();
      const fb = $('#lsnFoot'); ok(!!fb && !!$('#lsnNext'), `${lv} câu ${q + 1}: phản hồi + Tiếp tục`); if (wrong) { wrongSeen = /bad/.test(fb.className); whySeen = fb.textContent.includes(w.PTX.gx.en[it[1]][1].slice(0, 20)); }
      $('#lsnNext').click(); await tick(); continue; }
    const it = find(); ok(!!it, `${lv} câu ${q + 1}: tìm thấy trong dữ liệu`); if (!it) break;
    const opts = $$('#lsnBody .lsn-opt'); ok(opts.length >= 3, `${lv} câu ${q + 1}: ≥ 3 phương án`);
    (wrong ? opts.find(o => o.dataset.o !== it[3]) : opts.find(o => o.dataset.o === it[3])).click(); $('#lsnCheck').click(); await tick();
    const fb = $('#lsnFoot'); ok(!!fb && !!$('#lsnNext'), `${lv} câu ${q + 1}: phản hồi + Tiếp tục`);
    if (wrong) { wrongSeen = /bad/.test(fb.className); whySeen = fb.textContent.includes(w.PTX.gx.en[it[1]][1].slice(0, 20)); }
    $('#lsnNext').click(); await tick();
  }
  ok(wrongSeen && whySeen, `${lv}: sai → phản hồi sai + giải thích điểm ngữ pháp`);
  ok(built > 0, `${lv}: phiên có bài xếp câu (${built})`);
  ok(!!$('#lsnAgain') && rewards.length === 1, `${lv}: màn kết + thưởng một lần`);
  ok(accents.every(a => a === 'pt-BR'), `${lv}: đọc câu bằng giọng pt-BR`);
}
ok(w.localStorage.getItem('lk.pt.lv') === 'B2' && !w.localStorage.getItem('lk.fr.lv'), 'cấp lưu ở lk.pt.lv (B2 hợp lệ cho pt), không đụng fr');
ok(loaded.every(s => s.startsWith('packs/tl/pt/')), 'chỉ tải gói web/packs/tl/pt');

// (c) phát âm
await App.espron(undefined, undefined, 'pt'); await tick(60);
const PX = w.PTX.px, withPairs = PX.filter(p => p.p.length).length;
ok($$('section.card').length === PX.length && PX.length === 12 && $$('[data-px]')[0].lang === 'pt' && $$('a.btn[href*="/practice/ptp?"][href*="m=pp"]').length === withPairs, `danh sách: 12 chủ đề, từ mẫu lang=pt, ${withPairs} chủ đề có cặp tối thiểu, liên kết #/practice/ptp`);
accents.length = 0; $('[data-px]').click(); ok(accents[0] === 'pt-BR', 'bấm từ mẫu → giọng pt-BR');
const tp = PX.find(p => p.p.length).i;
await App.espron(tp, 'pp', 'pt'); await tick(60); spoken.length = 0;
for (let q = 0; q < 8 && $('#lsnCheck'); q++) {
  await tick(300); const target = spoken[spoken.length - 1], opts = $$('#lsnBody .lsn-opt');
  ok(opts.length === 2 && opts.some(o => o.dataset.o === target) && opts.every(o => o.lang === 'pt'), `pp câu ${q + 1}: 2 phương án lang=pt gồm từ vừa đọc`);
  opts.find(o => o.dataset.o === target).click(); $('#lsnCheck').click(); await tick(); $('#lsnNext').click(); await tick();
}
ok(!!$('#lsnAgain') && JSON.parse(w.localStorage.getItem('lk.pt.px'))[tp].n >= 1 && !w.localStorage.getItem('lk.fr.px') && !w.localStorage.getItem('lk.es.px'), 'pp: màn kết; tiến bộ ở lk.pt.px (không lẫn es/fr)');
const tpd = PX.find(p => p.e.filter(([x]) => x.normalize('NFD').replace(/[̀-ͯ]/g, '') !== x).length >= 3).i;
await App.espron(tpd, 'dc', 'pt'); await tick(60); spoken.length = 0; let noteSeen = 0;
for (let q = 0; q < 8 && $('#lsnCheck'); q++) {
  await tick(300); const word = spoken[spoken.length - 1], inp = $('#lsnIn'); ok(!!inp && inp.lang === 'pt', `dc câu ${q + 1}: ô gõ lang=pt`);
  const bare = word.normalize('NFD').replace(/[̀-ͯ]/g, ''); inp.value = bare; inp.dispatchEvent(new w.Event('input')); $('#lsnCheck').click(); await tick();
  const fb = $('#lsnFoot'); ok(/ok/.test(fb.className), `dc câu ${q + 1}: gõ thiếu dấu vẫn đúng`); if (bare !== word && /ã, ç, é/.test(fb.textContent)) noteSeen++;
  $('#lsnNext').click(); await tick();
}
ok(noteSeen >= 1, `dc: thiếu dấu → nhắc (ã, ç, é…) (${noteSeen} lần)`);
// (d) lộ trình ngày + cuộc gọi pt (CÙNG day-ui.js bảng TLD.pt; gói web/packs/tl/pt, từ ở web/packs/pt)
w.fetch = async u => { const m = /(packs\/pt\/[\w-]+\.json)\?v=\w+$/.exec(String(u)); if (!m) return { ok: false, status: 404, json: async () => ({}) }; const s = fs.readFileSync(path.join(WEB, m[1]), 'utf8'); return { ok: true, status: 200, json: async () => JSON.parse(s) }; };
App.loadCss = async () => {}; loaded.length = 0;
ok(w.Target.homeOf('pt') === '#/practice/ptd' && w.Target.table('pt').ready !== false && !w.Target.enabled('pt'), 'Target.pt: home #/practice/ptd, sẵn sàng nhưng mặc định tắt');
await App.ptday(); await tick(80);
ok($('.tp-today a.tp-go[href="#/practice/ptd?d=1"]') && w.PTX.dy.g.length === 230, 'hub lộ trình pt: 230 ngày, nút Bắt đầu ngày 1');
await App.ptday('5'); await tick(80);
const d5 = w.PTX.dyp(4, w.PTX.dy);
ok($('#ds-g') && $(`a[href^="#/practice/pt?lv=A1&p=${d5[2]}"]`) && $('a[href^="#/practice/ptp?tp="]') && $(`a[href="#/call/${d5[6]}"]`), 'ngày 5: ngữ pháp + phát âm + cuộc gọi ' + d5[6]);
ok(w.CALLS.filter(c => c.tl === 'pt').length === 48 && w.CallEngine.TLX.pt && w.CallX.UNSAFE_X.pt.test('que merda') && w.CallX.SAFE_SAY.pt, 'gói cl.js: 48 cuộc gọi tl:pt + bảng engine/an toàn pt');
ok(!errors.length, 'lộ trình pt không lỗi: ' + errors.join(' | '));
w.close(); process.exit(fails ? 1 : 0);
