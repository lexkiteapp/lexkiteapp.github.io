#!/usr/bin/env node
// Hồi quy cổng lkf-check (P0-C): bản thật xanh; mỗi kiểu hỏng phải làm cổng đỏ với đúng thông báo.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lkf-'));
const LKF = JSON.parse(fs.readFileSync('content/framework/lkf.json', 'utf8'));
const MAP = JSON.parse(fs.readFileSync('content/framework/lo-map.json', 'utf8'));
const clone = o => JSON.parse(JSON.stringify(o));
const run = (lkf, map) => {
  const a = path.join(dir, 'lkf.json'), b = path.join(dir, 'map.json');
  fs.writeFileSync(a, JSON.stringify(lkf)); fs.writeFileSync(b, JSON.stringify(map));
  return spawnSync('node', ['scripts/content-qa/lkf-check.mjs', '--lkf', a, '--map', b, '--report', path.join(dir, 'r.json')], { encoding: 'utf8' });
};
let bad = 0;
const expect = (name, r, ok, re) => {
  const pass = ok ? r.status === 0 : r.status !== 0 && re.test(r.stdout);
  if (!pass) { bad++; console.log(`✗ ${name}: status ${r.status}\n${(r.stdout + r.stderr).slice(0, 600)}`); } else console.log(`✓ ${name}`);
};

expect('bản thật xanh', run(LKF, MAP), true);
{ const m = clone(MAP); m.items.grammar['present-simple'] = 'S.A1.99'; expect('lo không tồn tại', run(LKF, m), false, /không có trong lkf\.json/); }
{ const m = clone(MAP); m.items.grammar['present-simple'] = 'W.C1.06'; expect('lệch cấp > 1 bậc', run(LKF, m), false, /lệch cấp nội dung A2/); }
{ const m = clone(MAP); m.items.grammar['khong-co-bai-nay'] = 'S.A2.01'; expect('khoá thừa', run(LKF, m), false, /không còn trong dữ liệu/); }
{ const m = clone(MAP); for (const k of Object.keys(m.items.grammar).slice(0, 8)) delete m.items.grammar[k]; expect('độ phủ < 95 %', run(LKF, m), false, /grammar: độ phủ lo .* < 95 %/); }
{ const m = clone(MAP); m.vocab.B2 = 'R.Z9.01'; expect('luật vocab trỏ sai', run(LKF, m), false, /vocab\.B2/); }
{ const l = clone(LKF); l.objectives[0].can_do_en = 'Can understand and use familiar everyday expressions and very basic phrases.'; expect('chép bộ mô tả đã xuất bản', run(l, MAP), false, /bộ mô tả đã xuất bản/); }
{ const l = clone(LKF); l.objectives[1].can_do_en = l.objectives[0].can_do_en; expect('câu trùng', run(l, MAP), false, /trùng câu/); }
{ const l = clone(LKF); l.objectives.push({ ...l.objectives[0] }); expect('id trùng', run(l, MAP), false, /id trùng/); }
{ const l = clone(LKF); l.objectives[0].gse = 60; expect('gse ngoài dải', run(l, MAP), false, /gse 60 ngoài dải/); }
{ const l = clone(LKF); l.objectives = l.objectives.filter(o => !(o.skill === 'M' && o.level === 'C2' && o.id !== 'M.C2.01')); const m = clone(MAP);
  expect('ô kỹ năng×cấp < 15', run(l, m), false, /lkf M×C2: 1 mục tiêu < 15/); }
{ const l = clone(LKF); l.objectives = l.objectives.filter(o => !(o.skill === 'R' && o.level === 'A1' && o.audience === 'work')); expect('thiếu đối tượng', run(l, MAP), false, /R×A1: thiếu đối tượng work/); }
// Nhóm theo tl (--tl ko / ja, docs/GAP-JA-KO.md §8 lô 2): cùng luật lo + lớp can-do 15 ngôn ngữ dùng lại cando.json
for (const [tl, id] of [['ko', 'copula-ida'], ['ja', 'desu-identity']]) {
  const KO = JSON.parse(fs.readFileSync(`content/target/${tl}/lo-map.json`, 'utf8')), KCD = JSON.parse(fs.readFileSync(`content/target/${tl}/cando.json`, 'utf8'));
  const runTl = (map, cando = KCD) => {
    const b = path.join(dir, `${tl}-map.json`), c = path.join(dir, `${tl}-cando.json`);
    fs.writeFileSync(b, JSON.stringify(map)); fs.writeFileSync(c, JSON.stringify(cando));
    return spawnSync('node', ['scripts/content-qa/lkf-check.mjs', '--tl', tl, '--map', b, '--cando', c, '--report', path.join(dir, `r${tl}.json`)], { encoding: 'utf8' });
  };
  expect(`${tl}: bản thật xanh`, runTl(KO), true);
  { const m = clone(KO); m.items.grammar[id] = 'S.A1.99'; expect(`${tl}: lo không tồn tại`, runTl(m), false, new RegExp(`lo grammar/${id}: .*không có trong lkf\\.json`)); }
  { const m = clone(KO); m.items.grammar[id] = 'W.C1.06'; expect(`${tl}: lệch cấp > 1 bậc`, runTl(m), false, /lệch cấp nội dung A1/); }
  { const m = clone(KO); m.items.grammar['khong-co-diem-nay'] = 'S.A1.01'; expect(`${tl}: khoá thừa`, runTl(m), false, /không còn trong dữ liệu/); }
  { const m = clone(KO); for (const k of Object.keys(m.items.grammar).slice(0, Math.ceil(Object.keys(m.items.grammar).length * 0.06))) delete m.items.grammar[k]; expect(`${tl}: độ phủ < 95 %`, runTl(m), false, /grammar: độ phủ lo .* < 95 %/); }
  { const c = clone(KCD); delete c.th[id]; expect(`${tl}: can-do thiếu 1 ngôn ngữ`, runTl(KO, c), false, new RegExp(`cando ${tl}/${id}: cando\\.json thiếu th`)); }
  { const c = clone(KCD); for (const l of Object.keys(c)) for (const k of Object.keys(c[l]).slice(0, Math.ceil(Object.keys(c[l]).length * 0.06))) delete c[l][k]; expect(`${tl}: can-do phủ < 95 %`, runTl(KO, c), false, /cando: độ phủ lo .* < 95 %/); }
}
// Bài trung gian đếm vào "mục tiêu đã có nội dung luyện" (lỗi đo 17/12: lo nằm trong content/mediation/*.json, không qua lo-map)
{ const used = md => { const r = path.join(dir, 'med-report.json'), x = spawnSync('node', ['scripts/content-qa/lkf-check.mjs', '--mediation', md, '--report', r], { encoding: 'utf8' }); return x.status === 0 ? JSON.parse(fs.readFileSync(r, 'utf8')).objectivesUsed : -1; };
  const e = path.join(dir, 'med-empty'), one = path.join(dir, 'med-one'); fs.mkdirSync(e, { recursive: true }); fs.mkdirSync(one, { recursive: true });
  const inMap = new Set(Object.values(MAP.items).flatMap(m => Object.values(m).flat()).concat(Object.values(MAP.vocab || {}))), pick = LKF.objectives.find(o => o.skill === 'M' && !inMap.has(o.id));
  fs.writeFileSync(path.join(one, 'm01.json'), JSON.stringify({ id: 'm01', lo: pick.id }));
  const n0 = used(e), n1 = used(one), real = used('content/mediation'), uniq = new Set(fs.readdirSync('content/mediation').map(f => JSON.parse(fs.readFileSync(`content/mediation/${f}`, 'utf8')).lo).filter(l => !inMap.has(l))).size;
  expect('trung gian: 1 bài mới → +1 mục tiêu', { status: n1 === n0 + 1 ? 0 : 1, stdout: '', stderr: `used ${n0} → ${n1}` }, true);
  expect('trung gian: bài thật đều được đếm', { status: real === n0 + uniq ? 0 : 1, stdout: '', stderr: `used ${n0} + ${uniq} ≠ ${real}` }, true); }
{ const r = spawnSync('node', ['scripts/content-qa/lkf-check.mjs', '--tl', 'xx'], { encoding: 'utf8' }); expect('tl không tồn tại', r, false, /không có content\/target\/xx/); }
fs.rmSync(dir, { recursive: true, force: true });
if (bad) { console.log(`✗ lkf test: ${bad} ca sai`); process.exit(1); }
console.log('✓ lkf test: cổng bắt đủ 25 kiểu hỏng (11 en + 7 theo tl ko + 7 theo tl ja) + 2 ca đếm bài trung gian');
