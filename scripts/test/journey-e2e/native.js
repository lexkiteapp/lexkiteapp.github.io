/* journey-e2e – hành trình 1–3 chạy TRONG WebView của app gốc (iOS: harness.js E2E_MODE=journey · Android: journey-e2e/android.mjs qua DevTools).
 * Cùng kịch bản với bản web (scripts/test/journey-e2e.mjs) nhưng chỉ dùng DOM; mỗi pha trả [lỗi]. Tải lại giữa các pha do bộ chạy lo.
 * Cần checks.js (window.LKJC) nạp trước. */
(function (W) {
  'use strict';
  const D = document, sleep = ms => new Promise(r => setTimeout(r, ms));
  const vis = s => { const e = typeof s === 'string' ? D.querySelector(s) : s; return !!(e && W.LKJC && LKJC.vis(e)); };
  const wait = async (s, ms = 10000) => { const end = Date.now() + ms; while (Date.now() < end) { if (vis(s)) return true; await sleep(200); } return false; };
  const click = async (s, ms = 400, w = 8000) => { if (!(await wait(s, w))) throw new Error('không thấy ' + s + ' (chờ ' + w / 1000 + ' s) · hash=' + location.hash + ' · ' + String((D.getElementById('view') || D.body).innerText || '').replace(/\s+/g, ' ').slice(0, 140)); const e = D.querySelector(s); e.scrollIntoView({ block: 'center' }); e.click(); await sleep(ms); };
  const toLast = async () => { for (let i = 0; i < 8 && !vis('#go'); i++) await click('#obNext', 250); }; // thiết lập từng bước (onboard.js)
  // Chờ đích sau bước thiết lập: #go lưu cài đặt + thêm từ theo chủ đề trước khi chuyển (13/11: sleep cố định 1,5 s → '→ #/placement' đỏ ngẫu nhiên trên CI chậm)
  const hashIs = async (re, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end && !re.test(location.hash)) await sleep(200); return re.test(location.hash); };
  const go = async h => { location.hash = h; await sleep(1100); };
  const ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const askOn = () => vis('#modal:not([hidden]) #raY');
  // Hộp chúc mừng (lên cấp…) mở giữa chừng → đóng như người dùng (không đụng hộp hỏi nhắc học #raY – hành trình 1 kiểm riêng)
  const dismiss = async () => { const m = D.getElementById('modal'); if (m && !m.hidden && !askOn()) { const b = m.querySelector('[data-close]'); if (b) { b.click(); await sleep(300); } } };
  async function learn() { // "Học thông minh" có thể chen câu trắc nghiệm (.option) giữa các thẻ → chọn đáp án đúng (data-o = từ đang hỏi) rồi "Tiếp"
    for (let i = 0, end = Date.now() + 90000; Date.now() < end && !vis('.study-wrap .celebrate'); i++) { await dismiss();
      if (vis('#nextQ')) await click('#nextQ', 450);
      else if (vis('#known')) await click('#known', 450); else if (vis('#gotIt')) await click('#gotIt', 450);
      else if (vis('.study-wrap #skip')) await click('.study-wrap #skip', 500); // câu gõ/nghe-gõ: "Không biết – xem đáp án"
      else if (vis('.study-wrap .option')) { const w = ((D.querySelector('.study-wrap .q-card .entry-word') || {}).textContent || '').trim(), os = [...D.querySelectorAll('.study-wrap .option')]; await sleep(300); (os.find(o => o.dataset.o === w) || os[0]).click(); await sleep(500); }
      else await sleep(600); }
    return wait('.study-wrap .celebrate', 15000); }
  function mk(tag) { const bad = []; return { bad, ok: (c, m) => { if (!c) bad.push('[' + tag + '] ' + m); return !!c; }, audit: s => { for (const b of LKJC.audit(s)) bad.push('[' + tag + '] ' + b.t + ': ' + b.msg); } }; }
  async function reset() { // hồ sơ mới cho hành trình 1 (giữ trạng thái bộ chạy __e2e + ngôn ngữ)
    const keep = {}; for (const k of ['__e2e', 'vb.uiLang', '__lkj']) if (ls(k) != null) keep[k] = ls(k);
    try { localStorage.clear(); for (const [k, v] of Object.entries(keep)) localStorage.setItem(k, v); localStorage.setItem('lk.e2e', '1'); } catch (e) { /* */ }
    // deleteDatabase bị CHẶN vì chính trang đang giữ kết nối 'lexkite' (core.js không có onversionchange) → hồ sơ cũ còn nguyên sau tải lại, setup chuyển thẳng #/home (13/11, iOS: 'không thấy [data-track]' · hash=#/home · "Day 2/3").
    // Xoá SẠCH bảng kv bằng kết nối thứ hai (không bị chặn) thay vì xoá cả CSDL.
    await new Promise(r => { try { const q = indexedDB.open('lexkite', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onerror = q.onblocked = () => r();
      q.onsuccess = () => { const db = q.result, done = () => { try { db.close(); } catch (e) { /* */ } r(); }; try { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').clear(); tx.oncomplete = tx.onerror = tx.onabort = done; } catch (e) { done(); } }; } catch (e) { r(); } setTimeout(r, 5000); });
    return []; // bộ chạy Android coi kết quả không phải mảng = trang tải lại giữa chừng
  }
  // Người dùng mới trên app thật gặp "bài đầu 60 giây" (firstlesson.js, #2281) trước màn thiết lập; bản web chạy ?sandbox=1 nên không thấy. play: làm hết 5 câu, không thì bấm Bỏ qua.
  async function firstLesson(play) {
    await wait('#flSkip, #noAcct, [data-track]', 10000);
    if (!vis('#flSkip')) return;
    if (!play) return click('#flSkip', 600);
    for (let i = 0; i < 30 && !vis('#flGo'); i++) { const b = D.querySelector('#flCh button:not([disabled])'); if (b) b.click(); await sleep(450); }
    await click('#flGo', 600); }
  const DAY = 864e5;
  const P = {
    reset,
    async j1a() { const t = mk('j1'); t.ok(!askOn(), 'không hỏi nhắc lúc mở app'); await go('#/welcome/setup');
      // Người dùng MỚI chưa làm bài kiểm tra đầu vào: bộ chạy xoá kho rồi tải lại nhưng app có thể ghi lại hồ sơ cũ trước khi trang đóng (13/11 en: settings.placement còn → chọn 'kiểm tra' vào thẳng #/home). Chỉ làm sạch bộ nhớ của lượt này, không đổi mã app.
      try { const st = W.App && W.App.state && W.App.state.settings; if (st && st.placement) delete st.placement; } catch (e) { /* */ }
      await firstLesson(true); if (vis('#noAcct')) await click('#noAcct'); await click('[data-track]'); await click('#obNext', 250); await click('[data-lv="test"]'); await toLast(); await click('#go', 100);
      t.ok(await hashIs(/placement/), '→ #/placement'); await click('#go', 600);
      for (let i = 0; i < 26 && !vis('.pl-result'); i++) { const o = D.querySelectorAll('.pl-wrap .option[data-k]:not([data-k="-1"])'); if (o.length) o[i % 2 ? 1 : 0].click(); await sleep(520); }
      t.ok(await wait('.pl-result', 20000), 'kiểm tra đầu vào xong'); t.ok(!askOn(), 'không hỏi sau kiểm tra đầu vào');
      await go('#/day/1'); await click('.dayv2-steps a[data-step="learn"]', 1200); t.ok(await learn(), 'xong bài đầu');
      const asked = await wait('#modal:not([hidden]) #raY', 6000); t.ok(asked, 'hỏi nhắc học sau bài đầu'); t.audit('soft-ask');
      if (asked) { await click('#raN', 500); t.ok(D.getElementById('modal').hidden, '"Để sau" đóng hộp'); { let r = ls('lk.reask'); try { r = typeof r === 'string' ? JSON.parse(r) : r; } catch (e) { r = null; } t.ok(r && r.n === 1 && r.no === 1 && r.at > 0, 'ghi lk.reask {n:1, "để sau"}'); } }
      return t.bad; },
    async j1b() { const t = mk('j1'); t.ok(!/welcome/.test(location.hash), 'tải lại: không về màn chào'); await go('#/day/1'); await click('.dayv2-steps a[data-step="learn"]', 1000); await learn(); await sleep(3500); t.ok(!askOn(), 'sau tải lại: không hỏi lại'); t.audit('j1b'); return t.bad; },
    async j2s() { const t = mk('j2'); await go('#/welcome/setup'); await firstLesson(false); if (vis('#noAcct')) await click('#noAcct'); await click('[data-track]'); await click('#obNext', 250); await click('[data-lv]:not([data-lv="test"])'); await toLast(); await click('#go', 100); const lesson = await hashIs(/#\/practice\/learn\?src=/); t.ok(lesson, 'thiết lập → vào thẳng bài 1 (đang ở ' + location.hash + ')'); return t.bad; },
    async j2a() { const t = mk('j2'); await go('#/home'); t.ok(!/welcome/.test(location.hash), 'quay lại: vào thẳng trang chủ'); t.audit('home'); await go('#/day/1'); await wait('.dayv2-steps a[data-step="learn"]', 10000);
      const gl = D.querySelector('.dayv2-steps a[data-step="gl"]'), pr = D.querySelector('.dayv2-steps a[data-step="pr"]'); t.ok(gl, 'có bước ngữ pháp'); t.ok(pr, 'có bước phát âm');
      if (gl) { await click('.dayv2-steps a[data-step="gl"]', 1200); if (!/view=full/.test(location.hash)) await go(location.hash.split('?')[0] + '?view=full'); for (const it of D.querySelectorAll('#gQuiz .q-item')) { const b = it.querySelector('.opts button'); b && b.click(); await sleep(250); } await go('#/day/1'); t.ok(await wait('.dayv2-steps a[data-step="gl"].ok', 10000), 'ngữ pháp xong'); }
      if (pr) { await click('.dayv2-steps a[data-step="pr"]', 1200); await wait('#view .q-item, #startPairs', 8000);
        if (!D.querySelector('#view .q-item') && vis('#startPairs')) { await click('#startPairs', 900); for (let r = 0; r < 10 && !vis('#startPairs2'); r++) { const o = D.querySelector('#pairGame .option'); o && o.click(); await sleep(1100); } }
        for (const it of D.querySelectorAll('.q-item')) { const b = it.querySelector('.opts button'); b && b.click(); await sleep(250); } await go('#/day/1'); t.ok(await wait('.dayv2-steps a[data-step="pr"].ok', 10000), 'phát âm xong'); }
      await click('.dayv2-steps a[data-step="learn"]', 1000); t.ok(await learn(), 'xong Học từ mới'); t.ok(await wait('.celebrate .path-reward', 15000), 'màn Tiếp theo'); await sleep(2500); t.audit('whats-next');
      await go('#/confidence/salary'); await click('#cfGo', 700); for (let i = 0; i < 8 && !vis('#cfRp'); i++) { if (vis('#cfSkip')) await click('#cfSkip', 500); else if (vis('#cfNext')) await click('#cfNext', 500); else await sleep(500); }
      if (t.ok(vis('#cfRp'), 'tới bước nhập vai')) { await click('#cfRp', 1500); t.ok(/\bB2\b/.test(D.getElementById('view').innerText), 'nhập vai B2'); }
      await go('#/roleplay/salary'); await wait('#view [role="group"] [data-lv][aria-pressed="true"]', 8000); const lv = D.querySelector('#view [role="group"] [data-lv][aria-pressed="true"]'); /* như bản web (#2891) */ t.ok(lv && /B2/.test(lv.innerText), 'mức B2 chọn sẵn'); t.audit('roleplay'); return t.bad; },
    async j2b() { const t = mk('j2'); await go('#/day/1'); t.ok(D.querySelectorAll('.dayv2-steps a.ok').length >= 1, 'tải lại: tiến độ còn'); return t.bad; },
    async j3a() { const t = mk('j3'), now = Date.now(), S = { ef: 2.5, interval: 3, reps: 3, lapses: 0, due: now - DAY, last: now - 4 * DAY, step: 0, S: 3, D: 4 };
      const words = [['resilience', 'khả năng phục hồi'], ['sustainable', 'bền vững'], ['negotiate', 'đàm phán'], ['budget', 'ngân sách'], ['deadline', 'hạn chót']];
      for (const [w] of words) await Core.Cards.remove(w).catch(() => {});
      for (const [w, vi] of words) { await Core.Cards.add({ word: w, vi, pos: 'noun' }, w === 'resilience' ? { text: 'Dense canopies improve the resilience of neighbourhoods during heatwaves.', source: 'https://www.bbc.com/', title: 'Forests' } : undefined).catch(() => {}); await Core.Cards.patch(w, c => { c.srs = { ...S }; }).catch(() => {}); }
      const mine = new Set(words.map(x => x[0])), all0 = await Core.Cards.all(); // thẻ khác (học ở hành trình 1–2) dời hạn → phiên ôn chỉ 5 thẻ hạt giống
      for (const w of Object.keys(all0)) if (!mine.has(w)) await Core.Cards.patch(w, c => { const s = c.srs || {}; c.srs = { ...s, reps: Math.max(1, s.reps || 0), last: s.last || now - DAY, due: now + 30 * DAY }; }).catch(() => {}); // thẻ MỚI (reps 0, chưa last) vào hàng đợi bất kể hạn (study.js buildQueue) → đánh dấu đã ôn để không chen vào phiên
      App.state.cards = await Core.Cards.all(); await go('#/review'); await sleep(800);
      const modes = ['flip', 'type', 'audio'], seen = new Set(); let own = false;
      for (let i = 0; i < 45 && !vis('.rev-done'); i++) { if (i) t.audit('review'); await dismiss(); const sel = D.getElementById('rmSel'); if (sel) { sel.value = modes[i % 3]; sel.dispatchEvent(new Event('change', { bubbles: true })); await sleep(500); }
        if (vis('figure.rctx.own')) own = true;
        if (vis('#typeIn')) { seen.add('type'); const x = D.getElementById('typeIn'); x.value = 'zzz'; x.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await sleep(600); }
        else if (vis('[data-opt="0"]')) { seen.add('audio'); await click('[data-opt="0"]', 600); } else if (vis('#flipBtn')) { seen.add('flip'); await click('#flipBtn', 400); }
        if (vis('[data-grade="2"]')) await click('[data-grade="2"]', 700); else await sleep(500); } // "Tốt" như bản web (journey-e2e.mjs j3): gợi ý sau câu sai là "Lại" → thẻ quay lại bước học trong phiên, 45 lượt không đủ (iOS en đọng ở 22 · 1 thẻ còn lại)
      t.ok(own, 'thẻ "câu của bạn"'); t.ok(seen.size === 3, 'đủ 3 kiểu: ' + [...seen]); t.ok(await wait('.rev-done', 6000), 'xong phiên ôn'); return t.bad; },
    async j3b() { const t = mk('j3'), c = await Core.Cards.all(); for (const w of ['resilience', 'sustainable', 'negotiate']) t.ok(c[w] && c[w].srs.due > Date.now(), 'điểm "' + w + '" còn sau tải lại'); t.ok(c.resilience && /canopies/.test(c.resilience.ctx || ((c.resilience.contexts || [])[0] || {}).text || ''), 'ctx còn'); return t.bad; },
  };
  W.LKJN = P;
})(window);
