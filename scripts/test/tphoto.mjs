// 🧑‍🏫 Giáo viên ảnh (nhóm tphoto, docs/CHARACTERS.md §Giáo viên ảnh): tài sản WebP + clip idle MP4 + cờ 50/50 + gắn Chars.slot / LessonTeacher + chữ 15 ngôn ngữ + ghi chú "do AI tạo".
// Chạy trong npm test: node scripts/test/tphoto.mjs (không trình duyệt: vm với DOM tối thiểu).
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { readBundles } from '../lib/bundles.mjs';
const errs = [], ok = (c, m) => { if (!c) errs.push(m); };
const EXPR = ['neutral', 'attentive', 'speak', 'warm', 'radiant', 'think', 'surprise', 'thumbs', 'fist', 'concern', 'clap', 'laugh'], PEOPLE = { emma: EXPR, james: EXPR };
// 1) tài sản: đủ biểu cảm × 2 khổ, WebP có alpha, khổ nhỏ ≤ 40 KB, khổ lớn ≤ 150 KB, không PNG gốc
for (const [p, ex] of Object.entries(PEOPLE)) {
  for (const e of ex) for (const [w, max] of [[320, 40e3], [640, 150e3]]) {
    const f = `web/cpack/teacher/${p}/${e}-${w}.webp`; if (!fs.existsSync(f)) { errs.push(`thiếu ${f}`); continue; }
    const b = fs.readFileSync(f), s = fs.statSync(f).size;
    ok(b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP', `${f} không phải WebP`);
    if (w === 320 && ['concern', 'clap', 'laugh', 'thumbs'].includes(e)) ok(s <= 29696, `${f} ${s} B > 29 KB (khổ nhỏ pose mới; scripts/teach/photo-build.sh hạ q tự động)`);
    ok(/ALPH|VP8X/.test(b.toString('latin1', 12, 40)), `${f} mất kênh alpha (nền phải trong suốt)`);
    ok(s <= max, `${f} ${s} B > ${max} B`);
  }
  for (const [f, max] of [['avatar-192', 12e3], ['avatar-384', 32e3], ['hero-480', 40e3]]) { const q = `web/cpack/teacher/${p}/${f}.webp`; ok(fs.existsSync(q) && fs.statSync(q).size <= max, `${q} thiếu hoặc > ${max} B (scripts/teach/photo-avatar.sh)`); }
  const have = fs.readdirSync(`web/cpack/teacher/${p}`); ok(have.length === ex.length * 2 + 3, `web/cpack/teacher/${p}: tệp lạ/thiếu (${have.length})`);
}
for (const d of fs.readdirSync('web/cpack/teacher', { withFileTypes: true }).filter(x => !x.name.startsWith('.'))) ok(d.isDirectory() ? PEOPLE[d.name] || d.name === 'motion' : /^(photo|live)\.js$/.test(d.name), `web/cpack/teacher/${d.name} lạ`);
// 1b) clip trạng thái (CI ft-pilot: matte_pro → căn khung ảnh tĩnh cùng biểu cảm → ghép OPAQUE trên nền bài học): idle · attentive · think,
//     MP4 H.264 không tiếng ≤ 230 KB + poster WebP ≤ 80 KB mỗi người × trạng thái × sáng/tối
const MST = { emma: ['idle', 'attentive', 'think', 'correct', 'try', 'hello', 'speak', 'surprise', 'thumbs', 'fist'], james: ['idle', 'think', 'correct', 'try', 'hello', 'attentive', 'speak', 'surprise', 'thumbs', 'fist'] }; // lô 2B: correct/try = clip một lần · lô chào: hello (FT009/FT029) · lô 3: speak/surprise/thumbs/fist + James attentive từ FT034 (FT022 không đạt)
for (const p of Object.keys(PEOPLE)) for (const st of MST[p]) for (const th of ['light', 'dark']) {
  const m = `web/cpack/teacher/motion/${p}-${st}-${th}.mp4`, w = `web/cpack/teacher/motion/${p}-${st}-${th}.webp`;
  if (!fs.existsSync(m) || !fs.existsSync(w)) { errs.push(`thiếu ${m} / ${w}`); continue; }
  const b = fs.readFileSync(m); ok(b.toString('ascii', 4, 8) === 'ftyp' && b.includes('avc1'), `${m} không phải MP4 H.264`);
  ok(!b.includes('soun'), `${m} còn track âm thanh (clip phải câm)`); ok(b.length <= 230e3, `${m} ${b.length} B > 230 KB`);
  ok(b.indexOf('moov') < b.indexOf('mdat'), `${m} thiếu faststart (moov phải trước mdat)`);
  ok(fs.statSync(w).size <= 80e3, `${w} > 80 KB`);
}
// 1c) clip chào trên thẻ Hôm nay (nền thẻ sáng #FFFFFF / tối #12252A; js/teacher-hello.js): <p>-<hello|fist|thumbs>-today-<light|dark>.mp4 + .webp, cùng luật clip (câm, faststart, ≤ 230 KB)
const TODAY = ['hello', 'fist', 'thumbs', 'try']; // clip trên thẻ Hôm nay: vẫy chào · mốc chuỗi = fist · chuỗi ≥ 3 = thumbs · mất chuỗi/vắng = try (teacher-hello.js auto)
for (const p of Object.keys(PEOPLE)) for (const k of TODAY) for (const th of ['light', 'dark']) {
  const m = `web/cpack/teacher/motion/${p}-${k}-today-${th}.mp4`, w = m.replace(/mp4$/, 'webp');
  if (!fs.existsSync(m) || !fs.existsSync(w)) { errs.push(`thiếu ${m} / ${w}`); continue; }
  const b = fs.readFileSync(m); ok(b.toString('ascii', 4, 8) === 'ftyp' && b.includes('avc1') && !b.includes('soun') && b.length <= 230e3 && b.indexOf('moov') < b.indexOf('mdat'), `${m}: phải là MP4 H.264 câm, faststart, ≤ 230 KB`); ok(fs.statSync(w).size <= 80e3, `${w} > 80 KB`);
}
ok(fs.readdirSync('web/cpack/teacher/motion').length === Object.values(MST).flat().length * 4 + Object.keys(PEOPLE).length * 4 * TODAY.length + Object.keys(PEOPLE).length * 2, 'web/cpack/teacher/motion: tệp lạ/thiếu'); // + thumbs-speak-dark (nền thẻ Nói tối) mp4+webp mỗi người
for (const p of Object.keys(PEOPLE)) ok(['mp4', 'webp'].every(e => fs.existsSync(`web/cpack/teacher/motion/${p}-thumbs-speak-dark.${e}`)), `${p}-thumbs-speak-dark thiếu`);
const pngs = []; const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(path.join(d, e.name)) : /teacher/.test(d) && e.name.endsWith('.png') && pngs.push(e.name)); walk('web/cpack/teacher'); ok(!pngs.length, 'không commit PNG gốc vào web/cpack/teacher');
// 2) chạy photo.js trong vm
const mk = (cfgv, hash = '#/', store = {}) => {
  const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
  if (cfgv) store['lk.cfg'] = JSON.stringify({ v: cfgv });
  const g = {
    document: { head: { insertAdjacentHTML() {}, appendChild() {} }, createElement: () => ({}), querySelector: () => null },
    localStorage: ls, location: { search: '', hash },
    navigator: {}, Event: class {}, dispatchEvent() {}, addEventListener() {}, setTimeout: () => 0, clearTimeout() {}, Image: class { set src(v) { this.u = v; } }, matchMedia: () => ({ matches: false }),
    t: (k, v) => k.replace('{n}', v && v.n), App: {} };
  g.self = g; vm.createContext(g); g.window = g; for (const f of ['js/characters.js', 'js/teacher-slot.js', 'cpack/teacher/photo.js', 'cpack/teacher/live.js']) vm.runInContext(fs.readFileSync('web/' + f, 'utf8'), g); return { g, store };
};
{
  const a = mk({ tphoto: '1' }).g; ok(a.TPhoto.on(), "cfg tphoto='1' phải bật");
  ok(!mk({ tphoto: '0' }).g.TPhoto.on(), "cfg tphoto='0' phải TẮT khẩn");
  { const { g, store } = mk({ tphoto: '0' }); g.location.hash = '#/x?tphoto=1'; ok(g.TPhoto.on() && store['lk.tphoto'] === '1', 'ép ?tphoto=1 thắng cfg và ghi lk.tphoto'); g.location.hash = '#/x?tphoto=0'; ok(!g.TPhoto.on(), 'ép ?tphoto=0 tắt'); }
  let on = 0, off = 0, none = 0; for (let b = 0; b < 100; b++) { const { g } = mk({}, '#/', { 'lk.tphotob': String(b) }); const r = g.TPhoto.arm(); r === 'on' ? on++ : r === 'off' ? off++ : none++; }
  ok(on === 50 && off === 50 && none === 0, `chia 50/50: on ${on} off ${off} ngoài ${none}`);
  ok(mk({ tphoto_pct: 10 }, '#/', { 'lk.tphotob': '5' }).g.TPhoto.arm() === 'on' && mk({ tphoto_pct: 10 }, '#/', { 'lk.tphotob': '55' }).g.TPhoto.arm() === 'off' && mk({ tphoto_pct: 10 }, '#/', { 'lk.tphotob': '30' }).g.TPhoto.arm() === '', 'tphoto_pct=10 → [0,10) on, [50,60) đối chứng');
  ok(mk({ tphoto: '1' }).g.TPhoto.arm() === '', "cfg '1' = bật cho mọi người, không đo nhóm");
  ok(mk({}).g.TPhoto.on() && mk({ tphoto_pct: 50 }, '#/', { 'lk.tphotob': '70' }).g.TPhoto.on() === false, 'khách mới chưa có cấu hình → ẢNH (Emma/James); chỉ khi đặt tphoto_pct mới chia nhóm thử');
  { const w = mk({ tphoto: '1' }).g; w.navigator.webdriver = true; ok(!w.TPhoto.on() && w.TPhoto.arm() === '', 'trình duyệt tự động không vào nhóm'); }
  // MẶC ĐỊNH = ảnh: mọi hàm Chars.* trả ảnh/clip đều là Emma/James, nơi gọi không phải xin; tắt khẩn → nguyên 2D
  const s1 = a.Chars.slot('ama', { pose: 'happy', size: 'xl' }), sm = a.Chars.slot('ama', { pose: 'happy', size: 's', idle: true });
  ok(/cpack\/teacher\/emma\/warm-320\.webp/.test(s1) && /warm-640\.webp 2x/.test(s1) && /Emma Carter/.test(s1), 'slot mặc định → Emma warm 320/640 + alt');
  ok(/emma\/warm-320/.test(sm) && !/640\.webp/.test(sm) && !/data-clip|data-webm/.test(sm), 'slot nhỏ: chỉ tải bản 320, không gắn clip 2D');
  ok(/data-fb="teach\/ama\/still-happy\.webp"/.test(s1), 'ảnh lỗi → dự phòng 2D');
  const dead = /teach\/(ama|carlos)\//, C = a.Chars;
  for (const w of ['ama', 'carlos']) for (const p of [...C.poses, ...C.stills(w)]) for (const [n, h] of [['slot', C.slot(w, { pose: p, size: 'm' })], ['slot clip', C.slot(w, { pose: p, size: 'l', clip: true, loop: true })], ['img', C.img(w, { pose: p, size: 64 })], ['still', C.still(w, p)]]) {
    const u = /cpack\/teacher\/[\w/-]+\.webp/.exec(h); ok(u && fs.existsSync('web/' + u[0]) && !dead.test(h.replace(/ data-fb="[^"]*"/, '')), `Chars.${n}(${w}, ${p}) còn 2D hoặc thiếu tệp: ${h.slice(0, 160)}`);
  }
  for (const w of ['ama', 'carlos']) for (const [n, h] of [['poster', C.poster(w)], ['avatar', C.avatar(w)], ['img avatar', C.img(w)], ['img poster', C.img(w, { kind: 'poster', size: 384 })]]) ok(new RegExp(w === 'ama' ? 'teacher/emma/' : 'teacher/james/').test(h) && !dead.test(h.replace(/ data-fb="[^"]*"/, '')), `Chars.${n}(${w}) còn 2D`);
  ok(C.clip('ama', 'talk') === '' && C.name('ama') === 'Emma' && C.name('carlos') === 'James', 'không clip 2D; tên Emma/James');
  ok(/cpack\/teacher\/james\/neutral/.test(C.slot('carlos', { pose: 'hold_card', size: 'xs' })) && /alt=""/.test(C.slot('ama', { size: 'xs' })), 'carlos → James; cỡ xs trang trí alt rỗng');
  vm.runInContext(fs.readFileSync('web/js/characters.js', 'utf8'), a); ok(/emma/.test(a.Chars.img('ama')) && /emma/.test(a.Chars.slot('ama', {})), "gói 'pas' nạp lại characters.js → vẫn là ảnh");
  a.TPhoto.setWho('james'); ok(a.TPhoto.person('ama') === 'james' && a.TPhoto.person('carlos') === 'emma' && C.name('ama', 1) === 'James' && C.name('ama') === 'Emma' && /emma/.test(C.img('ama')), 'chọn James → giáo viên dẫn đổi; vai cố định (Call, thẻ nói) giữ Emma = ama');
  ok(/james\/clap-320/.test(C.slot('ama', { pose: 'clap', size: 'l' })) && /james\/thumbs-320/.test(C.slot('ama', { pose: 'thumbs_up', size: 'l' })) && /james\/concern-320/.test(C.slot('ama', { pose: 'concern', size: 'l' })) && /james\/laugh-320/.test(C.slot('ama', { pose: 'laugh', size: 'l' })), 'James đủ thumbs/clap/concern/laugh (không còn thay bằng fist)');
  { const o = mk({ tphoto: '0' }).g.Chars; ok(/src="teach\/ama\/still-happy/.test(o.slot('ama', { pose: 'happy', size: 'm' })) && /data-clip="teach\/ama/.test(o.slot('ama', { idle: true })) && o.poster('ama') === 'teach/ama/poster.webp' && o.name('carlos') === 'Carlos' && o.clip('ama', 'talk') === 'teach/ama/talk.mp4', 'tắt khẩn → nguyên bộ 2D (ảnh, clip, tên)'); }
  // LessonTeacher: bọc dù nạp trước hay sau gói; bài học lẫn Call = ảnh; tắt cờ → 2D
  for (const [v, want] of [['1', 'photo'], ['0', '2d']]) {
    const g3 = mk({ tphoto: v }).g; let used = 'photo', prep = 0; const el = { closest: () => null, classList: { add() { throw new Error('photo'); } } };
    g3.LessonTeacher = { mount: () => { used = '2d'; return {}; }, prep: () => { prep++; }, VOICE: { ama: 'af_heart', carlos: 'am_michael' } };
    try { g3.LessonTeacher.mount(el, 'ama'); } catch (e) { if (e.message !== 'photo') errs.push('mount: ' + e.message); }
    ok(used === want, `tphoto=${v}: giáo viên ở Call phải là ${want}, đang ${used}`); g3.LessonTeacher.prep(true); ok(prep === (v === '0' ? 1 : 0), 'ảnh bật → không nạp trước mặt vẽ 2D');
  }
  // clip idle: chỉ khi được phép (tắt khẩn cfg tmotion='0', tiết kiệm dữ liệu/2g, giảm chuyển động, trình duyệt tự động → ảnh tĩnh); lk.tmotion ép
  ok(mk({ tphoto: '1' }).g.TPhoto.motion('emma'), 'clip idle bật mặc định khi trong nhóm');
  ok(!mk({ tphoto: '1', tmotion: '0' }).g.TPhoto.motion('emma'), "cfg tmotion='0' phải TẮT khẩn clip");
  { const w = mk({ tphoto: '1' }).g; w.navigator.connection = { saveData: true }; ok(!w.TPhoto.motion('emma'), 'tiết kiệm dữ liệu → ảnh tĩnh'); w.navigator.connection = { effectiveType: 'slow-2g' }; ok(!w.TPhoto.motion('james'), '2g → ảnh tĩnh'); }
  { const w = mk({ tphoto: '1' }).g; w.matchMedia = q => ({ matches: /reduce/.test(q) }); ok(!w.TPhoto.motion('emma'), 'giảm chuyển động → ảnh tĩnh'); }
  { const w = mk({ tphoto: '1' }, '#/', { 'lk.tmotion': '1' }).g; w.navigator.webdriver = true; ok(w.TPhoto.motion('emma'), 'lk.tmotion=1 ép bật (ảnh chụp CI)'); ok(!mk({ tphoto: '1' }, '#/', { 'lk.tmotion': '0' }).g.TPhoto.motion('emma'), 'lk.tmotion=0 ép tắt'); }
  { const src = fs.readFileSync('web/cpack/teacher/live.js', 'utf8'); ok(/IntersectionObserver/.test(src) && /visibilitychange/.test(src) && /live = v = /.test(src) && /removeAttribute\('src'\)/.test(src), 'clip: nạp khi thấy, dừng khi ẩn tab, 1 decoder/trang, giải phóng khi rời');
    { const m = /const MOT = (\{[\s\S]*?\n  \});/.exec(src), MOTv = m ? new Function(`return ${m[1]}`)() : {};
      for (const p of Object.keys(MST)) ok(MOTv[p] && JSON.stringify([...new Set(Object.values(MOTv[p]))].sort()) === JSON.stringify([...MST[p]].sort()), `MOT.${p} ↔ tệp clip (${MST[p].join('/')}) lệch`);
      ok(MOTv.emma && MOTv.emma.neutral === 'idle' && MOTv.emma.warm === 'correct' && MOTv.emma.radiant === 'try' && MOTv.james.attentive === 'attentive' && MOTv.james.fist === 'fist', 'MOT: biểu cảm → clip đúng tên');
      ok(/if \(s && s !== st\) \{ st = s;[^}]*if \(v\) src\(\)/.test(src), 'clip theo trạng thái: đổi src trên CÙNG một <video>'); }
    ok(/const guess = \(\) => \{ if \(pre \|\| st !== 'idle' \|\| !MOT\[p\]\.attentive \|\| !fast\(\)\) return; pre = 1;/.test(src) && /c\.effectiveType === '4g' && !c\.saveData/.test(src), 'đoán trước tối đa 1 clip (attentive), chỉ khi mạng 4g, không khi tiết kiệm dữ liệu'); ok(!/autoplay/.test(src) && !/preload="auto"/.test(src), 'không autoplay/preload sẵn trong HTML');
    ok(/^\s*rig\.appendChild\(v\); fit\(\); src\(\);/m.test(src) && !/\/\/[^\n]*rig\.appendChild/.test(src), '<video> thật sự được gắn vào khung (không lọt vào chú thích)');
    { const dl = (/^\s*const draw = [^\n]*/m.exec(src) || [''])[0]; ok(/if \(n === cur\) return;[^\n]*rig\.dataset\.pose = n; \};$/.test(dl) && !/\/\/|\/\*/.test(dl), 'draw(): một dòng trọn vẹn, không có chú thích nuốt mất phần sau'); }
    ok(/const ONCE = \{ correct: 1, try: 1, hello: 1, surprise: 1, thumbs: 1, fist: 1 \}, LATE = 700, HI_GAP = 6e5;/.test(src) && /v\.loop = !ONCE\[st\]/.test(src) && /addEventListener\('ended', \(\) => \{ if \(!ONCE\[st\]\) return; fin = true;/.test(src) && /if \(fin\) return;/.test(src) && /if \(ONCE\[st\] && !go1\) \{ late = true; show\(\);/.test(src) && /want && !late &&/.test(src), 'clip một lần (đúng/thử lại): không lặp, hết clip giữ khung cuối, không phát lại khi đổi tab; chưa phát được sau 0,7 s → ảnh tĩnh');
    ok(/let hi = less && !kind && !!MOT\[p\] && Date\.now\(\) - hiAt > HI_GAP;/.test(src) && /if \(st === 'hello' && done\) done\(\);[^\n]*\}\);/.test(src) && /late = true; show\(\); if \(st === 'hello' && done\) done\(\);/.test(src) && /stateVid\(el, rig, p, im, \(\) => \{ hi = false; draw\(\); \}\)/.test(src) && /if \(hi && !\/\^\(neutral\|speak\|attentive\)\$\/\.test\(n\)\) hi = false; if \(mv\) mv\.want\(hi \? 'hello' : MOT\[p\] && MOT\[p\]\[e\] \? e : n\);/.test(src), 'clip chào: một lần khi vào bài (không ở mốc/kết bài), ≤ 1 lần/10 phút; hết clip/trễ 0,7 s/phản hồi đúng-sai → về trạng thái thường'); }
}
// 3) chữ 15 ngôn ngữ (en + 13 gói nguồn) + credits + bundle + d0
const KEYS = ['{n}, giáo viên tiếng Anh (hình minh họa do AI tạo)', 'Giáo viên trong bài học', 'Hình minh họa do AI tạo, không phải người thật.', 'Nghe {n} đọc', 'Dừng {n} đọc'];
for (const l of ['en', ...fs.readFileSync('scripts/i18n-langs.txt', 'utf8').split('\n').filter(x => /^[a-z]{2}$/.test(x.trim()))]) {
  const f = l === 'en' ? 'web/js/i18n/en/tphoto.js' : `i18n/ui/${l}/tphoto.js`; if (!fs.existsSync(f)) { errs.push(`thiếu ${f}`); continue; }
  const s = fs.readFileSync(f, 'utf8'); for (const k of KEYS) ok(s.includes(JSON.stringify(k)), `${f} thiếu khoá ${k}`);
  if (l !== 'en') for (const m of s.matchAll(/^"(.+?)":"(.*)",$/gm)) ok(m[2] !== m[1] && !/[\u1EA0-\u1EF9ăđơư]/i.test(m[2]), `${f}: bản dịch rỗng/còn tiếng Việt: ${m[2]}`);
}
for (const l of fs.readFileSync('scripts/i18n-langs.txt', 'utf8').split('\n').filter(x => /^[a-z]{2}$/.test(x.trim()))) ok(/id="teachers"/.test(fs.readFileSync(`web/${l}/credits.html`, 'utf8')), `web/${l}/credits.html thiếu mục giáo viên (AI tạo)`);
ok(/id="teachers"/.test(fs.readFileSync('web/en/credits.html', 'utf8')) && /AI-generated/.test(fs.readFileSync('web/en/credits.html', 'utf8')), 'credits en phải nói rõ AI tạo, không phải người thật');
// 4) CHẶN DÙNG LẠI 2D: mọi gói có tệp hiện giáo viên phải nạp photo.js TRƯỚC; không đường dẫn / tên 2D viết tay trong mã giao diện và trang tĩnh
const BN = readBundles(), PH = 'cpack/teacher/photo.js', LV = 'cpack/teacher/live.js', USE = /\bChars\.(slot|img|still|poster|avatar|clip|idle|head|name)\(|\bt(Still|Face|Img|Clip)\(|\bTPhoto\b/, bare = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/ .*$/gm, '');
const jsOf = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (/^(i18n|teacher|audio)$/.test(e.name) ? [] : jsOf(path.join(d, e.name))) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
const RAW2D = new Set(['js/characters.js', 'js/teacher-slot.js', 'js/teacher-live.js', 'js/teacher-rig.js', 'js/lesson/teacher.js', 'js/teacher-bubble.js']); // bộ 2D dự phòng (chỉ chạy khi tphoto='0')
for (const f of [...jsOf('web/js'), ...jsOf('web/cpack')]) {
  const r = path.relative('web', f).split(path.sep).join('/'), s = bare(fs.readFileSync(f, 'utf8')); if (RAW2D.has(r)) continue;
  if (USE.test(s)) for (const [k, v] of Object.entries(BN)) if (v.includes(r) && !(k === 'ux1' && BN.u1home.includes(PH))) ok(v.includes(PH) && v.indexOf(PH) < v.indexOf(r), `gói '${k}' có ${r} hiện giáo viên mà chưa nạp photo.js trước → sẽ hiện Ama/Carlos 2D: thêm '${k}' vào TEACH (web/js/bundles.js)`);
  if (/LessonTeacher\.mount/.test(s)) for (const [k, v] of Object.entries(BN)) if (v.includes(r)) ok(v.includes(LV), `gói '${k}' dựng LessonTeacher mà thiếu live.js → giáo viên 2D`);
  ok(!/teach\/(ama|carlos)\b|['"`]teach\/['"`]/.test(s), `${r}: đường dẫn giáo viên 2D viết tay – dùng Chars.*`);
  ok(!/(['"`>])(Cô |Ms )?(Ama|Carlos)(['"`<]|:)/.test(s) || /^cpack\/(stories|lesson|toefl|toeic|call|es|fr|grammar|readtest|listen)\//.test(r), `${r}: tên Ama/Carlos viết cứng trên giao diện – dùng Chars.name(vai, 1)`);
}
for (const f of [...fs.readdirSync('scripts').filter(x => /^build-.*\.mjs$/.test(x) && !/social|stitch/.test(x)).map(x => 'scripts/' + x), ...['samples-ui', 'samples-visual', 'st-web', 'site-layout'].map(x => `scripts/lib/${x}.mjs`)]) ok(!/\/teach\/(\$|ama|carlos)/.test(bare(fs.readFileSync(f, 'utf8'))), `${f}: bộ dựng trang ghi thẳng ảnh 2D – dùng teacher()/teacherAvatar() của scripts/lib/st-web.mjs`);
{ // app native: tên giáo viên chỉ lấy từ TeacherPhoto.name
  const src = d => fs.readdirSync(d, { recursive: true }).map(f => `${d}/${f}`).filter(f => /\.(swift|kt)$/.test(f) && /\/(Sources|src\/main)\//.test(f) && !/generated\//i.test(f));
  const files = ['native/ios/LexkiteKit/Sources', ...fs.readdirSync('native/android').filter(x => /^(app|core|feature-)/.test(x)).map(x => `native/android/${x}/src/main`)].flatMap(d => src(d)); ok(files.length > 100, 'quét được mã native');
  for (const f of files) ok(!/"[^"\n]*\b(Ama|Carlos)\b[^"\n]*"|GoiChoAmaCarlos|VaiVoiCarlos|onbWelcomeHello\b/.test(fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '')), `${f}: tên Ama/Carlos viết cứng – dùng TeacherPhoto.name(vai)`);
}
for (const d of ['web', ...fs.readdirSync('web').filter(x => /^[a-z]{2}$/.test(x)).map(x => 'web/' + x), ...fs.readdirSync('web/go').map(x => 'web/go/' + x)]) { const f = d + '/index.html'; if (fs.existsSync(f)) ok(!/teach\/(ama|carlos)\//.test(fs.readFileSync(f, 'utf8')), `${f}: trang tĩnh còn giáo viên 2D (chạy lại build-landing.mjs / build-go.mjs)`); }
ok(/tphoto/.test(fs.readFileSync('web/js/d0.js', 'utf8')), 'd0.js flags() phải có tphoto (đo D1/D7 theo nhóm)');
ok(/\btphoto\b/.test(fs.readFileSync('scripts/build-i18n.sh', 'utf8')), 'build-i18n.sh LAZY thiếu tphoto');
if (errs.length) { console.error('✗ tphoto:\n  - ' + errs.join('\n  - ')); process.exit(1); }
console.log('✓ tphoto: 17 ảnh × 2 khổ + clip idle/attentive/think 2 người × sáng/tối, cờ 50/50 + tắt khẩn, mọi Chars.* + LessonTeacher mặc định là ảnh, không gói/trang nào còn 2D, 15 ngôn ngữ, credits AI');
