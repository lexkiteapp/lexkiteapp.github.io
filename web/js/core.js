/* Lõi dùng chung cho web app, trang add-on và background service worker.
 * Không đụng tới DOM để có thể chạy bằng importScripts().
 */
(function (g) {
  const t = (typeof self !== 'undefined' && self.t) || ((s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)) : s));
  // ---------- Storage: chrome.storage.local trong add-on, localStorage trên web ----------
  const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && !(typeof location !== 'undefined' && /[?&]sandbox=1/.test(location.search));
  // ?sandbox=1 → dữ liệu thử nghiệm tách riêng, không đụng dữ liệu học thật (dùng khi kiểm thử)
  const SANDBOX = typeof location !== 'undefined' && /[?&]sandbox=1/.test(location.search);
  const PREFIX = SANDBOX ? 'sbx.' : 'ielts.';

  // Dữ liệu lớn (flashcard) trên web: IndexedDB (dung lượng hàng GB) thay vì localStorage (~5MB) → người học chăm không bị
  // "đầy bộ nhớ" âm thầm. Tự chuyển dữ liệu cũ sang lần đầu; trình duyệt không có IndexedDB → vẫn dùng localStorage.
  const BIG = new Set(['cards', 'dcIndex', 'sentences']);
  const isBig = key => BIG.has(key) || String(key).startsWith('dc2:') || String(key).startsWith('dc:'); // flashcard + bộ nhớ đệm từ điển → IndexedDB (không chạm giới hạn 5 MB của localStorage)
  let dbp = null;
  const idb = () => dbp || (dbp = new Promise((res, rej) => {
    if (typeof indexedDB === 'undefined') return rej(new Error('no-idb'));
    const rq = indexedDB.open('lexkite', 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('kv');
    rq.onsuccess = () => migrateOldDb(rq.result).then(() => res(rq.result), () => res(rq.result)); rq.onerror = () => rej(rq.error); rq.onblocked = () => rej(new Error('blocked'));
  }));
  // Chuyển 1 lần từ CSDL cũ "vocaband": chỉ chép khóa còn thiếu, xong mới xóa
  async function migrateOldDb(db) {
    try { if (localStorage.getItem('lk.idbMoved')) return; } catch (e) { return; }
    if (indexedDB.databases) { const list = await indexedDB.databases().catch(() => null); if (list && !list.some(d => d.name === 'vocaband')) { try { localStorage.setItem('lk.idbMoved', '1'); } catch (e) { /* bỏ qua */ } return; } }
    const old = await new Promise(r => { const q = indexedDB.open('vocaband', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); });
    if (!old) return;
    const rows = await new Promise(r => { const out = []; const tx = old.transaction('kv', 'readonly'), cur = tx.objectStore('kv').openCursor(); cur.onsuccess = () => { const c = cur.result; if (c) { out.push([c.key, c.value]); c.continue(); } }; tx.oncomplete = () => r(out); tx.onerror = () => r(null); });
    old.close();
    if (!rows) return; // đọc lỗi → giữ nguyên CSDL cũ, thử lại lần sau
    if (rows.length) await new Promise((r, j) => { const tx = db.transaction('kv', 'readwrite'), st = tx.objectStore('kv'); for (const [k, v] of rows) { const g = st.get(k); g.onsuccess = () => { if (g.result === undefined) st.put(v, k); }; } tx.oncomplete = r; tx.onerror = () => j(tx.error); });
    indexedDB.deleteDatabase('vocaband');
    try { localStorage.setItem('lk.idbMoved', '1'); } catch (e) { /* bỏ qua */ }
  }
  const idbDo = (mode, fn) => idb().then(db => new Promise((res, rej) => { const tx = db.transaction('kv', mode), r = fn(tx.objectStore('kv')); tx.oncomplete = () => res(r && r.result); tx.onerror = tx.onabort = () => rej(tx.error); }));
  const bigGet = async key => {
    let v = await idbDo('readonly', st => st.get(PREFIX + key));
    const raw = localStorage.getItem(PREFIX + key);
    if (raw) { // chuyển từ localStorage (lần đầu, hoặc tab bản cũ vừa ghi): gộp, giữ bản sửa mới nhất của từng thẻ
      const old = JSON.parse(raw);
      if (v && typeof v === 'object' && old && typeof old === 'object') { for (const [k, c] of Object.entries(old)) if (!v[k] || ((c && c.mod) || 0) > ((v[k] && v[k].mod) || 0)) v[k] = c; } else v = old;
      await idbDo('readwrite', st => st.put(v, PREFIX + key)); localStorage.removeItem(PREFIX + key);
    }
    return v;
  };
  // Xin lưu trữ bền vững: Safari/Android không tự xóa IndexedDB của người học khi máy gần đầy bộ nhớ
  const ensurePersist = () => {
    try {
      if (!hasChrome && typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
        navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {});
      }
    } catch (e) { /* bỏ qua */ }
  };
  ensurePersist();
  // Dọn đệm từ điển cũ trong localStorage (đã chuyển sang IndexedDB)
  try { if (!hasChrome && typeof localStorage !== 'undefined') Object.keys(localStorage).filter(k => /^(ielts|sbx)\.(dc2?:|dcIndex$)/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) { /* bỏ qua */ }
  const Store = {
    async get(key, fallback) {
      try {
        if (hasChrome) {
          const r = await chrome.storage.local.get(key);
          return r[key] !== undefined ? r[key] : fallback;
        }
        if (isBig(key)) { try { const v = await bigGet(key); return v !== undefined ? v : fallback; } catch (e) { /* không có IndexedDB → localStorage */ } }
        const raw = localStorage.getItem(PREFIX + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    async remove(key) {
      if (hasChrome) return chrome.storage.local.remove(key);
      if (isBig(key)) await idbDo('readwrite', st => st.delete(PREFIX + key)).catch(() => {});
      localStorage.removeItem(PREFIX + key);
    },
    async set(key, value) {
      if (hasChrome) return chrome.storage.local.set({ [key]: value });
      if (key === 'cards') try { localStorage.setItem(PREFIX + 'nc', '' + Object.keys(value || {}).length); } catch (e) { /* route-skel.mjs */ }
      if (isBig(key)) { try { await idbDo('readwrite', st => st.put(value, PREFIX + key)); localStorage.removeItem(PREFIX + key); return; } catch (e) { /* không có IndexedDB → localStorage */ } }
      try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); }
      catch (e) {
        // Hết dung lượng: xóa bộ nhớ đệm từ điển (có thể tra lại) rồi thử lần nữa
        Object.keys(localStorage).filter(k => k.startsWith(PREFIX + 'dc')).forEach(k => localStorage.removeItem(k));
        localStorage.setItem(PREFIX + key, JSON.stringify(value));
      }
    },
    isExtension: !!hasChrome,
    sandbox: SANDBOX,
  };

  const DEFAULT_SETTINGS = {
    reminderOn: true,
    reminderTime: '20:00',
    reminderAuto: true,   // tự đặt giờ nhắc theo giờ hay học (tắt khi người dùng tự chọn giờ)
    emailRemind: false,   // email nhắc học (khi nghỉ ≥ 2 ngày, tối đa 1/ngày): mặc định TẮT – người dùng tự bật (functions/api/mail.js)
    emailDigest: false,   // email Báo cáo não bộ hằng tuần: mặc định TẮT – người dùng tự bật (opt-in, đúng GDPR & chính sách gửi mail)
    dailyNew: 10,
    dailyGoal: 20,
    accent: 'en-GB',
    autoSpeak: true,
    goldenOn: true,       // nhắc "thời điểm vàng" khi có đủ từ sắp quên
    goldenMin: 10,        // số từ tối thiểu để nhắc
    quietStart: '22:00',  // giờ yên lặng (cả nhắc học lẫn thời điểm vàng – docs/REMINDERS.md)
    quietEnd: '08:00',
    sessionCap: 50,       // tối đa thẻ mỗi phiên ôn (0 = không giới hạn)
  };

  // ---------- Ngày tháng ----------
  const DAY = 86400000;
  const todayKey = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const daysTo = ds => { const m = /^(\d+)-(\d+)-(\d+)/.exec(ds); return m ? Math.round((new Date(+m[1], +m[2] - 1, +m[3]).getTime() - startOfToday()) / DAY) : NaN; };
  const endOfToday = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime() - 1; };

  // ---------- SRS: FSRS-5 (Free Spaced Repetition Scheduler – thuật toán Anki dùng từ 2023) + bước học ----------
  // grade: 0 = Quên, 1 = Khó, 2 = Nhớ, 3 = Dễ  (FSRS: Again/Hard/Good/Easy = 1..4)
  // Mỗi thẻ có độ ổn định S (số ngày để khả năng nhớ giảm còn 90%) và độ khó D (1–10).
  // Khả năng nhớ R(t) = (1 + 19/81 · t/S)^-0.5 → ôn đúng lúc R chạm mức mục tiêu (mặc định 90%).
  // Thẻ mới/quên vẫn đi qua bước 1 phút → 10 phút trước khi xếp lịch theo ngày.
  const MIN = 60 * 1000;
  const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
  const DECAY = -0.5, FACTOR = 19 / 81, MAX_IVL = 3650;
  const clampD = d => Math.min(10, Math.max(1, d));
  const F = {
    R: (t, S) => Math.pow(1 + FACTOR * t / S, DECAY),
    ivl: (S, r) => S / FACTOR * (Math.pow(r, 1 / DECAY) - 1),
    S0: G => W[G - 1],
    D0: G => clampD(W[4] - Math.exp(W[5] * (G - 1)) + 1),
    nextD(D, G) { const d1 = D + (-W[6] * (G - 3)) * (10 - D) / 9; return clampD(W[7] * F.D0(4) + (1 - W[7]) * d1); },
    recallS(D, S, R, G) { return S * (Math.exp(W[8]) * (11 - D) * Math.pow(S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * (G === 2 ? W[15] : 1) * (G === 4 ? W[16] : 1) + 1); },
    forgetS(D, S, R) { return Math.min(S, W[11] * Math.pow(D, -W[12]) * (Math.pow(S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R))); },
    shortS: (S, G) => S * Math.exp(W[17] * (G - 3 + W[18])),
  };
  // Thẻ cũ (SM-2) → ước lượng S, D từ khoảng cách và hệ số dễ
  const ensureFsrs = s => {
    if (s.S != null && s.D != null) return s;
    if (s.reps > 0) { s.S = Math.max(0.5, s.interval || 1); s.D = clampD(10 - ((s.ef || 2.5) - 1.3) * 5); }
    return s;
  };
  const SRS = {
    retentionTarget: 0.9, // khả năng nhớ mục tiêu khi đến hạn (0.8–0.95), chỉnh trong Cài đặt
    newState: () => ({ ef: 2.5, interval: 0, reps: 0, lapses: 0, due: Date.now(), last: null, step: 0 }),

    isLearning: s => s.reps === 0,

    // Khoảng cách (ngày) cho Khó/Nhớ/Dễ của thẻ đang ôn theo ngày, đảm bảo Khó ≤ Nhớ < Dễ
    _reviewIvls(s, now) {
      const t = Math.max(0, (now - (s.last || now)) / DAY), R = F.R(t, s.S), r = SRS.retentionTarget;
      const out = {};
      [2, 3, 4].forEach(G => { const S = F.recallS(s.D, s.S, R, G); out[G] = { S, ivl: Math.min(MAX_IVL, Math.max(1, Math.round(F.ivl(S, r)))) }; });
      out[2].ivl = Math.min(out[2].ivl, out[3].ivl);
      out[3].ivl = Math.max(out[3].ivl, out[2].ivl + 1);
      out[4].ivl = Math.max(out[4].ivl, out[3].ivl + 1);
      return out;
    },

    // Nhật ký ôn (card.rl): mỗi lượt = giây*4 + điểm 0–3, giữ 50 lượt mới nhất; gộp đồng bộ = hợp (sync.js, iOS, Android)
    log(c, grade, now = Date.now()) { c.rl = [...(c.rl || []), Math.floor(now / 1000) * 4 + grade].slice(-50); },
    review(s, grade, now = Date.now(), noFuzz) {
      s = ensureFsrs({ step: 0, ...s });
      const G = grade + 1, r = SRS.retentionTarget;
      const toDay = days => {
        // giãn ngẫu nhiên ±5% để các thẻ không dồn cùng một ngày
        const fuzz = days >= 3 && !noFuzz ? Math.round(days * (Math.random() * 0.1 - 0.05)) : 0;
        s.interval = Math.min(MAX_IVL, Math.max(1, days + fuzz));
        const d = new Date(now); d.setHours(4, 0, 0, 0);
        s.due = d.getTime() + s.interval * DAY;
      };
      if (s.reps === 0) {
        // Đang học / học lại: lần đầu khởi tạo S, D; các lần trong ngày dùng công thức ngắn hạn
        if (s.S == null) { s.S = F.S0(G); s.D = F.D0(G); }
        else if (s.last) { s.S = Math.max(0.1, F.shortS(s.S, G)); s.D = F.nextD(s.D, G); }
        if (grade === 0) { s.step = 0; s.due = now + MIN; }
        else if (grade === 1) { s.due = now + (s.step === 0 ? 6 : 10) * MIN; }
        else if (grade === 2 && s.step === 0) { s.step = 1; s.due = now + 10 * MIN; }
        else { s.reps = 1; s.step = 0; toDay(Math.max(grade === 3 ? 2 : 1, Math.round(F.ivl(s.S, r)))); }
      } else if (grade === 0) {
        // Quên → giảm độ ổn định theo FSRS, về bước học lại
        const t = Math.max(0, (now - (s.last || now)) / DAY);
        s.S = Math.max(0.1, F.forgetS(s.D, s.S, F.R(t, s.S))); s.D = F.nextD(s.D, G);
        s.lapses += 1; s.reps = 0; s.step = 0; s.interval = 0;
        s.due = now + MIN;
      } else {
        const iv = SRS._reviewIvls(s, now)[G];
        s.S = iv.S; s.D = F.nextD(s.D, G);
        toDay(iv.ivl);
        s.reps += 1;
      }
      s.S = Math.round(s.S * 1000) / 1000; s.D = Math.round(s.D * 1000) / 1000;
      s.last = now;
      return s;
    },

    preview(s, grade) {
      if (s.reps === 0) {
        if (grade === 0) return t('{n} phút', { n: 1 });
        if (grade === 1) return (s.step || 0) === 0 ? t('{n} phút', { n: 6 }) : t('{n} phút', { n: 10 });
        if (grade === 2 && !(s.step > 0)) return t('{n} phút', { n: 10 });
      } else if (grade === 0) return t('{n} phút', { n: 1 });
      const n = SRS.review({ ...s }, grade, Date.now(), true);
      const d = Math.round((n.due - Date.now()) / DAY);
      return d <= 1 ? t('1 ngày') : d < 30 ? t('{n} ngày', { n: d }) : d < 365 ? t('{n} tháng', { n: Math.round(d / 30) }) : t('{n} năm', { n: (d / 365).toFixed(1) });
    },

    // Khả năng còn nhớ lúc này theo đường cong quên lãng của FSRS
    retention(s, now = Date.now()) {
      if (!s || !s.last) return null;
      if (s.reps === 0) return Math.max(0.3, 0.9 ** ((now - s.last) / (10 * MIN)));
      const t = Math.max(0, (now - s.last) / DAY);
      if (s.S != null) return F.R(t, s.S);
      return Math.pow(0.9, t / Math.max(1, s.interval));
    },
    F,

    // 5 cấp độ nhớ (kiểu MochiVocab): 1 < 1 ngày · 2 ≤ 3 ngày · 3 ≤ 10 ngày · 4 ≤ 30 ngày · 5 > 30 ngày; 0 = chưa học
    level5(s) {
      if (!s || !s.last) return 0;
      if (s.reps === 0) return 1;
      return s.interval <= 3 ? 2 : s.interval <= 10 ? 3 : s.interval <= 30 ? 4 : 5;
    },

    // Mức thuộc: 0 mới, 1 đang học, 2 quen, 3 thuộc
    mastery(s) {
      if (!s || s.reps === 0) return s && s.last ? 1 : 0;
      if (s.interval >= 21) return 3;
      if (s.interval >= 4) return 2;
      return 1;
    },
  };

  // ---------- Thẻ ----------
  // Ghi tuần tự để các thao tác đọc-sửa-ghi không đè nhau
  let cardLock = Promise.resolve();
  const serial = fn => (cardLock = cardLock.then(fn, fn));
  // Khóa duy nhất cho mỗi từ/cụm: chữ thường, gộp khoảng trắng, dấu nháy thẳng → không trùng lặp
  const keyOf = w => String(w || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim();
  // Ngôn ngữ đích (web/js/target.js, docs/specs/target-language.md): thẻ tiếng Anh giữ khóa cũ (không di chuyển dữ liệu);
  // thẻ ngôn ngữ khác có trường tl và khóa '<tl>:' + từ → cùng một chữ ở 2 ngôn ngữ (vd. "a", "come") không đè nhau.
  const curTl = () => (g.Target && g.Target.cur ? g.Target.cur() : 'en');
  const tlKey = (w, tl) => (tl && tl !== 'en' ? tl + ':' : '') + keyOf(w);
  const cardKey = c => tlKey(c && c.word, c && c.tl);
  // Hai đồng hồ của thẻ để đồng bộ gộp THEO TRƯỜNG (sync.js mergeCards; iOS/Android SyncMerge): fm = lần cuối sửa trường (nghĩa, ghi chú, ngữ cảnh…),
  // sm = lần cuối ghi srs (ôn, đặt lại, hoàn tác). Thẻ "có dấu" khi mod === max(fm, sm) – mọi lần ghi qua stamp() và mọi kết quả gộp giữ đúng bất biến này.
  // Thẻ cũ / bản app cũ ghi (chỉ đổi mod) → không còn dấu → rơi về luật cũ: trường theo hoạt động max(srs.last, added, mod), srs theo srs.last.
  const cnum = x => (typeof x === 'number' && isFinite(x) ? x : 0);
  const stamped = c => typeof c.fm === 'number' && typeof c.sm === 'number' && c.mod === Math.max(c.fm, c.sm);
  const fc = c => (stamped(c) ? c.fm : Math.max(cnum(c.srs && c.srs.last), cnum(c.added), cnum(c.mod))); // không dấu: đúng "hoạt động" của luật cũ
  const sc = c => (stamped(c) ? c.sm : cnum(c.srs && c.srs.last));
  const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(y => [y, x[y]])) : x)); // không phụ thuộc thứ tự khóa (thẻ trong bộ nhớ vs bản đã lưu)
  const fieldsOf = c => { const o = { ...c }; for (const k of ['srs', 'rl', 'mod', 'fm', 'sm']) delete o[k]; return canon(o); };
  // Ghi thẻ: so với bản đang lưu (old) để biết lần ghi này đổi trường, đổi srs hay cả hai; không đổi gì → giữ nguyên đồng hồ (không "sửa" giả)
  const stamp = (old, card, now) => {
    if (!old || typeof old !== 'object') { card.mod = now; return card; }
    const f = fieldsOf(old) !== fieldsOf(card), s = canon(old.srs) !== canon(card.srs) || canon(old.rl) !== canon(card.rl);
    if (!f && !s) { card.mod = old.mod; return card; }
    card.fm = f ? now : fc(old); card.sm = s ? now : sc(old); card.mod = Math.max(card.fm, card.sm);
    return card;
  };
  const activityOf = c => Math.max((c.srs && c.srs.last) || 0, c.mod || 0, c.added || 0);
  function normalize(map) {
    map = Object.assign(Object.create(null), map || {}); // không kế thừa prototype: thẻ "constructor", "toString"… không bị nhầm
    for (const [k, c] of Object.entries(map || {})) {
      if (!c || !c.word) { delete map[k]; continue; }
      const nk = cardKey(c);
      if (nk !== k) {
        // gộp bản trùng: giữ bản hoạt động gần nhất, hợp nhất ngữ cảnh
        const other = map[nk];
        delete map[k];
        if (other && activityOf(other) >= activityOf(c)) { other.contexts = [...(other.contexts || []), ...(c.contexts || []).filter(x => !(other.contexts || []).some(y => y.text === x.text))].slice(0, 5); continue; }
        if (other) c.contexts = [...(c.contexts || []), ...(other.contexts || []).filter(x => !(c.contexts || []).some(y => y.text === x.text))].slice(0, 5);
        map[nk] = c;
      }
      c.contexts = Array.isArray(c.contexts) ? c.contexts : [];
      c.col = Array.isArray(c.col) ? c.col : [];
      c.syn = Array.isArray(c.syn) ? c.syn : [];
      c.sentences = Array.isArray(c.sentences) ? c.sentences : [];
      c.srs = { ...SRS.newState(), ...(c.srs || {}) };
      if (!c.added) c.added = Date.now();
      // Ảnh cũ từ Wikipedia không rõ giấy phép → bỏ, dùng emoji cho tới khi tra lại ảnh có giấy phép
      if (c.image && !c.imageCredit && /wikipedia|wikimedia/.test(c.image)) c.image = '';
    }
    return map;
  }
  const Cards = {
    async all() { return normalize(await Store.get('cards', {})); },
    async save(map) { return serial(() => Store.set('cards', normalize(map))); },
    // Đọc–sửa–ghi cùng khóa với add/ôn tập: gộp đồng bộ không đè câu trả lời ghi lúc chờ mạng
    async mutate(fn) { return serial(async () => Store.set('cards', normalize(fn(normalize(await Store.get('cards', {})))))); },

    make(entry, extra = {}) {
      return {
        word: entry.word,
        ipa: entry.ipa || '',
        ipaUS: entry.ipaUS || '',
        pos: entry.pos || '',
        vi: entry.vi || '',
        def: entry.def || '',
        ex: entry.ex || '',
        col: (typeof ColX !== 'undefined' ? ColX.of(entry) : entry.col || []),
        syn: entry.syn || [],
        level: entry.level || '',
        topic: entry.topic || 'mine',
        emoji: entry.emoji || '📘',
        image: entry.image || '',
        imageCredit: entry.imageCredit || null,
        audio: entry.audio || '',
        sentences: (entry.sentences || []).slice(0, 2), // câu song ngữ [{en, vi}]
        contexts: [],          // [{text, vi, source, title, at}]
        note: '',
        added: Date.now(),
        srs: SRS.newState(),
        ...(entry.tl && entry.tl !== 'en' ? { tl: entry.tl } : {}), // thẻ tiếng Anh: không thêm trường (giữ nguyên dữ liệu cũ)
        ...extra,
      };
    },

    // Thêm/gộp một thẻ. context = {text, source, title}
    add(entry, context) { return serial(() => Cards._add(entry, context)); },
    async _add(entry, context) {
      const map = await Cards.all();
      const key = tlKey(entry.word, entry.tl);
      let card = map[key];
      const old = card && JSON.parse(JSON.stringify(card));
      if (!card) card = Cards.make(entry);
      else {
        // bổ sung trường còn trống
        if (!card.image && entry.image) card.imageCredit = entry.imageCredit || null;
        for (const k of ['ipa', 'ipaUS', 'pos', 'vi', 'def', 'ex', 'image', 'audio', 'level']) {
          if (!card[k] && entry[k]) card[k] = entry[k];
        }
        if (!(card.sentences || []).length && entry.sentences) card.sentences = entry.sentences.slice(0, 2);
      }
      if (context && context.text && !card.contexts.some(c => c.text === context.text)) {
        card.contexts.unshift({ ...context, at: Date.now() });
        card.contexts = card.contexts.slice(0, 5);
        const X = g.Core.Ctx, cx = X && X.text(context.text), h = cx && X.host(context.source); // ctx.js: ctx/src nằm trong thẻ → xóa thẻ là mất theo
        if (cx) { card.ctx = cx; if (h) card.src = h; else delete card.src; }
      }
      stamp(old, card, Date.now());
      map[key] = card;
      ensurePersist();
      await Store.set('cards', map);
      const del = await Store.get('deleted', {});
      if (del[key]) { delete del[key]; await Store.set('deleted', del); }
      return card;
    },

    /** Câu trên thẻ: câu của người học (ctx/src) → rơi về ví dụ thư viện (own=false) → null */
    ctxOf(c) { const x = c.ctx ? { text: c.ctx, src: c.src } : (c.contexts || [])[0]; return x && x.text ? { text: x.text, src: x.src || '', own: true } : c.ex ? { text: c.ex, src: '', own: false } : null; },

    // tl bỏ trống = ngôn ngữ đích đang học (Sổ từ/Ôn chỉ hiện thẻ của ngôn ngữ đó)
    remove(word, tl = curTl()) {
      return serial(async () => {
        const map = await Cards.all(), k = tlKey(word, tl);
        delete map[k];
        await Store.set('cards', map);
        // dấu xóa để đồng bộ không khôi phục lại thẻ đã xóa
        const del = await Store.get('deleted', {}); del[k] = Date.now(); const cut = Date.now() - 90 * DAY; for (const k in del) if (del[k] < cut) delete del[k]; await Store.set('deleted', del);
      });
    },

    update(card) {
      return serial(async () => {
        const map = await Cards.all(), k = cardKey(card);
        stamp(map[k], card, Date.now());
        map[k] = card;
        await Store.set('cards', map);
      });
    },
    // Sửa một phần thẻ theo dữ liệu mới nhất (tránh ghi đè bằng bản cũ)
    patch(word, fn, tl = curTl()) {
      return serial(async () => {
        const map = await Cards.all();
        const c = map[tlKey(word, tl)];
        if (!c) return null;
        const old = JSON.parse(JSON.stringify(c));
        fn(c); stamp(old, c, Date.now());
        await Store.set('cards', map);
        return c;
      });
    },


    /** Thẻ của MỘT ngôn ngữ đích, khóa = keyOf(từ) như cũ (App.state.cards, hàng ôn, Sổ từ). Thẻ không có tl = 'en'.
     *  'en' và kho không có thẻ ngôn ngữ khác → trả CHÍNH map (hành vi y hệt trước). */
    view(map, tl = curTl()) {
      const vals = Object.values(map || {});
      if (tl === 'en' && !vals.some(c => c && c.tl && c.tl !== 'en')) return map;
      const out = Object.create(null);
      for (const c of vals) if (c && (c.tl || 'en') === tl) out[keyOf(c.word)] = c;
      return out;
    },
    async mine(tl) { return Cards.view(await Cards.all(), tl); },

    // Định nghĩa duy nhất của thẻ đến hạn hôm nay (practicable: chỉ thẻ có nghĩa như nguồn luyện 'due')
    dueList(map, opts) {
      const end = endOfToday(), need = opts && opts.practicable;
      return Object.values(map).filter(c => (c.srs.reps > 0 || c.srs.last) && c.srs.due <= end && (!need || Cards.hasMean(c)));
    },
    hasMean: c => !!(c.vi || c.def || c.gl),
    dueCount(map, settings, stats) {
      const list = Object.values(map);
      const due = Cards.dueList(map).length;
      const introduced = (stats && stats.newToday && stats.newToday.day === todayKey()) ? stats.newToday.n : 0;
      const newAvail = list.filter(c => c.srs.reps === 0 && !c.srs.last).length;
      const newCount = Math.min(newAvail, Math.max(0, (settings || DEFAULT_SETTINGS).dailyNew - introduced));
      return { due, newCount, total: due + newCount };
    },
    // Thẻ mới đã xem chưa chấm (thoát giữa phiên): lần sau xuống cuối hàng; lưu theo máy, ≤ 400 từ
    seenNew() { try { return JSON.parse(localStorage.getItem('lk.newSeen') || '{}') || {}; } catch (e) { return {}; } },
    markSeen(word) { try { const m = Cards.seenNew(); m[String(word).toLowerCase()] = Date.now(); const k = Object.keys(m); if (k.length > 400) k.sort((a, b) => m[a] - m[b]).slice(0, k.length - 400).forEach(x => delete m[x]); localStorage.setItem('lk.newSeen', JSON.stringify(m)); } catch (e) { /* bỏ qua */ } },
    // Thẻ mới vào phiên ôn hôm nay (chưa xem trước, rồi cũ nhất trước, ≤ newCount); dùng chung study.js + ux1.js
    newToday(map, settings, stats) {
      const n = Cards.dueCount(map, settings, stats).newCount, seen = Cards.seenNew(), at = c => seen[String(c.word).toLowerCase()] || 0;
      return Object.values(map).filter(c => c.srs.reps === 0 && !c.srs.last).sort((a, b) => at(a) - at(b) || a.added - b.added).slice(0, n);
    },
  };

  // ---------- Thời điểm vàng ----------
  const toMin = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const Golden = {
    // Số thẻ đã đến hạn ôn ngay lúc này (kể cả thẻ đang ở bước học)
    dueNow(map, now = Date.now()) { return Object.values(map).filter(c => (c.srs.reps > 0 || c.srs.last) && c.srs.due <= now).length; },
    // Mốc thời gian gần nhất có thẻ đến hạn trong tương lai
    next(map, now = Date.now()) {
      const t = Object.values(map).filter(c => (c.srs.reps > 0 || c.srs.last) && c.srs.due > now).map(c => c.srs.due).sort((a, b) => a - b);
      if (!t.length) return null;
      return { at: t[0], count: t.filter(x => x <= t[0] + 3600 * 1000).length };
    },
    quiet(settings, d = new Date()) {
      const n = d.getHours() * 60 + d.getMinutes(), a = toMin(settings.quietStart), b = toMin(settings.quietEnd);
      return a <= b ? n >= a && n < b : n >= a || n < b;
    },
  };

  // ---------- Thống kê & chuỗi ngày ----------
  const Stats = {
    async get() { return Store.get('stats', { days: {}, newToday: { day: '', n: 0 } }); },
    async logReview(isNew) {
      const s = await Stats.get();
      const k = todayKey();
      s.days[k] = (s.days[k] || 0) + 1;
      // Giờ hay học (24 ô, giờ máy) → giờ nhắc tự động; giảm một nửa khi nhiều để thói quen mới được ưu tiên
      const hs = Array.isArray(s.hours) && s.hours.length === 24 ? s.hours : (s.hours = Array(24).fill(0));
      hs[new Date().getHours()]++; if (hs.reduce((a, b) => a + b, 0) > 600) s.hours = hs.map(x => x >> 1);
      const ks = Object.keys(s.days).sort(); while (ks.length > 400) delete s.days[ks.shift()];
      if (isNew) {
        if (s.newToday.day !== k) s.newToday = { day: k, n: 0 };
        s.newToday.n += 1;
      }
      await Store.set('stats', s);
      return s;
    },
    // Giờ nhắc thông minh: 15 phút trước khung giờ hay học nhất (cửa sổ 2 giờ) – cần ≥ 30 lượt ôn trên ≥ 3 ngày
    smartTime(s) {
      const hs = s && s.hours; if (!Array.isArray(hs) || hs.length !== 24) return '';
      if (hs.reduce((a, b) => a + b, 0) < 30 || Object.keys(s.days || {}).length < 3) return '';
      let best = 0; for (let h = 1; h < 24; h++) if (hs[h] + hs[(h + 1) % 24] > hs[best] + hs[(best + 1) % 24]) best = h;
      return String((best + 23) % 24).padStart(2, '0') + ':45';
    },
    streak(s) {
      let n = 0;
      const d = new Date();
      if (!s.days[todayKey(d)]) d.setDate(d.getDate() - 1); // hôm nay chưa học vẫn giữ chuỗi
      while (s.days[todayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
    // Đóng băng chuỗi: NGUỒN DUY NHẤT = game (app.js applyFreeze/offerRescue): freezes = lượt còn (≤ 2, +1/7 ngày chuỗi),
    // frozen = { 'YYYY-MM-DD': 1 } ngày được giữ chuỗi, freezeSaved = ngày tự dùng gần nhất (streak-ui.js).
    freezeInfo(g) { g = g || {}; return { left: +g.freezes || 0, max: 2, used: Object.keys(g.frozen || {}).sort().slice(-7), lastSave: g.freezeSaved || '', savedN: +g.freezeSavedN || 1 }; }, // savedN = số ngày tự đóng băng lần gần nhất (1–2)
  };

  // ---------- Cụm hay gặp tải lười (col) ----------
  // Kho gốc ở web/js KHÔNG chứa col cho từ phổ biến (ngân sách byte): js/col/NN.json {từ#loại: 'cụm 1|cụm 2'} theo fnv(từ) % 64 (scripts/build-lexicon.mjs colSh – PHẢI trùng sh ở đây),
  // chỉ tải mảnh của từ sắp hiện. ColX.of(x) trả x.col nếu có, không thì cụm trong mảnh (rỗng khi mảnh chưa về; lần vẽ sau có).
  const ColX = (() => {
    const N = 64, got = new Map(), m = {}, ok = typeof fetch === 'function' && typeof document !== 'undefined';
    const cs = /** @type {any} */ (ok && document.currentScript), base = cs && /\/js\//.test(cs.src) ? cs.src : '';
    const sh = w => { let h = 0x811c9dc5; for (const ch of String(w).toLowerCase()) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h % N; };
    const pos = p => { p = String(p || '').toLowerCase().trim(); return /^(n|noun)\b/.test(p) ? 'n' : /^(phr ?v|phrasal)/.test(p) ? 'phrv' : /^(v|verb)\b/.test(p) ? 'v' : /^adj/.test(p) ? 'adj' : /^adv/.test(p) ? 'adv' : p || '?'; };
    const keyOf2 = (w, p) => String(w || '').toLowerCase().trim() + '#' + pos(p);
    function need(word) {
      if (!base || !word) return;
      const i = sh(String(word).toLowerCase().trim());
      if (got.has(i)) return;
      got.set(i, fetch(new URL(`col/${String(i).padStart(2, '0')}.json`, base).href).then(r => (r.ok ? r.json() : null)).catch(() => null).then(j => { if (j) Object.assign(m, j); got.set(i, true); }));
    }
    const get = (w, p) => { const s = m[keyOf2(w, p)]; if (!s) need(w); return s ? s.split('|') : []; };
    const of = x => (x && x.col && x.col.length ? x.col : x ? get(x.word, x.pos) : []);
    return { get, of, need, shard: sh };
  })();

  // ---------- Chuỗi ngày học: lõi thuần dùng chung (app.js streak/applyFreeze/reward; kiểm thử scripts/test/streak-tz.mjs) ----------
  // Khóa ngày LUÔN là ngày ĐỊA PHƯƠNG của máy (todayKey) – không toISOString/UTC – nên qua nửa đêm ở UTC+8 / UTC-5 / UTC+14 không lệch, không đếm đôi.
  const Streak = {
    /** Tập ngày tính chuỗi: stats.days > 0 ∪ game.days[].xp > 0 ∪ game.frozen */
    active(stats, game) {
      const set = new Set(), sd = (stats && stats.days) || {}, gm = game || {};
      for (const k of Object.keys(sd)) if (sd[k] > 0) set.add(k);
      for (const [k, v] of Object.entries(gm.days || {})) if (v && v.xp > 0) set.add(k);
      Object.keys(gm.frozen || {}).forEach(k => set.add(k));
      return set;
    },
    /** Chuỗi liền tới hôm nay (hôm nay chưa học vẫn giữ chuỗi từ hôm qua) */
    count(days, now) {
      const d = new Date(now == null ? Date.now() : now); let n = 0;
      if (!days.has(todayKey(d))) d.setDate(d.getDate() - 1);
      while (days.has(todayKey(d))) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
    /** Ngày cần tự đóng băng (P1-11, 04/12): lỡ 1–2 ngày LIỀN ngay trước hôm nay, trước đó có học, còn ĐỦ lượt cho mọi ngày lỡ → [khóa ngày cũ → mới];
     *  thiếu lượt / lỡ ≥ 3 ngày / hôm qua có học → []. Bản cũ chỉ cứu đúng 1 ngày (lỡ 2 ngày dù còn 2 lượt vẫn mất chuỗi). */
    freezeDays(game, days, now) {
      const left = +(game && game.freezes) || 0, d = new Date(now == null ? Date.now() : now), miss = [];
      if (!left) return [];
      for (let i = 0; i < 3; i++) { d.setDate(d.getDate() - 1); const k = todayKey(d); if (days.has(k)) return miss.length && miss.length <= left ? miss.reverse() : []; miss.push(k); }
      return [];
    },
    /** Quà bài đầu tiên: 1 lượt đóng băng, MỘT LẦN ĐỜI (cờ game.freezeWelcome, đồng bộ qua game) khi xong bài đầu (thưởng có quizzes) */
    welcomeDue: (game, delta) => !(game && game.freezeWelcome) && !!(delta && delta.quizzes > 0),
    /** Tuần đầu học (ngày học sớm nhất trong 7 ngày qua) → hộp cứu chuỗi hỏi cả khi chuỗi trước chỉ 1 ngày */
    firstWeek(days, now) { const d = new Date(now == null ? Date.now() : now); d.setDate(d.getDate() - 7); const lim = todayKey(d); let min = ''; for (const k of days) if (!min || k < min) min = k; return !!min && min >= lim; },
    /** Đến mốc 7/14/21… → +1 lượt (≤ 2). Đã tặng cho mốc này của CHUỖI NÀY ⇔ freezeOn = hôm nay (mốc n của một chuỗi rơi đúng 1 ngày).
     *  Trước đây so freezeAt === n → chuỗi MỚI chạm lại 7 ngày (sau khi đứt) không bao giờ được tặng nữa. */
    grantDue(game, st, now) {
      const gm = game || {};
      return !!st && !(st % 7) && (gm.freezes || 0) < 2 && gm.freezeOn !== todayKey(new Date(now == null ? Date.now() : now));
    },
  };

  g.ColX = ColX;
  g.Core = { keyOf, tlKey, cardKey, Golden, Store, SRS, Cards, Stats, DEFAULT_SETTINGS, todayKey, startOfToday, endOfToday, daysTo, DAY, ensurePersist, Streak };
})(typeof self !== 'undefined' ? self : this);
