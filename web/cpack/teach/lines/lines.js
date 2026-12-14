/* 💬 Câu giáo viên theo ngữ cảnh thật (D10, docs/plans/dispatch-queue.md): 10 ngữ cảnh × 6 câu = 60 câu gốc (tiếng Việt, qua t() → 15 ngôn ngữ trong js/i18n/en/tlines.js + i18n/ui/<lang>/tlines.js).
 * Lười (App.need('tlines')), chỉ nạp khi cờ tmem bật. Câu ấm, không dọa mất chuỗi, không nêu số chuỗi đã mất. Chọn ổn định theo ngày + tránh lặp câu vừa nói. */
(function (g) {
  'use strict';
  // Hàm (không phải hằng): từ điển ngôn ngữ nạp bất đồng bộ, t() lúc nạp module sẽ đóng băng tiếng Việt (I18N-PIPELINE §2.8)
  const LINES = () => ({
    back3: [
      t('Chào mừng bạn trở lại! Mình nhớ bạn đấy.'),
      t('Lâu không gặp rồi! Mình ôn nhẹ vài từ nhé?'),
      t('Bạn về rồi! Hôm nay bắt đầu bằng một bài nhỏ thôi.'),
      t('Rất vui được gặp lại bạn. Không cần vội đâu.'),
      t('Mình vẫn giữ chỗ cho bạn đây. Học một chút nhé?'),
      t('Chào bạn! Vài phút là đủ để lấy lại nhịp.'),
    ],
    back7: [
      t('Lâu quá mới gặp! Mình bắt đầu thật nhẹ nhàng nhé.'),
      t('Bạn quay lại là mình vui lắm rồi. Một bài nhỏ thôi nhé?'),
      t('Không sao cả, ai cũng có lúc bận. Mình học lại từ từ.'),
      t('Mình nhớ bạn đấy! Ôn vài từ quen trước nhé.'),
      t('Chào mừng trở lại! Hôm nay chỉ cần vài phút thôi.'),
      t('Cùng bắt đầu lại nhé, mình đi cùng bạn.'),
    ],
    back14: [
      t('Cuối cùng bạn cũng về! Mình bắt đầu lại thật nhẹ nhé.'),
      t('Rất vui khi gặp lại bạn. Hôm nay mình học những từ dễ thôi.'),
      t('Mọi thứ vẫn ở đây chờ bạn. Một bài nhỏ là đủ rồi.'),
      t('Không cần nhớ hết đâu, mình ôn lại cùng bạn.'),
      t('Bạn đã quay lại, thế là tuyệt rồi!'),
      t('Bắt đầu lại luôn dễ hơn bạn nghĩ. Thử một bài nhé?'),
    ],
    ms: [
      t('{n} ngày liên tiếp! Mình tự hào về bạn lắm.'),
      t('Bạn đã học {n} ngày liên tục – tuyệt vời!'),
      t('Mốc {n} ngày rồi! Bạn kiên trì thật đấy.'),
      t('Chúc mừng bạn, {n} ngày đều đặn!'),
      t('{n} ngày – mỗi ngày một chút, và bạn làm được rồi.'),
      t('Wow, {n} ngày! Cứ giữ nhịp thoải mái này nhé.'),
    ],
    twoWrong: [
      t('Câu này khó mà. Mình thử lại chậm hơn nhé.'),
      t('Sai một chút thôi, mình học từ đó mà.'),
      t('Không sao, từ này nhiều người hay nhầm lắm.'),
      t('Hít một hơi, mình xem lại cùng nhau nhé.'),
      t('Chỗ này dễ nhầm thật. Lần sau bạn sẽ nhớ ngay.'),
      t('Đừng lo, nhầm lẫn là cách mình nhớ lâu hơn.'),
    ],
    threeRight: [
      t('Ba câu đúng liền! Bạn đang vào guồng rồi.'),
      t('Đúng liên tục luôn – tuyệt lắm!'),
      t('Bạn làm rất tốt, cứ thế nhé!'),
      t('Mình thấy rõ bạn đang tiến bộ đấy.'),
      t('Hay quá, ba câu liền không vấp!'),
      t('Đang trôi chảy lắm. Tiếp tục nào!'),
    ],
    lost: [
      t('Chuỗi cũ không quan trọng bằng hôm nay. Mình bắt đầu lại nhé?'),
      t('Không sao đâu, hôm nay mình bắt đầu lại cùng nhau.'),
      t('Ai cũng có ngày nghỉ. Một bài nhỏ là mình đi tiếp rồi.'),
      t('Mình ở đây, sẵn sàng khi bạn sẵn sàng.'),
      t('Quay lại là điều quan trọng nhất. Mình học nhẹ nhé?'),
      t('Bạn đã học được rất nhiều, mình tiếp tục thôi.'),
    ],
    morning: [
      t('Chào buổi sáng! Một bài nhỏ cho ngày mới nhé?'),
      t('Buổi sáng tốt lành! Vài từ mới cho đầu óc tỉnh táo nào.'),
      t('Sáng nay mình học gì đó nhẹ nhàng nhé?'),
      t('Chào bạn! Bắt đầu ngày mới bằng vài phút học nhé.'),
      t('Chúc bạn một ngày tốt lành! Mình học chút xíu nhé?'),
      t('Trời sáng rồi, mình khởi động bằng một bài nhỏ nhé.'),
    ],
    evening: [
      t('Chào buổi tối! Mình ôn nhẹ trước khi nghỉ nhé?'),
      t('Buổi tối rồi, vài phút ôn bài thôi cũng đủ.'),
      t('Hôm nay bạn vất vả rồi, học nhẹ một chút nhé?'),
      t('Một bài nhỏ buổi tối giúp nhớ từ lâu hơn đấy.'),
      t('Chào bạn! Cuối ngày mình ôn vài từ nhé.'),
      t('Tối nay mình học chầm chậm thôi nhé.'),
    ],
    late: [
      t('Khuya rồi! Một bài ngắn rồi nghỉ ngơi nhé.'),
      t('Đừng thức quá khuya nhé, vài phút thôi là đủ.'),
      t('Muộn rồi, mình học nhẹ rồi đi ngủ thôi.'),
      t('Bạn cần nghỉ ngơi nữa đấy. Một bài ngắn thôi nhé.'),
      t('Học xong bài nhỏ này rồi ngủ ngon nhé.'),
      t('Giấc ngủ cũng giúp bạn nhớ từ đấy. Một bài ngắn thôi nhé.'),
    ],
  });
  const t = (k, p) => (g.t ? g.t(k, p) : k);
  const CTX = ['back3', 'back7', 'back14', 'ms', 'twoWrong', 'threeRight', 'lost', 'morning', 'evening', 'late']; // hằng tên ngữ cảnh (không gọi t() lúc nạp module)
  /** pick(ctx, { n, seed, last }) → { ctx, i, text } | null. seed: số ổn định theo ngày; last: chỉ số câu vừa nói (tránh lặp liền) */
  function pick(ctx, o) {
    o = o || {}; const a = LINES()[ctx]; if (!a) return null;
    let i = Math.abs(o.seed | 0) % a.length; if (a.length > 1 && i === o.last) i = (i + 1) % a.length;
    return { ctx, i, text: a[i].replace('{n}', String(o.n == null ? '' : o.n)) };
  }
  // Âm: chỉ khi người học bấm 🔊 (không tự phát). Tiếng Anh → Kokoro đúng giọng nhân vật (Chars.voice: ama af_heart · carlos am_michael) qua UI.tts; ngôn ngữ khác không có giọng dựng sẵn → ẩn nút
  const canSpeak = () => !!(g.I18N && g.I18N.lang && g.I18N.lang() === 'en' && g.UI && g.UI.tts);
  const speak = (text, who) => { try { if (canSpeak()) g.UI.tts(text, 'en-US', undefined, { who }); } catch (e) { /* bỏ qua */ } };
  g.TeachLines = { CTX, pick, canSpeak, speak, all: LINES, count: () => Object.values(LINES()).reduce((s, a) => s + a.length, 0) };
  if (typeof module !== 'undefined' && module.exports) module.exports = g.TeachLines;
})(typeof self !== 'undefined' ? self : this);
