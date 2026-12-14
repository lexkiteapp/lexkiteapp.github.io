/* Cụm từ & cấu trúc câu: bài mẫu có chú thích (cụm từ + nghĩa, từ nối, vai trò câu), Sổ cụm từ,
 * bôi đen bất kỳ đoạn nào trong app để lưu thành cụm kèm nghĩa, cách dùng và câu ví dụ. */
(function () {
  const { $, $$, esc, toast, modal, closeModal } = UI;
  const App = window.App;
  const { state, routes } = App;
  const view = App.view;

  // Bài mẫu có chú thích (#/model, #/models), bài tập sinh từ bài mẫu, Sổ cụm từ (#/phrases) → js/phrases-model.js (tải lười trong gói 'writing').
  // Chữ "sạch" của một vùng: bỏ chú thích tiếng Việt, nhãn vai trò, nút bấm → không bị dính chữ hay lẫn Việt – Anh
  const NOISE = '.an-gl, .an-role, button, .ctxvi, .vi, .tiny, sup, [hidden], .kbd';
  const cleanText = node => { const c = node.cloneNode(true); if (c.querySelectorAll) c.querySelectorAll(NOISE).forEach(x => x.remove()); return (c.textContent || '').replace(/🔊/g, '').replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim(); };
  App.cleanText = cleanText; // dùng chung với phrases-model.js (câu ngữ cảnh khi lưu cụm từ bài mẫu)

  // Bảng động từ bất quy tắc: gốc quá-khứ phân-từ-II (dùng để đưa về từ gốc và tạo lỗi sai thì)
  const IRR = 'arise arose arisen|be was been|bear bore born|beat beat beaten|become became become|begin began begun|bend bent bent|bind bound bound|bite bit bitten|blow blew blown|break broke broken|breed bred bred|bring brought brought|build built built|burn burnt burnt|buy bought bought|catch caught caught|choose chose chosen|come came come|cost cost cost|cut cut cut|deal dealt dealt|dig dug dug|do did done|draw drew drawn|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feed fed fed|feel felt felt|fight fought fought|find found found|fly flew flown|forget forgot forgotten|forgive forgave forgiven|freeze froze frozen|get got got|give gave given|go went gone|grow grew grown|hang hung hung|have had had|hear heard heard|hide hid hidden|hit hit hit|hold held held|hurt hurt hurt|keep kept kept|know knew known|lead led led|learn learnt learnt|leave left left|lend lent lent|let let let|lose lost lost|make made made|mean meant meant|meet met met|pay paid paid|put put put|quit quit quit|read read read|ride rode ridden|ring rang rung|rise rose risen|run ran run|say said said|see saw seen|seek sought sought|sell sold sold|send sent sent|set set set|shake shook shaken|shine shone shone|shoot shot shot|show showed shown|shrink shrank shrunk|shut shut shut|sing sang sung|sink sank sunk|sit sat sat|sleep slept slept|slide slid slid|speak spoke spoken|spend spent spent|split split split|spread spread spread|stand stood stood|steal stole stolen|stick stuck stuck|strike struck struck|swim swam swum|take took taken|teach taught taught|tear tore torn|tell told told|think thought thought|throw threw thrown|understand understood understood|wake woke woken|wear wore worn|win won won|write wrote written|overtake overtook overtaken|undergo underwent undergone|withdraw withdrew withdrawn|rebuild rebuilt rebuilt|outgrow outgrew outgrown';
  const PAST = {}, PP = {}, BASE = {};
  IRR.split('|').forEach(x => { const [b, p2, pp] = x.split(' '); PAST[b] = p2; PP[b] = pp; if (p2 !== b) BASE[p2] = b; if (pp !== b) BASE[pp] = b; });
  Object.assign(BASE, { is: 'be', are: 'be', am: 'be', was: 'be', were: 'be', been: 'be', being: 'be', has: 'have', had: 'have', having: 'have', does: 'do', did: 'do', done: 'do', better: 'good', best: 'good', worse: 'bad', worst: 'bad', further: 'far', farther: 'far', children: 'child', men: 'man', women: 'woman', people: 'people', feet: 'foot', teeth: 'tooth', its: 'its', this: 'this', thus: 'thus', news: 'news', series: 'series', species: 'species', means: 'means', analysis: 'analysis' });
  const KNOWN = w => !!IELTS_DATA.INDEX[w];
  const KEEP = new Set('as was has is his its this thus us yes less unless across perhaps whereas always sometimes nevertheless upon bus gas status focus plus process business analysis basis crisis'.split(' '));
  // Đưa một từ về dạng gốc (từ điển): số nhiều → số ít, quá khứ/phân từ → nguyên mẫu, so sánh → tính từ gốc
  function lemma(w) {
    const l = w.toLowerCase();
    if (BASE[l]) return BASE[l];
    if (KEEP.has(l) || l.length < 4 || KNOWN(l) && !/(ies|es|s|ed|ing|er|est)$/.test(l)) return l;
    const tryB = arr => arr.find(x => x && KNOWN(x));
    let b;
    if (/ies$/.test(l)) b = tryB([l.slice(0, -3) + 'y']);
    if (!b && /ves$/.test(l)) b = tryB([l.slice(0, -3) + 'f', l.slice(0, -3) + 'fe']);
    if (!b && /(ss|x|z|ch|sh|o)es$/.test(l)) b = tryB([l.slice(0, -2)]);
    if (!b && /[^s]s$/.test(l)) b = tryB([l.slice(0, -1)]);
    if (!b && /ied$/.test(l)) b = tryB([l.slice(0, -3) + 'y']);
    if (!b && /ed$/.test(l)) b = tryB([l.slice(0, -1), l.slice(0, -2), /(.)\1ed$/.test(l) && l.slice(0, -3)]);
    if (!b && /ing$/.test(l)) b = tryB([l.slice(0, -3), l.slice(0, -3) + 'e', /(.)\1ing$/.test(l) && l.slice(0, -4)]);
    if (!b && /iest$/.test(l)) b = tryB([l.slice(0, -4) + 'y']);
    if (!b && /est$/.test(l)) b = tryB([l.slice(0, -3), l.slice(0, -2), /(.)\1est$/.test(l) && l.slice(0, -4)]);
    if (!b && /ier$/.test(l)) b = tryB([l.slice(0, -3) + 'y']);
    if (!b && /er$/.test(l) && !KNOWN(l)) b = tryB([l.slice(0, -2), l.slice(0, -1), /(.)\1er$/.test(l) && l.slice(0, -3)]);
    return b || l;
  }
  App.lemma = lemma;
  App.lemmaT = { PAST, PP, BASE, KNOWN }; // bảng động từ bất quy tắc dùng chung với bài tập bài mẫu (phrases-model.js)

  // ---------- Hộp thoại lưu cụm từ / cấu trúc ----------
  async function savePhraseDialog({ phrase, vi = '', sentence = '', title = '' }) {
    const box = modal(`<h2>${UI.icon('puzzle')} ${t('Lưu cụm từ / cấu trúc')}</h2>
      <div class="stack">
        <label class="field"><span>${t('Cụm từ hoặc cấu trúc')}</span><input class="input" id="pPh" value="${esc(phrase)}" placeholder="${t('vd: pose a threat to / not only … but also …')}"></label>
        <label class="field"><span>${t('Nghĩa theo cụm')}</span><div class="row nowrap"><input class="input" id="pVi" value="${esc(vi)}" placeholder="${t('Nghĩa tiếng Việt của cả cụm')}"><button class="btn sm" id="pTr" type="button">🌐 ${t('Dịch')}</button></div></label>
        <label class="field"><span>${t('Cách dùng / mẫu cấu trúc (tùy chọn)')}</span><input class="input" id="pUse" placeholder="${t('vd: S + pose a threat to + N · dùng trong Writing Task 2')}"></label>
        <label class="field"><span>${t('Câu ví dụ / ngữ cảnh')}</span><textarea class="input" id="pEx">${esc(sentence)}</textarea></label>
      </div>
      <div class="row between" style="margin-top:1rem"><button class="btn" data-close>${t('Hủy')}</button><button class="btn primary" id="pSave">${t('Lưu vào Sổ cụm từ')}</button></div>`);
    const tr = async () => { const ph = $('#pPh').value.trim(); if (!ph) return; $('#pVi').placeholder = t('Đang dịch…'); const v = await App.translateSafe(ph); if (!$('#pVi')) return; if (!$('#pVi').value) $('#pVi').value = v; $('#pVi').placeholder = v ? t('Nghĩa tiếng Việt của cả cụm') : t('Không dịch được – thử lại sau'); };
    $('#pTr').onclick = tr;
    if (!vi) tr();
    $('#pSave').onclick = async () => {
      const p = $('#pPh').value.trim().replace(/\s+/g, ' '); if (!p) return;
      const ex = $('#pEx').value.trim();
      const card = await App.addWord({ word: p, vi: $('#pVi').value.trim(), pos: 'phrase', ex, emoji: '🧩', topic: 'phrases' }, ex ? { text: ex, title } : null);
      const use = $('#pUse').value.trim();
      if (use) { card.note = use; await Core.Cards.update(card); }
      closeModal(); toast(t('Đã lưu “{p}” – vào Sổ cụm từ để ôn', { p })); Sfx.correct();
    };
    return box;
  }
  App.savePhraseDialog = savePhraseDialog;

  // ---------- Bôi đen → tra nghĩa · dịch · lưu cụm: toàn bộ bảng ở js/sel-pop.js (gói 'selpop', nạp lúc rảnh hoặc lần bôi đen đầu) ----------
  const selPop = () => App.need('selpop');
  const later = n => (...a) => selPop().then(() => App[n](...a));
  const STUBS = { phrasePop: later('phrasePop'), translateSafe: later('translateSafe') };
  App.phrasePop = STUBS.phrasePop; App.translateSafe = STUBS.translateSafe;
  const first = e => {
    if (App.phrasePop !== STUBS.phrasePop) return off(); // gói đã nạp: bảng tự nghe sự kiện
    const s = getSelection();
    if (!s || s.isCollapsed || !view.contains(s.anchorNode)) return;
    const target = e.target; off();
    selPop().then(() => target.dispatchEvent(new Event(e.type, { bubbles: true })), on);
  };
  const on = () => ['mouseup', 'touchend'].forEach(n => document.addEventListener(n, first));
  const off = () => ['mouseup', 'touchend'].forEach(n => document.removeEventListener(n, first));
  on();
  (window.requestIdleCallback || (f => setTimeout(f, 4000)))(() => { selPop().catch(() => {}); }); // vào bộ đệm SW để dùng được khi mất mạng

  // ---------- Sổ cụm từ & cấu trúc ----------
  const isPhrase = c => /\s/.test(c.word.trim()) || c.pos === 'phrase' || c.topic === 'phrases';
  App.isPhrase = isPhrase;
})();
