/* Dịch nội dung bài học hỏng (Google 429/mất mạng) ở ngôn ngữ ≠ vi/en và bản dịch sẵn chưa có câu đó → rơi về TIẾNG ANH (bản dịch sẵn web/i18n/content/en.json),
 * KHÔNG BAO GIỜ hiện tiếng Việt cho người học quốc tế (docs/I18N-PIPELINE.md §2 quy tắc 6). Tải lười (gói 'cxfb') từ contentTranslate trong app.js. */
(function (g) {
  const VI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
  let P = null;
  const en = () => P || (P = fetch((/(^|\.)lexkite\.(com|pages\.dev)$/.test(location.hostname) || (window.VBNative && VBNative.is) ? '' : 'https://lexkite.com') + '/i18n/content/en.json').then(r => (r.ok ? r.json() : {})).catch(() => ({})));
  g.CXFB = {
    /** nodes = các nút chữ vừa thử dịch; chỗ còn tiếng Việt → bản en nếu có */
    run: async (nodes, root) => {
      const m = await en(); let hit = 0;
      for (const x of nodes) {
        if (!x.isConnected || !VI.test(x.nodeValue)) continue;
        const s = x.nodeValue.trim().replace(/\s+/g, ' '), e = m[s]; if (!e) continue;
        x.nodeValue = x.nodeValue.match(/^\s*/)[0] + e + x.nodeValue.match(/\s*$/)[0]; if (x.parentElement) x.parentElement.lang = 'en'; hit++;
      }
      (root || document).querySelectorAll('[title],[aria-label],[placeholder]').forEach(el => ['title', 'aria-label', 'placeholder'].forEach(a => { const v = el.getAttribute(a); if (v && VI.test(v) && m[v.trim()]) el.setAttribute(a, m[v.trim()]); }));
      return hit;
    },
  };
})(window);
