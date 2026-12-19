#!/usr/bin/env node
// Áp đồng nghĩa phân cấp (content/lexicon/syn-tier.json) vào cột syn qua overrides.json (trường "syn" = same|easier|harder, tối đa 3), chỉ cho từ#loại CHƯA có syn
// trong overrides/kho. Mặc định chỉ IN kế hoạch; --write ghi overrides.json. Sau đó: node scripts/build-lexicon.mjs --write (chuẩn hoá + chép add-on) rồi npm test.
// Chạy SAU khi các PR nghĩa/syn đang mở (md4/md7) gộp để không đụng overrides.json/lib cùng lúc.
import fs from 'node:fs'; import { loadAllPlus, key } from './lib.mjs';
const J = JSON.parse(fs.readFileSync('content/lexicon/syn-tier.json', 'utf8')).items, OV = 'content/lexicon/overrides.json', ov = JSON.parse(fs.readFileSync(OV, 'utf8'));
const fold = k => k.normalize('NFD').replace(/[̀-ͯ]/g, ''), rows = new Map((await loadAllPlus()).map(e => [fold(key(e.row)), e]));
// ghi đúng khuôn tay của overrides.json (mỗi mục một dòng `"k": { "f": "v", … }`) để diff chỉ có dòng mới
const ser = o => '{\n' + Object.entries(o).map(([k, v]) => '  ' + JSON.stringify(k) + ': ' + (v && typeof v === 'object' ? '{ ' + Object.entries(v).map(([a, b]) => JSON.stringify(a) + ': ' + JSON.stringify(b)).join(', ') + ' }' : JSON.stringify(v))).join(',\n') + '\n}\n';
const ORDER = { same: 0, easier: 1, harder: 2 }; let add = 0, skip = 0, none = 0;
for (const [k, x] of Object.entries(J)) {
  const e = rows.get(fold(k)); if (!e) { skip++; continue; }
  if (!x.syn.length) { none++; continue; }
  const rk = key(e.row); if ((ov[rk] && ov[rk].syn) || (e.row[7] && String(e.row[7]).trim())) { skip++; continue; }
  const syn = [...x.syn].sort((a, b) => ORDER[a.tier] - ORDER[b.tier]).map(s => s.w).join('|'); ov[rk] = { ...(ov[rk] || {}), syn }; add++;
}
console.log(`syn-tier-apply: +${add} syn vào overrides · bỏ qua ${skip} (đã có syn/không thấy) · ${none} chỉ có từ liên quan (không đồng nghĩa thật)`);
if (process.argv.includes('--write')) { fs.writeFileSync(OV, ser(ov)); console.log('đã ghi', OV, '→ chạy tiếp: node scripts/build-lexicon.mjs --write'); } else console.log('(dry-run) thêm --write để ghi');
