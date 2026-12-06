# ROADMAP – một bảng cho mọi phiên (06/12/2026)

> TL;DR: Gộp 7 kế hoạch. Đọc tệp này để biết làm gì, sau cái gì; chi tiết brief nằm ở tệp nguồn (cột Nguồn). Mã trùng đã đổi tên, brief bị thay đã gạch. Coordinator sửa cột Phiên.

Nguồn: T [top1](top1-master-plan.md) · AD [addon](addon-ux-plan.md) · RC [root-causes](root-causes.md) · BD [beat-duolingo](beat-duolingo-plan.md) · SE [session-5min](../specs/session-5min.md) · B3 [b3](b3-split-plan.md) · TQ [target-quality](../research/target-quality-0612.md) · SM [screen-map](../design/screen-map.md). Model: O Opus, S Sonnet, H Haiku.

## Đã chốt

- Đổi mã: B3 `E1–5/A0–6/S1–2` → **BE1–5/BA0–6/BS1–2**; màn Stitch `S0–4` → **ST0–4**. E* chỉ còn add-on, S* chỉ còn SEO.
- Thay thế: M1→D1, M2→D2, M3→D3, M4→D9, M5→D8, U6→D6, U8→E12; M6+D0 một PR; A1=R2a, A2=R2b, A3=R1, B1=R7.
- 34 PR đang mở (trần 15): merge PR tài liệu và PR xanh cũ trước khi mở brief mới.

## Xung đột vùng còn sót → thứ tự chốt

| Vùng (một người viết) | Thứ tự |
|---|---|
| `study.js`, `lesson/**` | #3437 → U1 #3458 (sửa P0) → U2 → ST1 → D1 → ST2 → D6 → D7 |
| `plan.js` | D5 → D8 |
| `app.js`, `bundles.js`, `sw.js` | U3 → U5 → BA0 → BA1–6 → U7 → D12 → D13 |
| `sync.js` | #3469 → BS1 → BS2 |
| `extension/**` | #3439 (sửa, đóng #3434) → E1-A → E1-B → E2 → E3… |
| `build-sitemap-index.mjs`, `seo-indexnow.yml` | #3448 → S1 (rebase, sửa 2 P0) → S3 → S2 → S4 |
| `scripts/ci/**`, `cheap.mjs` | R2a #3449 → R3 #3464 → R2b #3452 → R1a–c → R5 ∥ R4 → A4 |
| `content/target/<tl>/drills.json` | #3443 fr, #3429 es merge → Q2+Q6 → Q1 theo ngôn ngữ; Q7 sau Q1 |
| `i18n/en/*` | BE1 (cổng) → BE2–5; không chạm KHUNG nên chạy ngay |
| `retention.js`, `remind.js`, `game.js` | D2 → D3 → D10 |

## Đợt 1 – tới 20/12

| Mã | Việc | Vùng | Model | Sau | Phiên | Nguồn |
|---|---|---|---|---|---|---|
| R3 | một client GitHub API | CI | S | R2a | main-red #3464 | RC |
| R2a | recheck commit có nghĩa | CI | S | – | red-gates #3449 | RC |
| R8 | hàng việc máy đọc | CI | S | – | conflicts #3465 | RC |
| R1a–c | tệp sinh rời PR | CI | S | R3 | – | RC |
| U1 | bài đầu 3 phút | BÀI HỌC | S | #3451 | #3458 | T |
| U2 | thưởng → bài kế | BÀI HỌC | S | U1 | – | T |
| U3 | một thanh trên | KHUNG | S | – | – | T |
| U4 | 8 lỗi cao | MÀN LẺ | S | #3437 | exam-ux-sync #3461 | T |
| U5 | lỗi tải lười | KHUNG | S | U3 | – | T |
| D0+M6 | đo theo cờ | ĐO | S | #3453 | growth-30d #3478 | BD |
| D1 PR1 | Phiên ngày (lõi) | BÀI HỌC | S | U2 | – | SE §9 |
| D2 | kết phiên + ST4 | GIỮ CHÂN | S | D1 PR1 | – | SE §4 |
| D11a | cổng âm câu | ÂM | S | – | listen-nosound #3470 | BD |
| P1, P5 | âm trong xưởng; một lệnh | XƯỞNG | S, H | D11a | lang-es-fr-pt | BD |
| ST0 | nhập 4 ref + bản tối | STITCH | S | – | ads-meta #3474 | SM |
| E0, E1-A/B, E2, E9 | đo, nền, tách, trang chào | ADD-ON | S | #3439 | addon-ux | AD |
| S1 | tầng index | SEO | S | #3448 | seo-tiers | T |
| S3, S6 | sitemap; backlink | SEO, PR | S | S1; – | #3456 | T |
| M8 | video → đúng bài | VIDEO | S | #3453 | – | T |
| BE1–5 | en.js ≤ 85 KB | I18N | S | – | lang-ja-ko | B3 |
| Q2+Q6 | cổng drill + xáo | ĐÍCH | S | #3443, #3429 | lang-de-zh-fi #3479 |
| BA0 | test đọc `appSrc()` | TEST | H | – | lang-zh-fi |
| cổng SRS, đồng bộ | test thuộc tính | TEST | S | – | perf-light #3467, #3469 | TQ |

## Đợt 2 – tới 17/01

| Mã | Việc | Vùng | Model | Sau | Nguồn |
|---|---|---|---|---|---|
| D1 PR2–3, D3 | phiên đủ khối; chuỗi | BÀI HỌC, GIỮ CHÂN | S | D1 PR1; D2 | SE |
| ST1, ST2, ST3 | thẻ từ; bài v2; Cambridge | BÀI HỌC, THI | S | ST0 | SM |
| D4, D6 | ôn bằng trò chơi; thẻ từ | ÔN, BÀI HỌC | S | –; ST1 | BD |
| D11b–c, P2, P6 | âm; kind mới; phản hồi câu | ÂM, XƯỞNG, ĐO | S, H | D11a; P1; D0 | BD |
| BA0–6 | app.js ≤ 140 KB | KHUNG | H, S | U5 | B3 |
| U7 | gom lối vào | KHUNG | S | BA6 | T |
| R5, R4, R2b, R6, R7 | cổng CI còn lại | CI, BYTE | S, H | R1 | RC |
| A4 | merge queue | CI | chủ | R1–R3 | RC |
| E3–E6 | thẻ tra, dịch câu, popup, tab mới | ADD-ON | S | E2 | AD |
| S2, S4, S5, S7, S8 | link nội bộ, 600 trang, blog, uy tín, GEO | SEO | S | S3 | T |
| M9, M7 | "vì sao"; đích giữ chân | GIẢI THÍCH, ĐÍCH | S | –; D0 | T |
| Q1, Q3, Q4 | soát câu; Can-do; nghĩa | ĐÍCH | S | Q2 | TQ |

## Đợt 3 – tới 06/03

| Mã | Việc | Sau | Nguồn |
|---|---|---|---|
| D5, D7, D8, D9, D10 | lỗi sai, nói/viết, mục tiêu-thi, bạn bè, nhân vật | D4; D1; D5; D0; D3 | BD |
| D12, D13, BS1–2 | ngân sách mượt, ngoại tuyến, sync.js | BA6; D12; #3469 | BD, B3 |
| P3, P4 | đề thi là kind; từ + ảnh một dây | P2 | BD |
| E7, E8, E10–E12 | bảng cạnh, ôn trên trang, nhắc, cửa hàng, về app | E4, E6 | AD |
| S9, S10 | trang lập trình; ASO | S4 | T |
| Q5, Q7 | dữ liệu từ; thêm câu | Q1 | TQ |

Song song an toàn ngay: R8 · U3 · BE1 · D11a · ST0 · S6 · M8 · Q2 (sau hai PR cloze).

## Đã cân nhắc, không làm

- **pixelfx** (patch-gg, MIT, 06/12): không dùng cho D2/D3/D10/thưởng. Lý do: pixel art RPG lệch Lexkite Kit (một design system); chữ trong hiệu ứng là font bitmap Latin, không đủ 15 ngôn ngữ; lõi ~127 KB thô, vẽ CPU trên luồng chính, không có sẵn `prefers-reduced-motion`. Mở lại chỉ khi D4 chọn mini-game phong cách pixel: vendor ≤ 6 hiệu ứng không chữ, gói lười riêng, ghi công Hugo Duprez + Hollow Crown.
