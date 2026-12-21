/* Tài khoản & đồng bộ đám mây: đăng nhập Google bằng Firebase Auth.
 * Local-first (docs/SYNC-DRIVE.md): IndexedDB là nguồn thật; khi LK_SYNC.drive bật và người học cho quyền drive.appdata lúc đăng nhập
 * → đồng bộ thẳng với Google Drive appDataFolder của CHÍNH họ (js/sync-drive.js, tải lười, 0 USD ở mọi quy mô).
 * Còn lại (Apple, từ chối Drive, phiên đăng nhập từ trước bản cập nhật) → đường cũ Cloudflare D1 qua /api/sync (functions/api/sync.js),
 * tài liệu meta + cards_0..n. Gộp 2 chiều xác định (giao hoán, lũy đẳng) theo hoạt động gần nhất + dấu xóa.
 */
(function () {
  const { Store, Cards } = Core;
  const { $, esc, toast } = UI;
  const App = window.App;
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const NB = 32; // số nhóm thẻ cố định (mỗi nhóm < 1 MiB với tới ~90.000 thẻ)
  const bucketOf = k => { let x = 2166136261; for (let i = 0; i < k.length; i++) { x ^= k.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0) % NB; };

  const Sync = { user: null, status: 'idle', lastSync: 0 };
  window.Sync = Sync;
  Sync.league = (op, extra, signal) => league(op, extra, signal); Sync.pushLeague = () => pushLeague();
  window.addEventListener('hashchange', () => pushLeague()); // XP mới → cập nhật bảng xếp hạng khi chuyển trang
  let fb = null, db = null, timer = null, box = null, signing = false;
  // Cùng tên miền → gọi thẳng; app/add-on/bản xem trước → gọi về lexkite.com
  const API = /(^|\.)lexkite\.(com|pages\.dev)$/.test(location.hostname) ? '/api/sync' : 'https://lexkite.com/api/sync';
  const LG = API.replace('/api/sync', '/api/league');
  const weekXp = async () => { const gm = await Core.Store.get('game', null); if (!gm || !gm.days) return 0; const d = new Date(), mon = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - (d.getUTCDay() + 6) % 7); let x = 0; for (const [k, v] of Object.entries(gm.days)) if (Date.parse(k + 'T00:00:00Z') >= mon - 864e5 / 2 && v && v.xp) x += v.xp; return x; };
  async function league(op, extra = {}, signal) {
    if (!Sync.user) return { member: null, auth: false };
    const body = { op, ...extra, ...(op === 'xp' ? { xp: await weekXp() } : {}) };
    const r = await fetch(LG, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await Sync.user.getIdToken() }, body: JSON.stringify(body), signal });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'league'), { code: j.error });
    try { localStorage.setItem('lk.league', j.member ? '1' : '0'); } catch (e) { /* bỏ qua */ }
    return j;
  }
  let lgAt = 0;
  const pushLeague = () => { let on = '0'; try { on = localStorage.getItem('lk.league') || '0'; } catch (e) { /* bỏ qua */ } if (on !== '1' || !Sync.user || Date.now() - lgAt < 300000) return; lgAt = Date.now(); league('xp').catch(() => {}); };
  async function api(body, tries = 0) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await Sync.user.getIdToken() }, body: JSON.stringify(body) });
    if (r.status === 429) {
      const j = await r.json().catch(() => ({}));
      if ((j.error === 'too-fast' || j.msg === 'quota.burst') && tries < 2) { await new Promise(res => setTimeout(res, Math.min(30, (+j.wait || 5) + 1) * 1000)); return api(body, tries + 1); }
      throw Object.assign(new Error('quota'), { code: 'resource-exhausted', retry: +j.retry || 0 });
    }
    if (r.status === 409) { const j = await r.json().catch(() => ({})); if (j.error === 'shrink') throw Object.assign(new Error('shrink'), { code: 'shrink' }); }
    if (!r.ok) throw new Error('sync ' + r.status);
    return r.json();
  }

  const isNative = !!(window.VBNative && window.VBNative.is);
  const nativeAuth = isNative && !!(window.LK_NATIVE_AUTH && LK_NATIVE_AUTH[VBNative.platform]) && !!(window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.FirebaseAuthentication);
  const nativeIOS = nativeAuth && VBNative.platform === 'ios';
  const supported = !Store.isExtension && !Store.sandbox && window.FIREBASE_CONFIG && (nativeAuth || (!isNative && location.protocol.startsWith('http')));
  const noAuth = isNative && !nativeAuth; // → ẩn mọi lối đăng nhập
  Sync.native = nativeAuth; Sync.can = !noAuth;

  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  let initP = null;
  const init = () => initP || (initP = init0().catch(e => { initP = null; throw e; }));
  async function init0() {
    if (!supported || fb) return;
    let onAuth;
    if (nativeAuth) { // app gốc: phiên do SDK Firebase gốc giữ; Sync.reauth thay popup khi xóa tài khoản
      if (!window.NativeAuth) await loadScript('js/native-auth.js');
      fb = NativeAuth; Sync.reauth = () => NativeAuth.reauth();
      onAuth = cb => NativeAuth.onChange(cb);
    } else {
      if (!window.firebase) { await loadScript(SDK + 'firebase-app-compat.js'); await loadScript(SDK + 'firebase-auth-compat.js'); } // chỉ cần đăng nhập – không tải Firestore SDK (nhẹ hơn ~100 KB)
      fb = firebase.initializeApp(FIREBASE_CONFIG);
      onAuth = cb => firebase.auth().onAuthStateChanged(cb);
      // Đăng nhập chuyển hướng (popup bị chặn): token Drive nằm trong kết quả
      if (firebase.auth().getRedirectResult) firebase.auth().getRedirectResult().then(async r => { if (driveOn() && await takeTok(r)) start(); }).catch(() => {});
    }
    db = true;
    onAuth(async u => {
      Sync.user = u; Sync.ready = true; authDone(); App.state.user = u ? { uid: u.uid, displayName: u.displayName, email: u.email, photoURL: u.photoURL } : null;
      try { if (u) localStorage.setItem('lk.acct', JSON.stringify({ displayName: u.displayName || '', photoURL: u.photoURL || '' })); else localStorage.removeItem('lk.acct'); } catch (e) { /* bỏ qua */ }
      App.updateChrome(); render();
      if (u && /[?&]delete=account\b/.test(location.hash)) Sync.deleteAccount();
      try { if (u && localStorage.getItem('lk.cls') === '1') App.need('classroom'); } catch (e) { /* học sinh lớp học: ghi tiến độ bài được giao */ }
      if (u) { if (!signing) await start(); extLinked(); }
      else nudgeLogin();
    });
  }

  // ---------- Gộp dữ liệu ----------
  const activity = c => Math.max(c.srs && c.srs.last || 0, c.added || 0, c.mod || 0);
  const arr = x => Array.isArray(x) ? x : []; // dữ liệu hỏng/bản cũ: contexts/rl không phải mảng → coi như rỗng (một thẻ hỏng không được chặn cả lần đồng bộ)
  // Gộp THEO TRƯỜNG (hai thanh ghi "ghi sau thắng" độc lập – đồng hồ ở core.js Cards.fc / Cards.sc):
  //   · các trường (nghĩa, ghi chú, ngữ cảnh, added…) lấy của bên sửa trường mới hơn (fm); · srs lấy của bên ghi srs mới hơn (sm – ôn, đặt lại, hoàn tác).
  // Sửa ghi chú ở máy này không còn đè lượt ôn ở máy kia, và ngược lại. Hòa đồng hồ → so chuỗi ổn định (giao hoán, kết hợp, lũy đẳng).
  // Kết quả luôn mang fm/sm và mod = max(fm, sm) ≥ mod hai bên → bản app cũ (gộp nguyên thẻ theo hoạt động) không bao giờ coi bản gộp là cũ hơn.
  // Đồng hồ thẻ – PHẢI trùng core.js (stamp): có dấu khi mod === max(fm, sm); không dấu (thẻ cũ / app cũ ghi) → trường theo hoạt động (luật cũ), srs theo srs.last
  const cnum = x => (typeof x === 'number' && isFinite(x) ? x : 0);
  const stamped = c => typeof c.fm === 'number' && typeof c.sm === 'number' && c.mod === Math.max(c.fm, c.sm);
  const fc = c => (stamped(c) ? c.fm : Math.max(cnum(c.srs && c.srs.last), cnum(c.added), cnum(c.mod))); // không dấu: đúng "hoạt động" của luật cũ
  const sc = c => (stamped(c) ? c.sm : cnum(c.srs && c.srs.last));
  const fpart = c => { const o = { ...c }; for (const k of ['srs', 'rl', 'mod', 'fm', 'sm']) delete o[k]; return o; };
  const tkey = c => { const o = fpart(c); delete o.contexts; return o; }; // khóa phân xử khi hòa: bỏ contexts (đằng nào cũng hợp; bản qua mạng có thể thêm contexts: [])
  function mergeCards(a, b, deleted = {}) {
    const out = Object.assign(Object.create(null), a); // không kế thừa prototype (thẻ "constructor"…)
    for (const [k, c] of Object.entries(b)) {
      if (!c || typeof c !== 'object') continue; // mục rỗng/hỏng từ thiết bị khác: bỏ, giữ bản hiện có
      const mine = out[k];
      if (!mine || typeof mine !== 'object') { out[k] = c; continue; }
      if (stable(mine) === stable(c)) continue; // giống hệt → giữ nguyên (lũy đẳng, không thêm dấu)
      const fm = Math.max(fc(mine), fc(c)), sm = Math.max(sc(mine), sc(c));
      const tm = stable(tkey(mine)), tc = stable(tkey(c)); // hòa đồng hồ → so trường; trường cũng giống → so ngữ cảnh (thứ tự hợp "bên thắng trước" phải xác định)
      const fRemote = fc(c) > fc(mine) || (fc(c) === fc(mine) && (tc > tm || (tc === tm && stable(arr(c.contexts)) > stable(arr(mine.contexts)))));
      const sRemote = sc(c) > sc(mine) || (sc(c) === sc(mine) && stable(c.srs == null ? null : c.srs) > stable(mine.srs == null ? null : mine.srs));
      const fw = fRemote ? c : mine, fl = fRemote ? mine : c, srs = (sRemote ? c : mine).srs;
      const win = { ...fpart(fw) };
      if (srs !== undefined) win.srs = srs;
      const cx = [...arr(fw.contexts), ...arr(fl.contexts).filter(x => !arr(fw.contexts).some(y => y && x && y.text === x.text))].slice(0, 5);
      if (cx.length || Array.isArray(mine.contexts) || Array.isArray(c.contexts)) win.contexts = cx; else delete win.contexts; // có ở bên nào thì giữ (đối xứng); không bên nào có → không thêm contexts: []
      const rl = [...new Set([...arr(mine.rl), ...arr(c.rl)])].sort((x, y) => x - y).slice(-50); // nhật ký ôn: hợp 2 máy
      if (rl.length) win.rl = rl;
      win.fm = fm; win.sm = sm; win.mod = Math.max(fm, sm);
      out[k] = win;
    }
    // Thẻ đã xóa (ở bất kỳ thiết bị nào) sau lần hoạt động cuối → bỏ
    for (const [k, t] of Object.entries(deleted)) if (out[k] && activity(out[k]) < t) delete out[k];
    return out;
  }
  const ord = f => (a, b) => a && b && stable(b) < stable(a) ? f(b, a) : f(a, b);
  const mergeStats = ord(mergeStats0);
  function mergeStats0(a, b) {
    const days = { ...a.days };
    for (const [k, v] of Object.entries(b.days || {})) days[k] = Math.max(days[k] || 0, v);
    const nt = (a.newToday && b.newToday && a.newToday.day === b.newToday.day) ? { day: a.newToday.day, n: Math.max(a.newToday.n, b.newToday.n) } : (a.newToday && a.newToday.day > (b.newToday || {}).day ? a.newToday : b.newToday || a.newToday);
    const ha = Array.isArray(a.hours) ? a.hours : [], hb = Array.isArray(b.hours) ? b.hours : []; // giờ hay học (nhắc thông minh)
    const hours = ha.length || hb.length ? Array.from({ length: 24 }, (_, i) => Math.max(ha[i] || 0, hb[i] || 0)) : undefined;
    return { days, newToday: nt, ...(hours ? { hours } : {}) };
  }
  // Gộp bảng điểm 2 thiết bị: giữ điểm cao nhất của mỗi bài
  const maxMerge = (x = {}, y = {}) => { const o = { ...(x || {}) }; for (const [k, v] of Object.entries(y || {})) o[k] = typeof v === 'number' && typeof o[k] === 'number' ? Math.max(o[k], v) : (o[k] != null ? o[k] : v); return o; };
  // Tiến độ làm đề Cambridge (game.camProg[đề:phần][ô] = {v,t}; ô '~' = mốc làm lại/nộp): từng ô thắng theo t mới hơn, hòa → so chuỗi (giao hoán, lũy đẳng); ô cũ hơn mốc bị bỏ
  function mergeCamProg(a, b) {
    const o = {}, A = a || {}, B = b || {};
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
      const x = A[k] || {}, y = B[k] || {}, m = {};
      for (const q of new Set([...Object.keys(x), ...Object.keys(y)])) {
        const u = x[q], v = y[q];
        m[q] = !u ? v : !v ? u : (v.t > u.t || (v.t === u.t && stable(v) > stable(u))) ? v : u;
      }
      const cut = m['~'] ? +m['~'].t || 0 : 0;
      for (const q of Object.keys(m)) if (q !== '~' && (+m[q].t || 0) <= cut) delete m[q];
      if (Object.keys(m).length) o[k] = m;
    }
    return o;
  }
  const camProg = (a, b) => { const m = mergeCamProg(a.camProg, b.camProg); return Object.keys(m).length ? m : undefined; };
  const mergeGame = ord(mergeGame0);
  function mergeRet(a, b) {
    if (!b) return a; if (!a) return b;
    const ev = {}; for (const src of [a.ev || {}, b.ev || {}]) for (const [id, arr] of Object.entries(src)) ev[id] = [...new Set([...(ev[id] || []), ...arr])].sort().slice(0, 7);
    const lead = (+b.frameAt || 0) > (+a.frameAt || 0) ? b : a;
    return { ms: { ...(b.ms || {}), ...(a.ms || {}) }, own: { ...(b.own || {}), ...(a.own || {}) }, evDone: { ...(b.evDone || {}), ...(a.evDone || {}) }, ev, opened: Math.max(+a.opened || 0, +b.opened || 0), frame: lead.frame || '', frameAt: +lead.frameAt || 0 };
  }
  function mergeGame0(a, b) {
    if (!b) return a; if (!a) return b;
    const days = { ...a.days };
    for (const [k, v] of Object.entries(b.days || {})) { days[k] = { ...(days[k] || {}) }; for (const [m, n] of Object.entries(v && typeof v === 'object' ? v : {})) days[k][m] = Math.max(days[k][m] || 0, n); }
    const total = { ...a.total }; for (const [m, n] of Object.entries(b.total || {})) total[m] = Math.max(total[m] || 0, n);
    const best = { ...a.best }; if (b.best && b.best.match) best.match = Math.min(best.match || 1e9, b.best.match);
    const unitDone = { ...(b.unitDone || {}) };
    for (const [k, v] of Object.entries(a.unitDone || {})) unitDone[k] = Math.max(unitDone[k] || 0, v);
    // Lượt đóng băng: lấy theo bản nhiều XP hơn (tiến độ mới hơn); ngày đã đóng băng: hợp 2 bên
    const lead = (b.xp || 0) > (a.xp || 0) ? b : a;
    return { ...b, ...a, xp: Math.max(a.xp || 0, b.xp || 0), days, total, best, unitDone, freezes: lead.freezes || 0, freezeAt: Math.max(a.freezeAt || 0, b.freezeAt || 0), frozen: { ...(b.frozen || {}), ...(a.frozen || {}) },
      listenDone: maxMerge(a.listenDone, b.listenDone), grammarDone: maxMerge(a.grammarDone, b.grammarDone), pronDone: maxMerge(a.pronDone, b.pronDone), listenBest: maxMerge(a.listenBest, b.listenBest), rtype: (() => { const o = { ...(b.rtype || {}) }; for (const [k, v] of Object.entries(a.rtype || {})) if (!o[k] || (v && v.t) > o[k].t) o[k] = v; return o; })(), toeicBest: (a.toeicBest || {}).total >= ((b.toeicBest || {}).total || 0) ? a.toeicBest : b.toeicBest, badges: { ...b.badges, ...a.badges }, readDone: { ...(b.readDone || {}), ...(a.readDone || {}) }, questsDone: { ...(b.questsDone || {}), ...(a.questsDone || {}) }, ...((a.ret || b.ret) ? { ret: mergeRet(a.ret, b.ret) } : {}), ...((a.camBest || b.camBest) ? { camBest: maxMerge(a.camBest, b.camBest) } : {}), ...(camProg(a, b) ? { camProg: camProg(a, b) } : {}) };
  }

  const pruneDel = d => { const cut = Date.now() - 90 * 864e5; for (const k of Object.keys(d)) if (d[k] < cut) delete d[k]; return d; };

  // ---------- Cầu nối với add-on Chrome (cùng máy) ----------
  let extReady = false;
  // Phân tích theo tài khoản (D1 users.lang / users.plat, trang quản trị): ngôn ngữ giao diện + 'ext' khi máy có add-on (cầu nối từng chào trên trình duyệt này).
  // Add-on không tự đồng bộ (đi qua web) nên Origin luôn là web → máy chủ chỉ nhận gợi ý 'ext' khi Origin là web. Không gửi gì khác về máy/người dùng.
  const EXT_SEEN = 'lk.extSeen';
  const who = () => { const o = {}; try { if (window.I18N && I18N.lang) o.lang = String(I18N.lang()); } catch (e) { /* bỏ qua */ } let ext = extReady; try { ext = ext || localStorage.getItem(EXT_SEEN) === '1'; } catch (e) { /* riêng tư */ } if (ext) o.plat = 'ext'; return o; };
  window.addEventListener('message', e => { if (e.source === window && e.data && e.data.lkBridge === 'hello') { extReady = true; try { localStorage.setItem(EXT_SEEN, '1'); } catch (x) { /* riêng tư */ } extCall('lang', { lang: I18N.lang() }); extPull(); } }); // add-on dùng cùng ngôn ngữ; sẵn sàng muộn vẫn kéo từ về // add-on dùng cùng ngôn ngữ giao diện với web
  const extCall = (op, data) => new Promise(res => {
    if (!extReady) return res(null);
    const id = Math.random().toString(36).slice(2);
    const on = e => { if (e.source === window && e.data && e.data.lkBridge === 'res' && e.data.id === id) { window.removeEventListener('message', on); res(e.data); } };
    window.addEventListener('message', on);
    window.postMessage({ lkBridge: 'req', op, id, data }, location.origin);
    setTimeout(() => { window.removeEventListener('message', on); res(null); }, 3000);
  });
  // Gộp từ đã lưu bằng add-on vào tài khoản, rồi trả lại bản gộp cho add-on
  // Cho module khác dùng cầu nối add-on (vd. dùng chung khóa AI trên cùng máy – không qua cloud)
  window.VBBridge = { ready: () => extReady, call: (op, data) => extCall(op, data) };
  // Lũy đẳng: chỉ ghi khi khác; true = dữ liệu máy đổi → cần gửi lên
  async function syncExtension() {
    if (!Sync.user) return false;
    const r = await extCall('get');
    if (!r || !r.data) return false;
    const ext = r.data;
    const cards0 = await Cards.all(), del0 = await Store.get('deleted', {}), stats0 = await Core.Stats.get();
    const deleted = Object.assign(Object.create(null), del0);
    for (const [k, t] of Object.entries(ext.deleted || {})) deleted[k] = Math.max(deleted[k] || 0, t);
    pruneDel(deleted); // dấu xóa cũ add-on còn giữ không làm "đổi" mãi
    const merged = mergeCards(cards0, ext.cards || {}, deleted);
    // Gộp cả lịch sử ôn (chuỗi 🔥, mục tiêu hôm nay) để add-on và web cùng số
    const stats = mergeStats(stats0, ext.stats || { days: {} });
    const changed = stable([cards0, del0, stats0]) !== stable([merged, deleted, stats]);
    if (changed) { await Store.set('deleted', deleted); await Cards.save(merged); await Store.set('stats', stats); }
    const cards = changed ? await Cards.all() : cards0;
    if (stable([ext.cards || {}, pruneDel({ ...(ext.deleted || {}) }), ext.stats || {}]) !== stable([cards, deleted, stats])) await extCall('set', { cards, deleted, stats });
    return changed;
  }
  // Add-on đổi → kéo về máy (0 lượt mạng), gửi theo nhịp Sync.schedule
  let extPulling = null;
  const extPull = () => extPulling || (extPulling = (async () => {
    if (!extReady || !Sync.user || Sync.deleting || !/^(drive|d1)$/.test(Sync.mode || '')) return false;
    extLinked();
    const ch = await syncExtension().catch(() => false);
    if (ch) { await App.load(); Sync.schedule(); }
    return ch;
  })().finally(() => { extPulling = null; }));
  Sync.syncExtension = syncExtension;
  let linkedTo = null; // báo add-on tài khoản 1 lần/phiên
  const extLinked = () => { const k = Sync.user ? Sync.user.email || '' : ''; if (!extReady || linkedTo === k) return; linkedTo = k; extCall('linked', Sync.user ? { email: Sync.user.email, name: Sync.user.displayName || '' } : { email: '', name: '' }); };

  // Thẻ thư viện có sẵn: chỉ lưu phần riêng của người học (lịch ôn, ngữ cảnh, ghi chú…)
  const LIB_FIELDS = ['ipa', 'pos', 'vi', 'def', 'ex', 'col', 'syn', 'level', 'emoji', 'topic'];
  function slim(c) {
    const lib = !c.tl && IELTS_DATA.INDEX[c.word.toLowerCase()]; // thẻ ngôn ngữ đích khác (tl): không rút gọn theo kho tiếng Anh
    const o = { ...c };
    delete o.sentences; delete o.ipaUS; // tra lại được khi cần
    if (lib) {
      for (const k of LIB_FIELDS) if (JSON.stringify(o[k]) === JSON.stringify(lib[k])) delete o[k];
      o.L = 1;
    }
    if (!o.contexts || !o.contexts.length) delete o.contexts;
    if (!o.note) delete o.note;
    if (!o.image) delete o.image;
    if (!o.audio) delete o.audio;
    return o;
  }
  function fat(o) {
    const lib = o.L && !o.tl ? IELTS_DATA.INDEX[o.word.toLowerCase()] : null;
    const c = { ...Cards.make(lib || o), ...o };
    delete c.L;
    c.contexts = c.contexts || [];
    return c;
  }
  const hash = str => { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return h + ':' + str.length; };
  let sentHashes = {};

  // ---------- Nén gzip dữ liệu đồng bộ (nhỏ 3–5 lần) ----------
  const canGz = typeof CompressionStream !== 'undefined';
  async function gz(str) {
    if (!canGz) return null;
    const buf = await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
    let bin = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  async function gunz(b64) {
    const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  const docText = async d => !d ? '' : d.z ? gunz(d.z) : (d.json || '');
  const docBody = async json => { const z = await gz(json); return z && z.length < json.length ? { z } : { json }; };

  // Chuỗi ổn định (khóa sắp xếp): so trước/sau gộp, đổi thứ tự khóa ≠ "đổi"
  const stable = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, key) => (o[key] = x[key], o), {}) : x);
  const pulling = {};
  const pullMerge = (opt = {}) => { const k = JSON.stringify(opt); return pulling[k] || (pulling[k] = pullMerge0(opt).finally(() => { delete pulling[k]; })); };
  let netN = 0, netT = null, needPull = false;
  const pauseMs = (retry, rnd = Math.random()) => (retry > 0 ? Math.min(6 * 3600e3, (retry + 60 + rnd * 1200) * 1000) : 6 * 3600e3);
  const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false;
  const syncOk = () => { netN = 0; clearTimeout(netT); netT = null; };
  function retryLater() {
    if (netT || !Sync.user || Sync.mode === 'off' || Sync.mode === 'drive') return;
    netT = setTimeout(() => { netT = null; if (needPull) pullMerge({ quiet: true }); else push(); }, Math.min(600000, 30000 * 2 ** netN++));
  }
  const netFail = e => { retryLater(); if (offline()) return setStatus('ok', t('Đồng bộ tạm nghỉ – dữ liệu vẫn trên máy.')); console.warn('sync', e); setStatus('error', e.message); };
  // kho máy vừa xóa/đổi: kéo lại đủ
  async function setPulled(hs) { const all = await Store.get('pulledHashes', {}); if (hs) all[Sync.user.uid] = hs; else delete all[Sync.user.uid]; await Store.set('pulledHashes', all); }
  const forgetPulled = () => { sentHashes = {}; return setPulled(); };
  let shrinkForce = false;
  async function pullMerge0(opt = {}) {
    if (Sync.deleting) return;
    setStatus('syncing');
    try {
      if (App.need) await App.need('words', 'tsl').catch(() => {});
      // 1 lượt gọi: chỉ trả meta + gói thẻ đã đổi kể từ lần trước
      if (Date.now() < await Store.get('syncPausedUntil', 0)) return setStatus('ok', t('Đồng bộ tạm nghỉ – dữ liệu vẫn trên máy.'));
      if (offline()) { needPull = true; return netFail(new Error('offline')); } // ngoại tuyến: không gọi mạng chắc chắn lỗi; sự kiện 'online' kéo + gộp + đẩy (D13)
      const pulled = (await Store.get('pulledHashes', {}))[Sync.user.uid] || {};
      let vid = ''; try { const v = localStorage.getItem('lk.vid') || ''; if (/^[a-z0-9]{8,32}$/.test(v) && localStorage.getItem('lk.vidUid') !== Sync.user.uid) vid = v; } catch (e) { /* bỏ qua */ }
      let docs = (await api({ op: 'pull', have: pulled, ...(vid ? { vid } : {}), ...who() })).docs || {};
      if (vid) try { localStorage.setItem('lk.vidUid', Sync.user.uid); } catch (e) { /* bỏ qua */ }
      let hs = (docs.meta && docs.meta.hs) || {};
      // Đăng nhập tài khoản khác với lần trước → hỏi trước khi gộp dữ liệu trên máy vào
      const lastUid = await Store.get('lastUid', '');
      if (lastUid && lastUid !== Sync.user.uid && Object.keys(await Cards.all()).length) {
        const t0 = Date.now(), keep = await LXDialog.confirm(t('Máy này đang có dữ liệu học của tài khoản khác.\n\nOK = gộp dữ liệu trên máy vào tài khoản này\nHủy = chỉ dùng dữ liệu của tài khoản này'));
        if (!keep && Date.now() - t0 >= 40) { await Store.set('acctBackup', { uid: lastUid, at: Date.now(), cards: await Cards.all(), stats: await Core.Stats.get(), game: await Game.get(), deleted: await Store.get('deleted', {}) }); await Store.set('cards', {}); await Store.set('stats', { days: {}, newToday: { day: '', n: 0 } }); await Store.set('game', null); await Store.set('deleted', {});
          await forgetPulled(); docs = (await api({ op: 'pull', have: {} })).docs || {}; hs = (docs.meta && docs.meta.hs) || {};
        }
      }
      await Store.set('lastUid', Sync.user.uid);
      if (docs.meta) {
        let remoteCards = {};
        for (let i = 0; i < (docs.meta.chunks || 0); i++) {
          const k = 'cards_' + i;
          if (!docs[k]) { if (hs[k]) sentHashes[k] = hs[k]; continue; } // gói không đổi: máy này đã có
          const txt = await docText(docs[k]);
          const part = JSON.parse(txt || '{}');
          for (const [w, v] of Object.entries(part)) remoteCards[w] = fat(v);
          sentHashes[k] = hash(txt);
        }
        await mergeIn(JSON.parse((await docText(docs.meta)) || '{}'), remoteCards);
      }
      if (!docs.meta) { await syncExtension(); await App.load(); }
      if (docs.meta && docs.meta.hs) await setPulled(docs.meta.hs);
      if (opt.migrate) { if (docs.meta) await push(); else setStatus('ok'); return !!docs.meta; }
      await push();
      needPull = false;
      if (!opt.quiet) toast(docs.meta ? '☁️ ' + (extReady ? t('Đã đồng bộ dữ liệu học (kể cả add-on)') : t('Đã đồng bộ dữ liệu học')) : '☁️ ' + t('Đã sao lưu dữ liệu lên tài khoản'));
    } catch (e) {
      if (e && (e.code === 'resource-exhausted' || /quota/i.test(e.message || ''))) { await Store.set('syncPausedUntil', Date.now() + pauseMs(e.retry)); setStatus('ok', t('Đồng bộ tạm nghỉ – dữ liệu vẫn trên máy.')); return; }
      needPull = true; netFail(e);
    }
  }
  // Gộp 1 bản từ xa (meta D1 hoặc ảnh chụp Drive) vào kho trên máy – dùng chung cho cả 2 đường
  async function mergeIn(remote, remoteCards) {
    const before = stable([await Cards.all(), await Core.Stats.get(), await Game.get(), await Store.get('settings', {})]);
    const deleted = Object.assign(Object.create(null), remote.deleted || {});
    for (const [k, t] of Object.entries(await Store.get('deleted', {}))) deleted[k] = Math.max(deleted[k] || 0, t);
    pruneDel(deleted);
    await Store.set('deleted', deleted);
    if (Cards.mutate) await Cards.mutate(m => mergeCards(m, remoteCards, deleted)); else await Cards.save(mergeCards(await Cards.all(), remoteCards, deleted));
    await Store.set('stats', mergeStats(await Core.Stats.get(), remote.stats || { days: {} }));
    await Store.set('game', mergeGame(await Game.get(), remote.game));
    // Cài đặt: ưu tiên bản mới sửa gần nhất
    if (remote.settings && (remote.settingsAt || 0) > (await Store.get('settingsAt', 0))) { await Store.set('settings', remote.settings); await Store.set('settingsAt', remote.settingsAt); }
    await syncExtension();
    await App.load();
    if (App.applyFreeze) await App.applyFreeze().catch(() => {}); // máy này mở với dữ liệu cũ → lúc khởi động chưa thấy hôm kia có học; gộp xong mới tự đóng băng được
    const after = stable([await Cards.all(), await Core.Stats.get(), await Game.get(), await Store.get('settings', {})]);
    if (after !== before && /^#\/(home|deck|library|stats|settings|path|welcome(\/.*)?)?(\?|$)/.test(location.hash || '#/')) { const y = scrollY; App.route(); requestAnimationFrame(() => scrollTo(0, y)); }
  }

  // ---------- Đồng bộ Drive (local-first, js/sync-drive.js) ----------
  const DS = 'https://www.googleapis.com/auth/drive.appdata';
  const syncMode = () => (window.LK_SYNC && LK_SYNC.mode) || 'auto';
  const driveOn = () => { if (syncMode() !== 'auto') return false; try { const f = localStorage.getItem('lk.syncDrive'); if (f === '0') return false; if (f === '1') return true; } catch (e) { /* bỏ qua */ } return !!(window.LK_SYNC && LK_SYNC.drive) && (!isNative || !!LK_SYNC.native); };
  const isGoogle = u => ((u && u.providerData) || []).some(p => p.providerId === 'google.com');
  const drv = () => window.SyncDrive ? Promise.resolve(window.SyncDrive) : loadScript('js/sync-drive.js').then(() => window.SyncDrive);
  async function snapLocal() {
    const cards = await Cards.all(), slimmed = {};
    for (const k of Object.keys(cards).sort()) slimmed[k] = slim(cards[k]);
    const game = await Game.get();
    return { v: 2, at: Date.now(), cards: slimmed, deleted: pruneDel(await Store.get('deleted', {})), stats: await Core.Stats.get(), game: game ? { ...game, questsDone: {} } : null, settings: await Store.get('settings', {}), settingsAt: await Store.get('settingsAt', 0) };
  }
  const snapHash = s => hash(stable({ ...s, at: 0 }));
  async function renewTok(interactive) {
    const u = Sync.user; if (!u) return null;
    if (nativeAuth) { if (!interactive) return null; const r = await Capacitor.Plugins.FirebaseAuthentication.signInWithGoogle({ scopes: [DS] }); return { token: r && r.credential && r.credential.accessToken }; }
    const p = new firebase.auth.GoogleAuthProvider(); p.addScope(DS);
    p.setCustomParameters(interactive ? { login_hint: u.email || '' } : { prompt: 'none', login_hint: u.email || '' });
    const res = await firebase.auth().currentUser.reauthenticateWithPopup(p);
    return { token: res && res.credential && res.credential.accessToken };
  }
  const dctx = () => ({
    uid: Sync.user.uid, build: snapLocal, hash: snapHash,
    apply: async remote => { const rc = {}; for (const [w, v] of Object.entries(remote.cards || {})) rc[w] = fat(v); await mergeIn(remote, rc); },
    // Gia hạn token chỉ khi cần: còn thay đổi chưa gửi, hoặc lâu chưa kéo
    due: st => dirty || !st.okAt || Date.now() - st.okAt > window.SyncDrive.cfg().stale,
  });
  let retryT = 0;
  async function driveRun(why) {
    if (!Sync.user || Sync.deleting || Sync.mode !== 'drive') return;
    if (App.need) await App.need('words', 'tsl').catch(() => {});
    const D = await drv(); setStatus('syncing');
    // Từ của add-on vào ảnh chụp kể cả khi Drive không đổi (mergeIn chỉ chạy khi máy khác ghi)
    if (extReady && await syncExtension().catch(() => false)) dirty = true;
    const r = await D.cycle(dctx(), why).catch(e => { console.warn('drive', e); return 'retry'; });
    if (r === 'ok') {
      dirty = false; Sync.lastSync = Date.now(); setStatus('ok');
      extLinked();
      if (why === 'start' || why === 'manual') toast('☁️ ' + (extReady ? t('Đã đồng bộ dữ liệu học (kể cả add-on)') : t('Đã đồng bộ dữ liệu học')));
      return r;
    }
    if (r === 'no-scope') { Sync.mode = 'd1'; Sync.driveOffer = true; return pullMerge(); } // bỏ ô Drive ở màn đồng ý → đường D1 cũ
    if (r === 'newer') { Sync.mode = 'd1'; return pullMerge(); } // tệp do bản app MỚI hơn ghi → không ghi đè, dùng D1 tới khi app cập nhật
    if (r === 'no-token' && why !== 'manual') { // token Drive hết hạn: KHÔNG popup nền – có gì cần gửi/kéo thì đi đường D1 im lặng, có token lại thì về Drive
      const st = await D.load(Sync.user.uid);
      // chỉ "cũ" (không có thay đổi chưa gửi) → tối đa 1 lần/giờ để không tốn hạn mức D1
      if (dctx().due(st) && (dirty || Date.now() - (st.d1At || 0) > 3600e3)) { if (!dirty) { st.d1At = Date.now(); await D.save(Sync.user.uid, st); } Sync.mode = 'd1'; try { await pullMerge({ quiet: true }); } finally { Sync.mode = 'drive'; } }
      else setStatus('ok');
      return r;
    }
    setStatus('ok', t('Đồng bộ tạm nghỉ – dữ liệu vẫn trên máy.')); // hết ngân sách ngày / mất mạng / chờ token: dữ liệu an toàn trên máy
    if (r === 'retry') {
      clearTimeout(retryT); const st = await D.load(Sync.user.uid); retryT = setTimeout(() => driveRun('retry'), Math.max(30e3, (st.nextAt || 0) - Date.now()));
      if (st.fail >= 5 && Date.now() - (st.d1SafeAt || 0) > 6 * 3600e3) { st.d1SafeAt = Date.now(); await D.save(Sync.user.uid, st); Sync.mode = 'd1'; await pullMerge({ quiet: true }); Sync.mode = 'drive'; }
    }
    return r;
  }
  // Chọn đường đồng bộ khi đăng nhập/mở app (D1 → Drive ở lần đầu có quyền Drive)
  let startP = null; // lượt gộp gần nhất: màn chào chờ gộp xong rồi mới biết tài khoản có dữ liệu không (Sync.merged)
  function start() { return (startP = start0()); }
  Sync.merged = () => startP || Promise.resolve();
  async function start0() {
    const u = Sync.user; if (!u) return;
    if (syncMode() === 'off') { Sync.mode = 'off'; return setStatus('ok', t('Đồng bộ tạm nghỉ – dữ liệu vẫn trên máy.')); }
    Sync.driveOffer = false;
    if (!driveOn() || !isGoogle(u)) { Sync.mode = 'd1'; return pullMerge(); }
    const D = await drv(), st = await D.load(u.uid);
    if (st.scope === 'no' || (!st.on && !D.tok.get(u.uid))) { Sync.mode = 'd1'; Sync.driveOffer = true; render(); return pullMerge(); } // chưa cho quyền Drive: giữ D1, nút trong thẻ tài khoản (không hỏi khi đang học)
    Sync.mode = 'drive';
    const bridge = st.d1Had && Date.now() - (st.at || 0) < D.cfg().bridgeDays * 864e5 && Date.now() - (st.lastD1 || 0) > 20 * 3600e3;
    if (!st.on || bridge) {
      const had = await pullMerge({ migrate: true });
      if (had === true || had === false) {
        const cur = await D.load(u.uid);
        Object.assign(cur, st.on ? { lastD1: Date.now() } : { on: 1, d1Had: had ? 1 : 0, at: Date.now(), lastD1: Date.now() });
        await D.save(u.uid, cur);
      }
    }
    return driveRun('start');
  }
  const takeTok = async res => {
    const c = res && res.credential, tk = c && c.accessToken, u = res && res.user;
    if (!tk || !u) return false;
    const D = await drv(); D.tok.set(u.uid, tk, 3600);
    const st = await D.load(u.uid); if (st.scope === 'no') { st.scope = ''; await D.save(u.uid, st); }
    return true;
  };
  // Dry-run (Console/QA: await Sync.dryRun()): tính kết quả gộp trong bộ nhớ, KHÔNG ghi gì
  Sync.dryRun = async () => {
    const u = Sync.user; if (!u) return { ok: false, why: 'auth' };
    if (App.need) await App.need('words', 'tsl').catch(() => {});
    const local = await Cards.all(), del = await Store.get('deleted', {}), out = { local: Object.keys(local).length };
    const count = (remote, rc) => { const d = { ...del, ...(remote.deleted || {}) }, m = mergeCards(local, rc, d); return { remote: Object.keys(rc).length, merged: Object.keys(m).length, added: Object.keys(m).filter(k => !local[k]).length, removed: Object.keys(local).filter(k => !m[k]).length }; };
    if (window.SyncDrive) { const p = await SyncDrive.peek(u.uid).catch(e => ({ ok: false, why: e.message })); out.drive = p.ok && p.main && p.main.snap ? count(p.main.snap, Object.fromEntries(Object.entries(p.main.snap.cards).map(([k, v]) => [k, fat(v)]))) : p.main || p; out.backups = (p.backups || []).map(b => ({ slot: b.slot, ok: !!b.snap, error: b.error })); }
    return out;
  };
  Sync.driveConnect = async () => {
    const u = Sync.user; if (!u) return;
    const r = await renewTok(true).catch(e => { if (e && e.code !== 'auth/popup-closed-by-user') toast(t('Không đăng nhập được: {msg}', { msg: e.message || e })); return null; });
    if (!r || !r.token) return;
    await takeTok({ credential: { accessToken: r.token }, user: u });
    await start();
  };

  // Một lượt đẩy một lúc; đổi giữa chừng → đẩy thêm 1 lượt
  let pushing = null, pushAgain = false;
  function push() {
    if (pushing) { pushAgain = true; return pushing; }
    return (pushing = push0().finally(() => { pushing = null; if (pushAgain) { pushAgain = false; push(); } }));
  }
  async function push0() {
    if (!Sync.user || Sync.deleting || Sync.mode === 'off') return;
    if (Date.now() < await Store.get('syncPausedUntil', 0)) return;
    if (offline()) return netFail(new Error('offline')); // ngoại tuyến: giữ dirty (hàng đợi gửi lại), 'online' đẩy ngay – không đốt lượt mạng lỗi (D13)
    setStatus('syncing');
    try {
      if (extReady) await syncExtension().catch(() => false); // từ mới của add-on đi cùng lượt gửi
      const cards = await Cards.all();
      const keys = Object.keys(cards).sort();
      const chunks = NB, parts = Array.from({ length: NB }, () => ({}));
      keys.forEach(k => { parts[bucketOf(k)][k] = slim(cards[k]); });
      const out = {};
      const pending = {};
      let writes = 0;
      for (let i = 0; i < chunks; i++) {
        const part = parts[i];
        const json = JSON.stringify(part), h = hash(json);
        if (sentHashes['cards_' + i] === h) continue;
        if (json.length > 900000) console.warn('chunk lớn', i, json.length);
        out['cards_' + i] = { h, body: JSON.stringify(await docBody(json)), ...(Object.values(part).some(c => c.ctx) ? { x: 1 } : {}) }; pending['cards_' + i] = h; writes++;
      }
      const hs = {}; for (let i = 0; i < chunks; i++) hs['cards_' + i] = pending['cards_' + i] || sentHashes['cards_' + i] || '';
      const game = await Game.get();
      const meta = JSON.stringify({ stats: await Core.Stats.get(), game: { ...game, questsDone: {} }, settings: await Store.get('settings', {}), settingsAt: await Store.get('settingsAt', 0), deleted: pruneDel(await Store.get('deleted', {})) });
      const mh = hash(meta + chunks);
      if (sentHashes.meta !== mh || writes) { out.meta = { h: mh, body: JSON.stringify({ chunks, updated: Date.now(), hs, ...(await docBody(meta)) }) }; pending.meta = mh; writes++; }
      if (writes) await api(shrinkForce ? { op: 'push', docs: out, force: true } : { op: 'push', docs: out });
      shrinkForce = false;
      // Ghi nhớ trạng thái đã khớp với cloud → lần sau chỉ tải gói thay đổi
      if (writes) await setPulled(hs);
      extLinked();
      Object.assign(sentHashes, pending); // chỉ ghi nhận "đã gửi" khi commit thành công
      dirty = false;
      Sync.lastSync = Date.now(); syncOk();
      setStatus('ok');
    } catch (e) {
      // Hết hạn mức trong ngày → tạm dừng đến hôm sau; dữ liệu vẫn trên máy
      if (e && (e.code === 'resource-exhausted' || /quota/i.test(e.message || ''))) { await Store.set('syncPausedUntil', Date.now() + pauseMs(e.retry)); setStatus('ok', t('Đồng bộ tạm nghỉ vài giờ (máy chủ miễn phí đã đủ lượt hôm nay) – dữ liệu vẫn lưu trên máy và sẽ tự đồng bộ sau.')); return; }
      // 409 shrink: kéo đủ, gộp, gửi lại kèm force
      if (e && e.code === 'shrink' && !shrinkForce) { await forgetPulled(); shrinkForce = true; needPull = true; pullMerge({ quiet: true }); return; }
      netFail(e);
    }
  }

  let dirty = false;
  Sync.schedule = () => {
    if (!Sync.user) return;
    dirty = true;
    if (timer) return;
    // D1: ≤ 1 lần/3 phút; Drive: gom theo LK_SYNC.every; cả hai đẩy ngay khi rời trang
    const drive = Sync.mode === 'drive' && window.SyncDrive;
    timer = setTimeout(() => { timer = null; if (dirty) drive ? driveRun('push') : push(); }, drive ? SyncDrive.cfg().every : +((window.LK_SYNC && LK_SYNC.d1Every) || 180000));
  };
  // Đổi không qua Sync.schedule (vd. saveSettings)? So với bản đã đồng bộ – 0 lượt mạng
  async function localDiff() {
    if (Sync.mode === 'drive') { if (!window.SyncDrive) return false; const st = await SyncDrive.load(Sync.user.uid); return !!st.okAt && snapHash(await snapLocal()) !== st.hash; }
    return Sync.mode === 'd1' && !!sentHashes.meta; // push0 so hash: không đổi = 0 lượt gọi
  }
  const flush = async () => {
    if (!Sync.user || Sync.deleting || Sync.mode === 'off') return;
    if (!dirty) { await extPull(); if (!dirty && !(await localDiff().catch(() => false))) return; }
    clearTimeout(timer); timer = null; return Sync.mode === 'drive' ? driveRun('hide') : push();
  };
  Sync.flush = flush; // đẩy ngay bản mới nhất (vd. trước khi máy chủ đọc bằng chứng ôn – /api/aiearn)
  window.addEventListener('online', () => { if (Sync.mode === 'drive') return driveRun('online'); if (!Sync.user || Sync.mode === 'off' || !(needPull || dirty || netT)) return; syncOk(); return needPull ? pullMerge({ quiet: true }) : push(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else extPull(); });
  window.addEventListener('pagehide', flush);
  const authOut = () => nativeAuth ? NativeAuth.signOut() : firebase.auth().signOut();
  Sync.signIn = async via => {
    if (nativeAuth) return init().then(() => NativeAuth.ui(via)); // app gốc: SDK gốc (Google chặn OAuth trong WebView); iOS chưa chọn → bảng Apple/Google
    via = via || 'google';
    if (noAuth) return;
    if (!supported) { // add-on/bản xem trước: đăng nhập trên lexkite.com
      if (Store.isExtension) return void window.open('https://lexkite.com/app/#/settings', '_blank', 'noopener');
      return UI.modal(`<h2>${UI.icon('cloud')} ${t('Tài khoản & đồng bộ')}</h2><p>${t('Đăng nhập và đồng bộ có trên bản web {link}.', { link: '<a href="https://lexkite.com/app/" target="_blank" rel="noopener">lexkite.com</a>' })}</p>`);
    }
    try {
      await init();
      const apple = via === 'apple' && appleOn();
      const p = apple ? new firebase.auth.OAuthProvider('apple.com') : new firebase.auth.GoogleAuthProvider();
      if (apple) { p.addScope('email'); p.addScope('name'); if (window.I18N) p.setCustomParameters({ locale: I18N.lang() }); } else { p.setCustomParameters({ prompt: 'select_account' }); if (driveOn()) p.addScope(DS); } // quyền Drive hỏi 1 lần, ngay ở màn đăng nhập Google
      signing = true;
      const res = await firebase.auth().signInWithPopup(p);
      if (res?.additionalUserInfo?.isNewUser) dispatchEvent(new Event('lexkite:signup'));
      if (driveOn()) await takeTok(res);
    } catch (e) {
      if (e && e.code === 'auth/popup-blocked') { signing = false; const rp = via === 'apple' && appleOn() ? new firebase.auth.OAuthProvider('apple.com') : new firebase.auth.GoogleAuthProvider(); if (!(via === 'apple' && appleOn())) { rp.setCustomParameters({ prompt: 'select_account' }); if (driveOn()) rp.addScope(DS); } return firebase.auth().signInWithRedirect(rp); }
      if (e && e.code !== 'auth/popup-closed-by-user') toast(t('Không đăng nhập được: {msg}', { msg: e.message || e }));
    } finally {
      if (signing) { signing = false; if (Sync.user) start(); }
    }
  };
  // Mời đăng nhập khi có dữ liệu đáng giữ (≥ 10 thẻ), tối đa 3 ngày/lần, không chặn việc học
  async function nudgeLogin() {
    const n = Object.keys(App.state.cards || {}).length, last = await Store.get('loginNudgeAt', 0);
    if (n < 10 || Date.now() - last < 3 * 864e5 || /welcome|mock|toeic-test|listen-test/.test(location.hash)) return;
    await Store.set('loginNudgeAt', Date.now());
    setTimeout(() => {
      if (Sync.user) return;
      UI.modal(`<div style="text-align:center"><div style="font-size:2.6rem">${UI.icon('cloud')}</div><h2 style="margin:.3rem 0">${t('Bảo vệ {n} thẻ bạn đã học', { n })}</h2>
        <p class="muted">${t('Dữ liệu đang chỉ nằm trên trình duyệt này. Đăng nhập Google để <b>sao lưu tự động</b> và <b>học tiếp trên máy khác, điện thoại, tiện ích Chrome</b> – cùng một tài khoản, không trùng lặp.')}</p>
        <div class="row center" style="margin-top:1rem">${authBtns('nudgeIn')}<button class="btn ghost" data-close>${t('Để sau')}</button></div>
        <p class="tiny muted" style="margin-top:.6rem">${t('Miễn phí · chỉ lưu dữ liệu học của bạn · có thể đăng xuất bất cứ lúc nào')}</p></div>`);
    }, 4000);
  }
  Sync.signOut = async () => { if (Sync.mode === 'drive') await driveRun('hide'); else await push(); sentHashes = {}; if (window.SyncDrive) SyncDrive.tok.clear(); Sync.mode = ''; await authOut(); linkedTo = ''; if (extReady) extCall('linked', { email: '', name: '' }); toast(t('Đã đăng xuất – dữ liệu vẫn còn trên máy này')); };
  // "Đồng bộ ngay" là 1 cú bấm → được mở popup gia hạn token (trước mọi await)
  Sync.now = () => {
    if (Sync.mode === 'off') return Promise.resolve();
    if (Sync.mode !== 'drive') return pullMerge();
    const D = window.SyncDrive, u = Sync.user;
    if (D && u && !D.tok.get(u.uid)) return renewTok(false).then(r => r && r.token && takeTok({ credential: { accessToken: r.token }, user: u })).catch(() => {}).then(() => driveRun('manual'));
    return driveRun('manual');
  };
  // Xóa tài khoản: web/js/account-delete.js (tải lười), máy chủ functions/api/account.js
  Sync.api = API;
  // Bản sao trước khi dọn kho máy lúc đổi tài khoản → gộp lại được
  Sync.afterLocalReset = async () => { await forgetPulled(); if (Sync.user && Sync.mode === 'd1') return pullMerge({ quiet: true }); };
  Sync.restoreBackup = async () => { const b = await Store.get('acctBackup', null); if (!b) return false; await mergeIn({ stats: b.stats, game: b.game, deleted: b.deleted }, b.cards || {}); await Store.set('acctBackup', null); Sync.schedule(); return true; };
  Sync._merge = { cards: mergeCards, stats: mergeStats, game: mergeGame }; // kiểm thử (scripts/test/account-flow.mjs) + QA Console
  Sync.deleteAccount = () => (window.AccountDelete ? Promise.resolve() : loadScript('js/account-delete.js')).then(() => AccountDelete.open());
  Sync.afterDelete = async () => { sentHashes = {}; if (window.SyncDrive) SyncDrive.tok.clear(); Sync.mode = ''; try { localStorage.removeItem('lk.league'); localStorage.removeItem('lk.acct'); } catch (e) { /* bỏ qua */ } try { await authOut(); } catch (e) { /* tài khoản đã xóa */ } };

  function setStatus(s, msg) { Sync.status = s; Sync.msg = msg || ''; render(); if (window.Account) window.Account.refresh(); }
  // Thời gian tương đối theo ngôn ngữ giao diện (Intl.RelativeTimeFormat)
  Sync.ago = (ts, now = Date.now()) => {
    const s = Math.max(0, Math.round((now - ts) / 1000));
    if (s < 45) return t('vừa xong');
    const [n, unit] = /** @type {[number, Intl.RelativeTimeFormatUnit]} */ (s < 3600 ? [Math.max(1, Math.round(s / 60)), 'minute'] : s < 86400 ? [Math.round(s / 3600), 'hour'] : [Math.round(s / 86400), 'day']);
    const lang = window.I18N ? I18N.lang() : 'vi';
    try { const r = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(-n, unit); return r.charAt(0).toLocaleLowerCase(lang) + r.slice(1); } /* giữa câu: "Hôm qua" → "hôm qua" */ catch (e) { return new Date(ts).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' }); }
  };
  Sync.nice = v => { const n = String(v || '').trim(); if (n.length < 4 || n !== n.toUpperCase() || n === n.toLowerCase()) return n; return n.toLowerCase().replace(/(^|[\s'’.-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()); };
  // Trạng thái hiển thị: mất mạng (đã đăng nhập) được ưu tiên báo rõ
  Sync.stKind = () => (Sync.user && navigator.onLine === false ? 'offline' : Sync.status);
  Sync.stText = () => ({ idle: '', offline: '📴 ' + t('Ngoại tuyến – sẽ tự đồng bộ khi có mạng'), syncing: UI.icon('hourglass') + ' ' + t('Đang đồng bộ…'), ok: Sync.msg ? esc(Sync.msg) : '✓ ' + t('Đã đồng bộ {time}', { time: Sync.ago(Sync.lastSync || Date.now()) }), error: '⚠️ ' + t('Lỗi đồng bộ: {msg}', { msg: esc(Sync.msg) }) }[Sync.stKind()] || '');

  const GSVG = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  const gLab = () => isNative ? t('Tiếp tục với Google') : t('Đăng nhập với Google');
  const btn = (id, short, acct, ic, lab) => `<button type="button" class="gsi"${id ? ` id="${id}"` : ''}${short ? ` aria-label="${lab}"` : ''} data-acct="${acct}">${ic}<span class="gsi-l">${lab}</span>${short ? `<span class="gsi-s">${t('Đăng nhập')}</span>` : ''}</button>`;
  const gBtn = (id, short) => nativeIOS ? btn(id, short, 'in', '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg>', t('Đăng nhập')) : btn(id, short, 'in', GSVG, gLab());
  Sync.gBtn = noAuth ? null : gBtn;
  // Apple: app iOS luôn bật; web theo LK_AUTH.apple (firebase-config.js); kiểu nút ở css/me.css
  const appleOn = () => nativeIOS || (!isNative && !!(window.LK_AUTH && LK_AUTH.apple));
  const aBtn = () => appleOn() ? (App.meCss && App.meCss(), `<button type="button" class="gsi apple" data-acct="apple"><img src="icons/apple.svg" alt="" width="18" height="18"><span class="gsi-l">${isNative ? t('Tiếp tục với Apple') : t('Đăng nhập với Apple')}</span></button>`) : '';
  Sync.aBtn = aBtn;
  const authBtns = id => nativeIOS ? aBtn() + btn(id, 0, 'google', GSVG, gLab()) : gBtn(id) + aBtn();
  Sync.authBtns = authBtns;
  Sync.av = u => u.photoURL ? `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : esc((u.displayName || u.email || '?')[0].toUpperCase());
  const remembered = () => { try { return JSON.parse(localStorage.getItem('lk.acct') || 'null'); } catch (e) { return null; } };
  /** @type {(v?: any) => void} */ let authDone = () => {}; const authP = new Promise(r => { authDone = r; });
  Sync.authed = (ms = 8000) => {
    if (Sync.user || Sync.ready || !supported || !remembered()) return Promise.resolve(Sync.user || null);
    init().catch(() => {});
    return Promise.race([authP, new Promise(r => setTimeout(r, ms))]).then(() => Sync.user || null);
  };
  Sync.chrome = () => {
    if (noAuth) return;
    // Firebase chưa sẵn sàng → dùng tài khoản nhớ lần trước (không nháy nút đăng nhập)
    const u = Sync.user || (supported && !Sync.ready && remembered()) || null;
    const lab = u ? t('Tài khoản: {name}', { name: u.displayName || u.email || '' }) : '';
    const key = (u ? 'u' + (u.photoURL || u.displayName || '') + lab : 'o' + gLab() + t('Đăng nhập')); // nhãn đã dịch trong khóa → vẽ lại khi từ điển nạp xong/đổi ngôn ngữ
    const a = document.getElementById('avatarBtn');
    if (a && a.dataset.k !== key) {
      a.outerHTML = u ? `<button type="button" class="avatar" id="avatarBtn" data-acct="menu" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(lab)}" title="${esc(lab)}">${Sync.av(u)}</button>` : gBtn('avatarBtn', 1);
      document.getElementById('avatarBtn').dataset.k = key;
    }
    const s = document.getElementById('sideLevel');
    if (!s) return;
    if (u) { s.dataset.acct = 'menu'; s.setAttribute('role', 'button'); s.setAttribute('aria-haspopup', 'menu'); s.setAttribute('aria-expanded', 'false'); s.setAttribute('aria-label', lab); }
    else { delete s.dataset.acct; ['role', 'aria-haspopup', 'aria-expanded', 'aria-label'].forEach(x => s.removeAttribute(x)); }
    let c = document.getElementById('sideAcct');
    if (!c) { c = document.createElement('div'); c.id = 'sideAcct'; c.className = 'side-acct'; s.after(c); }
    if (c.dataset.k !== key) { c.dataset.k = key; c.innerHTML = u ? '' : `<p class="tiny muted">${t('Đăng nhập để sao lưu & đồng bộ')}</p>${gBtn()}`; c.hidden = !!u; }
  };
  Sync.ui = (k, el) => (window.Account ? Promise.resolve() : loadScript('js/account.js')).then(() => window.Account[k === 'out' ? 'confirmOut' : 'toggle'](el));
  document.addEventListener('click', e => {
    const tg = /** @type {HTMLElement} */ (e.target), el = tg.closest && /** @type {HTMLElement} */ (tg.closest('[data-acct]')); if (!el) return;
    e.preventDefault(); const k = el.dataset.acct;
    if (/^(in|google|apple)$/.test(k)) { if (el.closest('#modal')) UI.closeModal(); Sync.signIn(k === 'in' ? undefined : k); } else if (k === 'sync') Sync.now(); else if (k === 'drive') Sync.driveConnect(); else if (k === 'del') Sync.deleteAccount(); else Sync.ui(k, el);
  });
  document.addEventListener('keydown', e => { const tg = /** @type {HTMLElement} */ (e.target); if (e.key === ' ' && tg.matches && tg.matches('a[data-acct]')) { e.preventDefault(); tg.click(); } });

  // ---------- Giao diện trong Cài đặt ----------
  Sync.renderBox = el => { box = el; render(); };
  let agoT = 0;
  function render() {
    clearTimeout(agoT);
    if (!box || !document.body.contains(box)) return;
    box.classList.add('acct-box'); if (App && App.meCss) App.meCss(); // CSS thẻ tài khoản nằm ở css/me.css (tải lười)
    if (noAuth) { box.innerHTML = ''; box.hidden = true; return; }
    if (!supported) {
      box.innerHTML = Store.isExtension ? `<h2>${UI.icon('cloud')} ${t('Tài khoản & đồng bộ')}</h2><p class="muted small">${t('Tiện ích tự đồng bộ với tài khoản Google qua web app: mở <b>lexkite.com</b> và đăng nhập một lần – từ lưu bằng tiện ích sẽ tự gộp vào tài khoản (và ngược lại) mỗi khi bạn mở web app. Trên máy khác: cài tiện ích + đăng nhập cùng tài khoản trên web app là có đủ dữ liệu.')}</p><a class="btn primary" href="https://lexkite.com/app/#/settings" target="_blank" rel="noopener">${UI.icon('cloud')} ${t('Mở web app để đăng nhập & đồng bộ')}</a>`
        : `<h2>${UI.icon('cloud')} ${t('Tài khoản & đồng bộ')}</h2><p class="muted">${t('Đăng nhập và đồng bộ có trên bản web {link}.', { link: '<a href="https://lexkite.com/app/" target="_blank" rel="noopener">lexkite.com</a>' })}</p>`;
      return;
    }
    const u = Sync.user, k = Sync.stKind(), st = Sync.stText();
    const exact = Sync.lastSync ? new Date(Sync.lastSync).toLocaleString(window.I18N ? I18N.lang() : 'vi-VN', { dateStyle: 'medium', timeStyle: 'short' }) : '';
    if (u) {
      const name = u.displayName || t('Bạn'), mail = u.email || '';
      box.innerHTML = `<div class="acct-card" data-st="${k}">
        <span class="avatar acct-av" aria-hidden="true">${Sync.av(u)}</span>
        <div class="acct-id"><b class="acct-name" title="${esc(name)}">${esc(Sync.nice(name))}</b>${mail ? `<span class="acct-mail" dir="ltr" title="${esc(mail)}">${esc(mail)}</span>` : ''}</div>
        <p class="acct-st" role="status" aria-live="polite"${k === 'ok' && exact ? ` title="${esc(exact)}"` : ''}>${st || t('Dữ liệu học được tự động sao lưu và đồng bộ giữa các thiết bị.')}</p>
        <div class="acct-act"><button type="button" class="btn sm" data-acct="sync"${k === 'syncing' || k === 'offline' ? ' disabled' : ''}${k === 'syncing' ? ' aria-busy="true"' : ''}><span aria-hidden="true">${UI.icon('refresh-cw')}</span> ${k === 'error' ? t('Thử lại') : t('Đồng bộ ngay')}</button>${Sync.driveOffer ? `<button type="button" class="btn sm" data-acct="drive"><span aria-hidden="true">${UI.icon('cloud')}</span> ${t('Sao lưu vào Google Drive của bạn')}</button>` : ''}<button type="button" class="btn sm ghost danger" data-acct="out"><span aria-hidden="true">${UI.icon('log-out')}</span> ${t('Đăng xuất')}</button></div>
        ${Sync.mode === 'drive' ? `<p class="tiny muted">${t('Lưu trong thư mục ẩn của ứng dụng trên Google Drive của chính bạn – miễn phí, tự động.')}</p>` : ''}
        <p class="acct-del small"><button type="button" data-acct="del">${t('Xóa tài khoản')}</button></p>
      </div>`;
      if (k === 'ok' && !Sync.msg) agoT = setTimeout(render, 60e3); // "5 phút trước" tự cập nhật khi thẻ còn trên màn hình
    } else {
      box.innerHTML = `<div class="acct-card out" data-st="${k}">
        <span class="acct-av acct-ic" aria-hidden="true">${UI.icon('cloud')}</span>
        <div class="acct-id"><h2 class="acct-t">${t('Đăng nhập để không mất dữ liệu')}</h2><span class="small muted">${t('Sao lưu flashcard, XP, chuỗi ngày học và học tiếp trên mọi thiết bị.')}</span></div>
        ${st ? `<p class="acct-st" role="status">${st}</p>` : ''}
        <div class="acct-act">${authBtns('signIn')}</div>
      </div>`;
    }
  }
  Sync.render = render;
  Sync._m = { mergeCamProg, mergeCards, mergeStats, mergeGame, mergeRet, stable, snapHash }; // kiểm thử gộp (scripts/test/sync-drive.mjs)
  window.addEventListener('online', render); window.addEventListener('offline', render);

  // Khởi động trễ để không chặn giao diện
  if (supported) setTimeout(() => init().catch(e => console.warn('firebase', e)), 1200);
})();
