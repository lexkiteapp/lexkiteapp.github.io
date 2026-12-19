// Dùng chung cho why-pack.mjs / why-ingest.mjs: danh sách bài ngữ pháp, ghi chú L1 đã có, thông tin từng ngôn ngữ đích.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
/** tên (cho brief tiếng Việt), nhãn dòng l1Form (D.because) và tiêu đề gợi ý theo ngôn ngữ; wave 1 = ja ko zh es fr, wave 2 = pt de id th (docs/L1-NOTES.md §Đo độ phủ) */
export const LANG = {
  ja: { vn: 'tiếng Nhật', wave: 1, because: 'あなたが日本語で考えているからです:', title: '日本語話者によくある間違い' },
  ko: { vn: 'tiếng Hàn', wave: 1, because: '한국어로 생각하기 때문입니다:', title: '한국어 화자가 자주 하는 실수' },
  zh: { vn: 'tiếng Trung (giản thể)', wave: 1, because: '因为你是按中文思维来说的：', title: '中文母语者常见错误' },
  es: { vn: 'tiếng Tây Ban Nha', wave: 1, because: 'Porque piensas en español:', title: 'Errores comunes de hablantes de español' },
  fr: { vn: 'tiếng Pháp', wave: 1, because: 'Parce que vous pensez en français :', title: 'Erreurs courantes des francophones' },
  pt: { vn: 'tiếng Bồ Đào Nha (Brazil)', wave: 2, because: 'Porque você pensa em português:', title: 'Erros comuns de falantes de português' },
  de: { vn: 'tiếng Đức', wave: 2, because: 'Weil Sie auf Deutsch denken:', title: 'Häufige Fehler deutschsprachiger Lernender' },
  id: { vn: 'tiếng Indonesia', wave: 2, because: 'Karena Anda berpikir dalam bahasa Indonesia:', title: 'Kesalahan umum penutur bahasa Indonesia' },
  th: { vn: 'tiếng Thái', wave: 2, because: 'เพราะคุณคิดเป็นภาษาไทย:', title: 'ข้อผิดพลาดที่พบบ่อยของผู้พูดภาษาไทย' },
};
const rd = (root, f) => fs.readFileSync(path.join(root, f), 'utf8');
export function lessons(root = ROOT) {
  const g = { window: {}, self: {} }; g.window = g; g.self = g; vm.createContext(g);
  for (const d of ['web/js/grammar', 'web/cpack/grammar']) for (const f of fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.js'))) { try { vm.runInContext(rd(root, `${d}/${f}`), g); } catch { /* tệp cần DOM */ } }
  return (g.GRAMMAR || []).map(x => ({ id: x.id, unit: x.unit, level: x.level, title: x.title, en: x.en, summary: x.summary }));
}
export const l1File = (l, root = ROOT) => path.join(root, `web/cpack/grammar-l1/${l}.js`);
export function loadL1(l, root = ROOT) { const w = {}; new Function('window', fs.readFileSync(l1File(l, root), 'utf8'))(w); return w.GRAMMAR_L1; }
/** ghi lại tệp theo khuôn tệp tay (id.js): mỗi mục một dòng JSON, bài theo thứ tự `order` */
export function writeL1(l, D, order, root = ROOT) {
  const ids = [...new Set([...order.filter(i => D.notes[i]), ...Object.keys(D.notes)])];
  const body = ids.map(i => `${JSON.stringify(i)}: [\n${D.notes[i].map(n => JSON.stringify(n)).join(',\n')}\n]`).join(',\n');
  const head = `/* 🌐 Lỗi hay gặp do ảnh hưởng tiếng mẹ đẻ – ${LANG[l]?.vn || l} (giao diện ${l}). Giải thích viết tay bằng chính ngôn ngữ đó.\n* notes[id bài] = [[câu sai, câu đúng, giải thích, l1Form]] */\n`;
  fs.writeFileSync(l1File(l, root), `${head}window.GRAMMAR_L1 = { lang: ${JSON.stringify(l)}, title: ${JSON.stringify(D.title)}, because: ${JSON.stringify(D.because || '')}, notes: {\n${body}\n} };\n`);
}
