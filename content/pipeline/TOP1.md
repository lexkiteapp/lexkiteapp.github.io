# Top-1 score (tự sinh – `node scripts/top1/score.mjs --write`, đừng sửa tay)

<!-- top1-score -->
## 🏆 Top-1 score: **89 / 100** · trên 2 trục có mốc: Lexkite 96.9 vs Duolingo 56.5

Gộp từ nguồn đã có, không quét lại – cách đo: [docs/TOP1-SCORE.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/docs/TOP1-SCORE.md) · sàn chỉ tăng: `content/pipeline/top1.budget.json` · lượt: https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/48755659081 · quality-sweep: https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/48528522574

| Trục | Trọng số | Lexkite | Duolingo | Sàn | Thành phần |
|---|---|---|---|---|---|
| UI (một khung, bám Stitch) | 15 | **59.3** | – | 57.8 | frame-consistency 100 · SSIM vs Stitch 38.6 · màn đã Stitch 39.2 |
| UX flows (hành trình, Thoát/Back, số chạm) | 15 | **80** | – | 90.6 | qa-bot (live) 100 · journey-e2e 0 · lần đầu → câu đầu 100 · chạm tới bài hôm nay 100 · Thoát/Back + luồng học 100 |
| Hiệu năng (Lighthouse, Web Vitals, máy yếu) | 15 | **98.3** | 31 | 95.4 | Lighthouse perf 97.7 · LCP máy yếu 100 · INP 100 · CLS 100 · TBT (tác vụ dài) 100 · CLS/long task quét đêm 92.3 |
| Trợ năng (axe AA, vùng chạm, tương phản) | 15 | **95.5** | 82 | 98 | Lighthouse a11y 99.7 · axe AA (mọi route × vi/en/ar × sáng/tối) 88.7 · vùng chạm ≥ 44 px 98 |
| Lỗi tiềm ẩn & logic | 15 | **97.2** | – | 97 | console/promise/4xx/tràn chữ 100 · add-on E2E 88.7 · bất biến FSRS/chuỗi ngày 100 · đồng bộ + chuỗi 100 |
| Nội dung (content-qa, dễ học) | 10 | **94.1** | – | 94.1 | content-qa 93.3 · learnability 94.8 |
| i18n (15 ngôn ngữ) | 10 | **100** | – | 100 | i18n-qa --strict 100 |
| Thông báo (chuẩn notif-ux) | 5 | **100** | – | 100 | nhắc học + notify-ux 100 · chuẩn thông báo (tĩnh) 100 |
| **Tổng** | 100 | **89** | 56.5 (2 trục) | 89.5 | trục thiếu số đo không tính (trọng số còn 100) |

### ⛔ Dưới sàn

- ux: 80 < sàn 90.6
- total: 89 < sàn 89.5
- a11y: 95.5 < sàn 98

### Top 10 nâng cấp (lợi ích ÷ công sức)

| # | Trục | Việc | +điểm tổng | Công sức | Ưu tiên | Bằng chứng |
|---|---|---|---|---|---|---|
| 1 | ux | journey-e2e: 0 → 100 | +3 | 2 | 1.5 | failure 2026-12-11 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/48752256797 |
| 2 | ui | SSIM vs Stitch: 38.6 → 100 | +3.1 | 5 | 0.6 | [stitch-diff.json](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/stitch-diff.json) |
| 3 | ui | màn đã Stitch: 39.2 → 100 | +3 | 5 | 0.6 | [WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 29 Stitch / 74 màn (ref 33, tay 0) |
| 4 | a11y | high axe-serious: `scrollable-region-focusable pre` | +0.6 | 1 | 0.6 | [ảnh](https://raw.githubusercontent.com/lexkiteapp/lexkiteapp.github.io/quality-qa/en/en-m-dark__en_blog_ielts_reading_skimming_and_scanning.png) · route en /en/blog/ielts-reading-skimming-and-scanning/ m-dark, en /en/blog/ielts-reading-skimming-and-scanning/ m-light (2) |
| 5 | latent | add-on dict-perf: tra lạnh 321 ms > 300 | +0.4 | 3 | 0.1 | dict-perf (quality-sweep ext-heavy) |
| 6 | content | content-qa: 93.3 → 100 | +0.3 | 4 | 0.1 | [WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/SCORE.md |
| 7 | content | learnability: 94.8 → 100 | +0.3 | 4 | 0.1 | [WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/LEARN.md |
| 8 | perf | medium cls: `layout-shift` | +0.1 | 2 | 0.1 | [ảnh](https://raw.githubusercontent.com/lexkiteapp/lexkiteapp.github.io/quality-qa/ar/ar-d-dark__speaking.png) · route ar #/speaking d-dark, ar #/speaking d-light, en #/speaking d-dark (8) |
| 9 | a11y | low touch-target: `button.min-h-[44px].px-3` | +0.1 | 1 | 0.1 | [ảnh](https://raw.githubusercontent.com/lexkiteapp/lexkiteapp.github.io/quality-qa/ar/ar-m-dark__verb_take.png) · route ar #/verb/take m-dark, ar #/verb/take m-light, en #/verb/take m-dark (6) |
| 10 | perf | Lighthouse perf: 97.7 → 100 | +0.1 | 3 | 0 | quality-sweep › lighthouse (6 trang, điện thoại) |

<details><summary>Chi tiết thành phần</summary>

- **ui/frame-consistency** 100 – success 2026-12-11 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/48752257237
- **ui/SSIM vs Stitch** 38.6 – SSIM trung bình 0.328 trên 26 màn×chế độ (đích 0.85; ngưỡng ratchet = điểm CI − 0,01) ([stitch-diff.json](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/stitch-diff.json))
- **ui/màn đã Stitch** 39.2 – 29 Stitch / 74 màn (ref 33, tay 0) ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 29 Stitch / 74 màn (ref 33, tay 0))
- **ux/qa-bot (live)** 100 – success 2026-12-11 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/48747306640
- **ux/journey-e2e** 0 – failure 2026-12-11 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/48752256797
- **ux/lần đầu → câu đầu** 100 – 4.4 s · 5 chạm (probe 2026-12-11) ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 4.4 s · 5 chạm (probe 2026-12-11))
- **ux/chạm tới bài hôm nay** 100 – 1 chạm ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 1 chạm)
- **ux/Thoát/Back + luồng học** 100 – ✓exit-guard.mjs ✓learn-flow.mjs
- **perf/Lighthouse perf** 97.7 – / 88, /en/ 99, /app/?hl=en 99, /en/vocabulary/ 100, /en/blog/ 100, /en/blog/about/ 100 (quality-sweep › lighthouse (6 trang, điện thoại))
- **perf/LCP máy yếu** 100 – LCP tối đa 2413 ms (tốt ≤ 2500, 0 điểm ≥ 6000) (mobile-qa (máy yếu, 4G chậm) 2026-12-11 – success 2026-12-11 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/48752256576)
- **perf/INP** 100 – INP tối đa 200 ms (tốt ≤ 200) (mobile-qa (máy yếu, 4G chậm) 2026-12-11 – success 2026-12-11 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/48752256576)
- **perf/CLS** 100 – CLS tối đa 0.0682 (tốt ≤ 0,1) (mobile-qa (máy yếu, 4G chậm) 2026-12-11 – success 2026-12-11 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/48752256576)
- **perf/TBT (tác vụ dài)** 100 – TBT tối đa 79 ms (tốt ≤ 200) (mobile-qa (máy yếu, 4G chậm) 2026-12-11 – success 2026-12-11 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/48752256576)
- **perf/CLS/long task quét đêm** 92.3 – quality-sweep: cls, layout-shift, longtask, ngân sách Lighthouse
- **a11y/Lighthouse a11y** 99.7 – / 100, /en/ 100, /app/?hl=en 98, /en/vocabulary/ 100, /en/blog/ 100, /en/blog/about/ 100 (quality-sweep › lighthouse)
- **a11y/axe AA (mọi route × vi/en/ar × sáng/tối)** 88.7 – quality-sweep: axe serious/critical (gồm tương phản)
- **a11y/vùng chạm ≥ 44 px** 98 – quality-sweep: touch-target (điện thoại)
- **latent/console/promise/4xx/tràn chữ** 100 – quality-sweep: pageerror, rejection, console, http4xx/5xx, hscroll, text-clip, overlap
- **latent/add-on E2E** 88.7 – quality-sweep: ext-e2e vi/en/ar + trang nặng
- **latent/bất biến FSRS/chuỗi ngày** 100 – 381732/381732 bất biến đạt ở 4 múi giờ ([logic-invariants.mjs](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/logic-invariants.mjs))
- **latent/đồng bộ + chuỗi** 100 – ✓sync-pack.mjs ✓sync-ctx.mjs ✓streak-ui.mjs
- **content/content-qa** 93.3 – content/pipeline/SCORE.md ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/SCORE.md)
- **content/learnability** 94.8 – content/pipeline/LEARN.md ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/LEARN.md)
- **i18n/i18n-qa --strict** 100 – 0 lỗi, 14 ngôn ngữ ngoài vi ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 0 lỗi, 14 ngôn ngữ ngoài vi)
- **notif/nhắc học + notify-ux** 100 – ✓reminders.mjs ✓notify-ux.mjs
- **notif/chuẩn thông báo (tĩnh)** 100 – ✓giờ yên lặng ✓nhắc thông minh theo giờ học ✓spec thông báo ([REMINDERS.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/docs/REMINDERS.md))

</details>
