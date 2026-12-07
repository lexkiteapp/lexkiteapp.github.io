// appSrc(): mã nguồn "app.js" như test cần thấy – app.js ghép với các tệp tách từ nó (scripts/test/lib/app-parts.json), để test đọc mã bằng regex
// không xanh rỗng khi một khối chuyển sang tệp khác (B3 giai đoạn A, docs/plans/b3-split-plan.md). Test đo KÍCH THƯỚC/BĂM của app.js thì vẫn đọc tệp thật, không dùng helper này.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const appParts = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/test/lib/app-parts.json'), 'utf8')).files;
export const appSrc = () => appParts().map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
