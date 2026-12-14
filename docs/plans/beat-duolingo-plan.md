# Kế hoạch vượt Duolingo: cơ chế, phương pháp, giọng đọc, tốc độ, hệ thống nội dung (06/12/2026)

> TL;DR: Repo đã có gần đủ tính năng của Duolingo/Babbel/Busuu (chuỗi, đóng băng, nhắc, giải đấu, mini-game, FSRS, AI trên máy, 4 kỳ thi) nhưng 8 % người mới xong một bài và D7 là 16 %. Thứ thiếu là MỘT vòng ngày nối các phần đó lại, và một dây chuyền nội dung chạy từ nguồn tới live không cần người. Tài liệu này thêm 14 brief D0–D13 (vòng ngày–tuần, học dễ nhớ, giọng đọc, tốc độ, kiểm lỗi) và 6 brief P1–P6 (hệ thống nội dung). Không lặp [top1-master-plan](top1-master-plan.md): brief nào nâng cấp U*/M* thì ghi rõ.

Số nền (06/12): 270 tài khoản; D1 21 %, D7 16 %, D30 4 %; 8 % xong ≥1 bài lộ trình; chuỗi hiện tại = 0 ở 91,4 %; SCORE nội dung 92; audio ~64/100 ([audio-quality](../specs/audio-quality.md)); khung app 337/345 KB gz; Stitch 29/71 bề mặt đã port. Cột đối thủ là hành vi công khai tới giữa 2026, là ước lượng.

## 1. So sánh

| | Duolingo | Babbel | Busuu | LexKite hôm nay |
|---|---|---|---|---|
| Mạnh | Bài 3 phút, vào học trước hỏi sau; chuỗi + bạn bè + giải đấu; nhân vật có tính cách; nhắc học rất đều | Hội thoại thực dụng theo tình huống; giải thích ngữ pháp rõ, theo tiếng mẹ đẻ; ôn theo lịch | Lộ trình CEFR có mốc; người bản xứ sửa bài viết/nói; kế hoạch học theo mục tiêu | FSRS theo người; 4 kỳ thi; AI trên máy miễn phí; add-on tra từ; offline; không tim, không paywall |
| Yếu | Tim/năng lượng và quảng cáo chặn học; ít nói/viết tự do; giải thích "vì sao" mỏng; không luyện đề thi | Trả phí gần như toàn bộ; ít trò chơi; ít ngôn ngữ nguồn | Phần hay nhất nằm sau paywall; cộng đồng sửa bài chậm, không đều | Bài đầu dài; các phần hay nằm rải ở 76 route; giọng đọc chưa nhất quán; ít người nên giải đấu rỗng |
| Chỗ thắng được ở $0 | Không chặn học; nói + viết có phản hồi ngay trong bài lõi; luyện đúng đề thi | Giải thích theo tiếng mẹ đẻ, miễn phí, 15 ngôn ngữ | Phản hồi tức thì bằng AI trên máy thay vì chờ người | – |

Kết luận: không thắng bằng thêm tính năng. Thắng bằng (1) một phiên ngắn mỗi ngày có đủ ôn + mới + nói + viết, (2) lý do quay lại ngày mai nói bằng nội dung chứ không bằng tội lỗi, (3) mọi câu có âm, hình, câu ví dụ và "vì sao" bằng tiếng người học, (4) không bao giờ chặn học.

## 2. Luật riêng (thêm vào top1-master-plan §2)

1. Không cơ chế nào chặn học: không tim, không năng lượng, không khoá bài sau quảng cáo.
2. Thưởng gắn kết quả học ([game-system](../specs/game-system.md)); không đếm ngược giả, không lời nhắc gây tội lỗi, ≤1 nhắc/ngày.
3. Tính năng mới ra sau cờ, lên 100 % kèm kill switch; mỗi cờ có nhóm đối chứng 10 % trong 14 ngày đầu để đo D1/D7.
4. Byte trung tính: mã mới vào gói lười; dữ liệu vào `web/cpack`; khung app không tăng.
5. Mỗi brief ghi chỉ số chính trong ba số: D1, D7, phút học/ngày (trung vị người hoạt động). Đo bằng D0.

## 3. Brief cơ chế và phương pháp

Mô hình: H máy móc · S code/nội dung · O spec hoặc lỗi khó. Cổng `npm test`, `size-budget`, `i18n-qa --strict`, journey-e2e áp cho mọi brief; dưới đây chỉ ghi cổng riêng.

**D0 · Đo theo nhóm cờ** (S) — nền của mọi brief, làm cùng M6
- Mục tiêu: `funnel-digest` có D1, D7, phút/ngày, phiên/ngày theo: tuần đăng ký, nền tảng, ngôn ngữ, và từng cờ (bật/đối chứng).
- Công thức (ngày địa phương của người học, từ `game.days`): D*n* = số tài khoản có hoạt động học ở ngày đăng ký + *n* ÷ số tài khoản đăng ký ngày đó, tính trên tài khoản đã đủ *n* ngày tuổi; "hoạt động học" = ≥1 câu trả lời được chấm, không tính mở app. Phút/ngày = tổng thời gian giữa câu trả lời đầu và cuối của mỗi phiên, bỏ khoảng nghỉ >90 giây.
- Được đụng: `functions/api/_funnel.js`, `_retention.js`, `funnel-digest.js`, `web/js/app.js` chỉ hàm `habTrack` (thêm trường cờ).
- Cấm: PII, IP, lưu nội dung trả lời.
- Xong khi: bảng tuần có 3 chỉ số × nhóm cờ; test đơn vị cho công thức với múi giờ ±12.

**D1 · Phiên ngày 5 phút** (O spec, S code) — thay M1; spec [session-5min](../specs/session-5min.md)
- Mục tiêu: nút chính ở Hôm nay luôn mở một phiên ≤15 bước: ôn đến hạn ≤8 → từ mới ≤4 (âm–hình–câu) → 1 câu nói → 1 câu viết. Xong phiên = xong mục tiêu ngày.
- Chỉ số: xong ≥1 phiên trong ngày đầu 8 % → 40 %; D1 21 → 30 %.

**D2 · Kết phiên có lý do quay lại** (S) — nâng M2; ref Stitch `session-end`
- Mục tiêu: màn kết liệt kê việc đã xong (3 dòng), rồi "Ngày mai": tên tình huống + 3 từ sẽ gặp; xin quyền nhắc đúng lúc này (một lần, từ chối thì 7 ngày sau mới hỏi lại).
- Được đụng: `web/js/st/v2/lesson-complete.js`, `web/js/retention.js` (khối tóm tắt ngày), `web/js/remind.js` (chỉ điểm xin quyền).
- Cấm: nhắc >1/ngày; chữ gây tội lỗi; đổi lịch nhắc của người đã bật.
- Cổng: `reminders`, `notify-ux`, `lesson-complete`.
- Chỉ số: tỉ lệ đồng ý nhắc ≥40 %; D1 nhóm cờ so đối chứng +5 điểm.

**D3 · Chuỗi thân thiện** (S) — nâng M3
- Mục tiêu: (a) bật lớp `ret` (lịch tuần, mốc, rã băng) lên 100 % sau khi đo 14 ngày; (b) thêm "mục tiêu tuần 5/7": đạt 5 ngày trong tuần thì chuỗi tuần tăng, nghỉ 2 ngày không mất gì; (c) mất chuỗi: màn "chào lại" không hiện số đã mất, cho khôi phục bằng 2 phiên trong 48 giờ.
- Được đụng: `web/js/retention.js`, `web/js/streak-ui.js`, `web/js/game.js` (phần chuỗi), `functions/api/_streak.js`.
- Cấm: bán/đổi quảng cáo lấy chuỗi; đổi công thức `Core.Streak.active`.
- Cổng: `streak-tz`, `streak-ui`, `logic-invariants`.
- Chỉ số: "chuỗi hiện tại > 0" 8,6 % → 25 %; D7 16 → 22 %.

**D4 · Ôn bằng trò chơi** (S)
- Mục tiêu: mini-game (reflex, rtype, ghép cặp, ô chữ) lấy đúng thẻ đến hạn của người học và trả kết quả về FSRS; Hôm nay có lối "Ôn 3 phút bằng trò chơi" khi còn ≥6 thẻ đến hạn. Một ván = một nhiệm vụ ngày.
- Được đụng: `web/js/study-games.js`, `reflex.js`, `rtype.js`, `web/js/lesson/engine.js` chỉ hàm ghi kết quả (`result → FSRS`), `web/js/st/v2/today*.js` (một thẻ).
- Cấm: chấm FSRS "Good" cho câu đoán mò (trả lời <400 ms hoặc sau gợi ý = "Hard"); thêm trò mới.
- Cổng: `logic-invariants` (không thẻ nào mất, hạn không lùi), `lesson-perf`.
- Chỉ số: phút/ngày +20 %; tỉ lệ người ôn ≥1 thẻ/ngày.

**D5 · Lỗi sai quay lại đúng lúc** (S) — cùng M9
- Mục tiêu: mỗi câu sai vào sổ lỗi kèm loại lỗi; phiên ngày kế có ≤2 biến thể của lỗi đó (`mistake-variant.js`) với "vì sao" một dòng bằng tiếng người học; đúng 2 lần cách nhau ≥1 ngày thì lỗi đóng.
- Được đụng: `web/js/plan.js` (sổ lỗi), `mistake-variant.js`, `mistake-page.js`, `explain-card.js`, `web/js/explain/**`.
- Cấm: gọi `/api/ai` khi AI trên máy có sẵn; hiện >2 lỗi cũ mỗi phiên.
- Cổng: `mistakes`, `why-l1` (độ phủ chỉ tăng).
- Chỉ số: tỉ lệ lỗi được đóng trong 7 ngày; độ chính xác lần gặp lại.

**D6 · Thẻ từ âm–hình–câu** (S) — nâng U6; ref Stitch `word-intro`
- Mục tiêu: từ mới luôn hiện đủ: ảnh theo nghĩa, âm (tự phát một lần), IPA, nghĩa tiếng người học, một câu ví dụ có âm; bước cuối người học tự chọn/ghép một câu của mình và nó được lưu vào thẻ.
- Được đụng: `web/js/wordcard.js`, `web/js/lesson/ui.js` (bước intro), `web/js/vocab-img.js`.
- Cấm: hiện từ thiếu ảnh bằng ảnh sai nghĩa (thiếu thì dùng biểu tượng lớp từ); chữ trong ảnh.
- Cổng: `lesson-content`, `audio-coverage`, `vimg` đúng `word#pos`.
- Chỉ số: nhớ sau 1 ngày (tỉ lệ đúng lần ôn đầu) so đối chứng.

**D7 · Nói và viết có phản hồi ngay trong phiên** (O spec ngắn trong session-5min, S code) — theo [ai-speaking-first](../specs/ai-speaking-first.md)
- Mục tiêu: bước nói: nghe mẫu → nói → thấy từ đúng/sai theo từ + nghe lại mình ↔ mẫu; bước viết: gõ một câu dùng từ mới → câu đã sửa + vì sao một dòng. Cả hai bỏ qua được, không trừ điểm; micro bị từ chối thì đổi sang xếp câu.
- Được đụng: `web/js/speech-session.js`, `web/js/speak/**`, `web/js/fixer.js`, `web/js/ai-local.js` (chỉ gọi), `web/js/lesson/ui.js` (hai bước mới).
- Cấm: gửi âm thanh lên máy chủ; tải mô hình trong phiên đầu (chỉ tải khi rảnh, sau phiên 1).
- Cổng: `speech-session`, `mic-denied`, `ai-canary`, journey WebKit.
- Chỉ số: % phiên có ≥1 lượt nói; D7.

**D8 · Lộ trình theo mục tiêu và đề thi** (S) — nâng M5; ref Stitch `cambridge-hub`, `cambridge-paper`
- Mục tiêu: người học chọn đích (IELTS 6.5, B1 Preliminary, giao tiếp…) và ngày thi → Hôm nay hiện "còn N tuần, tuần này 3 việc"; mỗi 2 tuần một bài kiểm ngắn 10 phút theo đúng dạng đề; kết quả đổi 3 việc tuần sau. Kho đề Cambridge có màn riêng theo cấp.
- Được đụng: `web/js/goal.js`, `web/js/plan.js` (kế hoạch tuần), `web/js/cambridge.js`, `web/js/tests-hub.js`, `web/js/mock.js` + `placement.js` chỉ màn kết quả.
- Cấm: hứa điểm thi; khoá bài theo lịch.
- Cổng: `exam-format-check`, `cambridge`, `plan`.
- Chỉ số: % người có đích đặt ngày; D30 4 → 10 %.

**D9 · Bạn bè nhẹ, thi đua thật** (S) — [friends](../specs/friends.md) + M4, sau khi D0 có số
- Mục tiêu: kết bạn bằng link mời có sẵn; thấy "bạn đã học hôm nay"; chuỗi đôi; giải đấu chỉ hiện khi nhóm có ≥30 người thật, ngược lại là "kỷ lục tuần của bạn".
- Được đụng: `functions/api/league.js`, `challenge.js`, một bảng D1 `friend_edge`, `web/js/league.js`, tệp mới `web/js/friends.js` (gói lười).
- Cấm: chat, người chơi giả, thông báo mới ngoài 1 nhắc/ngày; vượt hạn mức D1 (`_d1guard`).
- Chỉ số: % người có ≥1 bạn; D7 của nhóm có bạn.

**D10 · Nhân vật có trí nhớ** (S nội dung, H dịch)
- Mục tiêu: Ama/Carlos nói một câu ngắn theo ngữ cảnh thật (quay lại sau 3 ngày, sai cùng lỗi lần hai, đạt mốc), tối đa 1 câu/màn, 60 câu gốc × 15 ngôn ngữ, có âm Kokoro đúng giọng nhân vật.
- Được đụng: `web/js/teacher-mood.js`, `teacher-bubble.js`, `web/cpack/teach/lines/**` (mới).
- Cấm: câu trách móc; che nội dung bài; tự phát âm khi người học tắt tiếng.
- Cổng: `teacher-pose-map`, `audio-coverage`, i18n.
- Chỉ số: phút/ngày; không làm giảm tốc độ bước (lesson-perf).

## 4. Brief giọng đọc, tốc độ, công nghệ, kiểm lỗi

**D11 · Giọng đọc một chuẩn** (S; H cho việc chạy lô) — 5 việc của audio-quality gom thành 3 PR
- a) Cổng trước khi xuất bản cho audio câu: ASR khớp chữ (như audio từ), độ to −16 LUFS ±1, không cắt đầu/đuôi, không im lặng >400 ms giữa câu; câu trượt render lại 64 kbps với hậu tố khoá mới.
- b) Bảng giọng duy nhất `content/audio/voices.json`: mỗi nhân vật một giọng, người dẫn một giọng; giọng máy dự phòng chọn đúng nam/nữ; test CI.
- c) Phát bền: mở khoá âm thanh ở chạm đầu (iOS), tải trước âm của bước kế, đệm CDN bất biến theo khoá nội dung.
- Được đụng: `scripts/sentence-audio/**`, `scripts/test/audio-*.mjs`, `web/js/audio.js`, `audio-offline.js`.
- Cấm: nới ngưỡng ASR; dịch vụ trả phí; đổi giọng giữa một bài.
- Chỉ số: điểm audio 64 → 85; lỗi phát (`play` rơi về giọng máy) <1 % lượt.

**D12 · Nhẹ và mượt có ngân sách** (S) — cùng R7 và B3
- Ngân sách cứng: khung ≤345 KB gz (không đổi), LCP màn sâu ≤2,5 s p75 di động, INP ≤200 ms, bước bài học phản hồi ≤100 ms, không tác vụ dài >200 ms khi chuyển bước.
- Việc: tải trước gói của bước kế trong lúc người học đang trả lời (`App.lazy` theo hàng đợi rảnh); mô hình WASM/WebGPU (whisper-tiny, Kokoro-js, wav2vec2) chỉ tải khi rảnh sau phiên 1, từ một host, có kiểm băm; ảnh/âm qua CDN miễn phí.
- Được đụng: `web/js/bundles.js`, `web/js/app.js` chỉ `App.lazy`/`App.need`, `web/js/klocal.js`, `ai-local.js`.
- Cổng: `size-budget`, `lesson-perf`, `scroll-perf`, Mobile QA (đo trung vị theo R4).
- Chỉ số: INP p75; tỉ lệ rời bài giữa chừng.

**D13 · Chạy không cần mạng** (S)
- Mục tiêu: phiên hôm nay và phiên ngày mai (dữ liệu + âm + ảnh, ≤6 MB) tự tải về khi có Wi-Fi; học ngoại tuyến đủ một phiên, kết quả đồng bộ khi có mạng lại.
- Được đụng: `web/sw.js`, `web/js/audio-offline.js`, `web/js/sync.js` chỉ hàng đợi gửi lại.
- Cấm: tải trước khi dùng dữ liệu di động có bật tiết kiệm; vượt hạn mức bộ nhớ (`storage` test).
- Cổng: `offline`, `sync-cross-client`, journey WebKit ngoại tuyến.
- Chỉ số: % phiên xong khi ngoại tuyến; lỗi đồng bộ = 0.

Tìm kiếm AI (GEO) đã có ở S8 của top1-master-plan; không lặp ở đây.

**Cổng lỗi tiềm ẩn** (S, một PR mỗi dòng, vùng `scripts/test/**`; không brief nào nới cổng cũ)

| Vùng | Cổng thêm | Đỏ khi |
|---|---|---|
| Nội dung | `lesson-content` mở rộng: mọi mục trong phiên ngày có nghĩa tiếng người học, âm, câu ví dụ; đáp án duy nhất | thiếu một thành phần ở bất kỳ ngôn ngữ nào trong 15 |
| Âm thanh | D11a + kiểm 100 % tệp được bài tham chiếu tồn tại trên CDN (HEAD theo lô, đệm theo khoá) | tệp thiếu, sai độ to, ASR lệch |
| SRS | kiểm thuộc tính (1.000 chuỗi trả lời ngẫu nhiên có hạt giống): không thẻ mất, hạn không lùi, cùng đầu vào cùng kết quả ở web/native | vi phạm bất biến |
| Đồng bộ | gộp hai máy theo mọi thứ tự cho cùng trạng thái (giao hoán, luỹ đẳng) trên 500 ca sinh ngẫu nhiên; gói cũ đọc được | lệch trạng thái |
| Sau deploy | hành trình "người học một ngày" trên bản live, 15 ngôn ngữ: mở → phiên → kết → mở lại | bước nào hỏng hoặc >2× thời gian nền |

## 5. Hệ thống nội dung: một lệnh từ nguồn tới live

Đã có: [CONTENT-FACTORY](../CONTENT-FACTORY.md) (luật → sinh → 2 giám khảo khác họ → soát 5 % → PR bot → `content-score --bump`), `scripts/target/gen.mjs` cho ngôn ngữ đích, `build-lexicon`, xưởng ảnh từ, Kokoro trên CI, `gen-sync` sau merge, post-deploy-check. Chỗ đứt:

| Khâu | Hiện trạng | Gốc |
|---|---|---|
| Loại nội dung trong xưởng | 2 kind chạy (functions, mcq); roleplay, cuộc gọi, tình huống, gold, drill, bài C1/C2 chưa bật | xưởng chưa sinh âm trong luồng; cổng `audio-coverage` chặn lô thiếu âm |
| Ngôn ngữ đích | de/zh/fi 0,3 %; ngang tiếng Anh 44,4 % | hạn mức mô hình miễn phí; xem `fable-3-nghen-0612.md` C1–C5 |
| Kho từ | 10.687/13.000; 8,3 từ/ngày | thiếu nguồn nghĩa + câu có giấy phép; 25.634 mục chờ, 0 đạt |
| Ảnh từ | 9.493/13.000 | xưởng ảnh chạy riêng, không gắn với lô từ mới |
| Đề thi | theo SCORE 100 %; Cambridge cần đối chiếu số đề từng cấp với đích 10 | viết tay từng lô |
| Vòng phản hồi | báo lỗi của người học và tỉ lệ đúng/sai từng câu không quay lại xưởng | không có số theo câu |

**P1 · Âm trong luồng xưởng** (S): `scripts/factory/lib.mjs` gọi bước Kokoro + cổng D11a cho mỗi lô trước `merge.mjs`; lô thiếu âm không ra PR. Được đụng: `scripts/factory/**`, `scripts/sentence-audio/corpus.mjs`, `content-factory.yml` (sửa, không thêm workflow). Xong khi: lô đêm ra PR có đủ âm, `audio-coverage` xanh không cần ngoại lệ.

**P2 · Bật các kind còn lại** (S viết `KIND`, H chạy và theo dõi lô): roleplay → tình huống → cuộc gọi → drill tự luận → gold, mỗi kind một PR theo hợp đồng `KINDS`, có pilot 25 mẫu khó cố định ([QUALITY-PIPELINE](../QUALITY-PIPELINE.md)). Sau P1. Xong khi: SCORE các mảng tương ứng tăng mà không có PR viết tay.

**P3 · Đề thi là một kind** (O spec + mẫu chuẩn, S code): đề Cambridge/IELTS/TOEIC sinh theo `content/exams/spec/*.json`, qua `exam-format-check` + 2 giám khảo + soát 10 %; nghe sinh âm bằng P1. Cấm chép đề thật. Xong khi: mỗi cấp Cambridge đủ 10 đề đạt cổng.

**P4 · Kho từ + ảnh một dây** (S): lô từ mới đạt cổng tự vào hàng ảnh (`vocab-img`) và hàng âm; từ chỉ "live" khi đủ nghĩa, câu, âm, ảnh hoặc biểu tượng lớp từ. Nguồn nghĩa/câu: chỉ nguồn có giấy phép đã ghi trong sổ nguồn; không hạ cổng. Xong khi: không còn từ live thiếu ảnh/âm; tốc độ ≥40 từ/ngày hoặc báo rõ trần của nguồn.

**P5 · Một lệnh** (H): `npm run content:ship -- --area <mảng> [--kind k] [--max n]` = dispatch `content-factory.yml` với tham số, in link lượt chạy và PR bot; `docs/CONTENT-PIPELINE.md` rút còn một trang trỏ về lệnh này. Không thêm workflow.

**P6 · Vòng phản hồi theo câu** (O spec, S code): đếm ẩn danh đúng/sai/bỏ qua/báo lỗi theo mã câu (gộp theo ngày, không theo người) qua `functions/api/hit.js`; mỗi tuần `scripts/factory/` nhận danh sách câu có tỉ lệ đúng <25 % hoặc >97 % sau ≥50 lượt, hoặc ≥3 báo lỗi → đưa vào hàng soát/sinh lại. Cấm lưu câu trả lời tự do. Xong khi: báo cáo tuần có 20 câu tệ nhất và lô sửa tự mở PR.

## 6. Bản đồ vùng tệp và thứ tự

≤2 PR mở mỗi vùng; cùng vùng chạy tuần tự. Không brief nào ở đây đụng `extension/**` (E*), `scripts/ci/**` (R*), trang SEO tĩnh (S*).

| Vùng | Tệp chính | Thứ tự trong vùng |
|---|---|---|
| ĐO | `functions/api/_funnel.js`, `_retention.js`, `funnel-digest.js` | #3453 → D0 (cùng M6) → P6 |
| BÀI HỌC | `web/js/lesson/**`, `study.js`, `st/v2/lesson-*` | U1 (#3458) → U2 → D1 → D6 → D7 |
| GIỮ CHÂN | `retention.js`, `remind.js`, `streak-ui.js`, `game.js` | D2 → D3 → D10 |
| ÔN + LỖI | `study-games.js`, `reflex.js`, `rtype.js`, `plan.js` (sổ lỗi), `mistake-*` | D4 → D5 |
| MỤC TIÊU + THI | `goal.js`, `plan.js` (kế hoạch tuần), `cambridge.js`, `tests-hub.js` | D8 (sau D5 vì cùng `plan.js`) |
| XÃ HỘI | `league.js`, `friends.js`, `functions/api/league.js` | D9 |
| ÂM | `scripts/sentence-audio/**`, `web/js/audio*.js` | D11a → D11b → D11c → P1 |
| KHUNG | `app.js` (`App.lazy`), `bundles.js`, `sw.js`, `sync.js` | R7/B3 → D12 → D13 |
| XƯỞNG | `scripts/factory/**`, `content/**` | P1 → P2 → P3; P4, P5 song song |
| CỔNG | `scripts/test/**` (tệp mới) | song song, mỗi cổng một PR |

Đợt 1 (tới 20/12): D0, D1 spec, D2, D11a, P1, P5, cổng SRS + đồng bộ. Đợt 2 (tới 17/01): D1 code, D3, D4, D6, D11b–c, P2, P6. Đợt 3 (tới 06/03): D5, D7, D8, D9, D10, D12, D13, P3, P4.

## 7. Xếp theo tác động ÷ chi phí

| # | Brief | Chỉ số chính | Kỳ vọng | Công (phiên S) |
|---|---|---|---|---|
| 1 | D1 phiên ngày | xong phiên ngày đầu | 8 → 40 % | 3 |
| 2 | D2 kết phiên | D1 | +5 điểm | 1 |
| 3 | D0 đo | – | mở khoá mọi phép đo | 1 |
| 4 | D3 chuỗi thân thiện | D7 | 16 → 22 % | 2 |
| 5 | D11 giọng đọc | điểm audio | 64 → 85 | 3 |
| 6 | P1 + P2 xưởng đủ kind | nội dung/tuần không viết tay | ×3 | 4 |
| 7 | D4 ôn bằng trò chơi | phút/ngày | +20 % | 2 |
| 8 | D6 thẻ âm–hình–câu | đúng ở lần ôn đầu | +10 điểm | 2 |
| 9 | D5 lỗi quay lại | lỗi đóng trong 7 ngày | ≥50 % | 2 |
| 10 | D7 nói + viết trong phiên | D7 | +3 điểm | 3 |
| 11 | D8 mục tiêu + đề thi | D30 | 4 → 10 % | 3 |
| 12 | P6 phản hồi theo câu | câu tệ được sửa/tuần | ≥20 | 2 |
| 13 | D13 ngoại tuyến | phiên xong ngoại tuyến | có số | 2 |
| 14 | D12 nhẹ/mượt | INP p75 | ≤200 ms | 2 |
| 15 | D9 bạn bè | D7 nhóm có bạn | có số | 3 |
| 16 | D10 nhân vật | phút/ngày | nhỏ | 1 S + 1 H |

Kỳ vọng là giả thuyết để kiểm bằng nhóm đối chứng, không phải cam kết.

## 8. Rủi ro

1. **Thêm cơ chế trước khi sửa phiên đầu.** D2–D10 không có tác dụng nếu 92 % người mới vẫn rời trước khi xong một phiên. U1 → D1 phải live trước.
2. **270 tài khoản không đủ để đo.** Khác biệt 5 điểm D1 cần khoảng 1.500 người mỗi nhóm; cho tới lúc đó đọc xu hướng 14 ngày và giữ kill switch, không kết luận sớm. Tăng người dùng là việc của S* và video.
3. **Xưởng nội dung tăng sản lượng làm tăng byte và hạn mức.** Mọi kind mới ghi vào `web/cpack`; lô tự dừng khi sản lượng hoặc tỉ lệ đạt tụt (QUALITY-PIPELINE).
