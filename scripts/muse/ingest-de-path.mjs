#!/usr/bin/env node
// Nạp gói Muse chữ "đường học tiếng Đức" (MUSE-CHU_lang-de-2: xếp lớp 40 + phát âm 8; MUSE-CHU_lang-de-3: cuộc gọi AI 24; ROADMAP #15). Lỗi bất kỳ ⇒ không ghi gì.
//   node scripts/muse/ingest-de-path.mjs placement|pron|calls --src <tệp Muse trả> [--apply] [--root .]   (không --apply = chạy thử)
// placement → content/target/de/placement.json (cổng placement-pack) · pron → content/target/de/pron.json · calls → content/target/de/calls/calls-NN.json (cổng calls-check --tl de)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
import { normalize, validate } from '../target/placement-pack.mjs';

export const PRON_IDS = ['umlaut', 'ich-ach', 'r', 'sch-sp-st', 'z-s', 'vokallaenge', 'auslaut', 'wortakzent'], PRON_LV = { umlaut: 'A1', 'ich-ach': 'A1', r: 'A1', 'sch-sp-st': 'A2', 'z-s': 'A2', vokallaenge: 'A2', auslaut: 'B1', wortakzent: 'B1' };
const LAT = /^[\p{Script=Latin}\p{M}'’\- ]+$/u, fold = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export function placementErrors(j) { const items = normalize(Array.isArray(j) ? { items: j } : j), errs = validate('de', items);
  for (const it of items) { if (!/\p{Script=Latin}/u.test(it.q)) errs.push(`${it.id}: câu phải bằng tiếng Đức`); if (!/^de-pl-(A1|A2|B1|B2)-\d\d$/.test(it.id)) errs.push(`${it.id}: id dạng de-pl-A1-01`); if (it.id.split('-')[2] !== it.l) errs.push(`${it.id}: id lệch cấp ${it.l}`); } return errs; }
export function pronErrors(j) {
  const t = Array.isArray(j) ? j : j.topics, errs = []; if (!Array.isArray(t)) return ['không có mảng topics'];
  const ids = t.map(x => x.id); if (ids.join() !== PRON_IDS.join()) errs.push(`id phải đúng thứ tự: ${PRON_IDS.join(', ')} (có: ${ids.join(', ')})`);
  for (const x of t) {
    const E = m => errs.push(`${x.id}: ${m}`), list = (k, a, b) => { const v = x[k]; if (!Array.isArray(v) || v.length < a || v.length > b) E(`${k} cần ${a}–${b} mục`); else { for (const s of v) if (typeof s !== 'string' || !LAT.test(s.replace('/', '')) || s.length > 40) E(`${k}: "${s}" không hợp lệ`); if (new Set(v.map(fold)).size !== v.length) E(`${k} trùng mục`); } };
    if (PRON_LV[x.id] && x.level !== PRON_LV[x.id]) E(`level phải là ${PRON_LV[x.id]}`); list('ex', 5, 8); list('dict', 6, 10); list('say', 5, 8); list('pairs', 5, 6);
    for (const p of x.pairs || []) { const [a, b] = String(p).split('/'); if (!a || !b || String(p).split('/').length !== 2) E(`cặp "${p}" phải dạng a/b`); else if (a.toLowerCase() === b.toLowerCase()) E(`cặp "${p}" giống nhau`); }
  } return errs;
}
export function callsErrors(file, root) { // đặt tạm vào calls-98.json, chạy cổng calls-check (đọc cả các calls-NN khác), gỡ lại
  const dir = path.join(root, 'content/target/de/calls'), tmp = path.join(dir, 'calls-98.json'); fs.mkdirSync(dir, { recursive: true }); fs.copyFileSync(file, tmp);
  try { const r = spawnSync('node', [path.join(HERE, 'scripts/target/calls-check.mjs'), '--tl', 'de'], { cwd: root, encoding: 'utf8', env: { ...process.env, LT_URL: '' } }); return r.status === 0 ? [] : (r.stderr || r.stdout).split('\n').filter(l => l && !/^✗ \d+ lỗi/.test(l)); }
  finally { fs.rmSync(tmp, { force: true }); }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), opt = k => (a.includes(k) ? a[a.indexOf(k) + 1] : undefined), kind = a[0], src = opt('--src'), root = path.resolve(opt('--root') || '.'), apply = a.includes('--apply');
  if (!['placement', 'pron', 'calls'].includes(kind) || !src) { console.error('Dùng: ingest-de-path.mjs placement|pron|calls --src <tệp> [--apply] [--root .]'); process.exit(2); }
  let j; try { j = JSON.parse(fs.readFileSync(src, 'utf8')); } catch (e) { console.error('✗ không đọc được JSON: ' + e.message); process.exit(1); }
  const errs = kind === 'placement' ? placementErrors(j) : kind === 'pron' ? pronErrors(j) : callsErrors(src, root);
  errs.slice(0, 40).forEach(x => console.error('✗ ' + x)); if (errs.length) { console.error(`✗ ${errs.length} lỗi – không ghi gì`); process.exit(1); }
  const dst = kind === 'placement' ? 'content/target/de/placement.json' : kind === 'pron' ? 'content/target/de/pron.json' : 'content/target/de/calls/calls-01.json';
  if (apply) { const o = path.join(root, dst); fs.mkdirSync(path.dirname(o), { recursive: true }); const out = kind === 'placement' && Array.isArray(j) ? { _doc: 'Kiểm tra cấp độ khóa de: câu điền từ A1→B2 (Muse chữ, 10 câu/cấp). AI-assisted, chưa có giáo viên bản ngữ xác minh độc lập', items: j } : kind === 'pron' && Array.isArray(j) ? { _doc: 'Phát âm tiếng Đức chuẩn (Hochdeutsch). Cặp tối thiểu a/b phải KHÁC âm; dict = từ nghe-chép; say = từ nói theo.', topics: j } : j; fs.writeFileSync(o, JSON.stringify(out, null, 1) + '\n'); }
  console.log(`✓ ${kind} đạt${apply ? ` → ${dst}` : ' (chạy thử, thêm --apply để ghi)'}`);
}
