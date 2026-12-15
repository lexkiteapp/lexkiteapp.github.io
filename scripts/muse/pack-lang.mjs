#!/usr/bin/env node
// Gói Muse C (lô thử ngôn ngữ): ~30 câu giáo viên/hội thoại ngắn mỗi ngôn ngữ đích từ web/js/i18n/<lang>/*.js. Dùng: node scripts/muse/pack-lang.mjs <thư-mục-ra> [số=30]
import fs from 'node:fs'; import path from 'node:path';
const out = process.argv[2]; const N = +process.argv[3] || 30; if (!out) process.exit(1);
const LANGS = { de: 'Deutsch', es: 'Español', fr: 'Français', pt: 'Português', ja: '日本語', ko: '한국어', zh: '中文' };
const files = ['call', 'firstlesson', 'lesson', 'nextstep', 'notices', 'goal', 'explain', 'mediate', 'league'];
const esc = v => '"' + String(v).replace(/"/g, '""') + '"'; const L = ['id,ngon_ngu,chu_can_doc,so_ky_tu,giong,ten_tep']; const rep = {};
for (const [l, name] of Object.entries(LANGS)) {
  const seen = new Set(); const cand = [];
  for (const f of files) { const p = `web/js/i18n/${l}/${f}.js`; if (!fs.existsSync(p)) continue;
    for (const m of fs.readFileSync(p, 'utf8').matchAll(/\b_?\w+:"((?:[^"\\]|\\.)*)"/g)) { const t = m[1].replace(/\\"/g, '"').trim();
      const cjk = ['ja', 'ko', 'zh'].includes(l); const len = t.length; if (/[{}<>\\|]|https?:|\.\.\./.test(t) || t.includes('(')) continue;
      if (len < (cjk ? 8 : 28) || len > (cjk ? 45 : 110) || !/[.!?。！？]$/.test(t) || seen.has(t)) continue; seen.add(t); cand.push(t); } }
  // trải đều qua kho để có độ đa dạng
  const step = Math.max(1, Math.floor(cand.length / N)); const pick = cand.filter((_, i) => i % step === 0).slice(0, N); rep[l] = pick.length;
  pick.forEach((t, i) => { const id = `${l}${String(i + 1).padStart(2, '0')}`; L.push([id, name, esc(t), t.length, 'Muse (bản ngữ)', `${l}/${id}.mp3`].join(',')); });
}
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'lang-C-trial.csv'), '﻿' + L.join('\n') + '\n'); console.log(JSON.stringify(rep));
