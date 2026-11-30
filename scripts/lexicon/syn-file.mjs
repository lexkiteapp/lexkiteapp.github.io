// Kênh đồng nghĩa RIÊNG: content/lexicon/syn.json { 'từ#loại': 'a|b' } (sinh bởi syn-fill.mjs từ WordNet; không đụng cột khác).
// Áp: build-lexicon (dòng kho gốc, khi ô syn còn trống; overrides.json vẫn thắng) + loadExpand (mục mở rộng có syn rỗng).
import fs from 'fs';
import { fileURLToPath } from 'url';
export const SYN_FILE = fileURLToPath(new URL('../../content/lexicon/syn.json', import.meta.url));
let cache;
export const synMap = () => (cache ||= fs.existsSync(SYN_FILE) ? JSON.parse(fs.readFileSync(SYN_FILE, 'utf8')) : {});
export const synFor = k => (process.env.SYN_RAW === '1' ? '' : synMap()[k] || '');
