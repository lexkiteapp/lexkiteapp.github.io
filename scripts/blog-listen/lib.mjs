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
export const ENGINE = { en: 'kokoro', vi: 'vieneu' };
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
export const key = s => norm(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 24);

/** Câu của một khối: [[a, b], …] = vị trí ký tự trong norm(text). Câu > 280 ký tự cắt ở khoảng trắng (giới hạn token Kokoro). */
export function sentences(text) {
  const s = norm(text), out = [], re = /[^.!?…]+(?:[.!?…]+["'”’)\]]*)?\s*/g;
  let m;
  while ((m = re.exec(s))) {
    let a = m.index, b = m.index + m[0].trimEnd().length;
    if (b <= a) continue;
    while (b - a > 280) { let c = s.lastIndexOf(' ', a + 260); if (c <= a + 60) c = a + 260; out.push([a, c]); a = c + 1; }
    out.push([a, b]);
  }
  return out.length || !s ? out : [[0, s.length]];
}

/** Băm nội dung đọc: đổi chữ / giọng / cách dựng → dựng lại; không đổi → bỏ qua (bộ đệm băm). */
export const textHash = (lang, texts) => crypto.createHash('sha1').update([RENDER_VER, VOICE[lang], ...texts.map(norm)].join('\n')).digest('hex').slice(0, 16);

// Nhãn nút (15 ngôn ngữ giao diện). "soon" = không có tiếng tự nhiên trên máy và tệp lỗi – KHÔNG bao giờ dùng giọng máy mặc định.
export const I18N = {
  vi: { listen: 'Nghe bài viết', min: 'phút', pause: 'Tạm dừng', speed: 'Tốc độ', soon: 'Sắp có bản nghe' },
  en: { listen: 'Listen', min: 'min', pause: 'Pause', speed: 'Speed', soon: 'Audio coming soon' },
  es: { listen: 'Escuchar', min: 'min', pause: 'Pausa', speed: 'Velocidad', soon: 'Audio próximamente' },
  pt: { listen: 'Ouvir', min: 'min', pause: 'Pausar', speed: 'Velocidade', soon: 'Áudio em breve' },
  fr: { listen: 'Écouter', min: 'min', pause: 'Pause', speed: 'Vitesse', soon: 'Audio bientôt disponible' },
  de: { listen: 'Anhören', min: 'Min.', pause: 'Pause', speed: 'Tempo', soon: 'Audio folgt bald' },
  id: { listen: 'Dengarkan', min: 'mnt', pause: 'Jeda', speed: 'Kecepatan', soon: 'Audio segera hadir' },
  th: { listen: 'ฟังบทความ', min: 'นาที', pause: 'หยุดชั่วคราว', speed: 'ความเร็ว', soon: 'เสียงจะมาเร็ว ๆ นี้' },
  zh: { listen: '收听', min: '分钟', pause: '暂停', speed: '语速', soon: '音频即将推出' },
  ja: { listen: '音声で聞く', min: '分', pause: '一時停止', speed: '速度', soon: '音声は近日公開' },
  ko: { listen: '듣기', min: '분', pause: '일시정지', speed: '속도', soon: '오디오 곧 제공' },
  hi: { listen: 'सुनें', min: 'मिनट', pause: 'रोकें', speed: 'गति', soon: 'ऑडियो जल्द आ रहा है' },
  ar: { listen: 'استمع', min: 'دقيقة', pause: 'إيقاف مؤقت', speed: 'السرعة', soon: 'الصوت قريبًا' },
  ru: { listen: 'Слушать', min: 'мин', pause: 'Пауза', speed: 'Скорость', soon: 'Аудио скоро появится' },
  tr: { listen: 'Dinle', min: 'dk', pause: 'Duraklat', speed: 'Hız', soon: 'Ses yakında' },
};
export const labels = lang => ({ ...I18N.en, ...(I18N[lang] || {}) });

// ── build-blog.mjs: nút + loader (chỉ bài đã có mốc + tệp) ──────────────────────────────────────────────
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** { button, json } nếu bài đã có tiếng (content/blog/listen/<lang>/<slug>.json), không thì null → không thêm byte nào. */
export function listenOf(p, read = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return null; } }) {
  const raw = read(jsonPath(p.lang, p.slug)); if (!raw) return null;
  let j; try { j = JSON.parse(raw); } catch (e) { return null; }
  if (!j.src || !j.dur || !Array.isArray(j.b)) return null;
  const L = labels(p.lang), mins = Math.max(1, Math.round(j.dur / 60));
  const button = `<button type="button" class="lk-listen" data-listen aria-pressed="false" data-src="${attr(j.src)}" data-json="listen.json" data-lang="${attr(p.lang)}" data-sel="${attr(SEL)}" data-l="${attr(JSON.stringify(L))}"><span aria-hidden="true">🎧</span> <span class="lk-lbl">${attr(L.listen)}</span><span class="lk-dur"> · ~${mins} ${attr(L.min)}</span></button>`;
  return { button, json: raw };
}
// <audio> chỉ tạo khi bấm, play() NGAY trong cú chạm (iOS), rồi mới nạp trình phát /js/blog-listen.js (~4 KB) – trang không bấm: 0 byte âm thanh
export const LISTEN_LOADER = `<script>(function(){var b=document.querySelector('[data-listen]');if(!b)return;b.addEventListener('click',function(){if(b._lk)return b._lk.toggle();if(b._a)return;var a=b._a=new Audio(),t=performance.now();a.preload='auto';a.addEventListener('playing',function(){if(b._first==null)b._first=Math.round(performance.now()-t)});a.src=b.getAttribute('data-src');var p=a.play();if(p&&p.catch)p.catch(function(){});var s=document.createElement('script');s.src='/js/blog-listen.js';s.onload=function(){window.LKListen(b)};document.head.appendChild(s)})})();</script>`;
export const LISTEN_CSS = '<style>.lk-listen{display:inline-flex;align-items:center;gap:.35rem;margin:.5rem 0 .25rem;padding:.5rem 1rem;min-height:44px;border-radius:999px;border:1px solid #0D6964;background:transparent;color:inherit;font:inherit;font-weight:600;cursor:pointer}.lk-listen.on{background:#0D6964;border-color:#0D6964;color:#fff}.lk-listen:disabled{opacity:.6;cursor:default}.lk-listen-bar{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;margin:.25rem 0 1rem}.lk-listen-bar input{flex:1;min-width:140px;accent-color:#0D6964}.lk-listen-bar .lk-lt{font-variant-numeric:tabular-nums;font-size:.9em;opacity:.8}.lk-listen-bar .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}::highlight(lk-listen){background:rgba(255,201,74,.5)}.lk-reading{background:rgba(255,201,74,.22);border-radius:4px}</style>';
