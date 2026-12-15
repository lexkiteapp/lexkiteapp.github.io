#!/usr/bin/env node
// Gói Muse A: đoạn mở đầu + mô tả của ~50 bài blog en (ưu tiên IELTS/B2, rồi qualityScore). Dùng: node scripts/muse/pack-blog.mjs <thư-mục-ra> [số-bài=50]
import fs from 'node:fs'; import path from 'node:path';
const out = process.argv[2]; const N = +process.argv[3] || 50, SKIP = +process.argv[4] || 0;   // SKIP: bỏ qua SKIP bài đầu (gói nối: 50 → bl51…) if (!out) { console.error('thiếu thư mục ra'); process.exit(1); }
const dir = 'content/blog/en'; const rows = [];
const clean = s => s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`#>«»]/g, '').replace(/\s+/g, ' ').trim();
const clip = (s, max) => { const w = s.split(' '); if (w.length <= max) return s; const t = w.slice(0, max).join(' '); const i = Math.max(t.lastIndexOf('. '), t.lastIndexOf('? ')); return i > 40 ? t.slice(0, i + 1) : t; };
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.md'))) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8'); const m = s.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/); if (!m) continue;
  const fm = {}; for (const l of m[1].split('\n')) { const k = l.match(/^(\w+):\s*(.*)$/); if (k) fm[k[1]] = k[2].replace(/^"|"$/g, ''); }
  if (fm.status !== 'ready') continue;
  const para = m[2].split(/\n\s*\n/).map(x => x.trim()).find(x => x && !/^(#|!\[|\||[-*] |\d+\. |<)/.test(x)); if (!para) continue;
  const text = (fm.title + ' ' + fm.keyword + ' ' + fm.tags).toLowerCase();
  const pri = /ielts|b2|toefl|academic|speaking|writing/.test(text) ? 1 : 0;
  rows.push({ slug: fm.slug || f.replace(/\.md$/, ''), title: fm.title, desc: fm.description, intro: clip(clean(para), 110), pri, q: +fm.qualityScore || 0 });
}
rows.sort((a, b) => b.pri - a.pri || b.q - a.q || a.slug.localeCompare(b.slug)); const top = rows.slice(SKIP, SKIP + N);
const esc = v => '"' + String(v).replace(/"/g, '""') + '"'; const wc = s => s.split(/\s+/).length;
const lines = ['id,bai,loai,chu_can_doc,so_chu,giong,ten_tep']; let words = 0, n = 0;
top.forEach((r, i) => { const id = 'bl' + String(SKIP + i + 1).padStart(2, '0');
  for (const [loai, t] of [['mo-dau', r.intro], ['tom-tat', clean(r.desc)]]) { n++; words += wc(t); lines.push([id + '-' + loai, esc(r.title), loai, esc(t), wc(t), 'Emma', `emma/${id}-${loai}.mp3`].join(',')); } });
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, SKIP ? `blog-A-${String(SKIP + 1).padStart(3, '0')}.csv` : 'blog-A-001.csv'), '﻿' + lines.join('\n') + '\n');
console.log(JSON.stringify({ bai: top.length, dong: n, chu: words, phutThu: Math.round(words / 140 * 10) / 10 }));
