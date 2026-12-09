// Test màn luyện tiếng Pháp #/practice/fr (CÙNG web/js/espr.js với es – french-course.md W2; bản sao es-practice.mjs theo tl): jsdom chạy trọn 1 phiên trên khung Stitch bài học có sẵn.
// Kiểm: dựng màn đúng khung · điền từ (trắc nghiệm) + chia động từ (gõ, qua QE.gradeGap) · thiếu dấu tilde vẫn đúng kèm nhắc · giải thích theo ngôn ngữ người học · màn kết + thưởng.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import jsdom from 'jsdom';
const require = createRequire(import.meta.url), WEB = 'web';
let total = 0, fails = 0; const ok = (c, m) => { total++; if (!c) { fails++; console.error('✗', m); } else console.log('✓', m); };
const html = fs.readFileSync(path.join(WEB, 'app', 'index.html'), 'utf8'), scripts = [...html.matchAll(/<script(?: defer)? src="([^"]+)"><\/script>/g)].map(m => m[1]);
const vc = new jsdom.VirtualConsole(), errors = []; vc.on('jsdomError', e => { if (!/Not implemented|Could not parse CSS/.test(e.message)) errors.push(e.message); });
const dom = new jsdom.JSDOM(html.replace(/<!--hero-->[\s\S]*?<!--\/hero-->/, '').replace(/<script(?: defer)? src="[^"]+"><\/script>/g, '').replace(/<link[^>]+>/g, ''), { url: 'http://localhost/app/#/practice/fr?lv=A1', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.CSS = { escape: s => s };
w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
for (const f of scripts) { try { w.eval(fs.readFileSync(path.join(WEB, f), 'utf8')); } catch (e) { errors.push(f + ': ' + e.message); } }
require('./lazyfix.js')(w, fs, path, WEB, errors);
const tick = (ms = 20) => new Promise(r => setTimeout(r, ms)); await tick(150);
ok(!errors.length, 'nạp mã + bundle espr/frpr không lỗi' + (errors.length ? ': ' + errors.join(' | ') : ''));
const { App, UI } = w, $ = s => w.document.querySelector(s);
const loaded = []; App.loadScript = async src => { loaded.push(src); w.eval(fs.readFileSync(path.join(WEB, src), 'utf8')); };
let spoken = [], rewards = []; UI.tts = t => { spoken.push(t); }; App.reward = async d => { rewards.push(d); };
ok(typeof App.espr === 'function', 'App.espr có');
await App.espr('A1', undefined, 'fr'); await tick(50);
ok(w.FRX && w.FRX.dr && loaded.some(s => /gx-/.test(s)), 'dữ liệu cpack/fr: câu hỏi (trong gói espr) + giải thích theo ngôn ngữ');
ok($('#lsn.lsn-v2') && $('#lsnBub') && $('#lsnCheck'), 'khung Stitch lesson-question dựng');
const DR = w.FRX.dr.A1, find = () => { const txt = $('#lsnBub').textContent.replace(/\s+/g, ' '); const all = DR.filter(it => { const [a, b] = it[2].split('___'); return txt.includes(a.trim()) && txt.includes(b.trim()) && ($('#lsnIn') ? it[0] === 'c' : it[0] === 'g'); }), opts = [...w.document.querySelectorAll('#lsnBody .lsn-opt')].map(o => o.dataset.o); return (opts.length ? all.find(it => opts.includes(it[3])) : null) || all[0]; }; // cùng khung câu có thể khớp nhiều mục → chọn mục có đáp án trong phương án
// Xếp câu (b, docs/TARGET-PARITY.md P1): tìm câu theo bản dịch + bộ thẻ, xếp đúng (hoặc giữ thứ tự xáo khi cố sai)
const fullOf = it => it[2].replace('___', it[3]).replace(/\s*\([^)]*\)/, '').trim(), sortT = a => a.slice().sort().join('|');
const solveBuild = (DR, wrong) => {
  const bub = $('#lsnBub').textContent, tiles = [...w.document.querySelectorAll('#lsnBank [data-i]')], bank = sortT(tiles.map(x => x.textContent.trim()));
  const it = DR.find(i => i[0] === 'g' && i[5] && bub.includes(i[5]) && sortT(fullOf(i).split(/\s+/)) === bank); if (!it) return null;
  const used = new Set(), order = wrong ? tiles : fullOf(it).split(/\s+/).map(x => tiles.find(b => !used.has(b) && b.textContent.trim() === x && used.add(b)));
  order.forEach(b => b && b.click()); $('#lsnCheck').click(); return it;
};
let typed = 0, cloze = 0, built = 0, wrongSeen = false, whySeen = false;
for (let q = 0; q < 10; q++) {
  const wrong = q === 3, isB = !!$('#lsnBank'), it = isB ? solveBuild(DR, wrong) : find(); ok(!!it, `câu ${q + 1}: tìm thấy trong dữ liệu`); if (!it) break;
  if (isB) { built++; ok($('#lsnAns').lang === 'fr' && !$('#lsnPlay').hidden, 'xếp câu: hàng thẻ lang=fr + nút nghe'); }
  else if (it[0] === 'c') {
    typed++; const inp = $('#lsnIn'); ok(!!inp && inp.lang === 'fr', 'chia động từ: ô gõ');
    inp.value = wrong ? 'zzz' : (q === 4 ? it[3].normalize('NFD').replace(/[̀-ͯ]/g, '') : it[3]); inp.dispatchEvent(new w.Event('input')); $('#lsnCheck').click();
  } else {
    cloze++; const opts = [...w.document.querySelectorAll('#lsnBody .lsn-opt')]; ok(opts.length >= 3, 'điền từ: ≥ 3 phương án');
    (wrong ? opts.find(o => o.dataset.o !== it[3]) : opts.find(o => o.dataset.o === it[3])).click(); $('#lsnCheck').click();
  }
  await tick(); const fb = $('#lsnFoot');
  ok(!!fb && !!$('#lsnNext'), `câu ${q + 1}: tấm phản hồi + Tiếp tục`);
  if (wrong) { wrongSeen = /bad/.test(fb.className); whySeen = fb.textContent.includes(w.FRX.gx.en[it[1]][1].slice(0, 20)); }
  $('#lsnNext').click(); await tick();
}
ok(wrongSeen, 'trả lời sai → phản hồi sai'); ok(whySeen, 'phản hồi có giải thích của điểm ngữ pháp (ngôn ngữ người học)');
ok(cloze > 0 && typed > 0 && built > 0, `phiên xen điền từ (${cloze}), xếp câu (${built}) và chia động từ (${typed})`);
ok(!!$('#lsnAgain') && rewards.length === 1 && rewards[0].xp >= 10, 'màn kết + ghi thưởng một lần');
ok(spoken.length > 0 && spoken.every(s => !/___|\(/.test(s)), 'đọc câu hoàn chỉnh (không còn ___ hay (động từ))');
// Thẻ ghi nhớ trước bài khi mở theo điểm ngữ pháp (p=…): quy tắc + ví dụ có nghe → Bắt đầu → câu hỏi
{ const pid = w.FRX.dr.A1.find(i => i[0] === 'g')[1]; spoken = []; await App.espr('A1', pid, 'fr'); await tick(50);
  const bub = $('#lsnBub').textContent, exs = [...w.document.querySelectorAll('#lsnBody .lsn-exs')];
  ok(bub.includes(w.FRX.gx.en[pid][0]) && bub.includes(w.FRX.gx.en[pid][1].slice(0, 20)) && exs.length >= 1 && !$('#lsnCheck').disabled, 'thẻ ghi nhớ: tên + giải thích điểm ngữ pháp + câu ví dụ, nút Bắt đầu bật');
  await tick(350); exs[0].click(); ok(spoken.length >= 1 && spoken.every(s => !/___/.test(s)), 'bấm câu ví dụ → đọc câu hoàn chỉnh');
  $('#lsnCheck').click(); await tick(); ok(!$('#lsnBody .lsn-exs') && !!($('#lsnBody .lsn-opt') || $('#lsnBank') || $('#lsnIn')), 'Bắt đầu → câu hỏi đầu tiên'); }
// cấp phát hành ngoài cpack (C1/C2: packs/fr/dr2.js + gx2-<ngôn ngữ>.js)
for (const lv of ['C1', 'C2']) {
  loaded.length = 0; await App.espr(lv, undefined, 'fr'); await tick(50);
  const D = w.FRX.dr[lv] || [], bub = ($('#lsnBub') || { textContent: '' }).textContent;
  ok(D.length > 90 && loaded.some(s => /^packs\/fr\/gx2-\w+\.js$/.test(s)) && !!$('#lsn.lsn-v2') && !!bub, `${lv}: ${D.length} câu từ packs/fr/dr2.js + giải thích gx2`);
  ok(D.every(it => (w.FRX.gx2.en[it[1]] || [])[1]) && $('#lsn').textContent.includes(lv + ' · '), `${lv}: mọi câu có giải thích; chip hiện tên điểm ngữ pháp`);
}
w.close(); process.exit(fails ? 1 : 0);
