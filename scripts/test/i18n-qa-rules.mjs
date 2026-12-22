// 🛡️ Kiểm cổng i18n-qa bằng MẪU XẤU đã biết (kiểm đột biến 22/12: trước đây không test nào đưa mẫu sai vào bộ kiểm).
// (a) luật dùng chung scripts/lib/i18n-rules.mjs: mỗi regex có mẫu khớp + mẫu không khớp; (b) scripts/i18n-qa.mjs chạy thật trên cây giả (LK_I18N_ROOT) – mỗi luật một mẫu xấu, một mẫu sạch.
// Chạy: node scripts/test/i18n-qa-rules.mjs
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawnSync } from 'node:child_process';
import { VI, BAD, BAD_ES, INFORMAL } from '../lib/i18n-rules.mjs';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
// ---- (a) luật ----
for (const c of 'ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹĐỨ') ok(VI.test(c), `VI: "${c}" là chữ riêng tiếng Việt`);
ok(VI.test('Cài đặt') && VI.test('Đường') && !VI.test('d') && !VI.test('école') && !VI.test('âêô') && !VI.test('Einstellungen çãõñ'), 'VI: chữ Pháp/Bồ (â ê ô é ç ã) không bị coi là tiếng Việt');
for (const w of ['Currículo', 'Currículum', 'Lebenslauf', 'CV', '简历', '이력서', 'बायोडाटा', 'Резюме', 'Mirar hacia arriba', 'Olhe para cima', 'Schau nach oben', '抬头看', '見上げ', '올려다', 'ऊपर देखो', 'Посмотрите вверх', 'Yukarıya bak', 'Lihatlah ke atas', 'มองขึ้น']) ok(BAD.test('Mein ' + w + ' hier') || BAD.test(w), `BAD: bắt dịch máy "${w}"`);
for (const w of ['Resume', 'CVS', 'Lebenslaufs', 'cv', 'Retomar', '履歴', 'Mirar hacia abajo', 'Olhe para baixo', 'Schau nach unten']) ok(!BAD.test(w), `BAD: không bắt "${w}"`);
ok(BAD.test('Enviar CV ahora') && BAD.test('Dein Lebenslauf.') && !BAD.test('ACVA'), 'BAD: CV/Lebenslauf đứng riêng (\\b) mới bắt');
// BAD_ES (es xưng "tú"): 22/12 regex từng chứa ký tự BACKSPACE (0x08) thay cho \\b → không khớp gì, 2 chuỗi "usted" lọt vào es/lazyui.js
ok(!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(fs.readFileSync(new URL('../lib/i18n-rules.mjs', import.meta.url), 'utf8')), 'i18n-rules.mjs không chứa ký tự điều khiển (\\b gõ trong chuỗi thường thành BACKSPACE)');
for (const w of ['Seleccione una opción', 'Si no lo sabe, elija "No lo sé"', 'Escriba aquí', 'Pulse el botón', 'Introduzca su nombre', 'para usted', 'Ustedes pueden', 'Busque la palabra', 'Realice la prueba', 'Utilice', 'Escuche', 'Presione', 'Ingrese']) ok(BAD_ES.test(w), `BAD_ES: bắt "${w}"`);
for (const w of ['Selecciona una opción', 'Si no lo sabes, elige "No lo sé"', 'Escribe aquí', 'Pulsa el botón', 'Escuchen', 'reelija', 'Pulsera']) ok(!BAD_ES.test(w), `BAD_ES: không bắt "${w}"`);
ok(Object.keys(INFORMAL).sort().join() === 'de,fr', 'INFORMAL: chỉ de và fr');
for (const w of ['du', 'Du', 'dein', 'deine', 'deinen', 'deinem', 'deiner', 'deines', 'dich', 'dir']) ok(INFORMAL.de.test(`Öffne ${w} Datei`) && INFORMAL.de.test(w), `INFORMAL de: bắt "${w}"`);
for (const w of ['Sie', 'Öffnen Sie Ihre Datei', 'durch', 'Dirigent', 'dirnen', 'Verdein', 'adu', 'duell']) ok(!INFORMAL.de.test(w), `INFORMAL de: không bắt "${w}"`);
for (const w of ['tu', 'Tu', 'toi', 'tes', 'ton', 'ta']) ok(INFORMAL.fr.test(`Ouvre ${w} fichier`) && INFORMAL.fr.test(w), `INFORMAL fr: bắt "${w}"`);
for (const w of ['vous', 'Ouvrez votre fichier', 'êtes', 'prêtes', 'tard', 'attu', 'étonné', 'tu de', 'ta du', 'item', 'Ta' + 'ble']) ok(!INFORMAL.fr.test(w), `INFORMAL fr: không bắt "${w}"`);
ok(INFORMAL.fr.test('tu dors') && INFORMAL.fr.test('tu desserts') && !INFORMAL.fr.test('Vous êtes prêtes'), 'INFORMAL fr: "tu de/du" + từ khác vẫn bắt, vous êtes prêtes sạch');
// ---- (b) cổng chạy thật trên cây giả ----
const K = { k1: ['Có {n} từ', 'You have {n} words'], k2: ['Dùng <b>đậm</b>', 'Use <b>bold</b>'], k4: ['Sơ yếu', 'Resume'], k5: ['Dùng “could of” sai', 'Using “could of” is wrong'], k6: ['Hãy xem {Count2}', 'Please see {Count2}'], k7: ['Nhìn lên', 'Look up'], k8: ['Hãy chọn', 'Please choose'], k9: ['Cài đặt', 'Settings'], k10: ['Mở tệp', 'Open the file'] };
const KL = ['Nhóm lười', 'Lazy item'];
const CLEAN = { k1: 'Tienes {n} palabras', k2: 'Usa <b>negrita</b>', k4: 'Reanudar', k5: 'Usar „could of“ es incorrecto', k6: 'Mira {Count2}', k7: 'Levanta la vista', k8: 'Escoge', k9: 'Ajustes', k10: 'Abre el archivo' };
const js = (l, o) => `self.I18N_DICT = ${JSON.stringify({ [l]: o })};`;
const dict = (ov = {}, lazy = true) => { const o = { ...CLEAN, ...ov }, d = {}; for (const [k, v] of Object.entries(o)) if (v != null) d[K[k][0]] = v; if (lazy) d[KL[0]] = 'Elemento'; return d; };
const mk = ({ langs, fixed = {}, legacy = {} }) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'i18nqa-')), w = (f, t) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), t); };
  w('scripts/i18n-langs.txt', '# giả\n' + Object.keys(langs).join('\n') + '\n'); w('scripts/i18n-fixed.json', JSON.stringify(Object.fromEntries(Object.entries(fixed).map(([k, v]) => [K[k][0], v]))));
  w('scripts/build-i18n.sh', 'LAZY="grp"\n'); w('scripts/i18n-register-legacy.json', JSON.stringify(Object.fromEntries(Object.entries(legacy).map(([l, ks]) => [l, ks.map(k => K[k][0])]))));
  w('web/js/i18n/en.js', js('en', Object.fromEntries(Object.values(K).map(([vi, en]) => [vi, en])))); w('web/js/i18n/en/grp.js', js('en', { [KL[0]]: KL[1] }));
  for (const [l, f] of Object.entries(langs)) { if (typeof f === 'string') w(`i18n/ui/${l}.js`, f); else { w(`i18n/ui/${l}.js`, js(l, f.main)); if (f.lazy) w(`i18n/ui/${l}/grp.js`, js(l, f.lazy)); } }
  return d;
};
const run = (d, ...args) => { const r = spawnSync(process.execPath, ['scripts/i18n-qa.mjs', ...args], { encoding: 'utf8', timeout: 20000, env: { ...process.env, LK_I18N_ROOT: d } }); return { code: r.status, out: String(r.stdout) + String(r.stderr) }; };
const cnt = (out, l) => { const m = new RegExp(`^[✓✗] ${l}: thiếu (\\d+) · sai biến/thẻ (\\d+) · lẫn tiếng Việt (\\d+) · dịch sai đã biết (\\d+) · mất tiếng Anh mẫu (\\d+) · lẫn xưng hô (\\d+)`, 'm').exec(out); return m ? m.slice(1).join(',') : 'không thấy dòng ' + l; };
const dirs = [];
try {
  const fx = (o) => { const d = mk(o); dirs.push(d); return d; };
  const L = { a1: dict({ k1: null }), a2: dict({ k1: 'Tienes palabras' }), a3: dict({ k2: 'Usa negrita' }), a4: dict({ k2: 'Usa <b>negrita' }), a5: dict({ k6: 'Mira' }), a6: dict({ k9: 'Cài đặt' }), a7: dict({ k4: 'CV' }), a8: dict({ k8: 'Elija' }), a9: dict({ k5: 'Uso incorrecto' }), es: dict({ k7: 'Mirar hacia arriba' }), de: dict({ k8: 'Wählen Sie', k10: 'Öffne deine Datei' }), fr: dict({ k8: 'Choisissez', k10: 'Ouvre ton fichier' }), lz: dict({}, false), lz2: dict({}, false), cl: dict() };
  const langs = Object.fromEntries(Object.entries(L).map(([l, d]) => [l, l === 'lz2' ? { main: d, lazy: { [KL[0]]: 'Elemento' } } : { main: d }]));
  const A = fx({ langs, fixed: { k8: { de: 'Wähle du' } } }), r = run(A, '--strict'), plain = run(A);
  const exp = { a1: '1,0,0,0,0,0', a2: '0,1,0,0,0,0', a3: '0,1,0,0,0,0', a4: '0,1,0,0,0,0', a5: '0,1,0,0,0,0', a6: '0,0,1,0,0,0', a7: '0,0,0,1,0,0', a8: '0,0,0,0,0,0', a9: '0,0,0,0,1,0', es: '0,0,0,1,0,0', de: '0,0,0,0,0,2', fr: '0,0,0,0,0,1', lz: '1,0,0,0,0,0', lz2: '0,0,0,0,0,0', cl: '0,0,0,0,0,0' };
  const names = { a1: 'thiếu khóa', a2: 'mất biến {n}', a3: 'mất thẻ <b> cả đôi', a4: 'mất riêng thẻ đóng </b>', a5: 'mất biến {Count2} (chữ hoa + số)', a6: 'lẫn tiếng Việt', a7: 'dịch máy sai đã biết (CV) mọi ngôn ngữ', a8: '"Elija" ngoài es không bị gác', a9: 'mất nguyên văn "could of"', es: 'es: Mirar hacia arriba', de: 'de: xưng du/deine + nguồn i18n-fixed.json', fr: 'fr: xưng ton', lz: 'khóa nhóm lười thiếu', lz2: 'khóa nhóm lười có ở tệp nhóm', cl: 'mẫu sạch' };
  for (const l of Object.keys(exp)) ok(cnt(r.out, l) === exp[l], `i18n-qa [${names[l]}]: lang ${l} = ${cnt(r.out, l)} (cần ${exp[l]})`);
  ok(r.code === 1 && /✗ i18n-qa: 13 lỗi bản dịch/.test(r.out), `i18n-qa --strict trên mẫu xấu → mã 1, 13 lỗi (được ${r.code}: ${r.out.trim().split('\n').pop()})`);
  ok(plain.code === 0 && /✗ i18n-qa: 13 lỗi/.test(plain.out), 'i18n-qa không --strict vẫn thoát 0 nhưng báo lỗi');
  ok(/i18n-fixed\.json còn xưng thân mật/.test(r.out) && /^   thiếu: /m.test(r.out) && /^   mất tiếng Anh mẫu: .*could of/m.test(r.out), 'i18n-qa: chi tiết lỗi (i18n-fixed.json xưng thân mật, thiếu, mất nguyên văn) được in ra');
  { const E = fx({ langs: { es: { main: dict({ k8: 'Elija una opción' }) } } }), e = run(E, '--strict'); ok(cnt(e.out, 'es') === '0,0,0,1,0,0' && e.code === 1, `i18n-qa [es xưng usted "Elija"]: ${cnt(e.out, 'es')} mã ${e.code} (cần 0,0,0,1,0,0 mã 1)`); }
  // sạch + nợ cũ xưng hô (legacy) → mã 0
  const C = fx({ langs: { cl: { main: dict() }, lz2: { main: dict({}, false), lazy: { [KL[0]]: 'Elemento' } }, de: { main: dict({ k10: 'Öffne deine Datei' }) }, fr: { main: dict({ k10: 'Ouvre ton fichier' }) }, es: { main: dict({ k8: 'Escoge' }) } }, legacy: { de: ['k10'], fr: ['k10'] } }), c = run(C, '--strict');
  ok(c.code === 0 && /✓ i18n-qa: mọi ngôn ngữ đủ khóa/.test(c.out) && cnt(c.out, 'de') === '0,0,0,0,0,0' && cnt(c.out, 'fr') === '0,0,0,0,0,0', `i18n-qa mẫu sạch (+ khóa nợ cũ de/fr) --strict → mã 0 (được ${c.code})`);
  // tệp ngôn ngữ không đọc được → lỗi
  const U = fx({ langs: { cl: { main: dict() }, zz: 'throw new Error("hỏng");' } }), u = run(U, '--strict');
  ok(u.code === 1 && /✗ zz: không đọc được \(hỏng\)/.test(u.out) && /✗ i18n-qa: 1 lỗi/.test(u.out), `i18n-qa: tệp ngôn ngữ hỏng → "không đọc được", mã 1 (được ${u.code})`);
  const M = fx({ langs: { cl: { main: dict() } } }); fs.rmSync(path.join(M, 'i18n/ui/cl.js'));
  const m = run(M, '--strict'); ok(m.code === 1 && /✗ cl: không đọc được/.test(m.out), 'i18n-qa: thiếu hẳn tệp ngôn ngữ → mã 1');
} finally { for (const d of dirs) fs.rmSync(d, { recursive: true, force: true }); }
console.log(fails ? `✗ i18n-qa-rules test: ${fails}/${n} lỗi` : `✓ i18n-qa-rules test: ${n} kiểm tra`); process.exit(fails ? 1 : 0);
