// Đường đăng ô khái niệm hư từ (concept-publish.mjs): kiểm tất định thay giám khảo, chỉ nhận src:concept, mục ghi vào img.json qua checkImg, mốc chỉ-đi-lên.
import fs from 'fs'; import assert from 'assert/strict';
import { validate, applyConcept, missing, contrast, slug } from '../vocab-img/concept-publish.mjs';
import { conceptSvg, conceptHash } from '../vocab-img/concept.mjs';
import { checkImg } from '../lexicon/img.mjs';
import { load } from '../vocab-img/media-repo.mjs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const img0 = JSON.parse(fs.readFileSync(new URL('../../content/lexicon/img.json', import.meta.url), 'utf8'));

// 1. kiểm tất định: mọi hư từ còn thiếu đạt; SVG xấu bị bắt
const ks = await missing();
ok(ks.every(k => validate(k.split('#')[0]).length === 0), 'mọi hư từ còn thiếu qua kiểm tất định: ' + ks.filter(k => validate(k.split('#')[0]).length).join(','));
ok(conceptSvg('the') === conceptSvg('the') && conceptHash('the') === conceptHash('the'), 'SVG + hash tất định');
ok(contrast('#FFF7EA', '#0F3D3E') >= 4.5 && contrast('#17595A', '#0F3D3E') < 4.5, 'WCAG: kem/teal đạt, teal/teal không');
ok(ks.length === 0 || ks[0].endsWith('#det') || ks[0].endsWith('#prep') || ks[0].endsWith('#conj') || ks[0].endsWith('#pron'), 'chỉ hư từ');
{ const t = x => validate('zzq').length || x; ok(validate('zzq').length === 0 && validate('zzq').length === t(0), 'từ chưa có sơ đồ → ô chữ hợp lệ (1 chữ = từ đích)'); }

// 2. applyConcept: chỉ nhận src concept + pass + tệp thật + chưa có ảnh; ảnh AI/thiếu tệp bị bỏ
const reg = load(), base = JSON.parse(JSON.stringify(img0)), H = 'a'.repeat(16), H2 = 'b'.repeat(16), H3 = 'c'.repeat(16);
const items = { 'the#det': { pass: true, kind: 'concept', src: 'concept', h: H }, 'of#prep': { pass: true, kind: 'concept', src: 'concept', h: H2 },
  'and#conj': { pass: true, kind: 'scene', src: 'ai', h: H3 }, 'to#prep': { pass: false, kind: 'concept', src: 'concept', h: H3 } };
const nAdd = applyConcept(base, items, reg, h => h !== H2, '2026-12-12');
ok(nAdd === 1 && base.items['the#det'] && !base.items['of#prep'] && !base.items['and#conj'] && !base.items['to#prep'], 'chỉ ô concept đạt + có tệp được ghi');
const e = base.items['the#det'];
ok(e.src.tier === 'concept' && e.kind === 'concept' && e.url === base.base + H + '.webp' && /^m\d+$/.test(e.repo), 'mục concept: tier, kind, url theo h, kho GitHub (không R2)');
ok(checkImg(base, new Set(Object.keys(base.items))).length === 0, 'checkImg chấp nhận mục concept: ' + checkImg(base, new Set(Object.keys(base.items))).slice(0, 3));
ok(applyConcept(base, { 'the#det': { pass: true, kind: 'concept', src: 'concept', h: H2 } }, reg, () => true, 'x') === 0 && base.items['the#det'].h === H, 'không đè ảnh đã có');
ok(slug('a#det') === 'a__det', 'slug khớp scene_final.py');

// 3. mốc chỉ-đi-lên cho ô khái niệm trong img.json thật (nâng mỗi lô ~40 ô)
const CONCEPT_MIN = 0, have = Object.values(img0.items).filter(x => x.src && x.src.tier === 'concept').length;
ok(have >= CONCEPT_MIN, `ô khái niệm trong img.json ≥ ${CONCEPT_MIN} (đang ${have})`);
console.log(`✓ vocab-img-concept: ${n} kiểm`);
