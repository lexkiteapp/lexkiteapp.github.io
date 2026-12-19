// #12 ROADMAP-17-12: phễu cứu chuỗi đo được (rs_seen → chọn → khôi phục) để biết tỉ lệ khôi phục chuỗi ≥ 25 % người đứt; mọi sự kiện nằm trong HAB_EV của hit.js.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const ra = fs.readFileSync('web/js/rare-actions.js', 'utf8'), hit = fs.readFileSync('functions/api/hit.js', 'utf8');
const used = [...ra.matchAll(/hab\('(rs_[a-z_]+)'\)/g)].map(m => m[1]), tern = /hab\(viaAd \? 'rs_ad_ok' : 'rs_shield_ok'\)/.test(ra);
for (const e of ['rs_seen', 'rs_no', 'rs_repair_ok']) assert.ok(used.includes(e), 'rare-actions gọi ' + e);
assert.ok(tern, 'khôi phục bằng video / khiên được đo riêng');
for (const e of ['rs_seen', 'rs_no', 'rs_repair_ok', 'rs_ad_ok', 'rs_shield_ok']) assert.ok(hit.includes("'" + e + "'"), 'HAB_EV có ' + e);
assert.ok(/hab\('rs_seen'\);[\s\S]*?const box = modal/.test(ra), 'rs_seen đếm khi hộp cứu chuỗi thật sự hiện (sau các điều kiện thoát sớm)');
console.log('✓ rescue-funnel');
