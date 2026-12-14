# Spec (1 trang): Màn bài Hangul cho khóa ko (W1a)

> TL;DR: 3 màn trong một bundle lười `kohangul` (bảng jamo + bài · ghép khối âm tiết · bàn phím 2 hàng + cặp dễ lẫn), dữ liệu `hangul.json` có sẵn, nét 40 jamo tự soạn, âm thanh Supertonic trên CI, 4 lô ≤ 2 PR mở; cần owner duyệt ảnh Stitch trước khi gộp.

Duyệt trước khi code (CLAUDE.md #8: ≥3 màn). Liên quan: `korean-course.md` §2/§4 (W1a, W7), `korean-ui-shell.md`, `docs/DESIGN-SYSTEM.md` §5d. Mẫu đối chiếu: bài kana ja (`web/packs/tl/ja/kana-ui.js`, bundle `jakana`).

## 1. Vấn đề
ko `ready:false`; người học chưa biết chữ Hangul không vào được bài nào. ja có màn kana (nét, nghe, chấm), ko chưa có màn nào. Dữ liệu bài đã có: `content/target/ko/hangul.json` (19 phụ âm, 21 nguyên âm, 8 bài `units`, 9 cặp dễ lẫn), phát âm/RR/IPA sinh bằng `ko-hangul.mjs` (test ép khớp).

## 2. Ba màn (một bundle lười `kohangul`, chỉ tải khi tl = ko)
| # | Màn | Làm gì | Dữ liệu |
|---|---|---|---|
| 1 | **Bảng jamo + bài** | Lưới 14 phụ âm cơ bản + 10 nguyên âm → mở rộng 5 căng + 11 ghép; chạm 1 ô: tên (기역), RR đầu/cuối, IPA, nghe giọng Ama/Carlos, nét viết (hoạt hình). 8 bài theo thứ tự dạy (`units`), mỗi bài 6–10 chữ + từ đọc thật. | `hangul.json`; nét 40 jamo: **tự soạn** (SVG path, không lấy KanjiVG – không dùng cho Hangul) |
| 2 | **Ghép khối âm tiết** | Kéo/chạm đầu + vần (+ 받침) → hiện khối 한; hướng nguyên âm (dọc: phụ âm bên trái; ngang: phụ âm bên trên; ghép); 7 âm cuối đại diện; chấm đúng/sai + giải thích 1 dòng. Chế độ "đọc to": nghe → chọn chữ. | `ko-hangul.mjs` split/join/pron chạy trong trình duyệt (bản chép W1, đã có test) |
| 3 | **Gõ bàn phím 2 hàng + cặp dễ lẫn** | Bàn phím 두벌식 trên màn (jamo → compose), gõ từ đọc thật, chấm `same()` (nhận sai 띄어쓰기 kèm nhắc). Nghe phân biệt 9 cặp (ㄱ/ㅋ/ㄲ, ㅓ/ㅗ …); ㅐ/ㅔ chỉ dạy chính tả (đồng âm ở Seoul trẻ) – không chấm nghe. | `confusable` + âm thanh min-pair (CI) |

Luồng: Welcome ko → bài 1 → … → bài 8 (cổng tốt nghiệp: 80 % màn 2+3) → mở khóa lộ trình ngày (`dy`). Người đã biết Hangul: nút "Tôi biết Hangul" → bài kiểm 12 chữ, ≥ 11 đúng thì bỏ qua.

## 3. Phi chức năng
- **Dung lượng**: dữ liệu nét + UI vào `web/packs/tl/ko/` (ngoài `web/js`, lười); `size-budget` phải xanh (`web/js` còn ~33 KB: bundle mới ≤ 6 KB gz đăng ký ở `bundles.js`, phần còn lại ở packs).
- **Âm thanh**: Supertonic F1 (Ama)/M1 (Carlos) đã chốt; clip jamo/âm tiết/cặp sinh trên CI (`word-audio-tl`), không chạy trên Mac; ghi nhãn giấy phép Open RAIL-M.
- **Phông**: Noto Sans KR (OFL), lười, chỉ tl = ko.
- **i18n**: mọi chuỗi UI dịch đủ 15 ngôn ngữ (`docs/I18N-PIPELINE.md`); tên jamo/RR giữ nguyên chữ Hàn.
- **Thiết kế**: Stitch "Lexkite Kit" + một khung app; **ảnh màn cần owner duyệt trước khi gộp** (CLAUDE.md #6). Khoảng chạm ≥ 44 px, hỗ trợ tối/sáng, giảm chuyển động tắt hoạt hình nét.
- **Cờ**: sau `ko_course` (+ `ko_kill`); không đổi `ready` cho tới W7.

## 4. Cổng QC (CI, không nới ngưỡng)
`ko-hangul` test (pron/RR/IPA khớp) · test mới `ko-hangul-ui` (ghép 11.172 âm tiết split→join khớp; 두벌식 compose 200 từ mẫu; `same()` các ca spacing/NFD) · nét: mỗi jamo có path hợp lệ, bbox trong khung · âm thanh: ASR đạt như `tl-sample` (≥ 80 %) · size-budget · i18n 15 ngôn ngữ · a11y (tên nút, thứ tự tab).

## 5. Lô (≤ 2 PR mở, mỗi PR một vùng)
1. **Nét 40 jamo** (dữ liệu tự soạn + test hình học) – Opus soạn path, Sonnet kiểm bbox.
2. **Bundle `kohangul` + màn 1** (bảng + bài, chưa có nét hoạt hình nếu lô 1 chưa xong) + dịch UI ×15.
3. **Màn 2** (ghép khối) + **màn 3** (bàn phím/cặp lẫn) + âm thanh CI.
4. Ảnh Stitch → owner duyệt → chỉnh → gộp; bật cờ ở W7.

## 6. Ngoài phạm vi
Kiểu viết tay nhận diện nét; học qua video; khóa ko cho người học giao diện ko.
