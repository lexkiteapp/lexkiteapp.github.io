/* Giọng đọc chất lượng cao cho bài nghe (Kokoro-82M, Apache-2.0): file mp3 tạo sẵn cho từng câu thoại.
 * Dùng chung cho trình phát (trình duyệt) và scripts/gen-audio.mjs (Node) → tên file luôn khớp.
 * Mỗi người nói nhận 1 giọng cố định theo giọng Anh/Mỹ/Úc + giới tính; lời dẫn đề dùng giọng người dẫn riêng. */
(function (g) {
  const POOL = {
    'en-GB:f': ['bf_emma', 'bf_isabella', 'bf_alice', 'bf_lily'], 'en-GB:m': ['bm_lewis', 'bm_daniel', 'bm_fable', 'bm_george'],
    'en-US:f': ['af_heart', 'af_bella', 'af_nicole', 'af_sarah'], 'en-US:m': ['am_michael', 'am_adam', 'am_eric', 'am_liam'],
    // Kokoro chưa có giọng Úc → dùng giọng Anh khác với các người nói còn lại
    'en-AU:f': ['bf_lily', 'bf_alice', 'bf_isabella', 'bf_emma'], 'en-AU:m': ['bm_fable', 'bm_daniel', 'bm_lewis', 'bm_george'],
  };
  const NARRATOR = 'bm_george';
  function voices(p) {
    const used = new Set([NARRATOR]), out = { _narrator: NARRATOR };
    for (const [k, s] of Object.entries(p.speakers || {})) {
      const pool = POOL[`${s.accent || 'en-GB'}:${s.gender === 'f' ? 'f' : 'm'}`] || POOL['en-GB:m'];
      const v = pool.find(x => !used.has(x)) || pool[0]; used.add(v); out[k] = v;
    }
    return out;
  }
  // FNV-1a 32-bit → base36: khóa file theo giọng + nội dung câu (đổi chữ là tự tạo file mới)
  const hash = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
  // [[…]] chỉ là dấu tô sáng, không đọc (grammar.js bỏ trước khi hiện/đọc) → app và kho giọng phải ra cùng chữ, cùng khóa
  const plain = text => String(text).replace(/\[\[|\]\]/g, '');
  const lineKey = (voice, text) => hash(voice + '|' + plain(text).trim());
  // Tách câu giống hệt UI.splitSentences (ui.js) → mỗi câu 1 file, tô sáng đúng câu đang đọc
  function splitSentences(text) {
    const parts = plain(text).replace(/\s+/g, ' ').match(/[^.!?;:]+[.!?;:]+["”’)]*|[^.!?;:]+$/g) || [plain(text)];
    const out = [];
    for (let p of parts) {
      p = p.trim(); if (!p) continue;
      while (p.length > 220) { const cut = p.lastIndexOf(',', 200) > 60 ? p.lastIndexOf(',', 200) + 1 : p.lastIndexOf(' ', 200); out.push(p.slice(0, cut).trim()); p = p.slice(cut).trim(); }
      out.push(p);
    }
    return out;
  }
  // Lời giáo viên cố định do người thu bằng Muse (docs/MUSE.md, docs/specs/muse-teacher-lines.md). {N} = tên giáo viên Muse (Emma/James). Chỉ dùng khi bản thu ĐÃ có trong chỉ mục -s3 (không có → null, màn gọi giữ lời cũ).
  const TEACHER_LINES = {"greet": ["Hi, I'm {N}! Let's get you ready in 3 small steps.", "Hi, I'm {N}! A few quick questions and I'll build a plan just for you.", "Welcome back! Ready for today's lesson?", "Hi, I'm {N}! I'll be your English teacher.", "What's your goal? Tell me, and I'll plan the path.", "How much time can you study each day?", "Great, your plan is ready. Let's start!", "Good morning! Let's warm up with a few words.", "Good evening! A short lesson before bed?", "Welcome back! I missed you.", "Ready when you are.", "Let's begin today's lesson."], "praise": ["Nice!", "Great!", "Yes!", "Perfect!", "Well done!", "Great job!", "Good work. Keep going!", "Excellent!", "Wonderful!", "That's right!", "You got it!", "Exactly!", "Brilliant!", "Very good!", "You're doing great.", "That sounded natural.", "Your pronunciation is improving.", "Nice work. Let's do another one."], "fix": ["Almost!", "Not quite.", "Let's try again.", "Close! Try once more.", "Not exactly. Listen again.", "That's okay. Mistakes help us learn.", "Let's slow down and try again.", "Listen to the ending of the word.", "Say it after me.", "One more time, with feeling."], "pron": ["Listen first, then say it after me.", "Try it once more, a little slower.", "Watch my mouth, and say it with me.", "Your sounds are getting clearer. Keep it up!", "Put your tongue between your teeth for this sound.", "Round your lips and push the air out.", "Stress the first syllable.", "Let the sentence rise at the end, like a question.", "Now say the whole sentence smoothly.", "Record yourself, then listen back.", "Compare your sound with mine.", "Good. Your stress is much better now."], "streak": ["Another day, another win. See you tomorrow!", "You're on a roll! Keep the streak alive.", "Three days in a row. Well done!", "A whole week! I'm so proud of you.", "Level up! You're getting stronger.", "Lesson complete. See you tomorrow!", "New record! That's your best day yet.", "Don't break the chain. Just five minutes today.", "You did it! Time to celebrate."], "remind": ["It's time for your English practice.", "A few minutes today keeps the streak going.", "I saved some new words for you.", "You haven't practised today. Want a quick lesson?", "Your review is ready. It only takes a moment.", "Take a break. You've earned it.", "Good job today. Rest well!", "Your lesson is waiting for you."], "roleplay": ["Hello! Let's practise a real conversation.", "Imagine we are at a café. I'll be the waiter.", "This is a job interview. Take a deep breath.", "You're at the airport. How can I help you?", "Let's order dinner. What would you like?", "Take your time. There's no rush.", "Great conversation! Let's see how you did.", "Sorry, could you say that again?"]};
  const tlOn = () => { try { return !/"teacher_lines":\s*"?0/.test(localStorage.getItem('lk.cfg')) && localStorage.getItem('lk.tl') !== '0'; } catch (e) { return true; } }; // kill switch: lk.cfg.v.teacher_lines=0 hoặc localStorage lk.tl=0
  // → { text, voice } cho sự kiện (greet|praise|fix|pron|streak|remind|roleplay), hoặc null. n = chỉ số xoay vòng; lấy câu đầu có bản Muse kể từ n.
  function teacherLine(ev, who, n) {
    const L = TEACHER_LINES[ev]; if (!L || !L.length || !tlOn() || !g.LISTEN_AUDIO_S3) return null;
    const voice = who === 'carlos' ? 'am_michael' : 'af_heart', name = who === 'carlos' ? 'James' : 'Emma', i0 = Math.abs(n | 0);
    for (let j = 0; j < L.length; j++) { const text = L[(i0 + j) % L.length].replace('{N}', name); if (g.LISTEN_AUDIO_S3.has(lineKey(voice, text))) return { text, voice }; }
    return null;
  }
  // Giọng tra khóa -s3 cho câu ngôn ngữ đích (de/es/fr/pt/ja/ko/zh): `<lang>:muse` = bản thu người bản ngữ (scripts/muse/plan.mjs, tầng L); app chỉ đổi giọng khi khóa đã có trong chỉ mục -s3, không có → giọng máy như cũ. Mặc định BẬT; tắt: lk.cfg.v.audio_lang=0 | lk.vl=0 (hoặc audio_v3=0).
  const vlOn = () => { try { return !/"audio_lang":\s*"?0/.test(localStorage.getItem('lk.cfg')) && localStorage.getItem('lk.vl') !== '0'; } catch (e) { return true; } };
  const vOf = (accent, v, text) => { const m = /^(de|es|fr|pt|ja|ko|zh)/.exec(accent); return m && g.LISTEN_AUDIO_S3 && vlOn() && g.LISTEN_AUDIO_S3.has(lineKey(m[1] + ':muse', text)) ? m[1] + ':muse' : v; };
  g.KVoice = { voices, plain, lineKey, NARRATOR, split: splitSentences, teacherLine, vOf, TEACHER_LINES };
})(typeof self !== 'undefined' ? self : this);
