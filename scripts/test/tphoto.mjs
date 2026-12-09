// 🧑‍🏫 Giáo viên ảnh (nhóm tphoto, docs/CHARACTERS.md §Giáo viên ảnh): tài sản WebP + clip idle MP4 + cờ 50/50 + gắn Chars.slot / LessonTeacher + chữ 15 ngôn ngữ + ghi chú "do AI tạo".
// Chạy trong npm test: node scripts/test/tphoto.mjs (không trình duyệt: vm với DOM tối thiểu).
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path';
const errs = [], ok = (c, m) => { if (!c) errs.push(m); };
const EXPR = ['neutral', 'attentive', 'speak', 'warm', 'radiant', 'think', 'surprise', 'thumbs', 'fist'], PEOPLE = { emma: EXPR, james: EXPR.filter(e => e !== 'thumbs') };
// 1) tài sản: đủ biểu cảm × 2 khổ, WebP có alpha, khổ nhỏ ≤ 40 KB, khổ lớn ≤ 150 KB, không PNG gốc
for (const [p, ex] of Object.entries(PEOPLE)) {
  for (const e of ex) for (const [w, max] of [[320, 40e3], [640, 150e3]]) {
    const f = `web/cpack/teacher/${p}/${e}-${w}.webp`; if (!fs.existsSync(f)) { errs.push(`thiếu ${f}`); continue; }
    const b = fs.readFileSync(f), s = fs.statSync(f).size;
    ok(b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP', `${f} không phải WebP`);
    ok(/ALPH|VP8X/.test(b.toString('latin1', 12, 40)), `${f} mất kênh alpha (nền phải trong suốt)`);
    ok(s <= max, `${f} ${s} B > ${max} B`);
  }
  const have = fs.readdirSync(`web/cpack/teacher/${p}`); ok(have.length === ex.length * 2, `web/cpack/teacher/${p}: tệp lạ/thiếu (${have.length})`);
}
for (const d of fs.readdirSync('web/cpack/teacher', { withFileTypes: true })) ok(d.isDirectory() ? PEOPLE[d.name] || d.name === 'motion' : d.name === 'photo.js', `web/cpack/teacher/${d.name} lạ`);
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
ok(fs.readdirSync('web/cpack/teacher/motion').length === Object.values(MST).flat().length * 4, 'web/cpack/teacher/motion: tệp lạ/thiếu');
const pngs = []; const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(path.join(d, e.name)) : /teacher/.test(d) && e.name.endsWith('.png') && pngs.push(e.name)); walk('web/cpack/teacher'); ok(!pngs.length, 'không commit PNG gốc vào web/cpack/teacher');
// 2) chạy photo.js trong vm
const mk = (cfgv, hash = '#/', store = {}) => {
  const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
  if (cfgv) store['lk.cfg'] = JSON.stringify({ v: cfgv });
  const slot0 = (w, o) => `<span class="tslot"><span class="tslot-fig"><img class="tslot-img" src="teach/${w}/still-${o.pose || 'talk'}.webp" alt="${o.alt || ''}"></span></span>`;
  const g = { document: { head: { insertAdjacentHTML() {} } }, localStorage: ls, location: { search: '', hash }, navigator: {}, Event: class {}, dispatchEvent() {}, addEventListener() {}, setTimeout: () => 0, clearTimeout() {}, Image: class { set src(v) { this.u = v; } }, matchMedia: () => ({ matches: false }),
    Chars: { id: w => (w === 'carlos' ? 'carlos' : 'ama'), slot: slot0 }, t: (k, v) => k.replace('{n}', v && v.n), App: {} };
  g.self = g; vm.createContext(g); vm.runInContext(fs.readFileSync('web/cpack/teacher/photo.js', 'utf8'), g); return { g, store };
};
{
  const a = mk({ tphoto: '1' }).g; ok(a.TPhoto.on(), "cfg tphoto='1' phải bật");
  ok(!mk({ tphoto: '0' }).g.TPhoto.on(), "cfg tphoto='0' phải TẮT khẩn");
  { const { g, store } = mk({ tphoto: '0' }); g.location.hash = '#/x?tphoto=1'; ok(g.TPhoto.on() && store['lk.tphoto'] === '1', 'ép ?tphoto=1 thắng cfg và ghi lk.tphoto'); g.location.hash = '#/x?tphoto=0'; ok(!g.TPhoto.on(), 'ép ?tphoto=0 tắt'); }
  let on = 0, off = 0, none = 0; for (let b = 0; b < 100; b++) { const { g } = mk({}, '#/', { 'lk.tphotob': String(b) }); const r = g.TPhoto.arm(); r === 'on' ? on++ : r === 'off' ? off++ : none++; }
  ok(on === 50 && off === 50 && none === 0, `chia 50/50: on ${on} off ${off} ngoài ${none}`);
  ok(mk({ tphoto_pct: 10 }, '#/', { 'lk.tphotob': '5' }).g.TPhoto.arm() === 'on' && mk({ tphoto_pct: 10 }, '#/', { 'lk.tphotob': '55' }).g.TPhoto.arm() === 'off' && mk({ tphoto_pct: 10 }, '#/', { 'lk.tphotob': '30' }).g.TPhoto.arm() === '', 'tphoto_pct=10 → [0,10) on, [50,60) đối chứng');
  ok(mk({ tphoto: '1' }).g.TPhoto.arm() === '', "cfg '1' = bật cho mọi người, không đo nhóm");
  { const w = mk({ tphoto: '1' }).g; w.navigator.webdriver = true; ok(!w.TPhoto.on() && w.TPhoto.arm() === '', 'trình duyệt tự động không vào nhóm'); }
  // Chars.slot: không tp → nguyên 2D; tp → ảnh thật, có alt (cỡ l) hoặc để trang trí (xs); Emma mặc định, James đổi chỗ
  const s2 = a.Chars.slot('ama', { pose: 'happy', size: 'm' }), s1 = a.Chars.slot('ama', { pose: 'happy', size: 'm', tp: 1 });
  ok(/teach\/ama\/still-happy/.test(s2) && !/cpack\/teacher/.test(s2), 'không xin tp → vẫn 2D');
  ok(/cpack\/teacher\/emma\/warm-320\.webp/.test(s1) && /warm-640\.webp 2x/.test(s1) && /Emma Carter/.test(s1), 'tp:1 → Emma warm 320/640 + alt');
  ok(/data-fb="teach\/ama\/still-happy\.webp"/.test(s1), 'ảnh lỗi → dự phòng 2D');
  ok(/cpack\/teacher\/james\/neutral/.test(a.Chars.slot('carlos', { pose: 'hold_card', size: 'xs', tp: 1 })) && /alt=""/.test(a.Chars.slot('ama', { size: 'xs', tp: 1 })), 'carlos → James; cỡ xs trang trí alt rỗng');
  a.TPhoto.setWho('james'); ok(a.TPhoto.person('ama') === 'james' && a.TPhoto.person('carlos') === 'emma', 'chọn James → ama = James, carlos = Emma');
  ok(/james\/fist-320/.test(a.Chars.slot('ama', { pose: 'clap', size: 'l', tp: 1 })), 'James không có ngón cái → nắm tay');
  const off1 = mk({ tphoto: '0' }).g; ok(/teach\/ama/.test(off1.Chars.slot('ama', { pose: 'happy', size: 'm', tp: 1 })), 'tắt khẩn → 2D dù tp:1');
  // LessonTeacher: bọc dù nạp trước hay sau gói; ngoài #lsn giữ 2D
  const g3 = mk({ tphoto: '1' }).g; let used = '';
  g3.LessonTeacher = { mount: () => { used = '2d'; return {}; }, VOICE: { ama: 'af_heart', carlos: 'am_michael' } };
  g3.LessonTeacher.mount({ closest: () => null }, 'ama'); ok(used === '2d', 'mount ngoài #lsn phải là 2D (Call giữ 2D)');
  ok(typeof g3.LessonTeacher.mount.__tph !== 'undefined', 'LessonTeacher gán sau gói vẫn được bọc');
  // clip idle: chỉ khi được phép (tắt khẩn cfg tmotion='0', tiết kiệm dữ liệu/2g, giảm chuyển động, trình duyệt tự động → ảnh tĩnh); lk.tmotion ép
  ok(mk({ tphoto: '1' }).g.TPhoto.motion('emma'), 'clip idle bật mặc định khi trong nhóm');
  ok(!mk({ tphoto: '1', tmotion: '0' }).g.TPhoto.motion('emma'), "cfg tmotion='0' phải TẮT khẩn clip");
  { const w = mk({ tphoto: '1' }).g; w.navigator.connection = { saveData: true }; ok(!w.TPhoto.motion('emma'), 'tiết kiệm dữ liệu → ảnh tĩnh'); w.navigator.connection = { effectiveType: 'slow-2g' }; ok(!w.TPhoto.motion('james'), '2g → ảnh tĩnh'); }
  { const w = mk({ tphoto: '1' }).g; w.matchMedia = q => ({ matches: /reduce/.test(q) }); ok(!w.TPhoto.motion('emma'), 'giảm chuyển động → ảnh tĩnh'); }
  { const w = mk({ tphoto: '1' }, '#/', { 'lk.tmotion': '1' }).g; w.navigator.webdriver = true; ok(w.TPhoto.motion('emma'), 'lk.tmotion=1 ép bật (ảnh chụp CI)'); ok(!mk({ tphoto: '1' }, '#/', { 'lk.tmotion': '0' }).g.TPhoto.motion('emma'), 'lk.tmotion=0 ép tắt'); }
  { const src = fs.readFileSync('web/cpack/teacher/photo.js', 'utf8'); ok(/IntersectionObserver/.test(src) && /visibilitychange/.test(src) && /live = v = /.test(src) && /removeAttribute\('src'\)/.test(src), 'clip: nạp khi thấy, dừng khi ẩn tab, 1 decoder/trang, giải phóng khi rời');
    { const m = /const MOT = (\{[\s\S]*?\n  \});/.exec(src), MOTv = m ? new Function(`return ${m[1]}`)() : {};
      for (const p of Object.keys(MST)) ok(MOTv[p] && JSON.stringify([...new Set(Object.values(MOTv[p]))].sort()) === JSON.stringify([...MST[p]].sort()), `MOT.${p} ↔ tệp clip (${MST[p].join('/')}) lệch`);
      ok(MOTv.emma && MOTv.emma.neutral === 'idle' && MOTv.emma.warm === 'correct' && MOTv.emma.radiant === 'try' && MOTv.james.attentive === 'attentive' && MOTv.james.fist === 'fist', 'MOT: biểu cảm → clip đúng tên');
      ok(/if \(s && s !== st\) \{ st = s;[^}]*if \(v\) src\(\)/.test(src), 'clip theo trạng thái: đổi src trên CÙNG một <video>'); }
    ok(/const guess = \(\) => \{ if \(pre \|\| st !== 'idle' \|\| !MOT\[p\]\.attentive \|\| !fast\(\)\) return; pre = 1;/.test(src) && /c\.effectiveType === '4g' && !c\.saveData/.test(src), 'đoán trước tối đa 1 clip (attentive), chỉ khi mạng 4g, không khi tiết kiệm dữ liệu'); ok(!/autoplay/.test(src) && !/preload="auto"/.test(src), 'không autoplay/preload sẵn trong HTML');
    ok(/^\s*rig\.appendChild\(v\); fit\(\); src\(\);/m.test(src) && !/\/\/[^\n]*rig\.appendChild/.test(src), '<video> thật sự được gắn vào khung (không lọt vào chú thích)');
    { const dl = (/^\s*const draw = [^\n]*/m.exec(src) || [''])[0]; ok(/if \(n === cur\) return;[^\n]*rig\.dataset\.pose = n; \};$/.test(dl) && !/\/\/|\/\*/.test(dl), 'draw(): một dòng trọn vẹn, không có chú thích nuốt mất phần sau'); }
    ok(/const ONCE = \{ correct: 1, try: 1, hello: 1, surprise: 1, thumbs: 1, fist: 1 \}, LATE = 700, HI_GAP = 6e5;/.test(src) && /v\.loop = !ONCE\[st\]/.test(src) && /addEventListener\('ended', \(\) => \{ if \(!ONCE\[st\]\) return; fin = true;/.test(src) && /if \(fin\) return;/.test(src) && /if \(ONCE\[st\] && !go1\) \{ late = true; show\(\);/.test(src) && /want && !late &&/.test(src), 'clip một lần (đúng/thử lại): không lặp, hết clip giữ khung cuối, không phát lại khi đổi tab; chưa phát được sau 0,7 s → ảnh tĩnh');
    ok(/let hi = !kind && !!MOT\[p\] && Date\.now\(\) - hiAt > HI_GAP;/.test(src) && /if \(st === 'hello' && done\) done\(\);[^\n]*\}\);/.test(src) && /late = true; show\(\); if \(st === 'hello' && done\) done\(\);/.test(src) && /stateVid\(el, rig, p, im, \(\) => \{ hi = false; draw\(\); \}\)/.test(src) && /if \(hi && !\/\^\(neutral\|speak\|attentive\)\$\/\.test\(n\)\) hi = false; if \(mv\) mv\.want\(hi \? 'hello' : MOT\[p\] && MOT\[p\]\[e\] \? e : n\);/.test(src), 'clip chào: một lần khi vào bài (không ở mốc/kết bài), ≤ 1 lần/10 phút; hết clip/trễ 0,7 s/phản hồi đúng-sai → về trạng thái thường'); }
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
const B = fs.readFileSync('web/js/bundles.js', 'utf8');
for (const n of ['u1home', 'lesson', 'espr', 'dayv2', 'settings', 'd0']) ok(new RegExp(`\\n\\s+${n}: \\['js/i18n/en/tphoto\\.js', 'cpack/teacher/photo\\.js'`).test(B), `bundle ${n} thiếu photo.js đứng đầu`);
ok(/tphoto/.test(fs.readFileSync('web/js/d0.js', 'utf8')), 'd0.js flags() phải có tphoto (đo D1/D7 theo nhóm)');
ok(/\btphoto\b/.test(fs.readFileSync('scripts/build-i18n.sh', 'utf8')), 'build-i18n.sh LAZY thiếu tphoto');
if (errs.length) { console.error('✗ tphoto:\n  - ' + errs.join('\n  - ')); process.exit(1); }
console.log('✓ tphoto: 17 ảnh × 2 khổ + clip idle/attentive/think 2 người × sáng/tối, cờ 50/50 + tắt khẩn, slot/mount, 15 ngôn ngữ, credits AI');
