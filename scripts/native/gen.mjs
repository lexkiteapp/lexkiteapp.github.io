#!/usr/bin/env node
/* Native apps – ONE-SOURCE generator (docs/specs/native-apps.md §3).
 * Everything the SwiftUI / Compose apps share with web is GENERATED here from repo sources; nothing is copied by hand:
 *   tokens   brand/stitch/tokens.dtcg.json (Stitch "Lexkite Kit")      → Tokens.swift + Tokens.kt (light B / dark A)
 *   strings  native/shared/strings.json (id → Vietnamese key) resolved in web i18n (en/*.js + i18n/ui/<lang>) → <lang>.json ×15 + L10nKey.swift/.kt
 *   frame    web/js/st/v2/runtime.js TABS (5 tabs Today/Vocab/Skills/Tests/Me)  → frame.json
 *   scoring  web/js/core.js (FSRS-5 SRS) + web/js/lesson/engine.js (norm/check) run in Node → srs-params.json + conformance vectors
 *   sync     web/js/sync.js + core.js + game.js + extension/content.js run in vm (scripts/native/gen-sync.mjs) → contract.json, vectors/sync.json,
 *            vectors/migration.json, migration-export.js;  content  scripts/native/content-pack.mjs → content-pack/ (Today + first lesson)
 *   starter  scripts/native/starter.mjs → content-pack/starter.json + vectors/starter-deck.json (onboarding starter deck, web parity)
 *   logo     scripts/native/logo.mjs: brand/lexkite-mark.svg → Android VectorDrawable + iOS imageset (the EXACT mark, never redrawn)
 *   teacher  scripts/native/gen-teach.mjs: web TeacherRig core + call/{face,mouths,lipsync,paint}.js + cues.js → teach/rig.json (rig definition) + vectors/rig.json (frames, lip sync ±33 ms, face paint ops, mood);
 *            web/teach/<ama|carlos>/{head-bare-2x,still-<pose>}.webp → bundled offline art (Android assets / iOS LKDesign resources)
 *   lesson   scripts/native/gen-lesson.mjs: web/js/lesson/engine.js (pickWords/build/adapt/check/Session/results/storyItems/plans…) → vectors/lesson.json
 *   watch    scripts/native/gen-watch.mjs: web/js/{watch-topics,watch}.js → content-pack/watch-topics.json + vectors/watch.json (P12 #/watch)
 *   vimg     scripts/native/gen-vimg.mjs: web/js/vocab-img.js (VImg v3 head + shards) → vectors/vimg.json (lesson pic images)
 *   audio    scripts/native/gen-audio.mjs: web/js/audio.js + CDN/word-key/ttsClean lines of web/js/ui.js + listen/kvoice.js → vectors/audio.json
 *   skills   scripts/native/gen-skills.mjs: web/js/{listening,reading,qengine,qtips,lexis,listen/kvoice,plan}.js + listen/readings data → vectors/skills.json (M4: parity P06 listening & reading screens; P07/P09 extend)
 *   skillspack scripts/native/gen-skills.mjs skillsPack(): complete LISTENING (10×4) + READINGS A1–B2 + lexis + band/voice/stopword consts → web/data/skills-pack.json  (https://lexkite.com/data/skills-pack.json) + C1–C2 readings → web/data/skills-pack-adv.json (https://lexkite.com/data/skills-pack-adv.json)
 *   speak    scripts/native/gen-speak.mjs: web/js/{speak/*,speaking,pron,pron/*,say,reflex,rtype,roleplay,handsfree}.js → vectors/speak.json (M4: parity P07 speaking & pronunciation) + web/data/speak-pack.json (https://lexkite.com/data/speak-pack.json) + content-pack/speak-starter.json
 *   write    scripts/native/gen-write.mjs: web/js/{write,task1,lexis,qtips,criteria}.js → vectors/write.json (M4: parity P09 #/write #/task1 #/qstats #/criteria) + web/data/write-pack.json (https://lexkite.com/data/write-pack.json)
 *   call     scripts/native/gen-call.mjs: web/js/{call,call/engine,call/calls*,pron/pairs}.js → vectors/call.json (M4: parity P08 Call Ama/Carlos #/call) + web/data/call-pack.json (https://lexkite.com/data/call-pack.json) + content-pack/call-starter.json
 *   interpret web/cpack/interpret/phrases.js → native/shared/gen/interpret/phrases.json (travel phrasebook of Phiên dịch, both platforms)
 *   vocab    scripts/native/gen-vocab.mjs: web/js/{core,study,plan,app (deck/library/topic),dictionary,lex,dict-page,ideas,letters,paraphrase,phrases-model,usage-core,verbs-core}.js → vectors/vocab.json (M3: parity P04 + P05 screens)
 * Usage: node scripts/native/gen.mjs          (write)
 *        node scripts/native/gen.mjs --check  (CI drift gate: exit 1 if any generated file differs or a string is missing)
 *          on a pull_request event (GITHUB_EVENT_NAME) the outputs are REGENERATED in the CI work tree from the PR's sources instead of byte-compared with the committed copy
 *          (PRs do not commit them – the gen-sync bot does on main; docs/METHODS.md). Validation stays: missing translations / schema / sanity (native-m2-vectors) still fail. --strict forces the byte compare.
 *        --only=<path prefix>                  limit write/check to one tree (e.g. native/shared)
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const R = p => path.join(ROOT, p);
const PR_REGEN = process.env.GITHUB_EVENT_NAME === 'pull_request' && !process.argv.includes('--strict'); // PR: regenerate from the PR's sources (bot commits outputs on main); push/local: strict byte compare
const CHECK = process.argv.includes('--check') && !PR_REGEN;
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7); // write/check only paths under this prefix (e.g. --only=native/shared while other agents own native/ios|android)
const HEAD = src => `// GENERATED by scripts/native/gen.mjs from ${src} – do not edit by hand.\n`;
const out = new Map(); // relPath → content
const put = (rel, s) => out.set(rel, s.endsWith('\n') ? s : s + '\n');
const putBin = (rel, buf) => out.set(rel, buf); // binary generated files (teacher stills): compared byte for byte
const json = o => JSON.stringify(o, null, 2) + '\n';

const IOS = 'native/ios/LexkiteKit';
const AND = 'native/android/design/src'; // :design module owns generated Tokens.kt + L10nKey.kt (M1 module split)
const SHARED = 'native/shared/gen';

// ---------- tokens ----------
const dtcg = JSON.parse(fs.readFileSync(R('brand/stitch/tokens.dtcg.json'), 'utf8'));
const camel = s => s.replace(/[-_ ]+([a-z0-9])/gi, (_, c) => c.toUpperCase()).replace(/^[A-Z]/, c => c.toLowerCase());
const ident = s => { const c = camel(s); return /^[0-9]/.test(c) ? '_' + c : c === 'default' ? 'base' : c; };
const hex = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) throw new Error('bad colour ' + h); return h.length === 6 ? h + 'FF' : h; };
const px = v => { const m = String(v).match(/^(-?[\d.]+)(px|rem|em)?$/); if (!m) throw new Error('bad dimension ' + v); return m[2] === 'rem' || m[2] === 'em' ? +m[1] * 16 : +m[1]; };
const colors = Object.entries(dtcg.color).filter(([, v]) => v.$type === 'color').map(([k, v]) => {
  const light = v.$extensions?.['com.lexkite.mode']?.light ?? v.$value;
  return { k: ident(k), dark: hex(v.$value), light: hex(light) };
});
const dims = group => Object.entries(dtcg[group] || {}).map(([k, v]) => ({ k: ident(k), v: px(v.$value) }));
const spacing = dims('spacing'), radius = dims('radius');
const type = Object.entries(dtcg.typography).map(([k, v]) => ({ k: ident(k), size: px(v.$value.fontSize), line: px(v.$value.lineHeight), weight: +v.$value.fontWeight, track: parseFloat(v.$value.letterSpacing) || 0 }));
const fade = parseInt(dtcg.motion.fade.$value, 10), ease = dtcg.motion.ease.$value;
const n = v => (Number.isInteger(v) ? v.toFixed(1) : String(v));

put(`${IOS}/Sources/LKDesign/Generated/Tokens.swift`, HEAD('brand/stitch/tokens.dtcg.json') + `import SwiftUI

/// Lexkite Kit colour roles. light = "Bright Day" (B), dark = "Tactile Night" (A); resolved by the current colour scheme.
public enum LKColor {
${colors.map(c => `    public static let ${c.k} = LKDynamicColor(light: 0x${c.light}, dark: 0x${c.dark})`).join('\n')}
}

public enum LKSpacing {
${spacing.map(d => `    public static let ${d.k}: CGFloat = ${n(d.v)}`).join('\n')}
}

public enum LKRadius {
${radius.map(d => `    public static let ${d.k}: CGFloat = ${n(Math.min(d.v, 9999))}`).join('\n')}
}

public enum LKType {
${type.map(t => `    public static let ${t.k} = LKTextStyle(size: ${n(t.size)}, lineHeight: ${n(t.line)}, weight: ${t.weight}, tracking: ${n(t.track)})`).join('\n')}
}

public enum LKMotion {
    public static let fadeMs = ${fade}
    public static let ease: (Double, Double, Double, Double) = (${ease.map(n).join(', ')})
}
`);

// Màu nền splash Android (theme khởi động, trước Compose) – sinh từ token background, không chép hex tay (đổi token ở main → tự theo)
for (const [dir, mode] of [['values', 'light'], ['values-night', 'dark']]) {
  const bg = colors.find(c => c.k === 'background')[mode].slice(0, 6);
  put(`native/android/app/src/main/res/${dir}/colors.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<!-- GENERATED by scripts/native/gen.mjs from brand/stitch/tokens.dtcg.json (background, ${mode}) – do not edit by hand. -->\n<resources>\n    <color name="lk_splash_bg">#${bg.toUpperCase()}</color>\n</resources>\n`);
}

put(`${AND}/main/kotlin/com/lexkite/app/design/generated/Tokens.kt`, HEAD('brand/stitch/tokens.dtcg.json') + `package com.lexkite.app.design.generated

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Lexkite Kit colour roles: light = "Bright Day" (B), dark = "Tactile Night" (A). */
object LKColorLight {
${colors.map(c => `    val ${c.k} = Color(0x${c.light.slice(6)}${c.light.slice(0, 6)})`).join('\n')}
}

object LKColorDark {
${colors.map(c => `    val ${c.k} = Color(0x${c.dark.slice(6)}${c.dark.slice(0, 6)})`).join('\n')}
}

object LKSpacing {
${spacing.map(d => `    val ${d.k} = ${n(d.v)}.dp`).join('\n')}
}

object LKRadius {
${radius.map(d => `    val ${d.k} = ${n(Math.min(d.v, 9999))}.dp`).join('\n')}
}

data class LKTextStyle(val size: androidx.compose.ui.unit.TextUnit, val lineHeight: androidx.compose.ui.unit.TextUnit, val weight: Int, val trackingEm: Float)

object LKType {
${type.map(t => `    val ${t.k} = LKTextStyle(${n(t.size)}.sp, ${n(t.line)}.sp, ${t.weight}, ${n(t.track)}f)`).join('\n')}
}

object LKMotion {
    const val FADE_MS = ${fade}
    val EASE = floatArrayOf(${ease.map(v => n(v) + 'f').join(', ')})
}
`);

// ---------- strings (15 languages) ----------
const LANGS = ['vi', 'en', ...fs.readFileSync(R('scripts/i18n-langs.txt'), 'utf8').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'))];
if (LANGS.length !== 15) throw new Error(`expected 15 UI languages, got ${LANGS.length}`);
const sb = { console }; sb.self = sb; sb.globalThis = sb; vm.createContext(sb);
const load = f => vm.runInContext(fs.readFileSync(R(f), 'utf8'), sb, { filename: f });
load('web/js/i18n/en.js');
fs.readdirSync(R('web/js/i18n/en')).filter(f => f.endsWith('.js')).sort().forEach(f => load(`web/js/i18n/en/${f}`)); // lazy groups are not all packed into en.js
for (const l of LANGS.slice(2)) {
  load(`i18n/ui/${l}.js`);
  const dir = R(`i18n/ui/${l}`);
  if (fs.existsSync(dir)) fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort().forEach(f => load(`i18n/ui/${l}/${f}`));
}
const D = sb.I18N_DICT;
const ids = Object.entries(JSON.parse(fs.readFileSync(R('native/shared/strings.json'), 'utf8'))).filter(([k]) => !k.startsWith('_'));
const missing = [];
for (const l of LANGS) {
  const o = {};
  for (const [id, vi] of ids) {
    const v = l === 'vi' ? vi : D[l] && D[l][vi];
    if (!v) missing.push(`${l}:${id}`); else o[id] = v;
  }
  const s = json(o);
  put(`${SHARED}/strings/${l}.json`, s);
  put(`${IOS}/Sources/LKStrings/Resources/strings/${l}.json`, s);
}
const keyId = id => ident(id.replace(/\./g, '-'));
put(`${IOS}/Sources/LKStrings/Generated/L10nKey.swift`, HEAD('native/shared/strings.json') + `/// Typed string IDs. Text comes from the generated per-language JSON (15 languages), never from literals in views.
public enum L10nKey: String, CaseIterable, Sendable {
${ids.map(([id]) => `    case ${keyId(id)} = "${id}"`).join('\n')}
}

public enum L10nLangs {
    public static let all = [${LANGS.map(l => `"${l}"`).join(', ')}]
    public static let rtl: Set<String> = ["ar"]
}
`);
// L10nKey (Android): KHÔNG dùng enum – một enum 1 hằng/chuỗi đẩy <clinit> vượt giới hạn 64 KB/method của JVM (MethodTooLargeException khi ~3450 chuỗi, 15/11).
// Giữ nguyên API cho code gọi (L10nKey.todayGoal, L10nKey?, key.id, L10nKey.entries): lớp L10nKey + companion kế thừa chuỗi lớp con, mỗi lớp ≤ L10N_CHUNK hằng
// (mỗi lớp = 1 constructor ≈ 13 byte/hằng → 700 hằng ≈ 9 KB, dư rất nhiều; thêm chuỗi chỉ thêm lớp). Test native-m2-vectors chặn tái phạm.
const L10N_CHUNK = 700, kt = [];
for (let i = 0; i < ids.length; i += L10N_CHUNK) kt.push(ids.slice(i, i + L10N_CHUNK));
const ktName = n => `L10nKeys${n}`;
put(`${AND}/main/kotlin/com/lexkite/app/i18n/generated/L10nKey.kt`, HEAD('native/shared/strings.json') + `package com.lexkite.app.i18n.generated

/** Typed string IDs. Text comes from the generated per-language JSON (15 languages), never from literals in composables.
 *  Not an enum: see scripts/native/gen.mjs (JVM 64 KB method limit). Instances are singletons held by the companion, so == / Map keys behave like enum constants. */
class L10nKey internal constructor(val id: String) {
    override fun toString() = id
    companion object : ${ktName(kt.length - 1)}() {
        /** Every key, in strings.json order. */
        val entries: List<L10nKey> by lazy { ${kt.map((_, n) => `keys${n}()`).join(' + ')} }
    }
}

${kt.map((ch, n) => `open class ${ktName(n)}${n ? ` : ${ktName(n - 1)}()` : ''} {
${ch.map(([id]) => `    val ${keyId(id)} = L10nKey("${id}")`).join('\n')}
    protected fun keys${n}(): List<L10nKey> = listOf(${ch.map(([id]) => keyId(id)).join(', ')})
}`).join('\n\n')}

object L10nLangs {
    val ALL = listOf(${LANGS.map(l => `"${l}"`).join(', ')})
    val RTL = setOf("ar")
}
`);

// ---------- app frame (5 tabs) ----------
const rt = fs.readFileSync(R('web/js/st/v2/runtime.js'), 'utf8');
const tm = rt.match(/const TABS = (\[[^;]+\]);/);
if (!tm) throw new Error('TABS not found in web/js/st/v2/runtime.js');
const TABS = JSON.parse(tm[1].replace(/'/g, '"'));
// Material Symbols (web, Stitch) → closest native glyph until M1 bundles the same Material Symbols subset font on both platforms
const ICONS = { home: ['house.fill', 'Home'], menu_book: ['book.fill', 'MenuBook'], target: ['target', 'TrackChanges'], flag: ['flag.fill', 'Flag'], person: ['person.fill', 'Person'] };
const tabIds = { 'Hôm nay': 'tab.today', 'Từ vựng': 'tab.vocab', 'Kỹ năng': 'tab.skills', 'Thi': 'tab.tests', 'Tôi': 'tab.me' };
const frame = { width: 390, gutter: 16, minTap: 44, tabs: TABS.map(([k, href, icon, vi]) => {
  const id = tabIds[vi]; if (!id) throw new Error(`tab label "${vi}" has no native string id`);
  const ic = ICONS[icon]; if (!ic) throw new Error(`no native glyph for Material Symbol "${icon}" (add it to ICONS)`);
  return { k, route: href.replace('#/', ''), icon, sf: ic[0], compose: ic[1], label: id };
}) };
if (frame.tabs.length !== 5) throw new Error('app frame must have exactly 5 tabs');
for (const p of [SHARED, `${IOS}/Sources/LKDesign/Resources`]) put(`${p}/frame.json`, json(frame));

// ---------- scoring: params + conformance vectors (reference = the web JS engine) ----------
process.env.TZ = 'UTC'; // vectors are computed in UTC; native tests run with TimeZone UTC
const core = fs.readFileSync(R('web/js/core.js'), 'utf8');
const wm = core.match(/const W = (\[[^\]]+\]);/), dm = core.match(/const DECAY = ([-\d.]+), FACTOR = ([\d/ ]+), MAX_IVL = (\d+);/);
if (!wm || !dm) throw new Error('FSRS constants not found in web/js/core.js');
const params = { W: JSON.parse(wm[1]), DECAY: +dm[1], FACTOR: eval(dm[2]), MAX_IVL: +dm[3], retentionTarget: 0.9, learnStepsMin: { again: 1, hard: [6, 10], good: 10 }, dayRolloverHour: 4 };
const cb = { console, Date, Math, navigator: {}, location: { hostname: 'native-gen' }, setTimeout, clearTimeout }; cb.self = cb; cb.globalThis = cb; vm.createContext(cb);
vm.runInContext(core, cb, { filename: 'web/js/core.js' });
vm.runInContext(fs.readFileSync(R('web/js/lesson/engine.js'), 'utf8'), cb, { filename: 'web/js/lesson/engine.js' });
const { SRS } = cb.Core, LE = cb.LessonEngine;
if (SRS.retentionTarget !== params.retentionTarget) throw new Error('retentionTarget drifted');
const T0 = Date.UTC(2026, 0, 5, 9, 0, 0), H = 36e5, DAY = 864e5;
const seqs = [[2, 2, 2, 2, 2], [0, 0, 2, 2, 3], [3, 3, 3], [1, 1, 2, 1, 2, 0, 2, 2], [2, 2, 2, 0, 2, 2, 1, 3], [3, 0, 3, 3, 2], [2, 1, 2, 2, 2, 2, 2, 2, 2, 2]];
const fsrs = seqs.map((grades, si) => {
  let s = SRS.newState(); s.due = T0; let now = T0;
  const steps = grades.map((g, i) => {
    s = SRS.review(JSON.parse(JSON.stringify(s)), g, now, true);
    const st = { grade: g, now, S: s.S, D: s.D, reps: s.reps, lapses: s.lapses, step: s.step, interval: s.interval, due: s.due };
    now = Math.max(now + 10 * 6e4, s.due) + (si + i) * H; // review a little after it is due
    return st;
  });
  return { start: T0, grades, steps };
});
const ansCases = [
  ['Consider', 'consider'], ['  well-being ', 'well being'], ['don’t', "don't"], ['It\'s fine.', 'its fine'], ['café', 'caf'], ['Hello, world!', 'hello world'],
  ['co-operate', 'co operate'], ['A  B\tC', 'a b c'], ['naïve', 'nave'], ['“quoted”', 'quoted'], ['İstanbul', 'istanbul'], ['STRASSE', 'strasse'], ['x', 'y'], ['', ''],
];
const answer = {
  norm: ansCases.flatMap(([a, b]) => [a, b]).map(s => ({ in: s, out: LE.norm(s) })),
  check: [
    [{ type: 'type', answer: 'consider' }, 'Consider '], [{ type: 'type', answer: 'consider' }, 'considr'], [{ type: 'gap', answer: "don't" }, 'don’t'],
    [{ type: 'build', answer: 'I like green tea' }, ['I', 'like', 'green', 'tea']], [{ type: 'build', answer: 'I like green tea' }, ['I', 'green', 'like', 'tea']],
    [{ type: 'tr', answer: 'See you soon' }, 'see you soon!'], [{ type: 'say', answer: 'hello' }, 0.7], [{ type: 'say', answer: 'hello' }, 0.69],
    [{ type: 'say', answer: 'hello' }, 'Hello'], [{ type: 'pic', answer: 'apple' }, 'apple'], [{ type: 'pic', answer: 'apple', choice: true }, 'Apple'], [{ type: 'match', answer: '' }, true], [{ type: 'match', answer: '' }, false],
  ].map(([it, ans]) => ({ item: it, ans, ok: LE.check(it, ans) })),
};
const vec = { _doc: 'Reference outputs of web/js/core.js SRS.review(noFuzz) and web/js/lesson/engine.js norm/check, TZ=UTC. Swift + Kotlin ports must match exactly (S/D to 1e-9).', params, fsrs, answer };
put(`${SHARED}/vectors/scoring.json`, json(vec));
put(`${IOS}/Tests/LKCoreTests/Resources/scoring.json`, json(vec));

// ---------- data contract (C02/C03): sync schema + merge/scenario/migration vectors, from the real web sync code ----------
const { genSync } = await import('./gen-sync.mjs');
const G = await genSync();
put(`${SHARED}/contract.json`, json(G.contract));
put(`${SHARED}/vectors/sync.json`, json(G.sync));
put(`${SHARED}/vectors/migration.json`, JSON.stringify(G.migration) + '\n'); // compact: the 2k-card case keeps the file small
put(`${SHARED}/migration-export.js`, G.exportJs);
// ---------- starter content pack (Today + first lesson) ----------
const { contentPack } = await import('./content-pack.mjs');
const CP = contentPack();
for (const [rel, s] of CP.files) put(rel, s);

// ---------- onboarding starter deck (web parity): entries + expected cards from the real web code ----------
const { starter } = await import('./starter.mjs');
const ST = starter();
put(`${SHARED}/content-pack/starter.json`, ST.packJson);
put(`${IOS}/Sources/LKStore/Resources/starter.json`, ST.packJson);
put(`${SHARED}/vectors/starter-deck.json`, ST.vector);

// ---------- brand mark: the exact brand/lexkite-mark.svg for both platforms ----------
const { logoFiles } = await import('./logo.mjs');
for (const [rel, s] of logoFiles()) put(rel, s);

// ---------- teacher rig (C05) + offline art (Ama + Carlos) + lesson (P03) and audio (C04) vectors – all from the REAL web JS ----------
// Native port of the web TeacherRig (no .riv, docs/specs/teacher-rive-rig.md): rig definition → teach/rig.json (bundled with both apps), frame/lip-sync vectors → vectors/rig.json.
const { teachGen, teachBundle, rigVectorText } = await import('./gen-teach.mjs');
const TG = teachGen();
const rigJson = JSON.stringify(TG.rigJson, null, 1) + '\n';
put(`${SHARED}/teach/rig.json`, rigJson);                                    // Android: assets srcDir = native/shared/gen → asset path teach/rig.json
put(`${IOS}/Sources/LKDesign/Resources/teach/rig.json`, rigJson);
// Lip-sync cue table = web window.LK_CUES (web/js/call/cues.js, built on CI from Kokoro audio): k[lineKey(voice, text)] = packed [ms, cues, env]
// (unpack: vectors/rig.json lipsync.unpack), dict = word → phonemes for fromText. Same lookup as web/js/lesson/teacher.js cue(key); miss → fromEnv/fromText.
{
  const sb = {}; sb.self = sb; sb.window = sb; sb.globalThis = sb; vm.createContext(sb);
  vm.runInContext(fs.readFileSync(R('web/js/call/cues.js'), 'utf8'), sb, { filename: 'web/js/call/cues.js' });
  const C = sb.LK_CUES; if (!C || !C.k || !C.dict) throw new Error('web/js/call/cues.js: LK_CUES {v,k,dict} not found');
  const cuesJson = JSON.stringify({ _doc: 'GENERATED by scripts/native/gen.mjs from web/js/call/cues.js (window.LK_CUES) – do not edit by hand. Lookup: k[KVoice.lineKey(voice, text)] → packed cue (LipSync.unpack); dict → LipSync.fromText.', v: C.v, k: C.k, dict: C.dict }) + '\n';
  put(`${SHARED}/teach/cues.json`, cuesJson);
  put(`${IOS}/Sources/LKDesign/Resources/teach/cues.json`, cuesJson);
}
put(`${SHARED}/vectors/rig.json`, rigVectorText(TG.vectorJson));
// Bundled offline art: head-bare-2x + the pose stills the lesson screen / feedback sheet / complete screen / rig use, byte for byte from web/teach (size-capped)
for (const a of teachBundle()) {
  putBin(`${SHARED}/teach/${a.who}/${a.name}`, a.bytes);                     // Android: asset path teach/<who>/<file> (same path as the CDN)
  putBin(`${IOS}/Sources/LKDesign/Resources/teach/${a.who}/${a.name}`, a.bytes);
}
// Giáo viên ảnh Emma/James (chủ 11/12): ảnh + bản đồ vai → tên, tư thế → biểu cảm, lấy từ web/cpack/teacher/photo.js. Cờ teacher_photo_enabled tắt → bộ 2D ở trên.
{
  const { people, files } = (await import('./chars.mjs')).teacherPhotos(), W = Object.keys(people), src = 'web/cpack/teacher/photo.js (scripts/native/chars.mjs)';
  for (const f of files) { putBin(`${SHARED}/${f.rel}`, f.bytes); putBin(`${IOS}/Sources/LKDesign/Resources/${f.rel}`, f.bytes); }
  const DOC = 'Photo teachers: role "ama" = Emma, "carlos" = James (AI-generated illustrations). Same pose → expression map as the web; files are bundled at teach/photo/<id>/<expression>.webp.';
  put(`${IOS}/Sources/LKCore/Generated/TeacherPhoto.swift`, HEAD(src) + `import Foundation

/// ${DOC}
public enum TeacherPhoto {
    public struct Person: Sendable { public let id: String, name: String, flatName: String; public let width: Double, height: Double; /// head + shoulders square (web avatar): left edge and side, as a share of the width
        public let cropX: Double, cropSide: Double; public let poses: [String: String] }
    /// Remote flag \`teacher_photo_enabled\`, set once at launch; false → the 2D teachers (kill switch).
    nonisolated(unsafe) public static var enabled = FlagDefaults.teacherPhotoEnabled
    public static let people: [String: Person] = [
${W.map(k => { const x = people[k]; return `        "${k}": Person(id: "${x.id}", name: "${x.name}", flatName: "${x.flat}", width: ${x.w}, height: ${x.h}, cropX: ${x.crop[0]}, cropSide: ${x.crop[1]}, poses: [${Object.entries(x.poses).map(([a, b]) => `"${a}": "${b}"`).join(', ')}]),`; }).join('\n')}
    ]
    public static func person(_ who: String) -> Person { people[who] ?? people["ama"]! }
    /// Display name (web \`Chars.name\`).
    public static func name(_ who: String) -> String { guard let p = people[who] else { return who.prefix(1).uppercased() + who.dropFirst() }; return enabled ? p.name : p.flatName }
    /// "{a}" / "{b}" in a text from the content data → the two names.
    public static func fill(_ s: String) -> String { s.replacingOccurrences(of: "{a}", with: name("ama")).replacingOccurrences(of: "{b}", with: name("carlos")) }
    public static func expression(_ who: String, pose: String) -> String { person(who).poses[pose] ?? "neutral" }
    /// Expression while no pose is held: speaking / listening / at rest.
    public static func base(speaking: Bool, emotion: String) -> String { speaking ? "speak" : emotion == "listen" ? "attentive" : "neutral" }
    /// Bundle-relative path.
    public static func file(_ who: String, _ expression: String) -> String { "teach/photo/\\(person(who).id)/\\(expression).webp" }
}
`);
  put('native/android/core/src/main/kotlin/com/lexkite/app/core/generated/TeacherPhoto.kt', HEAD(src) + `package com.lexkite.app.core.generated

/** ${DOC} */
object TeacherPhoto {
    /** [cropX] / [cropSide]: head + shoulders square (web avatar), left edge and side as a share of the width. */
    class Person(val id: String, val name: String, val flatName: String, val width: Double, val height: Double, val cropX: Double, val cropSide: Double, val poses: Map<String, String>)

    /** Remote flag \`teacher_photo_enabled\`, set once at launch; false → the 2D teachers (kill switch). */
    @Volatile var enabled: Boolean = FlagDefaults.TEACHER_PHOTO_ENABLED
    val people: Map<String, Person> = mapOf(
${W.map(k => { const x = people[k]; return `        "${k}" to Person("${x.id}", "${x.name}", "${x.flat}", ${x.w}.0, ${x.h}.0, ${x.crop[0]}, ${x.crop[1]}, mapOf(${Object.entries(x.poses).map(([a, b]) => `"${a}" to "${b}"`).join(', ')})),`; }).join('\n')}
    )
    fun person(who: String): Person = people[who] ?: people.getValue("ama")

    /** Display name (web \`Chars.name\`). */
    fun name(who: String): String { val p = people[who] ?: return who.replaceFirstChar { it.titlecase() }; return if (enabled) p.name else p.flatName }
    /** "{a}" / "{b}" in a text from the content data → the two names. */
    fun fill(s: String): String = s.replace("{a}", name("ama")).replace("{b}", name("carlos"))
    fun expression(who: String, pose: String): String = person(who).poses[pose] ?: "neutral"

    /** Expression while no pose is held: speaking / listening / at rest. */
    fun base(speaking: Boolean, emotion: String): String = if (speaking) "speak" else if (emotion == "listen") "attentive" else "neutral"

    /** Asset path. */
    fun file(who: String, expression: String): String = "teach/photo/\${person(who).id}/\$expression.webp"
}
`);
}
const { lessonVectors } = await import('./gen-lesson.mjs');
put(`${SHARED}/vectors/lesson.json`, lessonVectors());
const { audioVectors } = await import('./gen-audio.mjs');
put(`${SHARED}/vectors/audio.json`, audioVectors());
{ const { skillsPack, PACK_PATH, skillsPackAdv, PACK_ADV_PATH } = await import('./gen-skills.mjs'); put(PACK_PATH, await skillsPack()); put(PACK_ADV_PATH, await skillsPackAdv());
  const st = await (await import('./gen-skills.mjs')).skillsStarter(); put((await import('./gen-skills.mjs')).STARTER_PATH, st); put(`${IOS}/Sources/LKStore/Resources/skills-content.json`, st); }   // M4: full listening+reading content, served as https://lexkite.com/data/skills-pack.json (not in the extension / app shell: only web/js,css,cpack… are copied)
const { vocabVectors, verbsTables } = await import('./gen-vocab.mjs');
for (const p of [SHARED, `${IOS}/Sources/LKDesign/Resources`]) put(`${p}/verbs.json`, verbsTables());   // M3 verb tables of verbs-core.js
put(`${SHARED}/vectors/skills.json`, await (await import('./gen-skills.mjs')).skillsVectors());
{ const SP = await import('./gen-speak.mjs'); put(`${SHARED}/vectors/speak.json`, await SP.speakVectors()); put(SP.SPEAK_PACK_PATH, await SP.speakPack());
  const st = await SP.speakStarter(); put(SP.SPEAK_STARTER_PATH, st); put(`${IOS}/Sources/LKStore/Resources/speak-content.json`, st); }   // M4 P07 speaking & pronunciation: vectors (speak, speaking, pron, say, reflex, rtype, roleplay, handsfree) + full content pack https://lexkite.com/data/speak-pack.json + offline starter   // M4 listening & reading screens (listening/listen/listen-test/dictation/reading/read)
{ const CL = await import('./gen-call.mjs'); put(`${SHARED}/vectors/call.json`, await CL.callVectors()); put(CL.CALL_PACK_PATH, await CL.callPack());
  const st = await CL.callStarter(); put(CL.CALL_STARTER_PATH, st); put(`${IOS}/Sources/LKStore/Resources/call-content.json`, st); }   // M4 P08 Call Ama/Carlos: vectors (engine, list, ring, flow, rewards, progress, persist, data) + full content pack https://lexkite.com/data/call-pack.json + offline starter (Android assets content-pack/call-starter.json, iOS call-content.json)
{ const WR = await import('./gen-write.mjs'); put(`${SHARED}/vectors/write.json`, await WR.writeVectors()); put(WR.WRITE_PACK_PATH, await WR.writePack()); }   // M4 P09 writing & grammar: vectors (write, task1, qstats, criteria) + download pack https://lexkite.com/data/write-pack.json (criteria data)
{ const LN = await import('./gen-learn.mjs'); put(`${SHARED}/vectors/learn.json`, await LN.learnVectors()); const lc = await LN.learnContent(); put(LN.LEARN_CONTENT_PATH, lc); put(`${IOS}/Sources/LKStore/Resources/learn-content.json`, lc);
  put(LN.GRAMMAR_PACK_PATH, await LN.grammarPack()); const gst = await LN.grammarStarter(); put(LN.GRAMMAR_STARTER_PATH, gst); put(`${IOS}/Sources/LKStore/Resources/grammar-content.json`, gst); }   // M4 P09 part 2: #/fix #/grammar #/method #/quick #/style #/confidence – vectors (learn.json), bundled content (rules, style quiz, confidence units, method texts), grammar download pack https://lexkite.com/data/grammar-pack.json + offline starter
put(`${SHARED}/vectors/vocab.json`, await vocabVectors());   // M3 vocabulary screens (review/practice/mistakes/deck/dict/library/topic/letters/verb/phrases/model/models/usage/ideas/paraphrase)
{ const WT = await import('./gen-watch.mjs'); put(`${SHARED}/vectors/watch.json`, WT.watchVectors()); const tp = WT.watchTopics(); put(WT.TOPICS_PATH, tp); put(`${IOS}/Sources/LKStore/Resources/watch-topics.json`, tp); const pl = fs.readFileSync(R('native/shared/content/watch-player.html'), 'utf8'); put(`${SHARED}/content-pack/watch-player.html`, pl); put(`${IOS}/Sources/LKStore/Resources/watch-player.html`, pl); }   // M6 P12 learn from YouTube: topics (bundled) + vectors (ytParse, fmt, buildQ, forYou)
{ const MD = await import("./gen-mediate.mjs"); put(`${SHARED}/vectors/mediate.json`, MD.mediationVectors()); const mp = MD.mediationPack(); put(MD.MEDIATION_PATH, mp); put(`${IOS}/Sources/LKStore/Resources/mediation.json`, mp); }   // M6 P13 mediation: lessons (bundled) + MediateCore vectors
{ const PL = await import("./gen-placement.mjs"); const pp = PL.placementPack(); put(PL.PLACEMENT_PATH, pp); put(`${SHARED}/vectors/placement.json`, PL.placementVectors(pp)); put(`${IOS}/Sources/LKStore/Resources/placement-bank.json`, pp); }   // M5 P10 (part) placement test: bank (bundled) + Placement vectors (IRT posterior, band/CEFR, nextLevel, take, record, 20-question scenarios)
const { vimgVectors } = await import('./gen-vimg.mjs'); // lesson "pic" images: VImg v3 lookup (exact word#pos, shard by FNV) on the lesson + starter words
{
  const lp = JSON.parse(fs.readFileSync(R('native/shared/gen/content-pack/lesson-ngsl1.1.json'), 'utf8')), sp = JSON.parse(fs.readFileSync(R('native/shared/gen/content-pack/starter.json'), 'utf8'));
  const ws = new Map(); for (const c of lp.words.concat(...Object.values(sp.topics))) if (c && c.word) ws.set(c.word + '#' + c.pos, [c.word, c.pos]);
  ws.set('apple#n', ['apple', 'n']); ws.set('apple#v', ['apple', 'v']); ws.set(' Book #noun', [' Book ', 'noun']);
  put(`${SHARED}/vectors/vimg.json`, JSON.stringify(await vimgVectors([...ws.values()])) + '\n');
}

// ---------- Remote Config flags (native/shared/flags.json → Flags.swift + Flags.kt, safe offline defaults) ----------
const FL = JSON.parse(fs.readFileSync(R('native/shared/flags.json'), 'utf8')).flags;
const flagIds = Object.keys(FL).sort();
for (const id of flagIds) {
  const f = FL[id];
  if (!/^[a-z][a-z0-9_]*$/.test(id)) throw new Error(`flag "${id}": use snake_case (Remote Config key)`);
  if (!{ bool: 'boolean', int: 'number', string: 'string' }[f.type] || typeof f.default !== { bool: 'boolean', int: 'number', string: 'string' }[f.type] || (f.type === 'int' && !Number.isInteger(f.default))) throw new Error(`flag "${id}": default must match type ${f.type}`);
  if (f.type === 'int' && ((f.min != null && f.default < f.min) || (f.max != null && f.default > f.max))) throw new Error(`flag "${id}": default outside min/max`);
}
const swT = { bool: 'Bool', int: 'Int', string: 'String' }, ktT = { bool: 'Boolean', int: 'Long', string: 'String' };
const lit = (f, kt) => (f.type === 'string' ? JSON.stringify(f.default) : f.type === 'int' && kt ? f.default + 'L' : String(f.default));
put(`${IOS}/Sources/LKCore/Generated/Flags.swift`, HEAD('native/shared/flags.json') + `/// Remote Config keys + SAFE offline defaults. Values come from Firebase Remote Config; until fetched (or on failure) the default applies.
public enum FlagKey: String, CaseIterable, Sendable {
${flagIds.map(id => `    case ${camel(id)} = "${id}"`).join('\n')}
}

public enum FlagDefaults {
${flagIds.map(id => `    /// ${FL[id].desc}\n    public static let ${camel(id)}: ${swT[FL[id].type]} = ${lit(FL[id])}`).join('\n')}
${flagIds.some(id => FL[id].type === 'int') ? '    public static let bounds: [FlagKey: ClosedRange<Int>] = [' + flagIds.filter(id => FL[id].type === 'int').map(id => `.${camel(id)}: ${FL[id].min ?? -2147483648}...${FL[id].max ?? 2147483647}`).join(', ') + ']' : ''}
    public static let all: [FlagKey: Any] = [${flagIds.map(id => `.${camel(id)}: ${camel(id)}`).join(', ')}]
}
`);
put(`native/android/core/src/main/kotlin/com/lexkite/app/core/generated/Flags.kt`, HEAD('native/shared/flags.json') + `package com.lexkite.app.core.generated

/** Remote Config keys + SAFE offline defaults. Values come from Firebase Remote Config; until fetched (or on failure) the default applies. */
enum class FlagKey(val key: String) {
${flagIds.map(id => `    ${camel(id).replace(/[A-Z]/g, c => '_' + c).toUpperCase()}("${id}")`).join(',\n')};
}

object FlagDefaults {
${flagIds.map(id => `    /** ${FL[id].desc} */\n    const val ${camel(id).replace(/[A-Z]/g, c => '_' + c).toUpperCase()}: ${ktT[FL[id].type]} = ${lit(FL[id], true)}`).join('\n')}
${flagIds.filter(id => FL[id].type === 'int').map(id => `    val ${camel(id).replace(/[A-Z]/g, c => '_' + c).toUpperCase()}_RANGE = ${FL[id].min ?? -2147483648}L..${FL[id].max ?? 2147483647}L`).join('\n')}
    /** Map for FirebaseRemoteConfig.setDefaultsAsync(). */
    val ALL: Map<String, Any> = mapOf(${flagIds.map(id => `"${id}" to ${camel(id).replace(/[A-Z]/g, c => '_' + c).toUpperCase()}`).join(', ')})
}
`);
put(`${SHARED}/flags.json`, json({ _doc: 'GENERATED by scripts/native/gen.mjs from native/shared/flags.json – Remote Config defaults (setDefaults / XML) for both platforms.', defaults: Object.fromEntries(flagIds.map(id => [id, FL[id].default])) }));

// ---------- signed server-driven content: compat vectors (new app ↔ old JSON, old app ↔ new JSON) ----------
const { compatVectors } = await import('./content-schema.mjs');
const compatFile = R(`${SHARED}/vectors/compat.json`);
const COMPAT = compatVectors(fs.existsSync(compatFile) ? JSON.parse(fs.readFileSync(compatFile, 'utf8')) : null);
put(`${SHARED}/vectors/compat.json`, json(COMPAT));

// ---------- interpret (#/interpret travel phrasebook: ONE source web/cpack/interpret/phrases.js) ----------
{
  const sbx = { self: {} }; sbx.globalThis = sbx.self; vm.createContext(sbx);
  vm.runInContext(fs.readFileSync(R('web/cpack/interpret/phrases.js'), 'utf8'), sbx);
  const PH = sbx.self.INTERPRET_PHRASES;
  if (!PH || !Array.isArray(PH.items)) throw new Error('interpret phrases.js: INTERPRET_PHRASES missing');
  for (const [g, o] of PH.items) for (const l of LANGS) if (!o[l]) throw new Error(`interpret phrases: ${g} missing ${l}`);
  const PJ = json({ _doc: 'GENERATED by scripts/native/gen.mjs from web/cpack/interpret/phrases.js – travel phrasebook for Phiên dịch (native); items = [group, {lang: sentence}].', order: PH.order, items: PH.items });
  put(`${SHARED}/interpret/phrases.json`, PJ); put(`${IOS}/Sources/LKStore/Resources/interpret-phrases.json`, PJ);
}

// ---------- write / check ----------
// first differing JSON paths (committed → regenerated): turns a CI-only DRIFT into a readable cause (platform float/order differences)
function jsonDiff(a, b, max = 8) {
  const out = []; let A, B; try { A = JSON.parse(a); B = JSON.parse(b); } catch { return ['(not parseable JSON)']; }
  const walk = (x, y, p) => {
    if (out.length >= max) return;
    if (typeof x !== typeof y || Array.isArray(x) !== Array.isArray(y) || (x === null) !== (y === null)) { out.push(`${p}: ${JSON.stringify(x)?.slice(0, 80)} → ${JSON.stringify(y)?.slice(0, 80)}`); return; }
    if (x && typeof x === 'object') {
      if (Array.isArray(x) && x.length !== y.length) out.push(`${p}: length ${x.length} → ${y.length}`);
      for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], `${p}${Array.isArray(x) ? `[${k}]` : `.${k}`}`);
    } else if (x !== y) out.push(`${p}: ${JSON.stringify(x)} → ${JSON.stringify(y)}`);
  };
  walk(A, B, '$');
  if (!out.length) { let i = 0; while (i < a.length && a[i] === b[i]) i++; out.push(`same values, text differs at char ${i}/${a.length}→${b.length}: ${JSON.stringify(a.slice(Math.max(0, i - 60), i + 60))} → ${JSON.stringify(b.slice(Math.max(0, i - 60), i + 60))}`); }
  return out;
}
let drift = 0;
for (const [rel, s] of out) {
  if (ONLY && !rel.startsWith(ONLY)) continue;
  const f = R(rel), bin = Buffer.isBuffer(s), cur = fs.existsSync(f) ? fs.readFileSync(f, bin ? undefined : 'utf8') : null;
  if (bin ? cur && cur.equals(s) : cur === s) continue;
  if (CHECK) { drift++; console.error(`DRIFT ${rel} (run: node scripts/native/gen.mjs)`); if (!bin && cur && rel.endsWith('.json')) jsonDiff(cur, s).forEach(d => console.error('  ' + d)); }
  else { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); console.log('wrote', rel); }
}
if (missing.length) { console.error(`MISSING translations (${missing.length}): ${missing.slice(0, +(process.env.GEN_MISSING_MAX || 20)).join(', ')} – add them through the web i18n pipeline, never in native code`); process.exit(1); }
if (drift) process.exit(1);
console.log(`native gen ${CHECK ? 'check' : PR_REGEN ? 'regenerated (PR)' : 'write'} OK: ${colors.length} colours, ${ids.length} strings × ${LANGS.length} langs, ${frame.tabs.length} tabs, ${fsrs.length} FSRS seqs, ${answer.norm.length + answer.check.length} answer vectors, ${G.sync.merge.length} merge + ${G.sync.scenarios.length} sync scenarios, ${G.migration.cases.length} migration cases, content pack ${CP.bytes} B, starter ${ST.bytes} B, ${flagIds.length} flags, ${COMPAT.cases.length} compat cases`);
