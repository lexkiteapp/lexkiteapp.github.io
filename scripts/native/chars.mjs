/* Sổ nhân vật thật của web (web/js/characters.js) cho các sandbox chạy mã web: tên giáo viên trong chuỗi web lấy từ Chars.name. */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const sb = {}; sb.self = sb;
vm.runInNewContext(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../web/js/characters.js'), 'utf8'), sb);
export const CHARS = sb.Chars;
