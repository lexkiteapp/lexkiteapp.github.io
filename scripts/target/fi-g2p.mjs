// Chữ Phần Lan (kirjakieli) → IPA: chính tả gần như âm vị (một chữ = một âm), nên luật ĐỦ và xác định, không gõ tay từng từ.
// Nguyên âm/phụ âm đôi → ː (kukka kuk:ː, tuuli tuːli); ng → ŋː, nk → ŋk; trọng âm luôn ở âm tiết đầu (ˈ) cho từ ≥ 2 âm tiết. Dùng bởi px-lib.mjs (TLX.fi).
const V = { a: 'ɑ', e: 'e', i: 'i', o: 'o', u: 'u', y: 'y', ä: 'æ', ö: 'ø' }, C = { b: 'b', d: 'd', f: 'f', g: 'ɡ', h: 'h', j: 'j', k: 'k', l: 'l', m: 'm', n: 'n', p: 'p', r: 'r', s: 's', t: 't', v: 'ʋ' };
const isV = c => c in V;
/** Tách thành các âm: nguyên âm đơn/dài/đôi và phụ âm đơn/kép → [{ph, v}]; v = true nếu là nguyên âm. */
function segs(w) {
  const o = []; const s = w.normalize('NFC').toLowerCase();
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (isV(c)) { if (s[i + 1] === c) { o.push({ ph: V[c] + 'ː', v: true }); i++; } else o.push({ ph: V[c], v: true }); continue; }
    if (c === 'n' && s[i + 1] === 'g') { o.push({ ph: 'ŋː', v: false }); i++; continue; }
    if (c === 'n' && s[i + 1] === 'k') { o.push({ ph: 'ŋ', v: false }); continue; }
    if (!(c in C)) throw new Error(`fi: ký tự lạ "${c}" trong "${w}"`);
    if (s[i + 1] === c) { o.push({ ph: C[c] + 'ː', v: false }); i++; } else o.push({ ph: C[c], v: false });
  }
  return o;
}
/** Số âm tiết = số cụm nguyên âm (hai nguyên âm kề nhau khác nhau = song âm → một âm tiết, nguyên âm dài = một). */
const syllables = w => { const s = segs(w); let n = 0; for (let i = 0; i < s.length; i++) if (s[i].v && !(i && s[i - 1].v)) n++; return n; };
export function ipa(word) {
  const s = segs(word), ph = s.map(x => x.ph).join('');
  return `/${syllables(word) > 1 ? 'ˈ' : ''}${ph}/`;
}
