# Kokoro trên máy cho chữ chưa có file dựng sẵn

> TL;DR: Một giọng Kokoro mọi nơi. Chữ đã có file thì phát mp3 dựng sẵn như cũ. Chữ chưa có file (từ tự gõ, đoạn dịch, câu AI, ví dụ nguồn ngoài) do kokoro-js đọc ngay trên máy, trong Web Worker – **bật mặc định từ 5/11** (trước đó không có cấu hình = tắt → 100 % chữ động ra giọng máy). Máy yếu, mạng tính phí, iOS, add-on thì giữ giọng máy. Không có máy chủ suy luận, 0 đồng.
> Đọc khi: sửa `web/js/klocal*.js`, đổi giọng/mô hình, bật/tắt từ xa, xem số đo `kl`.

## Quyết định của chủ (03/11)
CI chỉ dựng sẵn phần **cố định** đi kèm mã nguồn của app web: corpus `scripts/sentence-audio/corpus.mjs` gồm bài nghe, câu ví dụ có sẵn, bài học, ngân hàng ý tưởng, từ trong kho… Corpus đổi theo commit, không đổi theo người dùng. Mọi chữ động (từ tự gõ ngoài kho, đoạn bôi đen, AI/Call, ví dụ lấy từ nguồn ngoài) do kokoro-js đọc trên máy. Máy không đủ sức thì dùng giọng máy.
**Không** ghi nhận chữ người dùng thiếu file, **không** có hàng đợi làm bù, **không** endpoint hay bảng D1 cho việc này.
Lý do:
- Chi phí CI không tăng theo số người dùng.
- Không có văn bản riêng tư nào lên máy chủ.
- CI dừng hay lỡ một đêm thì người dùng không bị ảnh hưởng.

## Chuỗi phát (nguồn sự thật – chú thích trong `web/js/ui.js`/`audio.js` trỏ về đây)
- `UI.speak(từ)`: từ trong kho → file `audio/w/<fnv(giọng|từ|s3)>.mp3` (giọng `Target.wordVoice(accent)`: en-US `af_heart`, còn lại `bf_emma`). 🐢 = **cùng file** phát 0,7× giữ cao độ (`preservesPitch`). Lỗi/404 → `UI.tts`.
- Bản ghi ngoài (Wiktionary/dictionaryapi) bị bỏ khi máy có giọng đọc – chỉ file của Lexkite (một giọng).
- `UI.tts(text, accent, rate, opts)`: opts `{ onSentence, onEnd, voice (mã Kokoro) | who ('ama'|'carlos') }`; giọng mặc định theo accent (`Target.kokoroVoice`). Thứ tự CỐ ĐỊNH (test `klocal.mjs`): file `audio/l/<KVoice.lineKey>` (cả đoạn hoặc từng câu, nghỉ `SENT_GAP` 280 ms) → Kokoro trên máy → giọng HĐH (app Capacitor) → `speechSynthesis`. 🐢 câu = cùng file ở tốc độ thấp.
- Gốc CDN: `audio.lexkite.com` (Worker `workers/audio`, cache 1 năm) → Pages kho media m2 → `lexkiteapp.github.io/audio`; mỗi lần phát thử gốc hiện hành rồi các gốc sau (lỗi/404/quá 7 s → gốc kế), 2 lỗi liên tiếp → chuyển gốc cả phiên. Đăng ký `infra/resources.json`, `docs/STORAGE.md`.
- Native SwiftUI/Compose (khi thay Capacitor): dùng CÙNG `KVoice.lineKey` + `LISTEN_AUDIO` + `audio/w` + chuỗi trên; chỉ gọi TTS hệ điều hành khi không có file và không chạy được Kokoro. Điều kiện tải mô hình giữ nguyên `netWhy`: iOS `NWPathMonitor` (`isExpensive`/`isConstrained` = di động/tiết kiệm dữ liệu), Android `ConnectivityManager` (`NET_CAPABILITY_NOT_METERED`); chỗ trống qua `volumeAvailableCapacityForImportantUsage` / `StatFs`; cùng 4 điều khiển trong Cài đặt › Âm thanh. App Capacitor hiện dùng `navigator.connection` của WebView (iOS không có → coi là di động).

## Luồng
1. `UI.tts(text)`: có đủ khóa trong `LISTEN_AUDIO` thì phát file như cũ.
2. Chưa có file và `KLocal.ready()` thì đọc từng câu: Worker sinh PCM → WAV blob → `LKAudio.play` (vẫn một trình phát, chặn chồng tiếng như cũ). Câu kế được sinh trong lúc câu trước đang phát. Giữa hai câu nghỉ `SENT_GAP`.
3. Chưa sẵn thì giọng máy/giọng hệ điều hành phát ngay, người dùng **không bao giờ phải chờ**. Đồng thời gọi `KLocal.want('dynamic')` để lần sau có Kokoro. Câu đang đọc không bị cắt giữa chừng.
4. Lỗi bất kỳ (tải, Worker chết, hết bộ nhớ, quá giờ 8 s/câu) thì phần còn lại đọc bằng giọng máy, ghi `LKAudio.note('kl', …)`. Không bao giờ im lặng.

## Cấp máy (`KLocalPolicy.tier`, thuần, có test)
- **gpu** (30/11): WebGPU fp16, xem bên dưới; được thử TRƯỚC wasm khi đủ điều kiện.
- **wasm-q8** (`onnx/model_quantized.onnx`, 92 MB, bản nhẹ nhất): cần RAM ≥ 4 GB (`deviceMemory`; không đo được thì tính là đủ trên máy tính) và ≥ 4 nhân.
- **off**: iOS/iPadOS (WebKit giới hạn bộ nhớ tab; bật riêng bằng cờ `kl_ios`), RAM < 4 GB, < 4 nhân, đã đo chậm, hoặc người dùng tắt.
- **WebGPU fp16 (30/11, tier `gpu`)**: đo thật trên Apple GPU (Metal-3, shader-f16): fp16 RTF **0,22** (3 câu 0,20–0,24, tải 7 s, câu đầu 2,9 s do biên dịch shader), fp32 0,24–0,26; wasm q8 cùng máy 1,45. Đường bao năng lượng fp16 ≈ fp32 (tương quan 0,97–0,99, độ dài khớp ±1 %, không NaN, đỉnh 0,47, RMS 0,058). q8 trên WebGPU vẫn KHÔNG dùng (lỗi tiếng), thư viện chưa có q8f16. Chọn fp16 (163 MB, sha256 trong `SHA`; R2 chưa có file → tự về Hugging Face, kiểm sha256 như q8).
  Điều kiện thử GPU (`P.gpuTry`): adapter có `shader-f16`, không iOS/RAM < 4 GB/người dùng tắt, `klg` ≠ `'0'` (công tắc khẩn) và `klg_pct` (canary, mặc định bật), lần đo GPU gần nhất không hỏng (`lk.kl.gprobe`: lỗi nạp/GPU mất = chặn 3 ngày, chậm hoặc tiếng lạ = 7 ngày). Máy bị đo chậm bằng wasm (`off_probe`) và máy < 4 nhân vẫn được thử GPU – đây là gốc 618 lượt `off_probe`.
  Đo thử GPU: cùng 3 câu `PROBE_TEXTS`, trung vị RTF ≤ 0,6 (ngưỡng không đổi) VÀ mọi câu qua cổng tiếng sạch `P.pcmOk` (mẫu hữu hạn, đỉnh 0,05–1,5, RMS 0,01–0,3, độ dài 0,6–1,5 × số chữ/17 s). Không đạt/lỗi → ghi `gprobe`, thử wasm ngay (`start('retry')`), rồi giọng máy. Lỗi sinh 2 lần liền trên GPU → chặn 3 ngày. Beacon `vo:kp_g06|g10|gto` = phân bố RTF GPU (gto = lỗi/tiếng lạ). Cần lấy số này sau 7 ngày để xác nhận trên máy thật các hãng; GPU Windows/Android chưa đo (CI chỉ có SwiftShader nên không đo được RTF).
- **Đa luồng wasm KHÔNG làm (30/11)**: cần cross-origin isolation toàn tài liệu (COOP same-origin + COEP). App là SPA một tài liệu `/app/` có quảng cáo AdSense, iframe YouTube/Google, đăng nhập OAuth bằng popup (hiện COOP `same-origin-allow-popups`) → COEP làm iframe quảng cáo/nhúng không đặt CORP bị chặn, COOP `same-origin` cắt popup OAuth. Khung/Worker riêng không nhận cô lập từ tài liệu mẹ không cô lập (`kl.html` trong iframe cũng vậy). Không có route tĩnh nào không quảng cáo mà vẫn chạy Kokoro cho người dùng ở route khác. Đã bỏ; GPU thay thế.
- **Đo thử** ngay sau lần nạp đầu: làm nóng "Hi." rồi sinh 3 câu (`P.PROBE_TEXTS`), RTF = **trung vị** thời gian sinh / thời lượng âm (22/11: một câu máy bận không quyết cả máy). Tab ẩn trong lúc đo → bỏ kết quả, đo lại lần sau. RTF > 0,6 (ngưỡng không đổi) thì tắt và nhớ `lk.kl.probe` theo máy + phiên bản; đo lại sau 3 ngày nếu sát ngưỡng (≤ 0,9), 7 ngày nếu timeout, 14 ngày nếu chậm rõ (`P.probeDays`). Phân bố RTF máy thật: beacon `vo` `kp_r06|r10|r15|r25|rhi|to`.
- **Sinh nền** (23/11): máy đo chậm (RTF > 0,6) nhưng ≤ 2,5 (`P.bgOk`) – gần như mọi máy web vì wasm đơn luồng ≈ 1,45 – không sinh trực tiếp (giật), mà mỗi câu tiếng Anh vừa rơi giọng máy được `KLocal.later` xếp hàng (≤ 20 câu/phiên) và sinh lúc rảnh trong worker riêng (tab hiện, không tiết kiệm dữ liệu, pin sạc hoặc ≥ 50 %, `P.bgIdle`; timeout 25 s → thôi cả phiên) vào `lk-kl-audio`. `UI.tts` phát Kokoro từ cache khi MỌI câu đã có (`KLocal.hasAll`, đếm `k`). Xóa khỏi máy dừng cả sinh nền.

## Khi nào tải (`KLocalPolicy.mayLoad`)
- Không có trong gói app (shell không đổi). `js/klocal.js` (~6 KB) nạp lười qua `App.need('klocal')`, Worker và mô hình nạp riêng.
- Lý do tải: (a) app đã ổn định: `requestIdleCallback` sau `idleDelay` (phiên đầu 60 s, sau 20 s); hoặc (b) người dùng gặp chỗ đọc động hay mở Listening lần đầu.
- Mạng & chỗ trống (`KLocalPolicy.netWhy`, chủ 5/11): chỉ Wi-Fi/mạng không tính cước; không `saveData`, không 2g/3g; `cellular`, `connection.metered` hoặc điện thoại không rõ loại mạng (iOS WebView) = di động → chỉ tải khi người dùng bật «Cho phép tải bằng dữ liệu di động» (`lk.kl.cell`). Cần ≥ 300 MB trống (`storage.estimate`). Tab ẩn thì không tải. Đã có trong Cache Storage thì nạp ở mọi mạng. Không hộp thoại/quyền HĐH nào: `storage.persist()` bỏ qua trên Firefox (Firefox hỏi quyền).
- Cài đặt › Âm thanh (`KLocal.settings`, vẽ trong `klocal.js`, settings.js chỉ chừa `#klBox`; add-on không có): bật/tắt (`lk.kl`), trạng thái (sẵn sàng / đang tải % / chờ Wi-Fi / thiếu chỗ / máy yếu), MB đã dùng (3 kho `transformers-cache`, `kokoro-voices`, `lk-kl-audio`), Xóa khỏi máy (xóa 3 kho + `lk.kl.ok/probe`, tắt), dữ liệu di động. Chính sách quyền riêng tư §4 (15 ngôn ngữ) mô tả đúng hành vi này.
- Bật từ xa (`/api/config`): `kl` `'0'` tắt khẩn / `'1'` bật hết; `kl_pct` (nếu đặt) = canary (nhóm `lk.kb` 0–99, cố định theo máy). **Không có cấu hình thì BẬT** (chủ 5/11); cấp máy + đo RTF vẫn chặn máy yếu.
- Nạp nền lúc rảnh ở MỌI phiên: phiên đầu chờ 60 s (màn chào mượt), sau đó 20 s (`idleDelay`). Không hỏi, không popup.

## Lưu trữ, hàng triệu người/ngày
- Mô hình + giọng ở **R2 `lexkite-audio-cdn`** (`audio.lexkite.com/kokoro/v1.0-1939ad2/…`, cache 1 năm immutable, trúng Cache Rule thì 0 lượt R2). `scripts/cdn/kokoro-model.mjs` (workflow `kokoro-model.yml`, chạy tay) chép từ Hugging Face, kiểm sha256 LFS rồi mới đẩy. Dự phòng: Hugging Face (đường gốc của kokoro-js).
- Thư viện: `kokoro-js@1.2.1` + onnxruntime wasm từ jsDelivr (đã khai trong infra).
- Worker chặn `fetch` để đổi `huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/` sang host của mình. Lỗi hoặc sai sha256 (ONNX) thì về Hugging Face.
- Cache Storage do transformers.js/kokoro-js tự lưu (`transformers-cache`, `kokoro-voices`) + `navigator.storage.persist()`.
- Âm đã sinh: Cache Storage `lk-kl-audio`, khóa = giọng + fnv(văn bản), LRU 300 mục.

## Mượt
- Worker module: hàng đợi tuần tự. `cancel` bỏ các câu còn chờ khi người dùng bấm câu khác.
- 10 phút không dùng thì `terminate` Worker để thả bộ nhớ (mô hình vẫn nằm trong cache). Lần sau nạp lại trong vài giây, trong lúc đó đọc bằng giọng máy.
- Giọng: đúng mã giọng của file dựng sẵn (`af_heart`/`bf_emma` theo accent, `Chars.voice` cho nhân vật).
- Âm lượng: đỉnh chuẩn hóa về −1 dBFS rồi nhân hệ số `KL_GAIN` khớp file dựng sẵn (đo bằng LUFS ở CI là việc sau).

## Số đo (không mù)
`LKAudio.stats`: `kl_ok`, `kl_fail`, `kl_wait` (rơi giọng máy vì chưa sẵn), `kl_ttfa` (ms ra tiếng câu đầu, trung bình trượt), `kl_tier`. Test: `scripts/test/klocal.mjs` (chính sách, WAV, LRU, rơi giọng máy).
- **Nguồn giọng thực phát** (5/11): `LKAudio.src('f'|'k'|'s', lý do)` lúc ra tiếng – f file dựng sẵn, k Kokoro trên máy, s giọng máy với lý do `off` (máy/nền tảng không chạy Kokoro: iOS, add-on, máy yếu, `kl=0`) · `wait` (đang nạp) · `load` (chưa có klocal.js) · `fail` (lỗi giữa chừng) · `lang` (ngôn ngữ đích khác tiếng Anh) · `pref` (người dùng tắt giọng HQ). Ẩn tab → beacon `/api/hit` `{t:'vo'}` (chỉ số đếm; bỏ CI/localhost/`lk.noTrack`/bot/bản dev) → `ext_events` `vo:*` → **Quản trị › Live: "Giọng đọc 7 ngày: x % giọng máy"**. Test `scripts/test/voice-source.mjs`.
- **Câu rơi giọng máy → dựng sẵn** (22/11): khi rơi giọng máy câu tiếng Anh, `ui.js` ghi KHÓA băm `KVoice.lineKey(giọng, câu)` của từng câu chưa có file + trang `#/…` (`LKAudio.miss`, ≤ 300 khóa/phiên, không văn bản) → beacon `vo` kèm `m` (20 khóa) / `r` (8 trang) → `ext_events` `vm:<khóa>` / `vr:<trang>` → `voice-misses.yml` (01:30 VN) gọi `/api/vmiss` (ký HMAC) → `scripts/sentence-audio/misses.mjs` băm mọi chuỗi tiếng Anh trong `web/js`, `web/cpack`, `web/data`, `content` theo 16 giọng → khóa khớp vào `web/audio/l/misses.tsv` (nhiều lượt trước) → `corpus.mjs` nhóm `misses` → `audio.yml` 02:00 render. Khóa không khớp = chữ động (in tỉ lệ trong tóm tắt job). Test `voice-misses.mjs`.
- **Đo thật 22/11**: `vo:k` = 0 suốt 8 ngày – wasm đơn luồng (trang không cross-origin isolated → không SharedArrayBuffer) cho RTF ≈ 1,45 ngay cả trên Apple M 10 nhân (làm nóng, 3 câu), probe đúng chứ không đo sai; mọi máy web đều `off_probe`.
- Độ phủ file dựng sẵn: `scripts/audio/coverage.mjs` (npm test `audio-coverage.mjs`, sàn chỉ lên) – đo cả từ mở rộng của Lex (5/11).

## Chưa làm (việc sau, có thứ tự)
0. Add-on: đóng gói kokoro-js + onnxruntime wasm VÀO add-on (CWS cấm mã tải từ xa → hiện `EXT_NO`), mô hình là dữ liệu tải từ R2. iOS: thử cờ `kl_ios` sau khi có số đo `vo:s_off` theo nền tảng.
1. Nút Cài đặt "Giọng chất lượng cao trên máy" (Tự động/Tắt + dung lượng + xóa), i18n 15 ngôn ngữ.
2. Playwright Chromium + WebKit với Worker giả (cấp máy, long task < 50 ms, lùi khi lỗi, công tắc tắt).
3. Lấy số đo `kp_g*` sau 7 ngày (đủ hãng GPU) → nếu có nhóm máy `gbad/gto` cao thì siết cổng; đưa fp16 lên R2 (`kokoro-model.yml`) để khỏi phụ thuộc Hugging Face; LUFS chuẩn −16 khớp video.
