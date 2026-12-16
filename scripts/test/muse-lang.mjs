// Lô thử ngôn ngữ đích của Muse (scripts/muse/plan.mjs + ingest.py): khoá lang|giọng|chữ không đụng khoá en, CSV gói A/C đọc được, WER/CER đúng, KHÔNG xuất bản (docs/MUSE.md).
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
let bad = 0; const t = (n, ok) => { if (!ok) { bad++; console.error('✗', n); } };
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'mlang-'));
fs.writeFileSync(`${d}/c.csv`, 'id,ngon_ngu,chu_can_doc,so_ky_tu,giong,ten_tep\nde01,Deutsch,"Guten Tag, wie geht es dir?",5,Muse,de/de01.mp3\nja01,日本語,これはテストです。,8,Muse,ja/ja01.mp3\n');
fs.writeFileSync(`${d}/a.csv`, 'id,bai,loai,chu_can_doc,so_chu,giong,ten_tep\nbl01-mo-dau,T,mo-dau,"Hello there, learners.",3,Emma,emma/bl01-mo-dau.mp3\n');
execFileSync('node', ['scripts/muse/plan.mjs', `${d}/c.csv`, `${d}/a.csv`, '--out', `${d}/p.json`], { stdio: 'pipe' });
const p = JSON.parse(fs.readFileSync(`${d}/p.json`, 'utf8'));
t('3 mục', p.length === 3); t('de mang lang', p[0].lang === 'de' && p[1].lang === 'ja'); t('A không có lang (khoá en)', !p[2].lang && p[2].file === 'emma/bl01-mo-dau.mp3');
t('khoá lang khác khoá en cùng chữ', p[0].keys[0] !== p[2].keys[0] && new Set(p.map(x => x.keys[0])).size === 3);
const src = fs.readFileSync('scripts/muse/ingest.py', 'utf8'); const blk = src.slice(src.indexOf('CJK = '), src.indexOf('def hear_l'));
const py = `import unicodedata\n${blk}\nassert abs(lwer('こんにちは世界','こんにちは世界。','ja'))<1e-9\nassert abs(lwer('これはテストです','これはテストでした','ja')-2/8)<1e-9\nassert lwer('Guten Tag, wie geht es dir?','guten tag wie geht es dir','de')==0\nassert abs(lwer('a b c d','a x c d','es')-0.25)<1e-9\nprint('ok')`;
t('WER/CER', execFileSync('python3', ['-c', py], { encoding: 'utf8' }).trim() === 'ok');
t('lô thử không xuất bản (ghi .trial, không vào a.out)', /TR = os\.path\.join/.test(src) && /continue/.test(src.slice(src.indexOf("if it.get('lang')"), src.indexOf("ks = it['keys']"))));
// City: giong "Tên (nữ; mã app)" → mã giọng; tên tệp = khoá được ASSERT; lệch → lỗi
import vm from 'node:vm'; const kx = {}; vm.createContext(kx); kx.self = kx; vm.runInContext(fs.readFileSync('web/js/listen/kvoice.js', 'utf8'), kx);
const K = kx.KVoice.lineKey('af_heart', 'Good morning.');
fs.writeFileSync(`${d}/ok.csv`, `id,cau_EN,giong,ten_tep_dich\nx1,"Good morning.","Muni (nữ; af_heart)",muni/${K}.mp3\n`);
execFileSync('node', ['scripts/muse/plan.mjs', `${d}/ok.csv`, '--out', `${d}/p2.json`], { stdio: 'pipe' });
t('City: khoá = lineKey(mã giọng, câu)', JSON.parse(fs.readFileSync(`${d}/p2.json`, 'utf8'))[0].keys[0] === K);
t('City: tầng C (hoàn tác riêng)', JSON.parse(fs.readFileSync(`${d}/p2.json`, 'utf8'))[0].tier === 'C' && !p.some(x => x.tier));   // Emma/James (CSV A) không mang tầng C
const ing = fs.readFileSync('scripts/muse/ingest.py', 'utf8'), mg = fs.readFileSync('scripts/audio-v3/merge.mjs', 'utf8'), rb = fs.readFileSync('scripts/audio-v3/rollback.mjs', 'utf8');
t('ingest gắn |C cho tầng C', /'C' if it\.get\('tier'\) == 'C' else 'M'/.test(ing)); t('merge nhận C, không tính vào cổng TB-lô, ghi sổ khóa', /\(\\d\|M\|C\|L\)/.test(mg) && /m\[3\] !== 'C'/.test(mg) && /infra\/city-keys\.txt/.test(mg)); t('rollback --tier C', /tv === 'C'/.test(rb) && /city-keys/.test(rb));
fs.writeFileSync(`${d}/bad.csv`, `id,cau_EN,giong,ten_tep_dich\nx1,"Good morning.","Muni (nữ; af_heart)",muni/zzzz.mp3\n`);
let thrown = false; try { execFileSync('node', ['scripts/muse/plan.mjs', `${d}/bad.csv`, '--out', `${d}/p3.json`], { stdio: 'pipe' }); } catch { thrown = true; } t('City: lệch khoá tên tệp → lỗi', thrown);
fs.writeFileSync(`${d}/nov.csv`, 'id,cau_EN,giong,ten_tep_dich\nx1,"Hi.","Muni (nữ)",muni/abc.mp3\n');
thrown = false; try { execFileSync('node', ['scripts/muse/plan.mjs', `${d}/nov.csv`, '--out', `${d}/p4.json`], { stdio: 'pipe' }); } catch { thrown = true; } t('City: không có mã giọng → lỗi (không đoán)', thrown);
t('CSV lang thường (không phải lang-C-trial) → pub, xuất bản tầng L', p[0].pub === true && /it\.get\('pub'\)/.test(src) && /\|L'/.test(src) && /\(\\d\|M\|C\|L\)/.test(fs.readFileSync('scripts/audio-v3/merge.mjs', 'utf8')));
if (bad) process.exit(1); console.log('✓ muse-lang: khoá lang tách khoá en, CSV A/C, WER/CER, lô thử không xuất bản');
