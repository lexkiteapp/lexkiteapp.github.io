// Trang pháp lý đa ngôn ngữ: content/legal/{en,vi}/*.html (viết tay) → web/<lang>/{privacy,terms}.html cho 15 ngôn ngữ.
// - en là bản gốc có giá trị pháp lý; vi viết tay; 13 ngôn ngữ còn lại dịch máy từ en theo từng dòng (mỗi dòng = 1 khối HTML),
//   lưu đệm content/legal/cache/<lang>.json theo nội dung dòng → sửa bản en chỉ dịch lại dòng đổi.
// - Dòng chưa dịch được (mạng/giới hạn) → giữ tiếng Anh, không bao giờ lẫn tiếng Việt.
// - /privacy, /terms (gốc) = bản tiếng Anh + tự chuyển sang ngôn ngữ người dùng đã chọn trong app hoặc của trình duyệt.
// Dùng: node scripts/build-legal.mjs [--translate]   (--translate: gọi Google Translate cho dòng còn thiếu – chạy trong GitHub Action)
import fs from 'fs';
import { siteFooter, FOOT_CSS, SEO_L, landingHref, langSwitch, FOOT, themePage, themeSwitch, TSW_CSS, twinOr } from './lib/site-layout.mjs';
const R = new URL('../', import.meta.url), rd = p => fs.readFileSync(new URL(p, R), 'utf8');
const LANGS = { en: 'English', vi: 'Tiếng Việt', es: 'Español', pt: 'Português', fr: 'Français', de: 'Deutsch', id: 'Bahasa Indonesia', th: 'ไทย', zh: '简体中文', ja: '日本語', ko: '한국어', hi: 'हिन्दी', ar: 'العربية', ru: 'Русский', tr: 'Türkçe' };
const PAGES = ['privacy', 'terms', 'schools', 'credits'], SITE = 'https://lexkite.com';
const NOTE = 'This translation is provided for your convenience. If there is any difference between versions, the English version prevails.';
const TRANSLATE = process.argv.includes('--translate');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const tagsOf = s => (s.match(/<\/?[a-z0-9]+/gi) || []).map(x => x.toLowerCase()).join(',');

async function gtx(line, tl) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${tl === 'zh' ? 'zh-CN' : tl}&dt=t&format=html&q=${encodeURIComponent(line)}`;
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url); if (r.ok) { const j = await r.json(); const out = j[0].map(x => x[0]).join(''); if (tagsOf(out) === tagsOf(line)) return out; } } catch (e) { /* thử lại */ }
    await sleep(1500 * (i + 1));
  }
  return null;
}
const keep = s => /^<\/?table>$|^<!--VIMG-ROWS-->$/.test(s.trim()); // dòng chỉ có cấu trúc, không cần dịch
// /credits/: bảng ghi công ảnh Wikimedia sinh từ content/lexicon/img.json (trường photo, tier wiki) – tên/tác giả/giấy phép giữ nguyên, không dịch
const escA = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const VIMG_ROWS = (() => { try { const img = JSON.parse(rd('content/lexicon/img.json')); return Object.entries(img.items || {}).filter(([, e]) => e.photo && e.photo.src && e.photo.src.tier === 'wiki').map(([k, e]) => { const s = e.photo.src, f = decodeURIComponent(String(s.ref).split('/File:')[1] || 'file').replace(/_/g, ' '); return `<tr><td lang="en">${escA(k.split('#')[0])}</td><td><a href="${escA(s.ref)}" rel="nofollow noopener">${escA(f)}</a></td><td>${escA(s.by)}</td><td>${escA(s.lic)}</td></tr>`; }).join('\n') || '<tr><td colspan="4">–</td></tr>'; } catch { return '<tr><td colspan="4">–</td></tr>'; } })();

const OK = {}; // name → ngôn ngữ đã dịch đủ (không nháp): hreflang chỉ liệt kê các bản này (docs/SEO-ARCH.md – không trỏ hreflang tới trang noindex)
// Mô tả meta riêng từng trang × 15 ngôn ngữ (≤ 160 ký tự, viết tự nhiên, không cắt câu). Trước đây 13 ngôn ngữ dùng chung
// đoạn đầu tiếng Anh bị cắt cụt ("See also "). Thêm ngôn ngữ/trang → thêm khóa ở đây; thiếu khóa mới rơi về đoạn đầu cũ.
const DESC = {
  privacy: { en: 'How Lexkite collects, uses and protects your data in the web app, the iOS and Android apps and the browser extension.', vi: 'Cách Lexkite thu thập, sử dụng và bảo vệ dữ liệu của bạn trên ứng dụng web, ứng dụng iOS/Android và tiện ích trình duyệt.', es: 'Cómo Lexkite recopila, usa y protege tus datos en la app web, las apps de iOS y Android y la extensión del navegador.', pt: 'Como a Lexkite coleta, usa e protege seus dados no app web, nos apps para iOS e Android e na extensão do navegador.', fr: "Comment Lexkite collecte, utilise et protège vos données dans l'application web, les apps iOS et Android et l'extension de navigateur.", de: 'Wie Lexkite Ihre Daten in der Web-App, den iOS- und Android-Apps und der Browsererweiterung erhebt, nutzt und schützt.', id: 'Cara Lexkite mengumpulkan, menggunakan, dan melindungi data Anda di aplikasi web, aplikasi iOS/Android, dan ekstensi browser.', th: 'Lexkite เก็บ ใช้ และปกป้องข้อมูลของคุณอย่างไรในเว็บแอป แอป iOS และ Android และส่วนขยายเบราว์เซอร์', zh: '说明 Lexkite 如何在网页应用、iOS/Android 应用和浏览器扩展中收集、使用和保护您的数据。', ja: 'Lexkite のウェブアプリ、iOS・Android アプリ、ブラウザー拡張機能における個人データの収集・利用・保護について説明します。', ko: 'Lexkite 웹 앱, iOS·Android 앱, 브라우저 확장 프로그램에서 데이터를 수집하고 사용하며 보호하는 방법을 설명합니다.', hi: 'वेब ऐप, iOS और Android ऐप तथा ब्राउज़र एक्सटेंशन में Lexkite आपका डेटा कैसे एकत्र, उपयोग और सुरक्षित करता है।', ar: 'كيف تجمع Lexkite بياناتك وتستخدمها وتحميها في تطبيق الويب وتطبيقي iOS وAndroid وإضافة المتصفح.', ru: 'Как Lexkite собирает, использует и защищает ваши данные в веб-приложении, приложениях для iOS и Android и расширении браузера.', tr: "Lexkite'ın web uygulamasında, iOS ve Android uygulamalarında ve tarayıcı eklentisinde verilerinizi nasıl topladığını, kullandığını ve koruduğunu açıklar." },
  terms: { en: 'Rules for using the Lexkite web app, the iOS and Android apps and the browser extension, including accounts and content.', vi: 'Điều khoản sử dụng ứng dụng web Lexkite, ứng dụng iOS/Android và tiện ích trình duyệt, gồm tài khoản và nội dung.', es: 'Las reglas para usar la app web de Lexkite, las apps de iOS y Android y la extensión del navegador, incluidas cuentas y contenido.', pt: 'As regras para usar o app web da Lexkite, os apps para iOS e Android e a extensão do navegador, incluindo contas e conteúdo.', fr: "Les règles d'utilisation de l'application web Lexkite, des apps iOS et Android et de l'extension de navigateur, dont les comptes et le contenu.", de: 'Die Regeln für die Nutzung der Lexkite-Web-App, der iOS- und Android-Apps und der Browsererweiterung, einschließlich Konten und Inhalten.', id: 'Aturan penggunaan aplikasi web Lexkite, aplikasi iOS/Android, dan ekstensi browser, termasuk akun dan konten Anda.', th: 'กฎการใช้เว็บแอป Lexkite แอป iOS และ Android และส่วนขยายเบราว์เซอร์ รวมถึงบัญชีและเนื้อหาของคุณ', zh: '使用 Lexkite 网页应用、iOS/Android 应用和浏览器扩展的规则，包括账户和内容相关条款。', ja: 'Lexkite のウェブアプリ、iOS・Android アプリ、ブラウザー拡張機能の利用ルール（アカウントとコンテンツを含む）。', ko: 'Lexkite 웹 앱, iOS·Android 앱, 브라우저 확장 프로그램 이용 규칙으로 계정과 콘텐츠에 관한 내용을 포함합니다.', hi: 'Lexkite वेब ऐप, iOS और Android ऐप तथा ब्राउज़र एक्सटेंशन के उपयोग के नियम, जिनमें खाता और सामग्री शामिल हैं।', ar: 'شروط استخدام تطبيق الويب Lexkite وتطبيقي iOS وAndroid وإضافة المتصفح، بما في ذلك الحسابات والمحتوى.', ru: 'Правила использования веб-приложения Lexkite, приложений для iOS и Android и расширения браузера, включая аккаунты и контент.', tr: 'Lexkite web uygulaması, iOS ve Android uygulamaları ve tarayıcı eklentisi için kullanım koşulları; hesaplar ve içerik dahil.' },
  schools: { en: 'A guide for teachers and school IT admins: classroom mode, installing the Chrome extension across a domain and deploying the web app.', vi: 'Hướng dẫn cho giáo viên và quản trị CNTT trường học: chế độ lớp học, cài tiện ích Chrome cho cả tên miền và triển khai ứng dụng web.', es: 'Guía para docentes y administradores de TI escolares: modo aula, instalación de la extensión de Chrome en un dominio y despliegue de la app web.', pt: 'Guia para professores e administradores de TI escolar: modo sala de aula, instalação da extensão do Chrome no domínio e implantação do app web.', fr: "Guide pour enseignants et administrateurs informatiques : mode classe, installation de l'extension Chrome sur un domaine et déploiement de l'app web.", de: 'Leitfaden für Lehrkräfte und IT-Administratoren an Schulen: Klassenmodus, Installation der Chrome-Erweiterung für eine Domain und Einrichtung der Web-App.', id: 'Panduan untuk guru dan admin TI sekolah: mode kelas, pemasangan ekstensi Chrome untuk satu domain, dan penerapan aplikasi web.', th: 'คู่มือสำหรับครูและผู้ดูแลระบบไอทีของโรงเรียน: โหมดห้องเรียน การติดตั้งส่วนขยาย Chrome ทั้งโดเมน และการติดตั้งเว็บแอป', zh: '面向教师和学校信息技术管理员的指南：课堂模式、为整个域名安装 Chrome 扩展，以及部署网页应用。', ja: '教師と学校の IT 管理者向けガイド：クラスモード、ドメイン全体への Chrome 拡張機能の導入、ウェブアプリの展開。', ko: '교사와 학교 IT 관리자를 위한 안내: 수업 모드, 도메인 전체에 Chrome 확장 프로그램 설치, 웹 앱 배포 방법.', hi: 'शिक्षकों और स्कूल IT प्रशासकों के लिए गाइड: क्लासरूम मोड, पूरे डोमेन में Chrome एक्सटेंशन इंस्टॉल करना और वेब ऐप तैनात करना।', ar: 'دليل للمعلمين ومسؤولي تقنية المعلومات في المدارس: وضع الفصل، وتثبيت إضافة Chrome على نطاق كامل، ونشر تطبيق الويب.', ru: 'Руководство для учителей и ИТ-администраторов школ: режим класса, установка расширения Chrome на весь домен и развертывание веб-приложения.', tr: 'Öğretmenler ve okul BT yöneticileri için rehber: sınıf modu, Chrome eklentisinin tüm alan adına kurulumu ve web uygulamasının dağıtımı.' },
  credits: { en: "Where the pictures shown next to words come from, who made them and under which licences. All images are hosted on Lexkite's servers.", vi: 'Nguồn gốc các hình minh họa bên cạnh từ, tác giả và giấy phép. Mọi hình đều được lưu trên máy chủ của Lexkite.', es: 'De dónde vienen las imágenes junto a las palabras, quién las hizo y con qué licencias. Todas se alojan en los servidores de Lexkite.', pt: 'De onde vêm as imagens ao lado das palavras, quem as criou e sob quais licenças. Todas ficam hospedadas nos servidores da Lexkite.', fr: "D'où viennent les images affichées à côté des mots, qui les a créées et sous quelles licences. Toutes sont hébergées sur les serveurs de Lexkite.", de: 'Woher die Bilder neben den Wörtern stammen, wer sie gemacht hat und unter welchen Lizenzen. Alle Bilder liegen auf den Servern von Lexkite.', id: 'Asal gambar di samping kata, pembuatnya, dan lisensinya. Semua gambar disimpan di server Lexkite sendiri.', th: 'ที่มาของภาพประกอบคำศัพท์ ผู้สร้าง และใบอนุญาตที่ใช้ ภาพทั้งหมดจัดเก็บบนเซิร์ฟเวอร์ของ Lexkite', zh: '词语旁配图的来源、作者及授权协议。所有图片都存放在 Lexkite 自己的服务器上。', ja: '単語の横に表示される画像の出典、作者、ライセンスを掲載しています。すべての画像は Lexkite のサーバーに保存されています。', ko: '단어 옆에 보이는 그림의 출처, 제작자, 라이선스를 안내합니다. 모든 그림은 Lexkite 서버에 저장됩니다.', hi: 'शब्दों के साथ दिखने वाली तस्वीरें कहाँ से आती हैं, उन्हें किसने बनाया और किस लाइसेंस के तहत है। सभी तस्वीरें Lexkite के सर्वर पर रखी जाती हैं।', ar: 'مصدر الصور المعروضة بجانب الكلمات ومن أنشأها وتراخيصها. جميع الصور مستضافة على خوادم Lexkite.', ru: 'Откуда взяты картинки рядом со словами, кто их создал и на каких лицензиях. Все изображения хранятся на серверах Lexkite.', tr: "Kelimelerin yanındaki resimlerin kaynağı, yapımcıları ve lisansları. Tüm görseller Lexkite'ın kendi sunucularında barındırılır." },
};
const page = (lang, name, body, translated, draft) => {
  body = body.replace(/href="\/#\//g, 'href="/app/#/'); // liên kết vào app (form liên hệ…) – app học ở /app/
  const h1 = (body.match(/<h1>(.*?)<\/h1>/) || [, 'Lexkite'])[1].replace(/<[^>]+>/g, '');
  const desc = (DESC[name]?.[lang] ?? ((body.match(/<p[^>]*>([\s\S]*?)<\/p>/) || [, h1])[1]).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').slice(0, 155)).replace(/"/g, '&quot;').trim();
  const twin = twinOr({ ...Object.fromEntries(Object.keys(LANGS).filter(l => !OK[name] || OK[name].has(l)).map(l => [l, `/${l}/${name}`])), [lang]: `/${lang}/${name}` }); // bản dịch đủ (= hreflang) → còn lại /<l>/blog/
  const alt = draft ? '' : Object.keys(LANGS).filter(l => !OK[name] || OK[name].has(l)).map(l => `<link rel="alternate" hreflang="${l}" href="${SITE}/${l}/${name}">`).join('\n  ');
  return themePage(`<!doctype html>
<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${h1} – Lexkite</title>
  <meta name="description" content="${desc}">${draft ? '\n  <meta name="robots" content="noindex">' : ''}
  <link rel="canonical" href="${SITE}/${lang}/${name}">
  ${alt}
  ${draft ? '' : `<link rel="alternate" hreflang="x-default" href="${SITE}/en/${name}">`}
  <meta name="theme-color" content="#0F3D3E">
  <meta property="og:type" content="website"><meta property="og:site_name" content="Lexkite"><meta property="og:url" content="${SITE}/${lang}/${name}"><meta property="og:title" content="${h1.replace(/"/g, '&quot;')} – Lexkite"><meta property="og:description" content="${desc}"><meta property="og:image" content="${SITE}/og-default.png"><!-- OG cho mọi trang pháp lý 15 ngôn ngữ (web-sweep meta, 5/11) -->
  <link rel="icon" href="/icons/icon.svg?v=3" type="image/svg+xml">
  <link rel="stylesheet" href="/css/style.css">
  <style>${FOOT_CSS}${TSW_CSS}.lg .tbx{display:flex;align-items:center;gap:8px}.doc{max-width:760px;margin:0 auto;padding:2.5rem 1.25rem 4rem}.doc h2{margin-top:2rem}.doc li{margin:.35rem 0}.doc a,footer .bar>p a{text-decoration:underline;text-underline-offset:2px}.doc table{width:100%;border-collapse:collapse;font-size:.92rem;display:block;overflow-x:auto}.doc td,.doc th{overflow-wrap:break-word}.doc td,.doc th{border:1px solid var(--line);padding:.5rem .6rem;text-align:left;vertical-align:top}.lg{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:1.5rem}.lg .lsw-b{min-height:44px}.lg .brand{display:inline-flex;align-items:center;min-height:44px}.tnote{background:var(--line);border-radius:10px;padding:.6rem .8rem;font-size:.85rem}</style>
</head>
<body>
  <main class="doc"${draft && lang !== 'en' ? ' lang="en" dir="ltr"' : ''}>
    <div class="lg"><a class="brand" href="${landingHref(draft ? 'en' : lang)}" style="padding:0"><img class="logo" src="/icons/icon.svg?v=3" width="32" height="32" alt=""><span class="wordmark">lex<b>kite</b></span></a>
      <div class="tbx">${themeSwitch(draft ? 'en' : lang)}${langSwitch({ lang, langHref: twin, label: FOOT[draft ? 'en' : lang][16] })}</div></div>
${translated ? `    <p class="tnote">${translated}</p>\n` : ''}${body.replace(/<table>/g, '<table tabindex="0">').split('\n').filter(Boolean).map(l => '    ' + l).join('\n')}
  </main>
${siteFooter({ lang: draft ? 'en' : lang, text: SEO_L[lang === 'vi' && !draft ? 'vi' : 'en'].foot, tm: SEO_L[lang === 'vi' && !draft ? 'vi' : 'en'].tm, langHref: twin }).replace('<footer class="site-foot">', `<footer class="site-foot"${draft && lang !== 'en' ? ' lang="en"' : ''}>`)}
</body>
</html>
`);
};

const cachePath = l => new URL(`content/legal/cache/${l}.json`, R);
let missing = 0, fails = 0, blocked = false; const PENDING = []; // ghi sau khi biết đủ bản nào là nháp
for (const lang of Object.keys(LANGS)) {
  const cache = fs.existsSync(cachePath(lang)) ? JSON.parse(fs.readFileSync(cachePath(lang), 'utf8')) : {};
  const used = {};
  const tr = async line => {
    if (keep(line)) return line;
    if (cache[line]) return (used[line] = cache[line]);
    if (TRANSLATE && !blocked) { const t = await gtx(line, lang); await sleep(1200); if (!t && ++fails > 5) blocked = true; /* bị chặn → dừng, lần sau chạy tiếp */ if (t) return (used[line] = cache[line] = t); }
    missing++; return line; // giữ tiếng Anh
  };
  fs.mkdirSync(new URL(`web/${lang}/`, R), { recursive: true });
  for (const name of PAGES) {
    let body, note = '', before = missing;
    if (lang === 'en' || lang === 'vi') body = rd(`content/legal/${lang}/${name}.html`);
    else {
      const lines = rd(`content/legal/en/${name}.html`).split('\n');
      const out = []; for (const l of lines) out.push(l.trim() ? await tr(l) : l);
      body = out.join('\n'); note = await tr(NOTE);
    }
    PENDING.push([lang, name, body, missing > before ? '' : note, missing > before]); if (!(missing > before)) (OK[name] ||= new Set()).add(lang); // còn dòng chưa dịch → bản nháp tiếng Anh, chặn lập chỉ mục
  }
  if (!['en', 'vi'].includes(lang)) fs.writeFileSync(cachePath(lang), JSON.stringify(used, null, 1)); // chỉ giữ dòng còn dùng
}
for (const [lang, name, body, note, draft] of PENDING) fs.writeFileSync(new URL(`web/${lang}/${name}.html`, R), page(lang, name, body.replace('<!--VIMG-ROWS-->', VIMG_ROWS), note, draft)); // còn dòng chưa dịch → bản nháp tiếng Anh, chặn lập chỉ mục
// Trang gốc /privacy, /terms: bản tiếng Anh + chuyển sang ngôn ngữ ưa thích (lựa chọn trong app → trình duyệt)
for (const name of PAGES) {
  const pick = `<script>(function(){try{var S=${JSON.stringify(Object.keys(LANGS))},s=localStorage.getItem('vb.uiLang'),l=s&&S.indexOf(s)>=0?s:null;if(!l){var n=navigator.languages||[navigator.language];for(var i=0;i<n.length;i++){var b=String(n[i]||'').toLowerCase().split('-')[0];if(S.indexOf(b)>=0){l=b;break}}}if(l&&l!=='en')location.replace('/'+l+'/${name}')}catch(e){}})();</script>`;
  const html = page('en', name, rd(`content/legal/en/${name}.html`).replace('<!--VIMG-ROWS-->', VIMG_ROWS), '').replace(`<link rel="canonical" href="${SITE}/en/${name}">`, `<link rel="canonical" href="${SITE}/en/${name}">\n  ${pick}`);
  fs.writeFileSync(new URL(`web/${name}.html`, R), html);
}
console.log(`✓ build-legal: ${Object.keys(LANGS).length} ngôn ngữ × ${PAGES.length} trang${missing ? ` · ${missing} dòng chưa dịch (đang hiện tiếng Anh – chạy --translate)` : ''}`);
if (blocked) console.log(`::warning title=build-legal: dịch máy bị chặn::gtx lỗi > 5 lần – dừng dịch, ${missing} dòng vẫn tiếng Anh (trang đó là bản nháp noindex). Bản dịch thật: content/legal/cache/<lang>.json, cổng scripts/test/legal-i18n.mjs`);
