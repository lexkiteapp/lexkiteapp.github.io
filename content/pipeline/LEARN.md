# Dễ học – dễ nhớ (tự sinh – `node scripts/content-qa/learnability.mjs`, đừng sửa tay)

Tiêu chí & nguồn nghiên cứu: `docs/specs/learnability.md` · kế hoạch P0-H `docs/CONTENT-WORLD-PLAN.md` §5. Mỗi tiêu chí 0–100, "–" = không áp dụng cho loại bài.

**Tổng: 94.9 / 100**

| Mảng | Đơn vị | Điểm | a | b | c | d | e | f | g | h | i | j | k | l |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Ngữ pháp | 148 | **97.8** | 99.8 | 100 | 99.9 | 97.8 | 100 | 99.3 | 93.9 | 100 | 98 | 100 | 100 | 74 |
| Bài lộ trình | 5 | **100** | 100 | – | 100 | 100 | – | 100 | 100 | – | 100 | 100 | – | 100 |
| Bộ từ | 121 | **85.1** | – | – | – | 96.7 | 86.9 | 88.6 | – | – | 98.9 | – | 15.8 | – |
| Kỹ năng | 583 | **96.6** | 87.2 | – | 98.8 | 99.7 | 99.6 | 96.4 | 99.3 | – | 100 | 86.8 | – | 100 |

a = Truy hồi chủ động · b = Lặp lại giãn cách · c = Tải nhận thức · d = i+1 (từ không vượt cấp) · e = Ví dụ + cặp ✗/✓ · f = Mã hoá kép (audio + hình) · g = Phản hồi "vì sao" · h = Xen kẽ luật cũ · i = Ngữ cảnh (câu gốc) · j = Đầu ra nói/viết · k = Mẹo nhớ · l = Thời lượng vừa vòng 30′

## 30 bài yếu nhất

| # | Mảng | Bài | Cấp | Điểm | Cần sửa |
|---|---|---|---|---|---|
| 1 | Bộ từ | science | C2 | 75.5 | mã hoá kép 70% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 2 | Bộ từ | health | C1 | 75.6 | mã hoá kép 69% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 3 | Kỹ năng | read:cam-night-market | B2 | 75.8 | truy hồi: 4 câu hỏi (cần ≥ 8) · đầu ra: chưa có nhiệm vụ tóm tắt/nói lại |
| 4 | Kỹ năng | read:cam-remote-teams | B2 | 75.8 | truy hồi: 4 câu hỏi (cần ≥ 8) · đầu ra: chưa có nhiệm vụ tóm tắt/nói lại |
| 5 | Kỹ năng | read:cam-quiet-cities | C1 | 75.8 | truy hồi: 4 câu hỏi (cần ≥ 8) · đầu ra: chưa có nhiệm vụ tóm tắt/nói lại |
| 6 | Kỹ năng | read:cam-museum-change | B2 | 75.8 | truy hồi: 4 câu hỏi (cần ≥ 8) · đầu ra: chưa có nhiệm vụ tóm tắt/nói lại |
| 7 | Bộ từ | wildlife | B2 | 76.6 | mẹo nhớ cho từ dễ nhầm (gold "why"): 7% |
| 8 | Bộ từ | office-meeting | B2 | 76.9 | mẹo nhớ cho từ dễ nhầm (gold "why"): 0% · ví dụ: thiếu collocation/đồng nghĩa |
| 9 | Bộ từ | xw-body | B2 | 77.6 | mã hoá kép 66% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 10 | Bộ từ | xw-military | C1 | 78.1 | mã hoá kép 68% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 11 | Bộ từ | bộ lẻ (< 10 từ) | C1 | 78.3 | mã hoá kép 69% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 20% |
| 12 | Bộ từ | ngsl8 | B1 | 78.5 | mẹo nhớ cho từ dễ nhầm (gold "why"): 21% · ví dụ: thiếu collocation/đồng nghĩa |
| 13 | Bộ từ | ngsl7 | B1 | 78.9 | mẹo nhớ cho từ dễ nhầm (gold "why"): 21% · ví dụ: thiếu collocation/đồng nghĩa |
| 14 | Bộ từ | technology | C1 | 78.9 | mẹo nhớ cho từ dễ nhầm (gold "why"): 6% |
| 15 | Bộ từ | ngsl4 | A2 | 79 | mẹo nhớ cho từ dễ nhầm (gold "why"): 37% · ví dụ: thiếu collocation/đồng nghĩa |
| 16 | Bộ từ | xw-religion-history | C1 | 79 | mã hoá kép 66% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 17 | Bộ từ | xw-objects | B2 | 79 | mã hoá kép 68% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 18 | Bộ từ | xw-nature | B2 | 79 | mã hoá kép 67% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 19 | Bộ từ | xw-time-place | B1 | 79.2 | mã hoá kép 65% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 14% |
| 20 | Bộ từ | xw-people | B2 | 79.4 | mã hoá kép 65% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 6% |
| 21 | Bộ từ | dom-hosp | B1 | 79.5 | mẹo nhớ cho từ dễ nhầm (gold "why"): 33% · ví dụ: thiếu collocation/đồng nghĩa |
| 22 | Bộ từ | dom-edu | B2 | 79.5 | mẹo nhớ cho từ dễ nhầm (gold "why"): 6% · ví dụ: thiếu collocation/đồng nghĩa |
| 23 | Bộ từ | education | C1 | 79.6 | mẹo nhớ cho từ dễ nhầm (gold "why"): 6% |
| 24 | Bộ từ | ngsl9 | B2 | 79.8 | mẹo nhớ cho từ dễ nhầm (gold "why"): 27% · ví dụ: thiếu collocation/đồng nghĩa |
| 25 | Bộ từ | food | B2 | 79.9 | mẹo nhớ cho từ dễ nhầm (gold "why"): 7% |
| 26 | Bộ từ | government | C1 | 80.1 | mẹo nhớ cho từ dễ nhầm (gold "why"): 5% |
| 27 | Bộ từ | dom-mkt | B2 | 80.2 | mẹo nhớ cho từ dễ nhầm (gold "why"): 11% · ví dụ: thiếu collocation/đồng nghĩa |
| 28 | Bộ từ | ngsl1 | A1 | 80.3 | ví dụ: thiếu collocation/đồng nghĩa |
| 29 | Bộ từ | ngsl6 | B1 | 80.4 | mẹo nhớ cho từ dễ nhầm (gold "why"): 32% · ví dụ: thiếu collocation/đồng nghĩa |
| 30 | Kỹ năng | read:school-gardens | A2 | 80.5 | truy hồi: 5 câu hỏi (cần ≥ 8) · phản hồi: giải thích chưa cụ thể · đầu ra: chưa có nhiệm vụ tóm tắt/nói lại |

## Lỗi theo tiêu chí (số đơn vị < 60 điểm ở tiêu chí đó)

| Tiêu chí | Ngữ pháp | Bài lộ trình | Bộ từ | Kỹ năng |
|---|---|---|---|---|
| a Truy hồi chủ động | 0/148 | 0/5 | – | 4/279 |
| b Lặp lại giãn cách | 0/148 | – | – | – |
| c Tải nhận thức | 0/148 | 0/5 | – | 0/150 |
| d i+1 (từ không vượt cấp) | 3/148 | 0/5 | 0/121 | 0/209 |
| e Ví dụ + cặp ✗/✓ | 0/148 | – | 11/121 | 0/374 |
| f Mã hoá kép (audio + hình) | 1/148 | 0/5 | 2/121 | 10/279 |
| g Phản hồi "vì sao" | 0/148 | 0/5 | – | 0/513 |
| h Xen kẽ luật cũ | 0/148 | – | – | – |
| i Ngữ cảnh (câu gốc) | 2/148 | 0/5 | 0/121 | 0/209 |
| j Đầu ra nói/viết | 0/148 | 0/5 | – | 129/503 |
| k Mẹo nhớ | 0/148 | – | 104/108 | – |
| l Thời lượng vừa vòng 30′ | 22/148 | 0/5 | – | 0/209 |
