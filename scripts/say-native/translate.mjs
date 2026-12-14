// Say it like a native + Slang Card – meanings in 13 languages (vi = audited lexicon gloss) via the AI pool (docs/SAY-NATIVE.md, CI only: .github/workflows/say-native.yml).
//   node scripts/say-native/translate.mjs [--langs vi,es] [--redo]
// gen = AI.gen mode 'translate' (sense-locked by the card's plain meaning + lexicon definition + example), judge = AI.judgePair (2 different
// model families). A meaning is kept only when BOTH judges score >= 4; else one regeneration, then the slot stays empty and build.mjs fails.
// Never hand-written by a session (owner 31/10: tokens), never copied from web/packs (literal idiom glosses).
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createPool } from '../lib/ai-pool.mjs';
import { LANGS } from './build.mjs';
if (!process.env.CI) { console.error('translate.mjs: CI only'); process.exit(1); }
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), F = ROOT + 'content/say-native/meanings.json';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const want = (arg('--langs', '') || LANGS.filter(l => l !== 'vi').join(',')).split(',').filter(l => LANGS.includes(l) && l !== 'vi'), REDO = process.argv.includes('--redo');
const S = JSON.parse(fs.readFileSync(ROOT + 'content/say-native/series.json', 'utf8'));
const M = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
const { sources } = await import(ROOT + 'scripts/scriptbank/lib.mjs');
const lex = new Map(); for (const [, r] of sources().byWord) lex.set(r[0].toLowerCase(), r);
const AI = createPool({ budget: { lexai: 400 } });
const cards = S.series.flatMap(s => s.items).map(it => { const r = lex.get(it.key.toLowerCase()) || []; return { k: it.key.toLowerCase(), w: it.key, pos: r[2] || 'phrase', def: `${it.mean} (${r[4] || ''})`, ex: it.say }; });
// Slang Card bank (content/say-native/slang.json): same meanings.json, sense-locked by the card's spoken meaning + definition + its own example
const SL = fs.existsSync(ROOT + 'content/say-native/slang.json') ? JSON.parse(fs.readFileSync(ROOT + 'content/say-native/slang.json', 'utf8')).items : [];
const seenK = new Set(cards.map(x => x.k));
const items = [...cards, ...SL.filter(it => !seenK.has(it.key.toLowerCase())).map(it => ({ k: it.key.toLowerCase(), w: it.key, pos: it.pos, def: `${it.mean} (${it.def}) – informal slang`, ex: it.example.text }))];
// 14/12: giám khảo Llama 3.3 trả điểm dạng {"score":4} / "4/5" / "5 – tự nhiên" → +x = NaN → bản dịch tốt bị loại mãi (hi "ratio'd" kẹt từ 11/12, job đỏ vì "không giữ được gì"). Đọc số một cách chịu lỗi dạng; KHÔNG đổi ngưỡng (≥ 4 cả hai giám khảo).
const num = v => { if (v == null) return 0; if (typeof v === 'number') return v; if (typeof v === 'object') return num(v.score ?? v.rating ?? v.s ?? v.value ?? 0); const m = String(v).match(/\d+(?:\.\d+)?/); return m ? +m[0] : 0; };
const nk = x => String(x).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const score = (r, k) => { const o = r && r.out; if (!o || typeof o !== 'object') return 0; let v = o[k]; if (v === undefined) { const h = Object.keys(o).find(x => nk(x) === nk(k)); v = h === undefined ? undefined : o[h]; } const n = num(v); if (v !== undefined && typeof v !== 'number') console.log(`  · giám khảo ${r.model} trả điểm dạng ${JSON.stringify(v).slice(0, 60)} → ${n}`); return n; };
// time budget (job timeout 40 min): stop cleanly before it and save after every language – a cancelled job used to lose every judged line (run 45029502257)
const T0 = Date.now(), MAX_MS = +arg('--max-min', 32) * 60e3, late = () => Date.now() - T0 > MAX_MS;
const sortOut = O => Object.fromEntries(Object.keys(O).sort().map(k => [k, Object.fromEntries(LANGS.filter(l => O[k][l]).map(l => [l, O[k][l]]))]));
const saveM = () => fs.writeFileSync(F, JSON.stringify(sortOut(M), null, 1) + '\n');
let kept = 0, empty = 0;
const HINT = ' | Previous rendering REJECTED by native reviewers – do NOT repeat: %s. Give a different natural native-speaker rendering (a short natural paraphrase if there is no equivalent; in a sentence keep the English slang term in parentheses after the native equivalent, fully grammatical).';
const withAvoid = (x, lang) => { const r = REJ[lang + '|' + x.k]; return r && r.length ? { ...x, def: (x.def || '').slice(0, 100) + HINT.replace('%s', r.slice(-2).join(' / ').slice(0, 70)), odef: x.def } : x; };   // gửi qua `def` (lexai đã triển khai bỏ trường lạ)
const unAvoid = x => (x.odef !== undefined ? { ...x, def: x.odef, odef: undefined } : x);
const SEED = fs.existsSync(ROOT + 'content/say-native/seed.json') ? JSON.parse(fs.readFileSync(ROOT + 'content/say-native/seed.json', 'utf8')) : {};   // k → lang → bản viết tay (chuỗi hoặc mảng)
const REJ = {};   // 'lang|k' → bản dịch đã bị loại trong lượt này (gửi lại làm avoid)
// --lines N: Slang Card L1 clips (gen.py --slang-l1) also show the hook + the example in the page language. The first N slang episodes of the batch
// (auto.json t2s_* order) get both lines translated into all 14 languages (vi included – the card's vi is only the gloss), sense-locked by the card,
// the English slang kept verbatim; same 2-judge rule. Stored apart from the word meanings: content/say-native/slang-lines.json.
const NL = +arg('--lines', 0), LF = ROOT + 'content/say-native/slang-lines.json', LN = fs.existsSync(LF) ? JSON.parse(fs.readFileSync(LF, 'utf8')) : {};
for (const lang of (process.argv.includes('--lines-only') ? [] : want)) {
  if (late()) { console.log(`meanings: time budget reached before ${lang} – the next run continues`); break; }
  // 14/12: bản dịch viết tay (seed.json) cho ô mà máy dịch mãi không đạt – VẪN qua đúng 2 giám khảo, ngưỡng ≥ 4 cả hai (không bỏ qua cổng); trượt → để trống như cũ
  for (const x of items.filter(x => !(M[x.k] && M[x.k][lang]) && SEED[x.k] && SEED[x.k][lang])) {
    for (const tr of [].concat(SEED[x.k][lang])) {
      if (M[x.k] && M[x.k][lang]) break;
      const { a, b } = await AI.judgePair({ mode: 'judge', lang, items: [{ ...x, tr }] }), ok = score(a, x.k) >= 4 && score(b, x.k) >= 4;
      if (ok) { (M[x.k] = M[x.k] || {})[lang] = tr; kept++; }
      console.log(`${lang} ${ok ? '✓' : '✗'} ${x.w} → ${tr} (seed)  [${a && a.model}:${score(a, x.k)} ${b && b.model}:${score(b, x.k)}]`);
    }
  }
  for (let round = 0; round < 3 && !late(); round++) {   // 3 vòng: từ vòng 2 gửi kèm các bản đã bị giám khảo loại (avoid) để dịch cách khác
    const todo = items.filter(x => REDO && round === 0 || !(M[x.k] && M[x.k][lang]));
    if (!todo.length) break;
    for (let i = 0; i < todo.length; i += 12) {
      if (late()) break;
      const part = todo.slice(i, i + 12).map(x => withAvoid(x, lang)), g = await AI.gen({ mode: 'translate', lang, items: part });
      if (!g || !g.out) continue;
      const cand = part.filter(x => typeof g.out[x.k] === 'string' && g.out[x.k].trim()).map(x => ({ ...unAvoid(x), tr: g.out[x.k].trim().replace(/\\(["'])/g, '$1') }));
      if (!cand.length) continue;
      const { a, b } = await AI.judgePair({ mode: 'judge', lang, items: cand });
      for (const x of cand) {
        const ok = score(a, x.k) >= 4 && score(b, x.k) >= 4;
        if (ok) { (M[x.k] = M[x.k] || {})[lang] = x.tr; kept++; }
        if (!ok) (REJ[lang + '|' + x.k] = REJ[lang + '|' + x.k] || []).push(x.tr);
        console.log(`${lang} ${ok ? '✓' : '✗'} ${x.w} → ${x.tr}  [${a && a.model}:${score(a, x.k)} ${b && b.model}:${score(b, x.k)}]`);
      }
    }
  }
  empty += items.filter(x => !(M[x.k] && M[x.k][lang])).length;
  saveM();   // saved after every language
}
await runOpeners();
await runLines();
const sorted = Object.fromEntries(Object.keys(M).sort().map(k => [k, Object.fromEntries(LANGS.filter(l => M[k][l]).map(l => [l, M[k][l]]))]));
fs.writeFileSync(F, JSON.stringify(sorted, null, 1) + '\n');
AI.report('say-native');
console.log(`say-native translate: kept ${kept}, still empty ${empty}`);
if (!kept && empty) process.exit(1);   // a run that produced nothing is red (METHODS §4)

async function runLines() {   // after the meanings (every L1 row needs its meaning first; lines retry rejects each run)
  if (!(NL > 0)) return;
  const AU = JSON.parse(fs.readFileSync(ROOT + 'content/video/teach2d/auto.json', 'utf8')).rows.filter(r => r.template === 'slang' && !r.lang).map(r => r.in.key.toLowerCase());   // English batch order (L1 rows repeat the keys)
  const byK = Object.fromEntries(SL.map(it => [it.key.toLowerCase(), it])), keep = `Natural native line; then keep the English "%s" in (parentheses) after its native equivalent`;
  const lines = AU.slice(0, NL).filter(k => byK[k]).flatMap(k => { const it = byK[k], d = keep.replace('%s', it.key);
    return [{ k: `${k}|hook`, w: it.hook, pos: 'sentence', def: `${d}. It is a short situation line before learning "${it.key}" (${it.mean})`, ex: it.example.ctx },
            { k: `${k}|ex`, w: it.example.text, pos: 'sentence', def: `${d}. "${it.key}" means: ${it.mean}`, ex: it.example.ctx }]; });
  for (const lang of (arg('--langs', '') || LANGS.join(',')).split(',').filter(l => LANGS.includes(l) && l !== 'vi')) {   // vi lines are hand-written on the card (vi_hook / vi_ex)
    if (late()) { console.log(`lines: time budget reached before ${lang} – the next run continues`); break; }
    for (let round = 0; round < 3 && !late(); round++) {
      const todo = lines.filter(x => !(LN[x.k] && LN[x.k][lang])); if (!todo.length) break;
      for (let i = 0; i < todo.length; i += 10) {
        if (late()) break;
        const part = todo.slice(i, i + 10).map(x => withAvoid(x, lang)), g = await AI.gen({ mode: 'translate', lang, items: part }); if (!g || !g.out) continue;
        const cand = part.filter(x => typeof g.out[x.k] === 'string' && g.out[x.k].trim()).map(x => ({ ...unAvoid(x), tr: g.out[x.k].trim().replace(/\\(["'])/g, '$1') })); if (!cand.length) continue;
        const { a, b } = await AI.judgePair({ mode: 'judge', lang, items: cand });
        for (const x of cand) {
          const slangKept = x.tr.toLowerCase().includes(x.k.split('|')[0].split(' ')[0]) || x.k.endsWith('|hook');   // the example must keep the English slang
          const oneLine = !x.tr.includes(';') || x.w.includes(';');   // một câu, không phải danh sách phương án
          const ok = score(a, x.k) >= 4 && score(b, x.k) >= 4 && slangKept && oneLine;
          if (ok) { (LN[x.k] = LN[x.k] || {})[lang] = x.tr; kept++; }
          if (!ok) (REJ[lang + '|' + x.k] = REJ[lang + '|' + x.k] || []).push(x.tr);
          console.log(`lines ${lang} ${ok ? '✓' : '✗'} ${x.w} → ${x.tr}  [${a && a.model}:${score(a, x.k)} ${b && b.model}:${score(b, x.k)}${slangKept ? '' : ' slang-lost'}]`);
        }
      }
    }
    empty += lines.filter(x => !(LN[x.k] && LN[x.k][lang])).length;
    fs.writeFileSync(LF, JSON.stringify(sortOut(LN), null, 1) + '\n');   // saved after every language
  }
  fs.writeFileSync(LF, JSON.stringify(Object.fromEntries(Object.keys(LN).sort().map(k => [k, Object.fromEntries(LANGS.filter(l => LN[k][l]).map(l => [l, LN[k][l]]))])), null, 1) + '\n');
}

async function runOpeners() {   // situation openers (openers.json): the hook + the spoken phrase in the page language, same file and 2-judge rule; vi is hand-written on the card
  const O = JSON.parse(fs.readFileSync(ROOT + 'content/say-native/openers.json', 'utf8')).series.flatMap(s => s.items);
  const lines = O.flatMap(it => [{ k: `open:${it.key}|hook`, w: it.when, pos: 'sentence', def: `A short situation line before learning the phrase "${it.say}"`, ex: it.say },
    { k: `open:${it.key}|say`, w: it.say, pos: 'sentence', def: `What a person says in this situation: ${it.when} Meaning: ${it.mean}`, ex: it.say }]);
  for (const lang of want) {
    if (late()) break;
    for (let round = 0; round < 3 && !late(); round++) {
      const todo = lines.filter(x => !(LN[x.k] && LN[x.k][lang])); if (!todo.length) break;
      for (let i = 0; i < todo.length; i += 10) {
        const part = todo.slice(i, i + 10).map(x => withAvoid(x, lang)), g = await AI.gen({ mode: 'translate', lang, items: part }); if (!g || !g.out) continue;
        const cand = part.filter(x => typeof g.out[x.k] === 'string' && g.out[x.k].trim()).map(x => ({ ...unAvoid(x), tr: g.out[x.k].trim().replace(/\\(["'])/g, '$1') })); if (!cand.length) continue;
        const { a, b } = await AI.judgePair({ mode: 'judge', lang, items: cand });
        for (const x of cand) {
          const ok = score(a, x.k) >= 4 && score(b, x.k) >= 4 && (!x.tr.includes(';') || x.w.includes(';'));
          if (ok) { (LN[x.k] = LN[x.k] || {})[lang] = x.tr; kept++; } else (REJ[lang + '|' + x.k] = REJ[lang + '|' + x.k] || []).push(x.tr);
          console.log(`openers ${lang} ${ok ? '✓' : '✗'} ${x.w} → ${x.tr}  [${a && a.model}:${score(a, x.k)} ${b && b.model}:${score(b, x.k)}]`);
        }
      }
    }
    empty += lines.filter(x => !(LN[x.k] && LN[x.k][lang])).length;
    fs.writeFileSync(LF, JSON.stringify(sortOut(LN), null, 1) + '\n');
  }
}
