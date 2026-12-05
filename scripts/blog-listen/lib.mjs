// 🎧 "Nghe bài viết" (blog): phần dùng chung cho CI dựng tiếng (render.mjs), build-blog.mjs (nút + loader) và test.
// 3/12: MỌI bài tiếng Anh đã đăng (plan.mjs), Kokoro-82M (Apache-2.0) MỘT giọng cho cả bài. Đặc tả + bàn giao: docs/specs/blog-listen.md.
// Âm thanh: GitHub Release "listen-<lang>" (0 byte trong bundle site). Mốc thời gian câu: content/blog/listen/<lang>/<slug>.json
// (nhỏ, trong repo) → build chép thành /<lang>/blog/<slug>/listen.json, chỉ tải khi bấm nút. jsDelivr không dùng được:
// repo chính 1,6 GB > giới hạn gói 50 MB của jsDelivr ("Package size exceeded the configured limit of 50 MB").
import crypto from 'node:crypto'; import fs from 'node:fs';

export const REPO = 'lexkiteapp/lexkiteapp.github.io';
export const PILOT = { en: ['active-recall-for-vocabulary', 'articles-a-an-the-rules'] }; // bài mẫu cho e2e (đã đăng)
// một giọng cho cả bài. en: Kokoro-82M (giọng chính của app, scripts/word-audio/lib.mjs VOICES) · vi: VieNeu v3 Turbo "Hải Đăng"
// (chủ đã chọn cho video; không dùng "Thiện Minh"). Thêm ngôn ngữ = thêm dòng ở đây (+ ENGINE).
export const VOICE = { en: 'af_heart', vi: 'Hải Đăng' };
// ỨNG VIÊN (chưa vào hàng đợi tự động, bài vẫn "Sắp có"): chạy thử bằng workflow_dispatch trial=true → tệp nằm ở artifact, không phát hành.
// Nghe đạt → chuyển dòng sang VOICE. Supertonic 3 (OpenRAIL-M). zh, th: chưa có engine/giọng đã duyệt → không có ở đây.
export const CANDIDATE = Object.fromEntries(['es', 'pt', 'fr', 'de', 'id', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'].map(l => [l, 'F1']));
export const voiceOf = lang => VOICE[lang] || CANDIDATE[lang];
export const ENGINE = { en: 'kokoro', vi: 'vieneu', ...Object.fromEntries(Object.keys(CANDIDATE).map(l => [l, 'supertonic'])) };
// nhịp hợp lệ (ký tự/giây): chữ Nhật/Hàn mỗi ký tự là một âm tiết nên chậm hơn chữ Latin
export const CPS = { default: [7, 25], ja: [3, 15], ko: [3, 16] };
export const VOICE_NAME = { en: 'Heart', vi: 'Hải Đăng', ...CANDIDATE }; // tên hiện ở trình phát ("Giọng AI …") – mỗi ngôn ngữ đúng một giọng thật
export const RENDER_VER = 'r1'; // đổi cách dựng (khoảng lặng, mã hoá…) → tăng để dựng lại mọi bài
// GitHub giới hạn 1000 tệp/Release → đầy ~900 thì mở listen-<lang>-2, -3…; tên Release nằm trong JSON src (trình phát không cần biết)
export const RELEASE_CAP = 900;
export const release = (lang, n = 1) => `listen-${lang}${n > 1 ? `-${n}` : ''}`;
export const releaseOfSrc = src => String(src || '').match(/\/releases\/download\/(listen-[a-z]{2}(?:-\d+)?)\//)?.[1] || null;
export const audioUrl = (lang, slug, rel = release(lang)) => `https://github.com/${REPO}/releases/download/${rel}/${slug}.m4a`;
export const jsonPath = (lang, slug) => `content/blog/listen/${lang}/${slug}.json`;

// Khối được đọc: con TRỰC TIẾP của <article class="post"> (khối markdown đã dựng) – trình phát và CI dùng CÙNG bộ chọn này
// (build ghi vào data-sel của nút) → chỉ số khối khớp nhau. Bỏ meta/ảnh/mục lục/hộp liên kết/bản quyền/CTA.
export const SEL = 'article.post>h1,article.post>h2,article.post>h3,article.post>p:not(.copy),article.post>blockquote,article.post>ul>li,article.post>ol>li';
export const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
export const INVISIBLE = /[\u200B-\u200F\u2060-\u2064\uFEFF]/g; // ký tự ẩn (dấu bản quyền)
export const key = s => norm(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 24);

/** Câu của một khối: [[a, b], …] = vị trí ký tự trong norm(text). Câu > 280 ký tự cắt ở khoảng trắng (giới hạn token Kokoro). */
export function sentences(text) {
  // Chia trên chữ đã bỏ ký tự ẩn (dấu bản quyền dài hàng trăm ký tự từng thành "câu" không có tiếng, 6/12) rồi quy vị trí về chuỗi gốc.
  const raw = norm(text), at = [];
  for (let i = 0; i < raw.length; i++) if (!raw[i].match(INVISIBLE)) at.push(i);
  const t = at.map(i => raw[i]).join(''), spans = [];
  for (const [a, b] of split(t)) { // đoạn không có chữ/số (vd "*" sau dấu chấm) không đọc được → gộp vào câu trước, không có câu trước thì bỏ
    if (/[\p{L}\p{N}]/u.test(t.slice(a, b))) spans.push([a, b]); else if (spans.length) spans.at(-1)[1] = b;
  }
  return spans.map(([a, b]) => [at[a], at[b - 1] + 1]);
}
function split(s) {
  const out = [], re = /[^.!?…。！？।؟]+(?:[.!?…。！？।؟]+["'”’)\]」』）]*)?\s*/g;
  let m;
  while ((m = re.exec(s))) {
    let a = m.index, b = m.index + m[0].trimEnd().length;
    if (b <= a) continue;
    while (b - a > 280) { let c = s.lastIndexOf(' ', a + 260); if (c <= a + 60) c = a + 260; out.push([a, c]); a = c + 1; }
    out.push([a, b]);
  }
  return out.length || !s.trim() ? out : [[0, s.length]];
}

/** Băm nội dung đọc: đổi chữ / giọng / cách dựng → dựng lại; không đổi → bỏ qua (bộ đệm băm). */
export const textHash = (lang, texts) => crypto.createHash('sha1').update([RENDER_VER, voiceOf(lang), ...texts.map(norm)].join('\n')).digest('hex').slice(0, 16);

// Nhãn nút (15 ngôn ngữ giao diện). "soon" = không có tiếng tự nhiên trên máy và tệp lỗi – KHÔNG bao giờ dùng giọng máy mặc định.
export const I18N = {
  vi: { listen: 'Nghe bài', min: 'phút', pause: 'Tạm dừng', speed: 'Tốc độ', soon: 'Sắp có bản nghe', play: 'Phát', prev: 'Câu trước', next: 'Câu sau', close: 'Đóng', left: 'còn {t}', voice: 'Giọng AI {n}', later: 'Sắp có', restart: 'Nghe lại từ đầu' },
  en: { listen: 'Listen', min: 'min', pause: 'Pause', speed: 'Speed', soon: 'Audio coming soon', play: 'Play', prev: 'Previous sentence', next: 'Next sentence', close: 'Close', left: '{t} left', voice: 'AI voice {n}', later: 'Coming soon', restart: 'Start over' },
  es: { listen: 'Escuchar', min: 'min', pause: 'Pausa', speed: 'Velocidad', soon: 'Audio próximamente', play: 'Reproducir', prev: 'Frase anterior', next: 'Frase siguiente', close: 'Cerrar', left: 'quedan {t}', voice: 'Voz IA {n}', later: 'Próximamente', restart: 'Escuchar desde el principio' },
  pt: { listen: 'Ouvir', min: 'min', pause: 'Pausar', speed: 'Velocidade', soon: 'Áudio em breve', play: 'Reproduzir', prev: 'Frase anterior', next: 'Próxima frase', close: 'Fechar', left: 'faltam {t}', voice: 'Voz de IA {n}', later: 'Em breve', restart: 'Ouvir do início' },
  fr: { listen: 'Écouter', min: 'min', pause: 'Pause', speed: 'Vitesse', soon: 'Audio bientôt disponible', play: 'Lire', prev: 'Phrase précédente', next: 'Phrase suivante', close: 'Fermer', left: 'reste {t}', voice: 'Voix IA {n}', later: 'Bientôt', restart: 'Réécouter depuis le début' },
  de: { listen: 'Anhören', min: 'Min.', pause: 'Pause', speed: 'Tempo', soon: 'Audio folgt bald', play: 'Abspielen', prev: 'Vorheriger Satz', next: 'Nächster Satz', close: 'Schließen', left: 'noch {t}', voice: 'KI-Stimme {n}', later: 'Demnächst', restart: 'Von vorn anhören' },
  id: { listen: 'Dengarkan', min: 'mnt', pause: 'Jeda', speed: 'Kecepatan', soon: 'Audio segera hadir', play: 'Putar', prev: 'Kalimat sebelumnya', next: 'Kalimat berikutnya', close: 'Tutup', left: 'sisa {t}', voice: 'Suara AI {n}', later: 'Segera hadir', restart: 'Ulangi dari awal' },
  th: { listen: 'ฟังบทความ', min: 'นาที', pause: 'หยุดชั่วคราว', speed: 'ความเร็ว', soon: 'เสียงจะมาเร็ว ๆ นี้', play: 'เล่น', prev: 'ประโยคก่อนหน้า', next: 'ประโยคถัดไป', close: 'ปิด', left: 'เหลือ {t}', voice: 'เสียง AI {n}', later: 'เร็ว ๆ นี้', restart: 'ฟังใหม่ตั้งแต่ต้น' },
  zh: { listen: '收听', min: '分钟', pause: '暂停', speed: '语速', soon: '音频即将推出', play: '播放', prev: '上一句', next: '下一句', close: '关闭', left: '剩余 {t}', voice: 'AI 语音 {n}', later: '即将推出', restart: '从头播放' },
  ja: { listen: '音声で聞く', min: '分', pause: '一時停止', speed: '速度', soon: '音声は近日公開', play: '再生', prev: '前の文', next: '次の文', close: '閉じる', left: '残り {t}', voice: 'AI音声 {n}', later: '近日公開', restart: '最初から再生' },
  ko: { listen: '듣기', min: '분', pause: '일시정지', speed: '속도', soon: '오디오 곧 제공', play: '재생', prev: '이전 문장', next: '다음 문장', close: '닫기', left: '{t} 남음', voice: 'AI 음성 {n}', later: '곧 제공', restart: '처음부터 다시 듣기' },
  hi: { listen: 'सुनें', min: 'मिनट', pause: 'रोकें', speed: 'गति', soon: 'ऑडियो जल्द आ रहा है', play: 'चलाएँ', prev: 'पिछला वाक्य', next: 'अगला वाक्य', close: 'बंद करें', left: '{t} शेष', voice: 'AI आवाज़ {n}', later: 'जल्द आ रहा है', restart: 'शुरू से सुनें' },
  ar: { listen: 'استمع', min: 'دقيقة', pause: 'إيقاف مؤقت', speed: 'السرعة', soon: 'الصوت قريبًا', play: 'تشغيل', prev: 'الجملة السابقة', next: 'الجملة التالية', close: 'إغلاق', left: 'متبقٍ {t}', voice: 'صوت ذكاء اصطناعي {n}', later: 'قريبًا', restart: 'الاستماع من البداية' },
  ru: { listen: 'Слушать', min: 'мин', pause: 'Пауза', speed: 'Скорость', soon: 'Аудио скоро появится', play: 'Воспроизвести', prev: 'Предыдущее предложение', next: 'Следующее предложение', close: 'Закрыть', left: 'осталось {t}', voice: 'ИИ-голос {n}', later: 'Скоро', restart: 'Слушать сначала' },
  tr: { listen: 'Dinle', min: 'dk', pause: 'Duraklat', speed: 'Hız', soon: 'Ses yakında', play: 'Oynat', prev: 'Önceki cümle', next: 'Sonraki cümle', close: 'Kapat', left: '{t} kaldı', voice: 'Yapay zekâ sesi {n}', later: 'Yakında', restart: 'Baştan dinle' },
};
export const labels = lang => ({ ...I18N.en, ...(I18N[lang] || {}) });

// ── build-blog.mjs: nút + loader (chỉ bài đã có mốc + tệp) ──────────────────────────────────────────────
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** Nút đầu bài (MỌI bài): có tiếng (content/blog/listen/<lang>/<slug>.json) → { button, json, css }; chưa có → nút tắt "Sắp có" (json null, không script). */
export function listenOf(p, read = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return null; } }) {
  const L = labels(p.lang), raw = read(jsonPath(p.lang, p.slug));
  let j = null; try { j = JSON.parse(raw); } catch (e) { /* chưa có / hỏng → "Sắp có" */ }
  if (!j || !j.src || !j.dur || !Array.isArray(j.b)) return { button: `<button type="button" class="lk-listen" disabled title="${attr(L.soon)}"><span aria-hidden="true">🎧</span> ${attr(L.later)}</button>`, json: null, css: SOON_CSS };
  const mins = Math.max(1, Math.round(j.dur / 60));
  const button = `<button type="button" class="lk-listen" data-listen aria-pressed="false" data-src="${attr(j.src)}" data-json="listen.json" data-lang="${attr(p.lang)}" data-sel="${attr(SEL)}" data-voice="${attr(VOICE_NAME[p.lang] || '')}" data-l="${attr(JSON.stringify(L))}"><span aria-hidden="true">🎧</span> <span class="lk-lbl">${attr(L.listen)}</span><span class="lk-dur"> · ~${mins} ${attr(L.min)}</span></button>`;
  return { button, json: raw, css: LISTEN_CSS };
}
// <audio> chỉ tạo khi bấm, play() NGAY trong cú chạm (iOS), rồi mới nạp trình phát /js/blog-listen.js (~4 KB) – trang không bấm: 0 byte âm thanh
export const LISTEN_LOADER = `<script>(function(){var b=document.querySelector('[data-listen]');if(!b)return;b.addEventListener('click',function(){if(b._lk)return b._lk.toggle();if(b._a)return;var a=b._a=new Audio(),t=performance.now();a.preload='auto';a.addEventListener('playing',function(){if(b._first==null)b._first=Math.round(performance.now()-t)});a.src=b.getAttribute('data-src');var p=a.play();if(p&&p.catch)p.catch(function(){});var s=document.createElement('script');s.src='/js/blog-listen.js';s.onload=function(){window.LKListen(b)};document.head.appendChild(s)})})();</script>`;
const BTN_CSS = '.lk-listen{display:inline-flex;align-items:center;gap:.35rem;margin:.5rem 0 .75rem;padding:.5rem 1.1rem;min-height:44px;border-radius:999px;border:1px solid var(--accent);background:var(--accent-soft);color:var(--text);font:inherit;font-weight:600;cursor:pointer}.lk-listen:disabled{opacity:.6;cursor:default}';
export const SOON_CSS = `<style>${BTN_CSS}</style>`;
export const LISTEN_CSS = '<style>' + BTN_CSS + '.lk-listen-bar{position:fixed;inset-inline:0;bottom:0;z-index:60;box-sizing:border-box;padding:6px 12px calc(8px + env(safe-area-inset-bottom));background:var(--surface);color:var(--text);border-top:1px solid var(--line);box-shadow:0 -6px 24px rgba(0,0,0,.18);font-size:14px}.lk-listen-bar>*{max-width:680px;margin-inline:auto}.lk-listen-bar input{display:block;width:100%;height:28px;margin-block:0;accent-color:var(--primary)}.lk-info{display:flex;justify-content:space-between;gap:.75rem;color:var(--muted);font-variant-numeric:tabular-nums}.lk-info span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lk-ctl{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:4px;direction:ltr}.lk-ctl button,.lk-ctl select{min-width:44px;height:44px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:inherit;font:inherit;cursor:pointer}.lk-ctl button{display:inline-flex;align-items:center;justify-content:center;flex:none;width:44px;padding:0}.lk-ctl select{padding:0 .5rem}.lk-ctl svg{width:20px;height:20px;fill:currentColor}.lk-ctl .lk-pp{width:56px;height:56px;border:0;background:var(--primary);color:var(--primary-ink)}.lk-ctl .lk-pp svg{width:26px;height:26px}.lk-listen-bar :focus-visible,.lk-listen:focus-visible{outline:2px solid var(--primary);outline-offset:2px}::highlight(lk-listen){background:rgba(255,201,74,.5)}.lk-reading{background:rgba(255,201,74,.22);border-radius:4px}</style>';
