# Dễ học – dễ nhớ (tự sinh – `node scripts/content-qa/learnability.mjs`, đừng sửa tay)

Tiêu chí & nguồn nghiên cứu: `docs/specs/learnability.md` · kế hoạch P0-H `docs/CONTENT-WORLD-PLAN.md` §5. Mỗi tiêu chí 0–100, "–" = không áp dụng cho loại bài.

**Tổng: 94.1 / 100**

| Mảng | Đơn vị | Điểm | a | b | c | d | e | f | g | h | i | j | k | l |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Ngữ pháp | 112 | **97.3** | 99.7 | 99.1 | 99.8 | 96.6 | 100 | 99.6 | 92.1 | 100 | 97.4 | 100 | 100 | 74.2 |
| Bài lộ trình | 5 | **100** | 100 | – | 100 | 100 | – | 100 | 100 | – | 100 | 100 | – | 100 |
| Bộ từ | 120 | **83.3** | – | – | – | 96.7 | 90 | 81.3 | – | – | 98.9 | – | 4.8 | – |
| Kỹ năng | 455 | **95.9** | 86.2 | – | 98.8 | 99.6 | 99.4 | 96.1 | 99 | – | 100 | 84.9 | – | 100 |

a = Truy hồi chủ động · b = Lặp lại giãn cách · c = Tải nhận thức · d = i+1 (từ không vượt cấp) · e = Ví dụ + cặp ✗/✓ · f = Mã hoá kép (audio + hình) · g = Phản hồi "vì sao" · h = Xen kẽ luật cũ · i = Ngữ cảnh (câu gốc) · j = Đầu ra nói/viết · k = Mẹo nhớ · l = Thời lượng vừa vòng 30′

## 30 bài yếu nhất

| # | Mảng | Bài | Cấp | Điểm | Cần sửa |
|---|---|---|---|---|---|
| 1 | Bộ từ | office-email | B1 | 69.5 | mã hoá kép 55% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% · ví dụ: thiếu collocation/đồng nghĩa |
| 2 | Bộ từ | office-meeting | B2 | 71.2 | mã hoá kép 56% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% · ví dụ: thiếu collocation/đồng nghĩa |
| 3 | Bộ từ | office-interview | B1 | 74 | mã hoá kép 54% (ảnh/audio từ/audio câu) · ví dụ: thiếu collocation/đồng nghĩa |
| 4 | Bộ từ | science | C2 | 75.5 | mã hoá kép 68% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 5 | Bộ từ | health | C1 | 75.6 | mã hoá kép 68% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 6 | Bộ từ | wildlife | B2 | 75.8 | mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 7 | Kỹ năng | read:cam-night-market | B2 | 75.8 | truy hồi: 4 câu hỏi (cần ≥ 8) · đầu ra: chưa có nhiệm vụ tóm tắt/nói lại |
| 8 | Kỹ năng | read:cam-remote-teams | B2 | 75.8 | truy hồi: 4 câu hỏi (cần ≥ 8) · đầu ra: chưa có nhiệm vụ tóm tắt/nói lại |
| 9 | Kỹ năng | read:cam-quiet-cities | C1 | 75.8 | truy hồi: 4 câu hỏi (cần ≥ 8) · đầu ra: chưa có nhiệm vụ tóm tắt/nói lại |
| 10 | Kỹ năng | read:cam-museum-change | B2 | 75.8 | truy hồi: 4 câu hỏi (cần ≥ 8) · đầu ra: chưa có nhiệm vụ tóm tắt/nói lại |
| 11 | Bộ từ | xw-military | C1 | 76.2 | mã hoá kép 59% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 12 | Bộ từ | dom-hosp | B1 | 76.3 | mẹo nhớ cho từ dễ nhầm (gold "why"): 11% · ví dụ: thiếu collocation/đồng nghĩa |
| 13 | Bộ từ | dom-edu | B2 | 77.5 | mẹo nhớ cho từ dễ nhầm (gold "why"): 0% · ví dụ: thiếu collocation/đồng nghĩa |
| 14 | Bộ từ | dom-log | B2 | 77.5 | mẹo nhớ cho từ dễ nhầm (gold "why"): 11% · ví dụ: thiếu collocation/đồng nghĩa |
| 15 | Bộ từ | xw-body | B2 | 77.5 | mã hoá kép 66% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 16 | Bộ từ | xw-time-place | B2 | 77.5 | mã hoá kép 62% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 17 | Bộ từ | ex-toeic-l | B1 | 77.7 | ngữ cảnh: 18/108 từ chưa có câu gốc ≥ 5 từ chứa từ · mã hoá kép 67% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 18 | Bộ từ | dom-mkt | B2 | 77.8 | mẹo nhớ cho từ dễ nhầm (gold "why"): 11% · ví dụ: thiếu collocation/đồng nghĩa |
| 19 | Bộ từ | office-it | B1 | 78.1 | mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 20 | Bộ từ | technology | C1 | 78.2 | mã hoá kép 70% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 21 | Bộ từ | xw-religion-history | C1 | 78.3 | mã hoá kép 63% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 22 | Bộ từ | dom-it | B2 | 78.4 | mẹo nhớ cho từ dễ nhầm (gold "why"): 10% · ví dụ: thiếu collocation/đồng nghĩa |
| 23 | Bộ từ | xw-people | B2 | 78.4 | mã hoá kép 63% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 24 | Bộ từ | bộ lẻ (< 10 từ) | C1 | 78.6 | mã hoá kép 69% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 20% |
| 25 | Bộ từ | education | C1 | 78.8 | mã hoá kép 69% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 26 | Bộ từ | dom-biz | B2 | 78.8 | mẹo nhớ cho từ dễ nhầm (gold "why"): 0% · ví dụ: thiếu collocation/đồng nghĩa |
| 27 | Bộ từ | linking | B2 | 79 | mã hoá kép 65% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 28 | Bộ từ | xw-objects | B2 | 79 | mã hoá kép 68% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 29 | Bộ từ | xw-nature | B2 | 79 | mã hoá kép 67% (ảnh/audio từ/audio câu) · mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |
| 30 | Bộ từ | government | C1 | 79.3 | mẹo nhớ cho từ dễ nhầm (gold "why"): 0% |

## Lỗi theo tiêu chí (số đơn vị < 60 điểm ở tiêu chí đó)

| Tiêu chí | Ngữ pháp | Bài lộ trình | Bộ từ | Kỹ năng |
|---|---|---|---|---|
| a Truy hồi chủ động | 0/112 | 0/5 | – | 4/259 |
| b Lặp lại giãn cách | 0/112 | – | – | – |
| c Tải nhận thức | 0/112 | 0/5 | – | 0/150 |
| d i+1 (từ không vượt cấp) | 3/112 | 0/5 | 0/120 | 0/189 |
| e Ví dụ + cặp ✗/✓ | 0/112 | – | 1/120 | 0/266 |
| f Mã hoá kép (audio + hình) | 1/112 | 0/5 | 11/120 | 10/259 |
| g Phản hồi "vì sao" | 0/112 | 0/5 | – | 0/385 |
| h Xen kẽ luật cũ | 0/112 | – | – | – |
| i Ngữ cảnh (câu gốc) | 2/112 | 0/5 | 0/120 | 0/189 |
| j Đầu ra nói/viết | 0/112 | 0/5 | – | 109/375 |
| k Mẹo nhớ | 0/112 | – | 107/107 | – |
| l Thời lượng vừa vòng 30′ | 18/112 | 0/5 | – | 0/189 |
