# Spec: 聴解 / 듣기 – nghe hiểu theo định dạng JLPT (ja) và TOPIK II (ko)

> TL;DR: Lấp dòng "Nghe" GAP-JA-KO §4 (ja chỉ có 120 câu chép chính tả; ko 60 câu nghe soạn sẵn nhưng không có audio) bằng một phần nghe-hiểu `ch` trong `#/practice/jax` và `#/practice/kox`. Dữ liệu = CHÍNH schema câu nghe TOPIK (`content/exams/ko/sets/*.json`: `section: 'listen'`, `script: [{s, t}]`, q, 4 options, answer, evidence, why×15) + khối `src` của 読解/읽기; engine chung `scripts/target/reading-lib.mjs` (thêm chế độ nghe, không chép luật). Văn bản nghe KHÔNG do AI viết: chỉ trích nguyên văn Wikipedia/Wikisource ja/ko (CC BY-SA, oldid cố định) hoặc Aozora/Wikisource công cộng, đọc bằng TTS miễn phí dựng trên CI (ja: Open JTalk `ojt_mei`/`ojt_m001`; ko: Supertonic 3 `st_f1`/`st_m1` – giọng đã chốt ở `tl-voices.json`), cổng ASR nghe lại (CER ≤ 10 %). Lô đầu: ja N2 10 bài + ko TOPIK II 10 bài, mỗi PR ≤ +400.000 B. **Chưa duyệt.**

## 1. Dữ liệu (mượn schema có sẵn, không khoá mới trừ `src`)
- Tệp `content/exams/ja/listen/N2-<lô>.json`, `content/exams/ko/listen/TOPIK2-<lô>.json`: đầu tệp như reading (`v, exam, lv, batch, status, review`), `passages: [{ pid, type, script: [{ s: 'A'|'B', t }], src, items }]`; văn bản nguồn lưu `listen/src/<pid>.txt`, ghi công sinh máy `listen/CREDITS.md`.
- Câu: đúng khoá TOPIK nghe: `{ id, section: 'listen', level, type, q, options[4], answer 0–3, evidence, why{15} }`; `id` = `<tl>-<lv>-<lô>-<pid>-<n>`; `script` ở đoạn cha (không lặp trong câu). Dictation ja (`x-N*.js` khoá `l`, câu Tatoeba + audio Tatoeba) giữ nguyên, không đụng.
- `type` (mô tả dạng, không chép đề): ja `gaiyo` (概要理解: ý chính), `point` (ポイント理解: chi tiết/lý do), `togo` (統合理解, lô sau); ko `main-idea`, `detail`, `reason`, `attitude` (đã có trong bộ đề ko). Lô 0 chỉ độc thoại (`script` một người `A`): kiểu 강연/다큐/説明 của TOPIK II/JLPT N2.
- Câu hỏi + 4 lựa chọn hiện bằng chữ (như TOPIK II); bản văn nghe chỉ hiện SAU khi trả lời, kèm dòng ghi công.

## 2. Nguồn văn bản (bảo thủ – cùng luật chủ đã đặt cho đọc, #3361)
- Được dùng: ja.wikipedia / ko.wikipedia (CC BY-SA 4.0, `rev` = oldid), ja/ko Wikisource (công cộng: tác giả mất > 70 năm, hoặc CC BY-SA), Aozora Bunko 著作権消滅 (新字新仮名). Trích nguyên văn, chỉ cắt câu/chia đoạn (`edit`), mỗi câu là chuỗi con của `src/<pid>.txt`.
- Không dùng: văn AI viết hoặc viết lại, đề JLPT/TOPIK cũ/mẫu (JF/JEES/NIIED), NHK, báo, namu.wiki, sách; Tatoeba (câu rời, không phải bài nghe; đã dùng cho chép chính tả). AI (Claude) chỉ soạn q/options/evidence/why; ≥ 10 % câu được soát (`review.ids`).
- Không trùng bài đọc: đoạn nghe không trùng (Jaccard 5-gram ≥ 0,6) với `content/exams/<tl>/reading/src/*` và với bộ đề tự soạn (lộ đáp án chéo).
- Trình bày giấy phép: dưới bản văn "出典 / 출처: Wikipedia 「…」 (CC BY-SA 4.0, 一部省略 / 일부 생략)"; ghi công giọng (Open JTalk CC BY 3.0 – Nagoya Institute of Technology; Supertonic Open RAIL-M – Supertone) ở Quyền riêng tư §16 trong PR có audio đầu tiên.

## 3. Giọng TTS (một giọng mỗi vai, miễn phí, chạy CPU trên CI)
- **Kokoro không dùng được cho cả hai**: Kokoro-82M có giọng Nhật (`jf_alpha`, `jm_kumo`) nhưng trượt lượt mẫu 22/11 (8/20, 9/20 < 80 %); không có giọng Hàn (`voices: []`). Quy tắc "một giọng Kokoro" vì thế không áp được – theo đúng `require` đã chốt ở `scripts/word-audio/tl-voices.json`:
  - ja: Ama = Open JTalk HTS `mei_normal` (`ojt_mei`, 19/20), Carlos = `nitech m001` (`ojt_m001`); CC BY 3.0. Kokoro `jf_alpha` chỉ chạy song song để báo cáo.
  - ko: Ama = Supertonic 3 `F1` (`st_f1`, 20/20), Carlos = `M1` (`st_m1`, 18/20); Open RAIL-M, chuỗi nén `af` có sẵn. Loại MMS-TTS kor (CC BY-NC), MeloTTS.
- Lô 0 độc thoại: xen kẽ Ama/Carlos theo bài (một bài một giọng). Tốc độ 1,0; ghi số âm tiết/giây vào báo cáo (đích N2/TOPIK II ≈ tốc độ nói thường, không tăng tốc).

## 4. Dựng audio trên CI (không chạy trên Mac)
- `scripts/sentence-audio/corpus-tl.mjs`: `TL_AUDIO` thêm `ja`, `ko`; câu nghe lấy qua hook như `examLines`; giọng lấy từ nhãn `require` của `tl-voices.json` (không qua `Target.<tl>.voices`, để `web/js/target.js` không đổi).
- `render-tl.mjs` + `engine.mjs`: thêm động cơ `openjtalk`, `supertonic` dùng lại mã `scripts/word-audio/tl_piper.py` (đã chạy cho từ đơn), ffmpeg mono 24 kHz 64 kbps, −16 LUFS ±1 (`loudness.mjs`). Khoá `audio/l/<KVoice.lineKey(nhãn, câu)>.mp3`, lưu ở kho media hiện hành (`docs/STORAGE.md`; không thêm vào R2 đang sát 10 GB) – không commit mp3 vào repo này.
- Gói lưu khoá từng câu → `exam-ui.js` phát file theo khoá, thiếu file thì `UI.tts` (giọng máy) – `web/js` +0 byte.

## 5. Cổng chất lượng (CI, không nới; mỗi luật có ca hỏng phải đỏ)
1. Luật reading-lib 1–4, 6–8 áp nguyên (đầu tệp, id duy nhất, 4 lựa chọn NFKC khác nhau, vị trí đáp án 15–35 %, đáp án dài nhất ≤ 40 %, why 15 ngôn ngữ mở đầu `(answer+1)` ≤ 300 ký tự, lint `TL_RULES`, `src` đủ trường + miền + giấy phép, chuỗi con nguồn, `review` ≥ 10 %, CREDITS/gói không cũ). Luật 5 cấp từ/kanji như đọc (ja: kanji ≤ cấp hoặc chú `notes`; ko: từ cấp 5–6 ≤ 5 %).
2. **Chỉ trả lời được từ audio**: `evidence` là chuỗi con của `script` (KHÔNG của `q`/options – chặt hơn `exam-ko.mjs`); không lựa chọn đúng nào lặp nguyên văn ≥ 8 ký tự liên tiếp của `script` mà lựa chọn sai không có (chống "khớp chữ"); câu hỏi không chứa đáp án.
3. **Độ dài nghe**: ja N2 độc thoại 250–450 ký tự, ko TOPIK II 200–400 âm tiết (dải luyện tập tự đặt) ⇒ audio 40–100 s, đo bằng ffprobe sau dựng.
4. **ASR nghe lại** (job CI, Whisper large-v3-turbo như `word-audio-tl`): ja so CÁCH ĐỌC (Whisper → kana qua pyopenjtalk, như `asrMatch: 'reading'`), ko so âm tiết Hangul (NFC, bỏ dấu câu/khoảng trắng); CER ≤ 10 % mỗi câu (cùng ngưỡng 10 % của cổng `sentence-audio-asr.yml`), cả bài ≤ 5 %. Trượt → thử giọng còn lại; vẫn trượt → bỏ bài, không hạ ngưỡng. Kết quả ghi `listen/asr.tsv`; lô chỉ được `reviewed` khi 100 % bài qua.
5. Không hồi quy `ja-exam`, `ko-exam`, `ja-reading`, `ko-reading`, cổng loudness.

## 6. Gói + UI
- `exam-ja.mjs`/`exam-ko.mjs#pack` gọi chế độ nghe của reading-lib (cùng hook `EXT.<tl>.extra`): `x-N2-ch.js` → `JAX.ch.N2`, `x-TOPIK2-ch.js` → `KOX.ch.TOPIK2` = `{ e: [[pid, type, [[s, t, khoá]…], [[q, options, answer, id]…]]…], cr }`; `chwhy` trong `x-ui-<ngôn ngữ>.js`.
- `web/cpack/es-app/exam-ui.js`: `TX.ja.ch`/`TX.ko.ch = true`; màn nghe dùng lại nút `#lsnPlay`/`#lsnSlow` của chép chính tả + đường trắc nghiệm `C.mc`; nghe tối đa 2 lần (như đề thật), rồi chấm + bản văn + why. Ước +≤ 1,2 KB cpack. Nhãn `ch`, "Nghe hiểu", "Bản văn", "Nghe lại" vào `content/exams/{ja,ko}/ui.json` đủ 15 ngôn ngữ.
- **Nhìn thấy**: nút 聴解/듣기 trong danh sách đề N2 và TOPIK II + màn nghe → PR nháp + nhãn `frozen`, ảnh trước/sau (thêm ca `practice/jax?lv=N2&p=ch`, `practice/kox?lv=TOPIK2&p=ch` vào `ROUTES` của `scripts/test/ui-audit-shots.mjs`) được chủ OK.

## 7. Lô (mỗi PR ≤ +400.000 B trong repo; mp3 ở kho media)
| Lô | Nội dung | Byte repo (ước) |
|---|---|---|
| 0a | Chế độ nghe reading-lib + cổng 1–5 + test `scripts/test/tl-listen.mjs` + động cơ TTS ja/ko ở render-tl + phần `ch` UI + **ja N2 10 bài** (~20 câu) | 90–150 KB (JSON why×15 ≈ 5–8 KB/bài + src + gói) |
| 0b | **ko TOPIK II 10 bài** (~20 câu), dùng lại 0a | 70–120 KB |
| 1+ | +10 bài/lô/tl tới 30; rồi N3/N1, TOPIK II mức 5–6; dạng hội thoại sau khi trả lời câu hỏi 1 | ≤ 400 KB |
Content-score vùng `exam`: dòng "JLPT 聴解" và "TOPIK II 듣기" = bài reviewed / 60, trọng số 0 (chỉ cộng dòng).

## 8. Chấp nhận · Rủi ro · Ngoài phạm vi
**Chấp nhận**: cổng xanh `--all-langs`; 100 % bài lô qua ASR + loudness; jsdom `#/practice/jax?lv=N2&p=ch` và `kox?lv=TOPIK2&p=ch` nghe → chọn → chấm → bản văn + ghi công + why đúng ngôn ngữ; `web/js` +0, `size-budget` xanh; ảnh chủ OK.
**Rủi ro**: văn Wikipedia là văn viết, nghe "đọc bài" hơn "nói" → ghi rõ "luyện nghe định dạng JLPT/TOPIK", chọn đoạn câu ngắn; Open JTalk đọc sai kanji/tên riêng → cổng cách đọc bắt, bỏ bài; Supertonic một nhà cung cấp (dự phòng: giọng máy `ko-KR`); mp3 ~0,4–0,8 MB/bài → kho media, theo dõi hạn mức; thiếu hội thoại (dạng phổ biến nhất của đề thật) tới khi có nguồn hợp lệ.
**Ngoài phạm vi**: hội thoại AI viết, đóng gói 60 câu nghe ko tự soạn (`content/exams/ko/sets`, GAP lô 8), TOPIK I / N5–N4, nói/viết, ngưỡng đạt chính thức, app native, add-on.

## 9. Câu hỏi cho người duyệt
1. Luật "không AI viết" của đọc có áp cho nghe không? GAP §9 lô 7 ghi "kịch bản viết gốc" và 60 câu nghe ko hiện có là hội thoại tự soạn – đóng gói chúng (với audio §3) hay chỉ dùng văn nguồn mở?
2. Hội thoại (dạng chính của 聴解/듣기): chấp nhận nguồn nào – kịch/truyện công cộng Wikisource/Aozora có lời thoại, hay để sau?
3. Ngưỡng ASR: CER ≤ 10 %/câu và ≤ 5 %/bài – giữ, hay chặt hơn?
4. Cho nghe tối đa 2 lần (như đề thật) hay không giới hạn ở chế độ luyện?
5. Lưu mp3 ở kho media GitHub Pages (m2) như audio câu hiện tại – đồng ý?
