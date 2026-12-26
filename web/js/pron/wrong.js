/* Phát âm – màn chi tiết TỪ SAI (ROADMAP-17-12 #7): từ sai → âm vị sai (ARPAbet của Gop → IPA của thư viện 62 âm) → mẹo miệng + mẹo theo tiếng mẹ đẻ (L1) → nút thử lại;
 * lộ trình 10 âm khó theo L1 (gói web/cpack/pron-l1/<l1>.js dựng từ content/pron/l1-hard) và điểm âm (GOP) trung bình theo tuần.
 * Phần thuần (scripts/test/pron-wrong.mjs): ipaOf · detail · path · weekKey · record · weekly. Phần giao diện: panel · extras (dùng PronShadow.mark, Speak, UI). */
(function (g) {
  const GKEY = 'vb.pron.gop', PKEY = 'vb.pron.l1path', DONE = 80;
  // ARPAbet (39 âm của scripts/pron/gop.mjs) → id trong web/cpack/pron/sounds.js
  const A2I = { AA: 'ɑː', AE: 'æ', AH: 'ʌ', AO: 'ɔː', AW: 'aʊ', AY: 'aɪ', B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', EH: 'e', ER: 'ɜː', EY: 'eɪ', F: 'f', G: 'ɡ', HH: 'h', IH: 'ɪ', IY: 'iː', JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ',
    OW: 'əʊ', OY: 'ɔɪ', P: 'p', R: 'r', S: 's', SH: 'ʃ', T: 't', TH: 'θ', UH: 'ʊ', UW: 'uː', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ' };
  const ipaOf = p => A2I[String(p || '').toUpperCase().replace(/[0-9]/g, '')] || '';
  // Mục gói L1: [id, ipa, [[a,b]…], mẹo, lỗi EN, câu luyện, img?, mouth_l1?] → đối tượng
  const unpack = r => ({ id: r[0], ipa: r[1], pairs: r[2] || [], tip: r[3] || '', err: r[4] || '', s: r[5] || '', img: r[6] || '', mouth: r[7] || '' });

  /** detail(word:{w,st,ph:[ARPA]}, { sounds: PRON[], l1: [mục gói L1] }) → { word, sounds:[{ id, ipa, how, howEn, title, tip, err, pairs, s, img, mouth, l1:bool }], generic:bool }
   *  Luôn trả được (mọi từ sai mở được màn): không có âm yếu (máy không tách được âm / chưa có mô hình) → gợi ý âm khó L1 có từ đó trong cặp; hết cách → generic = true (nghe mẫu + thử lại). */
  function detail(x, o = {}) {
    const S = o.sounds || [], L = (o.l1 || []).map(unpack), byL = Object.fromEntries(L.map(i => [i.id, i])), byS = Object.fromEntries(S.map(i => [i.id, i]));
    const w = String(x && x.w || '').replace(/[^A-Za-z']/g, '').toLowerCase(), ids = [];
    for (const id of (x && x.ids) || []) if (!ids.includes(id)) ids.push(id);
    for (const p of (x && x.ph) || []) { const id = ipaOf(p); if (id && !ids.includes(id)) ids.push(id); }
    if (!ids.length) for (const i of L) if (w && i.pairs.some(p => p[0] === w || p[1] === w) && !ids.includes(i.id)) ids.push(i.id);
    const sounds = ids.map(id => { const s = byS[id] || {}, l = byL[id] || {};
      return { id, ipa: s.ipa || '/' + id + '/', title: s.title || '', how: s.how || '', howEn: s.howEn || '', tip: l.tip || '', err: l.err || '', pairs: l.pairs || [], s: l.s || '', img: l.img || '', mouth: l.mouth || '', l1: !!l.id }; });
    return { word: String(x && x.w || ''), sounds, generic: !sounds.length };
  }

  /** mouthFor(items gói L1, id âm) → mẹo khẩu hình theo tiếng mẹ đẻ ('' nếu gói chưa có trường mouth_l1 cho âm đó) – dùng ở "Nói thử" khi nói thành từ còn lại */
  const mouthFor = (l1, id) => { const r = (l1 || []).find(x => x && x[0] === id); return (r && r[7]) || ''; };

  /** path(l1 items, prog:{id: điểm tốt nhất}) → { items:[{ id, ipa, best, done }], next: id|null, doneN } – giữ thứ tự gói (dễ → khó do Muse sắp) */
  function path(l1, prog = {}) {
    const items = (l1 || []).map(unpack).map(i => ({ id: i.id, ipa: i.ipa, best: prog[i.id] || 0, done: (prog[i.id] || 0) >= DONE }));
    const nx = items.find(i => !i.done);
    return { items, next: nx ? nx.id : null, doneN: items.filter(i => i.done).length };
  }

  const p2 = n => (n < 10 ? '0' : '') + n;
  /** weekKey(Date|ms) → 'YYYY-MM-DD' của thứ Hai đầu tuần (giờ máy) */
  function weekKey(d) { const t = new Date(d); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate()); }
  /** record(store:{wk:{n,sum}}, scores:[0–100], now) → store – cộng điểm các âm có điểm hợp lệ vào tuần của now (sửa tại chỗ) */
  function record(store, scores, now) {
    const s = (Array.isArray(scores) ? scores : []).filter(v => typeof v === 'number' && isFinite(v) && v >= 0 && v <= 100); if (!s.length) return store;
    const k = weekKey(now == null ? Date.now() : now), c = store[k] || (store[k] = { n: 0, sum: 0 }); c.n += s.length; c.sum += s.reduce((a, b) => a + b, 0); return store;
  }
  /** weekly(store, n, now) → n tuần gần nhất (cũ → mới) [{ wk, avg|null, n }] – tuần chưa luyện avg = null */
  function weekly(store, n = 6, now) {
    const out = [], t = new Date(now == null ? Date.now() : now);
    for (let i = n - 1; i >= 0; i--) { const wk = weekKey(new Date(t.getFullYear(), t.getMonth(), t.getDate() - i * 7)), c = store[wk]; out.push({ wk, avg: c && c.n ? Math.round(c.sum / c.n) : null, n: c ? c.n : 0 }); }
    return out;
  }

  // ---------- giao diện ----------
  const load = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
  const save = (k, d) => { try { localStorage.setItem(k, JSON.stringify(d)); } catch (e) { /* bộ nhớ đầy / chế độ riêng tư */ } };
  // đường dẫn viết ĐỦ chữ để build-cpack băm tên + sửa tham chiếu (gói không nêu ở đây = mồ côi → đỏ)
  const PACK = { vi: 'cpack/pron-l1/vi.js', ja: 'cpack/pron-l1/ja.js', ko: 'cpack/pron-l1/ko.js', zh: 'cpack/pron-l1/zh.js', es: 'cpack/pron-l1/es.js', fr: 'cpack/pron-l1/fr.js', pt: 'cpack/pron-l1/pt.js', de: 'cpack/pron-l1/de.js', ar: 'cpack/pron-l1/ar.js', th: 'cpack/pron-l1/th.js', hi: 'cpack/pron-l1/hi.js', id: 'cpack/pron-l1/id.js', ru: 'cpack/pron-l1/ru.js', tr: 'cpack/pron-l1/tr.js', it: 'cpack/pron-l1/it.js' }, P = {};
  const lang = () => (g.I18N && I18N.lang && I18N.lang()) || 'en';
  /** loadL1() → Promise<mục gói | null> – giao diện en/không có gói: null (màn chi tiết vẫn mở, chỉ thiếu mẹo L1) */
  function loadL1() {
    const lg = lang(), src = PACK[lg]; if (!src) return Promise.resolve(null);
    if (g.PRON_L1 && g.PRON_L1[lg]) return Promise.resolve(g.PRON_L1[lg]);
    return P[lg] || (P[lg] = new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = () => res((g.PRON_L1 && g.PRON_L1[lg]) || null); s.onerror = () => { delete P[lg]; res(null); }; document.head.appendChild(s); }));
  }
  const esc = s => g.UI.esc(s), ic = n => g.UI.icon(n);
  const hasVi = () => lang() === 'vi';
  const pill = (w, a) => `<button type="button" class="chip" data-say="${esc(w)}" lang="en" translate="no" aria-label="${esc(t('Nghe mẫu'))}: ${esc(w)}">${ic('volume-2')} ${esc(w)}</button>`;

  /** panel(host, { word:{w,st,ph}, onUpdate(word), acc }) – vẽ chi tiết 1 từ sai vào host; "Nói lại" chấm riêng từ đó (Speak.score) và cập nhật qua onUpdate */
  async function panel(host, o) {
    const x = o.word, S = g.PRON || [], items = await loadL1(); if (!host.isConnected) return;
    const d = detail(x, { sounds: S, l1: items || [] });
    const snd = d.sounds.map(s => {
      const how = hasVi() ? (s.how || s.howEn) : (s.howEn || ''), tip = s.mouth || s.tip;
      return `<section class="wd-s"><h4 lang="en" translate="no">${esc(s.ipa)}</h4>
        ${s.img ? `<img src="${esc(s.img)}" alt="" loading="lazy" class="wd-img">` : ''}
        ${how ? `<p class="small"><b>${t('Khẩu hình')}:</b> ${esc(how)}</p>` : ''}
        ${tip ? `<p class="small wd-tip"><b>${t('Mẹo cho người nói tiếng mẹ đẻ của bạn')}:</b> <span>${esc(tip)}</span></p>` : ''}
        ${s.pairs.length ? `<div class="wd-pairs"><span class="small muted">${t('Cặp dễ nhầm')}:</span> ${s.pairs.map(p => pill(p[0]) + pill(p[1])).join('')}</div>` : ''}</section>`;
    }).join('');
    host.innerHTML = `<div class="wd" role="region" aria-label="${esc(t('Chi tiết từ sai'))}" tabindex="-1">
      <div class="row between"><h3 lang="en" translate="no" style="margin:0">${esc(d.word)}</h3><button type="button" class="btn sm" data-close>${ic('x')} ${t('Đóng')}</button></div>
      ${d.generic ? `<p class="small muted">${t('Máy chưa tách được từng âm của từ này – nghe mẫu chậm rồi nói lại.')}</p>` : `<p class="small muted">${t('Âm cần sửa')}: <b lang="en" translate="no">${esc(d.sounds.map(s => s.ipa).join(' ') )}</b></p>`}
      ${snd}
      <div class="wd-bar"><button type="button" class="btn" data-slow>${ic('turtle')} ${t('Nghe chậm')}</button><button type="button" class="btn primary" data-retry>${ic('mic')} ${t('Nói lại từ này')}</button></div>
      <div class="small" data-res role="status" aria-live="polite"></div></div>`;
    const q = s => host.querySelector(s), acc = o.acc || 'en-GB';
    host.querySelectorAll('[data-say]').forEach(b => b.onclick = () => g.UI.tts(b.dataset.say, acc, 0.85));
    q('[data-close]').onclick = () => { host.innerHTML = ''; if (o.onClose) o.onClose(); };
    q('[data-slow]').onclick = () => g.UI.tts(d.word, acc, 0.6);
    q('[data-retry]').onclick = async () => {
      const res = q('[data-res]'), btn = q('[data-retry]'); if (!g.Speak) { res.textContent = t('Không dùng được mic – chuyển sang nghe và đọc theo.'); return; }
      btn.disabled = true; res.textContent = t('Nói theo ngay bây giờ…');
      const r = await g.Speak.score({ target: d.word, mode: 'drill', accent: acc }); if (!host.isConnected) return; btn.disabled = false;
      if (r.error || r.unclear) { res.textContent = r.error ? t('Không dùng được mic – chuyển sang nghe và đọc theo.') : t('Chưa nghe rõ – thử lại gần mic hơn.'); return; }
      const st = load(GKEY); record(st, (r.phones || []).map(f => f && f.score), Date.now()); save(GKEY, st);
      const m = g.PronShadow.mark(r.words, r.phones)[0];
      if (m && m.st === 'ok') { res.innerHTML = `<b>${ic('check')} ${t('Đúng rồi – tốt lắm!')}</b>`; if (o.onUpdate) o.onUpdate(m); }
      else { res.textContent = t('Chưa đúng hẳn – nghe mẫu rồi thử thêm lần nữa.'); if (m && o.onUpdate) { o.onUpdate(m); panel(host, { ...o, word: { ...m, ids: x.ids } }); } }
    };
  }

  /** extras(host, { onPick(id) }) – lộ trình 10 âm khó theo L1 + điểm âm trung bình theo tuần (vào host, không làm gì khi không có dữ liệu) */
  async function extras(host) {
    const items = await loadL1(), wk = weekly(load(GKEY), 6), any = wk.some(w => w.avg != null); if (!host.isConnected) return;
    const pr = load(PKEY), pa = items ? path(items, pr) : null;
    const bars = any ? `<div class="wd-wk" role="img" aria-label="${esc(t('Điểm âm trung bình theo tuần'))}: ${esc(wk.map(w => w.avg == null ? '–' : w.avg).join(', '))}">${wk.map(w => `<span class="wd-b"><i style="height:${w.avg == null ? 2 : Math.max(4, w.avg * 0.5)}px"></i><small>${w.avg == null ? '–' : w.avg}</small></span>`).join('')}</div>` : '';
    host.innerHTML = (any ? `<h4 style="margin:.8rem 0 .2rem">${t('Điểm âm trung bình theo tuần')}</h4>${bars}` : '') +
      (pa && pa.items.length ? `<details class="wd-path"><summary><b>${t('Lộ trình 10 âm khó của bạn')}</b> <span class="muted">${pa.doneN}/${pa.items.length}</span></summary><div class="wd-pl">${pa.items.map(i => `<button type="button" class="chip ${i.id === pa.next ? 'on' : ''}" data-snd="${esc(i.id)}" lang="en" translate="no">${i.done ? '✓ ' : ''}${esc(i.ipa)}</button>`).join('')}</div><div data-pd></div></details>` : '');
    host.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => { const i = items.map(unpack).find(z => z.id === b.dataset.snd), pd = host.querySelector('[data-pd]');
      panel(pd, { word: { w: (i.pairs[0] || [''])[0], st: 'miss', ph: [], ids: [i.id] }, onUpdate: m => { if (m.st === 'ok') { const p = load(PKEY); p[i.id] = Math.max(p[i.id] || 0, DONE); save(PKEY, p); } } }); });
  }

  g.PronWrong = { ipaOf, detail, mouthFor, path, weekKey, record, weekly, panel, extras, loadL1, GKEY, PKEY, DONE, A2I };
})(typeof self !== 'undefined' ? self : this);
