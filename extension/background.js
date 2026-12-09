/* Background service worker: tra từ, lưu thẻ, nhắc học hằng ngày, badge số thẻ cần ôn. */
// Ghi lại lỗi (tối đa 20) để chẩn đoán từ xa qua trang Lexkite – không gửi đi đâu
const logErr = (where, e) => { try { const m = String((e && (e.stack || e.message)) || e).slice(0, 600); chrome.storage.local.get('errLog').then(({ errLog }) => chrome.storage.local.set({ errLog: [...(errLog || []), { at: Date.now(), v: chrome.runtime.getManifest().version, where, m }].slice(-20) })); } catch (x) { /* bỏ qua */ } };
self.addEventListener('error', e => logErr('bg', e.error || e.message));
self.addEventListener('unhandledrejection', e => logErr('bg-promise', e.reason));
// Chrome/Edge: service worker → importScripts; Firefox: manifest nạp sẵn các file này qua background.scripts
if (typeof importScripts === 'function' && typeof Core === 'undefined') importScripts('app/js/data.js', 'app/js/core.js', 'app/js/remind.js', 'app/js/ctx.js', 'app/js/vi-check.js', 'app/js/lex.js', 'app/js/dictionary.js');
const { Store, Cards, Stats, Golden, DEFAULT_SETTINGS, todayKey } = Core;
// Ngôn ngữ giao diện (thông báo, menu chuột phải): chỉ en / vi như web app, ngôn ngữ khác → English
// Giao diện add-on theo 15 ngôn ngữ của web: vi = chữ gốc, en = bảng EN, ngôn ngữ khác = từ điển web (app/js/i18n/<lang>.js)
const XLANGS = ['vi', 'en', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'];
const pickLang = l => { l = String(l || '').toLowerCase().split('-')[0]; return XLANGS.includes(l) ? l : null; };
/*IMG-ALLOW*/
// imgData chỉ tải ảnh từ nguồn ảnh minh họa thật của app (/api/img → Wikimedia Commons, Openverse và ảnh Flickr do Openverse trả) và hạ tầng Lexkite:
// service worker có quyền host rộng nên KHÔNG được thành proxy tới mạng nội bộ/IP/host tùy ý do trang web gửi message.
const IMG_HOSTS = ['upload.wikimedia.org', 'commons.wikimedia.org', 'api.openverse.org', 'api.openverse.engineering', 'staticflickr.com', 'lexkite.com', 'lexkite.pages.dev', 'lexkiteapp.github.io'];
function imgUrlOk(u) {
  let x; try { x = new URL(String(u || '')); } catch (e) { return false; }
  if (x.protocol !== 'https:' || x.username || x.password || (x.port && x.port !== '443')) return false;
  const h = x.hostname.toLowerCase();
  if (!h.includes('.') || /^[\d.]+$/.test(h) || h.includes(':') || h === 'localhost' || h.endsWith('.localhost')) return false;
  return IMG_HOSTS.some(a => h === a || h.endsWith('.' + a));
}
/*END-IMG-ALLOW*/
let UI_LANG = pickLang(chrome.i18n && chrome.i18n.getUILanguage ? chrome.i18n.getUILanguage() : navigator.language) || 'en';
const uiDicts = {};
const I18NX = ['structs', 'toefl', 'league', 'call', 'handoff'];
const REMX = ['remind', 'writecheck']; // writecheck: soát lỗi viết (ra khỏi <lang>.js từ BE2); văn bản nhắc học dùng chung với web (Remind.plan) – chỉ add-on nạp, nên tách khỏi I18NX // = BUNDLES.i18nx trong web/js/app.js (test ext-selection.mjs so khớp)
// en: chỉ bảng tên cấu trúc ngữ pháp (chữ EN khác có sẵn trong từng file); ngôn ngữ khác: từ điển web đầy đủ
async function uiDict(lang) {
  if (!lang || lang === 'vi') return {};
  if (uiDicts[lang]) return uiDicts[lang];
  const one = async f => { try { const s = await (await fetch(chrome.runtime.getURL(f))).text(); const m = s.indexOf('||{},{'), j = s.lastIndexOf('});'); if (m >= 0) return JSON.parse(s.slice(m + 5, j + 1).replace(/([{,])(_[0-9a-z]+):/g, '$1"$2":')); /* gói chạy sinh từ i18n-pack: khóa băm viết trần */ const i = s.indexOf('{"', s.indexOf('Object.assign(')); try { return JSON.parse(s.slice(i, j + 1)); } catch (e) { const k = s.indexOf('{', s.indexOf('|| {}, ') + 6); return JSON.parse(s.slice(k, j + 1).replace(/,\s*}$/, '}')); } } catch (e) { return {}; } };
  // en: cấu trúc + soát lỗi viết (định dạng JSON). Ngôn ngữ khác: nền tiếng Anh (khóa thiếu → English, KHÔNG BAO GIỜ tiếng Việt)
  // + <lang>.js + các nhóm i18nx (<lang>/<nhóm>.js – ra khỏi <lang>.js từ 22ca39d, gồm tên cấu trúc câu của bảng 🌐 Dịch)
  const en = Object.assign(await one('app/js/i18n/en/structs.js'), await one('app/js/i18n/en/writecheck.js'), await one('app/js/i18n/en/remind.js'));
  uiDicts[lang] = lang === 'en' ? en : Object.assign(en, await one(`app/js/i18n/${lang}.js`), ...await Promise.all([...I18NX, ...REMX].map(n => one(`app/js/i18n/${lang}/${n}.js`))));
  return uiDicts[lang];
}
let XD = {};
// Dựng menu chuột phải tuần tự: onInstalled và đổi ngôn ngữ có thể gọi cùng lúc → removeAll/create đan xen gây lỗi "duplicate id"
let menuQ = Promise.resolve();
function initContextMenus() {
  menuQ = menuQ.then(async () => {
    await chrome.contextMenus.removeAll();
    const add = o => new Promise(res => chrome.contextMenus.create(o, () => { void chrome.runtime.lastError; res(); }));
    await add({ id: 'lexi-lookup', title: tx('Tra từ “%s” với Lexkite'), contexts: ['selection'] });
    await add({ id: 'lexi-translate', title: tx('Dịch đoạn đã chọn'), contexts: ['selection'] });
  }).catch(() => { /* contextMenus error */ });
  return menuQ;
}
let langReady = null, menuLang = null;
const setLang = l => { if (!l) return langReady; UI_LANG = l; langReady = uiDict(l).then(d => { XD = d; if (menuLang !== l) { menuLang = l; initContextMenus(); } }).catch(() => {}); return langReady; };
langReady = chrome.storage.local.get('uiLang').then(r => setLang(pickLang(r.uiLang) || UI_LANG)).catch(() => {});
chrome.storage.onChanged.addListener(ch => { if (ch.uiLang) setLang(pickLang(ch.uiLang.newValue)); });
const XLANG_NAMES = {
  vi: 'Vietnamese', en: 'English', es: 'Spanish', pt: 'Portuguese', fr: 'French',
  de: 'German', id: 'Indonesian', th: 'Thai', 'zh-CN': 'Simplified Chinese', 'zh-TW': 'Traditional Chinese',
  zh: 'Chinese', ja: 'Japanese', ko: 'Korean', hi: 'Hindi', ar: 'Arabic', ru: 'Russian', tr: 'Turkish'
};
const EN = {
  'Lexkite – đến giờ học rồi! 📚': 'Lexkite – time to study! 📚',
  'Bạn có {n} thẻ cần ôn hôm nay.': 'You have {n} cards to review today.',
  ' Giữ chuỗi {n} ngày 🔥': ' Keep your {n}-day streak 🔥',
  'Thêm vài từ mới để giữ chuỗi ngày học nhé 🔥': 'Add a few new words to keep your streak going 🔥',
  'Ôn ngay': 'Review now',
  '⏰ Thời điểm vàng!': '⏰ Golden moment!',
  '{n} từ đang ở thời điểm sắp quên – ôn 3 phút để nhớ lâu hơn.': '{n} words are about to be forgotten – review for 3 minutes to remember them longer.',
  'Tra từ “%s” với Lexkite': 'Look up “%s” with Lexkite',
  'Dịch đoạn đã chọn': 'Translate selection',
};
const hk = s => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); } return '_' + ((x >>> 0) % 1679616).toString(36); }; // = hk của web/js/i18n.js (gói ngôn ngữ khóa băm, scripts/lib/i18n-pack.mjs)
// Từ điển background: gói ngôn ngữ (khóa băm, hoặc nguyên câu khi trùng băm) chồng lên nền en (nguyên câu) → tra băm trước
const xd = src => (typeof src === 'string' && XD[hk(src)]) || XD[src];
const tx = (src, vars) => { let s = UI_LANG === 'vi' ? src : (xd(src) || EN[src] || src); if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m)); return s; };

const APP_URL = chrome.runtime.getURL('app/index.html');
const getSettings = async () => ({ ...DEFAULT_SETTINGS, ...(await Store.get('settings', {})) });

// ---------- Nhắc học ----------
// Dùng CHUNG bộ lập lịch thuần của web (app/js/remind.js → self.Remind.plan): giờ theo phiên học gần đây, giờ yên lặng, tối đa 1 lời nhắc/ngày,
// giãn cách sau 3 lần bỏ qua, ngày 14 là lời cuối, nội dung cụ thể (số thẻ đến hạn, từ trong sổ, chuỗi ngày, tiến độ mục tiêu), không lặp mẫu 7 ngày.
// Không cần quyền mới: chỉ storage + alarms + notifications. Lịch sử phiên (remRecent, do trang app ghi) và lời nhắc đã hiện (remHist) nằm trong chrome.storage.local, chỉ trên máy.
const REM_DAY = 864e5, REM_LATE = 3 * 3600e3, REM_TOL = 10 * 60e3;
const remKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
async function remPlan(now) {
  const [s, cards, stats, recent, hist, ops, s2, game] = await Promise.all([getSettings(), Cards.all(), Stats.get(), Store.get('remRecent', []), Store.get('remHist', []), Store.get('remOp', []), Store.get('remS2', null), Store.get('game', null)]);
  const opens = (ops || []).filter(o => o && o.day >= remKey(new Date(now - 14 * REM_DAY))).length; // tin 2 "giữ chuỗi": chuỗi ≥ 2 hoặc đã mở thông báo gần đây; cầu dao từ máy chủ (cfg.s2)
  const p = self.Remind ? self.Remind.plan({ now, cards: Object.values(cards || {}), stats, settings: s, streak: Core.Streak.count(Core.Streak.active(stats, game)), hist, recent, t: tx, opens, s2: !(s2 && s2.v === 0) }) : [];
  return { s, p, stats };
}
// Cầu dao tin 2 (máy chủ: công tắc khẩn SAVE2_ON hoặc tỉ lệ tắt thông báo tăng) – hỏi lại ≤ 1 lần/6 giờ, lỗi mạng → giữ giá trị cũ
async function refreshS2() {
  const c = await Store.get('remS2', null); if (c && Date.now() - c.at < 6 * 3600e3) return;
  try { const j = await (await fetch('https://lexkite.com/api/push?op=cfg')).json(); if (typeof j.s2 === 'boolean') await Store.set('remS2', { v: j.s2 ? 1 : 0, at: Date.now() }); } catch (e) { /* giữ cũ */ }
}
async function scheduleReminder() {
  await refreshS2().catch(() => {});
  await langReady; // văn bản đã dịch (kế hoạch chỉ dùng giờ, nhưng đợi để SW vừa thức dậy dùng đúng ngôn ngữ)
  await chrome.alarms.clear('daily-reminder');
  const { p } = await remPlan(Date.now());
  if (p.length) chrome.alarms.create('daily-reminder', { when: p[0].at });
}

// at: giờ báo thức đã hẹn (alarm.scheduledTime). Tính lại kế hoạch ngay trước mốc đó → lời nhắc phản ánh trạng thái mới nhất (đã học chưa, số thẻ, chuỗi).
async function sendReminder(force = false, at = Date.now()) {
  await langReady; // thông báo đúng ngôn ngữ người dùng chọn kể cả khi SW vừa được alarm đánh thức
  const R = self.Remind, now = Date.now();
  const { s, p, stats } = await remPlan(force ? now : at - 90e3);
  let it = force ? p[0] || (R && R.generic(tx).gen) : p.find(x => Math.abs(x.at - at) <= REM_TOL);
  if (!force) {
    if (!it || now - at > REM_LATE) return;          // hôm nay không còn lời nhắc (đã học đủ / tắt loại / giãn cách) hoặc SW dậy quá muộn
    if (Golden.quiet(s)) return;                      // giờ yên lặng (kể cả khi người dùng tự đặt giờ nhắc vào đó)
    const hist = await Store.get('remHist', []), today = it.day || remKey(new Date(now));
    if (hist.some(h => h && h.day === today && R.isSave(h.tpl) === R.isSave(it.tpl))) return;  // tối đa 1 tin thường + 1 tin 2 "giữ chuỗi"/ngày
    await Store.set('remHist', [...hist, { day: today, tpl: it.tpl }].filter(h => h && h.day >= remKey(new Date(now - 8 * REM_DAY))).slice(-20));
  }
  if (!it) return;
  const tpl = /^[a-z0-9_]{1,12}$/.test(it.tpl || '') ? it.tpl : '';
  if (!force && tpl) remEv([['shown', tpl, 1]]);
  chrome.notifications.create('reminder-' + now + (tpl ? '~' + tpl : '') + '|' + encodeURIComponent(it.url || '#/review'), {
    type: 'basic',
    iconUrl: 'icons/icon-128.png',
    title: it.title,
    message: it.body,
    buttons: [{ title: tx('Ôn ngay') }],
    priority: 2,
  });
}

// Thời điểm vàng: kiểm tra mỗi 15 phút, báo khi đủ số từ sắp quên (tối đa 1 lần / 3 giờ, tôn trọng giờ yên lặng)
async function checkGolden() {
  await langReady;
  const [s, cards] = await Promise.all([getSettings(), Cards.all()]);
  if (!s.goldenOn || Golden.quiet(s)) return;
  const n = Golden.dueNow(cards);
  const last = await Store.get('lastGolden', 0);
  if (n < s.goldenMin || Date.now() - last < 3 * 3600 * 1000) return;
  await Store.set('lastGolden', Date.now());
  chrome.notifications.create('golden-' + Date.now(), {
    type: 'basic', iconUrl: 'icons/icon-128.png', priority: 2,
    title: tx('⏰ Thời điểm vàng!'),
    message: tx('{n} từ đang ở thời điểm sắp quên – ôn 3 phút để nhớ lâu hơn.', { n }),
    buttons: [{ title: tx('Ôn ngay') }],
  });
}

async function updateBadge() {
  const [s, cards, stats] = await Promise.all([getSettings(), Cards.all(), Stats.get()]);
  const { total } = Cards.dueCount(cards, s, stats);
  chrome.action.setBadgeText({ text: total ? String(total > 99 ? '99+' : total) : '' });
  chrome.action.setBadgeBackgroundColor({ color: '#e5484d' });
}

const openApp = (hash = '#/review') => chrome.tabs.create({ url: APP_URL + hash });

// Chạy content script ngay trên các tab đang mở (không cần tải lại trang sau khi cài/cập nhật)
async function injectIntoOpenTabs() {
  const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
  await Promise.all(tabs.map(t => chrome.scripting.executeScript({ target: { tabId: t.id, allFrames: true }, files: ['boot.js'] }).catch(() => {})));
}
// Nạp lười (boot.js): chỉ chèn phần nặng vào đúng khung người dùng vừa thao tác
const CS_FILES = { cs: ['app/js/structures.js', 'content.js'], wc: ['app/js/writecheck-rules.js', 'writecheck.js'] };
const injectCS = (tabId, frameId, what = 'cs') => chrome.scripting.executeScript({ target: { tabId, frameIds: [frameId || 0] }, files: CS_FILES[what] || CS_FILES.cs }).then(() => true, () => false);
// Menu chuột phải / phím tắt: chưa có content.js trong khung → chèn rồi mới gửi lệnh
const ensureCS = async (tabId, frameId = 0) => { try { const r = await chrome.tabs.sendMessage(tabId, { type: 'lkPing' }, { frameId }); if (r && r.ok) return true; } catch (e) { /* chưa chèn */ } return injectCS(tabId, frameId); };

// ---------- Thống kê sử dụng ẩn danh (functions/api/hit.js t:'x') ----------
// Chỉ đếm số lần (tra từ / lưu thẻ / mở popup / mở tab mới) theo ngày trên máy; gửi 1 lượt/ngày vào lần dùng đầu tiên của ngày mới
// (kèm tổng của ngày dùng trước đó). Không gửi từ đã tra, URL trang, email hay bất kỳ dữ liệu cá nhân nào.
const HIT = 'https://lexkite.com/api/hit', USE_EV = ['lookup', 'save', 'popup', 'newtab'];
const isDevInstall = () => !chrome.runtime.getManifest().update_url; // bản "Load unpacked" trên máy phát triển
async function extVid() {
  const o = await chrome.storage.local.get('lk.vid');
  if (/^[a-z0-9]{8,32}$/.test(o['lk.vid'] || '')) return o['lk.vid'];
  const v = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); // cùng dạng với lk.vid của web app
  await chrome.storage.local.set({ 'lk.vid': v });
  return v;
}
const hitLang = async () => pickLang((await chrome.storage.local.get('uiLang')).uiLang) || UI_LANG;
async function sendHit(body) {
  try { await fetch(HIT, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ t: 'x', vid: await extVid(), ver: chrome.runtime.getManifest().version, lang: await hitLang(), ...body }), keepalive: true }); } catch (e) { /* mạng lỗi – bỏ qua */ }
}
let useQ = Promise.resolve(); // ghi tuần tự để không mất lượt đếm khi nhiều tin nhắn tới cùng lúc
function countUse(ev) {
  if (!USE_EV.includes(ev)) return;
  useQ = useQ.then(async () => {
    const day = new Date().toISOString().slice(0, 10); // ngày UTC, khớp máy chủ
    const o = await chrome.storage.local.get(['lk.use', 'lk.rate']);
    let u = o['lk.use'];
    // Lời mời đánh giá trong popup (popup.js): ngày dùng đầu tiên + tổng lượt tra – chỉ lưu trên máy
    const rt = o['lk.rate'] || {}; if (!rt.since) rt.since = Date.now(); if (ev === 'lookup') rt.n = (rt.n || 0) + 1;
    let prev = null;
    if (!u || u.day !== day) { if (u && u.day && u.c) prev = { day: u.day, ev: u.c }; u = { day, c: { lookup: 0, save: 0, popup: 0, newtab: 0 }, sent: false }; }
    u.c[ev] = (u.c[ev] || 0) + 1;
    const first = !u.sent; u.sent = true; u.active = true;
    await chrome.storage.local.set({ 'lk.use': u, 'lk.rate': rt });
    if (first) sendHit({ day, ev: u.c, prev: prev || undefined });
  }).catch(() => {});
}
try { if (chrome.runtime.setUninstallURL) chrome.runtime.setUninstallURL('https://lexkite.com/bye?src=ext&v=' + encodeURIComponent(chrome.runtime.getManifest().version) + '&l=' + UI_LANG); } catch (e) { /* bỏ qua */ }

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  await initContextMenus();
  injectIntoOpenTabs();
  chrome.alarms.create('badge', { periodInMinutes: 15 });
  await scheduleReminder();
  updateBadge();
  if (reason === 'install') openApp('#/home');
  if (!isDevInstall() && (reason === 'install' || reason === 'update')) sendHit({ ev: { [reason]: 1 } });
});
chrome.runtime.onStartup.addListener(async () => {
  if (!(await chrome.alarms.get('badge'))) chrome.alarms.create('badge', { periodInMinutes: 15 }); // phòng alarm bị mất (Chrome xóa khi cập nhật lỗi)
  scheduleReminder(); updateBadge();
});

chrome.alarms.onAlarm.addListener(a => {
  if (a.name === 'dev-reload') return;
  if (a.name === 'daily-reminder') sendReminder(false, a.scheduledTime).catch(() => {}).then(() => scheduleReminder()).catch(() => {});
  if (a.name === 'badge') { checkGolden(); chrome.alarms.get('daily-reminder').then(x => { if (!x) scheduleReminder(); }).catch(() => {}); } // alarm nhắc bị mất / hết lịch → dựng lại
  updateBadge();
});
// Bấm thông báo nhắc → mở đúng trang (liên kết sâu nằm sau dấu | trong id); thông báo khác → Ôn tập
const routeOf = id => { const m = /\|(.+)$/.exec(String(id)); try { const h = m ? decodeURIComponent(m[1]) : ''; return /^#\/[\w\-/?=&%.]*$/.test(h) ? h : undefined; } catch (e) { return undefined; } };
// Số liệu nhắc học (docs/REMINDERS.md, functions/api/push.js op ev): chỉ mã mẫu + đếm – CTR add-on trước đây không đo được
const remEv = e => fetch('https://lexkite.com/api/push', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ op: 'ev', e }) }).catch(() => {});
const tplOf = id => { const m = /^reminder-\d+~([a-z0-9_]{1,12})\|/.exec(String(id)); return m ? m[1] : ''; };
const remClick = id => { chrome.notifications.clear(id); const tpl = tplOf(id); if (tpl) { remEv([['open', tpl, 1]]); Store.get('remOp', []).then(a => Store.set('remOp', [...(a || []), { day: remKey(new Date()), tpl }].slice(-5))).catch(() => {}); } openApp(routeOf(id)); };
chrome.notifications.onClicked.addListener(remClick);
chrome.notifications.onButtonClicked.addListener(remClick);

chrome.storage.onChanged.addListener(ch => {
  if (ch.settings || ch.remRecent) scheduleReminder();
  if (ch.cards || ch.stats || ch.settings) updateBadge();
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'lexi-translate' && tab && tab.id) {
    ensureCS(tab.id, info.frameId || 0).then(() => chrome.tabs.sendMessage(tab.id, { type: 'translateSelection' }, { frameId: info.frameId || 0 })).catch(() => {});
    return;
  }
  if (info.menuItemId === 'lexi-lookup' && tab && tab.id) {
    ensureCS(tab.id, info.frameId || 0).then(() => chrome.tabs.sendMessage(tab.id, { type: 'showLookup', word: info.selectionText }, { frameId: info.frameId || 0 })).catch(() => openApp('#/dict/' + encodeURIComponent(info.selectionText)));
  }
});

// ---------- 🤖 Giải thích sâu bằng AI – miễn phí, KHÔNG bắt buộc khóa ----------
// Thứ tự: (a) AI có sẵn trong Chrome (Gemini Nano, trên máy) nếu ĐÃ tải sẵn – không bao giờ tự tải ngầm ~2 GB
//         (content.js chạy Nano ngay trong tab rồi gửi kết quả qua msg.local; ở đây thử thêm self.LanguageModel nếu service worker có)
//         (b) AI miễn phí của Lexkite (POST https://lexkite.com/api/ai, hạn mức theo mã thiết bị ẩn danh – functions/api/_quota.js)
//         (c) khóa Gemini riêng của người dùng (tùy chọn nâng cao, chrome.storage.local 'aiKey') – khi (b) hết lượt/lỗi
//         (d) tất cả không được → mã lỗi thân thiện: QUOTA_DAY (hết lượt hôm nay) · BUSY (bận, thử lại sau ít phút) · OFFLINE · FAILED.
// Không bao giờ trả 'NO_KEY': người dùng không cần khóa. Trả thêm nano: 'downloadable'|'downloading' để bảng đề nghị bật AI trên máy (1 chạm).
const AI_URL = 'https://lexkite.com/api/ai';
const AI_SYS = 'You are an expert English teacher helping IELTS/TOEIC learners understand English in context. Be accurate and concise. Return ONLY one valid JSON object matching the requested schema.';
const NANO_OPTS = { expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] };
async function aiModels(key) {
  const { aiModels: c } = await chrome.storage.local.get('aiModels');
  if (c && c.k === key.slice(-6) && Date.now() - c.at < 3 * 864e5 && c.list && c.list.length) return c.list;
  const base = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key }, signal: AbortSignal.timeout(10000) });
    if (!r.ok) return base;
    const ver = n => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
    const list = ((await r.json()).models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, ''))
      .filter(n => /^gemini-[\d.]+-flash/.test(n) && !/image|tts|live|audio|embed|exp|thinking/.test(n))
      .sort((x, y) => ver(y) - ver(x) || (/preview/.test(x) - /preview/.test(y)) || (/lite/.test(x) - /lite/.test(y)));
    const out = [...new Set([...list.slice(0, 4), ...base])];
    await chrome.storage.local.set({ aiModels: { k: key.slice(-6), at: Date.now(), list: out } });
    return out;
  } catch (e) { return base; }
}
const EX_PROMPT = (text, sentence, lang) => `Explain the English expression for a ${lang}-speaking IELTS/TOEIC learner. Expression: "${text}"${sentence && sentence !== text ? `\nSentence it appears in: "${sentence}"` : ''}
Return ONLY JSON: {"meaning": string (${lang} meaning in THIS context), "structure": [{"pattern": string, "explain": string (${lang})}] (1-3 items), "grammar": string (${lang}), "collocations": [string] (3-5 natural English collocations), "examples": [{"en": string, "vi": string (${lang} translation)}] (2 examples), "tip": string (${lang}: how to use it in exams)}`;
const parseAiJson = s => { const x = String(s || '').replace(/^```(json)?|```$/g, '').trim(); try { return JSON.parse(x); } catch (e) { const m = x.match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : null; } };
const okExplain = j => !!(j && typeof j === 'object' && (j.meaning || (j.structure || []).length || j.grammar));
// Mã thiết bị ngẫu nhiên (không chứa thông tin cá nhân) – hạn mức AI miễn phí cho khách, cùng định dạng mã khách của web (UI.dev)
async function deviceId() {
  let d = (await chrome.storage.local.get('lk.dev'))['lk.dev'];
  if (!/^[a-z0-9]{16,64}$/.test(d || '')) { d = [...crypto.getRandomValues(new Uint8Array(20))].map(b => (b % 36).toString(36)).join(''); await chrome.storage.local.set({ 'lk.dev': d }); }
  return d;
}
async function nanoState() { const LM = self.LanguageModel; if (!LM || !LM.availability) return 'none'; try { return await LM.availability(NANO_OPTS); } catch (e) { return 'none'; } }
// Kết quả tiếng Anh của AI trên máy → dịch phần giải thích + câu ví dụ sang ngôn ngữ người học (1 lượt dịch gộp)
async function localizeExplain(j, targetLang) {
  const tl = String(targetLang || 'vi');
  (j.examples || []).forEach(x => { if (x && !x.vi) x.vi = ''; });
  if (tl === 'en') return j;
  const slots = [['meaning'], ['grammar'], ['tip']].filter(([k]) => j[k]).map(([k]) => [j, k, j[k]]);
  (j.structure || []).forEach(x => x && x.explain && slots.push([x, 'explain', x.explain]));
  (j.examples || []).forEach(x => x && x.en && slots.push([x, 'vi', x.en]));
  if (!slots.length) return j;
  try {
    const src = slots.map(x => String(x[2]).replace(/\n/g, ' ')).join('\n');
    const trans = String((tl === 'vi' ? await Dict.translateVi(src) : await Dict.translateTo(src, tl)) || '').split('\n');
    slots.forEach(([o, k], i) => { if (trans[i] && trans[i].trim()) o[k] = trans[i].trim(); });
  } catch (e) { /* giữ bản tiếng Anh */ }
  return j;
}
const NANO_PROMPT = (text, sentence) => `Explain the English expression for an English learner. Expression: "${text}"${sentence && sentence !== text ? `\nSentence it appears in: "${sentence}"` : ''}
Return ONLY JSON: {"meaning": string (meaning in THIS context, simple English), "structure": [{"pattern": string, "explain": string}] (1-3 items), "grammar": string, "collocations": [string] (3-5), "examples": [{"en": string}] (2), "tip": string (how to use it in exams)}`;
const LIMIT = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
async function nanoExplain(text, sentence) {
  const s = await LIMIT(self.LanguageModel.create(NANO_OPTS), 15000);
  try { const j = parseAiJson(await LIMIT(s.prompt(NANO_PROMPT(text, sentence)), 30000)); return okExplain(j) ? j : null; }
  finally { try { s.destroy(); } catch (e) { /* bỏ qua */ } }
}
async function serverExplain(text, sentence, langName) {
  if (navigator.onLine === false) return { error: 'OFFLINE' };
  let r;
  // Prompt hệ thống do máy chủ chọn theo task 'explain' (= AI_SYS ở trên, functions/api/ai.js SYS.explain). Vé người thật: trang add-on (app/js/human.js) chép vào chrome.storage 'lk.human'
  const dev = await deviceId(), hm = (await chrome.storage.local.get('lk.human'))['lk.human'], hd = { 'Content-Type': 'application/json', 'X-Lexkite-Device': dev };
  if (hm && hm.d === dev && typeof hm.t === 'string' && hm.e > Date.now() + 60e3) hd['X-Lexkite-Human'] = hm.t;
  try { r = await fetch(AI_URL, { method: 'POST', headers: hd, signal: AbortSignal.timeout(45000), body: JSON.stringify({ prompt: EX_PROMPT(text, sentence, langName), task: 'explain' }) }); }
  catch (e) { return { error: navigator.onLine === false ? 'OFFLINE' : 'FAILED' }; }
  const j = await r.json().catch(() => ({}));
  if (r.status === 429) return { error: j && j.msg === 'quota.daily' ? 'QUOTA_DAY' : 'BUSY' };
  if (r.status === 403 && j && j.error === 'human') return { error: 'BUSY' }; // khách chưa xác minh (cờ AI_HUMAN_ENFORCE) → như bận (trang add-on tự lấy vé người thật nền, lượt sau qua)
  if (!r.ok || !okExplain(j && j.out)) return { error: r.status === 503 ? 'BUSY' : 'FAILED' };
  const out = j.out; delete out._model;
  return { result: out, left: typeof j.left === 'number' ? j.left : null, via: 'server' };
}
async function keyExplain(aiKey, text, sentence, langName, pref) {
  const found = await aiModels(aiKey);
  const models = pref ? [pref, ...found.filter(m => m !== pref)] : found;
  for (const m of models) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': aiKey }, signal: AbortSignal.timeout(25000), body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: EX_PROMPT(text, sentence, langName) }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } }) });
      if (r.status === 404) { await chrome.storage.local.set({ aiModels: null }); continue; }
      if (!r.ok) return { error: r.status === 429 ? 'QUOTA' : r.status === 400 || r.status === 403 ? 'BAD_KEY' : 'FAILED' };
      const j = await r.json();
      const out = parseAiJson(((((j.candidates || [])[0] || {}).content || {}).parts || []).map(p => p.text || '').join(''));
      if (okExplain(out)) return { result: out, via: 'key' };
    } catch (e) { /* thử mẫu tiếp theo */ }
  }
  return { error: 'FAILED' };
}
// Bộ nhớ đệm 30 lần giải thích gần nhất – bấm lại cùng đoạn không tốn lượt
const exKey = (text, sentence, lang) => lang + '|' + text.slice(0, 300) + '|' + String(sentence || '').slice(0, 300);
async function exCacheGet(k) { try { const { exCache } = await chrome.storage.local.get('exCache'); return (exCache || {})[k] || null; } catch (e) { return null; } }
async function exCachePut(k, v) { try { const { exCache } = await chrome.storage.local.get('exCache'); const c = exCache || {}; c[k] = v; const ks = Object.keys(c); if (ks.length > 30) ks.slice(0, ks.length - 30).forEach(x => delete c[x]); await chrome.storage.local.set({ exCache: c }); } catch (e) { /* bỏ qua */ } }
async function aiExplain(text, sentence, targetLang = UI_LANG, local = null) {
  text = String(text || '').slice(0, 1500); sentence = String(sentence || '').slice(0, 600);
  const lang = String(targetLang || 'vi'), langName = XLANG_NAMES[lang] || XLANG_NAMES[lang.split('-')[0]] || 'English', k = exKey(text, sentence, lang);
  // (a) AI trên máy: kết quả content.js đã chạy trong tab, hoặc service worker tự chạy nếu Chrome hỗ trợ ở đây
  if (local && okExplain(local)) { const result = await localizeExplain(local, lang); await exCachePut(k, { result, via: 'device' }); return { result, via: 'device' }; }
  const hit = await exCacheGet(k); if (hit && hit.result) return { ...hit, cached: true };
  const st = await nanoState();
  if (st === 'available') { try { const j = await nanoExplain(text, sentence); if (j) { const result = await localizeExplain(j, lang); await exCachePut(k, { result, via: 'device' }); return { result, via: 'device' }; } } catch (e) { /* sang AI máy chủ */ } }
  const nano = st === 'downloadable' || st === 'downloading' ? st : undefined;
  // (b) AI miễn phí của Lexkite
  const s = await serverExplain(text, sentence, langName);
  if (s.result) { await exCachePut(k, { result: s.result, via: 'server' }); return { ...s, nano }; }
  // (c) khóa Gemini riêng (tùy chọn) – chỉ khi máy chủ không trả lời được
  const { aiKey, settings } = await chrome.storage.local.get(['aiKey', 'settings']);
  if (aiKey && s.error !== 'OFFLINE') { const g = await keyExplain(aiKey, text, sentence, langName, settings && settings.aiModel); if (g.result) { await exCachePut(k, { result: g.result, via: 'key' }); return { ...g, nano }; } }
  // (d) thông báo thân thiện – không bao giờ nhắc nhập khóa
  return { error: s.error || 'FAILED', nano };
}
// Bật AI trên máy (người dùng bấm "Bật AI trên máy") khi content script không gọi được LanguageModel trong tab
async function nanoEnable() {
  const LM = self.LanguageModel; if (!LM || !LM.create) return { ok: false };
  try { const s = await LIMIT(LM.create(NANO_OPTS), 600000); try { s.destroy(); } catch (e) { /* bỏ qua */ } return { ok: true }; } catch (e) { return { ok: false }; }
}

// Tự đồng bộ nền khi lưu từ mới/ôn thẻ (nếu đã liên kết tài khoản)
let bgSyncTimer = null;
function scheduleBgSync() {
  if (bgSyncTimer) clearTimeout(bgSyncTimer);
  bgSyncTimer = setTimeout(async () => {
    try {
      const { linked } = await chrome.storage.local.get('linked');
      if (!linked || !linked.email) return;
      const tabs = await chrome.tabs.query({ url: ['https://lexkite.com/app/*', 'https://www.lexkite.com/app/*', 'https://lexkite.pages.dev/app/*'] /* chỉ tab app học (trang giới thiệu/blog không đồng bộ) */ });
      if (tabs && tabs.length) return; // Tab đang mở sẽ tự đồng bộ qua cầu nối
      const before = (linked.at || 0);
      const tab = await chrome.tabs.create({ url: 'https://lexkite.com/app/#/home', active: false });
      for (let i = 0; i < 20; i++) {
        await new Promise(r => setTimeout(r, 1000));
        const cur = ((await chrome.storage.local.get('linked')).linked || {}).at || 0;
        if (cur > before) break;
      }
      chrome.tabs.remove(tab.id).catch(() => {});
    } catch (e) { /* bỏ qua nếu lỗi mạng */ }
  }, 3500);
}

// ---------- ✍️ Soát lỗi viết (writecheck.js) ----------
// LanguageTool (máy chủ công khai): CHỈ khi người dùng bật cả "Soát lỗi viết" lẫn "Kiểm nâng cao". Giới hạn của máy chủ: 20 lượt/phút, ≤ 20 KB/lượt
// → đếm lượt trong chrome.storage.session (service worker ngủ vẫn giữ), tối đa 18 lượt/phút, cắt chữ ≤ 18 KB.
async function wcLanguageTool(text) {
  const { settings } = await chrome.storage.local.get('settings');
  if (!settings || settings.wcOn !== true || settings.wcAdv !== true) return { err: 'off' };
  text = String(text || ''); const enc = new TextEncoder();
  if (enc.encode(text).length > 18000) return { err: 'size' }; // quá dài – chỉ soát bằng luật trên máy
  const now = Date.now(), ss = chrome.storage.session;
  const log = ((ss && (await ss.get('wcLtLog')).wcLtLog) || []).filter(t => now - t < 60000);
  if (log.length >= 18) return { err: 'rate' };
  log.push(now); if (ss) await ss.set({ wcLtLog: log });
  try {
    const r = await fetch('https://api.languagetool.org/v2/check', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ text, language: 'en-US' }) });
    if (r.status === 429) { if (ss) await ss.set({ wcLtLog: Array(18).fill(now) }); return { err: 'rate' }; }
    if (!r.ok) return { err: 'http' };
    const j = await r.json();
    const type = m => { const it = (m.rule && m.rule.issueType) || '', cat = (m.rule && m.rule.category && m.rule.category.id) || ''; return it === 'misspelling' ? 'spelling' : /typographical|whitespace/.test(it) || /PUNCTUATION|TYPOGRAPHY|CASING/.test(cat) ? 'punct' : /style|register|locale-violation/.test(it) || /STYLE|REDUNDANCY|PLAIN_ENGLISH|COLLOQUIALISMS/.test(cat) ? 'style' : 'grammar'; };
    const list = (j.matches || []).filter(m => !(m.rule && /^(EN_QUOTES|DASH_RULE|WHITESPACE_RULE|EN_UNPAIRED_BRACKETS)$/.test(m.rule.id)))
      .slice(0, 60).map(m => ({ s: m.offset, e: m.offset + m.length, type: type(m), reps: (m.replacements || []).slice(0, 4).map(x => x.value), rule: 'lt:' + ((m.rule && m.rule.id) || ''), msg: String(m.message || '').slice(0, 300) }));
    return { list };
  } catch (e) { return { err: 'net' }; }
}
// Lỗi viết lặp lại → Sổ lỗi sai (cùng định dạng App.logMistake trong web/js/plan.js). Chỉ lưu trên máy.
async function wcMistake(m) {
  const seen = (await Store.get('wcSeen', {})) || {}, k = String(m.key || '').slice(0, 160); if (!k) return { ok: false };
  const it = seen[k] = seen[k] || { n: 0 }; it.n++; it.at = Date.now();
  const keys = Object.keys(seen); if (keys.length > 400) keys.sort((a, b) => seen[a].at - seen[b].at).slice(0, keys.length - 400).forEach(x => delete seen[x]);
  await Store.set('wcSeen', seen);
  if (it.n < 2) return { ok: true, n: it.n };
  const list = await Store.get('mistakes', []), q = String(m.q || '').slice(0, 200), key = (m.kind === 'vocab' ? 'vocab' : 'grammar') + '|' + q;
  const old = list.find(x => x.key === key);
  if (old) { old.n = (old.n || 1) + 1; old.at = Date.now(); old.fixed = false; }
  else list.unshift({ kind: m.kind === 'vocab' ? 'vocab' : 'grammar', q, given: String(m.given || '').slice(0, 80), answer: String(m.answer || '').slice(0, 80), explain: String(m.explain || '').slice(0, 400), ref: String(m.ref || '').slice(0, 60), src: 'writecheck', key, n: it.n, at: Date.now(), fixed: false });
  await Store.set('mistakes', list.slice(0, 300));
  // Từ hay viết sai → thẻ flashcard để ôn theo lịch FSRS
  if (m.kind === 'vocab' && m.ref && /^[a-z][a-z' -]{1,30}$/i.test(m.ref) && !it.card) {
    try { const cards = await Cards.all(); const w = m.ref.toLowerCase(); if (!cards[w]) { const e = await Dict.quick(w); if (e && e.word) { await Cards.add(e, null); scheduleBgSync(); } /* không kèm câu người dùng viết (thẻ được đồng bộ theo tài khoản) */ } it.card = 1; await Store.set('wcSeen', seen); } catch (e) { /* bỏ qua */ }
  }
  return { ok: true, n: it.n, logged: true };
}

// ---------- Tin nhắn từ content script / popup / app ----------
let irvMap = null;
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  (async () => { try {
    switch (msg.type) {
      case 'lookup': {
        const e = await Dict.lookup(msg.word);
        const cards = await Cards.all();
        return reply({ entry: e, saved: !!(e && cards[e.word]) });
      }
      case 'lkInject': return reply({ ok: !!(sender.tab && await injectCS(sender.tab.id, sender.frameId, msg.what)) });
      case 'mean': { // nghĩa theo ngôn ngữ người học từ mảnh kho (Lex) – null khi từ ngoài kho/ngôn ngữ chưa có gói
        const r = self.Lex ? await Lex.get(msg.word, { lang: String(msg.lang || '').split('-')[0] }).catch(() => null) : null;
        return reply({ mean: r && r.mean && r.entry.word.toLowerCase() === String(msg.word || '').toLowerCase() ? r.mean : null });
      }
      case 'quick': {
        const e = await Dict.quick(msg.word);
        const cards = await Cards.all();
        return reply({ entry: e, saved: !!(e && cards[e.word]) });
      }
      case 'save': {
        const cx = msg.context && Core.Ctx.text(msg.context.text); // làm sạch (HTML, PII, ≤200) trước khi lưu/đồng bộ
        const card = await Cards.add(msg.entry, cx ? { ...msg.context, text: cx } : null);
        if (sender.tab && /^https?:/.test(sender.url || '')) countUse('save'); // lưu từ trang web (content script)
        scheduleBgSync();
        return reply({ ok: true, card });
      }
      case 'triggerSync': {
        scheduleBgSync();
        return reply({ ok: true });
      }
      case 'usage': countUse(msg.ev); return reply({ ok: true });
      case 'extJson': { // dữ liệu trong gói cho content script (MV3 chặn trang web đọc file add-on không khai báo web_accessible_resources)
        const n = { academic: 'academic.json', 'grammar-titles': 'grammar-titles.json' }[msg.name];
        if (!n) return reply({});
        self.__json = self.__json || {};
        if (!self.__json[n]) self.__json[n] = await fetch(chrome.runtime.getURL(n)).then(r => r.json()).catch(() => ({}));
        return reply({ data: self.__json[n] });
      }
      case 'imgData': { // ảnh minh họa dạng data: URL cho trang có CSP chặn ảnh ngoài (chỉ http/https, chỉ ảnh, ≤ 600 KB, đệm 30 ảnh gần nhất)
        const u = String(msg.url || '');
        if (!imgUrlOk(u)) return reply({});
        self.__imgs = self.__imgs || new Map();
        if (self.__imgs.has(u)) return reply({ data: self.__imgs.get(u) });
        const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
        try {
          const r = await fetch(u, { signal: ctl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
          if (r.redirected && !imgUrlOk(r.url)) return reply({}); // chuyển hướng ra ngoài danh sách cho phép → bỏ (không đọc nội dung)
          const b = r.ok ? await r.blob() : null;
          if (!b || !/^image\//.test(b.type) || b.size > 600 * 1024) return reply({});
          const bytes = new Uint8Array(await b.arrayBuffer()); let bin = '';
          for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
          const data = `data:${b.type};base64,${btoa(bin)}`;
          self.__imgs.set(u, data); if (self.__imgs.size > 30) self.__imgs.delete(self.__imgs.keys().next().value);
          return reply({ data });
        } catch (e) { return reply({}); } finally { clearTimeout(tm); }
      }
      case 'uiDict': return reply({ dict: await uiDict(msg.lang) });
      case 'wcLT': return reply(await wcLanguageTool(msg.text));
      case 'wcMistake': return reply(await wcMistake(msg));
      case 'ytTracks': { // danh sách phụ đề của video YouTube (đọc player response trong trang – chỉ URL phụ đề, không dữ liệu người dùng)
        try {
          const [res] = await chrome.scripting.executeScript({ target: { tabId: sender.tab.id }, world: 'MAIN', func: () => { const pr = (document.querySelector('#movie_player') && document.querySelector('#movie_player').getPlayerResponse && document.querySelector('#movie_player').getPlayerResponse()) || window.ytInitialPlayerResponse; const tr = pr && pr.captions && pr.captions.playerCaptionsTracklistRenderer && pr.captions.playerCaptionsTracklistRenderer.captionTracks; return (tr || []).map(t => ({ u: t.baseUrl, l: t.languageCode, k: t.kind || '' })); } });
          return reply({ tracks: (res && res.result) || [] });
        } catch (e) { return reply({ tracks: [] }); }
      }
      case 'translate': { // Bảng "Dịch đoạn đã chọn" → { vi: bản dịch, src: ngôn ngữ nguồn, tl: ngôn ngữ đích thật dùng, same: đã là ngôn ngữ đích }
        // sl 'auto' (đoạn có chữ ngoài tiếng Anh, vd. lẫn Việt + Anh): Google tự nhận nguồn; nguồn trùng đích → dịch sang tiếng Anh
        const text = String(msg.text || '').slice(0, 5000), tl = msg.tl || 'vi';
        if (msg.sl === 'auto') { const r = await Dict.translateAuto(text, tl, msg.hint || ''); return reply({ vi: r.text || '', src: r.src || '', tl: r.tl || tl, same: !!r.same }); }
        if (tl === 'en') return reply({ vi: '', src: 'en', tl, same: true }); // tiếng Anh → tiếng Anh: không cần dịch
        return reply({ vi: (tl === 'vi' ? await Dict.translateVi(text) : await Dict.translateTo(text, tl)) || '', src: 'en', tl });
      }
      case 'notes': { // ghi chú học từ soạn sẵn (nằm trong gói add-on, theo chữ cái đầu)
        const w = String(msg.word || '').toLowerCase(), c = /^[a-z]/.test(w) ? w[0] : '_';
        self.__notes = self.__notes || {};
        if (!self.__notes[c]) self.__notes[c] = await fetch(chrome.runtime.getURL(`app/js/notes/${c}.json`)).then(r => r.ok ? r.json() : {}).catch(() => ({}));
        return reply({ note: (Object.hasOwn(self.__notes[c], w) && self.__notes[c][w]) || null });
      }
      case 'explain': return reply(await aiExplain(msg.text, msg.sentence, msg.lang || UI_LANG, msg.local || null));
      case 'nanoEnable': return reply(await nanoEnable());
      case 'testNotify': await sendReminder(true); return reply({ ok: true });
      case 'logErr': logErr(msg.where || 'cs', msg.m); return reply({ ok: true });
      case 'irv': { // bong bóng tra từ → hàng 3 dạng động từ bất quy tắc; đọc đúng dữ liệu của bảng trong gói (không chép, không quyền mới)
        irvMap = irvMap || fetch(chrome.runtime.getURL('app/js/irv/core.json')).then(r => r.json()).then(d => { const m = new Map(); for (const r of d.rows) for (const f of Object.keys(r[4])) if (!m.has(f)) m.set(f, [r[0], r[10]]); return m; });
        const hit = (await irvMap).get(String(msg.w || '').toLowerCase()); return reply(hit ? { base: hit[0], trio: hit[1] } : {}); }
      case 'openApp': await openApp(msg.hash); return reply({ ok: true });
      case 'syncNow': {
        // Trang Lexkite (đã đăng nhập) tự gộp dữ liệu qua cầu nối rồi gửi 'linked' → chờ tín hiệu đó, tối đa 25 giây
        const before = ((await chrome.storage.local.get('linked')).linked || {}).at || 0;
        const tab = await chrome.tabs.create({ url: 'https://lexkite.com/app/#/home', active: false });
        let ok = false;
        for (let i = 0; i < 25 && !ok; i++) { await new Promise(r => setTimeout(r, 1000)); ok = (((await chrome.storage.local.get('linked')).linked || {}).at || 0) > before; }
        chrome.tabs.remove(tab.id).catch(() => {});
        return reply({ ok });
      }
      default: reply({});
    }
  } catch (e) { reply({ error: String(e && e.message || e) }); } })();
  return true; // trả lời bất đồng bộ
});

// Bản cài "Load unpacked" (máy phát triển): tự nạp lại khi file trên đĩa đổi phiên bản – không cần vào chrome://extensions bấm Reload.
// Bản cài từ cửa hàng (installType "normal") bỏ qua hoàn toàn.
async function devAutoReload() {
  try {
    if (chrome.runtime.getManifest().update_url) return; // bản từ cửa hàng luôn có update_url
    const disk = await (await fetch(chrome.runtime.getURL('manifest.json'), { cache: 'no-store' })).json();
    if (disk.version && disk.version !== chrome.runtime.getManifest().version) chrome.runtime.reload();
  } catch (e) { /* bỏ qua */ }
}
// Chỉ bản phát triển mới cần đánh thức service worker mỗi 30 giây; bản cửa hàng xóa alarm này (tiết kiệm pin)
if (isDevInstall()) chrome.alarms.create('dev-reload', { periodInMinutes: 0.5 }); else chrome.alarms.clear('dev-reload');
chrome.alarms.onAlarm.addListener(a => { if (a.name === 'dev-reload') devAutoReload(); });
chrome.runtime.onStartup.addListener(devAutoReload);
