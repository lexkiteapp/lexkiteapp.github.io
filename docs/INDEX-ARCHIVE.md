# docs/ – INDEX (phần lưu trữ & thư mục con)

> TL;DR: Nửa sau của mục lục `docs/INDEX.md`, chuyển nguyên văn sang đây để INDEX.md không vượt ngân sách 45 KB: con trỏ tài liệu đã chuyển, thư mục con, kho `docs/archive/`. Mỗi tài liệu vẫn có đúng một dòng (ở INDEX.md hoặc ở đây); `docs-budget` kiểm cả hai file. Thêm doc mới ở thư mục con hoặc archive = thêm dòng vào file này.

## Con trỏ tới tài liệu đã chuyển (stub trong docs/)
- [CINE-SCENE-STANDARD.md](CINE-SCENE-STANDARD.md) — Con trỏ → VIDEO.md (toàn văn cũ ở archive/); đọc khi: cần biết nó đã chuyển đi đâu
- [KLING-PLAN.md](KLING-PLAN.md) — Con trỏ → VIDEO.md (toàn văn cũ ở archive/); đọc khi: cần biết nó đã chuyển đi đâu
- [LISTENING-CHANNEL-PLAN.md](LISTENING-CHANNEL-PLAN.md) — Con trỏ → VIDEO.md (toàn văn cũ ở archive/); đọc khi: cần biết nó đã chuyển đi đâu
- [VIDEO-CONTENT-PLAN.md](VIDEO-CONTENT-PLAN.md) — Con trỏ → VIDEO.md (toàn văn cũ ở archive/); đọc khi: cần biết nó đã chuyển đi đâu
- [VIDEO-PIPELINE.md](VIDEO-PIPELINE.md) — Con trỏ → VIDEO.md (toàn văn cũ ở archive/); đọc khi: cần biết nó đã chuyển đi đâu
- [VIDEO-SYSTEM-PLAN.md](VIDEO-SYSTEM-PLAN.md) — Con trỏ → VIDEO.md (toàn văn cũ ở archive/); đọc khi: cần biết nó đã chuyển đi đâu

## Thư mục con
- [BOARD-ARCHIVE.md](agents/BOARD-ARCHIVE.md) — Lưu trữ BOARD: thẻ đã xong, thread đã đóng, toàn văn thẻ đã rút gọn (nguyên văn, chỉ để tra); đọc khi: tra thẻ cũ
- [BOARD.md](agents/BOARD.md) — Bảng giao việc Claude ⇄ Antigravity: TODO → ĐANG LÀM → CHỜ DUYỆT → ĐÃ XONG, mục HỎI CLAUDE. Thẻ đã xong ở BOARD-ARCHIVE.md; đọc khi: MỖI vòng lặp
- [DUO-GAP.md](agents/DUO-GAP.md) — Bảng khoảng trống UX bài học kiểu Duolingo (21/10): chỉ học mẫu tương tác, không chép tài sản/chữ; đọc khi: làm UX bài học
- [dictionary-quality-2026-10.md](audits/dictionary-quality-2026-10.md) — Audit chất lượng từ điển 10/2026; đọc khi: tra chất lượng từ điển
- [exams-2026-10.md](audits/exams-2026-10.md) — Audit đề thi 10/2026; đọc khi: tra chất lượng đề thi
- [exams-2026-11.md](audits/exams-2026-11.md) — Kiểm kê kho đề thi 13/11 + kế hoạch ưu tiên (Cambridge, GT, TOEIC S&W tranh, giữ chân); đọc khi: chọn đợt đề thi tiếp theo
- [grammar-2026-10.md](audits/grammar-2026-10.md) — Audit ngữ pháp 10/2026; đọc khi: tra chất lượng ngữ pháp
- [path-2026-10.md](audits/path-2026-10.md) — Audit lộ trình học 10/2026; đọc khi: tra chất lượng lộ trình
- [vocabulary-2026-10.md](audits/vocabulary-2026-10.md) — Audit từ vựng 10/2026; đọc khi: tra chất lượng từ vựng
- [DMCA-KIT.md](legal/DMCA-KIT.md) — Bộ hồ sơ DMCA mẫu của Lexkite (không phải tư vấn pháp lý): thông báo và phản thông báo; đọc khi: xử lý DMCA
- [study4-courses.md](research/study4-courses.md) — Ghi chú nghiên cứu cấu trúc khóa học & bài tập của Study4 (15/10/2026, duyệt chỉ đọc); đọc khi: thiết kế khóa học/bài tập
- [study4-syllabi.md](research/study4-syllabi.md) — Ghi chú nghiên cứu giáo trình Study4; đọc khi: thiết kế giáo trình
- [design/screen-map.md](design/screen-map.md) — Bảng tra màn mẫu Stitch của vòng học (11 màn → id, trạng thái dựng, cổng), 4 ref mới và brief S0–S4; đọc khi: dựng màn học/Cambridge/cuối phiên
- [pron-phoneme-plan.md](research/pron-phoneme-plan.md) — Kế hoạch R&D chấm phát âm từng âm vị kiểu ELSA, 100% miễn phí (wav2vec2 ONNX trên máy, GOP, P0–P3 + ước lượng token); đọc khi: làm chấm phát âm
- [plans/b3-split-plan.md](plans/b3-split-plan.md) — Kế hoạch B3 tách en.js → app.js → sync.js: số đo, nguyên tắc chuyển nguyên văn, bảng PR E1–E5/A0–A6/S1–S2, rủi ro và cổng; đọc khi: nhận việc giảm byte khung
- [lesson-qa-1511.md](research/lesson-qa-1511.md) — Soát lỗi nội dung người học 15/11: chấm mù 574 mục, tỉ lệ lỗi theo loại/nguồn/ngôn ngữ, gốc lỗi (dịch máy dịch luôn ví dụ Anh, gói nghĩa cờ 0/1) và cổng chặn; đọc khi: sửa generator dịch, thêm nội dung đa ngôn ngữ
- [research/target-quality-0612.md](research/target-quality-0612.md) — Rubric chất lượng nội dung ngôn ngữ đích, chấm tay 225 mục es/fr/pt/ja/ko + thống kê máy, 9 lỗi hệ thống, brief Q1–Q7; đọc khi: viết/sửa/duyệt content/target
- [session-5min.md](specs/session-5min.md) — Spec phiên ngày ≤15 bước trên LessonEngine cho cả #/day/go và #/lesson/go, màn kết + ngày mai, chuỗi/XP/nhắc, công thức D1/D7; đọc khi: làm D1–D3 của beat-duolingo-plan
- [beat-top-ux.md](research/beat-top-ux.md) — Đo bản live + bảng khoảng cách trải nghiệm vs Duolingo/Babbel/ELSA/Cake/Memrise, 5 P0; đọc khi: chọn việc nâng trải nghiệm (onboarding, Hôm nay→bài, CLS/LCP)
- [ielts-format-coverage-2311.md](research/ielts-format-coverage-2311.md) — Độ phủ định dạng IELTS (Reading/Listening/Writing) so với format công khai, số đề/câu và khoảng trống; đọc khi: bổ sung dạng câu/đề IELTS
- [plans/ROADMAP.md](plans/ROADMAP.md) — MỘT bảng lộ trình gộp 7 kế hoạch (mã brief, vùng, model, phụ thuộc, phiên nhận, thứ tự chốt theo vùng, đợt 20/12–17/01–06/03); đọc khi: bắt đầu bất kỳ phiên nào
- [ai-speaking-first.md](specs/ai-speaking-first.md) — Spec-lite 05/11: đưa Nói với AI (Call/Roleplay) lên 1 chạm, phản hồi mỗi lượt (sửa câu · vì sao · câu tự nhiên · phát âm), cổng độ trễ/độ đúng, 9 việc PR; đọc khi sửa lối vào hoặc chấm nói
- [play-and-speak.md](specs/play-and-speak.md) — Spec-lite (chờ chủ duyệt) vừa học vừa chơi + luyện nói theo tình huống: kiểm kê, so app top, 9 tính năng, P0–P2, kế hoạch 40 tình huống × 12 mẫu câu, $0; đọc khi: làm luyện nói/mini-game nói/nhập vai
- [plans/beat-duolingo-plan.md](plans/beat-duolingo-plan.md) — Kế hoạch vượt Duolingo: so sánh 3 đối thủ, brief D0–D13 (vòng ngày, giữ chân, giọng, tốc độ, cổng) + P1–P6 (xưởng nội dung một lệnh); đọc khi: chọn việc bài học/giữ chân/nội dung

## Lưu trữ (docs/archive/ – nguyên văn, chỉ để tra cứu)
- [PLAYBOOK.md](archive/PLAYBOOK.md) — Sổ tay vận hành cũ (15/10): kiến trúc 0 đồng, thứ tự ship, pipeline GitHub Actions, nội dung/bản quyền, giọng đọc. METHODS.md thắng khi lệch; đọc khi: tra quy trình cũ
- [BACKLOG-DONE.md](archive/BACKLOG-DONE.md) — Việc đã xong 15/10/2026 (tách từ BACKLOG.md, nguyên văn); đọc khi: tra việc đã xong
- [CINE-SCENE-STANDARD.md](archive/CINE-SCENE-STANDARD.md) — Toàn văn cũ chuẩn cảnh footage điện ảnh (giữ số §); bản hiện hành VIDEO.md; đọc khi: cần số § cũ
- [COORDINATION-LOG.md](archive/COORDINATION-LOG.md) — Nhật ký bàn giao Claude ⇄ Antigravity (tách từ COORDINATION.md, nguyên văn); đọc khi: tra lịch sử bàn giao
- [KLING-PLAN.md](archive/KLING-PLAN.md) — Toàn văn cũ kế hoạch Kling; bản hiện hành VIDEO.md; đọc khi: tra kế hoạch Kling cũ
- [LISTENING-CHANNEL-PLAN.md](archive/LISTENING-CHANNEL-PLAN.md) — Toàn văn cũ kế hoạch kênh nghe; bản hiện hành VIDEO.md; đọc khi: tra kế hoạch kênh nghe cũ
- [METHODS-HISTORY.md](archive/METHODS-HISTORY.md) — Toàn văn METHODS.md trước khi rút gọn (22/10) và các bài học dài đã chuyển ra sau đó; đọc khi: tra bài học chi tiết (footage, matting, D1, điều phối)
- [METHODS-LESSONS-2411.md](archive/METHODS-LESSONS-2411.md) — Dòng 'Lỗi đã mắc' cũ của METHODS.md §8 (tách nguyên văn 24/11); đọc khi: tra lỗi tháng 10 (Antigravity, add-on, credit).
- [STORE-READINESS-HISTORY.md](archive/STORE-READINESS-HISTORY.md) — Mục đã xong/cũ của STORE-READINESS.md (nguyên văn 22/10); đọc khi: tra checklist store cũ
- [VIDEO-CONTENT-PLAN.md](archive/VIDEO-CONTENT-PLAN.md) — Toàn văn cũ kế hoạch nội dung video; bản hiện hành VIDEO.md; đọc khi: tra kế hoạch nội dung cũ
- [VIDEO-PIPELINE.md](archive/VIDEO-PIPELINE.md) — Toàn văn cũ pipeline video; bản hiện hành VIDEO.md; đọc khi: tra pipeline cũ
- [VIDEO-SYSTEM-PLAN.md](archive/VIDEO-SYSTEM-PLAN.md) — Toàn văn cũ kế hoạch hệ video; bản hiện hành VIDEO.md; đọc khi: tra kế hoạch hệ video cũ
- [i18n-review-2026-10-16.md](archive/i18n-review-2026-10-16.md) — Nhật ký rà soát bản dịch 16/10 (chuyển từ docs/, nguyên văn); đọc khi: tra quyết định dịch
- [LEXICON-expand-pilots-24-10.md](archive/LEXICON-expand-pilots-24-10.md) — Nhật ký pilot 5–10 kho từ 20k (24/10, nguyên văn từ LEXICON.md); đọc khi: tra vì sao có espeak/retry/dịch ngược theo ngôn ngữ
- [LEXICON-ra-la-ok-29-10](archive/LEXICON-ra-la-ok-29-10.md) — bài học từng lớp lỗi lexicon-expand 29/10 (nguyên văn); đọc khi sửa cổng nghĩa/IPA của lexicon-expand
- [LEXICON-throughput-31-10](archive/LEXICON-throughput-31-10.md) — nhật ký thông lượng lexicon-expand 31/10–05/11 (nguyên văn); đọc khi chẩn đoán sản lượng/retry
- [LEXICON-img-pilot-23-10.md](archive/LEXICON-img-pilot-23-10.md) — Pilot ảnh minh hoạ s1 ngày 23/10 (nguyên văn từ LEXICON.md); đọc khi: tra số đo pilot ảnh đầu tiên.
- [archive/UX-BENCHMARK-2026-10.md](archive/UX-BENCHMARK-2026-10.md) — Bản so sánh UX bằng lời 25/10 (scorecard theo luồng, top 10 đã ship, UX v3 icon/token, UX1); đọc khi: tra lịch sử UX
- [specs/upgrade-audit.md](specs/upgrade-audit.md) — Kiểm toán nâng cấp ≤1 trang so Duolingo/Anki/Elsa/Speak (UX, hiệu năng, a11y, nội dung, AI), số đo tự làm mới; đọc khi: chọn việc nâng chất lượng tiếp theo
- [QA-BACKLOG.md](QA-BACKLOG.md) — Sổ lỗi do QA tự chạy phát hiện (1 dòng/lỗi: file sở hữu + cách tái hiện); đọc khi: chọn việc sửa chất lượng
- [archive/PLAN-2026-10.md](archive/PLAN-2026-10.md) — Kế hoạch nâng cấp tổng 15/10, còn 42 mục chưa đánh dấu nhưng không ai cập nhật từ 15/10; hướng hiện hành xem BACKLOG.md và CONTENT-WORLD-PLAN.md. Đọc khi: tra lịch sử.
- [archive/ROADMAP-2026-10.md](archive/ROADMAP-2026-10.md) — Lộ trình thương mại hóa 14/10, hiện trạng đã cũ; trạng thái store xem STORE-READINESS.md. Đọc khi: tra lịch sử.
- [archive/AI-PLAN-2026-10.md](archive/AI-PLAN-2026-10.md) — Kế hoạch AI miễn phí nhiều tầng 15/10; hiện hành xem AI-LOCAL.md và EXPLAIN.md. Đọc khi: tra lịch sử.
- [archive/CI-RUNNERS-CHAPCHON-1611.md](archive/CI-RUNNERS-CHAPCHON-1611.md) — Chập chờn & gốc rễ CI 16/11 (tách nguyên văn từ CI-RUNNERS.md). Đọc khi: tra lại nguyên nhân learn-flow/call-rt/wip-guard/CPU runner lệch.
- [archive/CI-RUNNERS-QUEUE-1611.md](archive/CI-RUNNERS-QUEUE-1611.md) — Đo hàng chờ 16/11 (tách nguyên văn từ CI-RUNNERS.md). Đọc khi: tra số đo hàng chờ cũ.
- [archive/CI-RUNNERS-0511.md](archive/CI-RUNNERS-0511.md) — Số đo hàng chờ 05/11 + cron bị bỏ 3/11 (tách nguyên văn từ CI-RUNNERS.md). Đọc khi: tra số đo/nhật ký cũ.
- [archive/CI-RUNNERS-MEASURE-2411.md](archive/CI-RUNNERS-MEASURE-2411.md) — Số đo lượt thừa 1/11–5/11 + nhật ký zombie/nguồn kích ngoài 3/11 (tách nguyên văn từ CI-RUNNERS.md). Đọc khi: tra số đo/nhật ký cũ.
- [archive/CI-RUNNERS-DO-HANG-CHO-AUDIO.md](archive/CI-RUNNERS-DO-HANG-CHO-AUDIO.md) — Đo hàng chờ 20/11 + audio.yml nhanh 14/11 (tách nguyên văn từ CI-RUNNERS.md). Đọc khi: tra số đo/lý do chia shard audio.
- [archive/CI-RUNNERS-LUOT-THUA-0211.md](archive/CI-RUNNERS-LUOT-THUA-0211.md) — Lượt thừa 2/11: chính sách + số đo (tách nguyên văn từ CI-RUNNERS.md). Đọc khi: tra lý do luật concurrency/timeout đầu tiên.
- [archive/CI-RUNNERS-0311.md](archive/CI-RUNNERS-0311.md) — Số đo bộ canh 3/11 (tách nguyên văn từ CI-RUNNERS.md). Đọc khi: tra số đo cũ.
- [specs/teacher-rive-rig.md](specs/teacher-rive-rig.md) — Rig 2D Ama/Carlos kiểu Rive (TeacherRig: speak/setEmotion/gesture), vì sao không .riv, cổng khớp môi ±33 ms/khớp xương/fps/alpha, kế hoạch gesture bank chờ duyệt credit; đọc khi: thêm cử chỉ/biểu cảm hoặc gắn giáo viên vào màn mới
- [specs/video-production-v2.md](specs/video-production-v2.md) — Video v2: giáo viên Teach2D vẽ bằng TeacherRig (viseme của voice.wav, cổng lipsync_rig ±33 ms), khối publish 4 nền tảng từ kịch bản, dọn video rác có cách ly; đọc khi: sửa lớp giáo viên video, metadata đăng bài, dọn video
- [specs/me-settings-ux.md](specs/me-settings-ux.md) — Tôi + Cài đặt gọn: mục lục nhóm có giá trị hiện tại, trang con #/settings/<mục>, gom liên kết đọc thêm; đọc khi sửa settings.js/ux1-me.js
- [specs/teacher-bubble.md](specs/teacher-bubble.md) — TeacherBubble: bong bóng lời giáo viên dùng chung (gõ 1 lần/ngày, pop, 🔊 Ama đọc giọng nữ, miệng bám âm thanh, idle dừng khi ẩn) + kiểm kê chỗ giáo viên nói; đọc khi đổi lời thoại giáo viên ở màn nào.
- [specs/story-stage.md](specs/story-stage.md) — Màn Truyện Ama↔Carlos + khung bài tập (Xếp câu, nghe, điền, chính tả) chuẩn Duolingo Stories: lỗi → gốc → sửa, bảng kiểm màn tương tự; đọc khi sửa màn hội thoại/bài tập có giáo viên
- [NEW-UI-QA.md](NEW-UI-QA.md) — Soát hình các màn mới trên CI (15 ngôn ngữ × 4 khung × sáng/tối, đầu dò tràn/che/44 px/tương phản/nhân vật, contact sheet); đọc khi: sửa màn bài học, chuỗi, giáo viên, video
- [research/latent-bugs-1611.md](research/latent-bugs-1611.md) — Soát lỗi tiềm ẩn trên main 16/11 (6 vùng, kiểm lại độc lập, nhóm theo chủ vùng, 2 P0 + 6 P1); đọc khi: nhận việc sửa lỗi trong vùng của mình
- [specs/top1-upgrade-plan.md](specs/top1-upgrade-plan.md) — Kế hoạch lên top 1 từ kiểm toán CI 18/11 (so Duolingo/Speak/ELSA/Cake theo hành trình; UI/UX, nội dung, tính năng; thước đo, thứ tự); đọc khi: chọn việc nâng chất lượng, vẽ màn Stitch mới
- [specs/stitch-v2-group-b.md](specs/stitch-v2-group-b.md) — Port 5 màn Stitch v2 nhóm B (Thư viện, Bộ từ, Chủ đề, Sổ lỗi sai, Tiến độ) từ #247, mỗi màn một PR; đọc khi làm màn nhóm B
- [SEO-AUDIT-1211.md](archive/SEO-AUDIT-1211.md) — Audit trang từ × 15 ngôn ngữ: quy mô index, lastmod, liên kết /go; đọc khi: chọn việc SEO cho thị trường CPM cao.
- [SEO-AUDIT-1511.md](archive/SEO-AUDIT-1511.md) — Soát live blog/từ R2/đề thi: lỗi + mức ưu tiên, đã sửa gì; đọc khi: làm SEO, sitemap, lastmod hoặc trang từ R2.
- [SEO-GROWTH-PLAN-1710.md](archive/SEO-GROWTH-PLAN-1710.md) — Lưu trữ: kế hoạch SEO 17/10 (nhịp đăng, nội dung theo nước) + kế hoạch lên top 14/11; đọc khi: tra lại kế hoạch cũ
- [CI-RUNNERS-BOCANH-0311.md](archive/CI-RUNNERS-BOCANH-0311.md) — Lưu trữ: số đo bộ canh ci-triage 3/11 (thay workflow_run ×38); đọc khi: tra lại lý do bỏ workflow_run.

## Tài liệu hiện hành chuyển từ INDEX.md (nguyên văn, giữ INDEX ≤ 45 KB)
- [plans/root-causes.md](plans/root-causes.md) — Sự cố CI/điều phối lặp lại: 8 gốc có số đếm + brief R1–R8 + cách đo không tái phát; đọc khi: PR kẹt/đỏ lặp, giao việc vùng CI
- [specs/native-apps.md](specs/native-apps.md) — Spec app iOS (SwiftUI) + Android (Compose) native thay bản Capacitor: 29 mục parity (native/shared/parity.json), một nguồn sinh tokens/chuỗi/khung/luật chấm (scripts/native/gen.mjs), MVVM + SwiftData/Room, lộ trình M0–M6; đọc khi: sửa native/, thêm route web, thay app trên store
- [specs/video-learn.md](specs/video-learn.md) — Spec "Học qua video": #/watch (chủ đề CEFR × mục tiêu, dán link, tìm), trình phát YouTube chính thức (A-B, tốc độ, ghi chú, lưu từ), /api/watch, add-on youtube.com;…; đọc khi: sửa watch*.js, functions/api/watch.js, phần YouTube của add-on
- [CURRICULUM-PLAN.md](CURRICULUM-PLAN.md) — Khung chương trình A1→C2 (kỹ năng × chủ đề × chức năng), kho kịch bản chung `sc:`, thiết kế lại Call, chống nhàm/nhớ lâu, mốc "nói như bản xứ", PR giai đoạn 1; đọc khi: thêm cuộc gọi/roleplay/tình huống nói/sổ mẫu câu hoặc chọn việc nội dung tiếp
- [specs/play-and-speak-path.md](specs/play-and-speak-path.md) — Spec lộ trình v3: 7 phần lớn luôn mở, bài nhỏ khoá tuần tự A1→C1, nhảy cóc, thứ tự theo trí nhớ người học, nói lưu loát, ngữ pháp theo kỳ thi (M1–M5); đọc khi: sửa bản đồ học/khoá bài/xếp lớp
- [specs/seo-words-depth.md](specs/seo-words-depth.md) — Spec độ dày trang từ /<lang>/words/: khối nội dung từ dữ liệu thật 15 ngôn ngữ, cổng DEPTH_MIN (noindex dưới ngưỡng), ảnh trước/sau, hộp blog → /words/ 13 ngôn ngữ (lib seo-words/blog-words); đọc khi: sửa build-seo-pages.mjs, seo-words.mjs, word-depth.mjs, blog-words.mjs
- [plans/dispatch-queue.md](plans/dispatch-queue.md) — Hàng giao việc: 31 brief tự đủ (U3, D2–D13, BE, BA, Q) theo vùng và ưu tiên; đọc khi: giao phiên con
- [specs/report-scale.md](specs/report-scale.md) — Báo lỗi quy mô triệu người: cụm lỗi (chữ ký ngữ cảnh + embedding), trần AI riêng, Turnstile/hạn mức/chế độ bão/low-signal, repro Playwright + resolve/mở lại sau…; đọc khi: sửa gom trùng, AI phân loại, chống spam, workflow repro báo lỗi
- [plans/byte-relief.md](plans/byte-relief.md) — Giải toả totalJs: chuyển dữ liệu lười web/js → web/cpack (BY1–BY5), số đo + thứ tự PR; đọc khi: size-budget sắp đỏ
- [blog-listen](specs/blog-listen.md) — 🎧 Nghe bài viết (blog): Kokoro dựng trên CI → Release, mốc câu, trình phát, e2e 3 máy; đọc khi mở rộng sang ngôn ngữ/bài khác
- [plans/ci-repeat-fail.md](plans/ci-repeat-fail.md) — Chặn đỏ lặp CI: cổng → lệnh cục bộ, brief preflight PF1, luật đỏ lần 2; đọc khi: PR đỏ cùng cổng hai lần
- [plans/cinema-upgrade.md](plans/cinema-upgrade.md) — Đối chiếu kế hoạch ngoài "Cinema" với repo: đã có/thiếu/trùng, 9 PR CU1–CU9 (karaoke từ, soát lô, đồ thị roleplay, lược đồ AI, quiz chuyển giao), phần loại; đọc trước khi giao việc video-học
- [chon-cta-khu-b](specs/chon-cta-khu-b.md) — Một kiểu chọn (.on) + một CTA chính/màn (khu B rà soát 23/11); đọc khi: sửa chip/tab/thẻ chọn hoặc nút chính
- [japanese-reading](specs/japanese-reading.md) — 読解 đọc hiểu JLPT N5→N1 (N2–N1 trước): schema, cổng, gói, nguồn mở (spec đã duyệt #3361); đọc khi làm 読解
- [korean-reading](specs/korean-reading.md) — 읽기 đọc hiểu đoạn văn TOPIK II: cùng engine `reading-lib.mjs` với 読解, nguồn ko.wikipedia/Wikisource (coordinator duyệt 6/12); đọc khi làm 읽기
- [plans/top1-master-plan.md](plans/top1-master-plan.md) — Kế hoạch tổng top 1: số đo, 4 đợt, 27 brief, vùng tệp; đọc khi: chọn việc hoặc nhận brief
- [research/vocab-top1-2311.md](research/vocab-top1-2311.md) — Kế hoạch kho từ vựng EN + ảnh theo nghĩa lên top-1 (23/11), số đo vocab-stats; đọc khi: làm kho từ/ảnh nghĩa
- [Vượt Duolingo về giữ chân](research/beat-duolingo-retention.md) — nghiên cứu các đòn giữ chân người học (streak, mục tiêu ngày, thích ứng); đọc khi nâng UX học/giữ chân
- [AUDIT-2026-10.md](AUDIT-2026-10.md) — Audit 17/10: SEO, pháp lý, khung trang, bảo mật + sửa đã làm; đọc khi: tra vì sao một lỗi/chính sách được sửa
- [CONTENT-AUDIT-2026-10-25.md](CONTENT-AUDIT-2026-10-25.md) — Kiểm định nội dung học 25/10: mẫu ngẫu nhiên, lớp lỗi toàn kho 9.588 dòng, sửa tại nguồn, cổng mới và hàng sinh lại; đọc khi: tra lịch sử sửa lỗi nội dung
- [i18n-review-2026-10-16.md](i18n-review-2026-10-16.md) — Nhật ký rà soát bản dịch 16/10/2026 cho các chuỗi bị back-translation gắn cờ (OK/WRONG); đọc khi: tra quyết định dịch cũ
- [target-placement](specs/target-placement.md) — Xếp lớp + test-out mỗi cấp (≥ 80 %) + kiểm tra cuối unit cho es/fr/pt/ja (TARGET-PARITY P3); đọc khi làm `placement.json` của khóa đích.
- [GAP-JA-KO.md](GAP-JA-KO.md) — Bảng khoảng cách đo được ja/ko so với tiếng Anh (từ, ngữ pháp, đề, đọc/nghe, UI, điểm) + 8 lô lấp xếp hạng; đọc khi: chọn việc kế cho khóa ja/ko
- [korean-ui-shell](specs/korean-ui-shell.md) — Nối UI ko (path-ui, gói cl/dr/dy/gx/px/từ, dòng ko/ja ở day-ui/pron-ui) + khung bài can-do/tự đánh giá/ôn cuối ngưỡng → SRS, chia ~12 PR (coordinator duyệt 6/12); đọc khi làm GAP-JA-KO lô 4
- [jp-ko-listening](specs/jp-ko-listening.md) — 聴解/듣기 nghe hiểu JLPT N2 / TOPIK II: schema câu nghe TOPIK, văn nguồn mở + TTS Open JTalk/Supertonic dựng trên CI, cổng ASR (coordinator duyệt 6/12); đọc khi làm nghe ja/ko
- [seo-index-tiers](specs/seo-index-tiers.md) — S1 tầng index: sitemap chỉ liệt kê tầng A ≤ 1.500 URL, mở tầng kế khi index ≥ 60 %, 28 ngày không tăng → mở hết; đọc khi sửa build-sitemap-index/index-coverage
- [LEARN-UX-GAP.md](LEARN-UX-GAP.md) — Bảng điểm học trên web so với chuẩn hấp dẫn + thực tế (27/11) và top PR nhỏ; đọc khi: chọn việc kế cho trải nghiệm học
- [DUO-GAP.md](DUO-GAP.md) — Lexkite vs Duolingo theo vòng giữ chân, 1 trang có/yếu/thiếu; đọc khi: chọn việc giữ chân kế
- [reports/seo-traffic-2026-12-05.md](reports/seo-traffic-2026-12-05.md) — chẩn đoán vì sao Google chưa mang người tới, mốc 30/90/180 ngày; đọc khi chọn việc SEO tháng 12
- [addon-design](specs/addon-design.md) · [addon-sidepanel](specs/addon-sidepanel.md) — nền UI add-on + bảng cạnh (E1, E7); đọc khi: làm brief E1–E9 của addon-ux-plan
- [reports/learner-analytics-2026-12-03.md](reports/learner-analytics-2026-12-03.md) — Phân tích người học 3/12 (retention, chuỗi, lỗi, top 10); đọc khi: chọn việc
- [audit/ui-audit-1911.md](audit/ui-audit-1911.md) — Kết quả rà giao diện app 19/11 (bảng màn–lỗi–mức); đọc khi: sửa UI hoặc cần biết lỗi đã biết
- [retention-1211](specs/retention-1211.md) — baseline giữ chân 12/11 (D1/D7, 5 điểm rơi) + cách đo ở Quản trị; đọc khi: làm vòng thói quen/nhắc/quay lại
- [backlog-1211](specs/backlog-1211.md) — đối chiếu spec ↔ main 12/11: hạng mục #1–#12 xong/dở/chưa; đọc khi: chọn việc tiếp theo trong backlog nâng cấp
- [learner-analytics-2026-12-03](reports/learner-analytics-2026-12-03.md) — phân tích người học 3/12 (D1 ẩn danh); đọc khi: chọn việc giữ chân/kích hoạt
- [upgrade-2026-11](specs/upgrade-2026-11.md) — Spec nâng cấp toàn diện 11/2026: 12 hạng mục chủ gửi 04/11 (top bar, linh vật, nhập tài liệu, Tab mới, đầu vào, shadowing, sổ lỗi, lượt AI, 1v1, kho cộng…; đọc khi: làm bất kỳ hạng mục nào trong đó
- [play-community-1211](specs/play-community-1211.md) — Chơi + cộng đồng 12/11: đối chuẩn Duolingo/Quizlet/Kahoot/Memrise/ELSA/Busuu/HelloTalk, 7 khoảng trống xếp theo D1/D7/D30; đọc khi làm đấu bóng ma, mini-game, bạn bè, kho bộ thẻ, sửa bài cộng đồng
- [bg-audio](specs/bg-audio.md) — nghe nền LKBg (khóa màn hình, hẹn giờ); đọc khi: sửa nghe liên tục
- [EXAM-BANK-STANDARD-V2.md](EXAM-BANK-STANDARD-V2.md) — Đề xuất chuẩn kho đề thi v2 (SCORE đã 100 %, nâng chuẩn đo được); đọc khi: nâng chuẩn kho đề thi hoặc mở lô đề mới

## Chuyển từ INDEX.md (18/12, nguyên văn)
- [voice-diary](specs/voice-diary.md) — Nhật ký giọng nói: thu 1 câu ở mốc 7–90 ngày, video 9:16 trên máy; đọc khi: sửa cpack/diary-app, vd_*.
- [voice-diary-video](specs/voice-diary-video.md) — Video Day 1 vs Day 30 (mẫu progress, 30 tập viết sẵn); đọc khi: sửa progress.json/T_progress.
- [target-language](specs/target-language.md) — Ngôn ngữ đích (học tiếng Bồ Đào Nha pt-BR, thử): Target/tl khác ngôn ngữ nghĩa, khóa thẻ `pt:`, giọng theo bảng, Kokoro + espeak pt-br, bộ 30 từ mẫu, cờ…; đọc khi: đụng thẻ/SRS, giọng, nội dung ngôn ngữ đích
