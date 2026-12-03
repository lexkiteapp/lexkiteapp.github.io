# Spec: Khóa học tiếng Bồ Đào Nha Brazil (tl `pt`) cho 14 ngôn ngữ giao diện

> TL;DR: Dạy tiếng Bồ Đào Nha (pt-BR) A1→C2 bằng ĐÚNG engine `Target`/`tl` của es/fr (`spanish-course.md`, `french-course.md`): thêm một dòng vào mỗi bảng (`TLP` drill-lib, `EXT` exam-es-lib, `SPEC` exam-es-check, `TL_RULES.pt`, `TLX` px-lib) + dữ liệu, không nhánh `if (tl)`.
> Đọc khi: đụng `content/target/pt/`, `content/exams/pt/`, `web/packs/tl/pt/`. Mọi điểm không nêu ở đây = theo `spanish-course.md`.

## 1. Mục tiêu
Người dùng giao diện vi, en, es, fr, de, id, th, zh, ja, ko, hi, ar, ru, tr học tiếng Bồ Đào Nha Brazil: từ vựng ≥ 3.000 lemma (Đích pt ≥ 95), ngữ pháp ≥ 170 điểm có giải thích 15 ngôn ngữ + 510 câu luyện cloze, phát âm 8 chủ đề, lộ trình ngày, gọi AI, đề luyện định dạng.

## 2. Khác với es/fr
- **Chuẩn ngôn ngữ**: pt-BR (você, a gente; pt-PT/tu chỉ ở ghi chú). `BAN` của đề chặn dạng pt-PT.
- **Ngữ pháp riêng**: mũi hoá (ã, õ, -m), e/o mở–đóng, lh/nh, r–rr, t/d trước i, l cuối âm tiết = /w/, nhân xưng *você/a gente*, ngôi ba số ít cho "tu", infinitivo pessoal, subjuntivo, mesóclise (chỉ nhận biết), voz passiva sintética.
- **Thi thử (W5)**: định dạng **Celpe-Bras** (tự soạn) + đề A1–C2 tự soạn; nhãn "Luyện theo định dạng, không phải đề chính thức, không liên kết Celpe-Bras/INEP/CAPES/CAPLE"; spec số lượng để `null` tới khi có nguồn chính thức; câu nghe/điền từ lấy từ Tatoeba (`por`, CC BY 2.0 FR, ghi công `content/exams/pt/CREDITS.md`).
- **Gói ra ngoài cpack** (ngân sách byte): `web/packs/tl/pt/drill/` (như ja); px/exam theo bảng `out`.

## 3. Nguồn & giấy phép
Tần suất FrequencyWords `pt_br` (CC BY-SA, chỉ thứ hạng); Wiktionary/kaikki (đối chiếu, không ship); IPA espeak-ng `pt-br` (bảng `ipa` trong `pron.json` soạn tay, CI đối chiếu `tl_ipa_fill.py --pron`); câu ví dụ tự soạn qua ai-pool; LanguageTool `pt-BR` trên CI.

## 4. Đợt (mỗi đợt một PR)
| Đợt | Nội dung | Trạng thái |
|---|---|---|
| W0 | Engine: dòng `pt` ở các bảng | xong |
| W1 | Từ vựng ≥ 3.000 (lô `target-content.yml`, cổng AI + Wiktionary + IPA) | đã đủ chuẩn, còn lô bổ sung |
| W2 | Ngữ pháp: kho 170 điểm, `gx/` 15 ngôn ngữ, gói luyện 510 câu | xong (#2797, #2806) |
| W3 | Phát âm: `pron.json` + `px/` 15 ngôn ngữ (#2819) + bảng IPA, gói `web/packs/tl/pt/px*` | IPA + gói: #2828 |
| W4 | Lộ trình ngày (`path-ui.json`, #2818), gọi AI | path-ui xong; gọi AI bổ sung |
| W5 | Đề luyện định dạng Celpe-Bras + A1–C2, nguồn Tatoeba | engine #2796; nguồn 6 cấp #2827 |
| W6 | Add-on nhận câu pt (không quyền mới) | chưa |
| W7 | Bật `ready:true` ở `web/js/target.js`, giao diện web (`exam-ui.js` TX.pt, `App.ptX`) | lộ trình ngày `ptd` + cuộc gọi + Target (cờ `pt_course`/`pt_course_pct`/`pt_kill`, mặc định TẮT; `pt_pilot` không còn mở khóa); bật cờ: chờ |

## 5. Rủi ro
Giọng pt-BR duy nhất (Kokoro `pf_dora`) – kiểm trước khi bật; ngân sách byte web/js, web/cpack gần đầy → gói pt đi `web/packs`; chép đề Celpe-Bras thật bị cấm (chỉ định dạng, tự soạn).
