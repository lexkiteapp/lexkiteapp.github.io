// Pinyin (đọc thực, đã biến điệu) → IPA có chữ thanh Chao, THUẦN và xác định (không gõ tay từng từ). Dùng bởi px-lib.mjs (TLX.zh) cho bài phát âm tiếng Trung W3.
// Vào: chuỗi pinyin có dấu thanh (thanh nhẹ không dấu, 儿化 dính r, dấu ' tách âm tiết), ra: "pinyin · /IPA/".
const TONE_MARK = { ā: 'a1', á: 'a2', ǎ: 'a3', à: 'a4', ē: 'e1', é: 'e2', ě: 'e3', è: 'e4', ī: 'i1', í: 'i2', ǐ: 'i3', ì: 'i4', ō: 'o1', ó: 'o2', ǒ: 'o3', ò: 'o4', ū: 'u1', ú: 'u2', ǔ: 'u3', ù: 'u4', ǖ: 'v1', ǘ: 'v2', ǚ: 'v3', ǜ: 'v4', ü: 'v0' };
const TONE_LETTER = { 0: '', 1: '˥', 2: '˧˥', 3: '˨˩˦', 4: '˥˩' };
const INI = { b: 'p', p: 'pʰ', m: 'm', f: 'f', d: 't', t: 'tʰ', n: 'n', l: 'l', g: 'k', k: 'kʰ', h: 'x', j: 'tɕ', q: 'tɕʰ', x: 'ɕ', zh: 'ʈʂ', ch: 'ʈʂʰ', sh: 'ʂ', r: 'ɻ', z: 'ts', c: 'tsʰ', s: 's' };
const FIN = { a: 'a', o: 'wo', e: 'ɤ', ai: 'aɪ', ei: 'eɪ', ao: 'aʊ', ou: 'oʊ', an: 'an', en: 'ən', ang: 'ɑŋ', eng: 'ɤŋ', ong: 'ʊŋ', er: 'ɚ', i: 'i', ia: 'ja', ie: 'jɛ', iao: 'jaʊ', iu: 'joʊ', ian: 'jɛn', in: 'in', iang: 'jɑŋ', ing: 'iŋ', iong: 'jʊŋ', u: 'u', ua: 'wa', uo: 'wo', uai: 'waɪ', ui: 'weɪ', uan: 'wan', un: 'wən', uang: 'wɑŋ', ueng: 'wɤŋ', v: 'y', ve: 'ɥɛ', van: 'ɥɛn', vn: 'yn' };
const ZERO = { yi: 'i', ya: 'ia', yao: 'iao', ye: 'ie', you: 'iu', yan: 'ian', yin: 'in', yang: 'iang', ying: 'ing', yong: 'iong', wu: 'u', wa: 'ua', wo: 'uo', wai: 'uai', wei: 'ui', wan: 'uan', wen: 'un', wang: 'uang', weng: 'ueng', yu: 'v', yue: 've', yuan: 'van', yun: 'vn', er: 'er' };
const INI_KEYS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's'];
const FIN_KEYS = Object.keys(FIN).sort((a, b) => b.length - a.length);

/** Một âm tiết không dấu (finals dạng ASCII, ü = v) → IPA không chữ thanh; ném lỗi nếu không phải âm tiết hợp lệ. */
function syl(s) {
  if (ZERO[s]) { const f = ZERO[s]; return f === 'er' ? FIN.er : FIN[f]; }
  const ini = INI_KEYS.find(k => s.startsWith(k)) || '', rest = s.slice(ini.length);
  let fin = rest;
  if (/^[jqx]$/.test(ini) && /^u/.test(fin)) fin = 'v' + fin.slice(1); // ju/qu/xu viết u nhưng đọc ü
  if (!FIN[fin] && !(fin === 'i' || fin === 'v')) throw new Error(`pinyin: âm tiết lạ "${s}"`);
  if (fin === 'i' && ini === 'r') return 'ɻ̩';
  if (fin === 'i' && /^(zh|ch|sh)$/.test(ini)) return INI[ini] + 'ɻ̩';
  if (fin === 'i' && /^[zcs]$/.test(ini)) return INI[ini] + 'ɹ̩';
      if (!FIN[fin]) throw new Error(`pinyin: vần lạ "${s}"`);
  return (INI[ini] || '') + FIN[fin];
}

/** Pinyin có dấu → IPA (chữ thanh Chao gắn cuối từng âm tiết). */
export function ipa(py) {
  const txt = String(py).normalize('NFC').toLowerCase().replace(/[‑–-]/g, ''); const out = [];
  // chuẩn hoá về ASCII + số thanh, tách theo ' và theo khớp dài nhất
  const parts = txt.split("'").filter(Boolean);
  for (const part of parts) {
    let ascii = '', tones = [];
    for (const ch of part) { const m = TONE_MARK[ch]; if (m) { ascii += m[0]; tones.push([ascii.length, +m[1]]); } else ascii += ch; }
    const toneAt = new Map(tones); let p = 0;
    while (p < ascii.length) {
      let hit = null;
      for (let L = Math.min(6, ascii.length - p); L >= 1 && !hit; L--) { const s = ascii.slice(p, p + L); try { syl(s); hit = s; } catch { /* thử ngắn hơn */ } }
      if (!hit) { // 儿化: r cuối từ đã dính vào âm tiết trước
        if (ascii[p] === 'r' && p === ascii.length - 1 && out.length) { out[out.length - 1].r = true; p++; continue; }
        throw new Error(`pinyin: không tách được "${part}" tại "${ascii.slice(p)}"`);
      }
      // nếu khớp dài nhất bỏ r erhua nhưng còn "r" cuối (vd "huar"), để vòng lặp xử lý
      const end = p + hit.length; let tone = 0; for (let k = p + 1; k <= end; k++) if (toneAt.has(k)) tone = toneAt.get(k);
      out.push({ s: syl(hit), tone, r: false }); p = end;
    }
  }
  return out.map(o => o.s + (o.r ? 'ɻ' : '') + TONE_LETTER[o.tone]).join('.');
}
/** "pinyin · /IPA/" cho hiển thị bài phát âm. */
export const display = py => `${py} · ${ipa(py)}`;
