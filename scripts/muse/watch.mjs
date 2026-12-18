#!/usr/bin/env node
// Gác kho âm thanh Muse (docs/muse/AUDIO-HOSTING.md): lấy mẫu N khóa -s3 rải đều chỉ mục, mỗi khóa phải có đúng ≥1 bản 200 audio/mpeg (>1 KB) ở Pages của MỌI kho audio đã tạo
// (m2 → m3 → m5, đúng thứ tự Worker); thiếu ở mọi kho = đỏ (ci-triage mở issue ci-failure). Không chạm Worker prod (luật no-prod-hosts: chỉ Pages github.io).
//   node scripts/muse/watch.mjs [--sample 200] [--base <index dir>] [--offline]   (--offline: chỉ kiểm cấu hình kho + chỉ mục, không mạng – npm test)
import { loadRepos, servingRepos } from '../lib/media-repos.mjs';
import { readS3 } from '../audio-v3/s3.mjs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const N = +opt('sample', 200), cfg = loadRepos();
const repos = servingRepos(cfg, 'audio').sort((a, b) => +a.id.slice(1) - +b.id.slice(1));
if (!repos.length) { console.error('watch: không có kho audio nào'); process.exit(1); }
const keys = [...readS3()].sort();
if (A.includes('--offline')) { console.log(`✓ muse-watch (offline): ${repos.map(r => r.id).join('→')} · ${keys.length} khóa -s3`); process.exit(0); }
const step = Math.max(1, Math.floor(keys.length / N)), pick = keys.filter((_, i) => i % step === 0).slice(0, N);
// Pages trả .mp3 với Content-Type audio/mp3 (12/2026, trước là audio/mpeg) → nhận cả hai; vẫn đòi >1 KB
const probe = async (url, tries = 3) => { for (let i = 0; i < tries; i++) { try { const r = await fetch(url, { method: 'HEAD', redirect: 'follow' }); if (r.status === 404) return 404; if (r.ok) return +(r.headers.get('content-length') || 0) > 1024 && /audio\/(mpeg|mp3)|octet/.test(r.headers.get('content-type') || '') ? 200 : 'bad'; } catch (e) { /* thử lại */ } await new Promise(r => setTimeout(r, 2000 * (i + 1))); } return 'err'; };
const miss = [], per = Object.fromEntries(repos.map(r => [r.id, 0]));
let next = 0; await Promise.all(Array.from({ length: 8 }, async () => { while (next < pick.length) { const k = pick[next++]; let found = false;
  for (const r of repos) { const s = await probe(`${r.pages}audio/l/${k}-s3.mp3`); if (s === 200) { per[r.id]++; found = true; break; } if (s !== 404) { miss.push(`${k} ${r.id}:${s}`); } }
  if (!found && !miss.some(m => m.startsWith(k))) miss.push(`${k} thiếu ở mọi kho`); } }));
console.log(`muse-watch: ${pick.length}/${keys.length} khóa · bản có ở: ${JSON.stringify(per)}`);
if (miss.length) { console.error(`✗ muse-watch: ${miss.length} lỗi (rollback = đổi chỉ mục -s3 về bản cũ, docs/muse/AUDIO-HOSTING.md):\n  ` + miss.slice(0, 40).join('\n  ')); process.exit(1); }
console.log('✓ muse-watch: đủ');
