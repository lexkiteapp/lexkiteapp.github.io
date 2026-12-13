// Test luyện ngữ pháp zh/fi (chinese-course.md, finnish-course.md; CÙNG js/espr.js bảng TLC.zh/fi, gói thật web/packs/tl/zh|fi/drill): bảng App.zhGx/fiGx 15 ngôn ngữ, bundle zhpr/fipr (add-on EXT_NO), route, phiên A1 + B2 đúng/sai → giải thích sâu gx.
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


const appjs = fs.readFileSync(path.join(WEB, 'js/app.js'), 'utf8');
const loaded = []; App.loadScript = async src => { loaded.push(src); w.eval(fs.readFileSync(path.join(WEB, src), 'utf8')); };
const spoken = [], accents = [], rewards = []; UI.tts = (t, a) => { spoken.push(t); accents.push(a); }; App.reward = async d => { rewards.push(d); };
const fullOf = it => it[2].replace('___', it[3]).replace(/\s*\([^)]*\)/, '').trim(), sortT = a => a.slice().sort().join('|');
const solveBuild = (DR, wrong) => { // xếp câu (fi có khoảng trắng giữa từ; zh thì không có bài xếp)
  const bub = $('#lsnBub').textContent, tiles = [...w.document.querySelectorAll('#lsnBank [data-i]')], bank = sortT(tiles.map(x => x.textContent.trim()));
  const it = DR.find(i => i[0] === 'g' && i[5] && bub.includes(i[5]) && sortT(fullOf(i).split(/\s+/)) === bank); if (!it) return null;
  const used = new Set(), order = wrong ? tiles : fullOf(it).split(/\s+/).map(x => tiles.find(b => !used.has(b) && b.textContent.trim() === x && used.add(b)));
  order.forEach(b => b && b.click()); $('#lsnCheck').click(); return it;
};
for (const [tl, G, Gx] of [['zh', 'ZHX', 'zhGx'], ['fi', 'FIX', 'fiGx']]) {
  ok(L15.every(l => App[Gx][l] === `packs/tl/${tl}/drill/gx-${l}.js` && fs.existsSync(path.join(WEB, App[Gx][l]))), `${tl}: bảng ${Gx} 15 ngôn ngữ trỏ web/packs/tl/${tl}/drill, tệp có thật`);
  ok(new RegExp(`${tl}pr: \\['packs/tl/${tl}/drill/dr\\.js'\\]`).test(bun) && new RegExp(`'${tl}pr'`).test(appjs), `${tl}: bundle ${tl}pr ngoài cpack + add-on (EXT_NO) trả []`);
  ok(new RegExp(`\\n {4}${tl}: \\{[^\\n]*run: espTL\\('${tl}'\\)`).test(study), `${tl}: study.js MODES.${tl} → espr`);
  for (const lv of ['A1', 'B2']) {
    rewards.length = 0; accents.length = 0; loaded.length = 0;
    await App.espr(lv, undefined, tl); await tick(80);
    const DR = w[G] && w[G].dr && w[G].dr[lv];
    ok(!!DR && $('#lsn.lsn-v2') && $('#lsnBub') && $('#lsnCheck'), `${tl} ${lv}: gói câu + khung lesson-question`);
    if (!DR) continue;
    const sq = x => x.replace(/\s+/g, ''), find = () => {
      const txt = sq($('#lsnBub').textContent), shown = $$('#lsnBody .lsn-opt').map(o => o.dataset.o).sort().join('|');
      return DR.find(it => { const [a, b] = it[2].split('___'), i = txt.indexOf(sq(a)); return i >= 0 && txt.indexOf(sq(b), i + sq(a).length) >= 0 && [...it[4]].sort().join('|') === shown; });
    };
    let wrongSeen = false, whySeen = false;
    for (let q = 0; q < 10; q++) {
      const wrong = q === 3;
      if ($('#lsnBank')) { const b = solveBuild(DR, wrong); ok(!!b, `${tl} ${lv} câu ${q + 1}: xếp câu tìm thấy trong dữ liệu`); if (!b) break; await tick();
        const fb = $('#lsnFoot'); ok(!!fb && !!$('#lsnNext'), `${tl} ${lv} câu ${q + 1}: phản hồi + Tiếp tục`); if (wrong) { wrongSeen = /bad/.test(fb.className); whySeen = !!w[G].gx.en[b[1]] && fb.textContent.includes(w[G].gx.en[b[1]][1].slice(0, 20)); } $('#lsnNext').click(); await tick(); continue; }
      const it = find(); ok(!!it, `${tl} ${lv} câu ${q + 1}: tìm thấy trong dữ liệu`); if (!it) break;
      const opts = $$('#lsnBody .lsn-opt'); ok(opts.length >= 3, `${tl} ${lv} câu ${q + 1}: ≥ 3 phương án`);
      (wrong ? opts.find(o => o.dataset.o !== it[3]) : opts.find(o => o.dataset.o === it[3])).click(); $('#lsnCheck').click(); await tick();
      const fb = $('#lsnFoot'); ok(!!fb && !!$('#lsnNext'), `${tl} ${lv} câu ${q + 1}: phản hồi + Tiếp tục`);
      if (wrong) { wrongSeen = /bad/.test(fb.className); whySeen = !!w[G].gx.en[it[1]] && fb.textContent.includes(w[G].gx.en[it[1]][1].slice(0, 20)); }
      $('#lsnNext').click(); await tick();
    }
    ok(wrongSeen && whySeen, `${tl} ${lv}: sai → phản hồi sai + giải thích sâu (gx) của điểm ngữ pháp`);
    ok(!!$('#lsnAgain') && rewards.length === 1, `${tl} ${lv}: màn kết + thưởng một lần`);
    ok(loaded.every(s => s.startsWith(`packs/tl/${tl}/`)), `${tl} ${lv}: chỉ tải gói web/packs/tl/${tl}`);
  }
}
process.exit(fails ? 1 : 0);
