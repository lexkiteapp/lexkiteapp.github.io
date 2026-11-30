# Top-1 score (tự sinh – `node scripts/top1/score.mjs --write`, đừng sửa tay)

<!-- top1-score -->
## 🏆 Top-1 score: **74.9 / 100** · trên 2 trục có mốc: Lexkite 85.1 vs Duolingo 59.5

Gộp từ nguồn đã có, không quét lại – cách đo: [docs/TOP1-SCORE.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/docs/TOP1-SCORE.md) · sàn chỉ tăng: `content/pipeline/top1.budget.json` · lượt: https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46415675494 · quality-sweep: https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46348595438

| Trục | Trọng số | Lexkite | Duolingo | Sàn | Thành phần |
|---|---|---|---|---|---|
| UI (một khung, bám Stitch) | 15 | **23.2** | – | 55 | frame-consistency 0 · SSIM vs Stitch 38.6 · màn đã Stitch 31 |
| UX flows (hành trình, Thoát/Back, số chạm) | 15 | **55.6** | – | 90.6 | qa-bot (live) 0 · journey-e2e 0 · lần đầu → câu đầu 77.8 · chạm tới bài hôm nay 100 · Thoát/Back + luồng học 100 |
| Hiệu năng (Lighthouse, Web Vitals, máy yếu) | 15 | **81.7** | 37 | 80.3 | Lighthouse perf 97.7 · LCP máy yếu 0 · INP 100 · CLS 100 · TBT (tác vụ dài) 100 · CLS/long task quét đêm 92.3 |
| Trợ năng (axe AA, vùng chạm, tương phản) | 15 | **88.5** | 82 | 98 | Lighthouse a11y 99.7 · axe AA (mọi route × vi/en/ar × sáng/tối) 88.7 · vùng chạm ≥ 44 px 77.1 |
| Lỗi tiềm ẩn & logic | 15 | **92.5** | – | 97 | console/promise/4xx/tràn chữ 69.8 · add-on E2E 100 · bất biến FSRS/chuỗi ngày 100 · đồng bộ + chuỗi 100 |
| Nội dung (content-qa, dễ học) | 10 | **87.1** | – | 87.1 | content-qa 82.4 · learnability 91.8 |
| i18n (15 ngôn ngữ) | 10 | **100** | – | 100 | i18n-qa --strict 100 |
| Thông báo (chuẩn notif-ux) | 5 | **100** | – | 100 | nhắc học + notify-ux 100 · chuẩn thông báo (tĩnh) 100 |
| **Tổng** | 100 | **74.9** | 59.5 (2 trục) | 86.6 | trục thiếu số đo không tính (trọng số còn 100) |

### ⛔ Dưới sàn

- ui: 23.2 < sàn 55
- ux: 55.6 < sàn 90.6
- latent: 92.5 < sàn 97
- total: 74.9 < sàn 86.6
- a11y: 88.5 < sàn 98

### Top 10 nâng cấp (lợi ích ÷ công sức)

| # | Trục | Việc | +điểm tổng | Công sức | Ưu tiên | Bằng chứng |
|---|---|---|---|---|---|---|
| 1 | ui | frame-consistency: 0 → 100 | +5 | 3 | 1.7 | failure 2026-11-30 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46415982552 |
| 2 | ux | qa-bot (live): 0 → 100 | +3 | 2 | 1.5 | failure 2026-11-30 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46419118842 |
| 3 | ux | journey-e2e: 0 → 100 | +3 | 2 | 1.5 | failure 2026-11-30 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46415982658 |
| 4 | perf | LCP máy yếu: 0 → 100 | +2.5 | 3 | 0.8 | mobile-qa (máy yếu, 4G chậm) 2026-11-30 – success 2026-11-30 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46415982679 |
| 5 | ui | màn đã Stitch: 31 → 100 | +3.5 | 5 | 0.7 | [WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 22 Stitch / 71 màn (ref 45, tay 0) |
| 6 | ui | SSIM vs Stitch: 38.6 → 100 | +3.1 | 5 | 0.6 | [stitch-diff.json](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/stitch-diff.json) |
| 7 | a11y | high axe-serious: `link-in-text-block a[href$="#/library"]` | +0.6 | 1 | 0.6 | [ảnh](https://raw.githubusercontent.com/lexkiteapp/lexkiteapp.github.io/quality-qa/ar/ar-m-dark__deck.png) · route ar #/deck m-dark, ar #/deck m-light, ar #/deck d-dark (12) |
| 8 | ux | lần đầu → câu đầu: 77.8 → 100 | +0.7 | 2 | 0.3 | [WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 5.8 s · 9 chạm (probe 2026-11-30) |
| 9 | content | content-qa: 82.4 → 100 | +0.9 | 4 | 0.2 | [WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/SCORE.md |
| 10 | latent | medium overlap: `button.w-11.h-11` | +0.2 | 1 | 0.2 | [ảnh](https://raw.githubusercontent.com/lexkiteapp/lexkiteapp.github.io/quality-qa/ar/ar-m-dark__stats.png) · route ar #/stats m-dark, ar #/stats m-light, ar #/deck m-dark (12) |

<details><summary>Chi tiết thành phần</summary>

- **ui/frame-consistency** 0 – failure 2026-11-30 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46415982552
- **ui/SSIM vs Stitch** 38.6 – SSIM trung bình 0.328 trên 26 màn×chế độ (đích 0.85; ngưỡng ratchet = điểm CI − 0,01) ([stitch-diff.json](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/stitch-diff.json))
- **ui/màn đã Stitch** 31 – 22 Stitch / 71 màn (ref 45, tay 0) ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 22 Stitch / 71 màn (ref 45, tay 0))
- **ux/qa-bot (live)** 0 – failure 2026-11-30 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46419118842
- **ux/journey-e2e** 0 – failure 2026-11-30 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46415982658
- **ux/lần đầu → câu đầu** 77.8 – 5.8 s · 9 chạm (probe 2026-11-30) ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 5.8 s · 9 chạm (probe 2026-11-30))
- **ux/chạm tới bài hôm nay** 100 – 1 chạm ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 1 chạm)
- **ux/Thoát/Back + luồng học** 100 – ✓exit-guard.mjs ✓learn-flow.mjs
- **perf/Lighthouse perf** 97.7 – / 92, /en/ 99, /app/?hl=en 96, /en/vocabulary/ 99, /en/blog/ 100, /en/blog/about/ 100 (quality-sweep › lighthouse (6 trang, điện thoại))
- **perf/LCP máy yếu** 0 – LCP tối đa 6092 ms (tốt ≤ 2500, 0 điểm ≥ 6000) (mobile-qa (máy yếu, 4G chậm) 2026-11-30 – success 2026-11-30 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46415982679)
- **perf/INP** 100 – INP tối đa 192 ms (tốt ≤ 200) (mobile-qa (máy yếu, 4G chậm) 2026-11-30 – success 2026-11-30 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46415982679)
- **perf/CLS** 100 – CLS tối đa 0.0022 (tốt ≤ 0,1) (mobile-qa (máy yếu, 4G chậm) 2026-11-30 – success 2026-11-30 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46415982679)
- **perf/TBT (tác vụ dài)** 100 – TBT tối đa 157 ms (tốt ≤ 200) (mobile-qa (máy yếu, 4G chậm) 2026-11-30 – success 2026-11-30 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/46415982679)
- **perf/CLS/long task quét đêm** 92.3 – quality-sweep: cls, layout-shift, longtask, ngân sách Lighthouse
- **a11y/Lighthouse a11y** 99.7 – / 100, /en/ 100, /app/?hl=en 98, /en/vocabulary/ 100, /en/blog/ 100, /en/blog/about/ 100 (quality-sweep › lighthouse)
- **a11y/axe AA (mọi route × vi/en/ar × sáng/tối)** 88.7 – quality-sweep: axe serious/critical (gồm tương phản)
- **a11y/vùng chạm ≥ 44 px** 77.1 – quality-sweep: touch-target (điện thoại)
- **latent/console/promise/4xx/tràn chữ** 69.8 – quality-sweep: pageerror, rejection, console, http4xx/5xx, hscroll, text-clip, overlap
- **latent/add-on E2E** 100 – quality-sweep: ext-e2e vi/en/ar + trang nặng
- **latent/bất biến FSRS/chuỗi ngày** 100 – 380968/380968 bất biến đạt ở 4 múi giờ ([logic-invariants.mjs](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/logic-invariants.mjs))
- **latent/đồng bộ + chuỗi** 100 – ✓sync-pack.mjs ✓sync-ctx.mjs ✓streak-ui.mjs
- **content/content-qa** 82.4 – content/pipeline/SCORE.md ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/SCORE.md)
- **content/learnability** 91.8 – content/pipeline/LEARN.md ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/LEARN.md)
- **i18n/i18n-qa --strict** 100 – 0 lỗi, 14 ngôn ngữ ngoài vi ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 0 lỗi, 14 ngôn ngữ ngoài vi)
- **notif/nhắc học + notify-ux** 100 – ✓reminders.mjs ✓notify-ux.mjs
- **notif/chuẩn thông báo (tĩnh)** 100 – ✓giờ yên lặng ✓nhắc thông minh theo giờ học ✓spec thông báo ([REMINDERS.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/docs/REMINDERS.md))

</details>
