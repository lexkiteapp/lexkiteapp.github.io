// Đáp án & sổ từ đúng (owner 11/12): không hai đáp án cùng đúng, không "km" cho kilometres, không IPA số ít cho từ số nhiều, không thẻ "and – và".
//  1) Distract.distinct / isFunc + phương án nhiễu của 60 giây, nghe chọn nghĩa, turbo trên TOÀN kho từ thật
//  2) Dict: inflectIpa, unUnit, asForm · Lex: chính tả Anh ↔ Mỹ
//  3) Nguồn luyện (study.js pool), thẻ tự thêm (path-day/path-reward/path/placement), Sổ lỗi sai của game có ref + answer
// Chạy: node scripts/test/learn-correct.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗', m); } };
const rd = f => fs.readFileSync('web/' + f, 'utf8');
const g = { document: { addEventListener() {}, getElementById: () => ({}) }, localStorage: { getItem: () => null }, console, setTimeout, clearTimeout, TextEncoder, AbortController, URL, t: k => k }; g.self = g.window = g; vm.createContext(g);
const bw = {}; new Function('window', rd('js/bundles.js'))(bw);
for (const f of ['js/data.js', ...bw.LK_BUNDLES.words, 'js/dictionary.js']) vm.runInContext(rd(f), g);
vm.runInContext(rd('js/lex.js').replace('const isNode =', 'const isNode = false &&'), g);
const D = g.Distract, mean = x => x.vi, all = g.IELTS_DATA.TOPICS.flatMap(t => t.words).filter(w => w.vi), by = new Map(all.map(w => [w.word.toLowerCase(), w])), W = w => by.get(w);
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const cut = k => { const i = Math.floor(rnd() * (all.length - k)); return all.slice(i, i + k); };

{ // 1) phương án
  vm.runInContext(rd('cpack/play-app/play-blitz.js'), g); const O = g.PlayBlitz.core.options;
  let dup = 0, made = 0, short = 0;
  for (let r = 0; r < 3000; r++) { const P = cut(60), w = P[Math.floor(rnd() * 60)], o = O(w, 'mean', P, mean, rnd); if (!o) { short++; continue; } made++; if (o.length !== 4 || new Set(o).size !== 4 || o.filter(x => x === w.vi).length !== 1) dup++; else if (o.some(l => l !== w.vi && P.filter(x => x.vi === l).every(x => D.nearSynonym(w, x, mean)))) dup++; }
  ok(made > 2900 && short < 30, `60 giây: vẫn đủ 4 lựa chọn (${made}/3000)`); ok(!dup, `60 giây: ${dup} câu có 2 đáp án cùng đúng`);
  const lis = [{ word: 'their', ipa: '/ðeə/', vi: 'của họ' }, { word: 'there', ipa: '/ðeə/', vi: 'ở đó' }, { word: 'cat', ipa: '/kæt/', vi: 'mèo' }, { word: 'dog', ipa: '/dɒɡ/', vi: 'chó' }, { word: 'sun', ipa: '/sʌn/', vi: 'mặt trời' }];
  ok(!O(lis[0], 'listen', lis, mean, rnd).includes('there'), 'câu nghe: không có từ đồng âm trong phương án');
  let pair = 0, few = 0; for (let r = 0; r < 2000; r++) { const P = cut(20), it = D.distinct(P, 6, { mean }); if (it.length < 6) few++; const k = it.map(mean).map(x => x.toLowerCase()); if (new Set(k).size !== k.length) pair++; for (let a = 0; a < it.length; a++) for (let b = a + 1; b < it.length; b++) if (D.nearSynonym(it[a], it[b], mean)) { pair++; a = 9; break; } }
  ok(!pair, `ghép từ: ${pair} ván có hai từ cùng nghĩa`); ok(few < 5, `ghép từ: vẫn đủ 6 cặp (${few} ván thiếu)`);
  ok(D.distinct([{ word: 'no', vi: 'không' }, { word: 'not', vi: 'không' }, { word: 'cat', vi: 'mèo' }], 3, { mean }).length === 2, 'không bao giờ 2 ô cùng nhãn nghĩa');
  // nghe chọn nghĩa (ôn tập)
  const cards = Object.fromEntries([['begin', 'bắt đầu', 'v'], ['start', 'bắt đầu, khởi động', 'v'], ['commence', 'bắt đầu', 'v'], ['eat', 'ăn', 'v'], ['sleep', 'ngủ', 'v'], ['river', 'con sông', 'n']].map(([w, vi, pos]) => [w, { word: w, vi, pos, srs: { reps: 1, last: 1 } }]));
  g.App = { state: { cards, settings: {} }, meanOf: mean }; vm.runInContext(rd('js/study-modes.js'), g);
  let m2 = 0; for (let r = 0; r < 50; r++) { const c = { ...cards.begin }; g.StudyModes.pick(c, 'audio'); if (!c._opt || c._opt.all.filter(x => /bắt đầu/.test(x)).length !== 1) m2++; } ok(!m2, `nghe chọn nghĩa: ${m2}/50 lượt có 2 đáp án đúng`);
}

{ // 1b) từ ngữ pháp thuần
  for (const w of ['and', 'the', 'of', 'to', 'a', 'or', 'but', 'is']) ok(D.isFunc(w) && D.isFunc({ word: w }), `${w} = từ ngữ pháp`);
  for (const w of ['not', 'you', 'have', 'before', 'because', 'can', 'water']) ok(!D.isFunc(w), `${w} vẫn là thẻ`);
}

{ // 2) từ điển
  const I = g.Lex.inflectIpa, T = [['/kɪˈlɒmɪtə/', 'kilometre', 'kilometres', '/kɪˈlɒmɪtəz/'], ['/bɒks/', 'box', 'boxes', '/bɒksɪz/'], ['/kæt/', 'cat', 'cats', '/kæts/'], ['/haʊs/', 'house', 'houses', '/ˈhaʊzɪz/'], ['/ˈsɪti/', 'city', 'cities', '/ˈsɪtiz/'], ['/naɪf/', 'knife', 'knives', '/naɪvz/'], ['/wɒnt/', 'want', 'wanted', '/wɒntɪd/'], ['/stɒp/', 'stop', 'stopped', '/stɒpt/'], ['/pleɪ/', 'play', 'played', '/pleɪd/'], ['/ɪkˈsplɔː/', 'explore', 'exploring', '/ɪkˈsplɔːrɪŋ/'], ['/ɡəʊ/', 'go', 'went', ''], ['/kæt/', 'cat', 'cat', '/kæt/']];
  for (const [ipa, b, w, want] of T) ok(I(ipa, b, w) === want, `IPA ${w}: ${I(ipa, b, w)} ≠ ${want}`);
  ok(g.Dict.unUnit('km', 'kilometres') === 'ki-lô-mét (km)' && g.Dict.unUnit('km', 'km') === 'km' && g.Dict.unUnit('con mèo', 'cat') === 'con mèo', 'ký hiệu đơn vị → từ');
  const f = g.Dict.asForm({ word: 'box', ipa: '/bɒks/', ipaUS: '/bɑːks/', audio: 'u' }, 'boxes'); ok(f.word === 'boxes' && f.ipa === '/bɒksɪz/' && f.ipaUS === '/bɑːksɪz/' && !f.audio, 'asForm: thẻ "boxes" không mang IPA/âm của box');
  const e = g.Dict.buildEntry('kilometres', null, { vi: 'km', senses: [], defs: [{ pos: 'noun', defs: [{ def: 'x' }] }], syn: [] }, null, null, null, []); ok(/ki-lô-mét/.test(e.vi), 'kilometres: nghĩa không phải "km"');
  const L = require('../../web/js/lex.js'), V = L.variants || L.Lex.variants;
  for (const [a, b] of [['kilometre', 'kilometer'], ['colour', 'color'], ['behaviour', 'behavior'], ['organised', 'organized'], ['centre', 'center'], ['travelled', 'traveled'], ['favourite', 'favorite']]) ok(V(a).includes(b), `biến thể ${a} → ${b}`);
}

{ // 3) dây nối
  const S = rd('js/study.js'), body = /function pool\(src, learn\) \{[\s\S]*?\n  \}\n/.exec(S)[0];
  const F = new Function('pool0', 'window', 'App', 'state', 'Cards', 'norm', body + ';return pool;');
  const mk = (list, cards, up) => F(() => list, { Distract: D }, { topicOf: () => ({ words: up }) }, { cards }, { hasMean: c => !!c.vi }, x => ({ ...x }));
  const day1 = ['the', 'be', 'and', 'of', 'to', 'a', 'in'].map(W), learned = Object.fromEntries(['bread', 'milk', 'rice', 'water'].map((w, i) => [w, { word: w, vi: 'x' + i, srs: { last: 10 + i } }]));
  const p = mk(day1, learned, g.IELTS_DATA.TOPICS.find(t => t.id === 'ngsl1').words), a = p('topic:ngsl1.1~1'), b = p('topic:ngsl1.1~1', 1);
  ok(a.length === day1.length && !a.some(D.isFunc), `Ngày 1: ô luyện không có "and/của/the" và giữ đủ ${day1.length} từ`); ok(['bread', 'milk', 'rice', 'water'].every(w => a.some(x => x.word === w)), 'Ngày 1: luyện đúng từ vừa học'); ok(b === day1 || b.length === 7 && b.some(D.isFunc), 'bài học mới giữ nguyên bộ từ');
  for (const f of ['js/path-day.js', 'js/path-reward.js', 'js/path.js', 'js/placement.js']) ok(/isFunc\(w\)/.test(rd(f)), `${f}: không tự thêm từ ngữ pháp vào sổ từ`);
  for (const f of ['play-blitz', 'play-picmatch', 'play-crossword']) ok(!/logMistake\(\{[^}]*\}\), a:|, a: \w+(\.\w+)*\.word \}\)/.test(rd(`cpack/play-app/${f}.js`)), `${f}: lỗi ghi đủ ref + answer`);
  ok(/notIn = fresh\.filter\(w => !\(window\.Distract && Distract\.isFunc\(w\)\)\)/.test(S) && /for \(const w of notIn\) await App\.addWord/.test(S), 'màn học xong: nút "Đưa n từ vào flashcard" không thêm and/của/the');
  const mis = []; g.App.logMistake = m => mis.push(m); g.I18N = { tk: (k, v) => ({ k, v }) }; g.PlayBlitz.miss(W('water')); ok(mis[0].ref === 'water' && mis[0].answer === W('water').vi, 'PlayBlitz.miss: ref + đáp án');
}
{ // 4) đổi màn không rời app: <base href="/"> làm location.replace('#…') trỏ về '/' (landing) → người học es/fr mở "Từ của tôi", "Thi"… bị văng ra ngoài rồi tải lại
  const bare = []; const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) walk(p); else if (/\.js$/.test(p) && !/admin/.test(p)) for (const m of fs.readFileSync(p, 'utf8').matchAll(/location\.(?:replace|assign)\((?!location\.pathname)([^)]{0,40})/g)) if (/^\s*(['"`]#|tlr\b|h\b)/.test(m[1])) bare.push(p + ': ' + m[0]); } };
  walk('web/js'); walk('web/cpack'); ok(!bare.length, 'location.replace/assign chỉ có hash: ' + bare.join(' | '));
}
{ // 5) chấm đề: đáp án đúng không bị chấm sai
  const q = { document: { addEventListener() {}, getElementById: () => null, querySelector: () => null, head: { appendChild() {} }, createElement: () => ({}) }, localStorage: { getItem: () => null }, navigator: {}, location: { protocol: 'https:' }, console, t: k => k }; q.self = q.window = q; vm.createContext(q);
  for (const f of ['cpack/qe/norm.js', 'js/qengine.js', 'js/lesson/engine.js']) vm.runInContext(rd(f), q);
  for (const d of ['a2', 'b1', 'b2', 'c1', 'c2']) for (const f of fs.readdirSync('web/cpack/cambridge/' + d)) vm.runInContext(rd(`cpack/cambridge/${d}/${f}`), q);
  const QE = q.QE, src = rd('js/cambridge.js'), trMax = new Function('p', 'return ' + /const trMax = p => (.+);/.exec(src)[1]);
  const rej = []; for (const T of q.CAMBRIDGE) for (const p of T.rw.parts) if (['open-gap', 'word-formation', 'transformation', 'gap', 'sentence'].includes(p.type)) { const lim = { 'open-gap': 1, 'word-formation': 1, transformation: trMax(p) }[p.type] || 3; for (const it of p.items) it.a.forEach((a, k) => { if ((k === 0 || p.type === 'transformation') && !(p.type === 'transformation' && QE.words(a) > lim && k) && !QE.gradeGap(it, lim, a).ok) rej.push(`${T.id} câu ${it.n}: ${a}`); }); }
  ok(!rej.length, 'Cambridge: đáp án hiển thị bị chính máy chấm sai: ' + rej.join(' | ')); ok(trMax({ instr: 'between three and six words' }) === 6 && trMax({ instr: 'between three and eight words' }) === 8 && trMax({}) === 5, 'Cambridge: giới hạn từ theo lời đề');
  for (const [a, l] of [['07896 221 447', 2], ['8.30 a.m.', 2], ['11.30 am', 2], ['07700 900 275', 1]]) ok(QE.gradeGap({ a: [a] }, l, a).ok, `đếm từ: ${a}`);
  ok(QE.gradeGap({ a: ['big red house'] }, 2, 'big red house').over, 'vẫn báo quá số từ');
  ok(QE.limitOf({ limit: 2, instr: 'Write NO MORE THAN TWO WORDS AND/OR A NUMBER' }) === 3 && QE.limitOf({ limit: 1, instr: 'ONE WORD AND/OR A NUMBER' }) === 2 && QE.limitOf({ limit: 1, instr: 'ONE WORD ONLY' }) === 1, 'giới hạn "AND/OR A NUMBER"');
  ok(!QE.gradeGap({ a: ['A veces siento frío'], tl: 1 }, 0, 'veces siento frío').ok && QE.gradeGap({ a: ['A veces siento frío'], tl: 1 }, 0, 'a veces siento frío').ok && QE.gradeGap({ a: ['the garden'] }, 2, 'garden').ok, 'chính tả es: không bỏ "A" đầu câu; tiếng Anh vẫn bỏ mạo từ');
  const E = q.LessonEngine || q.LKLesson || Object.values(q).find(x => x && x.check && x.findWord); ok(!!E, 'lõi bài học');
  if (E) { for (const [a, b, want] of [['well-being', 'wellbeing', true], ['well-being', 'well being', true], ['résumé', 'resume', true], ['well-being', 'wellbing', false], ['every day', 'everyday', false]]) ok(E.check({ type: 'type', answer: a }, b) === want, `gõ ${b} cho ${a} → ${want}`); ok(E.findWord('The magician performed amazing magic tricks.', 'magic').form === 'magic', 'ô trống: ưu tiên đúng từ trước biến thể'); }
  const tw = /const HOMO = .+\n\s*const twin = .+/.exec(rd('cpack/es-app/pron-ui.js'))[0], twin = new Function('TL', 'noAcc', tw + ';return twin;')('es', s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase());
  ok(twin('vaca', 'baca') && twin('hola', 'Ola') && !twin('vaca', 'boca') && !twin('casa', 'cosa'), 'es: từ đồng âm được nhận, từ khác thì không');
  const wi = /function wordItems\(wo\) \{[\s\S]*?\n  \}\n/.exec(rd('js/espr.js'))[0], mk = new Function(`const reEsc = x => x; ${wi} return wordItems;`)(); let same = 0;
  for (let r = 0; r < 200; r++) for (const it of mk({ words: [['impacto', 'A'], ['influencia', 'A'], ['pan', 'B'], ['sol', 'C'], ['mar', 'D']].map(([w, g]) => ({ w, g })) })) if (new Set(it[4]).size !== it[4].length) same++; ok(!same, `es: ${same} câu có hai lựa chọn giống hệt nhau`);
}
console.log(bad ? `✗ learn-correct: ${bad}/${n} lỗi` : `✓ learn-correct: ${n} kiểm tra`); process.exit(bad ? 1 : 0);
