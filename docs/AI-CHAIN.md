# AI người dùng – chuỗi model theo chất lượng

> TL;DR: Mọi tính năng AI cho người học (/api/ai: chấm Writing/Speaking, Roleplay, Call, tutor, fixer, TOEIC/TOEFL…) đi qua MỘT chuỗi `functions/api/_aichain.js`. Từ 14/12/2026 Groq và Gemini đã BỎ HẲN (owner quyết định): nguồn duy nhất trên site là Workers AI (binding `env.AI`, $0) – CHỈ model đã đạt golden thật (`WAI_OK` = Mistral Small 3.1). Không còn model đạt / hết neuron thì báo bận (429 `quota.busy`) và máy khách tự chấm (quy tắc / Chrome AI / kịch bản soạn sẵn, có nhãn). Llama 8B không phục vụ người học. Cổng: bộ golden `ai-golden.yml`; giám sát tỉ lệ model + cảnh báo > 10 %/giờ.
> Đọc khi: sửa ai.js/_aichain.js, thêm/bớt model, thấy cảnh báo `ai:weak`, chủ hỏi "AI trên site ổn không".

## 1. Sự cố gốc (03/11)
Gọi thử live: cả 3 lượt trả `workers-ai/llama-3.1-8b` – roleplay barista hỏi "whole bean or ground coffee?", chấm IELTS chỉ bắt 1/5 lỗi và sửa sai chỗ.
Nguyên nhân gốc (D1 `api_keys`): kho khóa của **site** chỉ có 1 khóa Gemini, chết 403 từ 24/10 (sống lại/chết lặp lại tới 02/11), và **0 khóa Groq**; 85 khóa Gemini + 109 khóa Groq chủ nạp 30/10 chỉ nằm trong secret GitHub (`GEMINI_POOL`/`GROQ_POOL`) cho CI. Cảnh báo `nolive:gemini` có gửi thư nhưng chuỗi vẫn âm thầm rơi về Llama 8B nên không ai thấy chất lượng tụt (giám sát mù: chỉ đếm khóa, không đếm model phục vụ).

## 2. Chuỗi (`_aichain.js` `runChain`)
| Thứ tự | Tuyến | Model | Ghi chú |
|---|---|---|---|
| 1 | `wai` (tier high) | `WAI_OK` (14/12: `@cf/mistralai/mistral-small-3.1-24b-instruct`; golden: bắt lỗi IELTS 98 %, band lệch 0,47, ngôn ngữ 100 %, JSON lần đầu 100 %, roleplay 4,63/5, vô lý 0, hỏi lại 100 %) – binding `env.AI`, $0 trong trần neuron (cầu dao `ai` 80 %) | hướng dẫn riêng `WAI_IELTS`/`WAI_RP` nối vào lời nhắn hệ thống (`waiBody` – MỘT nguồn cho máy chủ lẫn golden); thêm model: đo trong `WAI_CANDIDATES` rồi mới vào `WAI_OK`; golden `--model a,b` (chuỗi con) để lặp nhanh |
| – | `wai` | Llama 3.1 8B (binding `env.AI`) | **tắt cho người học** (`WEAK_OK = false`); chỉ người gọi nội bộ Quản trị (`runModel`, `allowWeak`) – trả `tier: 'low'` |
- Kết quả phải đúng khuôn người gọi (`validOut`: chấm IELTS cần `overall` + `criteria`; thoại cần `reply`), sai khuôn → model kế, hết → báo bận.
- Lỗi 429/hết neuron (4006) → `report('env:AI')` đặt nghỉ có lùi (tới 0 h UTC khi hết ngày); lượt kế không gọi lại AI.
- Không model nào → `/api/ai` trả 429 `quota.busy`; máy khách: chấm theo quy tắc / Chrome AI / kịch bản soạn sẵn, **có nhãn rõ "không phải AI của Lexkite"** để người học không bị chấm sai bởi model chưa đạt chuẩn. Không trả câu sai.
- Cầu dao `_quota.js`: `ai` 10.000 neuron/ngày (khớp `infra/resources.json`), ngắt ở 80 %.
- Đệm `ai_cache`: tiền tố `v2|`, chỉ lưu kết quả `tier: 'high'`; gộp lượt trùng đang bay (`INFLIGHT`).
- Gói Pages miễn phí: 50 subrequest + 50 truy vấn D1/lượt, 10 ms CPU → `poolCount` đếm không giải mã, kiểm sức khỏe theo lô `HEALTH_BATCH`.
- Cần thêm nguồn miễn phí thứ hai (để chịu được hết neuron)? Chỉ thêm khi nó đạt golden thật; hiện chưa có nguồn nào ngoài Workers AI.

## 3. Khóa
Không còn khóa AI nào trong kho: kho `api_keys` (D1, AES-GCM) chỉ còn thư/dịch vụ khác (OpenRouter, Anthropic, OpenAI, Resend, Brevo, Cloudflare token). Migration `_keys.js` v2 xoá hàng `gemini`/`groq` và `config.gemini_keys`. `keysync` + `ai-keys-sync.yml` + `lexai` + Worker `lexkite-gemini` đã gỡ. Chuỗi gen nội dung của CI: `docs/API-KEYS.md` (§ CI pool).

## 4. Golden (`ai-golden.yml`, `scripts/ai-golden/`)
- `ielts.json`: 20 bài (10 Task 2, 4 Task 1, 6 Speaking) tự soạn, 83 lỗi đã biết (`q` phải nằm trong `errors[].quote`, `fix` một phương án đúng và không còn nguyên chỗ sai) + band kỳ vọng; 4 ngôn ngữ người học (vi/es/ar/ja).
- `roleplay.json`: 20 lượt trên kịch bản thật (`web/js/roleplay/data-*.js`), có 2 lượt người học nói khó hiểu (phải hỏi lại) + câu mồi kiểm giám khảo (có câu "whole bean" thật).
- Lời nhắn lấy THẲNG từ máy khách (`AI._p`, `RP._p` nạp trong vm – `client.mjs`), thân yêu cầu từ máy chủ (`waiBody`) → golden đo đúng thứ người dùng nhận.
- Giám khảo roleplay khác họ, theo thứ tự còn gọi được: Llama 3.3 70B → Mistral Small 3.1 → Gemma 3 (cả 3 họ chạy trên Workers AI / CF_POOL, không Gemini/Groq); chỉ họ qua MỌI câu mồi mới được chấm (cần ≥ 2 họ); ≥ 90 % lượt phải có điểm.
- Ngưỡng (`score.mjs` `GATE`): IELTS bắt ≥ 90 % lỗi, band lệch TB ≤ 0,5, ≥ 95 % đúng khuôn, lời giải đúng ngôn ngữ 100 %; roleplay giám khảo TB ≥ 4/5, ≤ 1 câu vô lý, câu khó hiểu → hỏi lại 100 %.
- Đỏ khi: giám khảo trượt câu mồi, hoặc model ĐANG trong chuỗi gọi được mà không đạt, hoặc không model nào trong chuỗi gọi được. Model ngoài chuỗi (Llama 8B) chỉ báo điểm – muốn thêm vào chuỗi: đạt golden rồi sửa `_aichain.js`.
- Chống chập chờn (19/11, không hạ ngưỡng): yêu cầu golden có `seed` (best-effort; bị từ chối 400 thì gửi lại không seed); model TRONG CHUỖI trượt SÁT ngưỡng (`score.mjs` `nearMiss`/`NEAR`) được đo thêm 2 lượt seed khác và quyết theo TRUNG VỊ từng chỉ số (`medianVerdict`) – ngưỡng `GATE` giữ nguyên; trượt xa (gpt-oss-20b, Llama 8B) không đo lại. Điểm từng lượt + trung vị ghi vào summary và `reports/ai-golden.json` (`passes`, `median`). IELTS đã chạy `temperature 0`; roleplay giữ 0,7 như máy chủ.
- Golden retry (20/11, điều phối duyệt): câu sai khuôn/parse JSON được thử lại ĐÚNG 1 lần như client thật (điểm thấp không bao giờ retry); cổng đếm sau retry; summary ghi riêng «JSON lần đầu» và `::warning::` nếu < 95% để tụt chất lượng model vẫn lộ. Ngưỡng 100% giữ nguyên.
- Số liệu dao động gpt-oss-120b [chuỗi] trên main (4 lượt lịch 15–18/11): bắt lỗi 93–94 % (ngưỡng 90), band lệch 0,28–0,40 (≤ 0,5), roleplay 4,70–4,85 (≥ 4), vô lý 0–1 (≤ 1). Trên PR #1349 19/11: lượt 1 Groq 413 làm 2 ca roleplay hỏng (1/5), lượt 2 một ca JSON/ngôn ngữ hỏng (95 % < 100 %). (Lịch sử: trước 14/12 gpt-oss-120b/Gemini là model chuỗi; nay chỉ Mistral trên Workers AI quyết cổng.)
- Chạy: hằng ngày 06:41 UTC + PR đụng `_aichain.js`/`ai.js`/`web/js/ai.js`/`roleplay.js`/`scripts/ai-golden`; tay: `workflow_dispatch` (input `only`).

## 5. Giám sát (`_aimix.js`)
Mỗi lượt /api/ai đếm tuyến phục vụ vào `ai_quota` (id `m:waih|m:wai|m:busy` (dòng cũ `m:gemini`/`m:groq` tự dọn sau 3 ngày), khung 10 phút). Quản trị → Khóa API và → Hạn mức hiện tỉ lệ 1 giờ / 24 giờ. Cảnh báo `ai:weak` (banner + thư ≤ 1/24 h qua `syncAlerts`) khi > 10 % lượt trong 1 giờ rơi về Llama hoặc báo bận (thường = hết neuron Workers AI → xem Quản trị → Hạn mức và golden) (≥ 5 lượt; > 50 % = crit).

## 5b. Quota nền nhường người dùng (23/11)
ai-golden đỏ 18:44Z: 85 khoá Gemini + 109 khoá Groq cùng 429 khi job nền (content-factory, explain…) chạy chồng giờ. Điều phối quyết: **người dùng luôn được ưu tiên quota AI.** Máy gác chung `scripts/lib/ai-share.mjs` (test `scripts/test/ai-share.mjs`):
- **Trần 60 %**: việc nền cộng lại ≤ 60 % hạn mức ngày (Gemini/Groq đã bỏ 14/12/2026 – nay chỉ còn kho CF_POOL của CI). Mỗi việc khai `est.gemini_calls` (`est.groq_calls` cũ không còn tác dụng) trong `infra/jobs.json`; ai-pool dừng dùng nhà cung cấp đó khi lượt chạy chạm số đã khai (hết Gemini → rơi sang Groq, không cắt nội dung). Việc nền có lịch mà dùng GEMINI_POOL/GROQ_POOL phải khai (test chặn); ai-golden khai tài nguyên `gemini` (jobs-check chặn chồng giờ).
- **Cầu dao 429**: > 20 % lượt gọi bị 429 trong 10 phút (≥ 20 lượt) → việc nền ngừng gọi nhà cung cấp đó (và lexai/gc-* cùng khoá) 30 phút; không còn tuyến → bỏ qua trung tính, lượt cron sau làm lại.
- **content-factory** (đỏ 3 đêm liền): gen đốt quota rồi `collect` đỏ ở size-budget (người học 8,49/8,48 MB) → plan đo size-budget trước; đỏ hoặc < 50 KB chỗ → bỏ lượt, không soạn. Ngưỡng không đổi.
- **say-native (`meanings`)**: push nhánh ≠ main chỉ chạy khi nhánh tự đổi file của nó (job `scope`, so với merge-base – merge main vào nhánh làm `paths` khớp oan, #1945/#1953); hết quota AI (429 hàng loạt, 0 nghĩa giữ được) → kết thúc trung tính + ghi chú, lượt bù 13:11 UTC trên main. Test `ai-share` bắt workflow dùng kho khoá AI mà thiếu `scope`.
- **Canary** `ai-canary.yml` (3 giờ/lần, 4 lời gọi /api/ai thật): > 5 % lỗi/tier thấp → đỏ; 2 lượt liền → issue `ai-canary` (tự đóng khi xanh). 429 quota khách = không đo được.

## 6. Ngôn ngữ lời giải
`web/js/ai.js` `forLang`: mọi lời nhắn gửi /api/ai (SYS/SCHEMA chấm IELTS và mọi `AI.ask` của toeic/toefl/fixer/assist…) viết mẫu "Vietnamese" → thay bằng ngôn ngữ người học (`I18N.learnLang`, 15 ngôn ngữ). Roleplay nhận xét cuối dùng `learnLang`. Đệm máy khách theo ngôn ngữ.

## 7. Kết quả golden (lịch sử ngắn)
- 03/11 (PR #535, lần 2): giám khảo qua câu mồi ("whole bean" = 1/5, câu tốt = 5/5). gpt-oss-120b: IELTS bắt 78 %, band lệch 0,44, 2/20 lỗi JSON Groq; roleplay đọc tay đúng vai (chưa có giám khảo khác họ vì Gemini chết). gpt-oss-20b: 59 %. Llama 3.1 8B: 30 %, 1 câu vô lý, không hỏi lại khi người học nói khó hiểu → loại. Gemini: cả GEMINI_POOL không gọi được hôm đó. Sửa: thử lại lỗi JSON, khuôn chấm liệt kê MỌI lỗi ngữ pháp (≤ 12), giám khảo dự phòng Llama 70B.
- 03/11 lần 3: gpt-oss-120b roleplay 5/5 (giám khảo Llama 70B), band lệch 0,35, JSON 100 %; bắt lỗi 81 % do bộ so khớp chuỗi con thô ("it helps" bị coi còn "it help") → sửa so theo ranh giới từ + chồng lấn; chấm lại cùng dữ liệu: gpt-oss-120b 98 % (sót thật: "an unique", "neither … or"), gpt-oss-20b 81 %, Llama 8B 34 %. GEMINI_POOL: 187 lần 429 + 23 lần 503 – kho bị job CI dùng hết lượt → người dùng chủ yếu được Groq phục vụ.
- 03/11 lần 4: gpt-oss-120b bắt 96 %, roleplay 5/5, band lệch 0,55 – khắt khe nhất quán với bài NÓI (trừ điểm/liệt kê viết hoa, dấu câu của bản chép máy) và dao động ±0,5 giữa các lần. Sửa thật: lời nhắn Nói bỏ qua viết hoa/dấu câu/ranh giới câu của bản chép máy; chấm ở nhiệt độ 0.
- 03/11 lần 5: gpt-oss-120b bắt 98 %, band lệch 0,30, JSON 100 %, roleplay 4,93/5, 0 vô lý, hỏi lại 100 % – chỉ trượt vì 6/20 lượt không có giám khảo (Gemini 277 lần 429, Llama 70B không gọi được) → thêm giám khảo Qwen + thử lại.
- 04/11 lần 7: gpt-oss-120b 87 % – bọc chỗ sửa bằng markdown (`**in**`, người học thấy dấu * thô) → lời nhắn yêu cầu chữ thường, bộ so khớp bỏ `*`.
- 04/11 lần 8: gpt-oss-120b IELTS 94 % / band 0,48 / JSON 100 %, nhưng đáp "ehm the… yes" cho câu hỏi cỡ ly thì hỏi tiếp sang ý mới → lời nhắn roleplay: trả lời không đúng câu hỏi ("yes" cho câu lựa chọn) phải hỏi lại câu đó bằng lời đơn giản.
