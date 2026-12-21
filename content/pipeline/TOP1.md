# Top-1 score (tự sinh – `node scripts/top1/score.mjs --write`, đừng sửa tay)

<!-- top1-score -->
## 🏆 Top-1 score: **90.2 / 100** · trên 2 trục có mốc: Lexkite 99.3 vs Duolingo 58

Gộp từ nguồn đã có, không quét lại – cách đo: [docs/TOP1-SCORE.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/docs/TOP1-SCORE.md) · sàn chỉ tăng: `content/pipeline/top1.budget.json` · lượt: https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/50770329164 · quality-sweep: https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/50708078201

| Trục | Trọng số | Lexkite | Duolingo | Sàn | Thành phần |
|---|---|---|---|---|---|
| UI (một khung, bám Stitch) | 15 | **59.5** | – | 57.8 | frame-consistency 100 · SSIM vs Stitch 36.5 · màn đã Stitch 41.9 |
| UX flows (hành trình, Thoát/Back, số chạm) | 15 | **100** | – | 95 | qa-bot (live) 100 · journey-e2e 100 · lần đầu → câu đầu 100 · chạm tới bài hôm nay 100 · Thoát/Back + luồng học 100 |
| Hiệu năng (Lighthouse, Web Vitals, máy yếu) | 15 | **98.6** | 34 | 95.4 | Lighthouse perf 99.2 · LCP máy yếu 100 · INP 100 · CLS 100 · TBT (tác vụ dài) 100 · CLS/long task quét đêm 92.3 |
| Trợ năng (axe AA, vùng chạm, tương phản) | 15 | **99.9** | 82 | 98 | Lighthouse a11y 99.7 · axe AA (mọi route × vi/en/ar × sáng/tối) 100 · vùng chạm ≥ 44 px 100 |
| Lỗi tiềm ẩn & logic | 15 | **88.2** | – | 97 | console/promise/4xx/tràn chữ 74.1 · add-on E2E 78.7 · bất biến FSRS/chuỗi ngày 100 · đồng bộ + chuỗi 100 |
| Nội dung (content-qa, dễ học) | 10 | **94.7** | – | 94.7 | content-qa 94.3 · learnability 95 |
| i18n (15 ngôn ngữ) | 10 | **100** | – | 100 | i18n-qa --strict 100 |
| Thông báo (chuẩn notif-ux) | 5 | **75** | – | 100 | nhắc học + notify-ux 50 · chuẩn thông báo (tĩnh) 100 |
| **Tổng** | 100 | **90.2** | 58 (2 trục) | 90.2 | trục thiếu số đo không tính (trọng số còn 100) |

### ⛔ Dưới sàn

- latent: 88.2 < sàn 97
- notif: 75 < sàn 100

### Top 10 nâng cấp (lợi ích ÷ công sức)

| # | Trục | Việc | +điểm tổng | Công sức | Ưu tiên | Bằng chứng |
|---|---|---|---|---|---|---|
| 1 | ui | SSIM vs Stitch: 36.5 → 100 | +3.2 | 5 | 0.6 | [stitch-diff.json](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/stitch-diff.json) |
| 2 | ui | màn đã Stitch: 41.9 → 100 | +2.9 | 5 | 0.6 | [WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 31 Stitch / 74 màn (ref 33, tay 0) |
| 3 | notif | nhắc học + notify-ux: 50 → 100 | +1.3 | 2 | 0.6 | [reminders.mjs](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/reminders.mjs) |
| 4 | latent | medium text-clip: `span.material-symbols-outlined.text-[20px]` | +0.2 | 1 | 0.2 | [ảnh](https://raw.githubusercontent.com/lexkiteapp/lexkiteapp.github.io/quality-qa/ar/ar-m-light__day_1.png) · route ar #/day/1 m-light (1) |
| 5 | latent | medium text-clip: `span.material-symbols-outlined.text-[15px]` | +0.2 | 1 | 0.2 | [ảnh](https://raw.githubusercontent.com/lexkiteapp/lexkiteapp.github.io/quality-qa/ar/ar-m-light__day_1.png) · route ar #/day/1 m-light (1) |
| 6 | latent | medium text-clip: `span.material-symbols-outlined.text-[18px]` | +0.2 | 1 | 0.2 | [ảnh](https://raw.githubusercontent.com/lexkiteapp/lexkiteapp.github.io/quality-qa/ar/ar-m-light__day_1.png) · route ar #/day/1 m-light (1) |
| 7 | latent | medium text-clip: `span.material-symbols-outlined.text-[13px]` | +0.2 | 1 | 0.2 | [ảnh](https://raw.githubusercontent.com/lexkiteapp/lexkiteapp.github.io/quality-qa/ar/ar-m-light__day_1.png) · route ar #/day/1 m-light (1) |
| 8 | latent | medium text-clip: `span.material-symbols-outlined.text-[17px]` | +0.2 | 1 | 0.2 | [ảnh](https://raw.githubusercontent.com/lexkiteapp/lexkiteapp.github.io/quality-qa/ar/ar-m-light__day_1.png) · route ar #/day/1 m-light (1) |
| 9 | latent | add-on trang nặng: bấm đúp lần đầu không tra được | +0.4 | 3 | 0.1 | dict-perf (quality-sweep ext-heavy) |
| 10 | latent | add-on dict-perf: add-on: bấm đúp lần đầu không tra được | +0.4 | 3 | 0.1 | dict-perf (quality-sweep ext-heavy) |

<details><summary>Chi tiết thành phần</summary>

- **ui/frame-consistency** 100 – success 2026-12-21 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/50739502674
- **ui/SSIM vs Stitch** 36.5 – SSIM trung bình 0.310 trên 30 màn×chế độ (đích 0.85; ngưỡng ratchet = điểm CI − 0,01) ([stitch-diff.json](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/stitch-diff.json))
- **ui/màn đã Stitch** 41.9 – 31 Stitch / 74 màn (ref 33, tay 0) ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 31 Stitch / 74 màn (ref 33, tay 0))
- **ux/qa-bot (live)** 100 – success 2026-12-21 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/50740362431
- **ux/journey-e2e** 100 – success 2026-12-21 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/50739502443
- **ux/lần đầu → câu đầu** 100 – 4.5 s · 5 chạm (probe 2026-12-21) ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 4.5 s · 5 chạm (probe 2026-12-21))
- **ux/chạm tới bài hôm nay** 100 – 1 chạm ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 1 chạm)
- **ux/Thoát/Back + luồng học** 100 – ✓exit-guard.mjs ✓learn-flow.mjs
- **perf/Lighthouse perf** 99.2 – / 100, /en/ 99, /app/?hl=en 99, /en/vocabulary/ 100, /en/blog/ 97, /en/blog/about/ 100 (quality-sweep › lighthouse (6 trang, điện thoại))
- **perf/LCP máy yếu** 100 – LCP tối đa 2411 ms (tốt ≤ 2500, 0 điểm ≥ 6000) (mobile-qa (máy yếu, 4G chậm) 2026-12-21 – success 2026-12-21 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/50739502372)
- **perf/INP** 100 – INP tối đa 64 ms (tốt ≤ 200) (mobile-qa (máy yếu, 4G chậm) 2026-12-21 – success 2026-12-21 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/50739502372)
- **perf/CLS** 100 – CLS tối đa 0.0016 (tốt ≤ 0,1) (mobile-qa (máy yếu, 4G chậm) 2026-12-21 – success 2026-12-21 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/50739502372)
- **perf/TBT (tác vụ dài)** 100 – TBT tối đa 0 ms (tốt ≤ 200) (mobile-qa (máy yếu, 4G chậm) 2026-12-21 – success 2026-12-21 https://github.com/lexkiteapp/lexkiteapp.github.io/actions/runs/50739502372)
- **perf/CLS/long task quét đêm** 92.3 – quality-sweep: cls, layout-shift, longtask, ngân sách Lighthouse
- **a11y/Lighthouse a11y** 99.7 – / 100, /en/ 100, /app/?hl=en 98, /en/vocabulary/ 100, /en/blog/ 100, /en/blog/about/ 100 (quality-sweep › lighthouse)
- **a11y/axe AA (mọi route × vi/en/ar × sáng/tối)** 100 – quality-sweep: axe serious/critical (gồm tương phản)
- **a11y/vùng chạm ≥ 44 px** 100 – quality-sweep: touch-target (điện thoại)
- **latent/console/promise/4xx/tràn chữ** 74.1 – quality-sweep: pageerror, rejection, console, http4xx/5xx, hscroll, text-clip, overlap
- **latent/add-on E2E** 78.7 – quality-sweep: ext-e2e vi/en/ar + trang nặng
- **latent/bất biến FSRS/chuỗi ngày** 100 – 381732/381732 bất biến đạt ở 4 múi giờ ([logic-invariants.mjs](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/logic-invariants.mjs))
- **latent/đồng bộ + chuỗi** 100 – ✓sync-pack.mjs ✓sync-ctx.mjs ✓streak-ui.mjs
- **content/content-qa** 94.3 – content/pipeline/SCORE.md ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/SCORE.md)
- **content/learnability** 95 – content/pipeline/LEARN.md ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · content/pipeline/LEARN.md)
- **i18n/i18n-qa --strict** 100 – 0 lỗi, 14 ngôn ngữ ngoài vi ([WORLD.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/content/pipeline/WORLD.md) · 0 lỗi, 14 ngôn ngữ ngoài vi)
- **notif/nhắc học + notify-ux** 50 – ✗reminders.mjs ✓notify-ux.mjs ([reminders.mjs](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/scripts/test/reminders.mjs))
- **notif/chuẩn thông báo (tĩnh)** 100 – ✓giờ yên lặng ✓nhắc thông minh theo giờ học ✓spec thông báo ([REMINDERS.md](https://github.com/lexkiteapp/lexkiteapp.github.io/blob/main/docs/REMINDERS.md))

</details>
