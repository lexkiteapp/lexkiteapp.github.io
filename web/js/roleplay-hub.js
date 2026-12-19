/* 🎭 Hội thoại đóng vai (Stitch v2 "roleplay-list" + "roleplay-brief", khung tự sinh web/js/st/v2/roleplay-*.js · bind/roleplay-*.json): danh sách tình huống (hằng ngày + công sở, chọn trình độ,
 * luyện nhanh) và brief từng tình huống (vai AI, mục tiêu, từ vựng lưu flashcard, trình độ, bắt đầu). Tải lười (gói roleplayv2): roleplay.js gọi App.roleplayV2(arg, list) khi gói có mặt;
 * hội thoại (chat) + kết quả vẫn ở roleplay.js (App.rp.chat).
 * @icons forum sync play_arrow arrow_forward bolt flag bookmark_add tune shuffle info */
(function () {
  if (!window.App) return;
  const { toast } = UI;
  const range = L => L[0] + ' – ' + L[L.length - 1];
  App.roleplayV2 = async (arg, list) => {
    const R = App.rp, tok = location.hash, s = arg && list.find(x => x.id === arg), key = s ? 'roleplay-brief' : 'roleplay-list';
    if (App.loadCss) await App.loadCss('css/st-v2-' + key + '.css'); if (location.hash !== tok) return;
    const L = R.level(), view = App.view;
    if (!s) {
      const card = x => ({ em: x.em, lv: R.lvOf(x)[0] + '–' + R.lvOf(x)[2], name: R.nm(x), title: x.title, turns: t('{n} lượt', { n: x.turns.length }), href: '#/roleplay/' + x.id, startL: t('Bắt đầu hội thoại') + ': ' + R.nm(x) });
      const daily = list.filter(R.daily).map(card), work = list.filter(x => !R.daily(x)).map(card), pick = list[Math.floor(Math.random() * list.length)];
      ST2.mount(view, 'roleplay-list', {
        title: t('Hội thoại đóng vai'), pill: self.Chars ? Chars.name('ama', 1) : 'AI', sub: t('Đóng vai hội thoại với AI – từ tình huống hằng ngày (A1–A2) đến công sở: nói bằng micro hoặc gõ phím, nhận điểm và câu viết lại hay hơn.'),
        lvL: t('Trình độ'), lvs: ['A1', 'A2', 'B1'].map((a, i) => ({ i, on: i === L, name: a + ' / ' + R.LV[i] })),
        h1: t('Tình huống hằng ngày'), l1: 'A1 – B1', n1: t('{n} tình huống', { n: daily.length }), h2: t('Công sở'), l2: 'B1 – C1', n2: t('{n} tình huống', { n: work.length }), daily, work,
        note: R.signedIn() ? t('AI trên máy (Chrome) hoặc AI miễn phí của Lexkite sẽ đóng vai. Hết lượt AI thì dùng kịch bản soạn sẵn.') : t('Khách: {n} hội thoại có AI mỗi ngày, sau đó dùng kịch bản soạn sẵn. Đăng nhập để luyện với AI nhiều hơn.', { n: R.GUEST_AI }),
        quick: t('Luyện nhanh (tình huống ngẫu nhiên)'), quickHref: pick ? '#/roleplay/' + pick.id : '#/roleplay',
      }, null);
    } else {
      const lv = R.lvOf(s), acc = (App.state.settings.accent || 'en-GB').slice(3);
      ST2.mount(view, 'roleplay-brief', {
        meta: range(lv) + ' · ' + t('{n} lượt', { n: s.turns.length }), title: R.nm(s), sub: s.title,
        aiL: t('Vai của AI'), initial: (s.ai.name || '?').charAt(0).toUpperCase(), aiName: s.ai.name, accent: acc === 'GB' ? 'UK' : acc, aiRole: s.ai.role + ' • ' + s.ai.persona,
        goalL: t('Mục tiêu của bạn'), goals: [s.cando && t(s.cando), s.you].filter(Boolean).map((text, i) => ({ n: String(i + 1), text })),
        vocL: t('Từ vựng chủ đề'), tapL: t('Bấm để lưu'), vocHint: t('Bấm để lưu từ vào flashcard.'), vocab: s.vocab.map(([w, d], i) => ({ w, d, i })),
        lvTitle: t('Trình độ'), lvs: lv.map((name, i) => ({ i, on: i === L, name })), startL: t('Bắt đầu hội thoại'), otherL: t('Chọn tình huống khác'),
      }, null);
    }
    document.body.classList.remove('st', 'v2on'); // khung chung inner: giữ thanh trên (Back), thanh 5 tab và lề #view chung
    if (!s) { const p = document.createElement('p'), a = document.createElement('a'); p.className = 'c'; a.className = 'btn ghost'; a.href = '#/longaudio/dialog'; a.textContent = '🎧 ' + t('Nghe hội thoại giọng người thật'); p.appendChild(a); view.appendChild(p); } // bài nghe dài giọng người thật (docs/specs/long-audio-ingest.md)
    App.bindCommon();
    view.querySelectorAll('[data-lv]').forEach(b => b.addEventListener('click', () => { R.setLevel(+b.getAttribute('data-lv')); App.roleplayV2(arg, list); }));
    view.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', async () => {
      const [w, d] = s.vocab[+b.getAttribute('data-v')];
      await App.addWord({ word: w, def: d, emoji: s.em, topic: 'roleplay' }, { text: d, title: 'Roleplay: ' + s.title });
      b.disabled = true; b.textContent = '✓ ' + w; toast(t('Đã lưu vào flashcard'));
    }));
    const go = view.querySelector('#rpGo'); if (go && s) go.addEventListener('click', () => R.chat(s, R.level()));
  };
})();
