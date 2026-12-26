// Sửa chuỗi nhẹ cho 2 ngày lỡ (ROADMAP-17-12 #12): kill switch lk.cfg.v.repair2 · sự kiện đo có trong HAB_EV · lưu cả 2 ngày băng.
import fs from 'node:fs';
const rd = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8'); let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++; };
const ra = rd('web/js/rare-actions.js'), hit = rd('functions/api/hit.js');
ok(/\.repair2\) !== '0'/.test(ra), 'kill switch lk.cfg.v.repair2 = "0" tắt bản 2 ngày');
ok(['rp_offer', 'rp_done', 'rp2_offer', 'rp2_done'].every(e => new RegExp(`const HAB_EV = \\[[^\\]]*'${e}'`).test(hit) && ra.includes(e)), 'sự kiện rp_*/rp2_* có ở máy khách và trong HAB_EV');
ok(/\[y\]: 1, \.\.\.\(miss2 \? \{ \[y2\]: 1 \} : \{\}\)/.test(ra), 'thắng bài 5 câu → băng cả 2 ngày khi lỡ 2 ngày');
ok(/miss2 \|\| \(!viaAd/.test(ra) && /!miss2 && window\.Ads/.test(ra), '2 ngày: chỉ bài 5 câu (không khiên/video)');
process.exit(bad ? 1 : 0);
