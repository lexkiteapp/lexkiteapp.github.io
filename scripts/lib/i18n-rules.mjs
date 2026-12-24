// Luật i18n dùng chung: scripts/i18n-qa.mjs (giao diện) + scripts/video/teach2d/native-qa.mjs (chữ bản địa trên clip L1 / bài đăng).
export const VI = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i; // chỉ chữ riêng của tiếng Việt (â ê ô cũng có trong tiếng Pháp/Bồ Đào Nha)
export const BAD = /\b(Currículo|Currículum|Lebenslauf|CV)\b|简历|이력서|बायोडाटा|Резюме|Mirar hacia arriba|Olhe para cima|Schau nach oben|抬头看|見上げ|올려다|ऊपर देखो|Посмотрите вверх|Yukarıya bak|Lihatlah ke atas|มองขึ้น/;
// Tiếng Tây Ban Nha: giao diện luôn xưng "tú" (không trộn "usted"). Chỉ gác dạng mệnh lệnh usted không nhập nhằng; chỉ áp cho es.
export const BAD_ES = /(?:[Bb]usque|[Rr]ealice|[Ee]lija|[Ss]eleccione|[Ee]scriba|[Pp]ulse|[Uu]tilice|[Ee]scuche|[Ii]ntroduzca|[Pp]resione|[Ii]ngrese|[Uu]sted|[Uu]stedes)/;

// Giọng xưng hô (quy ước app, docs/I18N-PIPELINE.md §3b): de = Sie, fr = vous (khớp chữ native đã phát hành). Dấu hiệu "du/tu" lọt vào → lỗi (trừ khóa nợ cũ trong scripts/i18n-register-legacy.json).
export const INFORMAL = { de: /(?<!\p{L})(du|dein|deine|deinen|deinem|deiner|deines|dich|dir)(?!\p{L})/iu, fr: /(?<!\p{L})(tu|toi|tes|ton|ta)(?!\p{L})(?!\s+(?:de|du)(?!\p{L}))/iu, ru: /(?<!\p{L})(ты|твой|твоё|твое|твоя|твои|твою|твоей|твоего|твоих|твоим|тебе|тебя|тобой)(?!\p{L})/iu,
  // 21/12: id xưng «kamu» (đa số 570+ chuỗi) → «Anda» lọt vào là lẫn giọng; tr xưng «siz» → «sen…» là lẫn giọng; id «streak» = rentetan (cấm pukulan/coretan/runtutan).
  id: /(?<!\p{L})(Anda|pukulan|coretan|runtutan|runtunan)(?!\p{L})|(?<!\p{L})(runtutan|runtunan)mu(?!\p{L})/u, tr: /(?<!\p{L})(sen|senin|sana|seni|sende|senden)(?!\p{L})/iu,
  // 21/12: zh xưng «你» (đa số) → «您» lọt vào là lẫn giọng
  zh: /您/u }; // Unicode: "êtes/prêtes" không phải "tes"
