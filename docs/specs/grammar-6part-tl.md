# Spec: Bài ngữ pháp 6 phần cho ngôn ngữ đích (ko, ja trước)

> TL;DR: Mỗi điểm ngữ pháp tl có đủ 6 phần như kho en: giải thích ≥ 400 ký tự · công thức · ≥ 2 lỗi hay gặp · ≥ 2 ví dụ · "vì sao sai" cho từng phương án nhiễu · ≥ 8 bài tập nhiều dạng. Trường mới thêm vào tệp sẵn có (tương thích ngược), cổng `grammar-6part.mjs --tl <tl>` kiểm điểm đã chuyển, đếm điểm chưa chuyển. Lô 10 điểm/tl/PR. Không đụng UI.

Trạng thái: **đã duyệt bởi coordinator 6/12 theo GAP-JA-KO thứ tự lấp 3** (CLAUDE.md #8: spec 1 trang). Nguồn đo: [GAP-JA-KO](../GAP-JA-KO.md) §8 (2a–2d), [TARGET-PARITY](../TARGET-PARITY.md) §1.

## Chuẩn en (đối chiếu)
- `web/js/grammar/*`: khối `formula`, `mistake` (wrong/right/why), `tip`, ví dụ `ex`; trắc nghiệm `quiz[].explain`; tự luận `drills[].t` = 7 dạng: fill · verb · form · rewrite · combine · error · own.
- `scripts/content-qa/learnability.mjs` (chỉ đọc kho en): e = ví dụ ≥ 3 + cặp ✗/✓ ≥ 2; g = "vì sao" cụ thể (`specific()`, ≥ 25 ký tự); j = đầu ra tự viết.
- `scripts/content-score.mjs` `parity:<tl>`: "giải thích sâu" = `gx/en.json` x ≥ 400 ký tự (PSTD 230).

## Dữ liệu (chỉ thêm trường; điểm cũ không đổi)
| Phần | Nơi | Trường |
|---|---|---|
| (1) giải thích | `content/target/<tl>/gx/<lang>.json` | `x` có sẵn; en ≥ 400 ký tự, mọi ngôn ngữ ≤ 600 (luật drill-pack/ja-gx-check); ví dụ tl trong "…" giữ nguyên ở 15 ngôn ngữ |
| (2) công thức | `grammar-inventory.json` điểm | `formula`: chuỗi ký hiệu + chữ tl (N, V, 받침○/×, ます形…), không dịch |
| (3) lỗi hay gặp | inventory + gx | `mistakes: [{wrong, right}]` (≥ 2, câu tl; `right` qua lint `TL_RULES`) + `gx/<lang>.json` `mw: [why…]` cùng thứ tự, 15 ngôn ngữ |
| (4) ví dụ | inventory | `examples: [{s, en}]` ≥ 2 (dùng lại ví dụ trong `x`; bản dịch en như `example_en`/cloze `en`) |
| (5) vì sao sai | gx | `ow: {"<phương án>": why}` — mỗi chuỗi phương án nhiễu của mọi câu điền từ của điểm (`drills.json` cloze `o` trừ `a`), 15 ngôn ngữ; không khoá thừa |
| (6) bài tập | `drills.json` | đếm câu + dạng; máy bài tập tl hiện chỉ có `cloze` (drill-pack `g`) |

Vì sao gx chứ không `content/i18n/en-src`: lời giải thích ngữ pháp tl đã có quy ước một tệp/ngôn ngữ ở `gx/` (drill-pack đóng gói `t`,`x`; trường mới không vào gói → web/js +0).
Trường mới chỉ là dữ liệu; gói `web/packs/tl/<tl>` chỉ đổi khi `x` đổi (dựng lại bằng `drill-pack.mjs --tl ja`; ko chưa có gói).

## Cổng `scripts/content-qa/grammar-6part.mjs --tl ko|ja`
- Điểm KHÔNG có trường mới nào → "chưa chuyển": đếm vào báo cáo, không đỏ.
- Điểm có BẤT KỲ trường mới (`formula`/`mistakes`/`examples`/`mw`/`ow`) → phải đạt đủ (1)–(5): thiếu phần, thiếu ngôn ngữ, chưa dịch (trùng en), lẫn tiếng Việt, en "vì sao" < 25 ký tự, `ow` thiếu/thừa phương án, x > 600 → đỏ.
- (6) ≥ 8 bài + ≥ 7 dạng: CHỈ BÁO CÁO (`reports/grammar-6part-<tl>.json` `exercises.met`), không làm giả bằng cloze trùng dạng.
- Test hồi quy `scripts/test/grammar-6part.mjs` (kiểu `lkf.mjs`); `suite.txt` + `content/qa/sources.json` như `lkf-check --tl`.
- `parity:<tl>`: thêm dòng "bài ngữ pháp đủ 6 phần" trọng số 0 (chỉ hiện, không đổi điểm/sàn) đọc từ báo cáo; đổi trọng số khi phủ ≥ 50 % (PR riêng, chỉ cộng).

## Khoảng trống đã ghi (không làm giả)
- Dạng bài tl còn thiếu so với en: verb (chia), form, rewrite, combine, error (bắt lỗi), own (tự đặt câu) + trắc nghiệm có `explain` → cần engine bài tập tl (lô 4 dùng lại engine en). Tới lúc đó (6) = báo cáo.
- `learnability.mjs` chưa chấm kho tl: nối khi có route bài tl (lô 4).

## Lộ trình
Lô 10 điểm/tl/PR (A1 → A2 → B1…, ưu tiên điểm dạy nhiều, đã có cloze), ≤ 400 KB/PR; mỗi lô: soạn tl tự nhiên, 15 ngôn ngữ, tự soát, cổng xanh. Lô 0 (PR này): ko 10 + ja 10 điểm A1.
- ko lô 0: copula-ida, topic-eun-neun, subject-i-ga, object-eul-reul, place-e, place-eseo, exist-itda-eopda, negation-an, want-go-sipda, hada-haeyo (place-e #1: phương án 에서 → 도 vì "서울에서 살아요" cũng đúng).
- ja lô 0: desu-identity, wa-topic, ga-subject, wo-object, ni-destination, de-place, mo-also, mashita-past, tai-want, aru-iru.
