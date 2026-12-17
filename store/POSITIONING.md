# Định vị cửa hàng (17/12/2026): "Học tiếng Anh" = Từ vựng · Luyện thi · Nói

> TL;DR: Lexkite không còn chỉ là "app từ vựng". Câu định vị và 3 trụ dưới đây là nguồn cho tên, phụ đề, mô tả và ảnh chụp App Store / Google Play (en + vi). Chỉ nói thứ có thật trong `web/js`; không hứa quá. Chưa tự tải lên store.

## Câu định vị (1 câu)
- en: **Learn English with words, exam practice and speaking calls – 100% free, no login.**
- vi: **Học tiếng Anh bằng từ vựng, luyện thi và luyện nói – miễn phí 100%, không cần đăng nhập.**

## 3 trụ (mỗi trụ ↔ 1–2 ảnh store)
| Trụ | Nói được (có thật) | Màn (route) |
|---|---|---|
| Từ vựng | 6.800+ từ IPA + âm thanh, nhiều từ có ảnh, FSRS, lộ trình ngày, bài học ngắn | `home`, `vocab`, `lesson` |
| Luyện thi | IELTS (4 kỹ năng, band), TOEIC (10–990), TOEFL iBT từng phần, Cambridge A2 Key–C2 Proficiency (đề tự soạn đúng định dạng), giải thích + lịch sử điểm | `tests` |
| Nói | Gọi luyện nói với giáo viên AI Emma/James (hỏi → nói thành tiếng → sửa lỗi + độ trôi chảy), phát âm bằng micro (nhịp câu, dạng yếu, cặp âm), nhập vai | `call`, `pron`; chuỗi/XP: `streak` |

## Không hứa / phải ghi rõ
- Emma và James là **hình minh hoạ do AI tạo**, không phải người thật (ghi ngay trong mô tả).
- Ngôn ngữ đích: chỉ nói "khoá thử (beta) Tây Ban Nha, Pháp, Bồ Đào Nha". Nhật, Hàn chưa mở (`docs/TARGET-PARITY.md`) → không nêu.
- Không "tốt nhất/số 1", không giá trong tên/phụ đề, không tên app khác, IELTS/TOEIC/TOEFL không đặt trong tên/phụ đề/từ khoá Apple (2.3.7); giữ dòng không liên kết với British Council, IDP, Cambridge, ETS.
- AI và tra từ mới cần mạng; còn lại học được offline.
- Logo/icon giữ nguyên.

## Thay đổi
- Tên: `Lexkite: Learn English` / `Lexkite: Học tiếng Anh`; phụ đề: `Vocabulary, exams, speaking` / `Từ vựng, luyện thi, luyện nói`. Từ khoá chính đổi sang "learn english" / "học tiếng anh" (chưa đo lại thứ hạng; theo dõi sau 2 tuần bằng `store-reviews`/Play Console).
- Mô tả dài, mô tả ngắn, promo: viết lại theo 3 trụ (`store/metadata/en-US.json`, `vi.json`; 13 ngôn ngữ còn lại giữ nội dung cũ tới khi dịch theo `docs/I18N-PIPELINE.md`).
- Ảnh: 7 khung × (Play 1080×1920, iPhone 6.9", iPad 13") + feature graphic 1024×500, en + vi, từ app thật qua `store-shots.yml` (`scripts/lib/app-shots-copy.mjs`). Thứ tự: Hôm nay · Từ vựng · Bài học · Luyện thi · Gọi Emma/James · Phát âm · Tiến bộ.
- Gate: `store-metadata --check`, `asc-upload --check`; upload qua CI submit khi coordinator duyệt (iOS chờ chuyển Apple org).
