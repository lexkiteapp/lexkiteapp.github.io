#!/usr/bin/env node
// Lọc gói ngôn ngữ đích → hàng đợi Muse (chỉ nghĩa VẼ ĐƯỢC, danh sách duyệt tay 15/12/2026) + gói IPA 12 từ ví dụ.
//   node scripts/vocab-img/tl-muse.mjs --out <dir>      → <dir>/tl1.json, tl2.json, ipa.json (rows cho muse-send.mjs rows)
// Bỏ: hư từ, trừu tượng, tên riêng/ngày/ngôn ngữ, thân thể/nhạy cảm/tôn giáo/sắc tộc/bạo lực. Khoá mới chưa có trong kho từ EN → phải đăng ký nghĩa vào kho TRƯỚC khi nạp (cổng ảnh mồ côi).
import fs from 'fs';
import path from 'path';
import { need } from './tl-pack.mjs';
import { STYLE, TAIL } from './muse-pack.mjs';
import { fileKey } from './muse.mjs';
const arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const W = s => s.split(/\s+/).filter(Boolean);
const N1 = W(`grandfather stairs trousers toilet pork mailbox glasses parents eraser garlic plum squid belly blackboard champagne flock witch detergent whisky sauce peach beast jar scissors rum needle pillar dragon flame monk perfume footprint antenna signboard cemetery siren clown magnet bamboo cave chalk sailor blade turkey pajamas blouse glue magician pliers rag skull swimsuit dancer lettuce teacup kindergarten lens bacon mayonnaise flashlight ketchup stew wizard choir butcher lottery cowboy kitten palace attic jelly fist mango cane saddle ham cola wig trophy bee caravan knot mushroom cube pomegranate dove oyster cocktail onion stove drone mailman horn hose jeep pumpkin shrub peanut drummer panda syringe lizard mill shoelace spaghetti freezer sponge carrot heel parrot caramel mummy screw pianist puppet lasagna beaver compass shrimp meadow mare flea strawberry hamster ruby olive shampoo shorts headband vinegar cinnamon pharaoh boxer scalpel siblings`);
const V2 = W('melt heal shave stumble swallow rot imitate overflow lower'), A2 = W('spicy tired injured awake broken surprised closed frozen salty fried burnt worried embarrassed blond handsome cute rotten bored lost hidden covered armed sturdy');
// gợi ý nghĩa khi từ nhiều nghĩa
const HINT = { glasses: 'eyeglasses worn on the face', jar: 'a glass jar with a lid', mill: 'a windmill', horn: 'a car horn or musical horn', screw: 'a metal screw', blade: 'a knife blade', cane: 'a walking cane', hose: 'a garden hose', stern: 'the back of a boat', mare: 'a female horse', heel: 'the heel of a shoe', compass: 'a navigation compass', turkey: 'the bird', ruby: 'a red gemstone', cola: 'a bottle of cola', siblings: 'a brother and sister together', parents: 'a mother and father together', pliers: 'a pair of pliers tool', drone: 'a flying camera drone', lottery: 'a lottery ticket and balls (no numbers)', kindergarten: 'a classroom of small children', cube: 'a simple 3D cube', lower: 'to lower an object downward', closed: 'a closed door', lost: 'a person looking lost with a map-less empty path', armed: 'carrying a toy-like sword (not a gun)', cold: '' };
const mk = e => { const h = HINT[e.word]; const ctx = e.example ? ` Use this example as the scene context: “${e.example}”` : ''; return { file: fileKey(e.id) + '.png', id: e.id, word: e.word, pos: e.pos, prompt: `${STYLE} Illustrate the specific meaning of “${e.word}” (${e.pos})${h ? ': ' + h : ''}.${ctx} ${TAIL}` }; };
const L = need('.'), by = Object.fromEntries(L.map(e => [e.id, e]));
const pick = (ws, pos) => ws.map(w => by[`${w}#${pos}`]).filter(Boolean);
const out = arg('out') || '.'; fs.mkdirSync(out, { recursive: true });
const t1 = pick(N1, 'n').map(mk), t2 = [...pick(V2, 'v'), ...pick(A2, 'adj')].map(mk);
fs.writeFileSync(path.join(out, 'tl1.json'), JSON.stringify(t1, null, 1)); fs.writeFileSync(path.join(out, 'tl2.json'), JSON.stringify(t2, null, 1));
// IPA: từ ví dụ chưa có ảnh, vẽ được (số = đếm vật, KHÔNG vẽ chữ số)
const IPA = [['women', 'n', 'three adult women standing together'], ['said', 'v', 'a person speaking, a speech cloud shape with NO writing in it'], ['thought', 'v', 'a person thinking with an empty thought cloud above'], ['ten', 'num', 'ten identical apples in two neat rows'], ['five', 'num', 'five identical stars in a row'], ['three', 'num', 'three identical balloons'], ['zero', 'num', 'an empty plate with nothing on it'], ['nine', 'num', 'nine identical cookies in a 3 by 3 grid'], ['books', 'n', 'a neat stack of three closed books with blank covers'], ['dogs', 'n', 'two friendly dogs sitting side by side'], ['best', 'adj', 'a golden trophy cup beside a first-place podium with no numbers'], ['English', 'n', 'a friendly teacher beside a plain globe (no flags, no letters)']];
fs.writeFileSync(path.join(out, 'ipa.json'), JSON.stringify(IPA.map(([w, p, d]) => ({ file: `${w.toLowerCase()}__${p}.png`, id: `${w.toLowerCase()}#${p}`, word: w, pos: p, prompt: `${STYLE} Illustrate: ${d}. ${TAIL}` })), null, 1));
console.log('tl1', t1.length, 'tl2', t2.length, 'ipa', IPA.length, '| thiếu khoá:', [...N1.filter(w => !by[w + '#n']), ...V2.filter(w => !by[w + '#v']), ...A2.filter(w => !by[w + '#adj'])].join(' '));
