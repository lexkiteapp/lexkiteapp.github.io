/* 🗣️ Vòng ngày: 1 câu NÓI (+ sau này 1 câu VIẾT) có chấm điểm ngay, chèn vào kế hoạch ngày (path-day.js plan) – ROADMAP-17-12 #2.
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

  g.DaySW = { pickSay, gradeSay, sayOff, PASS };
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

  routes.dsay = App.guard(function (arg) { if (/^\d+$/.test(String(arg || ''))) return say(+arg); location.hash = '#/path'; });
})(typeof self !== 'undefined' ? self : globalThis);
