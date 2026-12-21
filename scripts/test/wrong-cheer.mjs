// Lời khen v1 dùng praise() chung + giọng động viên khi sai liền (UX-ENGAGE-PLAN #1, #2). Kill switch vb.noWrongCheer.
import fs from 'node:fs';
const ui = fs.readFileSync(new URL('../../web/js/lesson/ui.js', import.meta.url), 'utf8'); let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++; };
ok(!/head: ok \? t\('Tuyệt!'\)/.test(ui) && !/'✓ ' \+ t\('Tuyệt!'\)/.test(ui), 'bản v1 không còn "Tuyệt!" cố định');
ok((ui.match(/praise\(L\.sess\.combo\)/g) || []).length === 2, 'v1 (2 chỗ) dùng praise()');
ok((ui.match(/wrongHead\(\)/g) || []).length === 3 && /vb\.noWrongCheer/.test(ui) && /n >= 2/.test(ui), 'sai ≥ 2 liền → "Chậm mà chắc nhé", có kill switch');
process.exit(bad ? 1 : 0);
