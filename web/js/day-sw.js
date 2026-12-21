/* 🗣️ Vòng ngày: 1 câu NÓI + 1 câu VIẾT có chấm điểm ngay, chèn vào kế hoạch ngày (path-day.js plan) – ROADMAP-17-12 #2.
 * Tái dùng, không viết lại: Speak.score (js/speak/score.js → UI.recognize, chạy trên máy, không mạng khi có Web Speech/Whisper) cho đúng/sai TỪNG TỪ.
 * Bước nói xong khi bộ đếm 'spoken' của hôm nay tăng (cơ chế bước ngoài bộ luyện của path-day.js, dayExt) → trang này gọi App.reward({ spoken: 1 }).
 * Cờ: lk.cfg.v.dsw (kill switch từ xa, '0' = tắt) · vb.flag.dsw ('0' tắt / '1' bật trên máy này) – đọc ở path-day.js. Tắt mic 1 giờ: lk.lsn.off.speak (lesson/ui.js, dùng chung).
 * Phần thuần (scripts/test/day-sw.mjs): pickSay · gradeSay · sayOff. Phần giao diện: routes.dsay (#/dsay/<số ngày>). Mọi phát âm qua UI.speak. */
(function (g) {
  const PASS = 0.8, MAXI = 3;
  const toks = s => String(s || '').split(/\s+/).map(x => x.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, '')).filter(Boolean);
  const has = (s, w) => { const T = toks(s).map(x => x.toLowerCase()), W = toks(w).map(x => x.toLowerCase()); return !!W.length && T.some((_, i) => W.every((x, k) => T[i + k] === x || (k === W.length - 1 && T[i + k] && T[i + k].startsWith(x.replace(/(e|y)$/, '')) && T[i + k].length - x.length <= 3))); };

  /** pickSay(words:[{word, ex}], n) → { word, text } | null · câu ví dụ 4–12 từ chứa từ của ngày; xoay theo số ngày (mỗi ngày một câu khác) */
  function pickSay(words, n) {
    const ok = (words || []).filter(w => w && w.word && w.ex && has(w.ex, w.word) && toks(w.ex).length >= 4 && toks(w.ex).length <= 12);
    const pool = ok.length ? ok : (words || []).filter(w => w && w.word && w.ex && toks(w.ex).length >= 3 && toks(w.ex).length <= 14);
    const w = pool.length ? pool[Math.abs((+n || 1) - 1) % pool.length] : null;
    return w ? { word: w.word, text: String(w.ex).trim() } : null;
  }

  /** gradeSay(words:[{w, ok}] của Speak.align) → { ok, right, total, miss:[từ], items:[{ k:'miss', w }] ≤ 3 } · đạt khi ≥ 80 % từ đúng (cùng ngưỡng Speak.CAL) */
  function gradeSay(words) {
    const ws = (words || []).filter(x => toks(x.w).length), total = ws.length, right = ws.filter(x => x.ok).length;
    const miss = ws.filter(x => !x.ok).map(x => toks(x.w)[0]);
    return { ok: total > 0 && right / total >= PASS, right, total, miss, items: miss.slice(0, MAXI).map(w => ({ k: 'miss', w })) };
  }

  /** sayOff(raw lk.lsn.off, now) → true khi người học đã tắt phần nói (nút "Tắt phần nói" ở bài học, 1 giờ) */
  function sayOff(raw, now) { try { const o = JSON.parse(raw || '{}'); return (o.speak || 0) > (now || Date.now()); } catch (e) { return false; } }

  /** pickWrite(words, n) → { word, ex } | null · từ khác từ của bước nói (xoay lệch 1) để mỗi ngày dùng 2 từ; chỉ lấy từ 1 chữ có nghĩa dùng được trong câu */
  function pickWrite(words, n) {
    const pool = (words || []).filter(w => w && /^[A-Za-z][A-Za-z'-]{2,}$/.test(String(w.word || '').trim()));
    const w = pool.length ? pool[Math.abs(+n || 1) % pool.length] : null;
    return w ? { word: String(w.word).trim(), ex: w.ex ? String(w.ex).trim() : '' } : null;
  }

  /** gradeWrite(text, word, findings) → { ok, usesWord, enough, n, items ≤ 3 } · findings = LK_WRITE.check(text).
   *  Đạt khi: có dùng từ của ngày + ≥ 4 từ + không còn lỗi chính tả/ngữ pháp. Nâng cấp từ/văn phong/dấu câu chỉ là gợi ý, không chặn.
   *  items: { k:'word' } | { k:'short', min } | { k:'fix', from, to, title, why } – cụ thể từng lỗi, không nhận xét chung chung */
  const MINW = 4;
  function gradeWrite(text, word, findings) {
    text = String(text || ''); const n = toks(text).length, uses = has(text, word), items = [];
    if (!uses) items.push({ k: 'word', w: String(word || '') });
    if (n < MINW) items.push({ k: 'short', min: MINW });
    const errs = (findings || []).filter(f => f && (f.type === 'spelling' || f.type === 'grammar')).sort((a, b) => a.s - b.s);
    for (const f of errs) { if (items.length >= MAXI) break; items.push({ k: 'fix', from: text.slice(f.s, f.e), to: (f.reps || [])[0] || '', title: f.title || '', why: f.why || '' }); }
    return { ok: uses && n >= MINW && !errs.length, usesWord: uses, enough: n >= MINW, n, errs: errs.length, items };
  }

  /** fixedText(text, findings) → câu đã sửa: áp phần sửa đầu tiên của từng lỗi chính tả/ngữ pháp (không chồng nhau); không có lỗi → null */
  function fixedText(text, findings) {
    text = String(text || '');
    const errs = (findings || []).filter(f => f && (f.type === 'spelling' || f.type === 'grammar') && (f.reps || [])[0] != null && f.e > f.s).sort((a, b) => b.s - a.s);
    if (!errs.length) return null;
    let out = text, lim = Infinity;
    for (const f of errs) { if (f.e > lim) continue; out = out.slice(0, f.s) + f.reps[0] + out.slice(f.e); lim = f.s; }
    return out.trim() && out !== text ? out : null;
  }

  /** mistakeRow(card, fixed, now) → chỉnh THẺ của từ (hàng SRS đã có): thêm câu đã sửa vào ngữ cảnh + đến hạn ôn ngay. Không đổi gì khi thẻ không có (null) */
  function mistakeRow(card, fixed, now) {
    if (!card || !fixed) return false;
    now = now || Date.now();
    card.contexts = Array.isArray(card.contexts) ? card.contexts : [];
    if (!card.contexts.some(c => c.text === fixed)) { card.contexts.unshift({ text: fixed, source: '', title: 'Viết 1 câu', at: now }); card.contexts = card.contexts.slice(0, 5); }
    card.srs = card.srs || {}; card.srs.due = Math.min(card.srs.due || now, now);
    return true;
  }

  g.DaySW = { pickSay, gradeSay, sayOff, pickWrite, gradeWrite, fixedText, mistakeRow, PASS };
  if (!g.App || !g.App.routes) return;

  // ---------- Giao diện ----------
  const App = g.App, { routes } = App;
  const { esc, icon } = g.UI;
  let css = false;
  function style() {
    if (css) return; css = true;
    const s = document.createElement('style');
    s.textContent = `.dsw-sent{font-size:1.25rem;line-height:1.7;margin:.6rem 0}.dsw-sent span{padding:0 .1rem;border-radius:4px}
.dsw-sent .ok{color:var(--good-text,var(--text));text-decoration:underline var(--good);text-decoration-thickness:2px;text-underline-offset:4px}
.dsw-sent .bad{color:var(--again-text,var(--text));text-decoration:underline wavy var(--again);text-decoration-thickness:2px;text-underline-offset:4px}
.dsw-fb{list-style:none;margin:.6rem 0;padding:0;display:grid;gap:.4rem}.dsw-fb li{border-left:4px solid var(--again);padding:.45rem .7rem;background:var(--surface-2);border-radius:8px}
.dsw-ta{width:100%;min-height:6rem;font:inherit;font-size:1.1rem;padding:.6rem .7rem;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text)}.dsw-fb li.up{border-left-color:var(--good)}
.dsw-acts{display:grid;gap:.5rem;margin-top:1rem}.dsw-acts .btn{min-height:44px}.dsw-rec{color:var(--again)}`;
    document.head.appendChild(s);
  }
  const ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } };
  const back = n => { location.hash = '#/day/' + n; };

  async function say(n) {
    const view = App.view, ds = await g.DayPath.days(), d = ds[(+n || 1) - 1];
    if (!d) { location.hash = '#/path'; return; }
    style();
    const pick = pickSay(d.topic.words, d.n);
    if (!pick || !g.Speak) { back(d.n); return; }
    let tries = 0, busy = false;
    const paint = r => {
      const gr = r && gradeSay(r.words);
      const sent = r ? r.words.map(x => `<span class="${x.ok ? 'ok' : 'bad'}">${esc(x.w)}</span>`).join(' ') : esc(pick.text);
      const fb = r && r.unclear ? `<p class="muted" role="status">${t('Không nghe được – kiểm tra micro rồi thử lại.')}</p>`
        : r ? `<p role="status"><b>${gr.ok ? t('Tuyệt! Bạn nói đúng cả câu.') : t('Đúng {a}/{b} từ', { a: gr.right, b: gr.total })}</b>${r.heard ? `<br><span class="small muted">${t('Máy nghe được: “{heard}”', { heard: esc(r.heard) })}</span>` : ''}</p>${gr.items.length && !gr.ok ? `<ul class="dsw-fb">${gr.items.map(x => `<li>${t('Chưa rõ từ “{w}” – nói chậm, tròn vần hơn.', { w: esc(x.w) })}</li>`).join('')}</ul>` : ''}` : '';
      const fin = r && !r.unclear && (gr.ok || tries >= 2);
      view.innerHTML = `<div class="page-head"><div><h1>${icon('mic')} ${t('Nói 1 câu hôm nay')}</h1><p class="muted">${t('Nghe mẫu, bấm micro rồi nói cả câu – chấm ngay từng từ.')}</p></div></div>
        <div class="card"><div class="dsw-sent" lang="en" translate="no">${sent}</div>${fb}
          <div class="dsw-acts"><button type="button" class="btn" id="dswHear">${icon('volume-2')} ${t('Nghe mẫu')}</button>
            ${fin ? `<button type="button" class="btn primary lg" id="dswDone">${t('Xong')} →</button>` : `<button type="button" class="btn primary lg" id="dswRec" aria-live="polite">${icon('mic')} ${r ? t('Nói lại') : t('Bấm để nói')}</button>`}
            ${r && r.unclear ? `<button type="button" class="btn sm ghost" id="dswOff">${t('Máy này không nói được – bỏ qua phần nói')}</button>` : ''}</div></div>`;
      view.querySelector('#dswHear').onclick = () => g.UI.speak(pick.text, 'en-US');
      const rec = view.querySelector('#dswRec');
      if (rec) rec.onclick = async () => {
        if (busy) return; busy = true; rec.classList.add('dsw-rec'); rec.textContent = t('Đang nghe…');
        const res = await g.Speak.score({ target: pick.text, mode: 'drill', accent: 'en-US' }).catch(() => ({ unclear: true, words: [], heard: '' }));
        busy = false; tries++; paint(res);
        if (!res.unclear) { const ok = gradeSay(res.words).ok; if (ok || tries >= 2) App.reward({ spoken: 1, xp: ok ? 5 : 2 }); }
      };
      const dn = view.querySelector('#dswDone'); if (dn) dn.onclick = () => back(d.n);
      const off = view.querySelector('#dswOff');
      if (off) off.onclick = () => { let o = {}; try { o = JSON.parse(ls('lk.lsn.off') || '{}'); } catch (e) { /* hỏng → mới */ } o.speak = Date.now() + 36e5; lsSet('lk.lsn.off', JSON.stringify(o)); back(d.n); };
    };
    paint(null);
  }

  async function write(n) {
    const view = App.view, ds = await g.DayPath.days(), d = ds[(+n || 1) - 1];
    if (!d) { location.hash = '#/path'; return; }
    style();
    const pick = pickWrite(d.topic.words, d.n), W = g.LK_WRITE;
    if (!pick || !W) { back(d.n); return; }
    let tries = 0, last = '';
    const paint = r => {
      const fin = r && (r.ok || tries >= 2);
      const msg = it => it.k === 'word' ? t('Câu cần có từ “{w}”.', { w: esc(it.w) }) : it.k === 'short' ? t('Viết ít nhất {n} từ.', { n: it.min })
        : `“${esc(it.from)}” → “${esc(it.to || '…')}” – ${esc(t(it.title))}`;
      const fb = r ? `<p role="status"><b>${r.ok ? t('Tuyệt! Câu đúng và dùng đúng từ hôm nay.') : t('Còn {n} điểm cần sửa', { n: r.items.length })}</b></p>${r.items.length ? `<ul class="dsw-fb">${r.items.map(it => `<li>${msg(it)}</li>`).join('')}</ul>` : ''}` : '';
      view.innerHTML = `<div class="page-head"><div><h1>${icon('pen-line')} ${t('Viết 1 câu hôm nay')}</h1><p class="muted">${t('Viết 1 câu tiếng Anh ngắn có từ “{w}” – chấm ngay, chỉ ra từng lỗi.', { w: esc(pick.word) })}</p></div></div>
        <div class="card">${pick.ex ? `<p class="small muted" lang="en" translate="no">${esc(pick.ex)}</p>` : ''}
          <textarea class="dsw-ta" id="dswT" lang="en" spellcheck="false" autocapitalize="sentences" maxlength="300" aria-label="${t('Câu của bạn')}">${esc(last)}</textarea>${fb}
          <div class="dsw-acts">${fin ? `<button type="button" class="btn primary lg" id="dswDone">${t('Xong')} →</button>` : `<button type="button" class="btn primary lg" id="dswChk">${t('Chấm câu')}</button>`}</div></div>`;
      const ta = view.querySelector('#dswT'), chk = view.querySelector('#dswChk');
      if (chk) chk.onclick = () => {
        last = ta.value.trim(); if (!last) return; tries++;
        const found = W.check(last), res = gradeWrite(last, pick.word, found); paint(res);
        if (res.ok || tries >= 2) App.reward({ writes: 1, xp: res.ok ? 5 : 2 });
        // câu còn lỗi sau lần cuối → câu đã sửa thành ngữ cảnh của thẻ từ + thẻ đến hạn ôn ngay (vào hàng ôn tập SRS sẵn có)
        const fx = !res.ok && tries >= 2 && fixedText(last, found), C = g.Core && g.Core.Cards;
        if (fx && C) C.patch(pick.word, c => { mistakeRow(c, fx); }).then(c => { if (c && App.state && App.state.cards) App.state.cards[pick.word.toLowerCase()] = c; }).catch(() => {});
      };
      const dn = view.querySelector('#dswDone'); if (dn) dn.onclick = () => back(d.n);
    };
    paint(null);
  }

  routes.dwrite = App.guard(function (arg) { if (/^\d+$/.test(String(arg || ''))) return write(+arg); location.hash = '#/path'; });
  routes.dsay = App.guard(function (arg) { if (/^\d+$/.test(String(arg || ''))) return say(+arg); location.hash = '#/path'; });
})(typeof self !== 'undefined' ? self : globalThis);
