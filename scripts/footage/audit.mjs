// Rà soát Kho Drive CHỈ ĐỌC (drive-audit.yml): dung lượng theo thư mục, trùng sha, số bản sao, health của pool. Không ghi/xóa gì.
import path from 'path';
import { driveApi } from '../video/library.mjs';
import { DEFAULT_ROOT, MANIFEST_NAME, WANT, loadManifest } from './lib.mjs';
const m = loadManifest(path.join(DEFAULT_ROOT, MANIFEST_NAME)), paths = Object.keys(m.files);
const gb = b => (b / 1e9).toFixed(2) + ' GB', out = [];
const byDir = {}, bySha = {};
for (const p of paths) { const e = m.files[p], d = p.split('/').slice(0, 2).join('/'); (byDir[d] ||= { n: 0, b: 0 }); byDir[d].n++; byDir[d].b += e.size || 0; (bySha[e.sha256] ||= []).push(p); }
const total = paths.reduce((s, p) => s + (m.files[p].size || 0), 0);
out.push(`## Manifest: ${paths.length} mục · ${gb(total)} (1 bản) · ×${WANT} bản = ${gb(total * WANT)}`);
out.push('### Top thư mục theo dung lượng', '| thư mục | file | dung lượng |', '|---|---|---|');
for (const [d, v] of Object.entries(byDir).sort((a, b) => b[1].b - a[1].b).slice(0, 25)) out.push(`| ${d} | ${v.n} | ${gb(v.b)} |`);
const dups = Object.entries(bySha).filter(([, v]) => v.length > 1);
const dupBytes = dups.reduce((s, [sha, v]) => s + (m.files[v[0]].size || 0) * (v.length - 1), 0);
out.push(`### Trùng nội dung (cùng sha, khác đường dẫn): ${dups.length} nhóm · lãng phí ~${gb(dupBytes * WANT)} trên Drive`);
for (const [, v] of dups.sort((a, b) => b[1].length - a[1].length).slice(0, 25)) out.push(`- ×${v.length} ${(m.files[v[0]].size / 1e6).toFixed(1)} MB: ${v.slice(0, 3).join(' | ')}${v.length > 3 ? ' …' : ''}`);
const shas = Object.keys(bySha), have = {};
for (let i = 0; i < shas.length; i += 200) Object.assign(have, (await driveApi('list', { sha256: shas.slice(i, i + 200) })).have || {});
let missing = 0, under = 0, over = 0, overBytes = 0, ledgerBytes = 0;
for (const sha of shas) { const h = have[sha], sz = m.files[bySha[sha][0]].size || 0; if (!h) { missing++; continue; } if (h.copies < WANT) under++; if (h.copies > WANT) { over++; overBytes += sz * (h.copies - WANT); } ledgerBytes += sz * h.copies; }
out.push(`### Sổ Drive: thiếu ${missing} · <${WANT} bản ${under} · >${WANT} bản ${over} (dư ~${gb(overBytes)}) · tổng theo sổ ~${gb(ledgerBytes)}`);
try { const h = await driveApi('health', {}); out.push('### health (pool)', '```json', JSON.stringify(h, null, 1).slice(0, 6000), '```'); } catch (e) { out.push('health lỗi: ' + e.message); }
console.log(out.join('\n'));
