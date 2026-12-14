#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
// NẠP ảnh tự tạo (Muse) cho nghĩa chưa có ảnh – cùng cổng ảnh cảnh của lượt fill (local_judge.py → scene_final.py → scene-publish.mjs), không ngưỡng riêng.
//   node scripts/vocab-img/muse.mjs plan    --src in --dir out [--limit 200]   tệp <từ>__<loại>.png → khoá từ#loại, keys.json (bỏ nghĩa đã có ảnh AI / tệp đã chấm)
//   node scripts/vocab-img/muse.mjs targets --src in --dir out                 targets.json + raw/<slug>.a1.jpg (sau scene.mjs --cards)
//   node scripts/vocab-img/muse.mjs report  --dir out                          sổ content/lexicon/vimg-muse.json + out/tao-lai.txt (chạy lại được)
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execFileSync } from 'child_process';

const ROOT = new URL('../../', import.meta.url), P = p => fileURLToPath(new URL(p, ROOT));
const rd = (p, d) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : d);
export const LEDGER = 'content/lexicon/vimg-muse.json';
const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const fileKey = k => { const [w, pos = ''] = k.split('#'); return `${norm(w)}__${pos}`; };
/** tên tệp → khoá kho; null = không có nghĩa đó */
export function keyIndex(lex) {
  const M = new Map(); for (const k of Object.keys(lex).sort()) if (!M.has(fileKey(k))) M.set(fileKey(k), k);
  return f => { const m = /^(.+)__([a-z]+)\.(png|jpe?g|webp)$/i.exec(f); return (m && M.get(`${norm(m[1])}__${m[2].toLowerCase()}`)) || null; };
}
export function plan(files, { lex, img, ledger, limit = Infinity }) {
  const key = keyIndex(lex), keys = {}, bad = {};
  for (const { file, sha } of files) {
    const k = key(file);
    if (!k) { bad[file] = { file, sha, ok: false, why: 'không có nghĩa này trong kho' }; continue; }
    if (img.rejected?.[k] || img.items[k]?.src?.tier === 'ai' || ledger.items[k]?.sha === sha) continue;
    if (Object.keys(keys).length < limit) keys[k] = { file, sha };
  }
  return { keys, bad };
}
/** kết quả cổng → sổ; lý do 'queue:' (giám khảo không trả lời) không ghi → lượt sau chấm lại */
export function ledgerRows(keys, result) {
  const out = {};
  for (const [k, v] of Object.entries(keys)) {
    const r = result[k]; if (!r) continue;
    const why = (r.reasons || []).join('; ');
    if (!r.pass && /queue:/.test(why)) continue;
    out[k] = { file: v.file, sha: v.sha, ok: !!r.pass, ...(r.pass ? {} : { why: why.slice(0, 200) }) };
  }
  return out;
}

const SQUARE = `import sys
from PIL import Image
im=Image.open(sys.argv[1]);w,h=im.size
if min(w,h)<384 or abs(w-h)>0.02*max(w,h): print(f'{w}x{h}');sys.exit(0)
im=im.convert('RGBA');bg=Image.new('RGBA',im.size,(255,247,234,255));bg.alpha_composite(im)
bg=bg.convert('RGB');bg.thumbnail((768,768),Image.LANCZOS);bg.save(sys.argv[2],'JPEG',quality=92)`;

async function main() {
  const cmd = process.argv[2], arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
  const D = arg('dir') || 'out/muse', SRC = arg('src') || 'in', J = f => path.join(D, f);
  fs.mkdirSync(J('raw'), { recursive: true });
  const ledger = rd(P(LEDGER), { items: {} });
  if (cmd === 'plan') {
    const files = fs.readdirSync(SRC).filter(f => /\.(png|jpe?g|webp)$/i.test(f)).sort().map(file => ({ file, sha: crypto.createHash('sha256').update(fs.readFileSync(path.join(SRC, file))).digest('hex').slice(0, 16) }));
    const p = plan(files, { lex: rd(P('dist/lexicon.json')), img: rd(P('content/lexicon/img.json')), ledger, limit: +(arg('limit') || 200) });
    fs.writeFileSync(J('plan.json'), JSON.stringify(p, null, 1)); fs.writeFileSync(J('keys.json'), JSON.stringify({ items: Object.keys(p.keys) }));
    return console.log(`✓ ${files.length} tệp · chấm lượt này ${Object.keys(p.keys).length} · không khớp khoá ${Object.keys(p.bad).length}`);
  }
  const P0 = rd(J('plan.json'), { keys: {}, bad: {} });
  if (cmd === 'targets') {
    const { buildTargets } = await import('./scene-gen.mjs'), { slug } = await import('./gen.mjs');
    const ctx = { lex: rd(P('dist/lexicon.json')), sel: rd(P('content/lexicon/vimg-select.json')).items, cards: rd(P('content/lexicon/vimg-cards.json')).items, scenes: rd(P('content/lexicon/vimg-scenes.json'), { items: {} }).items, topics: rd(P('content/lexicon/topics.json')).topics, conf: {} };
    const all = buildTargets(Object.keys(P0.keys), ctx), T = {}, no = {};
    for (const [k, v] of Object.entries(P0.keys)) {
      const t = all[k];
      if (!t || t.kind !== 'scene' || !t.prompt || !t.ps) { no[k] = { pass: false, reasons: [t?.kind === 'concept' ? 'từ chức năng: dùng ô khái niệm, đừng tạo ảnh' : 'chưa có thẻ cảnh để chấm' + (t?.kind === 'concept' ? '' : ' (queue: card)')] }; continue; }
      const note = execFileSync('python3', ['-c', SQUARE, path.join(SRC, v.file), J(`raw/${slug(k)}.a1.jpg`)]).toString().trim();
      if (note) no[k] = { pass: false, reasons: [`cỡ ${note}: cần vuông, cạnh ≥ 384 px`] }; else T[k] = t;
    }
    fs.writeFileSync(J('targets.json'), JSON.stringify(T, null, 1)); fs.writeFileSync(J('precheck.json'), JSON.stringify(no, null, 1));
    return console.log(`✓ đích ${Object.keys(T).length} · loại trước khi chấm ${Object.keys(no).length}`);
  }
  if (cmd === 'report') {
    const result = { ...rd(J('precheck.json'), {}), ...rd(J('result.json'), { items: {} }).items };
    const rows = { ...ledgerRows(P0.keys, result), ...P0.bad };
    const items = Object.fromEntries(Object.entries({ ...ledger.items, ...rows }).sort(([a], [b]) => (a < b ? -1 : 1)));
    fs.writeFileSync(P(LEDGER), JSON.stringify({ _note: 'Sổ ảnh Muse đã chấm (scripts/vocab-img/muse.mjs): ok=false → tạo lại ảnh (cùng tên tệp); tệp đổi nội dung thì được chấm lại.', items }, null, 1) + '\n');
    const redo = Object.values(items).filter(x => !x.ok).map(x => `${x.file} | ${x.why}`);
    fs.writeFileSync(J('tao-lai.txt'), redo.join('\n') + '\n');
    return console.log(`✓ lượt này đạt ${Object.values(rows).filter(x => x.ok).length}/${Object.keys(rows).length} · cần tạo lại (cộng dồn) ${redo.length}`);
  }
  console.error('dùng: plan | targets | report'); process.exit(2);
}
if (path.resolve(process.argv[1] || '') === path.resolve(fileURLToPath(new URL(import.meta.url)))) await main();
