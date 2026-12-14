/* 🎙️✍️ D7 · Nói và viết có phản hồi trong phiên (cờ sw; gói lười lesson/espr, lesson/ui.js chỉ gọi) – docs/plans/dispatch-queue.md D7, docs/specs/session-5min.md §3 D–E.
 *  • Nói: nghe mẫu → nói → từng từ của câu mẫu: nghe rõ (xanh) / chưa rõ (đỏ) + "Nghe mẫu" ↔ "Nghe lại mình" (bản ghi chỉ ở RAM – UI.recUrl, không gửi đi đâu).
 *    Bỏ qua = không trừ điểm. Micro bị từ chối / không có → đổi bước sang xếp câu (cùng câu).
 *  • Viết: gõ một câu có từ vừa học (≥ 3 từ) → câu đã sửa (từ đổi tô màu) + "Vì sao" một dòng. Sửa bằng luật trên máy (LK_WRITE, gói fixer);
 *    AI trên máy (AILocal.proofread) chỉ khi mô hình ĐÃ có sẵn – không bao giờ tải mô hình ở đây. Không sửa được gì → hiện câu mẫu để so.
 *  Cờ (lk.cfg v): sw_pct (mặc định 50; nhóm thử [0,p) 'on' · đối chứng [50,50+p) 'off' – dạng D0 _on|_off, lk.swb) · sw='0' tắt · sw='1' bật mọi người · sw_kill khẩn. ?sw=0|1 ghim máy này (QC).
 *  Đo (App.habTrack, 1 lượt/máy/ngày, cả hai nhóm): sw_<nhóm>_seen (gặp bước nói) · _said (≥ 1 lượt nói có kết quả) · _skip · _mic (micro từ chối → xếp câu) · _wrote · _fixed. */
(function (g) {
  const ls = { get: k => { try { return g.localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { g.localStorage.setItem(k, v); } catch (e) { /* riêng tư: bỏ qua */ } } };
  const cfg = () => { try { return (JSON.parse(ls.get('lk.cfg') || 'null') || {}).v || {}; } catch (e) { return {}; } };
  const killed = v => v.sw_kill === '1' || v.sw_kill === true;
  const bot = () => /[?&](sandbox|demo)=/.test(g.location.href) || !!g.navigator.webdriver || /jsdom/i.test(g.navigator.userAgent);
  const arm = () => { try { const v = cfg(), p = v.sw_pct == null ? 50 : +v.sw_pct; if (killed(v) || v.sw === '0' || v.sw === '1' || v.sw === true || !(p > 0 && p <= 50) || bot()) return '';
    let b = ls.get('lk.swb'); if (b == null || isNaN(+b) || +b < 0 || +b > 99) { b = String(Math.floor(Math.random() * 100)); ls.set('lk.swb', b); } return +b < p ? 'on' : +b >= 50 && +b < 50 + p ? 'off' : ''; } catch (e) { return ''; } };
  const on = () => { try { const v = cfg(); if (killed(v)) return false; const m = /[?&]sw=([01])\b/.exec(g.location.href); if (m) ls.set('lk.sw', m[1]); const o = ls.get('lk.sw'); if (o === '1' || o === '0') return o === '1';
    return v.sw === '0' ? false : v.sw === '1' || v.sw === true || arm() === 'on'; } catch (e) { return false; } };
  const track = e => { const a = arm(); if (a && g.App && g.App.habTrack) g.App.habTrack('sw_' + a + '_' + e); };

  const t = (k, o) => (g.t ? g.t(k, o) : k);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toks = s => String(s || '').replace(/[“”"]/g, '').split(/\s+/).map(x => x.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, '')).filter(Boolean);
  const nrm = w => String(w || '').toLowerCase().replace(/[’‘]/g, "'");
  const ic = n => `<span class="material-symbols-outlined" aria-hidden="true">${n}</span>`;
  const wordRe = w => (g.UI && g.UI.wordRegex ? g.UI.wordRegex(w) : new RegExp('\\b' + String(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'));

  // ---------- Nói ----------
  /** Từng từ của câu mẫu: có trong lời nhận dạng (đúng thứ tự, bỏ qua từ thừa) → ok. → [{ w, ok }] */
  function words(target, heard) {
    const H = toks(heard).map(nrm); let j = 0;
    return toks(target).map(w => { const k = H.indexOf(nrm(w), j); if (k < 0) return { w, ok: false }; j = k + 1; return { w, ok: true }; });
  }
  let player = null;
  const play = url => { try { if (g.UI && g.UI.stopSpeak) g.UI.stopSpeak(); if (player) player.pause(); player = new Audio(url); const p = player.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* không phát được: im lặng */ } };
  /** Khối phản hồi nói vào el. o: { target, heard, audio (blob URL hoặc ''), say(text) , note (dòng trạng thái, tùy chọn) } */
  function speak(el, o) {
    if (!el || !o) return null;
    const ws = words(o.target, o.heard), n = ws.filter(x => x.ok).length;
    el.innerHTML = `<div class="sw-spk" role="group" aria-label="${esc(t('Bạn nói: {s}', { s: o.heard || '…' }))}">`
      + `<p class="sw-ws" lang="en">${ws.map(x => `<span class="sw-w ${x.ok ? 'ok' : 'bad'}">${esc(x.w)}</span>`).join(' ')}</p>`
      + `<p class="sw-sum small">${esc(t('{a}/{b} từ nghe rõ', { a: n, b: ws.length }))}${o.note ? ' · ' + esc(o.note) : ''}</p>`
      + `<div class="sw-ab"><button type="button" class="btn sm" data-sw="m">${ic('volume_up')}<span>${esc(t('Nghe mẫu'))}</span></button>`
      + (o.audio ? `<button type="button" class="btn sm" data-sw="me">${ic('replay')}<span>${esc(t('Nghe lại mình'))}</span></button>` : '') + '</div></div>';
    const m = el.querySelector('[data-sw="m"]'), me = el.querySelector('[data-sw="me"]');
    if (m) m.onclick = () => o.say && o.say(o.target);
    if (me) me.onclick = () => play(o.audio);
    return { ok: n, total: ws.length };
  }
  /** Chép khối phản hồi nói vào tấm phản hồi (trước nút Tiếp tục) – thân bài bị làm mờ sau khi chấm */
  function sheet(foot, o) {
    if (!foot || !o) return;
    const box = g.document.createElement('div'); box.className = 'sw-fb'; speak(box, o);
    const nx = foot.querySelector('#lsnNext'), row = nx && nx.closest('.lsn-nextrow') || nx;
    if (row && row.parentElement) row.parentElement.insertBefore(box, row); else foot.appendChild(box);
  }
  /** Micro bị từ chối → bước xếp câu cùng câu (câu nói nếu ≥ 3 từ, không thì câu ví dụ của thẻ). E = LessonEngine. → bài mới hoặc null */
  function toBuild(it, E) {
    if (!it || !E) return null;
    const s = toks(it.answer).length >= 3 ? it.answer : (it.card && it.card.ex) || '', w = E.toks(s);
    if (w.length < 3 || w.length > 10) return null;
    const o = Object.assign({}, it, { type: 'build', sent: s, answer: w.join(' '), prompt: (it.alt && it.alt.tr) || '', tiles: E.shuffle(w, E.rng(w.join('').length * 7 + 3)), hints: E.HINTS.build, swMic: 1 });
    delete o.alt; return o;
  }

  // ---------- Viết ----------
  // So từ (LCS): từ của câu đã sửa không có trong câu gốc → tô màu
  function marks(a, b) {
    const A = String(a).split(/\s+/).filter(Boolean), B = String(b).split(/\s+/).filter(Boolean);
    const L = Array.from({ length: A.length + 1 }, () => new Array(B.length + 1).fill(0));
    for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const out = []; let i = 0, j = 0;
    while (j < B.length) { if (i < A.length && A[i] === B[j]) { out.push(esc(B[j])); i++; j++; } else if (i < A.length && L[i + 1][j] >= L[i][j + 1]) i++; else { out.push(`<mark class="sw-fix">${esc(B[j])}</mark>`); j++; } }
    return out.join(' ');
  }
  const SEV = { grammar: 0, spelling: 1, punct: 2 }, sev = x => (x.type in SEV ? SEV[x.type] : 3);
  const need = n => (g.App && g.App.need ? Promise.resolve(g.App.need(n)).catch(() => 0) : Promise.resolve());
  /** Chấm + sửa một câu. → Promise<{ state: 'noword'|'short'|'ok'|'fixed', fixed, why, src: 'rules'|'ai'|'' }> */
  async function fix(text, word, o = {}) {
    const s = String(text || '').trim().slice(0, 300);
    if (!s || !word || !(wordRe(word).test(s) || (o.E && o.E.findWord && o.E.findWord(s, word)))) return { state: 'noword', fixed: s, why: '', src: '' };
    if (toks(s).length < 3) return { state: 'short', fixed: s, why: '', src: '' };
    let out = s, why = '', src = '';
    if (!g.LK_WRITE && o.rules !== false) await need('fixer');
    if (g.LK_WRITE) {
      const iss = g.LK_WRITE.check(s).filter(x => x && x.type !== 'style' && x.reps && x.reps[0] != null && x.e > x.s).sort((x, y) => y.s - x.s);
      let last = Infinity; for (const x of iss) { if (x.e > last) continue; out = out.slice(0, x.s) + x.reps[0] + out.slice(x.e); last = x.s; }
      if (iss.length) { const f = iss.slice().sort((x, y) => sev(x) - sev(y) || x.s - y.s)[0]; why = t(f.title) + (f.why ? ' – ' + t(f.why) : ''); src = 'rules'; } // Vì sao = lỗi nặng nhất (ngữ pháp > chính tả > dấu câu/viết hoa), cùng mức thì lỗi đầu câu
    }
    if (o.ai !== false) {
      if (!g.AILocal) await need('ailocal');
      try { const r = g.AILocal && await g.AILocal.proofread(out, { timeout: 4000 }); const c = r && typeof r.corrected === 'string' ? r.corrected.trim() : ''; // không cho phép tải: mô hình chưa có → null
        if (c && c !== out && wordRe(word).test(c)) { out = c; src = 'ai'; if (!why) why = t('Đã sửa ngữ pháp và chính tả cho tự nhiên hơn.'); } } catch (e) { /* không AI: giữ bản theo luật */ }
    }
    return out !== s ? { state: 'fixed', fixed: out, why, src } : { state: 'ok', fixed: s, why: '', src };
  }
  /** Vẽ kết quả viết vào el. r: kết quả fix() · o: { text, word, sample } */
  function writeFb(el, r, o) {
    if (!el || !r) return;
    const sample = o.sample ? `<p class="sw-smp small"><b>${esc(t('Câu mẫu'))}:</b> <span lang="en">${esc(o.sample)}</span></p>` : '';
    if (r.state === 'noword' || r.state === 'short') { el.innerHTML = `<p class="sw-tip" role="status">${ic('lightbulb')}<span>${esc(r.state === 'noword' ? t('Câu cần có từ “{w}”.', { w: o.word }) : t('Viết ít nhất 3 từ nhé.'))}</span></p>`; return; }
    el.innerHTML = r.state === 'ok'
      ? `<div class="sw-wr ok" role="status"><p class="sw-h">${ic('check_circle')}<span>${esc(t('Câu tốt!'))}</span></p>${sample}</div>`
      : `<div class="sw-wr" role="status"><p class="sw-h">${ic('spellcheck')}<span>${esc(t('Câu đã sửa'))}</span></p><p class="sw-fixed" lang="en">${marks(o.text, r.fixed)}</p>${r.why ? `<p class="sw-why small"><b>${esc(t('Vì sao?'))}</b> ${esc(r.why)}</p>` : ''}${sample}</div>`;
  }

  const micNote = () => t('Micro chưa bật – chuyển sang xếp câu.');
  g.SpeakWrite = { on, arm, track, words, speak, sheet, toBuild, micNote, fix, writeFb, marks };
  if (g.App) g.App.swArm = arm; // d0.js flags: nhóm thử/đối chứng vào bảng D0
})(typeof window !== 'undefined' ? window : globalThis);
