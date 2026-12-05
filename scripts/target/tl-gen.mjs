// Bảng SINH nội dung theo ngôn ngữ đích (tl) – MỘT nguồn cho scripts/target/gen.mjs (không nhánh `if (tl)` trong code sinh).
// Thêm ngôn ngữ đích = thêm 1 dòng ở đây + seed soát tay + dòng TL_RULES (lib.mjs) + dòng tl-voices.json. Spec: docs/specs/target-language.md, docs/specs/spanish-course.md §2–§8.
// Mỗi dòng: variant (khớp seed.variant), source (thứ hạng tần suất – CC BY-SA, chỉ dùng thứ hạng), one = từ 1 chữ cái hợp lệ, lang (tên cho lời nhắc),
// ipa (quy ước IPA cho người soạn – IPA ship cuối cùng do espeak-ng sinh ở scripts/target/tl_ipa_fill.py khi bảng tl-voices.json có mã espeak),
// extra (trường thêm người soạn phải trả), audit (tiêu chí loại thêm cho giám khảo), lt (mã LanguageTool; có = cổng §5.1 bắt buộc), kaikki (tên ngôn ngữ trên kaikki.org cho wikt-check.mjs).
const FW = (code, file) => ({ name: `FrequencyWords (hermitdave) – OpenSubtitles 2018 ${file}`, url: `https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/${code}/${file}.txt`, license: 'CC BY-SA 4.0 (dữ liệu) – chỉ dùng thứ hạng để chọn từ; ghi công trong spec' });

// Danh sách từ JLPT N5–N1 (open-anki-jlpt-decks, MIT; gốc danh sách của Jonathan Waller – tanos.co.uk, CC BY) – cột expression,reading,meaning,tags
const JLPT = { name: 'open-anki-jlpt-decks (jamsinclair) – danh sách từ JLPT N5–N1 của Jonathan Waller (tanos.co.uk)', url: 'https://raw.githubusercontent.com/jamsinclair/open-anki-jlpt-decks/main/src/', license: 'MIT (bộ thẻ) / CC BY (danh sách tanos) – ghi công trong spec' };
export const csvRows = txt => { const out = []; let row = [], f = '', q = false;
  for (let i = 0; i < txt.length; i++) { const c = txt[i];
    if (q) { if (c === '"' && txt[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n') { row.push(f); out.push(row); row = []; f = ''; } else if (c !== '\r') f += c; }
  if (f || row.length) { row.push(f); out.push(row); } return out; };
/** [{ form, rank, hint: { form, kana, jlpt, en } }] – N5 trước, giữ thứ tự tệp; trùng chữ giữa các cấp → giữ cấp thấp hơn (gặp trước). */
export async function jlptCands(get = u => fetch(u).then(r => { if (!r.ok) throw new Error('JLPT ' + r.status + ' ' + u); return r.text(); })) {
  const out = [], seen = new Set();
  for (const n of [5, 4, 3, 2, 1]) for (const [expr, kana, en] of csvRows(await get(JLPT.url + 'n' + n + '.csv')).slice(1)) {
    const form = String(expr || '').trim(), k = String(kana || '').split(/[、,;／/\s]+/)[0].trim(); // nhiều cách đọc → cách đầu (phổ biến nhất trong danh sách)
    if (!form || seen.has(form) || !/^\p{L}+$/u.test(form)) continue; seen.add(form);
    out.push({ form, rank: out.length + 1, hint: { form, kana: k || form, jlpt: n, en: String(en || '').trim() } });
  }
  return out;
}
// Danh sách 5 800 từ cơ bản tiếng Hàn (Wiktionary ko, phụ lục 자주 쓰이는 한국어 낱말 5800 – lấy từ 국립국어원 한국어 학습용 어휘 목록), theo tần suất giảm dần;
// đã là mục từ (động/tính từ dạng …다) → ứng viên đứng TRƯỚC FrequencyWords (phụ đề tách theo 어절, quy lemma kém: run 12×300 bỏ sót 오다/먹다/집/학교).
const KO_BASIC = { name: 'Wiktionary (ko) – 부록:자주 쓰이는 한국어 낱말 5800 (국립국어원 한국어 학습용 어휘) + FrequencyWords ko_full', url: 'https://ko.wiktionary.org/w/index.php?title=' + encodeURIComponent('부록:자주_쓰이는_한국어_낱말_5800') + '&action=raw', license: 'CC BY-SA 4.0 (Wiktionary) – chỉ dùng danh sách/thứ hạng để chọn từ; ghi công trong spec' };
/** [{ form, rank, lemma? }] – 5 800 từ cơ bản trước (lemma: true → gen.mjs không bóc tiểu từ/không tra kaikki), rồi FrequencyWords ko_full; trùng chữ → giữ lần đầu. */
// ko.wiktionary hay trả 429 cho IP runner dùng chung (check (ko) đỏ #3063, #3128) → chờ theo Retry-After (hoặc giãn dần) rồi thử lại; hết lượt vẫn ném lỗi.
export async function fetchRetry(u, { fetchFn = fetch, wait = ms => new Promise(r => setTimeout(r, ms)), tries = 6 } = {}) {
  for (let i = 1; ; i++) {
    const r = await fetchFn(u, { headers: { 'user-agent': 'LexKiteContentCheck/1.0 (https://lexkite.com)' } });
    if (r.ok) return r.text();
    if (i >= tries || (r.status !== 429 && r.status < 500)) throw new Error('ko cands ' + r.status + ' ' + u);
    const after = Number(r.headers?.get('retry-after'));
    await wait(after > 0 ? Math.min(after, 120) * 1000 : Math.min(5000 * 2 ** (i - 1), 60000));
  }
}
export async function koCands(get = u => fetchRetry(u)) {
  const out = [], seen = new Set(), push = (form, lemma) => { if (!form || seen.has(form)) return; seen.add(form); out.push({ form, rank: out.length + 1, ...(lemma ? { lemma: true } : {}) }); };
  for (const m of (await get(KO_BASIC.url)).matchAll(/^:\s*\[\[([^\]|#]+)/gm)) push(m[1].trim(), true);
  for (const l of (await get(FW('ko', 'ko_full').url)).split('\n')) push(l.split(' ')[0].trim(), false);
  return out;
}
export const TL_GEN = {
  // german-course.md: tiếng Đức chuẩn (Hochdeutsch); danh từ viết hoa + giống m/f/n + số nhiều
  de: {
    variant: 'de-DE', lang: 'standard German (Hochdeutsch, Germany, neutral register)', short: 'German', exLevel: 'A1–A2 (B1 only if the word itself is B1+)', level: 'A1–B2 (Goethe-Zertifikat)', source: FW('de', 'de_50k'), kaikki: 'German', cap: true, mass: ['Milch', 'Butter', 'Obst', 'Hunger', 'Durst', 'Glück'], /* không đếm được: số nhiều = chính từ đó (spec), dù Wiktionary liệt kê dạng hiếm */ lt: 'de-DE', one: /^$/,
    ipa: 'standard German IPA without slashes (final-obstruent devoicing, ç/x, ʁ or r, ɐ for final -er, ə, vowel length ː, stress mark ˈ before the stressed syllable)',
    extra: ', "plural": nominative plural ONLY for nouns (same as word if uncountable or invariable, e.g. "Milch", "Computer"); nouns are capitalised; "gender" is m|f|n (der/die/das)',
    audit: 'IPA not standard German; noun not capitalised; gender or plural wrong; example uses Austrian/Swiss-only words, wrong case or verb position, or is unnatural',
    rules: 'Use ONLY standard German of Germany. Capitalise every noun. "gender" must be m, f or n. Return {"skip": "vulgar"} for vulgar words.',
  },
  // chinese-course.md: phổ thông thoại, giản thể
  zh: {
    variant: 'zh-CN', lang: 'Standard Mandarin Chinese (Putonghua, simplified characters)', short: 'Chinese', exLevel: 'HSK 1–2 (higher only if the word itself is higher)', level: 'HSK 1–6 (A1–C1)', source: FW('zh_cn', 'zh_cn_50k'), kaikki: 'Chinese', lt: 'zh-CN', one: /^\p{Script=Han}$/u,
    ipa: 'standard Mandarin IPA with Chao tone letters (˥˦˧˨˩), syllables separated by spaces, without slashes',
    extra: ', "pinyin": Hanyu pinyin with tone marks, no digits',
    audit: 'not simplified characters; pinyin or tones wrong; IPA not standard Mandarin; example unnatural or contains Latin letters or digits',
    rules: 'Use ONLY simplified characters. Write numbers in the example with Chinese characters. Return {"skip": "vulgar"} for vulgar words.',
  },
  // finnish-course.md: kirjakieli; LanguageTool không có tiếng Phần Lan (không có lt) – cổng còn lại giữ nguyên
  fi: {
    variant: 'fi-FI', lang: 'standard Finnish (kirjakieli, Finland)', short: 'Finnish', exLevel: 'A1–A2 (B1 only if the word itself is B1+)', level: 'A1–B2 (YKI)', source: FW('fi', 'fi_50k'), kaikki: 'Finnish', one: /^$/,
    ipa: 'standard Finnish IPA without slashes (stress mark ˈ on the first syllable, long sounds with ː)',
    extra: ', "plural": nominative plural ONLY for nouns',
    audit: 'IPA not standard Finnish; plural wrong; example uses spoken-language (puhekieli) forms, wrong case or is unnatural',
    rules: 'Use ONLY standard written Finnish. Return {"skip": "vulgar"} for vulgar words.',
  },
  pt: {
    variant: 'pt-BR', lang: 'Brazilian Portuguese', short: 'Portuguese', exLevel: 'A1–A2 (B1 only if the word itself is B1+)', level: 'A1–B2 (CAPLE)', source: FW('pt_br', 'pt_br_50k'), kaikki: 'Portuguese', one: /^[aeéoà]$/, lt: 'pt-BR',
    ipa: 'Brazilian Portuguese IPA without slashes (São Paulo/Rio neutral: final r = ʁ, ti/di = tʃi/dʒi)',
    extra: '',
    audit: 'IPA not Brazilian or wrong stress',
  },
  es: {
    variant: 'es-419', lang: 'neutral Latin American Spanish (es-419)', short: 'Spanish', exLevel: 'A1–A2 (B1 only if the word itself is B1+)', level: 'A1–B2', source: FW('es', 'es_50k'), kaikki: 'Spanish', one: /^[aoyeu]$/, lt: 'es',
    ipa: 'neutral Latin American IPA without slashes, seseo (c/z = s, never θ), yeísmo (ll = ʝ), stress mark ˈ before the stressed syllable, tap ɾ vs trill r, intervocalic β ð ɣ',
    extra: ', "plural": plural form ONLY for nouns (same as word if invariable, e.g. "lunes")',
    // spanish-course.md §8: chuẩn trung tính Mỹ Latinh – vosotros/leísmo/từ chỉ Tây Ban Nha không có trong câu chính
    audit: 'IPA has θ or is not Latin American; plural wrong; example uses vosotros forms, leísmo, Spain-only vocabulary (ordenador, zumo, coche, móvil as phone) or a word vulgar in Latin America (coger); example is not neutral Latin American Spanish',
    rules: 'Use ONLY neutral Latin American Spanish: ustedes (never vosotros), lo/la as direct objects (no leísmo), pan-regional vocabulary (computadora, carro/auto, celular, jugo, tomar instead of coger). Return {"skip": "vulgar"} for vulgar, offensive or slur words.',
  },  fr: {
    variant: 'fr-FR', lang: 'standard metropolitan French (France, neutral register)', short: 'French', exLevel: 'A1–A2 (B1 only if the word itself is B1+)', level: 'A1–B2', source: FW('fr', 'fr_50k'), kaikki: 'French', one: /^[àyaeoué]$/, lt: 'fr',
    ipa: 'standard French IPA without slashes (espeak-ng fr-fr conventions): uvular ʁ, nasal vowels ɑ̃ ɔ̃ ɛ̃ (œ̃ only if the speaker keeps it), ɥ in cuisine/huit, ø vs œ, no schwa where it is silent (petit = pəti, la/le = schwa kept)',
    extra: ', "plural": plural form ONLY for nouns (same as word if invariable, e.g. "jus"; irregular -al→-aux, -eau→-eaux, ciel→cieux), "h": "muet" or "aspire" ONLY when the word starts with h (muet: l\'homme, aspire: le haricot)',
    // french-course.md §8: chuẩn Pháp trung tính – không Québec/Bỉ/Thụy Sĩ, không thông tục nặng; một câu một xưng (tu hoặc vous)
    audit: 'IPA not standard French or silent e mishandled; plural wrong (or missing for a noun); h flag missing/wrong on an h-word; example mixes tu and vous in one sentence, uses Québec/Belgian/Swiss forms (char, dépanneur, septante) or heavy slang (bagnole, boulot, bouffer) or is not natural spoken French',
    rules: 'Use ONLY standard French of France, neutral register. One address form per example: vous for polite/formal sentences, tu only for clearly friendly ones, never both in one sentence. Return {"skip": "vulgar"} for vulgar, offensive or slur words.',
  },
  // japanese-course.md §2/§8: tiếng Nhật chuẩn Tokyo (共通語); câu ví dụ chính thể lịch sự です/ます; kana = cách đọc, romaji + IPA do ja-kana.mjs SINH từ kana (người soạn
  // trả để đối chiếu, cổng validate() ép đúng quy ước); pitch = vị trí hạ kiểu NHK (0 = heiban); jlpt 5…1. Ứng viên W1 = danh sách JLPT (tự soạn theo cấp, JMdict kiểm chéo) –
  // FrequencyWords ja chỉ là thứ hạng phụ (OpenSubtitles tách từ kém); one = từ 1 chữ kanji (本, 犬…) hợp lệ.
  ja: {
    variant: 'ja-JP', lang: 'standard Tokyo Japanese (hyōjungo)', short: 'Japanese', exLevel: 'JLPT N5–N4 (N3+ only if the word itself is N3+), polite desu/masu form', level: 'JLPT N5–N1 (A1–C2)', kaikki: 'Japanese', one: /^\p{Script=Han}$/u,
    source: JLPT, cands: jlptCands, lemma: false, // ứng viên = danh sách JLPT (đã là mục từ, có cách đọc) theo cấp N5 → N1; FrequencyWords ja (ja_full) tách từ kém – không dùng
    ipa: 'broad Tokyo IPA derived from the kana reading (ɯ, ɕ tɕ dʑ ɲ ç ɸ, palatal kʲ gʲ mʲ ɾʲ bʲ pʲ, ɾ, moraic n assimilated m/n/ɲ/ŋ/ɴ, geminate doubled consonant, long vowel ː incl. おう/えい), no pitch marks',
    extra: ', "kana": reading in hiragana (katakana for katakana words), "romaji": kana-faithful romaji as typed in an IME (おう = ou, ー doubles the vowel, ん before a vowel/y = n\'), "pitch": Tokyo pitch-accent downstep mora as in the NHK dictionary (0 = heiban), "jlpt": 5|4|3|2|1, "vclass": "ichidan"|"godan"|"irregular" ONLY for verbs, "aclass": "i"|"na" ONLY for adjectives; NO gender, NO plural',
    audit: 'reading (kana) wrong or not the common reading; pitch accent not the standard Tokyo (NHK) one; JLPT level clearly off; verb class or i/na class wrong; example is not natural standard Japanese, not in polite です/ます form, mixes plain and polite endings in the main clause, uses kanji beyond the learner level without need, or contains romaji/spaces',
    rules: 'Use ONLY standard Tokyo Japanese (hyōjungo). The headword is the usual written form (kanji where the word is normally written in kanji, hiragana/katakana where it is normally written in kana). Examples end in polite です/ます form with 。, no spaces, no romaji. Return {"skip": "vulgar"} for vulgar, offensive or slur words, {"skip": "particle"} for bare particles/auxiliaries (taught in W2 grammar).',
  },
  // korean-course.md §2/§8: tiếng Hàn chuẩn Seoul (표준어); câu ví dụ chính thể lịch sự 해요체 (…요.); pron (표준 발음), romaja (RR 2000) và IPA do ko-hangul.mjs SINH từ chữ
  // (người soạn trả để đối chiếu, cổng validate() ép đúng quy tắc; ngoại lệ theo từ – 사이시옷/Hán-Hàn căng hoá, ㄴ 첨가 – khai ở pronX); topik 1…6; vị từ dạng từ điển …다 + conj.
  // Ứng viên W1 = danh sách từ học tiếng Hàn của Viện Quốc ngữ (국립국어원 한국어 학습용 어휘 목록, cấp A/B/C – chỉ đối chiếu cấp) + FrequencyWords ko làm thứ hạng phụ
  // (OpenSubtitles tách theo 어절 → 책을/먹었어요 quy về lemma bằng kaikki trước khi tốn ai-pool); one = từ 1 âm tiết (집, 물, 책…) hợp lệ.
  ko: {
    variant: 'ko-KR', lang: 'standard Seoul Korean (pyojuneo)', short: 'Korean', exLevel: 'TOPIK I (levels 1–2; higher only if the word itself is higher), polite 해요체 ending in 요', level: 'TOPIK 1–6 (A1–C2)', source: KO_BASIC, cands: koCands, kaikki: 'Korean', one: /^[\uac00-\ud7a3]$/u,
    // strip: tiểu từ dính sau danh từ (우리가 → 우리, 학교에서 → 학교) – gen.mjs chỉ bóc khi GỐC cũng là dạng đứng riêng trong 50k dạng đầu (không cắt nhầm 고양이 → 고양, 아이 → 아)
    strip: /(이|가|은|는|을|를|에|에서|에게|한테|께|의|도|만|와|과|랑|이랑|하고|로|으로|부터|까지|처럼|보다)$/u,
    ipa: 'broad Seoul IPA of the STANDARD pronunciation (pyojun bareum, after liaison/nasalisation/tensing): plain stops k t p tɕ (voiced ɡ d b dʑ between voiced sounds), tense k͈ t͈ p͈ s͈ t͈ɕ, aspirated kʰ tʰ pʰ tɕʰ, ㅅ before i/y = ɕ, ㄹ = ɾ (l in coda or doubled), unreleased codas k̚ t̚ p̚, vowels a ɛ ʌ e o u ɯ i, ㅚ = we, ㅟ = ɥi, ㅢ = ɰi, no syllable dots',
    extra: ', "pron": standard pronunciation written in Hangul (e.g. 국물 → 궁물, 학교 → 학꾜), "romaja": Revised Romanization 2000 (no tensing, vowels as spelled: 희망 = huimang), "topik": 1|2|3|4|5|6, "conj": verb/adjective class ONLY for v/adj ("reg"|"하"|"ㅂ"|"ㄷ"|"ㅅ"|"ㅎ"|"르"|"러"|"으"|"ㄹ"|"우"|"이"), "hanja": Chinese characters ONLY for Sino-Korean words (same number of syllables); verbs and adjectives in dictionary form ending in 다; NO gender, NO plural',
    audit: 'pron is not the standard pronunciation (표준 발음법) or misses a lexical tensing/ㄴ-insertion; romanization not RR 2000; TOPIK level clearly off; conj class wrong (e.g. 돕다 is ㅂ-irregular, 입다 regular; 듣다 ㄷ-irregular, 받다 regular); hanja wrong; example is not natural standard Korean, not in polite 해요체, mixes 반말 and 존댓말, uses Hanja or Latin letters, or the headword particle (은/는, 이/가, 을/를) is wrong for its final consonant',
    rules: 'Use ONLY standard Seoul Korean (pyojuneo). The headword is written in Hangul (never Hanja); verbs and adjectives in dictionary form (…다); nouns without particles. Examples are one sentence in polite 해요체 ending in 요. or 요?, Hangul only (Arabic numerals allowed for times/prices). Return {"skip": "vulgar"} for vulgar, offensive or slur words, {"skip": "particle"} for bare particles/endings (taught in W2 grammar).',
  },
};
