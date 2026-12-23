// Chữ Đức (Hochdeutsch) → IPA bằng LUẬT (không gõ tay từng từ), cùng kiểu fi-g2p.mjs: chính tả Đức đủ đều để luật bao ~mọi từ thường gặp;
// từ ngoại lệ (vay mượn, nguyên âm dài/ngắn bất quy tắc) khai ở `pron.json → ipa` (px-lib.mjs ưu tiên bảng đó) và CI đối chiếu espeak-ng như pt/fr.
// Luật: ch = ç (sau e i ä ö ü eu ei äu l n r, đầu từ) hoặc x (sau a o u au); sch ʃ; sp/st đầu gốc ʃp/ʃt; s+nguyên âm z; z ts; w v; v f; j j; qu kv; ck k; ng ŋ; nk ŋk;
// r = ʁ trước nguyên âm, ɐ̯ sau nguyên âm/cuối từ; -er cuối ɐ; -en/-el/-em ən/əl/əm; Auslautverhärtung (b d g cuối âm tiết → p t k, -ig → ɪç); nguyên âm dài khi gấp đôi/có h/âm tiết mở/cuối từ;
// ie iː; ei ai→aɪ̯; eu äu→ɔʏ̯; au→aʊ̯; ä→ɛ(ː), ö→œ/øː, ü→ʏ/yː; tiền tố be- ge- er- ver- zer- ent- emp- không nhấn; trọng âm ˈ ở âm tiết nhấn (từ ≥ 2 âm tiết).
const VOW = 'aeiouäöüy', isV = c => !!c && VOW.includes(c);
const SHORT_WORDS = new Set(['mit', 'in', 'an', 'am', 'im', 'um', 'es', 'das', 'was', 'ob', 'ab', 'bis', 'hat', 'man', 'bin', 'von', 'ist', 'und', 'nun', 'dann', 'wann', 'denn', 'wenn', 'kann', 'muss', 'will', 'soll', 'darf', 'nicht', 'doch', 'noch', 'auch', 'ich', 'mich', 'dich', 'sich', 'ihr', 'bitte']);
const PREF = [['ver', 'fɛɐ̯'], ['zer', 'tsɛɐ̯'], ['ent', 'ɛnt'], ['emp', 'ɛmp'], ['er', 'ɛɐ̯'], ['be', 'bə'], ['ge', 'ɡə']];
/** Cắt chữ thành token: {g: chữ, t: 'v'|'c', ph?} – cụm phụ âm/nguyên âm đôi là một token. */
function tokens(s) {
  const T = [], two = ['ie', 'ei', 'ai', 'ey', 'ay', 'eu', 'äu', 'au', 'aa', 'ee', 'oo'], C3 = ['sch', 'tsch', 'chs'], C2 = ['ch', 'ck', 'ph', 'pf', 'qu', 'tz', 'dt', 'th', 'ng', 'nk', 'ss', 'sp', 'st'];
  for (let i = 0; i < s.length;) {
    const r = s.slice(i);
    const t4 = r.startsWith('tsch') ? 'tsch' : '', t3 = C3.find(x => r.startsWith(x));
    if (t4) { T.push({ g: t4, t: 'c' }); i += 4; continue; }
    if (t3) { T.push({ g: t3, t: 'c' }); i += 3; continue; }
    const d = two.find(x => r.startsWith(x)); if (d) { T.push({ g: d, t: 'v' }); i += 2; continue; }
    if (isV(s[i])) { T.push({ g: s[i], t: 'v' }); i++; continue; }
    const c2 = C2.find(x => r.startsWith(x) && x !== 'sp' && x !== 'st'); if (c2) { T.push({ g: c2, t: 'c' }); i += 2; continue; }
    if (s[i] === 'h' && T.length && T[T.length - 1].t === 'v') { T[T.length - 1].len = true; i++; continue; } // h lặng sau nguyên âm = kéo dài
    if (s[i] === s[i + 1] && !isV(s[i])) { T.push({ g: s[i] + s[i], t: 'c' }); i += 2; continue; }
    T.push({ g: s[i], t: 'c' }); i++;
  }
  return T;
}
const wt = g => (g.length === 2 && g[0] === g[1]) || ['ck', 'tz', 'ng', 'nk', 'pf', 'chs', 'ss', 'qu'].includes(g) ? 2 : g === '§' ? 0 : 1;
const FRONT = new Set(['e', 'i', 'ä', 'ö', 'ü', 'y', 'ei', 'ie', 'eu', 'äu', 'ai', 'ey', 'ay', 'ee']);
// Ngoại lệ/ghép từ mà luật không đủ (từ ghép, tiền tố tách được, vài từ lẻ). Khoá = đúng chuỗi như trong pron.json (kể cả dấu ' trọng âm).
const LEX = {
  'Mädchen': 'ˈmɛːtçən', 'Beet': 'beːt', 'Stadt': 'ʃtat',
  "'Bahnhof": 'ˈbaːnhoːf', "'anrufen": 'ˈanʁuːfən', "um'fahren": 'ʊmˈfaːʁən', "'Flughafen": 'ˈfluːkhaːfən', "'Krankenhaus": 'ˈkʁaŋkənhaʊ̯s',
  "'Frühstück": 'ˈfʁyːʃtʏk', "ver'stehen": 'fɛɐ̯ˈʃteːən', "'aufstehen": 'ˈaʊ̯fʃteːən', "'Wohnzimmer": 'ˈvoːnˌtsɪmɐ',
  "'übersetzen": 'ˈyːbɐzɛtsən', "über'setzen": 'yːbɐˈzɛtsən', "'umfahren": 'ˈʊmfaːʁən', "'wiederholen": 'ˈviːdɐhoːlən', "wieder'holen": 'viːdɐˈhoːlən',
  "'unterstellen": 'ˈʊntɐʃtɛlən', "unter'stellen": 'ʊntɐˈʃtɛlən', "'umstellen": 'ˈʊmʃtɛlən', "um'stellen": 'ʊmˈʃtɛlən',
  "'durchfahren": 'ˈdʊʁçfaːʁən', "durch'fahren": 'dʊʁçˈfaːʁən',
};
export function ipa(word) {
  if (LEX[word]) return `/${LEX[word]}/`;
  // dấu ' (hoặc ’) trước âm tiết nhấn (Muse: 'Bahnhof, um'fahren): ghép hai nửa, nửa trái mất ˈ
  const mk = /^(.+?)['’](.+)$/.exec(String(word));
  if (mk) return `/${ipa(mk[1]).slice(1, -1).replace('ˈ', '')}${ipa(mk[2]).slice(1, -1)}/`;
  word = String(word).replace(/^['’]/, '');
  let w = String(word).normalize('NFC').toLowerCase().replace(/ß/g, 'ß'); if (!/^[a-zäöüß]+$/.test(w)) throw new Error(`de: ký tự lạ trong "${word}"`);
  // tiền tố không nhấn (chỉ khi phần còn lại còn nguyên âm); ß = s sau nguyên âm dài
  let pre = null; for (const [p, ph] of PREF) if (w.startsWith(p) && w.length > p.length + 1 && /[aeiouäöüy]/.test(w.slice(p.length)) && w !== p) { pre = [p, ph]; break; }
  const stem = pre ? w.slice(pre[0].length) : w, T = tokens(stem.replace(/ß/g, '§')); // § = ß
  const out = [], n = T.length, nuc = [];
  const isEnd = i => i >= n;
  // chỉ số nguyên âm nhấn: nguyên âm đầu của gốc (có tiền tố → ngay sau tiền tố); -ieren nhấn "ie"
  T.forEach((x, i) => { if (x.t === 'v') nuc.push(i); });
  let stressTok = nuc[0] ?? -1; const ier = /ieren$/.test(stem) ? T.findIndex((x, i) => x.g === 'ie' && T.slice(i + 1).map(y => y.g).join('') === 'ren') : -1; if (ier >= 0) stressTok = ier;
  for (let i = 0; i < n; i++) {
    const x = T[i], g = x.g, prev = T[i - 1], next = T[i + 1], after = T.slice(i + 1), onset = !!next && (next.t === 'v' || (['l', 'r'].includes(next.g) && T[i + 2]?.t === 'v'));
    if (x.t === 'v') {
      const stressed = i === stressTok;
      const tail = after.map(y => y.g).join('');
      let ph;
      if (g === 'e' && !stressed && (isEnd(i + 1) || /^(n|l|m|s|t|st|r|nd|ns)$/.test(tail) || (pre && i === 0) )) ph = tail === 'r' ? 'ɐ' : 'ə';
      else if (g === 'e' && !stressed && /^(r)$/.test(tail)) ph = 'ɐ';
      else {
        const dbl = g.length === 2 && g[0] === g[1], dip = { ei: 'aɪ̯', ai: 'aɪ̯', ey: 'aɪ̯', ay: 'aɪ̯', eu: 'ɔʏ̯', äu: 'ɔʏ̯', au: 'aʊ̯', ie: 'iː' }[g];
        if (dip) ph = dip;
        else {
          const cons = []; for (let k = i + 1; k < n && T[k].t === 'c'; k++) cons.push(T[k]);
          const W = cons.reduce((a, y) => a + wt(y.g), 0), nextIsVowel = T[i + 1 + cons.length]?.t === 'v', wholeShort = SHORT_WORDS.has(stem), c0 = cons[0]?.g;
          const lenCh = cons.length === 1 && /^(ch|sch)$/.test(c0) && nextIsVowel; // Tasche/machen: ngắn
          let long = !!(x.len || dbl);
          if (!long && stressed && !wholeShort) {
            if (!cons.length) long = true; // âm tiết mở/cuối từ: du, so, ja
            else if (cons.length === 1 && W <= 1 && nextIsVowel && !lenCh) long = true; // Hase, Name, Straße
            else if (cons.length === 1 && W <= 1 && !nextIsVowel) long = c0 === 'sch' ? false : c0 === 'ch' ? base0(g) === 'u' : !['ch'].includes(c0); // Tag, Zug, schön; Tisch ngắn; Buch/Bach dài
          }
          if (!stressed && !x.len) long = false;
          const base = g[0];
          const S = { a: 'a', e: 'ɛ', i: 'ɪ', o: 'ɔ', u: 'ʊ', ä: 'ɛ', ö: 'œ', ü: 'ʏ', y: 'ʏ' }, L = { a: 'aː', e: 'eː', i: 'iː', o: 'oː', u: 'uː', ä: 'ɛː', ö: 'øː', ü: 'yː', y: 'yː' };
          ph = long ? L[base] : S[base];
          if (base === 'e' && long && !stressed) ph = 'e';
          if (base === 'i' && !stressed && isEnd(i + 1)) ph = 'i';
        }
      }
      out.push({ i, ph, stressed });
      continue;
    }
    // phụ âm
    const nextV = next && next.t === 'v';
    let ph;
    switch (g) {
      case 'tsch': ph = 'tʃ'; break; case 'sch': ph = 'ʃ'; break; case 'chs': ph = 'ks'; break;
      case 'ch': { const pv = prevVowel(T, i); ph = (!pv || FRONT.has(pv) || ['l', 'n', 'r'].includes(prev?.g)) && !(pv && 'aou'.includes(pv[0]) && !FRONT.has(pv)) ? 'ç' : 'x'; if (pv === 'au' || pv === 'a' || pv === 'o' || pv === 'u' || pv === 'aa' || pv === 'oo') ph = 'x'; if (!pv && next?.g === 'e' && true) ph = 'ç'; if (!pv && prev == null && !next) ph = 'ç'; if (!pv && next && next.t === 'v' && 'aou'.includes(next.g[0]) && next.g !== 'au' ? true : false) ph = 'k'; break; }
      case 'ck': ph = 'k'; break; case 'ph': ph = 'f'; break; case 'pf': ph = 'pf'; break; case 'qu': ph = 'kv'; break; case 'tz': ph = 'ts'; break;
      case 'dt': case 'th': ph = 't'; break; case 'ng': ph = 'ŋ'; break; case 'nk': ph = 'ŋk'; break;
      case 'ss': case '§': ph = 's'; break; case 'ff': ph = 'f'; break;
      case 's': { ph = (nextV && (prev?.t === 'v' || i === 0 || true)) ? 'z' : 's'; if (!prev && next && ['p', 't'].includes(next.g)) ph = 'ʃ'; break; }
            case 'z': ph = 'ts'; break; case 'w': ph = 'v'; break; case 'v': ph = 'f'; break; case 'j': ph = 'j'; break; case 'x': ph = 'ks'; break;
      case 'c': ph = next && FRONT.has(next.g) ? 'ts' : 'k'; break; case 'h': ph = 'h'; break; case 'q': ph = 'k'; break;
      case 'r': ph = nextV ? 'ʁ' : 'ɐ̯'; if (!nextV && out.length && out[out.length - 1].ph === 'ɐ') ph = ''; break;
      case 'b': case 'bb': ph = onset ? 'b' : 'p'; break; case 'd': case 'dd': ph = onset ? 'd' : 't'; break;
      case 'g': case 'gg': ph = onset ? 'ɡ' : (isEnd(i + 1) && prev?.g === 'i' ? 'ç' : 'k'); break;
      default: ph = g.length === 2 && g[0] === g[1] ? g[0] : g;
    }
    out.push({ i, ph, c: true });
  }
  // sp/st đầu gốc → ʃp/ʃt
  const o2 = out.map((x, k) => ({ ...x }));
  if (T[0]?.g === 's' && ['p', 't'].includes(T[1]?.g)) o2[0].ph = 'ʃ';
  // -ig cuối: ɪç
  // ghép; ˈ trước phụ âm đầu âm tiết nhấn
  const syl = T.filter(x => x.t === 'v').length + (pre ? 1 : 0);
  let head = pre ? pre[1] : '', body = '', sIdx = o2.findIndex(x => x.stressed);
  let k0 = sIdx; if (k0 > 0) { while (k0 > 0 && o2[k0 - 1].c) k0--; }
  o2.forEach((x, k) => { if (k === k0 && syl > 1 && sIdx >= 0) body += 'ˈ'; body += x.ph; });
  if (syl > 1 && sIdx < 0) body = 'ˈ' + body;
  return `/${head ? (syl > 1 && !pre ? '' : '') + head : ''}${body}/`;
}
const base0 = g => g[0];
function prevVowel(T, i) { for (let k = i - 1; k >= 0; k--) if (T[k].t === 'v') return T[k].g; return null; }
function vowelsAfter(T, i) { return T.slice(i + 1).filter(x => x.t === 'v').length; }
