/* Tra từ: ưu tiên bộ từ IELTS có sẵn, bổ sung từ các nguồn miễn phí, không cần key:
 *  - Google Dictionary (dữ liệu Oxford Languages): nghĩa tiếng Việt theo từ loại,
 *    định nghĩa tiếng Anh + ví dụ, từ đồng nghĩa; dịch câu ngữ cảnh
 *  - dictionaryapi.dev : phiên âm IPA, audio UK/US, định nghĩa bổ sung
 *  - Tatoeba           : câu ví dụ thật, song ngữ Anh – Việt
 *  - Wikipedia REST    : hình minh họa
 *  - MyMemory          : dự phòng khi Google không phản hồi
 */
(function (g) {
  const hasT = !!(typeof self !== 'undefined' && self.t);
  const t = (typeof self !== 'undefined' && self.t) || ((s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)) : s));
  const cache = new Map();

  const fetchJSON = async (url, ms = 8000, signal) => {
    const ctrl = new AbortController(), stop = () => ctrl.abort(), t = setTimeout(stop, ms);
    if (signal) signal.aborted ? stop() : signal.addEventListener('abort', stop, { once: true });
    try {
      const r = await fetch(url, { signal: ctrl.signal });
      if (!r.ok) { ctrl.abort(); return null; } // hủy thân chưa đọc (thân treo giữ request)
      return await r.json();
    } catch (e) { return null; } finally { clearTimeout(t); }
  };
  // Datamuse phản chiếu Origin vào Access-Control-Allow-Origin nhưng CDN đệm 24 h mà không Vary: Origin → origin khác (vd. máy dev localhost:8080) gọi trước thì MỌI trang khác cùng điểm CDN bị CORS.
  // `o=<origin>` tách khóa đệm theo origin (tham số lạ Datamuse bỏ qua). Hỏng 1 lần → nghỉ 5 phút, không bắn thêm lỗi console. → JSON | null. Test: scripts/test/datamuse-resilience.mjs
  let dmOff = 0;
  const dm = async (q, { ms = 4000, retry = false } = {}) => {
    if (g.navigator && g.navigator.onLine === false || !retry && Date.now() < dmOff) return null;
    const r = await fetchJSON(`https://api.datamuse.com/${q}&o=${encodeURIComponent((g.location || {}).origin || '')}`, ms);
    dmOff = r === null ? Date.now() + 3e5 : 0;
    return r;
  };
  // Cụm nhiều chữ: không gọi dictionaryapi.dev (chỉ mục một từ); Wiktionary chỉ khi trang của cụm tồn tại (query 200 + missing)
  const isPhrase = w => /\s/.test(String(w || '').trim());
  const wikiPages = new Map();
  const wikiHas = word => {
    if (!isPhrase(word)) return Promise.resolve(true);
    if (!wikiPages.has(word)) wikiPages.set(word, fetchJSON(`https://en.wiktionary.org/w/api.php?action=query&titles=${encodeURIComponent(word)}&format=json&formatversion=2&origin=*`, 4000).then(d => {
      const p = d && d.query && Array.isArray(d.query.pages) ? d.query.pages[0] : null;
      if (!p) { wikiPages.delete(word); return false; }
      return !p.missing && !p.invalid;
    }));
    return wikiPages.get(word);
  };

  // Ngôn ngữ NGHĨA: chuỗi dự phòng giao diện → en, KHÔNG BAO GIỜ vi cho người dùng không-vi (trừ khi họ tự chọn nghĩa tiếng Việt trong Cài đặt).
  // Ngữ cảnh không có I18N (service worker, content script) giữ hành vi cũ (vi).
  const wantVi = () => !(g.I18N && g.I18N.meanLang && g.I18N.meanLang() !== 'vi');
  // Web/app: proxy /api/dictlookup (lý do: functions/api/dictlookup.js); add-on: gọi thẳng (host_permissions)
  const EXT = !!(g.location && /^(chrome|moz)-extension:$/.test(location.protocol));
  const DL = ((g.location && /(^|\.)lexkite\.(com|pages\.dev)$/.test(location.hostname)) ? '' : 'https://lexkite.com') + '/api/dictlookup';
  const gtxURL = (sl, tl, extra = '') => (EXT ? 'https://translate.googleapis.com/translate_a/single?client=gtx' : `${DL}?src=gtx`) + `&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}${extra}`;
  const dapiURL = word => (EXT ? `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}` : `${DL}?src=dapi&w=${encodeURIComponent(word)}`);
  const GTX = gtxURL('en', 'vi', '&hl=vi&dj=1'); // dịch câu ví dụ sang vi (translateVi)
  const GTX_DICT = () => (wantVi() ? GTX : gtxURL('en', 'en', '&hl=en&dj=1')); // từ điển Oxford: tên từ loại/ví dụ theo hl
  const VI_DIA = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
  const VI_POS = { 'danh từ': 'noun', 'động từ': 'verb', 'tính từ': 'adjective', 'trạng từ': 'adverb', 'giới từ': 'preposition', 'liên từ': 'conjunction', 'đại từ': 'pronoun', 'thán từ': 'interjection', 'từ hạn định': 'determiner', 'viết tắt': 'abbreviation', 'cụm từ': 'phrase', 'tiền tố': 'prefix', 'hậu tố': 'suffix' };
  const posEn = p => (typeof p === 'string' ? VI_POS[p.normalize('NFC').toLowerCase().trim()] || p : p);
  const noViStr = x => (typeof x === 'string' && VI_DIA.test(x) ? '' : x);
  // Mục tra cho người dùng không-vi: tên từ loại → tiếng Anh, bỏ ví dụ/định nghĩa còn tiếng Việt (bản lưu cũ, dữ liệu Google trả theo hl=vi)
  const cleanDefs = ms => (ms || []).map(m => ({ ...m, pos: posEn(m.pos), defs: (m.defs || []).filter(d => !VI_DIA.test(d.def || '')).map(d => (d.ex && VI_DIA.test(d.ex) ? { ...d, ex: '' } : d)) }));
  const forLang = e => {
    if (!e || wantVi() || e.found === false) return e;
    return { ...e, pos: posEn(e.pos), oxford: cleanDefs(e.oxford), meanings: cleanDefs(e.meanings), senses: [], ex: noViStr(e.ex), def: noViStr(e.def), syn: (e.syn || []).filter(x => !VI_DIA.test(x)), col: (e.col || []).filter(x => !VI_DIA.test(String(x))), sentences: sentsOk(e.sentences, sentLang()) };
  };
  // Sửa lỗi chính tả hỏi/ngã có sẵn trong dữ liệu từ điển Google (vd. "sản phẫm" → "sản phẩm").
  // Bảng sinh tự động từ kho tiếng Việt của Lexkite: chỉ gồm âm tiết sai chắc chắn (dạng đúng rất phổ biến, dạng sai không tồn tại),
  // đã loại các từ hợp lệ hiếm gặp như mỡ, vở, quỷ, rể, mẩu, sặc sỡ…
  const VI_TYPO = {"chũ":"chủ","điễn":"điển","cũa":"của","thưỡng":"thưởng","đễ":"để","chĩ":"chỉ","tãi":"tải","chuyễn":"chuyển","buỗi":"buổi","chuổi":"chuỗi","điễm":"điểm","ỡ":"ở","hảy":"hãy","mổi":"mỗi","nghỉa":"nghĩa","kiễm":"kiểm","tỗng":"tổng","ngử":"ngữ","cãnh":"cảnh","quã":"quả","hiễn":"hiển","tưỡng":"tưởng","hũy":"hủy","khõi":"khỏi","dỏi":"dõi","khoãn":"khoản","gữi":"gửi","kễ":"kể","biễu":"biểu","thữ":"thử","khã":"khả","bãn":"bản","ãnh":"ảnh","thễ":"thể","giử":"giữ","lổi":"lỗi","khẫu":"khẩu","dể":"dễ","miển":"miễn","vửng":"vững","chuẫn":"chuẩn","sẳn":"sẵn","hiễu":"hiểu","trỡ":"trở","khỡi":"khởi","phõng":"phỏng","chử":"chữ","chĩnh":"chỉnh","cở":"cỡ","hõi":"hỏi","đũ":"đủ","ẫn":"ẩn","giãm":"giảm","trã":"trả","thiễu":"thiểu","ỗn":"ổn","khoãng":"khoảng","đãm":"đảm","ngẩu":"ngẫu","kiễu":"kiểu","thẵng":"thẳng","giãng":"giảng","phỗ":"phổ","nhiểm":"nhiễm","thãi":"thải","bải":"bãi","chũng":"chủng","khõe":"khỏe","dưởng":"dưỡng","tuỗi":"tuổi","tuyễn":"tuyển","đẵng":"đẳng","xữ":"xử","tữ":"tử","hưỡng":"hưởng","sãn":"sản","tĩ":"tỉ","xĩ":"xỉ","ũng":"ủng","triễn":"triển","diển":"diễn","tãng":"tảng","phãn":"phản","phãi":"phải","nhõ":"nhỏ","xãy":"xảy","cữa":"cửa","bãng":"bảng","dẩn":"dẫn","đão":"đảo","nhửng":"những","giửa":"giữa","tiễu":"tiểu","khão":"khảo","đở":"đỡ","bỡi":"bởi","thão":"thảo","quãn":"quản","khẵng":"khẳng","hửu":"hữu","phẫy":"phẩy","thũ":"thủ","trưỡng":"trưởng","biễn":"biển","thũy":"thủy","hõng":"hỏng","tỗ":"tổ","lể":"lễ","hiễm":"hiểm","sữ":"sử","gổ":"gỗ","trể":"trễ","cãm":"cảm","rổng":"rỗng","phẫm":"phẩm","hẵn":"hẳn","khỗng":"khổng","bửa":"bữa","khũng":"khủng","hoãng":"hoảng","nử":"nữ","lổ":"lỗ","chãy":"chảy","thoãi":"thoải","tỗn":"tổn","thõa":"thỏa","nhản":"nhãn","trử":"trữ","thã":"thả","vủ":"vũ","thỗi":"thổi","mủi":"mũi","lưởi":"lưỡi","cãn":"cản","võn":"vỏn"};
  // Sửa toàn bộ chuỗi trong một mục từ / thẻ đã lưu (chỉ tác động âm tiết có dấu tiếng Việt)
  const fixDeep = o => o == null ? o : JSON.parse(JSON.stringify(o), (k, v) => typeof v === 'string' ? fixVi(v) : v);
  // Lỗi sai dấu nguyên âm có sẵn trong dữ liệu Google (âm tiết sai vẫn là từ có thật nên chỉ sửa theo cụm)
  const VI_PHRASE = [[/\bcọng chung\b/giu, 'cộng chung']];
  const fixVi = s => { if (typeof s !== 'string') return s; s = s.normalize('NFC').replace(/[a-zA-ZÀ-ỹđĐ]+/g, w => { const r = Object.hasOwn(VI_TYPO, w.toLowerCase()) && VI_TYPO[w.toLowerCase()]; return !r ? w : w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase() ? r[0].toUpperCase() + r.slice(1) : r; }); for (const [re, to] of VI_PHRASE) s = s.replace(re, to); return s; };
  // Nghĩa đáng ngờ: chứa âm tiết hiếm dễ nhầm dấu (cọng/cộng…) đứng cạnh âm tiết chưa từng đi cùng nó trong từ điển tiếng Việt
  let RARE = null;
  // Bảng kiểm tra chính tả (25 KB) tải lúc rảnh, không chặn trang đầu; chưa có thì tạm bỏ qua bước kiểm tra
  let viP = null; const viSrc = ((g.document && document.currentScript && document.currentScript.src) || 'js/dictionary.js').replace(/dictionary\.js.*$/, 'vi-check.js'); // cùng thư mục với file này (web: js/, add-on: app/js/)
  const loadVi = () => viP || (viP = new Promise(res => { if (!g.document) return res(); const sc = document.createElement('script'); sc.src = viSrc; sc.onload = sc.onerror = res; document.head.appendChild(sc); }));
  if (g.document) setTimeout(() => (g.requestIdleCallback || setTimeout)(loadVi), 3000);
  const rare = () => { if (!g.VI_RARE) { loadVi(); return new Map(); } return RARE || (RARE = new Map(String(g.VI_RARE || '').split('|').filter(Boolean).map(x => { const [k, v] = x.split(':'); return [k, new Set((v || '').split(','))]; }))); };
  const suspicious = term => { const ws = term.toLowerCase().split(/\s+/); if (ws.length < 2) return false; return ws.some((w, i) => { const c = rare().get(w); return c && !c.has(ws[i - 1]) && !c.has(ws[i + 1]); }); };
  const cleanTerms = terms => { const all = [...new Set(terms.map(fixVi))], ok = all.filter(x => !suspicious(x)); return ok.length ? ok : all; };

  async function fromGoogle(word) {
    const d = await fetchJSON(`${GTX_DICT()}&dt=t&dt=bd&dt=md&dt=ex&dt=ss&q=${encodeURIComponent(word)}`, 4000);
    if (!d) return null;
    const vi = fixVi((d.sentences || []).map(s => s.trans || '').join('').trim());
    const senses = (d.dict || []).map(x => ({ pos: x.pos, terms: cleanTerms(x.terms || []).slice(0, 6) }));
    const exById = {};
    ((d.examples && d.examples.example) || []).forEach(e => { exById[e.definition_id] = e.text.replace(/<\/?b>/g, ''); });
    const cleanDef = s => String(s || '').trim().replace(/^[0-9a-z]\.\s+/i, '');
    const defs = (d.definitions || []).map(x => ({
      pos: x.pos,
      defs: (x.entry || []).flatMap(e => {
        const list = [];
        if (e.gloss) list.push({ def: cleanDef(e.gloss), ex: e.example || exById[e.definition_id] || '' });
        if (Array.isArray(e.subentries)) {
          e.subentries.forEach(sub => {
            if (sub.gloss) list.push({ def: cleanDef(sub.gloss), ex: sub.example || exById[sub.definition_id] || '' });
          });
        }
        return list;
      }).filter(d => d.def && d.def.length > 3).slice(0, 4),
    }));
    const syn = [...new Set((d.synsets || []).flatMap(s => (s.entry || []).flatMap(e => e.synonym || [])))].slice(0, 8);
    const base = (d.dict && d.dict[0] && d.dict[0].base_form) || (d.definitions && d.definitions[0] && d.definitions[0].base_form) || '';
    return { vi, senses, defs, syn, base };
  }

  // Nguồn dự phòng cho từ hiếm/chuyên ngành: định nghĩa Wiktionary (hơn 8 triệu mục) → WordNet (Princeton, qua Datamuse)
  const POS_EN = { Noun: 'noun', Verb: 'verb', Adjective: 'adjective', Adverb: 'adverb', 'Proper noun': 'noun', Preposition: 'preposition', Conjunction: 'conjunction', Pronoun: 'pronoun', Interjection: 'interjection', n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb' };
  async function rareDefs(word) {
    const strip = h => String(h || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    const wk = (await wikiHas(word)) ? await fetchJSON(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word)}`, 3500) : null;
    const en = wk && (wk.en || wk[Object.keys(wk).find(k => k === 'en')]);
    if (Array.isArray(en) && en.length) {
      const meanings = en.slice(0, 4).map(m => ({ pos: POS_EN[m.partOfSpeech] || String(m.partOfSpeech || '').toLowerCase(), defs: (m.definitions || []).map(d => ({ def: strip(d.definition), ex: strip((d.examples || [])[0] || '') })).filter(d => d.def).slice(0, 3) })).filter(m => m.defs.length);
      if (meanings.length) return { ipa: '', ipaUS: '', audio: '', audioUS: '', meanings, syn: [], src: 'Wiktionary' };
    }
    const wn = await dm(`words?sp=${encodeURIComponent(word)}&md=dp&max=1`, { ms: 3000 });
    const row = Array.isArray(wn) && wn[0] && wn[0].word === word.toLowerCase() ? wn[0] : null;
    if (row && row.defs && row.defs.length) {
      const by = {}; row.defs.forEach(x => { const [p2, d] = x.split('\t'); (by[POS_EN[p2] || p2] = by[POS_EN[p2] || p2] || []).push({ def: d, ex: '' }); });
      return { ipa: '', ipaUS: '', audio: '', audioUS: '', meanings: Object.entries(by).map(([pos, defs]) => ({ pos, defs: defs.slice(0, 3) })), syn: [], src: 'WordNet' };
    }
    return null;
  }

  async function fromFreeDict(word) {
    if (isPhrase(word)) return null;
    const data = await fetchJSON(dapiURL(word), 3500);
    if (!Array.isArray(data) || !data.length) return null;
    const out = { ipa: '', ipaUS: '', audio: '', audioUS: '', meanings: [], syn: [] };
    for (const entry of data) {
      for (const p of entry.phonetics || []) {
        const a = p.audio || '';
        if (/-uk\.mp3$/.test(a) && !out.audio) { out.audio = a; if (p.text) out.ipa = p.text; }
        else if (/-us\.mp3$/.test(a) && !out.audioUS) { out.audioUS = a; if (p.text) out.ipaUS = p.text; }
      }
      if (!out.ipa) out.ipa = entry.phonetic || (entry.phonetics || []).map(p => p.text).find(Boolean) || '';
      for (const m of entry.meanings || []) {
        out.meanings.push({
          pos: m.partOfSpeech,
          defs: (m.definitions || []).slice(0, 3).map(d => ({ def: d.definition, ex: d.example || '' })),
        });
        out.syn.push(...(m.synonyms || []));
      }
    }
    if (!out.audio) out.audio = out.audioUS;
    out.syn = [...new Set(out.syn)].slice(0, 6);
    return out;
  }

  // Ngôn ngữ bản dịch câu ví dụ song ngữ: vi khi người dùng xem nghĩa tiếng Việt, ngược lại theo ngôn ngữ người học (ar, ja…) – không bao giờ lẫn tiếng Việt
  const sentLang = () => (wantVi() ? 'vi' : (g.I18N.learnLang && g.I18N.learnLang()) || 'en');
  const TATO = { vi: 'vie', es: 'spa', pt: 'por', fr: 'fra', de: 'deu', id: 'ind', th: 'tha', zh: 'cmn', ja: 'jpn', ko: 'kor', hi: 'hin', ar: 'ara', ru: 'rus', tr: 'tur' };
  // Câu song ngữ đã lưu (cache/persist theo từ) có thể theo ngôn ngữ khác → chỉ giữ câu đúng ngôn ngữ hiện tại (bản cũ không có .l = tiếng Việt)
  const sentsOk = (list, L) => (list || []).filter(s => s && (s.l || 'vi') === L && (L === 'vi' || !VI_DIA.test(s.vi || '')));
  // Câu ví dụ song ngữ từ Tatoeba (ưu tiên câu dài vừa phải, giống văn phong IELTS hơn); trường .vi = bản dịch theo ngôn ngữ .l
  async function sentences(word, limit = 4, L = sentLang()) {
    const tl = TATO[L];
    const d = await fetchJSON(`https://api.tatoeba.org/unstable/sentences?lang=eng&q=${encodeURIComponent(word)}${tl ? `&trans:lang=${tl}` : ''}&sort=relevance&limit=20&showtrans=${tl ? 'matching' : 'none'}`, 3500);
    if (!d || !Array.isArray(d.data)) return [];
    return d.data
      .map(x => ({ en: x.text, vi: tl ? ((x.translations || []).flat().find(t => t && t.lang === tl) || {}).text || '' : '', l: L }))
      .filter(x => (x.vi || !tl) && x.en.split(' ').length >= 5)
      .sort((a, b) => Math.abs(a.en.length - 70) - Math.abs(b.en.length - 70))
      .slice(0, limit);
  }
  // Bản lưu có câu song ngữ khác ngôn ngữ (đổi ngôn ngữ giao diện) → lấy lại câu theo ngôn ngữ hiện tại, không hiện câu tiếng Việt cho người học ar/ja…
  async function relang(e, word, examples) {
    if (!e || !e.found || !examples) return e;
    const L = sentLang(), list = e.sentences || [], ok = sentsOk(list, L);
    if (ok.length === list.length && (ok.length || e._sl === L)) return e;
    const fresh = ok.length ? ok : await sentences(word, 4, L).catch(() => []);
    return { ...e, sentences: fresh, _sl: L };
  }

  // Phiên âm UK/US từ Wiktionary (khi dictionaryapi.dev thiếu); đổi ɹ → r theo quy ước từ điển Oxford
  // MD5 gọn (chỉ dùng tính đường dẫn file trên upload.wikimedia.org – Wikimedia lưu file theo md5 của tên)
  const md5 = str => {
    const k = [], r = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
    for (let i = 0; i < 64; i++) k[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0;
    const bytes = [...new TextEncoder().encode(str)], len = bytes.length * 8;
    bytes.push(0x80); while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 0; i < 8; i++) bytes.push(i < 4 ? (len >>> (8 * i)) & 255 : 0);
    let [a0, b0, c0, d0] = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
    for (let o = 0; o < bytes.length; o += 64) {
      const M = []; for (let i = 0; i < 16; i++) M[i] = bytes[o + 4 * i] | (bytes[o + 4 * i + 1] << 8) | (bytes[o + 4 * i + 2] << 16) | (bytes[o + 4 * i + 3] << 24);
      let [A, B, C, D] = [a0, b0, c0, d0];
      for (let i = 0; i < 64; i++) {
        let F, gi;
        if (i < 16) { F = (B & C) | (~B & D); gi = i; } else if (i < 32) { F = (D & B) | (~D & C); gi = (5 * i + 1) % 16; } else if (i < 48) { F = B ^ C ^ D; gi = (3 * i + 5) % 16; } else { F = C ^ (B | ~D); gi = (7 * i) % 16; }
        const tmp = D; D = C; C = B; const x = (A + F + k[i] + M[gi]) | 0, sh = r[(i >> 4) * 4 + (i % 4)];
        B = (B + ((x << sh) | (x >>> (32 - sh)))) | 0; A = tmp;
      }
      a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
    }
    return [a0, b0, c0, d0].map(v => [0, 8, 16, 24].map(s2 => ((v >>> s2) & 255).toString(16).padStart(2, '0')).join('')).join('');
  };
  const commonsURL = f => { /* web-only */ const n = f.trim().replace(/ /g, '_'), name = n[0].toUpperCase() + n.slice(1), h = md5(name); return `https://upload.wikimedia.org/wikipedia/commons/${h[0]}/${h.slice(0, 2)}/${encodeURIComponent(name)}`; };
  async function wiktIPA(word) {
    if (!(await wikiHas(word))) return null;
    const d = await fetchJSON(`https://en.wiktionary.org/w/api.php?action=parse&page=${encodeURIComponent(word)}&prop=wikitext&format=json&formatversion=2&origin=*`, 6000);
    const text = d && d.parse && d.parse.wikitext;
    if (!text) return null;
    const en = text.split(/\n==(?!=)/).find(sec => /^English==/.test(sec)) || text;
    // Mỗi dòng phát âm: giọng (UK/US) + từ loại áp dụng ({{q|adjective|adverb}}) + IPA – từ nhiều từ loại có phiên âm khác nhau (overall, record, present…)
    const POSN = /^(noun|verb|adjective|adverb|preposition|conjunction|pronoun|interjection|determiner)s?$/i;
    const fix = x => x.replace(/ɹ/g, 'r').replace(/\./g, '').replace(/[\u032F\u0306\u031A\u0361]/g, ''); // bỏ ký hiệu phiên âm hẹp (ɪ̯…) – kiểu từ điển học tập Oxford/Cambridge
    const entries = [];
    // Hiểu 3 cách ghi của Wiktionary: (1) {{q|adjective}} cùng dòng; (2) dòng cha "* {{a|en|adjective|noun}}" + dòng con "**";
    // (3) tách theo Etymology – từ loại lấy từ các tiêu đề ====Noun==== trong cùng phần nguồn gốc
    const ACC = x => /^(UK|RP|Received Pronunciation|British|England)$/i.test(x) ? 'UK' : /^(US|GA|General American|America)$/i.test(x) ? 'US' : '';
    const posOf = x => { x = x.trim().toLowerCase(); return POSN.test(x) ? x.replace(/s$/, '') : ''; };
    const blocks = en.split(/\n(?====Etymology)/);
    for (const blk of blocks) {
      const blockPos = [...blk.matchAll(/\n====?(Noun|Verb|Adjective|Adverb|Preposition|Conjunction|Pronoun|Interjection|Determiner)====?/g)].map(m => m[1].toLowerCase());
      let parent = null;
      for (const line of blk.split('\n')) {
        const toks = [...line.matchAll(/\{\{(?:a|q|qualifier|i)\|(?:en\|)?([^}]+)\}\}/g)].flatMap(m => m[1].split('|')).concat([...line.matchAll(/\|a=([^|}]*)/g)].flatMap(m => m[1].split(/[,;]/)));
        const m = line.match(/\{\{IPA\|en\|([^}|]+)/);
        if (!m) { if (/^\*\s/.test(line) && toks.length) parent = toks; else if (/^\*\s/.test(line)) parent = null; continue; }
        if (/^\*\s/.test(line)) parent = null; // dòng cấp 1 có IPA → không thuộc dòng cha nào
        const all = toks.concat(/^\*\*/.test(line) && parent ? parent : []);
        const ipa0 = m[1].trim().replace(/<[^>]*>/g, '');
        if (!ipa0.startsWith('/')) continue;
        const accs = [...new Set(all.map(ACC).filter(Boolean))];
        const otherAcc = all.some(x => /^(AU|NZ|CA|Canada|Australia|New Zealand|Scotland|Scottish|Ireland|Irish|India|Indian|South Africa|Northern England|cot-caught|.*dialects.*)$/i.test(x.trim()));
        const acc = accs.length ? accs.join(',') : otherAcc ? 'X' : '';
        let pos = all.map(posOf).filter(Boolean);
        if (!pos.length && /^\*\*/.test(line) && parent && !parent.some(x => ACC(x) || posOf(x))) pos = ['other']; // dòng cha là chú thích lạ (vd. "past of presend")
        if (!pos.length) pos = blockPos;
        entries.push({ acc, pos, ipa: fix(ipa0) });
      }
    }
    // Bản ghi giọng người thật trên Wikimedia Commons ({{audio|en|File.ogg|a=UK}}) – miễn phí, giấy phép mở
    const aud = { UK: '', US: '' };
    for (const m of en.matchAll(/\{\{audio\|en\|([^|}]+\.(?:ogg|oga|mp3|wav|opus))([^}]*)\}\}/gi)) {
      const f = m[1].trim(), a = (m[2].match(/a=([^|}]*)/) || [, ''])[1] + ' ' + f;
      const acc = /\b(UK|RP|British|England|London)\b|en-uk|\(eng\)/i.test(a) ? 'UK' : /\b(US|GA|General American|America)\b|en-us/i.test(a) ? 'US' : '';
      if (acc && !aud[acc] && !EXT) aud[acc] = commonsURL(f); // web-only: đường dẫn trực tiếp (có CORS) → nghe offline; add-on KHÔNG gọi upload.wikimedia.org (giữ danh sách máy chủ ngoài tối thiểu, dùng dictionaryapi/Kokoro/giọng máy)
    }
    if (!entries.length) return null;
    const pick = acc => (entries.find(e => e.acc.split(',').includes(acc) && !e.pos.includes('other')) || entries.find(e => !e.acc && !e.pos.includes('other')) || entries[0]).ipa;
    return { ipa: pick('UK'), ipaUS: pick('US'), entries, audioUK: aud.UK, audioUS: aud.US };
  }

  async function myMemory(text, tl = 'vi', sl = 'en', signal) {
    // Web/app: qua proxy /api/dictlookup?src=mm (bộ đệm biên dùng chung, hết hạn mức → 200 null, không 429 trong console); add-on: gọi thẳng
    const url = EXT ? `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(sl)}|${encodeURIComponent(tl)}` : `${DL}?src=mm&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`;
    const d = await fetchJSON(url, 8000, signal);
    const t = d && d.responseData && d.responseData.translatedText;
    if (!t || /MYMEMORY WARNING|INVALID/i.test(t)) return '';
    return tl === 'vi' ? fixVi(t) : t.trim();
  }

  // Dịch cả câu (dùng cho câu ngữ cảnh)
  // Dự phòng: Translator API có sẵn trong Chrome (dịch trên máy, miễn phí, chạy được offline) – chỉ dùng khi mô hình đã sẵn sàng
  let localTr = null;
  // Cài đặt "Dùng AI trên máy" (mặc định bật) – tắt thì chỉ dùng đường dịch cũ
  const localOk = () => { try { const s = g.App && g.App.state && g.App.state.settings; return !s || s.aiLocal !== false; } catch (e) { return true; } };
  // App gốc: plugin LexAI (ML Kit / Apple Translation) – chỉ gói ngôn ngữ đã có, không tự tải; không có/lỗi → '' (đường cũ)
  async function nativeTr(text, sl, tl) {
    try {
      const C = g.Capacitor, P = C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.LexAI;
      if (!P || !P.translate || !localOk()) return '';
      const r = await Promise.race([P.translate({ text, from: sl, to: tl, allowDownload: false, timeout: 6000 }), new Promise(res => setTimeout(() => res(null), 7000))]);
      return r && !r.unavailable && r.text ? String(r.text).trim() : '';
    } catch (e) { return ''; }
  }
  // Translator API của Chrome có lúc treo mãi (create/translate không bao giờ xong, vd. trang mất tiêu điểm, mô hình kẹt) → luôn có hạn giờ;
  // treo 1 lần = tắt đường này trong phiên để không chặn Google/MyMemory phía sau (bảng "Đang dịch…" từng kẹt mãi, 28/10)
  const DEVICE_MS = 4000;
  let deviceHung = false;
  const devTimed = p => Promise.race([p, new Promise((res, rej) => setTimeout(() => { deviceHung = true; rej(new Error('device-timeout')); }, DEVICE_MS))]);
  async function onDeviceVi(text) {
    try {
      const nv = await nativeTr(text, 'en', 'vi'); if (nv) return fixVi(nv);
      const TR = g.Translator; if (!TR || !localOk() || deviceHung) return '';
      if (!localTr) { if ((await devTimed(TR.availability({ sourceLanguage: 'en', targetLanguage: 'vi' }))) !== 'available') return ''; localTr = await devTimed(TR.create({ sourceLanguage: 'en', targetLanguage: 'vi' })); }
      return fixVi(await devTimed(localTr.translate(text)));
    } catch (e) { if (deviceHung) localTr = null; return ''; }
  }
  // Dịch song song, lấy bản đầu không rỗng; jobs = [[trễ ms, fn(signal)]…] (MyMemory có hạn mức ngày → trễ)
  const TR_MS = 8000, MM_DELAY = 900;
  const raceTr = (jobs, ms = TR_MS, signal) => new Promise(res => {
    const ctrl = new AbortController(), T = []; let left = jobs.length, done = 0;
    const fin = v => { if (!done) { done = 1; T.forEach(clearTimeout); ctrl.abort(); res(v); } };
    if (signal) signal.aborted ? fin('') : signal.addEventListener('abort', () => fin(''), { once: true });
    T.push(setTimeout(fin, ms, ''));
    for (const [wait, fn] of jobs) T.push(setTimeout(() => done || Promise.resolve().then(() => fn(ctrl.signal)).catch(() => '').then(v => ((v = v && String(v).trim()) ? fin(v) : --left || fin(''))), wait));
  });
  const gtxTr = async (text, tl, sl, signal) => { const d = await fetchJSON((tl === 'vi' && sl === 'en' ? GTX : gtxURL(sl, tl, '&dj=1')) + `&dt=t&q=${encodeURIComponent(text)}`, 8000, signal); return (d && (d.sentences || []).map(x => x.trans || '').join('').trim()) || ''; };
  const devReady = () => !!(localTr || onDevice.size) && !deviceHung;
  const trCache = new Map();
  // Dịch sang ngôn ngữ bất kỳ (nghĩa cho người học quốc tế: es, ja, ar…) – có bộ nhớ đệm trong phiên
  // Chrome Translator API (dịch TRÊN MÁY – nhanh, offline, không giới hạn lượt). Chỉ dùng khi gói ngôn ngữ đã có sẵn
  // ('available'), không tự kích hoạt tải mô hình. Không có → trả null để dùng đường dịch cũ.
  const onDevice = new Map();
  async function deviceTranslate(text, tl, sl = 'en') {
    try {
      const nv = await nativeTr(text, sl, tl); if (nv) return nv;
      const T = g.Translator; if (!T || !T.availability || !localOk() || deviceHung) return null;
      const key = sl + '>' + tl;
      if (!onDevice.has(key)) onDevice.set(key, devTimed(T.availability({ sourceLanguage: sl, targetLanguage: tl }).then(a => (a === 'available' ? T.create({ sourceLanguage: sl, targetLanguage: tl }) : null))).catch(() => null));
      const tr = await onDevice.get(key); if (!tr) return null;
      const out = await devTimed(tr.translate(text)); return out && out.trim() ? out.trim() : null;
    } catch (e) { if (deviceHung) onDevice.clear(); return null; }
  }
  async function translateTo(text, tl, sl = 'en', opts = {}) {
    if (!text || !tl || tl === sl) return '';
    const vi = tl === 'vi' && sl === 'en', k = sl + '|' + tl + '|' + text; if (trCache.has(k)) return trCache.get(k);
    const r = await raceTr([[0, () => (vi ? onDeviceVi(text) : deviceTranslate(text, tl, sl))], [devReady() ? 350 : 0, sg => gtxTr(text, tl, sl, sg).then(x => (vi ? fixVi(x) : x))], [MM_DELAY, sg => myMemory(text, tl, sl, sg)]], opts.ms, opts.signal);
    if (r) trCache.set(k, r);
    return r;
  }
  const translateVi = (text, opts) => translateTo(text, 'vi', 'en', opts);
  // Dịch đoạn chưa rõ ngôn ngữ → { text, src, tl, same }: nguồn trùng đích → sang tiếng Anh; EN→EN → same; Google lỗi → hint + dự phòng
  const baseLang = l => String(l || '').toLowerCase().split('-')[0];
  async function translateAuto(text, tl = 'vi', hint = '') {
    text = String(text || '').trim();
    if (!text) return { text: '', src: baseLang(hint), tl };
    const gtx = async (sl, to) => { const d = await fetchJSON(`${gtxURL(sl, to)}&dj=1&dt=t&q=${encodeURIComponent(text)}`); return d ? { t: (d.sentences || []).map(x => x.trans || '').join('').trim(), src: baseLang(d.src) } : null; };
    const fallback = async (to, sl) => (sl && sl !== 'auto' ? (await deviceTranslate(text, to, sl)) || (await myMemory(text, to, sl)) : '');
    const r = await gtx('auto', tl), src = (r && r.src) || baseLang(hint);
    if (src && src === baseLang(tl)) {
      if (src === 'en') return { text: '', src, tl, same: true };
      const r2 = await gtx(src, 'en');
      return { text: (r2 && r2.t) || (await fallback('en', src)) || '', src, tl: 'en' };
    }
    let out = (r && r.t) || (await fallback(tl, src));
    if (out && tl === 'vi') out = fixVi(out);
    return { text: out || '', src: src || '', tl };
  }

  // Ảnh minh họa từ Openverse (kho ảnh Creative Commons): ưu tiên CC0/phạm vi công cộng, sau đó giấy phép cho phép dùng thương mại.
  // Trả về { src, credit, link, license } – luôn hiển thị ghi nguồn theo giấy phép.
  async function freeImage(word) {
    // Qua proxy /api/img (lưu đệm ở biên Cloudflare, dùng chung mọi người dùng) – tránh hết hạn mức ẩn danh của Openverse
    const base = /(^|\.)lexkite\.(com|pages\.dev)$/.test(location.hostname) ? '' : 'https://lexkite.com';
    const r = await fetchJSON(`${base}/api/img?w=${encodeURIComponent(String(word).toLowerCase())}`, 12000); // lượt đầu (chưa có đệm) có thể mất vài giây
    if (!r || r.retry) return null; // mạng chậm / nguồn tạm lỗi → thử lại lần sau
    if (r.none || !/^https:\/\//.test(r.src || '')) return false;
    const via = r.via || 'Openverse';
    // SW add-on không có t() → ghi nguồn trung tính, không lẫn tiếng Việt
    const credit = hasT ? t('“{title}” – {creator} · {license} · qua Openverse', { title: r.title || word, creator: r.creator || t('không rõ tác giả'), license: r.license }).replace('Openverse', via)
      : `“${r.title || word}”${r.creator ? ' – ' + r.creator : ''} · ${r.license || ''} · ${via}`;
    return { src: r.src, link: r.link, license: r.license, credit };
  }
  // Giữ tên cũ cho mã gọi trước đây
  const wikiImage = async word => { const im = await freeImage(word); return im ? im.src : ''; };


  const POS_SHORT_RAW = { noun: 'n', verb: 'v', adjective: 'adj', adverb: 'adv', preposition: 'prep', conjunction: 'conj', pronoun: 'pron', interjection: 'excl',
    'danh từ': 'n', 'động từ': 'v', 'tính từ': 'adj', 'trạng từ': 'adv', 'giới từ': 'prep', 'liên từ': 'conj', 'đại từ': 'pron', 'thán từ': 'excl' };
  const POS_SHORT = Object.fromEntries(Object.entries(POS_SHORT_RAW).map(([k, v]) => [k.normalize('NFC'), v]));

  // ---------- Bộ nhớ đệm bền (giữ kết quả tra qua các lần mở trang / khởi động lại add-on) ----------
  const DV = 7; // 7: bù định nghĩa từ loại Oxford thiếu (action – động từ). 6: nguồn ảnh minh họa mới (Wikipedia trước, Openverse lọc chặt) → bản tra cũ có ảnh lệch nghĩa tự tra lại
  const persist = {
    // _v: phiên bản dữ liệu tra từ – tăng khi đổi cách xử lý (vd. phiên âm theo từ loại) để kết quả cũ trên máy tự tra lại
    async get(w) { try { const x = g.Core ? await g.Core.Store.get('dc2:' + w, null) : null; return x && x._v === DV && (x._ml || 'vi') === (wantVi() ? 'vi' : 'en') ? fixDeep(x) : null; } catch (e) { return null; } },
    async set(w, e) {
      try {
        if (!g.Core) return;
        await g.Core.Store.set('dc2:' + w, { ...e, _t: Date.now(), _v: DV, _ml: wantVi() ? 'vi' : 'en' });
        const idx = (await g.Core.Store.get('dcIndex', [])).filter(x => x !== w);
        idx.push(w);
        while (idx.length > 150) { const old = idx.shift(); if (g.Core.Store.remove) await g.Core.Store.remove('dc2:' + old); }
        await g.Core.Store.set('dcIndex', idx);
      } catch (e) { /* hết dung lượng: bỏ qua */ }
    },
  };
  const FRESH = 14 * 86400000;
  // Mục kho: Lex (mảnh + IndexedDB, went→go) → dự phòng INDEX. lex.js ngoài khung app: nạp lúc rảnh (add-on SW importScripts)
  let lexP = null;
  const needLex = () => (g.Lex ? Promise.resolve(g.Lex) : lexP || (lexP = !g.document ? Promise.resolve(null) : new Promise(res => { const sc = document.createElement('script'); sc.src = viSrc.replace(/vi-check\.js$/, 'lex.js'); sc.onload = sc.onerror = () => res(g.Lex || null); document.head.appendChild(sc); })));
  if (g.document) setTimeout(() => (g.requestIdleCallback || setTimeout)(() => needLex().then(L => L && L.ready()).catch(() => {})), 800); // + mục lục ~2 KB
  async function localOf(word) {
    if (!g.Lex) { const hit = g.IELTS_DATA && g.IELTS_DATA.INDEX[word]; if (hit) return { local: hit }; await Promise.race([needLex(), new Promise(r => setTimeout(r, 3000))]); } // INDEX = mảnh (cùng mục)
    if (g.Lex) {
      let r = await g.Lex.get(word).catch(() => null);
      // chưa có mảnh (web/ chạy thẳng, chưa từng online) → nạp đủ INDEX rồi tra lại
      if (!r && g.Lex.version() === 'local' && g.App && g.App.need && !g.App.loaded('words')) { await g.App.need('words', 'tsl').catch(() => {}); r = await g.Lex.get(word).catch(() => null); }
      return r ? { local: r.entry, from: r.via === 'exact' || r.via === 'fold' ? '' : (r.from || word), au: r.au } : { local: null }; }
    return { local: (g.IELTS_DATA && g.IELTS_DATA.INDEX[word]) || null };
  }
  // bản lưu cũ + kho mới → trường của kho theo kho hiện hành
  const LOCAL_F = ['ipa', 'pos', 'vi', 'def', 'ex', 'col', 'syn', 'level', 'emoji', 'topic'];
  const overlay = (e, local) => { if (!e || !local) return e; const o = { ...e }; for (const f of LOCAL_F) if (local[f] != null && local[f] !== '' && !(Array.isArray(local[f]) && !local[f].length)) o[f] = local[f]; o.ipaUS = local.ipaUS || (local.ipa ? '' : o.ipaUS); return o; };

  // bản lưu cũ mang chữ khác mục gốc → bỏ
  const own = (e, local, from) => (e && from && local && String(e.word).toLowerCase() !== String(local.word).toLowerCase() ? null : e);

  // Giữ chữ Latin có dấu (café, naïve)
  const normWord = raw => String(raw || '').normalize('NFC').trim().toLowerCase().replace(/[’]/g, "'").replace(/[×÷]/g, '').replace(/[^a-z\u00c0-\u024f\s'-]/g, '').replace(/\s+/g, ' ').trim();

  // Phiên âm đúng từ loại chính của mục từ (vd. overall tính từ /ˌəʊvəˈrɔːl/ ≠ danh từ /ˈəʊvərɔːl/)
  const POS_FULL = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', 'danh từ': 'noun', 'động từ': 'verb', 'tính từ': 'adjective', 'trạng từ': 'adverb' };
  const ipaFor = (wk, posRaw, acc) => {
    if (!wk) return ''; if (!wk.entries) return acc === 'US' ? wk.ipaUS : wk.ipa;
    const pos = POS_FULL[posRaw] || posRaw || '';
    let E = wk.entries.filter(e => !e.pos.includes('other') && e.acc !== 'X'); if (!E.length) E = wk.entries;
    const hasAcc = e => e.acc.split(',').includes(acc), exact = e => pos && e.pos.includes(pos);
    let C = E.filter(exact); if (!C.length) C = E.filter(e => !e.pos.length); if (!C.length) C = E;
    // Không ghi rõ từ loại (vd. project, object): danh/tính từ nhấn âm đầu, động từ nhấn âm sau – quy tắc trọng âm của từ đồng hình
    if (C.some(e => e.pos.length !== 1) && /^(noun|verb|adjective)$/.test(pos)) { const ini = e => /^\/ˈ/.test(e.ipa), S = C.filter(e => (pos === 'verb' ? !ini(e) && /ˈ/.test(e.ipa) : ini(e))); if (S.length) C = S; }
    return (C.find(hasAcc) || C.find(e => !e.acc) || C[0]).ipa;
  };
  // Nghĩa theo từ loại: dữ liệu từ điển Google đôi khi sai (vd. complete động từ = "không chê được").
  // Từ có trong kho Lexkite → nghĩa biên soạn đứng đầu đúng từ loại; Google chỉ 1 nghĩa trái với kho → bỏ nghĩa đó.
  const POS_SENSE = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', 'danh từ': 'noun', 'động từ': 'verb', 'tính từ': 'adjective', 'trạng từ': 'adverb' };
  function fixSenses(senses, local) {
    if (!local || !local.vi || !local.pos) return senses;
    const lp = POS_SENSE[String(local.pos).toLowerCase()]; if (!lp) return senses;
    const mine = local.vi.split(/[,;]\s*/).map(x => x.replace(/\(.*?\)/g, '').trim()).filter(Boolean);
    const out = senses.map(x => ({ ...x, terms: x.terms.slice() })), hit = out.find(x => (POS_SENSE[String(x.pos).toLowerCase()] || String(x.pos).toLowerCase()) === lp);
    if (!hit) return [{ pos: lp, terms: mine }, ...out];
    const agree = hit.terms.some(term => mine.some(m => term.includes(m) || m.includes(term)));
    hit.terms = hit.terms.length <= 1 && !agree ? mine : [...new Set([...mine, ...hit.terms])].slice(0, 6);
    return out;
  }
  // Từ loại PHỤ của kho (mục mở rộng đa từ loại, local.more – docs/LEXICON.md §Mở rộng 20k): nghĩa biên soạn vào ĐÚNG khối từ loại, sau từ loại chính
  const moreOf = local => (local && Array.isArray(local.more) ? local.more.filter(m => m && m.pos && (m.vi || m.def)) : []);
  // IPA theo dạng từ + tên đơn vị: lex.js (ngoài khung app). Chưa nạp → '' (thà thiếu còn hơn IPA số ít cho số nhiều)
  const inflectIpa = (ipa, b, w) => (g.Lex && g.Lex.inflectIpa ? g.Lex.inflectIpa(ipa, b, w) : b === w ? ipa : '');
  const unUnit = (vi, w) => (g.Lex && g.Lex.unUnit ? g.Lex.unUnit(vi, w) : vi);
  // Mục mang chữ gốc (box) dùng cho dạng khác (boxes)
  const asForm = (e, word) => { if (!e || !e.word || !word || normWord(e.word) === normWord(word)) return e; const b = normWord(e.word), w = normWord(word); return { ...e, word, ipa: inflectIpa(e.ipa, b, w), ipaUS: inflectIpa(e.ipaUS, b, w), audio: '', audioUS: '' }; };
  function build(word, local, gg, fd, wk, img, sents) {
    if (gg && local) gg = { ...gg, senses: fixSenses(gg.senses, local) };
    if (gg) for (const m of moreOf(local)) { const lp = POS_SENSE[m.pos], had = gg.senses.some(x => (POS_SENSE[String(x.pos).toLowerCase()] || String(x.pos).toLowerCase()) === lp), s2 = fixSenses(gg.senses, m);
      gg = { ...gg, senses: had || s2[0].pos !== lp ? s2 : [...s2.slice(1), s2[0]] }; }
    const gFirst = gg && gg.defs[0] && gg.defs[0].defs[0];
    const fFirst = fd && fd.meanings[0];
    const anyEx = (gg && gg.defs.flatMap(m => m.defs).find(d => d.ex)) || (fd && fd.meanings.flatMap(m => m.defs).find(d => d.ex));
    const senseVi = gg && gg.senses.length ? gg.senses.map(s => s.terms.slice(0, 3).join(', ')).join('; ') : '';
    const posRaw = ((gg && gg.senses[0] && gg.senses[0].pos) || (gg && gg.defs[0] && gg.defs[0].pos) || (fFirst && fFirst.pos) || '').normalize('NFC').toLowerCase();
    let oxford = gg ? gg.defs.slice() : [];
    // Từ loại Google có nghĩa Việt nhưng thiếu định nghĩa Anh (action: động từ) → lấy từ dictionaryapi.dev
    if (fd && fd.meanings && oxford.length && gg) {
      const key = p => { p = String(p || '').normalize('NFC').toLowerCase(); return POS_SHORT[p] || p; }
      const have = new Set(oxford.map(m => key(m.pos))), want = new Set((gg.senses || []).map(x => key(x.pos)));
      fd.meanings.forEach(m => { const k = key(m.pos), defs = (m.defs || []).filter(d => d.def); if (want.has(k) && !have.has(k) && defs.length) { have.add(k); oxford.push({ pos: m.pos, defs: defs.slice(0, 3) }); } });
    }
    if (local && local.def) {
      const lp = POS_FULL[String(local.pos).toLowerCase()] || local.pos || 'noun';
      const curDef = { def: local.def, ex: local.ex || '' };
      const hit = oxford.find(m => (POS_FULL[String(m.pos).toLowerCase()] || m.pos) === lp);
      if (hit) {
        hit.defs = [curDef, ...hit.defs.filter(d => d.def !== local.def && !local.def.includes(d.def))].slice(0, 3);
      } else {
        oxford = [{ pos: lp, defs: [curDef] }, ...oxford];
      }
    }
    for (const m of moreOf(local)) { if (!m.def) continue;
      const lp = POS_FULL[m.pos] || m.pos, curDef = { def: m.def, ex: m.ex || '' }, hit = oxford.find(x => (POS_FULL[String(x.pos).toLowerCase()] || x.pos) === lp);
      if (hit) hit.defs = [curDef, ...hit.defs.filter(d => d.def !== m.def && !m.def.includes(d.def))].slice(0, 3); else oxford.push({ pos: lp, defs: [curDef] }); }
    return {
      word,
      found: true,
      ipa: (local && local.ipa) || ipaFor(wk, (local && local.pos) || posRaw, 'UK') || (fd && fd.ipa) || '',
      ipaUS: (local && local.ipa) ? (local.ipaUS || '') : (ipaFor(wk, posRaw, 'US') || (fd && fd.ipaUS) || ''), // kho có IPA → US cũng theo kho (trống = như UK)
      audio: (fd && fd.audio) || (wk && wk.audioUK) || '',
      audioUS: (fd && fd.audioUS) || (wk && wk.audioUS) || '',
      pos: (local && local.pos) || POS_SHORT[posRaw] || posRaw,
      vi: (local && local.vi) || (gg && gg.vi && gg.vi.toLowerCase() !== word ? unUnit(gg.vi, word) : '') || senseVi || '',
      def: (local && local.def) || (gFirst && gFirst.def) || (fFirst && fFirst.defs[0] && fFirst.defs[0].def) || '',
      ex: (local && local.ex) || (anyEx && anyEx.ex) || (sents && sents[0] && sents[0].en) || '',
      col: local ? (typeof ColX !== 'undefined' ? ColX.of(local) : local.col || []) : [],
      syn: (local && local.syn && local.syn.length ? local.syn : (gg && gg.syn.length ? gg.syn : (fd ? fd.syn : []))),
      level: (local && local.level) || '',
      emoji: (local && local.emoji) || '',
      topic: (local && local.topic) || 'mine',
      image: (img && img.src) || '',
      imageCredit: img ? { text: img.credit, link: img.link || '' } : null,
      senses: gg ? gg.senses : [],
      oxford,
      meanings: fd ? fd.meanings : [],
      sentences: sents || [],
    };
  }

  /* Tra nhanh (~0,2–0,5 giây): nghĩa, phiên âm, định nghĩa – để hiện ngay; chi tiết bổ sung sau bằng lookup(). */
  const quickCache = new Map();
  async function quick(raw) {
    const word = normWord(raw);
    if (!word) return null;
    if (cache.has(word)) return cache.get(word);
    if (quickCache.has(word)) return quickCache.get(word);
    const { local, from } = await localOf(word);
    const saved = own(await persist.get(word), local, from);
    if (saved && Date.now() - saved._t < FRESH) { const s2 = overlay(saved, local); cache.set(word, s2); return s2; }
    // có trong kho → hiện ngay, không chờ mạng
    if (local) { const e = { ...build(from ? local.word : word, local, null, null, null, '', []), partial: true, from }; quickCache.set(word, e); return e; }
    const [gg, wk] = await Promise.all([fromGoogle(word), wiktIPA(word)]);
    const hasGoogle = gg && (gg.senses.length || gg.defs.length);
    if (!local && !hasGoogle) return null;
    const e = { ...build(word, local, gg, null, wk, '', []), partial: true };
    quickCache.set(word, e);
    return e;
  }

  /* Tra đầy đủ: thêm âm thanh, hình ảnh, câu song ngữ, định nghĩa bổ sung. */
  async function lookup(raw, { image = true, examples = true } = {}) {
    const word = normWord(raw);
    if (!word) return null;
    { const hit = cache.get(word); if (hit && !hit.partial && (hit.image || !image || hit._imgTry)) { const h2 = await relang(hit, word, examples); if (h2 !== hit) cache.set(word, h2); return h2; } } // bản thiếu ảnh do lỗi mạng (_imgTry 0) → thử lại
    const { local, from } = await localOf(word);
    const saved = overlay(own(await persist.get(word), local, from), local);
    if (saved && Date.now() - saved._t < FRESH) {
      // Bản lưu thiếu ảnh (lần tra trước mạng/Openverse chậm) → thử lấy lại ảnh, tối đa 6 giờ/lần, không tra lại cả từ
      if (image && !saved.image && /^n|danh/.test(saved.pos || 'n') && Date.now() - (saved._imgTry || 0) > 6 * 3600e3) {
        const im = await freeImage(word).catch(() => null);
        saved._imgTry = im === null ? 0 : Date.now(); // lỗi mạng → thử lại lần sau; không có ảnh → 6 giờ
        if (im && im.src) { saved.image = im.src; saved.imageCredit = { text: im.credit, link: im.link }; }
        persist.set(word, saved);
      }
      const s2 = await relang(saved, word, examples); cache.set(word, s2); return s2;
    }

    let [gg, fd, wk, img, sents] = await Promise.all([
      fromGoogle(word),
      fromFreeDict(word),
      wiktIPA(word),
      image ? freeImage(word) : null,
      examples ? sentences(word) : [],
    ]);
    const base = gg && gg.base && gg.base !== word ? gg.base : '';
    if (image && !img && base) { const ib = await freeImage(base).catch(() => null); if (ib || img === null) img = ib; } // actions → ảnh của action
    if (base && (!fd || (!wk && !(local && local.ipa)))) {
      const [fb, wb] = await Promise.all([fd ? fd : fromFreeDict(base), wk ? wk : wiktIPA(base)]);
      if (fb && !fd) fb.ipa = inflectIpa(fb.ipa, base, word), fb.ipaUS = inflectIpa(fb.ipaUS, base, word), fb.audio = fb.audioUS = '';
      fd = fb; wk = wk || !wb ? wb : { ...wb, ipa: inflectIpa(wb.ipa, base, word), ipaUS: inflectIpa(wb.ipaUS, base, word), audioUK: '', audioUS: '', entries: wb.entries && wb.entries.map(e => ({ ...e, ipa: inflectIpa(e.ipa, base, word) })) };
    }
    const hasGoogle = gg && (gg.senses.length || gg.defs.length);
    // Google không có định nghĩa Anh nào (give up) → Wiktionary/WordNet
    if (hasGoogle && !fd && !gg.defs.length && !(local && local.def)) { const rd = await rareDefs(word).catch(() => null); if (rd) fd = { ...rd, ipa: '', ipaUS: '' }; }
    if (!local && !fd && !hasGoogle) {
      // Từ hiếm / chuyên ngành: lấy định nghĩa từ Wiktionary hoặc WordNet, nghĩa tiếng Việt từ bản dịch
      fd = await rareDefs(word);
      if (!fd) return { word, found: false, vi: (gg && gg.vi !== word && gg.vi) || await myMemory(word) };
      if (wk) { fd.ipa = wk.ipa || ''; fd.ipaUS = wk.ipaUS || ''; }
    }
    // Thiếu câu song ngữ → dịch các câu ví dụ Oxford sang ngôn ngữ bản dịch (vi hoặc ngôn ngữ người học; người học tiếng Anh thuần: chỉ câu Anh)
    const SL = sentLang();
    if (examples && sents.length < 2 && gg && SL !== 'en') {
      const exs = gg.defs.flatMap(m => m.defs).map(d => d.ex).filter(Boolean).filter(x => !VI_DIA.test(x) && !sents.some(s => s.en === x)).slice(0, 3 - sents.length);
      if (exs.length) {
        const tr = (await (SL === 'vi' ? translateVi(exs.join('\n')) : translateTo(exs.join('\n'), SL)).catch(() => '') || '').split('\n');
        exs.forEach((en, i) => { const v = (tr[i] || '').trim(); if (v && (SL === 'vi' || !VI_DIA.test(v))) sents.push({ en: en[0].toUpperCase() + en.slice(1), vi: v.replace(/^./, c => c.toUpperCase()), auto: true, l: SL }); });
      }
    }
    const entry = build(from ? local.word : word, local, gg, fd, wk, img, sents);
    if (from) entry.from = from; // went → go
    if (examples) entry._sl = SL; // câu song ngữ đã lấy theo ngôn ngữ này (rỗng = Tatoeba không có)
    if (entry.image && !/^n|danh/.test(entry.pos || '')) { entry.image = ''; entry.imageCredit = null; }
    if (image && !entry.image) entry._imgTry = img === null ? 0 : Date.now(); // ảnh lỗi/chậm → bản lưu sẽ thử lại ở lần tra sau
    cache.set(word, entry);
    if (image && examples) persist.set(word, { ...entry, meanings: entry.oxford.length ? [] : entry.meanings.slice(0, 2) });
    return entry;
  }

  // Phiên âm dự phòng cho từ ghép không có trong từ điển (vd. fairtrade = fair + trade):
  // tách tại mọi vị trí, tra IPA 2 phần, ghép lại với trọng âm chính ở phần đầu, trọng âm phụ ở phần sau
  async function ipaGuess(word) {
    word = String(word || '').toLowerCase().trim();
    const full = await lookup(word, { image: false, examples: false }).catch(() => null);
    if (full && full.ipa) return { ipa: full.ipa, ipaUS: full.ipaUS || '', guess: false };
    if (!/^[a-z]{6,}$/.test(word)) return null;
    const strip = x => String(x || '').replace(/^\/|\/$/g, '').trim();
    // Ưu tiên cách tách cân đối (note|book trước not|ebook)
    const cuts = []; for (let i = 3; i <= word.length - 3; i++) cuts.push(i);
    cuts.sort((x, y) => Math.min(y, word.length - y) - Math.min(x, word.length - x));
    for (const i of cuts.slice(0, 4)) {
      const a = word.slice(0, i), b = word.slice(i);
      const [ia, ib] = await Promise.all([wiktIPA(a), wiktIPA(b)]);
      if (ia && ia.ipa && ib && ib.ipa) {
        const join = (x, y) => { x = strip(x); y = strip(y).replace(/^ˈ/, '').replace(/ˈ/g, 'ˌ'); return '/' + (x.startsWith('ˈ') ? x : 'ˈ' + x) + 'ˌ' + y.replace(/^ˌ/, '') + '/'; };
        return { ipa: join(ia.ipa, ib.ipa), ipaUS: join(ia.ipaUS || ia.ipa, ib.ipaUS || ib.ipa), guess: true, parts: [a, b] };
      }
    }
    return null;
  }
  const quickL = async (...a) => forLang(await quick(...a)), lookupL = async (...a) => forLang(await lookup(...a));
  g.Dict = { asForm, unUnit, dm, dapiURL, buildEntry: build, gtxURL, translateTo, translateAuto, myMemory, ipaGuess, lookup: lookupL, quick: quickL, forLang, translateVi, wikiImage, freeImage, sentences, normWord, fixVi, fixDeep };
})(typeof self !== 'undefined' ? self : this);
