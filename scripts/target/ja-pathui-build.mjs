// Dựng content/target/ja/path-ui.json từ path-ui của fr (cùng 53 khóa giao diện lộ trình, 15 ngôn ngữ), chỉ đổi tiêu đề `ti` sang "tiếng Nhật".
import fs from 'node:fs';
import { readJSON } from './lib.mjs';

const TI = { en: 'Daily path: Japanese', vi: 'Lộ trình ngày: tiếng Nhật', es: 'Ruta diaria: japonés', pt: 'Trilha diária: japonês', fr: 'Parcours quotidien : japonais', de: 'Tagespfad: Japanisch',
  id: 'Jalur harian: bahasa Jepang', th: 'เส้นทางรายวัน: ภาษาญี่ปุ่น', zh: '每日路径：日语', ja: '毎日の学習パス：日本語', ko: '일일 학습 경로: 일본어', hi: 'दैनिक पथ: जापानी', ar: 'المسار اليومي: اليابانية', ru: 'Ежедневный путь: японский', tr: 'Günlük yol: Japonca' };
const u = readJSON('content/target/fr/path-ui.json'), o = {};
for (const l of Object.keys(u)) o[l] = { ...u[l], ti: TI[l] };
fs.writeFileSync('content/target/ja/path-ui.json', JSON.stringify(o, null, 1) + '\n');
console.log('✓ path-ui ja', Object.keys(o).length);
