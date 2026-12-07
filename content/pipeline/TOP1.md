# Top-1 score (tự sinh – `node scripts/top1/score.mjs --write`, đừng sửa tay)

<!-- top1-score -->
## 🏆 Top-1 score: **87.9 / 100** · trên 2 trục có mốc: Lexkite 99.1 vs Duolingo 56.5

Gộp từ nguồn đã có, không quét lại – cách đo: [docs/TOP1-SCORE.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/docs/TOP1-SCORE.md) · sàn chỉ tăng: `content/pipeline/top1.budget.json` · lượt: https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/47726227177 · quality-sweep: https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/47603408044

| Trục | Trọng số | Lexkite | Duolingo | Sàn | Thành phần |
|---|---|---|---|---|---|
| UI (một khung, bám Stitch) | 15 | **25.9** | – | 57.8 | frame-consistency 0 · SSIM vs Stitch 38.6 · màn đã Stitch 39.2 |
| UX flows (hành trình, Thoát/Back, số chạm) | 15 | **100** | – | 90.6 | qa-bot (live) 100 · journey-e2e 100 · lần đầu → câu đầu 100 · chạm tới bài hôm nay 100 · Thoát/Back + luồng học 100 |
| Hiệu năng (Lighthouse, Web Vitals, máy yếu) | 15 | **98.3** | 31 | 95.3 | Lighthouse perf 97.2 · LCP máy yếu 100 · INP 100 · CLS 100 · TBT (tác vụ dài) 100 · CLS/long task quét đêm 92.3 |
| Trợ năng (axe AA, vùng chạm, tương phản) | 15 | **99.9** | 82 | 98 | Lighthouse a11y 99.7 · axe AA (mọi route × vi/en/ar × sáng/tối) 100 · vùng chạm ≥ 44 px 100 |
| Lỗi tiềm ẩn & logic | 15 | **100** | – | 97 | console/promise/4xx/tràn chữ 100 · add-on E2E 100 · bất biến FSRS/chuỗi ngày 100 · đồng bộ + chuỗi 100 |
| Nội dung (content-qa, dễ học) | 10 | **93.3** | – | 93.3 | content-qa 92 · learnability 94.5 |
| i18n (15 ngôn ngữ) | 10 | **100** | – | 100 | i18n-qa --strict 100 |
| Thông báo (chuẩn notif-ux) | 5 | **100** | – | 100 | nhắc học + notify-ux 100 · chuẩn thông báo (tĩnh) 100 |
| **Tổng** | 100 | **87.9** | 56.5 (2 trục) | 89.5 | trục thiếu số đo không tính (trọng số còn 100) |

### ⛔ Dưới sàn

- ui: 25.9 < sàn 57.8
- total: 87.9 < sàn 89.5

### Top 10 nâng cấp (lợi ích ÷ công sức)

| # | Trục | Việc | +điểm tổng | Công sức | Ưu tiên | Bằng chứng |
|---|---|---|---|---|---|---|
| 1 | ui | frame-consistency: 0 → 100 | +5 | 3 | 1.7 | failure 2026-12-07 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/47726227294 |
| 2 | ui | SSIM vs Stitch: 38.6 → 100 | +3.1 | 5 | 0.6 | [stitch-diff.json](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/stitch-diff.json) |
| 3 | ui | màn đã Stitch: 39.2 → 100 | +3 | 5 | 0.6 | [WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 29 Stitch / 74 màn (ref 36, tay 0) |
| 4 | content | content-qa: 92 → 100 | +0.4 | 4 | 0.1 | [WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/SCORE.md |
| 5 | content | learnability: 94.5 → 100 | +0.3 | 4 | 0.1 | [WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/LEARN.md |
| 6 | perf | medium cls: `layout-shift` | +0.1 | 2 | 0.1 | [ảnh](https://raw.githubusercontent.com/lexkiteapp/lexkiteapp.github.io/quality-qa/vi/vi-d-dark__speaking.png) · route ar #/skills d-light, ar #/speaking d-dark, ar #/speaking d-light (12) |
| 7 | perf | Lighthouse perf: 97.2 → 100 | +0.1 | 3 | 0 | quality-sweep › lighthouse (6 trang, điện thoại) |

<details><summary>Chi tiết thành phần</summary>

- **ui/frame-consistency** 0 – failure 2026-12-07 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/47726227294
- **ui/SSIM vs Stitch** 38.6 – SSIM trung bình 0.328 trên 26 màn×chế độ (đích 0.85; ngưỡng ratchet = điểm CI − 0,01) ([stitch-diff.json](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/stitch-diff.json))
- **ui/màn đã Stitch** 39.2 – 29 Stitch / 74 màn (ref 36, tay 0) ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 29 Stitch / 74 màn (ref 36, tay 0))
- **ux/qa-bot (live)** 100 – success 2026-12-07 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/47727986160
- **ux/journey-e2e** 100 – success 2026-12-07 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/47726227040
- **ux/lần đầu → câu đầu** 100 – 4.4 s · 5 chạm (probe 2026-12-07) ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 4.4 s · 5 chạm (probe 2026-12-07))
- **ux/chạm tới bài hôm nay** 100 – 1 chạm ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 1 chạm)
- **ux/Thoát/Back + luồng học** 100 – ✓exit-guard.mjs ✓learn-flow.mjs
- **perf/Lighthouse perf** 97.2 – / 100, /en/ 99, /app/?hl=en 98, /en/vocabulary/ 100, /en/blog/ 86, /en/blog/about/ 100 (quality-sweep › lighthouse (6 trang, điện thoại))
- **perf/LCP máy yếu** 100 – LCP tối đa 2413 ms (tốt ≤ 2500, 0 điểm ≥ 6000) (mobile-qa (máy yếu, 4G chậm) 2026-12-07 – success 2026-12-07 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/47726227230)
- **perf/INP** 100 – INP tối đa 176 ms (tốt ≤ 200) (mobile-qa (máy yếu, 4G chậm) 2026-12-07 – success 2026-12-07 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/47726227230)
- **perf/CLS** 100 – CLS tối đa 0.0022 (tốt ≤ 0,1) (mobile-qa (máy yếu, 4G chậm) 2026-12-07 – success 2026-12-07 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/47726227230)
- **perf/TBT (tác vụ dài)** 100 – TBT tối đa 51 ms (tốt ≤ 200) (mobile-qa (máy yếu, 4G chậm) 2026-12-07 – success 2026-12-07 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/47726227230)
- **perf/CLS/long task quét đêm** 92.3 – quality-sweep: cls, layout-shift, longtask, ngân sách Lighthouse
- **a11y/Lighthouse a11y** 99.7 – / 100, /en/ 100, /app/?hl=en 98, /en/vocabulary/ 100, /en/blog/ 100, /en/blog/about/ 100 (quality-sweep › lighthouse)
- **a11y/axe AA (mọi route × vi/en/ar × sáng/tối)** 100 – quality-sweep: axe serious/critical (gồm tương phản)
- **a11y/vùng chạm ≥ 44 px** 100 – quality-sweep: touch-target (điện thoại)
- **latent/console/promise/4xx/tràn chữ** 100 – quality-sweep: pageerror, rejection, console, http4xx/5xx, hscroll, text-clip, overlap
- **latent/add-on E2E** 100 – quality-sweep: ext-e2e vi/en/ar + trang nặng
- **latent/bất biến FSRS/chuỗi ngày** 100 – 380968/380968 bất biến đạt ở 4 múi giờ ([logic-invariants.mjs](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/logic-invariants.mjs))
- **latent/đồng bộ + chuỗi** 100 – ✓sync-pack.mjs ✓sync-ctx.mjs ✓streak-ui.mjs
- **content/content-qa** 92 – content/pipeline/SCORE.md ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/SCORE.md)
- **content/learnability** 94.5 – content/pipeline/LEARN.md ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/LEARN.md)
- **i18n/i18n-qa --strict** 100 – 0 lỗi, 14 ngôn ngữ ngoài vi ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 0 lỗi, 14 ngôn ngữ ngoài vi)
- **notif/nhắc học + notify-ux** 100 – ✓reminders.mjs ✓notify-ux.mjs
- **notif/chuẩn thông báo (tĩnh)** 100 – ✓giờ yên lặng ✓nhắc thông minh theo giờ học ✓spec thông báo ([REMINDERS.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/docs/REMINDERS.md))

</details>
