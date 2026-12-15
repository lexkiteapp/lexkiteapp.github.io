// 🎙 Nạp hàng loạt Muse (docs/muse/AUDIO-HOSTING.md): shard-prep chia lô đều + không thiếu tệp; report.mjs gộp sổ thu lại (thêm lỗi, gỡ khi đã đạt); audio-v3.yml có đường muse_branches.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'mb-')), errs = [], H = 'id,nhom,cau_EN,cau_vi_neu_app_noi_vi,cam_xuc,toc_do,nguon,giong,ten_tep_dich,khoa,giong_anh_my\n';
fs.mkdirSync(`${T}/csv`); fs.mkdirSync(`${T}/root/phan01/emma_james/emma`, { recursive: true }); fs.mkdirSync(`${T}/root/phan01/emma_james/james`, { recursive: true });
for (const [lo, n] of [['T0-001', 3], ['T0-002', 2], ['T1-001', 4]]) { let c = H; for (let i = 0; i < n; i++) { const f = `${i % 2 ? 'james' : 'emma'}/${lo.toLowerCase().replace('-', '')}${i}.mp3`; fs.writeFileSync(`${T}/root/phan01/emma_james/${f}`, 'x'); c += `${lo}-${i},g,Hello ${i},,,,s,${i % 2 ? 'James' : 'Emma'},${f},k${i};k${i}b,us\n`; } fs.writeFileSync(`${T}/csv/${lo}.csv`, c); }
const out = JSON.parse(execFileSync('node', ['scripts/muse/shard-prep.mjs', `${T}/csv`, '^T0-', '2', `${T}/root`, `${T}/o`], { encoding: 'utf8' }));
if (out.lo !== 2 || out.shard.join() !== '3,2' || out.missing) errs.push('shard-prep: ' + JSON.stringify(out));
if (!fs.existsSync(`${T}/o/s0/csv/T0-001.csv`) || fs.existsSync(`${T}/o/s0/csv/T1-001.csv`)) errs.push('shard-prep: sai lô trong shard');
// report.mjs: thêm dòng lỗi rồi gỡ khi đã đạt
const cwd = process.cwd(); process.chdir(T); fs.mkdirSync('infra'); fs.mkdirSync('r');
fs.writeFileSync('r/a.report.json', JSON.stringify({ ok: ['emma/x.mp3'], rerecord: [{ file: 'emma/bad.mp3', text: 'Bad\ttext', why: 'WER' }], other: [{ file: 'james/n.mp3', text: 'Noise', why: 'SNR' }] }));
const rep = () => execFileSync('node', [path.join(cwd, 'scripts/muse/report.mjs'), 'r'], { encoding: 'utf8' });
rep(); let L = fs.readFileSync('infra/muse-thieu.tsv', 'utf8').trim().split('\n'); if (L.length !== 3 || !/^emma\/bad\.mp3\tthu-lai\tBad text\tWER$/.test(L[1])) errs.push('report 1: ' + L.join('|'));
fs.writeFileSync('r/a.report.json', JSON.stringify({ ok: ['emma/bad.mp3'], rerecord: [], other: [] })); rep(); L = fs.readFileSync('infra/muse-thieu.tsv', 'utf8').trim().split('\n');
if (L.length !== 2 || !/^james\/n\.mp3/.test(L[1])) errs.push('report 2 (gỡ khi đạt): ' + L.join('|'));
process.chdir(cwd);
const y = fs.readFileSync('.github/workflows/audio-v3.yml', 'utf8');
for (const k of ['muse_branches', 'muse_repo', 'muse_asr1', '--repo "$MUSE_REPO"', 'muse-thieu.tsv']) if (!y.includes(k)) errs.push('audio-v3.yml thiếu ' + k);
if (errs.length) { console.error('✗ muse-bulk:\n  ' + errs.join('\n  ')); process.exit(1); }
console.log('✓ muse-bulk: chia shard đủ tệp, sổ thu lại thêm/gỡ đúng, audio-v3.yml có đường hàng loạt');
