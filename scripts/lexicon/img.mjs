// Kiểm content/lexicon/img.json (ảnh minh họa theo nghĩa; mục {h, url (= base+h+.webp, giữ tương thích), alt, sv, q, ph, at, fmt:[avif,webp], x2?, src?, photo?})
// src = {tier: icon|photo|ai, lic: Apache-2.0|Pixabay|Pexels|own, by?, ref?}; h KHÔNG BAO GIỜ là ảnh chụp. photo = {h, fmt, src} riêng (chỉ trang tĩnh /words/ dùng). – dùng bởi build-lexicon (dict-consistency) và scripts/test/vocab-img.mjs.
const CONF_MIN = 40, KINDS = ['scene', 'icon', 'photo', 'concept']; // conf: thấp nhất đang có trong kho là 40 (sàn chỉ tăng)
export function checkImg(img, senses) {
  const bad = [], byH = new Map(), byPh = new Map(), today = new Date(Date.now() + 864e5).toISOString().slice(0, 10); // +1 ngày: lệch múi giờ CI
  if (!img.style || !/^s\d+$/.test(img.style.v || '')) bad.push('img.json: style.v thiếu/sai');
  if (!/^https:\/\/media\.lexkite\.com\/vimg\/$/.test(img.base || '')) bad.push('img.json: base phải là https://media.lexkite.com/vimg/ (không thêm file vào Pages)');
  for (const [k, e] of Object.entries(img.items || {})) {
    if (!senses.has(k)) bad.push(`img.json ${k}: không có nghĩa này trong kho`);
    // mục CHỈ có photo (ảnh Wikimedia/ảnh chụp cho trang từ điển + /words/, nghĩa chưa có icon/minh hoạ) → không h/url
    const onlyPhoto = e.h === undefined && e.photo !== undefined;
    if (!onlyPhoto && !/^[0-9a-f]{16}$/.test(e.h || '')) bad.push(`img.json ${k}: h sai`);
    if (!onlyPhoto && e.url !== img.base + e.h + '.webp') bad.push(`img.json ${k}: url ≠ base + h + .webp`);
    if (onlyPhoto && ('url' in e || 'q' in e)) bad.push(`img.json ${k}: mục chỉ có photo không được có url/q`);
    if (!e.alt || !String(k).startsWith(e.alt.toLowerCase() + '#') && e.alt !== k.split('#')[0]) bad.push(`img.json ${k}: alt phải là từ của nghĩa`);
    if (!onlyPhoto && (!Array.isArray(e.fmt) || !e.fmt.includes('webp') || e.fmt.some(f => f !== 'avif' && f !== 'webp'))) bad.push(`img.json ${k}: fmt phải là mảng ⊂ [avif, webp] và có webp`);
    if ('x2' in e && typeof e.x2 !== 'boolean') bad.push(`img.json ${k}: x2 phải là boolean (có @2x 768 px)`);
    if (!onlyPhoto && !/^s\d+$/.test(e.sv || '')) bad.push(`img.json ${k}: sv sai`);
    if (!onlyPhoto && (!e.q || typeof e.q.score !== 'number')) bad.push(`img.json ${k}: thiếu điểm QC q.score`);
    bad.push(...checkSrc(e.src, `img.json ${k}: src`, false));
    if (e.src && (e.src.tier === 'photo' || e.src.tier === 'wiki')) bad.push(`img.json ${k}: h là ảnh chụp – ảnh chụp phải nằm ở trường photo riêng`);
    if (e.photo !== undefined) {
      const p = e.photo || {};
      if (!/^[0-9a-f]{16}$/.test(p.h || '') || p.h === e.h) bad.push(`img.json ${k}: photo.h sai (16 hex, khác h)`);
      if (!Array.isArray(p.fmt) || !p.fmt.includes('webp') || p.fmt.some(f => f !== 'avif' && f !== 'webp')) bad.push(`img.json ${k}: photo.fmt phải là mảng ⊂ [avif, webp] và có webp`);
      if (!p.src) bad.push(`img.json ${k}: photo thiếu src (nguồn + giấy phép)`); else bad.push(...checkSrc(p.src, `img.json ${k}: photo.src`, true));
    }
    if ((img.rejected || {})[k]) bad.push(`img.json ${k}: vừa có ảnh vừa bị gỡ (rejected)`);
    // Kiểm đột biến 21/12 (các kiểu dưới từng lọt): một ảnh gắn cho hai nghĩa, ảnh chưa ai chấm, ảnh máy sinh tự nhận "chủ duyệt", số QC/ngày vô lý
    if (e.h) { if (byH.has(e.h)) bad.push(`img.json ${k}: trùng ảnh (h) với ${byH.get(e.h)} – mỗi nghĩa một ảnh riêng`); else byH.set(e.h, k); }
    if (e.ph) { const o = byPh.get(e.ph); if (o && o.split('#')[0] !== k.split('#')[0]) bad.push(`img.json ${k}: trùng dấu vân ảnh (ph) với ${o} – cùng một hình cho hai từ`); else if (!o) byPh.set(e.ph, k); }
    if (!onlyPhoto && e.q) {
      const owner = e.q.by === 'owner', auto = /^lexkite/i.test(String(e.src?.by || ''));
      if (!(typeof e.q.vision === 'string' && e.q.vision) && !owner) bad.push(`img.json ${k}: ảnh chưa ai chấm (q cần vision = giám khảo, hoặc by = owner)`);
      if (owner && auto) bad.push(`img.json ${k}: ảnh máy tự sinh (src.by ${e.src.by}) không được ghi q.by = owner – phải qua giám khảo`);
      if (!(e.q.score >= 0 && e.q.score <= 1)) bad.push(`img.json ${k}: q.score ngoài 0…1`);
      if ('conf' in e.q && !(typeof e.q.conf === 'number' && e.q.conf >= CONF_MIN && e.q.conf <= 100)) bad.push(`img.json ${k}: q.conf phải là số ${CONF_MIN}…100`);
    }
    if ('at' in e && (!/^\d{4}-\d\d-\d\d$/.test(e.at) || e.at > today)) bad.push(`img.json ${k}: at phải là ngày YYYY-MM-DD không ở tương lai`);
    if ('kind' in e && !KINDS.includes(e.kind)) bad.push(`img.json ${k}: kind lạ "${e.kind}"`);
    if (e.alt && !String(k).startsWith(e.alt + '#') && e.alt.toLowerCase() === k.split('#')[0].toLowerCase() && e.alt !== k.split('#')[0]) bad.push(`img.json ${k}: alt khác hoa-thường với từ`);
  }
  return bad;
}

// src = {tier, lic, by?, ref?}: có src thì bắt buộc tier + lic; ảnh chụp (tier photo) bắt buộc by (ghi công) và lic Pixabay|Pexels;
// wiki (Wikimedia Commons qua Wikidata P18) bắt buộc by + ref (trang tệp) và lic CC0|PD|CC BY[-SA] x; icon: Apache-2.0 (Noto) | CC BY-SA 4.0 (OpenMoji)
const TIER = ['icon', 'photo', 'wiki', 'ai', 'concept'], LIC = ['Apache-2.0', 'CC BY-SA 4.0', 'Pixabay', 'Pexels', 'own'], WLIC = /^(CC0|PD|CC BY(-SA)?( \d(\.\d)?)?)$/;
export function checkSrc(src, at, photo) {
  if (src === undefined) return [];
  const bad = [];
  if (!src || typeof src !== 'object') return [`${at} phải là đối tượng {tier, lic, by?, ref?}`];
  if (!TIER.includes(src.tier)) bad.push(`${at}.tier phải là ${TIER.join('|')}`);
  if (src.tier === 'wiki' ? !WLIC.test(src.lic || '') : !LIC.includes(src.lic)) bad.push(`${at}.lic phải là ${src.tier === 'wiki' ? 'CC0|PD|CC BY[-SA] x' : LIC.join('|')}`);
  if (src.tier === 'wiki' && !(typeof src.by === 'string' && src.by.trim() && /^https:\/\/commons\.wikimedia\.org\//.test(src.ref || ''))) bad.push(`${at}: ảnh Wikimedia phải có by + ref (trang tệp Commons)`);
  if (src.tier === 'photo' && !(typeof src.by === 'string' && src.by.trim())) bad.push(`${at}: ảnh chụp phải có by (ghi công tác giả)`);
  if (src.tier === 'photo' && !['Pixabay', 'Pexels'].includes(src.lic)) bad.push(`${at}: ảnh chụp chỉ từ Pixabay|Pexels`);
  if (photo && src.tier !== 'photo' && src.tier !== 'wiki') bad.push(`${at}.tier phải là photo|wiki`);
  for (const f of ['by', 'ref']) if (f in src && typeof src[f] !== 'string') bad.push(`${at}.${f} phải là chuỗi`);
  return bad;
}
const escH = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Trang tĩnh /words/ (build-seo-pages): photo nếu có, không thì h (biểu tượng/minh họa) + dòng ghi công "Ảnh: <by> / Pixabay|Pexels" khi hiện ảnh chụp.
// pic = VImg.pic (web/js/vocab-img.js – cùng markup với app). App/add-on KHÔNG dùng hàm này: chỉ mục lexicon-img.json chỉ mang h.
export function seoPic(img, key, alt, label, pic, w = 240) {
  const it = img && img.items && img.items[key]; if (!it) return '';
  const ph = it.photo && it.photo.h && it.photo.src ? it.photo : null, use = ph || it, noAvif = !(use.fmt || []).includes('avif');
  const html = pic(img.base, use.h, ph ? false : it.x2 === true, alt, w, noAvif);
  return ph ? html + `<p class="vcred" style="margin:.25rem 0 0;font-size:12px;opacity:.75">${escH(label)}: ${escH(ph.src.by)} / ${ph.src.tier === 'wiki' ? `<a href="${escH(ph.src.ref)}" rel="nofollow noopener">Wikimedia Commons</a>, ` : ''}${escH(ph.src.lic)}</p>` : html;
}
